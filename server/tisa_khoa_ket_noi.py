"""Khóa kết nối theo máy: nick Zalo nào, Fanpage nào thì máy nào giữ (V5.20).

Chủ 29/12/2026: "khi kết nối nhiều máy thêm 1 máy chủ nữa thì hay bị văng phải kết nối lại... bổ sung tính năng khóa phần kết nối, có nút lựa
chọn khóa và giữ kết nối này cho máy 1 hay máy phụ máy 2, như Zalo MCP agent cũng vậy (sim nào là máy nào giữ), hay trả lời Fanpage cũng vậy".

Trước đây cả nhóm chỉ có MỘT vai "Nhận khách": đổi máy chính là mọi nick Zalo, mọi Trang bị kéo sang máy mới, mà Zalo chỉ cho mỗi nick một phiên
web nên hai máy đá nhau. Từ bản này:
  - Mỗi nick Zalo, mỗi Trang, mỗi bot kênh có một dòng trong SỔ GIỮ KẾT NỐI chung của nhóm (đi qua Trạm, đã mã hóa bằng khóa bộ não). Khóa cho máy
    nào thì chỉ máy đó mở. Chưa khóa thì như cũ: Zalo theo máy nhận khách, Trang ai có thì chạy.
  - Máy không giữ thì không mở được bằng bất cứ lối nào (vòng đọc, bot, công cụ của cộng sự, nút Kiểm tra, quét QR), và nói rõ máy nào đang giữ.
  - Chuyển máy: máy đang giữ ĐÓNG trước, gửi phiên đăng nhập sang, rồi máy mới mới mở. Không phải quét QR lại. Máy đang giữ bị tắt thì chủ bấm
    "Lấy luôn", không máy nào tự ý nhảy vào.
  - Tin Fanpage vào máy nào cũng được chuyển sang đúng máy đang giữ Trang đó, máy kia tạm mất mạng thì xếp hàng gửi lại.

Danh tính ("dt"): zalo:<uid> (chưa biết uid thì zalo-kn:<id kết nối>), page:<page id>, dn:<id kết nối>, còn lại kenh:<id tài khoản kênh>.

"dn" (chủ 29/12/2026, "phần này hay bị văng... cho phép khóa lại theo máy") là kết nối phải ĐĂNG NHẬP mà mã đăng nhập tự đổi sau mỗi lần gia hạn:
HeyGen, SnapGen, Higgsfield, Apify... Mỗi máy đăng nhập riêng nên máy chưa đăng nhập cứ báo đỏ. Khóa cho máy nào thì chỉ máy đó dùng, máy kia nói
rõ máy nào đang giữ. Đổi máy giữ thì lượt đăng nhập đi theo và máy cũ xóa bản của mình, vì hai máy cùng gia hạn một mã là bị thu hồi. Loại này nằm
ở ngăn "dn" riêng trong sổ để máy còn bản cũ không thấy. Đăng nhập Google, Meta và khóa API cố định dùng chung được nên không có ở đây.
Không bật Nhiều máy thì mọi hàm ở đây trả lời "được giữ", tức là không đổi gì."""
from __future__ import annotations

import asyncio
import base64
import copy
import hashlib
import json
import os
import random
import re
import shutil
import sys
import tempfile
import threading
import time
import urllib.parse
import uuid
from pathlib import Path

from fastapi import Request
from fastapi.responses import JSONResponse

import localefmt
import tisa_chuyen_may as cm
import tisa_nhieu_may as nm

TREN_TRAM = nm.TIEN_TO_CAU_HINH + "khoa-ket-noi.json"
TIEN_TO_PHIEN = nm.TIEN_TO_CAU_HINH + "khoa-phien/"
TEP = nm.NM / "khoa-ket-noi.json"                    # bản sổ gần nhất máy này biết: {"bam", "so"}
TEP_RIENG = nm.NM / "khoa-ket-noi-may-nay.json"      # {"da_nhan": {dt: nhiệm kỳ đã nhận phiên}}
CHO_FANPAGE = nm.NM / "fanpage-cho"                  # tin Fanpage chờ gửi sang máy đang giữ, mỗi tin một tệp
PHIEN_CU = nm.NM / "phien-truoc"                     # phiên Zalo, lượt đăng nhập cũ của máy này trước khi nhận bản mới hoặc sau khi gửi đi
HOI_GIAY, HOI_NHANH = 12, 3                          # nhịp hỏi sổ; đang chuyển máy thì hỏi dày
CHO_TRAM = 180                                       # vừa khởi động mà chưa hỏi được Trạm: kết nối đã khóa chờ tối đa chừng này rồi dùng bản đã biết
LAU_CHUA_NHA = 150                                   # quá chừng này mà máy cũ chưa nhả thì trang mời bấm Lấy luôn
HAN_TIN = 24 * 3600                                  # tin Fanpage xếp hàng quá chừng này thì bỏ
KENH_BO = ("api", "web")                             # tài khoản kênh không có gì để hai máy giành nhau

_khoa = threading.RLock()
_thuc = threading.Event()
_tt = {"so": None, "bam": None, "da_hoi": False, "luc_len": time.time(), "loi": "", "luc_hoi": 0.0, "luc_bao": 0.0, "duoc": None, "tre": False, "loi_chuyen": {}}
_nho = {}                                            # bộ nhớ đệm vài giây cho đường nóng (resolved() gọi hàm này mỗi lượt chat)
_loop = [None]


class CanLayLuon(ValueError):
    """Máy đang giữ không bàn giao được lúc này: cần chủ bấm Lấy luôn."""


# ================================================================ đọc trạng thái
def _dem(ten, ham, giay=1.0):
    x = _nho.get(ten)
    if x and time.time() - x[0] < giay:
        return x[1]
    v = ham()
    _nho[ten] = (time.time(), v)
    return v


def _bat() -> bool:
    return _dem("bat", nm.dang_bat)


def _toi() -> str:
    return _dem("toi", lambda: str(nm.cau_hinh().get("may_id") or ""))


def _la_khach() -> bool:
    return "khach" in _dem("vai", nm.vai_dang_giu)


def _rong() -> dict:
    return {"lan": 0, "muc": {}, "may": {}}


def _so() -> dict:
    if _tt["so"] is None:
        d = nm._doc(TEP, {}) or {}
        so = d.get("so") if isinstance(d, dict) else None
        with _khoa:
            if _tt["so"] is None:
                _tt["so"], _tt["bam"] = (so, d.get("bam")) if isinstance(so, dict) and isinstance(so.get("muc"), dict) else (_rong(), None)
    return _tt["so"]


def _rieng() -> dict:
    d = nm._doc(TEP_RIENG, {})
    return d if isinstance(d, dict) else {}


def _ds_may() -> list:
    return [m for m in ((nm._tt.get("nhip") or {}).get("may") or []) if isinstance(m, dict) and m.get("id")]


def _may_khach() -> str:
    v = ((nm._tt.get("nhip") or {}).get("vai") or {}).get("khach") or {}
    return str(v.get("may_id") or "") or (_toi() if _la_khach() else "")


def ten_may(may_id: str) -> str:
    for m in _ds_may():
        if m["id"] == may_id:
            return str(m.get("ten") or may_id)
    if may_id and may_id == _toi():
        return nm.ten_may()
    return str(((_so().get("may") or {}).get(may_id) or {}).get("ten") or "máy khác")


def _la_dn(dt: str) -> bool:
    return str(dt).startswith("dn:")


def _ngan(so: dict, dt: str) -> dict:
    """Ngăn chứa dòng khóa của `dt`, để sửa."""
    return so.setdefault("dn", {}) if _la_dn(dt) else so["muc"]


def _moi_dong(so: dict) -> dict:
    return {**(so.get("muc") or {}), **(so.get("dn") or {})}


def _muc(dt: str):
    """Dòng khóa còn hiệu lực. Máy giữ đã bị gỡ khỏi nhóm thì coi như chưa khóa."""
    m = (_so().get("dn" if _la_dn(dt) else "muc") or {}).get(dt)
    if not isinstance(m, dict) or not m.get("may"):
        return None
    ds = _ds_may()
    if ds and m["may"] not in {x["id"] for x in ds}:
        return None
    return m


def _da_nhan(dt: str, m: dict) -> bool:
    return not m.get("phien") or (_rieng().get("da_nhan") or {}).get(dt) == m.get("ky")


def _chung():
    import tisa_dung_chung
    return tisa_dung_chung


def duoc_giu(dt: str) -> bool:
    """Máy này có được mở kết nối `dt` lúc này không."""
    if not dt or not _bat():
        return True
    m = _muc(dt)
    if m is None:
        return _la_khach() if dt.startswith("zalo") else not (_la_dn(dt) and _chung().dang_cho_nhan(dt[3:]))
    if m["may"] != _toi() or m.get("cho_nha") or not _da_nhan(dt, m):
        return False
    # Vừa bật máy mà chưa nói chuyện được với Trạm: có thể máy khác đã lấy kết nối này lúc máy này tắt. Đợi một lát rồi mới dùng bản đã biết.
    return _tt["da_hoi"] or time.time() - _tt["luc_len"] > CHO_TRAM


def giu_o(dt: str) -> str:
    """Máy giữ kết nối này ("" khi không máy nào được chỉ định)."""
    m = _muc(dt)
    if m:
        return m["may"]
    return _may_khach() if dt.startswith("zalo") else ""


def cau_giu(dt: str) -> str:
    """Câu cho người dùng khi máy này không được mở `dt`. "" khi được mở."""
    if duoc_giu(dt):
        return ""
    m, may = _muc(dt), giu_o(dt)
    cho = "Đổi máy giữ ở Hệ thống, Nhiều máy."
    if m and may == _toi():
        if m.get("cho_nha"):
            return f"Đang chờ máy {ten_may(m['cho_nha'])} đóng kết nối này rồi máy này mới mở."
        return "Đang nhận phiên đăng nhập từ máy cũ." if m.get("phien") else "Đang hỏi xem máy nào giữ kết nối này, chờ một lát."
    if not may:
        return "Đang nhận lượt đăng nhập dùng chung từ máy khác, chờ một lát." if _la_dn(dt) else "Chưa máy nào nhận khách. " + cho
    return f"Máy {ten_may(may)} đang giữ kết nối này nên máy này không mở. {cho}"


# ================================================================ danh tính
def _home(c: dict) -> str:
    """Thư mục phiên của một kết nối Zalo, đọc từ bản ghi thô hoặc bản resolved (cùng cách tính với mcp_store.resolved)."""
    h = (c.get("config") or {}).get("home_dir")
    return str(h or nm.STATE_DIR / "connector-home" / f"{c.get('connector_id')}-{c.get('slug')}")


def _so_nick(home) -> tuple:
    """accounts.json của tisa-zalo trong một thư mục phiên: (danh sách nick, tệp có bọc trong khóa "accounts" không)."""
    try:
        d = json.loads((Path(str(home)) / ".zalo-agent-cli" / "accounts.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return [], False
    ds, boc = (d.get("accounts"), True) if isinstance(d, dict) else (d, False)
    return [r for r in ds if isinstance(r, dict)] if isinstance(ds, list) else [], boc


def _ghi_kin(f: Path, chu: str) -> None:
    """Ghi tệp phiên đăng nhập: chỉ chủ máy đọc được ngay từ lúc tạo, ghi xong mới thay tệp cũ."""
    f.parent.mkdir(parents=True, exist_ok=True)
    fd, tam = tempfile.mkstemp(dir=f.parent, prefix=f.name + ".")            # mkstemp: quyền 600 từ đầu
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as g:
            g.write(chu)
        os.replace(tam, f)
    except BaseException:
        Path(tam).unlink(missing_ok=True)
        raise


def _dat_phien(home: str, uid: str, cred: str, hang: list) -> None:
    """Đặt phiên của nick `uid` vào thư mục kết nối, cho nick đó thành nick đang dùng. Lịch sử, cài đặt cạnh đó giữ nguyên."""
    goc = Path(home) / ".zalo-agent-cli"
    ds, boc = _so_nick(home)
    moi = next((dict(r) for r in hang or [] if str(r.get("ownId")) == uid), {"ownId": uid, "name": "", "proxy": None})
    if not any(str(r.get("ownId")) == uid for r in ds):
        ds.append(moi)
    for r in ds:
        r["active"] = str(r.get("ownId")) == uid
    _ghi_kin(goc / "credentials" / f"cred_{uid}.json", cred)
    _ghi_kin(goc / "accounts.json", json.dumps({"accounts": ds} if boc else ds, ensure_ascii=False, indent=2))


def _uid_home(home: str) -> str:
    def doc():
        try:
            import zalo_login
            ids = zalo_login.account_ids(home)
            if len(ids) < 2:
                return next(iter(ids), "")
            rows, _ = _so_nick(home)
            return next((str(r.get("ownId")) for r in rows if r.get("active") and str(r.get("ownId")) in ids), sorted(ids)[0])
        except Exception:  # noqa: BLE001
            return ""
    return _dem("uid " + home, doc, 3)


def _uid_theo_kn(cid: str) -> str:
    """Kết nối đi chung cấu hình nhưng máy này chưa có phiên: máy khác đã báo nick của nó trong sổ."""
    for m in (_so().get("may") or {}).values():
        for dt, x in ((m or {}).get("co") or {}).items():
            if (x or {}).get("nd") == cid and dt.startswith("zalo:"):
                return dt[5:]
    return ""


def dt_zalo(c: dict) -> str:
    uid = _uid_home(_home(c)) or _uid_theo_kn(str(c.get("id") or ""))
    return "zalo:" + uid if uid else "zalo-kn:" + str(c.get("id") or "")


def dt_kenh(a: dict) -> str:
    """Danh tính của một tài khoản kênh (bản công khai hoặc thô của channel_accounts)."""
    kenh, aid = str(a.get("channel") or ""), str(a.get("id") or "")
    if kenh == "zalo_personal":
        c = next((x for x in ds_zalo() if x["id"] == aid), None)
        return dt_zalo(c) if c else "zalo-kn:" + aid
    ext = str(a.get("external_id") or "")
    if kenh == "messenger" and ext.isdigit():
        return "page:" + ext
    return "" if kenh in KENH_BO else "kenh:" + aid


def ds_zalo() -> list:
    """Kết nối Zalo cá nhân ở bản ghi thô (không giải mã khóa nào)."""
    try:
        import mcp_store
        return [c for c in mcp_store._load().get("connections") or [] if isinstance(c, dict) and c.get("connector_id") == "zalo" and c.get("id")]
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] đọc kết nối: {type(e).__name__}: {e}", file=sys.stderr)
        return []


def dt_dn(c: dict) -> str:
    """Danh tính của kết nối phải đăng nhập riêng từng máy ("" khi không phải loại đó: khóa cố định, Google, Meta)."""
    if not isinstance(c, dict) or c.get("auth") != "oauth" or not c.get("id"):
        return ""
    import mcp_catalog
    con = mcp_catalog.get(c.get("connector_id"))
    if con is None and c.get("connector_id") != "custom":
        return ""
    ncc = str(((con or {}).get("auth") or {}).get("provider") or "").strip().lower()
    return "" if ncc in nm.OAUTH_DI_CHUNG else "dn:" + str(c["id"])


def ds_dn() -> list:
    """Kết nối phải đăng nhập riêng từng máy, ở bản ghi thô."""
    try:
        import mcp_store
        return [c for c in mcp_store._load().get("connections") or [] if dt_dn(c)]
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] đọc kết nối đăng nhập: {type(e).__name__}: {e}", file=sys.stderr)
        return []


def _dt_kn(c: dict) -> str:
    return dt_zalo(c) if (c or {}).get("connector_id") == "zalo" else dt_dn(c)


def duoc_mo(c: dict) -> bool:
    """Cho mcp_store.resolved: kết nối này có được dùng ở máy này không. Loại không khóa theo máy được thì luôn được."""
    if not _bat():
        return True
    dt = _dt_kn(c)
    return not dt or duoc_giu(dt)


def ly_do_khong_dung(c: dict) -> str:
    """Vì sao máy này không dùng kết nối `c` ("" khi được dùng)."""
    dt = _dt_kn(c) if _bat() else ""
    return cau_giu(dt) if dt else ""


def ma_bi_giu(conn_id: str) -> bool:
    """Cho oauth_mcp: lượt đăng nhập này máy khác đang giữ (hoặc đang chuyển), máy này không được dùng hay gia hạn."""
    return bool(conn_id) and _bat() and not duoc_giu("dn:" + str(conn_id))


def chan_dang_nhap(conn_id: str) -> str:
    """Câu từ chối khi bấm Đăng nhập một kết nối đang khóa cho máy khác. "" là cho đăng nhập."""
    m = _muc("dn:" + str(conn_id or "")) if _bat() else None
    if not m or m["may"] == _toi():
        return ""
    return (f"Kết nối này đang khóa cho máy {ten_may(m['may'])}. Muốn dùng ở máy này thì vào Hệ thống, Nhiều máy, chuyển sang máy này, "
            "thường không cần đăng nhập lại.")


def ly_do_chan(home: str) -> str:
    """Cho mcp_client, chốt cuối trước khi mở phiên Zalo có thư mục `home`. "" là được mở."""
    if not home or not _bat():
        return ""
    that = os.path.realpath(home)
    for c in ds_zalo():
        if os.path.realpath(_home(c)) == that:
            return cau_giu(dt_zalo(c))
    return ""


def suc_khoe() -> dict:
    """Đèn sức khỏe cho kết nối đang bật mà máy khác giữ: không phải lỗi."""
    if not _bat():
        return {}
    ra = {}
    for c in ds_zalo() + ds_dn():
        if c.get("enabled"):
            dt = _dt_kn(c)
            cau = cau_giu(dt)
            if cau:
                import tisa_goi_nho
                giu, nho = giu_o(dt), bool(tisa_goi_nho.giu_o(c))
                if nho:
                    cau = f"Máy {ten_may(giu)} đang giữ kết nối này. Cộng sự ở máy này vẫn dùng được, máy tự nhờ {ten_may(giu)} làm."
                ra[c["id"]] = {"ok": False, "kind": "may_khac", "message": cau, "checked_at": time.time(), "tools": 0, "goi_nho": nho,
                               "nhan_giu": localefmt.chu(f"{ten_may(giu)} giữ", f"Held by {ten_may(giu)}") if giu and giu != _toi() else ""}
    import tisa_goi_nho
    for cid, (giu, _x) in tisa_goi_nho.nho_tep().items():
        ra[cid] = {"ok": False, "kind": "may_khac", "message": f"Máy {ten_may(giu)} đã đăng nhập dịch vụ này. Cộng sự ở máy này vẫn dùng được, máy tự nhờ {ten_may(giu)} làm.",
                   "checked_at": time.time(), "tools": 0, "goi_nho": True, "nhan_giu": localefmt.chu(f"{ten_may(giu)} giữ", f"Held by {ten_may(giu)}")}
    return ra


# ================================================================ sổ chung trên Trạm
def _duong(dd: str, bam: str, goc: str) -> str:
    return "/tep?" + urllib.parse.urlencode({"duong_dan": dd, "bam": bam, "goc": goc})


def _dau_tram(dd: str, cho: float = 20) -> str:
    """Dấu của tệp `dd` đang có trên Trạm ("" khi chưa có). Ghi thử với dấu gốc chắc chắn sai: Trạm từ chối và báo dấu hiện tại, không ghi gì.
    Nhờ vậy không phải đổi mã Trạm, và không phải kéo cả danh sách tệp chỉ để biết một tệp."""
    try:
        nm._goi("PUT", _duong(dd, "0" * 48, "tham-do"), raw=b"", cho=cho)
    except nm.LoiTram as e:
        if e.ma == 409:
            return str((e.d or {}).get("bam_tram") or "")
        raise
    return ""


def _nhan_so(bam: str, so: dict) -> None:
    with _khoa:
        _tt.update(bam=bam, so=so)
        nm._ghi(TEP, {"bam": bam, "so": so})


def hoi(cho: float = 20) -> bool:
    """Hỏi Trạm sổ mới nhất. Trả True khi sổ vừa đổi."""
    _so()
    bam = _dau_tram(TREN_TRAM, cho)
    doi = bam != (_tt["bam"] or "")
    if doi:
        so = json.loads(nm.giai_ma(nm._khoa_nao(), nm._tai_noi_dung(bam), b"tep").decode()) if bam else _rong()
        for k in ("muc", "may"):
            if not isinstance(so.get(k), dict):
                so[k] = {}
        _nhan_so(bam, so)
    _tt.update(da_hoi=True, loi="", luc_hoi=time.time())
    return doi


def _sua(ham) -> dict:
    """Sửa sổ chung: đọc bản mới nhất, `ham(so)` sửa tại chỗ, ghi lên. Máy khác vừa ghi xen vào thì đọc lại rồi sửa lại."""
    khoa = nm._khoa_nao()
    for lan in range(8):
        hoi()
        with _khoa:
            goc, so = _tt["bam"] or "", copy.deepcopy(_so())
        cu = json.dumps(so, sort_keys=True)
        ham(so)
        if json.dumps(so, sort_keys=True) == cu:
            return so
        so["lan"] = int(so.get("lan") or 0) + 1
        noi = json.dumps(so, ensure_ascii=False, sort_keys=True).encode()
        bam = nm.dau_tep(khoa, noi)
        try:
            nm._goi("PUT", _duong(TREN_TRAM, bam, goc), raw=nm.ma_hoa(khoa, noi, b"tep"), cho=30)
        except nm.LoiTram as e:
            if e.ma != 409:
                raise
            time.sleep(0.2 + random.random() * 0.6 * (lan + 1))
            continue
        _nhan_so(bam, so)
        return so
    raise nm.LoiTram("Các máy đang cùng sửa sổ khóa, thử lại sau vài giây.")


# ================================================================ khóa, chuyển, bỏ khóa
def _ho_tro(may_id: str) -> bool:
    """Máy đó có bản biết khóa kết nối không (chính nó ghi tên vào sổ). Hạ về bản cũ thì phiên bản báo lên Trạm khác bản ghi trong sổ."""
    if may_id == _toi():
        return True
    x = (_so().get("may") or {}).get(may_id)
    if not x:
        return False
    ban = next((str(m.get("ban") or "") for m in _ds_may() if m["id"] == may_id), "")
    return not ban or ban.startswith("Đang") or ban == str(x.get("ban") or "")


def _dang_song(may_id: str) -> bool:
    return may_id == _toi() or any(m["id"] == may_id and m.get("dang_bat") for m in _ds_may())


def _biet_dn(may_id: str) -> bool:
    """Máy đó có bản biết khóa kết nối đăng nhập không (bản cũ chỉ biết Zalo, Trang, bot)."""
    return may_id == _toi() or (_ho_tro(may_id) and isinstance(((_so().get("may") or {}).get(may_id) or {}).get("dn"), dict))


def _may_da_dn(dt: str) -> list:
    """Những máy đang có lượt đăng nhập còn dùng được của `dt`."""
    con = {m["id"] for m in _ds_may()}
    ra = [mid for mid, x in (_so().get("may") or {}).items() if mid != _toi() and mid in con and (((x or {}).get("dn") or {}).get(dt) or {}).get("dn")]
    return ([_toi()] if (_dem("dn", dn_gi).get(dt) or {}).get("dn") else []) + ra


def _dang_chay_o(dt: str) -> str:
    """Trang, bot chưa khóa: máy đang thật sự chạy nó (ưu tiên máy nhận khách)."""
    co = [mid for mid, x in (_so().get("may") or {}).items() if ((x or {}).get("co") or {}).get(dt, {}).get("tt") in ("chay", "loi")]
    kh = _may_khach()
    return kh if kh in co else (co[0] if co else "")


def nguoi_giu(dt: str) -> str:
    """Máy đang giữ `dt` trên thực tế, kể cả khi chưa khóa."""
    m = _muc(dt)
    if m:
        return m.get("cho_nha") or m["may"]
    if _la_dn(dt):                                   # nhiều máy cùng đăng nhập riêng thì không máy nào là máy giữ
        co = _may_da_dn(dt)
        return co[0] if len(co) == 1 else ""
    return giu_o(dt) or _dang_chay_o(dt)


def dat(dt: str, may: str, lay_luon: bool = False) -> dict:
    """Khóa `dt` cho máy `may` (chuyển máy nếu đang ở máy khác). `may` rỗng là bỏ khóa, trở về theo máy nhận khách."""
    if not _bat():
        raise ValueError("Chưa bật Nhiều máy nên không cần khóa.")
    hoi()
    co = _tat_ca()
    if dt not in co and not _muc(dt):
        raise ValueError("Không thấy kết nối này ở máy nào.")
    if _la_dn(dt):
        return _dat_dn(dt, may, lay_luon)
    tha = not may
    if tha:
        if not _muc(dt):
            return {"ok": True}
        may = _may_khach() if dt.startswith("zalo") else nguoi_giu(dt)
        if not may:
            raise ValueError("Chưa máy nào nhận khách nên chưa bỏ khóa được.")
    if not any(m["id"] == may for m in _ds_may()):
        raise ValueError("Máy đó không còn trong nhóm.")
    if not _ho_tro(may):
        raise ValueError(f"Máy {ten_may(may)} chưa có bản biết khóa kết nối. Mở máy đó, cập nhật TISA Agent rồi khóa lại.")
    m0 = _muc(dt)
    if m0 and not tha and m0["may"] == may and not m0.get("cho_nha") and not m0.get("tha"):
        return {"ok": True, "dang_chuyen": bool(m0.get("phien"))}
    if m0 and m0.get("phien") and not lay_luon:
        raise ValueError("Kết nối này đang chuyển dở, chờ vài giây rồi bấm lại.")
    cu = nguoi_giu(dt)
    nha = ""
    if cu and cu != may:
        if not _ho_tro(cu):
            raise ValueError(f"Máy {ten_may(cu)} đang giữ kết nối này nhưng chạy bản cũ nên không tự nhả. Cập nhật TISA Agent ở máy đó trước.")
        if _dang_song(cu):
            nha = cu
        elif not lay_luon:
            raise CanLayLuon(f"Máy {ten_may(cu)} đang tắt nên không bàn giao được. Bấm Lấy luôn thì máy {ten_may(may)} mở ngay bằng phiên nó đang "
                             "có, nếu phiên đó hết hạn thì quét QR một lần.")
    if lay_luon:
        nha = ""
    toi = _toi()

    def sua(so):
        m = so["muc"].get(dt) or {}
        if tha and not nha:
            so["muc"].pop(dt, None)
            return
        moi = {"may": may, "ky": _ky_moi(m), "luc": time.time(), "boi": toi, "cho_nha": nha, "phien": None}
        if co.get(dt, {}).get("ig"):
            moi["ig"] = co[dt]["ig"]
        if tha:
            moi["tha"] = True
        so["muc"][dt] = moi
    _sua(sua)
    _tt["loi_chuyen"].pop(dt, None)
    nm.nhat_ky("khoa_ket_noi", ket_noi=dt, may=may, cho_nha=nha, bo_khoa=tha, lay_luon=lay_luon)
    _thuc.set()
    return {"ok": True, "dang_chuyen": bool(nha)}


def _ky_moi(m: dict) -> int:
    """Nhiệm kỳ mới, luôn lớn hơn mọi lần trước kể cả khi dòng khóa đã bỏ rồi khóa lại. Đếm lại từ 1 thì máy nhận tưởng gói phiên mới là gói đã nhận."""
    return max(int((m or {}).get("ky") or 0) + 1, int(time.time()))


def _dat_dn(dt: str, may: str, lay_luon: bool) -> dict:
    """Khóa một kết nối phải đăng nhập. Lượt đăng nhập chỉ đi theo khi máy mới chưa có lượt nào dùng được."""
    m0, toi = _muc(dt), _toi()
    if may and _chung().dang_chung(dt[3:]):
        raise ValueError("Kết nối này đang dùng chung cho mọi máy. Bấm Ngừng dùng chung trước rồi mới khóa cho một máy.")
    if m0 and (m0.get("cho_nha") or m0.get("phien")) and not lay_luon:
        raise ValueError("Kết nối này đang chuyển dở, chờ vài giây rồi bấm lại.")
    nha = ""
    if may:
        if not any(m["id"] == may for m in _ds_may()):
            raise ValueError("Máy đó không còn trong nhóm.")
        if m0 and m0["may"] == may and not m0.get("cho_nha"):
            return {"ok": True, "dang_chuyen": bool(m0.get("phien"))}
        co = _may_da_dn(dt)
        if may not in co and not lay_luon:
            cu = m0["may"] if m0 and m0["may"] in co else next(iter(sorted(co, key=lambda x: not _dang_song(x))), "")
            if cu and not _biet_dn(may):
                raise ValueError(f"Máy {ten_may(may)} đang chạy bản cũ nên chưa nhận được lượt đăng nhập gửi sang. Cập nhật TISA Agent ở máy đó rồi khóa lại.")
            if cu and not _dang_song(cu):
                raise CanLayLuon(f"Máy {ten_may(cu)} đang tắt nên không gửi lượt đăng nhập sang được. Bấm Lấy luôn thì máy {ten_may(may)} giữ ngay, "
                                 "rồi đăng nhập một lần ở máy đó.")
            nha = cu
    elif not m0:
        return {"ok": True}

    def sua(so):
        ds = _ngan(so, dt)
        if not may:
            ds.pop(dt, None)
            return
        ds[dt] = {"may": may, "ky": _ky_moi(ds.get(dt)), "luc": time.time(), "boi": toi, "cho_nha": nha, "phien": None}
    _sua(sua)
    _tt["loi_chuyen"].pop(dt, None)
    nm.nhat_ky("khoa_ket_noi", ket_noi=dt, may=may, cho_nha=nha, bo_khoa=not may, lay_luon=lay_luon)
    _thuc.set()
    return {"ok": True, "dang_chuyen": bool(nha)}


def khoa_het() -> dict:
    """Khóa mọi nick Zalo đang có phiên, mọi Trang và bot đang trả lời, mọi kết nối chỉ một máy đăng nhập vào đúng máy đang giữ nó lúc này."""
    hoi()
    co, viec, bo = _tat_ca(), {}, []
    for dt, x in co.items():
        if _muc(dt) or _chung().dang_chung(dt[3:]) or not (x.get("tt") or (dt.startswith("zalo:") and x.get("bat"))):
            continue
        may = nguoi_giu(dt)
        if not may:
            continue
        if not _ho_tro(may):
            bo.append(x.get("ten") or dt)
            continue
        viec[dt] = {"may": may, "ky": 1, "luc": time.time(), "boi": _toi(), "cho_nha": "", "phien": None, **({"ig": x["ig"]} if x.get("ig") else {})}

    def sua(so):
        for dt, m in viec.items():
            _ngan(so, dt).setdefault(dt, m)
    if viec:
        _sua(sua)
        nm.nhat_ky("khoa_het", so=len(viec))
        _thuc.set()
    return {"ok": True, "so": len(viec), "bo": bo}


# ================================================================ máy này có gì, đang chạy gì
def _bot_cua(aid: str) -> tuple:
    """(tên bot, bot đang bật) của tài khoản kênh `aid`."""
    try:
        import chatbot_store
        for b in _dem("bot", lambda: chatbot_store._load().get("bots") or [], 2):
            if aid in chatbot_store.account_ids_of(b):
                return str(b.get("name") or ""), bool(b.get("enabled")), str(b.get("id") or "")
    except Exception:  # noqa: BLE001
        pass
    return "", False, ""


def _tinh_zalo(c: dict, dt: str) -> str:
    if not c.get("enabled") or not duoc_giu(dt):
        return ""
    if not _uid_home(_home(c)):
        return "can_qr"
    try:
        import connect_health
        r = connect_health._state.get(c["id"])
    except Exception:  # noqa: BLE001
        r = None
    if not r:                                                # chưa tới lượt quét sức khỏe: phiên đang nối là biết chạy rồi
        import mcp_client
        return "chay" if mcp_client.pool.session_pid(c["id"]) and not mcp_client.pool.is_starting_key(c["id"]) else "moi"
    return "chay" if r.get("ok") else "can_qr" if r.get("kind") == "auth" else "loi"


def co_gi() -> dict:
    """{dt: mô tả} mọi nick Zalo, Trang, bot kênh có ở máy này. Không có khóa hay phiên nào trong đây."""
    ra = {}
    for c in sorted(ds_zalo(), key=lambda c: not c.get("enabled")):
        dt = dt_zalo(c)
        if dt in ra or (dt.startswith("zalo-kn:") and not c.get("enabled")):
            continue
        ten_bot, bat, _ = _bot_cua(c["id"])
        ra[dt] = {"loai": "zalo", "ten": str(c.get("label") or "Zalo")[:60], "ten_luc": float(c.get("label_luc") or 0), "nd": c["id"], "phien": bool(_uid_home(_home(c))),
                  "bat": bool(c.get("enabled")), "bot": ten_bot, "tt": _tinh_zalo(c, dt)}
    try:
        import channel_accounts
        import chatbot_runtime
        for a in channel_accounts._load().get("accounts") or []:
            dt = dt_kenh(a)
            if not dt or dt.startswith("zalo"):
                continue
            ten_bot, bat, bid = _bot_cua(str(a.get("id")))
            tt = ""
            if bat and duoc_giu(dt):
                st = next((x for x in chatbot_runtime.status(bid).get("accounts") or [] if x.get("account_id") == a.get("id")), None)
                tt = "" if st is None else "loi" if st.get("state") == "error" else "chay"
            meta = a.get("meta") if isinstance(a.get("meta"), dict) else {}
            ra[dt] = {"loai": "page" if dt.startswith("page:") else "bot", "kenh": str(a.get("channel") or ""), "ten": str(meta.get("bot_name") or a.get("label") or "")[:60],
                      "nd": str(a.get("id")), "phien": True, "bat": bat, "bot": ten_bot, "tt": tt,
                      **({"ig": str(meta["ig_id"])} if meta.get("ig_id") else {})}
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] đọc tài khoản kênh: {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def dn_gi() -> dict:
    """{dt: mô tả} mọi kết nối phải đăng nhập có ở máy này. "dn": máy này có lượt đăng nhập còn dùng được. Không có mã đăng nhập nào trong đây."""
    ds, ra = ds_dn(), {}
    if not ds:
        return ra
    try:
        import connect_health
        import oauth_mcp
        kho = oauth_mcp._load()
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] đọc lượt đăng nhập: {type(e).__name__}: {e}", file=sys.stderr)
        return ra
    for c in ds:
        dt, co, bat = dt_dn(c), oauth_mcp.con_dung_duoc(c["id"], kho.get(c["id"])), bool(c.get("enabled"))
        tt = ""
        if bat and duoc_giu(dt):
            r = connect_health._state.get(c["id"])
            tt = "can_dn" if not co else "moi" if not r else "chay" if r.get("ok") else "can_dn" if r.get("kind") == "auth" else "loi"
        ra[dt] = {"loai": "dn", "ten": str(c.get("label") or c.get("connector_id") or "")[:60], "nd": c["id"], "dn": co, "bat": bat, "bot": "", "tt": tt}
    return ra


def _theo_ten_moi() -> None:
    """(V5.29) Chủ đổi tên một nick Zalo ở máy nào thì mọi máy hiện tên đó: máy nào cũng ghi vào sổ tên mình đang dùng kèm lúc đặt, tên đặt sau
    cùng thắng. Máy còn bản cũ không ghi lúc đặt nên không bao giờ thắng."""
    import mcp_store
    toi, moi = _toi(), {}
    for mid, x in (_so().get("may") or {}).items():
        for dt, d in (((x or {}).get("co") or {}) if mid != toi else {}).items():
            if dt.startswith("zalo") and (d or {}).get("ten") and float(d.get("ten_luc") or 0) > moi.get(dt, (0, ""))[0]:
                moi[dt] = (float(d["ten_luc"]), str(d["ten"]))
    doi = False
    for c in ds_zalo() if moi else []:
        luc, ten = moi.get(dt_zalo(c), (0, ""))
        if luc > float(c.get("label_luc") or 0):
            doi = mcp_store.theo_ten(c["id"], ten, luc) or doi
    if doi:
        import mcp_hub
        mcp_hub.invalidate_cache()
        nm.nhat_ky("theo_ten_zalo_may_khac", so=len(moi))


def _co_may(x: dict) -> dict:
    """Mọi thứ một máy ghi trong sổ."""
    return {**((x or {}).get("co") or {}), **((x or {}).get("dn") or {})}


def _tat_ca(cua_toi: dict = None) -> dict:
    """Gộp mọi máy: {dt: mô tả}. Lấy mô tả của máy đang giữ, không có thì máy nào có cũng được."""
    ra = {}
    toi, so_may = _toi(), dict(_so().get("may") or {})
    so_may[toi] = {"co": co_gi(), "dn": dn_gi()} if cua_toi is None else cua_toi
    con = {m["id"] for m in _ds_may()} or set(so_may)
    for mid, x in so_may.items():
        if mid not in con:
            continue
        for dt, d in _co_may(x).items():
            r = ra.setdefault(dt, {**d, "o": []})
            r["o"].append(mid)
            if mid == nguoi_giu(dt):
                ra[dt] = {**d, "o": r["o"]}
            elif not r.get("ig") and d.get("ig"):
                r["ig"] = d["ig"]
    return ra


def _bao_tinh_hinh(gap: bool = False) -> None:
    """Ghi vào sổ chung máy này có gì, chỉ khi có đổi. Trạng thái chập chờn thì mỗi phút ghi nhiều nhất một lần."""
    import tisa_goi_nho
    toi, co = _toi(), co_gi()
    moi = {"ten": nm.ten_may(), "ban": cm._ban(), "co": co, "dn": dn_gi(), "chung": _chung().cua_toi(), "gn": tisa_goi_nho.cua_toi()}
    cu = dict((_so().get("may") or {}).get(toi) or {})
    cu.pop("luc", None)
    if cu == moi:
        return
    khung = lambda d: [{k: {**v, "tt": ""} for k, v in x.items()} for x in (_co_may(d), d.get("chung") or {})]
    chi_tt = not gap and bool(cu) and "gn" in cu and khung(cu) == khung(moi) and cu.get("ban") == moi["ban"]
    if chi_tt and time.time() - _tt["luc_bao"] < 60:
        return

    def sua(so):
        so["may"][toi] = {**moi, "luc": time.time()}
        con = {m["id"] for m in _ds_may()}
        for mid in [x for x in so["may"] if con and x not in con]:
            so["may"].pop(mid)
        # Biết uid rồi thì dòng khóa theo id kết nối đổi sang theo nick
        for dt, x in co.items():
            cu_dt = "zalo-kn:" + str(x.get("nd"))
            if dt.startswith("zalo:") and cu_dt in so["muc"]:
                so["muc"].setdefault(dt, so["muc"][cu_dt])
                so["muc"].pop(cu_dt)
    _sua(sua)
    if chi_tt:
        _tt["luc_bao"] = time.time()


# ================================================================ chuyển máy: bên nhả
def _tren_loop(coro, cho: float = 60):
    lp = _loop[0]
    if lp is None:
        coro.close()
        raise RuntimeError("máy chủ chưa chạy xong")
    return asyncio.run_coroutine_threadsafe(coro, lp).result(cho)


async def _dong_zalo(cid: str, home: str) -> None:
    """Đóng hẳn phiên Zalo của kết nối và chờ tiến trình chết. Đang gửi dở một tin thì chờ gửi xong."""
    import mcp_client
    import mcp_orphans
    for _ in range(40):
        if not mcp_client.pool.dang_ban_theo_key(cid):
            break
        await asyncio.sleep(0.5)
    await mcp_client.pool.close_now(cid)
    await asyncio.to_thread(mcp_orphans.reap_same_home, home)


async def _dong_bo_bot() -> dict:
    import chatbot_runtime
    return chatbot_runtime.sync_all()


def _goc_may() -> dict:
    return {"goc": str(nm.ROOT), "nha": str(Path.home()), "bo_nao": str(nm.BRAINS_DIR), "trang_thai": str(nm.STATE_DIR), "doi_quan_home": str(cm.DQ_HOME)}


def _bot_tho(aid: str) -> list:
    import chatbot_store
    return [b for b in chatbot_store._load().get("bots") or [] if aid in chatbot_store.account_ids_of(b)]


def _goi_phien(dt: str) -> dict:
    """Thứ máy mới cần để chạy `dt`: phiên Zalo hoặc bản ghi tài khoản kênh, kèm bot đang trực nó. {} khi máy này không có gì để đưa."""
    if dt.startswith("zalo"):
        ds = [c for c in ds_zalo() if dt_zalo(c) == dt]
        for c in sorted(ds, key=lambda c: not c.get("enabled")):
            uid = _uid_home(_home(c))
            f = Path(_home(c)) / ".zalo-agent-cli" / "credentials" / f"cred_{uid}.json"
            if not uid or not f.is_file():
                continue
            rows, _ = _so_nick(_home(c))
            import config as cfgmod
            ghi = ((cfgmod.read_settings().get("conversations") or {}).get("zalo_personal") or {}).get(c["id"])
            return {"loai": "zalo", "uid": uid, "id": c["id"], "ten": c.get("label") or "Zalo", "cred": f.read_text(encoding="utf-8"),
                    "hang": [r for r in rows if str(r.get("ownId")) == uid], "ghi_hop_thu": bool(ghi), "bot": _bot_tho(c["id"])}
        return {}
    import channel_accounts
    for a in channel_accounts._load().get("accounts") or []:
        if dt_kenh(a) == dt:
            tok = channel_accounts.get_token(a["id"])
            if not tok:
                return {}
            return {"loai": "kenh", "tk": {**{k: a.get(k) for k in ("id", "channel", "brain", "label", "external_id", "meta")}, "token": tok}, "bot": _bot_tho(a["id"])}
    return {}


async def _dong_dn(cid: str) -> None:
    """Đóng phiên MCP của kết nối. Đang gọi dở một công cụ thì chờ xong (tối đa 20 giây)."""
    import mcp_client
    for _ in range(40):
        if not mcp_client.pool.dang_ban_theo_key(cid):
            break
        await asyncio.sleep(0.5)
    await mcp_client.pool.close_now(cid)


def _goi_dn(dt: str) -> dict:
    """Lượt đăng nhập của `dt` ở máy này kèm bản ghi kết nối (máy mới có thể chưa có dòng này)."""
    import oauth_mcp
    import secrets_store
    c = next((c for c in ds_dn() if dt_dn(c) == dt), None)
    ma = oauth_mcp.lay_dang_nhap(c["id"]) if c else {}
    if not ma:
        return {}
    kn = {k: c.get(k) for k in ("id", "connector_id", "label", "slug", "transport", "url", "command", "args", "config", "auth", "perm", "deny_tools")}
    return {"loai": "dn", "kn": {**kn, **{k: secrets_store.decrypt_map(c.get(k) or {}) for k in ("headers", "env", "secrets")}}, "ma": ma}


def _cat_dn(cid: str) -> None:
    """Cất lượt đăng nhập đang có ở máy này (vẫn mã hóa) trước khi thay hoặc xóa."""
    import oauth_mcp
    cu = oauth_mcp._load().get(cid)
    if cu and cu.get("access_token"):
        PHIEN_CU.mkdir(parents=True, exist_ok=True)
        os.chmod(PHIEN_CU, 0o700)
        _ghi_kin(PHIEN_CU / f"dn-{re.sub(r'[^0-9A-Za-z_-]', '', cid)}-{time.strftime('%Y%m%d-%H%M%S')}.json", json.dumps(cu, ensure_ascii=False))


def _ghi_dang_gui(dt: str, ky) -> None:
    """Nhớ là máy này đang gửi lượt đăng nhập đi (ky=None: xong). Tắt máy giữa chừng thì lúc bật lại biết đường xóa bản đã gửi."""
    with _khoa:
        r = _rieng()
        d = r.setdefault("dang_gui", {})
        if ky is None:
            d.pop(dt, None)
        else:
            d[dt] = ky
        nm._ghi(TEP_RIENG, r)


def _don_dang_gui() -> None:
    """Lượt đăng nhập đã gửi sang máy khác thì xóa ở đây: giữ lại, lần nào đó hai máy cùng gia hạn một mã là nhà cung cấp thu hồi."""
    for dt, ky in list((_rieng().get("dang_gui") or {}).items()):
        m = (_so().get("dn") or {}).get(dt) or {}
        if m.get("ky") == ky and m.get("cho_nha") == _toi():
            continue                                         # chưa báo nhả xong, nhịp này gửi lại
        if m.get("may") != _toi():
            import oauth_mcp
            _cat_dn(dt[3:])
            oauth_mcp.forget(dt[3:])
        _ghi_dang_gui(dt, None)


def _nha(dt: str, m: dict) -> None:
    """Máy này đang phải nhả `dt`: đóng trước, gửi phiên sang, rồi mới báo đã nhả."""
    if _la_dn(dt):
        _tren_loop(_dong_dn(dt[3:]))
    elif dt.startswith("zalo"):
        for c in ds_zalo():
            if dt_zalo(c) == dt:
                _tren_loop(_dong_zalo(c["id"], _home(c)))
    _tren_loop(_dong_bo_bot())
    if _la_dn(dt):
        goi, phien = {} if m.get("may") in _may_da_dn(dt) else _goi_dn(dt), None      # máy mới vừa tự đăng nhập: ai dùng lượt của người đó
        if goi:
            _ghi_dang_gui(dt, m.get("ky"))
    else:
        goi, phien = _goi_phien(dt), None
    if goi:
        khoa = nm._khoa_nao()
        noi = json.dumps({**goi, "may": _goc_may(), "tu": _toi(), "ky": m.get("ky"), "luc": time.time()}, ensure_ascii=False).encode()
        dd, bam = TIEN_TO_PHIEN + hashlib.sha256(dt.encode()).hexdigest()[:24] + ".json", nm.dau_tep(khoa, noi)
        nm._goi("PUT", _duong(dd, bam, _dau_tram(dd)), raw=nm.ma_hoa(khoa, noi, b"tep"), cho=60)
        phien = {"dd": dd, "bam": bam}

    giao = {}

    def sua(so):
        x = _ngan(so, dt).get(dt)
        giao["duoc"] = bool(x and x.get("ky") == m.get("ky") and x.get("cho_nha") == _toi())
        if giao["duoc"]:
            x.update(cho_nha="", phien=phien)
    _sua(sua)
    if _la_dn(dt):
        if not giao["duoc"]:                                 # chủ vừa bấm Lấy luôn hay bỏ khóa: gói chưa tới tay ai, giữ lại bản của máy này
            _ghi_dang_gui(dt, None)
        _don_dang_gui()
    nm.nhat_ky("nha_ket_noi", ket_noi=dt, cho=m.get("may"), co_phien=bool(phien))


# ================================================================ chuyển máy: bên nhận
def _nhan_zalo(goi: dict) -> None:
    import mcp_store
    uid, ds = str(goi["uid"]), ds_zalo()
    c = next((c for c in sorted(ds, key=lambda c: not c.get("enabled")) if _uid_home(_home(c)) == uid), None)
    c = c or next((c for c in ds if c["id"] == goi.get("id")), None)
    if c is None:
        home = str(nm.STATE_DIR / "connector-home" / f"zalo-{mcp_store._slugify(goi.get('ten') or 'zalo')}-{uuid.uuid4().hex[:6]}")
        cid, loi = mcp_store.add_connection("zalo", {"label": str(goi.get("ten") or "Zalo")[:60], "config": {"home_dir": home}})
        if loi:
            raise RuntimeError(loi)
        # Giữ đúng id của máy cũ: cấu hình bot, sổ hộp thư trỏ vào id này.
        with mcp_store._LOCK:
            d = mcp_store._load()
            x = mcp_store._find(d, cid)
            if goi.get("id") and not mcp_store._find(d, goi["id"]):
                x["id"] = goi["id"]
                mcp_store._save(d)
            c = dict(x)
    dich = _home(c)
    cu = Path(dich) / ".zalo-agent-cli" / "credentials" / f"cred_{uid}.json"
    if cu.is_file():
        PHIEN_CU.mkdir(parents=True, exist_ok=True)
        os.chmod(PHIEN_CU, 0o700)
        shutil.copy2(cu, PHIEN_CU / f"{uid}-{time.strftime('%Y%m%d-%H%M%S')}.json")
    _dat_phien(dich, uid, goi["cred"], goi.get("hang") or [])
    if not c.get("enabled"):
        mcp_store.update_connection(c["id"], {"enabled": True})
    if goi.get("ghi_hop_thu"):
        import config as cfgmod
        cfg = cfgmod.read_settings()
        zp = cfg.setdefault("conversations", {}).setdefault("zalo_personal", {})
        if not zp.get(c["id"]):
            zp[c["id"]] = True
            cfgmod.write_settings(cfg)
    _nho.clear()
    _nhan_bot(goi, str(goi.get("id") or ""), c["id"])


def _nhan_dn(goi: dict) -> None:
    import mcp_store
    import oauth_mcp
    import secrets_store
    kn = goi["kn"]
    cid = str(kn["id"])
    with mcp_store._LOCK:
        d = mcp_store._load()
        x = mcp_store._find(d, cid)
        if x is None:
            cung = [c for c in d["connections"] if c.get("connector_id") == kn.get("connector_id")]
            ten, goc, i = {c.get("slug") for c in cung}, str(kn.get("slug") or "ket-noi"), 2
            while kn["slug"] in ten:
                kn["slug"], i = f"{goc}-{i}", i + 1
            d["connections"].append({**kn, **{k: secrets_store.encrypt_map(kn.get(k) or {}) for k in ("headers", "env", "secrets")},
                                     "enabled": True, "is_default": not cung})
            mcp_store._save(d)
        elif not x.get("enabled"):
            x["enabled"] = True
            mcp_store._save(d)
    _cat_dn(cid)
    oauth_mcp.dat_dang_nhap(cid, goi["ma"])
    if isinstance(_tt["duoc"], dict):        # trước đó máy này được mở mà chưa đăng nhập: coi như vừa được mở, để _ap kiểm lại và AI thấy công cụ ngay
        _tt["duoc"][cid] = (False, "")
    _nho.clear()


def _nhan_kenh(goi: dict) -> None:
    import channel_accounts
    tk = goi["tk"]
    co = channel_accounts.owner_of(str(tk.get("external_id") or ""), tk.get("channel") or "") if tk.get("external_id") else None
    co = co or next((a for a in channel_accounts._load().get("accounts") or [] if a.get("id") == tk.get("id")), None)
    if co:
        aid = co["id"]
        ok, loi = channel_accounts.update_account(aid, {"token": tk["token"], "meta": tk.get("meta") or {}, "label": tk.get("label")})
    else:
        aid, loi = channel_accounts.create_account(tk, account_id=str(tk.get("id") or ""))
        ok = bool(aid)
    if not ok:
        raise RuntimeError(loi or "không lưu được tài khoản kênh")
    _nho.clear()
    _nhan_bot(goi, str(tk.get("id") or ""), aid)


def _nhan_bot(goi: dict, id_cu: str, id_moi: str) -> None:
    """Bot đang trực kết nối ở máy cũ phải có ở máy này. Máy chính là bản gốc của cấu hình bot nên máy chính chỉ nhận bot nó chưa có."""
    if not goi.get("bot"):
        return
    import chatbot_store
    chu = json.dumps(goi["bot"], ensure_ascii=False)
    ds = json.loads(cm.sua_nhan_doi(cm._thay(chu, cm._cap_doi({"may": goi.get("may") or {}}), "json")))
    la_chinh = "cong" in nm.vai_dang_giu()
    with chatbot_store._lock:
        d, doi = chatbot_store._load(), False
        for b in ds:
            b["accounts"] = [id_moi if x == id_cu else x for x in chatbot_store.account_ids_of(b)]
            x = next((x for x in d["bots"] if x.get("id") == b.get("id")), None)
            if x is None:
                d["bots"].append(b)
                doi = True
                continue
            ids = chatbot_store.account_ids_of(x)
            if id_moi not in ids:
                x["accounts"] = ids + [id_moi]
                doi = True
            if not la_chinh and bool(x.get("enabled")) != bool(b.get("enabled")):
                x["enabled"] = bool(b.get("enabled"))
                doi = True
        if doi:
            chatbot_store._save(d)


def _bot_tu_may_chinh() -> list:
    """Chủ chỉnh bot (bật, tắt, đổi cộng sự...) ở máy chính trong lúc Trang, nick của bot khóa cho máy này. Cấu hình máy chính gửi về trước nay chỉ
    áp lúc khởi động lại, nên tắt bot ở máy chính mà máy này vẫn trả lời khách. Ở đây áp ngay cho đúng các bot máy này đang giữ. Trả id bot vừa đổi."""
    f = nm.CHO_CAU_HINH / "chatbots.json.json"
    try:
        dau = f.stat().st_mtime_ns
    except OSError:
        return []
    if _tt.get("dau_bot") == dau or "cong" in nm.vai_dang_giu():
        return []
    goi = json.loads(f.read_text(encoding="utf-8"))
    chu = base64.b64decode(goi["noi_dung"]).decode("utf-8")
    moi = json.loads(cm.sua_nhan_doi(cm._thay(chu, cm._cap_doi({"may": goi.get("may") or {}}), "json"))).get("bots") or []
    import channel_accounts
    import chatbot_store
    toi = _toi()
    cua_toi = {c["id"] for c in ds_zalo() if (_muc(dt_zalo(c)) or {}).get("may") == toi}
    cua_toi |= {a["id"] for a in channel_accounts._load().get("accounts") or [] if (_muc(dt_kenh(a)) or {}).get("may") == toi}
    doi, r = [], _rieng()
    truoc = set(r.get("bot_chinh") or [])
    with chatbot_store._lock:
        d = chatbot_store._load()
        for b in moi:
            if not isinstance(b, dict) or not cua_toi & set(chatbot_store.account_ids_of(b)):
                continue
            x = next((x for x in d["bots"] if x.get("id") == b.get("id")), None)
            if x is None:
                d["bots"].append(b)
            elif x == b:
                continue
            else:
                x.clear()
                x.update(b)
            doi.append(b["id"])
        con = {b.get("id") for b in moi if isinstance(b, dict)}
        for x in d["bots"]:                                  # bot máy chính đã xóa: tắt ở đây, không xóa
            if x.get("id") in truoc - con and x.get("enabled") and cua_toi & set(chatbot_store.account_ids_of(x)):
                x["enabled"] = False
                doi.append(x["id"])
        if doi:
            chatbot_store._save(d)
    with _khoa:
        r = _rieng()
        r["bot_chinh"] = sorted(str(x) for x in con)
        nm._ghi(TEP_RIENG, r)
    _tt["dau_bot"] = dau
    if doi:
        nm.nhat_ky("bot_theo_may_chinh", bot=doi)
    return doi


async def _nap_lai_bot(ids: list) -> None:
    import chatbot_runtime
    import chatbot_store
    for bid in ids:
        if (chatbot_store.get_bot(bid) or {}).get("enabled"):
            chatbot_runtime.start_bot(bid)
        else:
            chatbot_runtime.stop_bot(bid)


def _nhan(dt: str, m: dict) -> None:
    """Máy cũ đã nhả và gửi phiên: đặt phiên vào chỗ, rồi mới được mở."""
    goi = json.loads(nm.giai_ma(nm._khoa_nao(), nm._tai_noi_dung(m["phien"]["bam"]), b"tep").decode())
    {"zalo": _nhan_zalo, "dn": _nhan_dn}.get(goi.get("loai"), _nhan_kenh)(goi)
    with _khoa:
        r = _rieng()
        r.setdefault("da_nhan", {})[dt] = m.get("ky")
        nm._ghi(TEP_RIENG, r)
    nm.nhat_ky("nhan_ket_noi", ket_noi=dt, tu=goi.get("tu"))


def _don_sau_nhan(dt: str, m: dict) -> None:
    """Đã nhận xong: gỡ gói phiên khỏi sổ và khỏi danh sách tệp trên Trạm; đang bỏ khóa thì bỏ luôn dòng khóa."""
    def sua(so):
        x = _ngan(so, dt).get(dt)
        if x and x.get("ky") == m.get("ky"):
            x["phien"] = None
            if x.get("tha"):
                _ngan(so, dt).pop(dt)
    _sua(sua)
    if m.get("phien"):
        try:
            nm._goi("POST", "/tep/xoa", {"duong_dan": m["phien"]["dd"], "goc": m["phien"]["bam"]})
        except nm.LoiTram as e:
            nm.nhat_ky("loi_xoa_goi_phien", loi=str(e)[:120])


# ================================================================ áp vào máy đang chạy
def _duoc_hien() -> dict:
    """{id kết nối Zalo, kết nối đăng nhập hoặc tài khoản kênh: (được mở, thư mục phiên Zalo)} ở máy này."""
    ra = {c["id"]: (duoc_giu(dt_zalo(c)), _home(c)) for c in ds_zalo() if c.get("enabled")}
    ra.update({c["id"]: (duoc_giu(dt_dn(c)), "") for c in ds_dn() if c.get("enabled")})
    try:
        import channel_accounts
        for a in channel_accounts._load().get("accounts") or []:
            dt = dt_kenh(a)
            if dt and not dt.startswith("zalo"):
                ra[a["id"]] = (duoc_giu(dt), "")
    except Exception:  # noqa: BLE001
        pass
    return ra


def _ap() -> None:
    """Quyền giữ vừa đổi: đóng thứ không còn được giữ, mở thứ vừa được giữ."""
    _nho.clear()
    hien, cu = _duoc_hien(), _tt["duoc"]
    if cu is None:                                                   # lần đầu: thứ nào không được giữ mà lỡ đang mở thì đóng
        cu = {k: (True, h) for k, (_, h) in hien.items()}
        if _tt["tre"]:                                               # lúc khởi động chưa hỏi được sổ nên kết nối đã khóa bị chặn tạm: giờ mở
            cu = {k: (not ok, h) for k, (ok, h) in hien.items()}
    dong = [(k, h) for k, (ok, h) in hien.items() if not ok and cu.get(k, (True, ""))[0]]
    mo = [k for k, (ok, _) in hien.items() if ok and not cu.get(k, (False, ""))[0]]
    if not dong and not mo:
        _tt["duoc"] = hien
        return
    dn = {c["id"] for c in ds_dn()}
    for k, home in dong:
        if home:
            _tren_loop(_dong_zalo(k, home))
        elif k in dn:
            _tren_loop(_dong_dn(k))
    try:
        import connect_health
        import mcp_hub
        import npx_cache
        for k in [x for x, _ in dong] + mo:
            connect_health.forget(k)
        for k in mo:                                         # bản lõi nào đếm lần mở hỏng thì xóa đếm: hỏng lúc trước là do máy kia đang giữ
            getattr(npx_cache, "start_reset", lambda _k: None)(k)
        mcp_hub.invalidate_cache()
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] {type(e).__name__}: {e}", file=sys.stderr)
    _tren_loop(_dong_bo_bot())
    try:
        import zalo_personal_channel
        zalo_personal_channel.wake()
        kiem = [k for k in mo if hien[k][1] or k in dn]
        if kiem:
            _tren_loop(_kiem_mo(kiem), 5)
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] {type(e).__name__}: {e}", file=sys.stderr)
    _tt.update(duoc=hien, tre=False)
    nm.nhat_ky("ap_khoa_ket_noi", dong=[x for x, _ in dong], mo=mo)


async def _kiem_mo(ids: list) -> None:
    """Mở ngay kết nối vừa được giữ, khỏi chờ vòng quét sức khỏe, để đèn và bảng khóa báo đúng sau vài giây."""
    import connect_health

    async def lam():
        for k in ids:
            try:
                await connect_health.check_by_id(k)
            except Exception as e:  # noqa: BLE001
                print(f"[khoa ket noi] mở {k}: {type(e).__name__}: {e}", file=sys.stderr)
        _tt["luc_bao"] = 0.0                                 # vừa đổi máy giữ: báo kết quả lên sổ ngay, khỏi chờ nhịp ghi mỗi phút
        _thuc.set()
    asyncio.create_task(lam())


def sau_khi_quet(uid: str, cid: str) -> None:
    """Vừa quét QR xong ở máy này. Nick chưa khóa mà máy này không phải máy nhận khách: khóa luôn về máy này, không thì quét xong vẫn không chạy."""
    dt = "zalo:" + str(uid)
    _nho.clear()
    if not uid or not _bat() or _muc(dt) or _la_khach():
        _thuc.set()
        return

    def lam():
        try:
            _bao_tinh_hinh(gap=True)

            def sua(so):
                so["muc"].setdefault(dt, {"may": _toi(), "ky": 1, "luc": time.time(), "boi": _toi(), "cho_nha": "", "phien": None})
            _sua(sua)
            nm.nhat_ky("khoa_sau_khi_quet", ket_noi=dt, id=cid)
        except Exception as e:  # noqa: BLE001
            nm.nhat_ky("loi_khoa_sau_khi_quet", loi=f"{type(e).__name__}: {e}"[:200])
        _thuc.set()
    threading.Thread(target=lam, daemon=True).start()


def chan_quet(conn_id: str = "", uids=()) -> str:
    """Câu từ chối khi quét QR một nick đang KHÓA cho máy khác. Nick chưa khóa thì cho quét ở mọi máy."""
    if not _bat():
        return ""
    dts = ["zalo:" + str(u) for u in uids or ()]
    if conn_id:
        dts += [dt_zalo(c) for c in ds_zalo() if c["id"] == conn_id]
    for dt in dts:
        m = _muc(dt)
        if m and m["may"] != _toi():
            return (f"Nick này đang khóa cho máy {ten_may(m['may'])}. Quét ở đây sẽ làm máy đó văng. Muốn dùng ở máy này thì vào Hệ thống, Nhiều máy, "
                    "chuyển nick sang máy này, không cần quét lại.")
    return ""


# ================================================================ vòng nền
def _mot_vong() -> bool:
    """Một nhịp. Trả True khi đang có việc chuyển máy dính tới máy này (nhịp sau hỏi dày)."""
    hoi()
    _nho.clear()
    toi, dang = _toi(), False
    _don_dang_gui()
    for dt, m in list(_moi_dong(_so()).items()):
        if not isinstance(m, dict):
            continue
        try:
            if m.get("cho_nha") == toi and m.get("may") != toi:
                dang = True
                _nha(dt, m)
            elif m.get("may") == toi and m.get("cho_nha"):
                dang = True
            elif m.get("may") == toi and m.get("phien"):
                dang = True
                if not _da_nhan(dt, m):
                    _nhan(dt, m)
                _don_sau_nhan(dt, m)
            elif m.get("may") == toi and m.get("tha"):
                _don_sau_nhan(dt, m)                          # bỏ khóa mà máy cũ không có gì để gửi
            else:
                continue
            _tt["loi_chuyen"].pop(dt, None)
        except Exception as e:  # noqa: BLE001 - một kết nối lỗi không chặn kết nối khác, nhịp sau thử lại
            chu = f"{type(e).__name__}: {e}"[:200]
            if _tt["loi_chuyen"].get(dt) != chu:
                nm.nhat_ky("loi_chuyen_ket_noi", ket_noi=dt, loi=chu)
            _tt["loi_chuyen"][dt] = chu
    try:
        _chung().mot_vong()
    except Exception as e:  # noqa: BLE001 - phần dùng chung lỗi không được chặn phần khóa
        _chung()._bao_loi("", e)
    _ap()
    try:
        doi = _bot_tu_may_chinh()
        if doi:
            _nho.clear()
            _tren_loop(_nap_lai_bot(doi))
    except Exception as e:  # noqa: BLE001
        nm.nhat_ky("loi_bot_theo_may_chinh", loi=f"{type(e).__name__}: {e}"[:200])
        _tt["dau_bot"] = (nm.CHO_CAU_HINH / "chatbots.json.json").stat().st_mtime_ns if (nm.CHO_CAU_HINH / "chatbots.json.json").is_file() else None
    try:
        _theo_ten_moi()
    except Exception as e:  # noqa: BLE001
        nm.nhat_ky("loi_theo_ten_zalo", loi=f"{type(e).__name__}: {e}"[:200])
    try:
        import tisa_goi_nho
        tisa_goi_nho.xem_doi()
    except Exception as e:  # noqa: BLE001
        nm.nhat_ky("loi_goi_nho", loi=f"{type(e).__name__}: {e}"[:200])
    _bao_tinh_hinh(gap=dang)
    return dang


def _vong() -> None:
    loi_gan = ""
    while True:
        cho = HOI_GIAY
        try:
            if nm.dang_bat():
                if _mot_vong():
                    cho = HOI_NHANH
                loi_gan = ""
            elif _tt["duoc"] is not None:                    # vừa rời Nhiều máy: mọi thứ mở lại như cũ
                _ap()
                _tt["duoc"] = None
        except Exception as e:  # noqa: BLE001
            _tt["loi"] = f"{type(e).__name__}: {e}"[:200]
            if _tt["loi"] != loi_gan:
                loi_gan = _tt["loi"]
                nm.nhat_ky("loi_khoa_ket_noi", loi=loi_gan)
            try:
                _ap()                                        # Trạm không trả lời: vẫn áp theo bản sổ đã biết (hết thời gian chờ lúc khởi động)
            except Exception as e2:  # noqa: BLE001
                print(f"[khoa ket noi] {type(e2).__name__}: {e2}", file=sys.stderr)
        _thuc.wait(cho)
        _thuc.clear()


def khi_khoi_dong() -> None:
    """Gọi trong nm.khi_khoi_dong, trước khi kênh nào mở: hỏi sổ ngay để không mở nhầm nick máy khác đã lấy lúc máy này tắt."""
    _nho.clear()
    _tt.update(luc_len=time.time(), da_hoi=False, tre=False)
    if not nm.dang_bat():
        return
    for lan in range(2):
        try:
            hoi(cho=6)
            return
        except Exception as e:  # noqa: BLE001
            _tt["loi"] = f"{type(e).__name__}: {e}"[:200]
    _tt["tre"] = True
    nm.nhat_ky("khoi_dong_chua_hoi_duoc_so_khoa", loi=_tt["loi"])


# ================================================================ tin Fanpage: đưa tới đúng máy giữ
def _dt_entry(obj: str, eid: str) -> str:
    """Danh tính của một phần webhook Meta: Trang, hoặc Trang đứng sau tài khoản Instagram."""
    if obj != "instagram":
        return "page:" + eid
    for dt, m in (_so().get("muc") or {}).items():
        if isinstance(m, dict) and str(m.get("ig") or "") == eid:
            return dt
    return ""


def _san_sang(dt: str) -> bool:
    """Máy này giữ Trang và bot của nó đã lên (vừa nhận bàn giao thì chờ bot lên, quá 2 phút vẫn không lên thì xử lý như thường)."""
    if not duoc_giu(dt):
        return False
    import messenger_bot
    m, pid = _muc(dt) or {}, dt[5:]
    return pid in messenger_bot._REGISTRY or pid in getattr(messenger_bot, "_WAITING", ()) or time.time() - float(m.get("luc") or 0) > 120


def _tach(raw: bytes) -> list:
    """[(dt, phần webhook chỉ còn Trang đó)] cho các Trang đang KHÓA trong một webhook. [] khi không có gì phải xét."""
    try:
        d = json.loads(raw.decode("utf-8") or "{}")
        obj, ra = str(d.get("object") or "page"), []
        for e in d.get("entry") or []:
            dt = _dt_entry(obj, str((e or {}).get("id") or ""))
            if dt and _muc(dt):
                ra.append((dt, {**d, "entry": [e]}))
        return ra
    except (ValueError, AttributeError, UnicodeDecodeError):
        return []


async def nhan_webhook(raw: bytes, sig: str, headers, hop_le: bool, payload=None) -> tuple:
    """Cho main.messenger_webhook. Trả (mã HTTP, phần máy này xử lý hoặc None). Mã 0 là cứ làm như cũ.

    `hop_le`: chữ ký đã khớp một app của máy này. Máy không có khóa ứng dụng của Trang thì không kiểm được, nhưng Trang đang khóa cho máy khác thì
    đưa sang, máy đó tự kiểm chữ ký."""
    if not _bat():
        return 0, payload
    khoa = _tach(raw)
    chi = headers.get("x-tisa-page", "")
    if headers.get("x-tisa-chuyen", "") and chi:             # máy khác trong nhóm chuyển sang: chỉ làm đúng Trang được chuyển, không chuyển tiếp nữa
        if not hop_le:
            return 0, payload
        cua = next((p for dt, p in khoa if dt == chi), None)
        if cua is None or not _san_sang(chi):
            _thuc.set()                                      # sổ ở máy này chưa kịp mới, hoặc chưa nhận bàn giao xong: máy kia giữ tin, lát gửi lại
            return 503, None
        return 0, cua
    if not khoa:
        return 0, payload
    ngoai = [(dt, p) for dt, p in khoa if giu_o(dt) != _toi() or not _san_sang(dt)]
    if not ngoai:
        return 0, payload
    if not hop_le:
        if len(ngoai) != len(khoa) or any(giu_o(dt) == _toi() for dt, _ in ngoai):
            return 0, payload
        for dt, _ in ngoai:                                  # chưa kiểm được chữ ký thì không cất vào hàng chờ, trả nguyên câu trả lời của máy giữ
            ma = await _gui_sang(dt, raw, sig)
            if ma != 200:
                return ma or 503, None
        return 200, None
    for dt, _ in ngoai:
        f = _cat_tin(dt, raw, sig)
        asyncio.create_task(_gui_tin(f))
    bo = {str(e.get("id")) for _, p in ngoai for e in p["entry"]}
    return 0, {**(payload or {}), "entry": [e for e in (payload or {}).get("entry") or [] if str((e or {}).get("id")) not in bo]}


def _cat_tin(dt: str, raw: bytes, sig: str) -> Path:
    CHO_FANPAGE.mkdir(parents=True, exist_ok=True)
    f = CHO_FANPAGE / f"{time.time():.3f}-{uuid.uuid4().hex[:6]}.json"
    nm._ghi(f, {"dt": dt, "raw": base64.b64encode(raw).decode(), "sig": sig, "luc": time.time(), "lan": 0, "ke": 0})
    return f


async def _gui_sang(dt: str, raw: bytes, sig: str) -> int:
    """Gửi nguyên thân và chữ ký sang máy đang giữ. Trả mã HTTP, 0 khi không tới được."""
    may = giu_o(dt)
    url = next((str(m.get("dia_chi") or "") for m in _ds_may() if m["id"] == may), "")
    if not url:
        return 0
    import httpx
    try:
        async with httpx.AsyncClient(timeout=20) as c:
            r = await c.post(url.rstrip("/") + "/messenger/webhook", content=raw, headers={
                "content-type": "application/json", "x-hub-signature-256": sig, "x-tisa-chuyen": _toi(), "x-tisa-page": dt, "user-agent": "tisa-bot"})
        return r.status_code
    except httpx.HTTPError:
        return 0


_dang_gui = set()


async def _gui_tin(f: Path) -> bool:
    """Đưa một tin đang chờ tới đúng máy giữ LÚC NÀY (có thể đã đổi so với lúc nhận). Trả True khi xong và đã bỏ khỏi hàng chờ."""
    if f.name in _dang_gui:
        return False
    _dang_gui.add(f.name)
    try:
        d = await asyncio.to_thread(nm._doc, f, None)
        if not isinstance(d, dict):
            f.unlink(missing_ok=True)
            return True
        dt, raw, xong, ma = d["dt"], base64.b64decode(d["raw"]), False, 0
        m = _muc(dt)
        if m is None or m["may"] == _toi():
            if m is None or _san_sang(dt):
                import messenger_bot
                p = next((p for x, p in _tach(raw) if x == dt), None) or _mot_trang(raw, dt)
                if p:
                    await messenger_bot.handle_webhook(p)
                xong = True
        else:
            ma = await _gui_sang(dt, raw, d.get("sig") or "")
            xong = ma == 200
        if xong or time.time() - float(d.get("luc") or 0) > HAN_TIN:
            if not xong:
                nm.nhat_ky("bo_tin_fanpage_qua_han", ket_noi=dt, ma=ma)
            f.unlink(missing_ok=True)
            return xong
        d["lan"] = int(d.get("lan") or 0) + 1
        d["ke"] = time.time() + min(300, 3 * 2 ** min(d["lan"], 7))
        nm._ghi(f, d)
        if d["lan"] in (3, 10):
            nm.nhat_ky("tin_fanpage_dang_cho", ket_noi=dt, may=giu_o(dt), ma=ma, lan=d["lan"])
        return False
    except Exception as e:  # noqa: BLE001
        print(f"[khoa ket noi] chuyển tin Fanpage: {type(e).__name__}: {e}", file=sys.stderr)
        return False
    finally:
        _dang_gui.discard(f.name)


def _mot_trang(raw: bytes, dt: str):
    """Như _tach nhưng cho Trang vừa được bỏ khóa trong lúc tin còn chờ."""
    try:
        d = json.loads(raw.decode("utf-8"))
        ds = [e for e in d.get("entry") or [] if str((e or {}).get("id")) == dt[5:]]
        return {**d, "entry": ds} if ds else None
    except (ValueError, AttributeError):
        return None


async def _vong_tin() -> None:
    while True:
        await asyncio.sleep(3)
        try:
            for f in sorted(CHO_FANPAGE.glob("*.json"))[:50] if CHO_FANPAGE.is_dir() else []:
                d = await asyncio.to_thread(nm._doc, f, None)
                if not isinstance(d, dict) or float(d.get("ke") or 0) <= time.time():
                    await _gui_tin(f)
        except Exception as e:  # noqa: BLE001
            print(f"[khoa ket noi] hàng chờ Fanpage: {type(e).__name__}: {e}", file=sys.stderr)


# ================================================================ trang Nhiều máy
def bang() -> dict:
    """Dữ liệu cho bảng "Máy nào giữ kết nối nào"."""
    if not _bat():
        return {"ok": True, "bat": False}
    cua_toi = {"co": co_gi(), "dn": dn_gi()}
    co, so, toi = _tat_ca(cua_toi), _so(), _toi()
    may = [{"id": m["id"], "ten": m.get("ten") or m["id"], "dang_bat": bool(m.get("dang_bat")) or m["id"] == toi, "ho_tro": _ho_tro(m["id"]), "ho_tro_dn": _biet_dn(m["id"]), "nay": m["id"] == toi}
           for m in _ds_may()]
    ra = []
    co = {dt: x for dt, x in co.items() if not (_la_dn(dt) and _chung().dang_chung(dt[3:]))}      # dùng chung thì nằm ở phần riêng của trang
    for dt in set(co) | {k for k in (so.get("muc") or {}) if _muc(k)}:           # kết nối đăng nhập đã xóa ở mọi máy thì khỏi hiện
        x, m = co.get(dt) or {"loai": dt.split(":")[0].replace("-kn", ""), "ten": dt.split(":", 1)[1], "o": []}, _muc(dt)
        giu = m["may"] if m else nguoi_giu(dt)
        cho = (m or {}).get("cho_nha") or ""
        # Trạng thái lấy của chính máy đang giữ; máy tắt thì trạng thái cũ không còn đúng
        cua = _co_may(cua_toi if giu == toi else (so.get("may") or {}).get(giu)).get(dt) or {}
        tt = cua.get("tt") or ""
        if m and (cho or m.get("phien")):
            tt = "dang_chuyen"
        elif giu and not _dang_song(giu):
            tt = "may_tat"
        elif m and dt.startswith("zalo") and not cua.get("phien"):
            tt = "can_qr"
        elif m and _la_dn(dt):                       # máy giữ còn bản cũ thì không biết nó đã đăng nhập chưa
            tt = "chua_ro" if not _biet_dn(giu) else tt or ("can_dn" if cua and not cua.get("dn") else "")
        lau = bool(m) and tt == "dang_chuyen" and time.time() - float(m.get("luc") or 0) > LAU_CHUA_NHA
        ra.append({"dt": dt, "loai": x.get("loai"), "kenh": x.get("kenh") or "", "ten": x.get("ten") or dt, "bot": x.get("bot") or "", "bot_bat": bool(x.get("bat")),
                   "giu": giu, "khoa": bool(m) and not (m or {}).get("tha"), "tt": tt, "cho_nha": cho, "lau": lau, "o": x.get("o") or [], "da_dn": _may_da_dn(dt) if _la_dn(dt) else [],
                   "loi": _tt["loi_chuyen"].get(dt, "")})
    thu = {"zalo": 0, "page": 1, "dn": 2}
    ra.sort(key=lambda r: (thu.get(r["loai"], 3), not (r["khoa"] or r["tt"]), not r["bot_bat"], r["ten"].lower()))
    cho_tin = len(list(CHO_FANPAGE.glob("*.json"))) if CHO_FANPAGE.is_dir() else 0
    return {"ok": True, "bat": True, "may_id": toi, "may": may, "khach": _may_khach(), "muc": ra, "loi": _tt["loi"], "da_hoi": _tt["da_hoi"], "tin_cho": cho_tin, "chung": _chung().bang()}


def gan(app) -> None:
    import tisa_goi_nho
    tisa_goi_nho.gan(app)

    def _loi(e, **kw):
        return JSONResponse({"ok": False, "loi": str(e), **kw}, status_code=400)

    @app.get("/tisa-nhieu-may/api/khoa")
    async def _bang():
        return await asyncio.to_thread(bang)

    @app.post("/tisa-nhieu-may/api/khoa")
    async def _dat(req: Request):
        try:
            b = await req.json()
        except Exception:  # noqa: BLE001
            b = {}
        dt = str(b.get("dt") or "")
        if not re.fullmatch(r"(zalo|zalo-kn|page|kenh|dn):[\w\-]{1,80}", dt):
            return _loi("Thiếu kết nối cần khóa.")
        try:
            return await asyncio.to_thread(dat, dt, str(b.get("may") or ""), bool(b.get("lay_luon")))
        except CanLayLuon as e:
            return _loi(e, can_lay_luon=True)
        except (ValueError, nm.LoiTram) as e:
            return _loi(e)

    @app.post("/tisa-nhieu-may/api/khoa-het")
    async def _het():
        try:
            return await asyncio.to_thread(khoa_het)
        except (ValueError, nm.LoiTram) as e:
            return _loi(e)

    @app.post("/tisa-nhieu-may/api/chung")
    async def _dung_chung(req: Request):
        try:
            b = await req.json()
        except Exception:  # noqa: BLE001
            b = {}
        dc, viec, cid = _chung(), str(b.get("viec") or ""), str(b.get("id") or "")
        if viec in ("bat", "tat") and not re.fullmatch(r"[\w\-]{1,80}", cid):
            return _loi("Thiếu kết nối cần dùng chung.")
        if not _bat():
            return _loi("Máy này chưa bật Nhiều máy.")
        try:
            ham = {"bat": lambda: dc.bat(cid), "tat": lambda: dc.tat(cid, str(b.get("giu") or _toi())), "het": dc.bat_het, "thoi_tu_them": dc.tat_tu_them}.get(viec)
            return await asyncio.to_thread(ham) if ham else _loi("Không hiểu việc cần làm.")
        except (ValueError, nm.LoiTram) as e:
            return _loi(e)

    @app.on_event("startup")
    async def _bat_dau():
        _loop[0] = asyncio.get_running_loop()
        threading.Thread(target=_vong, name="tisa-khoa-ket-noi", daemon=True).start()
        asyncio.create_task(_vong_tin())
