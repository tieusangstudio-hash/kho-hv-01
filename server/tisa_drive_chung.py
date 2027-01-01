"""tisa_drive_chung.py - MỘT kết nối Google Drive cho cả TISA Agent (chủ yêu cầu 30/12/2026).

Chủ: "phần kết nối Drive nằm ở 1 chỗ, kết nối rồi thì những phần khác đụng đến Drive đều vào đúng Drive này lấy dữ liệu, tải bản sao lưu, đưa tài nguyên
lên; nằm ở khu vực dễ biết, nối đơn giản nhất, có nút nhờ Đạt làm hết, người dùng chỉ đăng nhập, Đạt làm tới khi xong thì thôi."

Trang /tisa-drive/ (nhóm Kết nối trên menu) là chỗ nối DUY NHẤT. Kho tệp, Kho tư liệu, Sao lưu dữ liệu, Dựng video và công cụ tisa_drive_do của cộng sự
đều lấy Drive qua mo() ở đây, nên nối một lần là phần nào cũng dùng được. Hai cách nối, các phần khác không cần biết đang dùng cách nào:
  "app"  ứng dụng Google Drive của Google trên chính máy này (Mac, Windows). Chỉ cần đăng nhập ứng dụng đó, không cần khoá, không hết hạn.
         Chưa có ứng dụng thì tisa_drive_may.py tải từ Google, kiểm chữ ký, mở trình cài (V6.09). Lớp DriveMay làm việc trên thư mục "Drive của tôi" mà ứng dụng tạo ra. Mã tệp là "m_" + đường dẫn mã hoá, riêng của máy này.
  "api"  đăng nhập Google bằng khoá OAuth (tisa_drive.py). Dùng được cả trên máy chủ thuê không có màn hình.
Cách "app" chỉ dùng khi chủ đã bấm chọn (hoặc nhờ Đạt chọn): thấy ứng dụng có sẵn thì mời, không tự lấy. Đang nối bằng khoá thì giữ nguyên như trước.

Không có thao tác xoá trên Drive. Không giữ khoá ở đây: khoá nằm trong kho khoá của máy (tisa_keychain).
"""
from __future__ import annotations

import base64
import ctypes
import ctypes.util
import hashlib
import json
import os
import re
import shutil
import sys
import threading
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

import tisa_drive as D
import tisa_ten

STATE_DIR = D.STATE_DIR
TEP = STATE_DIR / "drive-chung.json"
ROOT = Path(__file__).resolve().parent.parent
MB = 1024 * 1024
TEN_THU_MUC = "TISA Agent"
CON = {"ket_qua": "Kết quả đội làm ra", "lam_viec": "Tư liệu đưa cho đội"}
TEP_LOI_NHAN = "DOC-TRUOC.txt"
LOI_NHAN = ("Thư mục này do TISA Agent tạo.\n\n"
            "TISA Agent cất bản sao lưu, tệp đã dọn khỏi máy và kết quả đội làm ra ở đây.\n"
            "Muốn đưa tư liệu cho đội AI dùng: bỏ tệp vào thư mục \"%s\".\n"
            "Đừng đổi tên hay dời các thư mục con, TISA Agent tìm theo đúng chỗ.\n" % CON["lam_viec"])
_TEN_GOC = ("My Drive", "Drive của tôi")
_LOI_TAT = (".gdoc", ".gsheet", ".gslides", ".gform", ".gdraw", ".gmap", ".gsite", ".gscript", ".gjam", ".gtable", ".glink")
_khoa = threading.RLock()


def _nfc(s) -> str:
    return unicodedata.normalize("NFC", str(s or ""))


def _doc() -> dict:
    try:
        d = json.loads(TEP.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _luu(**kw) -> dict:
    with _khoa:
        d = _doc()
        d.update(kw)
        TEP.parent.mkdir(parents=True, exist_ok=True)
        tam = TEP.with_suffix(".tmp")
        tam.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tam, TEP)
    return d


# ---------------------------------------------------------------- ứng dụng Google Drive trên máy
def _la_goc(p: str) -> bool:
    return _nfc(os.path.basename(p.rstrip("/\\"))) in _TEN_GOC


def tim_app() -> dict:
    """{"ds": [{"goc", "email"}], "cam": bool}. "cam" = máy có ứng dụng nhưng hệ điều hành chưa cho TISA Agent đọc thư mục của nó."""
    ds, cam = [], False
    thu = os.environ.get("TISA_DRIVE_APP")              # kiểm thử: chỉ đúng thư mục giả này ("-" = coi như không có)
    if thu:
        return {"ds": [{"goc": thu, "email": "thu@vidu.vn"}] if os.path.isdir(thu) else [], "cam": False}
    if sys.platform == "darwin":
        mam = Path.home() / "Library" / "CloudStorage"
        try:
            ten = sorted(x for x in os.listdir(mam) if x.startswith("GoogleDrive-"))
        except FileNotFoundError:
            ten = []
        except OSError:
            ten, cam = [], True
        for t in ten:
            try:
                for c in os.listdir(mam / t):
                    if _nfc(c) in _TEN_GOC and os.path.isdir(mam / t / c):
                        ds.append({"goc": str(mam / t / c), "email": t[len("GoogleDrive-"):]})
            except OSError:
                cam = True
    elif os.name == "nt":
        for o in "GHIJKLMNOPQRSTUVWXYZDEF":
            for g in _TEN_GOC:
                p = "%s:\\%s" % (o, g)
                try:
                    if os.path.isdir(p):
                        ds.append({"goc": p, "email": ""})
                except OSError:
                    pass
    return {"ds": ds, "cam": cam and not ds}


_libc = None
_duong_nho: dict = {}           # mã Drive thật -> đường dẫn đã tìm thấy


def ma_drive(p: str) -> str:
    """Mã thật trên Drive của một tệp hay thư mục do ứng dụng Google Drive quản lý. "" = chưa lên tới Drive (hoặc không đọc được)."""
    x = ""
    gia = os.environ.get("TISA_DRIVE_APP")
    if gia:
        return "" if os.path.exists(p + ".chua-len") else "GIA" + hashlib.sha1(_nfc(os.path.relpath(p, gia)).encode()).hexdigest()[:25]
    if sys.platform == "darwin":
        global _libc
        try:
            if _libc is None:
                _libc = ctypes.CDLL(ctypes.util.find_library("c") or "libc.dylib", use_errno=True)
                _libc.getxattr.restype = ctypes.c_ssize_t
                _libc.getxattr.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_uint32, ctypes.c_int]
            b = ctypes.create_string_buffer(256)
            n = _libc.getxattr(os.fsencode(p), b"com.google.drivefs.item-id#S", b, 256, 0, 0)
            x = b.raw[:n].decode("ascii", "ignore").strip("\0 \n") if n > 0 else ""
        except (OSError, AttributeError):
            x = ""
    elif os.name == "nt":
        try:
            with open(p + ":user.drive.id", "r", encoding="utf-8") as f:      # luồng phụ mà ứng dụng Google Drive cho Windows gắn vào từng tệp
                x = f.read(256).strip("\0 \n")
        except OSError:
            x = ""
    return x if re.fullmatch(r"[\w-]{15,}", x) and not x.startswith("local") else ""


def _md5(p: str) -> str:
    h = hashlib.md5()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(MB), b""):
            h.update(c)
    return h.hexdigest()


class DriveMay(D.Drive):
    """Cùng cách gọi với tisa_drive.Drive nhưng làm việc trên thư mục của ứng dụng Google Drive. Các hàm gộp (dem, tai_thu_muc, kiem_thu_muc) dùng lại của lớp gốc."""
    la_app = True

    def __init__(self, goc: str):
        super().__init__({})
        self.goc = os.path.realpath(goc)

    # ---- mã <-> đường dẫn
    def _ma(self, p: str) -> str:
        r = os.path.relpath(p, self.goc)
        return "root" if r == "." else "m_" + base64.urlsafe_b64encode(r.replace(os.sep, "/").encode("utf-8")).decode().rstrip("=")

    def duong(self, ma: str) -> str:
        ma = str(ma or "root")
        if ma == "root":
            return self.goc
        if ma.startswith("m_"):
            try:
                b = ma[2:]
                r = base64.urlsafe_b64decode(b + "=" * (-len(b) % 4)).decode("utf-8")
            except (ValueError, UnicodeError):
                raise D.LoiDrive("LOI: mã thư mục Drive không đúng.")
            p = os.path.normpath(os.path.join(self.goc, *r.split("/")))
            if p != self.goc and not p.startswith(self.goc + os.sep):
                raise D.LoiDrive("LOI: mã thư mục nằm ngoài Google Drive.")
            if not os.path.lexists(p):
                raise D.LoiDrive("LOI: không thấy mục này trong Google Drive nữa (đã dời hoặc đổi tên), chọn lại giúp em.")
            return p
        p = self.tim_theo_ma(ma)
        if not p:
            raise D.LoiDrive("LOI: không thấy mục này trong Drive của tài khoản đang nối. Mục được người khác chia sẻ thì bấm \"Thêm lối tắt vào Drive\" trước.")
        return p

    def tim_theo_ma(self, ma: str, giay: float = 20) -> str:
        """Đường dẫn của mục có mã Drive thật (link dán vào, thư mục đã chọn từ hồi nối bằng khoá). Tìm theo tầng, hết giờ thì thôi."""
        nho = _duong_nho.get(ma)
        if nho and nho.startswith(self.goc + os.sep) and ma_drive(nho) == ma:
            return nho
        han, tang = time.time() + giay, [self.goc]
        while tang and time.time() < han:
            sau = []
            for d in tang:
                if time.time() > han:
                    break
                try:
                    ds = list(os.scandir(d))
                except OSError:
                    continue
                for e in ds:
                    if ma_drive(e.path) == ma:
                        _duong_nho[ma] = e.path
                        return e.path
                    if e.is_dir() and not e.is_symlink():
                        sau.append(e.path)
            tang = sau
        return ""

    def _muc(self, p: str, st=None) -> dict:
        st = st or os.stat(p)
        ten = _nfc(os.path.basename(p))
        f = {"id": self._ma(p), "name": ten if p != self.goc else "Drive của tôi", "modifiedTime": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(st.st_mtime))}
        if os.path.isdir(p):
            f["mimeType"] = D.FOLDER
        elif ten.lower().endswith(_LOI_TAT):
            f["mimeType"] = "application/vnd.google-apps.shortcut"      # Google Docs, Sheets chỉ là lối tắt vài trăm byte, không có nội dung để chép
        else:
            f.update(mimeType="application/octet-stream", size=str(st.st_size))
        return f

    # ---- đọc
    def token(self) -> str:
        raise D.LoiDrive("LOI: đang nối bằng ứng dụng Google Drive, việc này cần nối bằng cách đăng nhập Google.")

    def _json(self, method, url, **kw):
        self.token()

    def liet_ke(self, cha: str = "root", truy_van: str = "", toi_da: int = 100000) -> list:
        d = self.duong(cha)
        ten = re.search(r"name = '((?:[^'\\]|\\.)*)'", truy_van or "")
        ten = _nfc(re.sub(r"\\(.)", r"\1", ten.group(1))) if ten else ""
        chi_tm = "mimeType = '%s'" % D.FOLDER in (truy_van or "")
        out = []
        try:
            ds = sorted(os.scandir(d), key=lambda e: _nfc(e.name).lower())
        except PermissionError:
            raise D.LoiDrive("LOI: máy chưa cho TISA Agent đọc thư mục Google Drive. Máy hỏi quyền thì bấm Cho phép rồi thử lại.")
        except OSError:
            raise D.LoiDrive("LOI: không mở được thư mục trong Google Drive. Kiểm tra ứng dụng Google Drive đang mở.")
        for e in ds:
            if e.name.startswith(".") or e.name in ("Icon\r", "desktop.ini") or e.name.endswith(".dang-chep") or (ten and _nfc(e.name) != ten):
                continue
            try:
                f = self._muc(e.path, e.stat())
            except OSError:
                continue
            if chi_tm and f["mimeType"] != D.FOLDER:
                continue
            out.append(f)
            if len(out) >= toi_da:
                break
        return out

    def thong_tin(self, ma: str) -> dict:
        p = self.duong(ma)
        f, x = self._muc(p), ma_drive(p)
        f["parents"] = [] if p == self.goc else [self._ma(os.path.dirname(p))]
        f["webViewLink"] = ("https://drive.google.com/%s%s" % (("drive/folders/", x) if os.path.isdir(p) else ("file/d/", x + "/view"))) if x else ""
        return f

    def gioi_thieu(self) -> dict:
        return {"email": next((x["email"] for x in tim_app()["ds"] if os.path.realpath(x["goc"]) == self.goc), ""), "trong": None}

    # ---- ghi
    def tao_thu_muc(self, ten: str, cha: str = "root", neu_co_thi_dung: bool = True) -> dict:
        ten = _nfc(re.sub(r"[/\\:\0]", "_", str(ten or "")).strip()) or "Thư mục mới"
        for f in self.liet_ke(cha, "name = '%s' and mimeType = '%s'" % (ten.replace("\\", "\\\\").replace("'", "\\'"), D.FOLDER)) if neu_co_thi_dung else []:
            return f
        d, p, i = self.duong(cha), "", 1
        while not p or os.path.exists(p):
            p, i = os.path.join(d, ten if i == 1 else "%s (%d)" % (ten, i)), i + 1
        try:
            os.mkdir(p)
        except OSError as e:
            raise D.LoiDrive("LOI: không tạo được thư mục trong Google Drive (%s)." % type(e).__name__)
        return self._muc(p)

    def tai_len(self, duong_dan: str, cha: str = "root", ten: str = "", khuc: int = D.KHUC, tien_do=None, ghi_de: bool = False) -> dict:
        """Chép vào thư mục Google Drive rồi chờ ứng dụng đưa lên. Trả "da_len": False nếu hết giờ chờ mà chưa lên (tệp vẫn nằm trong hàng của ứng dụng).
        ghi_de: gói sao lưu làm lại thì thay đúng tệp cùng tên (Drive tự giữ phiên bản cũ), không đẻ thêm "tên (2)"."""
        tep = Path(duong_dan).expanduser()
        if not tep.is_file():
            raise D.LoiDrive("LOI: không thấy tệp %s" % tep)
        kt, d = tep.stat().st_size, self.duong(cha)
        ten = _nfc(re.sub(r"[/\\:\0]", "_", ten or tep.name))
        dich, da_co = os.path.join(d, ten), False
        if os.path.isfile(dich) and os.path.getsize(dich) == kt and (not ghi_de or _md5(dich) == _md5(str(tep))):
            da_co = True
        else:
            if shutil.disk_usage(self.goc).free < kt + 2048 * MB:
                raise D.LoiDrive("LOI: máy còn quá ít chỗ trống để chuyển qua ứng dụng Google Drive.")
            goc_ten, duoi, i = os.path.splitext(ten)[0], os.path.splitext(ten)[1], 2
            while os.path.exists(dich) and not ghi_de:
                dich, i = os.path.join(d, "%s (%d)%s" % (goc_ten, i, duoi)), i + 1
            tam = dich + ".dang-chep"
            try:
                da = 0
                with open(tep, "rb") as a, open(tam, "wb") as b:
                    for c in iter(lambda: a.read(4 * MB), b""):
                        b.write(c)
                        da += len(c)
                        if tien_do:
                            tien_do(da // 2, kt)
                if os.path.getsize(tam) != kt:
                    raise D.LoiDrive("LOI: bản chép sang Google Drive thiếu dung lượng.")
                os.replace(tam, dich)
            except OSError as e:
                raise D.LoiDrive("LOI: không chép được vào thư mục Google Drive (%s)." % type(e).__name__)
            finally:
                if os.path.exists(tam):
                    os.unlink(tam)
        han = time.time() + (0 if da_co else max(600, kt / (100 * 1024)))       # mạng chậm nhất 100 KB mỗi giây
        while not ma_drive(dich) and time.time() < han:
            if tien_do:
                tien_do(kt // 2, kt)                                            # để nút Dừng của phần gọi vẫn ăn trong lúc chờ
            time.sleep(1 if kt < 20 * MB else 3)
        x = self.thong_tin(self._ma(dich))
        if tien_do:
            tien_do(kt, kt)
        return {"id": x["id"], "ten": x["name"], "dung_luong": kt, "khop_dung_luong": os.path.getsize(dich) == kt, "khop_md5": True, "link": x["webViewLink"], "da_co": da_co,
                "da_len": bool(x["webViewLink"])}

    def chep_ve(self, ma: str, dich: Path, tong: int = 0) -> int:
        p = self.duong(ma)
        dich.parent.mkdir(parents=True, exist_ok=True)
        part = dich.with_name(dich.name + ".part")
        try:
            shutil.copyfile(p, part)
            n = part.stat().st_size
            if tong and n != tong:
                raise D.LoiDrive("LOI: tệp từ Google Drive về thiếu dung lượng.")
            os.replace(part, dich)
            return n
        except OSError as e:
            raise D.LoiDrive("LOI: không lấy được tệp từ Google Drive (%s). Kiểm tra mạng và ứng dụng Google Drive." % type(e).__name__)
        finally:
            part.unlink(missing_ok=True)

    def doi_ten(self, ke_hoach: list, tep_hoan_tac: Path | None = None) -> dict:
        D.DIR.mkdir(parents=True, exist_ok=True)
        ht = tep_hoan_tac or D.DIR / ("drive-hoan-tac-%s.json" % time.strftime("%Y%m%d-%H%M%S"))
        ht.write_text(json.dumps([{"id": x["id"], "cu": x["cu"], "moi": x["moi"]} for x in ke_hoach], ensure_ascii=False), encoding="utf-8")
        da, loi = 0, []
        for x in ke_hoach:
            try:
                p = self.duong(x["id"])
                q = os.path.join(os.path.dirname(p), re.sub(r"[/\\:\0]", "_", x["moi"]))
                if os.path.exists(q):
                    raise D.LoiDrive("đã có tên này")
                os.rename(p, q)
                da += 1
            except (OSError, D.LoiDrive) as e:
                loi.append({"id": x["id"], "ly_do": str(e)[:80]})
        return {"da_doi": da, "loi": loi, "tep_hoan_tac": str(ht)}

    def chia_se(self, ma: str, vai_tro: str = "reader", loai: str = "anyone", email: str = "") -> dict:
        raise D.LoiDrive("LOI: đang nối bằng ứng dụng Google Drive nên không chia sẻ thay anh được. Mở link này rồi bấm Chia sẻ: %s" % (self.thong_tin(ma)["webViewLink"] or "(tệp chưa lên xong)"))

    def lay_link(self, ma: str) -> dict:
        t = self.thong_tin(ma)
        return {"id": ma, "ten": t["name"], "link": t["webViewLink"], "link_tai": ""}


# ---------------------------------------------------------------- đang nối bằng cách nào
def _goc_app() -> str:
    """Thư mục ứng dụng Drive chủ đã chọn, "" nếu giờ không còn thấy (tắt ứng dụng, đăng xuất)."""
    chon = _doc().get("goc") or ""
    ds = tim_app()["ds"]
    if any(x["goc"] == chon for x in ds):
        return chon
    if chon and len(ds) == 1 and ds[0]["email"] == (_doc().get("app_email") or ""):
        return ds[0]["goc"]             # khôi phục dữ liệu sang máy khác, hoặc Windows đổi chữ ổ đĩa: vẫn đúng tài khoản đó
    return ""


def cach() -> str:
    """"app", "api" hoặc "" (chưa nối). Ứng dụng đang tắt thì coi như mất nối, KHÔNG tự nhảy sang tài khoản khác còn khoá trên máy (lên nhầm Drive)."""
    c = _doc().get("cach")
    if c == "app":
        return "app" if _goc_app() else ""
    return "api" if c != "tat" and D.da_dang_nhap() else ""


def da_noi() -> bool:
    return bool(cach())


def mo():
    """Drive đang nối: mọi phần của TISA Agent gọi hàm này thay vì tự mở Drive riêng."""
    c = cach()
    if c == "app":
        return DriveMay(_goc_app())
    if c == "api":
        return D.Drive()
    if _doc().get("cach") == "app":
        raise D.LoiDrive("CHUA_DANG_NHAP: Không thấy ứng dụng Google Drive trên máy này nữa. Mở ứng dụng Google Drive và đăng nhập lại, hoặc nối lại ở mục Google Drive trên menu.")
    raise D.LoiDrive("CHUA_DANG_NHAP: Chưa nối Google Drive. Nối một lần ở mục Google Drive (nhóm Kết nối trên menu).")


def _ung_dung():
    """Phần cài và mở ứng dụng Google Drive. None: máy không có ứng dụng này (Linux), hoặc đang thử với thư mục giả."""
    if sys.platform not in ("darwin", "win32") or (os.environ.get("TISA_DRIVE_APP") and not os.environ.get("TISA_DRIVE_THU")):
        return None
    try:
        import tisa_drive_may as dm
        return dm
    except Exception:  # noqa: BLE001
        return None


def goi_day(bao=None, giay: float = 90) -> bool:
    """Đang nối bằng ứng dụng mà ứng dụng chưa chạy (vừa mở máy, lỡ thoát): mở lên rồi đợi thư mục hiện ra. Đang chạy hay nối bằng khoá thì không làm gì."""
    dm = _ung_dung() if _doc().get("cach") == "app" else None
    if dm is None or not dm.co_app() or (_goc_app() and dm.dang_chay()):
        return False
    if bao:
        bao("Đang mở ứng dụng Google Drive")
    dm.mo_app()
    het = time.time() + giay
    while not _goc_app() and time.time() < het:
        time.sleep(2)
        if bao:
            bao("Đang đợi Google Drive mở xong")
    return bool(_goc_app())


def ung_dung(viec: str) -> dict:
    """Nút Cài giúp tôi và Mở Google Drive trên trang."""
    dm = _ung_dung()
    if dm is None:
        raise D.LoiDrive("LOI: Google Drive chỉ có ứng dụng cho Windows và Mac. Máy này nối bằng cách đăng nhập Google.")
    try:
        return dm.cai() if viec == "cai" else dm.mo_app()
    except dm.tk.LoiCong as e:
        raise D.LoiDrive("LOI: " + str(e))


def cai_app_toi_dau() -> dict:
    """Cho cộng sự: máy này cài được ứng dụng Google Drive không, đã cài chưa, đang tải tới đâu."""
    dm = _ung_dung()
    v = dict(dm._viec) if dm else {}
    return {"duoc": dm is not None, "da_cai": bool(dm and dm.co_app()), "dang_lam": v.get("chu", "") if v.get("buoc") else "", "loi": v.get("loi", "")}


def noi_theo(duong: str) -> bool:
    """Chủ vừa nối thư mục Google Drive ở trang khác (Tài khoản TISA): dùng luôn cho cả TISA Agent, khỏi nối lần hai. Đã nối rồi, hoặc chủ đã bấm Ngắt, thì thôi."""
    if _doc().get("cach") or da_noi():
        return False
    for x in tim_app()["ds"]:
        try:
            if os.path.samefile(x["goc"], duong):
                dung_app(x["goc"])
                threading.Thread(target=_dat_san, name="tisa-drive-dat-san", daemon=True).start()
                return True
        except (OSError, D.LoiDrive):
            continue
    return False


def _dat_san() -> None:
    try:
        kiem_noi()
    except Exception:  # noqa: BLE001 - trang Google Drive có nút Kiểm tra kết nối để làm lại
        pass


_nho = {"t": 0.0, "khoa": "", "kq": None}


def tai_khoan(moi: bool = False) -> dict:
    """{"email", "trong", "loi"} của tài khoản đang nối, đọc thật từ Drive, nhớ 5 phút."""
    c = cach()
    if not c:
        return {"email": "", "trong": None, "loi": ""}
    if not moi and _nho["kq"] and _nho["khoa"] == c and time.time() - _nho["t"] < 300:
        return _nho["kq"]
    try:
        kq = dict(mo().gioi_thieu(), loi="")
    except Exception as e:  # noqa: BLE001
        kq = {"email": "", "trong": None, "loi": gon_loi(e)}
    _nho.update(t=time.time(), khoa=c, kq=kq)
    return kq


def gon_loi(e) -> str:
    return re.sub(r"^[A-Z_]{3,}:\s*", "", str(e) or type(e).__name__)[:300]


def quen() -> None:
    _nho["t"] = 0.0
    for ten in ("tisa_kho_tep",):
        m = sys.modules.get(ten)
        if m is not None:
            try:
                m._noi["t"] = 0.0
            except Exception:  # noqa: BLE001
                pass


def dung_app(goc: str = "") -> dict:
    t = tim_app()
    x = next((x for x in t["ds"] if x["goc"] == goc), None) if goc else (t["ds"][0] if t["ds"] else None)
    if not x:
        raise D.LoiDrive("LOI: " + ("Máy chưa cho TISA Agent đọc thư mục Google Drive. Mở Cài đặt máy, mục Quyền riêng tư, cho phép rồi thử lại." if t["cam"] else
                                    "Chưa thấy ứng dụng Google Drive đã đăng nhập trên máy chạy TISA Agent."))
    try:
        os.listdir(x["goc"])
    except OSError:
        raise D.LoiDrive("LOI: Máy chưa cho TISA Agent đọc thư mục Google Drive. Máy hỏi quyền thì bấm Cho phép rồi thử lại.")
    _luu(cach="app", goc=x["goc"], app_email=x["email"], luc=time.time())
    _bo_email()
    quen()
    return x


def _bo_email() -> None:
    try:
        import tisa_kho_drive as K
        K.luu_cau_hinh(email="", email_luc=0)
    except Exception:  # noqa: BLE001
        pass


def dung_api() -> None:
    """Gọi ngay khi đăng nhập Google xong: từ đây mọi phần đi bằng tài khoản vừa đăng nhập."""
    _luu(cach="api", luc=time.time())
    _bo_email()
    quen()


def ngat() -> bool:
    """Ngắt hẳn: thôi dùng ứng dụng Drive và bỏ quyền đăng nhập Google đang cất (khoá OAuth của chủ vẫn giữ để đăng nhập lại cho nhanh)."""
    ok = D._kc().xoa(D.DICH_VU) if D.da_dang_nhap() else True
    _luu(cach="tat", goc="")
    _bo_email()
    quen()
    return ok


# ---------------------------------------------------------------- kiểm thật và đặt sẵn chỗ cho từng phần
def _phan() -> list:
    """Các phần đang dùng Drive và thư mục của chúng: [(khoa, hàm đọc {id,ten,duong}, hàm đặt)]."""
    import tisa_kho_drive as K
    import tisa_sao_luu as S
    return [("sao_luu", lambda: S.cau_hinh().get("thu_muc") or {}, lambda m: S.luu_cau_hinh({"thu_muc": m})),
            ("ket_qua", lambda: K.cau_hinh().get("ket_qua") or {}, lambda m: K.luu_cau_hinh(ket_qua=m)),
            ("lam_viec", lambda: K.cau_hinh().get("lam_viec") or {}, lambda m: K.luu_cau_hinh(lam_viec=m))]


def _hop_cach(ma: str) -> bool:
    """Mã thư mục đã nhớ có dùng được với cách nối hiện tại không (mã "m_..." chỉ hiểu được khi nối bằng ứng dụng)."""
    return bool(ma) and not (ma.startswith("m_") and cach() == "api")


def _con_mo_duoc(d, ma: str) -> bool:
    """Hỏi Drive thật: thư mục đã nhớ còn mở được bằng tài khoản này không (đổi tài khoản, thư mục đã xoá). Lỗi mạng thì coi như còn, không thay chỗ của chủ."""
    if not _hop_cach(ma):
        return False
    try:
        d.thong_tin(ma)
        return True
    except D.LoiDrive as e:
        return not re.search(r"Drive trả 40[34]|không thấy mục này", str(e))


def thu_muc_goc(d, ten: str = TEN_THU_MUC, cha: str = "root") -> dict:
    """Thư mục gốc trên Drive. Drive đã có thư mục mang tên cũ của phần mềm thì dùng tiếp đúng thư mục đó, không tạo thêm cái thứ hai."""
    cu = ten.replace(tisa_ten.TEN, tisa_ten.TEN_CU)
    for f in d.liet_ke(cha, "name = '%s' and mimeType = '%s'" % (cu.replace("\\", "\\\\").replace("'", "\\'"), D.FOLDER)) if cu != ten else []:
        return f
    return d.tao_thu_muc(ten, cha)


def kiem_noi(dat_san: bool = True) -> dict:
    """Kiểm THẬT: tạo (hoặc thấy) thư mục "TISA Agent", ghi một tệp, đọc lại đúng nội dung. Đạt thì đặt sẵn thư mục cho phần nào chưa có.
    Không bật tự động gì: chỉ chọn chỗ, tải lên hay chép về vẫn do chủ bật."""
    d = mo()
    t = thu_muc_goc(d)
    tam = D.DIR / ("drive-kiem-%d" % os.getpid())
    tam.mkdir(parents=True, exist_ok=True)
    try:
        a, b = tam / TEP_LOI_NHAN, tam / "doc-lai"
        a.write_text(LOI_NHAN, encoding="utf-8")
        r = d.tai_len(str(a), t["id"], TEP_LOI_NHAN)
        import tisa_kho_drive as K
        K._tai_tep(d, r["id"], b, tong=a.stat().st_size)
        if b.read_bytes() != a.read_bytes():
            raise D.LoiDrive("LOI: ghi lên Drive được nhưng đọc lại không đúng.")
        if r.get("da_len") is False:
            raise D.LoiDrive("LOI: đã chép vào thư mục Google Drive nhưng ứng dụng chưa đưa lên được. Kiểm tra mạng và xem ứng dụng Google Drive có đang tạm dừng không.")
    finally:
        shutil.rmtree(tam, ignore_errors=True)
    dat = []
    if dat_san:
        for khoa, doc, ghi in _phan():
            if _con_mo_duoc(d, doc().get("id") or ""):
                continue
            ten = CON.get(khoa)
            m = d.tao_thu_muc(ten, t["id"]) if ten else t
            ghi({"id": m["id"], "ten": m["name"], "duong": " › ".join(["Drive của tôi", t["name"]] + ([ten] if ten else []))})
            dat.append(khoa)
    tk = tai_khoan(True)
    _luu(kiem_luc=time.time(), kiem_cach=cach())
    return {"ok": True, "cach": cach(), "email": tk["email"], "dat_san": dat, "thu_muc": t["name"], "link": d.thong_tin(t["id"]).get("webViewLink", "")}


# ---------------------------------------------------------------- trạng thái cho trang
def _vps() -> dict:
    """TISA Agent này là VPS thì Google Drive nằm ở máy tính của chủ (tisa_drive_vps.py). {} ở máy tính."""
    try:
        import tisa_drive_vps
        return tisa_drive_vps.xem()
    except Exception:  # noqa: BLE001
        return {}


def nhanh() -> dict:
    """Vài mili giây, không ra mạng: để canh tiến độ lúc Đạt đang nối."""
    import tisa_kho_drive as K
    c, j = cach(), _doc()
    a = tim_app() if not c else {"ds": [], "cam": False}
    dm = _ung_dung() if not c else None
    return {"ok": True, "cach": c, "da_noi": bool(c), "co_khoa": K.co_client(), "dang_nhap": D.dang_nhap_trang_thai(), "app": a["ds"], "app_cam": a["cam"],
            "cai": {"duoc": dm is not None, "co": bool(dm and dm.co_app()), "viec": dict(dm._viec) if dm else {}, "trang_tai": dm.TRANG_TAI if dm else ""},
            "mat_app": j.get("cach") == "app" and not c, "da_kiem": bool(c) and j.get("kiem_cach") == c and float(j.get("kiem_luc") or 0) >= float(j.get("luc") or 0) and bool(j.get("kiem_luc")),
            "he": {"darwin": "mac", "win32": "win"}.get(sys.platform, "khac"), "may": _ten_may(), "vps": {} if c else _vps()}


def _ten_may() -> str:
    import socket
    try:
        import tisa_nhieu_may as nm
        t = str(nm.ten_may() or "")
        if t:
            return t[:40]
    except Exception:  # noqa: BLE001
        pass
    return (socket.gethostname().split(".")[0] or "máy này")[:40]


def tong() -> dict:
    r = nhanh()
    r.update(tai_khoan() if r["da_noi"] else {"email": "", "trong": None, "loi": ""})
    p = {}
    try:
        import tisa_sao_luu as S
        c, t = S.cau_hinh(), S._tt()
        p["sao_luu"] = {"thu_muc": c.get("thu_muc") or {}, "bat": bool(c.get("bat")), "lan_cuoi": t.get("lan_cuoi_ok") or 0, "loi": gon_loi(t.get("loi")) if t.get("loi") else ""}
        p["tai_khoan"] = S.tu_tai_khoan()
    except Exception:  # noqa: BLE001
        pass
    try:
        import tisa_kho_drive as K
        c = K.trang_thai()
        p["kho"] = {"lam_viec": c.get("lam_viec") or {}, "ket_qua": c.get("ket_qua") or {}, "tu_ve": c["tu_ve"], "tu_len": c["tu_len"], "ve_luc": (c.get("ve") or {}).get("luc") or 0,
                    "len_luc": (c.get("len") or {}).get("luc") or 0}
    except Exception:  # noqa: BLE001
        pass
    try:
        import tisa_kho_tep as T
        h = T.drive_tien_do()
        p["kho_tep"] = {"cho": h.get("con_n") or 0, "tu_dong": bool(T.cai_dat().get("tu_drive")), "ngay": T.cai_dat().get("drive_ngay") or 0}
    except Exception:  # noqa: BLE001
        pass
    r["phan"] = p
    r["thieu_cho"] = [k for k, doc, _ in (_phan() if r["da_noi"] else []) if not _hop_cach(doc().get("id") or "")]
    return r


def dan_link(link: str) -> None:
    """Mở TISA Agent từ máy khác (điện thoại, laptop) thì trang Google trả về 127.0.0.1 của máy đó và báo không vào được. Dán địa chỉ ấy vào đây: máy chủ
    tự chuyển cho cổng đang chờ của chính nó. Chỉ nhận đúng cổng và chỉ lấy hai tham số code, state."""
    u = urllib.parse.urlparse(str(link or "").strip())
    q = urllib.parse.parse_qs(u.query)
    sv = D._dn.get("may_chu")
    if D.dang_nhap_trang_thai() != "cho" or sv is None:
        raise D.LoiDrive("LOI: Phiên đăng nhập đã hết giờ. Bấm Đăng nhập Google để làm lại.")
    if u.hostname not in ("127.0.0.1", "localhost") or u.port != sv.server_port or not q.get("code") or not q.get("state"):
        raise D.LoiDrive("LOI: Địa chỉ chưa đúng. Sau khi bấm Cho phép, chép nguyên địa chỉ bắt đầu bằng http://127.0.0.1 trên thanh địa chỉ.")
    urllib.request.urlopen("http://127.0.0.1:%d/?%s" % (sv.server_port, urllib.parse.urlencode({"code": q["code"][0], "state": q["state"][0]})), timeout=40).read()


# ---------------------------------------------------------------- lời giao việc cho Đạt Đấu Nối
def loi_dat() -> str:
    return "\n".join([
        "NỐI GOOGLE DRIVE CHO TISA Agent, làm TỪ ĐẦU ĐẾN KHI XONG. Các bước ở ngay dưới: làm luôn, KHÔNG đọc trước các skill (kẹt mới mở dq-ho-tro-ket-noi phần Google Drive và dq-dau-noi-cong-cu/references/20-google-workspace.md).",
        "Đây là kết nối CHUNG: Kho tệp, Kho tư liệu, Sao lưu, Dựng video và cả đội đều dùng. Anh không rành kỹ thuật, anh CHỈ đăng nhập Google và bấm Cho phép; mọi việc còn lại là của em.",
        "",
        "THẾ NÀO LÀ XONG: tisa_drive_do op=kiem_noi trả về \"DAT\". Chưa có chữ đó thì CHƯA XONG: không được kết thúc lượt, không được giao lại việc cho anh. Lỗi thì đọc lỗi, tự sửa, thử đường khác rồi kiểm lại.",
        "",
        "CÁC BƯỚC (bước nào đã xong thì bỏ qua):",
        "1. tisa_drive_do op=trang_thai. \"da_noi\": true thì nhảy thẳng tới bước 5. Có \"app_san\" (ứng dụng Google Drive đã đăng nhập trên máy) thì gọi op=dung_app rồi tới bước 5, khỏi cần khóa.",
        "2. Có \"co_oauth_client\": true thì nhảy tới bước 4. Chưa có khóa mà \"cai_app\".\"duoc\" là true (Windows, Mac) thì đi đường DỄ: gọi op=cai_app. TISA Agent tải ứng dụng Google Drive từ Google rồi mở trình cài, đã cài thì mở ứng dụng lên. Nhờ anh bấm theo trình cài rồi đăng nhập Gmail trong cửa sổ Google Drive. Cứ 20 đến 30 giây gọi op=trang_thai một lần, thấy \"app_san\" thì op=dung_app rồi tới bước 5.",
        "   Chỉ lấy khóa khi máy không cài được ứng dụng (Linux, trình cài lỗi hai lần) hoặc anh muốn dùng tài khoản khác với tài khoản trong ứng dụng: mở https://console.cloud.google.com bằng đúng trình duyệt anh đã chọn. Chưa đăng nhập Google thì dùng wait_user, nói anh đăng nhập ngay trong trang đó, xong em làm tiếp. Google hỏi đồng ý điều khoản lần đầu thì cũng nhờ anh bấm.",
        "   Dùng project TISA Agent sẵn có hoặc tạo mới. Bật Google Drive API: https://console.cloud.google.com/apis/library/drive.googleapis.com . Google Auth Platform: loại External, tên TISA Agent, email của chính anh, rồi bấm Publish app (để quyền không hết hạn sau 7 ngày).",
        "3. Tạo OAuth client ID loại \"Desktop app\". Cất Client ID và Client secret bằng tisa_browser_do op=luu_keychain ten=drive-client truong=client_id, rồi truong=client_secret (giá trị đi thẳng từ trang vào kho khóa, KHÔNG đọc ra, KHÔNG chép vào chat).",
        "4. tisa_drive_do op=dang_nhap, mở địa chỉ trả về trong trình duyệt đã chọn, wait_user để anh chọn tài khoản và bấm Cho phép (Google báo \"chưa được xác minh\" thì bấm Nâng cao rồi Tiếp tục; có ô quyền thì tick hết). Kiểm bằng op=dang_nhap_xem; hết giờ thì gọi lại op=dang_nhap.",
        "5. tisa_drive_do op=kiem_noi: máy tự tạo thư mục \"TISA Agent\" trên Drive, ghi thử, đọc lại, đặt sẵn chỗ cho Sao lưu và Kho tư liệu. Trả \"DAT\" là xong; trả lỗi thì sửa đúng lỗi đó rồi gọi lại.",
        "",
        "BÁO TIẾN ĐỘ: mỗi khi sang giai đoạn mới viết MỘT dòng mở đầu đúng dạng \"Bước N/4: <việc đang làm>\" theo 4 giai đoạn: 1 Xem máy có sẵn gì; 2 Chuẩn bị Google Drive (cài ứng dụng hoặc lấy khóa); 3 Anh đăng nhập Google; 4 Kiểm tra và đặt chỗ. Xong viết dòng \"ĐÃ NỐI XONG\" kèm tài khoản Google và một câu anh dùng được gì ngay.",
        "LUẬT: KHÔNG đọc hay chép Client secret, mật khẩu, mã xác thực ra chat. Chỉ dừng nhờ anh ở: đăng nhập, mật khẩu, mã xác thực, CAPTCHA, đồng ý điều khoản, bấm Cho phép. Không tạo tài khoản thanh toán, không nhập thẻ. Không xóa gì trên Drive.",
    ])


# ---------------------------------------------------------------- đường API
def gan(app) -> None:
    import asyncio
    from fastapi import Request
    from fastapi.responses import HTMLResponse, JSONResponse
    globals()["Request"] = Request

    async def than(request: Request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    async def lam(ham, *a):
        try:
            r = await asyncio.to_thread(ham, *a)
            return JSONResponse(dict(r if isinstance(r, dict) else {}, ok=True), headers={"cache-control": "no-store"})
        except (D.LoiDrive, ValueError, OSError) as e:
            return JSONResponse({"ok": False, "error": gon_loi(e)}, status_code=400)

    @app.get("/tisa-drive/")
    async def _trang():
        try:
            return HTMLResponse((ROOT / "dashboard" / "tisa-drive.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})
        except OSError:
            return HTMLResponse("Thiếu trang Google Drive", status_code=500)

    @app.get("/tisa-drive/api/nhanh")
    async def _nh():
        return await lam(nhanh)

    @app.get("/tisa-drive/api/tong")
    async def _tg():
        return await lam(tong)

    @app.get("/tisa-drive/api/loi-dat")
    async def _ld():
        return {"ok": True, "loi": loi_dat()}

    @app.post("/tisa-drive/api/kiem")
    async def _k():
        return await lam(kiem_noi)

    @app.post("/tisa-drive/api/dung-app")
    async def _da(request: Request):
        b = await than(request)
        return await lam(dung_app, str(b.get("goc") or ""))

    @app.post("/tisa-drive/api/ung-dung")
    async def _ud(request: Request):
        b = await than(request)
        return await lam(ung_dung, "cai" if b.get("viec") == "cai" else "mo")

    @app.post("/tisa-drive/api/dan-link")
    async def _dl(request: Request):
        b = await than(request)
        return await lam(dan_link, str(b.get("link") or ""))

    @app.post("/tisa-drive/api/bo-nao")
    async def _bn():
        import tisa_sao_luu
        return await lam(lambda: tisa_sao_luu.dua_bo_nao(_goc_app()))

    @app.post("/tisa-drive/api/ngat")
    async def _ng():
        return await lam(lambda: {"da_ngat": ngat()})
