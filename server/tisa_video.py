"""Trình dựng video (Đợt 1 V4.10, Đợt 2 V4.11): học viên tự dựng video ngắn 9:16 (Reels/TikTok) ngay trong TISA Agent.

Đợt 2: phụ đề tự động khớp từng từ, cắt khoảng lặng và tiếng đệm, kho hiệu ứng âm thanh (dashboard/tisa-video/sfx),
mẫu chữ phối hợp có chuyển động, zoom nhấn nhịp, "AI làm giúp" theo mẫu edit (nghe lời nói ở tisa_video_nghe.py).

Giao diện: dashboard/tisa-video/ (HTML/CSS/JS thuần, mở trong khung phủ qua TISADoiQuan.moTrang("/tisa-video/")).
Xem trước chạy hẳn trong trình duyệt (thẻ video + lớp canvas vẽ chữ/hình), không cần dựng mới xem được.

Dữ liệu: STATE_DIR/video/<id>/du-an.json (cảnh, khối chữ, hình, âm thanh, thời điểm) + media/ (tệp học viên tải lên)
+ xuat/ (video đã xuất). Đổi gốc bằng env TISA_VIDEO_DIR.

Xuất video: ffmpeg trên máy (TISA_FFMPEG, PATH, Homebrew, gói imageio-ffmpeg). Chữ, hình, phụ đề được TRÌNH DUYỆT vẽ
sẵn thành chuỗi ảnh PNG trong suốt kèm thời lượng (giữ đúng font tiếng Việt và chuyển động, giống hệt lúc xem trước),
máy chủ ghép thành một luồng rồi chồng lên video. Chạy nền, có tiến độ, tệp ra tải về được.

AI dựng nháp: bộ não chính (main._coach_ask) đề xuất cảnh + chữ dạng JSON, đổ lên timeline; học viên sửa tay tiếp.

Mọi đường tự kiểm quyền chủ máy (chu(request)); tiền tố /tisa-video/ KHÔNG nằm trong danh sách công khai của main.py,
nên cổng đăng nhập vẫn chặn trước.
"""
from __future__ import annotations

import asyncio
import base64
import json
import os
import re
import secrets
import shutil
import tempfile
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, Optional

from fastapi import Request

import tisa_video_nghe as tvn
import tisa_video_kho as kho
import tisa_video_mau as tvm
import tisa_video_broll_ai as tvb

try:
    import config as _cfg
    STATE_DIR = Path(_cfg.STATE_DIR)
except Exception:  # noqa: BLE001 - chạy rời (harness thử) thì lấy env
    STATE_DIR = Path(os.getenv("TISA_STATE_DIR") or Path(__file__).resolve().parent)

ROOT = Path(__file__).resolve().parent.parent
TRANG = ROOT / "dashboard" / "tisa-video"
KHO_SFX = TRANG / "sfx"

W_MAC, H_MAC, FPS = 1080, 1920, 30
# Tỷ lệ khung: (rộng, cao) ở bản Full HD. Cạnh ngắn luôn là 1080.
TI_LE = {"9:16": (1080, 1920), "16:9": (1920, 1080), "1:1": (1080, 1080), "4:5": (1080, 1350)}


def co_xuat(d: dict, nhe: bool = False) -> tuple:
    w, h = TI_LE.get(d.get("ti_le") or "9:16", TI_LE["9:16"])
    if nhe:            # bản nhẹ: cạnh ngắn 720
        w, h = w * 2 // 3, h * 2 // 3
    return w - w % 2, h - h % 2
LAN = {"video": "video", "phu": "phu", "hinh": "hinh", "chu1": "chu", "chu2": "chu", "chu3": "chu", "am1": "am", "am2": "am"}
DUOI = {
    "video": {".mp4", ".mov", ".m4v", ".webm", ".mkv", ".avi"},
    "anh": {".jpg", ".jpeg", ".png", ".webp", ".gif"},
    "am": {".mp3", ".m4a", ".aac", ".wav", ".ogg", ".opus", ".flac"},
}
MIME = {".mp4": "video/mp4", ".mov": "video/quicktime", ".m4v": "video/mp4", ".webm": "video/webm", ".mkv": "video/x-matroska",
        ".avi": "video/x-msvideo", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
        ".gif": "image/gif", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".wav": "audio/wav",
        ".ogg": "audio/ogg", ".opus": "audio/ogg", ".flac": "audio/flac"}
TAI_LEN_TOI_DA = 4 * 1024 ** 3          # 4 GB một tệp
JSON_TOI_DA = 60 * 1024 ** 2            # gói xuất có ảnh PNG chữ/hình
KHOI_TOI_DA = 1500                      # phụ đề tự động tạo nhiều khối chữ
KHUNG_TOI_DA = 20000                    # số đoạn ảnh của lớp chữ/hình khi xuất
ANH_TOI_DA = 8000
XUAT_TOI_DA = 1536 * 1024 ** 2          # tổng ảnh PNG gửi lên khi xuất
MEDIA_TOI_DA = 200
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{3,40}$")
TEP_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$")


def goc() -> Path:
    p = Path(os.getenv("TISA_VIDEO_DIR") or (STATE_DIR / "video"))
    p.mkdir(parents=True, exist_ok=True)
    return p


def thu_muc(da_id: str) -> Path:
    if not ID_RE.match(da_id or ""):
        raise ValueError("Mã dự án không hợp lệ.")
    return goc() / da_id


def _iso() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%S")


def _so(v: Any, mac: float = 0.0, nho: float = -1e9, lon: float = 1e9) -> float:
    try:
        f = float(v)
    except (TypeError, ValueError):
        return mac
    if f != f:  # NaN
        return mac
    return max(nho, min(lon, f))


def _chu(v: Any, n: int = 200) -> str:
    return str(v if v is not None else "")[:n]


_MAU_RE = re.compile(r"^(#[0-9a-fA-F]{3,8}|rgba?\([0-9., %]+\)|transparent)?$")


def _mau(v: Any) -> str:
    s = _chu(v, 40).strip()
    return s if _MAU_RE.match(s) else ""


# ---------------------------------------------------------------- ffmpeg
_ff_cache: Dict[str, Any] = {}


_PIP = {"dang": 0}
_khoa_goi = threading.Lock()


def _quen_goi() -> None:
    """Cho Python nhìn lại các gói vừa cài. Hai trang hỏi cùng lúc thì hàm của Python tự vấp (KeyError), nên làm lần lượt và bỏ qua lỗi đó."""
    import importlib
    with _khoa_goi:
        try:
            importlib.invalidate_caches()
        except (KeyError, RuntimeError):
            pass


def _ffmpeg_goi() -> List[str]:
    """ffmpeg nằm trong gói imageio-ffmpeg. Tìm thẳng tệp, KHÔNG import gói: trang hỏi trạng thái liên tục, import đúng lúc pip
    đang chép dở thì Python nhớ mãi bản dở đó, cài xong vẫn báo thiếu tới khi khởi động lại. Đang cài thì coi như chưa có."""
    if _PIP["dang"]:
        return []
    try:
        import importlib.util
        _quen_goi()
        sp = importlib.util.find_spec("imageio_ffmpeg")
        thu = Path(sp.origin).parent / "binaries" if sp and sp.origin else None
        return [str(x) for x in sorted(thu.glob("ffmpeg-*"), reverse=True)] if thu and thu.is_dir() else []
    except Exception:  # noqa: BLE001
        return []


def tim_ffmpeg(lam_moi: bool = False) -> str:
    """Đường tới ffmpeg dùng được, hoặc "" nếu máy chưa có."""
    if not lam_moi and "p" in _ff_cache:
        return _ff_cache["p"]
    ung_vien: List[str] = []
    if os.getenv("TISA_FFMPEG"):
        ung_vien.append(os.environ["TISA_FFMPEG"])
    w = shutil.which("ffmpeg")
    if w:
        ung_vien.append(w)
    ung_vien += ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg",
                 str(STATE_DIR / "bin" / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg"))]
    ung_vien += _ffmpeg_goi()
    tim = ""
    for p in ung_vien:
        if p and os.path.isfile(p) and os.access(p, os.X_OK):
            try:
                r = subprocess.run([p, "-hide_banner", "-filters"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=20,
                                   **_an_cua_so())
            except Exception:  # noqa: BLE001
                continue
            # Bản ffmpeg rút gọn (vd. bản kèm Remotion) thiếu overlay: không dựng được chữ chồng lên video.
            if r.returncode == 0 and " overlay " in r.stdout and " concat " in r.stdout:
                tim = p
                break
    _ff_cache["p"] = tim
    _ff_cache.pop("enc", None)
    return tim


def _an_cua_so() -> dict:
    if os.name == "nt":
        return {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0)}
    return {}


def _truoc_lenh_nang() -> List[str]:
    """(V6.34) VPS nhân ít: xuất video nhường máy cho ô chat. Máy cá nhân: rỗng."""
    try:
        import tisa_do_nghe
        return tisa_do_nghe.nhe()
    except Exception:  # noqa: BLE001
        return []


def bo_ma_hoa(ff: str) -> List[str]:
    if "enc" in _ff_cache:
        return _ff_cache["enc"]
    try:
        out = subprocess.run([ff, "-hide_banner", "-encoders"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=20, **_an_cua_so()).stdout
    except Exception:  # noqa: BLE001
        out = ""
    if " libx264 " in out:
        enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20"]
    elif " h264_videotoolbox " in out:
        enc = ["-c:v", "h264_videotoolbox", "-b:v", "8M"]
    else:
        enc = ["-c:v", "mpeg4", "-q:v", "3"]
    _ff_cache["enc"] = enc
    return enc


def huong_dan_cai() -> str:
    py = sys.executable or "python3"
    if sys.platform == "darwin":
        return ("Máy chưa có ffmpeg để xuất video. Cách nhanh: bấm \"Cài giúp\" (TISA Agent tự cài gói imageio-ffmpeg), "
                "hoặc mở Terminal chạy: \"%s\" -m pip install imageio-ffmpeg. Nếu đã có Homebrew: brew install ffmpeg." % py)
    if os.name == "nt":
        return ("Máy chưa có ffmpeg để xuất video. Bấm \"Cài giúp\", hoặc mở PowerShell chạy: winget install Gyan.FFmpeg "
                "(xong thì khởi động lại TISA Agent).")
    return "Máy chưa có ffmpeg để xuất video. Bấm \"Cài giúp\" hoặc cài bằng trình quản lý gói: sudo apt install ffmpeg."


_cai = {"dang": False, "loi": "", "xong": False}


def cai_ffmpeg_nen() -> None:
    """Cài gói imageio-ffmpeg (có sẵn ffmpeg đầy đủ) vào chính Python đang chạy TISA Agent. Chủ máy bấm nút mới chạy."""
    if _cai["dang"]:
        return
    _cai.update(dang=True, loi="", xong=False)

    def chay():
        try:
            e = _pip(["imageio-ffmpeg"])
            if e:
                _cai["loi"] = e
            else:
                import site
                _quen_goi()
                try:
                    for d in site.getsitepackages():
                        if d not in sys.path:
                            sys.path.append(d)
                except Exception:  # noqa: BLE001
                    pass
                if not tim_ffmpeg(lam_moi=True):
                    _cai["loi"] = "Đã cài gói nhưng chưa tìm thấy ffmpeg. Khởi động lại TISA Agent rồi thử lại."
                else:
                    _cai["xong"] = True
        except Exception as e:  # noqa: BLE001
            _cai["loi"] = "%s: %s" % (type(e).__name__, e)
        finally:
            _cai["dang"] = False
    threading.Thread(target=chay, daemon=True, name="tisa-video-cai-ffmpeg").start()


# ---------------------------------------------------------------- Bộ công cụ edit: kiểm tra và cài một chạm
CONG_CU = [  # id, tên, dùng để, gói pip (hoặc ""), bắt buộc, dung lượng tải
    ("ffmpeg", "Bộ dựng và xuất video (ffmpeg)", "Xuất video, cắt ghép, đo nhịp cắt, làm ảnh xem trước", "imageio-ffmpeg", True, "khoảng 40 MB"),
    ("yt_dlp", "Tải video từ link (yt-dlp)", "Nhân bản mẫu từ link Facebook, TikTok, YouTube", "yt-dlp", True, "khoảng 5 MB"),
    ("pillow", "Xử lý ảnh (Pillow)", "Ảnh xem trước và bảng màu khi nhân bản mẫu", "pillow", True, "khoảng 5 MB"),
    ("nghe", "Nghe lời nói làm phụ đề (chạy offline)", "Tự làm phụ đề khi máy không có khoá nghe online", "", False, "khoảng 1 GB"),
    ("mat", "Nhận diện khuôn mặt (OpenCV)", "Tự tìm vùng mặt: chữ, graphic không che mặt; khung tròn người nói khi có B-roll", "opencv-python-headless>=4.10,<5", False, "khoảng 40 MB"),
]
_cc: Dict[str, Any] = {"dang": False, "buoc": "", "loi": "", "xong": []}


def _co_goi(mod: str) -> bool:
    import importlib.util
    _quen_goi()
    try:
        return importlib.util.find_spec(mod) is not None
    except Exception:  # noqa: BLE001
        return False


def _co_mat() -> bool:
    """OpenCV 5 đã bỏ CascadeClassifier (bộ tìm mặt đang dùng): chỉ bản 4 mới tính là có. Đọc số bản, không nạp thư viện."""
    if not _co_goi("cv2"):
        return False
    from importlib import metadata
    for g in ("opencv-python-headless", "opencv-python", "opencv-contrib-python-headless", "opencv-contrib-python"):
        try:
            return metadata.version(g).split(".")[0] == "4"
        except metadata.PackageNotFoundError:
            continue
    return False


def trang_thai_cong_cu(co_nghe_chung: bool = False) -> dict:
    co = {"ffmpeg": bool(tim_ffmpeg(lam_moi=not _ff_cache.get("p"))), "yt_dlp": _co_goi("yt_dlp"), "pillow": _co_goi("PIL"),
          "nghe": bool(tvn.bo_nghe_co()) or co_nghe_chung, "mat": _co_mat()}
    ds = [{"id": i, "ten": t, "dung_de": d, "bat_buoc": b, "dung_luong": dl, "co": co[i]} for i, t, d, _g, b, dl in CONG_CU]
    thieu = [x["id"] for x in ds if x["bat_buoc"] and not x["co"]]
    return {"ds": ds, "thieu": thieu, "du": not thieu, "dang_cai": _cc["dang"], "buoc": _cc["buoc"], "loi": _cc["loi"],
            "nghe_cai": _nghe_cai()}


def _pip(goi: List[str], truoc: Optional[List[str]] = None) -> str:
    """Cài gói vào chính Python đang chạy TISA Agent. Trả "" nếu được, ngược lại là lỗi. `truoc`: lệnh đứng trước, vd. nice để nhường máy."""
    lenh = (truoc or []) + [sys.executable, "-m", "pip", "install", "--disable-pip-version-check", "-q", "--upgrade"] + goi
    _PIP["dang"] += 1
    try:
        r = subprocess.run(lenh, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1800, **_an_cua_so())
        if r.returncode != 0 and "No module named pip" in (r.stderr or "") + (r.stdout or ""):
            subprocess.run([sys.executable, "-m", "ensurepip", "--upgrade"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600, **_an_cua_so())
            r = subprocess.run(lenh, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1800, **_an_cua_so())
    finally:
        _PIP["dang"] -= 1
    return "" if r.returncode == 0 else (r.stderr or r.stdout or "pip lỗi")[-600:]


def cai_cong_cu_nen(ids: List[str]) -> None:
    """Tải và cài các công cụ còn thiếu (chạy nền). Chủ máy bấm "Cài đặt ngay" mới chạy."""
    if _cc["dang"] or _cai["dang"]:
        return
    _cc.update(dang=True, buoc="Chuẩn bị", loi="", xong=[])

    def chay():
        try:
            tt = trang_thai_cong_cu()
            can = [x for x in tt["ds"] if x["id"] in ids and not x["co"]]
            goi = [g for i, _t, _d, g, _b, _dl in CONG_CU if g and i in [x["id"] for x in can]]
            if goi:
                _cc["buoc"] = "Đang tải và cài: " + ", ".join(x["ten"] for x in can if x["id"] != "nghe")
                e = _pip(goi)
                if e:
                    _cc["loi"] = "Chưa cài được: " + e
                    return
                import site
                try:
                    for d in site.getsitepackages():
                        if d not in sys.path:
                            sys.path.append(d)
                except Exception:  # noqa: BLE001
                    pass
                tim_ffmpeg(lam_moi=True)
            if any(x["id"] == "nghe" for x in can):
                _cc["buoc"] = "Đang cài bộ nghe offline (khoảng 1 GB, chạy tiếp ở nền)"
                try:
                    import tisa_do_nghe  # type: ignore
                    # (V6.34) Luồng này không có vòng asyncio nên gọi optional_tools.bat_dau_cai ở đây là lỗi ngay, trước giờ bấm cài bộ nghe không được.
                    threading.Thread(target=tisa_do_nghe._doi_cong_cu, args=("local_ear", 3600), daemon=True, name="tisa-cai-bo-nghe").start()
                except Exception as e:  # noqa: BLE001
                    _cc["loi"] = "Máy này chưa cài được bộ nghe offline: %s" % e
            con = trang_thai_cong_cu()["thieu"]
            if not _cc["loi"] and any(i in con for i in ids):
                _cc["loi"] = "Đã cài nhưng TISA Agent chưa nhận. Khởi động lại TISA Agent rồi mở lại trang này."
            _cc["xong"] = [i for i in ids if i not in con]
            _cc["buoc"] = "Xong"
        except Exception as e:  # noqa: BLE001
            _cc["loi"] = "%s: %s" % (type(e).__name__, e)
        finally:
            _cc["dang"] = False
    threading.Thread(target=chay, daemon=True, name="tisa-video-cai-cong-cu").start()


_DUR_RE = re.compile(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)")
_VID_RE = re.compile(r"Stream #[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b")
_ROT_RE = re.compile(r"rotation of (-?\d+(?:\.\d+)?) degrees|rotate\s*:\s*(-?\d+)")


def tham_do(tep: Path) -> dict:
    """Đọc độ dài, cỡ khung, có tiếng hay không bằng ffmpeg -i (khỏi cần ffprobe)."""
    ff = tim_ffmpeg()
    if not ff:
        return {}
    try:
        r = subprocess.run([ff, "-hide_banner", "-i", str(tep)], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60, **_an_cua_so())
    except Exception:  # noqa: BLE001
        return {}
    s = r.stderr or ""
    ra: dict = {}
    m = _DUR_RE.search(s)
    if m:
        ra["dai"] = round(int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)), 3)
    m = _VID_RE.search(s)
    if m:
        w, h = int(m.group(1)), int(m.group(2))
        rm = _ROT_RE.search(s)
        if rm and abs(round(float(rm.group(1) or rm.group(2) or 0))) % 180 == 90:
            w, h = h, w
        ra["w"], ra["h"] = w, h
    ra["co_am"] = bool(re.search(r"Stream #[^\n]*Audio:", s))
    return ra


# ---------------------------------------------------------------- dự án
# ---------------------------------------------------------------- Cộng sự: dự án tổng, gửi duyệt, sếp duyệt
TRANG_THAI = {"dang_lam": "Đang làm", "cho_duyet": "Chờ duyệt", "can_sua": "Cần sửa", "da_duyet": "Đã duyệt"}


def _tep_tong() -> Path:
    return goc() / "_du-an-tong.json"


def doc_tong() -> List[dict]:
    try:
        d = json.loads(_tep_tong().read_text(encoding="utf-8"))
        return [x for x in (d.get("ds") or []) if isinstance(x, dict) and x.get("id")]
    except Exception:  # noqa: BLE001
        return []


def ghi_tong(ds: List[dict]) -> None:
    f = _tep_tong()
    f.parent.mkdir(parents=True, exist_ok=True)
    tam = f.with_suffix(".tam")
    tam.write_text(json.dumps({"ds": ds}, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tam, f)


def chuan_cong_tac(c: Any) -> dict:
    c = c if isinstance(c, dict) else {}
    nl = c.get("nguoi_lam") if isinstance(c.get("nguoi_lam"), dict) else {}
    ls = [x for x in (c.get("lich_su") or []) if isinstance(x, dict)][-60:]
    return {"trang_thai": c.get("trang_thai") if c.get("trang_thai") in TRANG_THAI else "dang_lam",
            "nguoi_lam": {"id": _chu(nl.get("id"), 60), "ten": _chu(nl.get("ten"), 80)} if nl.get("id") else {},
            "tep": _chu(c.get("tep"), 160), "gui_luc": _chu(c.get("gui_luc"), 40), "duyet_luc": _chu(c.get("duyet_luc"), 40),
            "nhan_xet": _chu(c.get("nhan_xet"), 3000), "lich_su": ls}


def ghi_lich_su(d: dict, ai: dict, viec: str, ghi_chu: str = "") -> dict:
    c = chuan_cong_tac(d.get("cong_tac"))
    c["lich_su"] = (c["lich_su"] + [{"luc": _iso(), "ai": _chu(ai.get("ten"), 80), "viec": _chu(viec, 60), "ghi": _chu(ghi_chu, 3000)}])[-60:]
    d["cong_tac"] = c
    return c


def du_an_moi(ten: str, nhom: str = "", ai: Optional[dict] = None) -> dict:
    da_id = time.strftime("%y%m%d") + "-" + secrets.token_hex(3)
    d = {"id": da_id, "ten": _chu(ten or "Video mới", 120), "tao_luc": _iso(), "sua_luc": _iso(),
         "w": W_MAC, "h": H_MAC, "fps": FPS, "media": [], "khoi": []}
    if nhom and any(t.get("id") == nhom for t in doc_tong()):
        d["nhom"] = nhom
    if ai:
        d["cong_tac"] = chuan_cong_tac({"nguoi_lam": {"id": ai.get("id"), "ten": ai.get("ten")}})
    t = thu_muc(da_id)
    (t / "media").mkdir(parents=True, exist_ok=True)
    ghi(d)
    return d


def ghi(d: dict) -> None:
    t = thu_muc(d["id"])
    t.mkdir(parents=True, exist_ok=True)
    tam = t / "du-an.json.tam"
    tam.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tam, t / "du-an.json")


def doc(da_id: str) -> dict:
    f = thu_muc(da_id) / "du-an.json"
    if not f.is_file():
        raise FileNotFoundError("Không thấy dự án.")
    return json.loads(f.read_text(encoding="utf-8"))


def liet_ke() -> List[dict]:
    ra = []
    for f in goc().glob("*/du-an.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            continue
        tong = max([_so(k.get("bd")) + _so(k.get("dai")) for k in d.get("khoi") or []] or [0])
        c = d.get("cong_tac") if isinstance(d.get("cong_tac"), dict) else {}
        ra.append({"id": d.get("id"), "ten": d.get("ten"), "sua_luc": d.get("sua_luc"), "so_khoi": len(d.get("khoi") or []),
                   "dai": round(tong, 1), "nhom": d.get("nhom") or "", "trang_thai": c.get("trang_thai") or "",
                   "nguoi_lam": (c.get("nguoi_lam") or {}).get("ten") or "", "gui_luc": c.get("gui_luc") or ""})
    ra.sort(key=lambda x: str(x.get("sua_luc") or ""), reverse=True)
    return ra


def chuan_media(m: Any) -> Optional[dict]:
    if not isinstance(m, dict) or not TEP_RE.match(str(m.get("file") or "")):
        return None
    loai = str(m.get("loai") or "")
    if loai not in DUOI:
        return None
    ra = {"id": _chu(m.get("id"), 40), "ten": _chu(m.get("ten"), 160), "file": str(m["file"]), "loai": loai,
          "dai": round(_so(m.get("dai"), 0, 0, 36000), 3), "w": int(_so(m.get("w"), 0, 0, 20000)),
          "h": int(_so(m.get("h"), 0, 0, 20000)), "co_am": bool(m.get("co_am", loai != "anh"))}
    if m.get("sfx"):
        ra["sfx"] = True       # hiệu ứng âm lấy từ kho (không đem đi nghe lời, không làm phụ đề)
    if m.get("nhac"):
        ra["nhac"] = True      # nhạc nền từ kho (không nghe lời; khi xuất tự nhỏ xuống lúc có giọng nói)
    if m.get("kho"):
        ra["kho"] = _chu(m.get("kho"), 20)     # lấy từ Kho chung (broll/nhac/sfx): biết nguồn để AI không chèn trùng
    return ra


# Chuyển cảnh vào đầu khối (video chính: ở chỗ cắt; B-roll: lúc xuất hiện). Trang dựng xem trước y hệt (video.js CHUYEN).
CHUYEN_CANH = ("mo", "zoom", "truot", "giat", "flash", "den", "glitch", "rung", "trai", "len")


# ---------------------------------------------------------------- Màu sắc và làm đẹp (trang dựng xem trước bằng cùng công thức: video.js thamSoMau)
BO_LOC = {   # bộ lọc màu: cộng vào thanh trượt của người dùng (thang -100..100)
    "": {}, "trong_treo": {"sang": 6, "tuong_phan": 10, "bao_hoa": 12, "nhiet": -6},
    "am_ap": {"nhiet": 28, "bao_hoa": 8, "sang": 3}, "tuoi_sang": {"sang": 10, "bao_hoa": 25, "tuong_phan": 6},
    "dien_anh": {"tuong_phan": 18, "bao_hoa": -18, "nhiet": -10, "toi_goc": 45}, "lanh": {"nhiet": -30, "tuong_phan": 6},
    "hoai_co": {"bao_hoa": -35, "nhiet": 25, "tuong_phan": -8, "toi_goc": 30}, "da_dep": {"sang": 6, "nhiet": 10, "tuong_phan": -6, "bao_hoa": 6},
    "den_trang": {"bao_hoa": -100, "tuong_phan": 15}, "ruc_ro": {"bao_hoa": 40, "tuong_phan": 14}, "dem_toi": {"sang": -10, "tuong_phan": 22, "nhiet": -18, "toi_goc": 55},
}
_KHOA_MAU = ("sang", "tuong_phan", "bao_hoa", "nhiet", "sac", "toi_goc")


def chuan_mau(x: Any) -> Optional[dict]:
    if not isinstance(x, dict):
        return None
    ra: dict = {"loc": x.get("loc") if x.get("loc") in BO_LOC else ""}
    for k in _KHOA_MAU:
        ra[k] = int(_so(x.get(k), 0, -100 if k != "toi_goc" else 0, 100))
    if x.get("broll"):
        ra["broll"] = True
    return ra if (ra["loc"] or any(ra[k] for k in _KHOA_MAU)) else None


def chuan_dep(x: Any) -> Optional[dict]:
    if not isinstance(x, dict):
        return None
    ra = {k: int(_so(x.get(k), 0, 0, 100)) for k in ("min", "trang", "bop")}
    return ra if any(ra.values()) else None


def tham_so_mau(m: dict) -> dict:
    """Ma trận 3x3 (bão hoà + nhiệt độ + sắc) và hệ số tương phản/sáng (độ dốc, chặn) trên thang 0..1."""
    p = BO_LOC.get(m.get("loc") or "", {})
    v = {k: max(-100, min(100, int(m.get(k) or 0) + int(p.get(k, 0)))) for k in _KHOA_MAU}
    b, c, s, t, g = v["sang"] / 100 * 0.25, v["tuong_phan"] / 100 * 0.5, 1 + v["bao_hoa"] / 100, v["nhiet"] / 100, v["sac"] / 100
    lr, lg, lb = 0.2126, 0.7152, 0.0722
    sat = [[lr * (1 - s) + s, lg * (1 - s), lb * (1 - s)], [lr * (1 - s), lg * (1 - s) + s, lb * (1 - s)], [lr * (1 - s), lg * (1 - s), lb * (1 - s) + s]]
    nh = [1 + 0.16 * t + 0.04 * g, 1 + 0.03 * t - 0.1 * g, 1 - 0.16 * t + 0.04 * g]
    M = [[sat[i][j] * nh[i] for j in range(3)] for i in range(3)]
    return {"M": M, "doc": 1 + c, "chan": -0.5 * c + b, "toi_goc": max(0, v["toi_goc"]) / 100}


def loc_mau(m: Optional[dict]) -> List[str]:
    """Chỉnh màu ngay trên YUV (nhanh, không đổi sang RGB): eq cho sáng/tương phản/bão hoà, lutyuv dịch U/V cho nhiệt độ và sắc."""
    if not m:
        return []
    p = BO_LOC.get(m.get("loc") or "", {})
    v = {k: max(-100, min(100, int(m.get(k) or 0) + int(p.get(k, 0)))) for k in _KHOA_MAU}
    ra = []
    if v["sang"] or v["tuong_phan"] or v["bao_hoa"]:
        ra.append("eq=brightness=%.3f:contrast=%.3f:saturation=%.3f" % (v["sang"] / 100 * 0.25, 1 + v["tuong_phan"] / 100 * 0.5, 1 + v["bao_hoa"] / 100))
    du = -v["nhiet"] / 100 * 16 + v["sac"] / 100 * 7      # ấm: U (xanh dương) giảm, V (đỏ) tăng; sắc hồng: cả hai tăng
    dv = v["nhiet"] / 100 * 16 + v["sac"] / 100 * 7
    if abs(du) > 0.4 or abs(dv) > 0.4:
        ra.append("lutyuv=u='clip(val%+.1f,0,255)':v='clip(val%+.1f,0,255)'" % (du, dv))
    return ra


def loc_toi_goc(m: Optional[dict]) -> List[str]:
    if not m:
        return []
    tg = tham_so_mau(m)["toi_goc"]
    return ["vignette=angle=%.3f" % (0.25 + 0.6 * tg)] if tg > 0.03 else []


def vung_mat(mat: Optional[dict]) -> tuple:
    m = mat if isinstance(mat, dict) and mat.get("w") else {"x": 0.5, "y": 0.33, "w": 0.3, "h": 0.2}
    return float(m["x"]), float(m["y"]), float(m["w"]), float(m["h"])


def _anh_ff(ff: str, W: int, H: int, fmt: str, bieu_thuc: str, ra: Path) -> Path:
    subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=%dx%d:d=1" % (W, H),
                    "-vf", "format=%s,geq=lum='%s'" % (fmt, bieu_thuc), "-frames:v", "1", str(ra)], check=True, timeout=120, **_an_cua_so())
    return ra


def ban_do_dep(ff: str, W: int, H: int, dep: dict, mat: Optional[dict], thu: Path) -> dict:
    """Ảnh phụ cho làm đẹp: bản đồ bóp mặt (xmap/ymap 16 bit cho remap) và mặt nạ vùng da (mịn/sáng da)."""
    fx, fy, fw, fh = vung_mat(mat)
    ra: dict = {}
    if dep.get("bop"):
        k = dep["bop"] / 100 * 0.13          # tối đa ~13%: hai má và cằm thon vào giữa
        cx, cy, rx, ry = fx * W, (fy + fh * 0.18) * H, fw * W * 0.62, fh * H * 0.62
        w = "exp(-2*(pow((X-%.1f)/%.1f,2)+pow((Y-%.1f)/%.1f,2)))" % (cx, rx, cy, ry)
        ra["x"] = _anh_ff(ff, W, H, "gray16le", "clip(X+(X-%.1f)*%.4f*%s,0,%d)" % (cx, k, w, W - 1), thu / "dep-x.png")
        ra["y"] = _anh_ff(ff, W, H, "gray16le", "Y", thu / "dep-y.png")
    if dep.get("min") or dep.get("trang"):
        a = max(dep.get("min", 0), dep.get("trang", 0)) / 100
        cx, cy, rx, ry = fx * W, (fy + fh * 0.1) * H, fw * W * 0.7, fh * H * 0.85
        ra["mn"] = _anh_ff(ff, W, H, "gray", "255*%.3f*clip(1.6-1.6*sqrt(pow((X-%.1f)/%.1f,2)+pow((Y-%.1f)/%.1f,2)),0,1)" % (a, cx, rx, cy, ry),
                           thu / "dep-mn.png")
    return ra


def _su_kien_chuyen(ev: List[tuple]) -> List[str]:
    """Chớp trắng / nháy đen / nhiễu màu tại các mốc giây: bộ lọc áp lên cả khung (sau B-roll và chữ)."""
    ra = []
    sang = [(t, 0.55) for t, kv in ev if kv == "flash"] + [(t, -0.85) for t, kv in ev if kv == "den"]
    if sang:
        bt = "+".join("%.2f*max(0,1-abs(t-%.3f)/%.3f)" % (a, t + 0.02, 0.16 if a > 0 else 0.2) for t, a in sang[:60])
        ra.append("eq=brightness='%s':eval=frame" % bt)
    nhieu = [t for t, kv in ev if kv == "glitch"]
    if nhieu:
        en = "+".join("between(t,%.3f,%.3f)" % (t, t + 0.14) for t in nhieu[:60])
        ra.append("rgbashift=rh=22:bh=-22:gv=6:enable='%s'" % en)
    return ra


def chuan_khoi(k: Any, media_ids: set) -> Optional[dict]:
    if not isinstance(k, dict):
        return None
    lan = str(k.get("lan") or "")
    if lan not in LAN:
        return None
    loai = LAN[lan]
    ra: dict = {"id": _chu(k.get("id"), 40) or secrets.token_hex(4), "lan": lan,
                "bd": round(_so(k.get("bd"), 0, 0, 36000), 3), "dai": round(_so(k.get("dai"), 1, 0.05, 36000), 3)}
    if k.get("nguon") in ("ai", "ket", "hook"):
        ra["nguon"] = k["nguon"]
    if k.get("ketThem"):
        ra["ketThem"] = round(_so(k.get("ketThem"), 0, 0, 10), 2)        # khối do "AI làm giúp" đặt: chạy lại thì thay, không chồng thêm
    if loai in ("video", "am", "phu"):
        if str(k.get("media") or "") not in media_ids:
            return None
        ra.update(media=str(k["media"]), cat=round(_so(k.get("cat"), 0, 0, 36000), 3), toc=round(_so(k.get("toc"), 1, 0.25, 4), 3),
                  am=round(_so(k.get("am"), 1, 0, 2), 3))
        if loai in ("video", "phu"):
            ra["khung"] = "vua" if k.get("khung") == "vua" else "day"
            ra["zoom"] = round(_so(k.get("zoom"), 1, 1, 3), 3)
            if loai == "video" and k.get("zm") in ("muot", "ra"):
                ra["zm"] = k["zm"]             # zoom mượt: phóng từ từ vào rồi lùi ra / phóng nhanh rồi lùi dần
            for kk in ("px", "py"):          # vị trí khung cắt khi lấp đầy: -1 trái/trên .. 0 giữa .. 1 phải/dưới
                if k.get(kk) not in (None, 0, "0"):
                    ra[kk] = round(_so(k.get(kk), 0, -1, 1), 4)
            if k.get("vao") in CHUYEN_CANH:
                ra["vao"] = k["vao"]           # chuyển cảnh vào: mờ, phóng, giật, chớp trắng, nháy đen, nhiễu, rung, trượt
            if loai == "phu" and k.get("bo_cuc") in BO_CUC:
                ra["bo_cuc"] = k["bo_cuc"]     # B-roll kèm người nói: khung tròn góc, khung bo góc, chia đôi
        if loai == "phu":                      # B-roll phủ lên video chính, mặc định tắt tiếng để giọng nói vẫn nghe
            ra["am"] = round(_so(k.get("am"), 0, 0, 2), 3)
        if loai == "am" and k.get("nhac"):
            ra["nhac"] = True                  # nhạc nền: tự nhỏ dưới giọng nói, mờ dần cuối video
            ra["mo_dan"] = round(_so(k.get("mo_dan"), 1.5, 0, 10), 2)
    elif loai == "hinh":
        if k.get("media") and str(k["media"]) in media_ids:
            ra["media"] = str(k["media"])
        else:
            ra["sticker"] = _chu(k.get("sticker"), 16) or "⭐"
        ra.update(x=_so(k.get("x"), 0.5, -1, 2), y=_so(k.get("y"), 0.5, -1, 2), rong=_so(k.get("rong"), 0.3, 0.02, 3),
                  xoay=_so(k.get("xoay"), 0, -360, 360), hieu_ung=_chu(k.get("hieu_ung"), 20))
        if k.get("nhom"):
            ra["nhom"] = _chu(k.get("nhom"), 20)
    else:  # chữ
        ra.update(chu=_chu(k.get("chu"), 2000), kieu=_chu(k.get("kieu"), 30), font=_chu(k.get("font"), 60),
                  dam=int(_so(k.get("dam"), 800, 100, 900)), co=_so(k.get("co"), 64, 8, 400), mau=_mau(k.get("mau")),
                  nen=_mau(k.get("nen")), vien=_mau(k.get("vien")), bong=bool(k.get("bong")),
                  x=_so(k.get("x"), 0.5, -1, 2), y=_so(k.get("y"), 0.5, -1, 2), can=k.get("can") if k.get("can") in ("left", "right") else "center",
                  hieu_ung=_chu(k.get("hieu_ung"), 20))
        # Đợt 2: phụ đề tự động (mốc từng từ, giây tính từ đầu khối), kiểu nhấn từ, màu chuyển, phát sáng, viết hoa.
        tu = []
        for w in (k.get("tu") or [])[:300] if isinstance(k.get("tu"), list) else []:
            if isinstance(w, dict) and str(w.get("w") or "").strip():
                x = {"w": _chu(w.get("w"), 60), "a": round(_so(w.get("a"), 0, 0, 36000), 3), "b": round(_so(w.get("b"), 0, 0, 36000), 3)}
                if w.get("n"):
                    x["n"] = 1
                tu.append(x)
        if tu:
            ra["tu"] = tu
        if k.get("pd"):
            ra["pd"] = 1
        for khoa in ("nhan", "nhom"):
            if k.get(khoa):
                ra[khoa] = _chu(k.get(khoa), 20)
        for khoa in ("mau_nhan", "mau2", "sang"):
            if _mau(k.get(khoa)):
                ra[khoa] = _mau(k.get(khoa))
        if k.get("hoa"):
            ra["hoa"] = True
        if k.get("rong"):
            ra["rong"] = _so(k.get("rong"), 0.88, 0.2, 2.5 if (k.get("gr") or k.get("cn")) else 1)
        gr = chuan_graphic(k.get("gr"))
        if gr:
            ra["gr"] = gr
        cn = chuan_chu_neon(k.get("cn"))
        if cn:
            ra["cn"] = cn
    return ra


def chuan_chu_neon(g: Any) -> Optional[dict]:
    """Khối "chữ hiệu ứng" (neon, vàng BĐS, viết tay…): {mau: mã mẫu, chu: [chữ từng dòng], mau1, mau2}."""
    if not isinstance(g, dict) or not re.match(r"^[a-z0-9_]{1,40}$", str(g.get("mau") or "")):
        return None
    ra = {"mau": str(g["mau"]), "chu": [_chu(x, 200) for x in (g.get("chu") or [])[:8]] if isinstance(g.get("chu"), list) else []}
    for kk in ("mau1", "mau2"):
        if _mau(g.get(kk)):
            ra[kk] = _mau(g.get(kk))
    return ra


def chuan_graphic(g: Any) -> Optional[dict]:
    """Khối graphic động theo bộ phong cách (Đợt 3): {pc: bộ, mau: mã mẫu, bo: kiểu bố cục, truong: {tên: giá trị}}."""
    if not isinstance(g, dict) or not g.get("bo"):
        return None
    ra = {"pc": _chu(g.get("pc"), 40), "mau": _chu(g.get("mau"), 20), "bo": _chu(g.get("bo"), 30)}
    tr = {}
    for kk, v in list((g.get("truong") or {}).items())[:24] if isinstance(g.get("truong"), dict) else []:
        if not re.match(r"^[a-z_0-9]{1,24}$", str(kk)):
            continue
        if isinstance(v, (int, float)) and not isinstance(v, bool):
            tr[kk] = v
        elif isinstance(v, list):
            tr[kk] = [_chu(x, 200) for x in v[:12]]
        else:
            tr[kk] = _chu(v, 600)
    ra["truong"] = tr
    if g.get("full"):
        ra["full"] = True               # nền phủ toàn khung (thẻ số lớn, chương, biểu đồ)
    if g.get("vao") in ("len", "pop", "trai", "zoom_ra", "phai", "lat", "nay", "xoay", "giat"):
        ra["vao"] = g["vao"]            # kiểu xuất hiện của graphic (vẽ ở trang, xuất theo khung ảnh)
    for kk in ("mau1", "mau2", "mau3", "mau_chu", "mau_nen"):
        if _mau(g.get(kk)):
            ra[kk] = _mau(g.get(kk))
    for kk in ("font1", "font2"):
        if g.get(kk):
            ra[kk] = _chu(g.get(kk), 60)
    if g.get("anh") and TEP_RE.match(str(g.get("anh"))):
        ra["anh"] = str(g["anh"])       # mã media ảnh/video trong dự án (ảnh chứng minh, logo)
    return ra


# Bố cục khi B-roll hiện: người nói vẫn thấy được (khung tròn ở góc, khung bo góc, chia đôi màn hình)
BO_CUC = ("tron_trai", "tron_phai", "tron_giua", "bo_phai", "bo_trai", "chia_tren", "chia_duoi")


def _chan(v: float) -> int:
    return max(2, int(round(v / 2.0)) * 2)


def _zoom_muot(k: dict, t0: float, z: float, W: int, H: int, mat: Optional[dict]) -> str:
    """Zoom mượt theo thời gian (khớp zoomTai ở trang dựng): phóng to quanh mặt người nói rồi cắt lại đủ khung.
    Dựng ở độ phân giải gấp đôi rồi thu nhỏ để chuyển động không bị giật từng điểm ảnh."""
    o = max(0.0, t0 - k["bd"])
    D = max(0.1, float(k["dai"]))
    if k.get("zm") == "ra":
        a = "clip((t+%.4f)/%.4f,0,1)" % (o, D)
        e = "(1-%s*%s*(3-2*%s))" % (a, a, a)
    else:
        R = min(0.6, D / 3)
        a = "clip(min((t+%.4f)/%.4f,(%.4f-t-%.4f)/%.4f),0,1)" % (o, R, D, o, R)
        e = "(%s*%s*(3-2*%s))" % (a, a, a)
    Z = "(1+%.4f*%s)" % (z - 1, e)
    px, py = (float(mat["x"]), float(mat["y"])) if isinstance(mat, dict) and mat.get("w") else (0.5, 0.42)
    # zoompan giữ khung ra cố định (scale eval=frame đổi cỡ từng khung làm ffmpeg thỉnh thoảng kẹt khi ghép nhiều đoạn)
    W2, H2 = W * 2, H * 2
    Z = Z.replace("t+", "it+").replace("-t-", "-it-")
    return ("scale=%d:%d,zoompan=z='%s':x='(iw-iw/zoom)*%.4f':y='(ih-ih/zoom)*%.4f':d=1:s=%dx%d:fps=%d"
            % (W2, H2, Z, px, py, W, H, FPS))


def khung_pip(bo: str, W: int, H: int, mat: Optional[dict]) -> dict:
    """Hình học bố cục B-roll kèm người nói (trang xem trước tính y hệt: video.js khungPip).
    br: chỗ đặt B-roll; cat: vùng cắt người nói trong khung gốc; dat: chỗ đặt người nói; hinh: tron | bo | vuong."""
    m = mat or {"x": 0.5, "y": 0.33, "w": 0.3, "h": 0.2}
    ngan = min(W, H)
    doc = H > W
    le = _chan(0.05 * ngan)
    day_duoi = int(0.2 * H) if doc else le          # khung dọc: chừa vùng chữ chú thích TikTok ở đáy
    fx, fy, fw, fh = m["x"] * W, m["y"] * H, m["w"] * W, m["h"] * H

    def cat_quanh(cw: float, ch: float, lech: float) -> tuple:
        cw, ch = min(cw, W), min(ch, H)
        x0 = max(0.0, min(W - cw, fx - cw / 2))
        y0 = max(0.0, min(H - ch, fy + lech - ch / 2))
        return (_chan(x0), _chan(y0), _chan(cw), _chan(ch))
    if bo in ("chia_tren", "chia_duoi"):
        nua = _chan(H / 2)
        tren = bo == "chia_tren"
        ch = max(fh * 3.2, H * 0.32)
        cw = ch * W / nua
        if cw > W:
            cw, ch = W, W * nua / W
        return {"br": (0, 0 if tren else H - nua, W, nua), "dat": (0, nua if tren else 0, W, H - nua), "hinh": "vuong",
                "cat": cat_quanh(cw, ch, fh * 0.35)}
    if bo.startswith("bo_"):
        dw = _chan(0.36 * W) if doc else _chan(0.42 * H * 0.8)
        dh = _chan(dw * 1.25)
        x = le if bo == "bo_trai" else W - dw - le
        sw = max(fw * 2.4, ngan * 0.3)
        return {"br": (0, 0, W, H), "dat": (_chan(x), _chan(H - dh - day_duoi), dw, dh), "hinh": "bo",
                "cat": cat_quanh(sw, sw * dh / dw, fh * 0.45)}
    d = _chan(0.38 * ngan)
    x = le if bo == "tron_trai" else (W - d - le if bo == "tron_phai" else (W - d) / 2)
    sw = max(fw * 2.2, ngan * 0.25)
    return {"br": (0, 0, W, H), "dat": (_chan(x), _chan(H - d - day_duoi), d, d), "hinh": "tron", "cat": cat_quanh(sw, sw, fh * 0.3)}


def _mat_na(thu: Path, hinh: str, w: int, h: int) -> tuple:
    """Ảnh mặt nạ (trắng = hiện) và viền trắng mảnh cho khung người nói. Không có Pillow: trả ("", "") (khung vuông)."""
    try:
        from PIL import Image, ImageDraw
    except Exception:  # noqa: BLE001
        return "", ""
    k = 3
    r = min(w, h) // 2 if hinh == "tron" else int(min(w, h) * 0.12)
    mn = Image.new("L", (w * k, h * k), 0)
    ImageDraw.Draw(mn).rounded_rectangle([0, 0, w * k - 1, h * k - 1], radius=r * k, fill=255)
    mn = mn.resize((w, h), Image.LANCZOS)
    vien = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0))
    dd = max(3, int(min(w, h) * 0.018)) * k
    ImageDraw.Draw(vien).rounded_rectangle([dd // 2, dd // 2, w * k - 1 - dd // 2, h * k - 1 - dd // 2], radius=max(1, r * k - dd // 2),
                                           outline=(255, 255, 255, 235), width=dd)
    vien = vien.resize((w, h), Image.LANCZOS)
    a = thu / ("pip-mn-%s-%dx%d.png" % (hinh, w, h))
    b = thu / ("pip-vien-%s-%dx%d.png" % (hinh, w, h))
    mn.save(a)
    vien.save(b)
    return str(a), str(b)


KET = ("mo_den", "mo_trang", "keo_gan", "nhac_keo", "the_ket")


def chuan_ket(k: Any) -> Optional[dict]:
    """Kiểu kết video: hình mờ dần (đen/trắng), phóng chậm rồi tối, nhạc ngân thêm, thẻ kết. Không có = cắt thẳng."""
    if not isinstance(k, dict) or k.get("kieu") not in KET:
        return None
    return {"kieu": k["kieu"], "dai": round(_so(k.get("dai"), 1.2, 0.4, 4), 2)}


def chuan_mat(m: Any) -> Optional[dict]:
    """Vùng mặt người nói trong khung xuất (tâm x, y và rộng w, cao h, tỉ lệ 0..1)."""
    if not isinstance(m, dict):
        return None
    try:
        r = {"x": _so(m.get("x"), 0.5, 0, 1), "y": _so(m.get("y"), 0.33, 0, 1), "w": _so(m.get("w"), 0.3, 0.03, 1), "h": _so(m.get("h"), 0.2, 0.03, 1)}
    except Exception:  # noqa: BLE001
        return None
    if m.get("tu_dong"):
        r["tu_dong"] = True
    return {k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()}


def chuan_du_an(d: dict, cu: dict) -> dict:
    media = [m for m in (chuan_media(x) for x in (d.get("media") or [])[:MEDIA_TOI_DA]) if m]
    # Tệp media chỉ được nhắc tới nếu có thật trong thư mục dự án (không cho trỏ ra ngoài).
    thu = thu_muc(cu["id"]) / "media"
    media = [m for m in media if (thu / m["file"]).is_file()]
    ids = {m["id"] for m in media}
    khoi = [k for k in (chuan_khoi(x, ids) for x in (d.get("khoi") or [])[:KHOI_TOI_DA]) if k]
    return {"id": cu["id"], "ten": _chu(d.get("ten") or cu.get("ten"), 120), "tao_luc": cu.get("tao_luc") or _iso(), "sua_luc": _iso(),
            "w": W_MAC, "h": H_MAC, "fps": FPS, "media": media, "khoi": khoi,
            "ti_le": d.get("ti_le") if d.get("ti_le") in TI_LE else (cu.get("ti_le") if cu.get("ti_le") in TI_LE else "9:16"),
            "thiet_lap": kho.chuan_tl(d.get("thiet_lap") if "thiet_lap" in d else cu.get("thiet_lap")),
            "mat": chuan_mat(d.get("mat") if "mat" in d else cu.get("mat")),
            "ket": chuan_ket(d.get("ket") if "ket" in d else cu.get("ket")),
            "mau": chuan_mau(d.get("mau") if "mau" in d else cu.get("mau")),
            "dep": chuan_dep(d.get("dep") if "dep" in d else cu.get("dep")),
            # nhóm và trạng thái duyệt chỉ đổi qua route riêng, trang lưu không ghi đè được
            **({"nhom": cu["nhom"]} if cu.get("nhom") else {}), **({"cong_tac": cu["cong_tac"]} if cu.get("cong_tac") else {})}


def da_xuat(da_id: str) -> List[dict]:
    t = thu_muc(da_id) / "xuat"
    if not t.is_dir():
        return []
    ra = []
    for f in sorted(t.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)[:20]:
        ra.append({"file": f.name, "luc": time.strftime("%d/%m %H:%M", time.localtime(f.stat().st_mtime)),
                   "mb": round(f.stat().st_size / 1048576, 1)})
    return ra


# ---------------------------------------------------------------- dựng (dùng chung logic với trình duyệt)
def doan_video(khoi: List[dict], tong: float) -> List[tuple]:
    """Chia làn Video thành các đoạn liền nhau [(t0, t1, khối|None)]. Chỗ chồng nhau: khối bắt đầu SAU nằm trên
    (giống video.js doanVideo)."""
    ds = [k for k in khoi if k["lan"] == "video"]
    moc = {0.0, tong}
    for k in ds:
        moc.add(min(tong, k["bd"]))
        moc.add(min(tong, k["bd"] + k["dai"]))
    moc_s = sorted(m for m in moc if 0 <= m <= tong)
    ra: List[list] = []
    for a, b in zip(moc_s, moc_s[1:]):
        if b - a < 1e-3:
            continue
        giua = (a + b) / 2
        phu = [(k["bd"], i, k) for i, k in enumerate(ds) if k["bd"] <= giua < k["bd"] + k["dai"]]
        k = max(phu, key=lambda x: (x[0], x[1]))[2] if phu else None
        if ra and ra[-1][2] is k:
            ra[-1][1] = b
        else:
            ra.append([a, b, k])
    return [tuple(x) for x in ra]


def _atempo(toc: float) -> str:
    ra, t = [], toc
    while t > 2.0:
        ra.append("atempo=2.0")
        t /= 2.0
    while t < 0.5:
        ra.append("atempo=0.5")
        t /= 0.5
    if abs(t - 1.0) > 1e-3:
        ra.append("atempo=%.4f" % t)
    return ",".join(ra)


def dung_lenh(d: dict, lop: Optional[Path], thu_tam: Path, ra: Path, ff: str, cao: int = 1920) -> tuple:
    """Lệnh ffmpeg dựng cả video. Trả (args, tổng giây)."""
    W, H = co_xuat(d, int(cao) in (720, 1280))
    media = {m["id"]: m for m in d.get("media") or []}
    khoi = d.get("khoi") or []
    tong = max([k["bd"] + k["dai"] for k in khoi] + [0.0])
    if tong <= 0.05:
        raise ValueError("Timeline đang trống.")
    tong = round(tong, 3)
    mdir = thu_muc(d["id"]) / "media"
    vao: List[str] = []
    loc: List[str] = []
    am: List[str] = []
    n = 0

    def them_vao(*a: str) -> int:
        nonlocal n
        vao.extend(a)
        n += 1
        return n - 1

    nhan_v = []
    su_kien: List[tuple] = []
    for i, (t0, t1, k) in enumerate(doan_video(khoi, tong)):
        dd = t1 - t0
        nhan = "v%d" % i
        m = media.get(k["media"]) if k else None
        if not k or not m:
            loc.append("color=c=black:s=%dx%d:r=%d:d=%.3f,format=yuv420p,setsar=1[%s]" % (W, H, FPS, dd, nhan))
            nhan_v.append(nhan)
            continue
        tep = str(mdir / m["file"])
        if k["khung"] == "vua":
            khung = "scale=%d:%d:force_original_aspect_ratio=decrease,pad=%d:%d:(ow-iw)/2:(oh-ih)/2:black" % (W, H, W, H)
        else:
            khung = "scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d:(iw-ow)*%.4f:(ih-oh)*%.4f" % (
                W, H, W, H, (1 + float(k.get("px") or 0)) / 2, (1 + float(k.get("py") or 0)) / 2)
        z = float(k.get("zoom") or 1)
        if z > 1.001 and k.get("zm") in ("muot", "ra"):
            khung += "," + _zoom_muot(k, t0, z, W, H, d.get("mat"))
        elif z > 1.001:       # phóng to giữa khung (zoom nhấn nhịp): cắt phần giữa rồi kéo lại đủ khung
            khung += ",crop=trunc(iw/%.4f/2)*2:trunc(ih/%.4f/2)*2,scale=%d:%d" % (z, z, W, H)
        vao_canh = k.get("vao") if abs(t0 - k["bd"]) < 0.02 and t0 > 0.05 else ""      # chỉ ở đầu khối, không ở chỗ bị tách giữa chừng
        if vao_canh in ("flash", "den", "glitch"):
            su_kien.append((t0, vao_canh))
        if vao_canh == "giat":       # phóng giật 13% rồi về khung trong 0,28 giây (hợp chỗ cắt nhảy)
            khung += (",zoompan=z='1+0.13*pow(max(0,1-it/0.28),2)':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.42':d=1:s=%dx%d:fps=%d" % (W, H, FPS))
        elif vao_canh == "rung":     # rung máy nhẹ 0,4 giây
            khung += (",scale=%d:%d,crop=%d:%d:x='(iw-ow)/2+18*sin(t*55)*max(0,1-t/0.4)':y='(ih-oh)/2+14*cos(t*47)*max(0,1-t/0.4)'"
                      % (_chan(W * 1.08), _chan(H * 1.08), W, H))
        elif vao_canh in ("zoom", "truot"):    # phóng nhẹ rồi về khung (0.45 giây)
            khung += (",scale=w='trunc(%d*(1+0.14*max(0,1-t/0.45))/2)*2':h='trunc(%d*(1+0.14*max(0,1-t/0.45))/2)*2':eval=frame,"
                      "crop=%d:%d" % (W, H, W, H))
        elif vao_canh == "mo":
            khung += ",fade=t=in:st=0:d=0.22"
        if m["loai"] == "anh":
            j = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % dd, "-i", tep)
            loc.append("[%d:v]%s,fps=%d,format=yuv420p,setsar=1,trim=duration=%.3f,setpts=PTS-STARTPTS[%s]" % (j, khung, FPS, dd, nhan))
        else:
            toc = k["toc"]
            nguon_bd = k["cat"] + (t0 - k["bd"]) * toc
            nguon_dai = dd * toc
            # Hình và tiếng đọc bằng hai đầu vào riêng: tiếng được trộn song song từ đầu (adelay+amix) còn hình ghép lần lượt (concat);
            # chung một đầu vào thì hàng đợi của đoạn sau đầy trước khi tới lượt và ffmpeg kẹt (hay gặp khi có zoom mượt).
            j = them_vao("-an", "-ss", "%.3f" % nguon_bd, "-t", "%.3f" % (nguon_dai + 0.1), "-i", tep)
            loc.append("[%d:v]setpts=(PTS-STARTPTS)/%.4f,%s,fps=%d,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=%.3f,"
                       "trim=duration=%.3f,setpts=PTS-STARTPTS[%s]" % (j, toc, khung, FPS, dd, dd, nhan))
            if m.get("co_am", True) and k["am"] > 0:
                j = them_vao("-vn", "-ss", "%.3f" % nguon_bd, "-t", "%.3f" % (nguon_dai + 0.1), "-i", tep)
                ta = _atempo(toc)
                ms = int(round(t0 * 1000))
                an = "a%d" % len(am)
                # Làm mượt chỗ cắt: mỗi đoạn tiếng nhỏ dần/lớn dần rất nhanh (25 ms) ở hai đầu nên không nghe "tách" hay giật
                mf = min(0.025, dd / 4)
                loc.append("[%d:a]asetpts=PTS-STARTPTS,%satrim=duration=%.3f,aresample=48000,aformat=channel_layouts=stereo,"
                           "afade=t=in:st=0:d=%.3f,afade=t=out:st=%.3f:d=%.3f,"
                           "volume=%.3f,adelay=%d:all=1[%s]" % (j, (ta + ",") if ta else "", dd, mf, max(0.0, dd - mf), mf, k["am"], ms, an))
                am.append(an)
        nhan_v.append(nhan)
    loc.append("%sconcat=n=%d:v=1:a=0[nen0]" % ("".join("[%s]" % x for x in nhan_v), len(nhan_v)))
    hien = "nen0"
    # Làm đẹp người nói (chỉ video chính): bóp mặt, mịn da, sáng da trong vùng mặt
    dep = chuan_dep(d.get("dep"))
    if dep:
        bd = ban_do_dep(ff, W, H, dep, d.get("mat"), thu_tam)
        if bd.get("x"):
            jx = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % tong, "-i", str(bd["x"]))
            jy = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % tong, "-i", str(bd["y"]))
            loc.append("[%s][%d:v][%d:v]remap=fill=black,format=yuv420p[dp1]" % (hien, jx, jy))
            hien = "dp1"
        if bd.get("mn"):
            jm = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % tong, "-i", str(bd["mn"]))
            r = 1.5 + 3.5 * dep.get("min", 0) / 100
            sang = 0.12 * dep.get("trang", 0) / 100
            loc.append("[%s]split=2[dpa][dpb]" % hien)
            # làm mịn trên ảnh nhỏ một nửa rồi phóng lại (nhanh gấp ~4 lần, da vẫn mịn tự nhiên)
            loc.append("[dpb]scale=%d:%d,smartblur=lr=%.2f:ls=1:lt=-4,scale=%d:%d,eq=brightness=%.3f:saturation=%.3f[dpc]"
                       % (_chan(W / 2), _chan(H / 2), r * 0.6, W, H, sang, 1 - 0.15 * dep.get("trang", 0) / 100))
            loc.append("[%d:v]format=gray[dpm]" % jm)
            loc.append("[dpc][dpm]alphamerge[dpd]")      # vùng da (mặt nạ) lấy bản mịn, ngoài vùng giữ nguyên
            loc.append("[dpa][dpd]overlay=0:0:format=auto,format=yuv420p[dp2]")
            hien = "dp2"
    mau = chuan_mau(d.get("mau"))
    if mau and not mau.get("broll") and loc_mau(mau):
        loc.append("[%s]%s[mu1]" % (hien, ",".join(loc_mau(mau))))
        hien = "mu1"
    if hien != "nen0":
        loc.append("[%s]null[nen0b]" % hien)
        hien = "nen0b"
    ds_phu = sorted([x for x in khoi if LAN.get(x["lan"]) == "phu"], key=lambda x: x["bd"])
    so_pip = len([x for x in ds_phu if x.get("bo_cuc") in BO_CUC and x["bd"] < tong])
    if so_pip:      # người nói hiện cùng B-roll: cần thêm bản sao của nền (video chính) cho từng khung
        loc.append("[%s]split=%d[nen0x]%s" % (hien, so_pip + 1, "".join("[sp%d]" % q for q in range(so_pip))))
        hien = "nen0x"
    q_pip = 0

    # B-roll (làn "phu"): mỗi khối là một lớp phủ kín khung trong đúng khoảng thời gian của nó, nằm dưới chữ/graphic.
    for i, k in enumerate(ds_phu):
        m = media.get(k["media"])
        if not m or k["bd"] >= tong:
            continue
        dd = min(k["dai"], tong - k["bd"])
        tep = str(mdir / m["file"])
        pip = khung_pip(k["bo_cuc"], W, H, d.get("mat")) if k.get("bo_cuc") in BO_CUC else None
        bx, by, Wb, Hb = pip["br"] if pip else (0, 0, W, H)
        if k.get("khung") == "vua":
            khung = "scale=%d:%d:force_original_aspect_ratio=decrease,pad=%d:%d:(ow-iw)/2:(oh-ih)/2:black" % (Wb, Hb, Wb, Hb)
        else:
            khung = "scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d:(iw-ow)*%.4f:(ih-oh)*%.4f" % (
                Wb, Hb, Wb, Hb, (1 + float(k.get("px") or 0)) / 2, (1 + float(k.get("py") or 0)) / 2)
        z = float(k.get("zoom") or 1)
        if z > 1.001:
            khung += ",crop=trunc(iw/%.4f/2)*2:trunc(ih/%.4f/2)*2,scale=%d:%d" % (z, z, Wb, Hb)
        if k.get("vao") in ("zoom", "truot"):
            khung += (",scale=w='trunc(%d*(1+0.14*max(0,1-t/0.45))/2)*2':h='trunc(%d*(1+0.14*max(0,1-t/0.45))/2)*2':eval=frame,"
                      "crop=%d:%d" % (Wb, Hb, Wb, Hb))
        mo = ",fade=t=in:st=0:d=0.22:alpha=1,fade=t=out:st=%.3f:d=0.18:alpha=1" % max(0.0, dd - 0.18) if k.get("vao") == "mo" else ""
        if m["loai"] == "anh":
            j = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % dd, "-i", tep)
            loc.append("[%d:v]%s,fps=%d,format=yuva420p%s,trim=duration=%.3f,setpts=PTS-STARTPTS+%.3f/TB[pv%d]" % (j, khung, FPS, mo, dd, k["bd"], i))
        else:
            toc = k["toc"]
            j = them_vao("-an", "-ss", "%.3f" % k["cat"], "-t", "%.3f" % (dd * toc + 0.1), "-i", tep)
            loc.append("[%d:v]setpts=(PTS-STARTPTS)/%.4f,%s,fps=%d,format=yuva420p%s,tpad=stop_mode=clone:stop_duration=%.3f,"
                       "trim=duration=%.3f,setpts=PTS-STARTPTS+%.3f/TB[pv%d]" % (j, toc, khung, FPS, mo, dd, dd, k["bd"], i))
            if m.get("co_am", True) and k["am"] > 0:
                j = them_vao("-vn", "-ss", "%.3f" % k["cat"], "-t", "%.3f" % (dd * toc + 0.1), "-i", tep)     # tiếng đọc riêng (xem đoạn video chính)
                ta = _atempo(toc)
                an = "a%d" % len(am)
                loc.append("[%d:a]asetpts=PTS-STARTPTS,%satrim=duration=%.3f,aresample=48000,aformat=channel_layouts=stereo,"
                           "volume=%.3f,adelay=%d:all=1[%s]" % (j, (ta + ",") if ta else "", dd, k["am"], int(round(k["bd"] * 1000)), an))
                am.append(an)
        ox, oy = "%d" % bx, "%d" % by
        if k.get("vao") == "trai":       # trượt vào từ phải sang
            ox = "'%d+%d*pow(max(0,1-(t-%.3f)/0.35),2)'" % (bx, W, k["bd"])
        elif k.get("vao") == "len":      # trượt từ dưới lên
            oy = "'%d+%d*pow(max(0,1-(t-%.3f)/0.35),2)'" % (by, H, k["bd"])
        elif k.get("vao") in ("flash", "glitch", "den"):
            su_kien.append((k["bd"], k["vao"]))
        loc.append("[%s][pv%d]overlay=%s:%s:eof_action=pass:enable='between(t,%.3f,%.3f)'[pb%d]" % (hien, i, ox, oy, k["bd"], k["bd"] + dd, i))
        hien = "pb%d" % i
        if pip:
            cx, cy, cw, ch = pip["cat"]
            dx, dy, dw, dh = pip["dat"]
            sp = "sp%d" % q_pip
            q_pip += 1
            loc.append("[%s]trim=start=%.3f:duration=%.3f,setpts=PTS-STARTPTS,crop=%d:%d:%d:%d,scale=%d:%d,format=rgba[%sc]"
                       % (sp, k["bd"], dd, cw, ch, cx, cy, dw, dh, sp))
            nguon_sp = sp + "c"
            mn, vien = _mat_na(thu_tam, pip["hinh"], dw, dh) if pip["hinh"] != "vuong" else ("", "")
            if mn:
                jm = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % dd, "-i", mn)
                loc.append("[%d:v]format=gray,scale=%d:%d,trim=duration=%.3f,setpts=PTS-STARTPTS[%sm]" % (jm, dw, dh, dd, sp))
                loc.append("[%s][%sm]alphamerge[%sa]" % (nguon_sp, sp, sp))
                nguon_sp = sp + "a"
            loc.append("[%s]fade=t=in:st=0:d=0.2:alpha=1,setpts=PTS-STARTPTS+%.3f/TB[%sd]" % (nguon_sp, k["bd"], sp))
            loc.append("[%s][%sd]overlay=%d:%d:eof_action=pass:enable='between(t,%.3f,%.3f)'[pp%d]" % (hien, sp, dx, dy, k["bd"], k["bd"] + dd, i))
            hien = "pp%d" % i
            if vien:
                jv = them_vao("-loop", "1", "-framerate", str(FPS), "-t", "%.3f" % dd, "-i", vien)
                loc.append("[%d:v]format=rgba,trim=duration=%.3f,setpts=PTS-STARTPTS+%.3f/TB[%sv]" % (jv, dd, k["bd"], sp))
                loc.append("[%s][%sv]overlay=%d:%d:eof_action=pass:enable='between(t,%.3f,%.3f)'[pq%d]" % (hien, sp, dx, dy, k["bd"], k["bd"] + dd, i))
                hien = "pq%d" % i

    # Màu áp cả B-roll (sau khi phủ B-roll, trước chữ) và tối góc
    if mau and mau.get("broll") and loc_mau(mau):
        loc.append("[%s]%s[mu2]" % (hien, ",".join(loc_mau(mau))))
        hien = "mu2"
    if loc_toi_goc(mau):
        loc.append("[%s]%s[vg]" % (hien, ",".join(loc_toi_goc(mau))))
        hien = "vg"

    # Lớp chữ / hình / phụ đề: trình duyệt vẽ sẵn thành chuỗi ảnh PNG trong suốt cỡ khung hình (mỗi ảnh kèm thời lượng,
    # khung động như chữ bật lên thì vẽ từng khung hình), ghép bằng concat demuxer thành MỘT luồng rồi đặt chồng một lần.
    # V4.20: lớp graphic động trên làn Hình (video trong suốt, vd từng graphic Remotion): đặt theo x, y (tâm), rộng, xoay
    # như ảnh. Trình duyệt không vẽ các khối này vào chuỗi PNG (video.js veLopXuat bỏ qua), máy chồng trực tiếp ở đây, dưới lớp chữ.
    ds_hv = sorted([x for x in khoi if LAN.get(x["lan"]) == "hinh" and media.get(x.get("media") or "", {}).get("loai") == "video"], key=lambda x: x["bd"])
    for i, k in enumerate(ds_hv):
        m = media[k["media"]]
        if k["bd"] >= tong:
            continue
        dd = min(k["dai"], tong - k["bd"])
        tep = str(mdir / m["file"])
        rw = max(2, int(round(float(k.get("rong") or 0.3) * W / 2)) * 2)
        giai = ["-c:v", "libvpx-vp9"] if tep.lower().endswith(".webm") else []      # bộ giải VP9 của libvpx mới giữ kênh alpha
        j = them_vao(*giai, "-an", "-ss", "%.3f" % float(k.get("cat") or 0), "-t", "%.3f" % (dd + 0.1), "-i", tep)
        xo = float(k.get("xoay") or 0)
        quay = (",rotate=%.6f:c=none:ow=rotw(%.6f):oh=roth(%.6f)" % (xo * 3.14159265 / 180, xo * 3.14159265 / 180, xo * 3.14159265 / 180)) if abs(xo) > 0.05 else ""
        loc.append("[%d:v]setpts=PTS-STARTPTS,fps=%d,format=rgba,scale=%d:-2%s,trim=duration=%.3f,setpts=PTS-STARTPTS+%.3f/TB[hv%d]"
                   % (j, FPS, rw, quay, dd, k["bd"], i))
        loc.append("[%s][hv%d]overlay=x=%d-overlay_w/2:y=%d-overlay_h/2:eof_action=pass:format=auto:enable='between(t,%.3f,%.3f)'[hb%d]"
                   % (hien, i, int(round(float(k.get("x") or 0.5) * W)), int(round(float(k.get("y") or 0.5) * H)), k["bd"], k["bd"] + dd, i))
        hien = "hb%d" % i
    if lop is not None:
        j = them_vao("-f", "concat", "-safe", "0", "-i", str(lop))
        loc.append("[%d:v]fps=%d,scale=%d:%d,format=rgba,setpts=PTS-STARTPTS[lp]" % (j, FPS, W, H))
        loc.append("[%s][lp]overlay=0:0:eof_action=pass:format=auto[ov]" % hien)
        hien = "ov"
    sk = _su_kien_chuyen(sorted(su_kien))
    if sk:
        loc.append("[%s]%s[cc]" % (hien, ",".join(sk)))
        hien = "cc"
    ket = chuan_ket(d.get("ket"))
    if ket:
        D = min(ket["dai"], tong / 3)
        if ket["kieu"] == "nhac_keo":      # hình tối hẳn ở chỗ hết hình, nhạc vẫn ngân ở khoảng cuối (trang dựng đã kéo dài nhạc)
            het_hinh = max([k["bd"] + k["dai"] for k in khoi if LAN.get(k["lan"]) in ("video", "phu")] + [0.0])
            st = max(0.0, min(het_hinh, tong) - D)
        else:
            st = max(0.0, tong - D)
        if ket["kieu"] == "keo_gan":       # phóng chậm vào 6% trong 2,5 giây cuối rồi tối dần
            Z = "(1+0.06*clip((it-%.3f)/%.3f,0,1))" % (max(0.0, tong - 2.5), min(2.5, tong))
            loc.append("[%s]scale=%d:%d,zoompan=z='%s':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s=%dx%d:fps=%d[kg]" % (hien, W * 2, H * 2, Z, W, H, FPS))
            hien = "kg"
        loc.append("[%s]fade=t=out:st=%.3f:d=%.3f:color=%s[kt]" % (hien, st, D, "white" if ket["kieu"] == "mo_trang" else "black"))
        hien = "kt"
    loc.append("[%s]format=yuv420p[vra]" % hien)

    nhac: List[str] = []
    for k in khoi:
        if LAN.get(k["lan"]) != "am":
            continue
        m = media.get(k["media"])
        if not m or k["am"] <= 0 or k["bd"] >= tong:
            continue
        dd = min(k["dai"], tong - k["bd"])
        la_nhac = bool(k.get("nhac") or m.get("nhac"))
        lap = ""
        can = dd * k["toc"] + 0.1
        if la_nhac and float(m.get("dai") or 0) > 0.5 and can > float(m["dai"]) - k["cat"]:
            # nhạc nền ngắn hơn khối: lặp bằng aloop (cờ -stream_loop -1 ở đầu vào thỉnh thoảng làm ffmpeg kẹt cả bản xuất)
            j = them_vao("-ss", "%.3f" % k["cat"], "-i", str(mdir / m["file"]))
            lap = "aresample=48000,aloop=loop=-1:size=%d," % int((float(m["dai"]) - k["cat"]) * 48000)
        elif la_nhac and not m.get("dai"):
            j = them_vao("-stream_loop", "-1", "-ss", "%.3f" % k["cat"], "-t", "%.3f" % can, "-i", str(mdir / m["file"]))
        else:
            j = them_vao("-ss", "%.3f" % k["cat"], "-t", "%.3f" % can, "-i", str(mdir / m["file"]))
        ta = _atempo(k["toc"])
        an = "a%d" % (len(am) + len(nhac))
        mo = ""
        if la_nhac:
            md = min(float(k.get("mo_dan") or 1.5), dd / 2)
            mo = "afade=t=in:st=0:d=0.6,afade=t=out:st=%.3f:d=%.3f," % (max(0.0, dd - md), md) if md > 0.05 else ""
        loc.append("[%d:a]%sasetpts=PTS-STARTPTS,%satrim=duration=%.3f,aresample=48000,aformat=channel_layouts=stereo,%s"
                   "volume=%.3f,adelay=%d:all=1[%s]" % (j, lap, (ta + ",") if ta else "", dd, mo, k["am"], int(round(k["bd"] * 1000)), an))
        (nhac if la_nhac else am).append(an)
    if am and nhac:
        # Nhạc nền tự nhỏ xuống khi có giọng nói (sidechain theo tiếng giọng), lên lại lúc nghỉ.
        loc.append("%samix=inputs=%d:duration=longest:normalize=0,asplit=2[giong1][giong2]" % ("".join("[%s]" % x for x in am), len(am)))
        loc.append("%samix=inputs=%d:duration=longest:normalize=0[nhac0]" % ("".join("[%s]" % x for x in nhac), len(nhac)))
        loc.append("[nhac0][giong2]sidechaincompress=threshold=0.025:ratio=9:attack=25:release=450:makeup=1[nhac1]")
        loc.append("[giong1][nhac1]amix=inputs=2:duration=longest:normalize=0,apad,atrim=duration=%.3f[ara]" % tong)
    elif am or nhac:
        ds = am or nhac
        loc.append("%samix=inputs=%d:duration=longest:normalize=0,apad,atrim=duration=%.3f[ara]" % ("".join("[%s]" % x for x in ds), len(ds), tong))
    else:
        loc.append("anullsrc=r=48000:cl=stereo,atrim=duration=%.3f[ara]" % tong)

    if ket:     # âm thanh nhỏ dần cùng hình, không tắt ngang
        Da = min(tong / 3, ket["dai"] + (1.2 if ket["kieu"] == "nhac_keo" else 0.3))
        loc[-1] = loc[-1].replace("[ara]", ",afade=t=out:st=%.3f:d=%.3f[ara]" % (max(0.0, tong - Da), Da)).replace(",,", ",")
        if loc[-1].startswith("anullsrc"):
            pass
    args = [ff, "-hide_banner", "-y", "-nostdin"] + vao + [
        "-filter_complex", ";".join(loc), "-map", "[vra]", "-map", "[ara]", "-r", str(FPS)] + bo_ma_hoa(ff) + [
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", "%.3f" % tong,
        "-frames:v", str(max(1, int(round(tong * FPS)))),
        "-progress", "pipe:1", "-nostats", str(ra)]
    return args, tong


def ghi_lop(thu_tam: Path, khung: List[dict], anh: Dict[int, bytes]) -> Optional[Path]:
    """Ghi ảnh PNG + tệp danh sách concat (ffconcat) cho lớp chữ/hình. Không có khung nào thì None (khỏi chồng lớp)."""
    ten: Dict[int, str] = {}
    for i, raw in anh.items():
        if isinstance(raw, (bytes, bytearray)) and raw.startswith(b"\x89PNG"):
            ten[i] = "a-%05d.png" % i
            (thu_tam / ten[i]).write_bytes(raw)
    dong = ["ffconcat version 1.0"]
    cuoi = ""
    for kf in khung[:KHUNG_TOI_DA]:
        if not isinstance(kf, dict):
            continue
        try:
            i = int(kf.get("i", -1))
        except (TypeError, ValueError):
            continue
        dd = _so(kf.get("d"), 0, 0, 36000)
        if i not in ten or dd <= 0:
            continue
        dong += ["file '%s'" % ten[i], "duration %.4f" % dd]
        cuoi = ten[i]
    if not cuoi:
        return None
    dong.append("file '%s'" % cuoi)     # concat bỏ qua thời lượng của ảnh cuối nếu không lặp lại nó
    f = thu_tam / "lop.txt"
    f.write_text("\n".join(dong) + "\n", encoding="utf-8")
    return f


_viec: Dict[str, dict] = {}
_khoa = threading.Lock()


def tach_hai_buoc(args: List[str], tep_am: Path) -> tuple:
    """Tách một lệnh xuất thành 2 lượt: (1) chỉ trộn tiếng ra WAV, (2) dựng hình rồi gắn WAV vào.
    Gộp hình và tiếng trong một đồ thị lọc thì ffmpeg thỉnh thoảng kẹt hẳn (tiếng trộn song song từ đầu, hình ghép lần lượt);
    đo trên máy thử: một lượt treo 2-4 lần trong 8, hai lượt không treo."""
    i = args.index("-filter_complex")
    dau, vao = args[:4], args[4:i]
    so_vao = vao.count("-i")
    xich = args[i + 1].split(";")
    am_nhan, am, hinh = set(), [], []
    for x in xich:
        dau_nhan = re.match(r"^((?:\[[^\]]+\])*)", x).group(1)
        nhan_vao = re.findall(r"\[([^\]]+)\]", dau_nhan)
        if x.startswith("anullsrc") or any(re.match(r"^\d+:a$", n) or n in am_nhan for n in nhan_vao):
            am.append(x)
            am_nhan.update(re.findall(r"\[([^\]]+)\]", x[len(dau_nhan):]))
        else:
            hinh.append(x)
    sau = args[i + 2:]
    # lượt 1: tiếng
    t_i = sau.index("-t")
    a1 = dau + vao + ["-filter_complex", ";".join(am), "-map", "[ara]", "-c:a", "pcm_s16le", "-t", sau[t_i + 1], str(tep_am)]
    # lượt 2: hình + WAV
    sau2 = list(sau)
    j = sau2.index("[ara]")
    sau2[j] = "%d:a" % so_vao
    a2 = dau + vao + ["-i", str(tep_am), "-filter_complex", ";".join(hinh)] + sau2
    return a1, a2


def _dua_ra(tam: Path, ra: Path) -> None:
    """Đổi chỗ tệp vừa dựng xong. Windows: phần mềm diệt virus hay giữ tệp mới vài giây, chờ rồi thử lại."""
    for i in range(20):
        try:
            return os.replace(tam, ra)
        except PermissionError:
            if i == 19:
                raise
            time.sleep(0.5)


def bat_dau_xuat(d: dict, khung: List[dict], anh: Dict[int, bytes], cao: int) -> str:
    """khung: [{"i": số ảnh, "d": giây}] nối nhau từ giây 0; anh: số ảnh -> bytes PNG (trình duyệt vẽ)."""
    ff = tim_ffmpeg()
    if not ff:
        raise RuntimeError(huong_dan_cai())
    with _khoa:
        for v in _viec.values():
            if v["du_an"] == d["id"] and v["trang_thai"] == "dang_chay":
                raise RuntimeError("Dự án này đang xuất video, chờ xong đã.")
    job = secrets.token_hex(5)
    t = thu_muc(d["id"])
    thu_tam = t / "xuat" / (".tam-" + job)
    thu_tam.mkdir(parents=True, exist_ok=True)
    lop = ghi_lop(thu_tam, khung, anh)
    ten = re.sub(r"[^A-Za-z0-9-]+", "-", _khong_dau(d.get("ten") or "video")).strip("-")[:40] or "video"
    ra = t / "xuat" / ("%s-%s.mp4" % (ten, time.strftime("%Y%m%d-%H%M%S")))
    ra_tam = thu_tam / ra.name      # ghi vào chỗ tạm, xong hẳn mới đưa ra: danh sách đã xuất không bao giờ có tệp dở
    args, tong = dung_lenh(d, lop, thu_tam, ra_tam, ff, cao)
    v = {"id": job, "du_an": d["id"], "trang_thai": "dang_chay", "phan_tram": 0, "loi": "", "file": "", "bat_dau": time.time(),
         "tong": tong, "proc": None}
    with _khoa:
        _viec[job] = v

    def chay():
        nhat = []
        try:
            lenh, nhe = args, _truoc_lenh_nang()
            try:
                a1, lenh = tach_hai_buoc(args, thu_tam / "tieng.wav")
            except (ValueError, IndexError):
                a1 = None      # không tách được (lệnh lạ) thì chạy một lượt như cũ
            if a1:
                p1 = subprocess.Popen(nhe + a1, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", **_an_cua_so())
                v["proc"] = p1
                try:
                    _, err1 = p1.communicate(timeout=max(120, tong * 6))
                except subprocess.TimeoutExpired:
                    p1.kill()
                    raise RuntimeError("Trộn tiếng quá lâu, bấm Thử lại.")
                if v["trang_thai"] == "da_huy":
                    return
                if p1.returncode != 0:
                    raise RuntimeError("ffmpeg trộn tiếng lỗi: " + " | ".join((err1 or "").strip().splitlines()[-4:])[-600:])
                v["phan_tram"] = 3
            p = subprocess.Popen(nhe + lenh, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", **_an_cua_so())
            v["proc"] = p

            def doc_loi():
                for dong in p.stderr:
                    nhat.append(dong.rstrip())
                    del nhat[:-40]
            tl = threading.Thread(target=doc_loi, daemon=True)
            tl.start()
            for dong in p.stdout:
                if dong.startswith("out_time_us=") or dong.startswith("out_time_ms="):
                    try:
                        us = int(dong.split("=", 1)[1])
                        v["phan_tram"] = max(v["phan_tram"], min(99, int(us / 1e6 / max(tong, 0.1) * 100)))
                    except ValueError:
                        continue
                    # Chốt chặn: ffmpeg dựng quá độ dài video (đã gặp một lần khi thử) thì dừng, báo lỗi để bấm lại.
                    if us / 1e6 > tong + 3 and v["trang_thai"] == "dang_chay":
                        v["qua_gio"] = True
                        p.terminate()
            p.wait()
            tl.join(timeout=5)
            if v["trang_thai"] == "da_huy":
                pass
            elif v.get("qua_gio"):
                v.update(trang_thai="loi", loi="ffmpeg dựng quá độ dài video nên đã dừng. Bấm Thử lại.")
                print("[tisa_video] xuất quá giờ:\n" + "\n".join(nhat[-30:]), file=sys.stderr, flush=True)
            elif p.returncode == 0 and ra_tam.is_file():
                _dua_ra(ra_tam, ra)
                v.update(trang_thai="xong", phan_tram=100, file=ra.name)
            else:
                v.update(trang_thai="loi", loi="ffmpeg báo lỗi: " + " | ".join(nhat[-6:])[-900:])
                print("[tisa_video] xuất lỗi:\n" + "\n".join(nhat[-30:]), file=sys.stderr, flush=True)
        except Exception as e:  # noqa: BLE001
            v.update(trang_thai="loi", loi="%s: %s" % (type(e).__name__, e))
        finally:
            v["proc"] = None
            v["xong_luc"] = time.time()
            shutil.rmtree(thu_tam, ignore_errors=True)
    threading.Thread(target=chay, daemon=True, name="tisa-video-xuat-" + job).start()
    return job


def _khong_dau(s: str) -> str:
    import unicodedata
    s = str(s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


# ---------------------------------------------------------------- AI dựng nháp
HE_THONG_AI = (
    "Bạn là biên tập viên video ngắn (Reels/TikTok 9:16) cho chủ doanh nghiệp nhỏ Việt Nam. Nhiệm vụ: từ danh sách video "
    "thô (chỉ biết tên tệp và độ dài) và mô tả của học viên, đề xuất bản dựng nháp: chọn đoạn cắt cho từng cảnh và chữ "
    "trên màn hình. Hook mạnh trong 3 giây đầu, câu ngắn, tiếng Việt có dấu, không dùng biểu tượng cảm xúc trong chữ. "
    "CHỈ trả về MỘT khối JSON, không giải thích ngoài JSON.")

KIEU_CHU = ["nhan_kem", "chu_trang", "nhan_hong", "viet_tay", "tieu_de_vang", "nhan_den", "phu_de"]


def cau_hoi_ai(d: dict, mo_ta: str, dai_muon: float) -> str:
    ds = [m for m in d.get("media") or [] if m["loai"] in ("video", "anh")]
    dong = ["- id \"%s\": %s, %s, dài %.1f giây" % (m["id"], m["ten"], "ảnh" if m["loai"] == "anh" else "video", m.get("dai") or 0)
            for m in ds]
    return (
        "Mô tả của học viên: %s\n\nVideo/ảnh đã tải lên:\n%s\n\nĐộ dài mong muốn: khoảng %d giây.\n\n"
        "Trả về JSON đúng dạng:\n"
        "{\"canh\": [{\"media\": \"<id>\", \"cat\": <giây bắt đầu lấy trong tệp>, \"dai\": <số giây dùng>, \"toc\": 1}],\n"
        " \"chu\": [{\"chu\": \"<chữ trên màn hình, tối đa 2 dòng>\", \"bd\": <giây bắt đầu trên video>, \"dai\": <số giây>, "
        "\"kieu\": \"<một trong: %s>\", \"y\": <0.15 đến 0.75, vị trí dọc>}],\n"
        " \"ghi_chu\": \"<1 đến 2 câu gợi ý học viên sửa thêm>\"}\n"
        "Quy tắc: cat + dai*toc không vượt độ dài tệp; ảnh thì cat = 0, dai 2 đến 4 giây; các cảnh nối tiếp nhau theo thứ tự "
        "trong mảng; chữ đầu tiên là hook bắt đầu ở giây 0; tránh đặt chữ ở 20%% dưới cùng (vùng chú thích TikTok); "
        "cuối video có một câu kêu gọi hành động."
    ) % (_chu(mo_ta, 3000) or "(không mô tả, tự chọn đoạn hay nhất)", "\n".join(dong) or "(chưa có)", int(dai_muon), ", ".join(KIEU_CHU))


def tach_json(text: str) -> Optional[dict]:
    s = str(text or "")
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", s, re.S)
    if m:
        s = m.group(1)
    a, b = s.find("{"), s.rfind("}")
    if a < 0 or b <= a:
        return None
    try:
        j = json.loads(s[a:b + 1])
    except Exception:  # noqa: BLE001
        return None
    return j if isinstance(j, dict) else None


def ap_nhap_ai(d: dict, j: dict) -> dict:
    """JSON của AI -> danh sách khối timeline (đã kiểm giới hạn)."""
    media = {m["id"]: m for m in d.get("media") or []}
    khoi: List[dict] = []
    t = 0.0
    for c in (j.get("canh") or [])[:60]:
        if not isinstance(c, dict):
            continue
        m = media.get(str(c.get("media") or ""))
        if not m or m["loai"] not in ("video", "anh"):
            continue
        toc = _so(c.get("toc"), 1, 0.25, 4)
        if m["loai"] == "anh":
            cat, dai = 0.0, _so(c.get("dai"), 3, 0.5, 15)
        else:
            md = m.get("dai") or 0
            cat = _so(c.get("cat"), 0, 0, max(0.0, md - 0.3) if md else 36000)
            dai = _so(c.get("dai"), 3, 0.3, 120)
            if md:
                dai = min(dai, max(0.3, (md - cat) / toc))
        khoi.append({"id": secrets.token_hex(4), "lan": "video", "bd": round(t, 3), "dai": round(dai, 3), "media": m["id"],
                     "cat": round(cat, 3), "toc": toc, "am": 1, "khung": "day"})
        t += dai
    lan_chu = ["chu1", "chu2", "chu3"]
    het: Dict[str, float] = {x: 0.0 for x in lan_chu}
    for c in sorted([c for c in (j.get("chu") or [])[:80] if isinstance(c, dict)], key=lambda c: _so(c.get("bd"))):
        chu = _chu(c.get("chu"), 300).strip()
        if not chu:
            continue
        bd, dai = _so(c.get("bd"), 0, 0, 36000), _so(c.get("dai"), 2.5, 0.3, 60)
        lan = next((x for x in lan_chu if het[x] <= bd + 1e-3), "chu3")
        het[lan] = bd + dai
        kieu = str(c.get("kieu") or "")
        khoi.append({"id": secrets.token_hex(4), "lan": lan, "bd": round(bd, 3), "dai": round(dai, 3), "chu": chu,
                     "kieu": kieu if kieu in KIEU_CHU else "nhan_kem", "x": 0.5, "y": _so(c.get("y"), 0.3, 0.08, 0.8)})
    return {"khoi": khoi, "ghi_chu": _chu(j.get("ghi_chu"), 600)}


# ---------------------------------------------------------------- kho hiệu ứng âm thanh
def ds_sfx() -> dict:
    try:
        j = json.loads((KHO_SFX / "manifest.json").read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return {"nhom": {}, "ds": []}
    j["ds"] = [x for x in j.get("ds") or [] if isinstance(x, dict) and TEP_RE.match(str(x.get("ten") or ""))
               and (KHO_SFX / x["ten"]).is_file()]
    return j


def them_sfx(da_id: str, ten: str) -> dict:
    """Chép một hiệu ứng từ kho vào dự án (một lần), trả media."""
    sfx = {x["ten"]: x for x in ds_sfx()["ds"]}
    if ten not in sfx:
        raise ValueError("Không có hiệu ứng âm này.")
    d = doc(da_id)
    tep = "sfx-" + ten
    for m in d.get("media") or []:
        if m.get("file") == tep:
            return m
    dich = thu_muc(da_id) / "media" / tep
    dich.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(KHO_SFX / ten, dich)
    m = {"id": "sx" + secrets.token_hex(3), "ten": "🔊 " + sfx[ten].get("nhan", ten), "file": tep, "loai": "am",
         "dai": round(_so(sfx[ten].get("dai"), 1, 0.05, 60), 3), "w": 0, "h": 0, "co_am": True, "sfx": True}
    d.setdefault("media", []).append(m)
    d["sua_luc"] = _iso()
    ghi(d)
    return m


# ---------------------------------------------------------------- nghe lời nói (phụ đề, cắt lặng)
_nghe_viec: Dict[str, dict] = {}
_NGHE: Dict[str, Any] = {"chu": None}      # bộ nghe ra chữ của TISA Agent (gan(..., nghe=main._stt_nghe))
_TASKS: set = set()


def thu_nghe(da_id: str) -> Path:
    return thu_muc(da_id) / "nghe"


def doc_loi_da_nghe(da_id: str, mid: str) -> Optional[dict]:
    if not re.match(r"^[A-Za-z0-9_-]{1,40}$", mid or ""):
        return None
    f = thu_nghe(da_id) / (mid + ".json")
    try:
        return json.loads(f.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return None


def _media_nghe(d: dict, mid: str) -> dict:
    m = next((x for x in d.get("media") or [] if x["id"] == mid), None)
    if not m or m["loai"] not in ("video", "am"):
        raise ValueError("Không thấy tệp video/âm thanh này trong dự án.")
    if not m.get("co_am", True):
        raise ValueError("Tệp \"%s\" không có tiếng." % m.get("ten"))
    return m


def bat_dau_nghe(d: dict, m: dict) -> str:
    ff = tim_ffmpeg()
    if not ff:
        raise RuntimeError(huong_dan_cai())
    for v in _nghe_viec.values():
        if v["du_an"] == d["id"] and v["media"] == m["id"] and v["trang_thai"] == "dang_chay":
            return v["id"]
    job = secrets.token_hex(5)
    v = {"id": job, "du_an": d["id"], "media": m["id"], "trang_thai": "dang_chay", "buoc": "Đang tách tiếng…", "loi": "",
         "ket_qua": None, "bat_dau": time.time()}
    _nghe_viec[job] = v
    tep = thu_muc(d["id"]) / "media" / m["file"]
    am = thu_nghe(d["id"]) / (m["id"] + ".mp3")
    tl = d.get("thiet_lap") if isinstance(d.get("thiet_lap"), dict) else {}

    async def chay():
        try:
            if not await tvn.tach_am(ff, tep, am):
                raise RuntimeError("Không lấy được tiếng từ tệp này (tệp không có tiếng hoặc bị hỏng).")
            kq = await tvn.nghe(am, ff, float(m.get("dai") or 0), "vi", bao=lambda s: v.update(buoc=s), nghe_chu=_NGHE["chu"],
                                tu_rieng=", ".join(str(tl.get(k) or "").strip()[:60] for k in ("nguoi_noi", "thuong_hieu") if str(tl.get(k) or "").strip()))
            kq["media"] = m["id"]
            f = thu_nghe(d["id"]) / (m["id"] + ".json")
            f.write_text(json.dumps(kq, ensure_ascii=False), encoding="utf-8")
            v.update(trang_thai="xong", ket_qua=kq, buoc="Xong")
        except Exception as e:  # noqa: BLE001
            v.update(trang_thai="loi", loi=str(e)[:600])
        finally:
            v["xong_luc"] = time.time()
    t = asyncio.get_event_loop().create_task(chay())
    _TASKS.add(t)
    t.add_done_callback(_TASKS.discard)
    # dọn việc cũ
    for k in [k for k, x in _nghe_viec.items() if x.get("xong_luc") and time.time() - x["xong_luc"] > 3600]:
        _nghe_viec.pop(k, None)
    return job


def _bo_tim_mat():
    """Bộ tìm khuôn mặt của OpenCV, nạp từ bộ nhớ. OpenCV trên Windows không đọc được đường dẫn có dấu tiếng Việt (tên người dùng
    "Nguyễn"...), nên chỉ đưa nó dữ liệu, không đưa đường dẫn."""
    import cv2  # type: ignore
    xml = (Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml").read_text(encoding="utf-8")
    kho_xml = cv2.FileStorage(xml, cv2.FILE_STORAGE_READ | cv2.FILE_STORAGE_MEMORY)
    bo = cv2.CascadeClassifier()
    if not bo.read(kho_xml.getFirstTopLevelNode()) or bo.empty():
        raise RuntimeError("Không nạp được bộ nhận diện khuôn mặt.")
    return bo


def _loi_ai(e: BaseException) -> str:
    """Câu lỗi của bộ não AI, nói cho người dùng hiểu phải làm gì."""
    t = str(e)
    if "signed out" in t or "not logged in" in t.lower():
        return "bộ não AI chưa đăng nhập. Anh/chị vào trang Models của TISA Agent để đăng nhập rồi bấm lại"
    return t[:200]


def _nghe_cai() -> dict:
    try:
        import optional_tools  # type: ignore
        t = optional_tools.trang_thai("local_ear")
        return {"co": bool(tvn.co_offline()), "dang_cai": bool(t.get("dang_chay")), "tien_do": t.get("tien_do") or "",
                "loi": t.get("loi") or ""}
    except Exception:  # noqa: BLE001
        return {"co": False, "dang_cai": False, "tien_do": "", "loi": "", "khong_ho_tro": True}


# ---------------------------------------------------------------- đường dẫn
# ---------------------------------------------------------------- Đợt 3: kho chung + phong cách
def ds_phong_cach() -> list:
    """Chỉ mục các bộ phong cách (màu, font, mẫu graphic) ở dashboard/tisa-video/phong-cach.json."""
    try:
        j = json.loads((TRANG / "phong-cach.json").read_text(encoding="utf-8"))
        if isinstance(j, dict):
            j = j.get("bo")
        return j if isinstance(j, list) else []
    except Exception:  # noqa: BLE001
        return []


def _anh_nho(tep: Path, loai: str, ra: Optional[Path] = None) -> Optional[Path]:
    ff = tim_ffmpeg()
    if not ff:
        return None
    ra = ra or tep.with_name(tep.stem + "-nho.jpg")
    vao = ["-ss", "0.5"] if loai == "video" else []
    try:
        subprocess.run([ff, "-hide_banner", "-y", "-nostdin"] + vao + ["-i", str(tep), "-frames:v", "1", "-vf",
                        "scale=240:-2", "-q:v", "5", str(ra)], capture_output=True, timeout=60, **_an_cua_so())
    except Exception:  # noqa: BLE001
        return None
    return ra if ra.is_file() else None


def them_tu_kho(da_id: str, loai: str, kid: str) -> dict:
    if loai not in ("broll", "nhac", "sfx"):
        raise ValueError("Sai loại kho.")
    x = next((y for y in (kho.ds_broll(goc()) if loai == "broll" else kho.doc_ds(goc(), loai)) if y["id"] == kid), None)
    if not x:
        raise ValueError("Không còn mục này trong kho.")
    d = doc(da_id)
    if str(x["tep"]).startswith("ng/"):      # tư liệu ở nguồn đã nối (thư mục trên máy, Drive)
        tep = "kho-broll-%s-%s" % (x["id"], kho.ten_tep(Path(x["tep"]).stem, Path(x["tep"]).suffix.lower(), set()))
    else:
        tep = "kho-%s-%s" % (loai, x["tep"])
    tep = tep[:120]
    for m in d.get("media") or []:
        if m.get("file") == tep:
            return m
    nguon = kho.duong_tep(goc(), loai, x["tep"])
    if not nguon:
        raise ValueError("Không mở được tệp gốc của tư liệu này (thư mục nguồn đã đổi hoặc ổ đĩa chưa cắm).")
    kho.lien_ket(nguon, thu_muc(da_id) / "media" / tep)
    if loai == "broll":
        m = {"id": "kb" + secrets.token_hex(3), "ten": x.get("ten") or tep, "file": tep, "loai": x.get("loai") or "video",
             "dai": x.get("dai") or 0, "w": x.get("w") or 0, "h": x.get("h") or 0, "co_am": bool(x.get("co_am")), "kho": "broll"}
        if m["loai"] == "anh":
            m["co_am"] = False
    else:
        m = {"id": ("kn" if loai == "nhac" else "ks") + secrets.token_hex(3), "ten": ("🎵 " if loai == "nhac" else "🔊 ") + x.get("ten", tep),
             "file": tep, "loai": "am", "dai": x.get("dai") or 1, "w": 0, "h": 0, "co_am": True, "kho": loai}
        m["nhac" if loai == "nhac" else "sfx"] = True
    d = doc(da_id)
    d.setdefault("media", []).append(m)
    d["sua_luc"] = _iso()
    ghi(d)
    return m


def _quet_nguon_chay(nid: str) -> None:
    """Quét (và với Drive: tải về trước) một nguồn tư liệu, chạy nền. Tiến độ ghi vào nguon.json."""
    g = goc()
    n = next((x for x in kho.doc_nguon(g) if x["id"] == nid), None)
    if not n or n.get("dang"):
        return
    kho.cap_nhat_nguon(g, nid, dang=True, loi="", buoc="Bắt đầu")

    def bao(t: str) -> None:
        kho.cap_nhat_nguon(g, nid, buoc=t)
    try:
        if n.get("loai") == "drive":
            dich = kho.goc_nguon(g, n)
            dich.mkdir(parents=True, exist_ok=True)
            bao("Đang tải từ Google Drive")
            if kho.tai_drive_da_noi(n["fid"], dich, bao) is not None:
                pass                                    # lấy bằng Google Drive đã nối: thư mục riêng cũng được, khỏi bật chia sẻ
            elif n.get("la_tep"):
                _tai_tep_drive(n["fid"], dich)
            else:
                kho.tai_thu_muc_drive(n["fid"], dich, bao)
            if not any(dich.rglob("*")):
                raise ValueError("Không tải được tệp nào. Nối Google Drive (menu Kết nối, mục Google Drive) để lấy thư mục riêng, hoặc bật chia sẻ \"Bất kỳ ai có đường liên kết\".")
        so = kho.quet_nguon(g, nid, tham_do, _anh_nho, bao)
        kho.cap_nhat_nguon(g, nid, dang=False, so=so, quet_luc=_iso(), buoc="")
    except Exception as e:  # noqa: BLE001
        kho.cap_nhat_nguon(g, nid, dang=False, loi=str(e)[:400], buoc="")


def _tai_tep_drive(fid: str, dich: Path) -> None:
    import urllib.request as _u
    req = _u.Request("https://drive.usercontent.google.com/download?id=%s&export=download&confirm=t" % fid,
                     headers={"User-Agent": "Mozilla/5.0"})
    with _u.urlopen(req, timeout=300) as r:
        cd = r.headers.get("content-disposition") or ""
        m = re.search(r"filename\*?=(?:UTF-8'')?\"?([^\";]+)", cd)
        ten = os.path.basename(m.group(1)) if m else fid + ".mp4"
        if not os.path.splitext(ten)[1].lower() in kho.DUOI_KHO["broll"]:
            raise ValueError("Tệp Drive này không phải video hoặc ảnh (mp4, mov, jpg, png…).")
        tam = dich / (".tai-" + secrets.token_hex(3))
        with open(tam, "wb") as out:
            shutil.copyfileobj(r, out, 1024 * 1024)
        os.replace(tam, dich / ten)


def do_tieng_kho() -> None:
    """Đo khoảng lặng đầu (dau) và độ to trung bình (to, dB) của mỗi hiệu ứng âm trong kho, một lần.
    Trang dùng để chèn tiếng đúng lúc (bỏ qua lặng đầu) và âm lượng đều nhau, vừa phải."""
    ff = tim_ffmpeg()
    if not ff:
        return
    g = goc()
    ds = kho.doc_ds(g, "sfx")
    can = [x for x in ds if "to" not in x]
    if not can:
        return
    do: Dict[str, dict] = {}
    for x in can:
        f = kho.thu_kho(g, "sfx") / x["tep"]
        try:
            r = subprocess.run([ff, "-hide_banner", "-nostdin", "-i", str(f), "-af",
                                "silencedetect=noise=-45dB:d=0.02,volumedetect", "-f", "null", "-"],
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60, **_an_cua_so())
        except Exception:  # noqa: BLE001
            continue
        e = r.stderr or ""
        m = re.search(r"mean_volume:\s*(-?[\d.]+)", e)
        dau = 0.0
        m1 = re.search(r"silence_start:\s*(-?[\d.]+)", e)
        m2 = re.search(r"silence_end:\s*(-?[\d.]+)", e)
        if m1 and m2 and float(m1.group(1)) <= 0.01:
            dau = min(float(m2.group(1)), 3.0)
        do[x["id"]] = {"to": round(float(m.group(1)), 1) if m else -20.0, "dau": round(dau, 3)}
    with kho._khoa:
        ds = kho.doc_ds(g, "sfx")
        for x in ds:
            if x["id"] in do:
                x.update(do[x["id"]])
        kho.ghi_ds(g, "sfx", ds)


def tone_thuong_hieu(anh: List[Path]) -> dict:
    """Bảng màu thương hiệu từ logo/ấn phẩm: bỏ điểm trong suốt, gom màu, chọn 2 màu nhấn khác sắc độ,
    nền tối cùng tông màu nhấn (hoặc nền sáng nếu thương hiệu tông sáng), chữ tương phản với nền."""
    from PIL import Image
    import colorsys
    px: List[tuple] = []
    for f in anh:
        try:
            im = Image.open(f)
            im.load()
            im = im.convert("RGBA")
            im.thumbnail((220, 220))
            px.extend(p[:3] for p in im.getdata() if p[3] >= 160)
        except Exception:  # noqa: BLE001
            continue
    if len(px) < 20:
        raise ValueError("Ảnh gần như trong suốt hoặc quá nhỏ, chưa đọc được màu.")
    gom = Image.new("RGB", (len(px), 1))
    gom.putdata(px)
    q = gom.quantize(colors=14, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    mau: List[dict] = []
    for n, i in sorted(q.getcolors() or [], reverse=True):
        rgb = tuple(pal[i * 3:i * 3 + 3])
        h, l, sa = colorsys.rgb_to_hls(*(x / 255 for x in rgb))
        cu = next((m for m in mau if sum((a - b) ** 2 for a, b in zip(m["rgb"], rgb)) < 45 ** 2), None)
        if cu:
            cu["n"] += n
            continue
        mau.append({"rgb": rgb, "n": n, "h": h, "l": l, "s": sa, "hex": "#%02X%02X%02X" % rgb})
    tong = float(sum(m["n"] for m in mau)) or 1.0
    ruc = sorted([m for m in mau if m["s"] > 0.28 and 0.12 < m["l"] < 0.9 and m["n"] / tong > 0.01],
                 key=lambda m: m["n"] * (0.5 + m["s"]), reverse=True)

    def hx(h, l, sa):
        r, g, b = colorsys.hls_to_rgb(h, max(0, min(1, l)), max(0, min(1, sa)))
        return "#%02X%02X%02X" % (round(r * 255), round(g * 255), round(b * 255))
    if ruc:
        n1 = ruc[0]
        khac = [m for m in ruc[1:] if min(abs(m["h"] - n1["h"]), 1 - abs(m["h"] - n1["h"])) > 0.07 or abs(m["l"] - n1["l"]) > 0.3]
        n2 = khac[0]["hex"] if khac else hx(n1["h"], n1["l"] + (0.2 if n1["l"] < 0.6 else -0.2), n1["s"])
        nhan = n1["hex"]
    else:
        n1 = None
        nhan, n2 = "#FFD400", "#FF9F1C"
    trung = [m for m in mau if m["s"] <= 0.28 or m["l"] <= 0.12 or m["l"] >= 0.9]
    sang_nhieu = sum(m["n"] for m in trung if m["l"] > 0.85) / tong > 0.45
    toi = [m for m in mau if m["l"] < 0.2 and m["hex"] not in (nhan, n2)]
    if sang_nhieu:
        nen, chu = "#FFFFFF", (toi[0]["hex"] if toi else "#111111")
    else:
        nen = toi[0]["hex"] if toi else (hx(n1["h"], 0.09, min(0.6, n1["s"])) if n1 else "#111216")
        chu = "#FFFFFF"
    bang = []
    for h in [nhan, n2, chu, nen] + [m["hex"] for m in ruc[:4] + sorted(mau, key=lambda m: -m["n"])[:4]]:
        if h not in bang:
            bang.append(h)
    return {"nhan": nhan, "nhan2": n2, "chu": chu, "nen": nen, "tat_ca": bang[:10]}


_br_viec: Dict[str, dict] = {}


def thu_tc() -> Path:
    t = kho.thu_kho(goc()) / "tham-chieu"
    t.mkdir(parents=True, exist_ok=True)
    return t


def ds_tc() -> List[dict]:
    try:
        d = json.loads((thu_tc() / "ds.json").read_text(encoding="utf-8"))
        return [x for x in d if isinstance(x, dict) and (thu_tc() / str(x.get("tep") or "_")).is_file()]
    except Exception:  # noqa: BLE001
        return []


def ghi_tc(ds: List[dict]) -> None:
    f = thu_tc() / "ds.json"
    tam = f.with_suffix(".tam")
    tam.write_text(json.dumps(ds, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tam, f)


def _url_tc(khoa: str, ids: List[str]) -> List[str]:
    """Link SnapGen của các ảnh tham chiếu; tải lên lại khi link sắp hết hạn (link sống 7 ngày)."""
    ra: List[str] = []
    with kho._khoa:
        ds = ds_tc()
        doi = False
        for x in ds:
            if x["id"] not in ids:
                continue
            if not x.get("url") or float(x.get("het") or 0) < time.time() + 3 * 3600:
                x["url"], x["het"] = tvb.tai_len(khoa, thu_tc() / x["tep"])
                doi = True
            ra.append(x["url"])
        if doi:
            ghi_tc(ds)
    return ra


class _XongTep(Exception):
    def __init__(self, tep: Path):
        super().__init__("xong")
        self.tep = tep


def _broll_ai_chay(job: str, ds: List[dict], ti_le: str, phong_cach: str = "") -> None:
    """Tạo lần lượt từng cảnh bằng SnapGen rồi đưa vào Kho tư liệu (chạy nền).
    Video Veo có ảnh tham chiếu: tạo khung đầu bằng ảnh (giữ đúng nhân vật, sản phẩm) rồi cho Veo chuyển động từ khung đó."""
    v = _br_viec[job]
    khoa = tvb.lay_khoa(STATE_DIR)
    thu = kho.thu_kho(goc(), "broll")
    for c in ds:
        o = v["canh"][c["id"]]
        try:
            if c["loai"] == "gpt":          # ảnh ChatGPT (OpenAI), ảnh tham chiếu gửi thẳng từ máy
                ko = str(tvn.lay_khoa().get("openai") or "")
                if not ko:
                    raise RuntimeError("Chưa có khoá OpenAI. Vào TISA Agent > Models, dán OpenAI API key rồi thử lại.")
                o.update(trang_thai="dang", buoc="ChatGPT đang vẽ ảnh")
                tcs = {x["id"]: x for x in ds_tc()}
                anh = [thu_tc() / tcs[i]["tep"] for i in (c.get("tc") or []) if i in tcs]
                tep = tvb.tao_anh_openai(ko, tvb.prompt_day_du(c["prompt"], phong_cach, ti_le, "anh"), ti_le, thu, anh)
                raise _XongTep(tep)
            refs: List[str] = []
            nhan = ""
            if c.get("tc"):
                o.update(trang_thai="dang", buoc="Đang gửi ảnh tham chiếu")
                refs = _url_tc(khoa, c["tc"])
                loai_tc = {x["id"]: x.get("loai") for x in ds_tc()}
                nhan = tvb.nhan_tham_chieu([loai_tc.get(i) or "" for i in c["tc"] if i in loai_tc][:len(refs)])   # V4.16 FlowKit
            o.update(trang_thai="dang", buoc="Đang gửi lệnh tạo")
            p_anh = tvb.prompt_day_du(nhan + c["prompt"], phong_cach, ti_le, "anh")
            co_khung = c["loai"] == "video" and bool(refs)
            pr = p_anh if c["loai"] == "anh" else tvb.prompt_day_du(
                (nhan if c["loai"] == "omni" else "") + tvb.prompt_video_broll(c["prompt"], c.get("chuyen_dong") or "", co_khung), phong_cach, ti_le, c["loai"])
            khung = ""
            if co_khung:
                o.update(buoc="Bước 1/2: tạo khung đầu có nhân vật/sản phẩm")
                uid0 = tvb.tao_mot(khoa, "anh", p_anh, ti_le, refs, phong_cach=phong_cach)
                khung, _ = tvb.cho_link(khoa, uid0, 300, lambda st, o=o: o.update(buoc="Bước 1/2: khung đầu " + st))
                o.update(buoc="Bước 2/2: Veo đang dựng chuyển động")
            uid = tvb.tao_mot(khoa, c["loai"], pr, ti_le, refs, dai=c.get("dai") or 0, khung_dau=khung, phong_cach=phong_cach)
            dau = o.get("buoc") if khung else "SnapGen đang tạo"
            o.update(buoc=dau)
            tep = tvb.cho_va_tai(khoa, uid, thu, 900 if c["loai"] != "anh" else 300,
                                 lambda st, o=o, dau=dau: o.update(buoc=dau + " " + st))
            raise _XongTep(tep)
        except _XongTep as xt:
            tep = xt.tep
        except Exception as e:  # noqa: BLE001
            o.update(trang_thai="loi", buoc="", loi=str(e)[:300])
            continue
        try:
            o.update(buoc="Đang đưa vào kho")
            loai = "anh" if tep.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") else "video"
            td = tham_do(tep)
            nho = _anh_nho(tep, loai) if loai == "video" else None
            the = list(dict.fromkeys((c.get("the") or []) + ["ai"] + ([tvb.PHONG_CACH[phong_cach][0].lower()] if phong_cach in tvb.PHONG_CACH else [])))
            ghi = {"ghi_chu": c.get("ghi_chu") or c.get("ten"), "cau": c.get("cau"), "prompt": c["prompt"], "tao": "ai",
                   "phong_cach": tvb.PHONG_CACH[phong_cach][0] if phong_cach in tvb.PHONG_CACH else "", "du_an": c.get("du_an")}
            muc = kho.them_broll(goc(), tep, "AI " + (c.get("ten") or "B-roll") + tep.suffix.lower(), loai, td, the, nho, ghi)
            o.update(trang_thai="xong", buoc="", muc=muc)
        except Exception as e:  # noqa: BLE001
            o.update(trang_thai="loi", buoc="", loi=str(e)[:300])
    v["xong_luc"] = time.time()


# Nhạc nền của Học Viện TISA trên Google Drive (thư mục "ai có link đều xem"), nạp một lần vào Kho chung.
# Bản công khai CHỈ nạp thứ có quyền phát lại rõ ràng: phông chữ kèm sẵn là phông OFL (phong-cach/font), hiệu ứng âm kèm sẵn do
# Học Viện TISA tự tạo (dashboard/tisa-video/sfx). Đừng thêm kho phông, kho tiếng khác vào đây khi chưa rõ giấy phép từng tệp.
DRIVE_KHO = [("nhac", "1CWjIeteGLn9qb4uD9Jq8v_VaLvQ27w_x", "cc0")]     # FreePD CC0: dùng cả quảng cáo
_nap_kho: Dict[str, Any] = {"dang": False, "buoc": "", "loi": "", "xong": 0}


def _nap_kho_chay() -> None:
    _nap_kho.update(dang=True, buoc="Bắt đầu", loi="", xong=0)
    try:
        nguon_may = os.getenv("TISA_KHO_NGUON") or ""
        for loai, fid, quyen in DRIVE_KHO:
            thu = Path(nguon_may) / loai if nguon_may and (Path(nguon_may) / loai).is_dir() else None
            if thu is None:
                thu = kho.thu_kho(goc()) / (".tai-" + loai)
                _nap_kho["buoc"] = "Đang tải %s từ Google Drive" % {"font": "font chữ", "nhac": "nhạc nền", "sfx": "hiệu ứng âm"}[loai]
                kho.tai_thu_muc_drive(fid, thu, lambda t: _nap_kho.update(buoc=t))
            n = kho.nap_tu_thu_muc(goc(), thu, loai, tham_do, quyen=quyen, bao=lambda t: _nap_kho.update(buoc=t))
            _nap_kho["xong"] += n
            if thu.name.startswith(".tai-"):
                shutil.rmtree(thu, ignore_errors=True)
        _nap_kho["buoc"] = "Xong"
    except Exception as e:  # noqa: BLE001
        _nap_kho["loi"] = str(e)[:300]
    finally:
        _nap_kho["dang"] = False


def gan(app, *, chu: Callable[[Any], bool], ask: Optional[Callable[..., Awaitable[str]]] = None,
        nghe: Optional[Callable[..., Awaitable[dict]]] = None,
        xem_anh: Optional[Callable[..., Awaitable[dict]]] = None,
        nhanh: Optional[Callable[..., Awaitable[str]]] = None) -> None:
    """chu(request): người gọi là chủ máy (đăng nhập TISA Agent, token API, hoặc nhân viên được cổng phân quyền cho qua).
    nghe(bytes, tên_tệp): bộ nghe chung của TISA Agent (ra chữ), dự phòng cho phụ đề khi không có bộ nghe mốc từng từ.
    nhanh(hệ thống, câu hỏi): bộ não nhẹ, cho trợ lý hỏi đáp trả lời nhanh; không có thì trợ lý dùng ask."""
    _NGHE["chu"] = nghe
    try:      # lần quét nguồn B-roll dang dở khi TISA Agent tắt: cho quét lại được
        for _n in kho.doc_nguon(goc()):
            if _n.get("dang"):
                kho.cap_nhat_nguon(goc(), _n["id"], dang=False, buoc="", loi="Lần quét trước bị ngắt, bấm Quét lại.")
    except Exception:  # noqa: BLE001
        pass
    threading.Thread(target=lambda: (time.sleep(20), do_tieng_kho()), daemon=True, name="tisa-video-do-tieng").start()
    from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response, StreamingResponse

    NS = {"cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow"}

    def tra(d: Any, ma: int = 200):
        return JSONResponse(d, status_code=ma, headers=NS)

    def loi(msg: str, ma: int = 400, **them):
        return tra({"ok": False, "error": msg, **them}, ma)

    def cam():
        return loi("Cần đăng nhập TISA Agent.", 401)

    async def doc_json(request: Request, toi_da: int = 4 * 1024 ** 2) -> dict:
        n = int(request.headers.get("content-length") or 0)
        if n > toi_da:
            raise ValueError("Dữ liệu gửi lên quá lớn.")
        raw = await request.body()
        if len(raw) > toi_da:
            raise ValueError("Dữ liệu gửi lên quá lớn.")
        try:
            j = json.loads(raw.decode("utf-8") or "{}")
        except Exception:  # noqa: BLE001
            raise ValueError("JSON không hợp lệ.")
        return j if isinstance(j, dict) else {}

    @app.get("/tisa-video/")
    async def _trang(request: Request):
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        try:
            html = (TRANG / "index.html").read_text(encoding="utf-8")
        except OSError:
            return HTMLResponse("Thiếu trang Trình dựng video", status_code=500)
        return HTMLResponse(html, headers={"cache-control": "no-cache", "x-robots-tag": "noindex, nofollow"})

    @app.get("/tisa-video/tai-nguyen/{ten}")
    async def _tai_nguyen(ten: str, request: Request):
        if not chu(request):
            return cam()
        if not re.match(r"^[a-z0-9-]+\.(js|css|svg|png)$", ten) or not (TRANG / ten).is_file():
            return Response(status_code=404)
        return FileResponse(TRANG / ten, headers={"cache-control": "no-cache"})

    def _co_remotion() -> bool:
        """Có bộ dựng Studio Remotion trên máy này không: không có thì trang không mời chọn kiểu đó."""
        try:
            import tisa_video_remotion  # type: ignore
            return tisa_video_remotion._skill() is not None
        except Exception:  # noqa: BLE001
            return False

    @app.get("/tisa-video/api/trang-thai")
    async def _tt(request: Request):
        if not chu(request):
            return cam()
        ff = await asyncio.to_thread(tim_ffmpeg)
        return tra({"ok": True, "ffmpeg": bool(ff), "huong_dan": "" if ff else huong_dan_cai(), "ai": ask is not None,
                    "dang_cai": _cai["dang"], "loi_cai": _cai["loi"], "nghe": tvn.bo_nghe_co() + (["chung"] if nghe and tvn.co_tai_chung() else []),
                    "nghe_cai": _nghe_cai(), "remotion": _co_remotion()})

    @app.post("/tisa-video/api/cai-ffmpeg")
    async def _cai_ff(request: Request):
        if not chu(request):
            return cam()
        if tim_ffmpeg(lam_moi=True):
            return tra({"ok": True, "co_san": True})
        cai_ffmpeg_nen()
        return tra({"ok": True, "dang_cai": True})

    @app.get("/tisa-video/api/cong-cu")
    async def _cong_cu(request: Request):
        """Máy đã đủ công cụ để edit chưa: ffmpeg, yt-dlp, Pillow, bộ nghe."""
        if not chu(request):
            return cam()
        tt = await asyncio.to_thread(trang_thai_cong_cu, nghe is not None and tvn.co_tai_chung())
        return tra({"ok": True, **tt})

    @app.post("/tisa-video/api/cai-cong-cu")
    async def _cai_cc(request: Request):
        """Cài đặt ngay các công cụ còn thiếu (mặc định: mọi công cụ bắt buộc). Chỉ chủ máy/admin."""
        if not chu(request):
            return cam()
        b = await doc_json(request)
        ids = [str(x) for x in (b.get("ds") or []) if str(x) in [c[0] for c in CONG_CU]]
        if not ids:
            ids = (await asyncio.to_thread(trang_thai_cong_cu, nghe is not None and tvn.co_tai_chung()))["thieu"]
        if not ids:
            return tra({"ok": True, "du": True})
        cai_cong_cu_nen(ids)
        return tra({"ok": True, "dang_cai": True})

    @app.post("/tisa-video/api/kho/nguon/chon-thu-muc")
    async def _nguon_chon(request: Request):
        """Mở hộp chọn thư mục của máy chạy TISA Agent (Finder trên Mac). Chỉ chủ máy/admin."""
        if not chu(request):
            return cam()
        try:
            d = await asyncio.to_thread(kho.chon_thu_muc_may)
        except Exception as e:  # noqa: BLE001
            return loi(str(e))
        return tra({"ok": True, "duong": d})

    @app.post("/tisa-video/api/kho/nguon")
    async def _nguon_them(request: Request):
        """Nối một nguồn B-roll: {loai: thu_muc, duong} hoặc {loai: drive, link}, kèm thẻ chung. Quét chạy nền."""
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            n = await asyncio.to_thread(kho.them_nguon, goc(), str(b.get("loai") or ""), str(b.get("duong") or ""),
                                        str(b.get("link") or ""), str(b.get("ten") or ""), b.get("the"))
        except ValueError as e:
            return loi(str(e))
        threading.Thread(target=_quet_nguon_chay, args=(n["id"],), daemon=True).start()
        return tra({"ok": True, "nguon": {k: v for k, v in n.items() if k != "bo"}})

    @app.post("/tisa-video/api/kho/nguon/{nid}/quet")
    async def _nguon_quet(nid: str, request: Request):
        if not chu(request):
            return cam()
        if not any(x["id"] == nid for x in kho.doc_nguon(goc())):
            return loi("Không có nguồn này.", 404)
        threading.Thread(target=_quet_nguon_chay, args=(nid,), daemon=True).start()
        return tra({"ok": True})

    @app.post("/tisa-video/api/kho/nguon/{nid}/xoa")
    async def _nguon_xoa(nid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            await asyncio.to_thread(kho.xoa_nguon, goc(), nid)
        except ValueError as e:
            return loi(str(e))
        return tra({"ok": True})

    # ---- Cộng sự: nhân viên làm video trong "dự án tổng", gửi bản xuất để chủ duyệt, bị trả về thì vào sửa lại
    def ai_goi(request: Request) -> dict:
        nv_id = request.scope.get("tisa_nv") if hasattr(request, "scope") else None
        if not nv_id:
            return {"id": "chu", "ten": "Chủ", "admin": True}
        ten = ""
        try:
            import tisa_nhan_vien as NV
            x = NV._tim(nv_id) or {}
            ten = x.get("ten") or x.get("user") or ""
        except Exception:  # noqa: BLE001
            pass
        return {"id": str(nv_id), "ten": _chu(ten or "Nhân viên", 80), "admin": False}

    @app.get("/tisa-video/api/du-an-tong")
    async def _tong_ds(request: Request):
        if not chu(request):
            return cam()
        return tra({"ok": True, "ds": doc_tong(), "toi": ai_goi(request), "trang_thai": TRANG_THAI})

    @app.post("/tisa-video/api/du-an-tong")
    async def _tong_tao(request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
        except ValueError as e:
            return loi(str(e))
        ten = _chu(b.get("ten"), 120).strip()
        if not ten:
            return loi("Đặt tên dự án tổng trước đã.")
        ai = ai_goi(request)
        x = {"id": "t" + time.strftime("%y%m%d") + "-" + secrets.token_hex(3), "ten": ten, "mo_ta": _chu(b.get("mo_ta"), 2000),
             "han": _chu(b.get("han"), 40), "tao_boi": {"id": ai["id"], "ten": ai["ten"]}, "tao_luc": _iso()}
        ds = doc_tong()
        ds.insert(0, x)
        ghi_tong(ds[:500])
        return tra({"ok": True, "tong": x})

    @app.post("/tisa-video/api/du-an-tong/{tong_id}")
    async def _tong_sua(tong_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
        except ValueError as e:
            return loi(str(e))
        ds = doc_tong()
        x = next((t for t in ds if t.get("id") == tong_id), None)
        if not x:
            return loi("Không thấy dự án tổng.", 404)
        if b.get("xoa"):
            if not ai_goi(request)["admin"]:
                return loi("Chỉ chủ mới xoá được dự án tổng.", 403)
            ds = [t for t in ds if t.get("id") != tong_id]
            for v in liet_ke():          # video con giữ nguyên, chỉ thành video lẻ
                if v.get("nhom") == tong_id:
                    try:
                        d = doc(v["id"])
                        d.pop("nhom", None)
                        ghi(d)
                    except Exception:  # noqa: BLE001
                        pass
        else:
            for k, n in (("ten", 120), ("mo_ta", 2000), ("han", 40)):
                if k in b:
                    x[k] = _chu(b.get(k), n)
        ghi_tong(ds)
        return tra({"ok": True})

    @app.post("/tisa-video/api/du-an/{da_id}/nhom")
    async def _da_nhom(da_id: str, request: Request):
        """Đưa video vào dự án tổng (hoặc nhom rỗng để thành video lẻ)."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        n = _chu(b.get("nhom"), 40)
        if n and not any(t.get("id") == n for t in doc_tong()):
            return loi("Không thấy dự án tổng.")
        if n:
            d["nhom"] = n
        else:
            d.pop("nhom", None)
        ghi(d)
        return tra({"ok": True})

    @app.post("/tisa-video/api/du-an/{da_id}/gui-duyet")
    async def _gui_duyet(da_id: str, request: Request):
        """Gửi một bản đã xuất cho chủ duyệt. Chủ thấy trong mục Chờ duyệt, xem video, bấm Duyệt hoặc Cần sửa kèm nhận xét."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        tep = _chu(b.get("tep"), 160)
        if not tep or tep not in {x["file"] for x in da_xuat(da_id)}:
            return loi("Chọn một bản đã xuất để gửi duyệt (Xuất video trước).")
        ai = ai_goi(request)
        c = ghi_lich_su(d, ai, "Gửi duyệt", _chu(b.get("ghi_chu"), 2000))
        c.update({"trang_thai": "cho_duyet", "tep": tep, "gui_luc": _iso()})
        if not c["nguoi_lam"] or not ai["admin"]:
            c["nguoi_lam"] = {"id": ai["id"], "ten": ai["ten"]}
        d["cong_tac"] = c
        ghi(d)
        return tra({"ok": True, "cong_tac": c})

    @app.post("/tisa-video/api/du-an/{da_id}/duyet")
    async def _duyet(da_id: str, request: Request):
        """Chủ duyệt: ket "dat" (đạt, chốt bản) hoặc "sua" (trả về, kèm nhận xét theo mốc giây). Nhân viên không gọi được."""
        if not chu(request):
            return cam()
        ai = ai_goi(request)
        if not ai["admin"]:
            return loi("Chỉ chủ mới duyệt được.", 403)
        try:
            d = doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        ket = b.get("ket")
        if ket not in ("dat", "sua"):
            return loi("Chọn Duyệt hoặc Cần sửa.")
        nx = _chu(b.get("nhan_xet"), 3000).strip()
        if ket == "sua" and not nx:
            return loi("Ghi rõ chỗ cần sửa để cộng sự làm lại cho đúng.")
        c = ghi_lich_su(d, ai, "Duyệt đạt" if ket == "dat" else "Trả về cần sửa", nx)
        c.update({"trang_thai": "da_duyet" if ket == "dat" else "can_sua", "duyet_luc": _iso(), "nhan_xet": nx})
        d["cong_tac"] = c
        ghi(d)
        return tra({"ok": True, "cong_tac": c})

    @app.get("/tisa-video/api/du-an")
    async def _ds(request: Request):
        if not chu(request):
            return cam()
        return tra({"ok": True, "du_an": await asyncio.to_thread(liet_ke), "tong": doc_tong(), "toi": ai_goi(request), "trang_thai": TRANG_THAI})

    @app.post("/tisa-video/api/du-an")
    async def _tao(request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
        except ValueError as e:
            return loi(str(e))
        return tra({"ok": True, "du_an": du_an_moi(str(b.get("ten") or ""), _chu(b.get("nhom"), 40), ai_goi(request))})

    @app.get("/tisa-video/api/du-an/{da_id}")
    async def _doc(da_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            return tra({"ok": True, "du_an": doc(da_id), "da_xuat": da_xuat(da_id)})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/du-an/{da_id}")
    async def _luu(da_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            cu = doc(da_id)
            b = await doc_json(request)
            moi = chuan_du_an(b.get("du_an") if isinstance(b.get("du_an"), dict) else b, cu)
            # Tệp vừa tải lên lúc trang đang lưu: giữ lại media máy chủ đã ghi mà trang chưa biết.
            biet = {m["id"] for m in moi["media"]}
            moi["media"] += [m for m in cu.get("media") or [] if m["id"] not in biet and m["id"] not in set(b.get("bo_media") or [])]
            ghi(moi)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        return tra({"ok": True, "sua_luc": moi["sua_luc"], "so_khoi": len(moi["khoi"])})

    @app.post("/tisa-video/api/du-an/{da_id}/xoa")
    async def _xoa(da_id: str, request: Request):
        """Không xoá hẳn: chuyển vào thùng rác video/_thung-rac/ (chủ máy tự dọn khi cần)."""
        if not chu(request):
            return cam()
        try:
            t = thu_muc(da_id)
            if not (t / "du-an.json").is_file():
                return loi("Không thấy dự án.", 404)
            rac = goc() / "_thung-rac"
            rac.mkdir(exist_ok=True)
            shutil.move(str(t), str(rac / ("%s-%d" % (da_id, int(time.time())))))
        except (ValueError, OSError) as e:
            return loi(str(e))
        return tra({"ok": True})

    @app.post("/tisa-video/api/du-an/{da_id}/tai-len")
    async def _tai_len(da_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)
        if int(request.headers.get("content-length") or 0) > TAI_LEN_TOI_DA + 1024 * 1024:
            return loi("Tệp quá lớn (tối đa 4 GB).", 413)
        form = await request.form(max_files=1, max_fields=5)
        f = form.get("tep")
        if f is None or not hasattr(f, "read"):
            return loi("Thiếu tệp.")
        ten_goc = os.path.basename(str(getattr(f, "filename", "") or "tep"))[:160]
        duoi = os.path.splitext(ten_goc)[1].lower()
        loai = next((k for k, v in DUOI.items() if duoi in v), "")
        if not loai:
            return loi("Chưa hỗ trợ loại tệp %s. Dùng video mp4/mov, ảnh jpg/png hoặc âm thanh mp3/m4a/wav." % (duoi or "này"))
        mid = secrets.token_hex(4)
        tep = "%s%s" % (mid, duoi)
        dich = thu_muc(da_id) / "media" / tep
        dich.parent.mkdir(parents=True, exist_ok=True)
        n = 0
        try:
            with open(dich, "wb") as out:
                while True:
                    khuc = await f.read(1024 * 1024)
                    if not khuc:
                        break
                    n += len(khuc)
                    if n > TAI_LEN_TOI_DA:
                        raise ValueError("Tệp quá lớn (tối đa 4 GB).")
                    out.write(khuc)
        except ValueError as e:
            dich.unlink(missing_ok=True)
            return loi(str(e), 413)
        td = await asyncio.to_thread(tham_do, dich)
        m = {"id": mid, "ten": ten_goc, "file": tep, "loai": loai, "dai": td.get("dai") or 0, "w": td.get("w") or 0,
             "h": td.get("h") or 0, "co_am": td.get("co_am", loai != "anh") if loai != "anh" else False}
        d = doc(da_id)       # đọc lại: có thể trang vừa lưu trong lúc tải
        d.setdefault("media", []).append(m)
        d["sua_luc"] = _iso()
        ghi(d)
        return tra({"ok": True, "media": m})

    @app.get("/tisa-video/api/du-an/{da_id}/media/{ten}")
    async def _media(da_id: str, ten: str, request: Request):
        if not chu(request):
            return cam()
        try:
            f = thu_muc(da_id) / "media" / ten
        except ValueError:
            return Response(status_code=404)
        if not TEP_RE.match(ten) or not f.is_file():
            return Response(status_code=404)
        return _gui_tep(f, request, MIME.get(f.suffix.lower(), "application/octet-stream"))

    def _gui_tep(f: Path, request: Request, kieu: str, tai_ve: str = ""):
        """Gửi tệp có hỗ trợ Range (tua video trên trình duyệt cần 206)."""
        co = f.stat().st_size
        rg = request.headers.get("range") or ""
        dau = {"accept-ranges": "bytes", "cache-control": "private, max-age=3600"}
        if tai_ve:
            dau["content-disposition"] = "attachment; filename=\"%s\"" % tai_ve
        m = re.match(r"bytes=(\d*)-(\d*)$", rg.strip())
        if not m or (not m.group(1) and not m.group(2)):
            return FileResponse(f, media_type=kieu, headers=dau)
        if m.group(1):
            a = int(m.group(1))
            b = int(m.group(2)) if m.group(2) else co - 1
        else:
            a, b = max(0, co - int(m.group(2))), co - 1
        b = min(b, co - 1)
        if a > b or a >= co:
            return Response(status_code=416, headers={"content-range": "bytes */%d" % co})

        def lap():
            with open(f, "rb") as fh:
                fh.seek(a)
                con = b - a + 1
                while con > 0:
                    k = fh.read(min(512 * 1024, con))
                    if not k:
                        break
                    con -= len(k)
                    yield k
        dau.update({"content-range": "bytes %d-%d/%d" % (a, b, co), "content-length": str(b - a + 1)})
        return StreamingResponse(lap(), status_code=206, media_type=kieu, headers=dau)

    @app.post("/tisa-video/api/du-an/{da_id}/xuat")
    async def _xuat(da_id: str, request: Request):
        """multipart: "meta" = JSON {du_an, cao, khung: [{i, d}]}, "a<i>" = ảnh PNG lớp chữ/hình do trình duyệt vẽ."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            if int(request.headers.get("content-length") or 0) > XUAT_TOI_DA:
                raise ValueError("Lớp chữ và hình quá nặng để xuất một lần. Bớt phụ đề hoặc chia video ngắn hơn.")
            form = await request.form(max_files=ANH_TOI_DA, max_fields=10, max_part_size=32 * 1024 ** 2)
            try:
                b = json.loads(str(form.get("meta") or "{}"))
            except Exception:  # noqa: BLE001
                raise ValueError("Gói xuất không hợp lệ.")
            if not isinstance(b, dict):
                raise ValueError("Gói xuất không hợp lệ.")
            anh: Dict[int, bytes] = {}
            for khoa, v in form.multi_items():
                if khoa.startswith("a") and khoa[1:].isdigit() and hasattr(v, "read"):
                    anh[int(khoa[1:])] = await v.read()
            if isinstance(b.get("du_an"), dict):     # lưu bản mới nhất của trang trước khi dựng
                moi = chuan_du_an(b["du_an"], d)
                biet = {m["id"] for m in moi["media"]}
                moi["media"] += [m for m in d.get("media") or [] if m["id"] not in biet]
                ghi(moi)
                d = moi
            cao = 1280 if str(b.get("cao")) == "1280" else 1920
            job = await asyncio.to_thread(bat_dau_xuat, d, list(b.get("khung") or []), anh, cao)
        except (ValueError, FileNotFoundError, RuntimeError) as e:
            return loi(str(e), ffmpeg=bool(tim_ffmpeg()))
        return tra({"ok": True, "viec": job})

    @app.get("/tisa-video/api/du-an/{da_id}/xuat/{job}")
    async def _xuat_tt(da_id: str, job: str, request: Request):
        if not chu(request):
            return cam()
        v = _viec.get(job)
        if not v or v["du_an"] != da_id:
            return loi("Không thấy lần xuất này (TISA Agent vừa khởi động lại?).", 404)
        return tra({"ok": True, "trang_thai": v["trang_thai"], "phan_tram": v["phan_tram"], "loi": v["loi"], "file": v["file"],
                    "giay": int(time.time() - v["bat_dau"])})

    @app.post("/tisa-video/api/du-an/{da_id}/xuat/{job}/huy")
    async def _xuat_huy(da_id: str, job: str, request: Request):
        if not chu(request):
            return cam()
        v = _viec.get(job)
        if not v or v["du_an"] != da_id:
            return loi("Không thấy lần xuất này.", 404)
        p = v.get("proc")
        if p and v["trang_thai"] == "dang_chay":
            v["trang_thai"] = "da_huy"
            try:
                p.terminate()
            except Exception:  # noqa: BLE001
                pass
        return tra({"ok": True})

    @app.get("/tisa-video/api/du-an/{da_id}/tai-ve/{ten}")
    async def _tai_ve(da_id: str, ten: str, request: Request):
        if not chu(request):
            return cam()
        try:
            f = thu_muc(da_id) / "xuat" / ten
        except ValueError:
            return Response(status_code=404)
        if not TEP_RE.match(ten) or not ten.endswith(".mp4") or not f.is_file():
            return Response(status_code=404)
        return _gui_tep(f, request, "video/mp4", tai_ve=ten if request.query_params.get("tai") == "1" else "")

    @app.post("/tisa-video/api/du-an/{da_id}/ai-nhap")
    async def _ai(da_id: str, request: Request):
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            d = doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        if not any(m["loai"] in ("video", "anh") for m in d.get("media") or []):
            return loi("Tải ít nhất một video hoặc ảnh trước khi nhờ AI dựng nháp.")
        cau = cau_hoi_ai(d, str(b.get("mo_ta") or ""), _so(b.get("dai"), 30, 5, 180))
        try:
            tl = await asyncio.wait_for(ask(HE_THONG_AI, cau), timeout=240)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        j = tach_json(tl)
        if not j:
            return loi("AI trả lời không đúng dạng, bấm thử lại.")
        kq = ap_nhap_ai(d, j)
        if not kq["khoi"]:
            return loi("AI chưa đề xuất được cảnh nào, thử mô tả rõ hơn.")
        return tra({"ok": True, **kq})

    # ---------------------------------------------------------------- Đợt 2
    @app.get("/tisa-video/api/sfx")
    async def _sfx_ds(request: Request):
        if not chu(request):
            return cam()
        return tra({"ok": True, **ds_sfx()})

    @app.get("/tisa-video/sfx/{ten}")
    async def _sfx_tep(ten: str, request: Request):
        if not chu(request):
            return cam()
        if not TEP_RE.match(ten) or not ten.endswith(".mp3") or not (KHO_SFX / ten).is_file():
            return Response(status_code=404)
        return FileResponse(KHO_SFX / ten, media_type="audio/mpeg", headers={"cache-control": "private, max-age=86400"})

    @app.post("/tisa-video/api/du-an/{da_id}/them-sfx")
    async def _sfx_them(da_id: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            m = await asyncio.to_thread(them_sfx, da_id, str(b.get("ten") or ""))
        except (ValueError, FileNotFoundError, OSError) as e:
            return loi(str(e))
        return tra({"ok": True, "media": m})

    @app.post("/tisa-video/api/cai-nghe")
    async def _cai_nghe(request: Request):
        """Cài bộ nghe offline (Whisper, ~1 GB) qua trang Công cụ của TISA Agent. Chủ máy bấm nút mới chạy."""
        if not chu(request):
            return cam()
        try:
            import optional_tools  # type: ignore
            r = optional_tools.bat_dau_cai("local_ear")
        except Exception as e:  # noqa: BLE001
            return loi("Máy này chưa cài được bộ nghe offline: %s" % e)
        return tra({"ok": bool(r.get("ok")), "error": r.get("error") or ""})

    @app.post("/tisa-video/api/du-an/{da_id}/nghe")
    async def _nghe(da_id: str, request: Request):
        """Nghe lời nói của một tệp (mốc từng từ). Đã nghe rồi thì trả luôn bản lưu, trừ khi lam_lai."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            b = await doc_json(request)
            m = _media_nghe(d, str(b.get("media") or ""))
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        cu = None if b.get("lam_lai") else doc_loi_da_nghe(da_id, m["id"])
        if cu and cu.get("tu"):
            return tra({"ok": True, "xong": True, "tu": cu["tu"], "nguon": cu.get("nguon", "")})
        if not tvn.bo_nghe_co() and not (nghe and tvn.co_tai_chung()):
            return loi("Chưa có bộ nghe lời nói.", chua_co_bo_nghe=True, nghe_cai=_nghe_cai())
        try:
            job = bat_dau_nghe(d, m)
        except RuntimeError as e:
            return loi(str(e), ffmpeg=bool(tim_ffmpeg()))
        return tra({"ok": True, "viec": job})

    @app.get("/tisa-video/api/du-an/{da_id}/nghe/{mid}")
    async def _nghe_doc(da_id: str, mid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            cu = doc_loi_da_nghe(da_id, mid)
        except ValueError as e:
            return loi(str(e))
        if not cu:
            return loi("Chưa nghe tệp này.", 404)
        return tra({"ok": True, "tu": cu.get("tu") or [], "nguon": cu.get("nguon", "")})

    @app.get("/tisa-video/api/du-an/{da_id}/viec/{job}")
    async def _viec_tt(da_id: str, job: str, request: Request):
        if not chu(request):
            return cam()
        v = _nghe_viec.get(job)
        if not v or v["du_an"] != da_id:
            return loi("Không thấy việc này (TISA Agent vừa khởi động lại?).", 404)
        ra = {"ok": True, "trang_thai": v["trang_thai"], "buoc": v["buoc"], "loi": v["loi"], "media": v["media"],
              "giay": int(time.time() - v["bat_dau"])}
        if v["trang_thai"] == "xong" and v["ket_qua"]:
            ra.update(tu=v["ket_qua"]["tu"], nguon=v["ket_qua"].get("nguon", ""))
        return tra(ra)

    @app.post("/tisa-video/api/du-an/{da_id}/lang")
    async def _lang(da_id: str, request: Request):
        """Khoảng lặng của một tệp (giây trong tệp) + từ đệm (nếu đã nghe lời)."""
        if not chu(request):
            return cam()
        ff = tim_ffmpeg()
        if not ff:
            return loi(huong_dan_cai(), ffmpeg=False)
        try:
            d = doc(da_id)
            b = await doc_json(request)
            m = _media_nghe(d, str(b.get("media") or ""))
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        am = thu_nghe(da_id) / (m["id"] + ".mp3")
        if not await tvn.tach_am(ff, thu_muc(da_id) / "media" / m["file"], am):
            return loi("Không lấy được tiếng từ tệp \"%s\"." % m.get("ten"))
        lang = await tvn.do_lang(ff, am, _so(b.get("nguong"), -35, -70, -10), _so(b.get("toi_thieu"), 0.5, 0.1, 10),
                                 float(m.get("dai") or 0))
        dem = []
        cu = doc_loi_da_nghe(da_id, m["id"])
        for w in (cu or {}).get("tu") or []:
            if tvn.la_tu_dem(w.get("w")):
                dem.append([w["a"], w["b"], w["w"]])
        return tra({"ok": True, "lang": lang, "dem": dem, "da_nghe": bool(cu)})

    @app.post("/tisa-video/api/du-an/{da_id}/ai-lam-giup")
    async def _ai_lam_giup(da_id: str, request: Request):
        """Bộ não chính đọc lời thoại (đã chép, theo timeline) và trả kế hoạch biên tập: hook, tiêu đề, từ khoá, zoom,
        hiệu ứng âm, sticker, kêu gọi hành động. Trang áp kế hoạch lên timeline (một lần Hoàn tác là gỡ hết)."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        tong = _so(b.get("tong"), 30, 1, 36000)
        sfx = ds_sfx()["ds"]
        tl = kho.chuan_tl(b.get("thiet_lap")) if isinstance(b.get("thiet_lap"), dict) else {}
        broll = []
        if tl and tl.get("broll", True):
            broll = [{"id": x["id"], "ten": x.get("ten", ""), "the": x.get("the") or []}
                     for x in kho.ds_broll(goc()) if x.get("id")][:120]
        cau = tvn.cau_hoi_lam_giup(str(b.get("mau") or ""), str(b.get("mo_ta") or ""),
                                   [x for x in (b.get("loi") or []) if isinstance(x, dict)], tong, sfx, tl, broll)
        try:
            tl = await asyncio.wait_for(ask(tvn.HE_THONG_LAM_GIUP, cau), timeout=300)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        j = tach_json(tl)
        if not j:
            return loi("AI trả lời không đúng dạng, bấm thử lại.")
        # V4.14: lượt 2, tổng biên tập soát lại bản kế hoạch (bỏ graphic vô nghĩa, sửa chữ, thêm cặp sửa lỗi nghe). Lỗi thì giữ bản đầu.
        da_soat = False
        if b.get("phe_binh", True):
            try:
                j2 = tach_json(await asyncio.wait_for(ask(tvn.HE_THONG_PHE_BINH, tvn.cau_phe_binh(cau, j)), timeout=240))
                if j2 and (j2.get("graphic") or j2.get("nhip") or j2.get("hook")):
                    for k0, v0 in j.items():
                        j2.setdefault(k0, v0)
                    j, da_soat = j2, True
            except Exception:  # noqa: BLE001
                pass
        kh = tvn.chuan_ke_hoach(j, tong, {x["ten"] for x in sfx}, {x["id"] for x in broll})
        kh["da_soat"] = da_soat
        return tra({"ok": True, "ke_hoach": kh})

    # ---------------------------------------------------------------- B-roll bằng AI (SnapGen)
    def _br_thong_tin() -> dict:
        return {"gia": {k: v[2] for k, v in tvb.MO_HINH.items()},
                "phong_cach": [{"id": k, "ten": v[0], "mo": v[1]} for k, v in tvb.PHONG_CACH.items()],
                "loai_tc": tvb.LOAI_TC, "xem_anh": bool(xem_anh), "co_openai": bool(tvn.lay_khoa().get("openai")),
                "tham_chieu": [{k: x.get(k) for k in ("id", "loai", "ten", "mo_ta", "tep")} for x in ds_tc()]}

    @app.post("/tisa-video/api/broll-ai/tim-anh")
    async def _tim_anh(request: Request):
        """Tìm ảnh bản quyền mở trên mạng (Openverse) cho một cảnh B-roll."""
        if not chu(request):
            return cam()
        b = await doc_json(request)
        try:
            ds = await asyncio.to_thread(tvb.tim_anh_mang, str(b.get("q") or ""), str(b.get("ti_le") or ""), 24, b.get("thuong_mai") is not False)
        except Exception as e:  # noqa: BLE001
            return loi(str(e)[:200])
        return tra({"ok": True, "anh": ds})

    @app.post("/tisa-video/api/broll-ai/lay-anh")
    async def _lay_anh(request: Request):
        """Tải ảnh mạng đã chọn vào Kho tư liệu, ghi chú tác giả + giấy phép để dùng đúng bản quyền."""
        if not chu(request):
            return cam()
        b = await doc_json(request)
        thu = kho.thu_kho(goc(), "broll")
        try:
            tep = await asyncio.to_thread(tvb.tai_anh_mang, str(b.get("url") or ""), thu)
        except Exception as e:  # noqa: BLE001
            return loi(str(e)[:200])
        td = await asyncio.to_thread(tham_do, tep)
        ban_quyen = "Ảnh %s, tác giả %s, giấy phép %s. Nguồn: %s" % (_chu(b.get("ten"), 80) or "mạng", _chu(b.get("tac_gia"), 60) or "?",
                                                               _chu(b.get("quyen"), 30) or "?", _chu(b.get("nguon"), 300))
        ghi = {"ghi_chu": (_chu(b.get("ghi_chu"), 300) + " · " if b.get("ghi_chu") else "") + ban_quyen, "cau": _chu(b.get("cau"), 300), "tao": "mang"}
        muc = await asyncio.to_thread(kho.them_broll, goc(), tep, "Web " + (_chu(b.get("ten"), 60) or "ảnh") + tep.suffix.lower(), "anh", td,
                                      kho.chuan_the(list(b.get("the") or []) + ["web"]), None, ghi)
        return tra({"ok": True, "muc": muc})

    @app.get("/tisa-video/tham-chieu/{tep}")
    async def _tc_anh(tep: str, request: Request):
        if not chu(request):
            return cam()
        if not re.match(r"^[a-f0-9]{8}\.(jpg|png)$", tep) or not (thu_tc() / tep).is_file():
            return Response(status_code=404)
        return FileResponse(thu_tc() / tep, headers={"cache-control": "private, max-age=86400"})

    @app.post("/tisa-video/api/broll-ai/tham-chieu")
    async def _tc_them(request: Request):
        """Ảnh tham chiếu cho B-roll AI: nhân vật, sản phẩm, bối cảnh. AI xem ảnh (nếu có) tự viết mô tả để prompt nhắc đúng."""
        if not chu(request):
            return cam()
        if int(request.headers.get("content-length") or 0) > 25 * 1024 ** 2:
            return loi("Ảnh quá lớn (tối đa 20 MB).", 413)
        form = await request.form(max_files=1, max_fields=6)
        f = form.get("tep")
        loai = str(form.get("loai") or "nhan_vat")
        if loai not in tvb.LOAI_TC:
            loai = "nhan_vat"
        if f is None or not hasattr(f, "read"):
            return loi("Chọn một ảnh.")
        b = await f.read(20 * 1024 ** 2 + 1)
        if len(b) > 20 * 1024 ** 2:
            return loi("Ảnh quá lớn (tối đa 20 MB).")
        tid = secrets.token_hex(4)
        try:
            from PIL import Image
            import io
            im = Image.open(io.BytesIO(b))
            im.load()
            co_trong = im.mode in ("RGBA", "LA", "P") and "A" in im.convert("RGBA").getbands()
            im = im.convert("RGBA" if co_trong else "RGB")
            im.thumbnail((1536, 1536))
            tep = tid + (".png" if co_trong else ".jpg")
            if co_trong:
                im.save(thu_tc() / tep)
            else:
                im.save(thu_tc() / tep, quality=92)
        except ImportError:
            return loi("Máy chưa có Pillow để đọc ảnh. Bấm ⚙ Cài đặt để cài công cụ.")
        except Exception:  # noqa: BLE001
            return loi("Không đọc được ảnh. Dùng ảnh png, jpg hoặc webp.")
        ten = _chu(form.get("ten") or tvb.LOAI_TC[loai], 60)
        mo_ta = _chu(form.get("mo_ta") or "", 400)
        if not mo_ta and xem_anh:
            cau = {"nhan_vat": "Mô tả ngắn bằng tiếng Anh (1 câu, tối đa 35 từ) ngoại hình người trong ảnh: giới tính, tuổi ước chừng, tóc, trang phục, nét nổi bật. Không đoán tên.",
                   "san_pham": "Mô tả ngắn bằng tiếng Anh (1 câu, tối đa 35 từ) sản phẩm trong ảnh: loại, hình dáng, màu, chất liệu, bao bì.",
                   "nen": "Mô tả ngắn bằng tiếng Anh (1 câu, tối đa 35 từ) bối cảnh trong ảnh: nơi chốn, kiến trúc, ánh sáng, màu chủ đạo.",
                   "phong_cach": "Mô tả ngắn bằng tiếng Anh (1 câu, tối đa 35 từ) phong cách hình ảnh: ánh sáng, màu, góc máy, chất liệu ảnh."}[loai]
            try:
                r = await asyncio.wait_for(xem_anh([str(thu_tc() / tep)], cau + " Chỉ trả về câu mô tả."), 90)
                mo_ta = _chu(re.sub(r"\s+", " ", (r or {}).get("text") or "").strip().strip('"'), 400)
            except Exception:  # noqa: BLE001
                mo_ta = ""
        with kho._khoa:
            ds = ds_tc()
            ds.insert(0, {"id": tid, "loai": loai, "ten": ten, "mo_ta": mo_ta, "tep": tep, "luc": int(time.time())})
            ghi_tc(ds[:60])
        return tra({"ok": True, "muc": {"id": tid, "loai": loai, "ten": ten, "mo_ta": mo_ta, "tep": tep}})

    @app.post("/tisa-video/api/broll-ai/tham-chieu/{tid}")
    async def _tc_sua(tid: str, request: Request):
        if not chu(request):
            return cam()
        b = await doc_json(request)
        with kho._khoa:
            ds = ds_tc()
            x = next((y for y in ds if y["id"] == tid), None)
            if not x:
                return loi("Không thấy ảnh tham chiếu này.", 404)
            if b.get("xoa"):
                ds = [y for y in ds if y["id"] != tid]
                try:
                    (thu_tc() / x["tep"]).unlink()
                except OSError:
                    pass
            else:
                if "ten" in b:
                    x["ten"] = _chu(b.get("ten") or x["ten"], 60)
                if "mo_ta" in b:
                    x["mo_ta"] = _chu(b.get("mo_ta") or "", 400)
            ghi_tc(ds)
        return tra({"ok": True})

    @app.get("/tisa-video/api/broll-ai")
    async def _br_tt(request: Request):
        """Đã có khoá SnapGen chưa, còn bao nhiêu credit. Chỉ chủ máy/admin."""
        if not chu(request):
            return cam()
        khoa = tvb.lay_khoa(STATE_DIR)
        if not khoa:
            return tra({"ok": True, "co_khoa": False, "ai": ask is not None, **_br_thong_tin()})
        try:
            sd = await asyncio.wait_for(asyncio.to_thread(tvb.so_du, khoa), 20)
        except Exception as e:  # noqa: BLE001
            return tra({"ok": True, "co_khoa": True, "ai": ask is not None, "loi_khoa": str(e)[:240], **_br_thong_tin()})
        return tra({"ok": True, "co_khoa": True, "ai": ask is not None, "credit": sd.get("credit"), **_br_thong_tin()})

    @app.post("/tisa-video/api/du-an/{da_id}/hook")
    async def _hook(da_id: str, request: Request):
        """AI đọc lời thoại, chọn 3 đoạn hay nhất làm hook mở đầu (cắt đưa lên đầu video) kèm tiêu đề hook."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        cau = [x for x in (b.get("loi") or []) if isinstance(x, dict)][:600]
        if not cau:
            return loi("Chưa có lời thoại. Bấm Nghe lời nói trước.")
        tong = _so(b.get("tong"), 30, 1, 36000)
        dong = "\n".join("[%.1f-%.1f] %s" % (_so(c.get("bd")), _so(c.get("kt")), _chu(c.get("chu"), 300)) for c in cau)
        he = ("Bạn là chuyên gia viết hook video ngắn TikTok/Reels tiếng Việt. Từ lời thoại có mốc giây, chọn 3 đoạn LIỀN MẠCH "
              "(2 đến 7 giây, trọn câu, không cắt giữa từ) gây tò mò mạnh nhất để đưa lên 3 giây đầu: kết quả bất ngờ, con số, "
              "nỗi đau, câu hỏi, lời khẳng định gây tranh luận. Không chọn đoạn đã ở 3 giây đầu. Với mỗi đoạn viết tiêu đề hook "
              "trên màn hình (tối đa 9 chữ, viết hoa chữ đầu, có thể có 1 emoji) và 1 câu lý do. Chấm điểm 1-10. "
              "Chỉ trả JSON: {\"hook\": [{\"bd\": số, \"kt\": số, \"cau\": \"lời thoại đoạn đó\", \"tieu_de\": \"...\", "
              "\"nhan_manh\": \"1-3 chữ cần tô màu\", \"ly_do\": \"...\", \"diem\": số}]}")
        hoi = "Video dài %.1f giây.%s\n\nLời thoại:\n%s" % (tong, (" Chủ đề: " + _chu(b.get("chu_de"), 300) + ".") if b.get("chu_de") else "", dong)
        try:
            tl = await asyncio.wait_for(ask(he, hoi), timeout=240)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        ra = []
        for x in ((tach_json(tl) or {}).get("hook") or [])[:5]:
            if not isinstance(x, dict):
                continue
            bd, kt = _so(x.get("bd"), 0, 0, tong), _so(x.get("kt"), 0, 0, tong)
            if kt - bd < 1 or kt - bd > 10:
                continue
            ra.append({"bd": round(bd, 2), "kt": round(kt, 2), "cau": _chu(x.get("cau"), 300), "tieu_de": _chu(x.get("tieu_de"), 80),
                       "nhan_manh": _chu(x.get("nhan_manh"), 40), "ly_do": _chu(x.get("ly_do"), 200), "diem": _so(x.get("diem"), 7, 1, 10)})
        ra.sort(key=lambda h: -h["diem"])
        if not ra:
            return loi("AI chưa chọn được đoạn hook phù hợp. Thử lại.")
        return tra({"ok": True, "hook": ra[:3]})

    # ---- Gợi ý thông tin viết chữ từ Bộ Não Thứ 2 (hồ sơ doanh nghiệp) của chủ
    @app.post("/tisa-video/api/bo-nao/goi-y")
    async def _bo_nao_goi_y(request: Request):
        """Đọc Bộ Não Thứ 2 (CLAUDE.md, hồ sơ, wiki doanh nghiệp) + Hồ sơ chủ trong TISA Agent, cùng lời thoại video nếu có,
        rồi nhờ AI điền các ô ở mục 2 Thiết lập: chủ đề, thương hiệu, người xem, người nói, vai trò, CTA, ưu đãi, liên hệ, từ khoá, mô tả.
        Chỉ ĐỌC bộ não, không ghi gì vào đó."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            b = await doc_json(request, 2 * 1024 ** 2)
        except ValueError as e:
            return loi(str(e))
        import tisa_ho_so as H
        v = None
        ho_so = {}
        try:
            ho_so = H.doc() or {}
        except Exception:  # noqa: BLE001
            pass
        # thứ tự: thư mục bộ não ghi trong Hồ sơ của chủ → các thư mục "Bộ não" dò được trên máy
        for p in [ho_so.get("bo_nao")] + [x.get("duong_dan") for x in await asyncio.to_thread(H.ung_vien)]:
            try:
                if p and Path(str(p)).expanduser().is_dir():
                    v = Path(str(p)).expanduser()
                    break
            except OSError:
                continue
        text, da = "", []
        if v is not None:
            try:
                text, da = await asyncio.to_thread(H.thu_thap, v, 22000)
            except Exception:  # noqa: BLE001
                text, da = "", []
        hs = "\n".join("%s: %s" % (k, _chu(ho_so.get(k), 800)) for k in ("ten", "goi_chu", "nghe_nghiep", "cong_viec", "tom_tat_bo_nao") if ho_so.get(k))
        if not text.strip() and not hs:
            return loi("Chưa tìm thấy Bộ Não Thứ 2 hay Hồ sơ doanh nghiệp trên máy. Vào mục Hồ sơ của TISA Agent điền trước, hoặc đặt thư mục \"Bộ Não Thứ 2\" ở Desktop.")
        cau = [x for x in (b.get("loi") or []) if isinstance(x, dict)][:400]
        loi_thoai = " ".join(_chu(c.get("chu"), 300) for c in cau)[:5000]
        hien = b.get("hien_tai") if isinstance(b.get("hien_tai"), dict) else {}
        KHOA = {"chu_de": 120, "thuong_hieu": 80, "doi_tuong": 120, "nguoi_noi": 60, "vai_tro": 80, "cta": 160, "uu_dai": 140, "lien_he": 140, "tu_khoa": 200, "mo_ta": 600}
        he = ("Bạn là trợ lý dựng video của một doanh nghiệp Việt Nam. Đọc tài liệu Bộ Não doanh nghiệp (hồ sơ, sản phẩm, khách hàng, giọng thương hiệu) "
              "và lời thoại video (nếu có) rồi điền thông tin để AI viết chữ trên video. Chỉ dùng thông tin CÓ trong tài liệu hoặc lời thoại, không bịa "
              "số liệu, giá, ưu đãi; thiếu thì để chuỗi rỗng. chu_de: tóm đúng nội dung video từ lời thoại (không có lời thoại thì lấy chủ đề chính của doanh nghiệp). "
              "cta: một câu kêu gọi ngắn hợp với video và cách doanh nghiệp đang bán (ví dụ bình luận từ khoá, nhắn tin, đăng ký). "
              "lien_he: chỉ hotline hay website/fanpage CÔNG KHAI của doanh nghiệp, không dùng số cá nhân, không số tài khoản. "
              "tu_khoa: 3 đến 6 từ khoá chính, cách nhau dấu phẩy. mo_ta: 1 đến 3 câu về giọng thương hiệu và điều cần nhấn mạnh. "
              "TUYỆT ĐỐI không đưa mật khẩu, khoá API, token, số tài khoản. Chỉ trả JSON đúng các khoá: " + ", ".join(KHOA) + ".")
        hoi = ("HỒ SƠ CHỦ TRONG TISA Agent:\n%s\n\nTÀI LIỆU BỘ NÃO:\n%s\n\nLỜI THOẠI VIDEO:\n%s\n\nCác ô người dùng đã điền (giữ ý họ nếu có):\n%s"
               % (hs or "(trống)", text or "(không có)", loi_thoai or "(chưa nghe lời nói)", json.dumps({k: _chu(hien.get(k), 300) for k in KHOA if hien.get(k)}, ensure_ascii=False)))
        try:
            tl = await asyncio.wait_for(ask(he, hoi), timeout=200)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        j = tach_json(tl) or {}
        ra = {}
        for k, n in KHOA.items():
            x = j.get(k)
            if isinstance(x, list):
                x = ", ".join(str(y) for y in x)
            x = _chu(x, n).strip()
            if x and not re.search(r"(?i)(sk-|api[_ -]?key|mật khẩu|password|token)", x):
                ra[k] = x
        if not ra:
            return loi("AI chưa rút được thông tin từ bộ não. Thử lại.")
        return tra({"ok": True, "truong": ra, "bo_nao": (v.name if v else ""), "da_doc": da[:12], "co_ho_so": bool(hs)})

    # ---- Cắt buổi Zoom / livestream dài thành nhiều video ngắn theo từng chủ đề
    @app.post("/tisa-video/api/du-an/{da_id}/zoom/chia")
    async def _zoom_chia(da_id: str, request: Request):
        """AI đọc lời thoại có mốc giây của buổi dài (chia từng khúc ~40 phút), tách thành các video ngắn trọn ý,
        mỗi video có tiêu đề, đoạn hook (câu gây tò mò nằm trong chính video đó) và tóm tắt."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request, 8 * 1024 ** 2)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        cau = [x for x in (b.get("loi") or []) if isinstance(x, dict)][:20000]
        if len(cau) < 5:
            return loi("Lời thoại quá ngắn để tách video.")
        dmin = _so(b.get("dai_min"), 40, 15, 600)
        dmax = max(dmin + 10, _so(b.get("dai_max"), 120, 20, 900))
        chu_de = _chu(b.get("chu_de"), 300)
        khuc, cur = [], []
        for c in cau:
            cur.append(c)
            if _so(c.get("kt")) - _so(cur[0].get("bd")) >= 2400:
                khuc.append(cur)
                cur = []
        if cur:
            if khuc and _so(cur[-1].get("kt")) - _so(cur[0].get("bd")) < 300:
                khuc[-1] += cur
            else:
                khuc.append(cur)
        he = ("Bạn là biên tập viên video ngắn tiếng Việt, chuyên cắt buổi Zoom, livestream, hội thảo dài thành clip TikTok/Reels/Shorts. "
              "Từ lời thoại có mốc giây, tìm các ĐOẠN LIỀN MẠCH mỗi đoạn nói trọn MỘT ý / một chủ đề nhỏ, người xem hiểu được mà không cần "
              "xem phần trước (bỏ chào hỏi, kỹ thuật, chờ người vào, đọc tên, hỏi đáp lan man). Độ dài mỗi đoạn %d đến %d giây, bắt đầu "
              "và kết thúc ở ranh giới câu. Các đoạn không chồng nhau. Với mỗi đoạn: tiêu đề video hấp dẫn (tối đa 10 chữ), chọn trong "
              "CHÍNH đoạn đó 1 câu hook 2 đến 6 giây gây tò mò nhất (kết quả, con số, nỗi đau, câu hỏi, khẳng định mạnh) để đưa lên đầu, "
              "tiêu đề hook trên màn hình (tối đa 8 chữ), 1 câu tóm tắt, chấm điểm hấp dẫn 1-10. Chỉ lấy đoạn thật sự có giá trị. "
              "Chỉ trả JSON: {\"video\": [{\"bd\": số, \"kt\": số, \"tieu_de\": \"...\", \"hook_bd\": số, \"hook_kt\": số, "
              "\"hook_cau\": \"lời thoại câu hook\", \"hook_tieu_de\": \"...\", \"nhan_manh\": \"1-3 chữ\", \"tom_tat\": \"...\", \"diem\": số}]}") % (dmin, dmax)
        sem, hong = asyncio.Semaphore(3), []

        async def mot(ds: list) -> list:
            dong = "\n".join("[%.1f-%.1f] %s" % (_so(c.get("bd")), _so(c.get("kt")), _chu(c.get("chu"), 300)) for c in ds)
            hoi = "%sĐoạn lời thoại từ giây %.0f đến %.0f:\n%s" % (("Chủ đề buổi: " + chu_de + ".\n") if chu_de else "",
                                                               _so(ds[0].get("bd")), _so(ds[-1].get("kt")), dong)
            async with sem:
                try:
                    tl = await asyncio.wait_for(ask(he, hoi), timeout=300)
                except asyncio.TimeoutError:
                    hong.append("AI trả lời quá lâu, thử lại sau.")
                    return []
                except Exception as e:  # noqa: BLE001
                    hong.append("AI chưa trả lời được: %s" % _loi_ai(e))
                    return []
            if tach_json(tl) is None:
                hong.append("AI trả lời không đúng mẫu, bấm lại lần nữa.")
                return []
            a0, a1 = _so(ds[0].get("bd")), _so(ds[-1].get("kt"))
            ra = []
            for x in ((tach_json(tl) or {}).get("video") or [])[:40]:
                if not isinstance(x, dict):
                    continue
                bd, kt = _so(x.get("bd"), 0, a0, a1), _so(x.get("kt"), 0, a0, a1)
                if kt - bd < dmin * 0.6 or kt - bd > dmax * 1.6:
                    continue
                hb, hk = _so(x.get("hook_bd"), -1), _so(x.get("hook_kt"), -1)
                co_hook = bd <= hb < hk <= kt and 1.2 <= hk - hb <= 8 and hb > bd + 2
                ra.append({"bd": round(bd, 2), "kt": round(kt, 2), "tieu_de": _chu(x.get("tieu_de"), 90) or "Video ngắn",
                           "hook_bd": round(hb, 2) if co_hook else None, "hook_kt": round(hk, 2) if co_hook else None,
                           "hook_cau": _chu(x.get("hook_cau"), 300) if co_hook else "", "hook_tieu_de": _chu(x.get("hook_tieu_de"), 80),
                           "nhan_manh": _chu(x.get("nhan_manh"), 40), "tom_tat": _chu(x.get("tom_tat"), 240), "diem": _so(x.get("diem"), 6, 1, 10)})
            return ra

        kq = await asyncio.gather(*(mot(k) for k in khuc))
        ds = sorted((v for k in kq for v in k), key=lambda v: v["bd"])
        sach = []
        for v in ds:                                   # bỏ đoạn chồng lên đoạn trước
            if sach and v["bd"] < sach[-1]["kt"] - 1:
                if v["diem"] > sach[-1]["diem"]:
                    sach[-1] = v
                continue
            sach.append(v)
        if not sach:
            return loi(hong[0] if hong else "AI chưa tách được đoạn nào. Thử lại, hoặc nới độ dài mỗi video.")
        return tra({"ok": True, "video": sach[:80], "so_khuc": len(khuc)})

    @app.post("/tisa-video/api/du-an/{da_id}/zoom/tao")
    async def _zoom_tao(da_id: str, request: Request):
        """Tạo mỗi video ngắn thành một dự án riêng. Tệp gốc được liên kết cứng (không tốn thêm dung lượng),
        lời nói đã nghe được chép theo để AI tự edit chạy ngay."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            b = await doc_json(request, 16 * 1024 ** 2)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        m = next((x for x in d.get("media") or [] if x["id"] == str(b.get("media") or "")), None)
        if not m or m.get("loai") != "video":
            return loi("Không thấy video gốc trong dự án.")
        goc_tep = thu_muc(da_id) / "media" / m["file"]
        loi_nghe = thu_nghe(da_id) / (m["id"] + ".json")
        ra = []
        for x in (b.get("ds") or [])[:80]:
            if not isinstance(x, dict) or not isinstance(x.get("du_an"), dict):
                continue
            try:
                moi = du_an_moi(_chu(x.get("ten"), 120) or "Video ngắn")
                dich = thu_muc(moi["id"]) / "media" / m["file"]
                try:
                    os.link(goc_tep, dich)
                except OSError:
                    shutil.copy2(goc_tep, dich)
                if loi_nghe.is_file():
                    thu_nghe(moi["id"]).mkdir(parents=True, exist_ok=True)
                    shutil.copy2(loi_nghe, thu_nghe(moi["id"]) / loi_nghe.name)
                da = dict(x["du_an"])
                da["ten"] = moi["ten"]
                da["media"] = [m]
                ghi(chuan_du_an(da, moi))
                ra.append({"id": moi["id"], "ten": moi["ten"]})
            except (ValueError, OSError) as e:
                ra.append({"loi": str(e)[:200], "ten": _chu(x.get("ten"), 120)})
        return tra({"ok": True, "du_an": ra})

    @app.post("/tisa-video/api/du-an/{da_id}/cat-got")
    async def _cat_got(da_id: str, request: Request):
        """AI biên tập lời thoại: chỉ ra các TỪ nên cắt (lặp từ, nói vấp, tiếng đệm, câu nói lại) để video mượt.
        Tuyệt đối không thêm, không sửa lời: chỉ đánh dấu từ cần bỏ theo số thứ tự."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request, 8 * 1024 ** 2)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        tu = [str(x)[:40] for x in (b.get("tu") or [])][:30000]
        if len(tu) < 5:
            return loi("Lời thoại quá ngắn.")
        muc = str(b.get("muc") or "vua")
        he = ("Bạn là biên tập viên video tiếng Việt, cắt gọt lời thoại cho mượt. Dưới đây là lời thoại, mỗi từ có số thứ tự [i]. "
              "Chỉ ra các ĐOẠN TỪ NÊN CẮT BỎ: tiếng đệm (à, ờ, ừm, ừ, thì là, kiểu như dùng vô nghĩa), từ lặp do vấp (\"cái cái\", \"mình mình\"), "
              "câu nói hỏng rồi nói lại (giữ lần nói cuối cùng hoàn chỉnh, bỏ lần nói hỏng phía trước), câu lặp lại y ý vừa nói. "
              "QUY TẮC BẮT BUỘC: chỉ được bỏ từ, KHÔNG thêm, KHÔNG sửa, KHÔNG đảo từ; KHÔNG cắt nội dung, ý chính, số liệu, ví dụ của người nói; "
              "sau khi cắt câu vẫn phải đúng ngữ pháp và đúng ý gốc. Khi không chắc thì KHÔNG cắt. %s"
              "Chỉ trả JSON: {\"cat\": [{\"tu\": số i đầu, \"den\": số i cuối (tính cả), \"loai\": \"dem|lap|noi_lai|thua\", \"ly_do\": \"ngắn gọn\"}]}"
              ) % ({"nhe": "Mức NHẸ: chỉ cắt tiếng đệm và lặp từ rõ ràng. ",
                    "manh": "Mức MẠNH: cắt cả câu lặp ý, câu dẫn dắt thừa, nhưng vẫn giữ trọn ý. "}.get(muc, "Mức VỪA: tiếng đệm, lặp từ, câu nói lại. "))
        sem, hong = asyncio.Semaphore(3), []

        async def mot(i0: int, i1: int) -> list:
            hoi = " ".join("[%d]%s" % (i, tu[i]) for i in range(i0, i1))
            async with sem:
                try:
                    tl = await asyncio.wait_for(ask(he, hoi), timeout=300)
                except asyncio.TimeoutError:
                    hong.append("AI trả lời quá lâu, thử lại sau.")
                    return []
                except Exception as e:  # noqa: BLE001
                    hong.append("AI chưa trả lời được: %s" % _loi_ai(e))
                    return []
            if tach_json(tl) is None:
                hong.append("AI trả lời không đúng mẫu, bấm lại lần nữa.")
                return []
            ra = []
            for x in ((tach_json(tl) or {}).get("cat") or [])[:400]:
                if not isinstance(x, dict):
                    continue
                a, z = int(_so(x.get("tu"), -1)), int(_so(x.get("den"), -1))
                if z < a:
                    z = a
                if a < i0 or z >= i1 or z - a > 40:
                    continue
                ra.append({"tu": a, "den": z, "loai": str(x.get("loai") or "thua")[:10], "ly_do": _chu(x.get("ly_do"), 120)})
            return ra

        khuc = [(i, min(len(tu), i + 1200)) for i in range(0, len(tu), 1200)]
        kq = await asyncio.gather(*(mot(a, z) for a, z in khuc))
        if hong and len(hong) >= len(khuc):
            return loi(hong[0])
        cat = sorted((c for k in kq for c in k), key=lambda c: c["tu"])
        sach = []
        for c in cat:
            if sach and c["tu"] <= sach[-1]["den"]:
                sach[-1]["den"] = max(sach[-1]["den"], c["den"])
                continue
            sach.append(c)
        tong = sum(c["den"] - c["tu"] + 1 for c in sach)
        if tong > len(tu) * (0.45 if muc == "manh" else 0.3):      # AI cắt quá tay: không tin, trả lỗi để người dùng chọn mức nhẹ hơn
            return loi("AI đề xuất cắt quá nhiều (%d/%d từ). Thử mức nhẹ hơn." % (tong, len(tu)))
        return tra({"ok": True, "cat": sach})

    @app.post("/tisa-video/api/du-an/{da_id}/ai-sua")
    async def _ai_sua(da_id: str, request: Request):
        """Người dùng góp ý bằng lời ("tiêu đề to hơn", "bớt zoom", "đổi phụ đề màu hồng"...): AI đọc timeline tóm tắt
        và trả danh sách thao tác sửa cụ thể để trang dựng áp vào (một lần Hoàn tác là về như cũ)."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request, 8 * 1024 ** 2)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        gop = _chu(b.get("gop_y"), 1500)
        if not gop:
            return loi("Nhập góp ý trước.")
        khoi = [x for x in (b.get("khoi") or []) if isinstance(x, dict)][:400]
        dong = "\n".join("- id=%s | %s | %.1f-%.1fs | %s" % (_chu(x.get("id"), 12), _chu(x.get("loai"), 30), _so(x.get("bd")), _so(x.get("bd")) + _so(x.get("dai")),
                                                       _chu(x.get("mo_ta"), 160)) for x in khoi)
        loi_ = "\n".join("[%.1f-%.1f] %s" % (_so(c.get("bd")), _so(c.get("kt")), _chu(c.get("chu"), 200)) for c in (b.get("loi") or [])[:400] if isinstance(c, dict))
        he = ("Bạn là trợ lý dựng video. Người dùng xem bản dựng và góp ý. Đọc timeline (mỗi khối có id) và lời thoại, rồi trả các THAO TÁC "
              "sửa đúng ý góp ý, không làm thêm điều không được yêu cầu, không sửa lời thoại gốc. Các thao tác hợp lệ:\n"
              "{\"lam\":\"sua\",\"id\":\"...\",\"dat\":{trường:giá trị}} trường được sửa: chu, tieu_de, nhan_manh, y (0 trên-1 dưới), x, co (cỡ chữ px, 20-220), "
              "mau (#hex), mau_nhan (#hex), bd, dai, hieu_ung (bat_len|truot_len|phong_to|mo_dan|go_chu|lac|nay|\"\"), am (âm lượng 0-2), zoom (1-1.5);\n"
              "{\"lam\":\"xoa\",\"id\":\"...\"};\n{\"lam\":\"them_chu\",\"bd\":số,\"dai\":số,\"chu\":\"...\",\"y\":số};\n"
              "{\"lam\":\"zoom\",\"bd\":số,\"kt\":số,\"muc\":1.05-1.3,\"zm\":\"muot|ra|\"};\n{\"lam\":\"bo_zoom\"} (bỏ mọi zoom);\n"
              "{\"lam\":\"phu_de\",\"dat\":{trường:giá trị}} sửa TẤT CẢ phụ đề (co, mau, mau_nhan, y, font, hoa (true/false), nhan, hieu_ung);\n"
              "{\"lam\":\"kieu_phu_de\",\"kieu\":\"id kiểu\"} các kiểu: %s;\n{\"lam\":\"cat\",\"bd\":số,\"kt\":số} cắt bỏ đoạn video;\n"
              "{\"lam\":\"nhac\",\"am\":0-1} âm lượng nhạc nền;\n{\"lam\":\"ket\",\"kieu\":\"%s\"} đổi kiểu kết video.\n"
              "Chỉ trả JSON: {\"thao_tac\": [...], \"tra_loi\": \"1-2 câu nói đã sửa gì (tiếng Việt)\"}") % (
            _chu(b.get("kieu_pd"), 600), _chu(b.get("kieu_ket"), 300))
        hoi = "Góp ý: %s\n\nVideo dài %.1f giây. Timeline:\n%s\n\nLời thoại:\n%s" % (gop, _so(b.get("tong"), 0), dong, loi_)
        try:
            tl = await asyncio.wait_for(ask(he, hoi), timeout=240)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        j = tach_json(tl) or {}
        tt = [x for x in (j.get("thao_tac") or []) if isinstance(x, dict) and x.get("lam")][:80]
        if not tt:
            return loi(_chu(j.get("tra_loi"), 300) or "AI chưa hiểu góp ý. Thử nói cụ thể hơn (cái gì, ở giây nào, sửa thế nào).")
        return tra({"ok": True, "thao_tac": tt, "tra_loi": _chu(j.get("tra_loi"), 400)})

    @app.post("/tisa-video/api/du-an/{da_id}/tim-mat")
    async def _tim_mat(da_id: str, request: Request):
        """Tìm vùng mặt người nói trong video (OpenCV, chạy trên máy). Trả hộp mặt theo tỉ lệ khung GỐC của tệp."""
        if not chu(request):
            return cam()
        try:
            d = doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        if not _co_mat():
            return tra({"ok": False, "thieu": "mat", "error": "Máy chưa có bộ nhận diện khuôn mặt. Bấm ⚙ Cài đặt để cài (khoảng 40 MB)."})
        m = next((x for x in d.get("media") or [] if x["id"] == str(b.get("media") or "")), None)
        if not m or m.get("loai") != "video":
            return loi("Chọn một video có người nói.")
        ff = tim_ffmpeg()
        if not ff:
            return loi(huong_dan_cai())
        tep = thu_muc(da_id) / "media" / m["file"]
        bd, kt = _so(b.get("bd"), 0, 0, 36000), _so(b.get("kt"), 0, 0, 36000) or float(m.get("dai") or 10)

        def chay() -> Optional[dict]:
            import cv2  # type: ignore
            import numpy as np  # type: ignore
            bo = _bo_tim_mat()
            hop: List[tuple] = []
            tam = Path(tempfile.mkdtemp(prefix="tisa-mat-"))
            try:
                for i in range(7):
                    t = bd + (kt - bd) * (i + 0.5) / 7
                    f = tam / ("k%d.jpg" % i)
                    subprocess.run([ff, "-hide_banner", "-nostdin", "-y", "-ss", "%.2f" % t, "-i", str(tep), "-frames:v", "1",
                                    "-vf", "scale=640:-2", str(f)], capture_output=True, timeout=60, **_an_cua_so())
                    if not f.is_file():
                        continue
                    anh = cv2.imdecode(np.frombuffer(f.read_bytes(), dtype=np.uint8), cv2.IMREAD_COLOR)     # không đưa đường dẫn: xem _bo_tim_mat
                    if anh is None:
                        continue
                    h, w = anh.shape[:2]
                    xam = cv2.equalizeHist(cv2.cvtColor(anh, cv2.COLOR_BGR2GRAY))
                    mats = bo.detectMultiScale(xam, scaleFactor=1.1, minNeighbors=6, minSize=(int(w * 0.06), int(w * 0.06)))
                    if len(mats):
                        x, y, mw, mh = max(mats, key=lambda r: r[2] * r[3])     # mặt lớn nhất = người nói
                        hop.append(((x + mw / 2) / w, (y + mh / 2) / h, mw / w, mh / h))
            finally:
                shutil.rmtree(tam, ignore_errors=True)
            if not hop:
                return None
            gi = lambda j: sorted(v[j] for v in hop)[len(hop) // 2]   # noqa: E731  trung vị: bỏ khung nhận nhầm
            return {"x": round(gi(0), 4), "y": round(gi(1), 4), "w": round(gi(2), 4), "h": round(gi(3), 4), "so": len(hop)}
        try:
            kq = await asyncio.to_thread(chay)
        except Exception as e:  # noqa: BLE001
            return loi("Không tìm được mặt: %s" % str(e)[:200])
        if not kq:
            return tra({"ok": True, "mat": None})
        return tra({"ok": True, "mat": kq})

    @app.post("/tisa-video/api/du-an/{da_id}/broll-ai/goi-y")
    async def _br_goi_y(da_id: str, request: Request):
        """Bộ não chính đọc lời thoại, đề xuất các cảnh B-roll kèm prompt (không tốn credit SnapGen)."""
        if not chu(request):
            return cam()
        if ask is None:
            return loi("Máy chưa nối bộ não chính cho AI.")
        try:
            doc(da_id)
            b = await doc_json(request)
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))
        loi_ds = [x for x in (b.get("loi") or []) if isinstance(x, dict)]
        if not loi_ds:
            return loi("Chưa có lời thoại. Bấm Nghe lời nói trước.")
        tong = _so(b.get("tong"), 30, 1, 36000)
        so = int(_so(b.get("so"), 5, 1, 10))
        try:
            ids = [str(x) for x in (b.get("tc") or [])][:6]
            tcs = [x for x in ds_tc() if x["id"] in ids]
            tl = await asyncio.wait_for(ask(tvb.HE_THONG, tvb.cau_hoi(loi_ds, tong, so, str(b.get("chu_de") or ""),
                                                                      str(b.get("phong_cach") or ""), tcs)), timeout=240)
        except asyncio.TimeoutError:
            return loi("AI trả lời quá lâu, thử lại sau.")
        except Exception as e:  # noqa: BLE001
            return loi("AI chưa trả lời được: %s" % _loi_ai(e))
        canh = tvb.chuan_canh(tach_json(tl) or {}, tong)
        for c in canh:   # cảnh AI bảo dùng nhân vật/sản phẩm/bối cảnh nào -> gắn ảnh tham chiếu tương ứng
            c["tc"] = [x["id"] for x in tcs if x["loai"] in (c.get("dung") or [])] or ([x["id"] for x in tcs if x["loai"] == "phong_cach"])
            # Kho đã có B-roll hợp cảnh này: đề xuất dùng lại, không tốn credit tạo mới
            tk = list(c.get("the") or []) + [w for w in re.split(r"\W+", str(c.get("ten") or "")) if len(w) > 2]
            c["kho"] = [{k: x.get(k) for k in ("id", "ten", "tep", "anh_nho", "loai", "ghi_chu", "diem", "dai")}
                        for x in await asyncio.to_thread(kho.tim_broll, goc(), tk, 3) if x.get("diem", 0) >= 2]
        if not canh:
            return loi("AI chưa tìm được câu nào hợp để minh hoạ. Thử lại hoặc tự thêm cảnh.")
        return tra({"ok": True, "canh": canh})

    @app.post("/tisa-video/api/broll-ai/tao")
    async def _br_tao(request: Request):
        """Tạo B-roll bằng SnapGen (TỐN CREDIT THẬT): {canh: [{id, ten, prompt, the, loai: anh|video}], ti_le}."""
        if not chu(request):
            return cam()
        b = await doc_json(request)
        if any((c or {}).get("loai") != "gpt" for c in (b.get("canh") or []) if isinstance(c, dict)) and not tvb.lay_khoa(STATE_DIR):
            return loi("Chưa có khoá SnapGen. Vào TISA Agent > Kết nối > snapgen để dán API key.")
        ds = []
        co_tc = {x["id"] for x in ds_tc()}
        for c in (b.get("canh") or [])[:10]:
            if not isinstance(c, dict) or not str(c.get("prompt") or "").strip():
                continue
            ds.append({"id": re.sub(r"[^a-z0-9]", "", str(c.get("id") or ""))[:12] or secrets.token_hex(3),
                       "ten": _chu(c.get("ten") or "B-roll AI", 60), "prompt": _chu(c.get("prompt"), 1200),
                       "chuyen_dong": _chu(c.get("chuyen_dong"), 900),
                       "the": kho.chuan_the(c.get("the")), "loai": c.get("loai") if c.get("loai") in tvb.MO_HINH or c.get("loai") == "gpt" else "anh",
                       "dai": _so(c.get("dai"), 4, 1, 15), "tc": [str(x) for x in (c.get("tc") or []) if str(x) in co_tc][:3],
                       "cau": _chu(c.get("cau"), 300), "ghi_chu": _chu(c.get("ghi_chu"), 600), "du_an": _chu(b.get("du_an"), 120)})
        if not ds:
            return loi("Chưa chọn cảnh nào.")
        ti_le = str(b.get("ti_le") or "9:16")
        job = secrets.token_hex(5)
        _br_viec[job] = {"canh": {c["id"]: {"trang_thai": "cho", "buoc": "", "loi": "", "muc": None} for c in ds}, "xong_luc": 0}
        for k in [k for k, x in _br_viec.items() if x.get("xong_luc") and time.time() - x["xong_luc"] > 7200]:
            _br_viec.pop(k, None)
        pc = str(b.get("phong_cach") or "")
        threading.Thread(target=_broll_ai_chay, args=(job, ds, ti_le, pc if pc in tvb.PHONG_CACH else ""), daemon=True).start()
        return tra({"ok": True, "viec": job})

    @app.get("/tisa-video/api/broll-ai/viec/{job}")
    async def _br_viec_tt(job: str, request: Request):
        if not chu(request):
            return cam()
        v = _br_viec.get(job)
        if not v:
            return loi("Không còn việc này.", 404)
        return tra({"ok": True, "canh": v["canh"], "xong": bool(v.get("xong_luc"))})

    # ---------------------------------------------------------------- Đợt 3: Kho chung, phong cách, thiết lập edit
    @app.get("/tisa-video/api/kho")
    async def _kho_ds(request: Request):
        if not chu(request):
            return cam()
        ra = await asyncio.to_thread(kho.tom_tat, goc())
        return tra({"ok": True, **ra, "thiet_lap": kho.doc_thiet_lap(goc()), "phong_cach": ds_phong_cach(),
                    "nap": dict(_nap_kho)})

    @app.get("/tisa-video/kho/{loai}/{tep:path}")
    async def _kho_tep(loai: str, tep: str, request: Request):
        if not chu(request):
            return cam()
        f = kho.duong_tep(goc(), loai, tep)
        if not f:
            return Response(status_code=404)
        kieu = MIME.get(f.suffix.lower()) or {".ttf": "font/ttf", ".otf": "font/otf", ".woff": "font/woff", ".woff2": "font/woff2",
                                             ".ogg": "audio/ogg", ".svg": "image/svg+xml", ".webp": "image/webp"}.get(f.suffix.lower(),
                                                                                                                   "application/octet-stream")
        return _gui_tep(f, request, kieu)

    @app.get("/tisa-video/phong-cach/{tep:path}")
    async def _pc_tep(tep: str, request: Request):
        """Ảnh xem trước / nền / icon của bộ phong cách (dashboard/tisa-video/phong-cach/...)."""
        if not chu(request):
            return cam()
        goc_pc = (TRANG / "phong-cach").resolve()
        f = (goc_pc / tep).resolve()
        try:
            f.relative_to(goc_pc)
        except ValueError:
            return Response(status_code=404)
        if not f.is_file() or f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp3", ".wav", ".ogg", ".json",
                                                       ".ttf", ".otf", ".woff2"):
            return Response(status_code=404)
        kieu = {".svg": "image/svg+xml", ".json": "application/json", ".ttf": "font/ttf", ".otf": "font/otf",
                ".woff2": "font/woff2", ".ogg": "audio/ogg", ".webp": "image/webp"}.get(f.suffix.lower()) or MIME.get(f.suffix.lower(), "application/octet-stream")
        return FileResponse(f, media_type=kieu, headers={"cache-control": "private, max-age=86400"})

    def _goc_mau_edit() -> Optional[Path]:
        """Thư mục skills/ của brain có bộ Video Chuyên Gia (skills/tisa-bat-dau/demo.html). Ưu tiên Brain Default."""
        goc = Path(os.getenv("BRAINS_DIR") or (Path(__file__).resolve().parent.parent / "brains"))
        try:
            ds = sorted((p for p in goc.iterdir() if p.is_dir()), key=lambda p: (p.name != "Brain Default", p.name))
        except OSError:
            return None
        for b in ds:
            if (b / "skills" / "tisa-bat-dau" / "demo.html").is_file():
                return (b / "skills").resolve()
        return None

    @app.get("/tisa-video/mau-edit/{tep:path}")
    async def _mau_edit(tep: str, request: Request):
        """Trang chọn 15 mẫu edit (skills/tisa-bat-dau/demo.html) cùng video/ảnh demo của từng mẫu.
        Chỉ phát đúng trang đó và tệp trong skills/tisa-edit-*/demo/, không phát gì khác trong brain."""
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        tep = tep.strip("/")
        if not tep:
            return Response(status_code=307, headers={"location": "/tisa-video/mau-edit/tisa-bat-dau/demo.html"})
        goc = _goc_mau_edit()
        if goc is None:
            return HTMLResponse("Chưa cài bộ Video Chuyên Gia (thiếu skills/tisa-bat-dau/demo.html).", status_code=404)
        f = (goc / tep).resolve()
        try:
            ph = f.relative_to(goc).parts
        except ValueError:
            return Response(status_code=404)
        hop_le = ph == ("tisa-bat-dau", "demo.html") or (
            len(ph) == 3 and ph[0].startswith("tisa-edit-") and ph[1] == "demo" and not ph[2].startswith(".")
            and f.suffix.lower() in (".mp4", ".jpg", ".jpeg", ".png", ".webp"))
        if not hop_le or not f.is_file():
            return Response(status_code=404)
        if f.suffix.lower() == ".html":
            return FileResponse(f, media_type="text/html; charset=utf-8", headers={
                "cache-control": "no-cache", "x-content-type-options": "nosniff",
                # trang tĩnh: không được gọi API của TISA Agent, không gửi form đi đâu
                "content-security-policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
                                           "img-src 'self' data:; media-src 'self'; font-src 'self' data:; connect-src 'none'; "
                                           "form-action 'none'; frame-ancestors 'self'"})
        kieu = {".mp4": "video/mp4", ".png": "image/png", ".webp": "image/webp"}.get(f.suffix.lower(), "image/jpeg")
        return _gui_tep(f, request, kieu)

    @app.get("/tisa-video/dang-video/{tep:path}")
    async def _dang_video(tep: str, request: Request):
        """V4.33: trang chọn 15 dạng video (bộ TISA Tạo Video AI): skills/tisa-tao-video-ai/demo/index.html
        cùng video mẫu dang-NN.mp4 / ảnh bìa dang-NN.jpg. Chỉ phát đúng các tệp đó."""
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        tep = tep.strip("/")
        if not tep:
            return Response(status_code=307, headers={"location": "/tisa-video/dang-video/index.html"})
        goc = Path(os.getenv("BRAINS_DIR") or (Path(__file__).resolve().parent.parent / "brains"))
        thu_muc = None
        try:
            for b in sorted((p for p in goc.iterdir() if p.is_dir()), key=lambda p: (p.name != "Brain Default", p.name)):
                if (b / "skills" / "tisa-tao-video-ai" / "demo" / "index.html").is_file():
                    thu_muc = (b / "skills" / "tisa-tao-video-ai" / "demo").resolve()
                    break
        except OSError:
            pass
        if thu_muc is None:
            return HTMLResponse("Chưa cài bộ TISA Tạo Video AI (thiếu demo/index.html).", status_code=404)
        if not (tep == "index.html" or re.fullmatch(r"dang-\d{2}\.(mp4|jpg)", tep)):
            return Response(status_code=404)
        f = thu_muc / tep
        if not f.is_file():
            return Response(status_code=404)
        if tep == "index.html":
            return FileResponse(f, media_type="text/html; charset=utf-8", headers={
                "cache-control": "no-cache", "x-content-type-options": "nosniff",
                "content-security-policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
                                           "img-src 'self' data:; media-src 'self'; font-src 'self' data:; connect-src 'none'; "
                                           "form-action 'none'; frame-ancestors 'self'"})
        return _gui_tep(f, request, "video/mp4" if tep.endswith(".mp4") else "image/jpeg")

    @app.post("/tisa-video/api/kho/broll")
    async def _kho_broll(request: Request):
        """Tải tư liệu (video/ảnh B-roll, ảnh sản phẩm, logo...) vào Kho chung, kèm thẻ để AI tìm theo lời nói."""
        if not chu(request):
            return cam()
        if int(request.headers.get("content-length") or 0) > TAI_LEN_TOI_DA + 1024 * 1024:
            return loi("Tệp quá lớn (tối đa 4 GB).", 413)
        form = await request.form(max_files=1, max_fields=6)
        f = form.get("tep")
        if f is None or not hasattr(f, "read"):
            return loi("Thiếu tệp.")
        ten_goc = os.path.basename(str(getattr(f, "filename", "") or "tep"))[:160]
        duoi = os.path.splitext(ten_goc)[1].lower()
        if duoi not in kho.DUOI_KHO["broll"]:
            return loi("Kho tư liệu nhận video mp4/mov/webm hoặc ảnh jpg/png/webp.")
        loai = "anh" if duoi in (".jpg", ".jpeg", ".png", ".webp") else "video"
        tam = kho.thu_kho(goc(), "broll") / (".tai-%s%s" % (secrets.token_hex(4), duoi))
        n = 0
        try:
            with open(tam, "wb") as out:
                while True:
                    khuc = await f.read(1024 * 1024)
                    if not khuc:
                        break
                    n += len(khuc)
                    if n > TAI_LEN_TOI_DA:
                        raise ValueError("Tệp quá lớn (tối đa 4 GB).")
                    out.write(khuc)
        except ValueError as e:
            tam.unlink(missing_ok=True)
            return loi(str(e), 413)
        td = await asyncio.to_thread(tham_do, tam)
        nho = await asyncio.to_thread(_anh_nho, tam, loai)
        x = await asyncio.to_thread(kho.them_broll, goc(), tam, ten_goc, loai, td, str(form.get("the") or ""), nho)
        return tra({"ok": True, "muc": x})

    @app.post("/tisa-video/api/kho/broll/{bid}")
    async def _kho_broll_sua(bid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            x = kho.sua_broll(goc(), bid, b.get("ten"), b.get("the"), b.get("ghi_chu"))
        except ValueError as e:
            return loi(str(e))
        return tra({"ok": True, "muc": x})

    @app.post("/tisa-video/api/kho/{loai}/{kid}/xoa")
    async def _kho_xoa(loai: str, kid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            kho.xoa_kho(goc(), loai, kid)
        except ValueError as e:
            return loi(str(e))
        return tra({"ok": True})

    @app.post("/tisa-video/api/du-an/{da_id}/them-kho")
    async def _them_kho(da_id: str, request: Request):
        """Đưa một mục của Kho chung (broll/nhac/sfx) vào dự án, trả media để đặt lên timeline."""
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            m = await asyncio.to_thread(them_tu_kho, da_id, str(b.get("loai") or ""), str(b.get("id") or ""))
        except (ValueError, FileNotFoundError, OSError) as e:
            return loi(str(e))
        return tra({"ok": True, "media": m})

    @app.post("/tisa-video/api/thiet-lap")
    async def _tl_luu(request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            x = kho.luu_thiet_lap(goc(), str(b.get("ten") or ""), b.get("tl") or {}, str(b.get("id") or "")[:20])
        except (ValueError, OSError) as e:
            return loi(str(e))
        return tra({"ok": True, "thiet_lap": x})

    @app.post("/tisa-video/api/thiet-lap/{tid}/xoa")
    async def _tl_xoa(tid: str, request: Request):
        if not chu(request):
            return cam()
        kho.xoa_thiet_lap(goc(), tid)
        return tra({"ok": True})

    # ---- V4.12: Nhân bản mẫu edit từ video (dán link hoặc tải video lên)
    nb_viec: Dict[str, dict] = {}

    def nb_bat_dau(nguon: str, tep: Optional[Path], mid: str) -> str:
        ff = tim_ffmpeg()
        if not ff:
            raise RuntimeError(huong_dan_cai())
        job = secrets.token_hex(5)
        v = {"id": job, "trang_thai": "dang_chay", "buoc": "Đang chuẩn bị…", "loi": "", "mau": None}
        nb_viec[job] = v

        async def chay():
            try:
                m = await tvm.phan_tich(goc(), mid, ff, nguon, tep, ds_phong_cach(), xem_anh, lambda st: v.update(buoc=st))
                kho.luu_thiet_lap(goc(), "🧬 " + m["ten"], m["tl"], "nb-" + mid)
                v.update(trang_thai="xong", mau=m, buoc="Xong")
            except Exception as e:  # noqa: BLE001
                v.update(trang_thai="loi", loi=str(e)[:600])
                try:
                    if not (tvm.thu(goc(), mid) / "mau.json").is_file():
                        tvm.xoa_mau(goc(), mid)
                except Exception:  # noqa: BLE001
                    pass
            finally:
                v["xong_luc"] = time.time()
        t = asyncio.get_event_loop().create_task(chay())
        _TASKS.add(t)
        t.add_done_callback(_TASKS.discard)
        for k in [k for k, x in nb_viec.items() if x.get("xong_luc") and time.time() - x["xong_luc"] > 3600]:
            nb_viec.pop(k, None)
        return job

    @app.get("/tisa-video/api/nhan-ban")
    async def _nb_ds(request: Request):
        if not chu(request):
            return cam()
        return tra({"ok": True, "ds": tvm.ds_mau(goc()), "xem_anh": bool(xem_anh)})

    @app.post("/tisa-video/api/nhan-ban/link")
    async def _nb_link(request: Request):
        if not chu(request):
            return cam()
        try:
            b = await doc_json(request)
            url = str(b.get("url") or "").strip()
            if not tvm.LINK_RE.match(url):
                raise ValueError("Link không hợp lệ. Dán link video công khai (Facebook, TikTok, YouTube…) bắt đầu bằng https://")
            job = nb_bat_dau(url, None, secrets.token_hex(4))
        except (ValueError, RuntimeError) as e:
            return loi(str(e))
        return tra({"ok": True, "viec": job})

    @app.post("/tisa-video/api/nhan-ban/tai-len")
    async def _nb_tai(request: Request):
        if not chu(request):
            return cam()
        if int(request.headers.get("content-length") or 0) > 600 * 1024 ** 2:
            return loi("Video mẫu quá lớn (tối đa 600 MB). Cắt ngắn bớt rồi thử lại.", 413)
        form = await request.form(max_files=1, max_fields=3)
        f = form.get("tep")
        if f is None or not hasattr(f, "read"):
            return loi("Thiếu tệp.")
        ten = os.path.basename(str(getattr(f, "filename", "") or "video"))[:160]
        duoi = os.path.splitext(ten)[1].lower()
        if duoi not in (".mp4", ".mov", ".m4v", ".webm", ".mkv"):
            return loi("Hãy tải video mp4, mov hoặc webm.")
        mid = secrets.token_hex(4)
        dich = tvm.thu(goc(), mid) / ("nguon" + duoi)
        n = 0
        try:
            with open(dich, "wb") as out:
                while True:
                    khuc = await f.read(1024 * 1024)
                    if not khuc:
                        break
                    n += len(khuc)
                    if n > 600 * 1024 ** 2:
                        raise ValueError("Video mẫu quá lớn (tối đa 600 MB).")
                    out.write(khuc)
            job = nb_bat_dau(ten, dich, mid)
        except (ValueError, RuntimeError) as e:
            tvm.xoa_mau(goc(), mid)
            return loi(str(e))
        return tra({"ok": True, "viec": job})

    @app.get("/tisa-video/api/nhan-ban/viec/{job}")
    async def _nb_viec(job: str, request: Request):
        if not chu(request):
            return cam()
        v = nb_viec.get(job)
        if not v:
            return loi("Không thấy việc này (máy vừa khởi động lại?).", 404)
        return tra({"ok": True, **{k: v[k] for k in ("trang_thai", "buoc", "loi", "mau")}})

    @app.post("/tisa-video/api/tone-thuong-hieu")
    async def _tone_th(request: Request):
        """Tải ảnh bộ nhận diện (logo, bảng màu, ảnh mẫu) -> máy tách màu, AI (nếu xem được ảnh) gán vai trò màu."""
        if not chu(request):
            return cam()
        if int(request.headers.get("content-length") or 0) > 60 * 1024 ** 2:
            return loi("Ảnh quá lớn (tối đa 60 MB cả bộ).", 413)
        form = await request.form(max_files=6, max_fields=4)
        tep = [f for f in form.getlist("tep") if hasattr(f, "read")]
        if not tep:
            return loi("Chọn ít nhất một ảnh logo hoặc bộ nhận diện thương hiệu.")
        thu = goc() / "_kho" / "tone" / secrets.token_hex(4)
        thu.mkdir(parents=True, exist_ok=True)
        khung: List[dict] = []
        try:
            for i, f in enumerate(tep[:6]):
                b = await f.read(15 * 1024 ** 2 + 1)
                if len(b) > 15 * 1024 ** 2:
                    raise ValueError("Mỗi ảnh tối đa 15 MB.")
                try:
                    from PIL import Image
                    import io
                    im = Image.open(io.BytesIO(b))
                    im.load()
                    im = im.convert("RGBA")
                    im.thumbnail((640, 640))
                    im.save(thu / ("a%d.png" % i))
                    khung.append({"tep": "a%d.png" % i})
                except ImportError:
                    raise ValueError("Máy chưa có Pillow để đọc ảnh. Bấm 🧰 Công cụ để cài.")
                except Exception:  # noqa: BLE001
                    continue
            if not khung:
                raise ValueError("Không đọc được ảnh. Dùng ảnh png, jpg hoặc webp.")
            mau = await asyncio.to_thread(tone_thuong_hieu, [thu / k["tep"] for k in khung])
            ra = {"nhan": mau["nhan"], "nhan2": mau["nhan2"], "chu": mau["chu"], "nen": mau["nen"]}
            ai, ghi = False, ""
            if xem_anh:
                cau = ("Đây là ảnh bộ nhận diện thương hiệu (logo, bảng màu, ấn phẩm). Máy đo được các màu: %s. "
                       "Chọn bộ màu để làm graphic video ngắn đúng tone thương hiệu, chữ phải đọc rõ trên nền. "
                       "Chỉ trả về JSON: {\"nhan\":\"#hex màu nhấn chính\",\"nhan2\":\"#hex màu nhấn phụ\","
                       "\"chu\":\"#hex màu chữ\",\"nen\":\"#hex màu nền thẻ\",\"ghi\":\"1 câu mô tả tone\"}"
                       % ", ".join(mau.get("tat_ca") or []))
                try:
                    r = await asyncio.wait_for(xem_anh([str(thu / k["tep"]) for k in khung[:4]], cau), 120)
                    j = tvm._json_trong((r or {}).get("text", "")) or {}
                    for k in ("nhan", "nhan2", "chu", "nen"):
                        v = tvm._mau_hop_le(j.get(k))
                        if v:
                            ra[k] = v
                            ai = True
                    ghi = str(j.get("ghi") or "")[:200]
                except Exception:  # noqa: BLE001
                    ghi = ""
        except ValueError as e:
            return loi(str(e))
        finally:
            shutil.rmtree(thu, ignore_errors=True)
        bang = []
        for h in [ra["nhan"], ra["nhan2"], ra["chu"], ra["nen"]] + list(mau.get("tat_ca") or []):
            if h and h.upper() not in bang:
                bang.append(h.upper())
        return tra({"ok": True, "mau": ra, "bang": bang[:10], "ai": ai, "ghi": ghi})

    @app.post("/tisa-video/api/nhan-ban/{mid}/xoa")
    async def _nb_xoa(mid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            tvm.xoa_mau(goc(), mid)
        except ValueError as e:
            return loi(str(e))
        kho.xoa_thiet_lap(goc(), "nb-" + mid)
        return tra({"ok": True})

    @app.get("/tisa-video/nhan-ban/{mid}/{ten}")
    async def _nb_anh(mid: str, ten: str, request: Request):
        if not chu(request):
            return cam()
        if not re.match(r"^(bang|k[1-9])\.jpg$", ten):
            return Response(status_code=404)
        try:
            f = tvm.thu(goc(), mid) / ten
        except ValueError:
            return Response(status_code=404)
        if not f.is_file():
            return Response(status_code=404)
        return FileResponse(f, headers={"cache-control": "private, max-age=86400"})

    @app.post("/tisa-video/api/kho/nap")
    async def _kho_nap(request: Request):
        """Nạp bộ tài nguyên edit của Học Viện TISA (nhạc nền miễn phí bản quyền) từ Google Drive vào Kho chung. Chạy nền."""
        if not chu(request):
            return cam()
        if _nap_kho["dang"]:
            return tra({"ok": True, "dang": True})
        threading.Thread(target=_nap_kho_chay, daemon=True).start()
        return tra({"ok": True, "dang": True})

    # Trợ lý dựng video: gõ hoặc nói, trả lời cách dùng kèm nút mở đúng công cụ
    try:
        import tisa_video_tro_ly
        tisa_video_tro_ly.gan(app, chu=chu, ask=ask, nhanh=nhanh, cam=cam, loi=loi, tra=tra, doc_json=doc_json, tach_json=tach_json, loi_ai=_loi_ai)
    except Exception as e:  # noqa: BLE001
        print("[tisa_video] Trợ lý không bật được: %s: %s" % (type(e).__name__, e), file=sys.stderr)
    try:
        import tisa_giong_chatgpt            # trợ lý nói bằng giọng ChatGPT của gói ChatGPT đã nối; chưa nối thì trang dùng giọng Hoài My
        tisa_giong_chatgpt.gan(app, "/tisa-video/api")
    except Exception as e:  # noqa: BLE001
        print("[tisa_video] Giọng ChatGPT không bật được: %s: %s" % (type(e).__name__, e), file=sys.stderr)

    # TISA Studio: tạo video hoàn chỉnh từ ý tưởng (quy trình FlowKit, chạy bằng SnapGen hoặc Flow tự làm)
    try:
        import tisa_video_studio
        tisa_video_studio.gan(app, chu=chu, ask=ask, tra=tra, loi=loi, cam=cam, doc_json=doc_json)
    except Exception as e:  # noqa: BLE001
        print("[tisa_video] Studio không bật được: %s: %s" % (type(e).__name__, e), file=sys.stderr)
