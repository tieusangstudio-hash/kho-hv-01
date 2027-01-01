"""Kho tệp: xem lại, mở nhanh, dọn cho nhẹ máy mọi thứ cộng sự đã làm ra (V5.30, chủ yêu cầu 30/12/2026).

Chủ nói gì
==========
"Muốn có khu vực xem lại các data cộng sự đã tạo ra, dễ thấy, bấm vô xem trực tiếp... theo từng ngày từng tháng... máy rất
mau đầy mà muốn xoá cũng không biết xoá cái gì, tìm lại file cũng rất khó, phải kêu cộng sự gửi lại quá mất thời gian."
Đo trên máy chủ: 04-ket-qua nặng 44 GB, 42 GB là video của một tháng, 85% nằm ở tệp trên 1 MB.

Cách làm
========
1. Một trang /tisa-kho-tep/ gom kết quả của mọi ô chat trong mọi bộ não, chia theo VIỆC (một thư mục hoặc một tệp trong nơi chứa kết
   quả), xếp theo ngày, tháng, lọc theo cộng sự. Biết việc của ai nhờ đường dẫn được nhắc trong lịch sử chat.
2. Ngồi ngay máy chạy TISA Agent thì bấm là tệp mở bằng ứng dụng trên máy (tisa_mo_tep), máy khác thì xem trong trình duyệt.
3. Mỗi tệp có một LỚP: kq (kết quả), cu (bản cũ đã có bản mới hơn), do (tệp dựng dở), tam (tệp tạm). Ba lớp sau là "tệp rác" của một việc
   đã nghỉ vài ngày. Việc nào chỉ có tệp nằm trong thư mục dựng dở thì coi hết là kết quả, để không dọn nhầm.
4. Dọn = Thùng rác TISA (tisa_don_dep, khôi phục được) hoặc xoá hẳn, chủ chọn lúc bấm.
5. Đưa lên Google Drive rồi mới xoá ở máy: tải từng tệp, so dung lượng và dấu nội dung (md5) với bản trên Drive, khớp mới xoá bản ở máy.
   Chỉ tệp từ 1 MB, tệp chữ và ảnh nhỏ ở lại để cộng sự vẫn đọc được. Nơi cũ có tệp `_tren-drive.<máy>.json` ghi tệp nào đang ở đâu:
   trang này đọc để hiện và lấy về, cộng sự đọc để biết tệp đã đi đâu, đồng bộ nhiều máy cũng mang theo được.
6. Tệp đang được nơi khác dùng (dự án Dựng video, bài hẹn đăng, trang web) thì không dọn, không đưa đi.

AI không tự bấm được: đường ghi chỉ nhận lời gọi từ chính trang trong trình duyệt (cùng cổng Origin với trang Dọn dẹp).
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import threading
import time
import unicodedata
import urllib.parse
from pathlib import Path

import tisa_don_dep as DD

STATE_DIR = DD.STATE_DIR
ROOT = DD.ROOT
DIR = STATE_DIR / "kho-tep"
TEP_CD = DIR / "cai-dat.json"
TEP_HANG = DIR / "hang-drive.json"
ANH_NHO = STATE_DIR / "cache" / "kho-tep-anh"

MB = 1024 * 1024
NANG = 1 * MB                  # máy tự chọn việc cũ thì chỉ đưa lên Drive tệp từ mức này, tệp nhỏ ở lại cho cộng sự đọc
MOC_CU = (90, 60, 30, 14, 7, 3)
NHO_TOI_DA = 300               # chủ tự tick thì đưa cả tệp nhỏ, mỗi việc nhiều nhất chừng này (mỗi tệp mất một lượt gửi)
QUET_GIU = 20.0                # quét ổ xong thì dùng lại trong ngần này giây
ANH_TOI_DA = 6000
THU_MUC_DRIVE = "TISA Agent - Kho tệp"
MAC_DINH = {
    "nghi_ngay": 2,            # việc không đụng tới ngần này ngày mới tính tệp rác
    "tu_don": False,           # tự đưa tệp rác vào Thùng rác TISA sau khi việc nghỉ
    "tu_drive": False,         # tự đưa việc cũ lên Google Drive rồi xoá ở máy
    "drive_ngay": 30,
}

ANH = set("png jpg jpeg webp gif bmp heic heif avif tif tiff svg".split())
VIDEO = set("mp4 mov m4v webm mkv avi mpg mpeg wmv".split())
AM = set("mp3 wav m4a aac ogg flac aiff opus".split())
TAI_LIEU = set("pdf doc docx xls xlsx csv ppt pptx key numbers pages rtf md txt html htm zip epub".split())
BO_THU_MUC = {"node_modules", "__pycache__", ".git", ".venv", "venv", "site-packages"}
_NGAY = re.compile(r"^(\d{4})-(\d\d)-(\d\d)(?=$|[^0-9])[-_ ]*")
_THANG = re.compile(r"^(\d{4}(-\d\d)?|\d{4}-\d\d-\d\d)$")
_TAM_DIR = re.compile(r"^(_?tam|_?tmp|temp|\.?cache|_tam[-_].*)$")
_CU_DIR = re.compile(r"^(ban-cu|nhap-cu|cu|old|bo|ban-bo|ban-loi)$")
_DO_DIR = re.compile(r"^(_?dung|_?work|_?build|frames?|khung-hinh|chunks|asr|clip-tho|renders?-tam|segments|lam-do|nhap|ban-thu|xuat-thu|\d+-dung)$")
_BAN = re.compile(r"(?:^|[-_ .])v(\d{1,3})$", re.I)
_TREN_DRIVE = re.compile(r"^_tren-drive(\.[\w-]+)?\.json$")

_khoa = threading.RLock()
_DK = {"nao_ui": None}          # main.py đưa vào: mã bộ não mà giao diện dùng để mở đúng ô chat
_quet_khoa = threading.Lock()
_quet = {"t": 0.0, "viec": [], "theo": {}, "tep_nao": {}}
_chu = {"dau": None, "map": {}}
_anh_dang = threading.Semaphore(3)


def _nfc(s) -> str:
    return unicodedata.normalize("NFC", str(s or ""))


def _gon(s) -> str:
    """Bỏ dấu, chữ thường: để tìm."""
    s = unicodedata.normalize("NFD", str(s or "")).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if not unicodedata.combining(c)).lower()


def _doc(p: Path, md):
    return DD._doc_json(p, md)


def _ghi(p: Path, d) -> None:
    DD._ghi_json(p, d)


def _nho_hon(k: str) -> str:
    return os.path.normcase(os.path.realpath(k))


def loai_tep(ten: str) -> str:
    d = ten.rsplit(".", 1)[-1].lower() if "." in ten else ""
    return "anh" if d in ANH else "video" if d in VIDEO else "am" if d in AM else "tai_lieu" if d in TAI_LIEU else "khac"


# ---------------------------------------------------------------- cài đặt
def cai_dat() -> dict:
    d = _doc(TEP_CD, {})
    c = dict(MAC_DINH)
    if isinstance(d, dict):
        c.update({k: d[k] for k in MAC_DINH if k in d})
    return c


def dat_cai_dat(moi: dict) -> dict:
    with _khoa:
        c = cai_dat()
        for k in ("tu_don", "tu_drive"):
            if k in moi:
                c[k] = bool(moi[k])
        for k, thap, cao in (("nghi_ngay", 1, 60), ("drive_ngay", 3, 365)):
            if k in moi:
                try:
                    c[k] = max(thap, min(cao, int(moi[k])))
                except (TypeError, ValueError):
                    pass
        _ghi(TEP_CD, c)
    if moi.get("tu_xoa_han") is not None:
        DD.dat_chinh_sach({"xoa_han_khi_het_han": bool(moi["tu_xoa_han"])}, boi="chủ trên trang Kho tệp")
    return cai_dat()


# ---------------------------------------------------------------- tìm VIỆC trong một bộ não
def _con(d: str) -> list:
    try:
        return sorted(os.scandir(d), key=lambda e: e.name)
    except OSError:
        return []


def _bo_ten(ten: str) -> bool:
    return ten.startswith(".") or ten in BO_THU_MUC or ten.lower() in ("thumbs.db", "desktop.ini")


def _xuong(d: str, nguon: str, ra: list, sau: int = 0) -> None:
    """Đi qua các tầng năm/tháng/ngày; mỗi thứ nằm dưới tầng đó là một việc."""
    for e in _con(d):
        if _bo_ten(e.name) or _TREN_DRIVE.match(e.name):
            continue
        if e.is_dir(follow_symlinks=False):
            if sau < 4 and (_THANG.match(e.name) or (sau < 2 and not _NGAY.match(e.name) and any(_NGAY.match(x.name) for x in _con(e.path)[:12]))):
                _xuong(e.path, nguon, ra, sau + 1)
            else:
                ra.append((e.path, True, nguon))
        elif e.is_file(follow_symlinks=False) and not (sau == 0 and e.name.startswith("_")):
            ra.append((e.path, False, nguon))


def _noi_chua(nao: str) -> list:
    """[(đường dẫn, là thư mục, nguồn)] của mọi việc trong bộ não."""
    ra: list = []
    for e in _con(nao):
        if not e.is_dir(follow_symlinks=False) or e.name.startswith("."):
            continue
        a = DD._ascii(e.name)
        if re.fullmatch(r"(\d+-)?ket-qua", a):
            _xuong(e.path, "ket_qua", ra)
        elif re.fullmatch(r"(\d+-)?van-phong-ai", a):
            for x in _con(e.path):
                if x.is_dir(follow_symlinks=False) and re.fullmatch(r"(\d+-)?ket-qua", DD._ascii(x.name)):
                    _xuong(x.path, "du_an", ra)
        elif a in ("outputs", "exports", "output", "export"):
            _xuong(e.path, "xuat", ra)
        elif re.fullmatch(r"(\d+-)?attachments?", a):
            for x in _con(e.path):
                if _bo_ten(x.name) or _TREN_DRIVE.match(x.name):
                    continue
                if x.is_dir(follow_symlinks=False):
                    ra.append((x.path, True, "chat_dir"))
                elif x.is_file(follow_symlinks=False):
                    ra.append((x.path, False, "chat"))
    return ra


def _doc_so_drive(thu_muc: str) -> list:
    """Các mục đã đưa lên Drive ghi trong `thu_muc` (mỗi máy một tệp, khỏi giẫm nhau khi đồng bộ)."""
    ra, thay = [], set()
    for e in _con(thu_muc):
        if not _TREN_DRIVE.match(e.name):
            continue
        d = _doc(Path(e.path), {})
        for m in (d.get("tep") or []) if isinstance(d, dict) else []:
            if isinstance(m, dict) and m.get("ten") and m.get("drive") and m["ten"] not in thay:
                thay.add(m["ten"])
                ra.append(m)
    return ra


def _lop(phan: list, ten: str) -> str:
    for x in phan:
        a = DD._ascii(x)
        if _TAM_DIR.match(x.lower()) or _TAM_DIR.match(a):
            return "tam"
        if _CU_DIR.match(a):
            return "cu"
        if _DO_DIR.match(x.lower()) or _DO_DIR.match(a):
            return "do"
    if ten.lower().endswith(DD.DUOI_TAM) or ten.startswith("~$"):
        return "tam"
    return "kq"


def _ban_cu(tep: list) -> None:
    """Cùng thư mục có video-v1, video-v2, video-v3 thì v1, v2 là bản cũ. Ảnh thì không: banner-v1, banner-v2 thường là các mẫu để chọn."""
    nhom: dict = {}
    for t in tep:
        if t["lop"] != "kq" or loai_tep(t["ten"]) not in ("video", "am") or re.search(r"(^|[-/])goc([-/]|$)", DD._ascii(os.path.dirname(t["rel"]))):
            continue
        goc, duoi = os.path.splitext(t["ten"])
        m = _BAN.search(goc)
        if m and goc[:m.start()].strip("-_ ."):
            nhom.setdefault((os.path.dirname(t["rel"]), _gon(goc[:m.start()]), duoi.lower()), []).append((int(m.group(1)), t))
    for ds in nhom.values():
        cao = max(x[0] for x in ds)
        for so, t in ds:
            if so < cao:
                t["lop"] = "cu"


def _tep_cua(p: str) -> tuple:
    """(danh sách tệp của thư mục việc, có phải dự án mã)."""
    ra, ma = [], False
    for dp, dn, fn in os.walk(p):
        if ".git" in dn or "package.json" in fn or "wrangler.toml" in fn or "wrangler.jsonc" in fn:
            ma = True
        dn[:] = [d for d in dn if not d.startswith(".") and d not in BO_THU_MUC]
        rd = os.path.relpath(dp, p)
        phan = [] if rd == "." else re.split(r"[\\/]+", rd)
        co = set()
        for f in fn:
            if f.startswith(".") or _TREN_DRIVE.match(f) or f.lower() in ("thumbs.db", "desktop.ini"):
                continue
            try:
                st = os.lstat(os.path.join(dp, f))
            except OSError:
                continue
            co.add(_nfc(f))
            ra.append({"rel": "/".join(phan + [f]), "ten": f, "kt": st.st_size, "t": st.st_mtime, "lop": _lop(phan, f), "o": "may"})
        for m in _doc_so_drive(dp):
            if _nfc(m["ten"]) not in co:
                ra.append({"rel": "/".join(phan + [m["ten"]]), "ten": m["ten"], "kt": int(m.get("kt") or 0), "t": float(m.get("t") or 0),
                           "lop": _lop(phan, m["ten"]), "o": "drive", "drive": m["drive"], "link": m.get("link") or "", "luc": m.get("luc") or 0})
    return ra, ma


def _chinh_lop(tep: list, la_ma: bool) -> None:
    if la_ma:                                   # trang web, ứng dụng: thư mục build, dung có thể là phần đang chạy
        for t in tep:
            t["lop"] = "kq" if t["lop"] == "do" else t["lop"]
        return
    if not any(t["lop"] == "kq" and loai_tep(t["ten"]) != "khac" and not t["ten"].lower().endswith((".md", ".txt")) for t in tep):
        for t in tep:                           # sản phẩm chỉ nằm trong thư mục dựng: không coi là tệp dở
            if t["lop"] == "do":
                t["lop"] = "kq"
    _ban_cu(tep)


def _ten_dep(ten: str, la_thu_muc: bool) -> str:
    x = ten if la_thu_muc else os.path.splitext(ten)[0]
    x = _NGAY.sub("", _nfc(x)) or _nfc(x)
    x = re.sub(r"^\d{4}\s+", "", x) if re.match(r"^\d{4}\s+\D", x) else x      # "1030 viec" của Giao dự án: bỏ giờ
    x = re.sub(r"[-_]+", " ", x).strip()
    return (x[:1].upper() + x[1:]) if x else ten


def _ngay_cua(p: str, moi: float) -> str:
    for x in reversed(re.split(r"[\\/]+", p)[-4:]):
        m = _NGAY.match(x)
        if m and "01" <= m.group(2) <= "12" and "01" <= m.group(3) <= "31":
            return "-".join(m.groups()[:3])
    return time.strftime("%Y-%m-%d", time.localtime(moi)) if moi else ""


_NGAY_ANH = re.compile(r"-(20\d\d)(\d\d)(\d\d)-\d{6}")


# ---------------------------------------------------------------- việc này của cộng sự nào
def _ten_cong_su() -> dict:
    ra = {}
    for g in [str(ROOT / "suite")] + DD.cac_nao():
        for e in _con(os.path.join(g, "agents")):
            if not e.name.endswith(".md"):
                continue
            try:
                with open(e.path, encoding="utf-8", errors="ignore") as f:
                    dau = f.read(1500)
            except OSError:
                continue
            m = re.search(r"^name:\s*(.+)$", dau, re.M)
            s = re.search(r"^slug:\s*(.+)$", dau, re.M)
            if m:
                ten = m.group(1).strip().strip("'\"")
                ra[e.name[:-3]] = ten
                if s:
                    ra[s.group(1).strip().strip("'\"")] = ten
    return ra


_DUONG = re.compile(r"(?:ket-qua|Ket qua|attachments|outputs|exports)/[^\n`\"'<>|*)\]\\]+")


def _chu_viec() -> dict:
    """{khoá: (mã phiên, tên phiên, kênh)}. Khoá là tên thư mục/tệp việc. Người đầu tiên nhắc tới là người làm. Đọc tiếp từ tin cuối đã đọc."""
    db = STATE_DIR / "conversations.db"
    try:
        c = sqlite3.connect("file:%s?mode=ro" % urllib.parse.quote(str(db)), uri=True, timeout=3)
    except sqlite3.Error:
        return _chu["map"]
    try:
        cuoi = _chu["dau"] or 0
        tren = c.execute("select max(id) from messages").fetchone()[0] or 0
        if tren < cuoi:
            cuoi, _chu["map"] = 0, {}
        if tren > cuoi:
            ten = {i: (t or "", ch or "web", b or "") for i, t, ch, b in c.execute("select id,title,channel,brain from sessions")}
            for sid, nd, tc in c.execute("select session_id,content,tool_calls_json from messages where id>? and (content like '%ket-qua/%' or content like "
                                         "'%Ket qua/%' or content like '%attachments/%' or content like '%outputs/%' or tool_calls_json like '%ket-qua/%') order by id", (cuoi,)):
                for src in (nd, tc):
                    for d in _DUONG.findall(_nfc(src or "")):
                        for x in d.split("/")[1:6]:
                            x = x.strip().rstrip(".,;:")
                            if len(x) > 5 and not _THANG.match(x):
                                _chu["map"].setdefault(x, (sid,) + ten.get(sid, ("", "web", "")))
                                break
            _chu["dau"] = tren
    except sqlite3.Error:
        pass
    finally:
        c.close()
    return _chu["map"]


def _kenh(kenh: str, ten_cs: dict) -> tuple:
    """(khoá lọc, tên hiện) của một kênh chat."""
    k, _, s = str(kenh or "web").partition(":")
    if k == "agent" and s:
        return s, ten_cs.get(s) or s.replace("-", " ")
    if k == "bot":
        return "bot:" + s, "Chatbot " + (ten_cs.get(s) or s.replace("-", " "))
    return {"team": ("team", "Team"), "workflow": ("quy-trinh", "Quy trình"), "coding": ("chat", "Hỏi nhanh"), "web": ("chat", "Hỏi nhanh")}.get(k, (k, k.capitalize()))


# ---------------------------------------------------------------- quét
def quet(moi: bool = False) -> dict:
    with _quet_khoa:
        if not moi and time.time() - _quet["t"] < QUET_GIU:
            return _quet
        chu, ten_cs = _chu_viec(), _ten_cong_su()
        viec, theo, gom = [], {}, {}
        for nao in DD.cac_nao():
            for p, la_tm, nguon in _noi_chua(nao):
                rel = _nfc(os.path.relpath(p, nao).replace("\\", "/"))
                ten = os.path.basename(p)
                c = chu.get(_nfc(ten))
                if nguon == "chat":                      # ảnh, tệp rời trong khung chat: gom theo ô chat và ngày
                    try:
                        st = os.lstat(p)
                    except OSError:
                        continue
                    m = _NGAY_ANH.search(ten)
                    ngay = "-".join(m.groups()) if m else time.strftime("%Y-%m-%d", time.localtime(st.st_mtime))
                    ai = bool(DD._ANH_AI_RE.match(ten))
                    k = (nao, ngay, c[0] if c else "", ai)
                    v = gom.get(k)
                    if v is None:
                        v = gom[k] = {"nao": nao, "rel": os.path.dirname(rel), "goc": os.path.dirname(p), "ngay": ngay, "nguon": "chat", "tm": True, "ao": True,
                                      "ten": (c[1] if c and c[1] else "Ảnh tạo trong khung chat" if ai else "Tệp gửi vào khung chat"), "tep": [], "chu": c, "khoa": "|".join(map(str, k))}
                    v["tep"].append({"rel": ten, "ten": ten, "kt": st.st_size, "t": st.st_mtime, "lop": "kq", "o": "may"})
                    continue
                if la_tm:
                    tep, la_ma = _tep_cua(p)
                    _chinh_lop(tep, la_ma)
                    if _TAM_DIR.match(ten.lower()):
                        for t in tep:
                            t["lop"] = "tam"
                    goc = p
                else:
                    try:
                        st = os.lstat(p)
                    except OSError:
                        continue
                    tep, goc = [{"rel": ten, "ten": ten, "kt": st.st_size, "t": st.st_mtime, "lop": _lop([], ten), "o": "may"}], os.path.dirname(p)
                if not tep:
                    continue
                moi_nhat = max(t["t"] for t in tep)
                viec.append({"nao": nao, "rel": rel, "goc": goc, "ngay": _ngay_cua(p, moi_nhat), "nguon": "chat" if nguon == "chat_dir" else nguon, "tm": la_tm,
                             "ten": _ten_dep(ten, la_tm), "tep": tep, "chu": c, "khoa": nao + "|" + rel})
            # tệp rời đã lên Drive (tháng, attachments): sổ nằm ở thư mục cha
            _tep_roi_tren_drive(nao, viec, gom, chu)
        viec += list(gom.values())
        for v in viec:
            v["ma"] = hashlib.sha1(v["khoa"].encode("utf-8", "ignore")).hexdigest()[:14]
            v["moi"] = max((t["t"] for t in v["tep"]), default=0)
            v["cs"], v["cs_ten"] = _kenh(v["chu"][2], ten_cs) if v.get("chu") else (("giao-du-an", "Giao dự án") if v["nguon"] == "du_an" else ("", ""))
            theo[v["ma"]] = v
        viec.sort(key=lambda v: (v["ngay"], v["moi"]), reverse=True)
        _quet.update(t=time.time(), viec=viec, theo=theo)
        return _quet


def _tep_roi_tren_drive(nao: str, viec: list, gom: dict, chu: dict) -> None:
    cha = {os.path.dirname(os.path.join(nao, v["rel"])) for v in viec if v["nao"] == nao} | {v["goc"] for k, v in gom.items() if k[0] == nao}
    for e in _con(nao):
        if e.is_dir(follow_symlinks=False) and re.fullmatch(r"(\d+-)?(attachments?|ket-qua)", DD._ascii(e.name)):
            cha.add(e.path)
            cha |= {x.path for x in _con(e.path) if x.is_dir(follow_symlinks=False) and _THANG.match(x.name)}
    for d in cha:
        for m in _doc_so_drive(d):
            if os.path.lexists(os.path.join(d, m["ten"])):
                continue
            rel = _nfc(os.path.relpath(os.path.join(d, m["ten"]), nao).replace("\\", "/"))
            t = {"rel": m["ten"], "ten": m["ten"], "kt": int(m.get("kt") or 0), "t": float(m.get("t") or 0), "lop": "kq", "o": "drive", "drive": m["drive"],
                 "link": m.get("link") or "", "luc": m.get("luc") or 0}
            viec.append({"nao": nao, "rel": rel, "goc": d, "ngay": _ngay_cua(rel, t["t"]), "nguon": "ket_qua" if "ket-qua" in DD._ascii(rel) else "chat", "tm": False,
                         "ten": _ten_dep(m["ten"], False), "tep": [t], "chu": chu.get(_nfc(m["ten"])), "khoa": nao + "|" + rel})


def quen() -> None:
    _quet["t"] = 0.0


def _duong(v: dict, t: dict) -> str:
    return os.path.join(v["goc"], *t["rel"].split("/"))


def _rel_nao(v: dict, t: dict) -> str:
    return _nfc(os.path.relpath(_duong(v, t), v["nao"]).replace("\\", "/"))


# ---------------------------------------------------------------- tệp đang được nơi khác dùng
_DD_GIU = {"t": 0.0, "tap": set()}
_NHAC = re.compile(r"(?:ket[- ]qua|attachments|outputs|exports)/[^\"'<>|*?\n\\]{3,300}", re.I)
_DEN_DUOI = re.compile(r"^.*?\.[A-Za-z0-9]{2,5}(?=$|[\s,;:)\]])")


def _tu_noi_chua(r: str) -> str:
    """"05 - Van Phong AI/03 - Ket qua/x" -> "ket qua/x": bỏ phần trước tên nơi chứa kết quả, để so được với đường dẫn viết kiểu nào cũng khớp."""
    m = re.search(r"(?:^|[/ -])((?:ket[- ]qua|attachments|outputs|exports)/.*)$", r, re.I)
    return _nfc(m.group(1) if m else r)


def dang_dung() -> set:
    """Đường dẫn (tính từ bộ não) đang được dự án Dựng video, bài hẹn đăng, lịch nhắc, trang web dùng. Nhắc trong lịch sử chat, báo cáo .md thì
    không tính. Giữ 2 phút."""
    if time.time() - _DD_GIU["t"] < 120:
        return _DD_GIU["tap"]
    tap: set = set()

    def an(p: str, toi_da: int = 4_000_000) -> None:
        try:
            if os.path.getsize(p) > toi_da:
                return
            with open(p, encoding="utf-8", errors="ignore") as f:
                s = f.read()
        except OSError:
            return
        if "\\u" in s:
            s = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)
        s = s.replace("\\\\", "/").replace("\\/", "/")
        if "%20" in s or "%C3" in s or "%E1" in s:
            s += "\n" + urllib.parse.unquote(s)
        for d in _NHAC.findall(_nfc(s)):
            d = d.strip().rstrip(".,;:)/")
            tap.update((d, re.split(r"\s", d, maxsplit=1)[0].rstrip(".,;:)/")))
            m = _DEN_DUOI.match(d)
            if m:
                tap.add(m.group(0))

    for goc in (STATE_DIR / "video", STATE_DIR / "trinh-duyet"):
        for dp, dn, fn in os.walk(goc):
            if os.path.relpath(dp, goc).count(os.sep) >= 2:
                dn[:] = []
            dn[:] = [d for d in dn if d not in ("ho-so", "media", "xuat", "anh")]
            for f in fn:
                if f.endswith(".json"):
                    an(os.path.join(dp, f))
    for e in _con(str(STATE_DIR)):
        if e.name.endswith(".json") and e.is_file() and not e.name.startswith((".", "claude-mcp", "graph")):
            an(e.path)
    for nao in DD.cac_nao():
        for goc in ("TISA", "hoi-nhom-facebook"):
            for dp, _dn, fn in os.walk(os.path.join(nao, goc)):
                for f in fn:
                    if f.endswith(".json"):
                        an(os.path.join(dp, f))
    _DD_GIU.update(t=time.time(), tap=tap)
    return tap


def _dang_dung_het(ds: list) -> dict:
    """{đường dẫn thật: lý do} các tệp trong ds [(việc, tệp)] đang được dùng. Dùng cả thư mục việc thì giữ mọi tệp trong đó."""
    tap = dang_dung()
    ra = {}
    for v, t in ds:
        r, goc = _tu_noi_chua(_rel_nao(v, t)), _tu_noi_chua(v["rel"])
        if r in tap:
            ra[_duong(v, t)] = "đang được dự án video, bài hẹn đăng hoặc lịch nhắc dùng"
            continue
        cat = r.rsplit("/", 1)[0]                        # nơi khác trỏ vào một thư mục con của việc: giữ cả thư mục con đó
        while v["tm"] and not v.get("ao") and len(cat) > len(goc):
            if cat in tap:
                ra[_duong(v, t)] = "thư mục này đang được dự án video, bài hẹn đăng hoặc lịch nhắc dùng"
                break
            cat = cat.rsplit("/", 1)[0]
    return ra


# ---------------------------------------------------------------- tệp rác
KICH_BAN = set("py js mjs cjs ts tsx jsx json html htm css md txt srt vtt ass edl xml fcpxml sh yml yaml toml csv".split())


def _la_rac(v: dict, t: dict, nghi: float) -> bool:
    """Tệp rác của việc đã nghỉ. Trong thư mục dựng dở thì kịch bản dựng (chữ, mã, phụ đề, dưới 1 MB) được giữ: còn nó thì sau này nhờ cộng sự
    sửa lại video vẫn dựng được từ clip gốc, mà nó gần như không chiếm chỗ. Clip gốc cũng giữ, nhiều clip phải trả tiền mới tạo ra được."""
    if t["o"] != "may" or t["lop"] == "kq" or v["moi"] >= nghi:
        return False
    if t["lop"] == "do" and t["kt"] < NANG and t["ten"].rsplit(".", 1)[-1].lower() in KICH_BAN:
        return False
    return True


def rac(tu_dong: bool = False) -> dict:
    """Tệp rác theo việc. {viec: [{ma, ten, ngay, kt, n, lop: {...}}], tong, giu}. tu_dong: bỏ lớp "bản cũ" (có khi là các mẫu khác nhau)."""
    nghi = time.time() - cai_dat()["nghi_ngay"] * 86400
    vd = DD._vong_doi()
    ung = [(v, t) for v in quet()["viec"] for t in v["tep"] if _la_rac(v, t, nghi) and not (tu_dong and t["lop"] == "cu")]
    ung = [(v, t) for v, t in ung if (vd.get(DD._khoa_duong(_duong(v, t))) or {}).get("loai") not in DD.BAO_VE]
    giu = _dang_dung_het(ung)
    theo: dict = {}
    for v, t in ung:
        if _duong(v, t) in giu:
            continue
        x = theo.setdefault(v["ma"], {"ma": v["ma"], "ten": v["ten"], "ngay": v["ngay"], "cs_ten": v["cs_ten"], "kt": 0, "n": 0, "lop": {}, "_tep": []})
        x["kt"] += t["kt"]
        x["n"] += 1
        x["lop"][t["lop"]] = x["lop"].get(t["lop"], 0) + t["kt"]
        x["_tep"].append(t)
    ds = sorted(theo.values(), key=lambda x: -x["kt"])
    return {"viec": ds, "tong": sum(x["kt"] for x in ds), "n": sum(x["n"] for x in ds), "giu": len(giu)}


def _gom_thu_muc(v: dict, tep: list) -> list:
    """Chọn hết tệp của một thư mục con thì dọn cả thư mục (một mục trong thùng rác thay vì nghìn mục). Không gộp tới gốc việc nếu việc còn tệp khác."""
    if v.get("ao"):
        return [_duong(v, t) for t in tep]
    chon = {t["rel"] for t in tep}
    het = {t["rel"] for t in v["tep"] if t["o"] == "may"}
    giu_dir = set()
    for r in het - chon:
        p = r.split("/")[:-1]
        for i in range(len(p) + 1):
            giu_dir.add("/".join(p[:i]))
    for t in v["tep"]:                                  # thư mục có sổ Drive thì giữ lại để còn biết đường lấy về
        if t["o"] == "drive":
            p = t["rel"].split("/")[:-1]
            for i in range(len(p) + 1):
                giu_dir.add("/".join(p[:i]))
    ra, xong = [], set()
    if v["tm"] and chon == het and "" not in giu_dir:
        return [v["goc"]]
    for r in sorted(chon):
        p = r.split("/")
        dich = None
        for i in range(1, len(p)):
            d = "/".join(p[:i])
            if d not in giu_dir:
                dich = d
                break
        k = dich or r
        if k not in xong:
            xong.add(k)
            ra.append(os.path.join(v["goc"], *k.split("/")))
    return ra


def _chon(yc: dict) -> list:
    """Lời gọi từ trang -> [(việc, [tệp])]. yc: {viec:[mã], tep:[{ma, rel}], chi: "rac"|""}; chỉ nhận tệp có trong bản quét."""
    q = quet()
    ra: dict = {}
    for ma in yc.get("viec") or []:
        v = q["theo"].get(str(ma))
        if v:
            ra[v["ma"]] = (v, [t for t in v["tep"] if t["o"] == "may"])
    if yc.get("tep"):
        rieng: dict = {}
        for x in yc["tep"]:
            v = q["theo"].get(str((x or {}).get("ma") or ""))
            if v:
                rieng.setdefault(v["ma"], set()).add(str(x.get("rel") or ""))
        for ma, rels in rieng.items():
            v = q["theo"][ma]
            ra[ma] = (v, [t for t in v["tep"] if t["o"] == "may" and t["rel"] in rels])
    return [(v, t) for v, t in ra.values() if t]


def don(yc: dict, boi: str = "chủ bấm ở Kho tệp") -> dict:
    """Dọn: chi="rac" thì chỉ tệp rác của các việc đã chọn (viec rỗng = mọi việc). xoa_han=True thì xoá hẳn luôn, máy nhẹ ngay."""
    if yc.get("chi") == "rac":
        chon_ma = {str(x) for x in yc.get("viec") or []}
        q = quet()
        chon = [(q["theo"][x["ma"]], x["_tep"]) for x in rac(bool(yc.get("tu_dong")))["viec"] if (not chon_ma or x["ma"] in chon_ma) and x["ma"] in q["theo"]]
        giu = {}
    else:
        chon = _chon(yc)
        giu = {} if yc.get("ke_ca_dang_dung") else _dang_dung_het([(v, t) for v, ds in chon for t in ds])
        chon = [(v, [t for t in ds if _duong(v, t) not in giu]) for v, ds in chon]
    duong = [d for v, ds in chon if ds for d in _gom_thu_muc(v, ds)]
    if not duong:
        return {"ok": True, "tong": 0, "n": 0, "giu": len(giu), "bo_qua": [], "id": []}
    kq = DD.dua_vao_rac(duong, ly_do="tệp rác của việc đã xong" if yc.get("chi") == "rac" else "chủ chọn xoá ở Kho tệp", boi=boi,
                        bo_qua_phu_thuoc=True, chu_bam=True)
    ids = [m["id"] for m in kq.get("xong") or []]
    _ghi_chu_y([m["goc"] for m in kq.get("xong") or [] if m.get("goc")])
    ra = {"ok": bool(kq.get("ok")), "loi": kq.get("loi") or "", "tong": kq.get("tong") or 0, "n": len(ids), "giu": len(giu), "id": ids,
          "bo_qua": [{"ten": os.path.basename(b["duong"]), "ly_do": b["ly_do"]} for b in (kq.get("bo_qua") or [])][:20]}
    if yc.get("xoa_han") and ids:
        x = DD.xoa_han(ids, boi=boi, ly_do="chủ chọn xoá hẳn")
        ra["da_xoa_han"] = x["giai_phong"]
    quen()
    return ra


# ---------------------------------------------------------------- nhiều máy: xoá có chủ ý, thùng rác của phần đồng bộ
TEP_CHU_Y = DIR / "xoa-chu-y.json"
_chu_y = {"mt": None, "d": {}}


def _ghi_chu_y(duong: list) -> None:
    """Nhớ các đường vừa dọn 7 ngày, dạng "<bộ não>/<đường dẫn>": bộ đồng bộ nhiều máy có chốt chặn xoá hàng loạt (phòng khi ổ đĩa tạm vắng), biết đây là chủ
    tự dọn thì máy kia mới được dọn theo."""
    try:
        goc = _nfc(os.path.realpath(str(DD._brains_dir())))
        with _khoa:
            d = {k: t for k, t in (_doc(TEP_CHU_Y, {}) or {}).items() if time.time() - float(t or 0) < 7 * 86400}
            for p in duong:
                q = _nfc(os.path.join(os.path.realpath(os.path.dirname(p)), os.path.basename(p)))
                if q.startswith(goc + os.sep):
                    d[q[len(goc) + 1:].replace("\\", "/")] = time.time()
            _ghi(TEP_CHU_Y, dict(sorted(d.items(), key=lambda x: -x[1])[:20000]))
    except Exception as e:  # noqa: BLE001
        print("[tisa_kho_tep] sổ dọn: %s" % type(e).__name__, file=sys.stderr)


def da_chu_y(remote: str) -> bool:
    try:
        mt = TEP_CHU_Y.stat().st_mtime_ns
    except OSError:
        return False
    if _chu_y["mt"] != mt:
        _chu_y.update(mt=mt, d=_doc(TEP_CHU_Y, {}) or {})
    d, k = _chu_y["d"], _nfc(remote)
    while k:
        if k in d and time.time() - float(d[k] or 0) < 7 * 86400:
            return True
        k = k.rpartition("/")[0]
    return False


def _rac_dong_bo(xoa_cu_hon: float | None = None) -> dict:
    """Tệp máy khác đã xoá, phần đồng bộ cất ở máy này theo từng ngày (server/nhieu-may/thung-rac/<yyyymmdd>). xoa_cu_hon: xoá hẳn ngày cũ hơn ngần ấy ngày."""
    g = STATE_DIR / "nhieu-may" / "thung-rac"
    kt = n = da = 0
    for e in _con(str(g)):
        if not re.fullmatch(r"\d{8}", e.name) or not e.is_dir(follow_symlinks=False):
            continue
        x = m = 0
        for dp, _dn, fn in os.walk(e.path):
            for f in fn:
                try:
                    x += os.lstat(os.path.join(dp, f)).st_size
                    m += 1
                except OSError:
                    pass
        tuoi = (time.time() - time.mktime(time.strptime(e.name, "%Y%m%d"))) / 86400
        if xoa_cu_hon is not None and tuoi >= xoa_cu_hon:
            shutil.rmtree(e.path, ignore_errors=True)
            da += x
        else:
            kt, n = kt + x, n + m
    return {"kt": kt, "n": n, "da_xoa": da}


# ---------------------------------------------------------------- Google Drive
class LoiKho(Exception):
    pass


def _ten_may() -> str:
    try:
        import tisa_nhieu_may as nm
        m = str(nm.cau_hinh().get("may_id") or "")
    except Exception:  # noqa: BLE001
        m = ""
    if not m:
        import platform
        m = hashlib.sha1((platform.node() + str(STATE_DIR)).encode()).hexdigest()[:8]
    return re.sub(r"[^\w-]+", "", m)[:20] or "may"


def drive_app() -> str:
    """Thư mục "Drive của tôi" của ứng dụng Google Drive, "" nếu chủ chưa chọn cách nối này (trang Google Drive) hoặc ứng dụng đang tắt."""
    import tisa_drive_chung as C
    return C._goc_app()


_noi = {"t": 0.0, "kq": None}


def drive_noi(moi: bool = False) -> dict:
    """Drive đang nối ở trang Google Drive (tisa_drive_chung): "api" = đăng nhập Google, "app" = ứng dụng Google Drive trên máy, "" = chưa nối."""
    if not moi and _noi["kq"] and time.time() - _noi["t"] < 300:
        return _noi["kq"]
    return _xem_noi()


def drive_nhanh() -> dict:
    """Như drive_noi nhưng không bắt trang chờ mạng quá 4 giây: chưa xong thì trả bản cũ và để luồng nền xem tiếp."""
    if not (_noi["kq"] and time.time() - _noi["t"] < 300):
        if _noi.get("luong") is None or not _noi["luong"].is_alive():
            _noi["luong"] = threading.Thread(target=_xem_noi, name="kho-tep-noi", daemon=True)
            _noi["luong"].start()
        _noi["luong"].join(4)
    return _noi["kq"] or {"cach": "", "tai_khoan": "", "trong": None, "dang_xem": True}


def _xem_noi() -> dict:
    kq = {"cach": "", "tai_khoan": "", "trong": None}
    try:
        import tisa_drive_chung as C
        c = C.cach()
        if c:
            t = C.tai_khoan(True)
            if t["loi"]:
                kq["loi"] = t["loi"][:160]
            else:
                kq = {"cach": c, "tai_khoan": t["email"], "trong": t["trong"]}
    except Exception as e:  # noqa: BLE001
        kq["loi"] = str(e)[:160]
    _noi.update(t=time.time(), kq=kq)
    return kq


def _md5(p: str) -> str:
    h = hashlib.md5()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(MB), b""):
            h.update(c)
    return h.hexdigest()


class _LenApi:
    def __init__(self):
        import tisa_drive as D
        self.D, self.d, self.dm = D, D.Drive(), {}

    def _cha(self, phan: list) -> str:
        cha = "root"
        for i in range(len(phan)):
            k = tuple(phan[:i + 1])
            if k not in self.dm:
                self.dm[k] = self.d.tao_thu_muc(phan[i], cha)["id"]
            cha = self.dm[k]
        return cha

    def gui(self, p: str, phan: list, ten: str, md5: str, tien_do) -> dict:
        """Tải lên và kiểm. Chỉ trả về khi bản trên Drive đúng dung lượng VÀ đúng dấu nội dung."""
        cha, tong = self._cha(phan), os.path.getsize(p)
        goc, duoi = os.path.splitext(ten)
        for lan in range(1, 6):
            thu = ten if lan == 1 else "%s (%d)%s" % (goc, lan, duoi)
            r = self.d.tai_len(p, cha, thu, tien_do=tien_do)
            tt = self.d.thong_tin(r["id"])
            if int(tt.get("size") or -1) == tong and tt.get("md5Checksum") == md5:
                return {"drive": r["id"], "link": tt.get("webViewLink") or r.get("link") or "", "cach": "api"}
            if not r.get("da_co"):                       # vừa tải lên mà không khớp: không tin, để bản ở máy nguyên
                raise LoiKho("bản trên Drive không khớp với bản ở máy")
        raise LoiKho("trên Drive đã có nhiều tệp trùng tên khác nội dung")

    def lay(self, m: dict, dich: Path) -> None:
        import tisa_kho_drive as KD
        KD._tai_tep(self.d, m["drive"], dich, tong=int(m.get("kt") or 0))


class _LenApp:
    """Ứng dụng Google Drive trên Mac: chép vào thư mục của nó, kiểm bản chép, chờ Drive cấp mã tệp (tức đã lên tới nơi)."""

    def __init__(self):
        self.goc = drive_app()
        if not self.goc:
            raise LoiKho("chưa thấy ứng dụng Google Drive trên máy này")

    @staticmethod
    def _ma(p: str) -> str:
        import tisa_drive_chung as C
        return C.ma_drive(p)

    def gui(self, p: str, phan: list, ten: str, md5: str, tien_do) -> dict:
        kt = os.path.getsize(p)
        if shutil.disk_usage(self.goc).free < kt + 2 * 1024 * MB:
            raise LoiKho("máy còn quá ít chỗ trống để chuyển qua ứng dụng Google Drive")
        d = os.path.join(self.goc, *phan)
        os.makedirs(d, exist_ok=True)
        goc, duoi = os.path.splitext(ten)
        dich = ""
        for lan in range(1, 6):
            dich = os.path.join(d, ten if lan == 1 else "%s (%d)%s" % (goc, lan, duoi))
            if not os.path.exists(dich):
                shutil.copyfile(p, dich)
                break
            if os.path.getsize(dich) == kt and _md5(dich) == md5:
                break
        else:
            raise LoiKho("trên Drive đã có nhiều tệp trùng tên khác nội dung")
        if _md5(dich) != md5:
            raise LoiKho("bản chép sang Drive không khớp")
        tien_do(kt // 2, kt)
        han = time.time() + max(600, kt / (100 * 1024))      # mạng chậm nhất 100 KB mỗi giây
        while time.time() < han and not _hang["dung"]:
            ma = self._ma(dich)
            if ma:
                return {"drive": ma, "link": "https://drive.google.com/file/d/%s/view" % ma, "cach": "app", "duong": os.path.relpath(dich, self.goc)}
            time.sleep(3)
        raise LoiKho("Google Drive chưa tải xong tệp này, bản ở máy vẫn còn nguyên")

    def lay(self, m: dict, dich: Path) -> None:
        ng = os.path.join(self.goc, m.get("duong") or "\0")
        if not m.get("duong") or not os.path.isfile(ng):
            raise LoiKho("không thấy tệp trong ứng dụng Google Drive, mở bằng link rồi tải về")
        dich.parent.mkdir(parents=True, exist_ok=True)
        tam = dich.with_name(dich.name + ".part")
        shutil.copyfile(ng, tam)
        os.replace(tam, dich)


def _mo_drive():
    c = drive_noi(True)["cach"]
    if not c:
        raise LoiKho("chưa nối Google Drive")
    return _LenApi() if c == "api" else _LenApp()


def _so_o(thu_muc: str) -> Path:
    return Path(thu_muc) / ("_tren-drive.%s.json" % _ten_may())


def _ghi_so_drive(thu_muc: str, muc: dict) -> None:
    p = _so_o(thu_muc)
    d = _doc(p, {})
    if not isinstance(d, dict):
        d = {}
    d["ghi_chu"] = "Các tệp dưới đây đã chuyển lên Google Drive cho nhẹ máy, bản ở máy đã xoá. Mở bằng link, hoặc vào Kho tệp của TISA Agent bấm Lấy về máy."
    d["tep"] = [x for x in d.get("tep") or [] if x.get("ten") != muc["ten"]] + [muc]
    _ghi(p, d)


def _bo_so_drive(thu_muc: str, ten: str) -> None:
    for e in _con(thu_muc):
        if not _TREN_DRIVE.match(e.name):
            continue
        d = _doc(Path(e.path), {})
        con = [x for x in d.get("tep") or [] if _nfc(x.get("ten")) != _nfc(ten)]
        if len(con) == len(d.get("tep") or []):
            continue
        if con:
            d["tep"] = con
            _ghi(Path(e.path), d)
        else:
            os.unlink(e.path)


_hang = {"chay": False, "dung": False, "viec": "", "tep": "", "da": 0, "tep_tong": 0, "loi_cuoi": "", "luong": None}


def _doc_hang() -> dict:
    d = _doc(TEP_HANG, {})
    return d if isinstance(d, dict) and isinstance(d.get("cho"), list) else {"cho": [], "xong_n": 0, "xong_kt": 0, "tong_n": 0, "tong_kt": 0, "loi": []}


def drive_tien_do() -> dict:
    with _khoa:
        h = _doc_hang()
    return {"chay": _hang["chay"], "dang_dung": _hang["dung"], "ten": _hang["tep"], "da": _hang["da"], "tep_tong": _hang["tep_tong"], "loi_cuoi": _hang["loi_cuoi"],
            "con_n": len(h["cho"]), "xong_n": h.get("xong_n", 0), "xong_kt": h.get("xong_kt", 0), "tong_n": h.get("tong_n", 0), "tong_kt": h.get("tong_kt", 0),
            "loi": (h.get("loi") or [])[-20:]}


def dua_len_drive(yc: dict, boi: str = "chủ bấm ở Kho tệp") -> dict:
    """Xếp tệp vào hàng chờ đưa lên Drive. cu_hon=N: máy tự chọn tệp nặng của mọi việc nghỉ từ N ngày, trừ các việc trong `tru` và tệp rác.
    Còn lại là chủ tự tick: đưa trọn việc, kể cả tệp nhỏ."""
    nho_giu = 0
    if not drive_noi()["cach"]:
        return {"ok": False, "loi": "Chưa nối Google Drive.", "can_noi": True}
    if yc.get("cu_hon") is not None:
        moc = time.time() - max(1, int(yc["cu_hon"])) * 86400
        ngay = time.strftime("%Y-%m-%d", time.localtime(moc))
        tru, nghi = {str(x) for x in yc.get("tru") or []}, time.time() - cai_dat()["nghi_ngay"] * 86400
        ds = [(v, t) for v in quet()["viec"] if v["ma"] not in tru and _cu_hon(v, moc, ngay) for t in v["tep"] if _nen_len(v, t, nghi)]
    else:
        ds = []
        for v, tt in _chon(yc):
            nho = [t for t in tt if t["kt"] < NANG]
            nho.sort(key=lambda t: (t["lop"] != "kq", t["rel"].count("/"), -t["kt"]))
            nho_giu += max(0, len(nho) - NHO_TOI_DA)
            ds += [(v, t) for t in tt if t["kt"] >= NANG] + [(v, t) for t in nho[:NHO_TOI_DA]]
    giu = _dang_dung_het(ds)
    ds = [(v, t) for v, t in ds if _duong(v, t) not in giu]
    with _khoa:
        h = _doc_hang()
        if not h["cho"]:
            h = {"cho": [], "xong_n": 0, "xong_kt": 0, "tong_n": 0, "tong_kt": 0, "loi": []}
        co = {x["p"] for x in h["cho"]}
        moi = [{"p": _duong(v, t), "nao": v["nao"], "kt": t["kt"]} for v, t in ds if _duong(v, t) not in co]
        h["cho"] += moi
        h["tong_n"] += len(moi)
        h["tong_kt"] += sum(x["kt"] for x in moi)
        _ghi(TEP_HANG, h)
    if moi:
        DD._nk({"hanh_dong": "xep_len_drive", "mo_ta": "%d tệp (%s) chờ lên Drive" % (len(moi), DD._dl(sum(x["kt"] for x in moi))), "boi": boi})
    chay_hang()
    return {"ok": True, "n": len(moi), "kt": sum(x["kt"] for x in moi), "giu": len(giu), "nho_giu": nho_giu}


def _nen_len(v: dict, t: dict, nghi: float) -> bool:
    """Tệp máy tự đưa lên Drive: nặng, đang ở máy, không phải rác (dựng dở, tạm thì xoá chứ không chép lên)."""
    return t["o"] == "may" and t["kt"] >= NANG and not (t["lop"] in ("do", "tam") and _la_rac(v, t, nghi))


def _nghi_may_ngay(v: dict) -> int:
    """Việc đã cũ hơn mấy ngày, theo các mốc trang cho chọn; 0 là còn mới."""
    for n in MOC_CU:
        moc = time.time() - n * 86400
        if _cu_hon(v, moc, time.strftime("%Y-%m-%d", time.localtime(moc))):
            return n
    return 0


def _cu_hon(v: dict, moc: float, ngay: str) -> bool:
    """Việc cũ: ngày làm trước mốc và không ai đụng gần đây (tệp vừa đồng bộ về có giờ mới nên chỉ cần nghỉ 2 ngày)."""
    return bool(v["ngay"]) and v["ngay"] <= ngay and v["moi"] < max(moc, time.time() - 2 * 86400) and v["nguon"] != "chat"


def dung_hang(xoa: bool = False) -> dict:
    _hang["dung"] = True
    if xoa:
        with _khoa:
            h = _doc_hang()
            h["cho"] = []
            _ghi(TEP_HANG, h)
    return {"ok": True}


def chay_hang() -> None:
    with _khoa:
        if _hang["luong"] is not None and _hang["luong"].is_alive():
            _hang["dung"] = False
            return
        if not _doc_hang()["cho"]:
            return
        _hang.update(dung=False, loi_cuoi="", chay=True)
        _hang["luong"] = threading.Thread(target=_vong_hang, name="kho-tep-drive", daemon=True)
        _hang["luong"].start()


def _vong_hang() -> None:
    hong_lien = 0
    try:
        may = _mo_drive()
        while not _hang["dung"]:
            with _khoa:
                h = _doc_hang()
                if not h["cho"]:
                    break
                x = h["cho"][0]
            loi = ""
            try:
                _mot_tep(may, x)
                hong_lien = 0
            except Exception as e:  # noqa: BLE001 - một tệp hỏng không dừng cả hàng, bản ở máy vẫn còn
                if _hang["dung"]:
                    break
                loi = re.sub(r"^LOI(_\w+)?:\s*", "", str(e) or type(e).__name__)[:200]
                hong_lien += 1
                if hong_lien >= 4:
                    _hang["loi_cuoi"] = loi
                    break                                  # mất mạng, Drive đầy, mất quyền: dừng, giữ nguyên hàng chờ
            with _khoa:
                h = _doc_hang()
                h["cho"] = [y for y in h["cho"] if y["p"] != x["p"]]
                x["lan"] = int(x.get("lan") or 0) + 1
                if loi and x["lan"] < 3:
                    h["cho"].append(x)                     # lỗi mạng thoáng qua: để cuối hàng, thử lại sau
                elif loi:
                    h["loi"] = ((h.get("loi") or []) + [{"ten": os.path.basename(x["p"]), "ly_do": loi}])[-50:]
                else:
                    h["xong_n"] = h.get("xong_n", 0) + 1
                    h["xong_kt"] = h.get("xong_kt", 0) + x["kt"]
                _ghi(TEP_HANG, h)
    except Exception as e:  # noqa: BLE001
        _hang["loi_cuoi"] = re.sub(r"^LOI(_\w+)?:\s*", "", str(e))[:200]
    finally:
        _hang.update(chay=False, tep="", da=0, tep_tong=0)
        _noi["t"] = 0.0
        quen()
        if not _hang["dung"] and not _hang["loi_cuoi"] and _doc_hang()["cho"]:
            threading.Timer(1.0, chay_hang).start()        # có thêm tệp đúng lúc hàng vừa cạn


def _nhip(da: int, tong: int) -> None:
    if _hang["dung"]:
        raise LoiKho("đã dừng")                             # phiên tải lên được Drive giữ, lần sau nối tiếp
    _hang.update(da=da, tep_tong=tong)


def _mot_tep(may, x: dict) -> None:
    p, nao = x["p"], x["nao"]
    if not os.path.isfile(p) or os.path.islink(p):
        return
    if not DD._trong(DD._khoa_duong(p), DD._khoa_duong(nao)):
        raise LoiKho("tệp nằm ngoài bộ não")
    truoc = os.stat(p)
    if time.time() - truoc.st_mtime < 60 or DD._khoa_duong(p) in DD._dang_mo([p]):
        raise LoiKho("tệp đang được dùng, lần sau đưa lên")
    if _tu_noi_chua(_nfc(os.path.relpath(p, nao).replace("\\", "/"))) in dang_dung():
        raise LoiKho("tệp vừa được dự án video hoặc bài hẹn đăng dùng, giữ ở máy")
    _hang.update(tep=os.path.basename(p), da=0, tep_tong=truoc.st_size)
    dau = _md5(p)
    rel = _nfc(os.path.relpath(p, nao).replace("\\", "/")).split("/")
    kq = may.gui(p, [THU_MUC_DRIVE, _nfc(os.path.basename(nao))] + rel[:-1], rel[-1], dau, _nhip)
    sau = os.stat(p)
    if (sau.st_size, sau.st_mtime_ns) != (truoc.st_size, truoc.st_mtime_ns):
        raise LoiKho("tệp vừa bị sửa trong lúc tải lên, giữ bản ở máy")
    try:
        b = anh_nho(p, tao=True)
        if b:
            shutil.copyfile(b, ANH_NHO / ("d-%s.webp" % hashlib.sha1(kq["drive"].encode()).hexdigest()))
    except Exception:  # noqa: BLE001 - thiếu ảnh nhỏ thì hiện biểu tượng
        pass
    muc = {"ten": rel[-1], "kt": truoc.st_size, "t": truoc.st_mtime, "md5": dau, "luc": time.time()}
    muc.update(kq)
    _ghi_so_drive(os.path.dirname(p), muc)               # ghi sổ TRƯỚC, xoá SAU: tắt máy giữa chừng cũng không mất dấu
    _ghi_chu_y([p])
    os.unlink(p)
    DD._nk({"hanh_dong": "len_drive", "duong": p, "kich_thuoc": truoc.st_size, "boi": "Kho tệp", "mo_ta": "đã lên Drive, khớp nội dung, xoá bản ở máy"})


def lay_ve(ma: str, rels: list) -> dict:
    """Tải tệp từ Drive về đúng chỗ cũ. Bản trên Drive vẫn giữ."""
    v = quet(True)["theo"].get(str(ma))
    if not v:
        return {"ok": False, "loi": "Không thấy việc này nữa."}
    muon = {str(r) for r in rels or []}
    ds = [t for t in v["tep"] if t["o"] == "drive" and (not muon or t["rel"] in muon)]
    can = sum(t["kt"] for t in ds)
    if shutil.disk_usage(v["nao"]).free < can + 1024 * MB:
        return {"ok": False, "loi": "Máy còn quá ít chỗ trống để lấy về %s." % DD._dl(can)}
    xong, loi, may = 0, [], None
    for t in ds:
        p = Path(_duong(v, t))
        m = next((x for x in _doc_so_drive(str(p.parent)) if _nfc(x["ten"]) == _nfc(t["ten"])), None)
        if not m:
            continue
        try:
            if m.get("cach") == "app" and drive_app():
                _LenApp().lay(m, p)
            else:                                            # đang nối cách nào cũng lấy được bằng mã Drive của tệp
                import tisa_drive_chung as C
                import tisa_kho_drive as KD
                may = may or C.mo()
                KD._tai_tep(may, m["drive"], p, tong=int(m.get("kt") or 0))
            if m.get("md5") and _md5(str(p)) != m["md5"]:
                p.unlink()
                raise LoiKho("tệp tải về không khớp, chưa lấy")
            if m.get("t"):
                os.utime(p, (time.time(), float(m["t"])))
            _bo_so_drive(str(p.parent), t["ten"])
            xong += 1
        except Exception as e:  # noqa: BLE001
            loi.append("%s: %s" % (t["ten"], re.sub(r"^LOI(_\w+)?:\s*", "", str(e))[:140]))
    quen()
    return {"ok": not loi, "xong": xong, "loi": "; ".join(loi[:3])}


def link_drive(goc_nao: str, rel: str) -> str:
    """Tệp trong bộ não không còn ở máy vì đã lên Drive thì trả link của nó, không thì ""."""
    rel = _nfc(rel).strip().replace("\\", "/").lstrip("/")
    if not rel or ".." in rel.split("/"):
        return ""
    p = os.path.join(goc_nao, *rel.split("/"))
    if os.path.lexists(p) or not os.path.isdir(os.path.dirname(p)):
        return ""
    ten = _nfc(os.path.basename(p))
    m = next((x for x in _doc_so_drive(os.path.dirname(p)) if _nfc(x["ten"]) == ten), None)
    link = str((m or {}).get("link") or "")
    return link if link.startswith("https://") else ""


# ---------------------------------------------------------------- ảnh nhỏ
def _ffmpeg() -> str:
    for p in (shutil.which("ffmpeg"), "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", str(STATE_DIR / "bin" / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg"))):
        if p and os.path.isfile(p):
            return p
    try:
        import tisa_video
        return tisa_video.tim_ffmpeg()
    except Exception:  # noqa: BLE001
        return ""


def anh_nho(p: str, tao: bool = True) -> str:
    """Đường tới ảnh nhỏ (webp 360 điểm) của ảnh/video, "" nếu không làm được."""
    lo = loai_tep(p)
    if lo not in ("anh", "video") or p.lower().endswith(".svg"):
        return ""
    st = os.stat(p)
    ra = ANH_NHO / (hashlib.sha1(("%s|%d|%d" % (p, st.st_size, st.st_mtime_ns)).encode("utf-8", "ignore")).hexdigest() + ".webp")
    if ra.exists():
        return str(ra)
    if not tao:
        return ""
    from PIL import Image, ImageOps, ImageStat
    ANH_NHO.mkdir(parents=True, exist_ok=True)
    tam = ra.with_name("%s.%d.%d.tmp" % (ra.stem, os.getpid(), threading.get_ident()))
    nguon, khung = p, None
    with _anh_dang:
        try:
            if lo == "video":
                ff = _ffmpeg()
                if not ff:
                    return ""
                khung = tam.with_suffix(".jpg")
                sang = -1.0
                for giay in ("1", "5", "0"):               # nhiều video mở đầu bằng khung đen: lấy khung nào thấy được hình
                    subprocess.run([ff, "-nostdin", "-v", "error", "-ss", giay, "-i", p, "-frames:v", "1", "-vf", "scale=360:-2", "-y", str(khung)],
                                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=25,
                                   **({"creationflags": 0x08000000} if os.name == "nt" else {}))
                    if khung.exists() and khung.stat().st_size:
                        with Image.open(khung) as im:
                            sang = ImageStat.Stat(im.convert("L")).mean[0]
                        if sang > 14:
                            break
                nguon = str(khung)
            with Image.open(nguon) as im:
                im.draft("RGB", (720, 720))
                im = ImageOps.exif_transpose(im)
                im.thumbnail((360, 360))
                im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB").save(tam, "WEBP", quality=72)
            os.replace(tam, ra)
        except Exception:  # noqa: BLE001 - tệp hỏng, kiểu lạ
            return ""
        finally:
            for x in (tam, khung):
                try:
                    if x is not None:
                        os.unlink(x)
                except OSError:
                    pass
    return str(ra)


def _bot_anh_nho() -> None:
    try:
        ds = sorted((e for e in os.scandir(ANH_NHO) if not e.name.startswith("d-")), key=lambda e: e.stat().st_atime)
        for e in ds[:max(0, len(ds) - ANH_TOI_DA)]:
            os.unlink(e.path)
    except OSError:
        pass


# ---------------------------------------------------------------- dữ liệu cho trang
_UU_TIEN = {"video": 0, "tai_lieu": 1, "anh": 2, "am": 3, "khac": 4}


def _nhin(v: dict, so: int = 6) -> list:
    """Vài tệp đại diện của một việc: kết quả trước, gần gốc trước; mỗi loại một ít để thấy ngay việc làm ra gì."""
    ds = [t for t in v["tep"] if t["lop"] == "kq"] or v["tep"]
    ds = sorted(ds, key=lambda t: (t["ten"].lower().endswith((".md", ".txt")), t["rel"].count("/"), _UU_TIEN[loai_tep(t["ten"])], -t["t"]))
    dem, ra, du = {}, [], []
    for t in ds:
        lo = loai_tep(t["ten"])
        if lo == "khac":
            continue
        if dem.get(lo, 0) < 3:
            dem[lo] = dem.get(lo, 0) + 1
            ra.append(t)
        else:
            du.append(t)
        if len(ra) >= so:
            break
    return (ra + du)[:so] or ds[:4]


def _gon_tep(v: dict, t: dict) -> dict:
    x = {"rel": t["rel"], "ten": _nfc(t["ten"]), "kt": t["kt"], "t": int(t["t"]), "lop": t["lop"], "lo": loai_tep(t["ten"]), "p": _rel_nao(v, t)}
    if t["o"] == "drive":
        x.update(o="drive", link=t.get("link") or "")
    return x


def _tom_viec(v: dict, nghi: float) -> dict:
    lo: dict = {}
    kt = dr = rc = nang = tu = 0
    for t in v["tep"]:
        k = loai_tep(t["ten"])
        lo[k] = lo.get(k, 0) + 1
        if t["o"] == "drive":
            dr += t["kt"]
        else:
            kt += t["kt"]
            nang += t["kt"] if t["kt"] >= NANG else 0
            tu += t["kt"] if _nen_len(v, t, nghi) else 0
            rc += t["kt"] if _la_rac(v, t, nghi) else 0
    c = v.get("chu")
    return {"ma": v["ma"], "ten": v["ten"], "ngay": v["ngay"], "moi": int(v["moi"]), "nguon": v["nguon"], "nao": v["nao"], "rel": v["rel"], "tm": v["tm"], "ao": bool(v.get("ao")),
            "cs": v["cs"], "cs_ten": v["cs_ten"], "phien": c[0] if c else "", "phien_ten": (c[1] if c else "")[:90], "kenh": c[2] if c else "", "nao_ui": _DK["nao_ui"](c[3]) if c and _DK["nao_ui"] else "",
            "n": len(v["tep"]), "kt": kt, "nang": nang, "tu": tu, "cu": _nghi_may_ngay(v), "drive": dr, "rac": rc, "lo": lo, "nhin": [_gon_tep(v, t) for t in _nhin(v)]}


def ds_viec() -> dict:
    q = quet()
    nghi = time.time() - cai_dat()["nghi_ngay"] * 86400
    nao = [{"id": n, "ten": _nfc(os.path.basename(n))} for n in dict.fromkeys(v["nao"] for v in q["viec"])]
    return {"ok": True, "viec": [_tom_viec(v, nghi) for v in q["viec"]], "nao": nao, "luc": int(q["t"])}


def mot_viec(ma: str) -> dict:
    v = quet()["theo"].get(ma)
    if not v:
        return {"ok": False, "loi": "Không thấy việc này nữa, có thể vừa được dọn."}
    nghi = time.time() - cai_dat()["nghi_ngay"] * 86400
    thu_tu = {"kq": 0, "cu": 1, "do": 2, "tam": 3}
    ds = sorted(v["tep"], key=lambda t: (thu_tu[t["lop"]], t["rel"].count("/"), _UU_TIEN[loai_tep(t["ten"])], _gon(t["rel"])))
    return {"ok": True, "viec": _tom_viec(v, nghi), "tep": [_gon_tep(v, t) for t in ds[:1500]], "tong": len(ds)}


def tim(chu: str, gioi_han: int = 400) -> dict:
    tu = [x for x in _gon(chu).split() if x]
    ra, dem = [], 0
    if tu:
        for v in quet()["viec"]:
            dau = _gon(v["ten"] + " " + v["cs_ten"] + " " + ((v.get("chu") or ("", ""))[1] or "") + " " + v["rel"])
            if all(x in dau for x in tu):
                ra.append({"ma": v["ma"]})
                continue
            hop = [t for t in v["tep"] if all(x in dau or x in _gon(t["rel"]) for x in tu)]
            if hop:
                ra.append({"ma": v["ma"], "tep": [_gon_tep(v, t) for t in hop[:8]]})
                dem += len(hop)
            if len(ra) >= gioi_han:
                break
    return {"ok": True, "kq": ra, "tep": dem}


def tong_quan() -> dict:
    q = quet()
    r = rac()
    du = shutil.disk_usage(q["viec"][0]["nao"] if q["viec"] else str(STATE_DIR))
    may = sum(t["kt"] for v in q["viec"] for t in v["tep"] if t["o"] == "may")
    dr = sum(t["kt"] for v in q["viec"] for t in v["tep"] if t["o"] == "drive")
    ngay_moc, nghi = {}, time.time() - cai_dat()["nghi_ngay"] * 86400
    for n in (3, 7, 14, 30):
        moc = time.time() - n * 86400
        ng = time.strftime("%Y-%m-%d", time.localtime(moc))
        ngay_moc[str(n)] = sum(t["kt"] for v in q["viec"] if _cu_hon(v, moc, ng) for t in v["tep"] if _nen_len(v, t, nghi))
    tr = DD.thung_rac()
    cs = DD.chinh_sach()
    dx = DD.ds_de_xuat()
    try:
        import tisa_nhieu_may
        nm = tisa_nhieu_may.dang_bat()
    except Exception:  # noqa: BLE001
        nm = False
    return {"ok": True, "nhieu_may": nm, "o_dia": {"tong": du.total, "trong": du.free}, "kho": may, "tren_drive": dr, "cu_hon": ngay_moc,
            "rac": {"tong": r["tong"], "n": r["n"], "giu": r["giu"], "viec": [{k: x[k] for k in x if k != "_tep"} for x in r["viec"][:300]]},
            "thung": {"n": tr["so_muc"], "kt": tr["dung_luong"], "ngay": cs["giu_thung_rac_ngay"],
                      "muc": [{k: m.get(k) for k in ("id", "ten", "kich_thuoc", "t", "het_han", "la_thu_muc", "goc")} for m in tr["muc"][:200]]},
            "rac_dong_bo": _rac_dong_bo(), "de_xuat": {"n": len(dx), "kt": sum(int(x.get("kich_thuoc") or 0) for x in dx)},
            "cai_dat": dict(cai_dat(), tu_xoa_han=bool(cs.get("xoa_han_khi_het_han") and cs.get("luat_duyet"))), "drive": drive_nhanh(), "len_drive": drive_tien_do()}


# ---------------------------------------------------------------- tự chạy
def vong_tu_dong() -> dict:
    c = cai_dat()
    ra = {}
    if c["tu_don"]:
        ra["don"] = don({"chi": "rac", "tu_dong": True}, boi="Kho tệp tự dọn")
    if c["tu_drive"] and drive_noi(True)["cach"]:
        ra["drive"] = dua_len_drive({"cu_hon": c["drive_ngay"]}, boi="Kho tệp tự đưa lên Drive")
    if (DD.chinh_sach().get("xoa_han_khi_het_han")) and DD.chinh_sach().get("luat_duyet"):
        _rac_dong_bo(DD.chinh_sach()["giu_thung_rac_ngay"])
    chay_hang()
    _bot_anh_nho()
    return ra


async def _vong_nen() -> None:
    await asyncio.sleep(240)
    try:
        await asyncio.to_thread(chay_hang)                # máy khởi động lại giữa chừng: đưa nốt phần còn chờ
    except Exception as e:  # noqa: BLE001
        print("[tisa_kho_tep] %s: %s" % (type(e).__name__, e), file=sys.stderr)
    await asyncio.sleep(900)
    while True:
        try:
            kq = await asyncio.to_thread(vong_tu_dong)
            d = kq.get("don") or {}
            if d.get("tong", 0) > 50 * MB:
                await DD._bao("🧹 Đã đưa %s tệp dựng dở, tệp tạm của các việc đã xong vào Thùng rác TISA. Xem ở Kho tệp, mục Dọn cho nhẹ máy." % DD._dl(d["tong"]),
                              "kho-tep-tu-don:" + time.strftime("%Y-%m-%d"))
        except Exception as e:  # noqa: BLE001
            print("[tisa_kho_tep] %s: %s" % (type(e).__name__, e), file=sys.stderr)
        await asyncio.sleep(6 * 3600)


# ---------------------------------------------------------------- đường dẫn
def gan(app, nao_ui=None) -> None:
    if nao_ui:
        _DK["nao_ui"] = nao_ui
    from fastapi import Request
    from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response
    globals()["Request"] = Request      # `from __future__ import annotations`: FastAPI đọc tên kiểu ở mức mô-đun

    async def than(request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    async def nen(ham, *a):
        try:
            return JSONResponse(await asyncio.to_thread(ham, *a), headers={"cache-control": "no-store"})
        except Exception as e:  # noqa: BLE001
            print("[tisa_kho_tep] %s: %s: %s" % (getattr(ham, "__name__", ""), type(e).__name__, e), file=sys.stderr)
            return JSONResponse({"ok": False, "loi": "Kho tệp vấp lỗi: %s" % (str(e)[:160] or type(e).__name__)}, status_code=500)

    @app.get("/tisa-kho-tep/")
    async def _trang():
        try:
            return HTMLResponse((ROOT / "dashboard" / "tisa-kho-tep.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})
        except OSError:
            return HTMLResponse("Thiếu trang Kho tệp", status_code=500)

    @app.get("/tisa-kho-tep/api/ds")
    async def _ds():
        return await nen(ds_viec)

    @app.get("/tisa-kho-tep/api/viec")
    async def _viec(ma: str = ""):
        return await nen(mot_viec, ma)

    @app.get("/tisa-kho-tep/api/tim")
    async def _tim(q: str = ""):
        return await nen(tim, q[:200])

    @app.get("/tisa-kho-tep/api/tong")
    async def _tong():
        return await nen(tong_quan)

    @app.get("/tisa-kho-tep/api/tien-do")
    async def _td():
        return JSONResponse(dict(drive_tien_do(), ok=True), headers={"cache-control": "no-store"})

    @app.get("/tisa-kho-tep/api/anh")
    async def _anh(ma: str = "", rel: str = ""):
        def lam():
            v = quet()["theo"].get(ma)
            t = next((x for x in v["tep"] if x["rel"] == rel), None) if v else None
            if not t:
                return ""
            if t["o"] == "drive":
                p = ANH_NHO / ("d-%s.webp" % hashlib.sha1(str(t.get("drive")).encode()).hexdigest())
                return str(p) if p.exists() else ""
            return anh_nho(_duong(v, t))
        try:
            p = await asyncio.to_thread(lam)
        except OSError:
            p = ""
        if not p:
            return Response(status_code=404, headers={"cache-control": "private, max-age=600"})
        return FileResponse(p, media_type="image/webp", headers={"cache-control": "private, max-age=604800"})

    @app.post("/tisa-kho-tep/api/don")
    async def _don(request: Request):
        return await nen(don, await than(request))

    @app.post("/tisa-kho-tep/api/drive")
    async def _drive(request: Request):
        return await nen(dua_len_drive, await than(request))

    @app.post("/tisa-kho-tep/api/drive-dung")
    async def _dung(request: Request):
        b = await than(request)
        return await nen(dung_hang, bool(b.get("xoa")))

    @app.post("/tisa-kho-tep/api/drive-tiep")
    async def _tiep():
        def lam():
            chay_hang()
            return {"ok": True}
        return await nen(lam)

    @app.post("/tisa-kho-tep/api/lay-ve")
    async def _ve(request: Request):
        b = await than(request)
        return await nen(lay_ve, str(b.get("ma") or ""), b.get("rel") if isinstance(b.get("rel"), list) else [])

    @app.post("/tisa-kho-tep/api/cai-dat")
    async def _cd(request: Request):
        b = await than(request)
        return await nen(lambda: {"ok": True, "cai_dat": dat_cai_dat(b)})

    @app.post("/tisa-kho-tep/api/thung-rac")
    async def _tr(request: Request):
        b = await than(request)
        ids = "tat_ca" if b.get("tat_ca") else [str(x) for x in b.get("id") or []]

        def lam():
            if b.get("viec") == "dong-bo":
                r = dict(_rac_dong_bo(0), ok=True)
            elif b.get("viec") == "khoi-phuc":
                r = DD.khoi_phuc([] if ids == "tat_ca" else ids, "chủ bấm ở Kho tệp")
            else:
                r = DD.xoa_han(ids, "chủ bấm ở Kho tệp", "chủ bấm Xoá hẳn")
            quen()
            return r
        return await nen(lam)

    @app.on_event("startup")
    async def _bat():
        if os.environ.get("TISA_BO_QUA_DON_DEP") != "1":
            asyncio.get_running_loop().create_task(_vong_nen())
