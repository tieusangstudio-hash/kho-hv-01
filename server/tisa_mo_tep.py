"""Mở tệp kết quả bằng ứng dụng trên chính máy chủ TISA Agent (bộ TISA).

Bấm link slide/Word/Excel trong chat trên máy tính đang chạy TISA Agent thì mở thẳng bằng PowerPoint,
Word, Excel..., hoặc mở thư mục chứa tệp, không phải tải về. Máy khác vào qua tên miền vẫn tải về như cũ.

Hàng rào:
- Chỉ nhận yêu cầu làm ngay trên máy này: địa chỉ 127.0.0.1, không có header chuyển tiếp của đường hầm,
  Host là localhost, và trình duyệt báo cùng nguồn (chặn trang lạ đổi DNS về 127.0.0.1).
- Vẫn đòi phiên đăng nhập của chủ như mọi đường khác.
- Đường dẫn khoá trong bộ não (_safe_serve_path). Chỉ mở bằng ứng dụng các đuôi tài liệu, ảnh, âm thanh,
  video; tệp chạy được (.app, .command, .sh, .exe...) chỉ được "mở thư mục", không bao giờ chạy.

"Máy này" (V5.30): chủ ngồi ngay máy chạy TISA Agent nhưng mở bằng tên miền thì máy chủ không tự biết. Bấm "Đây là máy chạy
TISA Agent" một lần: máy chủ mở một trang xác nhận trên màn hình của CHÍNH NÓ, kèm con số trùng với số đang hiện trong trang chủ
đang dùng. Ai ngồi trước màn hình đó bấm Đúng thì trình duyệt kia được nhớ là "đang ngồi ở máy này". Người ở xa không bấm được vì
trang xác nhận chỉ nhận từ 127.0.0.1.

V6.24: ô chat cũng mở thẳng trên máy như Kho tệp. Trình duyệt nào từng mở TISA Agent bằng 127.0.0.1 thì tự được nhớ luôn cho địa chỉ công khai
của máy đó (vé một lần, chỉ phát cho 127.0.0.1), nên vào bằng tên miền ngay trên máy cũng mở thẳng mà không phải bấm xác nhận.
"""
import asyncio
import hashlib
import json
import os
import re
import secrets
import subprocess
import sys
import threading
import time
from pathlib import Path

from typing import List

from fastapi import Query, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response

DUOI_MO = {
    "pptx", "ppt", "key", "docx", "doc", "pages", "rtf", "xlsx", "xls", "csv", "numbers", "pdf", "txt", "md",
    "png", "jpg", "jpeg", "gif", "webp", "bmp", "heic", "svg",
    "mp4", "mov", "m4v", "webm", "mkv", "avi", "mp3", "wav", "m4a", "ogg", "flac",
}
_LOOP = ("127.0.0.1", "localhost", "::1")
_CHUYEN_TIEP = ("x-forwarded-for", "x-real-ip", "forwarded", "cf-connecting-ip")


def _host(h):
    h = (h or "").strip().lower()
    if h.startswith("["):
        return h[1:h.find("]")] if "]" in h else h
    return h.rsplit(":", 1)[0] if h.count(":") == 1 else h


def tren_may_chu(request: Request) -> bool:
    ip = request.client.host if request.client else ""
    if ip not in ("127.0.0.1", "::1"):
        return False
    if any(request.headers.get(h) for h in _CHUYEN_TIEP):
        return False
    if _host(request.headers.get("host")) not in _LOOP:
        return False
    site = request.headers.get("sec-fetch-site")
    return site in (None, "", "same-origin")


# ---- "Máy này": trình duyệt vào bằng tên miền nhưng đang ngồi ngay máy chủ ----
COOKIE = "tisa_may_nay"
_SO_TOI_DA = 20
_cho = {}                    # mã -> {"t", "so", "xong"}
_khoa = threading.Lock()


def _so_may() -> Path:
    try:
        import config
        g = Path(config.STATE_DIR)
    except Exception:  # noqa: BLE001
        g = Path(__file__).resolve().parent
    return g / "kho-tep" / "may-nay.json"


def _doc_so() -> list:
    try:
        d = json.loads(_so_may().read_text(encoding="utf-8"))
        return [x for x in d if isinstance(x, dict) and x.get("bam")] if isinstance(d, list) else []
    except (OSError, ValueError):
        return []


def _bam(x: str) -> str:
    return hashlib.sha256(("tisa-may-nay|" + x).encode()).hexdigest()


def _ghi_nho(x: str) -> None:
    with _khoa:
        ds = (_doc_so() + [{"bam": _bam(x), "t": time.time()}])[-_SO_TOI_DA:]
        p = _so_may()
        p.parent.mkdir(parents=True, exist_ok=True)
        tam = p.with_suffix(".tmp")
        tam.write_text(json.dumps(ds), encoding="utf-8")
        os.replace(tam, p)


def ngoi_o_may_nay(request: Request) -> bool:
    """Vào bằng 127.0.0.1, hoặc trình duyệt đã được người ngồi trước máy chủ xác nhận."""
    if tren_may_chu(request):
        return True
    x = request.cookies.get(COOKIE) or ""
    if len(x) < 30 or request.headers.get("sec-fetch-site") not in (None, "", "same-origin"):
        return False
    b = _bam(x)
    return any(secrets.compare_digest(b, str(d["bam"])) for d in _doc_so())


def _mo_duoc() -> bool:
    """Máy này có màn hình để mở tệp không. VPS vào bằng đường SSH cũng là 127.0.0.1 nhưng mở ra thì không ai thấy."""
    try:
        import local_open
        return local_open.can_launch() and not os.path.exists("/.dockerenv")
    except Exception:  # noqa: BLE001
        return co_man_hinh()


def _ten_may() -> str:
    try:
        import tisa_nhieu_may
        return re.sub(r"\.local$", "", str(tisa_nhieu_may.ten_may()))[:60]
    except Exception:  # noqa: BLE001
        return ""


# ---- Nhận sẵn cho địa chỉ công khai của chính máy này ----
_ve = {}                     # vé -> lúc phát
_VE_SONG = 90


def dia_chi_ngoai() -> list:
    """Các địa chỉ https đang dẫn về máy này (đường hầm, tên miền riêng, ten.tisaagent.com, Trạm). Địa chỉ dẫn sang máy khác thì vé không khớp, vô hại."""
    ra = []
    try:
        import remote_tunnel
        t = remote_tunnel.MANAGER.status()
        if t.get("enabled"):
            ra += [t.get("url")] + ["https://" + str(h) for h in t.get("hostnames") or []]
    except Exception:  # noqa: BLE001
        pass
    try:
        import tisa_meta_dia_chi as D
        ra += [D._ten_mien_cai_dat(), D._tram().get("url")]
    except Exception:  # noqa: BLE001
        pass
    kq = []
    for x in ra:
        x = str(x or "").strip().rstrip("/")
        if re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", x) and _host(x[8:]) not in _LOOP and x not in kq:
            kq.append(x)
    return kq[:5]


def _dat_cookie(r, x: str, request: Request, cheo: bool = False) -> None:
    """cheo: lời gọi đến từ trang 127.0.0.1 của cùng trình duyệt nên cookie phải là SameSite=None. Cookie này không mở được gì
    nếu thiếu phiên đăng nhập, và mọi đường dùng nó đều đòi cùng nguồn (sec-fetch-site)."""
    an = cheo or request.headers.get("x-forwarded-proto", request.url.scheme) == "https"
    r.set_cookie(COOKIE, x, max_age=365 * 86400, httponly=True, samesite="none" if cheo else "lax", secure=an, path="/")


def co_man_hinh() -> bool:
    return sys.platform == "darwin" or (os.name == "nt" and not os.environ.get("TISA_VPS"))


def _trang_xn(noi_dung: str) -> HTMLResponse:
    return HTMLResponse("""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TISA Agent</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#faf7f2;color:#241c15}
main{max-width:430px;margin:20px;padding:28px;border-radius:20px;background:#fff;box-shadow:0 10px 40px #0001;text-align:center}h1{font-size:21px;margin:0 0 10px;line-height:1.35}
.so{font-size:44px;font-weight:800;letter-spacing:8px;color:#e85d1f;margin:12px 0}p{margin:8px 0;color:#6b5d50}button{width:100%;padding:14px;border:0;border-radius:12px;background:#e85d1f;color:#fff;
font:700 16px system-ui;cursor:pointer;margin-top:12px}@media(prefers-color-scheme:dark){body{background:#17130f;color:#f4ece3}main{background:#221c17}p{color:#b7a898}}</style>
<main>""" + noi_dung + "</main></html>", headers={"cache-control": "no-store", "x-frame-options": "DENY", "content-security-policy": "frame-ancestors 'none'"})


def _chon_win(ds) -> bool:
    """Windows: mở thư mục và chọn sẵn cả bộ tệp (explorer /select chỉ chọn được một, mỗi lần lại thêm một cửa sổ)."""
    try:
        import ctypes
        from ctypes import wintypes as W
        sh, ole = ctypes.WinDLL("shell32"), ctypes.WinDLL("ole32")
        sh.ILCreateFromPathW.restype, sh.ILCreateFromPathW.argtypes = ctypes.c_void_p, [W.LPCWSTR]
        sh.ILFree.restype, sh.ILFree.argtypes = None, [ctypes.c_void_p]
        sh.SHOpenFolderAndSelectItems.restype = ctypes.c_long
        sh.SHOpenFolderAndSelectItems.argtypes = [ctypes.c_void_p, W.UINT, ctypes.POINTER(ctypes.c_void_p), W.DWORD]
        ole.CoInitializeEx.argtypes = [ctypes.c_void_p, W.DWORD]
        hr = ole.CoInitializeEx(None, 2)
        cha, con = sh.ILCreateFromPathW(os.path.dirname(ds[0])), []
        try:
            con = [x for x in (sh.ILCreateFromPathW(d) for d in ds) if x]
            return bool(cha and con) and sh.SHOpenFolderAndSelectItems(cha, len(con), (ctypes.c_void_p * len(con))(*con), 0) >= 0
        finally:
            for x in [cha, *con]:
                if x:
                    sh.ILFree(x)
            if hr >= 0:
                ole.CoUninitialize()
    except Exception:  # noqa: BLE001 - bản Windows lạ: quay về explorer /select
        return False


def _mo(duong, cach, them=()):
    """Mở tệp hoặc chỉ ra tệp trong thư mục. `them`: các tệp khác cùng thư mục, macOS chọn sẵn luôn một lượt để kéo đi. Trả "" khi được, câu lỗi khi không."""
    duong = str(duong)
    if sys.platform == "darwin":
        # "thu-muc" trên một TỆP thì chỉ ra tệp trong Finder; trên một THƯ MỤC thì mở thẳng thư mục đó.
        lenh = ["open", "-R", duong, *map(str, them)] if (cach == "thu-muc" and not os.path.isdir(duong)) else ["open", duong]
        try:
            r = subprocess.run(lenh, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=12)
        except subprocess.TimeoutExpired:
            return ""                                  # ứng dụng mở chậm: lệnh đã giao xong
        return "" if r.returncode == 0 else "Máy chưa có ứng dụng mở được loại tệp này"
    if os.name == "nt":
        if cach == "thu-muc":
            if os.path.isdir(duong):
                subprocess.Popen(["explorer", duong])
            elif not _chon_win([duong, *map(str, them)]):
                subprocess.Popen(["explorer", "/select,", duong])
        else:
            try:
                os.startfile(duong)  # noqa: S606 - đuôi đã lọc theo DUOI_MO
            except OSError:
                return "Máy chưa có ứng dụng mở được loại tệp này"
        return ""
    dich = os.path.dirname(duong) if (cach == "thu-muc" and not os.path.isdir(duong)) else duong
    subprocess.Popen(["xdg-open", dich], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return ""


def _mo_url(url: str) -> None:
    if sys.platform == "darwin":
        subprocess.Popen(["open", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    elif os.name == "nt":
        os.startfile(url)  # noqa: S606 - địa chỉ do chính máy chủ dựng, luôn là http://127.0.0.1
    else:
        raise RuntimeError("khong co man hinh")


def _ngay_tai_may(request: Request) -> bool:
    """Như tren_may_chu nhưng nhận cả lúc trình duyệt tự mở địa chỉ (sec-fetch-site: none)."""
    if (request.client.host if request.client else "") not in ("127.0.0.1", "::1"):
        return False
    return not any(request.headers.get(h) for h in _CHUYEN_TIEP) and _host(request.headers.get("host")) in _LOOP


def gan(app, safe_path, brain_root):

    @app.get("/tisa-mo-tep/may-chu")
    async def _may_chu(request: Request):
        o = _mo_duoc() and ngoi_o_may_nay(request)
        return JSONResponse({"may_chu": o, "gan_duoc": not o and co_man_hinh(), "ten": _ten_may(), "tai_cho": o and tren_may_chu(request),
                             "he": "mac" if sys.platform == "darwin" else "win" if os.name == "nt" else "linux"}, headers={"cache-control": "no-store"})

    @app.get("/tisa-mo-tep/anh")
    async def _anh_bia(brain: str = Query("brain"), path: str = Query("")):
        """Ảnh bìa nhỏ của video, ảnh. Trước đây mỗi thẻ trong chat là một khung video thật: trang có nhiều video là hết đường kết nối
        của trình duyệt (tối đa 6), bấm phát phải xếp hàng. Cùng hàng rào đường dẫn với /files/raw."""
        def lam():
            import tisa_kho_tep
            f = safe_path(brain, path)
            return tisa_kho_tep.anh_nho(str(f)) if f.is_file() else ""
        try:
            p = await asyncio.to_thread(lam)
        except Exception:  # noqa: BLE001 - đường dẫn lạ, tệp hỏng, thiếu ffmpeg: khung chat tự hiện cách cũ
            p = ""
        if not p:
            return Response(status_code=404, headers={"cache-control": "no-store"})
        return FileResponse(p, media_type="image/webp", headers={"cache-control": "private, max-age=300"})

    @app.post("/tisa-mo-tep/may-nay/gui-san")
    async def _mn_gui_san(request: Request):
        """Trang mở bằng 127.0.0.1 xin vé để báo cho địa chỉ công khai của chính máy này biết trình duyệt đang ngồi ngay đây."""
        if not (tren_may_chu(request) and _mo_duoc()):
            return JSONResponse({"ok": False, "ds": []}, status_code=403)
        ds, nay = await asyncio.to_thread(dia_chi_ngoai), time.time()
        with _khoa:
            for k in [k for k, t in _ve.items() if nay - t > _VE_SONG]:
                _ve.pop(k, None)
            if len(_ve) > 40:
                return JSONResponse({"ok": False, "ds": []}, status_code=429)
            ra = []
            for u in ds:
                x = secrets.token_urlsafe(24)
                _ve[x] = nay
                ra.append({"url": u, "x": x})
        return JSONResponse({"ok": True, "ds": ra}, headers={"cache-control": "no-store"})

    @app.get("/tisa-mo-tep/may-nay/nhan-san")
    async def _mn_nhan_san(request: Request, x: str = Query("")):
        with _khoa:
            t = _ve.pop(x, None)
        r = Response(status_code=204, headers={"cache-control": "no-store"})
        if t is None or time.time() - t > _VE_SONG or _host(request.headers.get("host")) in _LOOP:
            return r
        cu = request.cookies.get(COOKIE) or ""
        if len(cu) < 30 or not any(secrets.compare_digest(_bam(cu), str(d["bam"])) for d in _doc_so()):
            cu = secrets.token_urlsafe(32)
            _ghi_nho(cu)
        _dat_cookie(r, cu, request, cheo=True)
        return r

    @app.post("/tisa-mo-tep/may-nay/bat-dau")
    async def _mn_bat_dau(request: Request):
        """Mở trang xác nhận trên màn hình máy chủ. Trả con số để người dùng so hai bên."""
        if request.headers.get("sec-fetch-site") not in (None, "", "same-origin"):
            return JSONResponse({"ok": False, "error": "Yêu cầu không hợp lệ"}, status_code=403)
        if not co_man_hinh():
            return JSONResponse({"ok": False, "error": "TISA Agent đang chạy trên máy không có màn hình"}, status_code=400)
        nay = time.time()
        with _khoa:
            for k in [k for k, v in _cho.items() if nay - v["t"] > 300]:
                _cho.pop(k, None)
            if any(nay - v["t"] < 4 for v in _cho.values()) or len(_cho) > 8:
                return JSONResponse({"ok": False, "error": "Vừa mở rồi, xem cửa sổ trình duyệt trên máy đó"}, status_code=429)
            ma, xn, so = secrets.token_urlsafe(24), secrets.token_urlsafe(24), "%04d" % secrets.randbelow(10000)
            _cho[ma] = {"t": nay, "so": so, "xn": xn, "xong": False}
        cong = (request.scope.get("server") or ("", 7777))[1] or 7777
        url = "http://127.0.0.1:%d/tisa-mo-tep/may-nay/xac-nhan?x=%s" % (int(cong), xn)
        try:
            _mo_url(url)
        except Exception as e:  # noqa: BLE001
            return JSONResponse({"ok": False, "error": "Không mở được trình duyệt trên máy: %s" % type(e).__name__}, status_code=500)
        return JSONResponse({"ok": True, "ma": ma, "so": so}, headers={"cache-control": "no-store"})

    @app.get("/tisa-mo-tep/may-nay/trang-thai")
    async def _mn_trang_thai(request: Request, ma: str = Query("")):
        with _khoa:
            v = _cho.get(ma)
            if not v or time.time() - v["t"] > 300:
                return JSONResponse({"ok": False, "het_han": True}, headers={"cache-control": "no-store"})
            if not v["xong"]:
                return JSONResponse({"ok": True, "xong": False}, headers={"cache-control": "no-store"})
            _cho.pop(ma, None)
        x = secrets.token_urlsafe(32)
        _ghi_nho(x)
        r = JSONResponse({"ok": True, "xong": True}, headers={"cache-control": "no-store"})
        _dat_cookie(r, x, request)
        return r

    @app.get("/tisa-mo-tep/may-nay/xac-nhan")
    async def _mn_xem(request: Request, x: str = Query("")):
        """Trang hiện trên màn hình máy chủ. Mở từ ngoài vào thì bị từ chối."""
        if not _ngay_tai_may(request):
            return HTMLResponse("Trang này chỉ mở được trên máy đang chạy TISA Agent", status_code=403)
        v = next((v for v in _cho.values() if secrets.compare_digest(v["xn"], x)), None) if x.isascii() else None
        if not v or time.time() - v["t"] > 300:
            return _trang_xn("<h1>Lời mời này đã hết hạn</h1><p>Quay lại trang TISA Agent và bấm lại.</p>")
        return _trang_xn("<h1>Bạn đang ngồi ngay máy này và mở tệp trong TISA Agent?</h1><p>So con số này với số đang hiện ở trang TISA Agent:</p><div class='so'>" + v["so"] +
                         "</div><p>Đúng số thì bấm nút dưới. Từ đó bấm vào tệp là mở ngay bằng ứng dụng trên máy, không phải tải về.</p>"
                         "<form method='post' action='/tisa-mo-tep/may-nay/xac-nhan?x=" + v["xn"] + "'><button>Đúng, tôi đang ngồi ở máy này</button></form>"
                         "<p>Nếu không phải bạn bấm, đóng cửa sổ này lại là được.</p>")

    @app.post("/tisa-mo-tep/may-nay/xac-nhan")
    async def _mn_nhan(request: Request, x: str = Query("")):
        if not tren_may_chu(request) or request.headers.get("sec-fetch-site") != "same-origin":
            return HTMLResponse("Trang này chỉ dùng được trên máy đang chạy TISA Agent", status_code=403)
        with _khoa:
            v = next((v for v in _cho.values() if secrets.compare_digest(v["xn"], x)), None) if x.isascii() else None
            if not v or time.time() - v["t"] > 300:
                return _trang_xn("<h1>Lời mời này đã hết hạn</h1><p>Quay lại trang TISA Agent và bấm lại.</p>")
            v["xong"] = True
        return _trang_xn("<h1>Xong rồi</h1><p>Đóng cửa sổ này và quay lại TISA Agent. Từ giờ bấm vào tệp là mở ngay trên máy.</p>")

    @app.post("/tisa-mo-tep")
    async def _mo_tep(request: Request):
        if not ngoi_o_may_nay(request):
            return JSONResponse({"ok": False, "error": "Chỉ mở được trên máy đang chạy TISA Agent"}, status_code=403)
        try:
            body = await request.json()
        except Exception:  # noqa: BLE001
            body = {}
        cach = "thu-muc" if body.get("cach") == "thu-muc" else "mo"
        nao = str(body.get("brain") or "brain")
        ds = [str(x) for x in body.get("paths") or [] if isinstance(x, str)][:60] if cach == "thu-muc" and isinstance(body.get("paths"), list) else []
        ds = ds or [str(body.get("path") or "")]

        def lam():
            goc, tep = Path(brain_root(nao)).resolve(), []
            for x in ds:
                try:
                    that = safe_path(nao, x).resolve()
                except ValueError as e:
                    return str(e), 400
                if that != goc and goc not in that.parents:
                    return "Chỉ mở tệp trong bộ não", 403
                if that.exists():
                    tep.append(that)
            if not tep:
                return "Không tìm thấy tệp trên máy này", 404
            f = tep[0]
            if cach == "mo" and (not f.is_file() or f.suffix.lower().lstrip(".") not in DUOI_MO):
                return "Loại tệp này chỉ mở thư mục", 400
            return _mo(f, cach, [x for x in tep[1:] if x.parent == f.parent]), 200
        try:
            loi, ma = await asyncio.to_thread(lam)
        except Exception as e:  # noqa: BLE001
            loi, ma = "Không mở được: %s" % type(e).__name__, 500
        if loi:
            return JSONResponse({"ok": False, "error": loi}, status_code=ma if ma != 200 else 500)
        return {"ok": True}

    # V2.95: tải NHIỀU tệp một lần thành một .zip (trình xem tệp, trang Kết quả: "Tải tất cả"). Mỗi đường dẫn đi qua đúng hàng rào của /files/raw
    # (_safe_serve_path) và phải nằm trong bộ não; tệp thôi, thư mục bỏ qua; tối đa 300 tệp và 2GB. Video, ảnh, nén sẵn thì lưu không nén cho nhanh.
    @app.get("/tisa-mo-tep/xem-duong")
    async def _xem_duong(brain: str = Query("brain"), p: str = Query("")):
        """AI trả lời bằng ĐƯỜNG DẪN thư mục/tệp (vd `04-ket-qua/.../`): liệt kê ảnh, video, tài liệu bên trong để khung chat hiện thẻ có ảnh thật,
        chủ không phải đi mở thư mục. Chỉ ĐỌC TÊN, khoá trong bộ não, tối đa 300 tệp, sâu 4 tầng, bỏ tệp ẩn."""
        from starlette.concurrency import run_in_threadpool
        DUOI = {"png", "jpg", "jpeg", "webp", "gif", "bmp", "heic", "mp4", "mov", "m4v", "webm", "mp3", "m4a", "wav",
                "pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx", "key", "numbers", "pages"}

        def _lam():
            khong = {"loai": "khong", "files": []}
            try:
                goc = Path(brain_root(brain)).resolve()
            except Exception:  # noqa: BLE001
                return khong
            raw = (p or "").strip().strip("`'\"")
            if not raw or len(raw) > 400 or "://" in raw or ".." in raw.split("/"):
                return khong
            sg = str(goc)
            if raw.startswith(sg + "/"):
                raw = raw[len(sg) + 1:]
            try:
                f = safe_path(brain, raw).resolve()
            except Exception:  # noqa: BLE001
                f = None
            if (f is None or not f.exists()) and "." in raw.rsplit("/", 1)[-1]:
                # (V3.08) AI hay ghi TÊN tệp trần hoặc thiếu thư mục con: dò theo tên trong bộ não, như link tệp trong chat.
                try:
                    import tisa_tim_tep
                    f = tisa_tim_tep.tim(goc, raw)
                except Exception:  # noqa: BLE001
                    f = None
            if f is None or f == goc or goc not in f.parents:
                return khong
            rel = lambda x: x.relative_to(goc).as_posix()  # noqa: E731
            if f.is_file():
                if f.suffix.lower().lstrip(".") not in DUOI:
                    return khong
                return {"loai": "tep", "ten": f.name, "files": [{"path": rel(f), "name": f.name, "size": f.stat().st_size, "sub": ""}], "cat": False}
            if not f.is_dir():
                return khong
            out, cat = [], False

            def di(d, sau):
                nonlocal cat
                try:
                    con = sorted(os.scandir(d), key=lambda e: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", e.name.lower())])
                except OSError:
                    return
                for e in con:
                    if len(out) >= 300:
                        cat = True
                        return
                    if e.name.startswith(".") or e.name in ("node_modules", "__pycache__"):
                        continue
                    try:
                        if e.is_dir(follow_symlinks=False):
                            if sau < 4:
                                di(Path(e.path), sau + 1)
                        elif e.is_file() and e.name.rsplit(".", 1)[-1].lower() in DUOI and "." in e.name:
                            x = Path(e.path)
                            out.append({"path": rel(x), "name": e.name, "size": e.stat().st_size, "sub": x.parent.relative_to(f).as_posix() if x.parent != f else ""})
                    except (OSError, ValueError):
                        continue
            di(f, 0)
            return {"loai": "thu-muc", "ten": f.name, "files": out, "cat": cat}
        return JSONResponse(await run_in_threadpool(_lam))

    @app.get("/tisa-mo-tep/zip")
    async def _zip_nhieu(brain: str = Query("brain"), p: List[str] = Query(default=[]), name: str = Query("tep")):
        import re
        import tempfile
        import zipfile
        from starlette.background import BackgroundTask
        from starlette.concurrency import run_in_threadpool
        if not p:
            return JSONResponse({"ok": False, "error": "Chưa chọn tệp nào"}, status_code=400)
        try:
            goc = Path(brain_root(brain)).resolve()
        except Exception:  # noqa: BLE001
            return JSONResponse({"ok": False, "error": "Không tìm thấy bộ não"}, status_code=400)
        ds, tong = [], 0
        for rel in p[:300]:
            try:
                f = safe_path(brain, str(rel)).resolve()
            except (ValueError, OSError):
                continue
            if f != goc and goc not in f.parents:
                continue
            if f.is_file():
                ds.append(f)
                tong += f.stat().st_size
        if not ds:
            return JSONResponse({"ok": False, "error": "Không có tệp hợp lệ để nén"}, status_code=404)
        if tong > 2 * 1024 ** 3:
            return JSONResponse({"ok": False, "error": "Các tệp nặng quá 2GB, hãy tải từng nhóm nhỏ hơn"}, status_code=413)
        sach = re.sub(r"[^\w\-. ]+", "", name or "tep", flags=re.U).strip()[:60] or "tep"
        fd, tmp = tempfile.mkstemp(prefix="tisa-tep-", suffix=".zip")
        os.close(fd)
        NEN_SAN = {".mp4", ".mov", ".m4v", ".webm", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp3", ".m4a", ".zip", ".docx", ".xlsx", ".pptx", ".pdf"}

        def _lam():
            dung = set()
            with zipfile.ZipFile(tmp, "w") as z:
                for f in ds:
                    ten, i = f.name, 2
                    while ten.lower() in dung:
                        ten = "%s (%d)%s" % (f.stem, i, f.suffix)
                        i += 1
                    dung.add(ten.lower())
                    z.write(f, ten, compress_type=zipfile.ZIP_STORED if f.suffix.lower() in NEN_SAN else zipfile.ZIP_DEFLATED)

        def _xoa():
            try:
                os.unlink(tmp)
            except OSError:
                pass
        try:
            await run_in_threadpool(_lam)
        except Exception as e:  # noqa: BLE001
            _xoa()
            return JSONResponse({"ok": False, "error": "Nén thất bại: %s" % type(e).__name__}, status_code=500)
        return FileResponse(tmp, media_type="application/zip", filename=sach + ".zip", background=BackgroundTask(_xoa))
