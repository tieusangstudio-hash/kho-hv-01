"""Trình dựng video, Đợt 2 (V4.11): nghe lời nói có mốc thời gian TỪNG TỪ, dò khoảng lặng, từ đệm.

Dùng cho phụ đề tự động, cắt khoảng lặng, AI phân tích video. Mọi thời điểm ở đây là giây TRONG TỆP media (không phải
trên timeline): trình duyệt tự quy đổi qua các khối cắt/tốc độ, nên cắt lại timeline không phải nghe lại.

Bộ nghe, thử lần lượt cái máy có:
  groq    Whisper large-v3, verbose_json + timestamp_granularities=word (mốc từng từ thật)
  openai  whisper-1, như trên
  gemini  chép lời thành cụm ngắn có mốc giây; trong cụm thì chia đều theo độ dài chữ, rồi bắt mép cụm vào chỗ có tiếng
          (silencedetect) cho khớp miệng
  offline bộ nghe Whisper offline cài ở trang Công cụ (server/offline_ear/tisa_video_worker.py), không cần khoá

Khoá lấy từ cài đặt TISA Agent (config.read_settings), không ghi ra đâu cả.
"""
from __future__ import annotations

import asyncio
import base64
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

GROQ_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
OPENAI_URL = "https://api.openai.com/v1/audio/transcriptions"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
GEMINI_MODEL = os.getenv("TISA_VIDEO_GEMINI_MODEL") or "gemini-2.5-flash"
TRAN_MB = 24            # Groq/OpenAI nhận tối đa 25 MB; mp3 mono 32 kbps ~ 100 phút
GEMINI_TRAN_MB = 19     # dữ liệu gửi kèm trong yêu cầu Gemini tối đa ~20 MB

# Từ đệm tiếng Việt: chỉ những tiếng KHÔNG mang nghĩa, cắt đi không đổi câu. "thì", "là", "kiểu" có nghĩa nên không cắt.
TU_DEM = {"à", "à à", "ờ", "ơ", "ừ", "ừm", "ưm", "ừa", "ầm", "ờm", "ơm", "hừm", "hmm", "hm", "um", "uh", "uhm", "ừ ừ",
          "ờ ờ", "ơ ơ", "e hèm", "è", "ê", "ể"}


def lay_khoa() -> Dict[str, str]:
    """Khoá nghe của chủ máy trong cài đặt TISA Agent. Harness thử thay hàm này."""
    try:
        import config as cfgmod  # type: ignore
        m = (cfgmod.read_settings() or {}).get("model") or {}
    except Exception:  # noqa: BLE001
        return {}
    return {"groq": str(m.get("groq_api_key") or ""), "openai": str(m.get("openai_api_key") or ""),
            "gemini": str(m.get("gemini_api_key") or "")}


def co_offline() -> bool:
    try:
        import local_stt  # type: ignore
        return bool(local_stt.installed())
    except Exception:  # noqa: BLE001
        return False


def co_tai_chung() -> bool:
    """Bộ nghe chung của TISA Agent có dùng được không. Ngoài các khoá và bộ nghe trên máy (đã tính riêng), nó chỉ có thêm tai
    của gói ChatGPT: chưa nối gói đó thì coi như không có, để trang mời cài bộ nghe thay vì chạy rồi báo lỗi khó hiểu."""
    try:
        import config as cfgmod  # type: ignore
        o = (cfgmod.read_settings().get("model") or {}).get("openai_oauth") or {}
        return bool(o.get("access_token") or o.get("refresh_token"))
    except Exception:  # noqa: BLE001
        return False


def bo_nghe_co() -> List[str]:
    k = lay_khoa()
    ra = [x for x in ("groq", "openai", "gemini") if k.get(x)]
    if co_offline():
        ra.append("offline")
    return ra


def _an() -> dict:
    if os.name == "nt":
        import subprocess
        return {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0)}
    return {}


async def _chay(args: List[str], toi_da: float = 600) -> Tuple[int, str, str]:
    import tisa_do_nghe
    p = await asyncio.create_subprocess_exec(*tisa_do_nghe.nhe(), *args, stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.PIPE,
                                             stderr=asyncio.subprocess.PIPE, **_an())
    try:
        out, err = await asyncio.wait_for(p.communicate(), toi_da)
    except asyncio.TimeoutError:
        p.kill()
        await p.wait()
        return -9, "", "quá giờ"
    return p.returncode, out.decode("utf-8", "replace"), err.decode("utf-8", "replace")


async def tach_am(ff: str, tep: Path, ra: Path) -> bool:
    """Lấy tiếng của tệp thành mp3 mono 16 kHz 32 kbps (nhỏ, đủ cho mọi bộ nghe)."""
    if ra.is_file() and ra.stat().st_size > 0 and ra.stat().st_mtime >= tep.stat().st_mtime:
        return True
    ra.parent.mkdir(parents=True, exist_ok=True)
    tam = ra.with_suffix(".tam.mp3")
    ma, _o, e = await _chay([ff, "-nostdin", "-v", "error", "-y", "-i", str(tep), "-vn", "-ac", "1", "-ar", "16000",
                             "-b:a", "32k", str(tam)], 900)
    if ma != 0 or not tam.is_file() or tam.stat().st_size < 200:
        tam.unlink(missing_ok=True)
        return False
    os.replace(tam, ra)
    return True


_LANG_RE = re.compile(r"silence_(start|end):\s*(-?\d+(?:\.\d+)?)")


async def do_lang(ff: str, am: Path, nguong_db: float = -35.0, toi_thieu: float = 0.4, dai: float = 0.0) -> List[List[float]]:
    """Các khoảng lặng [a, b] (giây trong tệp) dài từ `toi_thieu` giây, nhỏ hơn `nguong_db`."""
    nguong_db = max(-70.0, min(-10.0, float(nguong_db)))
    toi_thieu = max(0.1, min(10.0, float(toi_thieu)))
    _ma, _o, e = await _chay([ff, "-nostdin", "-hide_banner", "-i", str(am), "-af",
                              "silencedetect=noise=%.1fdB:d=%.2f" % (nguong_db, toi_thieu), "-f", "null", "-"], 600)
    ra: List[List[float]] = []
    a: Optional[float] = None
    for loai, so in _LANG_RE.findall(e):
        v = max(0.0, float(so))
        if loai == "start":
            a = v
        elif a is not None:
            ra.append([round(a, 3), round(v, 3)])
            a = None
    if a is not None:       # lặng tới hết tệp
        ra.append([round(a, 3), round(dai or a + toi_thieu, 3)])
    return ra


# ---------------------------------------------------------------- bộ nghe
def _sach(w: str) -> str:
    return re.sub(r"\s+", " ", str(w or "")).strip()


async def _nghe_api(url: str, khoa: str, model: str, am: Path, ngon_ngu: str) -> List[dict]:
    import httpx
    if am.stat().st_size > TRAN_MB * 1024 * 1024:
        raise RuntimeError("tệp tiếng quá dài cho bộ nghe này")
    form = [("model", model), ("response_format", "verbose_json"), ("timestamp_granularities[]", "word"),
            ("timestamp_granularities[]", "segment")]
    if ngon_ngu:
        form.append(("language", ngon_ngu))
    async with httpx.AsyncClient(timeout=httpx.Timeout(300.0)) as c:
        r = await c.post(url, headers={"Authorization": "Bearer " + khoa}, data=form,
                         files={"file": (am.name, am.read_bytes(), "audio/mpeg")})
    try:
        d = r.json()
    except Exception:  # noqa: BLE001
        d = {}
    if r.status_code != 200:
        e = d.get("error")
        raise RuntimeError((e.get("message") if isinstance(e, dict) else e) or "HTTP %d" % r.status_code)
    tu = [{"w": _sach(w.get("word")), "a": float(w.get("start") or 0), "b": float(w.get("end") or 0)}
          for w in d.get("words") or [] if _sach(w.get("word"))]
    if not tu:      # có bản chỉ trả câu: chia đều trong câu
        cum = [{"a": float(s.get("start") or 0), "b": float(s.get("end") or 0), "t": s.get("text")} for s in d.get("segments") or []]
        tu = chia_cum(cum)
    return _dau_cau(tu, d.get("segments") or [])


def _dau_cau(tu: List[dict], segs: List[dict]) -> List[dict]:
    """Whisper trả từ không có dấu câu; lấy dấu chấm/phẩy cuối câu từ segment gắn vào từ cuối, để chia dòng phụ đề đẹp."""
    for s in segs:
        txt = str(s.get("text") or "").strip()
        if not txt or txt[-1] not in ".,!?…:;":
            continue
        b = float(s.get("end") or 0)
        gan = [w for w in tu if abs(w["b"] - b) < 0.6]
        if gan:
            w = min(gan, key=lambda x: abs(x["b"] - b))
            if w["w"][-1] not in ".,!?…:;":
                w["w"] += txt[-1]
    return tu


def chia_cum(cum: List[dict]) -> List[dict]:
    """Cụm lời có mốc [a, b] -> từng từ: chia thời gian trong cụm theo độ dài chữ của từ."""
    tu: List[dict] = []
    for c in cum:
        ws = [w for w in _sach(c.get("t")).split(" ") if w]
        a, b = float(c.get("a") or 0), float(c.get("b") or 0)
        if not ws or b <= a:
            continue
        nang = [len(w) + 2 for w in ws]
        tong = float(sum(nang))
        t = a
        for w, n in zip(ws, nang):
            d = (b - a) * n / tong
            tu.append({"w": w, "a": round(t, 3), "b": round(t + d, 3)})
            t += d
    return tu


def bat_mep(cum: List[dict], lang: List[List[float]], dai: float) -> List[dict]:
    """Gemini cho mốc cụm xê dịch vài trăm mili giây: kéo đầu cụm về chỗ BẮT ĐẦU có tiếng gần nhất, cuối cụm về chỗ HẾT
    tiếng gần nhất (trong 0.8 giây), từ đó chữ hiện khớp miệng hơn."""
    if not lang:
        return cum
    bat_dau = [0.0] + [b for _a, b in lang]           # chỗ bắt đầu có tiếng = cuối một khoảng lặng
    het = [a for a, _b in lang] + [dai or 1e9]          # chỗ hết tiếng = đầu một khoảng lặng
    ra = []
    for c in cum:
        a, b = float(c["a"]), float(c["b"])
        ga = min(bat_dau, key=lambda x: abs(x - a))
        gb = min(het, key=lambda x: abs(x - b))
        if abs(ga - a) <= 0.8:
            a = ga
        if abs(gb - b) <= 0.8:
            b = gb
        if b - a < 0.15:
            b = a + max(0.15, float(c["b"]) - float(c["a"]))
        ra.append({**c, "a": round(a, 3), "b": round(b, 3)})
    for i in range(1, len(ra)):         # không chồng lên cụm trước
        if ra[i]["a"] < ra[i - 1]["b"]:
            ra[i - 1]["b"] = max(ra[i - 1]["a"] + 0.1, ra[i]["a"])
    return ra


GEMINI_YEU_CAU = (
    "Chép lại CHÍNH XÁC từng lời nói trong đoạn âm thanh này, đúng ngôn ngữ người nói (tiếng Việt thì viết có dấu), có dấu "
    "câu. Giữ nguyên các tiếng đệm như \"à\", \"ờ\", \"ừm\" nếu có. Chia lời thành các cụm ngắn từ 2 đến 7 từ theo nhịp "
    "ngắt hơi. Với mỗi cụm ghi thời điểm BẮT ĐẦU và KẾT THÚC tính bằng giây kể từ đầu đoạn âm thanh (số thập phân, ví dụ "
    "12.35). Không có lời nói thì trả mảng rỗng. Chỉ trả JSON đúng dạng {\"cum\": [{\"a\": 0.0, \"b\": 1.2, \"t\": \"...\"}]}.")


async def _nghe_gemini(khoa: str, am: Path, ngon_ngu: str, lang: List[List[float]], dai: float) -> List[dict]:
    import httpx
    data = am.read_bytes()
    if len(data) > GEMINI_TRAN_MB * 1024 * 1024:
        raise RuntimeError("tệp tiếng quá dài cho Gemini")
    yc = GEMINI_YEU_CAU + ((" Ngôn ngữ nhiều khả năng là: %s." % ngon_ngu) if ngon_ngu else "")
    if dai:
        yc += " Đoạn âm thanh dài %.1f giây." % dai
    body = {"contents": [{"role": "user", "parts": [{"text": yc},
                                                    {"inline_data": {"mime_type": "audio/mp3", "data": base64.b64encode(data).decode()}}]}],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json",
                                 "thinkingConfig": {"thinkingBudget": 0}}}
    async with httpx.AsyncClient(timeout=httpx.Timeout(300.0)) as c:
        r = await c.post(GEMINI_URL.format(model=GEMINI_MODEL), headers={"x-goog-api-key": khoa}, json=body)
    try:
        d = r.json()
    except Exception:  # noqa: BLE001
        d = {}
    if r.status_code != 200:
        e = d.get("error")
        raise RuntimeError((e.get("message") if isinstance(e, dict) else "") or "HTTP %d" % r.status_code)
    parts = (((d.get("candidates") or [{}])[0].get("content") or {}).get("parts") or [])
    txt = " ".join(str(p.get("text") or "") for p in parts if isinstance(p, dict))
    j = _json(txt)
    cum = []
    for c in (j.get("cum") if isinstance(j, dict) else j) or []:
        if not isinstance(c, dict) or not _sach(c.get("t")):
            continue
        a, b = _giay(c.get("a")), _giay(c.get("b"))
        if a is None or b is None or b <= a:
            continue
        if dai and a >= dai:
            continue
        cum.append({"a": a, "b": min(b, dai) if dai else b, "t": _sach(c.get("t"))})
    cum.sort(key=lambda c: c["a"])
    return chia_cum(bat_mep(cum, lang, dai))


def _giay(v: Any) -> Optional[float]:
    """12.3 | "12.3" | "0:12.3" | "00:00:12,3" -> giây."""
    if isinstance(v, (int, float)):
        return float(v)
    s = str(v or "").strip().replace(",", ".")
    if not s:
        return None
    try:
        p = [float(x) for x in s.split(":")]
    except ValueError:
        return None
    g = 0.0
    for x in p:
        g = g * 60 + x
    return g


def _json(s: str) -> Any:
    s = str(s or "").strip()
    m = re.search(r"```(?:json)?\s*(.*?)```", s, re.S)
    if m:
        s = m.group(1)
    for a, b in (("{", "}"), ("[", "]")):
        i, j = s.find(a), s.rfind(b)
        if 0 <= i < j:
            try:
                return json.loads(s[i:j + 1])
            except Exception:  # noqa: BLE001
                continue
    return {}


async def _nghe_offline(am: Path, ngon_ngu: str, ff: str = "", tu_rieng: str = "") -> List[dict]:
    import local_stt  # type: ignore
    wav = am.with_suffix(".wav")       # worker đọc WAV bằng thư viện chuẩn, khỏi phụ thuộc PyAV
    if ff and not (wav.is_file() and wav.stat().st_mtime >= am.stat().st_mtime):
        ma, _o, _e = await _chay([ff, "-nostdin", "-v", "error", "-y", "-i", str(am), "-ac", "1", "-ar", "16000",
                                  "-c:a", "pcm_s16le", str(wav)], 600)
        if ma != 0:
            wav.unlink(missing_ok=True)
    if wav.is_file():
        am = wav
    env = dict(os.environ, HF_HUB_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", PYTHONNOUSERSITE="1",
               HF_HOME=str(local_stt.ROOT / "hf"))
    import tisa_do_nghe
    p = await asyncio.create_subprocess_exec(
        *tisa_do_nghe.nhe(), sys.executable, "-s", str(local_stt.WORKER.with_name("tisa_video_worker.py")), "--lib", str(local_stt.LIB_DIR), "--model", local_stt.MODEL,
        "--model-dir", str(local_stt.MODEL_DIR), "--lang", ngon_ngu or "", "--threads", str(local_stt._threads()),
        "--hotwords=" + tu_rieng, str(am), stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE, cwd=str(local_stt.ROOT), env=env, **_an())
    try:
        out, err = await asyncio.wait_for(p.communicate(), 1800)
    except asyncio.TimeoutError:
        p.kill()
        await p.wait()
        raise RuntimeError("bộ nghe offline chạy quá lâu")
    dong = [x for x in out.decode("utf-8", "replace").splitlines() if x.strip().startswith("{")]
    res = json.loads(dong[-1]) if dong else {}
    if not res.get("ok"):
        raise RuntimeError(str(res.get("error") or err.decode("utf-8", "replace")[-200:] or "lỗi"))
    return [{"w": _sach(w.get("w")), "a": float(w.get("a") or 0), "b": float(w.get("b") or 0)}
            for w in res.get("words") or [] if _sach(w.get("w"))]


def vung_noi(lang: List[List[float]], dai: float, it_nhat: float = 0.15) -> List[List[float]]:
    """Phần bù của các khoảng lặng trong [0, dai]: những đoạn CÓ tiếng."""
    ra, t = [], 0.0
    for a, b in sorted(lang):
        if a - t >= it_nhat:
            ra.append([round(t, 3), round(a, 3)])
        t = max(t, b)
    if dai and dai - t >= it_nhat:
        ra.append([round(t, 3), round(dai, 3)])
    return ra


def gom_doan(noi: List[List[float]], toi_da: float = 12.0) -> List[List[List[float]]]:
    """Gom các đoạn có tiếng liền nhau thành khúc dài tối đa `toi_da` giây (đoạn dài hơn thì chặt đều)."""
    don: List[List[float]] = []
    for a, b in noi:
        n = max(1, int((b - a) // toi_da) + (1 if (b - a) % toi_da > 0.5 else 0))
        buoc = (b - a) / n
        don += [[a + i * buoc, a + (i + 1) * buoc] for i in range(n)]
    ra: List[List[List[float]]] = []
    for v in don:
        if ra and v[1] - ra[-1][0][0] <= toi_da:
            ra[-1].append(v)
        else:
            ra.append([v])
    return ra


def rai_tu(chu: str, vung: List[List[float]]) -> List[dict]:
    """Chữ của một khúc -> từng từ, rải lên các đoạn có tiếng của khúc theo độ dài chữ."""
    ws = [w for w in _sach(chu).split(" ") if w]
    tong_tg = sum(b - a for a, b in vung)
    if not ws or tong_tg <= 0:
        return []
    nang = [len(w) + 1.5 for w in ws]
    tong = sum(nang)

    def vi_tri(f: float) -> float:
        con = f * tong_tg
        for a, b in vung:
            if con <= b - a + 1e-9:
                return a + con
            con -= b - a
        return vung[-1][1]
    ra, tich = [], 0.0
    for w, n in zip(ws, nang):
        a = vi_tri(tich / tong)
        tich += n
        b = vi_tri(tich / tong)
        ra.append({"w": w, "a": round(a, 3), "b": round(max(a + 0.05, b), 3)})
    return ra


async def _cat_khuc(ff: str, am: Path, a: float, b: float) -> bytes:
    p = await asyncio.create_subprocess_exec(
        ff, "-nostdin", "-v", "error", "-ss", "%.3f" % a, "-t", "%.3f" % (b - a), "-i", str(am), "-ac", "1", "-ar", "16000",
        "-b:a", "32k", "-f", "mp3", "pipe:1", stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.DEVNULL, **_an())
    out, _e = await asyncio.wait_for(p.communicate(), 120)
    return out if p.returncode == 0 else b""


async def nghe_theo_khuc(am: Path, ff: str, dai: float, nghe_chu, bao=None) -> List[dict]:
    """Dự phòng khi máy chỉ có bộ nghe ra CHỮ (không mốc thời gian), vd. tai của gói ChatGPT: chia tiếng thành khúc ngắn
    theo khoảng lặng, nghe từng khúc, rồi rải chữ lên đúng những đoạn có tiếng của khúc đó."""
    lang = await do_lang(ff, am, -35, 0.3, dai)
    khuc = gom_doan(vung_noi(lang, dai), 12.0)
    tu: List[dict] = []
    sem = asyncio.Semaphore(2)
    xong = [0]

    async def mot(vung):
        a, b = max(0.0, vung[0][0] - 0.12), min(dai or 1e9, vung[-1][1] + 0.12)
        async with sem:
            data = await _cat_khuc(ff, am, a, b)
            if not data:
                return []
            r = await nghe_chu(data, "khuc.mp3")
            xong[0] += 1
            if bao:
                bao("Đang nghe lời nói… %d/%d đoạn" % (xong[0], len(khuc)))
        if not isinstance(r, dict) or not r.get("ok") or not _sach(r.get("text")):
            return []
        return rai_tu(r["text"], vung)
    for ds in await asyncio.gather(*(mot(v) for v in khuc)):
        tu += ds
    return tu


TEN_BO_NGHE = {"groq": "Groq", "openai": "OpenAI", "gemini": "Gemini", "offline": "bộ nghe trên máy", "chung": "bộ nghe chung của TISA Agent"}


def _loi_de_hieu(ten: str, e: str) -> str:
    """Câu báo cho người dùng; chi tiết kỹ thuật chỉ ghi vào nhật ký."""
    t = e.lower()
    if any(x in t for x in ("credits are depleted", "quota", "billing", "insufficient", "429")):
        vi = "đã hết tiền hoặc hết lượt trong tài khoản"
    elif any(x in t for x in ("401", "403", "api key", "unauthorized", "permission")):
        vi = "báo khoá không đúng"
    elif any(x in t for x in ("quá lâu", "quá giờ", "timeout", "timed out")):
        vi = "chạy quá lâu"
    elif any(x in t for x in ("connect", "network", "resolve", "ssl")):
        vi = "không kết nối được mạng"
    else:
        vi = "đang gặp lỗi"
    return "%s %s" % (TEN_BO_NGHE.get(ten, ten), vi)


async def nghe(am: Path, ff: str, dai: float, ngon_ngu: str = "vi", bao=None, nghe_chu=None, tu_rieng: str = "") -> dict:
    """Nghe tệp tiếng `am` -> {"tu": [{w, a, b}], "nguon": "..."}. Lỗi hết các bộ nghe -> RuntimeError.

    `nghe_chu(bytes, tên_tệp) -> {"ok", "text"}`: bộ nghe chung của TISA Agent (main._stt_nghe), dùng sau cùng.
    `tu_rieng`: tên người nói, thương hiệu của dự án, nhắc trước cho bộ nghe trên máy khỏi nghe nhầm."""
    khoa = lay_khoa()
    loi: List[str] = []
    # Whisper trước: Groq/OpenAI Whisper (mốc từng từ thật), rồi Whisper offline trên máy, sau cùng Gemini và tai chung.
    thu = [x for x in ("groq", "openai") if khoa.get(x)]
    if co_offline():
        thu.append("offline")
    if khoa.get("gemini"):
        thu.append("gemini")
    if nghe_chu is not None and co_tai_chung():
        thu.append("chung")
    if not thu:
        raise RuntimeError("CHUA_CO_BO_NGHE")
    lang: Optional[List[List[float]]] = None
    for ten in thu:
        if bao:
            bao("Đang nghe lời nói (%s)…" % {"groq": "Groq Whisper", "openai": "OpenAI Whisper", "gemini": "Gemini",
                                            "offline": "bộ nghe offline", "chung": "tai của TISA Agent"}[ten])
        try:
            if ten == "groq":
                tu = await _nghe_api(GROQ_URL, khoa["groq"], "whisper-large-v3", am, ngon_ngu)
            elif ten == "openai":
                tu = await _nghe_api(OPENAI_URL, khoa["openai"], "whisper-1", am, ngon_ngu)
            elif ten == "gemini":
                if lang is None:
                    lang = await do_lang(ff, am, -38, 0.2, dai)
                tu = await _nghe_gemini(khoa["gemini"], am, ngon_ngu, lang, dai)
            elif ten == "offline":
                tu = await _nghe_offline(am, ngon_ngu, ff, tu_rieng)
            else:
                tu = await nghe_theo_khuc(am, ff, dai, nghe_chu, bao)
        except Exception as e:  # noqa: BLE001 - bộ này hỏng thì sang bộ sau
            loi.append(_loi_de_hieu(ten, str(e)))
            print("[tisa_video nghe %s] %s" % (ten, e), file=sys.stderr, flush=True)
            continue
        tu = [w for w in tu if w["b"] > w["a"] - 1e-6]
        for w in tu:
            w["a"], w["b"] = round(max(0.0, w["a"]), 3), round(max(w["a"], w["b"]), 3)
        if tu:
            return {"tu": tu, "nguon": ten, "luc": time.strftime("%Y-%m-%dT%H:%M:%S")}
        loi.append("%s không nghe ra chữ nào" % TEN_BO_NGHE[ten])
    raise RuntimeError("Chưa nghe được lời nói trong video. " + ". ".join(x[:1].upper() + x[1:] for x in loi) + ".")


def la_tu_dem(w: str) -> bool:
    s = re.sub(r"[^\wÀ-ỹ ]+", "", str(w or "").lower()).strip()
    return s in TU_DEM


# ---------------------------------------------------------------- AI phân tích + làm giúp
MAU_EDIT = {
    "nang_dong": "Năng động TikTok: nhịp nhanh, hook giật, nhiều từ khoá nổi bật, zoom nhấn nhịp dày (mỗi 3 đến 6 giây), "
                 "hiệu ứng âm 'vút', 'bụp' vừa phải.",
    "ban_hang": "Bán hàng chốt đơn: hook đánh vào nỗi đau, nhấn giá trị và ưu đãi, có câu kêu gọi nhắn tin/mua ở cuối, "
                "âm 'ding' khi nói lợi ích chính, 'chuông' khi kêu gọi.",
    "ke_chuyen": "Kể chuyện cảm xúc: nhịp chậm hơn, ít hiệu ứng âm, zoom nhẹ vào khoảnh khắc quan trọng, tiêu đề như câu "
                 "mở truyện, nhấn những từ cảm xúc.",
    "meo_nhanh": "Mẹo nhanh / dạy kiến thức: tiêu đề 'Mẹo số...' hoặc 'N cách...', đánh số từng ý, âm 'tách'/'bụp' khi sang ý "
                 "mới, zoom khi nói điều quan trọng nhất.",
    "review": "Review sản phẩm: hook kết luận trước ('Đáng tiền không?'), nhấn ưu/nhược điểm, chấm điểm cuối video.",
    "toi_gian": "Tối giản sang trọng: rất ít chữ, không sticker, gần như không hiệu ứng âm, zoom rất nhẹ, phụ đề gọn.",
}

HE_THONG_LAM_GIUP = (
    "Bạn là đạo diễn dựng video ngắn (Reels/TikTok 9:16) giỏi nhất Việt Nam, làm cho chủ doanh nghiệp nhỏ. Bạn nhận lời "
    "thoại đã chép kèm thời điểm trên timeline và lập KẾ HOẠCH DỰNG như một editor người thật: hiểu câu chuyện trước, rồi "
    "mới chọn cách trình bày cho từng nhịp ý theo NGHĨA của lời nói, không rải hiệu ứng cho đủ số lượng.\n"
    "Làm đủ 4 lượt trong đầu trước khi viết JSON:\n"
    "1) PHÂN TÍCH: chia lời thoại thành 4 đến 8 nhịp ý theo cấu trúc kể chuyện (Hook, Nỗi đau/Bối cảnh, Góc nhìn, Giải pháp, "
    "Ví dụ/Demo, Bằng chứng, Kiểm soát, Bắt đầu nhỏ, Kêu gọi). Mỗi nhịp: ý chính 1 câu và năng lượng (thap/vua/cao). "
    "Đánh dấu 6 đến 14 khoảnh khắc đáng nhấn (con số, động từ mạnh, danh từ cốt lõi, sự đối lập, câu chốt).\n"
    "2) CHIẾN LƯỢC: mỗi nhịp chọn MỘT cách trình bày, hai nhịp liền nhau không trùng cách. Graphic chọn bố cục theo ý nghĩa: "
    "con số có trong lời -> so_lon; liệt kê việc/bước -> buoc hoặc checklist (mục đúng như lời nói, hiện đúng lúc nói); "
    "phân vân A hay B -> so_sanh; nỗi đau, sai lầm -> canh_bao; câu chốt đáng nhớ -> trich_dan hoặc the; sang phần mới -> chuong. "
    "Chữ trên màn hình là bản RÚT GỌN có sức nặng (2 đến 6 từ, chữ in hoa cho tiêu đề), không chép nguyên câu nói, không bịa số.\n"
    "3) TỰ PHÊ BÌNH: mỗi graphic phải làm được ít nhất một việc: làm rõ thông tin, tạo nhịp, hoặc dẫn mắt; không làm được thì BỎ. "
    "Mật độ là TRẦN chứ không phải chỉ tiêu: có khoảng thở 3 đến 5 giây không graphic là bình thường. Không 3 bố cục giống nhau "
    "liền nhau; không graphic mới trong 2 giây cuối; vùng 0 đến 3 giây dày nhất; 5 đến 7 giây trước kêu gọi tăng nhịp nhẹ.\n"
    "4) SỬA LỖI NGHE: lời thoại do máy nghe nên có từ sai (tên riêng, thương hiệu, thuật ngữ, từ đồng âm). Liệt kê các cặp sai/đúng "
    "để sửa phụ đề, dựa vào ngữ cảnh và thông tin thương hiệu; chỉ sửa khi chắc chắn.\n"
    "Viết tiếng Việt có dấu, ngắn, đời thường, không dùng biểu tượng cảm xúc trong chữ, không dùng gạch dài. "
    "CHỈ trả về MỘT khối JSON, không giải thích ngoài JSON.")

HE_THONG_PHE_BINH = (
    "Bạn là tổng biên tập video ngắn khó tính. Bạn nhận lời thoại và bản kế hoạch dựng (JSON) của một editor. Hãy soi từng mục: "
    "graphic nào không khớp đúng lời đang nói ở giây đó, chép nguyên câu, chữ vô nghĩa hoặc sai số liệu, lặp bố cục, quá dày, "
    "đặt trong 2 giây cuối, zoom rải đều không có lý do, hiệu ứng âm lặp một kiểu; nhịp ý chia sai; cặp sửa lỗi nghe còn thiếu "
    "hoặc sửa sai. Sửa thẳng vào kế hoạch (bỏ, dời, viết lại chữ cho sắc hơn, thêm điểm nhấn còn thiếu ở chỗ quan trọng). "
    "Giữ đúng cấu trúc JSON cũ. CHỈ trả về MỘT khối JSON đã sửa, không giải thích ngoài JSON.")


BO_GRAPHIC = {
    "hook": "mở đầu: nhan (dòng nhỏ), tieu_de, nhan_manh (chữ nổi)",
    "tu_khoa": "nhấn một ý/từ khoá đang nói: tieu_de (dẫn), nhan_manh (2 đến 4 từ nổi)",
    "so_lon": "con số ấn tượng có trong lời: nhan, so (chỉ số, ví dụ 120 hoặc 2,5), hau_to (đơn vị), tieu_de",
    "bang_chung": "kết quả/bằng chứng: so, nhan, phu",
    "buoc": "quy trình: tieu_de, muc (các bước cách nhau bằng \\n, 2 đến 5 bước, mỗi bước 1 đến 4 từ)",
    "checklist": "danh sách: tieu_de, muc (\\n, 2 đến 5 mục)",
    "so_sanh": "so sánh: tieu_de, trai, trai_y, phai, phai_y",
    "canh_bao": "sai lầm/cảnh báo: nhan, tieu_de, phu",
    "bieu_do": "số liệu nhiều mốc: tieu_de, muc (mỗi dòng 'nhãn: số')",
    "trich_dan": "câu chốt đáng nhớ: tieu_de, phu",
    "ten_nguoi": "giới thiệu người nói: tieu_de (tên), phu (vai trò)",
    "chuong": "sang phần mới: nhan (ví dụ PHẦN 2), tieu_de",
    "cta": "kêu gọi cuối video: tieu_de, phu, nhan_manh (chữ trên nút)",
    "the": "ý chính chung: nhan, tieu_de, nhan_manh, phu",
}
MAT_DO = {"it": "khoảng 8 đến 10 giây một graphic", "vua": "khoảng 5 đến 6 giây một graphic", "day": "khoảng 3 đến 4 giây một graphic"}


def _phan_thiet_lap(tl: dict, broll: List[dict]) -> str:
    """Phần thêm vào câu hỏi khi học viên đã điền Thiết lập edit: thông tin, phong cách, graphic, B-roll trong kho."""
    if not tl:
        return ""
    tt = []
    for k, ten in (("loai_video", "Loại video"), ("chu_de", "Chủ đề"), ("thuong_hieu", "Thương hiệu"), ("nguoi_noi", "Người nói"),
                   ("vai_tro", "Vai trò người nói"), ("uu_dai", "Ưu đãi"), ("cta", "Kêu gọi hành động mong muốn"),
                   ("lien_he", "SĐT / link"), ("tu_khoa", "Từ khoá chính"), ("doi_tuong", "Người xem mục tiêu")):
        if _sach(tl.get(k)):
            tt.append("- %s: %s" % (ten, _sach(tl.get(k))[:300]))
    phan = "\n\nTHIẾT LẬP EDIT học viên đã điền:\n" + ("\n".join(tt) or "(chưa điền)")
    phan += ("\nDùng tên thương hiệu, tên người nói và từ khoá ở trên để nhận ra từ máy nghe sai (ví dụ tên thương hiệu bị tách "
             "hoặc viết thành từ khác) và đưa vào sua_chu.")
    if tl.get("graphic", True):
        phan += ("\n\nGRAPHIC ĐỘNG (bộ phong cách: %s). Đặt %s, không chồng nhau, mỗi cái dài 2.5 đến 4 giây, "
                 "dùng ít nhất 4 bố cục khác nhau, ưu tiên đúng nội dung đang nói. Bố cục có sẵn và các ô chữ:\n%s"
                 % (_sach(tl.get("pc_ten") or tl.get("pc"))[:80] or "mặc định", MAT_DO.get(str(tl.get("mat_do") or "vua"), MAT_DO["vua"]),
                    "\n".join("- %s: %s" % (k, v) for k, v in BO_GRAPHIC.items())))
    if broll:
        phan += ("\n\nKHO B-ROLL (video/ảnh minh hoạ phủ lên người nói, tiếng người nói vẫn chạy). Chỉ dùng id có trong danh sách, "
                 "đặt đúng lúc lời nói nhắc tới nội dung đó, mỗi đoạn 2 đến 4 giây, tối đa 1 đoạn mỗi 6 giây, không đặt trong 3 giây đầu:\n"
                 + "\n".join("- %s: %s%s" % (b["id"], _sach(b.get("ten"))[:80], (" [thẻ: %s]" % ", ".join(b.get("the") or [])[:160]) if b.get("the") else "")
                              for b in broll[:80]))
    return phan


def cau_hoi_lam_giup(mau: str, mo_ta: str, loi: List[dict], tong: float, sfx: List[dict], tl: Optional[dict] = None,
                     broll: Optional[List[dict]] = None) -> str:
    tl = tl or {}
    broll = broll or []
    dong = []
    for c in loi[:400]:
        dong.append("[%.2f - %.2f] %s" % (float(c.get("bd") or 0), float(c.get("kt") or 0), _sach(c.get("chu"))[:300]))
    ds_sfx = ", ".join("%s (%s)" % (s["ten"].rsplit(".", 1)[0], s.get("nhan", "")) for s in sfx[:60])
    return (
        "Phong cách biên tập: %s\nMục tiêu học viên mô tả: %s\nVideo dài %.1f giây. Lời thoại theo timeline:\n%s\n\n"
        "Hiệu ứng âm có sẵn (dùng đúng tên trước ngoặc): %s\n\n"
        "Trả về JSON đúng dạng:\n"
        "{\"nhip\": [{\"ten\": \"<Hook | Nỗi đau | Bối cảnh | Góc nhìn | Giải pháp | Ví dụ | Bằng chứng | Kiểm soát | Bắt đầu nhỏ | Kêu gọi>\", "
        "\"bd\": <giây>, \"kt\": <giây>, \"y\": \"<ý chính 1 câu>\", \"nang_luong\": \"<thap|vua|cao>\"}],\n"
        " \"sua_chu\": [{\"sai\": \"<cụm từ ĐÚNG như trong lời thoại đã chép>\", \"dung\": \"<cách viết đúng>\"}],\n"
        " \"hook\": {\"chu\": \"<tiêu đề hook 3 đến 8 từ, hiện từ giây 0>\", \"dai\": <2 đến 4 giây>},\n"
        " \"tieu_de\": [{\"chu\": \"<chữ lớn trên màn hình khi chuyển ý, 2 đến 6 từ>\", \"bd\": <giây>, \"dai\": <giây>}],\n"
        " \"tu_khoa\": [\"<từ hoặc cụm từ quan trọng ĐÚNG như trong lời thoại, để tô màu trong phụ đề>\"],\n"
        " \"zoom\": [{\"bd\": <giây>, \"kt\": <giây>, \"muc\": <1.08 đến 1.3>}],\n"
        " \"sfx\": [{\"t\": <giây>, \"ten\": \"<tên hiệu ứng>\"}],\n"
        " \"sticker\": [{\"t\": <giây>, \"dai\": <giây>, \"emoji\": \"<1 emoji>\"}],\n"
        " \"cta\": {\"chu\": \"<câu kêu gọi hành động ngắn>\", \"bd\": <giây>},\n"
        "%s%s"
        " \"ghi_chu\": \"<1 đến 2 câu nhận xét video: đoạn nào nên quay lại, hook đã mạnh chưa>\"}\n"
        "Quy tắc: thời điểm nằm trong 0 đến %.1f; nhip phủ liền từ 0 đến hết video, không chồng nhau; zoom CHỈ đặt ở câu chốt, "
        "con số, nhịp năng lượng cao (thường 3 đến 8 cái cho 1 phút), bắt đầu/kết thúc ở ranh giới câu, không chồng nhau, dài 1.5 "
        "đến 5 giây, muc 1.08 đến 1.25 (câu chốt mạnh mới quá 1.18); sfx tối đa 1 cái mỗi 3 giây, ưu tiên chỗ chuyển nhịp và "
        "graphic quan trọng, không dùng một hiệu ứng quá 3 lần; tu_khoa 4 đến 15 mục; tieu_de 0 đến 4 mục, không "
        "chồng lên hook; sticker 0 đến 4 cái; cta đặt trong 4 giây cuối nếu lời thoại có kêu gọi, không thì cuối video."
        "%s"
    ) % (MAU_EDIT.get(mau, MAU_EDIT["nang_dong"]), _sach(mo_ta)[:2000] or "(không mô tả)", tong,
         "\n".join(dong) or "(không có lời thoại)", ds_sfx or "(không có)",
         (" \"graphic\": [{\"bo\": \"<tên bố cục>\", \"bd\": <giây đúng lúc nói ý đó>, \"dai\": <giây>, \"truong\": {\"<ô chữ>\": \"<nội dung ngắn>\"}, "
          "\"ly_do\": \"<làm rõ | tạo nhịp | dẫn mắt>: <vì sao>\"}],\n"
          if tl and tl.get("graphic", True) else ""),
         (" \"broll\": [{\"id\": \"<id trong kho>\", \"bd\": <giây>, \"dai\": <giây>}],\n" if broll else ""),
         tong, _phan_thiet_lap(tl, broll))


def chuan_ke_hoach(j: dict, tong: float, ten_sfx: set, id_broll: Optional[set] = None) -> dict:
    """Kiểm từng mục AI trả về (thời điểm trong video, tên hiệu ứng có thật)."""
    def so(v, mac, a, b):
        try:
            f = float(v)
        except (TypeError, ValueError):
            return mac
        return max(a, min(b, f)) if f == f else mac

    ra: Dict[str, Any] = {"ghi_chu": _sach(j.get("ghi_chu"))[:600]}
    nh = []
    for x in sorted([x for x in (j.get("nhip") or [])[:12] if isinstance(x, dict)], key=lambda x: so(x.get("bd"), 0, 0, tong)):
        bd, kt = so(x.get("bd"), 0, 0, tong), so(x.get("kt"), 0, 0, tong)
        if kt - bd < 0.8 or (nh and bd < nh[-1]["kt"] - 0.3):
            continue
        nl = str(x.get("nang_luong") or "vua").strip().lower()
        nh.append({"ten": _sach(x.get("ten"))[:30] or "Nhịp", "bd": round(bd, 3), "kt": round(kt, 3), "y": _sach(x.get("y"))[:200],
                   "nang_luong": nl if nl in ("thap", "vua", "cao") else "vua"})
    ra["nhip"] = nh
    ra["sua_chu"] = []
    for x in (j.get("sua_chu") or [])[:40]:
        if isinstance(x, dict):
            sai, dung = _sach(x.get("sai"))[:60], _sach(x.get("dung"))[:60]
            if sai and dung and sai != dung:
                ra["sua_chu"].append({"sai": sai, "dung": dung})
    h = j.get("hook") if isinstance(j.get("hook"), dict) else {}
    if _sach(h.get("chu")):
        ra["hook"] = {"chu": _sach(h["chu"])[:120], "dai": so(h.get("dai"), 3, 1, 6)}
    ra["tieu_de"] = [{"chu": _sach(x.get("chu"))[:120], "bd": so(x.get("bd"), 0, 0, tong), "dai": so(x.get("dai"), 2.5, 0.8, 8)}
                     for x in (j.get("tieu_de") or [])[:8] if isinstance(x, dict) and _sach(x.get("chu"))]
    ra["tu_khoa"] = [_sach(x)[:60] for x in (j.get("tu_khoa") or [])[:30] if isinstance(x, str) and _sach(x)]
    zs = []
    for x in sorted([x for x in (j.get("zoom") or [])[:40] if isinstance(x, dict)], key=lambda x: so(x.get("bd"), 0, 0, tong)):
        bd, kt = so(x.get("bd"), 0, 0, tong), so(x.get("kt"), 0, 0, tong)
        if kt - bd < 0.5 or (zs and bd < zs[-1]["kt"]):
            continue
        zs.append({"bd": round(bd, 3), "kt": round(kt, 3), "muc": round(so(x.get("muc"), 1.15, 1.03, 1.5), 3)})
    ra["zoom"] = zs
    ra["sfx"] = []
    for x in (j.get("sfx") or [])[:60]:
        if not isinstance(x, dict):
            continue
        ten = str(x.get("ten") or "").strip().lower()
        ten = ten if ten.endswith(".mp3") else ten + ".mp3"
        if ten in ten_sfx:
            ra["sfx"].append({"t": round(so(x.get("t"), 0, 0, max(0, tong - 0.1)), 3), "ten": ten})
    ra["sticker"] = [{"t": round(so(x.get("t"), 0, 0, tong), 3), "dai": so(x.get("dai"), 1.5, 0.5, 5),
                      "emoji": str(x.get("emoji") or "")[:8]} for x in (j.get("sticker") or [])[:8]
                     if isinstance(x, dict) and str(x.get("emoji") or "").strip()]
    gs = []
    for x in (j.get("graphic") or [])[:40]:
        if not isinstance(x, dict) or str(x.get("bo") or "") not in BO_GRAPHIC:
            continue
        tr = {}
        for k, v in (x.get("truong") or {}).items() if isinstance(x.get("truong"), dict) else []:
            if re.match(r"^[a-z_]{2,12}$", str(k)) and isinstance(v, (str, int, float)) and _sach(str(v)):
                tr[k] = str(v).replace("\\n", "\n").strip()[:300]
        gs.append({"bo": x["bo"], "bd": round(so(x.get("bd"), 0, 0, max(0, tong - 0.5)), 3), "dai": so(x.get("dai"), 3, 1.2, 8), "truong": tr,
                   "ly_do": _sach(x.get("ly_do"))[:160]})
    ra["graphic"] = sorted(gs, key=lambda g: g["bd"])
    ra["broll"] = []
    for x in (j.get("broll") or [])[:30]:
        if isinstance(x, dict) and id_broll and str(x.get("id") or "") in id_broll:
            ra["broll"].append({"id": str(x["id"]), "bd": round(so(x.get("bd"), 0, 0, max(0, tong - 1)), 3), "dai": so(x.get("dai"), 3, 1, 8)})
    c = j.get("cta") if isinstance(j.get("cta"), dict) else {}
    if _sach(c.get("chu")):
        ra["cta"] = {"chu": _sach(c["chu"])[:120], "bd": so(c.get("bd"), max(0, tong - 3), 0, max(0, tong - 0.5))}
    return ra


def cau_phe_binh(cau_goc: str, ke_hoach: dict) -> str:
    """Lượt 2: đưa lại đề bài + bản kế hoạch để AI tự soát và sửa (biên tập viên thứ hai)."""
    return ("ĐỀ BÀI GỐC editor đã nhận:\n%s\n\nBẢN KẾ HOẠCH editor nộp:\n%s\n\nSoát và trả về bản kế hoạch đã sửa, cùng cấu trúc JSON."
            % (cau_goc[:24000], json.dumps(ke_hoach, ensure_ascii=False)[:16000]))
