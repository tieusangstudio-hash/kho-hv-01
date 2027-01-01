#!/usr/bin/env python3
"""Gọi HeyGen API v3: liệt kê avatar/giọng, tạo video avatar từ kịch bản, theo dõi trạng thái, tải MP4 (+ phụ đề .srt) về.

Nguồn tài liệu chính thức (đối chiếu ngày 10/12/2026):
  - Create video ............ https://developers.heygen.com/docs/reference/create-video          (POST /v3/videos)
  - Get video ............... https://developers.heygen.com/reference/get-video                   (GET /v3/videos/{video_id})
  - List avatar looks ....... https://developers.heygen.com/reference/list-avatar-looks           (GET /v3/avatars/looks)
  - Get avatar look ......... https://developers.heygen.com/reference/get-avatar-look             (GET /v3/avatars/looks/{look_id})
  - Voices overview ......... https://developers.heygen.com/docs/voices/overview                  (GET /v3/models/audio/voices)
  - Generate avatar video ... https://developers.heygen.com/generate-avatar-video                 (quy trình Digital Twin, engine)
  - Voice in avatar videos .. https://developers.heygen.com/docs/voice-in-avatar-videos           (voice_settings)
  - Photo to Avatar ......... https://developers.heygen.com/docs/avatar-from-photo                (POST /v3/avatars, type "photo")
  - Image to Video .......... https://developers.heygen.com/docs/image-to-video                   (POST /v3/videos, type "image")
  - Upload assets ........... https://developers.heygen.com/docs/upload-assets                    (POST /v3/assets)
Tóm tắt: máy chủ https://api.heygen.com, khóa gửi ở header x-api-key. Tạo video: type "avatar", avatar_id (= id của look),
script, voice_id, voice_settings.speed 0.5–1.5, engine.type (heygen-avatar-6 | heygen-avatar-6-turbo | avatar_v | avatar_iv | avatar_iii,
bỏ trống = avatar_iv), aspect_ratio "9:16"/"16:9", resolution "720p"/"1080p"/"4k" (Avatar 6 nhận thêm "2k"),
caption {"file_format": "srt"} (phụ đề rời), output_format "mp4"/"webm" (webm = nền trong suốt). Trả data.video_id.
Trạng thái: pending → processing → completed | failed. Xong có video_url (không chữ), subtitle_url, thumbnail_url, duration.
Link tải có hạn: tải ngay, hết hạn thì gọi lại trạng thái để lấy link mới.

ĐÚNG AVATAR NGƯỜI DÙNG CHỌN (sửa ngày 30/12/2026): quay clip để nhân bản thì HeyGen tự lập thêm một look HÌNH trùng tên với look VIDEO
trong cùng nhân vật, nên chọn theo tên rất dễ lấy nhầm. Vì vậy script này:
  - đánh số avatar, ghi rõ HÌNH hay VIDEO, ghép ảnh thật thành bảng chọn (lệnh avatar --bang);
  - bắt ghi --kieu đúng thứ người dùng chọn, lệch là DỪNG, không bao giờ tự đổi sang avatar khác;
  - lần chạy thử ghi avatar-da-chon.json + .jpg; lần --dong-y phải đúng avatar đó mới tạo;
  - dùng thẳng được tấm hình người dùng gửi (--anh), không cần có avatar trước.

TỐN CREDIT / GHI VÀO TÀI KHOẢN: chỉ `tao` và `tao-avatar` khi có --dong-y. Các lệnh khác chỉ đọc, không tốn credit.
Khóa: biến môi trường HEYGEN_API_KEY. Không in, không ghi khóa ra đâu.

Cách dùng:
  python heygen_v3.py --thu                                   # thử khóa: gọi 2 endpoint liệt kê, không tốn credit
  python heygen_v3.py avatar --cua-toi --bang DU_AN/chon-avatar            # bảng ảnh đánh số (mọi avatar của tài khoản)
  python heygen_v3.py avatar --cua-toi --kieu hinh --bang DU_AN/chon-hinh  # chỉ các tấm HÌNH, hình số 1, 2, 3…
  python heygen_v3.py giong --tieng vi                        # giọng tiếng Việt có sẵn
  python heygen_v3.py giong --cua-toi                         # giọng nhân bản của tài khoản
  python heygen_v3.py tao --bang DU_AN/chon-hinh.json --so-chon 1 --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --ra DU_AN/nguon
  python heygen_v3.py tao --avatar LOOK_ID --kieu hinh --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --ra DU_AN/nguon
  python heygen_v3.py tao --anh DU_AN/hinh-1.jpg --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --ra DU_AN/nguon   # đúng tấm hình được gửi
        # ↑ chưa có --dong-y: in cấu hình + số phút, lưu ảnh avatar sẽ dùng để gửi người dùng xem
  python heygen_v3.py tao ... (y hệt lệnh trên) --dong-y      # SAU KHI DUYỆT: tạo, chờ xong, tải mp4 + srt, ghép ảnh đối chiếu
  python heygen_v3.py tao-avatar --anh hinh-1.jpg --ten "Tên" --dong-y     # lưu tấm hình thành avatar trong tài khoản để dùng nhiều lần
  python heygen_v3.py trang-thai --video-id VIDEO_ID
  python heygen_v3.py tai --video-id VIDEO_ID --ra DU_AN/nguon
"""
import argparse
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import uuid

BASE = "https://api.heygen.com"
UA = "TISA-Dao-Dien-Video/1.0 (+heygen)"
DOI = {  # tên gõ tắt -> engine.type
    "6": "heygen-avatar-6", "6-turbo": "heygen-avatar-6-turbo", "turbo": "heygen-avatar-6-turbo",
    "v": "avatar_v", "5": "avatar_v", "iv": "avatar_iv", "4": "avatar_iv", "iii": "avatar_iii", "3": "avatar_iii",
}
THU_TU_DOI = ["heygen-avatar-6", "avatar_v", "avatar_iv", "heygen-avatar-6-turbo", "avatar_iii"]
TEN_DOI = {"heygen-avatar-6": "Avatar 6", "heygen-avatar-6-turbo": "Avatar 6 Turbo", "avatar_v": "Avatar V",
           "avatar_iv": "Avatar IV", "avatar_iii": "Avatar III"}
KIEU = {"photo_avatar": "hinh", "digital_twin": "video", "studio_avatar": "co-san"}  # avatar_type của HeyGen -> chữ người dùng nói
LOAI_CUA_KIEU = {v: k for k, v in KIEU.items()}
NHAN_KIEU = {"hinh": "HÌNH", "video": "VIDEO", "co-san": "CÓ SẴN"}
NGHIA_KIEU = {"hinh": "tạo từ một tấm ảnh", "video": "nhân bản từ clip quay", "co-san": "người mẫu của HeyGen"}
AM_TIET_MOI_PHUT = 190  # tốc độ đọc tiếng Việt trung bình ở tốc độ 1.0 (âm tiết/phút), để ước số phút


class DinhDang(argparse.RawDescriptionHelpFormatter):
    def add_usage(self, usage, actions, groups, prefix=None):
        return super().add_usage(usage, actions, groups, prefix or "Cách gọi: ")


def lay_khoa(bat_buoc=True):
    k = (os.environ.get("HEYGEN_API_KEY") or "").strip()
    if not k and bat_buoc:
        print("CHƯA CÓ KHÓA HeyGen (HEYGEN_API_KEY). Không gọi HeyGen.")
        print("  • Lấy khóa: đăng nhập app.heygen.com → Settings (Cài đặt) → mục API → tạo/copy API key.")
        print("    (Gói tài khoản cần có quyền dùng API; xem ở trang API của HeyGen.)")
        print("  • Dán vào máy (thay DAN_KHOA_VAO_DAY):")
        print("      Mac/Linux : echo 'export HEYGEN_API_KEY=\"DAN_KHOA_VAO_DAY\"' >> ~/.zshrc && source ~/.zshrc")
        print("      Windows   : setx HEYGEN_API_KEY \"DAN_KHOA_VAO_DAY\"   (rồi mở lại cửa sổ dòng lệnh)")
        print("  • Chưa có khóa: làm Cách 1 trong references/heygen.md (tự tạo trên web HeyGen rồi gửi video vào).")
        sys.exit(2)
    return k


def goi(khoa, pt, duong, tham_so=None, than=None, them_header=None, timeout=60, tho=None):
    url = BASE + duong + (("?" + urllib.parse.urlencode({k: v for k, v in tham_so.items() if v not in (None, "")})) if tham_so else "")
    h = {"x-api-key": khoa, "Accept": "application/json", "User-Agent": UA}
    du_lieu = None
    if than is not None:
        du_lieu = json.dumps(than).encode("utf-8")
        h["Content-Type"] = "application/json"
    elif tho is not None:  # gửi tệp (multipart), Content-Type nằm trong them_header
        du_lieu = tho
    h.update(them_header or {})
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=du_lieu, headers=h, method=pt), timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        noi = e.read().decode("utf-8", "replace")
        m = ""
        try:
            j = json.loads(noi)
            er = j.get("error") if isinstance(j, dict) else None
            m = (er.get("message") if isinstance(er, dict) else er) or j.get("message") or j.get("detail") or ""
        except Exception:
            m = noi[:200]
        if e.code == 401:
            raise RuntimeError("Khóa HeyGen không đúng hoặc hết hạn. Lấy lại khóa ở app.heygen.com → Settings → API.")
        if e.code == 402 or "credit" in str(m).lower() or "quota" in str(m).lower():
            raise RuntimeError("Tài khoản HeyGen không đủ credit/hạn mức: %s" % str(m)[:200])
        if e.code == 429:
            raise RuntimeError("HeyGen báo gọi quá nhanh. Chờ %s giây rồi thử lại." % (e.headers.get("Retry-After") or "30"))
        if e.code == 409:
            raise RuntimeError("HeyGen báo tài nguyên chưa sẵn sàng hoặc yêu cầu đang chạy: %s" % str(m)[:200])
        raise RuntimeError("HeyGen báo lỗi %s: %s" % (e.code, str(m)[:300]))
    except urllib.error.URLError:
        raise RuntimeError("Không kết nối được HeyGen (kiểm tra mạng).")


def lay_data(d):
    return d.get("data", d) if isinstance(d, dict) else d


def ds_tu(d, *khoa_phu):
    """Lấy danh sách từ phản hồi (data là mảng, hoặc data.voices / voices …)."""
    x = lay_data(d)
    if isinstance(x, list):
        return x
    if isinstance(x, dict):
        for k in khoa_phu + ("items", "list"):
            if isinstance(x.get(k), list):
                return x[k]
    return []


def trang_sau(d):
    """next_token của trang kế (nếu has_more), nằm ở gốc hoặc trong data."""
    if not isinstance(d, dict):
        return None
    for x in (d, d.get("data") if isinstance(d.get("data"), dict) else {}):
        if x.get("next_token") and x.get("has_more", True):
            return x["next_token"]
    return None


# ---------------------------------------------------------------- đọc (miễn phí)
def ds_look(khoa, loai=None, cua_toi=False, cua_heygen=False, so=20, nhom=None):
    ra, tk = [], None
    while len(ra) < so:
        d = goi(khoa, "GET", "/v3/avatars/looks", {"avatar_type": loai, "ownership": "private" if cua_toi else ("public" if cua_heygen else None),
                                                   "group_id": nhom, "limit": min(50, so - len(ra)), "token": tk})
        ra += ds_tu(d)
        tk = trang_sau(d)
        if not tk:
            break
    return ra[:so]


def mot_look(khoa, look_id):
    return lay_data(goi(khoa, "GET", "/v3/avatars/looks/" + urllib.parse.quote(look_id)))


def ds_giong(khoa, tieng=None, gioi=None, cua_toi=False, tim=None, so=20):
    ra, tk = [], None
    while len(ra) < so:
        ts = {"type": "private" if cua_toi else "public", "limit": min(50, so - len(ra)), "token": tk}
        if not cua_toi:  # bộ lọc chỉ áp dụng cho giọng có sẵn (public); private + lọc sẽ bị 400
            ts.update({"language": tieng, "gender": gioi, "query": tim})
        d = goi(khoa, "GET", "/v3/models/audio/voices", ts)
        ra += ds_tu(d, "voices")
        tk = trang_sau(d)
        if not tk:
            break
    return ra[:so]


def kieu_cua(look):
    return KIEU.get((look or {}).get("avatar_type"), "?")


def nhan(look):
    k = kieu_cua(look)
    return "%s (%s)" % (NHAN_KIEU[k], NGHIA_KIEU[k]) if k in NHAN_KIEU else "loại %s" % ((look or {}).get("avatar_type") or "?")


def bo_dau(s):
    s = unicodedata.normalize("NFD", (s or "").lower().replace("đ", "d"))
    return " ".join("".join(c for c in s if unicodedata.category(c) != "Mn").split())


def ten_nhom(khoa):
    """group_id -> tên nhân vật. Chỉ để hiện cho dễ nhận, lỗi thì bỏ qua."""
    ra, tk = {}, None
    try:
        for _ in range(10):
            d = goi(khoa, "GET", "/v3/avatars", {"ownership": "private", "limit": 50, "token": tk})
            ra.update({x.get("id"): (x.get("name") or "").strip() for x in ds_tu(d)})
            tk = trang_sau(d)
            if not tk:
                break
    except RuntimeError:
        pass
    return ra


def danh_so(ds, nhom=None):
    """Xếp các look cùng nhân vật cạnh nhau (giữ thứ tự HeyGen trả về) rồi đánh số 1, 2, 3…"""
    thu_tu = {}
    for x in ds:
        thu_tu.setdefault(x.get("group_id") or x.get("id"), len(thu_tu))
    ds = sorted(ds, key=lambda x: thu_tu[x.get("group_id") or x.get("id")])
    dem = {}
    for i, x in enumerate(ds, 1):
        x["so"], x["nhan_vat"] = i, (nhom or {}).get(x.get("group_id")) or ""
        x["_khoa"] = (x.get("group_id") or x.get("id"), kieu_cua(x))
        dem[x["_khoa"]] = x["thu"] = dem.get(x["_khoa"], 0) + 1
    for x in ds:
        x["tong"] = dem[x.pop("_khoa")]
    return ds


def thu_trong_nhan_vat(x):
    """Người dùng hay nói "hình số 1 của Lan": số đó đếm trong nhân vật Lan, khác số lớn trên bảng."""
    k = {"hinh": "hình", "video": "video"}.get(kieu_cua(x))
    return "%s thứ %d/%d của %s" % (k, x["thu"], x["tong"], x["nhan_vat"]) if k and x.get("nhan_vat") and x.get("thu") else ""


def trung_ten(ds):
    """Tên vừa là HÌNH vừa là VIDEO: chọn theo tên là lấy nhầm."""
    d = {}
    for x in ds:
        d.setdefault(bo_dau(x.get("name")), set()).add(kieu_cua(x))
    return sorted({(x.get("name") or "").strip() for x in ds if len(d[bo_dau(x.get("name"))]) > 1})


def in_look(ds):
    if not ds:
        print("(không có avatar nào)")
        return
    for x in ds:
        doi = ", ".join(TEN_DOI.get(e, e) for e in (x.get("supported_api_engines") or [])) or "?"
        print("%s %s · %s%s\n  id: %s · %s%s\n  đời hỗ trợ: %s%s" % (
            ("Số %d ·" % x["so"]) if x.get("so") else "•", nhan(x), (x.get("name") or "(không tên)").strip(),
            (" · " + (thu_trong_nhan_vat(x) or "nhân vật: " + x["nhan_vat"])) if x.get("nhan_vat") else "", x.get("id"), x.get("gender") or "giới tính ?",
            (" · khung " + x["preferred_orientation"]) if x.get("preferred_orientation") else "", doi,
            ("\n  giọng mặc định: %s" % x["default_voice_id"]) if x.get("default_voice_id") else ""))
        if x.get("status") and x.get("status") != "completed":
            print("  trạng thái: %s %s" % (x["status"], x.get("error") or ""))
    tt = trung_ten(ds)
    if tt:
        print("\n⚠️ Trùng tên, vừa có HÌNH vừa có VIDEO: %s.\n   Hỏi và chọn theo SỐ hoặc id, không chọn theo tên." % ", ".join('"%s"' % t for t in tt[:12]))


# ---------------------------------------------------------------- ảnh: bảng chọn, ảnh đã chọn, ảnh đối chiếu
def tai_anh(url):
    """Tải ảnh xem trước (miễn phí). Hỏng thì trả None, không làm hỏng việc chính."""
    if not url:
        return None
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=40) as r:
            return r.read()
    except Exception:
        return None


def pil():
    try:
        from PIL import Image, ImageDraw, ImageFont, ImageOps
        return Image, ImageDraw, ImageFont, ImageOps
    except ImportError:
        return None


def phong(co):
    ImageFont = pil()[2]
    try:
        return ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "fonts", "BeVietnamPro-Bold.ttf"), co)
    except OSError:
        return ImageFont.load_default()


def cat_chu(d, chu, f, rong):
    chu = " ".join((chu or "").split())
    if d.textlength(chu, font=f) <= rong:
        return chu
    while chu and d.textlength(chu + "…", font=f) > rong:
        chu = chu[:-1]
    return chu + "…"


def ghi_bang(ds, goc):
    """Bảng chọn: <goc>.json (số -> id, script đọc lại bằng --so-chon) và <goc>.jpg, <goc>-2.jpg… (ảnh thật có số để gửi người dùng)."""
    goc = os.path.abspath(os.path.expanduser(re.sub(r"\.(json|jpe?g|png)$", "", goc)))
    os.makedirs(os.path.dirname(goc), exist_ok=True)
    with open(goc + ".json", "w", encoding="utf-8") as f:
        json.dump({"luc": time.strftime("%Y-%m-%d %H:%M"), "avatar": [
            {"so": x["so"], "id": x.get("id"), "ten": (x.get("name") or "").strip(), "kieu": kieu_cua(x), "nhan_vat": x["nhan_vat"], "thu_trong_nhan_vat": x["thu"],
             "nhom": x.get("group_id"), "giong_mac_dinh": x.get("default_voice_id")} for x in ds]}, f, ensure_ascii=False, indent=1)
    print("\nBảng số: %s.json" % goc)
    if not pil():
        print("! Máy thiếu Pillow nên chưa ghép được ảnh. Chạy bằng Python của bộ cài (~/.tisa-dao-dien/venv).")
        return []
    Image, ImageDraw, _, ImageOps = pil()
    cot, moi_trang, rong, cao, le, chan = 4, 12, 300, 400, 24, 96
    ra = []
    for t in range(0, len(ds), moi_trang):
        trang = ds[t:t + moi_trang]
        hang = (len(trang) + cot - 1) // cot
        im = Image.new("RGB", (le + cot * (rong + le), le + hang * (cao + chan + le)), "#F4F5F7")
        d = ImageDraw.Draw(im)
        for i, x in enumerate(trang):
            px, py = le + (i % cot) * (rong + le), le + (i // cot) * (cao + chan + le)
            d.rectangle([px, py, px + rong, py + cao + chan], fill="white")
            b = tai_anh(x.get("preview_image_url"))
            try:
                im.paste(ImageOps.fit(Image.open(io.BytesIO(b)).convert("RGB"), (rong, cao), centering=(0.5, 0.25)), (px, py))
            except Exception:
                d.rectangle([px, py, px + rong, py + cao], fill="#D9DDE3")
                d.text((px + 20, py + cao // 2), "Không tải được ảnh", font=phong(22), fill="#444444")
            mau = {"hinh": "#0B6E4F", "video": "#B42318"}.get(kieu_cua(x), "#3B4252")
            f = phong(46)
            so = str(x["so"])
            w = max(70, int(d.textlength(so, font=f)) + 34)
            d.rectangle([px, py, px + w, py + 68], fill=mau, outline="white", width=4)
            d.text((px + w / 2, py + 34), so, font=f, fill="white", anchor="mm")
            d.text((px + 14, py + cao + 10), NHAN_KIEU.get(kieu_cua(x), "?"), font=phong(24), fill=mau)
            d.text((px + 14, py + cao + 44), cat_chu(d, x.get("name"), phong(20), rong - 28), font=phong(20), fill="#1F2430")
            nho = thu_trong_nhan_vat(x)
            if nho:
                d.text((px + 14, py + cao + 70), cat_chu(d, nho[0].upper() + nho[1:], phong(16), rong - 28), font=phong(16), fill="#5B6472")
        p = goc + ("" if t == 0 else "-%d" % (t // moi_trang + 1)) + ".jpg"
        im.save(p, quality=88)
        ra.append(p)
        print("Ảnh bảng chọn: %s" % p)
    print("GỬI (các) ảnh này cho người dùng, hỏi: \"Anh/chị dùng số mấy?\" Trả lời số mấy thì chạy tao --bang \"%s.json\" --so-chon SỐ." % goc)
    return ra


def doc_anh(duong):
    """Đọc tấm hình người dùng gửi, trả (bytes, 'jpg'|'png') đúng thứ HeyGen nhận (PNG/JPEG, tối đa 32 MB). Không cắt, không sửa nội dung ảnh."""
    duong = os.path.abspath(os.path.expanduser(duong))
    if not os.path.isfile(duong):
        raise SystemExit("Không thấy tấm hình: %s\nHỏi lại người dùng, KHÔNG thay bằng hình hay avatar khác." % duong)
    b = open(duong, "rb").read()
    if b[4:12] in (b"ftypheic", b"ftypheix", b"ftypmif1", b"ftypheim", b"ftyphevc"):  # ảnh iPhone
        if not shutil.which("sips"):
            raise SystemExit("Ảnh HEIC của iPhone: nhờ người dùng gửi lại bản JPG (HeyGen chỉ nhận PNG, JPG).")
        tam = os.path.join(os.path.dirname(duong), ".tam-%s.jpg" % uuid.uuid4().hex[:8])
        subprocess.run(["sips", "-s", "format", "jpeg", duong, "--out", tam], capture_output=True)
        if not os.path.isfile(tam):
            raise SystemExit("Không đổi được ảnh HEIC sang JPG. Nhờ người dùng gửi lại bản JPG.")
        b = open(tam, "rb").read()
        os.remove(tam)
    loai = "png" if b[:8] == b"\x89PNG\r\n\x1a\n" else ("jpg" if b[:3] == b"\xff\xd8\xff" else None)
    xoay = False
    if pil():
        Image, _, _, ImageOps = pil()
        try:
            im = Image.open(io.BytesIO(b))
            xoay = (im.getexif() or {}).get(274, 1) != 1
            if not loai or xoay or len(b) > 31 * 1024 * 1024:
                im = ImageOps.exif_transpose(im).convert("RGB")
                im.thumbnail((4096, 4096))
                o = io.BytesIO()
                im.save(o, "JPEG", quality=95)
                b, loai = o.getvalue(), "jpg"
        except Exception:
            loai = None
    if not loai:
        raise SystemExit("Không đọc được tấm hình %s. Nhờ người dùng gửi lại bản JPG hoặc PNG." % os.path.basename(duong))
    if len(b) > 32 * 1024 * 1024:
        raise SystemExit("Tấm hình nặng hơn 32 MB, HeyGen không nhận. Nhờ người dùng gửi bản nhẹ hơn.")
    return b, loai


def tai_len(khoa, b, loai):
    """Tải ảnh lên kho của HeyGen (POST /v3/assets), trả asset_id."""
    ranh = "tisa" + uuid.uuid4().hex
    than = (("--%s\r\nContent-Disposition: form-data; name=\"file\"; filename=\"anh.%s\"\r\nContent-Type: image/%s\r\n\r\n"
             % (ranh, loai, "png" if loai == "png" else "jpeg")).encode() + b + ("\r\n--%s--\r\n" % ranh).encode())
    d = lay_data(goi(khoa, "POST", "/v3/assets", tho=than, them_header={"Content-Type": "multipart/form-data; boundary=" + ranh}, timeout=300))
    if not d.get("asset_id"):
        raise RuntimeError("HeyGen không trả asset_id khi tải ảnh lên.")
    return d["asset_id"]


def luu_jpg(b, dich):
    """Lưu ảnh thành .jpg để gửi người dùng xem (ảnh xem trước của HeyGen là webp)."""
    if not b:
        return None
    try:
        if pil():
            pil()[0].open(io.BytesIO(b)).convert("RGB").save(dich, quality=92)
        else:
            with open(dich, "wb") as f:
                f.write(b)
        return dich
    except Exception:
        return None


def doi_chieu(video, anh, dich):
    """Ghép avatar đã chọn (trái) với khung thật của video về (phải) để nhìn là biết đúng người, đúng tấm hình chưa."""
    if not (pil() and anh and os.path.isfile(anh)):
        return None
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import chung
        tam = dich + ".png"
        subprocess.run([chung.ffmpeg(), "-v", "error", "-y", "-ss", "0.5", "-i", video, "-frames:v", "1", tam], capture_output=True, timeout=120)
        Image, ImageDraw, _, ImageOps = pil()
        im = Image.new("RGB", (1240, 960), "#F4F5F7")
        d = ImageDraw.Draw(im)
        for i, (chu, p) in enumerate((("Avatar đã chọn", anh), ("Video HeyGen vừa về", tam))):
            a = ImageOps.contain(Image.open(p).convert("RGB"), (580, 860))
            im.paste(a, (20 + i * 610 + (580 - a.width) // 2, 80))
            d.text((20 + i * 610 + 290, 40), chu, font=phong(30), fill="#1F2430", anchor="mm")
        im.save(dich, quality=90)
        os.remove(tam)
        return dich
    except Exception:
        return None


def in_giong(ds):
    if not ds:
        print("(không có giọng nào)")
        return
    for x in ds:
        print("• %s · %s · %s%s\n  voice_id: %s%s" % (
            x.get("name") or "(không tên)", x.get("language") or "?", x.get("gender") or "?",
            (" · " + x["locale"]) if x.get("locale") else "", x.get("voice_id") or x.get("id"),
            ("\n  nghe thử: %s" % x["preview_audio_url"]) if x.get("preview_audio_url") else ""))


def viec_thu(khoa):
    print("THỬ KHÓA HeyGen (chỉ đọc, không tốn credit)")
    try:
        l = ds_look(khoa, cua_toi=True, so=5)
        print("✓ Gọi được danh sách avatar (GET /v3/avatars/looks): %d avatar của tài khoản (xem tối đa 5)." % len(l))
        in_look(danh_so(l))
        g = ds_giong(khoa, tieng="vi", so=5)
        print("\n✓ Gọi được danh sách giọng (GET /v3/models/audio/voices): %d giọng tiếng Việt (xem tối đa 5)." % len(g))
        in_giong(g)
    except RuntimeError as e:
        raise SystemExit("✗ " + str(e))
    print("\nKhóa dùng được.")


# ---------------------------------------------------------------- tạo (tốn credit)
def dem_am_tiet(chu):
    return len(re.findall(r"\w+", chu, flags=re.UNICODE))


def chon_doi(look, muon):
    """Chọn engine: người dùng chỉ định thì kiểm có hỗ trợ không; không thì chọn đời tốt nhất avatar hỗ trợ."""
    ho_tro = list((look or {}).get("supported_api_engines") or [])
    if muon:
        e = DOI.get(muon.lower(), muon)
        if ho_tro and e not in ho_tro:
            raise SystemExit("Avatar này không hỗ trợ %s. Hỗ trợ: %s\nDùng đời khác cho ĐÚNG avatar này, không đổi sang avatar khác."
                             % (TEN_DOI.get(e, e), ", ".join(TEN_DOI.get(x, x) for x in ho_tro)))
        return e
    if not ho_tro:
        return None  # để HeyGen tự dùng mặc định
    thu_tu = ["avatar_iv", "heygen-avatar-6"] + THU_TU_DOI if kieu_cua(look) == "hinh" else THU_TU_DOI
    for e in thu_tu:
        if e in ho_tro:
            return e
    return ho_tro[0]


def goi_y_cung_nhan_vat(khoa, look, kieu):
    """Người dùng chọn HÌNH mà id là VIDEO (hoặc ngược lại): liệt kê các look đúng loại của cùng nhân vật để hỏi lại."""
    try:
        ds = [x for x in ds_look(khoa, LOAI_CUA_KIEU[kieu], nhom=look.get("group_id"), so=50) if kieu_cua(x) == kieu] if look.get("group_id") else []
    except RuntimeError:
        ds = []
    if not ds:
        return "Nhân vật này chưa có look %s nào. Người dùng có sẵn tấm hình thì dùng --anh TẤM_HÌNH." % NHAN_KIEU[kieu]
    return "Look %s của cùng nhân vật:\n%s\nĐưa người dùng xem rồi chọn đúng tấm, không tự đoán." % (
        NHAN_KIEU[kieu], "\n".join("  • %s · id: %s" % ((x.get("name") or "").strip(), x.get("id")) for x in ds))


def chon_nguon(a, khoa):
    """Xác định ĐÚNG MỘT nguồn hình theo lựa chọn của người dùng. Lệch, thiếu, không đọc được là dừng; không bao giờ tự thay."""
    if sum(bool(x) for x in (a.avatar, a.so_chon, a.anh)) != 1:
        raise SystemExit("Chọn đúng một cách: --anh TẤM_HÌNH (hình người dùng gửi) · --bang BẢNG.json --so-chon SỐ · --avatar LOOK_ID --kieu hinh|video|co-san")
    if a.anh:
        if a.kieu and a.kieu != "hinh":
            raise SystemExit("--anh là HÌNH, không đi với --kieu %s." % a.kieu)
        b, loai = doc_anh(a.anh)
        return {"cach": "anh", "kieu": "hinh", "ma": hashlib.sha256(b).hexdigest(), "ten": os.path.basename(a.anh), "so": None,
                "look": None, "byte": b, "duoi": loai}
    kieu, so, ma = a.kieu, None, a.avatar
    if a.so_chon:
        if not a.bang:
            raise SystemExit("--so-chon cần --bang BẢNG.json (tạo bằng: avatar --cua-toi --bang DU_AN/chon-avatar).")
        with open(re.sub(r"\.jpe?g$", ".json", os.path.expanduser(a.bang)), encoding="utf-8") as f:
            ds = json.load(f)["avatar"]
        dong = [x for x in ds if x["so"] == a.so_chon]
        if not dong:
            raise SystemExit("Bảng chỉ có số 1 đến %d, không có số %d. Hỏi lại người dùng." % (len(ds), a.so_chon))
        if kieu and kieu != dong[0]["kieu"]:
            raise SystemExit("Số %d trong bảng là %s, người dùng lại chọn %s. Hỏi lại người dùng." % (a.so_chon, NHAN_KIEU.get(dong[0]["kieu"]), NHAN_KIEU[kieu]))
        so, ma, kieu = a.so_chon, dong[0]["id"], dong[0]["kieu"]
    if not kieu:
        raise SystemExit("Thiếu --kieu. Ghi đúng thứ người dùng đã chọn: hinh (tấm ảnh) · video (bản nhân bản từ clip quay) · co-san (người mẫu HeyGen).")
    if not khoa:
        return {"cach": "look", "kieu": kieu, "ma": ma, "ten": ma, "so": so, "look": None}
    try:
        look = mot_look(khoa, ma)
    except RuntimeError as e:
        raise SystemExit("Không đọc được avatar %s (%s).\nDỪNG và báo người dùng. KHÔNG tự lấy avatar khác." % (ma, e))
    if kieu_cua(look) != kieu:
        raise SystemExit("SAI AVATAR: người dùng chọn %s, còn \"%s\" (%s) là %s.\n%s" % (
            NHAN_KIEU[kieu], (look.get("name") or "").strip(), ma, nhan(look), goi_y_cung_nhan_vat(khoa, look, kieu)))
    if look.get("status") not in (None, "completed"):
        raise SystemExit("Avatar \"%s\" chưa dùng được (trạng thái: %s). Báo người dùng chờ hoặc xử lý, KHÔNG tự lấy avatar khác." % (look.get("name"), look["status"]))
    return {"cach": "look", "kieu": kieu, "ma": look.get("id") or ma, "ten": (look.get("name") or "").strip(), "so": so, "look": look}


def ta_nguon(n):
    return "%s%s · %s" % (("số %d · " % n["so"]) if n.get("so") else "", "TẤM HÌNH người dùng gửi" if n["cach"] == "anh"
                          else "%s (%s)" % (NHAN_KIEU.get(n["kieu"], "?"), NGHIA_KIEU.get(n["kieu"], "?")), n["ten"])


def chot(n, ra):
    """Lần chạy thử: ghi lại avatar sẽ dùng (json + ảnh) để người dùng nhìn và duyệt."""
    tep = os.path.join(ra, "avatar-da-chon.json")
    cu = doc_chot(ra)
    if cu and cu.get("ma") != n["ma"]:
        print("  ĐỔI AVATAR so với lần trước: %s → %s" % (cu.get("ta"), ta_nguon(n)))
    anh = luu_jpg(n.get("byte") or tai_anh((n.get("look") or {}).get("preview_image_url")), os.path.join(ra, "avatar-da-chon.jpg"))
    with open(tep, "w", encoding="utf-8") as f:
        json.dump({"cach": n["cach"], "ma": n["ma"], "kieu": n["kieu"], "ten": n["ten"], "so": n["so"], "ta": ta_nguon(n),
                   "luc": time.strftime("%Y-%m-%d %H:%M")}, f, ensure_ascii=False, indent=1)
    return anh


def doc_chot(ra):
    try:
        with open(os.path.join(ra, "avatar-da-chon.json"), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def doc_kich_ban(a):
    if a.tep_kich_ban:
        with open(a.tep_kich_ban, encoding="utf-8") as f:
            return f.read().strip()
    return (a.kich_ban or "").strip()


def viec_tao(a):
    kb = doc_kich_ban(a)
    if not kb and not a.am_thanh:
        raise SystemExit("Cần --kich-ban, --tep-kich-ban hoặc --am-thanh (link file giọng).")
    if not (0.5 <= a.toc_do <= 1.5):
        raise SystemExit("--toc-do phải từ 0.5 đến 1.5")
    if a.dong_y and not a.ra:
        raise SystemExit("Thiếu --ra (thư mục lưu video), vd --ra DU_AN/nguon")
    khoa = lay_khoa(bat_buoc=a.dong_y)
    n = chon_nguon(a, khoa)
    look, tom = n["look"], []
    doi = chon_doi(look, a.doi)
    if n["cach"] == "anh" and doi not in (None, "heygen-avatar-6", "heygen-avatar-6-turbo", "avatar_iv"):
        raise SystemExit("Làm thẳng từ tấm hình chỉ dùng được --doi 6, 6-turbo hoặc iv (bỏ trống = HeyGen tự chọn).")
    if doi == "heygen-avatar-6" and a.nhanh:
        doi = "heygen-avatar-6-turbo"
    if a.do_phan_giai == "2k" and doi not in ("heygen-avatar-6", "heygen-avatar-6-turbo"):
        raise SystemExit("Độ phân giải 2k chỉ dùng với Avatar 6.")
    if kb and not a.giong and (n["cach"] == "anh" or (look and not look.get("default_voice_id"))):
        raise SystemExit("Tấm hình / avatar này chưa có giọng đi kèm: thêm --giong VOICE_ID.\n"
                         "Giọng nhân bản của người dùng: giong --cua-toi · giọng có sẵn: giong --tieng vi. "
                         "Giọng nhân bản dùng được cho cả HÌNH, nên thiếu giọng KHÔNG phải lý do đổi sang avatar VIDEO.")
    than = {"type": "avatar", "avatar_id": n["ma"]} if n["cach"] == "look" else {"type": "image", "image": None}
    than.update({"aspect_ratio": "9:16" if a.khung == "doc" else "16:9", "resolution": a.do_phan_giai,
                 "caption": {"file_format": "srt"}, "output_format": "webm" if a.nen_trong else "mp4"})
    if kb:
        than["script"] = kb
        if a.giong:
            than["voice_id"] = a.giong
        than["voice_settings"] = {"speed": round(a.toc_do, 2)}
    else:
        than["audio_url"] = a.am_thanh
    if doi:
        than["engine"] = {"type": doi}
    if a.cu_chi:
        if doi in ("heygen-avatar-6", "heygen-avatar-6-turbo") or (doi == "avatar_v" and n["kieu"] != "hinh") or (n["kieu"] == "hinh" and doi in (None, "avatar_iv")):
            than["motion_prompt"] = a.cu_chi
        else:
            tom.append("! Bỏ qua --cu-chi: đời %s của avatar này không nhận mô tả cử chỉ." % TEN_DOI.get(doi, doi))
    if a.tieu_de:
        than["title"] = a.tieu_de
    if a.nen_mau and not a.nen_trong:
        than["background"] = {"type": "color", "value": a.nen_mau}

    giay = dem_am_tiet(kb) / AM_TIET_MOI_PHUT * 60 / a.toc_do if kb else 0
    print("CẤU HÌNH VIDEO HEYGEN")
    print("  AVATAR SẼ DÙNG: %s" % ta_nguon(n))
    for t in tom:
        print("  " + t)
    print("  %s · đời: %s" % ("mã avatar: " + n["ma"] if n["cach"] == "look" else "HeyGen làm thẳng từ tấm hình này, không qua avatar nào khác",
                             TEN_DOI.get(doi, doi) if doi else ("tự chọn khi có khóa" if not khoa else "mặc định của HeyGen")))
    print("  giọng: %s · tốc độ %.2f" % (a.giong or ("file âm thanh" if a.am_thanh else "giọng mặc định của avatar"), a.toc_do))
    print("  khung %s · %s · %s · phụ đề rời .srt (không cháy chữ)" % (than["aspect_ratio"], a.do_phan_giai, "nền trong suốt (webm)" if a.nen_trong else "mp4"))
    if kb:
        print("  kịch bản: %d âm tiết → dự kiến khoảng %d giây (~%.1f phút)" % (dem_am_tiet(kb), round(giay), giay / 60))
    ra = os.path.abspath(os.path.expanduser(a.ra)) if a.ra else None
    if ra:
        os.makedirs(ra, exist_ok=True)
    if not a.dong_y:
        print("\nCHƯA TẠO (chưa có --dong-y, không tốn credit).")
        if ra and (khoa or n["cach"] == "anh"):
            anh = chot(n, ra)
            print("Đã ghi avatar chờ duyệt: %s" % os.path.join(ra, "avatar-da-chon.json"))
            print("GỬI ẢNH NÀY cho người dùng kèm câu \"Em dùng đúng người/tấm hình này: %s\": %s" % (ta_nguon(n), anh or "(không tải được ảnh, nói rõ tên và loại)"))
        else:
            print("Avatar CHƯA được chốt: %s." % ("cần khóa HeyGen để kiểm avatar" if ra else "thêm --ra DU_AN/nguon rồi chạy lại"))
        print("Ghi vào bản đề xuất: \"HeyGen ~%.1f phút video, %s, xem số credit trong tài khoản trước khi tạo\"." % (max(giay, 1) / 60, TEN_DOI.get(doi, doi or "đời avatar HeyGen tự chọn")))
        print("Người dùng gõ DUYỆT rồi chạy lại đúng lệnh này, thêm --dong-y.")
        return
    da = doc_chot(ra)
    if not da:
        raise SystemExit("Chưa chốt avatar. Chạy lệnh này KHÔNG có --dong-y trước, gửi avatar-da-chon.jpg cho người dùng xem, được DUYỆT rồi mới tạo.")
    if (da.get("cach"), da.get("ma")) != (n["cach"], n["ma"]):
        raise SystemExit("KHÁC AVATAR ĐÃ DUYỆT.\n  Đã duyệt: %s\n  Lệnh này: %s\nChưa tạo gì, chưa tốn credit. Dùng đúng avatar đã duyệt, hoặc chạy lại không có --dong-y để người dùng duyệt avatar mới."
                         % (da.get("ta"), ta_nguon(n)))
    try:
        if n["cach"] == "anh":
            than["image"] = {"type": "asset_id", "asset_id": tai_len(khoa, n["byte"], n["duoi"])}
        d = goi(khoa, "POST", "/v3/videos", than=than, them_header={"Idempotency-Key": "tisa-" + uuid.uuid4().hex}, timeout=120)
    except RuntimeError as e:
        raise SystemExit("%s\nVideo chưa tạo được. Báo người dùng đúng lý do này, KHÔNG tự đổi sang avatar khác." % e)
    v = lay_data(d)
    vid = v.get("video_id")
    if not vid:
        raise SystemExit("HeyGen không trả video_id.")
    print("\nĐÃ GỬI LỆNH TẠO. video_id: %s (trạng thái %s)" % (vid, v.get("status")))
    if v.get("resolution_note"):
        print("  Lưu ý độ phân giải: %s" % v["resolution_note"])
    with open(os.path.join(ra, "heygen-%s.json" % vid), "w", encoding="utf-8") as f:
        json.dump({"video_id": vid, "gui_luc": time.strftime("%Y-%m-%d %H:%M"), "avatar": ta_nguon(n), "cau_hinh": than}, f, ensure_ascii=False, indent=1)
    if os.path.isfile(os.path.join(ra, "avatar-da-chon.jpg")):
        shutil.copyfile(os.path.join(ra, "avatar-da-chon.jpg"), os.path.join(ra, "heygen-%s-avatar.jpg" % vid))
    if a.khong_cho:
        print("Không chờ. Xem sau: python heygen_v3.py tai --video-id %s --ra \"%s\"" % (vid, ra))
        return
    cho_va_tai(khoa, vid, ra, a.cho_toi_da)


def viec_tao_avatar(a):
    """Lưu tấm hình thành avatar HÌNH trong tài khoản HeyGen (dùng lại nhiều video)."""
    b, loai = doc_anh(a.anh)
    print("TẠO AVATAR TỪ HÌNH\n  hình: %s\n  tên: %s%s" % (os.path.abspath(os.path.expanduser(a.anh)), a.ten, ("\n  thêm vào nhân vật: " + a.nhom) if a.nhom else ""))
    if not a.dong_y:
        print("\nCHƯA TẠO. Hỏi người dùng: đúng tấm hình này chưa, người trong hình có đồng ý cho làm avatar không. Đồng ý rồi chạy lại, thêm --dong-y.")
        return
    khoa = lay_khoa()
    than = {"type": "photo", "name": a.ten, "file": {"type": "asset_id", "asset_id": tai_len(khoa, b, loai)}}
    if a.nhom:
        than["avatar_group_id"] = a.nhom
    x = (lay_data(goi(khoa, "POST", "/v3/avatars", than=than, them_header={"Idempotency-Key": "tisa-" + uuid.uuid4().hex}, timeout=180)) or {}).get("avatar_item") or {}
    if not x.get("id"):
        raise SystemExit("HeyGen không trả mã avatar mới. Vào app.heygen.com xem avatar đã có chưa trước khi tạo lại.")
    het = time.time() + a.cho_toi_da
    while x.get("status") == "processing" and time.time() < het:
        time.sleep(10)
        x = mot_look(khoa, x["id"])
    if x.get("status") == "failed":
        raise SystemExit("HeyGen không tạo được avatar từ hình này: %s" % ((x.get("error") or {}).get("message") or "không rõ lý do"))
    print("\n%s id: %s\nDùng: tao --avatar %s --kieu hinh …" % (
        "ĐANG XỬ LÝ, chờ thêm rồi hãy dùng." if x.get("status") == "processing" else "XONG.", x["id"], x["id"]))


def trang_thai(khoa, vid):
    return lay_data(goi(khoa, "GET", "/v3/videos/" + urllib.parse.quote(vid)))


def tai_link(url, dich):
    tam = dich + ".dang-tai"
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=300) as r, open(tam, "wb") as f:
        while True:
            k = r.read(1 << 20)
            if not k:
                break
            f.write(k)
    os.replace(tam, dich)
    return dich


def tai_ve(v, ra):
    vid = v.get("video_id") or v.get("id")
    u = v.get("video_url")
    if not u:
        raise SystemExit("Video chưa có link tải.")
    duoi = ".webm" if ".webm" in u.split("?")[0] else ".mp4"
    p = tai_link(u, os.path.join(ra, "heygen-%s%s" % (vid, duoi)))
    print("TẢI XONG: %s%s" % (p, (" · dài %.1f giây" % float(v["duration"])) if v.get("duration") else ""))
    if v.get("subtitle_url"):
        s = tai_link(v["subtitle_url"], os.path.join(ra, "heygen-%s.srt" % vid))
        print("Phụ đề: %s  (dùng: python boc_loi.py --srt \"%s\")" % (s, s))
    dc = doi_chieu(p, os.path.join(ra, "heygen-%s-avatar.jpg" % vid), os.path.join(ra, "heygen-%s-doi-chieu.jpg" % vid))
    if dc:
        print("ĐỐI CHIẾU: mở %s xem bên trái (đã chọn) và bên phải (video về) có cùng người, cùng trang phục, cùng bối cảnh không. "
              "Khác thì DỪNG, báo người dùng, không dựng tiếp." % dc)
    return p


def cho_va_tai(khoa, vid, ra, toi_da):
    het = time.time() + toi_da
    cu = None
    while True:
        try:
            v = trang_thai(khoa, vid)
        except RuntimeError as e:
            print("! %s (thử lại sau 20 giây)" % e)
            time.sleep(20)
            continue
        st = v.get("status")
        if st != cu:
            print("  trạng thái: %s" % st, flush=True)
            cu = st
        if st == "completed":
            return tai_ve(v, ra)
        if st == "failed":
            raise SystemExit("HeyGen tạo lỗi: %s %s" % (v.get("failure_code") or "", v.get("failure_message") or ""))
        if time.time() > het:
            raise SystemExit("Chờ quá lâu. Tải sau bằng: python heygen_v3.py tai --video-id %s --ra \"%s\"" % (vid, ra))
        time.sleep(15)


def main():
    ap = argparse.ArgumentParser(description="HeyGen API v3: avatar, giọng, tạo video từ kịch bản, theo dõi, tải về. "
                                             "Chỉ lệnh 'tao' có --dong-y mới tốn credit.",
                                 formatter_class=DinhDang, add_help=False,
                                 epilog="Ví dụ: python heygen_v3.py --thu   ·   python heygen_v3.py tao -h")
    ap._optionals.title = "Tham số"
    ap._positionals.title = "Việc"
    ap.add_argument("-h", "--help", action="help", help="hiện hướng dẫn này rồi thoát")
    ap.add_argument("--thu", action="store_true", help="thử khóa: gọi 2 endpoint liệt kê (avatar, giọng), không tốn credit")
    sp = ap.add_subparsers(dest="viec", metavar="{avatar,giong,tao,tao-avatar,trang-thai,tai}")

    def con(ten, mo_ta):
        p = sp.add_parser(ten, help=mo_ta, description=mo_ta, formatter_class=DinhDang, add_help=False,
                          prog="%s %s" % (os.path.basename(sys.argv[0]) or "heygen_v3.py", ten))
        p._optionals.title = "Tham số"
        p.add_argument("-h", "--help", action="help", help="hiện hướng dẫn này rồi thoát")
        return p

    p = con("avatar", "liệt kê avatar (look). id của look dùng làm --avatar khi tạo video")
    p.add_argument("--kieu", choices=["hinh", "video", "co-san"], help="chỉ hiện: hinh (tạo từ ảnh) · video (nhân bản từ clip quay) · co-san (người mẫu HeyGen)")
    p.add_argument("--loai", choices=["digital_twin", "photo_avatar", "studio_avatar"], help="như --kieu, theo tên của HeyGen")
    p.add_argument("--tim", help="lọc theo tên avatar hoặc tên nhân vật (không cần dấu)")
    p.add_argument("--bang", help="ghi bảng chọn: ảnh thật có đánh số (.jpg) + .json, vd --bang DU_AN/chon-avatar")
    p.add_argument("--cua-toi", action="store_true", help="chỉ avatar của tài khoản")
    p.add_argument("--cua-heygen", action="store_true", help="chỉ avatar có sẵn của HeyGen")
    p.add_argument("--nhom", help="group_id: chỉ look của một nhân vật")
    p.add_argument("--tu-tep", help="không cần khóa: đọc danh sách look từ tệp JSON (kết quả list_avatar_looks của kết nối HeyGen MCP)")
    p.add_argument("--so", type=int, default=0, help="số avatar tối đa (mặc định: của tài khoản thì lấy hết, có sẵn thì 20)")

    p = con("giong", "liệt kê giọng đọc. voice_id dùng làm --giong khi tạo video")
    p.add_argument("--tieng", default="vi", help="mã ngôn ngữ, mặc định vi (tiếng Việt)")
    p.add_argument("--gioi-tinh", choices=["male", "female"], help="male = nam, female = nữ")
    p.add_argument("--tim", help="tìm theo chữ (tên giọng, kiểu giọng)")
    p.add_argument("--cua-toi", action="store_true", help="giọng nhân bản của tài khoản")
    p.add_argument("--so", type=int, default=20, help="số giọng tối đa (mặc định 20)")

    p = con("tao", "tạo video avatar từ kịch bản. Không có --dong-y thì chỉ in cấu hình + số phút")
    p.add_argument("--anh", help="tấm hình người dùng gửi (JPG/PNG): làm video thẳng từ đúng tấm hình này")
    p.add_argument("--bang", help="bảng chọn .json đã gửi người dùng (lệnh avatar --bang)")
    p.add_argument("--so-chon", type=int, help="số người dùng chọn trong bảng")
    p.add_argument("--avatar", help="id của look (lấy từ lệnh avatar), đi cùng --kieu")
    p.add_argument("--kieu", choices=["hinh", "video", "co-san"], help="thứ NGƯỜI DÙNG đã chọn; id không đúng loại này là dừng")
    p.add_argument("--giong", help="voice_id (lấy từ lệnh giong). Bỏ trống = giọng mặc định của avatar")
    p.add_argument("--kich-ban", help="kịch bản đọc (gõ thẳng)")
    p.add_argument("--tep-kich-ban", help="file .txt chứa kịch bản đã duyệt")
    p.add_argument("--am-thanh", help="link file giọng có sẵn (HeyGen chỉ nhép môi, bỏ qua tốc độ)")
    p.add_argument("--toc-do", type=float, default=1.0, help="0.5–1.5. Gợi ý: 1.05 video ngắn, 1.0 giải thích, 0.95 BĐS")
    p.add_argument("--khung", choices=["doc", "ngang"], default="doc", help="doc = 9:16, ngang = 16:9. Mặc định doc")
    p.add_argument("--doi", help="đời avatar: 6, 6-turbo, v, iv, iii (bỏ trống = tự chọn đời tốt nhất avatar hỗ trợ)")
    p.add_argument("--nhanh", action="store_true", help="dùng Avatar 6 Turbo nếu tự chọn ra Avatar 6")
    p.add_argument("--do-phan-giai", choices=["720p", "1080p", "2k", "4k"], default="1080p", help="mặc định 1080p")
    p.add_argument("--nen-trong", action="store_true", help="xuất webm nền trong suốt (avatar phải hỗ trợ tách nền)")
    p.add_argument("--nen-mau", help="màu nền, vd #0E0E0E (không dùng cùng --nen-trong)")
    p.add_argument("--cu-chi", help="mô tả cử chỉ, vd \"cử chỉ nhẹ, mỉm cười\" — viết tiếng Anh tốt hơn")
    p.add_argument("--tieu-de", help="tên video trong HeyGen")
    p.add_argument("--ra", help="thư mục lưu video (vd DU_AN/nguon). Ghi ngay từ lần chạy thử để chốt avatar")
    p.add_argument("--dong-y", action="store_true", help="TẠO THẬT, TỐN CREDIT. Chỉ dùng sau khi người dùng gõ DUYỆT")
    p.add_argument("--khong-cho", action="store_true", help="gửi lệnh xong thoát, không chờ tải")
    p.add_argument("--cho-toi-da", type=int, default=1800, help="chờ tối đa bao nhiêu giây (mặc định 1800)")

    p = con("tao-avatar", "lưu một tấm hình thành avatar trong tài khoản HeyGen. Không có --dong-y thì chỉ kiểm hình")
    p.add_argument("--anh", required=True, help="tấm hình JPG/PNG: một người, rõ mặt, nhìn thẳng, đủ đầu và vai")
    p.add_argument("--ten", required=True, help="tên avatar, nên ghi rõ, vd \"Lan - hình áo trắng\"")
    p.add_argument("--nhom", help="group_id: thêm hình này vào nhân vật đã có (bỏ trống = nhân vật mới)")
    p.add_argument("--dong-y", action="store_true", help="TẠO THẬT trong tài khoản HeyGen. Chỉ dùng sau khi người dùng đồng ý")
    p.add_argument("--cho-toi-da", type=int, default=600, help="chờ tối đa bao nhiêu giây (mặc định 600)")

    p = con("trang-thai", "xem trạng thái một video (không tốn credit)")
    p.add_argument("--video-id", required=True)

    p = con("tai", "tải video đã xong về máy (mp4 + .srt). Chưa xong thì chờ")
    p.add_argument("--video-id", required=True)
    p.add_argument("--ra", required=True, help="thư mục lưu")
    p.add_argument("--cho-toi-da", type=int, default=1800, help="chờ tối đa bao nhiêu giây (mặc định 1800)")

    a = ap.parse_args()
    for luong in (sys.stdout, sys.stderr):  # Windows: in được tiếng Việt khi chạy qua TISA Agent
        try:
            luong.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    if a.thu:
        return viec_thu(lay_khoa())
    if not a.viec:
        ap.print_help()
        return
    if a.viec == "tao":
        return viec_tao(a)
    if a.viec == "tao-avatar":
        try:
            return viec_tao_avatar(a)
        except RuntimeError as e:
            raise SystemExit(str(e))
    if a.viec == "avatar" and a.tu_tep:
        with open(os.path.expanduser(a.tu_tep), encoding="utf-8") as f:
            d = json.load(f)
        ds = d if isinstance(d, list) else ds_tu(d, "looks")
        ds = danh_so([x for x in ds if x.get("id") and (not a.kieu or kieu_cua(x) == a.kieu)])
        in_look(ds)
        if ds and a.bang:
            ghi_bang(ds, a.bang)
        return
    khoa = lay_khoa()
    try:
        if a.viec == "avatar":
            loai = LOAI_CUA_KIEU[a.kieu] if a.kieu else a.loai
            cua_toi = a.cua_toi or bool(a.nhom and not a.cua_heygen)
            ds = ds_look(khoa, loai, cua_toi, a.cua_heygen, a.so or (500 if cua_toi or a.tim else 20), a.nhom)
            nhom = ten_nhom(khoa) if cua_toi else {}
            if a.tim:
                ds = [x for x in ds if bo_dau(a.tim) in bo_dau((x.get("name") or "") + " " + nhom.get(x.get("group_id"), ""))]
            ds = danh_so(ds, nhom)
            in_look(ds)
            if ds and a.bang:
                ghi_bang(ds, a.bang)
        elif a.viec == "giong":
            in_giong(ds_giong(khoa, a.tieng, a.gioi_tinh, a.cua_toi, a.tim, max(1, a.so)))
        elif a.viec == "trang-thai":
            v = trang_thai(khoa, a.video_id)
            print("video_id: %s · trạng thái: %s%s" % (a.video_id, v.get("status"),
                  (" · dài %.1f giây" % float(v["duration"])) if v.get("duration") else ""))
            if v.get("status") == "failed":
                print("Lỗi: %s %s" % (v.get("failure_code") or "", v.get("failure_message") or ""))
        elif a.viec == "tai":
            ra = os.path.abspath(os.path.expanduser(a.ra))
            os.makedirs(ra, exist_ok=True)
            cho_va_tai(khoa, a.video_id, ra, a.cho_toi_da)
    except RuntimeError as e:
        raise SystemExit(str(e))


if __name__ == "__main__":
    main()
