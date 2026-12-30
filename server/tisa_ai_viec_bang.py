"""AI chạy việc chủ giao trên Bảng giao việc (Đội Quân AI).

Trước 30/12/2026 việc từ bảng đi qua webhook nên bị coi là việc nền và chạy bằng "model phụ" (thường là Haiku), dù bảng ghi
Tâm dùng model khác. Chủ chọn: mặc định Sonnet 5.6, mức nghĩ cao. Chủ lưu AI khác cho Tâm trên bảng thì theo cái đã lưu.

Chỉ áp cho việc chủ giao và tin chủ nhắn trên bảng. Việc tự chạy ban đêm (chung-cat-dem), nhắc việc, vòng lặp, webhook khác giữ
model phụ như cũ. Hết lượt Claude thì vẫn theo thứ tự dự phòng ở trang Models (aux_engine.swap).
"""
from __future__ import annotations

import json
import re

TEN_WEBHOOK = "Đội Quân AI nhận việc"
MAC_DINH = {"model": "claude-sonnet-5-6", "reasoning": "high"}
MUC = ("low", "medium", "high", "xhigh")
LOAI = ("viec-tu-bang", "tin-nhan")
TU_CHAY = ("chung-cat-dem",)
_MODEL = re.compile(r"^(?:claude-)?(?:fable|opus|sonnet|haiku)(?:-[0-9]+){0,4}$")


def _dung_claude() -> bool:
    """Máy chỉ dùng ChatGPT hay AI khác thì giữ nguyên AI của máy đó, không ép sang Claude."""
    import aux_engine
    return aux_engine.is_claude(aux_engine.main_spec()) or aux_engine.is_claude(aux_engine.read_spec())


def chon(hook, body, dung_claude=None):
    """{provider, model, reasoning} cho sự kiện của bảng, None thì để model phụ như trước. Không bao giờ ném lỗi."""
    try:
        if str((hook or {}).get("name") or "").strip() != TEN_WEBHOOK:
            return None
        j = json.loads(body.decode("utf-8") if isinstance(body, (bytes, bytearray)) else str(body or ""))
        if not isinstance(j, dict) or j.get("loai") not in LOAI or j.get("loai_viec") in TU_CHAY:
            return None
        if not (dung_claude or _dung_claude)():
            return None
        ai = j.get("ai") if isinstance(j.get("ai"), dict) else {}
        model, muc = str(ai.get("model") or "").strip(), str(ai.get("effort") or "").strip()
        if not _MODEL.match(model):
            return dict(MAC_DINH, provider="anthropic-cli")
        return {"provider": "anthropic-cli", "model": model, "reasoning": muc if muc in MUC else MAC_DINH["reasoning"]}
    except Exception:       # noqa: BLE001 - việc vẫn chạy bằng model phụ
        return None
