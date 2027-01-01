"""tisa_drive_may.py - Ứng dụng Google Drive trên máy này: tải, cài, mở, và tìm thư mục của nó (V6.09, 30/12/2026).

Dùng cho trang Google Drive (tisa_drive_chung.py, chỗ nối duy nhất), nút Tìm bản sao lưu và trang Tài khoản TISA. Vì sao nên đi qua ứng dụng: chính sách của Google cấm dùng quyền
Drive để chép dữ liệu của phần mềm lên Drive, và từ 01/02/2027 phần mềm AI còn bị siết thêm. Ghi vào thư mục của ứng dụng Google Drive thì không vướng,
người dùng cũng chỉ phải đăng nhập Gmail một lần, không cần tạo Client ID. OneDrive, Dropbox, iCloud chạy y vậy.

Biến để thử: TISA_DRIVE_THU=<tệp json {"co":bool,"chay":bool}> giả trạng thái ứng dụng, khi đó không tải, không cài, không mở gì thật.
TISA_KHO_THU="google=/đường/dẫn;dropbox=/đường/dẫn" giả các thư mục đám mây."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

import tisa_tai_khoan as tk

TEN_DV = {"google": "Google Drive", "onedrive": "OneDrive", "dropbox": "Dropbox", "icloud": "iCloud Drive", "khac": "Thư mục riêng"}
_CUA_TOI = ("My Drive", "Drive của tôi")
_BO_CON = {"shared drives", "bộ nhớ dùng chung", "other computers", "máy tính khác", "computers"}
TAI = {"darwin": "https://dl.google.com/drive-file-stream/GoogleDrive.dmg", "win32": "https://dl.google.com/drive-file-stream/GoogleDriveSetup.exe"}
TRANG_TAI = "https://www.google.com/intl/vi/drive/download/"
NHOM_GOOGLE = "EQHXZ8M8AV"               # Team ID của Google LLC trên chữ ký Apple
APP_MAC = Path("/Applications/Google Drive.app")
AN = getattr(subprocess, "CREATE_NO_WINDOW", 0)
_viec = {"buoc": "", "pt": 0, "chu": "", "loi": ""}
_khoa = threading.Lock()


# ------------------------------------------------------------------ ứng dụng Google Drive trên máy này
def _gia():
    p = os.getenv("TISA_DRIVE_THU")
    if not p:
        return None
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _exe_win():
    """GoogleDriveFS.exe của bản mới nhất. Mỗi lần tự cập nhật, Google đặt vào một thư mục mang số bản."""
    ds = []
    for b in ("ProgramFiles", "ProgramW6432"):
        g = Path(os.getenv(b) or "-") / "Google" / "Drive File Stream"
        try:
            ds += [p for p in g.glob("*/GoogleDriveFS.exe") if re.match(r"\d", p.parent.name)]
        except OSError:
            pass
    return max(ds, key=lambda p: [int(x) for x in re.findall(r"\d+", p.parent.name)], default=None)


def co_app() -> bool:
    g = _gia()
    if g is not None:
        return bool(g.get("co"))
    if sys.platform == "darwin":
        return APP_MAC.is_dir() or (Path.home() / "Applications" / APP_MAC.name).is_dir()
    return bool(_exe_win()) if sys.platform == "win32" else False


def _chay(*a, cho=20):
    return subprocess.run([str(x) for x in a], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=cho, creationflags=AN)


def dang_chay() -> bool:
    g = _gia()
    if g is not None:
        return bool(g.get("chay"))
    try:
        if sys.platform == "darwin":
            return _chay("/usr/bin/pgrep", "-x", "Google Drive").returncode == 0
        return sys.platform == "win32" and "GoogleDriveFS.exe" in _chay("tasklist", "/FI", "IMAGENAME eq GoogleDriveFS.exe", "/NH").stdout
    except (OSError, subprocess.SubprocessError):
        return False


def mo_app() -> dict:
    """Mở ứng dụng Google Drive. Chưa đăng nhập thì nó tự hiện nút Đăng nhập."""
    if not co_app():
        raise tk.LoiCong("Máy này chưa cài ứng dụng Google Drive. Bấm Cài giúp tôi.")
    g = _gia()
    if g is not None:
        Path(os.environ["TISA_DRIVE_THU"]).write_text(json.dumps({**g, "chay": True}), encoding="utf-8")
        return {"ok": True}
    try:
        if sys.platform == "darwin":
            if _chay("/usr/bin/open", "-a", "Google Drive").returncode:
                raise tk.LoiCong("Chưa mở được Google Drive. Anh/chị mở ứng dụng Google Drive trong thư mục Ứng dụng.")
        else:
            subprocess.Popen([str(_exe_win())], creationflags=AN | getattr(subprocess, "DETACHED_PROCESS", 0), close_fds=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError as e:
        raise tk.LoiCong("Chưa mở được Google Drive. Anh/chị mở ứng dụng Google Drive trên máy rồi quay lại đây.") from e
    return {"ok": True}


# ------------------------------------------------------------------ tải và cài
def _bao(buoc: str, pt: float, chu: str) -> None:
    _viec.update(buoc=buoc, pt=round(pt), chu=chu, loi="")


def _tai(url: str, dich: Path) -> None:
    import httpx
    # Xin bản không nén: Google nén tệp khi gửi thì content-length là cỡ đã nén, đếm byte sau khi giải nén luôn lệch và tải đủ vẫn bị coi là đứt.
    with httpx.stream("GET", url, headers={"accept-encoding": "identity"}, follow_redirects=True, timeout=httpx.Timeout(60, connect=20)) as r:
        if r.status_code != 200 or r.url.scheme != "https" or not str(r.url.host).endswith(".google.com"):
            raise tk.LoiCong("Chưa tải được Google Drive từ Google. Kiểm tra mạng rồi bấm lại.")
        tong, da = 0 if r.headers.get("content-encoding") else int(r.headers.get("content-length") or 0), 0
        with open(dich, "wb") as f:
            for b in r.iter_bytes(1 << 20):
                f.write(b)
                da += len(b)
                _bao("tai", 70 * da / tong if tong else 30, f"Đang tải Google Drive từ Google: {da // 1048576}" + (f"/{tong // 1048576} MB" if tong else " MB"))
    if tong and da != tong:
        raise tk.LoiCong("Tải Google Drive chưa trọn. Kiểm tra mạng rồi bấm lại.")


def _dung_cua_google(p: Path) -> bool:
    """Tệp cài phải mang chữ ký của chính Google, không thì không mở."""
    if sys.platform == "darwin":
        r = _chay("/usr/sbin/pkgutil", "--check-signature", p, cho=60)
        return r.returncode == 0 and f"Google LLC ({NHOM_GOOGLE})" in r.stdout
    lenh = "$s = Get-AuthenticodeSignature -LiteralPath $env:TISA_TEP; \"$($s.Status)|$($s.SignerCertificate.Subject)\""
    r = subprocess.run(["powershell.exe", "-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", lenh], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=90, creationflags=AN, env={**os.environ, "TISA_TEP": str(p)})
    trang, _, ai = r.stdout.strip().partition("|")
    return trang == "Valid" and re.search(r'(^|, )O="?Google LLC"?(,|$)', ai) is not None


def _mo_cai(tam: Path) -> None:
    if sys.platform == "darwin":
        dmg, gan = tam / "GoogleDrive.dmg", tam / "o"
        _tai(TAI["darwin"], dmg)
        _bao("kiem", 75, "Đang kiểm chữ ký của Google")
        if _chay("/usr/bin/hdiutil", "attach", "-nobrowse", "-readonly", "-noautoopen", "-mountpoint", gan, dmg, cho=120).returncode:
            raise tk.LoiCong("Tệp cài Google Drive tải về không mở được. Bấm lại.")
        try:
            goc = next(iter(sorted(gan.glob("*.pkg"))), None)
            if not goc:
                raise tk.LoiCong("Tệp cài Google Drive khác mọi khi. Anh/chị tải thẳng ở trang của Google giúp.")
            pkg = tam / "GoogleDrive.pkg"
            shutil.copyfile(goc, pkg)
        finally:
            _chay("/usr/bin/hdiutil", "detach", "-force", gan, cho=60)
        if not _dung_cua_google(pkg):
            raise tk.LoiCong("Tệp cài không có chữ ký của Google nên TISA Agent không mở.")
        _bao("cai", 85, "Trình cài Google Drive vừa mở: bấm Tiếp tục, Cài đặt, rồi gõ mật khẩu máy Mac.")
        _chay("/usr/bin/open", pkg)
    else:
        exe = tam / "GoogleDriveSetup.exe"
        _tai(TAI["win32"], exe)
        _bao("kiem", 75, "Đang kiểm chữ ký của Google")
        if not _dung_cua_google(exe):
            raise tk.LoiCong("Tệp cài không có chữ ký của Google nên TISA Agent không mở.")
        _bao("cai", 85, "Windows hỏi có cho phép không thì bấm Yes (Có). Google Drive tự cài, khoảng một phút.")
        import ctypes
        if ctypes.windll.shell32.ShellExecuteW(None, "runas", str(exe), "--silent --desktop_shortcut", None, 1) <= 32:
            raise tk.LoiCong("Windows chưa cho cài. Bấm lại, tới lúc Windows hỏi thì bấm Yes (Có).")


def _cai() -> None:
    tam = Path(tempfile.mkdtemp(prefix="tisa-drive-"))
    try:
        _mo_cai(tam)
        het = time.time() + 900
        while not co_app():
            if time.time() > het:
                raise tk.LoiCong("Đợi lâu mà chưa thấy Google Drive cài xong. Bấm Cài giúp tôi để làm lại.")
            time.sleep(2)
        time.sleep(4)
        _bao("cai", 95, "Đã cài xong, đang mở Google Drive")
        mo_app()
        _viec.update(buoc="", pt=100, chu="", loi="")
        tk.nhat_ky("đã cài ứng dụng Google Drive")
    except Exception as e:  # noqa: BLE001
        import httpx
        _viec.update(buoc="", pt=0, chu="", loi=str(e) if isinstance(e, tk.LoiCong) else "Mạng chập chờn, chưa tải xong. Bấm lại." if isinstance(e, httpx.HTTPError) else f"Chưa cài được ({type(e).__name__}). Tải thẳng ở trang của Google giúp.")
        tk.nhat_ky(f"cài Google Drive chưa xong: {type(e).__name__}: {e}")
    finally:
        shutil.rmtree(tam, ignore_errors=True)
        _khoa.release()


def cai() -> dict:
    if co_app():
        return mo_app()
    g = _gia()
    if g is not None:
        Path(os.environ["TISA_DRIVE_THU"]).write_text(json.dumps({**g, "co": True, "chay": True}), encoding="utf-8")
        return {"ok": True}
    if sys.platform not in TAI:
        raise tk.LoiCong("Google Drive chỉ có ứng dụng cho Windows và Mac.")
    if _khoa.acquire(blocking=False):
        _bao("tai", 1, "Đang tải Google Drive từ Google")
        threading.Thread(target=_cai, name="tisa-cai-drive", daemon=True).start()
    return {"ok": True}


# ------------------------------------------------------------------ thư mục đám mây trên máy này
def _con_cua_toi(p: Path):
    """Trong ổ Google Drive có "My Drive" (tên theo ngôn ngữ tài khoản) và phần dùng chung. Chỉ lấy phần của chính chủ."""
    for t in _CUA_TOI:
        if (p / t).is_dir():
            return p / t
    for x in sorted(p.iterdir()):
        if x.is_dir() and not x.name.startswith((".", "$")) and x.name.lower() not in _BO_CON:
            return x
    return None


def _ung_vien():
    """(hãng, tài khoản, thư mục gốc). Thư mục nào không mở được thì bỏ qua."""
    thu = os.getenv("TISA_KHO_THU")                                # bộ thử: google=/đường/dẫn;dropbox=/đường/dẫn
    if thu is not None:
        for x in filter(None, thu.split(";")):
            dv, p = x.split("=", 1)
            yield dv, "", Path(p)
        return
    nha = Path.home()
    if sys.platform == "darwin":
        cs = nha / "Library" / "CloudStorage"
        for p in sorted(cs.iterdir()) if cs.is_dir() else []:
            t = p.name
            if t.startswith("GoogleDrive-"):
                try:
                    c = _con_cua_toi(p)
                except OSError:
                    c = p                                            # máy chưa cho mở: vẫn đưa ra, do_tim báo là thiếu quyền
                if c:
                    yield "google", t[12:], c
            elif t.startswith("OneDrive"):
                yield "onedrive", t[9:], p
            elif t.startswith("Dropbox"):
                yield "dropbox", "", p
        p = nha / "Library/Mobile Documents/com~apple~CloudDocs"
        if p.is_dir():
            yield "icloud", "", p
    elif sys.platform == "win32":
        for c in "GHIJKLMNOPQRSTUVWXYZFED":
            for t in _CUA_TOI:
                if os.path.isdir(f"{c}:\\{t}"):
                    yield "google", "", Path(f"{c}:\\{t}")
        for b in ("OneDriveConsumer", "OneDriveCommercial", "OneDrive"):
            if os.getenv(b):
                yield "onedrive", "", Path(os.environ[b])
        for g in ("APPDATA", "LOCALAPPDATA"):
            try:
                for v in json.loads((Path(os.getenv(g) or "-") / "Dropbox" / "info.json").read_text(encoding="utf-8")).values():
                    yield "dropbox", "", Path(v["path"])
            except (OSError, ValueError, KeyError, TypeError, AttributeError):
                pass
        if (nha / "iCloudDrive").is_dir():
            yield "icloud", "", nha / "iCloudDrive"
    for t, dv in (("My Drive", "google"), ("Drive của tôi", "google"), ("Google Drive", "google"), ("Dropbox", "dropbox"), ("OneDrive", "onedrive")):
        if (nha / t).is_dir() and not (nha / t).is_symlink():
            yield dv, "", nha / t


def sach_ten(ten: str, mac_dinh: str = "TISA Agent") -> str:
    """Tên thư mục chủ tự đặt trong Google Drive. Bỏ các dấu mà Windows không cho đặt tên."""
    t = re.sub(r"\s+", " ", re.sub(r'[\\/:*?"<>|\x00-\x1f]', " ", str(ten or ""))).strip(" .")[:60].strip(" .")
    return t or mac_dinh


def do_tim() -> list:
    ra, da = [], set()
    for dv, ai, p in _ung_vien():
        try:
            that = os.path.realpath(p)
            if that in da or not p.is_dir():
                continue
            da.add(that)
            muc = {"dv": dv, "ten": TEN_DV[dv], "tai_khoan": ai, "duong": str(p), "trong": 0}
            ra.append(muc)
            next(iter(p.iterdir()), None)
            muc["trong"] = shutil.disk_usage(p).free
        except PermissionError:
            muc["thieu_quyen"] = True
        except OSError:
            continue
    return ra
