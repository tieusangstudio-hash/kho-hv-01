"""tisa_link_may.py - Mỗi máy một link cố định, nhân viên một link riêng (V5.26, chủ 29/12/2026: "link này là vô máy 1, link này là vô máy 2,
tự động tạo ra tên miền cho phù hợp"; "phần link để nhân viên sử dụng cũng phải gọn gàng, tự động làm luôn").

Trước đây cả nhóm máy dùng chung địa chỉ của Trạm, Trạm nhớ máy đang chọn bằng cookie. Cookie dùng chung cho cả trình duyệt nên mở hai thẻ vẫn ra một
máy, muốn sang máy kia phải bấm đổi qua đổi lại.

Hai cách tạo link, người dùng chỉ bấm một nút, về sau thêm máy là máy mới tự có link:
  - "mien": có tên miền trên Cloudflare và máy đã đăng nhập (cert.pem, nút Đăng nhập Cloudflare từ V4.20). may1.tenmien.com, may2.tenmien.com,
    nhanvien.tenmien.com trỏ thẳng vào đường hầm của từng máy. Một máy có quyền thì làm được cho cả nhóm.
  - "cua": không có tên miền. Dựng sẵn vài Worker nhỏ (tram/cua-tisa.js) trong tài khoản Cloudflare đang giữ Trạm, mỗi cái một link miễn phí
    may1.<tài khoản>.workers.dev. Có tên miền thì gắn được tên miền vào các cửa này.
Máy đã có địa chỉ cố định từ trước (tên miền riêng, tisaagent.com) thì dùng luôn địa chỉ đó.

Sổ link chung cả nhóm nằm trên Trạm, mã hóa như bộ não. Máy bản cũ bỏ qua tệp này, không hỏng gì.

Vào thẳng khỏi gõ mật khẩu: đang đăng nhập ở máy này mà bấm Mở máy kia thì máy này đưa một vé dùng MỘT lần, sống 90 giây, mã hóa bằng khóa bộ não chỉ
các máy trong nhóm có. Máy kia chỉ nhận khi đang dùng đúng tài khoản, mật khẩu, bảo mật 2 lớp như máy này; khác một thứ là hiện màn đăng nhập như thường.
Địa chỉ nhân viên chỉ có trang nhân viên, không có chỗ đăng nhập của chủ."""
from __future__ import annotations

import asyncio
import base64
import copy
import hashlib
import json
import random
import re
import secrets
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

import tisa_chuyen_may as cm
import tisa_nhieu_may as nm

try:
    from fastapi import Request
except Exception:  # noqa: BLE001
    Request = None

TREN_TRAM = nm.TIEN_TO_CAU_HINH + "link-may.json"
TEP = nm.NM / "link-may.json"
MOT_MINH = "may-nay"                       # mã của máy này khi chưa bật Nhiều máy (vẫn làm được link nhân viên)
SO_CUA = 4                                 # số cửa máy dựng sẵn, để máy thêm sau có link ngay mà không phải đăng nhập Cloudflare lại
NHAN_NV = "nhanvien"
VE_SONG = 90
VONG_GIAY = 45
CHO_CHON = 600
CANH = "104.16.132.229"                    # một máy chủ biên của Cloudflare, chỉ dùng khi không hỏi được địa chỉ của Trạm

_khoa = threading.RLock()
_tt = {"so": None, "bam": "", "nghi_toi": 0.0, "hong": 0, "loi": ""}
_viec: dict = {}
_kiem: dict = {}                           # link -> {"tt", "luc", "dang"}
_ve_da_dung: dict = {}
_LEN = time.time()
_nho_host = {"luc": 0.0, "host": ""}


class LoiLink(ValueError):
    """Lỗi đọc được cho người dùng."""


# ================================================================ sổ link
def _rong() -> dict:
    return {"may": {}, "nv": {}, "cua": [], "cap": {}, "cach": "", "mien": "", "chung": ""}


def _chuan(d) -> dict:
    ra = _rong()
    for k, v in (d if isinstance(d, dict) else {}).items():
        if k not in ra or isinstance(v, type(ra[k])):
            ra[k] = v
    return ra


def so() -> dict:
    with _khoa:
        if _tt["so"] is None:
            d = nm._doc(TEP, {}) or {}
            _tt["so"], _tt["bam"] = _chuan(d.get("so")), str(d.get("bam") or "")
        return copy.deepcopy(_tt["so"])


def _cat(bam: str, d: dict) -> None:
    with _khoa:
        _tt["so"], _tt["bam"] = _chuan(d), bam
        nm._ghi(TEP, {"bam": bam, "so": d})
        _nho_host["luc"] = 0.0


def nhan(khoa: bytes, r: dict, goc: dict) -> None:
    """Một dòng của Trạm thuộc sổ link (vòng đồng bộ gọi)."""
    so()
    if not r.get("xoa") and r["bam"] != _tt["bam"]:
        _cat(r["bam"], json.loads(nm.giai_ma(khoa, nm._tai_noi_dung(r["bam"]), b"tep")))
    goc[TREN_TRAM] = r["bam"]


def sua(ham) -> dict:
    """Sửa sổ: `ham(so)` sửa tại chỗ. Máy khác vừa ghi xen vào thì lấy bản mới rồi sửa lại. Chưa bật Nhiều máy thì sổ chỉ nằm ở máy này."""
    for lan in range(8):
        cu = so()
        moi = copy.deepcopy(cu)
        ham(moi)
        if moi == cu and (_tt["bam"] or not nm.dang_bat()):
            return moi
        if not nm.dang_bat():
            _cat("", moi)
            return moi
        khoa = nm._khoa_nao()
        noi = json.dumps(moi, ensure_ascii=False, sort_keys=True).encode()
        bam = nm.dau_tep(khoa, noi)
        try:
            nm._goi("PUT", "/tep?" + urllib.parse.urlencode({"duong_dan": TREN_TRAM, "bam": bam, "goc": _tt["bam"]}), raw=nm.ma_hoa(khoa, noi, b"tep"), cho=30)
        except nm.LoiTram as e:
            if e.ma != 409:
                raise
            b = str((e.d or {}).get("bam_tram") or "")
            if b:
                _cat(b, json.loads(nm.giai_ma(khoa, nm._tai_noi_dung(b), b"tep")))
            else:
                with _khoa:
                    _tt["bam"] = ""
            time.sleep(0.1 + random.random() * 0.4 * lan)
            continue
        _cat(bam, moi)
        return moi
    raise LoiLink("Các máy đang cùng sửa sổ link, thử lại sau vài giây.")


# ================================================================ máy nào, link nào
def toi() -> str:
    return str(nm.cau_hinh().get("may_id") or "") if nm.dang_bat() else MOT_MINH


def ds_may() -> list:
    """Các máy của nhóm theo thứ tự vào nhóm: máy đầu là số 1, máy thứ hai là số 2."""
    if not nm.dang_bat():
        return [{"id": MOT_MINH, "ten": nm.ten_may(), "dia_chi": nm.dia_chi_may(), "dang_bat": True, "ban": cm._ban(), "tao": 0}]
    return sorted((nm._tt.get("nhip") or {}).get("may") or [], key=lambda m: (m.get("tao") or 0, str(m.get("id"))))


def _co_dinh(url: str) -> bool:
    import tisa_meta_dia_chi
    return tisa_meta_dia_chi.co_dinh(url)


def link_cua(m: dict, s: dict) -> str:
    """Link cố định của một máy: link đã tạo, không thì địa chỉ cố định máy đó có sẵn. "" khi chưa có."""
    rieng = (s["may"].get(m.get("id")) or {}).get("link") or ""
    dc = str(m.get("dia_chi") or "").rstrip("/")
    if dc and any(x["id"] != m.get("id") and str(x.get("dia_chi") or "").rstrip("/") == dc for x in ds_may()):
        dc = ""                                                       # hai máy cùng một địa chỉ thì địa chỉ đó không chỉ riêng máy nào
    return rieng or (dc if _co_dinh(dc) else "")


def may_chinh() -> str:
    if not nm.dang_bat():
        return MOT_MINH
    return str((((nm._tt.get("nhip") or {}).get("vai") or {}).get("cong") or {}).get("may_id") or "")


def may_nhan_vien(s: dict) -> str:
    """Máy đang giữ tài khoản nhân viên: máy đã chọn, không thì máy nhiều tài khoản nhất, bằng nhau thì máy chính."""
    ids = [m["id"] for m in ds_may()]
    if s["nv"].get("may_id") in ids:
        return s["nv"]["may_id"]
    chinh = may_chinh()
    return max(ids, key=lambda i: (int((s["may"].get(i) or {}).get("so_nv") or 0), i == chinh), default="")


def link_nhan_vien(s: dict) -> str:
    """Link gửi nhân viên. Có địa chỉ riêng thì gọn một tên miền, chưa có thì là trang /nv/ của máy đang giữ tài khoản nhân viên."""
    mid = may_nhan_vien(s)
    host = s["nv"].get("host") or ""
    if host and s["nv"].get("may_id") == mid:
        return "https://" + host + ("" if (s["may"].get(mid) or {}).get("ve") else "/nv/")
    m = next((x for x in ds_may() if x["id"] == mid), None)
    goc = link_cua(m, s) if m else ""
    return goc + "/nv/" if goc else ""


def _host(url: str) -> str:
    return (urllib.parse.urlparse(url or "").hostname or "").lower()


def host_nhan_vien() -> str:
    """Tên miền chỉ dành cho nhân viên (hỏi ở mọi lượt gọi nên nhớ vài giây)."""
    if time.time() - _nho_host["luc"] > 5:
        s = so()
        _nho_host.update(luc=time.time(), host=s["nv"].get("host") or "")
    return _nho_host["host"]


def dau_may(may_id: str) -> str:
    return hashlib.sha256(("tisa-link:" + str(may_id)).encode()).hexdigest()[:16]


def _so_nhan_vien() -> int:
    try:
        import tisa_cong_su_ai
        import tisa_nhan_vien
        return sum(1 for x in tisa_nhan_vien._ds() if x.get("id") != tisa_cong_su_ai.ID)
    except Exception:  # noqa: BLE001
        return 0


def _tin_may_nay() -> dict:
    """Điều các máy khác cần biết để tạo link cho máy này. `ham`: đường hầm nhận mọi tên miền trỏ vào (kiểu TISA Agent tự tạo)."""
    import remote_tunnel as rt
    import tisa_cf_ten_mien as tm
    sec = rt.section()
    tid = ""
    if sec.get("enabled") and sec.get("mode") == "token" and sec.get("chay_url"):
        tid = (rt.token_info(str(sec.get("token") or "")) or {}).get("tunnel_id", "")
    return {"ham": tid, "so_nv": _so_nhan_vien(), "cert": str(tm.doc_cert().get("zone_id") or "")[:12], "ve": 1}


def _bao_minh() -> None:
    tin, mid = _tin_may_nay(), toi()

    def ham(s):
        if mid != MOT_MINH and MOT_MINH in s["may"]:                 # vừa bật Nhiều máy: link làm lúc còn chạy một mình theo máy vào nhóm
            s["may"].setdefault(mid, {}).update(s["may"].pop(MOT_MINH))
            if s["nv"].get("may_id") == MOT_MINH:
                s["nv"]["may_id"] = mid
        s["may"].setdefault(mid, {}).update(tin)
        con = {m["id"] for m in ds_may()} | {mid}
        if nm.dang_bat() and len(con) > 1:
            for k in [k for k in s["may"] if k not in con]:          # máy đã gỡ khỏi nhóm
                s["may"].pop(k)
    if {k: (so()["may"].get(mid) or {}).get(k) for k in tin} != tin:
        sua(ham)


# ================================================================ cách 1: tên miền có sẵn, trỏ thẳng vào đường hầm
def _cloudflared() -> str:
    import remote_tunnel as rt
    return rt.find_binary() or rt.install_binary()


def _ten_mien_cert() -> str:
    import tisa_cf_ten_mien as tm
    try:
        return str(asyncio.run(tm.thong_tin_dang_nhap()).get("ten_mien") or "")
    except Exception:  # noqa: BLE001
        return ""


def _chon_ten(binary: str, tid: str, goc: str, mien: str, tranh: set) -> str:
    """Trỏ <goc>.<mien> về đường hầm. Tên đang bận thì thử tên kế, không bao giờ ghi đè bản ghi của việc khác."""
    import tisa_cf_ten_mien as tm
    for nhan_ in (goc, goc + "-tisa", goc + "-bot", "tisa-" + goc, f"{goc}-{secrets.token_hex(2)}"):
        h = f"{nhan_}.{mien}"
        if h in tranh:
            continue
        try:
            tm.tro_ten(binary, tid, h)
            return h
        except tm.TenDaDung:
            continue
    raise LoiLink(f"Các tên {goc} trên {mien} đều đang dùng cho việc khác.")


def _nhan_ham(token: str, host: str) -> None:
    """Máy này chuyển sang đường hầm cố định vừa tạo cho nó."""
    import config as cfgmod
    import remote_tunnel as rt
    cfgmod.update_settings({rt.SETTINGS_KEY: {"enabled": True, "mode": "token", "token": token, "hostname": host, "chay_url": True}})
    rt.MANAGER.start()
    nm.nhat_ky("link_co_dinh", host=host)


def _lam_mien(mien: str, bao) -> list:
    """Tạo link cho mọi máy chưa có bằng quyền Cloudflare của máy này. Trả danh sách việc chưa làm được (chữ cho người dùng)."""
    import tisa_cf_ten_mien as tm
    binary, s, ds, mid = _cloudflared(), so(), ds_may(), toi()
    tranh, con = {_host(link_cua(m, s)) for m in ds} - {""}, []
    so_ban = {int(k[1]) for k in (re.fullmatch(r"may(\d+)(?:-\w+)?\." + re.escape(mien), h) for h in tranh) if k}      # máy đã mang tên may1 thì máy khác bắt đầu từ may2
    for thu, m in enumerate(ds, 1):
        e = s["may"].get(m["id"]) or {}
        cu = link_cua(m, s)
        if e.get("link") or re.fullmatch(r"may\d+\." + re.escape(mien), _host(cu)) or (cu and not nm.dang_bat()):
            continue
        i = next(n for n in range(1, len(ds) + len(so_ban) + 2) if n not in so_ban)
        bao(20 + 55 * thu // (len(ds) + 1), f"Đang tạo link cho {m.get('ten')}...")
        if e.get("ham"):
            h = _chon_ten(binary, e["ham"], f"may{i}", mien, tranh)
        elif cu:
            continue                                                  # đã có địa chỉ cố định do nơi khác quản: dùng luôn, không đổi
        elif not e.get("ve"):
            con.append(f"{m.get('ten')} cần cập nhật TISA Agent, cập nhật xong link tự có.")
            continue
        else:
            tid, _ = tm.tao_ham(binary, "tisabot-" + dau_may(m["id"])[:12])
            h = _chon_ten(binary, tid, f"may{i}", mien, tranh)
            token = tm.lay_token(binary, tid)
            if m["id"] == mid:
                _nhan_ham(token, h)
            else:
                sua(lambda s, k=m["id"], t=token, h=h: s["cap"].__setitem__(k, {"token": t, "host": h}))
        tranh.add(h)
        so_ban.add(i)
        sua(lambda s, k=m["id"], h=h: s["may"].setdefault(k, {}).__setitem__("link", "https://" + h))
    bao(85, "Đang tạo link nhân viên...")
    con += _lam_nhan_vien(binary, mien)
    return con


def _lam_nhan_vien(binary: str, mien: str) -> list:
    import tisa_cf_ten_mien as tm
    s = so()
    mid = may_nhan_vien(s)
    ham, nv = (s["may"].get(mid) or {}).get("ham") or "", s["nv"]
    if not ham or (nv.get("host") and nv.get("ham") == ham):
        return []
    cu = nv.get("host") or ""
    if cu.endswith("." + mien):
        tm.tro_ten(binary, ham, cu, ghi_de=True)                       # tên do chính mình tạo, chỉ đổi máy đứng sau
        h = cu
    else:
        h = _chon_ten(binary, ham, NHAN_NV, mien, set())
    sua(lambda s: s["nv"].update(may_id=mid, host=h, ham=ham))
    return []


# ================================================================ cách 2: cửa trên Cloudflare, không cần tên miền
def _goi_cua(url: str, duong: str, body=None, cho: float = 20) -> dict:
    c = nm.cau_hinh()
    h = {"User-Agent": "tisa-bot", "Accept": "application/json", "Content-Type": "application/json",
         "Authorization": "Bearer %s.%s" % (c.get("may_id"), nm._giai_may(c.get("khoa") or ""))}
    req = urllib.request.Request(url.rstrip("/") + "/_cua" + duong, data=None if body is None else json.dumps(body).encode(), headers=h)
    with urllib.request.urlopen(req, timeout=cho) as r:
        return json.loads(r.read().decode() or "{}")


def _gan_cua() -> None:
    """Máy nào chưa có link thì nhận một cửa còn trống; cửa nhân viên trỏ vào máy giữ tài khoản nhân viên."""
    s, ds = so(), ds_may()
    ids = {m["id"] for m in ds}
    for i, m in enumerate(ds, 1):
        if link_cua(m, s):
            continue
        trong = [c for c in s["cua"] if c.get("loai") == "may" and c.get("may_id") not in ids]
        cua = next((c for c in trong if c.get("so") == i), trong[0] if trong else None)
        if not cua:
            raise LoiLink("Hết link dựng sẵn. Bấm Tạo link để dựng thêm.")
        _goi_cua(cua["goc"], "/dat", {"may_id": m["id"]})

        def ham(s, ten=cua["ten"], k=m["id"]):
            for c in s["cua"]:
                if c.get("ten") == ten:
                    c["may_id"] = k
                    s["may"].setdefault(k, {})["link"] = c["url"]
        s = sua(ham)
    nv = next((c for c in s["cua"] if c.get("loai") == "nhanvien"), None)
    mid = may_nhan_vien(s)
    if nv and mid and (nv.get("may_id") != mid or s["nv"].get("host") != _host(nv["url"])):
        _goi_cua(nv["goc"], "/dat", {"may_id": mid})

        def ham2(s):
            for c in s["cua"]:
                if c.get("loai") == "nhanvien":
                    c["may_id"] = mid
            s["nv"] = {"may_id": mid, "host": _host(nv["url"])}
        sua(ham2)


def dung_cua(token: str, mien: dict = None, bao=None, api: str = "") -> None:
    """Dựng cửa cho các máy và cho nhân viên bằng một quyền Cloudflare vừa được cấp. Gọi lại là cập nhật, không đẻ thêm."""
    import tisa_tram_cf as tcf
    bao = bao or (lambda pt, chu: None)
    _tt["nghi_toi"] = time.time() + 180                                # cửa chưa mở xong thì vòng tự làm đừng chen vào
    cf = tcf.CF(token, api or tcf.API)
    bao(20, "Đang tìm kho của nhóm máy...")
    o = tcf.tram_o_dau(cf, str(nm.cau_hinh().get("tram") or ""))
    s = so()
    cua = [dict(c) for c in s["cua"]]
    can = [("may", i) for i in range(1, max(SO_CUA, len(ds_may()) + 1) + 1)] + [("nhanvien", 0)]
    for n, (loai, i) in enumerate(can):
        bao(25 + 45 * n // len(can), "Đang tạo link nhân viên..." if loai == "nhanvien" else f"Đang tạo link máy {i}...")
        c = next((c for c in cua if c.get("loai") == loai and c.get("so") == i), None)
        if not c:
            goc = NHAN_NV if loai == "nhanvien" else f"may{i}"
            ten = next(t for t in (goc, "tisa-" + goc, f"tisa-{goc}-{secrets.token_hex(2)}") if t not in o["co"])
            url = f"https://{ten}.{o['sd']}.workers.dev"
            c = {"ten": ten, "loai": loai, "so": i, "goc": url, "url": url, "may_id": ""}
            cua.append(c)
        tcf.dua_cua(cf, o["acc"], o["ten"], c["ten"], loai)
        if mien and not c["url"].endswith("." + mien["ten"]):
            goc = NHAN_NV if loai == "nhanvien" else f"may{i}"
            for t in (goc, goc + "-tisa", goc + "-bot"):
                if tcf.gan_mien_cua(cf, o["acc"], c["ten"], mien["id"], f"{t}.{mien['ten']}"):
                    c["url"] = f"https://{t}.{mien['ten']}"
                    break

    def ham(s):
        cu = {c.get("ten"): c.get("may_id") for c in s["cua"]}
        s["cua"] = [{**c, "may_id": cu.get(c["ten"]) or c.get("may_id") or ""} for c in cua]
        s["cach"], s["mien"] = "cua", (mien or {}).get("ten") or s["mien"]
        for c in s["cua"]:                                            # vừa gắn tên miền: link của máy và nhân viên đổi theo
            if c["loai"] == "may" and c["may_id"] in s["may"]:
                s["may"][c["may_id"]]["link"] = c["url"]
            if c["loai"] == "nhanvien" and c["may_id"]:
                s["nv"] = {"may_id": c["may_id"], "host": _host(c["url"])}
    sua(ham)
    bao(75, "Đang chờ link sẵn sàng...")
    for lan in range(30):
        try:
            for c in cua:
                _goi_cua(c["goc"], "/chao")
            break
        except (urllib.error.URLError, OSError, ValueError):
            if lan == 29:
                raise LoiLink("Link đã tạo nhưng Cloudflare chưa mở. Đợi vài phút, TISA Agent tự gắn tiếp.")
            time.sleep(3)
    bao(92, "Đang gắn link vào từng máy...")
    _tt["nghi_toi"] = 0.0
    _gan_cua()


# ================================================================ việc bấm nút
class _Huy(Exception):
    pass


def trang_thai_viec() -> dict:
    return {k: _viec.get(k) for k in ("dang_chay", "gd", "phan_tram", "chu", "link", "ma", "loi", "mien", "con")} if _viec else {}


def bat_dau(tu_xa: bool = False, cach: str = "") -> dict:
    """Nút Tạo link. Máy đã đăng nhập Cloudflare theo tên miền thì làm ngay; chưa thì mở trang Cloudflare xin phép một lần."""
    import tisa_cf_ten_mien as tm
    if _viec.get("dang_chay"):
        return trang_thai_viec()
    co_cert = bool(tm.doc_cert())
    if cach not in ("mien", "cua"):
        cach = "mien" if co_cert else "cua"
    if cach == "mien" and not co_cert:
        raise LoiLink("Máy này chưa đăng nhập Cloudflare cho tên miền nào.")
    if cach == "cua" and not nm.dang_bat():
        raise LoiLink("Bật Nhiều máy trước, hoặc đăng nhập Cloudflare cho tên miền của anh/chị.")
    _viec.clear()
    _viec.update(dang_chay=True, gd="lam", phan_tram=5, chu="Đang bắt đầu...", link="", ma="", loi="", mien=[], con=[], huy=False)
    threading.Thread(target=_lam, args=(cach, tu_xa), name="tisa-link-tao", daemon=True).start()
    return trang_thai_viec()


def _lam(cach: str, tu_xa: bool) -> None:
    phien = None

    def bao(pt, chu, gd="lam", link="", ma=""):
        if _viec.get("huy"):
            raise _Huy()
        _viec.update(gd=gd, phan_tram=int(pt), chu=chu, link=link, ma=ma)
    try:
        _bao_minh()
        if cach == "mien":
            mien = _ten_mien_cert()
            if not mien:
                raise LoiLink("Chưa đọc được tên miền từ lượt đăng nhập Cloudflare của máy này. Kiểm tra mạng rồi thử lại.")
            sua(lambda s: s.update(cach="mien", mien=mien))
            _viec["con"] = _lam_mien(mien, bao)
        else:
            import tisa_cf_dang_nhap as dn
            import tisa_tram_cf as tcf
            phien = dn.Phien(nm.NM / "cf-tam-link")
            try:
                token = phien.dang_nhap(bao=lambda chu, link="", ma="": bao(8, chu, "dang_nhap", link, ma), dung=lambda: bool(_viec.get("huy")), tu_xa=tu_xa)
            except dn.LoiDangNhap as e:
                if _viec.get("huy"):
                    raise _Huy() from e
                raise LoiLink(str(e)) from e
            mien, ds = None, tcf.ten_mien_co(tcf.CF(token, tcf.API))
            if ds:
                _viec.update(mien=[z["ten"] for z in ds], chon=None)
                het = time.time() + CHO_CHON
                while _viec.get("chon") is None:
                    if time.time() > het:
                        raise LoiLink("Chưa chọn tên miền. Bấm Tạo link để làm lại.")
                    bao(15, "Chọn tên miền cho link.", "chon")
                    time.sleep(0.4)
                mien = next((z for z in ds if z["ten"] == _viec["chon"]), None)
            dung_cua(token, mien, bao)
        _viec.update(gd="xong", phan_tram=100, chu="Đã có link cho từng máy.", dang_chay=False)
    except _Huy:
        _viec.clear()
    except Exception as e:  # noqa: BLE001
        nm.nhat_ky("loi_tao_link", loi=f"{type(e).__name__}: {e}"[:300])
        _viec.update(gd="loi", loi=str(e)[:300], link="", ma="", dang_chay=False)
    finally:
        if phien:
            phien.xong()


def sau_khi_bat(token: str, bao=None) -> None:
    """Vừa bật Nhiều máy, quyền Cloudflare còn trong tay: dựng link luôn. Hỏng thì thôi, Nhiều máy vẫn chạy, bấm Tạo link sau cũng được."""
    import tisa_cf_ten_mien as tm
    try:
        nm.nhip()
        _bao_minh()
        mien = _ten_mien_cert() if tm.doc_cert() else ""              # máy đã gắn tên miền từ trước thì theo tên miền đó
        if mien:
            sua(lambda s: s.update(cach="mien", mien=mien))
            _lam_mien(mien, bao or (lambda pt, chu: None))
        else:
            dung_cua(token, None, bao)
    except Exception as e:  # noqa: BLE001
        nm.nhat_ky("loi_tao_link", loi=f"{type(e).__name__}: {e}"[:300])


def chon_may_nhan_vien(may_id: str) -> None:
    """Nhân viên vào máy nào. Link giữ nguyên, chỉ đổi máy đứng sau."""
    s = so()
    m = next((x for x in ds_may() if x["id"] == may_id), None)
    if not m:
        raise LoiLink("Máy này không còn trong nhóm.")
    if s["nv"].get("host") and s["cach"] == "mien":
        import tisa_cf_ten_mien as tm
        ham = (s["may"].get(may_id) or {}).get("ham")
        if not ham:
            raise LoiLink(f"{m.get('ten')} chưa nhận được link nhân viên này. Cập nhật TISA Agent ở máy đó rồi chọn lại.")
        if not tm.doc_cert():
            raise LoiLink("Mở trang này ở máy đã đăng nhập Cloudflare rồi chọn lại.")
        tm.tro_ten(_cloudflared(), ham, s["nv"]["host"], ghi_de=True)
        sua(lambda s: s["nv"].update(may_id=may_id, ham=ham))
        return
    sua(lambda s: s["nv"].update(may_id=may_id))
    if s["cach"] == "cua":
        _gan_cua()


def doi_ten(may_id: str, ten: str) -> str:
    """Đặt tên khác cho link (may_id rỗng: link nhân viên). Link cũ vẫn vào được, không ai bị hỏng dấu trang."""
    import tisa_cf_ten_mien as tm
    s = so()
    if s["cach"] != "mien" or not tm.doc_cert():
        raise LoiLink("Mở trang này ở máy đã đăng nhập Cloudflare rồi đổi tên.")
    ham = s["nv"].get("ham") if not may_id else (s["may"].get(may_id) or {}).get("ham")
    if not ham:
        raise LoiLink("Link này do nơi khác quản, chưa đổi tên ở đây được.")
    h = f"{tm.chuan_nhan(ten)}.{s['mien']}"
    try:
        tm.tro_ten(_cloudflared(), ham, h)
    except tm.TenDaDung:
        raise LoiLink(f"Tên {h} đang dùng cho việc khác. Chọn tên khác.") from None
    if h in ({_host(link_cua(m, s)) for m in ds_may()} if not may_id else {s["nv"].get("host")}):
        raise LoiLink("Tên này đang là link khác trong nhóm. Chọn tên khác.")
    sua((lambda s: s["nv"].update(host=h)) if not may_id else (lambda s: s["may"].setdefault(may_id, {}).__setitem__("link", "https://" + h)))
    return h


# ================================================================ tự lo về sau
def _nguoi_lam(s: dict) -> bool:
    """Chỉ một máy tự tạo link cho cả nhóm, để hai máy không cùng tạo trùng."""
    ung = [m["id"] for m in ds_may() if m.get("dang_bat") and (s["may"].get(m["id"]) or {}).get("ve")
           and (s["cach"] != "mien" or (s["may"].get(m["id"]) or {}).get("cert"))]
    return bool(ung) and ung[0] == toi()


def mot_vong() -> None:
    if not nm.dang_bat() and not TEP.is_file():
        return
    if nm.dang_bat() and (nm._tt.get("tien_do") or not ds_may()):       # đang nhận bộ não, hoặc chưa nói chuyện được với Trạm
        return
    _bao_minh()
    s, mid = so(), toi()
    cap = s["cap"].get(mid)
    if cap:
        _nhan_ham(cap["token"], cap["host"])
        sua(lambda s: s["cap"].pop(mid, None))
        _bao_minh()
        s = so()
    if not s["cach"] or _viec.get("dang_chay") or time.time() < _tt["nghi_toi"] or not _nguoi_lam(s):
        return
    thieu = [m for m in ds_may() if not link_cua(m, s) and (s["cach"] == "cua" or (s["may"].get(m["id"]) or {}).get("ve"))]
    nv = s["may"].get(may_nhan_vien(s)) or {}
    thieu_nv = bool(nv.get("ham")) and s["nv"].get("ham") != nv.get("ham") if s["cach"] == "mien" else not s["nv"].get("host")
    if not thieu and not thieu_nv:
        return
    try:
        _lam_mien(s["mien"], lambda pt, chu: None) if s["cach"] == "mien" else _gan_cua()
        _tt["hong"] = 0
        nm.nhat_ky("tu_tao_link", may=[m.get("ten") for m in thieu], nhan_vien=thieu_nv)
    except Exception:
        _tt["hong"] += 1
        _tt["nghi_toi"] = time.time() + min(600, VONG_GIAY * 2 ** _tt["hong"])      # mạng chập chờn thì thử lại sớm, Cloudflare từ chối hoài thì thưa dần
        raise


def _vong() -> None:
    time.sleep(15)
    while True:
        try:
            mot_vong()
            _tt["loi"] = ""
        except Exception as e:  # noqa: BLE001
            loi = f"{type(e).__name__}: {e}"[:200]
            if loi != _tt["loi"]:
                nm.nhat_ky("loi_link_may", loi=loi)
            _tt["loi"] = loi
        time.sleep(VONG_GIAY)


# ================================================================ link đã mở được chưa
def _hoi_link(link: str, duong: str, cho: float = 8):
    """Hỏi thẳng máy chủ biên Cloudflare bằng tên của link, KHÔNG tra DNS: tên vừa tạo mà tra sớm thì mạng nhớ là không có, tới 30 phút."""
    import socket
    import httpx
    u = urllib.parse.urlparse(link)
    if u.scheme != "https":
        return httpx.get(link + duong, timeout=cho, trust_env=False)
    if not hasattr(_hoi_link, "ip"):
        try:
            _hoi_link.ip = socket.getaddrinfo(_host(nm.cau_hinh().get("tram") or "") or "api.cloudflare.com", 443, socket.AF_INET)[0][4][0]
        except OSError:
            _hoi_link.ip = CANH
    with httpx.Client(timeout=cho, trust_env=False) as c:
        return c.get(f"https://{_hoi_link.ip}{duong}", headers={"Host": u.hostname}, extensions={"sni_hostname": u.hostname})


def _kiem_link(link: str, may_id: str) -> None:
    tt = "cho"
    try:
        r = _hoi_link(link, "/tisa-nhieu-may/nhan/may")
        try:
            dau = str(r.json().get("may") or "") if r.status_code == 200 else ""
        except (ValueError, AttributeError):
            dau = ""
        if dau:
            tt = "tot" if dau == dau_may(may_id) else "sai"
        elif _hoi_link(link, "/health").status_code == 200:            # máy bản cũ chưa biết tự xưng tên
            tt = "tot"
    except Exception:  # noqa: BLE001 - chưa mở được thì hỏi lại sau
        pass
    _kiem[link] = {"tt": tt, "luc": time.time(), "dang": False}


def _tinh_link(link: str, may_id: str, dang_bat: bool = True) -> str:
    """"tot" vào được, "cho" đang mở, "sai" trỏ nhầm máy, "tat" máy tắt, "" chưa có link. Kiểm ở luồng nền, trang không phải đợi."""
    if not link:
        return ""
    if not dang_bat:
        return "tat"
    goc = "https://" + _host(link) if link.startswith("https") else link.split("/nv/")[0]
    k = _kiem.get(goc) or {"tt": "cho", "luc": 0.0, "dang": False}
    if not k["dang"] and time.time() - k["luc"] > (120 if k["tt"] == "tot" else 4):
        _kiem[goc] = {**k, "dang": True}
        threading.Thread(target=_kiem_link, args=(goc, may_id), name="tisa-link-kiem", daemon=True).start()
    return k["tt"]


def cho_trang() -> dict:
    import tisa_cf_ten_mien as tm
    s, ds = so(), ds_may()
    mid_nv, l_nv = may_nhan_vien(s), link_nhan_vien(s)
    may = []
    for m in ds:
        l = link_cua(m, s)
        may.append({"id": m["id"], "ten": m.get("ten") or "", "la_nay": m["id"] == toi(), "dang_bat": bool(m.get("dang_bat")), "link": l, "host": _host(l),
                    "tt": _tinh_link(l, m["id"], bool(m.get("dang_bat"))), "so_nv": (s["may"].get(m["id"]) or {}).get("so_nv"),
                    "cu": not (s["may"].get(m["id"]) or {}).get("ve"),
                    "doi_duoc": bool(s["cach"] == "mien" and (s["may"].get(m["id"]) or {}).get("ham"))})
    cho = next((x for x in may if x["id"] == mid_nv), None)
    cert = bool(tm.doc_cert())
    return {"ok": True, "bat": nm.dang_bat(), "may": may, "cach": s["cach"], "mien": s["mien"], "co_cert": cert, "chung": s["chung"], "viec": trang_thai_viec(),
            "nv": {"link": l_nv, "gon": l_nv.removeprefix("https://").rstrip("/"), "rieng": bool(s["nv"].get("host")), "may_id": mid_nv, "ten_may": (cho or {}).get("ten") or "",
                   "tt": _tinh_link(l_nv, mid_nv, bool((cho or {}).get("dang_bat"))), "doi_duoc": bool(s["cach"] == "mien" and s["nv"].get("ham") and cert)}}


# ================================================================ vé vào thẳng
def tao_ve(den: str) -> str:
    import config as cfgmod
    dau = cfgmod._auth_fp()
    if not dau or not nm.dang_bat():
        return ""
    noi = {"den": den, "luc": time.time(), "so": secrets.token_hex(12), "dau": hashlib.sha256(("tisa-ve:" + dau).encode()).hexdigest()}
    return base64.urlsafe_b64encode(nm.ma_hoa(nm._khoa_nao(), json.dumps(noi).encode(), b"tisa-ve-vao")).decode().rstrip("=")


def dung_ve(ve: str) -> bool:
    import hmac
    import config as cfgmod
    try:
        d = json.loads(nm.giai_ma(nm._khoa_nao(), base64.urlsafe_b64decode(ve + "=" * (-len(ve) % 4)), b"tisa-ve-vao"))
        dau, luc, ma = cfgmod._auth_fp(), float(d["luc"]), str(d["so"])
    except Exception:  # noqa: BLE001 - vé hỏng, vé của nhóm khác
        return False
    nay = time.time()
    if not dau or d.get("den") != toi() or abs(nay - luc) > VE_SONG or luc < _LEN:      # trước lần khởi động này thì không biết vé đã dùng chưa
        return False
    if not hmac.compare_digest(str(d.get("dau") or ""), hashlib.sha256(("tisa-ve:" + dau).encode()).hexdigest()):
        return False
    with _khoa:
        for k in [k for k, t in _ve_da_dung.items() if nay - t > 3 * VE_SONG]:
            _ve_da_dung.pop(k)
        if ma in _ve_da_dung:
            return False
        _ve_da_dung[ma] = nay
    return True


# ================================================================ địa chỉ nhân viên: chỉ có trang nhân viên
class ChiNhanVien:
    """Ở địa chỉ dành cho nhân viên, trang gốc là trang nhân viên và không có chỗ đăng nhập của chủ. Địa chỉ khác không đổi gì."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") != "http":
            return await self.app(scope, receive, send)
        req = Request(scope)
        host = host_nhan_vien()
        if not (req.headers.get("x-tisa-cua") == "nhanvien" or (host and cm._host_cua(req) == host)):
            return await self.app(scope, receive, send)
        duong = scope.get("path") or "/"
        if (duong.startswith("/auth/") and duong != "/auth/status") or (duong.startswith("/tisa-nhieu-may/") and duong != "/tisa-nhieu-may/nhan/may"):
            from fastapi.responses import JSONResponse
            return await JSONResponse({"ok": False, "error": "Địa chỉ này chỉ dành cho nhân viên."}, status_code=403)(scope, receive, send)
        if duong == "/" and not self._vao_thang(req):
            scope = {**scope, "path": "/nv/", "raw_path": b"/nv/"}
        return await self.app(scope, receive, send)

    @staticmethod
    def _vao_thang(req) -> bool:
        """Tài khoản Nâng cao đã đăng nhập thì trang gốc là giao diện chính theo quyền của họ."""
        try:
            import tisa_nhan_vien as nvm
            import tisa_phan_quyen as pq
            nv = nvm._nv_cua(req)
            return bool(nv and pq.con_hieu_luc(nv)[0] and pq.trang_cua(nv))
        except Exception:  # noqa: BLE001
            return False


# ================================================================ đường dẫn
def gan(app, tai_may=None, cap_phien=None) -> None:
    from fastapi.responses import JSONResponse, RedirectResponse

    def loi(e, ma=400):
        return JSONResponse({"ok": False, "loi": str(e)}, status_code=ma)

    async def than(req):
        try:
            d = await req.json()
            return d if isinstance(d, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    def o_day(req) -> bool:
        try:
            return bool(tai_may(req)) if tai_may else not cm.truy_cap(req)["qua_ten_mien"]
        except Exception:  # noqa: BLE001
            return False

    async def lam(ham, *a):
        try:
            kq = await asyncio.to_thread(ham, *a)
            return {"ok": True, "kq": kq}
        except Exception as e:  # noqa: BLE001 - LoiLink, LoiCF, LoiTram, mạng
            if not isinstance(e, ValueError):
                nm.nhat_ky("loi_link_may", loi=f"{type(e).__name__}: {e}"[:200])
            return loi(e)

    app.add_middleware(ChiNhanVien)
    DEN = {"gan-ai": "/tisa-cai-vps/ai"}                            # nơi được mở thẳng ở máy kia, ngoài danh sách này thì về trang chính

    @app.get("/tisa-nhieu-may/api/link")
    async def _link(req: Request):
        h = cm._host_cua(req)
        if req.headers.get("x-tram-tisa") == "1" and h and nm.dang_bat() and so()["chung"] != "https://" + h:
            threading.Thread(target=lambda: sua(lambda s: s.update(chung="https://" + h)), daemon=True).start()
        return await asyncio.to_thread(cho_trang)

    @app.post("/tisa-nhieu-may/api/link/tao")
    async def _tao(req: Request):
        b = await than(req)
        return await lam(bat_dau, not o_day(req), str(b.get("cach") or ""))

    @app.post("/tisa-nhieu-may/api/link/chon")
    async def _chon(req: Request):
        _viec["chon"] = str((await than(req)).get("mien") or "")
        return {"ok": True}

    @app.post("/tisa-nhieu-may/api/link/huy")
    async def _huy():
        if _viec.get("dang_chay"):
            _viec["huy"] = True
        else:
            _viec.clear()
        return {"ok": True}

    @app.post("/tisa-nhieu-may/api/link/nhan-vien")
    async def _nv(req: Request):
        return await lam(chon_may_nhan_vien, str((await than(req)).get("may_id") or ""))

    @app.post("/tisa-nhieu-may/api/link/doi-ten")
    async def _doi(req: Request):
        b = await than(req)
        return await lam(doi_ten, str(b.get("may_id") or ""), str(b.get("ten") or ""))

    @app.get("/tisa-nhieu-may/mo/{may_id}")
    async def _mo(req: Request, may_id: str, den: str = ""):
        """Mở một máy ở thẻ mới. Đang đăng nhập ở đây thì vào thẳng máy kia."""
        import config as cfgmod
        s = so()
        m = next((x for x in ds_may() if x["id"] == may_id), None)
        if not m:
            return loi("Máy này không còn trong nhóm.", 404)
        goc = link_cua(m, s)
        if not goc:                                                     # chưa có link riêng: đi qua Trạm như trước
            return RedirectResponse(f"{nm.cau_hinh().get('tram')}/_tram/chon/{urllib.parse.quote(may_id)}", status_code=302)
        ve, den = "", den if den in DEN else ""
        if (s["may"].get(may_id) or {}).get("ve") and cfgmod.valid_session(req.cookies.get("tisa_session", "")):
            ve = await asyncio.to_thread(tao_ve, may_id)
        return RedirectResponse(goc + ("/tisa-nhieu-may/nhan/mo?ve=" + ve + ("&den=" + den if den else "") if ve else DEN.get(den, "/")), status_code=302, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})

    # ---- không cần đăng nhập: máy tự xưng dấu của mình (để kiểm link trỏ đúng máy), và nhận vé vào thẳng
    @app.get("/tisa-nhieu-may/nhan/may")
    async def _may():
        return JSONResponse({"may": dau_may(toi())}, headers={"Cache-Control": "no-store"})

    @app.get("/tisa-nhieu-may/nhan/mo")
    async def _nhan_ve(req: Request, ve: str = "", den: str = ""):
        import config as cfgmod
        r = RedirectResponse(DEN.get(den, "/"), status_code=303, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})
        if cap_phien and not cfgmod.valid_session(req.cookies.get("tisa_session", "")) and len(ve) < 2000 and await asyncio.to_thread(dung_ve, ve):
            return cap_phien(req, r)
        return r

    threading.Thread(target=_vong, name="tisa-link-may", daemon=True).start()
