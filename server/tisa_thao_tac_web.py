"""Thao tác trình duyệt còn thiếu của AI (V6.28, chủ dặn 31/12/2026: "cho phép AI điều khiển được tất cả toàn bộ thao tác trên trình duyệt").

Trước bản này AI chỉ bấm một lần chuột trái, gõ, nhấn vài phím, cuộn lên xuống. Thêm ở đây: rê chuột, bấm đúp, chuột phải, kéo thả, phím tắt (Ctrl+A,
Shift+Tab...), cuộn ngang và cuộn trong một khung, tải tệp về, lưu trang thành PDF, phóng to thu nhỏ, đóng tab khác, trả lời hộp hỏi của trang
(alert, confirm, prompt), và đi theo cửa sổ con trang vừa mở (Đăng nhập bằng Google hay mở kiểu này).

Mọi thao tác vẫn đi qua `tisa_browser._chan_neu_can`: mật khẩu, mã xác thực, CAPTCHA, thanh toán, trang ngân hàng và ví luôn để người dùng tự làm, kể cả Toàn quyền.
"""
from __future__ import annotations

import asyncio
import re
import sys
import time
import urllib.parse
from pathlib import Path

OP_THEM = ("hover", "double_click", "right_click", "drag", "download", "luu_pdf", "zoom")


def _B():
    import tisa_browser
    return tisa_browser


# ---------------------------------------------------------------- phím và phím tắt
_MOD = {"ctrl": 2, "control": 2, "shift": 8, "alt": 1, "option": 1, "cmd": 4, "command": 4, "meta": 4, "win": 4}
_TEN_PHIM = {"enter": "Enter", "return": "Enter", "tab": "Tab", "esc": "Escape", "escape": "Escape", "backspace": "Backspace", "delete": "Delete", "del": "Delete",
             "up": "ArrowUp", "down": "ArrowDown", "left": "ArrowLeft", "right": "ArrowRight", "arrowup": "ArrowUp", "arrowdown": "ArrowDown", "arrowleft": "ArrowLeft",
             "arrowright": "ArrowRight", "pageup": "PageUp", "pagedown": "PageDown", "home": "Home", "end": "End", "space": "Space"}
# Mac: phím tắt soạn thảo chỉ chạy khi kèm tên lệnh (Chrome không tự dịch phím giả lập thành lệnh soạn thảo).
_LENH_MAC = {"a": "selectAll", "c": "copy", "x": "cut", "v": "paste", "z": "undo", "y": "redo", "b": "bold", "i": "italic", "u": "underline"}


def tach_phim(key: str) -> tuple:
    """"Ctrl+Shift+A" -> (mods, "a"). Ném ValueError khi không hiểu."""
    s = str(key or "").strip()
    if s in ("+", " "):
        return 0, "Space" if s == " " else "+"
    ph = [x.strip() for x in re.split(r"\s*\+\s*", s)]
    if s.endswith("+"):
        ph = [x for x in ph if x] + ["+"]
    mods = 0
    for m in ph[:-1]:
        if m.lower() not in _MOD:
            raise ValueError("không hiểu phím \"%s\"" % m)
        mods |= _MOD[m.lower()]
    k = ph[-1]
    k = _TEN_PHIM.get(k.lower(), k)
    if re.match(r"^f([1-9]|1[0-2])$", k, re.I):
        k = k.upper()
    elif len(k) != 1 and k not in _TEN_PHIM.values():
        raise ValueError("không hiểu phím \"%s\"" % k)
    if mods and len(k) == 1:
        k = k.lower()
    return mods, k


def doi_mods(mods: int, k: str, mac: bool | None = None) -> int:
    """Phím tắt theo đúng máy: Ctrl+A trên Mac là Cmd+A, Cmd+A trên Windows và Linux là Ctrl+A."""
    mac = sys.platform == "darwin" if mac is None else mac
    if mac and mods & 2 and k in _LENH_MAC:
        return (mods & ~2) | 4
    if not mac and mods & 4:
        return (mods & ~4) | 2
    return mods


def su_kien_phim(mods: int, k: str) -> list:
    """Các sự kiện bàn phím gửi cho Chrome để nhấn rồi nhả tổ hợp này."""
    B = _B()
    mods = doi_mods(mods, k)
    phim_tat = bool(mods & 7)
    if k in B._PHIM:
        ma, chu = B._PHIM[k]
        ten, code = (" ", "Space") if k == "Space" else (k, k)
    elif re.match(r"^F\d+$", k):
        ma, chu, ten, code = 111 + int(k[1:]), "", k, k
    else:
        ma = ord(k.upper()) if k.isalnum() and k.isascii() else 0
        ten, chu = (k.upper(), k.upper()) if mods & 8 else (k, k)
        code = ("Key" + k.upper()) if k.isalpha() and k.isascii() else (("Digit" + k) if k.isdigit() else "")
    if phim_tat:
        chu = ""
    ra, giu = [], 0
    for bit, t, c, v in ((2, "Control", "ControlLeft", 17), (1, "Alt", "AltLeft", 18), (4, "Meta", "MetaLeft", 91), (8, "Shift", "ShiftLeft", 16)):
        if mods & bit:
            giu |= bit
            ra.append({"type": "rawKeyDown", "key": t, "code": c, "windowsVirtualKeyCode": v, "modifiers": giu})
    xuong = {"type": "keyDown" if chu else "rawKeyDown", "key": ten, "code": code, "windowsVirtualKeyCode": ma, "modifiers": mods}
    if chu:
        xuong.update(text=chu, unmodifiedText=chu)
    if sys.platform == "darwin" and mods & 4 and k in _LENH_MAC:
        xuong["commands"] = ["redo" if (k == "z" and mods & 8) else _LENH_MAC[k]]
    ra.append(xuong)
    ra.append({"type": "keyUp", "key": ten, "code": code, "windowsVirtualKeyCode": ma, "modifiers": mods})
    for bit, t, c, v in ((8, "Shift", "ShiftLeft", 16), (4, "Meta", "MetaLeft", 91), (1, "Alt", "AltLeft", 18), (2, "Control", "ControlLeft", 17)):
        if mods & bit:
            giu &= ~bit
            ra.append({"type": "keyUp", "key": t, "code": c, "windowsVirtualKeyCode": v, "modifiers": giu})
    return ra


# ---------------------------------------------------------------- hộp hỏi của trang (alert, confirm, prompt)
class HopHoi:
    """Trong lúc AI bấm hoặc nhấn phím mà trang bật hộp hỏi: hộp đó chặn cả tab, mọi lệnh sau treo 20 giây rồi báo lỗi. Ở đây trả lời ngay và kể lại cho AI.
    Thông báo thì đóng. Câu hỏi có / không, hộp đòi gõ chữ: mặc định bấm Hủy rồi đọc lại câu hỏi cho AI; AI muốn đồng ý thì gọi lại đúng lệnh kèm hop_thoai=dong_y."""

    def __init__(self, p, a: dict, nc: dict, op: str, duyet_id: str = "", da_duyet: bool = False):
        self.p, self.a, self.nc, self.op, self.duyet_id, self.da_duyet = p, a, nc, op, duyet_id, da_duyet
        self.dong_y = str(a.get("hop_thoai") or "").strip().lower() in ("dong_y", "đồng ý", "dong y", "ok", "yes", "true", "co", "có")
        self.cau: list = []
        self.viec: set = set()

    async def bat(self):
        self.p.nghe_su_kien(self._nghe)
        try:
            await self.p.gui("Page.enable", {}, timeout=6)
        except RuntimeError:
            pass
        return self

    def _nghe(self, me, pr):
        if me == "Page.javascriptDialogOpening":
            t = asyncio.get_running_loop().create_task(self._tra_loi(pr))
            self.viec.add(t)
            t.add_done_callback(self.viec.discard)

    async def _tra_loi(self, pr: dict):
        B = _B()
        kieu, chu = str(pr.get("type") or ""), B._che(str(pr.get("message") or "").strip())[:300]
        lenh = {"accept": True}
        if kieu == "alert":
            self.cau.append("Trang báo: \"%s\" (em đã đóng hộp báo)." % chu)
        elif kieu == "beforeunload":
            self.cau.append("Trang hỏi rời đi khi còn nội dung chưa lưu, em đã đồng ý rời.")
        else:
            nc = dict(self.nc, ten=chu, nhan="", gui="", tag="input" if kieu == "prompt" else "", kieu="", ac="", captcha=False)
            loai = B.phan_loai(nc)[0]
            chan = ""
            if not self.dong_y:
                chan = ("HOP_THOAI: trang hỏi \"%s\". Em bấm HỦY, việc CHƯA làm. Đúng ý anh thì gọi lại đúng lệnh vừa rồi kèm hop_thoai=dong_y%s."
                        % (chu, " text=\"chữ cần điền\"" if kieu == "prompt" else ""))
            elif loai in ("tien", "bi_mat", "chan") or (loai == "can_duyet" and not self.da_duyet):
                chan = B._chan_neu_can(self.op, nc, self.duyet_id) or ""
            lenh = {"accept": not chan}
            if kieu == "prompt" and not chan:
                lenh["promptText"] = str(self.a.get("text") if self.a.get("text") is not None else (pr.get("defaultPrompt") or ""))
            cau = chan or "Trang hỏi \"%s\", em đã bấm Đồng ý." % chu
            if cau not in self.cau:
                self.cau.append(cau)
            B._ghi_nk({"op": "hop_thoai", "ket_qua": "đồng ý" if not chan else "hủy", "mo_ta": chu[:120], "host": nc.get("host", "")})
        try:
            await self.p.gui("Page.handleJavaScriptDialog", lenh, timeout=5)
        except Exception:  # noqa: BLE001 - anh vừa trả lời hộp đó trong khung
            pass

    def bao(self) -> str:
        return (" " + " ".join(self.cau)) if self.cau else ""


# ---------------------------------------------------------------- cửa sổ con trang vừa mở
async def tab_con_moi(tid: str, chat=None, cho: float = 0.0) -> dict:
    """Trang ở tab `tid` vừa mở thêm cửa sổ hoặc tab (liên kết mở tab mới, Đăng nhập bằng Google...): nhận tab đó cho đúng ô chat, trả {id, title, url}, rỗng nếu không có.
    Trước đây tab đó không thuộc ô chat nào nên AI lẫn khung đều không thấy, anh bấm Đăng nhập bằng Google mà khung đứng im."""
    B = _B()
    chat = B.chat_hien_tai() if chat is None else chat
    het = time.time() + cho
    while True:
        try:
            async with B._Phien(await B._ws_url_trinh_duyet()) as b:
                ds = (await b.gui("Target.getTargets", {}, timeout=5)).get("targetInfos") or []
        except Exception:  # noqa: BLE001
            return {}
        with B._khoa:
            da = {x for v in B._tab_chat.values() for x in (v.get("tabs") or [])} | set(B._tab_cha)
        moi = [x for x in ds if x.get("type") == "page" and x.get("openerId") == tid and x["targetId"] not in da and not B.la_bang_tisa(x.get("url"))]
        if moi:
            x = moi[-1]
            with B._khoa:
                for y in moi:
                    B._tab_cha[y["targetId"]] = tid
                hs = B._tt.setdefault("tab_ho_so", {})
                if tid in hs:                # Chrome của anh: cửa sổ con ở cùng hồ sơ với trang mở nó
                    hs[x["targetId"]] = hs[tid]
                if tid in (B._tt.get("tab_xac_nhan") or set()):
                    B._tt["tab_xac_nhan"].add(x["targetId"])
            B._dat_tab(x["targetId"], chat)
            for _ in range(10):             # danh sách tab của Chrome cập nhật chậm hơn một nhịp
                if any(t["id"] == x["targetId"] for t in await asyncio.to_thread(B._trang_dang_co)):
                    break
                await asyncio.sleep(0.2)
            return {"id": x["targetId"], "title": str(x.get("title") or "")[:70], "url": str(x.get("url") or "")}
        if time.time() >= het:
            return {}
        await asyncio.sleep(0.4)


async def bao_tab_con(t: dict) -> str:
    x = await tab_con_moi(str(t.get("id") or ""))
    if not x:
        return ""
    return " Trang mở thêm một tab mới (%s), em đang làm ở tab mới đó; quay lại tab cũ bằng op=switch_tab tab=%s." % (
        urllib.parse.urlparse(x["url"]).netloc or "đang tải", str(t.get("id") or "")[:8])


# ---------------------------------------------------------------- một điểm trên trang: theo số [n] hoặc theo tọa độ
async def _diem(p, a: dict, t: dict, khoa_id: str = "id", kx: str = "x", ky: str = "y") -> dict:
    B = _B()
    i = int(a.get(khoa_id) or 0)
    if i > 0:
        nc = await B._ngu_canh_phan_tu(p, i)
        return dict(nc or {}, so=i)
    if a.get(kx) is None or a.get(ky) is None:
        return {"loi": "thiếu %s (số trong ngoặc vuông của op=look, op=tim) hoặc tọa độ %s, %s." % (khoa_id, kx, ky)}
    x, y = int(a[kx]), int(a[ky])
    ten = await p.js("""(() => { let e = document.elementFromPoint(%d, %d); for (let k = 0; k < 4 && e && !(e.getAttribute('aria-label') || (e.innerText || '').trim()); k++) e = e.parentElement;
        return e ? String(e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 100) : ''; })()""" % (x, y), timeout=5)
    return {"x": x, "y": y, "tag": "", "ten": ten or "", "host": urllib.parse.urlparse(t.get("url", "")).netloc, "url": t.get("url", ""), "tieu_de": t.get("title", ""),
            "captcha": bool(await p.js(B._CAPTCHA_JS, timeout=5)), "so": 0}


def _ten(nc: dict) -> str:
    return str(nc.get("nhan_o") or nc.get("ten") or "").strip()[:80] or ("%d,%d" % (nc.get("x") or 0, nc.get("y") or 0))


async def lam(op: str, a: dict, p, t: dict) -> str:
    """Một trong các op của OP_THEM."""
    B = _B()
    duyet_id = str(a.get("duyet_id") or "")
    if op == "luu_pdf":
        return await _luu_pdf(a, p, t)
    if op == "zoom":
        pt = min(max(int(a.get("phan_tram") or 100), 25), 300)
        await p.js("document.documentElement.style.zoom = '%s'" % ("" if pt == 100 else str(pt / 100)), timeout=5)
        return "Đã để trang ở cỡ %d%%. Gọi look để xem." % pt
    if op == "drag":
        return await _keo(a, p, t, duyet_id)
    nc = await _diem(p, a, t)
    if nc.get("loi"):
        return "LOI: " + nc["loi"]
    if op == "hover":
        if B.phan_loai({"host": nc.get("host"), "url": nc.get("url")})[0] == "chan":
            return B._chan_neu_can("hover", {"host": nc.get("host"), "url": nc.get("url")}, "") or ""
        await _re(p, nc["x"], nc["y"], "rê chuột: " + _ten(nc)[:40])
        await asyncio.sleep(0.7)
        B._ghi_nk({"op": "hover", "ket_qua": "ok", "ten": _ten(nc), "host": nc.get("host", "")})
        return "Đã rê chuột lên \"%s\" và để yên ở đó. Menu hay chú thích vừa hiện thì đọc bằng op=tim hoặc op=look rồi bấm tiếp." % _ten(nc)
    if a.get("_ai") and nc["so"]:
        tc = B._tu_choi_bam(nc, nc["so"])
        if tc:
            return tc
    if op == "download":
        return await _tai(a, p, t, nc, duyet_id)
    kq = B._chan_neu_can("click", nc, duyet_id)
    if kq:
        return kq
    hop = await HopHoi(p, a, nc, "click", duyet_id, B.phan_loai(nc)[0] == "can_duyet").bat()
    phai = op == "right_click"
    await B._chuot(p, nc["x"], nc["y"], ("chuột phải: " if phai else "bấm đúp: ") + _ten(nc)[:40], nut="right" if phai else "left", lan=1 if phai else 2, so=nc["so"])
    await B._doi_tai(p, 5)
    B._ghi_nk({"op": op, "ket_qua": "ok", "ten": _ten(nc), "host": nc.get("host", "")})
    sau = await B._sau_thao_tac(p, nc.get("url", ""), nc.get("tieu_de", ""))
    return "Đã %s \"%s\"." % ("bấm chuột phải vào" if phai else "bấm đúp", _ten(nc)) + hop.bao() + await bao_tab_con(t) + sau


async def _re(p, x: int, y: int, nhan: str) -> None:
    B = _B()
    try:
        await p.js("(%s)(%d,%d,%s)" % (B._JS_CON_TRO, x, y, B.json.dumps(("[%s] %s" % (B._ten_hs(), nhan))[:70], ensure_ascii=False)), timeout=5)
    except RuntimeError:
        pass
    for dx in (-14, -5, 0):          # đi vào từ bên cạnh: nhiều menu chỉ mở khi thấy chuột di chuyển
        await p.gui("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": max(x + dx, 0), "y": y})
        await asyncio.sleep(0.06)


# ---------------------------------------------------------------- kéo thả
async def _keo(a: dict, p, t: dict, duyet_id: str) -> str:
    B = _B()
    den = None
    if int(a.get("den_id") or 0) > 0 or a.get("den_x") is not None:
        den = await _diem(p, a, t, "den_id", "den_x", "den_y")
        if den.get("loi"):
            return "LOI: chỗ thả: " + den["loi"]
    nc = await _diem(p, a, t)
    if nc.get("loi"):
        return "LOI: chỗ kéo: " + nc["loi"]
    x, y = nc["x"], nc["y"]
    if den is None:
        if a.get("dx") is None and a.get("dy") is None:
            return "LOI: thiếu chỗ thả: den_id=<số>, hoặc den_x den_y, hoặc dx dy (kéo đi bao nhiêu điểm)."
        den = {"x": x + int(a.get("dx") or 0), "y": y + int(a.get("dy") or 0), "ten": "", "so": 0}
    elif nc["so"] and den["so"]:
        # Tới chỗ kéo làm trang cuộn, tọa độ chỗ thả lấy lúc trước có thể đã đổi: đo lại cả hai mà không cuộn thêm.
        d = await p.js("""(() => { const m = (window.__tisa && window.__tisa.marks) || []; return [m[%d - 1], m[%d - 1]].map(e => { if (!e || !e.isConnected) return null;
            const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2), r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth]; }); })()"""
                       % (nc["so"], den["so"]), timeout=5) or [None, None]
        if not d[0] or not d[1]:
            return "LOI: trang vừa vẽ lại, số cũ không còn. Gọi op=look để lấy số mới."
        if not d[1][2] or not d[0][2]:
            return "LOI: chỗ kéo và chỗ thả cách nhau hơn một màn hình nên không kéo một lần được. Thu nhỏ trang bằng op=zoom phan_tram=50 rồi look lại, hoặc kéo tới chỗ gần hơn trước."
        x, y, den["x"], den["y"] = d[0][0], d[0][1], d[1][0], d[1][1]
    chung = dict(nc, ten="%s %s" % (nc.get("ten") or "", den.get("ten") or ""), gui="", nhan="", tag="")
    kq = B._chan_neu_can("click", chung, duyet_id)
    if kq:
        return kq
    giu: dict = {}
    hop = HopHoi(p, a, nc, "click", duyet_id, True)

    def nghe(me, pr):
        if me == "Input.dragIntercepted":
            giu["du_lieu"] = pr.get("data")
        else:
            hop._nghe(me, pr)

    p.nghe_su_kien(nghe)
    for me, pr in (("Page.enable", {}), ("Input.setInterceptDrags", {"enabled": True})):
        try:
            await p.gui(me, pr, timeout=5)
        except RuntimeError:
            pass
    try:
        await _re(p, x, y, "kéo: " + _ten(nc)[:40])
        await p.gui("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y, "button": "left", "buttons": 1, "clickCount": 1})
        await asyncio.sleep(0.15)
        n = 12
        vao = False

        async def tha(loai, mx, my):
            """Tin "bắt đầu kéo" có khi tới trễ một nhịp so với lệnh rê chuột: lần nào cũng phải đưa vào (dragEnter) trước rồi mới rê, thả."""
            nonlocal vao
            if not vao:
                vao = True
                await p.gui("Input.dispatchDragEvent", {"type": "dragEnter", "x": mx, "y": my, "data": giu["du_lieu"]})
            await p.gui("Input.dispatchDragEvent", {"type": loai, "x": mx, "y": my, "data": giu["du_lieu"]})

        for k in range(1, n + 1):
            mx, my = round(x + (den["x"] - x) * k / n), round(y + (den["y"] - y) * k / n)
            if not giu.get("du_lieu"):
                await p.gui("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": mx, "y": my, "button": "left", "buttons": 1})
            if giu.get("du_lieu"):
                await tha("dragOver", mx, my)
            await asyncio.sleep(0.04)
        await asyncio.sleep(0.2)
        if giu.get("du_lieu"):
            await tha("dragOver", den["x"], den["y"])
            await tha("drop", den["x"], den["y"])
        await p.gui("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": den["x"], "y": den["y"], "button": "left", "clickCount": 1})
    finally:
        try:
            await p.gui("Input.setInterceptDrags", {"enabled": False}, timeout=5)
        except Exception:  # noqa: BLE001
            pass
    await B._doi_tai(p, 5)
    B._ghi_nk({"op": "drag", "ket_qua": "ok", "ten": _ten(nc), "host": nc.get("host", "")})
    return "Đã kéo \"%s\" thả vào \"%s\"." % (_ten(nc), _ten(den)) + hop.bao() + " Gọi look để kiểm tra trang đã nhận chưa."


# ---------------------------------------------------------------- tải tệp về, lưu PDF
def _goc_tai() -> Path:
    B = _B()
    return (Path.home() / "Downloads") if B._ngoai() else B.THU_MUC_TAI


def _ds_tep(goc: Path) -> dict:
    try:
        return {f.name: (f.stat().st_mtime, f.stat().st_size) for f in goc.iterdir() if f.is_file() and not f.name.startswith(".")}
    except OSError:
        return {}


def _co(n: int) -> str:
    return "%.1f MB" % (n / 1048576) if n >= 1048576 else "%d KB" % max(1, round(n / 1024))


async def _tai(a: dict, p, t: dict, nc: dict, duyet_id: str) -> str:
    """Bấm nút hoặc liên kết tải xuống rồi chờ tệp về hẳn, trả đường dẫn thật để dùng tiếp."""
    B = _B()
    kq = B._chan_neu_can("click", nc, duyet_id)
    if kq:
        return kq
    goc = _goc_tai()
    goc.mkdir(parents=True, exist_ok=True)
    truoc = await asyncio.to_thread(_ds_tep, goc)
    hop = await HopHoi(p, a, nc, "click", duyet_id, B.phan_loai(nc)[0] == "can_duyet").bat()
    await B._chuot(p, nc["x"], nc["y"], "tải về: " + _ten(nc)[:40], so=nc["so"])
    cho = min(max(int(a.get("giay") or 90), 10), 600)
    t0, dang = time.time(), False
    while time.time() - t0 < cho:
        await asyncio.sleep(0.7)
        with B._khoa:
            if B._tt["dung"]:
                return "DA_DUNG: Anh đã bấm Dừng ngay."
        nay = await asyncio.to_thread(_ds_tep, goc)
        moi = [k for k, v in nay.items() if truoc.get(k) != v]
        dang = any(k.endswith((".crdownload", ".tmp")) for k in moi)
        xong = [k for k in moi if not k.endswith((".crdownload", ".tmp")) and nay[k][1] > 0]
        if xong and not dang:
            await asyncio.sleep(0.6)
            cuoi = await asyncio.to_thread(_ds_tep, goc)
            if all(cuoi.get(k) == nay[k] for k in xong):
                B._ghi_nk({"op": "download", "ket_qua": "ok", "ten": ", ".join(xong)[:100], "host": nc.get("host", "")})
                return "Đã tải về: " + "; ".join("%s (%s)" % (goc / k, _co(nay[k][1])) for k in xong[:5]) + "." + hop.bao()
        if not moi and time.time() - t0 > 20:
            break
    if dang:
        return "Tệp đang tải dở ở %s sau %d giây. Gọi lại op=download_xem để xem đã xong chưa." % (goc, cho)
    sau = await B._sau_thao_tac(p, nc.get("url", ""), nc.get("tieu_de", ""))
    B._ghi_nk({"op": "download", "ket_qua": "không thấy tệp", "ten": _ten(nc), "host": nc.get("host", "")})
    return "LOI: đã bấm \"%s\" nhưng chưa có tệp nào về %s." % (_ten(nc), goc) + hop.bao() + await bao_tab_con(t) + sau


def xem_tai() -> str:
    goc = _goc_tai()
    ds = sorted(_ds_tep(goc).items(), key=lambda x: -x[1][0])[:12]
    if not ds:
        return "Chưa có tệp nào trong %s." % goc
    return "Tệp tải về ở %s (mới nhất trước):\n" % goc + "\n".join("%s | %s | %s%s" % (
        k, _co(v[1]), time.strftime("%H:%M %d/%m", time.localtime(v[0])), " | ĐANG TẢI" if k.endswith((".crdownload", ".tmp")) else "") for k, v in ds)


async def _luu_pdf(a: dict, p, t: dict) -> str:
    B = _B()
    if B.phan_loai({"host": urllib.parse.urlparse(t.get("url", "")).netloc, "url": t.get("url", "")})[0] == "chan":
        return "BI_CHAN: trang ngân hàng, ví, cổng thanh toán hoặc sàn coin: anh tự làm."
    r = await p.gui("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True}, timeout=60)
    ten = re.sub(r"[\\/:*?\"<>|\x00-\x1f]+", " ", str(a.get("ten") or t.get("title") or "trang")).strip()[:80] or "trang"
    B.THU_MUC_TAI.mkdir(parents=True, exist_ok=True)
    f = B.THU_MUC_TAI / ("%s %s.pdf" % (ten[:-4] if ten.lower().endswith(".pdf") else ten, time.strftime("%H%M%S")))
    f.write_bytes(B.base64.b64decode(r.get("data") or ""))
    B._ghi_nk({"op": "luu_pdf", "ket_qua": "ok", "ten": f.name, "host": urllib.parse.urlparse(t.get("url", "")).netloc})
    return "Đã lưu trang thành PDF: %s (%s)." % (f, _co(f.stat().st_size))


# ---------------------------------------------------------------- cuộn
_JS_CUON = r"""((i, huong, px) => { const m = (window.__tisa && window.__tisa.marks) || []; let e = i > 0 ? m[i - 1] : null;
  if (i > 0 && (!e || !e.isConnected)) return {loi: 'Số ' + i + ' không còn trên trang. Gọi op=look để lấy số mới.'};
  const ngang = huong === 'left' || huong === 'right';
  const cuon = n => { const s = getComputedStyle(n); return ngang ? (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(s.overflowX)) : (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(s.overflowY)); };
  let k = e || document.elementFromPoint(innerWidth / 2, innerHeight / 2); while (k && k !== document.body && k !== document.documentElement && !cuon(k)) k = k.parentElement;
  const goc = document.scrollingElement || document.documentElement;
  if (!k || k === document.body || k === document.documentElement || (!e && goc.scrollHeight > goc.clientHeight + 40 && !ngang)) k = goc;
  const cu = ngang ? k.scrollLeft : k.scrollTop, het = ngang ? k.scrollWidth - k.clientWidth : k.scrollHeight - k.clientHeight;
  const toi = huong === 'top' ? 0 : huong === 'bottom' ? het : cu + (huong === 'up' || huong === 'left' ? -px : px);
  k.scrollTo({[ngang ? 'left' : 'top']: toi, behavior: 'instant'}); const nay = ngang ? k.scrollLeft : k.scrollTop;
  return {di: Math.round(nay - cu), con: Math.max(0, Math.round(het - nay)), trong: k !== goc}; })"""
_HUONG = {"down": "down", "xuong": "down", "xuống": "down", "up": "up", "len": "up", "lên": "up", "left": "left", "trai": "left", "trái": "left", "right": "right", "phai": "right",
          "phải": "right", "top": "top", "dau": "top", "đầu trang": "top", "dau trang": "top", "bottom": "bottom", "cuoi": "bottom", "cuối trang": "bottom", "cuoi trang": "bottom"}


async def cuon(a: dict, p) -> str:
    B = _B()
    huong = _HUONG.get(str(a.get("huong") or a.get("direction") or "down").strip().lower())
    if not huong:
        return "LOI: huong là down, up, left, right, top (về đầu trang) hoặc bottom (tới cuối trang)."
    px, i = int(a.get("px") or 600), int(a.get("id") or 0)
    if huong in ("down", "up") and not i:          # cuộn trang bằng con lăn thật: trang tải thêm bài theo con lăn mới chạy
        truoc = await p.js("scrollY", timeout=5)
        await p.gui("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 400, "y": 300, "deltaX": 0, "deltaY": px if huong == "down" else -px})
        await asyncio.sleep(0.5)
        if await p.js("scrollY", timeout=5) != truoc:
            B._ghi_nk({"op": "scroll", "ket_qua": "ok", "ten": huong})
            return "Đã cuộn %s %dpx. Gọi look để thấy phần mới." % (huong, px)
    r = await p.js("%s(%d,'%s',%d)" % (_JS_CUON, i, huong, px), timeout=8) or {}
    if r.get("loi"):
        return "LOI: " + r["loi"]
    await asyncio.sleep(0.5)
    B._ghi_nk({"op": "scroll", "ket_qua": "ok", "ten": huong})
    if not r.get("di"):
        return "Không cuộn thêm được: đã ở %s." % ("đầu" if huong in ("up", "left", "top") else "cuối")
    return "Đã cuộn %s%s %dpx, còn %dpx nữa. Gọi look để thấy phần mới." % ("trong khung đó " if r.get("trong") else "", huong, abs(r["di"]), r.get("con") or 0)
