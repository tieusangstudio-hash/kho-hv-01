"""tisa_noi_giong.py - khung "Nói là làm" nói bằng giọng nào, AI nào hiểu lệnh (01/01/2027).

Chủ: "cho lựa chọn mô hình giọng nói của Claude hoặc của VieNeu luôn đi, đôi khi người ta không gắn ChatGPT; ai muốn dùng giọng nào thì chọn cái đó".

Ba kiểu:
  claude    Claude hiểu lệnh, bộ giọng Việt trên máy đọc trả lời. Claude không có giọng đọc tiếng Việt riêng.
  viet      Chọn một trong 25 giọng VieNeu. AI nào đang nối thì AI đó hiểu lệnh (ChatGPT trước vì có đường nhanh, rồi Claude).
  chatgpt   ChatGPT nghe và nói trực tiếp (tisa_noi_tai.py), cần gói ChatGPT.
Chưa chọn: có ChatGPT thì như trước nay, không có thì Claude, không có cả hai thì giọng Việt."""
from __future__ import annotations

import asyncio
import base64
import time
from pathlib import Path

KIEU = ("claude", "viet", "chatgpt")
CHO_DONG_DAU, CHO_DONG_SAU = 20.0, 12.0
SO_LUOT = 4                     # một tiến trình Claude làm chừng này lượt rồi thay, để màn hình cũ không chất đống trong trí nhớ


def co_claude() -> bool:
    try:
        import config
        import voice_brain
        return bool(voice_brain.claude_san_sang(config.read_settings())[0])
    except Exception:  # noqa: BLE001
        return False


def kieu(d: dict, chatgpt: bool, claude: bool) -> str:
    """Kiểu đang dùng thật. Đã chọn ChatGPT hay Claude mà nay không còn kết nối thì đổi sang kiểu dùng được, lựa chọn vẫn giữ."""
    k = d.get("kieu_giong")
    if k == "viet" or (k == "claude" and claude) or (k == "chatgpt" and chatgpt):
        return k
    return "chatgpt" if chatgpt and k != "claude" else "claude" if claude else "viet"


def bang(d: dict) -> dict:
    """Phần giọng Việt cho giao diện: danh sách, giọng đang chọn, bộ giọng đã tải xong chưa."""
    try:
        import config
        import tisa_giong_viet as V
        g = str(d.get("giong_viet") or "")
        return {"cac_giong_viet": [{k: x[k] for k in ("id", "ten", "gioi", "mien")} for x in V.GIONG],
                "giong_viet": g if g in V.THEO_ID else V.giong_chinh(config.read_settings()), "giong_viet_san": V.dung_duoc()}
    except Exception:  # noqa: BLE001
        return {"cac_giong_viet": [], "giong_viet": "", "giong_viet_san": False}


class AIClaude:
    """Claude Code trên gói Claude của người dùng, mở sẵn, không công cụ: viết từng dòng lệnh như AINhanh của ChatGPT."""

    def __init__(self, luat: str, mo=None):
        self.luat, self.mo = luat, mo
        self.b, self.so = None, 0
        self.loi, self.nghi = "", 0.0
        self.khoa = asyncio.Lock()

    def _bo(self):
        import config
        import voice_brain as VB
        if self.b is not None and self.so < SO_LUOT:
            return self.b
        cu, self.b, self.so = self.b, None, 0
        if cu is not None:
            asyncio.ensure_future(cu.close())
        v = (config.read_settings() or {}).get("voice") or {}
        self.b = VB.ClaudeVoiceBrain(model=VB.brain_model_for(v, "claude") or VB.BRAIN_PROVIDERS["claude"]["default_model"], client_factory=self.mo)
        self.b.system = self.luat
        return self.b

    async def chuan_bi(self):
        if time.time() > self.nghi and not self.khoa.locked():
            async with self.khoa:
                await self._bo().lam_nong()

    async def dong(self, nhac: str, anh: str = ""):
        async with self.khoa:
            b = self._bo()
            await b.lam_nong()
            self.so += 1
            luot = self._luot(b, "(Màn hình và số thứ tự dưới đây là mới nhất, bỏ hết số của lượt trước.)\n" + nhac, anh)
            dem, han = "", CHO_DONG_DAU
            try:
                while True:
                    try:
                        x = await asyncio.wait_for(luot.__anext__(), han)
                    except StopAsyncIteration:
                        break
                    han = CHO_DONG_SAU
                    dem += x
                    while "\n" in dem:
                        d, dem = dem.split("\n", 1)
                        if d.strip():
                            yield d
                if dem.strip():
                    yield dem
            finally:
                await luot.aclose()

    @staticmethod
    async def _luot(b, nhac, anh):
        if not anh:
            async for x in b.stream(nhac, []):
                yield x
            return
        d = base64.b64encode(await asyncio.to_thread(Path(anh).read_bytes)).decode()
        tin = {"type": "user", "parent_tool_use_id": None, "session_id": "default", "message": {"role": "user", "content": [
            {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": d}}, {"type": "text", "text": nhac}]}}

        async def gui():
            yield tin
        b._seeded = True                    # ảnh đi nguyên gói, không qua bước mồi chữ của bộ não giọng
        async for x in b.stream(gui(), []):
            yield x

    async def dong_lai(self):
        b, self.b = self.b, None
        if b is not None:
            await b.close()
