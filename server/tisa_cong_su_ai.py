"""tisa_cong_su_ai.py (V4.19) - tài khoản "Cộng sự AI" để cộng sự vào Trình dựng video bằng Trình duyệt TISA.

Vì sao: trang /tisa-video/ đòi đăng nhập TISA Agent. Cộng sự AI không được gõ mật khẩu, cũng không nên dùng chung phiên chủ
(toàn quyền). Chủ chọn (06/12/2026): một tài khoản nhân viên riêng, CHỈ có quyền Trình dựng video mức Dùng.

Cách làm:
  - Tài khoản nhân viên id "nv_congsuai" (tên đăng nhập cong-su-ai) tự tạo một lần, quyền {video: Dùng}, các menu khác Ẩn.
    Không có mật khẩu dùng được (băm của một chuỗi ngẫu nhiên bỏ đi) nên không ai đăng nhập tay vào /nv/ được.
  - Mọi giới hạn do cổng phân quyền nhân viên (tisa_phan_quyen.py) lo: khoá API, cài đặt, tài khoản, terminal... không vào được.
  - Trình duyệt TISA (trình duyệt riêng, KHÔNG phải Chrome của anh) mở trang /tisa-video của chính TISA Agent thì máy đặt cookie
    phiên nhân viên này vào trình duyệt đó. Cookie là phiên nhân viên thường (30 ngày), xoá/khoá tài khoản là hết hiệu lực ngay.
  - Thu hồi: Hệ thống > Tài khoản nhân viên > khoá hoặc xoá "Cộng sự AI". Đã xoá thì không tự tạo lại.
"""
import hashlib
import json
import os
import secrets
import threading
import time
import urllib.parse

ID = "nv_congsuai"
USER = "cong-su-ai"
TEN = "Cộng sự AI (Trình duyệt TISA)"
_khoa = threading.Lock()
_tok = {"v": ""}


def _nvm():
    import tisa_nhan_vien as nvm
    return nvm


def _co_dau():
    return _nvm().KHO / "cong-su-ai.json"


def la_trang_cong_su(url) -> bool:
    """Trang Trình dựng video trên CHÍNH TISA Agent (127.0.0.1/localhost đúng cổng TISA)."""
    try:
        u = urllib.parse.urlparse(str(url or ""))
    except ValueError:
        return False
    h = (u.hostname or "").lower()
    cong = str(u.port or (443 if u.scheme == "https" else 80))
    return h in ("127.0.0.1", "localhost") and cong == os.getenv("TISA_PORT", "7777") and (u.path or "/").startswith("/tisa-video")


def dam_bao_tai_khoan():
    """Tài khoản Cộng sự AI (dict), hoặc None nếu chủ đã xoá hay khoá."""
    nvm = _nvm()
    with _khoa:
        nv = nvm._tim(ID)
        if nv:
            return None if nv.get("khoa") else nv
        dau = _co_dau()
        if dau.is_file():                     # đã tạo trước đây rồi chủ xoá: tôn trọng, không tạo lại
            return None
        with nvm._khoa:
            ds = nvm._ds()
            if any(x.get("user") == USER for x in ds):
                return None
            salt = secrets.token_hex(16)
            nv = {"id": ID, "tao_luc": time.time(), "user": USER, "ten": TEN, "khoa": False, "salt": salt,
                  "hash": nvm._bam(secrets.token_urlsafe(32), salt),       # không ai biết mật khẩu: không đăng nhập tay được
                  "mo_hinh": "", "hoi_nhanh": False, "chuyen_gia": [], "chatbot": [], "gioi_han": 0}
            try:
                nv.update(_pq_lam_sach({"quyen": {"video": 2}, "luu_bo_nao": "khong"}))
            except Exception:  # noqa: BLE001
                nv.update(quyen={"video": 2}, luu_bo_nao="khong", gio="", het_han="", bo_nao_thu_muc=[], goi_y="")
            ds.append(nv)
            nvm._ghi(nvm.TEP_DS, {"ds": ds})
        dau.parent.mkdir(parents=True, exist_ok=True)
        dau.write_text(json.dumps({"tao_luc": time.time(), "id": ID}), encoding="utf-8")
        return nv


def _pq_lam_sach(d):
    import tisa_phan_quyen as pq
    return pq.lam_sach(d)


def token_phien() -> str:
    """Mã phiên nhân viên cho Trình duyệt TISA (giữ trong bộ nhớ tiến trình; phiên hết hạn hay bị thu hồi thì tạo mới)."""
    nv = dam_bao_tai_khoan()
    if not nv:
        return ""
    nvm = _nvm()
    t = _tok["v"]
    if t:
        x = nvm._doc(nvm.TEP_PHIEN, {}).get(hashlib.sha256(t.encode()).hexdigest())
        if x and x.get("nv") == ID and x.get("het", 0) > time.time() + 3600:
            return t
    _tok["v"] = nvm._tao_phien(ID)
    return _tok["v"]


def cookie_cdp(url) -> dict:
    """Cookie dạng Storage.setCookies của DevTools cho trang url, hoặc {} nếu không dùng được."""
    if not la_trang_cong_su(url):
        return {}
    tok = token_phien()
    if not tok:
        return {}
    h = urllib.parse.urlparse(url).hostname
    return {"name": _nvm().COOKIE, "value": tok, "domain": h, "path": "/", "httpOnly": True, "secure": False,
            "sameSite": "Lax", "expires": time.time() + 29 * 86400}


# ---------------------------------------------------------------- V4.19b: công cụ tisa_video_api cho cộng sự (không cần trình duyệt)
# Cộng sự hay dùng Playwright (hồ sơ dùng chung, hay bị tiến trình khác giữ) hoặc trang Cookies (trống) nên không vào được.
# Công cụ này gọi thẳng API của Trình dựng video / TISA Studio bằng phiên Cộng sự AI: không trình duyệt, không cookie,
# mã phiên không bao giờ ra tới AI. Cổng phân quyền nhân viên vẫn chặn mọi đường ngoài Trình dựng video.
import re as _re

_DUONG = _re.compile(r"^/tisa-video/api/[A-Za-z0-9_\-./%?=&,]*$")

MO_TA = ("Làm việc TRỰC TIẾP với Trình dựng video và TISA Studio của chính TISA Agent, KHÔNG cần trình duyệt, cookie hay đăng nhập "
         "(chạy bằng tài khoản Cộng sự AI, chỉ quyền dựng video). Dùng thay cho Playwright / tisa_login khi cần vào /tisa-video. "
         "method=GET|POST, duong=/tisa-video/api/..., than=JSON cho POST. Đường hay dùng: GET /tisa-video/api/du-an (danh sách dự án), "
         "GET /tisa-video/api/du-an/<id> (một dự án), POST /tisa-video/api/du-an {ten} (tạo), POST /tisa-video/api/du-an/<id> (lưu cả dự án), "
         "POST /tisa-video/api/du-an/<id>/ai-lam-giup (AI tự edit), muốn sửa timeline: GET dự án, sửa khối, rồi POST /tisa-video/api/du-an/<id> với cả dự án, POST /tisa-video/api/du-an/<id>/xuat (xuất), GET /tisa-video/api/du-an/<id>/xuat/<job> (tiến độ xuất), GET /tisa-video/api/du-an/<id>/viec/<viec> (tiến độ việc AI), "
         "GET /tisa-video/api/studio (dự án Studio), GET /tisa-video/api/studio/<id>, POST /tisa-video/api/studio/<id> (lưu dự án Studio), POST /tisa-video/api/studio/<id>/tao {viec: tat_ca|tham_chieu|anh|video|giong|dong_bo|bo_dong_bo|ghep, ids} (xem tiến độ bằng GET /tisa-video/api/studio/<id>). TẢI TỆP LÊN: POST /tisa-video/api/du-an/<id>/tai-len kèm tep=<đường dẫn tuyệt đối tệp trên máy> (video/ảnh/âm thanh), hoặc POST /tisa-video/api/studio/<id>/tai-len kèm tep và cho (tt:<mã>|anh:<cảnh>|video:<cảnh>|giong). KHÔNG chép tệp thẳng vào thư mục dự án và KHÔNG sửa du-an.json bằng tay: luôn đi qua công cụ này. QUY TẮC KHI ANH GIAO DỰNG TRONG TRÌNH DỰNG VIDEO: dự án trong Trình dựng video là bản DUY NHẤT. Dựng hết trong đó (lời đã nghe, khối chữ, graphic, B-roll, nhạc, SFX, zoom), KHÔNG dựng một bản riêng bằng Remotion/ffmpeg ở ngoài rồi giao bản đó. Video người nói kiểu Studio Remotion (graphic, phụ đề karaoke): dùng tisa_video_dung_studio, nó tự tạo dự án trong Trình dựng với mỗi graphic một lớp; sau đó chỉnh tiếp dự án đó bằng công cụ này. TỰ EDIT + TỰ XUẤT THÀNH PHẨM (không cần anh bấm gì): POST /tisa-video/api/du-an/<id>/xuat-tu-dong {cao: 1920|1280, chep_vao: <thư mục 07-thanh-pham của dự án>, ai_edit: {mau, mo_ta, cat, pd, zoom, sfx, ai} (bỏ ai_edit nếu đã edit xong, chỉ xuất; clip AI hội thoại nên cat=false)} rồi GET cùng đường đó mỗi 20-30 giây tới khi trang_thai=xong (có file, da_chep). Chỉ tự xuất khi anh đã giao làm trọn tới thành phẩm hoặc anh bảo xuất; vẫn gửi anh link dự án để anh xem lại. "
         "Gửi anh link mở dự án bằng đúng dòng LINK_CHO_ANH công cụ trả sẵn, dạng markdown [Mở dự án trong Trình dựng](/tisa-video/#da=<id>) (Studio: [Mở dự án trong Studio](/tisa-video/studio#sx=<id>)); giữ nguyên dạng bắt đầu bằng /, KHÔNG thêm http://127.0.0.1:7777, localhost hay tên miền: link tương đối mở đúng địa chỉ anh đang dùng (máy này, IP, tên miền, Cloudflare) nên không bị báo chưa đăng nhập. Trang 15 dạng video: [▶ Bấm xem 15 dạng video](/tisa-video/dang-video/). Việc tốn credit (ảnh, video Veo, B-roll AI): hỏi anh trước.")


# ---------------------------------------------------------------- V4.33: tự XUẤT video thành phẩm, không cần anh bấm nút Xuất
# Xuất cần trang Trình dựng vẽ lớp chữ/graphic (canvas). TISA Agent mở chính trang đó trong một Chrome chạy ẩn bằng phiên Cộng sự AI,
# bấm Xuất như người, chờ máy dựng xong, rồi (nếu được nhờ) chép video vào thư mục thành phẩm của dự án.
_xuat_tt: dict = {}


def _cong_trong() -> int:
    import socket
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


async def _ai_tu_edit(p, tt: dict, o: dict) -> None:
    """Bấm "AI làm giúp" trong trang Trình dựng như người: nghe lời, (cắt lặng), phụ đề, hook, tiêu đề, zoom, hiệu ứng âm; rồi lưu."""
    import asyncio
    tt["buoc"] = "AI đang tự edit: nghe lời, phụ đề, hook, zoom, hiệu ứng âm"
    for _ in range(90):
        await asyncio.sleep(1)
        r = await p.js("""(() => { if (document.querySelector('#meChay')) return 'mo'; const b = document.querySelector('#btnAi'); if (b) b.click();
            return document.querySelector('#meChay') ? 'mo' : 'cho'; })()""")
        if r == "mo":
            break
    else:
        raise RuntimeError("không mở được AI làm giúp (dự án chưa tải xong?)")
    await p.js("""((o) => { const q = s => document.querySelector(s);
        if (o.mau) { const r = q('input[name=meMau][value="' + o.mau + '"]'); if (r) r.checked = true; }
        for (const [id, k] of [['meCat', 'cat'], ['mePd', 'pd'], ['meZoom', 'zoom'], ['meSfx', 'sfx'], ['meAi', 'ai']]) { const c = q('#' + id); if (c && !c.disabled && k in o) c.checked = !!o[k]; }
        if (o.mo_ta) q('#meMoTa').value = o.mo_ta; q('#meChay').click(); })(%s)""" % json.dumps(o, ensure_ascii=False))
    het = time.time() + 20 * 60
    while time.time() < het:
        await asyncio.sleep(3)
        r = await p.js("""(() => { const q = s => document.querySelector(s); const b = q('#meChay');
            return {nut: b ? b.textContent : '', loi: (q('#meBuoc .loi') || {}).textContent || '', dang: [...document.querySelectorAll('#meBuoc .dang span')].map(e => e.textContent).join(', ')}; })()""") or {}
        if r.get("nut") == "Xem kết quả":
            break
        if r.get("nut") == "Thử lại" or (r.get("loi") and r.get("nut") != "Đang làm…"):
            raise RuntimeError("AI tự edit lỗi: " + (r.get("loi") or "không rõ")[:250])
        if r.get("dang"):
            tt["buoc"] = "AI đang tự edit: " + r["dang"]
    else:
        raise RuntimeError("AI tự edit quá 20 phút")
    tt["da_edit"] = True
    await p.js("""(() => { const d = document.querySelector('#meDong'); if (d) d.click();
        document.dispatchEvent(new KeyboardEvent('keydown', {key: 's', metaKey: true, ctrlKey: true, bubbles: true})); })()""")
    for _ in range(60):
        await asyncio.sleep(1)
        if str(await p.js("(document.querySelector('#ttLuu') || {}).textContent || ''") or "").startswith("Đã lưu"):
            return
    raise RuntimeError("đã edit xong nhưng chưa lưu được dự án")


async def _xuat_chay(da_id: str, cao: str, chep_vao: str, edit=None) -> None:
    import asyncio
    import shutil
    import subprocess
    import tempfile
    import urllib.request
    from pathlib import Path
    import tisa_browser as tb
    tt = _xuat_tt[da_id]
    proc, tam = None, Path(tempfile.mkdtemp(prefix="tisa-xuat-"))
    try:
        exe = tb.tim_chrome()
        if not exe:
            raise RuntimeError("máy chưa có Chrome/Edge để vẽ lớp chữ khi xuất")
        cong = _cong_trong()
        proc = subprocess.Popen([exe, "--headless=new", "--remote-debugging-port=%d" % cong, "--remote-debugging-address=127.0.0.1",
                                 "--user-data-dir=%s" % tam, "--no-first-run", "--no-default-browser-check", "--mute-audio", "--use-mock-keychain",
                                 "--window-size=1440,1000", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ws = ""
        for _ in range(60):
            await asyncio.sleep(0.5)
            try:
                ds = json.loads(urllib.request.urlopen("http://127.0.0.1:%d/json/list" % cong, timeout=2).read().decode())
                ws = next((x["webSocketDebuggerUrl"] for x in ds if x.get("type") == "page"), "")
                if ws:
                    break
            except Exception:  # noqa: BLE001
                pass
        if not ws:
            raise RuntimeError("Chrome chạy ẩn không lên")
        url = link_trang("da", da_id)
        ck = await asyncio.to_thread(cookie_cdp, url)
        if not ck:
            raise RuntimeError("tài khoản Cộng sự AI đang bị khoá")
        async with tb._Phien(ws) as p:
            await p.gui("Network.enable", {})
            await p.gui("Network.setCookie", ck)
            await p.gui("Page.navigate", {"url": url})
            tt["buoc"] = "Đang mở dự án trong Trình dựng"
            if edit:
                await _ai_tu_edit(p, tt, edit if isinstance(edit, dict) else {})
                tt["buoc"] = "Đang mở hộp Xuất"
            mo = False
            for _ in range(90):              # chờ dự án tải xong rồi mở hộp Xuất
                await asyncio.sleep(1)
                r = await p.js("""(() => { const b = document.querySelector('#btnXuat'); if (!b) return 'chua';
                    if (document.querySelector('#xChay')) return 'mo'; b.click(); return document.querySelector('#xChay') ? 'mo' : 'cho'; })()""")
                if r == "mo":
                    mo = True
                    break
            if not mo:
                raise RuntimeError("không mở được hộp Xuất (dự án trống hoặc chưa tải xong)")
            await p.js("""(() => { const r = document.querySelector('input[name=xCao][value="%s"]'); if (r) r.checked = true;
                const b = document.querySelector('#xChay'); if (b.disabled) return 'tat'; b.click(); return 'ok'; })()""" % ("1280" if str(cao) == "1280" else "1920"))
            het = time.time() + 45 * 60
            while time.time() < het:
                await asyncio.sleep(3)
                r = await p.js("""(() => { const q = s => document.querySelector(s); const v = q('#xTT video');
                    return {loi: (q('#xTT .loi') || q('#ffLoi') || {}).textContent || '', xong: v ? v.getAttribute('src') : '', chu: (q('#xChu') || {}).textContent || ''}; })()""") or {}
                if r.get("loi"):
                    raise RuntimeError(r["loi"][:300])
                if r.get("xong"):
                    ten = urllib.parse.unquote(r["xong"].split("/tai-ve/", 1)[1].split("?", 1)[0])
                    import tisa_video as TV
                    f = TV.thu_muc(da_id) / "xuat" / ten
                    tt.update(trang_thai="xong", file=str(f), buoc="Xong")
                    if chep_vao:
                        d = Path(chep_vao).expanduser().resolve()
                        nha = Path.home().resolve()
                        if nha in d.parents and not any(x.startswith(".") for x in d.relative_to(nha).parts):
                            d.mkdir(parents=True, exist_ok=True)
                            dich = d / ten
                            shutil.copy2(f, dich)
                            tt["da_chep"] = str(dich)
                        else:
                            tt["loi_chep"] = "chep_vao phải là thư mục trong thư mục nhà, không ẩn"
                    return
                tt["buoc"] = r.get("chu") or tt["buoc"]
            raise RuntimeError("xuất quá 45 phút")
    except Exception as e:  # noqa: BLE001
        tt.update(trang_thai="loi", loi=str(e)[:300])
    finally:
        if proc:
            proc.terminate()
            try:
                proc.wait(5)
            except Exception:  # noqa: BLE001
                proc.kill()
        import shutil as _sh
        _sh.rmtree(tam, ignore_errors=True)


async def xuat_tu_dong(method: str, da_id: str, than) -> str:
    import asyncio
    x = _xuat_tt.get(da_id)
    if method == "GET":
        if not x:
            return "Chưa có lượt tự xuất nào cho dự án %s. POST đường này để bắt đầu." % da_id
        return json.dumps({k: v for k, v in x.items() if k != "task"}, ensure_ascii=False)
    if x and x.get("trang_thai") == "dang":
        return "Đang xuất rồi (%s). GET /tisa-video/api/du-an/%s/xuat-tu-dong để xem tiến độ." % (x.get("buoc"), da_id)
    than = than if isinstance(than, dict) else {}
    x = {"trang_thai": "dang", "buoc": "Đang mở Chrome chạy ẩn", "bat_dau": time.strftime("%H:%M:%S")}
    _xuat_tt[da_id] = x
    ed = than.get("ai_edit")
    x["task"] = asyncio.create_task(_xuat_chay(da_id, str(than.get("cao") or "1920"), str(than.get("chep_vao") or ""),
                                               ed if isinstance(ed, dict) else ({} if ed else None)))
    return ("Đã bắt đầu tự xuất dự án %s (TISA Agent tự bấm Xuất trong Trình dựng chạy ẩn, anh không cần làm gì). "
            "Hỏi tiến độ: GET /tisa-video/api/du-an/%s/xuat-tu-dong (mỗi 20-30 giây). Xong sẽ có file (và da_chep nếu có chep_vao)." % (da_id, da_id))


def _tep_hop_le(tep):
    """Path của tệp được phép tải lên (video/ảnh/âm thanh, nằm trong thư mục nhà, ≤4 GB), hoặc chuỗi LOI."""
    from pathlib import Path
    try:
        f = Path(str(tep)).expanduser().resolve(strict=True)
    except (OSError, RuntimeError):
        return "LOI: không thấy tệp %s." % tep
    nha = Path.home().resolve()
    if not f.is_file() or nha not in f.parents:
        return "LOI: tệp phải là tệp thường nằm trong thư mục nhà của máy."
    if any(x.startswith(".") and x not in (".staging",) for x in f.relative_to(nha).parts[:-1]):
        return "LOI: không tải tệp trong thư mục ẩn."
    if f.suffix.lower() not in (".mp4", ".mov", ".m4v", ".webm", ".mkv", ".jpg", ".jpeg", ".png", ".webp", ".gif",
                                ".mp3", ".m4a", ".wav", ".aac", ".ogg", ".flac"):
        return "LOI: chỉ tải video, ảnh hoặc âm thanh."
    if f.stat().st_size > 4 * 1024 ** 3:
        return "LOI: tệp quá 4 GB."
    return f


def link_trang(loai: str, ma: str) -> str:
    """Link mở dự án cho anh. Luôn 127.0.0.1: anh đăng nhập ở đó, cookie đăng nhập không đi sang localhost."""
    goc = "http://127.0.0.1:%s/tisa-video/" % os.getenv("TISA_PORT", "7777")
    return goc + ("studio#sx=" if loai == "sx" else "#da=") + ma


def link_cho_anh(loai: str, ma: str) -> str:
    """Link gửi người dùng trong ô chat: tương đối (bắt đầu bằng /), bấm là mở đúng địa chỉ họ đang vào TISA Agent
    (127.0.0.1, IP trong mạng, tên miền riêng, Cloudflare) nên cookie đăng nhập luôn đi kèm. link_trang (có 127.0.0.1)
    chỉ dùng cho Chrome chạy ẩn trên chính máy này."""
    if loai == "sx":
        return "[Mở dự án trong Studio](/tisa-video/studio#sx=%s)" % ma
    return "[Mở dự án trong Trình dựng](/tisa-video/#da=%s)" % ma


def _link(method, duong, ma_http, t) -> str:
    if ma_http != 200:
        return ""
    m = _re.match(r"^/tisa-video/api/(du-an|studio)/([A-Za-z0-9-]+)", duong)
    if m and m.group(2) not in ("giong-mau",):
        loai, ma = ("sx" if m.group(1) == "studio" else "da"), m.group(2)
    elif method == "POST" and duong.rstrip("/") in ("/tisa-video/api/du-an", "/tisa-video/api/studio"):
        k = _re.search(r'"id"\s*:\s*"([A-Za-z0-9-]+)"', t)
        if not k:
            return ""
        loai, ma = ("sx" if duong.rstrip("/").endswith("studio") else "da"), k.group(1)
    else:
        return ""
    return ("LINK_CHO_ANH (gửi nguyên dòng markdown này, giữ dạng bắt đầu bằng /, KHÔNG thêm http://127.0.0.1:7777 hay tên miền): %s\n"
            % link_cho_anh(loai, ma))


async def goi_api(method: str, duong: str, than=None, tep=None, cho=None) -> str:
    import asyncio
    method = str(method or "GET").upper()
    duong = str(duong or "").strip()
    if method not in ("GET", "POST"):
        return "LOI: method chỉ GET hoặc POST."
    if not _DUONG.match(duong) or ".." in duong or "%2e" in duong.lower() or "%2f" in duong.lower():
        return "LOI: duong phải bắt đầu bằng /tisa-video/api/ (ví dụ /tisa-video/api/du-an)."
    if tep and not (method == "POST" and duong.endswith("/tai-len")):
        return "LOI: tep chỉ dùng với POST .../tai-len."
    if duong.endswith("/tai-len") and not tep:
        return "LOI: tải lên cần tep=<đường dẫn tuyệt đối của tệp trên máy>."
    f = None
    if tep:
        f = _tep_hop_le(tep)
        if isinstance(f, str):
            return f
    m_x = _re.match(r"^/tisa-video/api/du-an/([A-Za-z0-9-]+)/xuat-tu-dong/?$", duong)
    if m_x:
        return await xuat_tu_dong(method, m_x.group(1), than)
    tok = await asyncio.to_thread(token_phien)
    if not tok:
        return ("LOI: tài khoản Cộng sự AI đang bị khoá hoặc đã xoá (Hệ thống > Tài khoản, thẻ Tài khoản nhân viên). Nhờ anh mở khoá.")
    import httpx
    url = "http://127.0.0.1:%s%s" % (os.getenv("TISA_PORT", "7777"), duong)
    try:
        async with httpx.AsyncClient(timeout=300) as c:
            if f is not None:
                with open(f, "rb") as fh:
                    r = await c.post(url, cookies={_nvm().COOKIE: tok}, data={"cho": str(cho or "")} if cho else None,
                                     files={"tep": (f.name, fh)})
            else:
                r = await c.request(method, url, cookies={_nvm().COOKIE: tok}, json=(than if isinstance(than, (dict, list)) else {}) if method == "POST" else None)
    except Exception as e:  # noqa: BLE001
        return "LOI: không gọi được Trình dựng video: %s" % str(e)[:200]
    t = r.text
    if r.status_code == 403:
        return "BI_CHAN (403): đường này ngoài quyền Trình dựng video của Cộng sự AI. " + t[:400]
    return "HTTP %d\n%s" % (r.status_code, _link(method, duong, r.status_code, t) + t[:20000] + ("\n…(còn %d ký tự, gọi đường cụ thể hơn)" % (len(t) - 20000) if len(t) > 20000 else ""))


def dang_ky_hub(add, vault_root=None) -> None:
    async def _goi(args):
        a = args or {}
        return await goi_api(a.get("method") or "GET", a.get("duong") or "", a.get("than"), a.get("tep"), a.get("cho"))
    add("tisa_video_api", MO_TA,
        {"method": {"type": "string", "description": "GET hoặc POST"},
         "duong": {"type": "string", "description": "đường bắt đầu bằng /tisa-video/api/"},
         "than": {"type": "object", "description": "JSON gửi kèm khi POST"},
         "tep": {"type": "string", "description": "chỉ khi POST .../tai-len: đường dẫn tuyệt đối tệp video/ảnh/âm thanh trên máy"},
         "cho": {"type": "string", "description": "chỉ khi tải lên Studio: tt:<mã>|anh:<cảnh>|video:<cảnh>|giong"}},
        ["duong"], _goi, effect="write")
