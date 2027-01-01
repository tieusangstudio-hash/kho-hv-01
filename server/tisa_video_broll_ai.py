"""B-roll bằng AI cho Trình dựng video (V4.12): AI đọc lời thoại, đề xuất cảnh minh hoạ, SnapGen tạo ảnh/video.

Luồng: trang gửi các câu thoại (mốc giây) -> bộ não chính đề xuất 3-8 cảnh {bd, dai, cau, prompt, the}
-> chủ máy duyệt, sửa prompt, chọn Ảnh (rẻ) hay Video (tốn credit hơn) -> SnapGen tạo (chạy nền, chờ kết quả)
-> tải về Kho tư liệu (_kho/broll) kèm thẻ -> trang chèn vào làn B-roll đúng mốc câu thoại.

Khoá SnapGen: biến môi trường SNAPGEN_API_KEY, hoặc khoá đã dán ở TISA Agent > Kết nối > snapgen (mcp_servers.json).
Không in, không ghi khoá ra đâu khác.
"""
from __future__ import annotations

import json
import os
import re
import secrets
import time
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

BASE = "https://api.snapgen.ai/uapi/v1"
TI_LE_SG = {"9:16": "9:16", "16:9": "16:9", "1:1": "1:1", "4:5": "3:4"}
MO_HINH = {   # loai -> (đường API, model, credit ước tính để hiện cho chủ máy)
    "anh": ("/generate_image", "nano-banana-2.1", "khoảng 3 credit/ảnh, rẻ nhất, trang tự thêm chuyển động nhẹ"),
    "video": ("/video-gen/veo", "veo-3.1-lite", "Veo 3.1 Lite, 8 giây, có tiếng; có ảnh tham chiếu thì tạo khung đầu trước rồi mới chuyển động"),
    "omni": ("/video-gen/veo", "omni-1.2-flash", "Omni 1.2 Flash 3-15 giây (3 credit/giây tới 10 giây, từ giây 11 là 6), đưa thẳng nhân vật/sản phẩm vào cảnh"),
}
# SnapGen 12/2026 chỉ còn omni-1.2-flash + veo-3.1-lite (video), nano-banana-2-lite/2.1/3 (ảnh). Mỗi 7 ngày tự đọc lại
# tài liệu docs.snapgen.ai bằng kiem_snapgen.py của skill tisa-tao-video-ai (miễn phí); đổi luật thì ghi báo cáo cho AI báo chủ máy.
KIEM_SNAPGEN = Path(__file__).resolve().parent.parent / "brains" / "Brain Default" / "skills" / "tisa-tao-video-ai" / "scripts" / "tisa"


def gia_omni(giay: float) -> int:
    g = int(round(giay))
    return 3 * g if g <= 10 else 30 + 6 * (g - 10)


def kiem_api_dinh_ky() -> Optional[dict]:
    """Trước khi tạo: quá 7 ngày chưa kiểm thì đọc lại tài liệu SnapGen. Code đang gọi model SnapGen đã bỏ thì chặn
    với lời báo rõ (đằng nào SnapGen cũng trả 400); chỉ đổi chữ thì cho tạo, báo cáo nằm ở ~/.tisa-video/snapgen-api-bao-cao.md."""
    if not (KIEM_SNAPGEN / "kiem_snapgen.py").is_file():
        return None
    try:
        import sys as _s
        if str(KIEM_SNAPGEN) not in _s.path:
            _s.path.insert(0, str(KIEM_SNAPGEN))
        import kiem_snapgen
        k = kiem_snapgen.kiem_dinh_ky(7)
    except Exception:  # noqa: BLE001
        return None
    if k and k.get("trang_thai") == "hong":
        raise RuntimeError("SnapGen đã đổi luật gọi API: " + " ".join(k.get("hong") or []) + " Cần cập nhật TISA Agent trước khi tạo.")
    return k
# Phong cách B-roll: tên hiển thị, phần đuôi prompt, style ảnh của SnapGen
PHONG_CACH = {
    "dien_anh": ("Điện ảnh", "cinematic film look, anamorphic lens, shallow depth of field, soft dramatic lighting, rich color grading, 35mm film grain", "Photorealistic"),
    "doi_song": ("Đời sống chân thật", "authentic lifestyle footage, natural window light, candid real moment, warm inviting tones", "Photorealistic"),
    "san_pham": ("Quảng cáo sản phẩm", "premium product commercial, studio lighting, clean minimal set, crisp macro details, glossy reflections", "Stock Photo"),
    "cao_cap": ("Sang trọng cao cấp", "luxury aesthetic, golden hour glow, elegant composition, deep shadows with gold highlights, high-end", "Photorealistic"),
    "cong_nghe": ("Công nghệ, AI", "futuristic tech aesthetic, subtle neon accents, holographic interface elements, dark blue and cyan palette, sleek", "Photorealistic"),
    "tai_lieu": ("Phóng sự, tài liệu", "documentary style, handheld camera feel, real locations, natural light, journalistic realism", "Photorealistic"),
    "kinh_doanh": ("Doanh nghiệp, văn phòng", "modern corporate b-roll, bright office, confident professionals, clean glass and wood interior, polished", "Stock Photo"),
    "bds": ("Bất động sản", "architectural real estate cinematography, wide angle, aerial drone perspective, bright sky, luxurious interior", "Photorealistic"),
    "am_thuc": ("Ẩm thực", "food commercial, extreme close-up, rising steam, appetizing textures, shallow depth of field, warm light", "Photorealistic"),
    "hoat_hinh_3d": ("Hoạt hình 3D", "stylized 3D animation, Pixar-like characters, soft global illumination, vibrant friendly colors", "3D Render"),
    "minh_hoa": ("Minh hoạ phẳng", "flat vector illustration, bold simple shapes, limited palette, clean motion-graphics look", "Illustration"),
    "anime": ("Anime", "anime style, expressive characters, clean line art, vivid cel shading, dynamic composition", "Anime General"),
}
LOAI_TC = {"nhan_vat": "Nhân vật", "san_pham": "Sản phẩm", "nen": "Bối cảnh", "phong_cach": "Ảnh mẫu phong cách"}

HE_THONG = (
    "Bạn là đạo diễn B-roll cho video ngắn (TikTok, Reels), làm theo quy trình FlowKit. Đọc lời thoại có mốc giây và chọn những câu đáng minh hoạ "
    "bằng B-roll (cảnh phụ phủ lên người nói) để video hấp dẫn, dễ hiểu hơn: khi nói tới đồ vật, nơi chốn, con số, kết quả, cảm xúc, câu chuyện cụ thể. "
    "Không chọn 3 giây đầu (để người xem thấy mặt người nói) và không chọn câu kêu gọi cuối. Mỗi cảnh 2-5 giây, các cảnh cách nhau ít nhất 4 giây.\n"
    "QUY TẮC PROMPT (tiếng Anh):\n"
    "- prompt = KHUNG ĐẦU, 40-70 chữ: cỡ cảnh + góc máy + chủ thể + hành động + bối cảnh + ánh sáng. Cỡ cảnh xen kẽ giữa các cảnh "
    "(wide, medium, close-up, extreme close-up chi tiết, over-the-shoulder), không 2 cảnh liền cùng cỡ.\n"
    "- ĐỒNG BỘ: kết thúc MỌI prompt bằng CÙNG MỘT câu ánh sáng và màu (lighting signature) giống hệt nhau, hợp với chủ đề, "
    "để các cảnh trông như quay cùng một buổi.\n"
    "- Có ảnh tham chiếu thì gọi đúng: \"the person from the reference image\", \"the product from the reference image\", "
    "\"the location from the reference image\", ghi loại dùng vào \"dung\", và KHÔNG tả lại ngoại hình của họ (ảnh tham chiếu lo), "
    "chỉ thêm \"same outfit as reference\". Không ép nhân vật vào mọi cảnh: chỉ những cảnh kể về họ. Người trong cảnh là người Việt Nam nếu không có yêu cầu khác.\n"
    "- chuyen_dong = prompt Veo cho chuyển động, 40-90 chữ, chia nhịp \"0-2s: ... 2-4s: ...\" rồi \"Camera: <MỘT chuyển động máy rõ: slow push-in / orbit / "
    "dolly / tracking / handheld / static>\" rồi \"Audio: ambient sound only, no dialogue, no voice\". Cảm xúc tả bằng biểu hiện cơ thể, "
    "mỗi nhịp một hành động chính, chuyển động vật lý hợp lý, tay và sản phẩm rõ ràng.\n"
    "- Không có chữ, phụ đề, logo lạ trong hình.\n"
    "Chỉ trả JSON đúng dạng: {\"canh\": [{\"bd\": số giây, \"dai\": số giây, \"cau\": \"câu thoại gốc\", "
    "\"ten\": \"tên ngắn tiếng Việt\", \"prompt\": \"english first-frame prompt\", \"chuyen_dong\": \"0-2s: ... Camera: ... Audio: ...\", "
    "\"dung\": [\"nhan_vat\"|\"san_pham\"|\"nen\"], \"the\": [\"thẻ tiếng Việt\"]}]}"
)

# FlowKit: nhãn ảnh tham chiếu theo đúng thứ tự gửi đi, thay cho việc tả lại ngoại hình
NHAN_TC = {"nhan_vat": "the person (keep face, hair, outfit exactly)", "san_pham": "the product (keep exact shape, colors, label)",
           "nen": "the location (keep layout and lighting)", "phong_cach": "the visual style and color look only (do not copy its content)"}
AM_TAT = ("Avoid: subtitles, captions, on-screen text, watermark, extra fingers, distorted hands, warped or morphing faces, "
          "identity drift, flicker")


def nhan_tham_chieu(loai_ds: List[str]) -> str:
    """'Reference image 1 = the person ...' theo thứ tự ảnh gửi đi (rỗng nếu không có ảnh)."""
    if not loai_ds:
        return ""
    return " ".join("Reference image %d = %s." % (i + 1, NHAN_TC.get(l, "a reference")) for i, l in enumerate(loai_ds)) + \
        " Do not redesign anything shown in the reference images. "


def prompt_video_broll(prompt: str, chuyen_dong: str, co_khung: bool) -> str:
    """Prompt Veo cho B-roll: có khung đầu thì chỉ cần chuyển động; không có thì phải kèm mô tả cảnh."""
    p = (chuyen_dong or "").strip()
    if co_khung:
        p = (p or prompt) + ". Keep the same subject, faces, outfits and products exactly as in the first frame"
    else:
        p = prompt.strip().rstrip(".") + (". " + p if p else "")
    if "dialogue" not in p.lower():
        p += ". No dialogue, no voice, ambient sound only"
    return p


def lay_khoa(state_dir: Path) -> str:
    k = (os.environ.get("SNAPGEN_API_KEY") or "").strip()
    if k:
        return k
    try:
        j = json.loads((Path(state_dir) / "mcp_servers.json").read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return ""
    tim: List[str] = []

    def duyet(o: Any) -> None:
        if isinstance(o, dict):
            env = o.get("env")
            if isinstance(env, dict) and str(env.get("SNAPGEN_API_KEY") or "").strip():
                tim.append(str(env["SNAPGEN_API_KEY"]).strip())
            for v in o.values():
                duyet(v)
        elif isinstance(o, list):
            for v in o:
                duyet(v)
    duyet(j)
    k = tim[0] if tim else ""
    if k.startswith(("enc:", "plain:")):          # khoá trong Kết nối được mã hoá: giải mã trước khi gửi
        try:
            import secrets_store
            k = (secrets_store.decrypt(k) or "").strip()
        except Exception:  # noqa: BLE001
            k = ""
    return k


def _h(khoa: str) -> dict:
    return {"x-api-key": khoa, "Accept": "application/json"}


def _loi_api(r) -> str:
    try:
        d = r.json()
    except Exception:  # noqa: BLE001
        d = {"raw": (r.text or "")[:300]}
    m = ""
    if isinstance(d, dict):
        m = str(d.get("message") or d.get("error_message") or d.get("detail") or d.get("error") or "")
    if r.status_code in (401, 403):
        return "Khoá SnapGen không hợp lệ hoặc hết hạn. Vào TISA Agent > Kết nối > snapgen để dán lại API key."
    if r.status_code == 402 or "credit" in m.lower():
        return "Tài khoản SnapGen không đủ credit. Nạp thêm ở snapgen.ai rồi thử lại."
    if "MODEL_NOT_SUPPORTED" in (r.text or ""):
        return ("SnapGen không còn cho dùng model này (MODEL_NOT_SUPPORTED_BY_GOOGLE, không trừ credit). "
                "Cập nhật TISA Agent để lấy model mới; AI có thể kiểm lại bằng kiem_snapgen.py.")
    return "SnapGen báo lỗi %s: %s" % (r.status_code, (m or json.dumps(d, ensure_ascii=False))[:240])


def so_du(khoa: str) -> dict:
    import httpx
    with httpx.Client(timeout=30) as c:
        r = c.get(BASE + "/account", headers=_h(khoa))
    if r.status_code >= 400:
        raise RuntimeError(_loi_api(r))
    d = r.json() or {}
    return {"credit": (d.get("user_credit") or {}).get("available_credit"), "goi": d.get("plan_id")}


def chuan_canh(j: Any, tong: float) -> List[dict]:
    ra: List[dict] = []
    for x in (j.get("canh") if isinstance(j, dict) else None) or []:
        if not isinstance(x, dict) or not str(x.get("prompt") or "").strip():
            continue
        try:
            bd = max(0.0, min(float(x.get("bd") or 0), max(0.0, tong - 1)))
            dai = max(1.5, min(float(x.get("dai") or 3), 8.0))
        except (TypeError, ValueError):
            continue
        ra.append({"id": secrets.token_hex(3), "bd": round(bd, 2), "dai": round(min(dai, max(1.0, tong - bd)), 2),
                   "cau": str(x.get("cau") or "")[:300], "ten": str(x.get("ten") or "B-roll AI")[:60],
                   "prompt": str(x.get("prompt"))[:1200], "chuyen_dong": str(x.get("chuyen_dong") or "")[:900],
                   "dung": [d for d in (x.get("dung") or []) if d in LOAI_TC][:3],
                   "the": [str(t).strip().lower()[:40] for t in (x.get("the") or [])[:6] if str(t).strip()]})
    ra.sort(key=lambda c: c["bd"])
    gon: List[dict] = []
    for c in ra:                     # bỏ cảnh chồng nhau
        if gon and c["bd"] < gon[-1]["bd"] + gon[-1]["dai"] + 1.0:
            continue
        gon.append(c)
    return gon[:8]


def cau_hoi(loi: List[dict], tong: float, so: int, chu_de: str, phong_cach: str = "", tham_chieu: Optional[List[dict]] = None) -> str:
    dong = []
    for c in loi[:400]:
        try:
            dong.append("[%.1f-%.1f] %s" % (float(c.get("bd") or 0), float(c.get("kt") or 0), str(c.get("chu") or "")[:300]))
        except (TypeError, ValueError):
            continue
    pc = PHONG_CACH.get(phong_cach)
    them = ""
    if pc:
        them += "\nPhong cách hình ảnh mong muốn: %s (%s)." % (pc[0], pc[1])
    if tham_chieu:
        them += "\nẢnh tham chiếu đã có (dùng khi hợp):\n" + "\n".join(
            "- %s: %s%s" % (LOAI_TC.get(t.get("loai"), "Khác"), t.get("ten") or "", (" — " + t["mo_ta"]) if t.get("mo_ta") else "")
            for t in tham_chieu[:6])
    return ("Video dài %.1f giây.%s Chọn khoảng %d cảnh B-roll.%s\n\nLời thoại:\n%s"
            % (tong, (" Chủ đề: " + chu_de[:300] + ".") if chu_de else "", so, them, "\n".join(dong)))


def prompt_day_du(prompt: str, phong_cach: str, ti_le: str, loai: str) -> str:
    pc = PHONG_CACH.get(phong_cach)
    them = [pc[1]] if pc else []
    them.append("vertical 9:16 framing" if ti_le == "9:16" else ("square framing" if ti_le == "1:1" else ""))
    if loai != "anh":
        them.append("smooth natural physically plausible motion")
        if "Avoid:" not in prompt:
            them.append(AM_TAT)
    them.append("no text, no captions, no watermark")
    return (prompt.strip().rstrip(".") + ". " + ", ".join(x for x in them if x))[:1800]


def _mime(tep: Path) -> str:
    """Loại ảnh theo NỘI DUNG tệp (SnapGen trả JPEG dù tên .png; khai sai loại sẽ bị từ chối 400)."""
    try:
        with open(tep, "rb") as f:
            dau = f.read(16)
        if dau.startswith(b"\x89PNG"):
            return "image/png"
        if dau.startswith(b"\xff\xd8"):
            return "image/jpeg"
        if dau[:4] == b"RIFF" and dau[8:12] == b"WEBP":
            return "image/webp"
        if dau[:4] == b"GIF8":
            return "image/gif"
    except OSError:
        pass
    return {".png": "image/png", ".webp": "image/webp", ".gif": "image/gif"}.get(tep.suffix.lower(), "image/jpeg")


def _ten_gui(tep: Path) -> tuple:
    """(tên tệp có đuôi khớp nội dung, loại) để gửi lên máy chủ."""
    m = _mime(tep)
    duoi = {"image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif"}[m]
    return tep.stem + duoi, m


def tai_len(khoa: str, tep: Path) -> tuple:
    """Tải 1 ảnh tham chiếu lên SnapGen (miễn phí), trả (url có chữ ký, hạn dùng epoch). Link sống 7 ngày."""
    import httpx
    from datetime import datetime
    with httpx.Client(timeout=120) as c:
        r = c.post(BASE + "/uploads", headers=_h(khoa), files={"file": (_ten_gui(tep)[0], tep.read_bytes(), _ten_gui(tep)[1])})
    if r.status_code >= 400:
        raise RuntimeError(_loi_api(r))
    d = r.json() or {}
    url = str(d.get("url") or "")
    if not url.startswith("https://"):
        raise RuntimeError("SnapGen không trả link ảnh tham chiếu.")
    het = time.time() + 6 * 86400
    try:
        het = datetime.fromisoformat(str(d.get("expires_at")).replace("Z", "+00:00")).timestamp()
    except Exception:  # noqa: BLE001
        pass
    return url, het


def tao_mot(khoa: str, loai: str, prompt: str, ti_le: str, refs: Optional[List[str]] = None,
            dai: float = 0, khung_dau: str = "", phong_cach: str = "") -> str:
    """Gửi lệnh tạo tới SnapGen, trả uuid. TỐN CREDIT THẬT: chỉ gọi khi chủ máy bấm Tạo.
    anh: nano-banana-2.1, refs = ảnh tham chiếu (nhân vật, sản phẩm, bối cảnh).
    video: Veo 3.1 Lite 8 giây; khung_dau = link ảnh làm khung mở đầu (giữ đúng nhân vật/sản phẩm).
    omni: Omni 1.2 Flash, refs đưa thẳng vào cảnh (ingredient), độ dài theo cảnh 3-15 giây."""
    import httpx
    kiem_api_dinh_ky()
    duong, model, _ = MO_HINH[loai if loai in MO_HINH else "anh"]
    tl = TI_LE_SG.get(ti_le, "9:16")
    refs = [u for u in (refs or []) if str(u).startswith("https://")]
    if loai == "video":
        truong: List[tuple] = [("prompt", prompt), ("model", model), ("aspect_ratio", tl if tl in ("9:16", "16:9") else "9:16"),
                               ("resolution", "720p"), ("duration", "8")]
        if khung_dau:
            truong += [("ref_images", khung_dau), ("mode_image", "frame")]
    elif loai == "omni":
        truong = [("prompt", prompt), ("model", model), ("aspect_ratio", tl if tl in ("9:16", "16:9") else "9:16"),
                  ("resolution", "720p"), ("duration", str(int(max(3, min(15, round(dai or 5))))))]
        if refs:
            truong += [("ref_images", u) for u in refs[:3]] + [("mode_image", "ingredient")]
    else:
        st = (PHONG_CACH.get(phong_cach) or ("", "", "Photorealistic"))[2]
        truong = [("prompt", prompt), ("model", model), ("aspect_ratio", tl), ("resolution", "1K"), ("style", st)]
        truong += [("file_urls", u) for u in refs[:4]]
    with httpx.Client(timeout=120) as c:
        r = c.post(BASE + duong, headers=_h(khoa), files=[(k, (None, str(v))) for k, v in truong])
        if r.status_code == 400 and loai == "video" and "MODEL_NOT_SUPPORTED" in (r.text or ""):
            # Veo 3.1 Lite bị tạm tắt (400, không trừ credit): Omni 1.2 Flash 8 giây, giữ khung đầu (Omni nhận chế độ frame)
            truong = [x for x in truong if x[0] != "model"] + [("model", "omni-1.2-flash")]
            r = c.post(BASE + duong, headers=_h(khoa), files=[(k, (None, str(v))) for k, v in truong])
    if r.status_code >= 400:
        raise RuntimeError(_loi_api(r))
    d = r.json() or {}
    uid = str(d.get("uuid") or d.get("id") or (d.get("data") or {}).get("uuid") or "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{6,80}", uid):
        raise RuntimeError("SnapGen không trả mã lượt tạo.")
    return uid


def _link(h: dict) -> str:
    for v in h.get("generated_video") or []:
        if v.get("video_url"):
            return v["video_url"]
    for im in h.get("generated_image") or []:
        u = im.get("image_url") or im.get("file_download_url") or im.get("image_uri")
        if u:
            return u
    g = h.get("generate_result")
    return g if isinstance(g, str) and g.startswith("http") else ""


def cho_link(khoa: str, uid: str, cho_toi_da: int = 900, bao: Optional[Callable[[str], None]] = None) -> tuple:
    """Chờ SnapGen tạo xong, trả (link kết quả, bản ghi lịch sử)."""
    import httpx
    het = time.time() + cho_toi_da
    with httpx.Client(timeout=60) as c:
        while True:
            r = c.get(BASE + "/history/" + uid, headers=_h(khoa))
            if r.status_code >= 400:
                raise RuntimeError(_loi_api(r))
            h = r.json() or {}
            st = h.get("status")
            if st == 2:
                u = _link(h)
                if not u.startswith("https://"):
                    raise RuntimeError("SnapGen tạo xong nhưng không có link tải.")
                return u, h
            if st == 3:
                raise RuntimeError("SnapGen tạo lỗi: %s" % (h.get("error_message") or h.get("error_code") or "không rõ"))
            if bao and h.get("status_percentage") is not None:
                bao("%s%%" % h.get("status_percentage"))
            if time.time() > het:
                raise RuntimeError("SnapGen tạo quá lâu. Xem lại trong lịch sử SnapGen sau.")
            time.sleep(6)


def tai_ve(u: str, h: dict, dich_thu: Path) -> Path:
    import httpx
    duoi = os.path.splitext(u.split("?")[0])[1].lower()
    if duoi not in (".mp4", ".mov", ".webm", ".jpg", ".jpeg", ".png", ".webp"):
        duoi = ".mp4" if h.get("generated_video") else ".png"
    tep = dich_thu / (".ai-%s%s" % (secrets.token_hex(4), duoi))
    with httpx.Client(timeout=300, follow_redirects=True) as c:
        with c.stream("GET", u) as rr:
            if rr.status_code != 200:
                raise RuntimeError("Không tải được kết quả từ SnapGen (%s)." % rr.status_code)
            with open(tep, "wb") as out:
                for khuc in rr.iter_bytes(1024 * 1024):
                    out.write(khuc)
    if duoi in (".jpg", ".jpeg", ".png", ".webp"):
        dung = _ten_gui(tep)[0]
        if dung != tep.name:  # đuôi theo đúng nội dung ảnh
            os.replace(tep, tep.with_name(dung))
            tep = tep.with_name(dung)
    return tep


def cho_va_tai(khoa: str, uid: str, dich_thu: Path, cho_toi_da: int = 900,
               bao: Optional[Callable[[str], None]] = None) -> Path:
    u, h = cho_link(khoa, uid, cho_toi_da, bao)
    return tai_ve(u, h, dich_thu)


# ------------------------------------------------------------------ Ảnh từ ChatGPT (OpenAI gpt-image-1)
def tao_anh_openai(khoa: str, prompt: str, ti_le: str, dich_thu: Path, anh_tc: Optional[List[Path]] = None) -> Path:
    """Tạo 1 ảnh bằng OpenAI. Có ảnh tham chiếu (nhân vật, sản phẩm) thì dùng /images/edits để giữ đúng người, đúng vật."""
    import base64 as _b64
    import httpx
    co = {"9:16": "1024x1536", "4:5": "1024x1536", "16:9": "1536x1024"}.get(ti_le, "1024x1024")
    h = {"Authorization": "Bearer " + khoa}
    with httpx.Client(timeout=300) as c:
        if anh_tc:
            files = [("image[]", (_ten_gui(p)[0], p.read_bytes(), _ten_gui(p)[1])) for p in anh_tc[:4]]
            r = c.post("https://api.openai.com/v1/images/edits", headers=h, files=files,
                       data={"model": "gpt-image-1", "prompt": prompt, "size": co, "n": "1"})
        else:
            r = c.post("https://api.openai.com/v1/images/generations", headers=h,
                       json={"model": "gpt-image-1", "prompt": prompt, "size": co, "n": 1})
    if r.status_code >= 400:
        try:
            msg = (r.json().get("error") or {}).get("message") or r.text
        except Exception:  # noqa: BLE001
            msg = r.text
        raise RuntimeError("OpenAI báo lỗi %d: %s" % (r.status_code, str(msg)[:200]))
    d = (r.json().get("data") or [{}])[0]
    tep = dich_thu / (".ai-%s.png" % secrets.token_hex(4))
    if d.get("b64_json"):
        tep.write_bytes(_b64.b64decode(d["b64_json"]))
    elif d.get("url"):
        return tai_ve(d["url"], {}, dich_thu)
    else:
        raise RuntimeError("OpenAI không trả ảnh.")
    return tep


# ------------------------------------------------------------------ Tìm ảnh trên mạng (Openverse: ảnh bản quyền mở, không cần khoá)
def tim_anh_mang(tu_khoa: str, ti_le: str = "", so: int = 18, thuong_mai: bool = True) -> List[dict]:
    import httpx
    q = re.sub(r"\s+", " ", str(tu_khoa or "")).strip()[:120]
    if not q:
        return []
    p = {"q": q, "page_size": max(4, min(40, so)), "mature": "false"}
    if thuong_mai:
        p["license_type"] = "commercial"
    if ti_le in ("9:16", "4:5"):
        p["aspect_ratio"] = "tall"
    elif ti_le == "16:9":
        p["aspect_ratio"] = "wide"
    with httpx.Client(timeout=30, headers={"User-Agent": "TISA-Video/1.0"}) as c:
        r = c.get("https://api.openverse.org/v1/images/", params=p)
    if r.status_code >= 400:
        raise RuntimeError("Không tìm được ảnh (Openverse %d)." % r.status_code)
    ra = []
    for x in (r.json().get("results") or [])[:so]:
        if not x.get("url"):
            continue
        ra.append({"id": str(x.get("id") or "")[:60], "url": x["url"], "nho": x.get("thumbnail") or x["url"],
                   "ten": str(x.get("title") or "")[:120], "tac_gia": str(x.get("creator") or "")[:80],
                   "quyen": ("%s %s" % (x.get("license") or "", x.get("license_version") or "")).strip().upper()[:30],
                   "nguon": str(x.get("foreign_landing_url") or "")[:300], "w": x.get("width") or 0, "h": x.get("height") or 0})
    return ra


def tai_anh_mang(url: str, dich_thu: Path) -> Path:
    import httpx
    if not re.match(r"^https?://", url or ""):
        raise ValueError("Link ảnh không hợp lệ.")
    duoi = os.path.splitext(url.split("?")[0])[1].lower()
    if duoi not in (".jpg", ".jpeg", ".png", ".webp"):
        duoi = ".jpg"
    tep = dich_thu / (".web-%s%s" % (secrets.token_hex(4), duoi))
    n = 0
    with httpx.Client(timeout=60, follow_redirects=True, headers={"User-Agent": "TISA-Video/1.0"}) as c:
        with c.stream("GET", url) as rr:
            if rr.status_code != 200 or not str(rr.headers.get("content-type", "")).startswith("image/"):
                raise RuntimeError("Không tải được ảnh này (%s)." % rr.status_code)
            with open(tep, "wb") as out:
                for khuc in rr.iter_bytes(256 * 1024):
                    n += len(khuc)
                    if n > 25 * 1024 ** 2:
                        raise RuntimeError("Ảnh quá lớn.")
                    out.write(khuc)
    return tep
