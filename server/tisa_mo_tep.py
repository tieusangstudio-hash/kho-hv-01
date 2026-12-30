"""Mở tệp kết quả bằng ứng dụng trên chính máy chủ TISA BOT (bộ TISA).

Bấm link slide/Word/Excel trong chat trên máy tính đang chạy TISA BOT thì mở thẳng bằng PowerPoint,
Word, Excel..., hoặc mở thư mục chứa tệp, không phải tải về. Máy khác vào qua tên miền vẫn tải về như cũ.

Hàng rào:
- Chỉ nhận yêu cầu làm ngay trên máy này: địa chỉ 127.0.0.1, không có header chuyển tiếp của đường hầm,
  Host là localhost, và trình duyệt báo cùng nguồn (chặn trang lạ đổi DNS về 127.0.0.1).
- Vẫn đòi phiên đăng nhập của chủ như mọi đường khác.
- Đường dẫn khoá trong bộ não (_safe_serve_path). Chỉ mở bằng ứng dụng các đuôi tài liệu, ảnh, âm thanh,
  video; tệp chạy được (.app, .command, .sh, .exe...) chỉ được "mở thư mục", không bao giờ chạy.

"Máy này" (V5.30): chủ ngồi ngay máy chạy TISA BOT nhưng mở bằng tên miền thì máy chủ không tự biết. Bấm "Đây là máy chạy
TISA BOT" một lần: máy chủ mở một trang xác nhận trên màn hình của CHÍNH NÓ, kèm con số trùng với số đang hiện trong trang chủ
đang dùng. Ai ngồi trước màn hình đó bấm Đúng thì trình duyệt kia được nhớ là "đang ngồi ở máy này". Người ở xa không bấm được vì
trang xác nhận chỉ nhận từ 127.0.0.1.
"""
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
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse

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


def co_man_hinh() -> bool:
    return sys.platform == "darwin" or (os.name == "nt" and not os.environ.get("TISA_VPS"))


def _trang_xn(noi_dung: str) -> HTMLResponse:
    return HTMLResponse("""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TISA BOT</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#faf7f2;color:#241c15}
main{max-width:430px;margin:20px;padding:28px;border-radius:20px;background:#fff;box-shadow:0 10px 40px #0001;text-align:center}h1{font-size:21px;margin:0 0 10px;line-height:1.35}
.so{font-size:44px;font-weight:800;letter-spacing:8px;color:#e85d1f;margin:12px 0}p{margin:8px 0;color:#6b5d50}button{width:100%;padding:14px;border:0;border-radius:12px;background:#e85d1f;color:#fff;
font:700 16px system-ui;cursor:pointer;margin-top:12px}@media(prefers-color-scheme:dark){body{background:#17130f;color:#f4ece3}main{background:#221c17}p{color:#b7a898}}</style>
<main>""" + noi_dung + "</main></html>", headers={"cache-control": "no-store", "x-frame-options": "DENY", "content-security-policy": "frame-ancestors 'none'"})


def _mo(duong, cach):
    duong = str(duong)
    if sys.platform == "darwin":
        # "thu-muc" trên một TỆP thì chỉ ra tệp trong Finder; trên một THƯ MỤC thì mở thẳng thư mục đó.
        lenh = ["open", "-R", duong] if (cach == "thu-muc" and not os.path.isdir(duong)) else ["open", duong]
        subprocess.Popen(lenh, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    elif os.name == "nt":
        if cach == "thu-muc":
            subprocess.Popen(["explorer", duong] if os.path.isdir(duong) else ["explorer", "/select,", duong])
        else:
            os.startfile(duong)  # noqa: S606 - đuôi đã lọc theo DUOI_MO
    else:
        dich = os.path.dirname(duong) if cach == "thu-muc" else duong
        subprocess.Popen(["xdg-open", dich], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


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
        o = ngoi_o_may_nay(request)
        return JSONResponse({"may_chu": o, "gan_duoc": not o and co_man_hinh()}, headers={"cache-control": "no-store"})

    @app.post("/tisa-mo-tep/may-nay/bat-dau")
    async def _mn_bat_dau(request: Request):
        """Mở trang xác nhận trên màn hình máy chủ. Trả con số để người dùng so hai bên."""
        if request.headers.get("sec-fetch-site") not in (None, "", "same-origin"):
            return JSONResponse({"ok": False, "error": "Yêu cầu không hợp lệ"}, status_code=403)
        if not co_man_hinh():
            return JSONResponse({"ok": False, "error": "TISA BOT đang chạy trên máy không có màn hình"}, status_code=400)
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
        an = request.headers.get("x-forwarded-proto", request.url.scheme) == "https"
        r.set_cookie(COOKIE, x, max_age=365 * 86400, httponly=True, samesite="lax", secure=an, path="/")
        return r

    @app.get("/tisa-mo-tep/may-nay/xac-nhan")
    async def _mn_xem(request: Request, x: str = Query("")):
        """Trang hiện trên màn hình máy chủ. Mở từ ngoài vào thì bị từ chối."""
        if not _ngay_tai_may(request):
            return HTMLResponse("Trang này chỉ mở được trên máy đang chạy TISA BOT", status_code=403)
        v = next((v for v in _cho.values() if secrets.compare_digest(v["xn"], x)), None) if x.isascii() else None
        if not v or time.time() - v["t"] > 300:
            return _trang_xn("<h1>Lời mời này đã hết hạn</h1><p>Quay lại Kho tệp trong TISA BOT và bấm lại.</p>")
        return _trang_xn("<h1>Bạn đang ngồi ở máy này và xem Kho tệp?</h1><p>So con số này với số đang hiện trong Kho tệp:</p><div class='so'>" + v["so"] +
                         "</div><p>Đúng số thì bấm nút dưới. Từ đó bấm vào tệp là mở ngay bằng ứng dụng trên máy, không phải tải về.</p>"
                         "<form method='post' action='/tisa-mo-tep/may-nay/xac-nhan?x=" + v["xn"] + "'><button>Đúng, tôi đang ngồi ở máy này</button></form>"
                         "<p>Nếu không phải bạn bấm, đóng cửa sổ này lại là được.</p>")

    @app.post("/tisa-mo-tep/may-nay/xac-nhan")
    async def _mn_nhan(request: Request, x: str = Query("")):
        if not tren_may_chu(request) or request.headers.get("sec-fetch-site") != "same-origin":
            return HTMLResponse("Trang này chỉ dùng được trên máy đang chạy TISA BOT", status_code=403)
        with _khoa:
            v = next((v for v in _cho.values() if secrets.compare_digest(v["xn"], x)), None) if x.isascii() else None
            if not v or time.time() - v["t"] > 300:
                return _trang_xn("<h1>Lời mời này đã hết hạn</h1><p>Quay lại Kho tệp trong TISA BOT và bấm lại.</p>")
            v["xong"] = True
        return _trang_xn("<h1>Xong rồi</h1><p>Đóng cửa sổ này và quay lại Kho tệp. Từ giờ bấm vào tệp là mở ngay trên máy.</p>")

    @app.post("/tisa-mo-tep")
    async def _mo_tep(request: Request):
        if not ngoi_o_may_nay(request):
            return JSONResponse({"ok": False, "error": "Chỉ mở được trên máy đang chạy TISA BOT"}, status_code=403)
        try:
            body = await request.json()
        except Exception:  # noqa: BLE001
            body = {}
        cach = "thu-muc" if body.get("cach") == "thu-muc" else "mo"
        try:
            f = safe_path(str(body.get("brain") or "brain"), str(body.get("path") or ""))
        except ValueError as e:
            return JSONResponse({"ok": False, "error": str(e)}, status_code=400)
        try:
            goc = Path(brain_root(str(body.get("brain") or "brain"))).resolve()
            that = f.resolve()
        except Exception:  # noqa: BLE001
            return JSONResponse({"ok": False, "error": "Đường dẫn không hợp lệ"}, status_code=400)
        if that != goc and goc not in that.parents:
            return JSONResponse({"ok": False, "error": "Chỉ mở tệp trong bộ não"}, status_code=403)
        f = that
        if not f.exists():
            return JSONResponse({"ok": False, "error": "Không tìm thấy tệp"}, status_code=404)
        if cach == "mo" and (not f.is_file() or f.suffix.lower().lstrip(".") not in DUOI_MO):
            return JSONResponse({"ok": False, "error": "Loại tệp này chỉ mở thư mục"}, status_code=400)
        try:
            _mo(f, cach)
        except Exception as e:  # noqa: BLE001
            return JSONResponse({"ok": False, "error": "Không mở được: %s" % type(e).__name__}, status_code=500)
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
