"""cap_nhat.py - Cập nhật TISA Agent đang có trên máy bằng một lệnh, dùng khi nút Cập nhật trong TISA Agent báo lỗi.

Lệnh lấy ở tisaagent.com/cap-nhat, tự tải tệp này và tisa_kho_ma.py về rồi chạy bằng Python của chính TISA Agent đó. Tải xong bản mới trong lúc
TISA Agent vẫn chạy, rồi giao cho bộ cập nhật của bản mới (dừng, hòa trộn, bật lại, kiểm; hỏng thì tự lùi về bản cũ). Bộ não, cài đặt, đăng
nhập nằm yên tại chỗ.

    python cap_nhat.py <thư mục TISABot> <https://tisaagent.com>

Chỉ dùng stdlib. Thoát 0 = đã ở bản mới nhất.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path


def noi(chu: str) -> None:
    print("  " + chu, flush=True)


def dung(chu: str) -> None:
    print("\n  CHƯA CẬP NHẬT: " + chu + "\n  TISA Agent trên máy vẫn như cũ.", flush=True)
    sys.exit(1)


def _cai_dat_may(goc: Path) -> dict:
    """Cổng, thư mục trạng thái mà TISA Agent trên máy này đang dùng: tệp .env trước, dịch vụ của máy (launchd, systemd) đè lên."""
    can, ra = ("TISA_PORT", "TISA_STATE_DIR"), {}
    try:
        for d in (goc / ".env").read_text(encoding="utf-8-sig", errors="replace").splitlines():
            m = re.match(r"\s*(TISA_PORT|TISA_STATE_DIR)\s*=\s*[\"']?([^\"'#\s]+)", d)
            if m:
                ra[m.group(1)] = m.group(2)
    except OSError:
        pass
    if sys.platform == "darwin":
        import plistlib
        for f in sorted((Path.home() / "Library" / "LaunchAgents").glob("*.plist")):
            try:
                d = plistlib.loads(f.read_bytes())
            except Exception:  # noqa: BLE001
                continue
            a = [str(x) for x in d.get("ProgramArguments") or []]
            if "main:app" in a and (str(d.get("WorkingDirectory") or "").startswith(str(goc) + "/") or str(goc) + "/" in " ".join(a)):
                ra.update({k: str(v) for k, v in (d.get("EnvironmentVariables") or {}).items() if k in can})
                if "--port" in a[:-1]:
                    ra["TISA_PORT"] = a[a.index("--port") + 1]
                break
    elif sys.platform.startswith("linux"):
        for f in Path("/etc/systemd/system").glob("*.service"):
            try:
                t = f.read_text(encoding="utf-8", errors="replace")
            except OSError:
                continue
            if "main:app" in t and f"WorkingDirectory={goc}/server" in t:
                ra.update(re.findall(r'Environment="?(TISA_STATE_DIR|TISA_PORT)=([^"\n]+)"?', t))
                ra["TISA_NAME"] = f.stem
                break
    ra.update({k: os.environ[k] for k in can if os.getenv(k)})
    return ra


def main() -> int:
    for o in (sys.stdout, sys.stderr):
        try:
            o.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    goc = Path(sys.argv[1]).resolve()
    if not (goc / ".git").exists() or not (goc / "server" / "updater.py").exists():
        dung(f"Không thấy TISA Agent cài bằng git ở {goc}.")
    cd = _cai_dat_may(goc)
    st, cong = Path(cd.get("TISA_STATE_DIR") or goc / "server").resolve(), cd.get("TISA_PORT") or "7777"
    os.environ.update(TISA_TAI_KHOAN_CONG=sys.argv[2].rstrip("/"), TISA_STATE_DIR=str(st), TISA_PORT=str(cong), **({"TISA_NAME": cd["TISA_NAME"]} if cd.get("TISA_NAME") else {}))
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import tisa_kho_ma as kho
    kho.ROOT, kho.STATE_DIR, kho.THU_MUC, kho.NGUON = goc, st, st / "kho-ma", st / "kho-ma" / "nguon.json"
    cu, lan = kho.ban_may(), {"n": -10}
    noi(f"TISA Agent đang có: {cu}, ở {goc}")
    if kho.git("rev-parse", "-q", "--verify", "MERGE_HEAD").returncode == 0:
        dung("Mã trên máy đang gộp dở một bản khác. Nhắn Học Viện TISA để được giúp.")

    def bao(da, tong):
        n = da * 100 // max(1, tong)
        if n < lan["n"]:
            lan["n"] = -10                               # sang gói kế tiếp
        if n >= lan["n"] + 10:
            lan["n"] = n
            noi(f"  {n}% của {tong // 1048576 or 1} MB")
    tam, trang_thai = goc / "server" / ".updater-ban-moi.py", st / "update_state.json"
    try:
        b = kho.ban(ep=True)
        if kho.git("merge-base", "--is-ancestor", b["commit"], "HEAD").returncode == 0:
            noi("Xong. Máy đã ở bản mới nhất.")
            return 0
        noi("Đang tải bản mới (TISA Agent vẫn chạy bình thường)...")
        d = kho.chuan_bi(bao)
        r = kho.git("fetch", "-q", d["tep"], "+refs/heads/main:" + kho.REF_MOI)
        if r.returncode != 0:
            dung("Chưa nạp được bản mới: " + r.stderr.strip()[-200:])
        bo_cap_nhat = kho.git("show", kho.REF_MOI + ":server/updater.py").stdout
        if "def release_source" not in bo_cap_nhat:
            dung("Gói bản mới thiếu bộ cập nhật.")
        tam.write_text(bo_cap_nhat, encoding="utf-8")
    except kho.LoiKho as e:
        dung(str(e))
    except (OSError, subprocess.SubprocessError) as e:
        dung(f"Gặp lỗi khi tải ({type(e).__name__}). Chạy lại lệnh để tải tiếp.")

    def doc_tt() -> dict:
        try:
            return json.loads(trang_thai.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {}
    try:
        trang_thai.write_text(json.dumps({**doc_tt(), "phase": "preparing", "result": None, "error": None}), encoding="utf-8")
    except OSError:
        pass
    noi("Đang đổi sang bản mới, TISA Agent tắt khoảng một đến ba phút...")
    r = subprocess.run([sys.executable, str(tam), "--old-sha", kho.git("rev-parse", "HEAD").stdout.strip(), "--old-version", cu, "--target", d["version"],
                        "--port", str(cong), "--tu-ban-moi"], cwd=str(goc), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                       **({"creationflags": 0x08000000} if sys.platform == "win32" else {}))
    het, s = time.time() + 900, doc_tt()
    while sys.platform.startswith("linux") and s.get("phase") not in ("done", "error") and time.time() < het:      # VPS: bộ cập nhật chạy tách ra
        time.sleep(2)
        s = doc_tt()
    tam.unlink(missing_ok=True)
    kho.git("update-ref", "-d", kho.REF_MOI)
    if s.get("result") != "success":
        dung(str(s.get("error") or f"Bộ cập nhật dừng giữa chừng (mã {r.returncode}). Xem {st / 'update.log'}."))
    if s.get("note"):
        noi(str(s["note"]))
    noi(f"Xong. TISA Agent đã ở bản V{d['ban']}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
