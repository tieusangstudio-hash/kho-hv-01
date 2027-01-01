# -*- coding: utf-8 -*-
"""Bộ edit video tự động trên VPS (V6.44): ba bộ dựng đi kèm TISA Agent cần thư viện đồ hoạ Remotion (npm) và trình duyệt dựng hình riêng.

Trước đây VPS tự có ffmpeg, bộ nghe, bộ tìm mặt (tisa_do_nghe) nhưng lần đầu dựng video AI vẫn phải hỏi người dùng rồi chạy `npm install`. Nay tisa_do_nghe
gọi tệp này cài ngầm luôn:
  - thư viện npm đặt ở STATE_DIR/do-nghe/npm, đúng bản ghi trong package-lock, NGOÀI bộ não (hàng chục nghìn tệp, không để phần quét, sao lưu, đồng bộ
    bộ não phải đi qua); trong thư mục skill chỉ có một liên kết `node_modules` trỏ sang;
  - ba bộ dùng CHUNG một trình duyệt dựng hình, tải một lần về STATE_DIR/do-nghe/remotion;
  - bản sao của skill ở chỗ khác (.claude/skills, ~/.claude, ~/.codex, bộ não thứ hai) dùng chung thư viện đó, không tải lại;
  - máy thiếu lệnh ffmpeg hoặc ffprobe thì lấy bản của hệ điều hành về thư mục riêng.
Phần nghe lời nói dùng lại thư viện và mô hình của bộ nghe offline (local_stt), các script của skill tự tìm tới đó (scripts/bo_nghe.py).
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from config import STATE_DIR

BO: List[Tuple[str, str]] = [        # thư mục skill, chỗ đặt package.json trong đó
    ("ts-dung-video", ""),
    ("tisa-dao-dien-edit", "motion"),
    ("tisa-tao-video-ai", "remotion-kit/kit"),
]
GOC = STATE_DIR / "do-nghe"
CHROME = GOC / "remotion"
NPM = GOC / "npm"                     # mỗi bộ một thư mục <tên skill>-<mã của package.json + package-lock>
DAU = ".tisa-bo"                      # dấu cài trọn
RAM, O_TRONG = 3.3, 3.5               # GB
_ma_nho: Dict[str, tuple] = {}


def _cac_nao() -> List[Path]:
    goc = Path(os.getenv("BRAINS_DIR") or (Path(__file__).resolve().parent.parent / "brains"))
    chinh = goc / "Brain Default"
    try:
        khac = sorted(p for p in goc.iterdir() if p.is_dir() and not p.name.startswith(".") and p != chinh)
    except OSError:
        khac = []
    return [chinh] + khac


def _cho(nao: Path, skill: str, con: str) -> Path:
    return nao / "skills" / skill / con if con else nao / "skills" / skill


def _ma(d: Path) -> str:
    """Mã của bộ thư viện cần có. Nhớ theo ngày sửa tệp vì trang tiến độ hỏi liên tục."""
    dau = []
    for t in ("package.json", "package-lock.json"):
        try:
            s = (d / t).stat()
            dau.append((t, s.st_mtime_ns, s.st_size))
        except OSError:
            pass
    if not dau:
        return ""
    cu = _ma_nho.get(str(d))
    if cu and cu[0] == dau:
        return cu[1]
    h = hashlib.sha256()
    for t, _m, _s in dau:
        h.update(t.encode() + b"\0" + (d / t).read_bytes().replace(b"\r\n", b"\n"))
    _ma_nho[str(d)] = (dau, h.hexdigest()[:16])
    return _ma_nho[str(d)][1]


def _chrome() -> Optional[Path]:
    """Tệp chạy của trình duyệt dựng hình dùng chung; chưa tải trọn thì None (Remotion ghi VERSION sau cùng)."""
    g = CHROME / "chrome-headless-shell"
    if not (g / "VERSION").is_file():
        return None
    return next((p for p in g.glob("*/*/*headless*shell*") if p.is_file() and os.access(p, os.X_OK)), None)


def _kho(d: Path) -> Path:
    """Chỗ đặt thư viện của bộ nằm ở d."""
    ten = next((s for s, c in BO if d.parts[-len((s + "/" + c).strip("/").split("/")):] == tuple((s + "/" + c).strip("/").split("/"))), d.name)
    return NPM / ("%s-%s" % (ten, _ma(d)))


def _tron(k: Path) -> bool:
    return (k / DAU).is_file() and (k / "node_modules" / "remotion" / "package.json").is_file() and (k / "node_modules" / ".remotion").exists()


def _du(d: Path) -> bool:
    """Skill ở d thấy được thư viện: đã nối sang kho, hoặc ai đó đã tự cài thẳng vào thư mục skill."""
    nm = d / "node_modules"
    return _tron(_kho(d)) and (nm / "remotion" / "package.json").is_file()


def cac_bo() -> List[Path]:
    """Chỗ đặt các bộ đang bật trong bộ não chính. Skill bị tắt (dời sang .disabled) hay bị xoá thì không cài."""
    return [d for d in (_cho(_cac_nao()[0], s, c) for s, c in BO) if (d / "package.json").is_file()]


_ff_nho: Dict[tuple, bool] = {}


def _co_ffmpeg() -> bool:
    """Lệnh ffmpeg và ffprobe có trong PATH và CHẠY được (có tệp mà thiếu thư viện thì không tính). Chạy được rồi thì nhớ, hỏng thì hỏi lại."""
    cap = (shutil.which("ffmpeg"), shutil.which("ffprobe"))
    if not all(cap):
        return False
    if not _ff_nho.get(cap):
        try:
            _ff_nho[cap] = all(subprocess.run([x, "-version"], capture_output=True, stdin=subprocess.DEVNULL, timeout=60).returncode == 0 for x in cap)
        except (OSError, subprocess.SubprocessError):
            return False
    return _ff_nho[cap]


def du() -> bool:
    ds = cac_bo()
    return bool(ds) and _chrome() is not None and all(_du(d) for d in ds) and _co_ffmpeg()


def _noi(goc: Path, dich: Path) -> None:
    """dich -> goc. Chỗ đích đã có thư viện thật (AI từng tự cài) thì để nguyên."""
    try:
        if dich.is_symlink():
            if os.readlink(dich) == str(goc):
                return
            dich.unlink()
        elif dich.exists():
            if (dich / "remotion" / "package.json").is_file() or dich.name != "node_modules" or time.time() - dich.stat().st_mtime < 3600:
                return
            shutil.rmtree(dich, ignore_errors=True)      # lần npm install dở dang trước đây, chưa có Remotion bên trong
        os.symlink(str(goc), str(dich), target_is_directory=True)
    except OSError:
        pass


def noi_ban_sao() -> None:
    """Mọi bản của skill (bộ não chính, bộ não khác, bản cho Claude và Codex) cùng thấy thư viện đã cài. Chạy lại bao nhiêu lần cũng được."""
    nao = _cac_nao()
    for s, c in BO:
        for g in [n / "skills" for n in nao] + [n / ".claude" / "skills" for n in nao] + [Path.home() / ".claude" / "skills", Path.home() / ".codex" / "skills"]:
            d = g / s / c if c else g / s
            try:
                if (d / "package.json").is_file() and _tron(_kho(d)):
                    _noi(_kho(d) / "node_modules", d / "node_modules")
            except OSError:
                continue


def _don_kho_cu(ds: List[Path]) -> None:
    """Bản cập nhật đổi bộ thư viện thì bỏ kho của bản trước."""
    giu = {_kho(d).name for d in ds}
    try:
        for k in NPM.iterdir():
            if k.is_dir() and k.name not in giu:
                shutil.rmtree(k, ignore_errors=True)
    except OSError:
        pass


def _npm() -> Optional[List[str]]:
    p = shutil.which("npm")
    return [p] if p else None


def _chay(lenh: List[str], cwd: Path, giay: int, truoc: List[str], env: Optional[dict] = None) -> str:
    try:
        r = subprocess.run(truoc + lenh, cwd=str(cwd), capture_output=True, text=True, encoding="utf-8", errors="replace", stdin=subprocess.DEVNULL, timeout=giay, env=env)
    except subprocess.TimeoutExpired:
        return "quá lâu (%d phút)" % (giay // 60)
    except OSError as e:
        return str(e)[:200]
    if r.returncode == 0:
        return ""
    return ((r.stderr or "") + "\n" + (r.stdout or "")).strip()[-280:] or "mã lỗi %s" % r.returncode


def _cai_bo(d: Path, truoc: List[str]) -> str:
    """Thư viện npm của một bộ, đặt vào kho. Có package-lock thì cài đúng từng bản."""
    npm = _npm()
    if not npm:
        return "VPS chưa có Node.js."
    k = _kho(d)
    k.mkdir(parents=True, exist_ok=True)
    (k / DAU).unlink(missing_ok=True)
    for t in ("package.json", "package-lock.json"):
        if (d / t).is_file():
            shutil.copyfile(d / t, k / t)
    lenh = npm + (["ci"] if (k / "package-lock.json").is_file() else ["install", "--no-package-lock"])
    return _chay(lenh + ["--omit=dev", "--no-audit", "--no-fund", "--loglevel=error", "--cache", str(GOC / "npm-tam")], k, 1500, truoc,
                 dict(os.environ, NPM_CONFIG_UPDATE_NOTIFIER="false"))


def _noi_chrome(k: Path) -> None:
    CHROME.mkdir(parents=True, exist_ok=True)
    x = k / "node_modules" / ".remotion"
    if x.is_dir() and not x.is_symlink():
        shutil.rmtree(x, ignore_errors=True)
    _noi(CHROME, x)


_TAI_CHROME = "require('@remotion/renderer').ensureBrowser({logLevel:'error'}).then(()=>process.exit(0),(e)=>{console.error(String(e&&e.message||e));process.exit(1)})"


def _lenh_ffmpeg() -> str:
    """Có lệnh ffmpeg VÀ ffprobe trong PATH. Bộ cài VPS thường đã cài; gói kèm Python chỉ có ffmpeg nên không đủ."""
    if _co_ffmpeg():
        return ""
    import tisa_do_nghe as DN
    loi = DN._cai_rieng(["ffmpeg"])      # noqa: SLF001
    DN.dung_kho()
    return "" if _co_ffmpeg() else loi or "Lệnh ffmpeg, ffprobe trên VPS chưa chạy được."


def cai(truoc: List[str]) -> str:
    """Cài cho đủ. Trả "" nếu xong. Hai nơi cùng gọi (chạy ngầm và dòng lệnh) thì người sau đợi người trước."""
    GOC.mkdir(parents=True, exist_ok=True)
    f = open(GOC / "edit.lock", "a+")
    try:
        import fcntl
        fcntl.flock(f.fileno(), fcntl.LOCK_EX)
        h = time.time()
        mau = Path(__file__).resolve().parent.parent / "suite" / "skills"
        can = [(s, c) for s, c in BO if (mau / s / c / "package.json").is_file()]
        nao = _cac_nao()[0]
        # VPS vừa cài: các kỹ năng còn đang được chép vào bộ não (skill người dùng đã tắt nằm ở .disabled, không đợi)
        while time.time() - h < 240 and not (cac_bo() and all((_cho(nao, s, c) / "package.json").is_file() or (nao / "skills" / ".disabled" / s).exists() for s, c in can)):
            time.sleep(4)
        ds = cac_bo()
        if not ds:
            return "Chưa thấy các bộ dựng video trong bộ não."
        loi = []
        for d in ds:
            k = _kho(d)
            e = "" if _tron(k) else _cai_bo(d, truoc)
            if not e:
                _noi_chrome(k)
                if _chrome() is None:
                    e = _chay([shutil.which("node") or "node", "-e", _TAI_CHROME], k, 900, truoc)
                    if not e and _chrome() is None:
                        e = "trình duyệt dựng hình tải về chưa đủ"
            if e:
                loi.append("%s: %s" % (d.relative_to(nao / "skills").parts[0], e))
                continue
            (k / DAU).write_text("ok", encoding="utf-8")
        e = _lenh_ffmpeg()
        if e:
            loi.append(e)
        noi_ban_sao()
        if not loi:
            _don_kho_cu(ds)
        return "; ".join(loi)[:300]
    finally:
        shutil.rmtree(GOC / "npm-tam", ignore_errors=True)      # kho tải tạm của npm, xong thì chỉ tốn chỗ
        f.close()
