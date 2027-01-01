"""Bảng việc của cuộc gọi: anh giao 1, 2, 3 bằng giọng thì hiện đúng ba thẻ 1, 2, 3 (chủ yêu cầu 01/01/2027).

Chủ: "khi nói chuyện anh giao việc 1-2-3 thì hiện lên các thẻ việc để biết đã giao các việc gì và đang làm việc nào, cho phép tắt đi
nếu không cần nữa". Trước đây cả lời nói chỉ thành MỘT việc, lời giao thêm thì gộp vào việc đang chạy, và tắt là tắt hết.

Module này giữ sổ việc của từng khung chat (bộ nhớ, không đọc ghi đĩa) và chỉ có luật, không biết gì về WebSocket hay bộ não:
  them / doi_luot / xong / tat   vòng đời một việc: chờ -> làm -> xong | lỗi | đã tắt
  xem(sid)                       bản gọn cho giao diện (dashboard/tisa-tinh-hinh.js)
  ghi_chu(sid)                   dòng dặn bộ não giọng: có những việc nào, số mấy, tới đâu, vừa xong ra sao
  lenh_tat(câu)                  "tắt việc 2", "dừng hết các việc": hiểu ngay ở máy chủ, không cần hỏi model

Việc cầm chuột (bấm, điền trên trang) mỗi lúc một việc; việc dữ liệu chạy cùng lúc tối đa CHAY_CUNG_LUC. Dư thì nằm chờ, tới lượt tự chạy.
Mọi lời gọi đều trên event loop của máy chủ nên không khoá."""
from __future__ import annotations

import asyncio
import re
import time
import unicodedata
import uuid

import tisa_mot_viec
import tisa_nghe_y
import tisa_tinh_hinh

CHAY_CUNG_LUC = 3
TOI_DA = 9              # việc chưa xong trong một khung chat
GIU_XONG_S = 1800.0     # việc đã xong còn trên bảng chừng này
NHIP_BAO_S = 0.4        # bước đổi liên tục thì gộp lại, không bắn giao diện từng dòng

# Kết quả được ĐỌC cho anh nghe: trang chỉ đọc đoạn đầu (docViecNen trong app.js), phần còn lại hiện trong khung chat.
LOI_DOC = ("[Anh đang nghe qua cuộc gọi, kết quả này sẽ được đọc thành tiếng. ĐOẠN ĐẦU TIÊN là 1 đến 3 câu nói tự nhiên, trả lời thẳng điều anh hỏi kèm con số "
           "chính, không tiêu đề, không gạch đầu dòng, không ký hiệu. Cần chi tiết (bảng, danh sách, link) thì cách một dòng trống rồi mới viết.]\n" + tisa_nghe_y.DAN_THIEU)

DANG = ("cho", "lam")
_SO: dict = {}          # khung chat -> {"dem": số đã phát, "ds": [việc]}
_BAO = {"gui": None}    # async (sid, [thẻ]) do main gắn
_HEN: dict = {}


def _chuan(s) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(s or ""))).strip()


def _bang(sid, mo=False) -> dict:
    b = _SO.get(str(sid or ""))
    if b is None:
        b = {"dem": 0, "ds": []}
        if mo:
            _SO[str(sid or "")] = b
    nay = time.monotonic()
    b["ds"] = [v for v in b["ds"] if v["tt"] in DANG or nay - v["het"] < GIU_XONG_S]
    if not b["ds"]:
        b["dem"] = 0        # bảng trống: lần giao sau đếm lại từ 1
    return b


_DAU_THUA = re.compile(r"^(?:anh|chị|sếp|chủ|người dùng|khách)?\s*(?:vừa\s+)?(?:nhờ|muốn|cần|bảo|yêu cầu)\s+(?:em|bạn|tisa bot|tisa agent)?\s*|^(?:hãy|giúp (?:anh|chị|mình)|em)\s+", re.I)


def ten_gon(yeu_cau, dai: int = 56) -> str:
    """Tên thẻ rút từ yêu cầu khi model không đặt tên: mệnh đề đầu, bỏ "anh nhờ em", viết hoa chữ đầu."""
    t = _DAU_THUA.sub("", _chuan(yeu_cau)).strip(" .,:;\"'")
    dau = re.split(r"(?<=[^\d])[.;:!?](?:\s|$)|, (?:rồi|sau đó|và|so|kèm|nếu)\b", t, maxsplit=1)[0].strip()
    t = dau if len(dau) >= 6 else t
    if len(t) > dai:
        t = t[:dai].rsplit(" ", 1)[0].rstrip(" ,.;:") + "..."
    return (t[:1].upper() + t[1:]) if t else "Việc anh giao"


def them(sid, yeu_cau, ten="", tay=None) -> dict:
    b = _bang(sid, mo=True)
    b["dem"] += 1
    v = {"id": uuid.uuid4().hex[:10], "so": b["dem"], "sid": str(sid or ""), "ten": ten_gon(ten) if _chuan(ten) else ten_gon(yeu_cau),
         "yeu_cau": str(yeu_cau or ""), "request": str(yeu_cau or "")[:300], "tay": tisa_mot_viec.la_viec_tay(yeu_cau) if tay is None else bool(tay),
         "tt": "cho", "tao": time.monotonic(), "started": 0.0, "het": 0.0, "kq": "", "ke": False, "the": "", "task": None, "them": 0, "khoa": ""}
    b["ds"].append(v)
    bao(sid)
    return v


def dang(sid) -> list:
    return [v for v in _bang(sid)["ds"] if v["tt"] in DANG]


def day(sid) -> bool:
    return len(dang(sid)) >= TOI_DA


def tim(sid, ma="", so=0, the=""):
    """Một việc theo mã thẻ trên màn hình, theo số, hoặc theo mã thẻ trang Nhiệm vụ. Số thì lấy việc mới nhất mang số đó."""
    for v in reversed(_bang(sid)["ds"]):
        if (ma and v["id"] == ma) or (so and v["so"] == int(so)) or (the and v["the"] == the):
            return v
    return None


def duoc_chay(v) -> bool:
    ds = _bang(v["sid"])["ds"]
    lam = [x for x in ds if x["tt"] == "lam"]
    truoc = [x for x in ds if x["tt"] == "cho" and x["so"] < v["so"]]
    if len(lam) >= CHAY_CUNG_LUC:
        return False
    if v["tay"]:
        return not any(x["tay"] for x in lam + truoc)
    return not any(not x["tay"] for x in truoc)     # việc dữ liệu đi trước việc dữ liệu khác, nhưng vượt được việc đang đợi con chuột


async def doi_luot(v) -> None:
    while not duoc_chay(v):
        await asyncio.sleep(0.2)
    v["tt"], v["started"] = "lam", time.monotonic()
    bao(v["sid"])


def ghi_buoc(v, buoc) -> None:
    tisa_tinh_hinh.ghi(v, buoc)
    if tisa_mot_viec.buoc_la_tay(buoc):
        v["tay"] = True
    bao(v["sid"])


def xong(v, tt="xong", kq="") -> None:
    if v["tt"] not in DANG:
        return
    v["tt"], v["het"], v["kq"], v["task"] = tt, time.monotonic(), str(kq or "")[:4000], None
    bao(v["sid"])


def tat(v) -> bool:
    """Tắt THẬT một việc: việc đang chạy dừng bộ não của nó, việc đang chờ thì không chạy nữa."""
    if not v or v["tt"] not in DANG:
        return False
    t = v["task"]
    xong(v, "tat")
    if t is not None and not t.done():
        t.cancel()
    return True


def tat_het(sid) -> int:
    return sum(tat(v) for v in dang(sid))


def xem(sid) -> list:
    """Các thẻ cho giao diện, theo số. Chỉ số liệu thật: không đoán phần trăm."""
    nay, ra = time.monotonic(), []
    ds = _bang(sid)["ds"]
    gon = {x["id"]: x for x in tisa_tinh_hinh.tom_tat([(v["id"], v) for v in ds if v["tt"] == "lam"], nay)}
    for v in ds:
        g = gon.get(v["id"]) or {}
        ra.append({"id": v["id"], "so": v["so"], "ten": v["ten"], "day_du": _chuan(v["yeu_cau"])[:400], "tt": v["tt"],
                   "lam_lai": bool(v["tt"] in ("tat", "loi") and v.get("gui") and not v.get("da_lam_lai")),
                   "giay": int((v["het"] or nay) - v["started"]) if v["started"] else 0, "da_het": int(nay - v["het"]) if v["het"] else 0,
                   "nhan": g.get("nhan") or "", "buoc": g.get("gan_nhat") or "", "so_buoc": g.get("so_buoc") or 0, "them": v["them"],
                   "doi_chuot": bool(v["tt"] == "cho" and v["tay"])})
    return ra


def bao(sid) -> None:
    """Báo giao diện vẽ lại, gộp các lần đổi sát nhau."""
    sid = str(sid or "")
    if _BAO["gui"] is None or sid in _HEN:
        return
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return

    async def gui():
        await asyncio.sleep(NHIP_BAO_S if _SO.get(sid, {}).get("luc", 0) > time.monotonic() - NHIP_BAO_S else 0)
        _HEN.pop(sid, None)
        if sid in _SO:
            _SO[sid]["luc"] = time.monotonic()
        try:
            await _BAO["gui"](sid, xem(sid))
        except Exception:  # noqa: BLE001 - trang đóng rồi thì thôi
            pass
    _HEN[sid] = loop.create_task(gui())


# ---------------------------------------------------------------- lời dặn bộ não giọng
def ghi_chu(sid) -> str:
    """Bảng việc ghép vào câu gửi bộ não giọng. Kết quả vừa xong chỉ kể một lần; rỗng khi chưa giao việc nào."""
    ds = _bang(sid)["ds"]
    if not ds:
        return ""
    nay, dong = time.monotonic(), []
    for v in ds[-12:]:
        if v["tt"] == "lam":
            b = str(v.get("gan_nhat") or "")
            dong.append(f"- Việc {v['so']}: {v['ten']} (đang làm {int(nay - v['started'])} giây{', ' + b if b else ''})")
        elif v["tt"] == "cho":
            dong.append(f"- Việc {v['so']}: {v['ten']} (đang chờ tới lượt)")
        else:
            nhan = {"xong": "đã xong", "loi": "bị lỗi", "tat": "người dùng đã tắt"}.get(v["tt"], "đã dừng")
            kq = "" if v["ke"] or not v["kq"] else ". Kết quả: " + _chuan(v["kq"])[:900]
            v["ke"] = True
            dong.append(f"- Việc {v['so']}: {v['ten']} ({nhan}){kq}")
    return ("[GHI CHÚ HỆ THỐNG, BẢNG VIỆC người dùng đang thấy trên màn hình (họ gọi theo số):\n" + "\n".join(dong) + "\n"
            "Hỏi tới đâu thì nói theo bảng này, việc chưa xong thì KHÔNG bịa kết quả. Không giao lại việc đã có trong bảng.\n"
            "Lời SỬA hay BỔ SUNG cho một việc ĐANG làm hoặc đang chờ (đổi thông tin, thêm chi tiết, trả lời câu việc đó hỏi): câu xác nhận ngắn, rồi dòng riêng "
            "TISA_THEM_VIEC: <số> | <lời dặn đầy đủ>.\n"
            "Bảo tắt, bỏ, khỏi làm một việc: câu xác nhận ngắn, rồi dòng riêng TISA_TAT_VIEC: <số> (tắt hết thì ghi het).\n"
            "Việc MỚI khác hẳn thì vẫn TISA_ASK_MAIN như thường.]")


# ---------------------------------------------------------------- "tắt việc 2" hiểu ngay, không hỏi model
_SO_CHU = {"một": 1, "nhất": 1, "đầu tiên": 1, "đầu": 1, "hai": 2, "nhì": 2, "ba": 3, "bốn": 4, "tư": 4, "năm": 5, "lăm": 5, "sáu": 6, "bảy": 7, "bẩy": 7, "tám": 8, "chín": 9}
_S = r"(\d{1,2}|đầu tiên|" + "|".join(k for k in _SO_CHU if " " not in k) + r")"
_TAT = r"(?<!\w)(?:tắt|dừng|ngừng|huỷ|hủy|bỏ|dẹp|xoá|xóa|khỏi làm|không cần(?: làm)?|thôi(?: không)?(?: làm)?|stop|cancel)"
_DEM = r"(?:\s+(?:giúp|giùm|cho|anh|chị|em|mình|luôn|cái|các|những|làm|đi|nữa))*"
_TAT_SO = re.compile(_TAT + _DEM + r"\s+(?:việc|task|thẻ)\s+(?:số\s+|thứ\s+)?" + _S + r"(?!\s*(?:lát|chút|tí|số|vài|giờ|phút|giây|tháng|ngày|người|bài|đồng|nghìn|triệu))(?!\w)"
                     r"((?:\s*(?:,|và|với|cả)\s*(?:việc\s+)?(?:số\s+|thứ\s+)?" + _S + r"(?!\w)(?!\s*(?:thì|vẫn|giữ|cứ|làm|tiếp|chạy|để)(?!\w)))*)", re.I)
_TAT_HET = re.compile(_TAT + _DEM + r"\s+(?:hết|tất cả|toàn bộ|mọi)(?:\s+(?:mọi|các|những|mấy))*\s+(?:việc|task|thẻ)(?!\w)|"
                      + _TAT + _DEM + r"\s+(?:việc|mấy việc|task)\s+(?:đang chạy|đang làm|đó|này)?\s*(?:hết|tất cả)(?!\w)", re.I)
_LA_HOI = re.compile(r"\?\s*$|(?<!\w)(?:chưa|không|thế nào|ra sao|tới đâu|đến đâu|sao)\s*[?.!]*$", re.I)
# Chữ đệm quanh lệnh tắt, và vế "việc 2 thì cứ làm". Còn thừa chữ nào khác là lời còn ý nữa ("bỏ việc ba đi, với lại tìm giúp anh
# ba đối thủ"): để bộ não giọng làm cả hai vế, tắt ngay ở đây thì vế sau bị nuốt mất.
_DEM_TU = re.compile(r"(?<!\w)(?:đi|nhé|nha|nhá|em|ơi|anh|chị|mình|giúp|giùm|dùm|hộ|cho|lại|luôn|nữa|thôi|ạ|à|ừ|ờ|ok|rồi|được|vậy|thì|cái|đó|này|kia|ngay|với|và|hết|tạm|không|cần|làm|nhỉ)(?!\w)")
_GIU_LAI = re.compile(r"(?:còn\s+)?(?:(?:mấy|các|những)\s+)?việc[^,.;]*?(?<!\w)(?:cứ|vẫn|giữ|tiếp)(?!\w)[^,.;]*")


def _het_y(cau, m) -> bool:
    return not re.search(r"\w", _DEM_TU.sub(" ", _GIU_LAI.sub(" ", cau[:m.start()] + " " + cau[m.end():])))


def lenh_tat(cau):
    """None = không phải lệnh tắt việc trên bảng | "het" | [số...]. Cố ý hẹp: câu khác để bộ não giọng hiểu theo bảng việc."""
    c = _chuan(cau).lower()
    if not c or len(c.split()) > 16 or _LA_HOI.search(c):
        return None
    m = _TAT_HET.search(c)
    if m:
        return "het" if _het_y(c, m) else None
    m = _TAT_SO.search(c)
    if not m or not _het_y(c, m):
        return None
    ra = []
    for x in re.findall(_S, m.group(1) + " " + (m.group(2) or "")):
        k = int(x) if x.isdigit() else _SO_CHU.get(x, 0)
        if k and k not in ra:
            ra.append(k)
    return ra or None


def _ke(so) -> str:
    so = [str(x) for x in so]
    return so[0] if len(so) == 1 else ", ".join(so[:-1]) + " và " + so[-1]


def tat_theo_loi(sid, lenh) -> str:
    """Làm theo `lenh_tat` hoặc dòng TISA_TAT_VIEC, trả câu nói lại. "" = không có việc nào như vậy đang chạy."""
    if lenh == "het":
        k = tat_het(sid)
        return f"Vâng, em tắt hết {k} việc rồi ạ." if k > 1 else ("Vâng, em tắt việc đó rồi ạ." if k else "")
    da = [v["so"] for v in (tim(sid, so=x) for x in lenh or []) if tat(v)]
    if not da:
        return ""
    con = len(dang(sid))
    return f"Vâng, em tắt việc {_ke(da)} rồi ạ." + (f" Còn {con} việc em vẫn làm." if con else "")


# ---------------------------------------------------------------- lời mới lúc đang có việc: việc mới hay lời dặn thêm
_MOI_RO = re.compile(r"(?<!\w)(?:việc (?:số |thứ )?(?:\d|một|hai|ba|bốn|năm)|(?:thêm|còn) (?:một |1 )?việc|việc khác|việc nữa|ngoài ra|đồng thời|tiện thể|song song)(?!\w)", re.I)


def la_dan_them(sid, cau):
    """Câu này là lời dặn thêm cho việc cầm chuột đang làm (trả việc đó) hay việc mới (None).

    Bộ não giọng đã tự phân biệt bằng TISA_THEM_VIEC; đây là lưới cho lúc nó quên: câu ngắn chỉ trỏ vào chỗ đang làm ("ô đó là 12
    Nguyễn Huệ") mà thành việc riêng thì việc đang điền vẫn sai, xong mới có việc khác đi sửa."""
    c = _chuan(cau)
    lam = [v for v in dang(sid) if v["tt"] == "lam" and v["tay"] and v["khoa"]]
    if not lam or _MOI_RO.search(c) or tisa_mot_viec.la_doc_lap(c):
        return None
    if tisa_mot_viec.la_sua_giua_chung(c):
        return lam[0]
    # "số điện thoại là 0909...", "ô đó chọn quận 1": câu ngắn đưa thông tin, không phải việc mới.
    if len(c.split()) <= 14 and (tisa_mot_viec._NOI_VIEC_CU.search(c) or tisa_mot_viec._SUA_CU_THE.search(c)):
        return lam[0]
    # Nói lại gần nguyên câu, chỉ đổi một chữ ("... phường Bến Nghé" thành "... phường Bến Thành"): là sửa việc đang làm.
    tu = set(tisa_mot_viec._tu(c).split())
    for v in lam:
        cu = set(tisa_mot_viec._tu(v["yeu_cau"]).split())
        if len(tu) >= 5 and len(tu & cu) >= 0.75 * len(tu | cu):
            return v
    return None


def trung(sid, yeu_cau, ten=""):
    """Việc chưa xong giống hệt việc đang định giao (model giao lại câu cũ)."""
    a = tisa_mot_viec._tu(yeu_cau)
    b = tisa_mot_viec._tu(ten)
    for v in dang(sid):
        if a and (a == tisa_mot_viec._tu(v["yeu_cau"]) or tisa_mot_viec.lap_nguyen(v["yeu_cau"], yeu_cau)):
            return v
        if b and len(b.split()) >= 3 and b == tisa_mot_viec._tu(v["ten"]):
            return v
    return None
