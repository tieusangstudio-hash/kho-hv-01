"""tisa_giong_giu.py - giữ sẵn tiếng vừa dựng và câu thưa ngay (01/01/2027).

Chủ: "giọng nam trả lời trước, khoảng 3 giây sau có giọng nữ nhắc lại câu đó" và "nói xong là phản hồi ngay: dạ anh Sang, em đang phân tích
và để em làm cho anh, tí nữa quét được thì mới trả lời tiếp".

1. mo(): tiếng của một câu dựng xong tới đâu giữ tới đó, tách khỏi trình duyệt. Máy chủ khựng hay mạng đứt giữa câu thì trình duyệt xin lại từ
   giây đang nghe dở (`tu`), cùng giọng, không đọc lại từ đầu và không phải nhờ giọng khác đọc thay.
2. cau_thua(): các câu thưa theo đúng cách xưng hô chủ đã khai. Tiếng của câu thưa cất trên đĩa nên lần gọi sau có ngay."""
from __future__ import annotations

import asyncio
import hashlib
import re
import time
from collections import OrderedDict
from pathlib import Path

GIU_S, GIU_TOI_DA, GIU_BYTE = 600.0, 60, 24_000_000
NGHI_S = 3.0                    # không còn ai nghe chừng này giây thì thôi dựng tiếp (người dùng đã ngắt lời)
TEP_TOI_DA = 120


class _Tieng:
    def __init__(self):
        self.khuc, self.xong, self.loi = [], False, None
        self.co, self.nghe, self.luc, self.viec = asyncio.Event(), 0, time.monotonic(), None


_KHO: "OrderedDict[tuple, _Tieng]" = OrderedDict()


def _don() -> None:
    now = time.monotonic()
    for k in [k for k, t in _KHO.items() if t.xong and not t.nghe and now - t.luc > GIU_S]:
        _KHO.pop(k, None)
    nang = sum(len(x) for t in _KHO.values() for x in t.khuc)
    for k in list(_KHO):
        if len(_KHO) <= GIU_TOI_DA and nang <= GIU_BYTE:
            break
        t = _KHO[k]
        if t.xong and not t.nghe:
            nang -= sum(len(x) for x in t.khuc)
            _KHO.pop(k, None)


async def _lay(khoa, t: _Tieng, tao, tep) -> None:
    gen = None
    try:
        gen = await tao()
        async for x in gen:
            if x:
                t.khuc.append(x)
                t.co.set()
        t.xong = True
        if tep is not None and t.khuc:
            await asyncio.to_thread(_cat, tep, b"".join(t.khuc))
    except asyncio.CancelledError:
        t.loi = RuntimeError("thôi đọc")
        _KHO.pop(khoa, None)
        raise
    except Exception as e:  # noqa: BLE001
        t.loi = e
        _KHO.pop(khoa, None)
    finally:
        t.co.set()
        if gen is not None and hasattr(gen, "aclose"):
            try:
                await gen.aclose()
            except Exception:  # noqa: BLE001
                pass


async def mo(khoa: tuple, tao, tu: float = 0.0, tep: Path = None):
    """Generator mp3. `tao()` trả generator thật; lỗi trước khúc đầu ném ra ngay để nơi gọi đổi giọng. `tu`: bỏ chừng ấy giây đầu."""
    if tep is not None:
        co = await asyncio.to_thread(_doc_tep, tep)
        if co:
            return _mot(cat_dau(co, tu))
    _don()
    t = _KHO.get(khoa)
    if t is None:
        t = _KHO[khoa] = _Tieng()
        t.viec = asyncio.ensure_future(_lay(khoa, t, tao, tep))
    _KHO.move_to_end(khoa)
    t.nghe += 1
    try:
        while not t.khuc and not t.xong and t.loi is None:
            t.co.clear()
            await t.co.wait()
        if not t.khuc and t.loi is not None:
            raise t.loi if isinstance(t.loi, Exception) else RuntimeError(str(t.loi))
    except BaseException:
        _thoi(t)
        raise
    return _phat(t, tu)


async def _phat(t: _Tieng, tu: float):
    i, bo, ra = 0, _BoDau(tu) if tu > 0 else None, False
    try:
        while True:
            while i < len(t.khuc):
                x = t.khuc[i]
                i += 1
                if bo is not None:
                    x = bo.them(x)
                if x:
                    ra = True
                    yield x
            if t.loi is not None:           # hỏng giữa câu: báo lỗi để trình duyệt xin đọc tiếp, đóng êm thì câu bị cụt
                raise t.loi
            if t.xong:
                if not ra and t.khuc:
                    yield duoi(b"".join(t.khuc))
                return
            t.co.clear()
            await t.co.wait()
    finally:
        _thoi(t)


def _thoi(t: _Tieng) -> None:
    t.nghe -= 1
    t.luc = time.monotonic()
    if t.nghe > 0 or t.xong or t.viec is None or t.viec.done():
        return

    def _xet():
        if t.nghe <= 0 and not t.xong and not t.viec.done():
            t.viec.cancel()
    asyncio.get_running_loop().call_later(NGHI_S, _xet)


async def _mot(x: bytes):
    if x:
        yield x


# ---------------------------------------------------------------- cắt mp3 theo khung: bỏ phần đã nghe
_BR1 = (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320)
_BR2 = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)
_HZ = {3: (44100, 48000, 32000), 2: (22050, 24000, 16000), 0: (11025, 12000, 8000)}


def khung(b: bytes, i: int):
    """(độ dài byte, số giây) của khung mp3 bắt đầu ở `i`, None nếu không phải đầu khung."""
    if i + 4 > len(b) or b[i] != 0xFF or b[i + 1] & 0xE0 != 0xE0:
        return None
    ban, lop, br, hz = (b[i + 1] >> 3) & 3, (b[i + 1] >> 1) & 3, b[i + 2] >> 4, (b[i + 2] >> 2) & 3
    if ban == 1 or lop != 1 or br in (0, 15) or hz == 3:
        return None
    toc = _HZ[ban][hz]
    mau = 1152 if ban == 3 else 576
    return mau // 8 * (_BR1 if ban == 3 else _BR2)[br] * 1000 // toc + ((b[i + 2] >> 1) & 1), mau / toc


class _BoDau:
    def __init__(self, tu: float):
        self.con, self.dem = float(tu), b""

    def them(self, x: bytes) -> bytes:
        if self.con <= 0:
            return x
        self.dem += x
        i = 0
        while self.con > 0:
            k = khung(self.dem, i)
            if k is None:
                j = self.dem.find(b"\xff", i + 1)
                if i + 4 > len(self.dem) or j < 0:
                    break
                i = j
                continue
            if i + k[0] > len(self.dem):
                break
            i += k[0]
            self.con -= k[1]
        ra, self.dem = (self.dem[i:], b"") if self.con <= 0 else (b"", self.dem[i:])
        return ra


def cat_dau(b: bytes, tu: float) -> bytes:
    return (_BoDau(tu).them(b) or duoi(b)) if tu > 0 else b


def duoi(b: bytes) -> bytes:
    """Mấy khung cuối (gần như lặng). Xin đọc tiếp mà câu đã hết thì trả chừng này, trình duyệt phát xong là đi câu kế."""
    vi_tri, i = [], 0
    while i < len(b):
        k = khung(b, i)
        if k is None or i + k[0] > len(b):
            j = b.find(b"\xff", i + 1)
            if j < 0:
                break
            i = j
            continue
        vi_tri.append(i)
        i += k[0]
    return b[vi_tri[-3]:] if len(vi_tri) > 3 else b


# ---------------------------------------------------------------- câu thưa ngay
def _doc_tep(p: Path) -> bytes:
    try:
        return p.read_bytes()
    except OSError:
        return b""


def _cat(p: Path, b: bytes) -> None:
    try:
        p.parent.mkdir(parents=True, exist_ok=True)
        t = p.with_name(p.name + ".tmp")
        t.write_bytes(b)
        t.replace(p)
        ds = sorted(p.parent.glob("*.mp3"), key=lambda x: x.stat().st_mtime)
        for x in ds[:-TEP_TOI_DA]:
            x.unlink(missing_ok=True)
    except OSError:
        pass


def tep_thua(khoa: tuple) -> Path:
    from config import STATE_DIR
    return STATE_DIR / "giong-viet" / "thua" / (hashlib.sha1("\x00".join(map(str, khoa)).encode()).hexdigest()[:24] + ".mp3")


_XUNG = ("em", "con", "cháu", "tôi", "mình")
_GOI = ("anh", "chị", "cô", "chú", "bác", "em", "sếp", "thầy", "bạn", "ông", "bà", "dì", "cậu")


def cau_thua(hs: dict = None, anh: bool = False) -> dict:
    """{"hoi": câu thưa khi được hỏi, "lam": khi được nhờ, "chung": khi chỉ nói chuyện, "cho": khi người dùng mới báo trước hay đang dặn dở}.

    01/01/2027, chủ: "chưa gì hết mà bắt đầu là đã làm rồi". Câu thưa phát TRƯỚC khi bộ não hiểu đủ hay thiếu, nên không câu nào được nói "em làm ngay",
    "em nhận việc rồi": nhận việc là lời của bộ não, khi việc đã mở thật. Chưa khai tên thì dùng câu không gọi tên."""
    if anh:
        return {"hoi": ["Sure, let me see.", "Okay, one moment."], "lam": ["Okay, let me look at that.", "I hear you, one moment."], "chung": ["I hear you.", "Okay, got it."],
                "cho": ["I'm listening.", "Sure, take your time."]}
    if hs is None:
        try:
            import tisa_ho_so
            hs = tisa_ho_so.doc()
        except Exception:  # noqa: BLE001
            hs = {}
    x = str(hs.get("xung_bot") or "em").strip().lower()
    x = x if x in _XUNG else "em"
    goi = " ".join(str(hs.get("goi_chu") or "").split())[:30]
    dau = goi.split(" ")[0].lower() if goi else ""
    if dau in _GOI:
        goi, ngan = " ".join([dau] + goi.split(" ")[1:]), dau
    else:
        ngan = goi
    if not goi:
        return {"hoi": [f"Dạ, để {x} xem ạ.", f"Dạ, chờ {x} chút xíu ạ."],
                "lam": [f"Dạ, {x} nghe rồi, để {x} xem ạ.", f"Dạ vâng, chờ {x} chút xíu ạ."],
                "chung": [f"Dạ, {x} nghe rồi ạ.", f"Dạ vâng ạ, {x} hiểu rồi."],
                "cho": [f"Dạ, {x} nghe đây ạ.", f"Dạ vâng, cứ thong thả, {x} chờ ạ."]}
    return {"hoi": [f"Dạ {goi}, để {x} xem ạ.", f"Dạ, {ngan} chờ {x} chút xíu nha.", f"Dạ {goi}, {x} nghe rồi, để {x} xem."],
            "lam": [f"Dạ {goi}, {x} nghe rồi, để {x} xem ạ.", f"Dạ, {x} đang xem ý {ngan} dặn đây ạ.", f"Dạ vâng {goi}, chờ {x} chút xíu nha."],
            "chung": [f"Dạ {goi}, {x} nghe rồi ạ.", f"Dạ vâng ạ, {x} hiểu rồi."],
            "cho": [f"Dạ {goi}, {x} nghe đây ạ.", f"Dạ vâng, {ngan} cứ thong thả, {x} chờ ạ."]}


def la_tieng_anh(ngon: str) -> bool:
    return bool(re.match(r"en", str(ngon or ""), re.I))
