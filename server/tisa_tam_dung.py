"""tisa_tam_dung.py - Quảng cáo TikTok, Zernio tạo ra luôn ở trạng thái TẮT (V6.41).

API của TikTok mặc định BẬT chiến dịch, nhóm, quảng cáo ngay khi tạo (operation_status mặc định ENABLE), tức là tiêu tiền trước khi chủ kịp xem. Meta thì mặc định
tạm dừng. Lớp này nằm trên đường gọi công cụ của hub, không dựa vào lời dặn AI: mọi lệnh TẠO qua máy chủ MCP của TikTok đều bị đặt operation_status = DISABLE.
Zernio cũng vậy: tạo quảng cáo, đẩy bài viết mà không ghi status thì chạy luôn (docs.zernio.com/products/ads), nên đặt status = PAUSED.
Bật chạy là một lệnh riêng (status update), AI chỉ gọi khi chủ bảo bật. Không dùng ký tự em dash."""
from __future__ import annotations

import copy
import json
import re
import urllib.parse

MAY = "business-api.tiktok.com"
ZERNIO = "mcp.zernio.com"
# Lệnh tạo quảng cáo của Zernio, tên viết liền chữ thường: API v2 gọi qua call_operation, API v1 qua call_tool (tên có thêm đầu ads_)
_Z_TAO = ("createadaccountad", "createadaccountboost", "createadaccountmessagingad", "createadaccountcreativetest", "createadaccountcampaign", "createadset", "launchcreatorcampaignads",
          "createstandalonead", "boostpost", "createctwaad", "createmessagingad", "createcallad", "createadcampaign", "launchcampaignads",
          "createassetgroup", "creategoogleassetgroup", "duplicateadcampaign", "duplicateadset", "duplicatead")
_TAO = re.compile(r"(?:^|_)(?:campaign|adgroup|ad|ads|spc|aco)_create(?:_|$)|(?:^|_)create_(?:\w+_)?(?:campaign|adgroup|ad)s?(?:_|$)", re.I)
GHI_CHU = "\n\n[TISA Agent: vừa tạo ở trạng thái TẮT, chưa tiêu tiền. Đưa chủ xem chiến dịch, đối tượng, ngân sách, nội dung; chủ bảo bật thì mới bật.]"
CANH = "\n\n[TISA Agent: TikTok thường BẬT ngay thứ vừa tạo. Kiểm tra trạng thái, đang bật thì TẮT ngay rồi đưa chủ xem trước khi chạy.]"


def _mo(s, goc):
    """Gỡ $ref, allOf/anyOf đơn giản để đọc được properties."""
    for _ in range(6):
        if not isinstance(s, dict):
            return {}
        if "$ref" in s:
            d = goc
            for k in str(s["$ref"]).lstrip("#/").split("/"):
                d = (d or {}).get(k) if isinstance(d, dict) else None
            s = d
            continue
        if "properties" not in s and "items" not in s:
            nhanh = [x for k in ("allOf", "anyOf", "oneOf") for x in s.get(k) or [] if isinstance(x, dict) and x.get("type") != "null"]
            if nhanh:
                s = nhanh[0]
                continue
        return s
    return {}


def _dat(s, a, goc, sau=0) -> int:
    """Đặt DISABLE ở mọi chỗ khuôn mẫu có operation_status. Trả số chỗ đã đặt."""
    s, n = _mo(s, goc), 0
    if sau > 6:
        return 0
    if isinstance(a, list):
        return sum(_dat(s.get("items"), x, goc, sau + 1) for x in a)
    if not isinstance(a, dict):
        return 0
    for k, con in (s.get("properties") or {}).items():
        if k == "operation_status":
            a[k] = next((v for v in _mo(con, goc).get("enum") or [] if "DISABLE" in str(v).upper()), "DISABLE")
            n += 1
        elif isinstance(a.get(k), (dict, list)):
            n += _dat(con, a[k], goc, sau + 1)
    return n


def _doc(x):
    """(dict, là chuỗi JSON?) để sửa được cả khi AI gửi tham số dạng chuỗi."""
    if isinstance(x, str):
        try:
            x = json.loads(x)
            return (x, True) if isinstance(x, dict) else (None, False)
        except ValueError:
            return None, False
    return (x, False) if isinstance(x, dict) else (None, False)


def _zernio(tool: str, args) -> tuple[dict, bool]:
    """Tham số đã đặt PAUSED, có phải lệnh tạo quảng cáo không."""
    a = copy.deepcopy(args) if isinstance(args, dict) else {}
    ho = tool in ("call_operation", "call_tool")
    lenh = re.sub(r"[^a-z]", "", str((a.get("operation_id") or a.get("name") or "") if ho else tool).lower())
    if not lenh.endswith(_Z_TAO):
        return a, False
    ts, ts_chu = _doc(a.get("arguments")) if ho else (a, False)
    if ts is None:
        return a, False
    than, than_chu = _doc(ts.get("body"))
    dich = than if than is not None else ts
    if not dich.get("adIds"):       # thử mẫu trên quảng cáo đang có: Zernio không nhận status
        dich["statusOption" if "duplicate" in lenh else "status"] = "PAUSED"
    for k in ("campaignStatus", "adSetStatus", "adStatus"):      # ba ô này đè lên status
        dich.pop(k, None)
    if than_chu:
        ts["body"] = json.dumps(than, ensure_ascii=False)
    if ho and ts_chu:
        a["arguments"] = json.dumps(ts, ensure_ascii=False)
    return a, True


def boc(ent: dict, spec_tool: dict, goi):
    """Bọc hàm gọi công cụ. Không phải lệnh tạo quảng cáo của TikTok, Zernio thì trả lại y nguyên."""
    url = (ent.get("spec") or {}).get("url") or (ent.get("conn") or {}).get("url") or ""
    may, ten = (urllib.parse.urlsplit(str(url)).hostname or "").lower(), str(ent.get("tool") or "")
    if may == ZERNIO:
        async def _goi_z(args):
            a, tao = _zernio(ten, args)
            r = await goi(a if tao else args)
            return r + GHI_CHU if tao and isinstance(r, str) and not r.startswith("ERROR:") else r
        return _goi_z
    if may != MAY or not _TAO.search(ten):
        return goi
    khuon = spec_tool.get("schema") or {}

    async def _goi(args):
        a = copy.deepcopy(args) if isinstance(args, dict) else {}
        n = _dat(khuon, a, khuon)
        r = await goi(a)
        return r if not isinstance(r, str) or r.startswith("ERROR:") else r + (GHI_CHU if n else CANH)
    return _goi
