"""Hết lượt giữa chừng thì gói kế tiếp LÀM TIẾP, không đứng yên (V5.31, 30/12/2026).

Học viên báo: gói Claude 1 hết lượt mà TISA Agent không tự sang gói Claude 2, chuyển tay cũng không chạy, việc đứng im.
Dựng lại bằng máy chủ Claude giả thì thấy hai chỗ hỏng:

1. Claude Code có vài câu báo hết lượt mà bộ nhận dạng chưa biết ("You've hit your Opus limit", "You're out of usage
   credits"...). Câu đó hiện ra như câu trả lời, không tài khoản nào được cho nghỉ, không ai đổi gói. `limit_learner` đã
   thêm mẫu; phần `cai_vao_claude_sdk` ở đây đỡ các câu SAU NÀY: Claude Code luôn gửi kèm tín hiệu có cấu trúc
   (`rate_limit_event` với status "rejected"), nên có tín hiệu đó mà câu chữ lạ thì thay bằng câu bộ nhận dạng hiểu được.
2. Lượt chat đã gọi công cụ hoặc đã viết chữ rồi mới hết lượt thì dừng luôn, hẹn tới giờ gói 1 mở lại (có khi vài
   giờ, vài ngày) dù gói 2 còn lượt. Team đã biết bàn giao giữa chừng từ V4.91 (team_ban_giao); module này đưa cách đó vào
   khung chat, kênh nhắn tin của chủ, bước quy trình và việc nền.

Chống làm trùng, hai lớp:
- Khối bàn giao kể đúng những việc đã làm kèm kết quả và dặn không gọi lại.
- `mot_lan`: thao tác RA NGOÀI (gửi tin, đăng bài, tạo đơn) đi qua cổng công cụ của TISA Agent mà lần chạy trước đã làm xong thì lần làm
  tiếp nhận lại kết quả cũ, không gọi thật lần hai. Chỉ có tác dụng ở lần làm TIẾP; lượt thường không đổi gì.

Module không import main.
"""
from __future__ import annotations

import json
import os
import re
import sys
import threading
import time
from typing import Any, Awaitable, Callable

import limit_learner
import team_ban_giao

TEXT_MAX = 6000          # chữ đã viết dở mang sang lần làm tiếp
MO = "<!-- TISA_LAM_TIEP -->"
DONG = "<!-- /TISA_LAM_TIEP -->"
_KHOI_RE = re.compile(r"\s*" + re.escape(MO) + r".*?" + re.escape(DONG), re.S)
_KET_QUA_MAX = 2000
_GIU_S = 26 * 3600       # quá hạn này thì sổ của một phiên bỏ đi (giờ mở lại xa nhất mà TISA Agent tự chạy là 24 giờ)


def bat() -> bool:
    """TISA_LAM_TIEP=0 tắt việc tự làm tiếp giữa chừng (lượt dừng lại chờ như trước V5.31)."""
    return str(os.environ.get("TISA_LAM_TIEP", "1")).strip().lower() not in ("0", "off", "false", "no")


# ------------------------------------------------------------------ sổ của một lượt và khối bàn giao

def bo_cau_het_luot(text: str) -> str:
    """Chữ model đã viết, bỏ câu báo hết lượt của nhà cung cấp dính ở dòng cuối."""
    text = str(text or "").rstrip()
    dau, _, cuoi = text.rpartition("\n")
    span = limit_learner.subscription_span(cuoi)
    if span and limit_learner.subscription_dominates(cuoi[span[0]:]):
        text = (dau + "\n" + cuoi[:span[0]]).strip()
    return text.strip()


class SoLuot(team_ban_giao.SoBanGiao):
    """Sổ của một lượt: công cụ đã gọi (như Team) cộng chữ đã viết, ghép đúng thứ tự từng mẩu stream."""

    def __init__(self):
        super().__init__()
        self.chu = ""

    def note(self, ev: Any) -> None:
        if isinstance(ev, dict) and ev.get("type") in ("text", "delta"):
            self.chu = (self.chu + str(ev.get("content") or ""))[-2 * TEXT_MAX:]
            return
        super().note(ev)

    @property
    def co_viec(self) -> bool:
        """Lượt đã gọi công cụ hoặc đã viết chữ thật (câu báo hết lượt không tính)."""
        return self.co_gi or bool(bo_cau_het_luot(self.chu))


def da_lam(so: SoLuot, truoc: str = "") -> str:
    """Những gì lượt này đã làm (công cụ đã gọi, chữ đã viết), nối sau phần của lần trước. "" khi chưa có gì."""
    phan = [so.van_ban()] if so.co_gi else []
    chu = bo_cau_het_luot(so.chu)
    if chu:
        phan.append("Chữ đã viết cho người dùng (chưa xong): "
                    + (chu if len(chu) <= TEXT_MAX else "…" + chu[-TEXT_MAX:]))
    moi = "\n".join(phan)
    truoc = str(truoc or "").strip()
    if truoc and moi:
        moi = f"{truoc}\n--- lần làm tiếp sau đó ---\n{moi}"
    moi = moi or truoc
    tran = TEXT_MAX + team_ban_giao.TEXT_MAX_ALL
    return moi if len(moi) <= tran else "…" + moi[-(tran - 1):]


def khoi(noi_dung: str, ly_do: str = "") -> str:
    """Khối nối vào SAU tin của người dùng cho lần làm tiếp. "" khi không có gì để bàn giao."""
    noi_dung = str(noi_dung or "").strip()
    if not noi_dung:
        return ""
    why = f" ({ly_do})" if ly_do else ""
    return (f"\n\n{MO}\n{team_ban_giao.HEAD} lượt trả lời này đang làm dở thì gói hết lượt{why}, tài khoản khác làm tiếp\n"
            "Lần chạy trước của CHÍNH tin nhắn này đã làm những việc sau, theo thứ tự:\n"
            f"{noi_dung}\n"
            "Làm TIẾP phần còn lại, không làm lại từ đầu:\n"
            "- Việc nào ở trên đã có kết quả, không lỗi, thì KHÔNG gọi lại, nhất là gửi tin, đăng bài, bình luận, tạo đơn, "
            "chuyển tiền: gọi lại là người nhận nhận hai lần.\n"
            "- Cần chắc chắn thì đọc lại trạng thái (mở tệp, xem danh sách, xem bài đã đăng) thay vì làm lại.\n"
            "- Việc nào lỗi hoặc chưa có kết quả thì kiểm tra xem đã xong chưa rồi mới làm.\n"
            "- Xong thì viết câu trả lời ĐẦY ĐỦ cho người dùng, gồm cả phần lần trước đã làm và đã viết: câu này thay cho phần "
            "chữ dở ở trên. Không cần kể chuyện đổi tài khoản.\n"
            f"{DONG}")


def bo_khoi(text: Any) -> Any:
    """Tin của người dùng, bỏ khối bàn giao (để lưu, đặt tên, ghi nhật ký chỉ có lời người dùng)."""
    return _KHOI_RE.sub("", text) if isinstance(text, str) and MO in text else text


# ------------------------------------------------------------------ thao tác ra ngoài: làm đúng một lần qua các lần làm tiếp

_lock = threading.Lock()
_DANG: dict = {}     # phiên -> {(tool, tham số): kết quả} của lần đang chạy
_TRUOC: dict = {}    # phiên -> (lúc ghi, {(tool, tham số): kết quả}) của các lần trước của CÙNG lượt


def _khoa(tool: str, args: Any) -> tuple:
    try:
        a = json.dumps(args, ensure_ascii=False, sort_keys=True, default=str)
    except (TypeError, ValueError):
        a = str(args)
    return str(tool), a


def bat_dau_luot(phien: str) -> None:
    """Một lượt MỚI của phiên: sổ của lượt trước không còn tác dụng."""
    phien = str(phien or "")
    now = time.time()
    with _lock:
        _DANG.pop(phien, None)
        _TRUOC.pop(phien, None)
        for s in [s for s, (at, _) in _TRUOC.items() if now - at > _GIU_S]:
            _TRUOC.pop(s, None)


def ban_giao(phien: str) -> None:
    """Lần chạy này dừng vì hết lượt: việc nó đã làm xong thì lần làm tiếp không gọi thật lần nữa."""
    phien = str(phien or "")
    with _lock:
        cu = dict((_TRUOC.get(phien) or (0, {}))[1])
        cu.update(_DANG.pop(phien, None) or {})
        if cu:
            _TRUOC[phien] = (time.time(), cu)


def _phien_chat() -> str:
    """Phiên chat của lượt đang gọi công cụ, "" ở việc nền và bước Team (đã có once_ledger theo mã việc)."""
    import turn_context
    t = turn_context.current() or {}
    return "" if t.get("job") else str(t.get("session_id") or "")


async def mot_lan(tool: str, args: Any, call: Callable[[Any], Awaitable[Any]]) -> Any:
    """Gọi một thao tác ra ngoài. Lần làm tiếp của một lượt gặp đúng thao tác đã xong thì nhận lại kết quả cũ."""
    phien = _phien_chat()
    if not phien:
        return await call(args)
    k = _khoa(tool, args)
    with _lock:
        cu = (_TRUOC.get(phien) or (0, {}))[1].get(k)
    if cu is not None:
        import once_ledger
        return once_ledger.DONE_NOTE + cu
    res = await call(args)
    if not str(res).startswith("ERROR:"):
        with _lock:
            _DANG.setdefault(phien, {})[k] = str(res)[:_KET_QUA_MAX]
    return res


# ------------------------------------------------------------------ câu báo hết lượt mà bộ nhận dạng chưa biết

_TU_CHOI: dict = {}      # session id của Claude Code -> (lúc nhận, rate_limit_info thô)
_TEN_MODEL = {"seven_day_opus": "Opus", "seven_day_sonnet": "Sonnet"}


def _nho_tu_choi(msg) -> None:
    sid = str(getattr(msg, "session_id", "") or "")
    info = getattr(msg, "rate_limit_info", None)
    if not sid or info is None:
        return
    now = time.time()
    with _lock:
        if str(getattr(info, "status", "") or "") == "rejected":
            _TU_CHOI[sid] = (now, info)
        else:
            _TU_CHOI.pop(sid, None)
        for s in [s for s, (at, _) in _TU_CHOI.items() if now - at > 600]:
            _TU_CHOI.pop(s, None)


def cau_chuan(info) -> str:
    """Câu mà `limit_learner` hiểu, dựng từ tín hiệu có cấu trúc của Claude Code."""
    ten = _TEN_MODEL.get(str(getattr(info, "rate_limit_type", "") or ""), "")
    dau = f"You've hit your {ten} limit" if ten else "Claude AI usage limit reached"
    try:
        moc = int(float(getattr(info, "resets_at", 0) or 0))
    except (TypeError, ValueError):
        moc = 0
    if moc <= time.time():
        return dau
    return f"{dau} · usage limit reached|{moc}" if ten else f"{dau}|{moc}"


def chuan_hoa(msg, out):
    """`out` (sự kiện, mã phiên) của `map_message(msg)`. Khi Claude Code vừa nói gói từ chối lượt này (status "rejected") mà
    câu lỗi viết kiểu lạ, chữ của sự kiện đổi thành câu chuẩn để chat, Team, quy trình, việc nền và bot khách cùng hiểu là hết lượt."""
    ten = type(msg).__name__
    if ten == "AssistantMessage":
        if str(getattr(msg, "error", "") or "") != "rate_limit":
            return out
    elif ten == "ResultMessage":
        if not getattr(msg, "is_error", False):
            return out
    else:
        return out
    with _lock:
        tu_choi = _TU_CHOI.get(str(getattr(msg, "session_id", "") or ""))
    if not tu_choi:
        return out
    for ev in out[0] or ():
        if ev.get("type") not in ("text", "final", "error"):
            continue
        chu = str(ev.get("content") or "")
        if ev.get("dua_token") or limit_learner.parse_subscription_limit(chu, engine_hint="claude-code"):
            continue
        ev["content"] = cau_chuan(tu_choi[1])
        print(f"[chuyen goi] câu hết lượt chưa có mẫu: {chu[:200]!r}", file=sys.stderr)
    return out


def cai_vao_claude_sdk() -> bool:
    """Bọc `claude_sdk_engine.map_message` từ ngoài (tệp đó bị khóa theo mã băm), như plan_limits và claude_mcp_check."""
    try:
        import claude_sdk_engine as eng
    except Exception:  # noqa: BLE001 - không có SDK thì không có gì để bọc
        return False
    f = eng.map_message
    while f is not None:
        if getattr(f, "_chuyen_goi", False):
            return True
        f = getattr(f, "__wrapped__", None)
    goc = eng.map_message

    def map_message(msg):
        if type(msg).__name__ == "RateLimitEvent":
            try:
                _nho_tu_choi(msg)
            except Exception:  # noqa: BLE001 - tín hiệu phụ không được làm hỏng lượt
                pass
        out = goc(msg)
        try:
            return chuan_hoa(msg, out)
        except Exception as e:  # noqa: BLE001
            print(f"[chuyen goi] {type(e).__name__}: {e}", file=sys.stderr)
            return out
    map_message._chuyen_goi = True
    map_message.__wrapped__ = goc
    eng.map_message = map_message
    return True
