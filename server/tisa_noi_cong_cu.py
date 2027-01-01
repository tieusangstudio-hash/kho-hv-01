"""tisa_noi_cong_cu.py - Nối công cụ (V6.41, chủ 01/01/2027: "100% trên điện thoại luôn thì làm sao kết nối được các cái đó").

Trang /tisa-noi-cong-cu/ gom các công cụ hay dùng, mỗi công cụ một nút, làm trọn trên điện thoại:
  dang_nhap  SnapGen, HeyGen, Higgsfield, TikTok Ads, Zernio, Apify, Cloudflare: đăng nhập ngay trên trang của hãng rồi bấm Cho phép. Hãng chỉ nhận quay về 127.0.0.1 thì có ô dán link.
  khoa       Composio, Gemini: chép khóa ở trang của hãng, dán một lần, thử thật rồi mới báo xong.
  zalo       mã QR lưu được về điện thoại, làm với một điện thoại.
  claude     Facebook Ads: Meta chỉ cho vài ứng dụng đăng nhập thẳng, Claude là một trong số đó. Thêm ở claude.ai rồi TISA Agent mượn qua gói Claude của người dùng.
  youtube    đăng nhập kênh, có ô dán link cho điện thoại.
  dat        phần còn nhiều bước ở trang nhà phát triển thì giao Đạt Đấu Nối, kèm đường nhanh hơn nếu có (nhanh: id công cụ làm thay được).
  khac       công cụ không có trong danh sách: gõ tên, Đạt tìm cách nối.

Trang này không giữ gì riêng: kết nối nằm ở mcp_store như trang Ứng dụng, API, nên chỗ nào của TISA Agent cũng thấy. Không nhận mật khẩu của dịch vụ nào.
Không dùng ký tự em dash."""
from __future__ import annotations

import asyncio
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# id, ten, viec (dùng để làm gì), kieu, url (máy chủ MCP của hãng) hoặc the (thẻ trong kho kết nối), nhom. moi: thẻ dùng khi tạo kết nối mới.
# luu_y, cach (lời dặn ở bước đăng nhập), sau (việc làm tiếp khi đã nối), ly_do, nhanh: chữ hiện trên trang.
DS = [
    {"id": "snapgen", "ten": "SnapGen", "nhom": "Làm ảnh, video", "viec": "Tạo ảnh, video AI bằng tài khoản SnapGen", "kieu": "dang_nhap", "url": "https://mcp.snapgen.ai/mcp"},
    {"id": "heygen", "ten": "HeyGen", "nhom": "Làm ảnh, video", "viec": "Video người ảo, nhân bản giọng", "kieu": "dang_nhap", "url": "https://mcp.heygen.com/mcp/v1/"},
    {"id": "higgsfield", "ten": "Higgsfield", "nhom": "Làm ảnh, video", "viec": "Tạo ảnh, video AI", "kieu": "dang_nhap", "url": "https://mcp.higgsfield.ai/mcp"},
    {"id": "gemini", "ten": "Gemini", "nhom": "Làm ảnh, video", "viec": "Khóa Google AI cho các việc cần Gemini", "kieu": "khoa", "lay": "https://aistudio.google.com/apikey"},
    {"id": "fanpage", "ten": "Kết nối Meta", "nhom": "Đăng bài, trả lời khách", "viec": "Fanpage, Messenger, Instagram, Threads", "kieu": "dat", "the": ("facebook-pages",), "dat": "Kết nối Meta (Facebook Messenger)",
     "ly_do": "Muốn bot tự trả lời ngay khi khách nhắn Trang thì Meta bắt tạo một ứng dụng riêng, nên phần này lâu hơn các công cụ khác.",
     "nhanh": {"id": "zernio", "chu": "Cách nhanh là Zernio: đăng nhập một lần, không phải tạo ứng dụng Meta. TISA Agent đăng bài, đọc và trả lời tin nhắn, bình luận khi anh/chị bảo."}},
    {"id": "zernio", "ten": "Zernio", "nhom": "Đăng bài, trả lời khách", "viec": "Đăng bài Facebook, Instagram, TikTok, YouTube, Threads", "kieu": "dang_nhap", "url": "https://mcp.zernio.com/v2/mcp", "url_khac": ("https://mcp.zernio.com/mcp",),
     "luu_y": "Zernio miễn phí 2 tài khoản mạng xã hội đầu, từ tài khoản thứ 3 có tính tiền hằng tháng. Quảng cáo tạo qua Zernio luôn ở trạng thái tắt, anh/chị bảo bật mới chạy.",
     "sau": {"ten": "Nối kênh trong Zernio", "chu": "Mở Zernio, nối Fanpage, Instagram, TikTok, YouTube. Muốn trả lời khách thì cho phép cả tin nhắn và bình luận.", "nut": "Mở Zernio", "link": "https://zernio.com/dashboard/connections"}},
    {"id": "zalo", "ten": "Zalo cá nhân", "nhom": "Đăng bài, trả lời khách", "viec": "Trả lời tin nhắn Zalo tự động", "kieu": "zalo", "the": ("zalo",)},
    {"id": "facebook-ads", "ten": "Facebook Ads", "nhom": "Chạy quảng cáo", "viec": "Tạo, xem, bật tắt quảng cáo Facebook", "kieu": "claude", "url": "https://mcp.facebook.com/ads"},
    {"id": "tiktok-ads", "ten": "TikTok Ads", "nhom": "Chạy quảng cáo", "viec": "Tạo, xem, bật tắt quảng cáo TikTok", "kieu": "dang_nhap", "url": "https://business-api.tiktok.com/open_mcp/tt-ads-mcp-flat",
     "url_khac": ("https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer",),
     "luu_y": "Cần tài khoản TikTok for Business. Quyền có hạn 30 ngày, hết hạn thì đăng nhập lại. Quảng cáo TISA Agent tạo luôn ở trạng thái tắt, anh/chị bảo bật mới chạy."},
    {"id": "google-ads", "ten": "Google Ads, quảng cáo YouTube", "nhom": "Chạy quảng cáo", "viec": "Xem và quản lý quảng cáo Google, YouTube", "kieu": "dat", "the": ("google-ads",), "dat": "Google Ads",
     "ly_do": "Google bắt tạo khóa riêng và xin quyền quảng cáo, nên phần này lâu hơn các công cụ khác."},
    {"id": "google", "ten": "Google", "nhom": "Kênh và công cụ làm việc", "viec": "Gmail, Lịch, Drive, Docs, Sheets", "kieu": "dat", "the": ("google-workspace-official", "google-workspace", "gmail", "google-calendar"), "dat": "Google Workspace",
     "ly_do": "Google bắt mỗi người có khóa riêng, nên phần này lâu hơn các công cụ khác.",
     "nhanh": {"id": "composio", "chu": "Cách nhanh là Composio: dán một khóa, rồi đăng nhập Gmail, Lịch, Drive ở đó."}},
    {"id": "youtube", "ten": "Kênh YouTube", "nhom": "Kênh và công cụ làm việc", "viec": "Trả lời bình luận, xem số liệu kênh", "kieu": "youtube"},
    {"id": "apify", "ten": "Apify", "nhom": "Kênh và công cụ làm việc", "viec": "Quét dữ liệu công khai: Facebook, TikTok, Google Maps", "kieu": "dang_nhap", "url": "https://mcp.apify.com",
     "luu_y": "Apify tính tiền theo lượng dữ liệu quét, xem số dư ở trang Apify."},
    {"id": "cloudflare", "ten": "Cloudflare", "nhom": "Kênh và công cụ làm việc", "viec": "Quản lý tên miền, đưa trang web lên mạng", "kieu": "dang_nhap", "url": "https://mcp.cloudflare.com/mcp", "the": ("cloudflare", "cloudflare-oauth"), "moi": "cloudflare-oauth",
     "cach": "Trang Cloudflare mở ra. Ở mục Base scopes chọn Full access để TISA Agent sửa được tên miền và đưa web lên, chọn Read only nếu chỉ cần xem. Kéo xuống bấm cho phép.",
     "luu_y": "Cloudflare ghi Unverified client là bình thường. Nhìn dòng Redirect destination, đúng địa chỉ TISA Agent của mình thì bấm tiếp."},
    {"id": "composio", "ten": "Composio", "nhom": "Kênh và công cụ làm việc", "viec": "Nối Gmail, Lịch, Notion và nhiều ứng dụng khác", "kieu": "khoa", "the": ("composio",), "url": "https://connect.composio.dev/mcp", "lay": "https://dashboard.composio.dev/"},
    {"id": "khac", "ten": "Công cụ khác", "nhom": "Chưa thấy ở trên", "viec": "Gõ tên, Đạt tìm cách nối", "kieu": "khac"},
]
THEO_ID = {x["id"]: x for x in DS}


class LoiNoi(ValueError):
    """Câu báo cho người dùng."""


def _goc(url: str) -> str:
    """Địa chỉ máy chủ MCP để so: bỏ dấu / cuối, tham số, chữ hoa ở tên miền."""
    u = urllib.parse.urlsplit(str(url or "").strip())
    return (u.netloc.lower() + u.path.rstrip("/")) if u.netloc else ""


def _khop(x: dict, c: dict) -> bool:
    if c.get("connector_id") in x.get("the", ()) or c.get("connector_id") == x["id"]:
        return True
    dc = _goc(c.get("url"))
    return bool(dc) and dc in {_goc(u) for u in (x.get("url"), *x.get("url_khac", ())) if u}


def _claude(x: dict, tt: dict) -> dict | None:
    """Kết nối cùng loại nằm trong tài khoản Claude của người dùng (claude.ai > Connectors), TISA Agent mượn qua gói Claude."""
    ds = [s for s in tt.get("may_chu") or [] if s.get("nguon") == "claude.ai"]
    ung = [s for s in ds if (s.get("quang_cao") if x["id"] == "facebook-ads" else
                             _goc(s.get("dia_chi")) == _goc(x.get("url")) and _goc(x.get("url")) or x["ten"].lower() in str(s.get("ten") or "").lower())]
    return next((s for s in ung if s.get("trang_thai") == "ok"), ung[0] if ung else None)


def _mot_ket_noi(c: dict, den: dict) -> dict:
    """Một kết nối đang ở tình trạng nào, nói bằng lời."""
    import oauth_mcp
    r = {"id": c["id"], "ten": c.get("label") or "", "tt": "xong", "chu": "", "dau": oauth_mcp.status(c["id"])["expires_at"] if c.get("auth") == "oauth" else 0}
    may = oauth_mcp.khoa_may_khac(c["id"])
    if may:
        return {**r, "tt": "may_khac", "chu": may}
    if c.get("auth") == "oauth" and not oauth_mcp.status(c["id"]).get("connected"):
        return {**r, "tt": "can_dang_nhap", "chu": "Chưa đăng nhập xong."}
    if not c.get("enabled"):
        return {**r, "tt": "tat", "chu": "Đang tắt ở trang Ứng dụng, API."}
    d = den.get(c["id"]) or {}
    if d.get("ok") is False and d.get("kind") != "starting":
        return {**r, "tt": "can_dang_nhap" if d.get("kind") == "auth" else "loi", "chu": str(d.get("message") or "")[:240]}
    return r


THU_TU = ("xong", "may_khac", "tat", "loi", "can_dang_nhap")


def xem() -> dict:
    import config as cfgmod
    import connect_health
    import mcp_store
    import tisa_claude_mcp
    import tisa_gan_ai
    import tisa_youtube
    cn, den, cl = mcp_store.list_connections(), connect_health.snapshot(), tisa_claude_mcp.trang_thai()
    vps, ra = tisa_gan_ai.la_vps(), []
    mau = cfgmod.read_settings().get("model") or {}
    for x in DS:
        kn = [_mot_ket_noi(c, den) for c in cn if _khop(x, c)]
        kn.sort(key=lambda k: THU_TU.index(k["tt"]))
        m = {k: x[k] for k in ("id", "ten", "nhom", "viec", "kieu", "lay", "dat", "luu_y", "cach", "sau", "ly_do", "nhanh") if k in x}
        m.update(tt=kn[0]["tt"] if kn else "chua", chu=kn[0]["chu"] if kn else "", tai_khoan=[k["ten"] for k in kn if k["tt"] == "xong"][:4], ket_noi=kn[0]["id"] if kn else "", dau=[k["dau"] for k in kn])
        if x["kieu"] in ("dang_nhap", "claude") and m["tt"] != "xong":
            s = _claude(x, cl)
            if s and s["trang_thai"] == "ok" and x["id"] in ("tiktok-ads", "zernio"):       # đường qua Claude không đi qua tisa_tam_dung nên không giữ được trạng thái tắt
                m["chu"] = m["chu"] or f"Tài khoản Claude đã có {x['ten']}. Đăng nhập thêm ở đây thì TISA Agent mới giữ được quảng cáo mới ở trạng thái tắt."
            elif s and s["trang_thai"] == "ok" and not cl["engine_la_claude"]:
                m.update(tt="tat" if x["kieu"] == "claude" else m["tt"], chu=m["chu"] or "Đã có trong tài khoản Claude, nhưng TISA Agent đang trả lời bằng AI khác nên chưa dùng được.")
            elif s and s["trang_thai"] == "ok":
                m.update(tt="xong", qua_claude=True, chu="")
            elif s:
                m.update(tt="can_dang_nhap", qua_claude=True, chu="Đã có trong tài khoản Claude nhưng chưa đăng nhập.")
        if x["id"] == "gemini" and mau.get("gemini_api_key"):
            m.update(tt="xong", chu="")
        if x["kieu"] == "youtube":
            m.update(_youtube(tisa_youtube))
        if x["id"] == "fanpage":
            m.update(_trang_meta())
        ra.append(m)
    return {"ok": True, "ds": ra, "vps": vps, "claude": {"da_vao": tisa_gan_ai._da_vao("claude"), **{k: cl.get(k) for k in ("dang_quet", "engine_la_claude", "tuoi_giay")}}}


def _trang_meta() -> dict:
    """Fanpage và Threads nối ở thẻ Kết nối Meta (kho tài khoản kênh, không nằm trong kho kết nối MCP)."""
    import channel_accounts
    fb, th = ([str(a.get("label") or a.get("name") or "") for a in channel_accounts.list_accounts(channel=k)] for k in ("messenger", "threads"))
    if not fb and not th:
        return {}
    dem = ", ".join(x for x in (f"{len(fb)} Fanpage" if fb else "", f"{len(th)} tài khoản Threads" if th else "") if x)
    return {"tt": "xong", "chu": "", "tai_khoan": [t for t in fb + th if t][:4], "dem": dem}


def _youtube(Y) -> dict:
    kenh = [str(v.get("ten") or k) for k, v in (Y._doc_kho().get("kenh") or {}).items()]
    return {"tt": "xong" if kenh else "chua", "tai_khoan": kenh[:4], "co_khoa": bool(Y._client()[0]), "dang_cho": Y._dn.get("ket_qua") == "cho", "loi_dn": str(Y._dn.get("loi") or "")[:200] if Y._dn.get("ket_qua") == "that_bai" else ""}


async def dang_nhap(ma: str, quay_ve: str) -> dict:
    """Lấy link trang đăng nhập của hãng. Dùng lại kết nối đang có, hỏng ở lượt mới thì dọn đi, không để kết nối rỗng nằm lại."""
    import connect_health
    import mcp_hub
    import mcp_store
    import oauth_mcp
    x = THEO_ID.get(ma) or {}
    if x.get("kieu") != "dang_nhap":
        raise LoiNoi("Công cụ này nối bằng cách khác.")
    co = [c for c in mcp_store.list_connections() if _khop(x, c) and not oauth_mcp.khoa_may_khac(c["id"])]
    c = next((c for c in co if c.get("auth") == "oauth" and not oauth_mcp.status(c["id"]).get("connected")), None) \
        or next((c for c in co if c.get("auth") == "oauth"), None)
    moi = not c
    if moi:
        cid, loi = mcp_store.add_connection(x.get("moi") or "custom", {"label": x["ten"], "transport": "http", "url": x["url"], "auth": "oauth"})
        if loi:
            raise LoiNoi(loi)
        mcp_store.update_connection(cid, {"enabled": False})       # bật khi đã có lượt đăng nhập, để lúc chờ không báo đỏ
    else:
        cid = c["id"]
    r = await oauth_mcp.start_auth(cid, quay_ve, after={"enable": True})
    if not r.get("ok"):
        if moi:
            oauth_mcp.forget(cid)
            connect_health.forget(cid)
            mcp_store.delete_connection(cid)
            mcp_hub.invalidate_cache()
        raise LoiNoi(f"{x['ten']} chưa mở được trang đăng nhập: " + str(r.get("error") or "không rõ lý do")[:300])
    return {"ok": True, "url": r["url"], "dan_link": bool(r.get("dan_link")), "id": cid}


def khoa_gemini(khoa: str) -> dict:
    """Cất khóa Gemini sau khi thử thật. Không đổi AI đang trả lời: việc đó ở trang Models hoặc Gắn AI cho VPS."""
    import re

    import httpx

    import config as cfgmod
    import main as M
    import tisa_gan_ai as G
    khoa = re.sub(r"\s+", "", str(khoa or "")).strip("\"'")
    if len(khoa) < 20 or not khoa.isascii():
        raise LoiNoi("Ô này cần khóa API, là một dòng chữ dài không dấu. Bấm Lấy khóa để tạo rồi dán vào.")
    try:
        with httpx.Client(timeout=httpx.Timeout(40, connect=15)) as c:
            r = c.get(G._dia_chi("gemini") + "/v1beta/models?pageSize=5", headers=G._dau_trang("gemini", khoa))
    except httpx.HTTPError as e:
        raise LoiNoi(f"Chưa gọi được Google ({type(e).__name__}). Đợi một phút rồi bấm lại.") from e
    if r.status_code != 200:
        raise LoiNoi(str(G._loi("gemini", r)))
    cfg = cfgmod.read_settings()
    m = cfg.setdefault("model", {})
    m["gemini_api_key"] = khoa
    M._routing_key_saved(m, "gemini_api_key", "")
    cfgmod.write_settings(cfg)
    G._bao_doi()
    return {"ok": True, "chu": "Google đã nhận khóa Gemini."}


def gan(app) -> None:
    from fastapi import Request
    from fastapi.responses import HTMLResponse, JSONResponse

    import web_security
    globals()["Request"] = Request

    async def than(request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    def tra(d: dict, ma: int = 200):
        return JSONResponse(d, status_code=ma, headers={"cache-control": "no-store"})

    async def lam(viec):
        try:
            return tra(await viec)
        except Exception as e:  # noqa: BLE001
            if type(e).__name__ in ("LoiNoi", "LoiYT"):        # câu viết cho người dùng
                return tra({"ok": False, "loi": str(e).replace("LOI: ", "")[:400]}, 400)
            print(f"[tisa_noi_cong_cu] {type(e).__name__}: {e}", file=sys.stderr)
            return tra({"ok": False, "loi": "Chưa làm được, bấm lại giúp em."}, 500)

    @app.get("/tisa-noi-cong-cu/")
    async def _trang():
        return HTMLResponse((ROOT / "dashboard" / "tisa-noi-cong-cu.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})

    @app.get("/tisa-noi-cong-cu/api/xem")
    async def _xem():
        return await lam(asyncio.to_thread(xem))

    @app.post("/tisa-noi-cong-cu/api/dang-nhap")
    async def _dn(request: Request):
        ve = web_security.external_base(request.url.scheme, request.url.netloc, request.headers.get("x-forwarded-proto", ""),
                                        request.headers.get("x-forwarded-host", "")) + "/connect/oauth/callback"
        return await lam(dang_nhap(str((await than(request)).get("id") or ""), ve))

    @app.post("/tisa-noi-cong-cu/api/gemini")
    async def _gemini(request: Request):
        return await lam(asyncio.to_thread(khoa_gemini, (await than(request)).get("khoa")))

    @app.post("/tisa-noi-cong-cu/api/youtube")
    async def _yt():
        import tisa_youtube

        def chay():
            if not tisa_youtube._client()[0]:
                raise LoiNoi("Kênh YouTube cần khóa Google trước. Bấm Nhờ Đạt để Đạt lấy khóa, sau đó quay lại đây đăng nhập.")
            return {"ok": True, "url": tisa_youtube.dang_nhap_bat_dau(tgian_cho=900)["url"], "dan_link": True}
        return await lam(asyncio.to_thread(chay))

    @app.post("/tisa-noi-cong-cu/api/youtube-dan")
    async def _yt_dan(request: Request):
        import tisa_youtube
        return await lam(asyncio.to_thread(tisa_youtube.dan_link, (await than(request)).get("link")))
