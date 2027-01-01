"""TISA Studio: tạo video hoàn chỉnh từ một ý tưởng (theo quy trình đạo diễn của bộ skill FlowKit fk-*).

Quy trình: Ý tưởng -> AI viết kịch bản + nhân vật/sản phẩm/bối cảnh (duyệt) -> ảnh tham chiếu -> ảnh khung đầu từng cảnh (duyệt)
-> video từng cảnh (Veo 3.1 qua SnapGen API, hoặc học viên tự làm trên Flow rồi tải clip lên) -> giọng đọc tiếng Việt
-> ghép thành một dự án của Trình dựng video (chuyển cảnh, phụ đề, nhạc) để sửa tiếp và xuất.

KHÔNG dùng extension FlowKit (có đoạn vượt reCAPTCHA của Google): chế độ Flow là học viên tự mở Flow bằng tài khoản của mình,
TISA Agent chỉ soạn sẵn prompt + ảnh tham chiếu và nhận clip về. Mọi lượt tạo SnapGen tốn credit thật: chỉ chạy khi người dùng bấm.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import math
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from fastapi import Request

import tisa_video as T
import tisa_video_broll_ai as tvb
import tisa_video_kho as kho
import tisa_video_gflow as G

GF = "__gflow__"     # "khoá" giả: Studio đang tạo bằng gflow (phiên Google Flow), không phải SnapGen

ID_RE = re.compile(r"^sx[a-z0-9]{6,12}$")
TEP_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,90}$")
CLIP = 7.5          # Veo tạo 8 giây; dùng tối đa 7,5 giây mỗi cảnh (bỏ khung cuối hay khựng)

# Mẫu chủ đề: học viên chọn một thẻ là có sẵn hướng kịch bản, phong cách hình, giọng, độ dài.
MAU = [
    {"id": "quang_cao", "ten": "Quảng cáo sản phẩm", "icon": "🛍️", "pc": "san_pham", "dai": 30,
     "huong": "Hook nêu nỗi đau trong 3 giây, giới thiệu sản phẩm là lời giải, 2-3 lợi ích có hình minh hoạ, bằng chứng, kêu gọi mua."},
    {"id": "ugc", "ten": "Review kiểu UGC", "icon": "🤳", "pc": "doi_song", "dai": 30,
     "huong": "Một người thật cầm điện thoại kể trải nghiệm dùng sản phẩm, giọng tự nhiên, cận cảnh dùng thử, kết bằng lời khuyên mua."},
    {"id": "ke_chuyen", "ten": "Kể chuyện thương hiệu", "icon": "📖", "pc": "dien_anh", "dai": 45,
     "huong": "Câu chuyện có nhân vật chính, khó khăn, bước ngoặt, thành quả; cảm xúc, điện ảnh; kết bằng thông điệp thương hiệu."},
    {"id": "kien_thuc", "ten": "Kiến thức, mẹo hay", "icon": "💡", "pc": "kinh_doanh", "dai": 30,
     "huong": "Hook câu hỏi gây tò mò, 3 mẹo ngắn mỗi mẹo một cảnh minh hoạ rõ ràng, kết mời theo dõi."},
    {"id": "hoat_hinh", "ten": "Hoạt hình thiếu nhi", "icon": "🧸", "pc": "hoat_hinh_3d", "dai": 45,
     "huong": "Truyện ngắn cho trẻ em, nhân vật đáng yêu nhất quán, bài học nhẹ nhàng ở cuối, màu tươi sáng."},
    {"id": "phim_ngan", "ten": "Phim ngắn drama", "icon": "🎬", "pc": "dien_anh", "dai": 60,
     "huong": "Phim ngắn có xung đột, cú twist ở cuối, nhiều góc máy, lời thoại hoặc lời dẫn ngắn gọn."},
    {"id": "bds", "ten": "Bất động sản", "icon": "🏙️", "pc": "bds", "dai": 30,
     "huong": "Flycam toàn cảnh, tiện ích, nội thất sang trọng, cuộc sống cư dân, kêu gọi đặt lịch xem nhà."},
    {"id": "am_thuc", "ten": "Ẩm thực, quán ăn", "icon": "🍜", "pc": "am_thuc", "dai": 30,
     "huong": "Cận cảnh món ăn bốc khói, quá trình nấu, khách thưởng thức, địa chỉ và kêu gọi ghé quán."},
    {"id": "khoa_hoc", "ten": "Bán khoá học, dịch vụ", "icon": "🎓", "pc": "kinh_doanh", "dai": 45,
     "huong": "Chân dung học viên trước và sau, chuyên gia giới thiệu phương pháp, kết quả cụ thể, ưu đãi có hạn."},
    {"id": "tu_do", "ten": "Tự do theo ý bạn", "icon": "✨", "pc": "dien_anh", "dai": 30, "huong": ""},
]
PHONG_CACH = {k: v[0] for k, v in tvb.PHONG_CACH.items()}

# Giọng đọc. VieNeu-TTS chạy ngay trên máy (miễn phí, Apache-2.0, dùng thương mại được), có đủ Bắc/Trung/Nam.
GIONG_VIENEU = [
    ("Mỹ Duyên", "Nữ", "Nam", "đọc truyện, ngọt"), ("Thùy Dung", "Nữ", "Nam", "tin tức"), ("Thục Đoan", "Nữ", "Nam", "kể chuyện"),
    ("Kim Thanh", "Nữ", "Nam", "đọc truyện"), ("Thái Sơn", "Nam", "Nam", "kể chuyện"), ("Minh Triết", "Nam", "Nam", "tin tức"),
    ("Đức Trí", "Nam", "Nam", "đọc truyện"), ("Adam", "Nam", "Nam", "tự nhiên"),
    ("Trúc Ly", "Nữ", "Bắc", "tự nhiên"), ("Mai Anh", "Nữ", "Bắc", "tin tức"), ("Ngọc Huyền", "Nữ", "Bắc", "tự nhiên"),
    ("Đoan Trang", "Nữ", "Bắc", "tự nhiên"), ("Ngọc Linh", "Nữ", "Bắc", "kể chuyện"), ("Quỳnh Anh", "Nữ", "Bắc", "đọc truyện"),
    ("Hải Đăng", "Nam", "Bắc", "tự nhiên"), ("Thiện Minh", "Nam", "Bắc", "kể chuyện"), ("Adam bựa", "Nam", "Bắc", "hài hước"),
    ("Minh Đức", "Nam", "Bắc", "tin tức"), ("Quốc Tuấn", "Nam", "Bắc", "tự nhiên"),
    ("Ngọc Trân", "Nữ", "Trung", "tự nhiên"), ("Quang Sơn", "Nam", "Trung", "tự nhiên"),
]
GIONG_EDGE = [("vi-VN-HoaiMyNeural", "Hoài My", "Nữ", "Bắc"), ("vi-VN-NamMinhNeural", "Nam Minh", "Nam", "Bắc")]

_khoa = threading.RLock()
_viec: Dict[str, dict] = {}       # sx_id -> {dang, buoc, loi, bat_dau, huy}


# ---------------------------------------------------------------- lưu trữ
def goc() -> Path:
    p = T.goc() / "_studio"
    p.mkdir(parents=True, exist_ok=True)
    return p


def thu(sx_id: str) -> Path:
    if not ID_RE.match(sx_id or ""):
        raise ValueError("Mã dự án Studio không hợp lệ.")
    return goc() / sx_id


def doc(sx_id: str) -> dict:
    f = thu(sx_id) / "sx.json"
    if not f.is_file():
        raise FileNotFoundError("Không thấy dự án Studio.")
    return json.loads(f.read_text(encoding="utf-8"))


def ghi(d: dict) -> None:
    with _khoa:
        t = thu(d["id"])
        t.mkdir(parents=True, exist_ok=True)
        d["sua_luc"] = T._iso()
        tam = t / "sx.json.tam"
        tam.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tam, t / "sx.json")


def sua(sx_id: str, f: Callable[[dict], None]) -> dict:
    """Đọc - sửa - ghi trong khoá (luồng nền và trang cùng ghi)."""
    with _khoa:
        d = doc(sx_id)
        f(d)
        ghi(d)
        return d


def moi(ten: str, mau: str = "") -> dict:
    m = next((x for x in MAU if x["id"] == mau), MAU[-1])
    d = {"id": "sx" + secrets.token_hex(4), "ten": T._chu(ten or "Video Studio", 120), "tao_luc": T._iso(), "buoc": "y_tuong",
         "y_tuong": {"mau": m["id"], "chu_de": "", "doi_tuong": "", "thong_diep": "", "cta": "", "dai": m["dai"], "ti_le": "9:16",
                     "pc": m["pc"], "che_do": "snapgen", "giong": {"nguon": "vieneu", "ten": "Mỹ Duyên", "toc": 1.1},
                     "nhac": True, "phu_de": True, "loi_thoai": "dan"},
         "tieu_de": "", "tom_tat": "", "thuc_the": [], "canh": []}
    ghi(d)
    return d


def liet_ke() -> List[dict]:
    ra = []
    for f in goc().glob("sx*/sx.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            continue
        anh = next((c.get("anh") for c in d.get("canh") or [] if c.get("anh")), "")
        ra.append({"id": d["id"], "ten": d.get("ten"), "sua_luc": d.get("sua_luc"), "buoc": d.get("buoc"),
                   "so_canh": len(d.get("canh") or []), "anh": anh, "da_id": d.get("da_id") or ""})
    ra.sort(key=lambda x: str(x.get("sua_luc") or ""), reverse=True)
    return ra


def _tep(v: Any) -> str:
    v = str(v or "")
    return v if TEP_RE.match(v) else ""


def chuan(b: dict, cu: dict) -> dict:
    """Nhận bản trang gửi lên: chỉ lấy các trường người dùng được sửa, giữ trạng thái tạo của máy."""
    d = dict(cu)
    if "ten" in b:
        d["ten"] = T._chu(b.get("ten"), 120) or cu.get("ten")
    if isinstance(b.get("y_tuong"), dict):
        y, c0 = b["y_tuong"], cu.get("y_tuong") or {}
        g = y.get("giong") if isinstance(y.get("giong"), dict) else c0.get("giong") or {}
        d["y_tuong"] = {
            "mau": y.get("mau") if any(m["id"] == y.get("mau") for m in MAU) else c0.get("mau", "tu_do"),
            "chu_de": T._chu(y.get("chu_de"), 3000), "doi_tuong": T._chu(y.get("doi_tuong"), 300),
            "thong_diep": T._chu(y.get("thong_diep"), 500), "cta": T._chu(y.get("cta"), 300),
            "dai": int(T._so(y.get("dai"), 30, 8, 180)), "ti_le": y.get("ti_le") if y.get("ti_le") in ("9:16", "16:9") else "9:16",
            "pc": y.get("pc") if y.get("pc") in PHONG_CACH else "dien_anh",
            "che_do": y.get("che_do") if y.get("che_do") in ("flow", "gflow") else "snapgen",
            "giong": {"nguon": g.get("nguon") if g.get("nguon") in ("vieneu", "edge", "eleven", "tai_len", "nhan_ban", "khong") else "vieneu",
                      "ten": T._chu(g.get("ten"), 60), "toc": round(T._so(g.get("toc"), 1.1, 0.8, 1.4), 2),
                      "tep": _tep(g.get("tep")), "mau": _tep(g.get("mau"))},
            "nhac": bool(y.get("nhac")), "phu_de": bool(y.get("phu_de")),
            "loi_thoai": y.get("loi_thoai") if y.get("loi_thoai") in ("dan", "nhan_vat", "khong") else "dan",
        }
    if isinstance(b.get("thuc_the"), list):
        cu_tt = {x.get("ma"): x for x in cu.get("thuc_the") or []}
        tt = []
        for x in b["thuc_the"][:12]:
            if not isinstance(x, dict):
                continue
            ma = re.sub(r"[^a-z0-9_]", "", str(x.get("ma") or ""))[:12] or "tt" + secrets.token_hex(2)
            o = dict(cu_tt.get(ma) or {})
            o.update(ma=ma, loai=x.get("loai") if x.get("loai") in ("nhan_vat", "san_pham", "boi_canh") else "nhan_vat",
                     ten=T._chu(x.get("ten"), 80), mo_ta=T._chu(x.get("mo_ta"), 600), mo_ta_en=T._chu(x.get("mo_ta_en"), 900))
            if "vai" in x:
                o["vai"] = x.get("vai") if x.get("vai") in VAI else ""
            if "ghi_chu" in x:
                o["ghi_chu"] = T._chu(x.get("ghi_chu"), 600)
            for k, n in (("giong", 300), ("bi_danh", 80)):      # V4.16 FlowKit: giọng cố định + bí danh gọi trong prompt
                if k in x:
                    o[k] = T._chu(x.get(k), n)
            if "anh" in x:
                a = _tep(x.get("anh"))
                if a != o.get("anh"):
                    o["anh"], o["url"], o["het"] = a, "", 0
            tt.append(o)
        d["thuc_the"] = tt
    if isinstance(b.get("canh"), list):
        cu_c = {x.get("id"): x for x in cu.get("canh") or []}
        ds = []
        for x in b["canh"][:30]:
            if not isinstance(x, dict):
                continue
            cid = re.sub(r"[^a-z0-9]", "", str(x.get("id") or ""))[:12] or secrets.token_hex(4)
            o = dict(cu_c.get(cid) or {"id": cid})
            for k, n in (("loi", 600), ("hinh", 1500), ("chuyen_dong", 900), ("chu", 120), ("goc_may", 120)):
                if k in x:
                    o[k] = T._chu(x.get(k), n)
            o["dai"] = round(T._so(x.get("dai", o.get("dai")), 6, 2, CLIP), 2)
            o["thuc_the"] = [str(m)[:12] for m in (x.get("thuc_the") or [])][:4]
            if "noi" in x:
                o["noi"] = x.get("noi") if x.get("noi") in ("dan", "nhan_vat", "") else o.get("noi", "")
            if "nguoi_noi" in x:
                o["nguoi_noi"] = re.sub(r"[^a-z0-9_]", "", str(x.get("nguoi_noi") or ""))[:12]
            if "noi_tiep" in x:
                o["noi_tiep"] = bool(x.get("noi_tiep"))
            for k in ("anh", "video", "giong"):
                if k in x:
                    v = _tep(x.get(k))
                    if v != o.get(k):
                        o[k] = v
                        o[k + "_ok"] = bool(v) and bool(x.get(k + "_ok"))
            for k in ("anh_ok", "video_ok"):
                if k in x:
                    o[k] = bool(x.get(k)) and bool(o.get(k[:-3]))
            ds.append(o)
        d["canh"] = ds
    if b.get("buoc") in ("y_tuong", "kich_ban", "hinh", "video", "ghep"):
        d["buoc"] = b["buoc"]
    return d


# ---------------------------------------------------------------- AI viết kịch bản
HE_KICH_BAN = """Bạn là đạo diễn kịch bản video AI làm ĐÚNG quy trình FlowKit:
scriptwriter -> character bible (hồ sơ nhận diện) -> storyboard (bảng cảnh) -> prompt Veo chia nhịp giây.
Mỗi CẢNH là MỘT clip Veo 8 giây (máy cắt bỏ khoảng 0,7 giây đầu, dùng được khoảng 7 giây).

A. HỒ SƠ NHẬN DIỆN (thuc_the): khoá ngoại hình, viết MỘT lần, các cảnh chỉ gọi mã. "Ngoại hình nằm ở ảnh tham chiếu, hành động nằm ở prompt".
- nhan_vat: mo_ta_en tiếng Anh theo đúng thứ tự: tuổi + giới tính + người Việt Nam + dáng người/chiều cao; khuôn mặt + mắt + da;
  kiểu tóc + màu tóc; trang phục với MÀU CHÍNH XÁC (vd "cream linen shirt, navy chinos, white sneakers"); 1 món đặc trưng (đồng hồ, kính, túi...).
  "bi_danh": vai trò ngắn tiếng Anh để gọi trong prompt (vd "the young saleswoman"), KHÔNG dùng tên riêng trong prompt hình.
  "giong": mô tả GIỌNG NÓI cố định bằng tiếng Anh (vd "warm young adult female voice, Southern Vietnamese accent, medium pitch, friendly, unhurried pace").
- san_pham: hình dạng, chất liệu, màu chính xác, nhãn/logo nằm ở đâu, kích thước so với bàn tay.
- boi_canh: không gian, vật dụng chính, bảng màu và MỘT câu ánh sáng đặc trưng (lighting signature) - câu này lặp NGUYÊN VĂN ở mọi cảnh trong bối cảnh đó.
- Đổi trang phục giữa video => tạo thực thể mới (vd nv1_dam). Không đổi thì mọi cảnh hiểu là "same outfit as reference".
- Mỗi cảnh tối đa 2 nhân vật + 1 bối cảnh + 1 sản phẩm.

B. LỜI:
- Cảnh 1 là hook mạnh trong 3 giây đầu. Cảnh cuối có kêu gọi hành động (nếu có CTA).
- Lời dẫn (giọng đọc trên hình) tối đa 20 chữ mỗi cảnh. Thoại nhân vật nói trước camera tối đa 12 chữ mỗi cảnh, 1 người nói mỗi cảnh,
  câu ngắn, tự nhiên như người Việt nói thật. Không ký hiệu lạ, số viết thành chữ khi đọc khó.
- noi = "nhan_vat" nếu nhân vật nói thoại TRƯỚC CAMERA (nhép môi, ghi "nguoi_noi" là mã nhân vật đó);
  noi = "dan" nếu là giọng dẫn đọc trên hình (trong clip KHÔNG ai nói); noi = "" nếu cảnh không lời.

C. BẢNG CẢNH:
- hinh: tiếng Anh 40-80 chữ cho KHUNG ĐẦU: cỡ cảnh + góc máy + ai (gọi bằng bi_danh) ở đâu đang làm gì + bố cục + câu ánh sáng của bối cảnh.
  KHÔNG tả lại ngoại hình (ảnh tham chiếu lo), chỉ thêm "same outfit as reference" khi có nhân vật.
- Cỡ cảnh xen kẽ, KHÔNG 2 cảnh liền nhau cùng cỡ: wide -> medium -> close-up -> extreme close-up (tay, chi tiết sản phẩm) -> over-the-shoulder...
- chuyen_dong: tiếng Anh 60-120 chữ, chia nhịp: "0-3s: ... 3-6s: ... 6-8s: ..." rồi "Camera: <MỘT chuyển động máy rõ: slow dolly in / orbit /
  handheld follow / static locked-off / crane up / rack focus>" rồi "Lighting: <câu ánh sáng đặc trưng>" rồi "Audio: <âm thanh môi trường, tiếng động cụ thể>".
  KHÔNG chép lời thoại vào chuyen_dong (máy tự gắn lời và giọng của nhân vật), chỉ tả hành động nói (nhìn camera, mở lời, gật đầu).
  Cảm xúc tả bằng biểu hiện cơ thể (eyes widen, shoulders relax, a small smile), không dùng từ trừu tượng. Mỗi nhịp 1 hành động chính,
  chuyển động vật lý hợp lý, tay cầm sản phẩm rõ ràng, cận mặt thì giữ trọn khuôn mặt trong khung. Chuyển động máy đa dạng giữa các cảnh.
- noi_tiep = true nếu cảnh này nối liền cảnh trước (cùng nơi, cùng lúc, hành động tiếp diễn) để máy dùng khung cảnh trước làm tham chiếu.
- Người Việt Nam nếu không có yêu cầu khác. Không chữ, không phụ đề, không logo lạ trong hình.
Trả lời DUY NHẤT một JSON:
{"tieu_de": "...", "tom_tat": "1-2 câu", "thuc_the": [{"ma": "nv1", "loai": "nhan_vat|san_pham|boi_canh", "ten": "tên ngắn",
 "bi_danh": "the young saleswoman", "mo_ta": "mô tả tiếng Việt", "mo_ta_en": "English identity description", "giong": "English voice description (chỉ nhân vật)"}],
 "canh": [{"dai": 7, "noi": "dan|nhan_vat|", "nguoi_noi": "nv1", "loi": "lời tiếng Việt", "chu": "chữ trên màn hình 2-5 từ (có thể rỗng)",
 "goc_may": "toàn / trung / cận / đặc tả / qua vai...", "hinh": "English first-frame prompt",
 "chuyen_dong": "0-3s: ... 3-6s: ... 6-8s: ... Camera: ... Lighting: ... Audio: ...", "noi_tiep": false, "thuc_the": ["nv1", "sp1", "bc1"]}]}"""


def cau_hoi_kich_ban(d: dict, gop_y: str = "") -> str:
    y = d.get("y_tuong") or {}
    m = next((x for x in MAU if x["id"] == y.get("mau")), MAU[-1])
    so = max(2, min(25, math.ceil(int(y.get("dai") or 30) / 7)))
    dong = ["Loại video: %s. %s" % (m["ten"], m["huong"]),
            "Ý tưởng/nội dung: %s" % (y.get("chu_de") or "(chưa có, hãy tự đề xuất theo loại video)"),
            "Khán giả: %s" % (y.get("doi_tuong") or "người Việt trên TikTok, Facebook"),
            "Thông điệp chính: %s" % (y.get("thong_diep") or "-"), "Kêu gọi (CTA): %s" % (y.get("cta") or "-"),
            "Thời lượng: khoảng %s giây, đúng %d cảnh." % (y.get("dai"), so),
            "Phong cách hình: %s. Khung %s." % (PHONG_CACH.get(y.get("pc"), "điện ảnh"), y.get("ti_le") or "9:16"),
            "Lời: " + {"dan": "giọng dẫn (narrator) đọc trên hình: mọi cảnh có lời đặt noi=dan, trong clip không ai nói",
                       "nhan_vat": "nhân vật nói thoại trước camera (noi=nhan_vat, ghi nguoi_noi, tối đa 12 chữ); được xen vài cảnh minh hoạ có giọng dẫn (noi=dan)",
                       "khong": "không lời, chỉ nhạc và chữ trên màn hình (để loi rỗng, noi rỗng)"}[y.get("loi_thoai") or "dan"]]
    tt = [x for x in d.get("thuc_the") or [] if x.get("ten")]
    if tt:
        dong.append("Nhân vật/sản phẩm/bối cảnh đã chọn từ kho thương hiệu (BẮT BUỘC dùng, giữ nguyên mã, tên và ngoại hình; "
                    "vai kol = gương mặt thương hiệu nói thẳng vào camera, tự tin, là người dẫn; vai koc = khách hàng thật kể trải nghiệm, tự nhiên, cầm điện thoại; "
                    "ghi_chu là điểm nổi bật/cách nói phải thể hiện trong lời và hình): " +
                    json.dumps([{k: x.get(k) for k in ("ma", "loai", "vai", "ten", "bi_danh", "mo_ta", "mo_ta_en", "giong", "ghi_chu") if x.get(k)} for x in tt], ensure_ascii=False))
    if gop_y and d.get("canh"):
        dong.append("KỊCH BẢN HIỆN TẠI: " + json.dumps({"tieu_de": d.get("tieu_de"), "canh": [
            {k: c.get(k) for k in ("dai", "noi", "nguoi_noi", "loi", "chu", "goc_may", "hinh", "chuyen_dong", "noi_tiep", "thuc_the")} for c in d["canh"]]}, ensure_ascii=False))
        dong.append("GÓP Ý CỦA NGƯỜI DÙNG, sửa kịch bản theo góp ý này (giữ phần không bị nhắc tới): " + gop_y)
    return "\n".join(dong)


def ap_kich_ban(d: dict, j: dict) -> dict:
    tt_cu = {x.get("ma"): x for x in d.get("thuc_the") or []}
    tt = []
    for x in (j.get("thuc_the") or [])[:10]:
        if not isinstance(x, dict) or not x.get("ten"):
            continue
        ma = re.sub(r"[^a-z0-9_]", "", str(x.get("ma") or ""))[:12] or "tt%d" % len(tt)
        o = dict(tt_cu.get(ma) or {})
        o.update(ma=ma, loai=x.get("loai") if x.get("loai") in ("nhan_vat", "san_pham", "boi_canh") else "nhan_vat",
                 ten=T._chu(x.get("ten"), 80), mo_ta=T._chu(x.get("mo_ta"), 600), mo_ta_en=T._chu(x.get("mo_ta_en"), 1200),
                 bi_danh=T._chu(x.get("bi_danh"), 80), giong=T._chu(x.get("giong"), 300) if x.get("loai") == "nhan_vat" else "")
        if tt_cu.get(ma, {}).get("anh"):     # người dùng đã có ảnh: giữ mô tả của họ
            o.update({k: tt_cu[ma].get(k) or o[k] for k in ("mo_ta", "mo_ta_en")})
        if tt_cu.get(ma, {}).get("giong"):   # giọng đã khoá thì giữ nguyên giữa các lần viết lại (FlowKit: một giọng cho một nhân vật)
            o["giong"] = tt_cu[ma]["giong"]
        tt.append(o)
    for ma, x in tt_cu.items():               # nhân vật người dùng tự thêm mà AI bỏ sót: vẫn giữ
        if x.get("anh") and not any(o["ma"] == ma for o in tt):
            tt.append(x)
    canh_cu = d.get("canh") or []
    ds = []
    for i, c in enumerate((j.get("canh") or [])[:25]):
        if not isinstance(c, dict):
            continue
        loai_tt = {t["ma"]: t["loai"] for t in tt}
        ma_c, so_nv = [], 0
        for m in (c.get("thuc_the") or []):           # FlowKit: mỗi cảnh tối đa 2 nhân vật, tổng 4 thực thể
            m = str(m)[:12]
            if m in loai_tt and m not in ma_c and (loai_tt[m] != "nhan_vat" or so_nv < 2):
                ma_c.append(m)
                so_nv += loai_tt[m] == "nhan_vat"
        noi = c.get("noi") if c.get("noi") in ("dan", "nhan_vat", "") else ""
        if not c.get("loi") or (d.get("y_tuong") or {}).get("loi_thoai") == "khong":
            noi = ""
        elif "noi" not in c or (noi == "" and c.get("loi")):
            noi = "nhan_vat" if (d.get("y_tuong") or {}).get("loi_thoai") == "nhan_vat" else "dan"
        nn = re.sub(r"[^a-z0-9_]", "", str(c.get("nguoi_noi") or ""))[:12]
        if noi == "nhan_vat" and loai_tt.get(nn) != "nhan_vat":
            nn = next((m for m in ma_c if loai_tt.get(m) == "nhan_vat"), "")
            if not nn:
                noi = "dan"                          # không có ai trong cảnh để nói: chuyển thành giọng dẫn
        o = {"id": secrets.token_hex(4), "dai": round(T._so(c.get("dai"), 7, 2, CLIP), 2),
             "loi": bo_ten_noi(T._chu(c.get("loi"), 600), [t.get("ten") for t in tt] + [t.get("bi_danh") for t in tt]),
             "chu": T._chu(c.get("chu"), 120), "goc_may": T._chu(c.get("goc_may"), 120), "hinh": T._chu(c.get("hinh"), 1500),
             "chuyen_dong": T._chu(c.get("chuyen_dong"), 1500), "noi": noi, "nguoi_noi": nn if noi == "nhan_vat" else "",
             "noi_tiep": bool(c.get("noi_tiep")) and i > 0, "thuc_the": ma_c}
        if i < len(canh_cu):                 # cảnh giữ nguyên hình: giữ ảnh/video đã tạo
            cu = canh_cu[i]
            if cu.get("hinh") == o["hinh"]:
                o.update({k: cu.get(k) for k in ("anh", "anh_ok", "video", "video_ok") if cu.get(k)})
        ds.append(o)
    if not ds:
        raise ValueError("AI chưa trả kịch bản hợp lệ, bấm viết lại.")
    d.update(tieu_de=T._chu(j.get("tieu_de"), 160), tom_tat=T._chu(j.get("tom_tat"), 600), thuc_the=tt, canh=ds, buoc="kich_ban")
    if d.get("ten") in ("", "Video Studio") and d["tieu_de"]:
        d["ten"] = d["tieu_de"][:120]
    return d


# ---------------------------------------------------------------- giọng đọc
def vieneu_py() -> str:
    for p in [os.getenv("TISA_VIENEU_PY") or "", str(Path.home() / "Desktop" / "TISA Agent 02" / "voice-clone-test" / "venv-vieneu" / "bin" / "python"),
              str(T.STATE_DIR / "tool" / "venv-vieneu" / "bin" / "python")]:
        if p and Path(p).is_file():
            return p
    return ""


def _co_edge() -> bool:
    try:
        import edge_tts  # noqa: F401
        return True
    except Exception:  # noqa: BLE001
        return False


def _cfg() -> dict:
    try:
        import config
        return config.read_settings() or {}
    except Exception:  # noqa: BLE001
        return {}


def _co_eleven() -> bool:
    try:
        import tts_eleven
        return bool(tts_eleven.settings(_cfg())["key"])
    except Exception:  # noqa: BLE001
        return False


def ds_giong() -> dict:
    return {"vieneu": [{"ten": a, "gioi": b, "mien": c, "kieu": e} for a, b, c, e in GIONG_VIENEU] if vieneu_py() else [],
            "edge": [{"ten": b, "ma": a, "gioi": c, "mien": m} for a, b, c, m in GIONG_EDGE] if _co_edge() else [],
            "eleven": _co_eleven()}


VIENEU_CHAY = r"""
import sys, json
from vieneu import Vieneu
v = Vieneu()
for x in json.load(open(sys.argv[1], encoding="utf-8")):
    text, ten, out = x[0], x[1], x[2]
    kw = {"ref_audio": x[3]} if len(x) > 3 and x[3] else {"voice": ten}
    try:
        w = v.infer(text, temperature=0.6, **kw)      # nhiệt thấp: các cảnh đọc cùng một chất giọng
    except TypeError:
        w = v.infer(text, **kw)
    v.save(w, out)
    print("xong", out, flush=True)
"""


def _tempo(ff: str, vao: Path, ra: Path, toc: float) -> None:
    loc = []
    t = toc
    while t > 2.0:
        loc.append("atempo=2.0")
        t /= 2.0
    while t < 0.5:
        loc.append("atempo=0.5")
        t /= 0.5
    loc.append("atempo=%.3f" % t)
    subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", str(vao), "-af",
                    ",".join(loc) + ",silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", "48000", "-ac", "2", str(ra)], check=True, timeout=180, **T._an_cua_so())


def doc_giong(viec: List[tuple], giong: dict, t: Path) -> List[Path]:
    """viec = [(văn bản, tên tệp ra .wav)]. Trả danh sách tệp đã đọc (đã chỉnh tốc độ, cắt lặng đầu/cuối)."""
    ff = T.tim_ffmpeg()
    if not ff:
        raise RuntimeError("Chưa có ffmpeg để xử lý giọng đọc.")
    nguon, toc = giong.get("nguon") or "vieneu", float(giong.get("toc") or 1.1)
    tho: List[Path] = []
    mau = ""
    if nguon == "nhan_ban":                  # FlowKit voice template: một file mẫu, mọi cảnh nhân bản từ đúng file đó
        if not giong.get("mau") or not (t / giong["mau"]).is_file():
            raise RuntimeError("Chưa có file giọng mẫu để nhân bản. Bấm Tải giọng mẫu (10-20 giây, nói rõ, không nhạc nền).")
        mau = str(t / giong["mau"])
        nguon = "vieneu"
    if nguon == "vieneu":
        py = vieneu_py()
        if not py:
            raise RuntimeError("Máy chưa có VieNeu-TTS. Chọn giọng Edge (Bắc) hoặc tải file giọng lên.")
        ten = giong.get("ten") or "Mỹ Duyên"
        if not any(ten == g[0] for g in GIONG_VIENEU):
            ten = "Mỹ Duyên"
        ds = [[text, ten, str(t / ("tho-" + out)), mau] for text, out in viec]
        (t / "vieneu.json").write_text(json.dumps(ds, ensure_ascii=False), encoding="utf-8")
        (t / "vieneu_chay.py").write_text(VIENEU_CHAY, encoding="utf-8")
        r = subprocess.run(T._truoc_lenh_nang() + [py, "-I", str(t / "vieneu_chay.py"), str(t / "vieneu.json")], capture_output=True, text=True, encoding="utf-8", errors="replace",
                           timeout=120 + 40 * len(ds), cwd=str(t), **T._an_cua_so())
        if r.returncode:
            raise RuntimeError("VieNeu đọc lỗi: " + (r.stderr or "")[-300:])
        tho = [Path(x[2]) for x in ds]
    elif nguon == "edge":
        import edge_tts
        ma = next((g[0] for g in GIONG_EDGE if g[1] == giong.get("ten") or g[0] == giong.get("ten")), GIONG_EDGE[0][0])

        async def chay():
            for text, out in viec:
                await edge_tts.Communicate(text, ma).save(str(t / ("tho-" + out + ".mp3")))
        asyncio.run(chay())
        tho = [t / ("tho-" + out + ".mp3") for _, out in viec]
    elif nguon == "eleven":
        import tts_eleven
        cfg = _cfg()

        async def chay2():
            for text, out in viec:
                (t / ("tho-" + out + ".mp3")).write_bytes(await tts_eleven.synth(text, cfg))
        asyncio.run(chay2())
        tho = [t / ("tho-" + out + ".mp3") for _, out in viec]
    else:
        raise RuntimeError("Nguồn giọng không đọc tự động được.")
    ra = []
    for f, (_, out) in zip(tho, viec):
        _tempo(ff, f, t / out, toc if nguon == "vieneu" else max(0.9, toc - 0.05))
        try:
            f.unlink()
        except OSError:
            pass
        ra.append(t / out)
    return ra


# ---------------------------------------------------------------- giọng mẫu (bấm là nghe, không đọc kịch bản)
CAU_MAU = "Xin chào, mình là giọng đọc cho video của bạn. Bạn nghe thử xem giọng này có hợp không nhé!"
_khoa_mau = threading.Lock()
_dang_lam_mau = {"dang": False}


def _thu_mau() -> Path:
    t = goc() / "_giong_mau"
    t.mkdir(parents=True, exist_ok=True)
    return t


def _ten_mau(nguon: str, ten: str) -> str:
    return "%s-%s.wav" % (nguon, hashlib.md5((CAU_MAU + ten).encode("utf-8")).hexdigest()[:12])


def lam_mau_giong(nguon: str, ds_ten: List[str]) -> None:
    """Đọc câu mẫu cho các giọng còn thiếu, lưu lại dùng mãi (tốc độ gốc, trình duyệt tự đổi tốc độ khi nghe)."""
    with _khoa_mau:
        t = _thu_mau()
        thieu = [x for x in ds_ten if not (t / _ten_mau(nguon, x)).is_file()]
        if not thieu:
            return
        ff = T.tim_ffmpeg()
        if nguon == "vieneu":
            py = vieneu_py()
            if not py or not ff:
                raise RuntimeError("Máy chưa có VieNeu-TTS để nghe thử.")
            ds = [[CAU_MAU, x, str(t / ("tho-" + _ten_mau(nguon, x)))] for x in thieu]
            (t / "vieneu.json").write_text(json.dumps(ds, ensure_ascii=False), encoding="utf-8")
            (t / "vieneu_chay.py").write_text(VIENEU_CHAY, encoding="utf-8")
            r = subprocess.run(T._truoc_lenh_nang() + [py, "-I", str(t / "vieneu_chay.py"), str(t / "vieneu.json")], capture_output=True, text=True, encoding="utf-8", errors="replace",
                               timeout=120 + 40 * len(ds), cwd=str(t), **T._an_cua_so())
            if r.returncode:
                raise RuntimeError("VieNeu đọc lỗi: " + (r.stderr or "")[-300:])
            for x in thieu:
                tho = t / ("tho-" + _ten_mau(nguon, x))
                _tempo(ff, tho, t / _ten_mau(nguon, x), 1.0)
                tho.unlink(missing_ok=True)
        elif nguon == "edge":
            for x in thieu:
                doc_giong([(CAU_MAU, _ten_mau(nguon, x))], {"nguon": "edge", "ten": x, "toc": 1.05}, t)
        else:
            raise RuntimeError("Giọng này không có bản nghe mẫu.")


def lam_san_mau_nen() -> None:
    """Chạy nền: đọc sẵn câu mẫu cho mọi giọng (miền Nam trước), mỗi lần vài giọng để bấm nghe không phải chờ lâu."""
    if _dang_lam_mau["dang"]:
        return
    _dang_lam_mau["dang"] = True

    def chay():
        viec = []
        if vieneu_py():
            ten = [g[0] for g in sorted(GIONG_VIENEU, key=lambda g: {"Nam": 0, "Bắc": 1}.get(g[2], 2))]
            viec += [("vieneu", ten[i:i + 4]) for i in range(0, len(ten), 4)]
        if _co_edge():
            viec += [("edge", [g[1]]) for g in GIONG_EDGE]
        for nguon, ds in viec:
            try:
                lam_mau_giong(nguon, ds)
            except Exception as e:  # noqa: BLE001  (một giọng lỗi không chặn các giọng khác)
                print("[studio] đọc sẵn giọng mẫu %s lỗi: %s" % (nguon, e), file=sys.stderr)
        _dang_lam_mau["dang"] = False
    threading.Thread(target=chay, daemon=True).start()


# ---------------------------------------------------------------- tạo ảnh / video (SnapGen) chạy nền
def _bao(sx_id: str, **kw) -> None:
    v = _viec.setdefault(sx_id, {})
    v.update(kw)


def _url_anh(khoa: str, sx_id: str, tep: str, nho: dict) -> str:
    """Link SnapGen của một ảnh trong dự án (tải lên khi cần, link sống 7 ngày)."""
    if nho.get("url") and float(nho.get("het") or 0) > time.time() + 3 * 3600 and nho.get("url_tep") == tep:
        return nho["url"]
    u, het = tvb.tai_len(khoa, thu(sx_id) / tep)
    nho.update(url=u, het=het, url_tep=tep)
    return u


def _sua_canh(sx_id: str, cid: str, **kw) -> None:
    def f(d):
        for c in d["canh"]:
            if c["id"] == cid:
                c.update(kw)
    sua(sx_id, f)


def _kieu_noi(d: dict, c: dict) -> str:
    """dan | nhan_vat | '' . Kịch bản cũ chưa có trường noi thì suy theo chế độ lời của dự án."""
    if not c.get("loi"):
        return ""
    if c.get("noi") in ("dan", "nhan_vat"):
        return c["noi"]
    return "nhan_vat" if (d.get("y_tuong") or {}).get("loi_thoai") == "nhan_vat" else "dan"


# Lời tả cảnh có người (tiếng Anh): dùng để tự gắn nhân vật và dặn người Việt
CO_NGUOI_RE = re.compile(r"\b(he|she|his|her|him|man|men|woman|women|person|people|guy|girl|boy|lady|gentleman|marketer|expert|founder|speaker|"
                         r"host|presenter|student|students|learner|customer|client|owner|seller|saleswoman|salesman|teacher|coach|mentor|"
                         r"influencer|creator|someone|hands?|face|faces|smil\w*|staff|team|colleague\w*|employee\w*|ceo|boss|kol|koc)\b", re.I)


def _co_nguoi(c: dict) -> bool:
    return c.get("noi") == "nhan_vat" or bool(CO_NGUOI_RE.search(" ".join(str(c.get(k) or "") for k in ("hinh", "chuyen_dong"))))


def _nv_tu_gan(d: dict, c: dict) -> Optional[dict]:
    """Cảnh có người nhưng chưa gắn nhân vật nào, mà dự án chỉ có MỘT nhân vật (thường là gương mặt từ kho, chọn sau khi
    AI viết kịch bản): dùng luôn nhân vật đó, để ảnh cảnh theo đúng khuôn mặt thay vì AI vẽ người lạ."""
    tt = {x["ma"]: x for x in d.get("thuc_the") or []}
    if any(tt.get(m, {}).get("loai") == "nhan_vat" for m in c.get("thuc_the") or []):
        return None
    nv = [x for x in tt.values() if x.get("loai") == "nhan_vat"]
    return nv[0] if len(nv) == 1 and _co_nguoi(c) else None


def _tt_canh(d: dict, c: dict) -> List[dict]:
    tt = {x["ma"]: x for x in d.get("thuc_the") or []}
    ds = [tt[m] for m in c.get("thuc_the") or [] if m in tt]
    g = _nv_tu_gan(d, c)
    return [g] + ds if g else ds


def _goi(x: dict) -> str:
    return x.get("bi_danh") or ("the " + {"nhan_vat": "person", "san_pham": "product", "boi_canh": "location"}.get(x.get("loai"), "subject"))


def _canh_truoc(d: dict, c: dict) -> Optional[dict]:
    ds = d.get("canh") or []
    i = next((k for k, x in enumerate(ds) if x.get("id") == c.get("id")), 0)
    return ds[i - 1] if i > 0 else None


def _ds_tham_chieu(d: dict, c: dict) -> List[tuple]:
    """[(nhãn tiếng Anh, tên tệp, mã thực thể | '')] đúng thứ tự gửi cho máy tạo ảnh (tối đa 4).
    FlowKit: cảnh nối tiếp dùng khung cảnh trước làm tham chiếu số 1 để giữ liền mạch."""
    ra: List[tuple] = []
    tr = _canh_truoc(d, c)
    if c.get("noi_tiep") and tr and tr.get("anh") and (thu(d["id"]) / tr["anh"]).is_file():
        ra.append(("the previous shot of this sequence (continue it: same place, same people, same outfits, same light)", tr["anh"], ""))
    for x in _tt_canh(d, c):
        if x.get("anh") and len(ra) < 4:
            nhan = {"nhan_vat": "%s (character identity: face, hair, outfit)", "san_pham": "%s (exact product design, shape, colors, label)",
                    "boi_canh": "%s (the location and its lighting)"}.get(x["loai"], "%s") % _goi(x)
            ra.append((nhan, x["anh"], x["ma"]))
    return ra[:4]


def _cau(s: str) -> str:
    return str(s or "").strip().rstrip(". ")


AM_TAT = ("Avoid: subtitles, captions, on-screen text, watermark, logos not in the references, extra fingers, distorted hands, "
          "warped or morphing faces, identity drift, flicker")


def _prompt_canh(d: dict, c: dict, loai: str) -> str:
    """Prompt theo FlowKit: nhãn ảnh tham chiếu thay cho tả lại ngoại hình; video chia nhịp giây + giọng nói khoá theo hồ sơ."""
    y = d.get("y_tuong") or {}
    ds = _tt_canh(d, c)
    tc = _ds_tham_chieu(d, c)
    co_tc = {m for _, _, m in tc if m}
    thieu = "; ".join("%s: %s" % (_goi(x), _cau(x.get("mo_ta_en") or x.get("mo_ta") or "")) for x in ds if x["ma"] not in co_tc and (x.get("mo_ta_en") or x.get("mo_ta")))
    nv = [x for x in ds if x["loai"] == "nhan_vat"]
    if loai == "anh":
        p = ""
        if tc:
            p = " ".join("Reference image %d = %s." % (i + 1, n) for i, (n, _, _) in enumerate(tc)) + \
                " Keep every face, hairstyle, outfit, colors, product shape and label exactly as in its reference image; do not redesign them. "
        p += _cau(c.get("hinh") or c.get("loi") or "")
        g = _nv_tu_gan(d, c)
        if g and g["ma"] in co_tc:
            p += (". IMPORTANT: the main character described above (whatever role name or gender the description uses) MUST be drawn as %s "
                  "from the reference image: same face, same gender, same hair; any other people are Vietnamese extras" % _goi(g))
        if nv and "same outfit" not in p.lower():
            p += ". Same outfit as reference"
        if _co_nguoi(c):
            p += ". All people are Vietnamese (Southeast Asian features, Vietnamese setting)"
        if thieu:
            p += ". " + thieu
        p += ". Photorealistic anatomy, natural hands, sharp focus on faces"
        return tvb.prompt_day_du(p, y.get("pc") or "", y.get("ti_le") or "9:16", "anh")
    p = _cau(c.get("chuyen_dong") or "")
    if c.get("anh"):
        p += ". Keep the same people, faces, outfits, products and location exactly as in the first frame"
    else:                                    # không có khung đầu (Flow dựng thẳng từ chữ): phải tả đủ cảnh + nhận diện
        p += ". Scene: " + _cau(c.get("hinh") or "") + ((". " + "; ".join("%s: %s" % (_goi(x), _cau(x.get("mo_ta_en") or x.get("mo_ta") or "")) for x in ds if x.get("mo_ta_en") or x.get("mo_ta"))) if ds else "")
        if _co_nguoi(c):
            p += ". All people are Vietnamese"
    kieu = _kieu_noi(d, c)
    if kieu == "nhan_vat":
        tt_all = {x["ma"]: x for x in d.get("thuc_the") or []}
        ai = tt_all.get(c.get("nguoi_noi")) or (nv[0] if nv else None)
        ten = _goi(ai) if ai else "the person"
        p += '. %s looks at the camera and says in Vietnamese: "%s" (no subtitles)' % (ten, c["loi"])
        p += ". Voice: " + ((ai or {}).get("giong") or "natural Vietnamese voice, clear, warm, medium pace") + \
             ", the same voice in every scene, lips synced to the words"
        if len(nv) > 1:
            p += ". Only %s speaks, everyone else stays silent" % ten
        p += ". No background music"
    else:
        p += ". No dialogue, nobody talks, no voice-over, no music; ambient sound and natural sound effects only"
    p += ". " + AM_TAT
    return tvb.prompt_day_du(p, y.get("pc") or "", y.get("ti_le") or "9:16", "video")


def _tao_tham_chieu(sx_id: str, khoa: str, chi: Optional[List[str]] = None) -> None:
    """Ảnh tham chiếu (FlowKit fk-gen-refs): nhân vật đứng toàn thân nền trơn 9:16, bối cảnh 16:9 không người, sản phẩm nền trắng.
    Không thêm đuôi khung hình của cảnh để ảnh tham chiếu sạch, dễ khoá nhận diện."""
    d = doc(sx_id)
    y = d.get("y_tuong") or {}
    pc = tvb.PHONG_CACH.get(y.get("pc") or "")
    for x in d.get("thuc_the") or []:
        if x.get("anh") or (chi is not None and x["ma"] not in chi):
            continue
        _bao(sx_id, buoc="Tạo ảnh tham chiếu: " + x["ten"])
        mo = x.get("mo_ta_en") or x.get("mo_ta") or x["ten"]
        if x["loai"] == "nhan_vat" and not re.search(r"vietnam|việt", mo, re.I):
            mo = "Vietnamese person, " + mo
        if x["loai"] == "nhan_vat":
            p = ("Character reference photo of ONE person only: %s. Full body standing, front view, facing the camera, face clearly visible and sharp, "
                 "neutral relaxed expression, arms relaxed at the sides, whole outfit and shoes visible, even soft studio light, "
                 "plain light grey seamless background, no other people, no props except the signature item" % mo)
            tl = "9:16"
        elif x["loai"] == "san_pham":
            p = ("Product reference photo: %s. Single product centered, three-quarter front view, label and logo clearly readable, "
                 "true colors, plain white seamless background, soft studio light, crisp details, nothing else in frame" % mo)
            tl = "1:1"
        else:
            p = ("Establishing reference shot of the location: %s. Wide shot, eye level, no people, clear layout of the space, "
                 "its signature lighting, true colors" % mo)
            tl = "16:9"
        p += ". " + (pc[1] + ", " if pc else "") + "no text, no captions, no watermark"
        if khoa == GF:
            tep = G.anh(p[:1800], tl, [], thu(sx_id) / ("tam-%s.png" % secrets.token_hex(4)),
                        lambda st, t=x["ten"]: _bao(sx_id, buoc="Tạo ảnh tham chiếu: %s · %s" % (t, st)))
        else:
            uid = tvb.tao_mot(khoa, "anh", p[:1800], tl, phong_cach=y.get("pc") or "")
            tep = tvb.cho_va_tai(khoa, uid, thu(sx_id), 300)
        ten = "tt-%s-%s%s" % (x["ma"], secrets.token_hex(3), tep.suffix.lower())
        os.replace(tep, thu(sx_id) / ten)

        def f(dd, ma=x["ma"], ten=ten):
            for o in dd["thuc_the"]:
                if o["ma"] == ma:
                    o.update(anh=ten, url="", het=0, ai=True)
        sua(sx_id, f)


def _refs(sx_id: str, khoa: str, c: dict) -> List[str]:
    """Link SnapGen của ảnh tham chiếu, đúng thứ tự nhãn trong prompt (_ds_tham_chieu)."""
    d = doc(sx_id)
    ra = []
    nho_tt = {x["ma"]: x for x in d.get("thuc_the") or []}
    for _, tep, ma in _ds_tham_chieu(d, c):
        nho = dict(nho_tt.get(ma) or {}) if ma else {}
        ra.append(_url_anh(khoa, sx_id, tep, nho))
        if ma:
            def f(dd, ma=ma, nho=nho):
                for o in dd["thuc_the"]:
                    if o["ma"] == ma:
                        o.update(url=nho["url"], het=nho["het"], url_tep=nho["url_tep"])
            sua(sx_id, f)
    return ra


def _tao_anh_canh(sx_id: str, khoa: str, cid: str) -> None:
    d = doc(sx_id)
    c = next(x for x in d["canh"] if x["id"] == cid)
    y = d.get("y_tuong") or {}
    _sua_canh(sx_id, cid, tt_anh="dang", loi_anh="")
    try:
        thieu = [x["ma"] for x in _tt_canh(d, c) if not x.get("anh")]
        if thieu:
            _tao_tham_chieu(sx_id, khoa, thieu)
            d = doc(sx_id)
            c = next(x for x in d["canh"] if x["id"] == cid)
        if khoa == GF:
            refs_f = [thu(sx_id) / t for _, t, _ in _ds_tham_chieu(d, c) if (thu(sx_id) / t).is_file()]
            tep = G.anh(_prompt_canh(d, c, "anh"), y.get("ti_le") or "9:16", refs_f, thu(sx_id) / ("tam-%s.png" % secrets.token_hex(4)),
                        lambda st: _sua_canh(sx_id, cid, buoc_video=st))
        else:
            refs = _refs(sx_id, khoa, c)
            uid = tvb.tao_mot(khoa, "anh", _prompt_canh(d, c, "anh"), y.get("ti_le") or "9:16", refs, phong_cach=y.get("pc") or "")
            tep = tvb.cho_va_tai(khoa, uid, thu(sx_id), 300)
        ten = "anh-%s-%s%s" % (cid, secrets.token_hex(3), tep.suffix.lower())
        os.replace(tep, thu(sx_id) / ten)
        _sua_canh(sx_id, cid, anh=ten, anh_ok=False, tt_anh="", video="", video_ok=False)

        def cu(dd):                        # cảnh nối tiếp ngay sau dùng khung này làm tham chiếu: nhắc làm lại cho khớp
            ds = dd["canh"]
            for k, x in enumerate(ds[:-1]):
                if x["id"] == cid and ds[k + 1].get("noi_tiep") and ds[k + 1].get("anh"):
                    ds[k + 1]["cu_tham_chieu"] = True
        sua(sx_id, cu)
    except Exception as e:  # noqa: BLE001
        _sua_canh(sx_id, cid, tt_anh="loi", loi_anh=str(e)[:300])


def _tien_veo(t0: float, st: str) -> str:
    g = int(time.time() - t0)
    try:
        p = int(float(str(st).rstrip("%") or 0))
    except ValueError:
        p = 0
    return "Veo đang dựng %d:%02d%s (thường 1-4 phút)" % (g // 60, g % 60, " · %d%%" % p if 1 < p < 100 else "")


def _tao_video_canh(sx_id: str, khoa: str, cid: str) -> None:
    d = doc(sx_id)
    c = next(x for x in d["canh"] if x["id"] == cid)
    y = d.get("y_tuong") or {}
    _sua_canh(sx_id, cid, tt_video="dang", loi_video="", buoc_video="Đang gửi khung đầu")
    if khoa == GF:
        try:
            khung = thu(sx_id) / c["anh"] if c.get("anh") and (thu(sx_id) / c["anh"]).is_file() else None
            ra = thu(sx_id) / ("vd-%s-%s.mp4" % (cid, secrets.token_hex(3)))
            G.video(_prompt_canh(d, c, "video"), y.get("ti_le") or "9:16", khung, ra, lambda st: _sua_canh(sx_id, cid, buoc_video=st))
            _sua_canh(sx_id, cid, video=ra.name, video_ok=False, tt_video="", buoc_video="", video_goc="", dong_bo="")
        except Exception as e:  # noqa: BLE001
            _sua_canh(sx_id, cid, tt_video="loi", loi_video=str(e)[:300], buoc_video="")
        return
    try:
        if not c.get("anh"):
            raise RuntimeError("Cảnh chưa có ảnh khung đầu.")
        nho = {k: c.get(k) for k in ("url", "het", "url_tep")}
        khung = _url_anh(khoa, sx_id, c["anh"], nho)
        _sua_canh(sx_id, cid, url=nho["url"], het=nho["het"], url_tep=nho["url_tep"], buoc_video="Veo đang dựng chuyển động")
        uid = tvb.tao_mot(khoa, "video", _prompt_canh(d, c, "video"), y.get("ti_le") or "9:16", khung_dau=khung)
        t0 = time.time()    # SnapGen báo 1% suốt lúc Veo dựng rồi nhảy thẳng 100%: hiện thời gian đã chạy cho khỏi tưởng treo
        tep = tvb.cho_va_tai(khoa, uid, thu(sx_id), 900, lambda st: _sua_canh(sx_id, cid, buoc_video=_tien_veo(t0, st)))
        ten = "vd-%s-%s%s" % (cid, secrets.token_hex(3), tep.suffix.lower())
        os.replace(tep, thu(sx_id) / ten)
        _sua_canh(sx_id, cid, video=ten, video_ok=False, tt_video="", buoc_video="", video_goc="", dong_bo="")
    except Exception as e:  # noqa: BLE001
        _sua_canh(sx_id, cid, tt_video="loi", loi_video=str(e)[:300], buoc_video="")


_flow_viec: Dict[str, Any] = {}     # sx_id -> tisa_video_flow.Viec (lời nhắc cần người dùng, nút Duyệt)
_VONG: Dict[str, Any] = {"vong": None, "ask": None}


def _tao_video_flow(sx_id: str, cid: str) -> None:
    import tisa_video_flow as F
    d = doc(sx_id)
    c = next(x for x in d["canh"] if x["id"] == cid)
    y = d.get("y_tuong") or {}
    vong, ask = _VONG["vong"], _VONG["ask"]
    if vong is None or ask is None:
        raise RuntimeError("Chưa có AI để thao tác Flow.")
    viec = _flow_viec.setdefault(sx_id, F.Viec())
    viec.huy = False
    _sua_canh(sx_id, cid, tt_video="dang", loi_video="", buoc_video="AI đang mở Flow")
    try:
        anh = thu(sx_id) / c["anh"] if c.get("anh") and (thu(sx_id) / c["anh"]).is_file() else None
        ra = thu(sx_id) / ("vd-%s-%s.mp4" % (cid, secrets.token_hex(3)))
        bao = lambda st: _sua_canh(sx_id, cid, buoc_video="Flow · " + st[:80])  # noqa: E731
        fut = asyncio.run_coroutine_threadsafe(F.lam_clip(ask, anh, _prompt_canh(d, c, "video"), y.get("ti_le") or "9:16", ra, viec, bao), vong)
        while not fut.done():
            if (_viec.get(sx_id) or {}).get("huy"):
                viec.huy = True
            time.sleep(1)
        fut.result()
        _sua_canh(sx_id, cid, video=ra.name, video_ok=False, tt_video="", buoc_video="")
    except Exception as e:  # noqa: BLE001
        _sua_canh(sx_id, cid, tt_video="loi", loi_video=str(e)[:300], buoc_video="")
    finally:
        viec.can_nguoi = ""
        viec.duyet = None


def _tao_giong(sx_id: str) -> None:
    d = doc(sx_id)
    g = (d.get("y_tuong") or {}).get("giong") or {}
    if g.get("nguon") in ("tai_len", "khong") or (d.get("y_tuong") or {}).get("loi_thoai") == "khong":
        return
    viec = [(c["loi"], "giong-%s-%s.wav" % (c["id"], secrets.token_hex(2))) for c in d["canh"] if _can_doc(d, c)]
    if not viec:
        return
    _bao(sx_id, buoc="Đang đọc lời thoại (%d cảnh)" % len(viec))
    ra = doc_giong(viec, g, thu(sx_id))
    ma = {}
    for (text, out), f in zip(viec, ra):
        ma[out.split("-")[1]] = (f.name, (T.tham_do(f).get("dai") or 0))

    def f(dd):
        for c in dd["canh"]:
            if c["id"] in ma:
                c["giong"], c["giong_dai"] = ma[c["id"]][0], round(ma[c["id"]][1], 2)
                c["giong_cua"], c["giong_kieu"] = c.get("loi"), _khoa_giong(g)
    sua(sx_id, f)


def _khoa_giong(g: dict) -> str:
    return "%s|%s|%s|%s" % (g.get("nguon"), g.get("ten"), g.get("toc"), g.get("mau") or "")


def _can_doc(d: dict, c: dict) -> bool:
    """Cảnh cần giọng đọc: giọng dẫn; hoặc nhân vật nói nhưng chưa có clip (chỉ có ảnh) thì đọc thay."""
    k = _kieu_noi(d, c)
    return bool(k) and (k == "dan" or not c.get("video"))


def chay_viec(sx_id: str, viec: str, ids: List[str], tu_dong: bool = False) -> None:
    """viec: tham_chieu | anh | hinh (= tham_chieu + anh) | video | giong | ghep | tat_ca. Chạy nền, ghi tiến độ vào _viec và từng cảnh."""
    v = _viec.get(sx_id)
    if v and v.get("dang"):
        raise ValueError("Dự án đang chạy một việc, chờ xong rồi bấm tiếp.")
    _viec[sx_id] = {"dang": True, "viec": viec, "buoc": "Bắt đầu", "loi": "", "bat_dau": time.time(), "huy": False}

    def chay():
        try:
            d = doc(sx_id)
            y = d.get("y_tuong") or {}
            flow = y.get("che_do") == "flow"
            gfl = y.get("che_do") == "gflow"
            can_sg = viec in ("tham_chieu", "anh", "hinh") or (viec == "tat_ca" and not flow) or (viec == "video" and not flow)
            if gfl:
                if viec in ("tham_chieu", "anh", "hinh", "video", "tat_ca") and not G.lenh():
                    raise RuntimeError("Máy chưa cài gflow. Ở bước Ý tưởng, mục 'Ai tạo hình và video?', bấm Cài gflow rồi Đăng nhập gflow.")
                khoa, can_sg = GF, False
            else:
                khoa = tvb.lay_khoa(T.STATE_DIR) if (can_sg or viec == "tat_ca") else ""
            if can_sg and not khoa:
                raise RuntimeError("Chưa có khoá SnapGen. Vào TISA Agent > Kết nối > snapgen dán API key (hoặc chọn chế độ AI làm trên Google Flow).")
            lam_anh = viec != "tat_ca" or bool(khoa)       # Flow không có SnapGen: bỏ qua ảnh, Flow dựng thẳng từ chữ
            if viec in ("tham_chieu", "hinh", "tat_ca") and lam_anh:
                _tao_tham_chieu(sx_id, khoa)
            if viec in ("anh", "hinh", "tat_ca") and lam_anh:
                ds = [c["id"] for c in doc(sx_id)["canh"] if (c["id"] in ids if ids else not c.get("anh"))]
                for i, cid in enumerate(ds):
                    if _viec[sx_id].get("huy"):
                        raise RuntimeError("Đã dừng.")
                    _bao(sx_id, buoc="Tạo ảnh cảnh %d/%d" % (i + 1, len(ds)))
                    _tao_anh_canh(sx_id, khoa, cid)
                if tu_dong:
                    sua(sx_id, lambda dd: [c.update(anh_ok=True) for c in dd["canh"] if c.get("anh")])
            if (viec == "video" or viec == "tat_ca") and flow:
                ds = [c["id"] for c in doc(sx_id)["canh"] if (c["id"] in ids if ids else not c.get("video"))]
                for i, cid in enumerate(ds):          # một cửa sổ Flow: làm lần lượt từng cảnh
                    if _viec[sx_id].get("huy"):
                        raise RuntimeError("Đã dừng.")
                    _bao(sx_id, buoc="AI đang làm clip cảnh %d/%d trên Google Flow" % (i + 1, len(ds)))
                    _tao_video_flow(sx_id, cid)
                if tu_dong:
                    sua(sx_id, lambda dd: [c.update(video_ok=True) for c in dd["canh"] if c.get("video")])
            elif (viec == "video" or viec == "tat_ca") and gfl:
                ds = [c["id"] for c in doc(sx_id)["canh"] if (c["id"] in ids if ids else not c.get("video"))]
                for i, cid in enumerate(ds):          # gflow: một phiên Flow chỉ chạy một lệnh một lúc, làm lần lượt (~2 phút/cảnh)
                    if _viec[sx_id].get("huy"):
                        raise RuntimeError("Đã dừng.")
                    _bao(sx_id, buoc="Veo (gflow) đang dựng cảnh %d/%d, khoảng 2 phút mỗi cảnh" % (i + 1, len(ds)))
                    _tao_video_canh(sx_id, khoa, cid)
                if tu_dong:
                    sua(sx_id, lambda dd: [c.update(video_ok=True) for c in dd["canh"] if c.get("video")])
            elif viec == "video" or viec == "tat_ca":
                ds = [c["id"] for c in doc(sx_id)["canh"] if (c["id"] in ids if ids else (c.get("anh") and not c.get("video")))]
                _bao(sx_id, buoc="Veo đang dựng %d cảnh (mỗi cảnh 1-4 phút, chạy song song 3 cảnh)" % len(ds))
                with ThreadPoolExecutor(3) as ex:
                    list(ex.map(lambda cid: _tao_video_canh(sx_id, khoa, cid), ds))
                if tu_dong:
                    sua(sx_id, lambda dd: [c.update(video_ok=True) for c in dd["canh"] if c.get("video")])
            if viec == "dong_bo":
                n = dong_bo_giong(sx_id, ids)
                _bao(sx_id, dang=False, buoc="Đã đồng bộ giọng %d cảnh" % n, xong_luc=time.time())
                return
            if viec == "bo_dong_bo":
                bo_dong_bo(sx_id)
                _bao(sx_id, dang=False, buoc="Đã trả giọng gốc của Veo", xong_luc=time.time())
                return
            if viec in ("giong", "tat_ca", "ghep"):
                d = doc(sx_id)
                kg = _khoa_giong((d.get("y_tuong") or {}).get("giong") or {})
                if any(_can_doc(d, c) and (c.get("giong_cua") != c.get("loi") or c.get("giong_kieu") != kg or not c.get("giong"))
                       for c in d["canh"]) or viec == "giong":
                    _tao_giong(sx_id)
            if viec in ("ghep", "tat_ca"):
                _bao(sx_id, buoc="Đang ghép thành dự án dựng")
                da = ghep(sx_id)
                sua(sx_id, lambda dd: dd.update(da_id=da["id"], buoc="ghep"))
            _bao(sx_id, dang=False, buoc="Xong", xong_luc=time.time())
        except Exception as e:  # noqa: BLE001
            _bao(sx_id, dang=False, buoc="", loi=str(e)[:400])
    threading.Thread(target=chay, daemon=True, name="tisa-studio-" + sx_id).start()


# ---------------------------------------------------------------- V4.17 đồng bộ giọng nhân vật
# Veo tự đặt giọng mới cho mỗi clip 8 giây nên 5 clip ra 5 giọng. Ở đây: tìm đoạn nhân vật đang nói trong clip,
# đọc lại đúng câu đó bằng MỘT giọng (giọng mẫu nhân bản hoặc giọng VieNeu đã chọn), co giãn vừa đoạn nói để khẩu hình vẫn khớp,
# thay tiếng nói của Veo, giữ tiếng nền nhỏ. Clip gốc giữ ở video_goc để trả lại khi cần. Chạy trên máy, không tốn credit.
_DONG_TU_NOI = ("nói", "hỏi", "đáp", "kể", "thì thầm", "hét", "cười nói", "chia sẻ", "says", "say")


def bo_ten_noi(loi: str, ds_ten: List[str]) -> str:
    """'Linh nói: Da đẹp quá' -> 'Da đẹp quá'. Chỉ bỏ khi phần trước dấu hai chấm là tên nhân vật hoặc kết thúc bằng động từ nói."""
    s = str(loi or "").strip()
    m = re.match(r'^\s*([^:"“\n]{1,32}):\s*(.+)$', s, re.S)
    if not m:
        return s
    dau = m.group(1).strip().lower()
    ten = [str(x or "").strip().lower() for x in ds_ten if x]
    if dau in ten or any(dau.endswith(" " + v) or dau == v for v in _DONG_TU_NOI):
        return m.group(2).strip().strip('"“”').strip()
    return s


def _doan_noi(ff: str, video: Path, ty_le: float = 0.3) -> tuple:
    """(bắt đầu, kết thúc) giây của đoạn đang nói trong tiếng clip, dựa trên năng lượng âm (khung 40ms, làm mượt 200ms)."""
    import array
    r = subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                       capture_output=True, timeout=120, **T._an_cua_so())
    a = array.array("h")
    a.frombytes(r.stdout[: len(r.stdout) // 2 * 2])
    if sys.byteorder == "big":
        a.byteswap()
    n = 320                                   # 40ms ở 8kHz
    e = [sum(abs(x) for x in a[i:i + n]) / n for i in range(0, max(0, len(a) - n), n)]
    if len(e) < 20:
        raise RuntimeError("Clip không có tiếng để đồng bộ.")
    m = [sum(e[max(0, i - 2):i + 3]) / len(e[max(0, i - 2):i + 3]) for i in range(len(e))]
    s = sorted(m)
    nen, dinh = s[int(len(s) * 0.2)], s[int(len(s) * 0.97)]
    if dinh <= nen * 1.8 or dinh < 200:
        raise RuntimeError("Không nhận ra đoạn nhân vật nói trong clip.")
    ng = nen + ty_le * (dinh - nen)
    tren = [i for i, v in enumerate(m) if v > ng]
    dau, cuoi = tren[0], tren[-1]
    return max(0.0, dau * 0.04 - 0.08), min(len(e) * 0.04, (cuoi + 1) * 0.04 + 0.08)


def _ghep_tieng(ff: str, video: Path, giong: Path, bd: float, dai_noi: float, ra: Path, goc_bd: float = -1, goc_kt: float = -1) -> None:
    """Thay tiếng: co giãn giọng mới vừa đoạn nói (0,8-1,3 lần). Tiếng gốc TẮT HẲN suốt đoạn Veo nói (thêm lề 0,3 giây hai đầu)
    để không còn nghe giọng Veo chồng lên; ngoài đoạn đó giữ tiếng nền 50%."""
    dg = float(T.tham_do(giong).get("dai") or 0) or dai_noi
    he = max(0.8, min(1.3, dg / max(0.5, dai_noi)))
    het = bd + dg / he + 0.15
    co_am = bool(T.tham_do(video).get("co_am"))
    loc = ("[1:a]atempo=%.4f,adelay=%d|%d,apad[v];" % (he, int(bd * 1000), int(bd * 1000)))
    if co_am:
        a0 = max(0.0, min(bd, goc_bd if goc_bd >= 0 else bd) - 0.3)
        a1 = max(het, goc_kt if goc_kt >= 0 else het) + 0.3
        loc += "[0:a]volume='if(between(t,%.3f,%.3f),0,0.5)':eval=frame[n];[n][v]amix=inputs=2:duration=first:normalize=0[a]" % (a0, a1)
        vao = [ff, "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-i", str(giong)]
    else:
        loc += "[2:a][v]amix=inputs=2:duration=first:normalize=0[a]"
        vao = [ff, "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-i", str(giong), "-f", "lavfi", "-t", "%.2f" % (T.tham_do(video).get("dai") or 8),
               "-i", "anullsrc=r=48000:cl=stereo"]
    subprocess.run(vao + ["-filter_complex", loc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                          "-movflags", "+faststart", str(ra)], check=True, timeout=300, **T._an_cua_so())


def dong_bo_giong(sx_id: str, ids: Optional[List[str]] = None) -> int:
    d = doc(sx_id)
    y = d.get("y_tuong") or {}
    g = y.get("giong") or {}
    if g.get("nguon") in ("tai_len", "khong"):
        raise RuntimeError("Chọn giọng VieNeu hoặc 🎙 Nhân bản giọng của bạn ở mục Giọng đọc rồi bấm Đồng bộ giọng.")
    ff = T.tim_ffmpeg()
    if not ff:
        raise RuntimeError("Chưa có ffmpeg.")
    t = thu(sx_id)
    ten_tt = [x.get("ten") for x in d.get("thuc_the") or []] + [x.get("bi_danh") for x in d.get("thuc_the") or []]
    ds = []
    for c in d["canh"]:
        if ids and c["id"] not in ids:
            continue
        goc = c.get("video_goc") or c.get("video")
        if not goc or not (t / goc).is_file() or _kieu_noi(d, c) != "nhan_vat":
            continue
        ds.append((c, goc, bo_ten_noi(c["loi"], ten_tt)))
    if not ds:
        raise RuntimeError("Không có cảnh nào nhân vật nói trong clip để đồng bộ giọng.")
    _bao(sx_id, buoc="Tìm đoạn nhân vật nói trong %d clip" % len(ds))
    doan, doan_rong = {}, {}
    for c, goc, _ in ds:
        try:
            doan_rong[c["id"]] = _doan_noi(ff, t / goc, 0.12)     # ngưỡng thấp: bắt cả đuôi câu nhỏ để tắt hẳn giọng Veo
        except Exception:  # noqa: BLE001
            doan_rong[c["id"]] = (0.0, 99.0)
        try:
            doan[c["id"]] = _doan_noi(ff, t / goc)
        except Exception:  # noqa: BLE001  # không đo được: lấy gần trọn clip
            dai = float(T.tham_do(t / goc).get("dai") or 8)
            doan[c["id"]] = (DAU_CAT + 0.2, dai - 0.4)
    _bao(sx_id, buoc="Đọc lại %d câu bằng một giọng (%s)" % (len(ds), g.get("ten") if g.get("nguon") != "nhan_ban" else "giọng mẫu của bạn"))
    viec = [(loi, "dbg-%s-%s.wav" % (c["id"], secrets.token_hex(2))) for c, _, loi in ds]
    ra = doc_giong(viec, g, t)
    lam = 0
    kq = {}
    for (c, goc, loi), wav in zip(ds, ra):
        if _viec.get(sx_id, {}).get("huy"):
            raise RuntimeError("Đã dừng.")
        _bao(sx_id, buoc="Thay giọng cảnh %d" % (d["canh"].index(c) + 1))
        bd, kt = doan[c["id"]]
        bd = max(0.05, bd)
        moi = "vd-%s-db%s.mp4" % (c["id"], secrets.token_hex(2))
        _ghep_tieng(ff, t / goc, wav, bd, max(0.8, kt - bd), t / moi, *doan_rong[c["id"]])
        try:
            wav.unlink()
        except OSError:
            pass
        kq[c["id"]] = (goc, moi, loi, round(bd, 2))
        lam += 1

    def ap(dd):
        for c in dd["canh"]:
            if c["id"] in kq:
                goc, moi, loi, bd = kq[c["id"]]
                cu = c.get("video")
                if cu and cu != goc and cu.startswith("vd-") and "-db" in cu:
                    try:
                        (t / cu).unlink()
                    except OSError:
                        pass
                c.update(video_goc=goc, video=moi, dong_bo=_khoa_giong(g), loi=loi, noi_bd=bd)
    sua(sx_id, ap)
    return lam


def bo_dong_bo(sx_id: str) -> None:
    def ap(dd):
        for c in dd["canh"]:
            if c.get("video_goc"):
                c["video"] = c.pop("video_goc")
                c.pop("dong_bo", None)
    sua(sx_id, ap)


# ---------------------------------------------------------------- ghép thành dự án Trình dựng video
CHUYEN_XEN = ["mo", "giat", "flash", "zoom", "truot", "mo", "den", "giat"]
DAU_CAT = 0.7       # giây bỏ ở đầu mỗi clip Veo


def _dua_vao(da_id: str, nguon: Path, ten: str, loai: str) -> dict:
    dich = T.thu_muc(da_id) / "media" / ten
    try:
        os.link(nguon, dich)
    except OSError:
        shutil.copyfile(nguon, dich)
    td = T.tham_do(dich)
    return {"id": "st" + secrets.token_hex(3), "ten": ten, "file": ten, "loai": loai, "dai": td.get("dai") or (5 if loai == "anh" else 0),
            "w": td.get("w") or 0, "h": td.get("h") or 0, "co_am": bool(td.get("co_am")) if loai != "anh" else False}


def _phu_de(loi: str, bd: float, dai: float) -> List[dict]:
    tu = loi.split()
    if not tu:
        return []
    cum = [tu[i:i + 4] for i in range(0, len(tu), 4)]
    moi_tu = dai / len(tu)
    ra, t = [], bd
    for c in cum:
        dd = moi_tu * len(c)
        ra.append({"id": secrets.token_hex(4), "lan": "chu3", "bd": round(t, 3), "dai": round(dd, 3), "chu": " ".join(c), "kieu": "phu_de",
                   "font": "Be Vietnam Pro", "dam": 900, "co": 66, "mau": "#ffffff", "nen": "", "vien": "#000000", "bong": True,
                   "x": 0.5, "y": 0.74, "can": "center", "hieu_ung": "", "pd": 1, "nhan": "to_mau", "mau_nhan": "#FFD84D", "hoa": True, "rong": 0.84,
                   "tu": [{"w": w, "a": round(j * moi_tu, 3), "b": round((j + 1) * moi_tu, 3), **({"n": 1} if j == 0 else {})} for j, w in enumerate(c)]})
        t += dd
    return ra


def ghep(sx_id: str) -> dict:
    d = doc(sx_id)
    y = d.get("y_tuong") or {}
    canh = [c for c in d["canh"] if c.get("video") or c.get("anh")]
    if not canh:
        raise RuntimeError("Chưa có cảnh nào có ảnh hoặc video để ghép.")
    da = T.du_an_moi(d.get("tieu_de") or d.get("ten") or "Video Studio")
    media, khoi = [], []
    t = 0.0
    g = y.get("giong") or {}
    boi_canh = {x["ma"] for x in d.get("thuc_the") or [] if x.get("loai") == "boi_canh"}
    bc_truoc = ""
    for i, c in enumerate(canh):
        co_vd = bool(c.get("video")) and (thu(sx_id) / c["video"]).is_file()
        m = _dua_vao(da["id"], thu(sx_id) / (c["video"] if co_vd else c["anh"]), (c["video"] if co_vd else c["anh"]), "video" if co_vd else "anh")
        media.append(m)
        dai = float(c.get("dai") or 6)
        noi_clip = co_vd and _kieu_noi(d, c) == "nhan_vat"      # nhân vật nói trước camera: dùng tiếng thật của clip (khớp môi)
        gd = float(c.get("giong_dai") or 0) if (c.get("giong") and not noi_clip) else 0
        cat = DAU_CAT if co_vd and float(m["dai"] or 0) > DAU_CAT + 3 else 0   # FlowKit: bỏ đầu clip Veo (khung tĩnh, khựng)
        if cat and c.get("dong_bo") and c.get("noi_bd") is not None:          # đã đồng bộ giọng: không cắt mất đầu câu nói
            cat = max(0.0, min(cat, float(c["noi_bd"]) - 0.1))
        clip = min(CLIP, float(m["dai"] or CLIP) - cat) if co_vd else dai
        if noi_clip:
            dai = clip
        elif gd:
            dai = max(dai if not co_vd else 2.5, gd + 0.5)
        toc = max(0.5, min(1.0, clip / dai)) if co_vd else 1
        k = {"id": secrets.token_hex(4), "lan": "video", "bd": round(t, 3), "dai": round(dai, 3), "media": m["id"], "cat": round(cat, 2), "toc": round(toc, 3),
             "am": (1.0 if noi_clip else 0.3) if co_vd else 0, "khung": "day", "zoom": 1}
        if not co_vd:
            k["zm"] = "muot"
        bc = next((x for x in c.get("thuc_the") or [] if x in boi_canh), "")
        if i and not c.get("noi_tiep") and bc and bc != bc_truoc:
            k["vao"] = "mo"                   # đổi bối cảnh: hoà mờ; còn lại cắt thẳng như phim (FlowKit fk-cinematic-transitions)
        bc_truoc = bc or bc_truoc
        khoi.append(k)
        if noi_clip and y.get("phu_de"):
            khoi += _phu_de(c["loi"], t + 0.3, max(1.0, dai - 0.8))
        if gd:
            mg = _dua_vao(da["id"], thu(sx_id) / c["giong"], c["giong"], "am")
            media.append(mg)
            khoi.append({"id": secrets.token_hex(4), "lan": "am1", "bd": round(t + 0.15, 3), "dai": round(gd, 3), "media": mg["id"], "cat": 0, "toc": 1, "am": 1})
            if y.get("phu_de"):
                khoi += _phu_de(c["loi"], t + 0.15, gd)
        if c.get("chu"):
            khoi.append({"id": secrets.token_hex(4), "lan": "chu1", "bd": round(t + 0.2, 3), "dai": round(min(2.6, dai - 0.3), 3), "chu": c["chu"],
                         "kieu": "tieu_de_vang", "font": "Be Vietnam Pro", "dam": 900, "co": 84, "mau": "#FFD84D", "nen": "", "vien": "#000000",
                         "bong": True, "x": 0.5, "y": 0.2, "can": "center", "hieu_ung": "bat_len" if i % 2 else "truot_len", "hoa": True})
        t += dai
    if g.get("nguon") == "tai_len" and g.get("tep") and (thu(sx_id) / g["tep"]).is_file():
        mg = _dua_vao(da["id"], thu(sx_id) / g["tep"], g["tep"], "am")
        media.append(mg)
        khoi.append({"id": secrets.token_hex(4), "lan": "am1", "bd": 0, "dai": round(min(t, mg["dai"] or t), 3), "media": mg["id"], "cat": 0, "toc": 1, "am": 1})
    d2 = T.doc(da["id"])
    d2["media"] = media
    d2["khoi"] = khoi
    d2["ket"] = {"kieu": "mo_den", "dai": 1.2}
    d2["studio"] = sx_id
    if y.get("ti_le") == "16:9":
        d2["ti_le"] = "16:9"
    T.ghi(T.chuan_du_an(d2, d2))
    if y.get("nhac"):
        try:
            ds = kho.doc_ds(T.goc(), "nhac")
            if ds:
                x = ds[secrets.randbelow(len(ds))]
                mn = T.them_tu_kho(da["id"], "nhac", x["id"])
                d3 = T.doc(da["id"])
                d3["khoi"].append({"id": secrets.token_hex(4), "lan": "am2", "bd": 0, "dai": round(t, 3), "media": mn["id"], "cat": 0, "toc": 1,
                                   "am": 0.22, "nhac": True, "mo_dan": 2})
                T.ghi(T.chuan_du_an(d3, d3))
        except Exception:  # noqa: BLE001
            pass
    return T.doc(da["id"])


# ---------------------------------------------------------------- gói lệnh cho chế độ Flow (học viên tự làm trên Flow)
def goi_flow(d: dict) -> str:
    y = d.get("y_tuong") or {}
    dong = ["# %s" % (d.get("tieu_de") or d.get("ten")), "", "Mở https://labs.google/fx/tools/flow bằng tài khoản Google của bạn.",
            "Tạo dự án mới, chế độ Frames to Video (Veo), khung %s. Với mỗi cảnh: tải ảnh khung đầu lên, dán prompt, bấm tạo," % (y.get("ti_le") or "9:16"),
            "tải clip về rồi kéo vào đúng ô cảnh trong TISA Studio.", ""]
    for i, c in enumerate(d.get("canh") or []):
        dong += ["## Cảnh %d (%s giây)" % (i + 1, c.get("dai")), "Lời: " + (c.get("loi") or "-"), "Prompt video:", _prompt_canh(d, c, "video"), ""]
    return "\n".join(dong)



# ---------------------------------------------------------------- Kho thương hiệu (V4.14)
# Gương mặt KOL/KOC, sản phẩm, bối cảnh hay dùng của thương hiệu: lưu một lần, video nào cũng bấm chọn là dùng,
# giữ đúng một khuôn mặt, đúng một sản phẩm ở mọi video. Thư mục: <video>/_studio/_kho_thuong_hieu/kho.json + ảnh.
VAI = {"kol": "KOL · gương mặt thương hiệu", "koc": "KOC · khách dùng thật", "khac": "Nhân vật khác"}
KHO_ID_RE = re.compile(r"^k[0-9a-f]{8}$")
_khoa_kho = threading.RLock()


def kho_goc() -> Path:
    p = goc() / "_kho_thuong_hieu"
    p.mkdir(parents=True, exist_ok=True)
    return p


def _kho_doc() -> dict:
    f = kho_goc() / "kho.json"
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {"ds": [], "lan_cuoi": []}
    except (OSError, ValueError):
        return {"ds": [], "lan_cuoi": []}


def _kho_ghi(d: dict) -> None:
    tam = kho_goc() / "kho.json.tam"
    tam.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tam, kho_goc() / "kho.json")


def kho_ds() -> dict:
    """Ghim trước, rồi hay dùng, rồi mới dùng gần đây."""
    d = _kho_doc()
    ds = sorted(d.get("ds") or [], key=lambda x: (not x.get("ghim"), -(x.get("dung") or 0), -(x.get("dung_luc") or 0)))
    return {"ds": ds, "lan_cuoi": [i for i in d.get("lan_cuoi") or [] if any(x["id"] == i for x in ds)], "vai": VAI}


def _kho_sach(x: dict, o: dict) -> dict:
    o = dict(o)
    loai = x.get("loai", o.get("loai"))
    o["loai"] = loai if loai in ("nhan_vat", "san_pham", "boi_canh") else "nhan_vat"
    vai = x.get("vai", o.get("vai"))
    o["vai"] = (vai if vai in VAI else "kol") if o["loai"] == "nhan_vat" else ""
    for k, n in (("ten", 80), ("mo_ta", 600), ("mo_ta_en", 900), ("ghi_chu", 600)):
        if k in x:
            o[k] = T._chu(x.get(k), n)
        o.setdefault(k, "")
    if "ghim" in x:
        o["ghim"] = bool(x.get("ghim"))
    return o


def kho_luu(x: dict, anh: Optional[Path] = None) -> dict:
    """Thêm mới (không có id) hoặc sửa một mẫu. anh: tệp ảnh để chép vào kho (thay ảnh cũ)."""
    with _khoa_kho:
        d = _kho_doc()
        ds = d.setdefault("ds", [])
        cu = next((o for o in ds if o["id"] == x.get("id")), None) if x.get("id") else None
        if x.get("id") and cu is None:
            raise ValueError("Không thấy mẫu này trong kho.")
        o = _kho_sach(x, cu or {"id": "k" + secrets.token_hex(4), "tao_luc": time.time(), "dung": 0, "dung_luc": 0, "ghim": False})
        if not o["ten"]:
            raise ValueError("Đặt tên trước đã.")
        if anh is not None:
            ten = "%s-%s%s" % (o["id"], secrets.token_hex(3), anh.suffix.lower())
            shutil.copyfile(anh, kho_goc() / ten)
            if o.get("anh") and (kho_goc() / o["anh"]).is_file():
                (kho_goc() / o["anh"]).unlink()
            o["anh"] = ten
        if cu is None:
            ds.append(o)
        else:
            ds[ds.index(cu)] = o
        _kho_ghi(d)
        return o


def kho_xoa(kid: str) -> None:
    with _khoa_kho:
        d = _kho_doc()
        o = next((x for x in d.get("ds") or [] if x["id"] == kid), None)
        if o is None:
            return
        d["ds"].remove(o)
        d["lan_cuoi"] = [i for i in d.get("lan_cuoi") or [] if i != kid]
        if o.get("anh") and (kho_goc() / o["anh"]).is_file():
            (kho_goc() / o["anh"]).unlink()
        _kho_ghi(d)


def kho_dung(sx_id: str, ids: List[str]) -> dict:
    """Đưa các mẫu trong kho vào dự án (chép ảnh, gắn kho_id), tăng số lần dùng, nhớ bộ vừa dùng."""
    with _khoa_kho:
        k = _kho_doc()
        chon = [x for i in ids for x in k.get("ds") or [] if x["id"] == i]
        if not chon:
            raise ValueError("Chưa chọn mẫu nào trong kho.")
        bay = time.time()
        for x in chon:
            x["dung"] = (x.get("dung") or 0) + 1
            x["dung_luc"] = bay
        _kho_ghi(k)

    def ap(d):
        co = {o.get("kho_id") for o in d["thuc_the"]}
        dem = {"nhan_vat": "nv", "san_pham": "sp", "boi_canh": "bc"}
        for x in chon:
            if x["id"] in co:
                continue
            ma = dem[x["loai"]] + secrets.token_hex(2)
            o = {"ma": ma, "loai": x["loai"], "vai": x.get("vai") or "", "ten": x["ten"], "mo_ta": x.get("mo_ta") or "",
                 "mo_ta_en": x.get("mo_ta_en") or "", "ghi_chu": x.get("ghi_chu") or "", "kho_id": x["id"]}
            if x.get("anh") and (kho_goc() / x["anh"]).is_file():
                ten = "tt-%s-%s%s" % (ma, secrets.token_hex(3), Path(x["anh"]).suffix.lower())
                try:
                    os.link(kho_goc() / x["anh"], thu(sx_id) / ten)
                except OSError:
                    shutil.copyfile(kho_goc() / x["anh"], thu(sx_id) / ten)
                o.update(anh=ten, url="", het=0, ai=False)
            d["thuc_the"].append(o)
            if len(d["thuc_the"]) >= 12:
                break
        # Kịch bản đã viết trước khi chọn kho: gắn gương mặt mới vào các cảnh có người mà chưa có nhân vật nào,
        # nếu đó là nhân vật duy nhất (không thì để người dùng tự bấm tên ở từng cảnh).
        nv = [o for o in d["thuc_the"] if o.get("loai") == "nhan_vat"]
        if len(nv) == 1:
            for c in d.get("canh") or []:
                if _nv_tu_gan(d, c) and len(c.get("thuc_the") or []) < 4:
                    c["thuc_the"] = [nv[0]["ma"]] + list(c.get("thuc_the") or [])
    d = sua(sx_id, ap)
    with _khoa_kho:
        k = _kho_doc()
        k["lan_cuoi"] = [o["kho_id"] for o in d["thuc_the"] if o.get("kho_id")][:12]
        _kho_ghi(k)
    return d


def kho_tu_du_an(sx_id: str, ma: str, vai: str = "") -> dict:
    """Lưu một nhân vật/sản phẩm của dự án vào kho (kèm ảnh tham chiếu). Đã từ kho thì cập nhật mẫu đó."""
    d = doc(sx_id)
    o = next((x for x in d["thuc_the"] if x["ma"] == ma), None)
    if o is None:
        raise ValueError("Không thấy nhân vật/sản phẩm này.")
    if not o.get("anh"):
        raise ValueError("Cần có ảnh tham chiếu trước (tải ảnh lên hoặc AI tạo) rồi mới lưu vào kho.")
    x = {k: o.get(k) for k in ("loai", "ten", "mo_ta", "mo_ta_en", "ghi_chu")}
    x["vai"] = vai or o.get("vai") or "kol"
    with _khoa_kho:
        if o.get("kho_id") and any(k["id"] == o["kho_id"] for k in _kho_doc().get("ds") or []):
            x["id"] = o["kho_id"]
        m = kho_luu(x, thu(sx_id) / o["anh"])
    sua(sx_id, lambda dd: [t.update(kho_id=m["id"], vai=m["vai"]) for t in dd["thuc_the"] if t["ma"] == ma])
    return m


# ---------------------------------------------------------------- route
def gan(app, *, chu: Callable[[Any], bool], ask=None, tra, loi, cam, doc_json) -> None:
    from fastapi.responses import FileResponse, HTMLResponse, PlainTextResponse

    _VONG["ask"] = ask
    try:       # V4.15: Dựng kiểu Studio (Remotion) gắn kèm Studio, không sửa tisa_video.py
        import tisa_video_remotion
        tisa_video_remotion.gan(app, chu=chu, ask=ask, tra=tra, loi=loi, cam=cam, doc_json=doc_json)
    except Exception as e:  # noqa: BLE001
        print("[tisa_video_remotion] không bật được: %s: %s" % (type(e).__name__, e), file=sys.stderr)

    @app.on_event("startup")
    async def _st_vong():
        _VONG["vong"] = asyncio.get_running_loop()

    def trang_thai(d: dict) -> dict:
        v = dict(_viec.get(d["id"]) or {})
        v.pop("huy", None)
        fv = _flow_viec.get(d["id"])
        if fv is not None and v.get("dang"):
            v["flow"] = {"can_nguoi": fv.can_nguoi, "duyet": fv.duyet, "nhat_ky": fv.nhat_ky[-6:]}
        return {"ok": True, "sx": d, "viec": v}

    @app.get("/tisa-video/huong-dan")
    async def _st_huong_dan(request: Request):
        """Bảng hướng dẫn cho cộng sự quản lý phần dựng video."""
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        try:
            html = (T.TRANG / "huong-dan.html").read_text(encoding="utf-8")
        except OSError:
            return HTMLResponse("Thiếu trang hướng dẫn", status_code=500)
        return HTMLResponse(html, headers={"cache-control": "no-cache", "x-robots-tag": "noindex, nofollow"})

    @app.get("/tisa-video/studio")
    async def _st_trang(request: Request):
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        try:
            html = (T.TRANG / "studio.html").read_text(encoding="utf-8")
        except OSError:
            return HTMLResponse("Thiếu trang Studio", status_code=500)
        return HTMLResponse(html, headers={"cache-control": "no-cache", "x-robots-tag": "noindex, nofollow"})

    @app.get("/tisa-video/api/studio")
    async def _st_ds(request: Request):
        if not chu(request):
            return cam()
        khoa = await asyncio.to_thread(tvb.lay_khoa, T.STATE_DIR)
        lam_san_mau_nen()
        return tra({"ok": True, "ds": liet_ke(), "mau": MAU, "phong_cach": PHONG_CACH, "giong": await asyncio.to_thread(ds_giong),
                    "snapgen": bool(khoa), "gflow": bool(G.lenh()), "ai": ask is not None})

    @app.get("/tisa-video/api/gflow")
    async def _gf_tt(request: Request):
        """Trạng thái gflow: đã cài chưa, đăng nhập tài khoản nào, còn bao nhiêu tín dụng Flow."""
        if not chu(request):
            return cam()
        return tra({"ok": True, "gflow": await asyncio.to_thread(G.trang_thai)})

    @app.post("/tisa-video/api/gflow")
    async def _gf_lam(request: Request):
        """lam = cai (cài gflow-cli + Chromium ẩn, chạy nền) | dang_nhap (mở Chrome để học viên tự đăng nhập Google Flow) | kiem (hỏi Flow: tài khoản, tín dụng)
        | dong_y_tai_video (mở Terminal sẵn lệnh accept-upload-terms; chủ tài khoản tự gõ tên hồ sơ để đồng ý, TISA Agent không đồng ý thay)."""
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            lam, bao_ = b.get("lam"), ""
            if lam == "cai":
                bao_ = G.cai()
            elif lam == "dang_nhap":
                bao_ = G.dang_nhap()
            elif lam == "dong_y_tai_video":     # chỉ mở Terminal, chủ tài khoản tự gõ xác nhận
                bao_ = await asyncio.to_thread(G.mo_terminal_dong_y)
            return tra({"ok": True, "bao": bao_, "gflow": await asyncio.to_thread(G.trang_thai, lam == "kiem")})
        except (ValueError, RuntimeError, OSError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio")
    async def _st_moi(request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            return tra({"ok": True, "sx": moi(b.get("ten") or "", b.get("mau") or "")})
        except ValueError as e:
            return loi(str(e))

    # ---- Kho thương hiệu
    @app.get("/tisa-video/api/studio-kho")
    async def _kho_ds(request: Request):
        if not chu(request):
            return cam()
        return tra(dict(kho_ds(), ok=True))

    @app.get("/tisa-video/api/studio-kho/anh/{ten}")
    async def _kho_anh(ten: str, request: Request):
        if not chu(request):
            return cam()
        f = kho_goc() / ten
        if not TEP_RE.match(ten) or not f.is_file():
            return loi("Không thấy ảnh.", 404)
        return FileResponse(f, media_type=T.MIME.get(f.suffix.lower()) or ("image/png" if f.suffix.lower() == ".png" else "image/jpeg"),
                            headers={"cache-control": "private, max-age=3600"})

    @app.post("/tisa-video/api/studio-kho")
    async def _kho_luu(request: Request):
        """multipart: du_lieu (JSON {id?, loai, vai, ten, mo_ta, mo_ta_en, ghi_chu, ghim}) + tep (ảnh, không bắt buộc). Hoặc JSON thuần."""
        if not chu(request):
            return cam()
        tam = None
        try:
            if "multipart" in (request.headers.get("content-type") or ""):
                form = await request.form(max_files=1, max_part_size=40 * 1024 ** 2)
                x = json.loads(str(form.get("du_lieu") or "{}"))
                f = form.get("tep")
                if hasattr(f, "read"):
                    duoi = os.path.splitext(str(getattr(f, "filename", "") or ""))[1].lower()
                    if duoi not in T.DUOI["anh"]:
                        raise ValueError("Chỉ nhận ảnh (jpg, png, webp).")
                    tam = kho_goc() / ("tam-%s%s" % (secrets.token_hex(4), duoi))
                    tam.write_bytes(await f.read())
            else:
                x = await doc_json(request)
            if not isinstance(x, dict):
                raise ValueError("Dữ liệu không hợp lệ.")
            o = await asyncio.to_thread(kho_luu, x, tam)
            return tra(dict(kho_ds(), ok=True, moi=o))
        except (ValueError, OSError) as e:
            return loi(str(e))
        finally:
            if tam is not None and tam.exists():
                tam.unlink()

    @app.post("/tisa-video/api/studio-kho/{kid}/xoa")
    async def _kho_xoa(kid: str, request: Request):
        if not chu(request):
            return cam()
        if not KHO_ID_RE.match(kid):
            return loi("Sai mã.")
        await asyncio.to_thread(kho_xoa, kid)
        return tra(dict(kho_ds(), ok=True))

    @app.post("/tisa-video/api/studio/{sx_id}/dung-kho")
    async def _st_dung_kho(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            ids = [str(i) for i in (b.get("ids") or []) if KHO_ID_RE.match(str(i))][:12]
            d = await asyncio.to_thread(kho_dung, sx_id, ids)
            return tra(dict(trang_thai(d), kho=kho_ds()))
        except (ValueError, FileNotFoundError, OSError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/luu-kho")
    async def _st_luu_kho(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            m = await asyncio.to_thread(kho_tu_du_an, sx_id, str(b.get("ma") or ""), str(b.get("vai") or ""))
            return tra(dict(trang_thai(doc(sx_id)), kho=kho_ds(), moi=m))
        except (ValueError, FileNotFoundError, OSError) as e:
            return loi(str(e))

    @app.get("/tisa-video/api/studio/giong-mau")
    async def _st_giong_mau(request: Request, n: str = "", t: str = ""):
        if not chu(request):
            return cam()
        hop = {"vieneu": [g[0] for g in GIONG_VIENEU], "edge": [g[1] for g in GIONG_EDGE]}
        if t not in hop.get(n, []):
            return loi("Không có giọng này.", 404)
        f = _thu_mau() / _ten_mau(n, t)
        if not f.is_file():
            try:
                await asyncio.to_thread(lam_mau_giong, n, [t])
            except (RuntimeError, OSError, subprocess.SubprocessError) as e:
                return loi(str(e))
        return FileResponse(str(f), media_type="audio/wav", headers={"cache-control": "private, max-age=86400"})

    @app.get("/tisa-video/api/studio/{sx_id}")
    async def _st_doc(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            return tra(trang_thai(doc(sx_id)))
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/studio/{sx_id}")
    async def _st_luu(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            with _khoa:
                d = chuan(b, doc(sx_id))
                ghi(d)
            return tra(trang_thai(d))
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/xoa")
    async def _st_xoa(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            t = thu(sx_id)
            if (_viec.get(sx_id) or {}).get("dang"):
                raise ValueError("Đang chạy, dừng trước khi xoá.")
            shutil.rmtree(t, ignore_errors=True)
            return tra({"ok": True})
        except ValueError as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/kich-ban")
    async def _st_kb(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Chưa có AI để viết kịch bản (TISA Agent chưa nối mô hình AI).")
        try:
            b = await doc_json(request)
            d = chuan(b, doc(sx_id)) if b.get("y_tuong") else doc(sx_id)
            ghi(d)
            gop = T._chu(b.get("gop_y"), 1500)
            text = await asyncio.wait_for(ask(HE_KICH_BAN, cau_hoi_kich_ban(d, gop)), timeout=300)
            j = T.tach_json(text or "")
            if not j:
                raise ValueError("AI trả lời không đúng dạng, bấm viết lại.")
            with _khoa:
                d = ap_kich_ban(doc(sx_id), j)
                ghi(d)
            return tra(trang_thai(d))
        except asyncio.TimeoutError:
            return loi("AI viết kịch bản quá lâu, thử lại.")
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/tai-len")
    async def _st_tai(sx_id: str, request: Request):
        """multipart: tep, cho = tt:<mã thực thể> | anh:<cảnh> | video:<cảnh> | giong."""
        if not chu(request):
            return cam()
        try:
            doc(sx_id)
            form = await request.form(max_files=1, max_part_size=600 * 1024 ** 2)
            f, cho = form.get("tep"), str(form.get("cho") or "")
            if not hasattr(f, "read"):
                raise ValueError("Thiếu tệp.")
            duoi = os.path.splitext(str(getattr(f, "filename", "") or ""))[1].lower()
            loai = cho.split(":")[0]
            hop = {"tt": T.DUOI["anh"], "anh": T.DUOI["anh"], "video": T.DUOI["video"], "giong": T.DUOI["am"], "giongmau": T.DUOI["am"]}.get(loai)
            if not hop or duoi not in hop:
                raise ValueError("Loại tệp không hợp với ô này.")
            ten = "tl-%s-%s%s" % (loai, secrets.token_hex(4), duoi)
            with open(thu(sx_id) / ten, "wb") as out:
                while True:
                    k = await f.read(1024 * 1024)
                    if not k:
                        break
                    out.write(k)
            ma = cho.split(":", 1)[1] if ":" in cho else ""

            def ap(d):
                if loai == "tt":
                    for o in d["thuc_the"]:
                        if o["ma"] == ma:
                            o.update(anh=ten, url="", het=0, ai=False)
                elif loai in ("anh", "video"):
                    for c in d["canh"]:
                        if c["id"] == ma:
                            c[loai], c[loai + "_ok"] = ten, True
                            if loai == "anh":
                                c.update(video="", video_ok=False)
                elif loai == "giongmau":
                    d["y_tuong"]["giong"].update(nguon="nhan_ban", mau=ten)
                else:
                    d["y_tuong"]["giong"].update(nguon="tai_len", tep=ten)
            return tra(trang_thai(sua(sx_id, ap)))
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/flow")
    async def _st_flow_lam(sx_id: str, request: Request):
        """lam = mo (mở Flow để đăng nhập) | trang_thai | xong_nguoi (người dùng đã tự làm xong bước cần họ)."""
        if not chu(request):
            return cam()
        import tisa_video_flow as F
        _VONG["vong"] = asyncio.get_running_loop()
        try:
            b = await doc_json(request)
            lam = b.get("lam")
            thu(sx_id)
            if lam == "mo":
                await F.mo_flow()
            elif lam == "xong_nguoi":
                fv = _flow_viec.get(sx_id)
                if fv is not None:
                    fv.can_nguoi = ""
            return tra({"ok": True, "flow": await F.trang_thai_flow()})
        except (ValueError, RuntimeError, OSError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/tao")
    async def _st_tao(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            viec = b.get("viec")
            if viec not in ("tham_chieu", "anh", "hinh", "video", "giong", "ghep", "tat_ca", "dong_bo", "bo_dong_bo"):
                raise ValueError("Việc không hợp lệ.")
            d = doc(sx_id)
            if viec == "tat_ca" and not d.get("canh"):
                if ask is None:
                    raise ValueError("Chưa có AI để viết kịch bản.")
                text = await asyncio.wait_for(ask(HE_KICH_BAN, cau_hoi_kich_ban(d)), timeout=300)
                j = T.tach_json(text or "")
                if not j:
                    raise ValueError("AI trả lời không đúng dạng, bấm lại.")
                with _khoa:
                    ghi(ap_kich_ban(doc(sx_id), j))
            _VONG["vong"] = asyncio.get_running_loop()
            ids = [str(x)[:12] for x in (b.get("ids") or [])][:30]
            chay_viec(sx_id, viec, ids, tu_dong=bool(b.get("tu_dong")))
            return tra(trang_thai(doc(sx_id)))
        except asyncio.TimeoutError:
            return loi("AI viết kịch bản quá lâu, thử lại.")
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/studio/{sx_id}/dung")
    async def _st_dung(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        if sx_id in _viec:
            _viec[sx_id]["huy"] = True
        return tra({"ok": True})

    @app.post("/tisa-video/api/studio/{sx_id}/nghe-thu")
    async def _st_nghe(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            g = b.get("giong") if isinstance(b.get("giong"), dict) else {}
            ten = "nghe-%s.wav" % secrets.token_hex(3)
            text = T._chu(b.get("chu"), 300) or "Xin chào, đây là giọng đọc thử cho video của bạn."
            for f in thu(sx_id).glob("nghe-*.wav"):
                f.unlink()
            await asyncio.to_thread(doc_giong, [(text, ten)], g, thu(sx_id))
            return tra({"ok": True, "tep": ten})
        except (ValueError, FileNotFoundError, RuntimeError, subprocess.SubprocessError) as e:
            return loi(str(e))

    @app.get("/tisa-video/api/studio/{sx_id}/flow.txt")
    async def _st_flow(sx_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            return PlainTextResponse(goi_flow(doc(sx_id)), headers={"content-disposition": 'attachment; filename="flow-prompt.txt"'})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.get("/tisa-video/api/studio/{sx_id}/tep/{ten}")
    async def _st_tep(sx_id: str, ten: str, request: Request):
        if not chu(request):
            return cam()
        try:
            f = thu(sx_id) / ten
        except ValueError:
            return loi("Sai mã.", 404)
        if not TEP_RE.match(ten) or not f.is_file():
            return loi("Không thấy tệp.", 404)
        kieu = T.MIME.get(f.suffix.lower()) or ("image/png" if f.suffix.lower() == ".png" else ("image/jpeg" if f.suffix.lower() in (".jpg", ".jpeg") else ("audio/wav" if f.suffix.lower() == ".wav" else None)))
        return FileResponse(f, media_type=kieu, headers={"cache-control": "private, max-age=3600"})
