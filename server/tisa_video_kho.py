"""Kho chung của Trình dựng video (Đợt 3 V4.12): font, nhạc nền, hiệu ứng âm, B-roll/tư liệu, phong cách, thiết lập edit.

Nằm ở <gốc video>/_kho/ (gốc video = STATE_DIR/video hoặc TISA_VIDEO_DIR), dùng chung cho mọi dự án:
  font/      tệp .ttf/.otf/.woff2 + chỉ mục ds.json [{id, ten, tep, nhom}]
  nhac/      nhạc nền không lời .mp3/.m4a/.wav + ds.json [{id, ten, tep, dai, nhom}]
  sfx/       hiệu ứng âm + ds.json [{id, ten, tep, dai, nhom, quyen}]
  broll/     video/ảnh tư liệu học viên tải lên + ảnh nhỏ + ds.json [{id, ten, tep, loai, dai, w, h, the[], anh_nho}]
  phong-cach/<id>/  nền, icon, tiếng riêng của từng bộ phong cách (chỉ mục ở dashboard/tisa-video/phong-cach.json)
  thiet-lap.json    các bộ "Thiết lập edit" đã lưu
Tên tệp trong kho luôn là chữ không dấu an toàn (TEP_RE), tên hiển thị giữ tiếng Việt trong ds.json.
Dùng trong dự án: chép (liên kết cứng nếu được) vào media/ của dự án để xuất video không phải đọc ngoài thư mục dự án.
"""
from __future__ import annotations

import json
import os
import re
import secrets
import shutil
import threading
import time
import unicodedata
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

LOAI_KHO = ("font", "nhac", "sfx", "broll")
DUOI_KHO = {
    "font": (".ttf", ".otf", ".woff", ".woff2"),
    "nhac": (".mp3", ".m4a", ".wav", ".aac", ".ogg"),
    "sfx": (".mp3", ".m4a", ".wav", ".ogg"),
    "broll": (".mp4", ".mov", ".m4v", ".webm", ".jpg", ".jpeg", ".png", ".webp"),
}
TEP_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")
_khoa = threading.Lock()


def khong_dau(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s or "")).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def ten_tep(ten: str, duoi: str, co_san: set) -> str:
    goc = re.sub(r"[^A-Za-z0-9]+", "-", khong_dau(ten)).strip("-").lower()[:70] or "tep"
    t = goc + duoi
    i = 2
    while t in co_san:
        t = "%s-%d%s" % (goc, i, duoi)
        i += 1
    return t


def thu_kho(goc: Path, loai: str = "") -> Path:
    p = goc / "_kho" / loai if loai else goc / "_kho"
    p.mkdir(parents=True, exist_ok=True)
    return p


def doc_ds(goc: Path, loai: str) -> List[dict]:
    f = thu_kho(goc, loai) / "ds.json"
    try:
        j = json.loads(f.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return []
    thu = f.parent
    return [x for x in j if isinstance(x, dict) and TEP_RE.match(str(x.get("tep") or "")) and (thu / x["tep"]).is_file()]


def ghi_ds(goc: Path, loai: str, ds: List[dict]) -> None:
    f = thu_kho(goc, loai) / "ds.json"
    tam = f.with_suffix(".tam")
    tam.write_text(json.dumps(ds, ensure_ascii=False, indent=0), encoding="utf-8")
    os.replace(tam, f)


def tom_tat(goc: Path) -> dict:
    """Mọi thứ trong kho, gọn cho giao diện. B-roll gồm cả tư liệu ở các nguồn đã nối (thư mục trên máy, Drive)."""
    ra: Dict[str, Any] = {}
    for loai in LOAI_KHO:
        ra[loai] = ds_broll(goc) if loai == "broll" else doc_ds(goc, loai)
    ra["nguon"] = [{k: v for k, v in x.items() if k != "bo"} for x in doc_nguon(goc)]
    return ra


def tep_kho(goc: Path, loai: str, tep: str) -> Optional[Path]:
    if loai not in LOAI_KHO + ("phong-cach",) or not tep:
        return None
    phan = [x for x in tep.split("/") if x]
    if not phan or len(phan) > 3 or any(not TEP_RE.match(x) for x in phan):
        return None
    f = thu_kho(goc, loai).joinpath(*phan)
    try:
        f.resolve().relative_to(thu_kho(goc, loai).resolve())
    except ValueError:
        return None
    return f if f.is_file() else None


def lien_ket(nguon: Path, dich: Path) -> None:
    dich.parent.mkdir(parents=True, exist_ok=True)
    if dich.exists():
        return
    try:
        os.link(nguon, dich)
    except OSError:
        shutil.copyfile(nguon, dich)


# ------------------------------------------------------------------ nạp kho từ một thư mục trên máy (bộ tài nguyên của chủ)
def _nhom_sfx(ten: str) -> str:
    t = khong_dau(ten).lower()
    for nhom, tu in (("chuyen", ("woosh", "whoosh", "swoosh", "swish", "wind", "slide", "transition", "reverse", "film burn")),
                     ("nhan", ("hit", "boom", "impact", "punch", "rock", "drop", "sword", "shock", "downer")),
                     ("bat", ("click", "pop", "toggle", "keyboard", "typing", "pac", "camera", "shutter", "bouncing", "boing", "blink")),
                     ("sang", ("ding", "bell", "twinkle", "magic", "correct", "win", "level", "coin", "power", "notification", "ring", "sparkle")),
                     ("cang", ("heartbeat", "rise", "riser", "cinematic", "alert", "glitch", "digital", "electric", "metallic")),
                     ("vui", ("wow", "aww", "huh", "comedy", "womp", "cheer", "applause", "brass", "piano", "wrong", "scratch", "whistle"))):
        if any(x in t for x in tu):
            return nhom
    return "khac"


def nap_tu_thu_muc(goc: Path, nguon: Path, loai: str, tham_do: Callable[[Path], dict], quyen: str = "",
                   bo_trung: bool = True, bao: Optional[Callable[[str], None]] = None) -> int:
    """Chép mọi tệp hợp lệ trong `nguon` (đệ quy) vào kho `loai`. Trả số tệp mới."""
    duoi_ok = DUOI_KHO[loai]
    thu = thu_kho(goc, loai)
    with _khoa:
        ds = doc_ds(goc, loai)
        co_tep = {x["tep"] for x in ds}
        da_co = {(x.get("ten_goc") or "", x.get("co") or 0) for x in ds}
        dau_van = {}
        moi = 0
        for f in sorted(nguon.rglob("*")):
            if not f.is_file() or f.suffix.lower() not in duoi_ok or f.name.startswith("."):
                continue
            co = f.stat().st_size
            if (f.name, co) in da_co:
                continue
            ten = re.sub(r"[_ ]+\d+$", "", f.stem) if bo_trung else f.stem
            if bo_trung and (ten.lower(), co) in dau_van:      # "Bài A.mp3" và "Bài A_1.mp3" giống hệt nhau
                continue
            dau_van[(ten.lower(), co)] = 1
            tep = ten_tep(ten, f.suffix.lower(), co_tep)
            shutil.copyfile(f, thu / tep)
            co_tep.add(tep)
            x: Dict[str, Any] = {"id": secrets.token_hex(4), "ten": re.sub(r"^\d+\s*-\s*", "", ten).strip() or ten, "tep": tep,
                                 "ten_goc": f.name, "co": co}
            if loai in ("nhac", "sfx"):
                x["dai"] = round(float(tham_do(thu / tep).get("dai") or 0), 2)
            if loai == "sfx":
                x["nhom"] = _nhom_sfx(ten)
                m = re.match(r"^(\d+)", f.stem)
                if m:
                    x["so"] = int(m.group(1))
            if loai == "font":
                x["nhom"] = _nhom_font(ten)
            if quyen:
                x["quyen"] = quyen
            ds.append(x)
            moi += 1
            if bao and moi % 20 == 0:
                bao("%s: %d tệp" % (loai, moi))
        ghi_ds(goc, loai, ds)
    return moi


def _nhom_font(ten: str) -> str:
    t = khong_dau(ten).lower()
    if any(x in t for x in ("script", "hand", "brush", "sign", "viet tay", "calligraph", "dancing", "pacifico", "vina")):
        return "viet_tay"
    if any(x in t for x in ("serif", "lora", "playfair", "times", "garamond", "cormorant", "merriweather", "baskerville")):
        return "co_chan"
    if any(x in t for x in ("display", "black", "heavy", "bebas", "anton", "impact", "oswald", "bungee", "lobster")):
        return "tieu_de"
    return "khong_chan"


# ------------------------------------------------------------------ B-roll / tư liệu do học viên tải lên
def them_broll(goc: Path, tep_tam: Path, ten_goc: str, loai: str, td: dict, the: List[str], anh_nho: Optional[Path],
               ghi: Optional[dict] = None) -> dict:
    thu = thu_kho(goc, "broll")
    with _khoa:
        ds = doc_ds(goc, "broll")
        tep = ten_tep(os.path.splitext(ten_goc)[0], os.path.splitext(ten_goc)[1].lower(), {x["tep"] for x in ds})
        os.replace(tep_tam, thu / tep)
        x = {"id": secrets.token_hex(4), "ten": os.path.splitext(ten_goc)[0][:120], "tep": tep, "loai": loai,
             "dai": round(float(td.get("dai") or 0), 2), "w": int(td.get("w") or 0), "h": int(td.get("h") or 0),
             "co_am": bool(td.get("co_am")), "the": chuan_the(the)}
        if isinstance(ghi, dict):         # B-roll AI: ghi nhớ tạo cho câu nào, mô tả gì, để lần sau dùng lại
            for k, n in (("ghi_chu", 600), ("cau", 300), ("prompt", 1200), ("phong_cach", 60), ("tao", 10), ("du_an", 120)):
                if str(ghi.get(k) or "").strip():
                    x[k] = str(ghi[k]).strip()[:n]
            x["tao_luc"] = time.strftime("%Y-%m-%d %H:%M")
        if anh_nho and anh_nho.is_file():
            nho = "nho-" + os.path.splitext(tep)[0] + ".jpg"
            os.replace(anh_nho, thu / nho)
            x["anh_nho"] = nho
        ds.insert(0, x)
        ghi_ds(goc, "broll", ds)
    return x


def chuan_the(the: Any) -> List[str]:
    if isinstance(the, str):
        the = re.split(r"[,;\n#]+", the)
    ra = []
    for t in (the or [])[:20]:
        t = re.sub(r"\s+", " ", str(t)).strip().lower()[:40]
        if t and t not in ra:
            ra.append(t)
    return ra


def sua_broll(goc: Path, bid: str, ten: Optional[str], the: Any, ghi_chu: Optional[str] = None) -> dict:
    if bid.startswith("n"):
        return _sua_muc_nguon(goc, bid, ten, the)
    with _khoa:
        ds = doc_ds(goc, "broll")
        for x in ds:
            if x["id"] == bid:
                if ten is not None:
                    x["ten"] = str(ten).strip()[:120] or x["ten"]
                if the is not None:
                    x["the"] = chuan_the(the)
                if ghi_chu is not None:
                    x["ghi_chu"] = str(ghi_chu).strip()[:600]
                ghi_ds(goc, "broll", ds)
                return x
    raise ValueError("Không có tư liệu này.")


def xoa_kho(goc: Path, loai: str, kid: str) -> None:
    if loai not in LOAI_KHO:
        raise ValueError("Sai loại kho.")
    if loai == "broll" and kid.startswith("n"):
        return _an_muc_nguon(goc, kid)
    with _khoa:
        ds = doc_ds(goc, loai)
        con = []
        for x in ds:
            if x["id"] == kid:
                for k in ("tep", "anh_nho"):
                    if x.get(k):
                        (thu_kho(goc, loai) / x[k]).unlink(missing_ok=True)
            else:
                con.append(x)
        if len(con) == len(ds):
            raise ValueError("Không có mục này trong kho.")
        ghi_ds(goc, loai, con)


def tim_broll(goc: Path, tu_khoa: List[str], toi_da: int = 6) -> List[dict]:
    """Tư liệu hợp với các từ khoá (thẻ + tên), điểm cao trước. Dùng khi AI tự chèn B-roll."""
    tk = [khong_dau(t).lower() for t in tu_khoa if t]
    ra = []
    for x in ds_broll(goc):
        the = [khong_dau(t).lower() for t in x.get("the", [])]
        chu = khong_dau(" ".join([x.get("ten", ""), x.get("ghi_chu", ""), x.get("cau", "")] + x.get("the", []))).lower()
        diem = sum(2 if t in the else 1 for t in tk if t and len(t) > 2 and t in chu)
        if diem:
            ra.append((diem, x))
    ra.sort(key=lambda p: -p[0])
    return [dict(x, diem=d) for d, x in ra[:toi_da]]


# ------------------------------------------------------------------ Thiết lập edit đã lưu
def doc_thiet_lap(goc: Path) -> List[dict]:
    try:
        j = json.loads((thu_kho(goc) / "thiet-lap.json").read_text(encoding="utf-8"))
        return [x for x in j if isinstance(x, dict) and x.get("id")]
    except Exception:  # noqa: BLE001
        return []


def chuan_tl(tl: Any, sau: int = 0) -> dict:
    """Giữ đúng các trường của bảng thiết lập, cắt độ dài; giá trị lạ bỏ qua. Nhóm con (tone màu, cài đặt B-roll) giữ 1 tầng."""
    if not isinstance(tl, dict):
        return {}
    ra: Dict[str, Any] = {}
    for k, v in list(tl.items())[:80]:
        if not re.match(r"^[a-z_0-9]{1,30}$", str(k)):
            continue
        if isinstance(v, bool) or isinstance(v, (int, float)):
            ra[k] = v
        elif isinstance(v, str):
            ra[k] = v[:1500]
        elif isinstance(v, list):
            ra[k] = [str(x)[:200] for x in v[:30]]
        elif isinstance(v, dict) and sau < 1:
            ra[k] = chuan_tl(v, sau + 1)
    return ra


def luu_thiet_lap(goc: Path, ten: str, tl: dict, tid: str = "") -> dict:
    with _khoa:
        ds = doc_thiet_lap(goc)
        x = {"id": tid or secrets.token_hex(4), "ten": (str(ten).strip() or "Thiết lập của tôi")[:80], "tl": chuan_tl(tl)}
        ds = [y for y in ds if y["id"] != x["id"]]
        ds.insert(0, x)
        f = thu_kho(goc) / "thiet-lap.json"
        f.write_text(json.dumps(ds[:50], ensure_ascii=False, indent=0), encoding="utf-8")
    return x


def xoa_thiet_lap(goc: Path, tid: str) -> None:
    with _khoa:
        ds = [y for y in doc_thiet_lap(goc) if y["id"] != tid]
        (thu_kho(goc) / "thiet-lap.json").write_text(json.dumps(ds, ensure_ascii=False, indent=0), encoding="utf-8")


# ------------------------------------------------------------------ lấy từ Google Drive đã nối (thư mục riêng cũng được)
def tai_drive_da_noi(fid: str, dich: Path, bao: Optional[Callable[[str], None]] = None) -> Optional[int]:
    """Lấy một thư mục (kể cả thư mục con) hoặc một tệp bằng kết nối Google Drive chung của TISA Agent (trang Google Drive).
    None = chưa nối, hoặc tài khoản đang nối không mở được mục này: nơi gọi thử đường link công khai."""
    try:
        import tisa_drive as D
        import tisa_drive_chung as C
        import tisa_kho_drive as K
        if not C.da_noi():
            return None
        d = C.mo()
        x = d.thong_tin(fid)
    except Exception:  # noqa: BLE001
        return None
    ds, hang = [], []

    def ten_sach(t: str) -> str:
        return re.sub(r'[/\\:\x00]', "_", str(t or "")).strip(" .") or "_"
    if x.get("mimeType") == D.FOLDER:
        hang.append((x["id"], dich))
    else:
        ds.append((x, dich / ten_sach(x.get("name"))))
    while hang:
        ma, p = hang.pop()
        for f in d.liet_ke(ma):
            if f.get("mimeType") == D.FOLDER:
                hang.append((f["id"], p / ten_sach(f["name"])))
            else:
                ds.append((f, p / ten_sach(f["name"])))
    ds = [(f, p) for f, p in ds if f.get("size") and p.suffix.lower() in DUOI_KHO["broll"]]
    n, loi = 0, ""
    for i, (f, p) in enumerate(ds, 1):
        if p.is_file() and p.stat().st_size == int(f["size"]):
            continue
        try:
            K._tai_tep(d, f["id"], p, tong=int(f["size"]))
            n += 1
        except D.LoiDrive as e:
            loi = str(e)
        if bao and (i % 5 == 0 or i == len(ds)):
            bao("Đã tải %d/%d tệp" % (i, len(ds)))
    if loi and not n:
        raise ValueError(loi.replace("LOI: ", ""))
    return n


# ------------------------------------------------------------------ tải thư mục Google Drive công khai (ai có link)
def tai_thu_muc_drive(fid: str, dich: Path, bao: Optional[Callable[[str], None]] = None) -> int:
    import html as _html
    import time as _time
    import urllib.request as _u

    def lay(url: str) -> bytes:
        for i in range(4):
            try:
                with _u.urlopen(_u.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r:
                    return r.read()
            except Exception:  # noqa: BLE001
                if i == 3:
                    raise
                _time.sleep(2 + 3 * i)
        return b""

    def liet_ke(f: str):
        t = lay("https://drive.google.com/embeddedfolderview?id=" + f).decode("utf-8", "replace")
        for m in re.finditer(r'<div class="flip-entry" id="entry-([^"]+)".*?<a href="([^"]+)".*?flip-entry-title">([^<]*)<', t, re.S):
            yield m.group(1), _html.unescape(m.group(3)).strip(), "/folders/" in _html.unescape(m.group(2))

    ds = []

    def duyet(f: str, p: Path):
        for eid, ten, la_tm in liet_ke(f):
            ten = re.sub(r'[/\\:\x00]', "_", ten) or "_"
            if la_tm:
                duyet(eid, p / ten)
            else:
                ds.append((eid, p / ten))
    duyet(fid, dich)
    n = 0
    for i, (eid, f) in enumerate(ds, 1):
        if f.is_file() and f.stat().st_size > 0:
            continue
        b = lay("https://drive.usercontent.google.com/download?id=%s&export=download&confirm=t" % eid)
        if b[:15].lower().startswith(b"<!doctype html"):
            continue
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(b)
        n += 1
        if bao and i % 10 == 0:
            bao("Đã tải %d/%d tệp" % (i, len(ds)))
    return n


# ------------------------------------------------------------------ Nguồn tư liệu B-roll nối từ ngoài kho
# Chủ máy chọn một thư mục trên máy (kể cả thư mục Google Drive đã đồng bộ) hoặc dán link thư mục Drive công khai.
# Thư mục trên máy: TISA Agent chỉ ĐỌC tại chỗ, không chép, không xoá tệp gốc. Link Drive: tải về _kho/nguon/<id>/tep/.
# Chỉ mục: _kho/nguon.json [{id, loai, ten, duong|link, the[], so, quet_luc, dang, loi, bo[]}] và _kho/nguon/<id>.json (các mục).
# Mục có id "n…", tep "ng/<id nguồn>/<đường tương đối>", anh_nho nằm ở _kho/broll/nho-n….jpg.
NGUON_TOI_DA = 3000
_NGUON_ID = re.compile(r"^[a-f0-9]{8}$")
_BO_QUA_TM = {"node_modules", "__pycache__", "$recycle.bin", "system volume information", ".trash", ".trashes"}
DRIVE_LINK = re.compile(r"(?:drive\.google\.com/(?:drive/(?:u/\d+/)?folders/|open\?id=|file/d/)|[?&]id=)([A-Za-z0-9_-]{10,})")


def doc_nguon(goc: Path) -> List[dict]:
    try:
        j = json.loads((thu_kho(goc) / "nguon.json").read_text(encoding="utf-8"))
        return [x for x in j if isinstance(x, dict) and _NGUON_ID.match(str(x.get("id") or ""))]
    except Exception:  # noqa: BLE001
        return []


def _ghi_nguon(goc: Path, ds: List[dict]) -> None:
    f = thu_kho(goc) / "nguon.json"
    tam = f.with_suffix(".tam")
    tam.write_text(json.dumps(ds, ensure_ascii=False, indent=0), encoding="utf-8")
    os.replace(tam, f)


def cap_nhat_nguon(goc: Path, nid: str, **kv) -> Optional[dict]:
    with _khoa:
        ds = doc_nguon(goc)
        for x in ds:
            if x["id"] == nid:
                x.update(kv)
                _ghi_nguon(goc, ds)
                return x
    return None


def _muc_nguon(goc: Path, nid: str) -> List[dict]:
    try:
        j = json.loads((thu_kho(goc, "nguon") / (nid + ".json")).read_text(encoding="utf-8"))
        return [x for x in j if isinstance(x, dict)]
    except Exception:  # noqa: BLE001
        return []


def _ghi_muc_nguon(goc: Path, nid: str, ds: List[dict]) -> None:
    f = thu_kho(goc, "nguon") / (nid + ".json")
    tam = f.with_suffix(".tam")
    tam.write_text(json.dumps(ds, ensure_ascii=False, indent=0), encoding="utf-8")
    os.replace(tam, f)


def goc_nguon(goc: Path, n: dict) -> Path:
    if n.get("loai") == "drive":
        return thu_kho(goc, "nguon") / n["id"] / "tep"
    return Path(str(n.get("duong") or "/khong-co"))


def ds_broll(goc: Path) -> List[dict]:
    """Tư liệu tải lên kho + tư liệu ở các nguồn đã nối (mục mới quét nằm trước)."""
    ra = doc_ds(goc, "broll")
    for n in doc_nguon(goc):
        ra += _muc_nguon(goc, n["id"])
    return ra


def kiem_thu_muc(duong: str) -> Path:
    p = Path(os.path.expanduser(str(duong or "").strip().strip('"').strip("'")))
    if not str(p) or not p.is_absolute():
        raise ValueError("Cần đường dẫn đầy đủ tới thư mục, ví dụ /Users/ten/Movies/B-roll.")
    p = p.resolve()
    if not p.is_dir():
        raise ValueError("Không thấy thư mục này trên máy: %s" % p)
    if p == Path(p.anchor) or p == Path.home().resolve():
        raise ValueError("Chọn một thư mục cụ thể chứa tư liệu, không chọn cả ổ đĩa hay cả thư mục người dùng.")
    return p


def them_nguon(goc: Path, loai: str, duong: str = "", link: str = "", ten: str = "", the: Any = None) -> dict:
    if loai == "thu_muc":
        p = kiem_thu_muc(duong)
        x: Dict[str, Any] = {"loai": "thu_muc", "duong": str(p), "ten": (ten or p.name)[:80]}
    elif loai == "drive":
        m = DRIVE_LINK.search(str(link or ""))
        if not m:
            raise ValueError("Link Drive chưa đúng. Dán link thư mục dạng https://drive.google.com/drive/folders/… "
                             "(nối Google Drive ở menu thì thư mục riêng cũng lấy được, chưa nối thì bật chia sẻ \"Bất kỳ ai có đường liên kết\").")
        x = {"loai": "drive", "link": str(link).strip()[:400], "fid": m.group(1), "la_tep": "/file/d/" in str(link),
             "ten": (ten or "Thư mục Drive")[:80]}
    else:
        raise ValueError("Sai loại nguồn.")
    with _khoa:
        ds = doc_nguon(goc)
        for y in ds:
            if (loai == "thu_muc" and y.get("duong") == x.get("duong")) or (loai == "drive" and y.get("fid") == x.get("fid")):
                return y
        x.update(id=secrets.token_hex(4), the=chuan_the(the), so=0, quet_luc="", dang=False, loi="", bo=[])
        ds.append(x)
        _ghi_nguon(goc, ds)
    return x


def xoa_nguon(goc: Path, nid: str) -> None:
    """Bỏ nối nguồn: xoá chỉ mục và ảnh nhỏ; tệp gốc trên máy giữ nguyên, bản tải từ Drive thì xoá."""
    with _khoa:
        ds = doc_nguon(goc)
        n = next((x for x in ds if x["id"] == nid), None)
        if not n:
            raise ValueError("Không có nguồn này.")
        for x in _muc_nguon(goc, nid):
            if x.get("anh_nho"):
                (thu_kho(goc, "broll") / x["anh_nho"]).unlink(missing_ok=True)
        (thu_kho(goc, "nguon") / (nid + ".json")).unlink(missing_ok=True)
        if n.get("loai") == "drive":
            shutil.rmtree(thu_kho(goc, "nguon") / nid, ignore_errors=True)
        _ghi_nguon(goc, [x for x in ds if x["id"] != nid])


def _the_tu_duong(rel: Path) -> List[str]:
    """Tên các thư mục con làm thẻ: "Phòng khách/Sofa/a.mp4" -> ["phòng khách", "sofa"]."""
    ra = []
    for p in rel.parts[:-1]:
        t = re.sub(r"^[\d\s._-]+", "", p).replace("_", " ").replace("-", " ").strip()
        if t:
            ra.append(t)
    return ra


def quet_nguon(goc: Path, nid: str, tham_do: Callable[[Path], dict], anh_nho: Callable[[Path, str, Path], Optional[Path]],
               bao: Optional[Callable[[str], None]] = None) -> int:
    """Duyệt thư mục nguồn, lập chỉ mục tư liệu (đo độ dài, làm ảnh nhỏ). Tệp đã quét và không đổi thì giữ nguyên."""
    n = next((x for x in doc_nguon(goc) if x["id"] == nid), None)
    if not n:
        raise ValueError("Không có nguồn này.")
    root = goc_nguon(goc, n)
    if not root.is_dir():
        raise ValueError("Không mở được thư mục nguồn (đã đổi tên, xoá, hoặc ổ đĩa chưa cắm?): %s" % root)
    cu = {x["tep"]: x for x in _muc_nguon(goc, nid)}
    bo = set(n.get("bo") or [])
    the_chung = n.get("the") or []
    thu_b = thu_kho(goc, "broll")
    tim: List[Path] = []
    for dp, dns, fns in os.walk(root):
        dns[:] = [d for d in dns if not d.startswith(".") and d.lower() not in _BO_QUA_TM]
        for fn in fns:
            if fn.startswith(".") or os.path.splitext(fn)[1].lower() not in DUOI_KHO["broll"]:
                continue
            tim.append(Path(dp) / fn)
            if len(tim) >= NGUON_TOI_DA:
                break
        if len(tim) >= NGUON_TOI_DA:
            break
    tim.sort()
    ra: List[dict] = []
    for i, f in enumerate(tim, 1):
        rel = f.relative_to(root)
        tep = "ng/%s/%s" % (nid, rel.as_posix())
        if tep in bo:
            continue
        try:
            st = f.stat()
        except OSError:
            continue
        x = cu.get(tep)
        if x and x.get("co") == st.st_size and abs(float(x.get("mtime") or 0) - st.st_mtime) < 1:
            ra.append(x)
            continue
        loai = "anh" if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") else "video"
        td = tham_do(f) or {}
        mid = (x or {}).get("id") or ("n" + secrets.token_hex(4))
        y: Dict[str, Any] = {"id": mid, "ten": (x or {}).get("ten") or f.stem[:120], "tep": tep, "loai": loai, "nguon": nid,
                             "dai": round(float(td.get("dai") or 0), 2), "w": int(td.get("w") or 0), "h": int(td.get("h") or 0),
                             "co_am": bool(td.get("co_am")) and loai == "video", "co": st.st_size, "mtime": st.st_mtime,
                             "the": (x or {}).get("the") or chuan_the(_the_tu_duong(rel) + list(the_chung))}
        if loai == "video":
            nho = anh_nho(f, loai, thu_b / ("nho-%s.jpg" % mid))
            if nho:
                y["anh_nho"] = nho.name
        ra.append(y)
        if bao and i % 5 == 0:
            bao("Đang quét %d/%d tệp" % (i, len(tim)))
    # mục cũ không còn tệp: bỏ ảnh nhỏ
    con = {x["tep"] for x in ra}
    for t, x in cu.items():
        if t not in con and x.get("anh_nho"):
            (thu_b / x["anh_nho"]).unlink(missing_ok=True)
    with _khoa:
        _ghi_muc_nguon(goc, nid, ra)
    return len(ra)


def duong_tep(goc: Path, loai: str, tep: str) -> Optional[Path]:
    """Đường thật của một tệp kho, kể cả tệp ở nguồn đã nối (chỉ trong đúng thư mục nguồn đó)."""
    if loai == "broll" and tep.startswith("ng/"):
        phan = tep.split("/", 2)
        if len(phan) < 3 or not _NGUON_ID.match(phan[1]) or ".." in phan[2].split("/"):
            return None
        n = next((x for x in doc_nguon(goc) if x["id"] == phan[1]), None)
        if not n:
            return None
        root = goc_nguon(goc, n).resolve()
        f = (root / phan[2]).resolve()
        try:
            f.relative_to(root)
        except ValueError:
            return None
        return f if f.is_file() and f.suffix.lower() in DUOI_KHO["broll"] else None
    return tep_kho(goc, loai, tep)


def _tim_muc_nguon(goc: Path, mid: str):
    for n in doc_nguon(goc):
        ds = _muc_nguon(goc, n["id"])
        for x in ds:
            if x["id"] == mid:
                return n, ds, x
    raise ValueError("Không có tư liệu này.")


def _sua_muc_nguon(goc: Path, mid: str, ten: Optional[str], the: Any) -> dict:
    with _khoa:
        n, ds, x = _tim_muc_nguon(goc, mid)
        if ten is not None:
            x["ten"] = str(ten).strip()[:120] or x["ten"]
        if the is not None:
            x["the"] = chuan_the(the)
        _ghi_muc_nguon(goc, n["id"], ds)
    return x


def _an_muc_nguon(goc: Path, mid: str) -> None:
    """Xoá một tư liệu của nguồn đã nối: chỉ ẩn khỏi kho (lần quét sau không thêm lại), KHÔNG xoá tệp gốc."""
    with _khoa:
        n, ds, x = _tim_muc_nguon(goc, mid)
        _ghi_muc_nguon(goc, n["id"], [y for y in ds if y["id"] != mid])
        if x.get("anh_nho"):
            (thu_kho(goc, "broll") / x["anh_nho"]).unlink(missing_ok=True)
        tat = doc_nguon(goc)
        for y in tat:
            if y["id"] == n["id"]:
                y["bo"] = list(dict.fromkeys((y.get("bo") or []) + [x["tep"]]))[-2000:]
        _ghi_nguon(goc, tat)


def chon_thu_muc_may() -> str:
    """Mở hộp chọn thư mục của hệ điều hành trên máy chạy TISA Agent. Trả "" nếu bấm Huỷ."""
    import subprocess
    import sys
    if sys.platform == "darwin":
        r = subprocess.run(["osascript", "-e", 'tell application "System Events" to activate', "-e",
                            'POSIX path of (choose folder with prompt "Chọn thư mục B-roll cho TISA Agent")'],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
        if r.returncode != 0:
            if "-128" in (r.stderr or ""):
                return ""
            raise RuntimeError((r.stderr or "Không mở được hộp chọn thư mục.").strip()[-300:])
        return r.stdout.strip()
    if os.name == "nt":
        ps = ("[Console]::OutputEncoding=[Text.Encoding]::UTF8;Add-Type -AssemblyName System.Windows.Forms;$d=New-Object System.Windows.Forms.FolderBrowserDialog;"
              "$d.Description='Chọn thư mục B-roll cho TISA Agent';if($d.ShowDialog() -eq 'OK'){[Console]::Out.Write($d.SelectedPath)}")
        r = subprocess.run(["powershell", "-NoProfile", "-STA", "-Command", ps], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        return (r.stdout or "").strip()
    raise RuntimeError("Máy này chưa hỗ trợ hộp chọn thư mục. Dán đường dẫn thư mục vào ô bên dưới.")
