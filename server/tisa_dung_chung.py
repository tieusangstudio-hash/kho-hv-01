"""tisa_dung_chung.py - nhiều máy và VPS dùng CHUNG một lượt đăng nhập MCP, một khóa API mà không máy nào bị văng (V6.15).

Chủ 30/12/2026: "có cách nào giữ API và MCP khi nối trên máy 1 nhưng máy 2 và máy 1 hoặc VPS vẫn dùng chung mà không bị văng ra không".

Vì sao trước đây không dùng chung được: HeyGen, SnapGen, Higgsfield, Canva... phát mã mới ở MỖI lần gia hạn và hủy mã cũ. Hai máy cùng giữ một mã
rồi tự gia hạn là máy sau dùng lại mã đã hủy, nhà cung cấp thu hồi luôn cả lượt đăng nhập. Nên từ V4.67 mỗi máy phải đăng nhập riêng, V5.28 thêm
cách khóa cho đúng một máy.

Cách làm ở đây: cả nhóm giữ MỘT gói đăng nhập trên Trạm, mã hóa bằng khóa bộ não (Trạm không đọc được).
  - Máy nào cần gia hạn thì lấy VÉ trước, vé số nhỏ nhất được làm, máy kia đợi rồi lấy đúng mã mới đó dùng tiếp (_lay_ve). Mỗi mã gia hạn chỉ
    đúng một máy được dùng, kho chung chậm hay nhanh cũng vậy.
  - Chỉ gia hạn từ mã đang nằm trong gói chung. Trạm không trả lời thì chờ, không gia hạn liều: thà đợi vài phút còn hơn mất đăng nhập ở mọi máy.
  - Gia hạn xong mà chưa gửi lên được thì giữ lượt, gửi tiếp tới khi được. Máy khác đợi. Máy giữ lượt tắt hẳn quá lâu thì máy khác mới nhận lượt.
  - Đăng nhập lại ở MỘT máy là mọi máy có ngay. Khóa API đổi ở một máy cũng vậy.
  - Đăng nhập Google, Meta không đổi mã nên không cần xin lượt, chỉ cần đưa sang.
Thứ chỉ cho một máy mở (Zalo cá nhân) thì máy khác gọi nhờ, xem tisa_goi_nho.py.

Sổ chung (tisa_khoa_ket_noi) có thêm: so["chung"] = {id kết nối: {"luc", "boi"} hoặc {"tat": 1, "giu": máy giữ lại}}, so["chung_het"] = mọi kết nối
hợp lệ tự vào danh sách. Máy còn bản cũ không đọc hai ngăn này nên không rối."""
from __future__ import annotations

import asyncio
import copy
import hashlib
import json
import sys
import threading
import time

import tisa_chuyen_may as cm
import tisa_khoa_ket_noi as kkn
import tisa_nhieu_may as nm

TEP = nm.NM / "dung-chung.json"          # {"muc": {id: {"ky": đời gói đã khớp, "dau": dấu bản trên máy lúc đó}}, "bo": [id chủ đã ngắt ở máy này]}
CHO_LUOT = 40                            # giây một việc đang cần kết nối chịu đợi máy khác gia hạn xong
BO_LUOT = 600                            # máy giữ lượt đã tắt và gói đứng yên quá chừng này thì máy khác nhận lượt
TEP_VE = nm.NM / "dung-chung-ve.json"    # vé đã thấy trên Trạm, xem _xem_ve
TIEN_TO_VE = kkn.TIEN_TO_PHIEN + "ve-"
O_VE = 16                                # mỗi máy xoay vòng chừng này ô vé cho một kết nối, danh sách trên Trạm không phình ra
NHIP_XEM = 60                            # giây giữa hai lần xem gói của một kết nối khi không có gì gấp
_NOI = ("url", "headers", "env", "secrets")
_KIN = ("headers", "env", "secrets")

_khoa = threading.RLock()
_dang = set()                            # kết nối đang có một bên làm (gia hạn, hoặc vòng nền so gói): bên kia đợi, kẻo gửi nhầm mã cũ lên
_khoa_ve = threading.RLock()
_ve: dict = {}
_thay_ve: dict = {}                      # {(ô vé, dấu vé): thấy lần đầu lúc nào, theo đồng hồ máy này}
_da_so = set()                           # kết nối đã so với gói ít nhất một lần từ lúc khởi động
_mat: dict = {}                          # {id: từ lúc nào không thấy gói đâu nữa}
_thay: dict = {}                         # {id: (dấu gói, thấy từ lúc nào)}: đo bằng đồng hồ của máy này, đồng hồ hai máy lệch nhau cũng không sao
_xem: dict = {}                          # {id: lần xem gói gần nhất}
_som: dict = {}                          # {id: lần gia hạn sớm gần nhất}
_goi_nho: dict = {}                      # {dấu gói: nội dung}: khỏi tải lại gói vừa đọc
_tt = {"loi": {}, "gap": False, "tram_hong": 0.0, "xem_ve": False}


# ================================================================ danh sách và sổ
def _so_may() -> dict:
    d = nm._doc(TEP, {}) or {}
    d = d if isinstance(d, dict) else {}
    d.setdefault("muc", {})
    d.setdefault("bo", [])
    return d


def _ghi_muc(cid: str, **kw) -> None:
    with _khoa:
        d = _so_may()
        cu = d["muc"].get(cid) or {}
        moi = {**cu, **kw}
        if cu.get("dau") and moi.get("dau") != cu["dau"]:
            moi["qua"] = ([x for x in cu.get("qua") or [] if x != moi.get("dau")] + [cu["dau"]])[-4:]
        if cu.get("ma") and moi.get("ma") != cu["ma"]:         # mã đăng nhập đã bị thay: không bao giờ nhận lại
            moi["ma_cu"] = ([x for x in cu.get("ma_cu") or [] if x != moi.get("ma")] + [cu["ma"]])[-8:]
        d["muc"][cid] = moi
        nm._ghi(TEP, d)


def _bo_muc(cid: str, danh_dau: bool = False) -> None:
    with _khoa:
        d = _so_may()
        d["muc"].pop(cid, None)
        d["bo"] = [x for x in d["bo"] if x != cid] + ([cid] if danh_dau else [])
        nm._ghi(TEP, d)


def _dong(cid: str) -> dict:
    m = (kkn._so().get("chung") or {}).get(cid)
    return m if isinstance(m, dict) else {}


def dang_chung(cid: str) -> bool:
    """Kết nối này cả nhóm đang dùng chung."""
    return bool(cid) and kkn._bat() and bool(_dong(cid)) and not _dong(cid).get("tat")


def loai(c: dict) -> str:
    """"xoay": đăng nhập mà mã đổi sau mỗi lần gia hạn. "dn": đăng nhập Google, Meta. "khoa": khóa API. "": không dùng chung kiểu này được."""
    if not isinstance(c, dict) or not c.get("id") or c.get("connector_id") == "zalo":
        return ""
    if c.get("auth") == "oauth":
        return "xoay" if kkn.dt_dn(c) else "dn"
    import mcp_catalog
    con = mcp_catalog.get(c.get("connector_id"))
    if con is None and c.get("connector_id") != "custom":
        return ""
    con = con or {}
    # Dịch vụ cất phiên trong thư mục riêng trên máy (NotebookLM, Google Keep...) hay chạy lệnh có đường dẫn của máy này: chép khóa sang không đủ.
    if con.get("isolate_home") or con.get("cred_dir") or (c.get("config") or {}).get("home_dir"):
        return ""
    chu = json.dumps([c.get("command") or "", c.get("args") or []], ensure_ascii=False)
    if str(nm.ROOT) in chu or str(cm.Path.home()) in chu or "localhost" in str(c.get("url")) or "127.0.0.1" in str(c.get("url")):
        return ""
    return "khoa" if any(c.get(k) for k in _KIN) or "?" in str(c.get("url") or "") else ""


def _tho() -> list:
    import mcp_store
    return [c for c in mcp_store._load().get("connections") or [] if isinstance(c, dict)]


def _tim(cid: str):
    return next((c for c in _tho() if c.get("id") == cid), None)


def _kn(c: dict) -> dict:
    """Bản ghi kết nối đã mở khóa, để đóng vào gói chung (gói mã hóa cả cục)."""
    import secrets_store
    ra = {k: c.get(k) for k in ("id", "connector_id", "label", "slug", "transport", "url", "command", "args", "config", "auth", "perm", "deny_tools")}
    return {**ra, **{k: secrets_store.decrypt_map(c.get(k) or {}) for k in _KIN}}


def _bam(x) -> str:
    return hashlib.sha256(json.dumps(x, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:24]


def _dau_ma(ma: dict) -> str:
    """Dấu của lượt đăng nhập. Google giữ nguyên mã gia hạn nên chỉ xét mã đó: mã dùng ngay đổi mỗi giờ thì không phải báo cho máy khác."""
    if not ma or not ma.get("access_token"):
        return ""
    return _bam(["rt", ma.get("refresh_token")] if nm._oauth_di_chung(ma) and ma.get("refresh_token") else ["at", ma.get("access_token")])


def _dau_goi(kn: dict, ma) -> str:
    return _bam([{k: (kn or {}).get(k) or "" for k in _NOI}, _dau_ma(ma) if ma is not None else "-"])


def _tren_may(cid: str) -> tuple:
    """(bản ghi kết nối đã mở khóa, lượt đăng nhập đã mở khóa hoặc None, dấu) đang có trên máy này."""
    import oauth_mcp
    import secrets_store
    c = _tim(cid)
    if c is None:
        return None, None, ""
    kn, ma = _kn(c), None
    if c.get("auth") == "oauth":
        e = oauth_mcp._load().get(cid) or {}
        ma = {**e, **{k: secrets_store.decrypt(e.get(k, "")) for k in oauth_mcp._MA_KIN}} if e.get("access_token") else {}
    return kn, ma, _dau_goi(kn, ma)


# ================================================================ gói chung trên Trạm
def _dd(cid: str) -> str:
    # Nằm trong ngăn phiên của phần khóa kết nối: máy còn bản cũ (từ V5.20) vẫn bỏ qua ngăn này, không tải về làm gì.
    return kkn.TIEN_TO_PHIEN + "chung-" + hashlib.sha256(("dung-chung:" + cid).encode()).hexdigest()[:24] + ".json"


def _doc_goi(cid: str, cho: float = 20) -> tuple:
    """(dấu, gói). Chưa có gói thì ("", None)."""
    bam = kkn._dau_tram(_dd(cid), cho)
    if not bam:
        _thay.pop(cid, None)
        return "", None
    _mat.pop(cid, None)
    if (_thay.get(cid) or ("",))[0] != bam:
        _thay[cid] = (bam, time.monotonic())
    g = _goi_nho.get(bam)
    if g is None:
        g = json.loads(nm.giai_ma(nm._khoa_nao(), nm._tai_noi_dung(bam), b"tep").decode())
        if len(_goi_nho) > 80:
            _goi_nho.clear()
        _goi_nho[bam] = g
    return bam, copy.deepcopy(g)


def _ghi_goi(cid: str, g: dict, goc: str) -> str:
    """Ghi gói đè đúng bản `goc`. Trả dấu mới, "" khi máy khác vừa ghi trước."""
    khoa = nm._khoa_nao()
    noi = json.dumps({**g, "tu": kkn._toi(), "luc": time.time()}, ensure_ascii=False, sort_keys=True).encode()
    bam = nm.dau_tep(khoa, noi)
    try:
        nm._goi("PUT", kkn._duong(_dd(cid), bam, goc), raw=nm.ma_hoa(khoa, noi, b"tep"), cho=30)
    except nm.LoiTram as e:
        if e.ma == 409:
            return ""
        raise
    _goi_nho[bam] = json.loads(noi.decode())
    _thay[cid] = (bam, time.monotonic())
    return bam


def _ky_moi(cid: str, g, dau: str) -> int:
    """Đời của bản sắp gửi. Mỗi nội dung một đời, đời chỉ tăng: nhờ vậy nhận ra gói cũ bị một lần ghi chậm đè lên gói mới.
    Gửi lại đúng bản đã khớp thì giữ đời của nó. Gói đóng mới tính từ giờ hiện tại nên luôn cao hơn đời của lần dùng chung trước."""
    m = _so_may()["muc"].get(cid) or {}
    cu = int(m.get("ky") or 0)
    if cu and m.get("dau") == dau:
        return cu
    return max(int((g or {}).get("ky") or 0) + 1, cu + 1, 0 if g else int(time.time()))


def _goi_moi(cid: str, kn: dict, ma, ky: int, lan: int = 0) -> dict:
    return {"v": 1, "cid": cid, "ky": ky, "kn": kn, "ma": ma, "may": kkn._goc_may(), "lan": lan, "hong": ""}


def _dat(cid: str, g: dict) -> bool:
    """Đặt gói chung vào máy này. Trả True khi thứ trên máy thật sự đổi. Chỉ gọi khi KHÔNG giữ khóa gia hạn của kết nối, hoặc chính lượt gia hạn gọi."""
    import mcp_store
    import oauth_mcp
    import secrets_store
    kn = json.loads(cm.sua_nhan_doi(cm._thay(json.dumps(g["kn"], ensure_ascii=False), cm._cap_doi({"may": g.get("may") or {}}), "json")))
    doi = False
    with mcp_store._LOCK:
        d = mcp_store._load()
        x = mcp_store._find(d, cid)
        kin = {k: secrets_store.encrypt_map(kn.get(k) or {}) for k in _KIN}
        if x is None:
            cung = [c for c in d["connections"] if c.get("connector_id") == kn.get("connector_id")]
            ten, goc, i = {c.get("slug") for c in cung}, str(kn.get("slug") or "ket-noi"), 2
            while kn.get("slug") in ten:
                kn["slug"], i = f"{goc}-{i}", i + 1
            d["connections"].append({**kn, **kin, "enabled": True, "is_default": not cung})
            mcp_store._save(d)
            doi = True
        elif {k: _kn(x).get(k) or "" for k in _NOI} != {k: kn.get(k) or "" for k in _NOI}:
            x.update(url=kn.get("url"), **kin)
            mcp_store._save(d)
            doi = True
    ma = g.get("ma")
    if ma:
        cu = oauth_mcp._load().get(cid) or {}
        mo = {**cu, **{k: secrets_store.decrypt(cu.get(k, "")) for k in oauth_mcp._MA_KIN}}
        if _dau_ma(mo) != _dau_ma(ma):
            if not (_so_may()["muc"].get(cid) or {}).get("dau"):      # lượt đăng nhập riêng máy này đang dùng trước khi vào nhóm: cất lại đã
                kkn._cat_dn(cid)
            ent = {**ma, **{k: secrets_store.encrypt(ma.get(k) or "") for k in oauth_mcp._MA_KIN}}
            oauth_mcp._giu(cid, lambda _cu: ent)
            oauth_mcp._so_chu(cid, ent, True)
            doi = True
        if not g.get("hong"):
            oauth_mcp._LOI_GIA_HAN.pop(cid, None)
    _, ma, dau = _tren_may(cid)
    _ghi_muc(cid, ky=int(g.get("ky") or 0), dau=dau, ma=_dau_ma(ma))
    return doi


def _luc_dn(ma) -> float:
    return float((ma or {}).get("dang_nhap_luc") or 0)


def _cua_ai(cid: str, ma, dau: str, g: dict) -> str:
    """So bản trên máy với gói chung: "bang" như nhau, "nhan" lấy gói về, "gui" bản trên máy mới hơn, phải gửi lên."""
    if _dau_goi_nhan(g) == dau:
        return "bang"
    m = _so_may()["muc"].get(cid) or {}
    if not m.get("dau"):                                       # lần đầu gặp gói này
        moi_dn = _luc_dn(ma) > max(_luc_dn(g.get("ma")), float(g.get("luc") or 0))
        return "gui" if ma and (moi_dn or (g.get("hong") and _luc_dn(ma) > _luc_dn(g.get("ma")))) else "nhan"
    if _luc_dn(g.get("ma")) <= _luc_dn(ma) and (ma is None or ma.get("access_token")) \
            and (int(g.get("ky") or 0) < int(m.get("ky") or 0) or (_dau_ma(g.get("ma")) or "-") in (m.get("ma_cu") or [])):
        return "gui"                                           # gói lùi đời: một lần ghi quá chậm vừa đè gói cũ lên gói mới. Mã trong đó đã dùng rồi, nhận về là hỏng cả nhóm
    if m["dau"] == dau:
        return "nhan"
    if _luc_dn(ma) > _luc_dn(g.get("ma")):                     # chủ vừa đăng nhập lại ở máy này
        return "gui"
    if _luc_dn(ma) < _luc_dn(g.get("ma")):
        return "nhan"
    if m.get("tu") and m["tu"] == _dau_ma(g.get("ma")) != _dau_ma(ma):
        return "gui"                                           # gói còn mã mà máy này đã gia hạn xong: mã trong gói chết rồi, bản máy này mới đúng
    if cid not in _da_so and dau in (m.get("qua") or []):
        return "nhan"                                          # vừa khởi động, bản cấu hình cũ của máy chính vừa đè lên: không phải chủ sửa
    return "gui" if int(g.get("ky") or 0) <= int(m.get("ky") or 0) else "nhan"


def _dau_goi_nhan(g: dict) -> str:
    """Dấu của gói khi đã đặt vào máy này (đường dẫn của máy kia đã đổi)."""
    kn = json.loads(cm.sua_nhan_doi(cm._thay(json.dumps(g["kn"], ensure_ascii=False), cm._cap_doi({"may": g.get("may") or {}}), "json")))
    return _dau_goi(kn, g.get("ma") if g.get("ma") is not None else None)


# ================================================================ xin lượt gia hạn
# Trạm kiểm dấu gốc rồi mới ghi, hai việc rời nhau, nên không thể xin lượt bằng cách ghi đè lên gói: kho chậm vài giây là hai máy cùng tưởng mình được.
# Thứ duy nhất Trạm làm liền một mạch là đóng SỐ THỨ TỰ (seq, chỉ tăng) cho mỗi lần ghi. Nên mỗi máy ghi vé vào Ô RIÊNG của mình, ghi xong mới đọc danh
# sách: vé nào có số nhỏ hơn thì chắc chắn đã hiện ra rồi. Mọi máy thấy cùng một thứ tự, vé số nhỏ nhất được gia hạn.
# Lần gọi hết giờ vẫn có thể tới Trạm muộn, nên vé ghi hay trả mà chưa chắc xong thì nằm trong sổ nợ ("no"): không bao giờ coi là vé của mình, và trả lại.
# Vé ghi cho đúng một mã gia hạn (_khoa_luot). Mã đã có vé số nhỏ nhất của máy A thì máy B không bao giờ được dùng, kể cả khi gói cũ đè lên gói mới.
def _so_ve() -> dict:
    tram = str(nm.cau_hinh().get("tram") or "")
    if not _ve:
        d = nm._doc(TEP_VE, {})
        _ve.update(d if isinstance(d, dict) else {})
    if _ve.get("tram") != tram or "no" not in _ve:
        _ve.clear()
        # ve {ô: [số, dấu vé]}, ke {id: ô dùng gần nhất}, cho {id: khóa lượt máy này đang có vé}, no {ô: [dấu vé, trả đi trả lại tới lúc nào]}
        _ve.update(tram=tram, seq=0, ve={}, ke={}, cho={}, no={})
    return _ve


def _xem_ve(lai: bool = False) -> None:
    """Đọc tiếp danh sách của Trạm từ số đã đọc. Lần đầu đọc cả danh sách, về sau chỉ vài dòng."""
    with _khoa_ve:
        d, doi = _so_ve(), False
        if lai:
            d.update(seq=0, ve={})
        while True:
            hang = nm._goi("GET", f"/tep?sau={int(d['seq'])}", cho=20).get("tep") or []
            for r in hang:
                d["seq"], doi = max(int(d["seq"]), int(r["seq"])), True
                if str(r["duong_dan"]).startswith(TIEN_TO_VE):
                    d["ve"][r["duong_dan"]] = [int(r["seq"]), "" if r.get("xoa") else str(r["bam"])]
            if len(hang) < 1000:                               # tram-tisa.js trả mỗi lần 1000 dòng
                break
        if doi:
            nm._ghi(TEP_VE, d)


def _khoa_luot(cid: str, g: dict) -> str:
    return _bam(["luot", cid, _dau_ma(g.get("ma")), int(g.get("lan") or 0)])


def _o_ve(cid: str, k: int) -> str:
    return f"{TIEN_TO_VE}{hashlib.sha256(cid.encode()).hexdigest()[:16]}-{k:02d}-{kkn._toi()}.json"


def _hang_ve(khoa: str) -> list:
    """[(số, máy, ô, dấu vé)] các vé còn hiệu lực của lượt này, số nhỏ đứng trước."""
    with _khoa_ve:
        d = _so_ve()
        return sorted((x[0], dd[len(TIEN_TO_VE) + 20:].removesuffix(".json"), dd, x[1]) for dd, x in d["ve"].items() if x[1].startswith(khoa) and dd not in d["no"])


def _lay_ve(cid: str, khoa: str) -> bool:
    """Lấy vé (nếu chưa có) rồi xem có phải vé số nhỏ nhất không."""
    with _khoa_ve:
        _tra_no()
        _xem_ve()
        co = lambda: any(v[1] == kkn._toi() for v in _hang_ve(khoa))  # noqa: E731
        if not co():
            d = _so_ve()
            ke = int(d["ke"].get(cid, -1))
            k = next((x % O_VE for x in range(ke + 1, ke + 1 + O_VE) if _o_ve(cid, x % O_VE) not in d["no"]), None)
            if k is None:
                raise nm.LoiTram("Trạm đang rất chậm, lát nữa thử lại.")
            o = _o_ve(cid, k)
            bam, goc = khoa + hashlib.sha256(kkn._toi().encode()).hexdigest()[:24], d["ve"].get(o, [0, ""])[1]
            d["ke"][cid], d["cho"][cid], d["no"][o] = k, khoa, [bam, time.time() + 600]
            nm._ghi(TEP_VE, d)
            try:
                nm._goi("PUT", kkn._duong(o, bam, goc), raw=b"1", cho=15)
            except nm.LoiTram as e:
                if e.ma != 409:
                    raise
                nm._goi("PUT", kkn._duong(o, bam, str((e.d or {}).get("bam_tram") or "")), raw=b"1", cho=15)      # 409 là chắc chắn chưa ghi gì
            d["no"].pop(o, None)
            nm._ghi(TEP_VE, d)
            _xem_ve()
            if not co():                                       # Trạm vừa dựng lại, số chạy lại từ đầu
                _xem_ve(lai=True)
        hang = _hang_ve(khoa)
        return bool(hang) and hang[0][1] == kkn._toi()


def _tra_ve(khoa: str) -> None:
    """Trả vé của máy này mà mã gia hạn chưa dùng tới, để máy khác được làm."""
    with _khoa_ve:
        d, cua = _so_ve(), [v for v in _hang_ve(khoa) if v[1] == kkn._toi()]
        for _, _, o, bam in cua:
            d["no"][o] = [bam, 0]
        if cua:
            nm._ghi(TEP_VE, d)
            _tra_no()


def _tra_no() -> None:
    with _khoa_ve:
        d = _so_ve()
        for o, (bam, den) in list(d["no"].items()):
            try:
                nm._goi("POST", "/tep/xoa", {"duong_dan": o, "goc": bam})
            except nm.LoiTram as e:
                if e.ma != 409:                                # 409: ô đó đang là vé cũ khác, vé này chưa hề ghi xuống
                    raise
            d["ve"][o] = [(d["ve"].get(o) or [0])[0], ""]
            if time.time() > den:
                d["no"].pop(o, None)
            nm._ghi(TEP_VE, d)


def _don_ve(cid: str, g: dict) -> None:
    """Máy này tắt ngang hoặc rớt mạng lúc đang xếp hàng: trả vé còn sót, kẻo cả nhóm đợi một máy không định làm."""
    with _khoa_ve:
        d = _so_ve()
        if d["no"]:
            _tra_no()
        cho = d["cho"].get(cid)
        if not cho:
            return
        khoa = _khoa_luot(cid, g)
        if cho == khoa:
            _xem_ve()
            _tra_ve(khoa)
        d["cho"].pop(cid, None)
        nm._ghi(TEP_VE, d)


def _bo_lau(khoa: str) -> bool:
    """Máy đang được lượt đã tắt hẳn quá lâu."""
    hang = _hang_ve(khoa)
    if not hang or kkn._dang_song(hang[0][1]):
        return False
    if len(_thay_ve) > 500:
        _thay_ve.clear()
    return time.monotonic() - _thay_ve.setdefault((hang[0][2], hang[0][3]), time.monotonic()) > BO_LUOT


def _con_han(ma, bo="") -> bool:
    return bool(ma and ma.get("access_token")) and ma["access_token"] != bo and float(ma.get("expires_at") or 0) > time.time() + 60


def xin(cid: str, bo: str, cho: float) -> dict:
    """Trước khi gia hạn. `bo`: mã dùng ngay vừa bị từ chối hoặc sắp hết hạn. Luôn gia hạn từ mã nằm trong gói chung, không từ bản riêng của máy.
    {"co": True} = gói chung đã có mã mới hơn, đã đặt vào máy. {"lam": True, "goi", "bam"} = được gia hạn. {"hong": True} = nhà cung cấp đã thu
    hồi mã này. {"roi": True} = chủ đã ngừng dùng chung. {} = máy khác đang giữ lượt, chưa làm gì."""
    het, khoa = time.monotonic() + cho, ""

    def thoi(ra: dict) -> dict:
        if khoa:
            try:
                _tra_ve(khoa)
            except nm.LoiTram:                                 # vòng nền trả sau (_don_ve)
                pass
        return ra
    kkn.hoi()                                                  # máy vừa bật lại có thể còn sổ cũ
    while True:
        if not dang_chung(cid):
            return thoi({"roi": True})
        luc = time.time()
        bam, g = _doc_goi(cid)
        kn, ma, dau = _tren_may(cid)
        if kn is None:
            return thoi({})
        if g is None:
            if not _duoc_dong(cid) or not (_gui(cid, kn, ma, dau, "", None) or time.monotonic() < het):      # chưa ai đóng gói: đóng từ bản máy này
                return thoi({})
            continue
        huong = _cua_ai(cid, ma, dau, g)
        if huong == "gui":                                     # lần trước gia hạn xong mà chưa gửi được, hoặc vừa đăng nhập lại ở máy này
            if _gui(cid, kn, ma, dau, bam, g) and _con_han(ma, bo):
                return {"co": True}
            if time.monotonic() >= het:
                return thoi({})
            continue
        if huong == "nhan":
            _dat(cid, g)
            kn, ma, dau = _tren_may(cid)
        if _con_han(ma, bo):
            return thoi({"co": True})
        if g.get("hong") and g["hong"] == _dau_ma(ma) and time.time() - float(g.get("luc") or 0) < 1800:
            return thoi({"hong": True})                        # máy khác vừa thử mã này và nhà cung cấp đã thu hồi: cần đăng nhập lại
        khoa = _khoa_luot(cid, g)
        if _lay_ve(cid, khoa):
            _ghi_muc(cid, ky=int(g["ky"]), dau=dau, ma=_dau_ma(ma), tu=_dau_ma(ma))
            return {"lam": True, "goi": g, "bam": bam, "khoa": khoa, "luc": luc}
        if _bo_lau(khoa):
            _ghi_goi(cid, {**g, "lan": int(g.get("lan") or 0) + 1}, bam)      # máy được lượt đã tắt hẳn: mở lượt mới cho chính mã này, xếp hàng lại
            continue
        if time.monotonic() >= het:
            return thoi({})
        time.sleep(1.5)


def _duoc_dong(cid: str) -> bool:
    """Không thấy gói trên Trạm thì máy này có được đóng gói mới không. Máy đã từng nhận gói mà giờ gói biến mất thì mã trên máy có thể đã cũ (máy giữ
    lại vừa dọn gói): đợi máy đó đóng gói lại, quá lâu mới tự đóng."""
    if not (_so_may()["muc"].get(cid) or {}).get("dau"):
        _mat.pop(cid, None)
        return True
    return time.monotonic() - _mat.setdefault(cid, time.monotonic()) > BO_LUOT


def _gui(cid: str, kn: dict, ma, dau: str, bam: str, g) -> bool:
    """Gửi bản trên máy này lên làm bản chung mới."""
    ky = _ky_moi(cid, g, dau)
    lan = int((g or {}).get("lan") or 0) if g and _dau_ma(g.get("ma")) == _dau_ma(ma) else 0
    if not _ghi_goi(cid, _goi_moi(cid, kn, ma, ky, lan), bam):
        return False
    _ghi_muc(cid, ky=ky, dau=dau, ma=_dau_ma(ma))
    return True


def xong(cid: str, q: dict, duoc: bool, hong: bool) -> None:
    """Gia hạn xong thì gửi mã mới lên ngay. Chưa gia hạn được thì trả vé cho máy khác thử."""
    kn, ma, dau = _tren_may(cid)
    if duoc:
        if kn is None:                                         # chủ vừa xóa kết nối ở máy này đúng lúc gia hạn
            return
        bam, g = q["bam"], q["goi"]
        for _ in range(4):
            if _gui(cid, kn, ma, dau, bam, g):
                _xem.pop(cid, None)                            # nhịp tới xem lại ngay: lỡ có lần ghi chậm nào đè lên thì gửi lại liền
                return
            bam, g = _doc_goi(cid)                             # bị ghi xen. Gói vẫn là mã vừa dùng xong thì đè lại ngay, còn chủ đăng nhập lại ở máy khác thì thôi
            if g is None or _cua_ai(cid, ma, dau, g) != "gui":
                break
        _tt["gap"] = True
        return
    if hong:
        _ghi_goi(cid, {**q["goi"], "hong": _dau_ma(ma)}, q["bam"])
    _tra_ve(q["khoa"])


async def gia_han(cid: str, ent: dict, ham, cho: float = CHO_LUOT):
    """oauth_mcp gọi thay cho _refresh(). `ham(conn_id, ent)` là hàm gia hạn cũ. Trả mục đăng nhập mới, None khi chưa gia hạn được."""
    import oauth_mcp
    import secrets_store
    if nm._oauth_di_chung(ent):                                # Google, Meta: gia hạn không hủy mã của máy khác
        return await ham(cid, ent)
    het = time.monotonic() + cho
    while not _vao(cid):
        if time.monotonic() >= het:
            return None
        await asyncio.sleep(0.1)
    q = {}
    try:
        try:
            if time.monotonic() < _tt["tram_hong"]:
                raise nm.LoiTram("Chưa liên lạc được Trạm.")
            q = await asyncio.to_thread(xin, cid, secrets_store.decrypt(ent.get("access_token", "")), cho)
        except Exception as e:  # noqa: BLE001 - chưa hỏi được Trạm: không gia hạn liều
            if time.monotonic() >= _tt["tram_hong"]:
                _tt["tram_hong"] = time.monotonic() + 8        # nhiều lượt gọi dồn vào lúc rớt mạng: khỏi lượt nào cũng đợi hết giờ
            _bao_loi(cid, e)
            oauth_mcp._ghi_loi(cid, "tam", "chung")
            return None
        if q.get("roi"):
            try:
                con = await asyncio.to_thread(_don_da_ngung, cid)
            except Exception as e:  # noqa: BLE001
                _bao_loi(cid, e)
                con = "cho"
            if con == "cho":
                oauth_mcp._ghi_loi(cid, "tam", "chung")
            return await ham(cid, oauth_mcp._load().get(cid) or ent) if con == "giu" else None
        if q.get("co"):
            return oauth_mcp._load().get(cid)
        if q.get("hong"):
            oauth_mcp._ghi_loi(cid, "het", "chung")
            return None
        if not q.get("lam"):
            oauth_mcp._ghi_loi(cid, "tam", "chung")
            return None
        moi = None
        try:
            if abs(time.time() - q["luc"]) < BO_LUOT / 2:      # máy vừa ngủ dậy giữa chừng thì thôi: máy khác có thể đã được lượt thay
                moi = await ham(cid, oauth_mcp._load().get(cid) or ent)
        finally:
            try:
                await asyncio.to_thread(xong, cid, q, moi is not None, oauth_mcp.loi_gia_han(cid) == "het")
            except Exception as e:  # noqa: BLE001 - mã mới đã nằm trên máy này, vé vẫn đứng tên máy này: vòng nền gửi tiếp
                _tt["gap"] = True
                _bao_loi(cid, e)
        _tt["loi"].pop(cid, None)
        return moi
    finally:
        _dang.discard(cid)
        if _tt["gap"]:
            kkn._thuc.set()


def _vao(cid: str) -> bool:
    with _khoa:
        if cid in _dang:
            return False
        _dang.add(cid)
        return True


def can_xin(cid: str) -> bool:
    """Cho oauth_mcp: gia hạn kết nối này phải qua gia_han() ở đây."""
    try:
        return kkn._bat() and (dang_chung(cid) or cid in _so_may()["muc"])
    except Exception as e:  # noqa: BLE001
        print(f"[dung chung] {cid}: {type(e).__name__}: {e}", file=sys.stderr)
        return False


def dang_cho_nhan(cid: str) -> bool:
    """Vừa bật dùng chung mà lượt đăng nhập chưa kịp tới máy này: chưa phải lỗi, đừng bắt chủ đăng nhập."""
    if not dang_chung(cid) or time.time() - float(_dong(cid).get("luc") or 0) > 180:
        return False
    import oauth_mcp
    return not (oauth_mcp._load().get(cid) or {}).get("access_token") and cid not in _so_may()["bo"]


def _bao_loi(cid: str, e) -> None:
    chu = f"{type(e).__name__}: {e}"[:200]
    if _tt["loi"].get(cid) != chu:
        nm.nhat_ky("loi_dung_chung", ket_noi=cid, loi=chu)
    _tt["loi"][cid] = chu


def vua_dang_nhap(cid: str) -> None:
    """oauth_mcp gọi ngay sau khi chủ đăng nhập xong ở máy này: gửi lên cho cả nhóm, khỏi chờ nhịp."""
    if kkn._bat():
        with _khoa:
            d = _so_may()
            if cid in d["bo"]:
                d["bo"].remove(cid)
                nm._ghi(TEP, d)
        _xem.pop(cid, None)
        kkn._thuc.set()


# ================================================================ vòng nền (trong vòng của tisa_khoa_ket_noi)
def _mot(cid: str) -> bool:
    """So một kết nối với gói chung (đã _vao). Trả True khi máy này vừa nhận bản mới."""
    kn, ma, dau = _tren_may(cid)
    m = _so_may()
    if cid in m["bo"] and not (ma and ma.get("access_token")):
        return False
    da_co, giong = cid in m["muc"], (m["muc"].get(cid) or {}).get("trung")
    if giong and _tim(giong):
        return False
    if da_co and not giong and (kn is None or (ma is not None and not ma.get("access_token") and (m["muc"][cid] or {}).get("dau"))):
        _bo_muc(cid, danh_dau=True)                            # chủ vừa xóa kết nối hay bấm ngắt đăng nhập ở máy này: để yên máy này, máy khác vẫn dùng
        if cid in _so_ve()["cho"]:
            _don_ve(cid, _doc_goi(cid)[1] or {})
        nm.nhat_ky("dung_chung_bo_o_may_nay", ket_noi=cid)
        return False
    bam, g = _doc_goi(cid)
    if g is None:
        c = _tim(cid)
        if c is None or not c.get("enabled") or not _dung_duoc(c, ma):
            return False
        if not _duoc_dong(cid):
            return False
        if _gui(cid, kn, ma, dau, "", None):
            nm.nhat_ky("dung_chung_dong_goi", ket_noi=cid)
        return False
    if kn is None:
        cung = _cung_khoa(g)
        if cung:                                               # máy này đã tự nối đúng dịch vụ đó, đúng khóa đó: khỏi thêm một dòng giống hệt
            _bo_muc(cid)
            _ghi_muc(cid, trung=cung)
            return False
        _bo_muc(cid)
    huong = _cua_ai(cid, ma, dau, g) if kn is not None else "nhan"
    _da_so.add(cid)
    if huong == "gui":
        if ma is not None and not ma.get("access_token"):
            return False
        _gui(cid, kn, ma, dau, bam, g)
        return False
    if huong == "nhan":
        return _dat(cid, g)
    if not da_co or (m["muc"][cid] or {}).get("ky") != g.get("ky"):
        _ghi_muc(cid, ky=int(g.get("ky") or 0), dau=dau, ma=_dau_ma(ma))
    _don_ve(cid, g)
    return False


def _cung_khoa(g: dict) -> str:
    """Kết nối đang có ở máy này trùng cả dịch vụ lẫn khóa với gói (chỉ xét khóa API)."""
    kn = g.get("kn") or {}
    if g.get("ma") is not None:
        return ""
    for c in _tho():
        if c.get("connector_id") == kn.get("connector_id") and c.get("enabled") and loai(c) == "khoa":
            x = _kn(c)
            if all((x.get(k) or "") == (kn.get(k) or "") for k in _NOI):
                return c["id"]
    return ""


def _dung_duoc(c: dict, ma) -> bool:
    """Có thứ đáng đưa cho máy khác: khóa API, hoặc lượt đăng nhập chưa thấy bị thu hồi."""
    if ma is None:
        return loai(c) == "khoa"
    import oauth_mcp
    return oauth_mcp.con_dung_duoc(c["id"])


def _don_da_ngung(cid: str) -> str:
    """Chủ đã ngừng dùng chung và chọn một máy giữ lại. "giu": máy này được giữ (hoặc mã không xoay), dùng như thường. "bo": máy này đã cất và xóa bản
    của mình. "cho": máy khác còn đang gia hạn dở, lát nữa xong."""
    import oauth_mcp
    d, m, c = _dong(cid), _so_may()["muc"].get(cid), _tim(cid)
    if not m:
        return "giu"
    if d.get("tat") and c and loai(c) == "xoay":
        if d.get("giu") != kkn._toi():
            bam, g = _doc_goi(cid)
            kn, ma, dau = _tren_may(cid)
            if g is not None and ma and _cua_ai(cid, ma, dau, g) == "gui" and not _gui(cid, kn, ma, dau, bam, g):
                return "cho"                                   # máy này vừa gia hạn xong mà chưa gửi được: gửi cho máy giữ lại rồi mới xóa ở đây
            if g is not None:
                _don_ve(cid, g)
            kkn._cat_dn(cid)
            oauth_mcp.forget(cid)
            _bo_muc(cid)
            nm.nhat_ky("dung_chung_ngung", ket_noi=cid, giu=d.get("giu"))
            return "bo"
        bam, g = _doc_goi(cid)
        if g is not None:                                      # lấy đúng mã mới nhất rồi mới dọn gói
            khoa = _khoa_luot(cid, g)
            if not _lay_ve(cid, khoa) and not _bo_lau(khoa):   # máy khác đang gia hạn dở. Lấy được vé rồi thì không máy nào còn dùng mã này được nữa
                return "cho"
            if _cua_ai(cid, *_tren_may(cid)[1:], g) == "nhan":
                _dat(cid, g)
            nm._goi("POST", "/tep/xoa", {"duong_dan": _dd(cid), "goc": bam})
    _bo_muc(cid)
    return "giu"


def _them_het() -> None:
    """Chủ đã chọn "mọi kết nối": kết nối mới nối ở bất cứ máy nào tự vào danh sách."""
    so = kkn._so()
    if not so.get("chung_het"):
        return
    co, bo = so.get("chung") or {}, set(_so_may()["bo"])
    them = []
    for c in _tho():
        cid = c.get("id")
        if not c.get("enabled") or not cid or cid in co or cid in bo or kkn._muc("dn:" + cid):
            continue
        k = loai(c)
        if k == "khoa" or (k and _dung_duoc(c, {})):
            them.append(cid)
    if them:
        _dat_dong({cid: _dong_moi() for cid in them}, chi_them=True)


def _dong_moi() -> dict:
    return {"luc": time.time(), "boi": kkn._toi()}


def _loai_so(cid: str) -> str:
    """Loại kết nối theo lời các máy khác, khi máy này không có nó."""
    for m in (kkn._so().get("may") or {}).values():
        x = (m.get("chung") or {}).get(cid) if isinstance(m, dict) and isinstance(m.get("chung"), dict) else None
        if isinstance(x, dict) and x.get("loai"):
            return x["loai"]
    return ""


def _dat_dong(ds: dict, chi_them: bool = False, khoa: dict = None, **them) -> None:
    def sua(so):
        ngan = so.setdefault("chung", {})
        for cid, d in ds.items():
            if chi_them and cid in ngan:
                continue
            ngan[cid] = d
            if not d.get("tat"):
                (so.get("dn") or {}).pop("dn:" + cid, None)    # dùng chung thì thôi khóa cho một máy
        if khoa:
            so.setdefault("dn", {}).update(khoa)
        so.update(them)
    for _ in range(3):
        kkn._sua(sua)
        if chi_them:                                           # vòng nền: nhịp sau tự xem lại
            return
        time.sleep(1)                                          # máy khác ghi sổ đúng lúc này có thể đè mất: xem lại rồi mới báo xong
        kkn.hoi()
        ngan = kkn._so().get("chung") or {}
        if all((ngan.get(c) or {}).get("luc") == d.get("luc") for c, d in ds.items()) and all(kkn._so().get(k) == v for k, v in them.items()):
            return
    raise nm.LoiTram("Các máy đang cùng sửa sổ chung, thử lại sau vài giây.")


def _lam(cid: str, ham):
    """Chạy `ham(cid)` khi không ai khác đang đụng kết nối này. None khi đang bận hoặc lỗi."""
    if not _vao(cid):
        return None
    try:
        ra = ham(cid)
        _tt["loi"].pop(cid, None)
        return ra
    except Exception as e:  # noqa: BLE001 - một kết nối lỗi không chặn kết nối khác
        _xem.pop(cid, None)
        _bao_loi(cid, e)
        return None
    finally:
        _dang.discard(cid)


def mot_vong() -> None:
    """Một nhịp, chạy ngay sau khi hỏi sổ mới nhất."""
    import oauth_mcp
    _them_het()
    so, gap, moi, muc = kkn._so(), _tt["gap"], [], _so_may()["muc"]
    _tt["gap"] = False
    for cid in [x for x in muc if not dang_chung(x)]:
        if _lam(cid, _don_da_ngung) == "bo":
            _bao_moi([cid])
    for cid in [x for x, d in (so.get("chung") or {}).items() if isinstance(d, dict) and not d.get("tat")]:
        biet = muc.get(cid) or {}
        if not (gap or time.monotonic() - _xem.get(cid, -NHIP_XEM) >= NHIP_XEM or _dang_do(cid) or (biet and _tren_may(cid)[2] != biet.get("dau"))):
            continue
        if not _tt["xem_ve"] and biet.get("ma"):               # đọc danh sách vé từ trước, lúc cần gia hạn khỏi phải đợi
            try:
                _xem_ve()
                _tt["xem_ve"] = True
            except nm.LoiTram:
                pass
        if not biet and (oauth_mcp._load().get(cid) or {}).get("access_token"):
            oauth_mcp.lay_dang_nhap(cid)                       # lượt gia hạn chạy từ trước khi bật dùng chung: đợi xong, kẻo đóng gói đúng mã vừa bị thay
        _xem[cid] = time.monotonic()
        if _lam(cid, _mot):
            moi.append(cid)
        if not biet and cid not in _so_may()["muc"]:           # chưa máy nào đóng gói: lát hỏi lại, đừng hỏi mỗi nhịp
            _xem[cid] = time.monotonic() - NHIP_XEM + 15
    if moi:
        _bao_moi(moi)
    _gia_han_som()


def _dang_do(cid: str) -> bool:
    """Vừa hỏng vì thiếu mã mới (máy khác đang gia hạn, hoặc cần đăng nhập lại): hỏi dày để có mã là dùng ngay."""
    import oauth_mcp
    return bool(oauth_mcp.loi_gia_han(cid)) and time.monotonic() - _xem.get(cid, 0) >= 10


def _bao_moi(ds: list) -> None:
    """Vừa nhận kết nối, khóa, lượt đăng nhập mới: công cụ của AI và đèn trang Kết nối phải thấy ngay."""
    import connect_health
    import mcp_hub
    for cid in ds:
        if not (connect_health._state.get(cid) or {}).get("ok"):
            connect_health.forget(cid)
    kiem = [cid for cid in ds if not (connect_health._state.get(cid) or {}).get("ok")]
    if kiem:
        mcp_hub.invalidate_cache()
        try:
            kkn._tren_loop(kkn._kiem_mo(kiem), 5)
        except Exception as e:  # noqa: BLE001
            print(f"[dung chung] {type(e).__name__}: {e}", file=sys.stderr)


def _gia_han_som() -> None:
    """Gia hạn trước khi hết hạn một quãng, ngoài lúc đang làm việc. Nhờ vậy Trạm hay mạng trục trặc vài phút thì mọi máy vẫn còn mã để dùng."""
    import oauth_mcp
    kho = oauth_mcp._load()
    for cid in list(_so_may()["muc"]):
        e = kho.get(cid) or {}
        if not e.get("refresh_token") or not dang_chung(cid) or nm._oauth_di_chung(e) or cid in _dang or oauth_mcp.loi_gia_han(cid) == "het":
            continue
        con = float(e.get("expires_at") or 0) - time.time()
        if con < min(900, 0.15 * float(e.get("song") or 3600)) and time.monotonic() - _som.get(cid, -120) >= 60:
            _som[cid] = time.monotonic()
            asyncio.run_coroutine_threadsafe(oauth_mcp._gia_han(cid, e, True, oauth_mcp._bearer(e).get("Authorization", "")), oauth_mcp._vong_rieng())


def khi_roi() -> list:
    """Máy này vừa rời nhóm mà nhóm còn máy khác: trả các lượt đăng nhập mã xoay lại cho nhóm, không hai bên cùng gia hạn một mã. Trả các id vừa trả."""
    import oauth_mcp
    muc, tra = _so_may()["muc"], []
    if not muc:
        return tra
    con_may = [m for m in kkn._ds_may() if m["id"] != str(nm.cau_hinh().get("may_id") or "")]
    for cid in list(muc):
        c = _tim(cid)
        if con_may and c and loai(c) == "xoay" and _dong(cid) and not _dong(cid).get("tat"):
            kkn._cat_dn(cid)
            oauth_mcp.forget(cid)
            tra.append(cid)
        _bo_muc(cid)
    nm.nhat_ky("dung_chung_roi_nhom", so=len(muc), con_may=len(con_may))
    return tra


# ================================================================ nút bấm
def _biet(may_id: str) -> bool:
    """Máy đó có bản biết dùng chung không (chính nó ghi vào sổ)."""
    return may_id == kkn._toi() or (kkn._ho_tro(may_id) and isinstance(((kkn._so().get("may") or {}).get(may_id) or {}).get("chung"), dict))


def bat(cid: str) -> dict:
    kkn.hoi()
    m = kkn._muc("dn:" + cid)
    if m and not _biet(m["may"]):
        raise ValueError(f"Máy {kkn.ten_may(m['may'])} đang giữ kết nối này mà chạy bản cũ. Cập nhật TISA Agent ở máy đó rồi bấm lại.")
    if m and (m.get("cho_nha") or m.get("phien")):
        raise ValueError("Kết nối này đang chuyển dở giữa hai máy, chờ vài giây rồi bấm lại.")
    c = _tim(cid)
    if c is not None and not loai(c):
        raise ValueError("Kết nối này cất phiên đăng nhập ngay trên máy nên không dùng chung kiểu này được. Máy khác gọi nhờ qua máy đang giữ.")
    _dat_dong({cid: _dong_moi()})
    _bo_ngat({cid})
    nm.nhat_ky("dung_chung_bat", ket_noi=cid)
    kkn._thuc.set()
    return {"ok": True}


def _bo_ngat(ds) -> None:
    with _khoa:
        d = _so_may()
        d["bo"] = [x for x in d["bo"] if x not in ds]
        nm._ghi(TEP, d)
    for cid in ds:
        _xem.pop(cid, None)


def tat(cid: str, giu: str) -> dict:
    """Ngừng dùng chung. Đăng nhập mã xoay chỉ một máy được giữ lại, máy đó là `giu`."""
    kkn.hoi()
    if not any(m["id"] == giu for m in kkn._ds_may()):
        raise ValueError("Chọn máy giữ lại kết nối này.")
    if giu != kkn._toi() and cid not in (((kkn._so().get("may") or {}).get(giu) or {}).get("chung") or {}):
        raise ValueError(f"Máy {kkn.ten_may(giu)} chưa có kết nối này, chọn máy đang dùng được.")
    c = _tim(cid)
    khoa = {}
    if (loai(c) if c else _loai_so(cid)) == "xoay":            # máy khác khỏi hiện "cần đăng nhập": chúng gọi nhờ qua máy giữ lại
        m = (kkn._so().get("dn") or {}).get("dn:" + cid)
        khoa = {"dn:" + cid: {"may": giu, "ky": kkn._ky_moi(m), "luc": time.time(), "boi": kkn._toi(), "cho_nha": "", "phien": None}}
    _dat_dong({cid: {"tat": 1, "giu": giu, "luc": time.time(), "boi": kkn._toi()}}, khoa=khoa)
    nm.nhat_ky("dung_chung_tat", ket_noi=cid, giu=giu)
    kkn._thuc.set()
    return {"ok": True}


def bat_het() -> dict:
    """Mọi kết nối hợp lệ ở mọi máy dùng chung, kể cả kết nối sẽ nối sau này."""
    kkn.hoi()
    so, bo, ds = kkn._so(), [], {}
    for dt, m in (so.get("dn") or {}).items():
        cid = dt[3:]
        if not kkn._muc(dt) or m.get("cho_nha") or m.get("phien") or not _biet(m["may"]):
            if kkn._muc(dt):
                bo.append(cid)
            continue
        ds[cid] = _dong_moi()
    for c in _tho():
        k = loai(c)
        if c.get("enabled") and k and c["id"] not in bo and (k == "khoa" or _dung_duoc(c, {})):
            ds.setdefault(c["id"], _dong_moi())
    for cid, d in (so.get("chung") or {}).items():             # trước đây chủ ngừng dùng chung: bấm "tất cả" là dùng lại
        if cid not in bo and isinstance(d, dict):
            ds[cid] = d if not d.get("tat") else _dong_moi()
    _dat_dong(ds, chung_het=True)
    _bo_ngat(set(ds))
    nm.nhat_ky("dung_chung_het", so=len(ds), bo=len(bo))
    kkn._thuc.set()
    return {"ok": True, "so": len(ds), "bo": bo}


def tat_tu_them() -> dict:
    """Kết nối đang dùng chung giữ nguyên, kết nối mới thì không tự vào nữa."""
    _dat_dong({}, chung_het=False)
    return {"ok": True}


# ================================================================ cho sổ và bảng
def cua_toi() -> dict:
    """{id: tình trạng} các kết nối dùng chung ở máy này, để máy khác biết. Không có khóa hay mã nào trong đây."""
    ra, d = {}, _so_may()
    if not d["muc"] and not d["bo"]:
        return ra
    try:
        import connect_health
        import oauth_mcp
        ds = {c.get("id"): c for c in _tho()}
        for cid, m in d["muc"].items():
            co = (m or {}).get("trung") or cid
            c = ds.get(co)
            if not c or not dang_chung(cid):
                continue
            r = connect_health._state.get(co)
            tt = "" if not c.get("enabled") else "can_dn" if oauth_mcp.loi_gia_han(co) == "het" else "moi" if not r else "chay" if r.get("ok") else "can_dn" if r.get("kind") == "auth" else "loi"
            ra[cid] = {"ten": str(c.get("label") or c.get("connector_id") or "")[:60], "loai": loai(c), "tt": tt}
        for cid in d["bo"]:
            if dang_chung(cid):
                ra[cid] = {"ten": "", "loai": "", "tt": "ngat"}
    except Exception as e:  # noqa: BLE001
        print(f"[dung chung] {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def bang() -> dict:
    """Phần "Dùng chung cho mọi máy" của trang Nhiều máy."""
    so, toi = kkn._so(), kkn._toi()
    may = {m["id"]: m for m in kkn._ds_may()}
    theo = {mid: (cua_toi() if mid == toi else ((so.get("may") or {}).get(mid) or {}).get("chung")) for mid in may}
    ds = []
    for cid, d in (so.get("chung") or {}).items():
        if not isinstance(d, dict) or d.get("tat"):
            continue
        o = {mid: x[cid] for mid, x in theo.items() if isinstance(x, dict) and cid in x}
        if all(x.get("tt") == "ngat" for x in o.values()) and time.time() - float(d.get("luc") or 0) > 300:
            continue                                           # chủ đã xóa kết nối này ở mọi máy
        ten = next((x["ten"] for x in o.values() if x.get("ten")), "")
        ds.append({"id": cid, "ten": ten or "Kết nối", "loai": next((x["loai"] for x in o.values() if x.get("loai")), ""),
                   "o": {mid: x["tt"] for mid, x in o.items()}, "loi": bool(_tt["loi"].get(cid))})
    ds.sort(key=lambda x: ({"xoay": 0, "dn": 1}.get(x["loai"], 2), x["ten"].lower()))
    chua = [c for c in _tho() if c.get("enabled") and loai(c) and not dang_chung(c["id"]) and (loai(c) == "khoa" or _dung_duoc(c, {}))]
    return {"het": bool(so.get("chung_het")), "ds": ds, "chua": len(chua), "cu": [str(m.get("ten") or mid) for mid, m in may.items() if not _biet(mid)]}
