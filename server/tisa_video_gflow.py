"""Bộ TISA: tạo ảnh và clip Veo qua gflow-cli (đăng nhập Google Flow một lần, chạy ngầm, không mở cửa sổ).

gflow-cli (PyPI, ffroliva/gflow-cli, MIT, không phải của Google) dùng chính phiên Google Flow của người dùng:
mỗi lệnh mở Chrome ẩn lấy vé reCAPTCHA rồi gửi thẳng tới Flow, tự tải kết quả về tệp.
Một hồ sơ chỉ chạy được một lệnh một lúc, nên ở đây mọi lệnh đi qua một khoá chung (làm lần lượt).
Cài riêng vào ~/.tisa-video/gflow (venv), không đụng thư viện của TISA Agent.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Callable, List, Optional

GOC = Path.home() / ".tisa-video" / "gflow"
NHAT_KY = Path.home() / ".tisa-video" / "gflow-nhat-ky.txt"
MODEL_VIDEO = "veo-lite"      # 07/12/2026 Flow ngừng veo-fast / veo-quality; veo-lite khoảng 10 tín dụng / clip 8 giây
TRAN_VIDEO = 20               # số dư tối thiểu trước khi tạo một clip
_KHOA = threading.Lock()
_VIEC = {"dang": "", "buoc": "", "loi": "", "luc": 0.0}


def _trong(ten: str) -> Path:
    """Tệp chạy trong môi trường riêng của gflow (Windows để ở Scripts, đuôi .exe)."""
    return GOC / "Scripts" / (ten + ".exe") if os.name == "nt" else GOC / "bin" / ten


def lenh() -> str:
    """Đường dẫn gflow: bản TISA cài ở ~/.tisa-video/gflow, hoặc bản đã cài sẵn trên máy (uv tool / pipx)."""
    for p in (_trong("gflow"), Path.home() / ".local" / "bin" / "gflow"):
        if p.is_file() and os.access(p, os.X_OK):
            return str(p)
    return shutil.which("gflow") or ""


def _env(hien: bool = False) -> dict:
    """hien=False: Chrome của gflow luôn chạy ẩn (không bật cửa sổ lên màn hình). Đăng nhập (`auth login`) thì gflow tự mở cửa sổ."""
    e = dict(os.environ)
    e["GFLOW_CLI_BROWSER_VISIBILITY"] = "headed" if hien else "headless"
    e["PATH"] = os.pathsep.join([str(_trong("gflow").parent), str(Path.home() / ".local" / "bin"), "/opt/homebrew/bin", "/usr/local/bin", e.get("PATH", "")])
    e.setdefault("GFLOW_CLI_LEASE_WAIT_SECONDS", "900")     # lệnh khác đang giữ hồ sơ thì chờ, không báo lỗi
    e["NO_COLOR"] = "1"
    return e


def _ghi(s: str) -> None:
    try:
        NHAT_KY.parent.mkdir(parents=True, exist_ok=True)
        with NHAT_KY.open("a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + s.rstrip() + "\n")
    except OSError:
        pass


def _json_cuoi(s: str) -> dict:
    s = (s or "").strip()
    i = s.find("{")
    if i < 0:
        return {}
    try:
        return json.loads(s[i:])
    except ValueError:
        return {}


def _loi_de_hieu(err: str, out: str) -> str:
    if "accept-upload-terms" in (err or "") + (out or ""):
        return ("Flow cần chủ tài khoản đồng ý điều khoản tải video lên (một lần, chưa tốn tín dụng). "
                "Bấm \"Đồng ý tải video lên\" ở Studio (hoặc POST /tisa-video/api/gflow {lam: \"dong_y_tai_video\"}): "
                "máy mở Terminal, chủ tài khoản đọc rồi tự gõ tên hồ sơ. Xong thì chạy lại.")
    for dong in reversed((err or "").splitlines() + (out or "").splitlines()):
        j = _json_cuoi(dong)
        pb = j.get("problem") if isinstance(j.get("problem"), dict) else {}
        if pb.get("title") or j.get("error"):
            t = "%s: %s" % (pb.get("title") or j.get("error"), (pb.get("detail") or j.get("message") or "")[:200])
            if j.get("charged") == "no" or pb.get("charged") == "no" or '"charged": "no"' in dong:
                t += " (chưa tốn tín dụng)"
            if "auth" in t.lower() or "sign" in t.lower() or "login" in t.lower():
                t += ". Cần đăng nhập lại: bấm Đăng nhập gflow."
            return t
    tail = [x for x in ((err or "") + "\n" + (out or "")).splitlines() if x.strip()]
    return (tail[-1] if tail else "gflow lỗi không rõ")[:300]


_DA_EP_AN = {"ok": False}


def ep_chay_ngam() -> None:
    """Ghi GFLOW_CLI_BROWSER_VISIBILITY=headless vào cấu hình chung của gflow (<home>/.env), để cả lệnh gflow
    cộng sự gõ thẳng trong chat cũng chạy ẩn, không bật Chrome lên rồi tắt. Mỗi lần chạy TISA Agent làm một lần."""
    g = lenh()
    if _DA_EP_AN["ok"] or not g:
        return
    try:
        r = subprocess.run([g, "config", "get", "GFLOW_CLI_BROWSER_VISIBILITY"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60, env=dict(os.environ, NO_COLOR="1"))
        if (r.stdout or "").strip() != "headless":
            subprocess.run([g, "config", "set", "GFLOW_CLI_BROWSER_VISIBILITY", "headless"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
            _ghi("Đặt gflow chạy ẩn (GFLOW_CLI_BROWSER_VISIBILITY=headless)")
        _DA_EP_AN["ok"] = True
    except Exception as e:  # noqa: BLE001
        _ghi("Không đặt được chế độ ẩn: %s" % e)


def chay(args: List[str], gioi_han: int = 900, bao: Optional[Callable[[str], None]] = None, nhan: str = "") -> dict:
    """Chạy một lệnh gflow (đã khoá lần lượt), luôn ẩn. Riêng khi gflow báo cách này phải có cửa sổ (Google đòi
    xác minh) thì thử lại một lần có cửa sổ, đặt ngoài màn hình (mặc định của gflow), lần đó chưa tốn tín dụng.
    Trả JSON của lệnh; lỗi thì RuntimeError có câu dễ hiểu."""
    g = lenh()
    if not g:
        raise RuntimeError("Máy chưa cài gflow. Vào Studio > Cách tạo > gflow, bấm Cài gflow (hoặc nhờ cộng sự cài).")
    ep_chay_ngam()
    try:
        return _chay1(g, args, gioi_han, bao, nhan, hien=False)
    except RuntimeError as loi:
        tho = getattr(loi, "tho", "")
        if getattr(loi, "media_id", "") or "BROWSER_VISIBILITY=headed" not in tho:
            raise
        _ghi("Chạy ẩn bị Google chặn, thử lại một lần có cửa sổ (ngoài màn hình)")
        return _chay1(g, args, gioi_han, bao, nhan, hien=True)


def _chay1(g: str, args: List[str], gioi_han: int, bao, nhan: str, hien: bool) -> dict:
    with _KHOA:
        t0 = time.time()
        _VIEC.update(dang=nhan or args[0], buoc="", loi="", luc=t0)
        _ghi("CHAY " + " ".join(a if len(a) < 80 else a[:77] + "..." for a in args))
        p = subprocess.Popen([g] + args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", env=_env(hien), cwd=str(GOC.parent))
        out_err: dict = {}

        def doc():
            out_err["o"], out_err["e"] = p.communicate()
        th = threading.Thread(target=doc, daemon=True)
        th.start()
        while th.is_alive():
            th.join(2)
            gi = int(time.time() - t0)
            if bao:
                bao("%s %d:%02d" % (nhan or "gflow đang chạy", gi // 60, gi % 60))
            if gi > gioi_han:
                p.kill()
                th.join(5)
                _VIEC.update(dang="", loi="quá giờ")
                raise RuntimeError("gflow chạy quá %d giây, đã dừng." % gioi_han)
        o, e = out_err.get("o") or "", out_err.get("e") or ""
        _VIEC.update(dang="")
        _ghi("XONG rc=%s %ds" % (p.returncode, time.time() - t0))
        if p.returncode != 0:
            msg = _loi_de_hieu(e, o)
            _ghi("LOI " + msg)
            _VIEC["loi"] = msg
            m = re.search(r"gflow data download ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", e + o)
            loi = RuntimeError("gflow: " + msg)
            loi.media_id = m.group(1) if m else ""      # clip đã tạo (đã trừ tín dụng) nhưng chưa tải được: lấy lại bằng media id
            loi.tho = (e + o)[-4000:]
            raise loi
        return _json_cuoi(o)


TEP_DU_AN = Path.home() / ".tisa-video" / "gflow-du-an.txt"   # một dự án Flow dùng chung: tạo dự án mới mỗi lần thì gflow phải mở cửa sổ


def _du_an() -> List[str]:
    try:
        pid = TEP_DU_AN.read_text().strip()
    except OSError:
        pid = ""
    return ["--project", pid] if len(pid) >= 30 and all(c in "0123456789abcdef-" for c in pid) else ["--project-name", "TISA Agent"]


def _nho_du_an(j: dict) -> None:
    pid = str(j.get("project_id") or "")
    if pid and not TEP_DU_AN.exists():
        try:
            TEP_DU_AN.write_text(pid)
        except OSError:
            pass


def _chay_du_an(args: List[str], gioi_han: int, bao, nhan: str) -> dict:
    """Chạy trong dự án Flow chung; dự án đó bị xoá trên Flow (lỗi chưa tốn tín dụng) thì quên nó và thử lại một lần."""
    da = _du_an()
    try:
        j = chay(args + da, gioi_han, bao, nhan)
    except RuntimeError as e:
        if da[0] == "--project" and "chưa tốn" in str(e) and "project" in str(e).lower():
            TEP_DU_AN.unlink(missing_ok=True)
            j = chay(args + _du_an(), gioi_han, bao, nhan)
        else:
            raise
    _nho_du_an(j)
    return j


def so_du() -> Optional[int]:
    j = chay(["credits", "user", "--json"], 180, None, "gflow kiểm tín dụng")
    if j.get("authenticated") is False:
        raise RuntimeError("gflow chưa đăng nhập Google Flow. Bấm Đăng nhập Google Flow.")
    c = j.get("credits")
    return int(c) if isinstance(c, (int, float)) else None


def anh(prompt: str, ti_le: str, refs: List[Path], ra: Path, bao: Optional[Callable[[str], None]] = None) -> Path:
    """Một ảnh (Nano Banana trên Flow). refs: ảnh tham chiếu trên máy, theo đúng thứ tự nhãn trong prompt.
    0-1 tham chiếu trong dự án có sẵn: gflow tự chạy ẩn. 2-4 tham chiếu: ép chạy ẩn (gflow mặc định mở cửa sổ)."""
    ra.parent.mkdir(parents=True, exist_ok=True)
    tl = ti_le if ti_le in ("9:16", "16:9", "1:1", "4:3", "3:4") else "9:16"
    if refs:
        args = ["image", "i2i", prompt[:3500], "--aspect", tl, "--out-file", str(ra), "--json"]
        for r in refs[:4]:
            args += ["--ref", str(r)]
        if len(refs) > 1:
            args += ["--browser-visibility", "headless"]
    else:
        args = ["image", "t2i", prompt[:3500], "--aspect", tl, "--out-file", str(ra), "--json"]
    _chay_du_an(args, 600, bao, "gflow đang tạo ảnh")
    if not ra.is_file():
        raise RuntimeError("gflow báo xong nhưng không thấy tệp ảnh.")
    return ra


def video(prompt: str, ti_le: str, khung: Optional[Path], ra: Path, bao: Optional[Callable[[str], None]] = None,
          model: str = MODEL_VIDEO, tran: int = TRAN_VIDEO) -> Path:
    """Một clip Veo Lite 8 giây. Có khung đầu thì i2v (giữ nhân vật), không thì t2v.
    Không dùng --max-credits: cờ đó bắt gflow đọc báo giá trên giao diện Flow nên bật cửa sổ Chrome lên màn hình.
    i2v dọc 9:16 + Veo Lite + ảnh trên máy là kiểu gflow gửi thẳng, chạy ẩn hoàn toàn."""
    ra.parent.mkdir(parents=True, exist_ok=True)
    tl = ti_le if ti_le in ("9:16", "16:9") else "9:16"
    # Không kiểm số dư ở đây: trên Mac lệnh đọc số dư của gflow mở Chrome có cửa sổ. gflow tự dừng (mã 37) trước khi
    # mở trình duyệt nếu tài khoản hết tín dụng video, nên không mất gì.
    if khung and khung.is_file():
        args = ["video", "i2v", "--initial-frame", str(khung), prompt[:3500]]
    else:
        args = ["video", "t2v", prompt[:3500]]
    args += ["--aspect", tl, "--model", model, "--out-file", str(ra), "--json"]
    try:
        _chay_du_an(args, 1200, bao, "Veo (gflow) đang dựng")
    except RuntimeError as e:
        mid = getattr(e, "media_id", "")
        if not mid:
            raise
        lay_lai(mid, ra, bao)
    if not ra.is_file():
        raise RuntimeError("gflow báo xong nhưng không thấy tệp clip.")
    return ra


GF_CFG = Path.home() / "Library" / "Application Support" / "gflow-cli"


def _ho_so_tren_dia() -> dict:
    """Đọc hồ sơ đăng nhập gflow trên ổ đĩa, không mở trình duyệt (auth status / credits đều mở Chrome trên Mac)."""
    goc = GF_CFG if GF_CFG.is_dir() else Path.home() / ".config" / "gflow-cli"
    ten = ""
    try:
        for dong in (goc / "config.toml").read_text(encoding="utf-8").splitlines():
            if dong.strip().startswith("default_profile"):
                ten = dong.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    ds = [ten] if ten else [p.name[len("profile_"):] for p in goc.glob("profile_*") if p.is_dir()]
    for t in ds:
        if (goc / ("profile_" + t) / "Default" / "Cookies").is_file():
            return {"dang_nhap": True, "tai_khoan": t}
    return {"dang_nhap": False, "tai_khoan": ""}


TEP_DONG_Y = Path.home() / ".tisa-video" / "gflow-dong-y-tai-video.command"


def mo_terminal_dong_y() -> str:
    """Bước Flow đòi một lần trước khi tải video lên (đổi người, đổi trang phục giữ chuyển động...).
    gflow cố ý bắt CHÍNH CHỦ tài khoản gõ trong Terminal (xác nhận có quyền dùng các video tải lên),
    nên TISA Agent không đồng ý thay: chỉ mở sẵn Terminal chạy lệnh, chủ đọc rồi tự gõ tên hồ sơ."""
    g = lenh()
    if not g:
        raise RuntimeError("Máy chưa cài gflow.")
    ten = _ho_so_tren_dia().get("tai_khoan") or ""
    if sys.platform != "darwin":
        return ("Mở cửa sổ dòng lệnh, chạy: \"%s\" auth accept-upload-terms, đọc rồi gõ tên hồ sơ%s, Enter."
                % (g, (" " + ten) if ten else ""))
    TEP_DONG_Y.parent.mkdir(parents=True, exist_ok=True)
    TEP_DONG_Y.write_text("""#!/bin/zsh
clear
echo "=== TISA Agent: đồng ý điều khoản tải video lên Google Flow (một lần) ==="
echo ""
echo "Flow hỏi một lần trước khi tải video lên: bạn có quyền dùng video đó không."
echo "Chỉ CHỦ tài khoản Google đang đăng nhập gflow mới được xác nhận bước này."
echo "Đọc đoạn tiếng Anh bên dưới. Đồng ý thì gõ đúng tên hồ sơ%s rồi Enter."
echo "Không đồng ý thì gõ bất kỳ chữ gì khác (hoặc đóng cửa sổ): không ghi gì cả."
echo ""
"%s" auth accept-upload-terms
echo ""
echo "Xong. Đóng cửa sổ này rồi quay lại TISA Agent."
""" % ((": " + ten) if ten else "", g), encoding="utf-8")
    TEP_DONG_Y.chmod(0o755)
    subprocess.run(["open", "-a", "Terminal", str(TEP_DONG_Y)], check=False, timeout=30)
    _ghi("Mở Terminal để chủ tài khoản tự đồng ý điều khoản tải video")
    return ("Đã mở Terminal. Chủ tài khoản đọc, đồng ý thì gõ %s rồi Enter. Flow sẽ mở Chrome một lần để ghi lại, xong là tải video lên được."
            % (("tên hồ sơ " + ten) if ten else "tên hồ sơ"))


def lay_lai(media_id: str, ra: Path, bao: Optional[Callable[[str], None]] = None, lan: int = 4) -> Path:
    """Clip Flow đã tạo (đã trừ tín dụng) nhưng gflow chưa lấy được tệp: chờ rồi tải lại bằng media id, không tạo lại."""
    tam = ra.parent / ("_lay-%s" % media_id[:8])
    tam.mkdir(parents=True, exist_ok=True)
    loi = None
    for k in range(lan):
        if k:
            time.sleep(30)
        try:
            j = chay(["data", "download", media_id, "--out", str(tam), "--json"], 300, bao, "Clip đã tạo, đang lấy tệp về (lần %d)" % (k + 1))
            f = Path(j.get("path") or "")
            if not f.is_file():
                f = next(iter(sorted(tam.glob("*.mp4"))), Path())
            if f.is_file():
                os.replace(f, ra)
                shutil.rmtree(tam, ignore_errors=True)
                return ra
        except RuntimeError as e:
            loi = e
    shutil.rmtree(tam, ignore_errors=True)
    raise RuntimeError("Clip đã tạo trên Flow (đã trừ tín dụng) nhưng chưa tải về được. Mở Flow, dự án TISA Agent, tải clip tay rồi bấm ⬆ ở cảnh này, "
                       "hoặc chạy: gflow data download %s. (%s)" % (media_id, str(loi or "")[:150]))


def trang_thai(kiem_mang: bool = False) -> dict:
    """Đã cài chưa, đã đăng nhập chưa (đọc trên ổ đĩa), đang cài/đăng nhập dở không.
    kiem_mang=True: hỏi Flow thật (tài khoản, tín dụng), chạy ẩn nhưng mất vài giây nên chỉ làm khi người dùng bấm Kiểm lại."""
    g = lenh()
    if g and not _DA_EP_AN["ok"]:
        threading.Thread(target=ep_chay_ngam, daemon=True, name="tisa-gflow-an").start()
    tt = {"cai": bool(g), "lenh": g, "dang_cai": _CAI["dang"], "buoc_cai": _CAI["buoc"], "loi_cai": _CAI["loi"],
          "dang_dang_nhap": _DN["dang"], "loi_dang_nhap": _DN["loi"], "viec": dict(_VIEC), "tin_dung": None}
    if g:
        tt.update(_ho_so_tren_dia())
    if g and kiem_mang and not _KHOA.locked() and not _DN["dang"]:
        try:
            r = subprocess.run([g, "credits", "user", "--json"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120, env=_env())
            j = _json_cuoi(r.stdout)
            tt.update(dang_nhap=bool(j.get("authenticated")), tai_khoan=j.get("email") or tt.get("tai_khoan", ""), tin_dung=j.get("credits"))
        except Exception as e:  # noqa: BLE001
            tt.update(loi_kiem=str(e)[:200])
    return tt


# ---------------------------------------------------------------- cài và đăng nhập (chạy nền)
_CAI = {"dang": False, "buoc": "", "loi": ""}
_DN = {"dang": False, "loi": ""}


def cai() -> str:
    if _CAI["dang"]:
        return "Đang cài, chờ chút."

    def lam():
        _CAI.update(dang=True, loi="", buoc="Tạo môi trường riêng")
        try:
            GOC.parent.mkdir(parents=True, exist_ok=True)
            py = _trong("python")
            if not py.is_file():
                subprocess.run([sys.executable, "-m", "venv", str(GOC)], check=True, capture_output=True, timeout=300)
            _CAI["buoc"] = "Tải gflow-cli (1-3 phút)"
            r = subprocess.run([str(py), "-m", "pip", "install", "-q", "--upgrade", "gflow-cli"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1200)
            if r.returncode != 0:
                raise RuntimeError((r.stderr or r.stdout)[-300:])
            _CAI["buoc"] = "Tải Chromium ẩn (khoảng 100 MB)"
            pw = _trong("playwright")
            r = subprocess.run([str(pw), "install", "chromium"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1800, env=_env())
            if r.returncode != 0:
                raise RuntimeError((r.stderr or r.stdout)[-300:])
            _DA_EP_AN["ok"] = False
            ep_chay_ngam()
            _CAI["buoc"] = "Xong. Bấm Đăng nhập gflow."
        except Exception as e:  # noqa: BLE001
            _CAI.update(loi=str(e)[:300], buoc="")
        finally:
            _CAI["dang"] = False
    threading.Thread(target=lam, daemon=True, name="tisa-gflow-cai").start()
    return "Đang cài gflow-cli vào ~/.tisa-video/gflow (vài phút)."


def dang_nhap() -> str:
    """Mở Chrome thật tới Google Flow để người dùng TỰ đăng nhập; gflow tự đóng cửa sổ khi vào được Flow."""
    g = lenh()
    if not g:
        raise RuntimeError("Chưa cài gflow.")
    if _DN["dang"]:
        return "Cửa sổ đăng nhập đang mở, đăng nhập xong nó tự đóng."

    def lam():
        _DN.update(dang=True, loi="")
        try:
            r = subprocess.run([g, "auth", "login", "--browser", "chrome"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1800, env=_env())
            _ghi("DANG NHAP rc=%s %s" % (r.returncode, (r.stdout or "")[-200:]))
            if r.returncode != 0:
                _DN["loi"] = _loi_de_hieu(r.stderr, r.stdout)
        except Exception as e:  # noqa: BLE001
            _DN["loi"] = str(e)[:300]
        finally:
            _DN["dang"] = False
    threading.Thread(target=lam, daemon=True, name="tisa-gflow-dn").start()
    return "Đã mở cửa sổ Chrome tới Google Flow. Học viên tự đăng nhập Google, vào tới màn hình làm việc của Flow là cửa sổ tự đóng."
