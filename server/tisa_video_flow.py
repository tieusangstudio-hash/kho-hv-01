"""tisa_video_flow.py - TISA Studio tự làm clip trên Google Flow (labs.google/fx/tools/flow) bằng tài khoản Google của chính người dùng (V4.13).

Cách làm:
  1. Studio mở Flow trong Trình duyệt TISA (cửa sổ Chrome riêng của TISA Agent, hồ sơ bền, xem tisa_browser.py).
  2. Người dùng TỰ đăng nhập Google trong cửa sổ đó (một lần, phiên được giữ). TISA Agent không nhận mật khẩu.
  3. Với mỗi cảnh, AI nhìn trang Flow (danh sách nút, ô nhập), chọn MỘT thao tác, TISA Agent làm qua tisa_browser.thuc_hien
     (bấm, gõ, cuộn, chờ), lặp đến khi clip tạo xong rồi tải clip về đúng cảnh trong Studio.

Rào chắn (giữ nguyên của Trình duyệt TISA, AI không gỡ được):
  - Trang đăng nhập, ô mật khẩu, mã xác thực, CAPTCHA: DỪNG, báo người dùng tự làm trong cửa sổ Flow, làm xong mới chạy tiếp.
    Không vượt CAPTCHA, không cài extension, không đọc cookie.
  - Mua credit, nâng gói, thanh toán: không bấm, báo lỗi để người dùng tự quyết.
  - Bước bị Trình duyệt TISA xếp vào loại cần duyệt: hiện nút Duyệt trong Studio, người dùng bấm thì mới làm.
"""
from __future__ import annotations

import asyncio
import base64
import json
import os
import re
import urllib.parse
import time
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, List, Optional

FLOW_URL = os.getenv("TISA_FLOW_URL") or "https://labs.google/fx/tools/flow"     # biến môi trường chỉ để chạy thử với trang giả
SO_BUOC_TOI_DA = 60
CHO_TAO_TOI_DA = 12 * 60          # giây chờ Flow dựng một clip

# V4.33 (chủ báo 10/12/2026: "mở lên tab khác rồi không làm được"): Flow luôn làm trên MỘT trình duyệt riêng "Chrome Google Flow"
# (cửa sổ Chrome thật, hồ sơ riêng, KHÔNG chạy ẩn: Google không cho đăng nhập trong trình duyệt ẩn của khung ô chat).
# Anh đăng nhập Google một lần, hồ sơ giữ đăng nhập. Không phụ thuộc trình duyệt đang chọn ở ô chat.
# Ghi luồng "flow1" vào ~/.autovideo/chrome/luong.json để flow.py của skill tisa-tao-video-ai nối vào đúng cửa sổ này.
HS_FLOW = "flow"


def _ho_so_flow() -> str:
    import tisa_browser as tb
    d = tb._doc_hs()
    x = next((y for y in d["ds"] if y["id"] == HS_FLOW), None)
    if not x:
        dung = {int(y["cong"]) for y in d["ds"]}
        cong = next((c for c in range(tb.CONG_DAU + 4, tb.CONG_CUOI) if c not in dung and not tb._cong_mo(c)), 0)
        if not cong:
            raise RuntimeError("Hết cổng trống cho Chrome Google Flow.")
        x = {"id": HS_FLOW, "ten": "Chrome Google Flow", "cong": cong}
        d["ds"].append(x)
        tb._luu_hs(d)
    try:
        tep = Path.home() / ".autovideo" / "chrome" / "luong.json"
        ds = json.loads(tep.read_text(encoding="utf-8")) if tep.is_file() else {}
        moi = {"cong": int(x["cong"]), "ho_so": str(tb.HOSO / HS_FLOW)}
        if ds.get("flow1") != moi:
            ds["flow1"] = moi
            tep.parent.mkdir(parents=True, exist_ok=True)
            tep.write_text(json.dumps(ds, ensure_ascii=False, indent=1), encoding="utf-8")
    except Exception:  # noqa: BLE001
        pass
    tb._HS.set(HS_FLOW)
    tb._HS_RIENG.set(HS_FLOW)    # thao tác (thuc_hien) cũng ở lại cửa sổ Flow, không kéo về Chrome đã ghim
    return HS_FLOW

HE_FLOW = """Bạn là trợ lý thao tác trình duyệt, đang điều khiển Google Flow (labs.google/fx/tools/flow) bằng tài khoản Google CỦA CHÍNH người dùng, theo yêu cầu của họ.
Mục tiêu: tạo đúng MỘT clip video theo phiếu việc, đợi tạo xong, rồi tải clip về.

Mỗi lượt bạn nhận: phiếu việc, các thao tác đã làm (kèm kết quả), và ảnh chụp chữ của trang hiện tại (danh sách phần tử tương tác đánh số [n]).
Trả về DUY NHẤT một đối tượng JSON cho thao tác kế tiếp, không giải thích ngoài JSON:
  {"op":"click","id":n,"vi_sao":"..."}                 bấm phần tử [n]
  {"op":"type","id":n,"text":"...","vi_sao":"..."}     xoá ô [n] rồi gõ chữ (dùng cho ô prompt)
  {"op":"press","key":"Enter|Escape|Tab","vi_sao":"..."}
  {"op":"scroll","huong":"down|up","vi_sao":"..."}
  {"op":"upload_anh","vi_sao":"..."}                   đưa ảnh khung đầu vào ô chọn tệp đang mở trên trang (KHÔNG bấm nút mở hộp chọn tệp của máy)
  {"op":"wait","ms":1000-15000,"vi_sao":"..."}         chờ trang tải hoặc chờ Flow đang dựng clip
  {"op":"tai_clip","vi_sao":"..."}                     clip MỚI của phiếu này đã hiện và phát được: TISA Agent tự tải clip mới nhất trên trang
  {"op":"can_nguoi","ly_do":"..."}                     cần người dùng tự làm: đăng nhập Google, CAPTCHA, xác minh, chấp nhận điều khoản lần đầu
  {"op":"loi","ly_do":"..."}                           không làm tiếp được (hết credit, tài khoản không có quyền dùng Flow, lỗi lặp lại)

Cách làm trên Flow (giao diện có thể đổi, hãy đọc trang thật):
  - Chưa vào dự án: bấm "New project" / "Dự án mới".
  - Chọn chế độ: có ảnh khung đầu thì "Frames to Video" (Khung hình thành video), không có thì "Text to Video" (Văn bản thành video).
  - Khung hình (aspect ratio) và số kết quả mỗi lần (outputs per prompt) nằm trong phần cài đặt (biểu tượng bánh răng / Settings): chọn đúng khung, số kết quả = 1 nếu chỉnh được.
  - Ảnh khung đầu: bấm ô thêm khung đầu (dấu +, "First frame", "Khung đầu"), nếu hiện lựa chọn "Upload"/"Tải lên" thì dùng op upload_anh (TISA Agent đưa tệp vào ô chọn tệp),
    rồi xác nhận cắt ảnh nếu Flow hỏi ("Crop and save" / "Cắt và lưu").
  - Gõ prompt vào ô nhập prompt, rồi bấm nút tạo (mũi tên / "Create" / "Generate" / "Tạo").
  - Đang dựng (có % hoặc vòng quay): op wait 15000, lặp lại. Thường 1-4 phút.
  - Clip mới hiện ra (hết %, có ảnh xem trước mới ở đầu lưới): bấm MỞ clip đó (trang chi tiết của clip có nút Tải), rồi op tai_clip.
    KHÔNG tự bấm nút Tải/Download và KHÔNG chọn mục trong menu tải: TISA Agent tự tải bản gốc vào thư mục dự án (bấm tay sẽ bật hộp Lưu của máy).
  - Dòng "TÌNH TRẠNG" do TISA Agent tự đo trên trang: tin dòng này. ĐÃ BẤM TẠO = rồi thì TUYỆT ĐỐI không bấm tạo lần nữa
    (mỗi lần bấm tốn credit của người dùng), chỉ op wait; trừ khi trang báo rõ tạo thất bại.

Luật bắt buộc:
  - KHÔNG gõ mật khẩu, mã, số điện thoại. Thấy trang đăng nhập Google, CAPTCHA, "Verify it's you": op can_nguoi.
  - KHÔNG bấm mua credit, nâng cấp gói, thanh toán, đăng ký AI Pro/Ultra. Hết credit: op loi.
  - KHÔNG xoá dự án, clip cũ, không chia sẻ, không đăng công khai.
  - Chỉ dùng số [n] có trong lần nhìn trang mới nhất. Bấm sai thì op press Escape rồi thử cách khác. Đừng lặp một thao tác vô ích quá 3 lần."""


def _json_dau(text: str) -> dict:
    m = re.search(r"\{.*\}", str(text or ""), re.S)
    if not m:
        raise ValueError("AI không trả JSON")
    return json.loads(m.group(0))


class Viec:
    """Trạng thái một lượt làm clip (Studio đọc để hiện tiến độ, nút Duyệt, lời nhắc cần người dùng)."""

    def __init__(self) -> None:
        self.buoc = ""
        self.can_nguoi = ""          # lời nhắc người dùng tự làm trong cửa sổ Flow
        self.duyet = None            # {"id", "mo_ta"} khi Trình duyệt TISA cần người dùng bấm Duyệt
        self.huy = False
        self.nhat_ky: List[str] = []


async def _trang():
    import tisa_browser as tb
    _ho_so_flow()
    return await tb._trang_hien_tai()


async def _js(bieu_thuc: str, timeout: float = 30.0):
    import tisa_browser as tb
    t = await _trang()
    async with tb._Phien(t["webSocketDebuggerUrl"]) as p:
        return await p.js(bieu_thuc, timeout=timeout)


async def mo_flow() -> dict:
    """Mở (hoặc đưa lên trước) cửa sổ Trình duyệt TISA ở trang Flow."""
    import tisa_browser as tb
    r = await tb.mo_trinh_duyet(FLOW_URL, _ho_so_flow())
    if not r.get("ok"):
        raise RuntimeError(r.get("loi") or "Không mở được Trình duyệt TISA.")
    return r


async def trang_thai_flow() -> dict:
    """Trình duyệt đã mở chưa, đang ở Flow chưa, có vẻ đã đăng nhập chưa (đọc chữ trên trang, không đọc cookie)."""
    import tisa_browser as tb
    _ho_so_flow()
    if not await asyncio.to_thread(tb._cong_mo):
        return {"mo": False, "flow": False, "dang_nhap": False}
    try:
        t = await _trang()
    except Exception:  # noqa: BLE001
        return {"mo": True, "flow": False, "dang_nhap": False}
    url = str(t.get("url") or "")
    if "accounts.google.com" in url:
        return {"mo": True, "flow": False, "dang_nhap": False, "url": url}
    if not any(h in url for h in (urllib.parse.urlparse(FLOW_URL).netloc, "flow.google.com", "labs.google/fx")):   # V4.33: Flow chuyển sang flow.google.com
        return {"mo": True, "flow": False, "dang_nhap": False, "url": url}
    try:
        chu = str(await _js("document.body ? document.body.innerText.slice(0, 4000) : ''", 10) or "")
    except Exception:  # noqa: BLE001
        chu = ""
    chua = re.search(r"\b(Sign in|Đăng nhập|Get started|Bắt đầu)\b", chu) and not re.search(r"New project|Dự án mới|My projects|Dự án của tôi", chu)
    if "/project/" in url:      # V4.33: đang ở trong một dự án Flow là đã đăng nhập (trang dự án có chữ "Bắt đầu" nên bị đọc nhầm là chưa đăng nhập)
        chua = False
    return {"mo": True, "flow": True, "dang_nhap": not chua, "url": url}


async def _dat_thu_muc_tai(thu: Path) -> None:
    import tisa_browser as tb
    ws = await tb._ws_url_trinh_duyet()
    if not ws or ws.startswith("ngoai:"):
        return
    async with tb._Phien(ws) as p:
        await p.gui("Browser.setDownloadBehavior", {"behavior": "allow", "downloadPath": str(thu), "eventsEnabled": False})


async def _dua_anh_vao(anh: Path) -> str:
    """Đưa ảnh khung đầu vào ô chọn tệp (input type=file) đang có trên trang, không mở hộp chọn tệp của máy."""
    import tisa_browser as tb
    t = await _trang()
    async with tb._Phien(t["webSocketDebuggerUrl"]) as p:
        obj = await p.js("(() => { const ds = [...document.querySelectorAll('input[type=file]')]; return ds.length ? ds[ds.length - 1] : null; })()", tham_chieu=True)
        if not obj or not obj.get("objectId"):
            return "LOI: trang chưa có ô chọn tệp. Bấm ô thêm khung đầu / nút Upload trước (nếu nó mở hộp chọn tệp của máy thì bấm Escape và dùng upload_anh)."
        await p.gui("DOM.setFileInputFiles", {"files": [str(anh)], "objectId": obj["objectId"]})
    return "Đã đưa ảnh %s vào ô tải lên của Flow." % anh.name


_JS_DS_CLIP = """(() => [...document.querySelectorAll('video')].map(v => v.currentSrc || v.src || (v.querySelector('source') || {}).src || '').filter(Boolean))()"""
_JS_TAI = """(async (u) => { const r = await fetch(u, {credentials: 'include'}); if (!r.ok) throw new Error('HTTP ' + r.status);
  const b = await r.blob(); return await new Promise((ok, loi) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = loi; f.readAsDataURL(b); }); })"""


# V4.33: Flow mới vẽ clip bằng canvas (không còn thẻ <video>) và tải bằng blob + <a download>; Chrome có thể bật hộp "Lưu thành".
# Móc này bắt tệp ngay trong trang khi nút Tải được bấm, TISA Agent tự ghi vào thư mục dự án: không bao giờ có hộp Lưu, không rải tệp.
_JS_BAT_TAI = r"""(() => { if (window.__tisaBat) return 'co';
  window.__tisaBat = []; const M = new Map();
  const oc = URL.createObjectURL.bind(URL), orv = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (b) => { const u = oc(b); if (b instanceof Blob) M.set(u, b); return u; };
  URL.revokeObjectURL = (u) => { if (!window.__tisaBat.some(x => x.href === u)) { M.delete(u); orv(u); } };
  const giu = (a) => window.__tisaBat.push({href: a.href, ten: a.getAttribute('download') || '', blob: M.get(a.href) || null, luc: Date.now(), lay: false});
  const ac = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download')) { giu(this); return; } return ac.call(this); };
  document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[download]');
    if (a) { e.preventDefault(); e.stopPropagation(); giu(a); } }, true);
  return 'moi'; })()"""
_JS_BAT_DS = r"""(() => (window.__tisaBat || []).map((x, i) => ({i, ten: x.ten || '', lay: !!x.lay, kieu: (x.blob && x.blob.type) || ''})))()"""
_JS_BAT_LAY = r"""(async (i) => { const x = window.__tisaBat[i]; const b = x.blob || await (await fetch(x.href, {credentials: 'include'})).blob();
  const d = await new Promise((ok, loi) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = loi; f.readAsDataURL(b); });
  x.lay = true; x.blob = null; try { URL.revokeObjectURL(x.href); } catch (e) {} return d; })"""
_JS_NUT_TAI = r"""(() => { const ok = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const b = [...document.querySelectorAll('button,[role=button]')].filter(ok).find(b => /tải nội dung|tải xuống|download/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.innerText || '').trim().split('\n')[0]));
  if (!b) return ''; b.click(); return (b.getAttribute('aria-label') || b.innerText || '').slice(0, 60); })()"""
_JS_MENU_TAI = r"""(() => { const m = [...document.querySelectorAll('[role=menuitem],[role=menuitemradio],[role=option]')].filter(e => e.offsetParent);
  if (!m.length) return ''; const ten = m.map(e => e.innerText.replace(/\s+/g, ' ').trim());
  for (const re of [/gốc|original/i, /720p/i, /1080p/i]) { const k = ten.findIndex(t => re.test(t)); if (k >= 0) { m[k].click(); return ten[k]; } }
  return 'CHUA_CHON: ' + ten.join(' | '); })()"""
_NUT_TAI_RE = re.compile(r"tải nội dung|tải xuống|\bdownload\b", re.I)


async def _luu_bat(ra: Path, chi_video: bool = True) -> Optional[Path]:
    """Ghi tệp vừa bắt được trong trang Flow ra ra. Ảnh (không phải clip) thì bỏ qua khi chi_video."""
    for x in reversed(await _js(_JS_BAT_DS, 10) or []):
        if x["lay"]:
            continue
        d = await _js("(%s)(%d)" % (_JS_BAT_LAY, x["i"]), timeout=300)
        if not d or "," not in d:
            continue
        kieu = d[5:d.find(";")]
        if chi_video and not (kieu.startswith("video/") or str(x["ten"]).lower().endswith((".mp4", ".webm", ".mov"))):
            continue
        ra.write_bytes(base64.b64decode(d.split(",", 1)[1]))
        return ra
    return None


async def _tai_bang_nut(ra: Path) -> Path:
    """Đang mở trang chi tiết một clip: bấm nút Tải của Flow, chọn bản gốc, bắt tệp trong trang."""
    await _js(_JS_BAT_TAI, 10)
    if not await _js(_JS_NUT_TAI, 10):
        raise RuntimeError("Chưa thấy nút Tải. Bấm MỞ clip mới (trang chi tiết của clip có nút Tải) rồi dùng op tai_clip.")
    await asyncio.sleep(1.2)
    chon = str(await _js(_JS_MENU_TAI, 10) or "")
    if chon.startswith("CHUA_CHON"):
        raise RuntimeError("Menu tải không có bản gốc/720p/1080p: " + chon[11:200])
    het = time.time() + 180
    while time.time() < het:
        await asyncio.sleep(2)
        if any(not x["lay"] for x in (await _js(_JS_BAT_DS, 10) or [])):
            f = await _luu_bat(ra)
            if f:
                return f
            raise RuntimeError("Tệp vừa tải là ẢNH, không phải clip. Mở đúng clip video mới rồi op tai_clip.")
    raise RuntimeError("Đã bấm Tải nhưng 3 phút chưa nhận được tệp (Flow có thể đang xử lý). Thử op tai_clip lại.")


_LINK_GOOGLE = re.compile(r"^https://([a-z0-9-]+\.)*(google|googleusercontent|googleapis|gstatic|googlevideo)\.com/", re.I)
_GOC_FLOW = "{0.scheme}://{0.netloc}/".format(urllib.parse.urlparse(FLOW_URL))      # chính máy chủ Flow đang dùng
_NUT_TAO = re.compile(r"\b(create|generate)\b|\btạo\b|➜|→|arrow_forward", re.I)
_THAT_BAI = re.compile(r"fail|error|couldn.t|something went wrong|thất bại|không thể tạo|lỗi", re.I)
_JS_TIEN_DO = """(() => { const t = document.body ? document.body.innerText : ''; const m = t.match(/(\\d{1,3})\\s?%/g); return m ? m.slice(-3).join(', ') : ''; })()"""


def _ten_phan_tu(trang: str, so: Any) -> str:
    m = re.search(r"^\s*\[%s\]\s*(.*)$" % re.escape(str(so)), trang, re.M)
    return m.group(1)[:120] if m else ""


async def _tai_clip_moi(da_co: List[str], ra: Path) -> Path:
    if await _luu_bat(ra):                      # nút Tải đã được bấm: tệp nằm sẵn trong trang
        return ra
    ds = [u for u in (await _js(_JS_DS_CLIP) or []) if u not in da_co]
    if not ds:                                  # Flow mới: không có thẻ <video>, tải bằng nút Tải của chính Flow
        return await _tai_bang_nut(ra)
    u = ds[-1]
    if not (u.startswith("blob:") or _LINK_GOOGLE.match(u) or u.startswith(_GOC_FLOW)):
        raise RuntimeError("Link clip lạ, không tải: %s" % u[:80])
    xong = False
    if u.startswith("https://") and _LINK_GOOGLE.match(u):
        try:                    # link có chữ ký của Google tải thẳng được, không cần cookie
            import httpx
            with httpx.Client(timeout=300, follow_redirects=True) as c:
                r = c.get(u)
            if r.status_code == 200 and len(r.content) > 20000:
                ra.write_bytes(r.content)
                xong = True
        except Exception:  # noqa: BLE001
            xong = False
    if not xong:                # blob: hoặc link cần phiên: đọc ngay trong trang Flow
        du_lieu = await _js("(%s)(%s)" % (_JS_TAI, json.dumps(u)), timeout=180)
        if not du_lieu or "," not in du_lieu:
            raise RuntimeError("Không đọc được clip từ trang Flow.")
        ra.write_bytes(base64.b64decode(du_lieu.split(",", 1)[1]))
    if ra.stat().st_size < 20000:
        raise RuntimeError("Clip tải về quá nhỏ, có thể chưa dựng xong.")
    return ra


async def lam_clip(ask: Callable[..., Awaitable[str]], anh: Optional[Path], prompt: str, ti_le: str, ra: Path, viec: Viec,
                   bao: Callable[[str], None] = lambda s: None) -> Path:
    """Điều khiển Flow tạo một clip, trả đường dẫn clip đã tải về (ra)."""
    _ho_so_flow()
    import tisa_browser as tb
    tt = await trang_thai_flow()
    if not tt["mo"] or not tt["flow"]:
        await mo_flow()
        await asyncio.sleep(3)
    await _dat_thu_muc_tai(ra.parent)
    try:
        await _js(_JS_BAT_TAI, 10)
    except Exception:  # noqa: BLE001
        pass
    da_co = list(await _js(_JS_DS_CLIP) or [])
    phieu = ("PHIẾU VIỆC\n- Khung hình: %s (%s)\n- Chế độ: %s\n- Prompt (gõ nguyên văn):\n%s" %
             (ti_le, "dọc, Portrait" if ti_le == "9:16" else "ngang, Landscape", "Frames to Video, có ảnh khung đầu (dùng op upload_anh)" if anh else "Text to Video, không ảnh", prompt))
    lich_su: List[str] = []
    bat_dau = time.time()
    da_tao = 0.0                  # lúc bấm nút tạo (0 = chưa bấm)
    khung_re = re.compile(r"9\s*:\s*16|portrait|dọc" if ti_le == "9:16" else (r"1\s*:\s*1|square|vuông" if ti_le == "1:1" else r"16\s*:\s*9|landscape|ngang"), re.I)
    da_chon_khung, da_nhac_khung = False, False
    da_dua_anh = anh is None      # có ảnh thì phải đưa đúng ảnh của cảnh NÀY trước khi tạo
    da_go = False                 # phải gõ prompt của cảnh NÀY (ô prompt có thể còn chữ của cảnh trước)
    for buoc in range(SO_BUOC_TOI_DA):
        if viec.huy:
            raise RuntimeError("Đã dừng.")
        if time.time() - bat_dau > CHO_TAO_TOI_DA + 600:
            raise RuntimeError("Làm trên Flow quá lâu, dừng lại. Xem cửa sổ Flow rồi thử lại.")
        try:
            await _js(_JS_BAT_TAI, 10)          # trang có thể đã tải lại: cài lại móc bắt tải
        except Exception:  # noqa: BLE001
            pass
        try:
            trang = await tb.nhin(False)
        except Exception as e:  # noqa: BLE001
            trang = "Không đọc được trang: %s" % e
        try:
            moi = [u for u in (await _js(_JS_DS_CLIP) or []) if u not in da_co]
            tien = str(await _js(_JS_TIEN_DO, 10) or "")
        except Exception:  # noqa: BLE001
            moi, tien = [], ""
        if da_tao and moi:            # clip mới đã hiện sau khi bấm tạo: tự tải, không chờ AI
            bao("Clip đã dựng xong, đang tải về")
            try:
                return await _tai_clip_moi(da_co, ra)
            except RuntimeError as e:
                lich_su.append("- (TISA Agent tự tải clip: %s)" % e)
        tinh_trang = "TÌNH TRẠNG: ĐÃ BẤM TẠO = %s; clip mới trên trang = %d; tiến độ đọc được = %s" % (
            ("rồi, %d giây trước" % (time.time() - da_tao)) if da_tao else "chưa", len(moi), tien or "không thấy %")
        cau = phieu + "\n\n" + tinh_trang + "\n\nĐÃ LÀM (%d bước):\n%s\n\nTRANG HIỆN TẠI:\n%s" % (len(lich_su), "\n".join(lich_su[-14:]) or "(chưa)", trang[:7000])
        try:
            lenh = _json_dau(await asyncio.wait_for(ask(HE_FLOW, cau), timeout=150))
        except Exception as e:  # noqa: BLE001
            lich_su.append("- (AI trả sai định dạng: %s)" % str(e)[:80])
            continue
        op = str(lenh.get("op") or "").lower()
        vi_sao = str(lenh.get("vi_sao") or lenh.get("ly_do") or "")[:140]
        viec.buoc = "Bước %d: %s" % (buoc + 1, vi_sao or op)
        bao(viec.buoc)
        if op == "can_nguoi":
            kq = await _cho_nguoi(viec, vi_sao or "Làm bước cần anh trên cửa sổ Flow")
        elif op == "loi":
            raise RuntimeError("Flow: " + (vi_sao or "không làm tiếp được"))
        elif op == "tai_clip":
            try:
                return await _tai_clip_moi(da_co, ra)
            except RuntimeError as e:
                kq = "LOI: %s" % e
        elif op == "upload_anh":
            kq = await _dua_anh_vao(anh) if anh else "LOI: phiếu này không có ảnh khung đầu, dùng Text to Video."
            if kq.startswith("Đã đưa"):
                da_dua_anh = True
        elif op == "wait":
            await asyncio.sleep(min(max(int(lenh.get("ms") or 3000), 1000), 15000) / 1000)
            kq = "Đã chờ."
        elif op in ("click", "type", "press", "scroll"):
            a = {k: lenh[k] for k in ("id", "text", "key", "huong") if k in lenh}
            if op == "type":
                a["xoa"] = True
            ten_nut = _ten_phan_tu(trang, a.get("id")) if op == "click" else ""
            if op == "click" and _NUT_TAI_RE.search(ten_nut):      # AI định bấm nút Tải: TISA Agent tự tải đúng cách (không hộp Lưu)
                if da_tao:
                    try:
                        return await _tai_clip_moi(da_co, ra)
                    except RuntimeError as e:
                        kq = "LOI: %s" % e
                else:
                    kq = "LOI: chưa bấm tạo clip của phiếu này, chưa có gì để tải."
                lich_su.append("- click %s (nút Tải) → %s" % (a.get("id"), kq))
                viec.nhat_ky = lich_su[-30:]
                continue
            la_tao = op == "click" and bool(_NUT_TAO.search(ten_nut))
            if la_tao and not da_tao and not da_dua_anh:
                lich_su.append("- click %s → CHƯA BẤM: chưa đưa ảnh khung đầu của cảnh NÀY (khung đang thấy trên trang có thể là của cảnh trước). "
                               "Bấm vào ô khung đầu để thay/xoá, chọn Upload rồi dùng op upload_anh, xác nhận cắt ảnh, sau đó mới bấm tạo." % a.get("id"))
                viec.nhat_ky = lich_su[-30:]
                continue
            if la_tao and not da_tao and not da_go:
                lich_su.append("- click %s → CHƯA BẤM: chưa gõ prompt của cảnh NÀY (chữ đang có trong ô có thể là của cảnh trước). Dùng op type vào ô prompt rồi mới bấm tạo." % a.get("id"))
                viec.nhat_ky = lich_su[-30:]
                continue
            if la_tao and not da_tao and not da_chon_khung and not da_nhac_khung:     # nhắc một lần: Flow hay nhớ khung cũ 16:9
                da_nhac_khung = True
                lich_su.append("- click %s → CHƯA BẤM: chưa thấy chọn khung %s. Mở Settings (bánh răng) chọn khung %s và Outputs per prompt = 1 rồi mới bấm tạo." % (a.get("id"), ti_le, ti_le))
                viec.nhat_ky = lich_su[-30:]
                continue
            if la_tao and da_tao and not _THAT_BAI.search(trang):
                lich_su.append("- click %s → LOI: Đã bấm tạo rồi, Flow đang dựng. Không bấm lại (tốn credit), dùng op wait." % a.get("id"))
                viec.nhat_ky = lich_su[-30:]
                continue
            kq = await tb.thuc_hien(op, a)
            if op == "type" and kq.startswith("Đã gõ") and len(str(a.get("text") or "")) >= min(40, len(prompt)):
                da_go = True
            if la_tao and kq.startswith("Đã bấm"):
                da_tao = time.time()
            if op == "click" and khung_re.search(ten_nut) and kq.startswith("Đã bấm"):
                da_chon_khung = True
            if kq.startswith("CAN_DUYET"):
                kq = await _cho_duyet(viec, op, a, kq)
            elif kq.startswith("CAN_NGUOI_DUNG"):
                kq = await _cho_nguoi(viec, "Bước này cần anh/chị tự làm trên cửa sổ Flow (đăng nhập, mã xác thực hoặc CAPTCHA).")
            elif kq.startswith("BI_CHAN"):
                raise RuntimeError(kq)
        else:
            kq = "LOI: không biết thao tác %s" % op
        lich_su.append("- %s %s → %s" % (op, json.dumps({k: v for k, v in lenh.items() if k in ("id", "text", "key", "ms")}, ensure_ascii=False)[:160], str(kq)[:220]))
        viec.nhat_ky = lich_su[-30:]
    raise RuntimeError("AI chưa làm xong clip sau %d bước. Xem cửa sổ Flow rồi thử lại." % SO_BUOC_TOI_DA)


async def _cho_nguoi(viec: Viec, ly_do: str) -> str:
    """Báo người dùng tự làm trong cửa sổ Flow, chờ tới khi trang hết đăng nhập/CAPTCHA (tối đa 15 phút)."""
    import tisa_browser as tb
    viec.can_nguoi = ly_do
    try:
        await tb.len_truoc()
    except Exception:  # noqa: BLE001
        pass
    het = time.time() + 15 * 60
    while time.time() < het and not viec.huy:
        await asyncio.sleep(4)
        if viec.can_nguoi == "":           # người dùng bấm "Tôi làm xong rồi"
            return "Người dùng báo đã làm xong."
        tt = await trang_thai_flow()
        try:
            co_captcha = bool(await _js(tb._CAPTCHA_JS, 8))
        except Exception:  # noqa: BLE001
            co_captcha = False
        if tt.get("flow") and tt.get("dang_nhap") and not co_captcha:
            viec.can_nguoi = ""
            return "Người dùng đã làm xong, trang Flow sẵn sàng."
    viec.can_nguoi = ""
    if viec.huy:
        raise RuntimeError("Đã dừng.")
    raise RuntimeError("Chờ anh đăng nhập / xác minh quá 15 phút. Làm xong trên cửa sổ Flow rồi bấm tạo lại.")


async def _cho_duyet(viec: Viec, op: str, a: dict, kq: str) -> str:
    import tisa_browser as tb
    m = re.search(r'duyet_id="([0-9a-f]+)"', kq)
    if not m:
        return kq
    viec.duyet = {"id": m.group(1), "mo_ta": kq.split(". Anh phải")[0].replace("CAN_DUYET: ", "")[:200]}
    het = time.time() + 10 * 60
    try:
        while time.time() < het and not viec.huy:
            await asyncio.sleep(3)
            v = tb._duyet.get(m.group(1)) or {}
            if v.get("trang_thai") == "tu_choi":
                raise RuntimeError("Anh/chị đã từ chối bước này.")
            if v.get("trang_thai") == "dong_y":
                return await tb.thuc_hien(op, dict(a, duyet_id=m.group(1)))
    finally:
        viec.duyet = None
    raise RuntimeError("Chưa được duyệt sau 10 phút.")
