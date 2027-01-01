"""Việc chủ giao phải TỰ chạy tới cùng, không đợi chủ nhắc (V5.16).

Chủ 28/12/2026: "tại sao phải bấm nhắc lại việc, trong khi nó phải tự làm chứ, chứ sao giao việc mà im rồi k làm luôn?"
Trước bản này một việc vấp lỗi chỉ được thử lại đúng một lần rồi nằm đó, lượt chat bị ngắt hay lời "xong em báo" không có
việc nào đứng sau thì chờ chủ thấy mới chạy tiếp.

Tệp này chỉ giữ LUẬT và SỔ SỐ LẦN (không gọi model, không mở lượt): việc nào được tự chạy lại, lúc nào, đã mấy lần.
tisa_giam_sat đọc luật để hiện "Tự chạy lại lúc ..." trên bảng và là nơi thật sự cho chạy (chay_tu); tasks.py đọc luật để
báo đúng sự thật trong khung chat.

Bốn thứ KHÔNG tự chạy:
  - việc chủ đã bảo dừng, đã hủy hoặc đã bấm "Để mai", "Bỏ qua";
  - việc đang hỏi chủ một câu, chờ duyệt, chờ cho phép làm thật ra ngoài: đó là quyền quyết của chủ;
  - việc AI tự nghĩ ra và việc khách nhắn chatbot tạo;
  - việc đứng yên từ trước TUOI: chạy lại một việc của tuần trước dễ làm sai ý hơn là giúp.
Lần chạy lại nào cũng kèm lời dặn kiểm phần đã làm trước, không gửi hay đăng lần hai (loi_dan)."""
from __future__ import annotations

import json
import os
import re
import sys
import threading
import time
import uuid
from pathlib import Path
from typing import Optional

try:
    import config as _cfg
    STATE_DIR = Path(_cfg.STATE_DIR)
except Exception:  # noqa: BLE001
    STATE_DIR = Path(os.getenv("TISA_STATE_DIR") or Path(__file__).resolve().parent)
TEP = STATE_DIR / "giam-sat" / "tu-lam.json"

PHUT, GIO, NGAY = 60, 3600, 86400
TUOI = 3 * NGAY               # dừng lâu hơn mức này mà chưa từng tự chạy lại thì để chủ quyết
TUOI_CHAT = 12 * GIO          # tin nhắn chưa ai trả lời cũ hơn mức này: chủ đã sang việc khác
NGHI_HUA = 6 * GIO            # một khung chat hứa suông: sau ngần này thì đếm lại từ đầu
GIU_SO = 14 * NGAY

# Mỗi loại: đợi bao lâu trước lần tự chạy lại thứ 1, 2, 3... Hết danh sách mà vẫn dừng thì mới nhờ chủ.
KE_HOACH = {
    "ky_thuat": (2 * PHUT, 15 * PHUT, GIO, 4 * GIO, 12 * GIO),
    "can_nguoi": (3 * GIO, 20 * GIO),                    # thiếu đăng nhập, khoá, quyền: nhờ chủ ngay, và tự ngó lại xem đã có chưa
    "het_luot": (6 * GIO, 12 * GIO) + (NGAY,) * 5,       # gói AI hết lượt mà mốc mở lại quá xa
    "giong": (3 * PHUT,),                                # việc nói qua cuộc gọi bị ngắt: chuyển vào khung chat làm tiếp
    "chat": (3 * PHUT, 30 * PHUT),
    "hua": (3 * PHUT, 20 * PHUT),
    "team": (10 * PHUT, GIO, 4 * GIO),
    "du_an": (0, GIO, 4 * GIO),
}
CHU_BAO_DUNG = "anh bảo dừng"

_KHOA = threading.RLock()
_TOT: dict = {}       # nội dung tốt gần nhất của từng tệp sổ, theo đường dẫn
_NHO: dict = {"mt": -1.0, "d": {}}


# ---------------------------------------------------------------- sổ số lần
def doc_tep(p: Path) -> dict:
    """Đọc một tệp sổ JSON. Trên Windows, phần mềm diệt virus hay chính os.replace có thể khoá tệp trong tích tắc: đọc lại vài
    lần rồi lấy bản tốt gần nhất, KHÔNG coi là sổ rỗng, vì lần ghi kế tiếp sẽ đè mất sổ thật (số lần đã thử, khung chủ đã dừng)."""
    loi = None
    for lan in range(6):
        try:
            chu = p.read_text(encoding="utf-8")
            d = json.loads(chu)
            if not isinstance(d, dict):
                raise ValueError("không phải object JSON")
            _TOT[str(p)] = chu
            return d
        except FileNotFoundError:
            _TOT.pop(str(p), None)
            return {}
        except (OSError, ValueError) as e:
            loi = e
            time.sleep(0.03 * (lan + 1))
    if str(p) in _TOT:
        return json.loads(_TOT[str(p)])
    if isinstance(loi, OSError):
        raise loi
    try:                                  # nội dung hỏng thật: giữ bản hỏng để cứu tay rồi bắt đầu sổ mới
        os.replace(p, p.with_suffix(".hong"))
    except OSError:
        pass
    return {}


def ghi_tep(p: Path, d: dict) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    chu, tam = json.dumps(d, ensure_ascii=False, indent=1), p.with_suffix(f".{uuid.uuid4().hex[:6]}.tmp")
    try:
        tam.write_text(chu, encoding="utf-8")
        for lan in range(6):
            try:
                os.replace(tam, p)
                break
            except PermissionError:
                if lan == 5:
                    raise
                time.sleep(0.03 * (lan + 1))
    finally:
        tam.unlink(missing_ok=True)
    _TOT[str(p)] = chu


def _doc() -> dict:
    try:
        mt = TEP.stat().st_mtime_ns
    except FileNotFoundError:
        return {}
    except OSError:
        mt = -2
    if _NHO["mt"] != mt:
        _NHO.update(d=doc_tep(TEP), mt=mt)
    return _NHO["d"]


def _ghi(d: dict) -> None:
    ghi_tep(TEP, d)
    _NHO["mt"] = -1.0


def ghi_lan(khoa: str, now: Optional[float] = None) -> int:
    """Ghi thêm một lần tự chạy lại. Gọi TRƯỚC khi cho chạy: tắt máy giữa chừng thì mất một lần thử, không chạy hai lần."""
    now = now or time.time()
    with _KHOA:
        d = {k: v for k, v in _doc().items() if isinstance(v, dict) and now - float(v.get("luc") or 0) < GIU_SO}
        x = dict(d.get(khoa) or {})
        x.update(lan=int(x.get("lan") or 0) + 1, luc=now)
        d[khoa] = x
        _ghi(d)
        return x["lan"]


def quen(khoa: str) -> None:
    """Chủ vừa tự tay ra lệnh cho việc này: đếm lại từ đầu."""
    with _KHOA:
        d = dict(_doc())
        if d.pop(khoa, None) is not None:
            _ghi(d)


# ---------------------------------------------------------------- luật
def loai_viec_nen(t: dict) -> str:
    """Việc nền đang bị chặn thuộc loại nào ở KE_HOACH; "" là không tự chạy lại."""
    if str(t.get("status") or "") != "blocked":
        return ""
    nguoi, kind, ly_do = str(t.get("created_by") or ""), str(t.get("block_kind") or ""), str(t.get("block_reason") or "").strip()
    if nguoi == "learn" or nguoi.startswith("bot:") or kind in ("needs_input", "capability", "acceptance_failed", "cancelled"):
        return ""
    if chu_bao_dung(t):
        return ""
    if kind == "limit":
        return "het_luot"
    if can_nguoi(ly_do):
        return "can_nguoi"
    return "giong" if nguoi.startswith("voice") else "ky_thuat"


def chu_bao_dung(t: dict) -> bool:
    """Việc nói qua cuộc gọi mà chính chủ bảo dừng: đã xong chuyện, không phải việc kẹt."""
    return str(t.get("block_kind") or "") in ("voice_live", "voice_bg") and str(t.get("block_reason") or "").strip().lower().startswith(CHU_BAO_DUNG)


_CAN_NGUOI = re.compile(r"(thiếu|không có|chưa (?:được )?(?:cấp|cho)) quyền|captcha|xác minh|mật khẩu|mã otp|nạp (?:thêm )?tiền|hết (?:credit|tiền|số dư)|"
                        r"out of credits?|\b402\b|chưa kết nối|kết nối lại tài khoản", re.I)


def can_nguoi(ly_do: str) -> bool:
    """Lỗi chỉ con người gỡ được (đăng nhập, khoá, quyền, trả phí). Dùng chung bộ nhận dạng của bàn sự cố."""
    try:
        import incident_desk
        return bool(_CAN_NGUOI.search(str(ly_do or "")) or incident_desk.PERSON_ONLY.search(str(ly_do or "")))
    except Exception:  # noqa: BLE001
        return bool(_CAN_NGUOI.search(str(ly_do or "")))


def hen(khoa: str, loai: str, luc: float, now: Optional[float] = None) -> Optional[dict]:
    """Lần tự chạy lại kế tiếp: {toi, lan (lần sắp tới), tong, da (đã mấy lần), het}. None là không thuộc diện tự chạy."""
    now = now or time.time()
    ds = KE_HOACH.get(loai or "")
    if not ds or not khoa:
        return None
    x = _doc().get(khoa) or {}
    da, truoc = int(x.get("lan") or 0), float(x.get("luc") or 0)
    if loai == "hua" and now - truoc > NGHI_HUA:
        da = 0
    if not da and now - float(luc or now) > (TUOI_CHAT if loai == "chat" else TUOI):
        return None
    if da >= len(ds):
        return {"toi": 0.0, "lan": da, "tong": len(ds), "da": da, "het": True, "loai": loai}
    return {"toi": max(float(luc or 0), truoc if da else 0.0) + ds[da], "lan": da + 1, "tong": len(ds), "da": da, "het": False, "loai": loai}


# ---------------------------------------------------------------- lời dặn kèm lần chạy lại
def loi_dan(ly_do: str = "", lan: int = 1) -> str:
    vi = " ".join(str(ly_do or "").split())[:300]
    s = ("Lần chạy trước bị dừng giữa chừng" + (f" ({vi})" if vi else "")
         + ". Đây là lượt TISA Agent tự chạy lại, KHÔNG phải yêu cầu mới. Xem kết quả và tệp đã có, giữ phần đã xong, làm nốt phần còn lại "
           "tới kết quả cuối. Thao tác đã gửi, đăng, tạo đơn hoặc tốn phí ở lần trước: kiểm tra tận nơi xem đã tới chưa rồi mới làm; "
           "không xác minh được thì hỏi chủ một câu, KHÔNG làm lần hai.")
    return s + (" Cách cũ đã vấp nhiều lần: đổi sang cách khác trong phạm vi được giao." if lan >= 2 else "")


# Câu trả lời kết thúc bằng việc nhờ chủ làm gì đó: AI đang chờ chủ, không phải hứa suông.
_CHO_CHU = re.compile(r"\?\s*$|(?:chờ|đợi|nhờ|cần|khi|nếu|mời)\s+(?:anh|chị|bạn|sếp|thầy|cô)\b|(?:anh|chị|bạn|sếp|thầy|cô)\s+(?:\w+\s+){0,4}"
                      r"(?:gửi|chọn|duyệt|xác nhận|trả lời|đăng nhập|bấm|quyết|đồng ý|cho em|cung cấp|kiểm tra)|(?:waiting for|once|when|if) you\b", re.I)


def dang_cho_chu(cau_tra_loi: str) -> bool:
    return bool(_CHO_CHU.search(str(cau_tra_loi or "").strip()[-400:]))


# ---------------------------------------------------------------- Nhiều máy
def may_phu() -> bool:
    """Máy phụ của Nhiều máy (không giữ vai lịch, không ở chế độ thử của Chuyển máy). Việc giao TRÊN MÁY NÀY nằm trong kho
    riêng của máy, máy chính không thấy, nên máy này phải tự làm: trước V5.16 cờ TISA_CACH_LY khoá luôn cả hàng chờ và
    lịch ghim máy, việc giao ở máy phụ nằm im không ai chạy."""
    if os.environ.get("TISA_CACH_LY") != "1":
        return False
    try:
        import tisa_chuyen_may as cm
        import tisa_nhieu_may as nm
        return bool(nm.dang_bat()) and not cm.dang_cach_ly()
    except Exception as e:  # noqa: BLE001
        print(f"[tu lam tiep] không đọc được Nhiều máy: {type(e).__name__}: {e}", file=sys.stderr)
        return False


def moc_rieng() -> float:
    """Máy phụ nhân bản mang theo bản chép việc của máy chính: việc sinh trước lúc nối vào là của máy chính, máy này không đụng.
    0.0 = mọi việc trong kho đều của máy này."""
    if not may_phu():
        return 0.0
    try:
        import tisa_nhieu_may as nm
        c = nm.cau_hinh()
        return float(c.get("luc_noi") or 0) if c.get("nhan_ban") else 0.0
    except Exception:  # noqa: BLE001
        return 0.0


def nhip_nen_chay() -> bool:
    """Hàng chờ việc nền và vòng canh có chạy trên máy này không."""
    return os.environ.get("TISA_CACH_LY") != "1" or may_phu()


def giu_bang() -> bool:
    """Bảng Giao dự án dùng chung nhiều máy: chỉ máy giữ vai bảng tự cho đội làm tiếp, để hai máy không cùng ra lệnh."""
    try:
        import tisa_nhieu_may as nm
        if not nm.dang_bat():
            return True
        return "bang" in ((nm._doc(nm.VAI_TT, {}) or {}).get("giu") or [])
    except Exception:  # noqa: BLE001
        return True
