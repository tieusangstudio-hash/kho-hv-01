"""tisa_giong_du_phong.py - giọng Việt không bao giờ câm (31/12/2026).

Vì sao có: hai giọng Việt miễn phí của Microsoft (Hoài My, Nam Minh) có lúc không trả tiếng. Đo ngày 31/12/2026: câu một chữ thì
đọc được, câu dài đều câm sau khoảng 2,7 giây, trong khi các giọng đa ngôn ngữ cùng nhà (Emma, Ava, Brian) vẫn đọc tiếng Việt.
Cuộc gọi đường Cơ bản và đường "Claude, giọng Việt" sống nhờ giọng đọc này, nên phải có giọng thay.

Cách làm, chỉ cho câu tiếng Việt đọc bằng giọng vi-VN của Edge:
  1. Mở giọng đã chọn. Quá MO_PHU giây chưa ra tiếng thì mở thêm giọng dự phòng cùng giới; giọng chính vẫn được ưu tiên tới
     hết CHO_CHINH giây, nên lúc bình thường không ai nghe thấy giọng khác.
  2. Giọng chính hỏng thì cho nghỉ: các câu sau đọc thẳng bằng giọng dự phòng, không chờ lại, và cả cuộc gọi chỉ đổi giọng một lần.
     Có người dùng thì cứ THAM_DO_S giây máy thử ngầm; đọc được hai câu liền mới cho giọng chính quay lại.
  3. Mọi giọng Microsoft đều hỏng: máy Mac đọc bằng giọng Linh có sẵn trong máy. Máy khác thì trình duyệt tự đọc (voice.js).
Đổi giọng thì phải NÓI ra, không đổi ngầm: GET /tts/giong cho trình duyệt biết đang đọc tạm bằng giọng nào.
"""
from __future__ import annotations

import asyncio
import os
import subprocess
import sys
import tempfile
import time

MO_PHU = 1.2            # giây chờ tiếng đầu trước khi mở thêm giọng kế tiếp
CHO_CHINH = 2.2         # tới mốc này mà giọng đứng trước chưa ra tiếng thì nhường giọng đã ra tiếng
CHO_TAM = 3.8           # giọng đang đọc tạm được chờ lâu hơn: đổi giọng giữa câu trả lời nghe còn khó chịu hơn chờ thêm chút
HET_GIO = 14.0          # cả chuỗi giọng không ra tiếng trong chừng này giây thì báo lỗi
HONG_NHANH = 1.0        # rớt kết nối ngay (Edge hay rớt lẻ một yêu cầu): thử lại đúng giọng đó một lần
NGHI_PHU_S = 120.0      # giọng dự phòng hỏng thì nghỉ ngắn rồi được thử lại
THAM_DO_S = 180.0       # nhịp thử ngầm giọng chính
THAM_DO_GAP_S = 20.0    # nhịp thử khi không còn giọng nào đọc được (thường là vừa mất mạng)
CAU_THU = ("Dạ em chào anh, em là trợ lý của anh đây ạ.", "Hôm nay anh muốn em làm việc gì trước?")

PHU = {"f": ("en-US-EmmaMultilingualNeural", "en-US-AvaMultilingualNeural"),
       "m": ("en-US-BrianMultilingualNeural", "en-US-AndrewMultilingualNeural")}
LINH = "may:Linh"
TEN = {"vi-VN-HoaiMyNeural": "Hoài My", "vi-VN-NamMinhNeural": "Nam Minh", "en-US-EmmaMultilingualNeural": "Emma",
       "en-US-AvaMultilingualNeural": "Ava", "en-US-BrianMultilingualNeural": "Brian",
       "en-US-AndrewMultilingualNeural": "Andrew", LINH: "Linh"}

_NGHI: dict = {}        # giọng -> mốc (monotonic) được thử lại; giọng chính nghỉ tới khi thử ngầm đạt
_THAM_DO = {"luc": 0.0, "task": None}
_TT = {"chinh": "", "dang_doc": "", "luc": 0.0}
_CO_LINH = {"co": None}


def ap_dung(text: str, voice: str) -> bool:
    """Chỉ lo cho giọng tiếng Việt của Edge: giọng thứ tiếng khác giữ đường cũ. Khúc chỉ có dấu câu thì giọng nào cũng không ra
    tiếng, nên cũng đi đường cũ, kẻo cả dàn giọng bị cho nghỉ oan."""
    return str(voice or "").startswith("vi-VN-") and any(c.isalnum() for c in str(text or ""))


def _nghi(voice: str) -> bool:
    return _NGHI.get(voice, 0.0) > time.monotonic()


def trang_thai() -> dict:
    """{"du_phong", "chinh", "dang_doc"}: có đang đọc tạm bằng giọng khác không, và là giọng nào."""
    tam = bool(_TT["dang_doc"]) and _TT["dang_doc"] != _TT["chinh"] and _nghi(_TT["chinh"])
    return {"du_phong": tam, "chinh": TEN.get(_TT["chinh"], ""), "dang_doc": TEN.get(_TT["dang_doc"], "") if tam else ""}


def bao_thay(chinh: str, ten: str) -> None:
    """Bộ giọng Việt trên máy (tisa_giong_viet) đang đọc thay một giọng Microsoft câm: ghi lại để giao diện báo, và vẫn thử ngầm."""
    TEN.setdefault("viet:" + ten, ten)
    _TT.update(chinh=chinh, dang_doc="viet:" + ten, luc=time.time())
    _hen_thu(chinh, THAM_DO_S)


# ---------------------------------------------------------------- giọng Linh có sẵn trên máy Mac
def _tim_linh() -> bool:
    if sys.platform != "darwin":
        return False
    try:
        r = subprocess.run(["/usr/bin/say", "-v", "?"], capture_output=True, text=True, timeout=8)
        return any(d.startswith("Linh ") and "vi_VN" in d for d in (r.stdout or "").splitlines())
    except Exception:  # noqa: BLE001
        return False


async def _co_linh() -> bool:
    if _CO_LINH["co"] is None:
        _CO_LINH["co"] = await asyncio.to_thread(_tim_linh)
    return bool(_CO_LINH["co"])


def _toc_do_linh(rate: str) -> str:
    """'+10%' -> số từ mỗi phút của lệnh say (175 là mức thường)."""
    try:
        return str(int(max(120, min(300, 175 * (1 + float(str(rate).replace("%", "")) / 100)))))
    except Exception:  # noqa: BLE001
        return "175"


async def _doc_linh(text: str, rate: str) -> bytes:
    """Chữ đưa qua tệp, không qua dòng lệnh: câu bắt đầu bằng dấu gạch không bị hiểu thành tham số."""
    with tempfile.TemporaryDirectory(prefix="tisa-linh-") as d:
        vao, ra = os.path.join(d, "v.txt"), os.path.join(d, "r.wav")
        with open(vao, "w", encoding="utf-8") as f:
            f.write(text)
        p = await asyncio.create_subprocess_exec(
            "/usr/bin/say", "-v", "Linh", "-r", _toc_do_linh(rate), "-f", vao, "-o", ra, "--data-format=LEI16@22050",
            stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL)
        try:
            await asyncio.wait_for(p.wait(), 20)
        except BaseException:
            try:
                p.kill()
            except ProcessLookupError:
                pass
            raise
        with open(ra, "rb") as f:
            am = f.read()
        if p.returncode != 0 or len(am) < 1000:
            raise RuntimeError("say returned no audio")
        return am


# ---------------------------------------------------------------- mở một giọng, chờ khúc tiếng đầu
def _luong_edge(text: str, voice: str, rate: str):
    import edge_tts   # nạp lười, như main.py
    return edge_tts.Communicate(text, voice, rate=rate).stream()


async def _dong(it) -> None:
    try:
        await it.aclose()
    except Exception:  # noqa: BLE001
        pass


async def _mo(text: str, voice: str, rate: str):
    """(khúc tiếng đầu, luồng còn lại hoặc None). Không ra tiếng thì ném lỗi."""
    if voice == LINH:
        return await _doc_linh(text, rate), None
    for lan in (1, 2):
        t0 = time.monotonic()
        it = _luong_edge(text, voice, rate)
        try:
            async for k in it:
                if k["type"] == "audio" and k["data"]:
                    return k["data"], it
            raise RuntimeError("Edge TTS returned no audio.")
        except BaseException as e:
            await _dong(it)
            if lan == 1 and isinstance(e, Exception) and time.monotonic() - t0 < HONG_NHANH:
                continue
            raise


async def _bo(task) -> None:
    """Dọn một giọng thua cuộc: huỷ nếu còn đang mở, đóng luồng nếu đã mở xong."""
    task.cancel()
    try:
        _dau, it = await task
        if it is not None:
            await _dong(it)
    except BaseException:  # noqa: BLE001
        pass


async def _dua(text: str, giong: list, rate: str, tam: str = ""):
    """Mở lần lượt có gối đầu; `tam` là giọng đang đọc tạm, được chờ lâu hơn. Trả (giọng thắng, khúc đầu, luồng, các giọng hỏng hoặc quá chậm)."""
    t0 = time.monotonic()
    cho, chay, hong, loi = list(giong), [], [], None      # chay: [(giọng, task, lúc mở)] theo thứ tự ưu tiên
    try:
        while True:
            now = time.monotonic()
            if now - t0 > HET_GIO:
                raise RuntimeError("no voice answered in time")
            if cho and (not chay or now - chay[-1][2] >= MO_PHU):
                v = cho.pop(0)
                chay.append((v, asyncio.create_task(_mo(text, v, rate)), now))
            for x in list(chay):
                if x[1].done() and (x[1].cancelled() or x[1].exception()):
                    loi = None if x[1].cancelled() else x[1].exception()
                    hong.append(x[0])
                    chay.remove(x)
            for i, (v, t, _luc) in enumerate(chay):
                if t.done() and all(now - c[2] >= (CHO_TAM if c[0] == tam else CHO_CHINH) for c in chay[:i]):
                    dau, it = t.result()
                    cham = [c[0] for c in chay[:i]]
                    con = chay[:i] + chay[i + 1:]
                    chay = []
                    for c in con:
                        asyncio.create_task(_bo(c[1]))
                    return v, dau, it, hong + cham
            if not chay and not cho:
                raise loi or RuntimeError("no voice")
            if chay:
                await asyncio.wait([c[1] for c in chay], timeout=0.05 if any(c[1].done() for c in chay) else 0.1,
                                   return_when=asyncio.ALL_COMPLETED if any(c[1].done() for c in chay) else asyncio.FIRST_COMPLETED)
    finally:
        for c in chay:                      # người nghe bỏ ngang, hoặc hết giờ
            asyncio.create_task(_bo(c[1]))


# ---------------------------------------------------------------- thử ngầm giọng chính
async def _thu_lai(voice: str) -> None:
    try:
        for cau in CAU_THU:
            _dau, it = await asyncio.wait_for(_mo(cau, voice, "+0%"), 6)
            if it is not None:
                await _dong(it)
        _NGHI.pop(voice, None)
        print(f"[giong] {voice} đọc lại được", file=sys.stderr)
    except Exception:  # noqa: BLE001 - còn hỏng: để nghỉ tiếp, lần sau thử lại
        pass


def _hen_thu(voice: str, nhip: float) -> None:
    now = time.monotonic()
    t = _THAM_DO["task"]
    if now - _THAM_DO["luc"] < nhip or (t is not None and not t.done()):
        return
    _THAM_DO["luc"] = now
    _THAM_DO["task"] = asyncio.create_task(_thu_lai(voice))


async def doc(text: str, voice: str, rate: str):
    """(kiểu tệp tiếng, generator từng khúc). Mọi giọng đều hỏng thì ném lỗi TRƯỚC khi trả, để /tts còn báo 502."""
    from phien_am import voice_gender
    tat_ca = [voice, *PHU[voice_gender(voice)]] + ([LINH] if await _co_linh() else [])
    ds = [v for v in tat_ca if not _nghi(v)]
    if _nghi(voice):
        _hen_thu(voice, THAM_DO_S if ds else THAM_DO_GAP_S)
    if not ds:
        raise RuntimeError("every voice is resting")     # trả lỗi ngay để trình duyệt tự đọc, không bắt chờ thêm vài giây
    dang = _TT["dang_doc"]
    if dang in ds and dang != LINH and _nghi(voice):
        ds.sort(key=lambda v: v != dang)                 # đang đọc tạm giọng nào thì giữ giọng đó, khỏi đổi qua đổi lại
    try:
        v, dau, it, hong = await _dua(text, ds, rate, dang if _nghi(voice) else "")
    except Exception:
        for x in ds:
            _cho_nghi(x, voice)
        raise
    for x in hong:
        _cho_nghi(x, voice)
    if v != _TT["dang_doc"] and v != voice:
        print(f"[giong] {voice} không ra tiếng, đọc tạm bằng {v}", file=sys.stderr)
    _TT.update(chinh=voice, dang_doc=v, luc=time.time())
    if it is None:
        async def _mot():
            yield dau
        return "audio/wav", _mot()

    async def _con():
        try:
            yield dau
            async for k in it:
                if k["type"] == "audio" and k["data"]:
                    yield k["data"]
        finally:
            await _dong(it)
    return "audio/mpeg", _con()


def _cho_nghi(v: str, chinh: str) -> None:
    if v == LINH:
        return
    if v == chinh:
        if not _nghi(v):
            _THAM_DO["luc"] = time.monotonic()           # vừa thấy hỏng: đủ một nhịp rồi mới thử ngầm
        _NGHI[v] = float("inf")
    else:
        _NGHI[v] = time.monotonic() + NGHI_PHU_S


_KIEM = {"luc": {}, "task": None}


async def kiem_giong(voice: str) -> None:
    """Đọc thử một câu ngắn lúc vừa bấm gọi (không phát ra loa). Giọng đang câm thì biết ngay và chọn sẵn giọng thay, để câu trả
    lời đầu tiên khỏi mất hơn 3 giây dò giọng. Mỗi giọng 10 phút dò một lần."""
    from phien_am import speech_plan
    cau, voice = speech_plan(CAU_THU[1], voice, False)       # đúng giọng mà /tts sẽ dùng cho câu tiếng Việt
    now = time.monotonic()
    if not ap_dung(cau, voice) or _nghi(voice) or now - _KIEM["luc"].get(voice, -1e9) < 600:
        return
    _KIEM["luc"][voice] = now
    try:
        _kieu, luong = await doc(cau, voice, "+0%")
        await luong.aclose()
    except Exception:  # noqa: BLE001 - chỉ là dò trước: lượt đọc thật tự báo lỗi
        pass


def gan(app, cau_hinh_goi=None) -> None:
    """GET /tts/giong (đang đọc tạm giọng nào), POST /voice/san-goi (dò giọng, mở sẵn Claude lúc vừa bấm gọi)."""

    @app.get("/tts/giong")
    async def _giong():
        return trang_thai()

    @app.post("/voice/san-goi")
    async def _san_goi(session: str = "", brain: str = "brain", voice: str = ""):
        import voice_brain
        import config
        nha = str((config.read_settings().get("voice") or {}).get("tts_provider") or "edge").lower()
        import tisa_giong_viet
        _KIEM["nong"] = asyncio.create_task(tisa_giong_viet.lam_nong())     # máy đọc giọng Việt nạp mất vài giây
        if voice and nha == "edge" and not tisa_giong_viet.dung_duoc():              # giọng OpenAI, ElevenLabs tốn tiền từng câu: không dò
            _KIEM["task"] = asyncio.create_task(kiem_giong(voice[:80]))
        try:
            conf = await asyncio.to_thread(cau_hinh_goi, session[:120], brain[:200]) if cau_hinh_goi else None
            if not conf:
                return {"ok": False}
            return {"ok": await asyncio.wait_for(voice_brain.lam_nong(session, conf), 40)}
        except Exception as e:  # noqa: BLE001 - mở sẵn không được thì câu đầu tự mở như thường
            return {"ok": False, "ly_do": type(e).__name__}
