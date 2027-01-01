"""tisa_cat_drive.py - Cất dữ liệu của VPS vào Google Drive bằng một chạm, làm được trên điện thoại (V6.38, 01/01/2027).

Chủ: "làm một cái nút đấu nối Drive cho VPS luôn đi ... những cái data nó phải lưu về Drive, lỡ bị mất dữ liệu thì còn lấy dữ liệu về và up lên
cái mới được ... tiện lợi nhất và thao tác được trên điện thoại".

Vì sao không để VPS tự đẩy lên: quy định của Google cấm ứng dụng dùng quyền Google Drive để sao lưu dữ liệu của chính ứng dụng lên Drive
(developers.google.com/workspace/workspace-api-user-data-developer-policy), vi phạm là bị khoá cả nút Đăng nhập Gmail của mọi học viên. Còn NGƯỜI DÙNG tự cất tệp
của mình thì được, nên ở đây:
  1. VPS đóng gói dữ liệu thành MỘT tệp .zip (đúng dạng gói của tisa_sao_luu, khôi phục bằng đường có sẵn).
  2. Người dùng chạm một cái: iPhone mở bảng Chia sẻ rồi chọn Google Drive, Android và máy tính dùng nút "Lưu vào Drive" của chính Google (không cần khoá, không cần cấp quyền).
  3. VPS hỏng: mở trang này trên VPS mới, chọn tệp trong Google Drive, tải lên từng khúc (đứt mạng thì tiếp), xem trước rồi mới đặt vào chỗ.

Ảnh, video nặng không đi theo trừ khi người dùng chọn, và trang luôn nói rõ bỏ lại những gì. Phiên đăng nhập, mật khẩu không nằm trong gói; khoá kết nối trong
cài đặt thì đã mã hoá theo máy nên mang tệp sang máy khác cũng không mở được (luật chung của tisa_sao_luu).
"""
from __future__ import annotations

import hashlib
import os
import re
import secrets
import shutil
import socket
import sys
import threading
import time
from pathlib import Path

import tisa_sao_luu as SL

NANG = 20 * 1024 * 1024               # tệp lớn hơn chừng này (ảnh gốc, video) để lại VPS trừ khi chọn "kèm cả ảnh, video"
GIU_GOI = 24 * 3600                   # gói đã đóng giữ một ngày rồi xoá cho nhẹ ổ
NHAC_SAU = 7 * 86400                  # quá một tuần chưa cất thì nhắc
KHUC = 16 * 1024 * 1024               # một khúc tải lên tối đa (đường tisaagent.com và Cloudflare nhận tối đa 100 MB một lượt)
BO = re.compile(r"\.(key|pem)$|\.bak(-|$)|\.sao-luu-truoc-|^may/(login_vault\.sqlite3|_sao-luu-ket-noi-|accounts/|nhieu-may/|kich_hoat/[^/]+\.json$)")
# ^ bản chép cũ của chính nó, kho mật khẩu (khoá theo máy, sang máy khác không mở được), chỗ đăng nhập AI và danh tính riêng của từng máy
GUONG = re.compile(r"(nao/.+?)/\.claude/skills/([^/]+)/")      # bản sao của skills/ cho Claude Code, hệ thống tự tạo lại (cùng quy tắc với git_brain.py)
NHOM_NHE = {"he_thong": True, "bo_nao": True, "skill": True, "ket_qua": False}
_khoa_nhan = threading.Lock()
_nhac = {"luong": None, "gui": None}


def _cho() -> Path:
    return SL.DIR / "cat-tay"


def _so() -> dict:
    return SL._doc(SL.DIR / "cat-tay.json", {})


def _ghi_so(**kw) -> dict:
    s = dict(_so(), **kw)
    SL._ghi(SL.DIR / "cat-tay.json", s)
    return s


def _cai_san(ky_luong: bool = True):
    """Hàm (khóa, tệp, kỹ) -> tệp này do TISA Agent tự đặt vào và chưa ai sửa. VPS mới cài xong là có lại, mà tệp .md còn ghi đường dẫn riêng của từng máy nên không được chép sang.
    Dựa vào sổ băm của suite/setup_suite.py. kỹ=False: chỉ xem tên, dùng cho ước tính."""
    nha = Path(os.environ.get("DOI_QUAN_HOME") or (Path.home() / ".doi-quan-ai"))
    dau, goc = "nao/Brain Default/", SL.REPO / "suite"
    so = {}
    for _ in range(8 if ky_luong else 1):                  # lúc vừa khởi động sổ đang được ghi lại: đọc ra hỏng thì chờ một chút
        so = SL._doc(nha / "manifest.json", {}) or {}
        if so:
            break
        time.sleep(1)

    def la(k, duong, ky):
        if not (k.startswith(dau + "skills/") or k.startswith(dau + "agents/")):
            return False
        ten = k[len(dau):]
        if not ky:
            return ten in so or (goc / ten).is_file()
        try:
            with open(duong, "rb") as f:
                d = f.read()
            if so.get(ten) == hashlib.sha256(d).hexdigest():
                return True
            g = goc / ten                                       # không có trong sổ thì so thẳng với bản gốc
            return g.is_file() and g.stat().st_size == len(d) and g.read_bytes() == d
        except OSError:
            return False
    return la


def chon(kem_nang: bool, ky: bool = True) -> tuple:
    """(tệp đưa vào gói, tệp để lại). Cơ sở dữ liệu luôn đi theo dù nặng. Tệp cài sẵn không tính vào đâu cả."""
    ds = SL.quet({k: True for k in SL.NHOM})
    lay, de, san = {}, {}, _cai_san(ky)
    for k, v in ds.items():
        g = GUONG.match(k)
        if g and "%s/skills/%s/SKILL.md" % g.groups() in ds or san(k, v[2], ky):
            continue
        if BO.search(k):
            continue
        nhe = NHOM_NHE.get(SL.nhom_cua(k)) and (v[0] <= NANG or Path(k).suffix in SL.DUOI_SQLITE)
        (lay if kem_nang or nhe else de)[k] = v
    return lay, de


def dong_goi(kem_nang: bool = False) -> dict:
    SL._buoc("Đang xem dữ liệu cần cất", 2)
    lay, de = chon(kem_nang)
    if not lay:
        raise ValueError("Chưa có dữ liệu nào để cất.")
    nang = sum(v[0] for v in lay.values())
    dich = _cho()
    shutil.rmtree(dich, ignore_errors=True)
    dich.mkdir(parents=True, exist_ok=True)
    trong = shutil.disk_usage(dich).free
    if trong < nang + 500 * 1024 * 1024:
        raise ValueError("Ổ đĩa VPS còn trống %d MB, chưa đủ để đóng gói %d MB. %s" % (
            trong // 1048576, nang // 1048576, "Bỏ chọn ảnh, video rồi thử lại." if kem_nang else "Xoá bớt tệp nặng ở Kho tệp rồi thử lại."))
    luc = time.localtime()
    ma = time.strftime("%Y%m%d-%H%M%S", luc)
    mo_ta = {"tisa_sao_luu": 1, "chuoi": ma, "goi": 1, "lan": "goi-0001-" + ma, "loai": "goc", "luc": time.strftime("%Y-%m-%d %H:%M:%S", luc),
             "may": socket.gethostname(), "ban": SL._ban(), "nhom": {k: True for k in SL.NHOM} if kem_nang else NHOM_NHE, "cat_tay": True,
             "chi_muc": {k: v[:2] for k, v in lay.items()}, "xoa": []}
    try:
        phan = SL._dong_goi(sorted(lay), lay, dich, "dang-goi", mo_ta, None, 98, phan_toi_da=0)
    except BaseException:
        shutil.rmtree(dich, ignore_errors=True)
        raise
    ten = "TISA-BOT-%s.zip" % time.strftime("%Y-%m-%d-%Hh%M", luc)
    os.replace(phan[0], dich / ten)
    _ghi_so(goi={"ma": secrets.token_hex(8), "ten": ten, "luc": time.time(), "nang": (dich / ten).stat().st_size, "so_tep": len(lay), "kem_nang": bool(kem_nang),
                 "de_lai": {"so_tep": len(de), "nang": sum(v[0] for v in de.values())}, "loi_doc": len(mo_ta.get("loi_doc") or [])})
    SL._buoc("Xong", 100)
    return {"ok": True}


def _goi_con() -> dict:
    """Gói đang giữ, {} khi chưa có hoặc đã quá một ngày."""
    g = _so().get("goi") or {}
    if not g:
        return {}
    p = _cho() / g["ten"]
    if time.time() - g["luc"] > GIU_GOI or not p.is_file():
        if SL._viec["loai"] != "cat_tay":
            shutil.rmtree(_cho(), ignore_errors=True)
            _ghi_so(goi={})
        return {}
    return g


def xem() -> dict:
    import tisa_drive_vps
    s, v, kp = _so(), SL._viec, SL._doc(SL.DIR / "khoi-phuc-ket-qua.json", None) or {}
    dang = v["loai"] in ("cat_tay", "khoi_phuc")
    loi = (v.get("kq") or {}).get("error") if not v["loai"] and _nhac.get("viec_cuoi") else ""
    return {"ok": True, "vps": tisa_drive_vps.la_vps(), "goi": {} if v["loai"] == "cat_tay" else _goi_con(), "cat_luc": s.get("cat_luc") or 0, "da_tai": s.get("da_tai") or "",
            "viec": {"loai": v["loai"], "buoc": v["buoc"], "pt": v["phan_tram"]} if dang else {}, "loi": loi or "",
            "khoi_phuc": {k: kp.get(k) for k in ("luc", "so_tep", "loi", "luc_sao_luu")} if kp.get("luc") and time.time() - kp["luc"] < 86400 else {},
            "noi_lai": s.get("noi_lai") or [], "cho_khoi_dong": SL.CHO.joinpath("SAN_SANG.json").exists()}


def uoc() -> dict:
    lay, de = chon(False, ky=False)
    return {"ok": True, "nhe": sum(v[0] for v in lay.values()), "nang_them": sum(v[0] for v in de.values()), "so_nang": len(de)}


def chay_goi(kem_nang: bool) -> dict:
    _nhac["viec_cuoi"] = True
    SL._chay("cat_tay", dong_goi, bool(kem_nang))
    return {"ok": True}


def da_cat() -> dict:
    """Người dùng báo đã thấy tệp trong Google Drive: ghi ngày, bỏ gói trên VPS."""
    g = _so().get("goi") or {}
    shutil.rmtree(_cho(), ignore_errors=True)
    _ghi_so(cat_luc=time.time(), goi={}, da_tai="", nhac_luc=0, cat_goi={k: g.get(k) for k in ("ten", "luc", "nang", "so_tep")})
    return {"ok": True}


# ---------------------------------------------------------------- lấy về: nhận tệp từng khúc
def _nhan(ma: str) -> Path:
    if not re.fullmatch(r"[a-f0-9]{16}", str(ma or "")):
        raise ValueError("Lượt tải lên không đúng, tải lại trang rồi chọn tệp lần nữa.")
    return SL.DIR / "nhan" / ("tay-" + ma)


def nhan_mo(ds: list) -> dict:
    """Mở một lượt nhận. ds: [{ten, nang}]. Lượt cũ bỏ dở thì dọn."""
    ds = [x for x in ds if isinstance(x, dict) and int(x.get("nang") or 0) > 0][:200]
    if not ds:
        raise ValueError("Chọn tệp TISA-BOT đã cất trong Google Drive.")
    tong = sum(int(x["nang"]) for x in ds)
    with _khoa_nhan:
        if SL._viec["loai"]:
            raise ValueError("Đang có việc khác chạy, chờ xong đã.")
        SL.DIR.mkdir(parents=True, exist_ok=True)
        trong = shutil.disk_usage(SL.DIR).free
        if trong < tong * 3 + 300 * 1024 * 1024:
            raise ValueError("Ổ đĩa còn trống %d MB, cần khoảng %d MB để lấy dữ liệu về." % (trong // 1048576, (tong * 3) // 1048576 + 300))
        shutil.rmtree(SL.DIR / "nhan", ignore_errors=True)
        ma = secrets.token_hex(8)
        d = _nhan(ma)
        d.mkdir(parents=True)
        SL._ghi(d / "so.json", [{"ten": re.sub(r"[^A-Za-z0-9._ -]", "_", os.path.basename(str(x.get("ten") or "tep.zip")))[:120], "nang": int(x["nang"])} for x in ds])
    return {"ok": True, "ma": ma, "khuc": KHUC // 2}


def nhan_khuc(ma: str, tep: int, tu: int, du_lieu: bytes) -> dict:
    """Ghi một khúc. Gửi lại khúc đã có thì thôi (mạng đứt giữa chừng), trả chỗ đang có để trang gửi tiếp."""
    d = _nhan(ma)
    so = SL._doc(d / "so.json", [])
    if not 0 <= tep < len(so):
        raise ValueError("Lượt tải lên đã hết hạn, chọn tệp lần nữa.")
    with _khoa_nhan:
        p = d / ("%03d.zip" % tep)
        co = p.stat().st_size if p.exists() else 0
        if tu == co and du_lieu:
            if co + len(du_lieu) > so[tep]["nang"]:
                raise ValueError("Tệp gửi lên dài hơn tệp gốc, chọn tệp lần nữa.")
            with open(p, "ab") as f:
                f.write(du_lieu)
            co += len(du_lieu)
    return {"ok": True, "co": co, "du": co == so[tep]["nang"]}


def nhan_xem(ma: str) -> dict:
    """Nhận đủ rồi: đọc bên trong xem đúng bản lưu TISA Agent không, của ngày nào, để người dùng quyết định."""
    d = _nhan(ma)
    so = SL._doc(d / "so.json", [])
    for i, x in enumerate(so):
        p = d / ("%03d.zip" % i)
        if not p.is_file() or p.stat().st_size != x["nang"]:
            raise ValueError("Tệp %s chưa lên đủ, thử lại giúp em." % x["ten"])
    goi = SL._gom_zip(d, d / "trong")
    try:
        kq = SL.kiem_goi(goi)
    except ValueError:
        shutil.rmtree(d, ignore_errors=True)
        raise ValueError("Tệp này không phải bản lưu của TISA Agent. Chọn tệp có tên bắt đầu bằng TISA-BOT trong Google Drive.")
    if not kq["goi"]:
        shutil.rmtree(d, ignore_errors=True)
        raise ValueError("Bản lưu chưa đủ: " + "; ".join(kq["loi"]))
    import zipfile
    for g in kq["goi"]:
        for p in g:
            with zipfile.ZipFile(p) as z:
                hong = z.testzip()
            if hong:
                shutil.rmtree(d, ignore_errors=True)
                raise ValueError("Tệp bị hỏng lúc tải lên (%s). Chọn lại tệp lần nữa." % Path(hong).name)
    m = SL._doc_mo_ta(kq["goi"][-1][-1]) or {}
    return {"ok": True, "luc": kq["luc"], "may": m.get("may") or "", "so_tep": len(kq["chi_muc"]), "nang": sum(x["nang"] for x in so), "canh_bao": kq["loi"],
            "kem_nang": bool((m.get("nhom") or {}).get("ket_qua"))}


def nhan_dung(ma: str) -> dict:
    d = _nhan(ma)
    if not d.is_dir():
        raise ValueError("Lượt tải lên đã hết hạn, chọn tệp lần nữa.")
    shutil.rmtree(d / "trong", ignore_errors=True)
    _nhac["viec_cuoi"] = True
    SL._chay("khoi_phuc", _lay_ve, d)
    return {"ok": True}


def _lay_ve(d: Path) -> dict:
    SL._buoc("Đang đọc bản lưu", 5)
    kq = SL.kiem_goi(SL._gom_zip(d, d / "trong"))
    SL._buoc("Đang giải nén", 45)
    r = SL._giai_vao_cho(kq)
    _giu_cua_may_nay()
    shutil.rmtree(SL.DIR / "nhan", ignore_errors=True)
    return SL._ket_thuc_khoi_phuc(r)


def _khoa_hong(o) -> bool:
    """Trong mục này có khoá mã hoá theo máy khác, ở đây mở không được."""
    import secrets_store
    if isinstance(o, dict):
        return any(_khoa_hong(v) for v in o.values())
    if isinstance(o, list):
        return any(_khoa_hong(v) for v in o)
    return isinstance(o, str) and o.startswith("enc:") and not secrets_store.decrypt(o)


def _gop_ket_noi(ten: str, khoa_ds: str, dau: tuple) -> list:
    """Kết nối đang có ở máy này thắng. Kết nối trong bản lưu mở không được thì bỏ ra (để rỗng là nó lan sang máy khác qua phần dùng chung kết nối), trả tên để báo nối lại."""
    p = SL.CHO / "may" / ten
    cu, nay = SL._doc(p, None), SL._doc(SL.STATE_DIR / ten, None)
    if not isinstance(cu, dict) or not isinstance(cu.get(khoa_ds), list):
        return []
    giu = [x for x in ((nay or {}).get(khoa_ds) or []) if isinstance(x, dict)]
    co = {x.get("id") for x in giu} | {tuple(x.get(k) for k in dau) for x in giu}
    noi_lai = []
    for x in cu[khoa_ds]:
        if not isinstance(x, dict) or x.get("id") in co or tuple(x.get(k) for k in dau) in co:
            continue
        if _khoa_hong(x):
            noi_lai.append(str(x.get("label") or x.get("slug") or x.get("channel") or "")[:60])
        else:
            giu.append(x)
    SL._ghi(p, dict(cu, **{khoa_ds: giu}))
    return [x for x in noi_lai if x]


def _giu_cua_may_nay() -> None:
    """Bản lưu từ VPS cũ đặt vào VPS mới: giữ mật khẩu đăng nhập, địa chỉ, khoá và kết nối đang có của máy này. Khoá trong bản lưu được mã hoá theo máy cũ, mở không được thì bỏ."""
    import config
    noi_lai = _gop_ket_noi("mcp_servers.json", "connections", ("slug", "label")) + _gop_ket_noi("channel_accounts.json", "accounts", ("channel", "external_id"))
    _ghi_so(noi_lai=noi_lai[:60])
    p = SL.CHO / "may" / "settings.json"
    cu, nay = SL._doc(p, None), SL._doc(SL.STATE_DIR / "settings.json", None)
    if not isinstance(cu, dict):
        return
    nay = nay if isinstance(nay, dict) else {}
    for k in ("auth", "remote_tunnel"):
        cu.pop(k, None)
        if k in nay:
            cu[k] = nay[k]
    for duong in config._SECRET_PATHS:
        for cha, k in config._secret_keys(cu, duong):
            if _khoa_hong(cha.get(k)):
                dang = [c.get(k) for c, k2 in config._secret_keys(nay, duong) if k2 == k]
                cha[k] = dang[0] if dang and dang[0] else ""
    SL._ghi(p, cu)


# ---------------------------------------------------------------- nhắc chủ
def can_nhac(bay_gio: float | None = None) -> str:
    """Câu nhắc khi đã tới lúc, rỗng khi chưa. Chỉ nhắc VPS không có máy tính nào lo phần Google Drive, mỗi tuần nhiều nhất một lần."""
    import tisa_drive_vps
    bay_gio = bay_gio or time.time()
    if not tisa_drive_vps.la_vps() or _so().get("khong_nhac"):
        return ""
    x = tisa_drive_vps.xem()
    if x.get("noi") and (x.get("chep") or {}).get("ten"):
        return ""
    if (SL.cau_hinh()["bat"] and SL._tt().get("lan_cuoi_ok") or 0) > bay_gio - NHAC_SAU:          # VPS có Google Drive riêng và đang tự sao lưu
        return ""
    s = _so()
    if not s.get("tu"):
        _ghi_so(tu=bay_gio)
        return ""
    cuoi = float(s.get("cat_luc") or 0)
    if bay_gio - max(cuoi, float(s["tu"])) < (NHAC_SAU if cuoi else 2 * 86400) or bay_gio - float(s.get("nhac_luc") or 0) < NHAC_SAU:
        return ""
    return ("Dữ liệu trên VPS " + ("đã %d ngày" % int((bay_gio - cuoi) // 86400) if cuoi else "chưa") + (" chưa cất thêm vào Google Drive. " if cuoi else " được cất vào Google Drive lần nào. ")
            + "Mở TISA Agent, vào mục Google Drive, bấm Cất dữ liệu vào Google Drive. Điện thoại làm được, khoảng một phút.")


def _vong_nhac() -> None:
    time.sleep(600)
    while True:
        try:
            _goi_con()                                      # dọn gói quá một ngày
            chu = can_nhac()
            if chu and 8 <= time.localtime().tm_hour < 21 and _nhac["gui"]:
                _ghi_so(nhac_luc=time.time())
                _nhac["gui"](chu)
        except Exception as e:  # noqa: BLE001
            print("[tisa_cat_drive] nhắc: %s: %s" % (type(e).__name__, e), file=sys.stderr)
        time.sleep(3600)


# ---------------------------------------------------------------- đường API (dưới /tisa-sao-luu/: chỉ chủ máy vào được)
def gan(app, gui=None) -> None:
    import asyncio
    from fastapi import Request
    from fastapi.responses import FileResponse, JSONResponse
    from starlette.background import BackgroundTask
    globals()["Request"] = Request
    _nhac["gui"] = gui

    async def than(request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    async def lam(ham, *a):
        try:
            return JSONResponse(await asyncio.to_thread(ham, *a), headers={"cache-control": "no-store"})
        except (ValueError, OSError) as e:
            return JSONResponse({"ok": False, "error": str(e)[:300]}, status_code=400)

    @app.get("/tisa-sao-luu/api/cat-tay")
    async def _xem():
        return await lam(xem)

    @app.get("/tisa-sao-luu/api/cat-tay/uoc")
    async def _uoc():
        return await lam(uoc)

    @app.post("/tisa-sao-luu/api/cat-tay/goi")
    async def _goi(request: Request):
        return await lam(chay_goi, (await than(request)).get("kem_nang") is True)

    @app.get("/tisa-sao-luu/api/cat-tay/tep")
    async def _tep(request: Request, m: str = ""):
        g = await asyncio.to_thread(_goi_con)
        if not g or not secrets.compare_digest(str(m), g["ma"]):
            return JSONResponse({"ok": False, "error": "Gói này đã hết hạn, đóng gói lại giúp em."}, status_code=404)
        # Nút của Google lấy tệp từng khúc 2 MB: khúc nào chạm cuối tệp thì coi như đã tải đủ.
        r = re.fullmatch(r"bytes=(\d*)-(\d*)", request.headers.get("range") or "")
        cuoi = not r or not r.group(2) or int(r.group(2)) >= g["nang"] - 1
        return FileResponse(str(_cho() / g["ten"]), filename=g["ten"], media_type="application/zip",
                            headers={"cache-control": "private, no-store, no-transform", "x-content-type-options": "nosniff"},
                            background=BackgroundTask(_ghi_so, da_tai=g["ma"]) if cuoi else None)

    @app.post("/tisa-sao-luu/api/cat-tay/xong")
    async def _xong():
        return await lam(da_cat)

    @app.post("/tisa-sao-luu/api/nhan/mo")
    async def _nm(request: Request):
        return await lam(nhan_mo, (await than(request)).get("tep") or [])

    @app.post("/tisa-sao-luu/api/nhan/khuc")
    async def _nk(request: Request, ma: str = "", tep: int = 0, tu: int = 0):
        if int(request.headers.get("content-length") or 0) > KHUC:
            return JSONResponse({"ok": False, "error": "Khúc gửi lên quá lớn."}, status_code=413)
        return await lam(nhan_khuc, ma, tep, tu, await request.body())

    @app.post("/tisa-sao-luu/api/nhan/xem")
    async def _nx(request: Request):
        return await lam(nhan_xem, (await than(request)).get("ma"))

    @app.post("/tisa-sao-luu/api/nhan/dung")
    async def _nd(request: Request):
        return await lam(nhan_dung, (await than(request)).get("ma"))

    if _nhac["luong"] is None:
        _nhac["luong"] = threading.Thread(target=_vong_nhac, name="tisa-cat-drive", daemon=True)
        _nhac["luong"].start()
