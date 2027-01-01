"""TISA Agent, Trình dựng video V4.12: "Nhân bản mẫu edit".

Người dùng dán link video (Facebook reel, TikTok, YouTube Shorts…) hoặc tải video có phong cách edit ưng ý.
Máy tải về, đo nhịp cắt cảnh, rút 9 khung hình + bảng màu, nhờ bộ não nhìn được ảnh đọc phong cách (phụ đề, chữ
hiệu ứng, graphic, màu), rồi đóng gói thành một "mẫu" dùng lâu dài: lưu ở <kho>/mau-nb/<id>/ và thành một mẫu
thiết lập (tl) để bấm "AI làm tự động" là edit theo đúng phong cách đó.
"""
from __future__ import annotations

import asyncio
import json
import re
import secrets
import shutil
import sys
import time
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, Optional

ID_RE = re.compile(r"^[a-f0-9]{8}$")
LINK_RE = re.compile(r"^https?://[^\s\"'<>]{4,600}$")
LOAI_VIDEO = ("kien_thuc", "ban_hang", "review", "bds", "case_study", "ke_chuyen", "su_kien", "tin_nhanh")
KIEU_PD = ("vang_noi", "hop_xanh", "tung_tu", "hong_noi", "karaoke", "kem_nau", "toi_gian")
NHOM_CN = ("neon", "bds_neon", "phoi", "vang", "viet_tay", "nhan", "so", "tre")
BO = ("so_lon", "hook", "tu_khoa", "buoc", "checklist", "so_sanh", "canh_bao", "cta", "bieu_do", "trich_dan",
      "ten_nguoi", "chuong", "bang_chung", "the")
# mẫu chữ hiệu ứng gợi ý theo nhóm (khớp video-chu-neon.js): các mẫu mở đầu/nhấn giữa, mẫu cuối cho kêu gọi
CN_THEO_NHOM = {
    "neon": ["neon_hong", "neon_xanh", "neon_tim", "neon_khung"],
    "bds_neon": ["bn_tim_kiem", "bn_so_huu", "bn_du_an", "cta_lien_he"],
    "phoi": ["ph_danh_mat", "ph_tuong_lai", "ph_edit_viral", "cta_follow"],
    "vang": ["vang_dinh_danh", "vang_view_song", "vang_vi_tri", "vang_gia"],
    "viet_tay": ["vt_bi_quyet", "vt_meo", "vt_chuyen_that", "cta_inbox"],
    "nhan": ["nhan_hot", "nhan_moi", "cta_lien_he"],
    "so": ["so_tang", "so_top1", "cta_dang_ky"],
    "tre": ["tre_cuc_hot", "tre_ban_co_biet", "cta_follow"],
}


def thu(goc: Path, mid: str = "") -> Path:
    p = goc / "_kho" / "mau-nb"
    if mid:
        if not ID_RE.match(mid):
            raise ValueError("Mã mẫu không hợp lệ.")
        p = p / mid
    p.mkdir(parents=True, exist_ok=True)
    return p


def ds_mau(goc: Path) -> List[dict]:
    ra = []
    try:
        for d in sorted(thu(goc).iterdir(), key=lambda x: x.stat().st_mtime, reverse=True):
            f = d / "mau.json"
            if d.is_dir() and ID_RE.match(d.name) and f.is_file():
                try:
                    ra.append(json.loads(f.read_text(encoding="utf-8")))
                except Exception:  # noqa: BLE001
                    pass
    except FileNotFoundError:
        pass
    return ra[:100]


def xoa_mau(goc: Path, mid: str) -> None:
    p = thu(goc, mid)
    shutil.rmtree(p, ignore_errors=True)


# ------------------------------------------------------------------ chạy lệnh
async def _chay(args: List[str], timeout: float = 240) -> tuple:
    pr = await asyncio.create_subprocess_exec(*args, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    try:
        out, err = await asyncio.wait_for(pr.communicate(), timeout)
    except asyncio.TimeoutError:
        try:
            pr.kill()
        except Exception:  # noqa: BLE001
            pass
        raise RuntimeError("Quá thời gian chờ (%d giây)." % timeout)
    return pr.returncode, out.decode("utf-8", "replace"), err.decode("utf-8", "replace")


async def tai_link(url: str, dich: Path, ff: str) -> Path:
    """Tải video từ link công khai bằng yt-dlp (có sẵn trong môi trường TISA Agent). Giới hạn 300 MB, 10 phút."""
    if not LINK_RE.match(url or ""):
        raise ValueError("Link không hợp lệ. Dán link video công khai bắt đầu bằng https://")
    try:
        import yt_dlp  # noqa: F401
    except Exception:  # noqa: BLE001
        raise RuntimeError("Máy chưa có công cụ tải video (yt-dlp). Hãy tải video về máy rồi dùng nút Tải video lên.")
    mau = str(dich / "nguon.%(ext)s")
    args = [sys.executable, "-m", "yt_dlp", "--no-playlist", "--no-progress", "--restrict-filenames",
            "--max-filesize", "300M", "--match-filter", "duration < 600",
            "-f", "bv*[height<=1080]+ba/b[height<=1080]/b", "--merge-output-format", "mp4", "-o", mau]
    if ff:
        args += ["--ffmpeg-location", ff]
    args += ["--", url]
    ma, out, err = await _chay(args, 300)
    tep = sorted([p for p in dich.glob("nguon.*") if p.suffix.lower() in (".mp4", ".mov", ".webm", ".mkv", ".m4v")],
                 key=lambda p: p.stat().st_size, reverse=True)
    if ma != 0 or not tep:
        dong = [x for x in (err or out).splitlines() if "ERROR" in x]
        ly_do = dong[-1].split("ERROR:", 1)[-1].strip()[:240] if dong else "không rõ"
        if re.search(r"login|log in|cookies|private|registered", ly_do, re.I):
            ly_do = "video này cần đăng nhập hoặc không công khai"
        raise RuntimeError("Không tải được video từ link (%s). Cách khác: tải video về máy rồi bấm Tải video lên." % ly_do)
    return tep[0]


# ------------------------------------------------------------------ đo video
def _thoi_luong(err: str) -> tuple:
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", err)
    dai = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0
    k = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", err)
    w, h = (int(k.group(1)), int(k.group(2))) if k else (0, 0)
    r = re.search(r"rotate\s*:\s*(-?\d+)", err) or re.search(r"rotation of (-?\d+)", err)
    if r and abs(int(r.group(1))) in (90, 270):
        w, h = h, w
    return dai, w, h, ("Audio:" in err)


async def do_video(ff: str, tep: Path, dich: Path, bao: Callable[[str], None]) -> dict:
    _, _, err = await _chay([ff, "-hide_banner", "-i", str(tep)], 60)
    dai, w, h, co_am = _thoi_luong(err)
    if dai <= 0.5:
        raise RuntimeError("Không đọc được video (tệp hỏng hoặc không phải video).")
    bao("Đang dò nhịp cắt cảnh…")
    # dò cắt cảnh trên bản nhỏ cho nhanh
    _, _, err2 = await _chay([ff, "-hide_banner", "-nostats", "-i", str(tep), "-an", "-vf",
                              "scale=160:-2,select='gt(scene,0.30)',showinfo", "-f", "null", "-"], 300)
    cat = sorted({round(float(x), 2) for x in re.findall(r"pts_time:([0-9.]+)", err2)})
    cat = [t for i, t in enumerate(cat) if t > 0.25 and (i == 0 or t - cat[i - 1] > 0.25)]
    bao("Đang rút khung hình…")
    khung = []
    n = 9
    for i in range(n):
        t = min(dai - 0.05, dai * (i + 0.5) / n)
        f = dich / ("k%d.jpg" % (i + 1))
        await _chay([ff, "-hide_banner", "-loglevel", "error", "-y", "-ss", "%.2f" % t, "-i", str(tep), "-frames:v", "1",
                     "-vf", "scale=360:-2", "-q:v", "4", str(f)], 60)
        if f.is_file() and f.stat().st_size > 500:
            khung.append({"tep": f.name, "t": round(t, 2)})
    if not khung:
        raise RuntimeError("Không rút được khung hình nào từ video.")
    # âm lượng tổng: video có nhạc nền liên tục thường ít khoảng lặng
    lang = 0.0
    if co_am:
        _, _, err3 = await _chay([ff, "-hide_banner", "-nostats", "-i", str(tep), "-vn", "-af",
                                  "silencedetect=noise=-38dB:d=0.35", "-f", "null", "-"], 240)
        lang = sum(float(x) for x in re.findall(r"silence_duration:\s*([0-9.]+)", err3))
    so_canh = len(cat) + 1
    return {"dai": round(dai, 2), "w": w, "h": h, "co_am": co_am, "cat": cat[:400], "so_canh": so_canh,
            "giay_canh": round(dai / so_canh, 2), "lang": round(lang, 2), "khung": khung}


def to_bang(dich: Path, khung: List[dict]) -> Optional[str]:
    """Ghép 9 khung thành 1 ảnh 3×3 (gửi AI một ảnh cho rẻ, và làm ảnh bìa của mẫu)."""
    try:
        from PIL import Image
    except Exception:  # noqa: BLE001
        return None
    anh = []
    for k in khung:
        try:
            anh.append(Image.open(dich / k["tep"]).convert("RGB"))
        except Exception:  # noqa: BLE001
            pass
    if not anh:
        return None
    w, h = 300, int(300 * anh[0].height / max(1, anh[0].width))
    cot = 3
    hang = (len(anh) + cot - 1) // cot
    bang = Image.new("RGB", (w * cot + 8 * (cot - 1), h * hang + 8 * (hang - 1)), (12, 12, 14))
    for i, a in enumerate(anh):
        bang.paste(a.resize((w, h)), ((i % cot) * (w + 8), (i // cot) * (h + 8)))
    bang.save(dich / "bang.jpg", quality=82)
    return "bang.jpg"


def _hex(c) -> str:
    return "#%02X%02X%02X" % tuple(int(x) for x in c[:3])


def bang_mau(dich: Path, khung: List[dict]) -> dict:
    """Màu nền tối, màu chữ sáng và 2 màu nhấn rực nhất (đếm theo diện tích) trên các khung hình."""
    try:
        from PIL import Image
        import colorsys
    except Exception:  # noqa: BLE001
        return {}
    gom = Image.new("RGB", (64 * len(khung), 114))
    for i, k in enumerate(khung):
        try:
            gom.paste(Image.open(dich / k["tep"]).convert("RGB").resize((64, 114)), (64 * i, 0))
        except Exception:  # noqa: BLE001
            pass
    def nhom(anh, so):
        q = anh.quantize(colors=so, method=Image.Quantize.MEDIANCUT)
        pal = q.getpalette()[:so * 3]
        ra = []
        for n, idx in sorted(q.getcolors() or [], reverse=True):
            rgb = pal[idx * 3: idx * 3 + 3]
            hh, ll, ss = colorsys.rgb_to_hls(*(x / 255 for x in rgb))
            ra.append({"hex": _hex(rgb), "n": n, "s": ss, "l": ll})
        return ra
    mau = nhom(gom, 16)
    # màu nhấn: chỉ đếm điểm ảnh rực (chữ, graphic), bỏ nền tối/xám chiếm diện tích lớn
    ruc_px = []
    for px in gom.getdata():
        hh, ll, ss = colorsys.rgb_to_hls(*(x / 255 for x in px))
        if ss > 0.45 and 0.28 < ll < 0.85:
            ruc_px.append(px)
    if len(ruc_px) >= 30:
        anh_ruc = Image.new("RGB", (len(ruc_px), 1))
        anh_ruc.putdata(ruc_px)
        mau_ruc = nhom(anh_ruc, 8)
    else:
        mau_ruc = []
    toi = [m for m in mau if m["l"] < 0.22]
    sang = [m for m in mau if m["l"] > 0.8 and m["s"] < 0.35]
    ruc = sorted([m for m in mau_ruc if m["s"] > 0.4], key=lambda m: m["n"] * m["s"], reverse=True)
    # nhấn 2: khác hẳn nhấn 1 (lệch sắc độ), không thì lấy màu kế
    if len(ruc) > 2:
        import colorsys as _c
        def sac(h):
            return _c.rgb_to_hls(*(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))[0]
        h0 = sac(ruc[0]["hex"])
        khac = [m for m in ruc[1:] if min(abs(sac(m["hex"]) - h0), 1 - abs(sac(m["hex"]) - h0)) > 0.12]
        if khac:
            ruc = [ruc[0], khac[0]] + [m for m in ruc[1:] if m is not khac[0]]
    return {"nen": toi[0]["hex"] if toi else "#111216", "chu": sang[0]["hex"] if sang else "#FFFFFF",
            "nhan": ruc[0]["hex"] if ruc else "#FFD23F", "nhan2": ruc[1]["hex"] if len(ruc) > 1 else (ruc[0]["hex"] if ruc else "#FF7A18"),
            "tat_ca": [m["hex"] for m in (ruc[:5] + mau[:5])]}


# ------------------------------------------------------------------ AI đọc phong cách
LOI_DAN_XEM = """Bạn là biên tập viên video ngắn (TikTok/Reels) chuyên nghiệp. Ảnh là 9 khung hình rút đều từ MỘT video mẫu
(xếp 3×3, đọc từ trái sang phải, trên xuống dưới). Video dài %(dai).1f giây, có %(so_canh)d cảnh (trung bình %(giay_canh).1f giây/cảnh).
Hãy phân tích PHONG CÁCH EDIT để người dùng nhân bản phong cách này cho video của họ: phụ đề (vị trí, chữ hoa/thường,
màu, có nền từng từ không), chữ tiêu đề/hiệu ứng (neon phát sáng, vàng sang trọng, viết tay phối chữ đậm, nhãn/nút,
số liệu to, gradient trẻ trung, neon bất động sản kèm biểu tượng, phối chữ nhỏ bay quanh chữ chính kiểu CapCut), graphic, màu chủ đạo, có B-roll/cảnh minh hoạ không, có zoom nhấn không.
Chỉ trả về MỘT khối JSON, không giải thích thêm:
{"ten":"tên mẫu ngắn ≤ 40 ký tự","mo_ta":"1-2 câu mô tả phong cách",
 "loai_video":"kien_thuc|ban_hang|review|bds|case_study|ke_chuyen|su_kien|tin_nhanh",
 "mau":{"nen":"#hex","nhan":"#hex","nhan2":"#hex","chu":"#hex"},
 "phu_de":{"co":true,"vi_tri":"tren|giua|duoi","hoa":true,"kieu":"vang_noi|hop_xanh|tung_tu|hong_noi|karaoke|kem_nau|toi_gian","mau_nhan":"#hex"},
 "chu_hieu_ung":"neon|bds_neon|phoi|vang|viet_tay|nhan|so|tre","font":"dam|viet_tay|co_chan|toi_gian",
 "graphic":["hook","so_lon","tu_khoa","buoc","checklist","so_sanh","canh_bao","cta","the"],
 "mat_do":"it|vua|day","zoom":true,"broll":true,"sfx":"khong|it|vua|nhieu",
 "quy_tac":["3 đến 6 quy tắc edit cụ thể rút ra từ video này"]}
Giải thích kiểu phụ đề: vang_noi = chữ trắng viền đen, từ đang nói tô vàng; hop_xanh = từ đang nói có nền màu;
tung_tu = từng từ một chữ thật to; hong_noi = chữ tròn nét, nền hồng; karaoke = hiện dần từng từ;
kem_nau = nhãn nền kem; toi_gian = chữ nhỏ trên nền mờ."""


def _json_trong(s: str) -> Optional[dict]:
    if not s:
        return None
    s = re.sub(r"```(?:json)?", "", s)
    a, b = s.find("{"), s.rfind("}")
    if a < 0 or b <= a:
        return None
    try:
        j = json.loads(s[a:b + 1])
        return j if isinstance(j, dict) else None
    except Exception:  # noqa: BLE001
        return None


def _mau_hop_le(v: Any) -> str:
    v = str(v or "").strip()
    return v.upper() if re.match(r"^#[0-9a-fA-F]{6}$", v) else ""


def _gan_bo_gan_nhat(mau: dict, packs: List[dict]) -> str:
    def rgb(h):
        h = h.lstrip("#")
        return [int(h[i:i + 2], 16) for i in (0, 2, 4)]

    def kc(a, b):
        return sum((x - y) ** 2 for x, y in zip(rgb(a), rgb(b))) ** 0.5
    tot, chon = 1e9, ""
    for p in packs:
        m = p.get("mau") or {}
        try:
            d = kc(mau["nhan"], m.get("nhan", "#888888")) * 1.4 + kc(mau["nen"], m.get("nen", "#111111")) * 0.6
        except Exception:  # noqa: BLE001
            continue
        if d < tot:
            tot, chon = d, p.get("id", "")
    return chon


def goi_mau(mid: str, nguon: str, do: dict, mau_anh: dict, ai: Optional[dict], packs: List[dict], ai_ghi: str = "") -> dict:
    """Ghép số đo + màu + nhận xét AI thành một mẫu dùng lâu dài (kèm bảng thiết lập tl cho AI tự edit)."""
    ai = ai or {}
    gc = do["giay_canh"]
    # màu: AI nhìn thấy chữ/graphic nên ưu tiên màu AI, thiếu thì lấy màu đo được
    am = ai.get("mau") if isinstance(ai.get("mau"), dict) else {}
    mau = {k: _mau_hop_le(am.get(k)) or mau_anh.get(k) or md for k, md in
           (("nen", "#111216"), ("nhan", "#FFD23F"), ("nhan2", "#FF7A18"), ("chu", "#FFFFFF"))}
    loai = ai.get("loai_video") if ai.get("loai_video") in LOAI_VIDEO else ""
    # nhịp: số giây mỗi cảnh
    if gc < 2.2:
        nhip = "nang_dong"
    elif gc < 4:
        nhip = {"ban_hang": "ban_hang", "bds": "ban_hang", "review": "review", "kien_thuc": "meo_nhanh"}.get(loai, "nang_dong")
    elif gc < 9:
        nhip = {"ke_chuyen": "ke_chuyen", "review": "review", "ban_hang": "ban_hang", "bds": "ban_hang"}.get(loai, "meo_nhanh")
    else:
        nhip = "ke_chuyen" if loai == "ke_chuyen" else "toi_gian"
    mat_do = ai.get("mat_do") if ai.get("mat_do") in ("it", "vua", "day") else ("day" if gc < 2.5 else "vua" if gc < 6 else "it")
    pd = ai.get("phu_de") if isinstance(ai.get("phu_de"), dict) else {}
    toi = mau["nen"] in ("#000000", "#0A0A0A") or sum(int(mau["nen"][i:i + 2], 16) for i in (1, 3, 5)) < 60
    nhom = ai.get("chu_hieu_ung") if ai.get("chu_hieu_ung") in NHOM_CN else (
        "vang" if loai == "bds" else "neon" if toi else "tre" if gc < 2.5 else "viet_tay")
    graphic = [b for b in (ai.get("graphic") or []) if b in BO][:10] if isinstance(ai.get("graphic"), list) else []
    pc = _gan_bo_gan_nhat(mau, packs)
    sfx = ai.get("sfx") if ai.get("sfx") in ("khong", "it", "vua", "nhieu") else ("nhieu" if gc < 2 else "vua")
    vi_tri = {"tren": 0.2, "giua": 0.5, "duoi": 0.72}.get(str(pd.get("vi_tri") or ""), 0.72)
    ten = str(ai.get("ten") or "").strip()[:40] or ("Mẫu nhân bản " + time.strftime("%d/%m %H:%M"))
    tl = {
        "loai_video": loai or "kien_thuc", "mau": nhip, "pc": pc, "mat_do": mat_do,
        "mau1": mau["nhan"], "mau_chu": mau["chu"] if mau["chu"] != "#000000" else "#FFFFFF",
        "pd": bool(pd.get("co", True)), "pd_kieu": pd.get("kieu") if pd.get("kieu") in KIEU_PD else "",
        "pd_mau": _mau_hop_le(pd.get("mau_nhan")) or mau["nhan"], "pd_y": vi_tri,
        "zoom": bool(ai.get("zoom", gc < 4)), "broll": bool(ai.get("broll", gc < 3.5)), "graphic": True,
        "sfx": sfx, "nhac": "tu_dong", "cat": True, "nen_ok": "so_lon" in graphic or "chuong" in graphic,
        "ten_nguoi": False, "cn_ds": CN_THEO_NHOM[nhom], "mau_nb": mid,
        "mo_ta": ("Edit theo mẫu \"%s\": %s" % (ten, str(ai.get("mo_ta") or "")))[:600],
    }
    quy = [str(x)[:200] for x in (ai.get("quy_tac") or []) if str(x).strip()][:6] if isinstance(ai.get("quy_tac"), list) else []
    return {"id": mid, "ten": ten, "mo_ta": str(ai.get("mo_ta") or "")[:400], "nguon": nguon[:600], "tao_luc": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "anh": "bang.jpg", "khung": [k["tep"] for k in do["khung"]], "mau": mau, "bang_mau": mau_anh.get("tat_ca", []),
            "nhip": {"dai": do["dai"], "so_canh": do["so_canh"], "giay_canh": gc, "lang": do["lang"]},
            "phu_de": {"kieu": tl["pd_kieu"], "vi_tri": vi_tri, "hoa": bool(pd.get("hoa", True)), "mau_nhan": tl["pd_mau"]},
            "chu_hieu_ung": nhom, "graphic": graphic, "quy_tac": quy, "ai": bool(ai), "ai_ghi": ai_ghi[:300], "tl": tl}


async def phan_tich(goc: Path, mid: str, ff: str, nguon: str, tep_vao: Optional[Path], packs: List[dict],
                    xem_anh: Optional[Callable[..., Awaitable[dict]]], bao: Callable[[str], None]) -> dict:
    dich = thu(goc, mid)
    if tep_vao is None:
        bao("Đang tải video từ link…")
        tep_vao = await tai_link(nguon, dich, ff)
    bao("Đang đo video…")
    do = await do_video(ff, tep_vao, dich, bao)
    bao("Đang ghép khung hình, đo màu…")
    await asyncio.to_thread(to_bang, dich, do["khung"])
    mau_anh = await asyncio.to_thread(bang_mau, dich, do["khung"])
    ai, ghi = None, ""
    if xem_anh and (dich / "bang.jpg").is_file():
        bao("AI đang xem khung hình, đọc phong cách edit…")
        try:
            r = await asyncio.wait_for(xem_anh([str(dich / "bang.jpg")], LOI_DAN_XEM % do), 300)
            ai = _json_trong((r or {}).get("text", ""))
            if not ai:
                ghi = "; ".join((r or {}).get("errors") or [])[:300] or "AI không trả đúng định dạng, đã dùng số đo của máy."
        except Exception as e:  # noqa: BLE001
            ghi = "AI xem ảnh lỗi: %s. Đã dùng số đo của máy." % (str(e)[:160] or type(e).__name__)
    elif not xem_anh:
        ghi = "Chưa kết nối bộ não xem được ảnh: mẫu dựa trên số đo nhịp cắt và màu của máy."
    m = goi_mau(mid, nguon, do, mau_anh, ai, packs, ghi)
    # video gốc không giữ lại (nặng, và là của người khác): chỉ giữ khung hình + số đo
    for p in dich.glob("nguon.*"):
        p.unlink(missing_ok=True)
    (dich / "mau.json").write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
    return m
