"""tisa_goi_nho.py - máy này gọi nhờ công cụ qua máy đang giữ kết nối (V6.15).

Có thứ chỉ cho MỘT máy mở: Zalo cá nhân (mỗi nick một phiên), kết nối chủ khóa cho một máy. Trước đây việc cần chúng phải giao đúng ở máy đó. Giờ
cộng sự ở máy nào cũng thấy công cụ, gọi thì máy này chuyển sang máy đang giữ làm rồi nhận kết quả về. Phiên đăng nhập không rời máy đang giữ nên
không ai đá ai.

Đường đi: thẳng từ máy này tới địa chỉ riêng của máy kia (sổ nhịp trên Trạm). Cả thư đi lẫn thư về mã hóa bằng khóa bộ não, kèm giờ và mã một lần,
nên người ngoài không đọc được, không gửi lại được thư cũ. Máy giữ vẫn áp mức quyền, giới hạn tần suất và nhật ký của chính nó.

Không làm hai lần: mỗi việc có một mã. Mạng đứt giữa chừng thì hỏi lại bằng mã đó, máy giữ trả đúng kết quả đã làm, không chạy lại. Mã được ghi
xuống đĩa TRƯỚC khi chạy: máy giữ khởi động lại giữa lúc làm thì nó biết mình đã nhận việc này, trả lời "không rõ xong chưa" chứ không chạy lần nữa."""
from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import json
import os
import re
import shutil
import sys
import time
import uuid
from pathlib import Path

from fastapi import Request, Response

import tisa_khoa_ket_noi as kkn
import tisa_nhieu_may as nm

DUONG = "/tisa-nhieu-may/nhan/goi-nho"
DI, VE = b"goi-nho-di", b"goi-nho-ve"
LECH_GIO = 300                   # hai máy lệch đồng hồ quá chừng này thì từ chối
CHO_MOT_LAN = 45                 # máy giữ trả lời trong chừng này; việc lâu hơn thì máy gọi hỏi lại (cổng Cloudflare cắt ở 100 giây)
CHO_CA_VIEC = 1800
TEP_TOI_DA = 25 * 1024 * 1024
THU_TOI_DA = 40 * 1024 * 1024
KHO_TEP = nm.NM / "goi-nho-tep"
KHO_VIEC = nm.NM / "goi-nho-viec"  # mỗi việc đã nhận một tệp rỗng mang mã việc
GIU_MA = 24 * 3600

_viec: dict = {}                 # mã việc -> {"t": task, "luc", "tu"}
_da_thay: dict = {}              # mã thư -> giờ: thư cũ gửi lại thì bỏ


# ================================================================ bên gọi
def _cua_may(may: str):
    x = ((kkn._so().get("may") or {}).get(may) or {}).get("gn")
    return x if isinstance(x, dict) else None


def _dia_chi(may: str) -> str:
    return next((str(m.get("dia_chi") or "").rstrip("/") for m in kkn._ds_may() if m["id"] == may), "")


def _nho_duoc(may: str) -> bool:
    return bool(may) and may != kkn._toi() and kkn._dang_song(may) and _cua_may(may) is not None and bool(_dia_chi(may))


def giu_o(c: dict) -> str:
    """Máy đang giữ kết nối `c` mà máy này gọi nhờ được ("" khi không cần hoặc không được)."""
    dt = kkn._dt_kn(c)
    if not dt or not kkn._bat() or kkn.duoc_giu(dt):
        return ""
    may = kkn.giu_o(dt)
    return may if _nho_duoc(may) else ""


def _theo_tep(c: dict) -> bool:
    """Dịch vụ cất lượt đăng nhập thành tệp ngay trên máy (NotebookLM, Google Keep, Google Workspace...): không gửi sang máy khác được."""
    import mcp_catalog
    con = mcp_catalog.get(c.get("connector_id")) or {}
    return c.get("connector_id") != "zalo" and bool(con.get("isolate_home") or con.get("cred_dir"))


def _chay_tot(cid: str) -> bool:
    import connect_health
    return bool((connect_health._state.get(cid) or {}).get("ok"))


def cua_toi() -> dict:
    """{id: mô tả} dịch vụ đăng nhập bằng tệp đang chạy tốt ở máy này, để máy khác biết mà nhờ. Có ngăn này trong sổ nghĩa là bản biết gọi nhờ."""
    ra = {}
    try:
        import tisa_dung_chung
        for c in tisa_dung_chung._tho():
            if c.get("enabled") and _theo_tep(c) and _chay_tot(c.get("id")):
                ra[c["id"]] = {"ten": str(c.get("label") or "")[:60], "kn": c.get("connector_id"), "slug": c.get("slug") or "", "perm": c.get("perm") or "full",
                               "bo": list(c.get("deny_tools") or [])}
    except Exception as e:  # noqa: BLE001
        print(f"[goi nho] {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def nho_tep() -> dict:
    """{id: (máy, mô tả)} dịch vụ đăng nhập bằng tệp mà ở máy này chưa đăng nhập, còn máy khác đang chạy tốt. Chỉ khi chủ đã bật dùng chung tất cả."""
    if not kkn._bat() or not kkn._so().get("chung_het"):
        return {}
    import connect_health
    import tisa_dung_chung
    o_day = {c.get("id"): c for c in tisa_dung_chung._tho()}
    tot = {c.get("connector_id") for c in o_day.values() if c.get("enabled") and _chay_tot(c.get("id"))}
    ra = {}
    for m in kkn._ds_may():
        for cid, x in ((_cua_may(m["id"]) or {}) if _nho_duoc(m["id"]) else {}).items():
            c = o_day.get(cid)
            if cid in ra or not isinstance(x, dict):
                continue
            if c is None:
                if x.get("kn") in tot:                         # máy này đã tự đăng nhập dịch vụ đó rồi
                    continue
            elif not c.get("enabled") or not connect_health._state.get(cid) or _chay_tot(cid):
                continue
            ra[cid] = (m["id"], x)
    return ra


def _nho(c: dict, may: str) -> dict:
    return {**c, "transport": "internal", "internal": "goi_nho", "url": "", "command": "", "args": [], "headers": {}, "env": {}, "auth": "nho",
            "inject_args": {}, "secrets": {"may": may, "cid": c["id"]}}


def them_vao(conns: list) -> list:
    """Cho hộp công cụ: thêm kết nối máy khác đang giữ, ở dạng gọi nhờ. Chạy ở luồng phụ."""
    if not kkn._bat():
        return conns
    try:
        import mcp_catalog
        import mcp_store
        co, tep = {c["id"] for c in conns}, nho_tep()
        ra = [_nho(c, tep[c["id"]][0]) if c["id"] in tep else c for c in conns]
        if any(giu_o(c) for c in kkn.ds_zalo() + kkn.ds_dn() if c.get("enabled")):
            for c in mcp_store.resolved(enabled_only=True, ca_may_khac=True):
                may = giu_o(c) if c["id"] not in co else ""
                if may:
                    ra.append(_nho(c, may))
        ten = {c.get("namespace") for c in ra}
        for cid, (may, x) in tep.items():
            con = mcp_catalog.get(x.get("kn"))
            if cid in co or con is None:
                continue
            goc, i = str(x["kn"]), 2
            ns = goc
            while ns in ten:
                ns, i = f"{goc}-{i}", i + 1
            ten.add(ns)
            ra.append(_nho({"id": cid, "connector_id": x["kn"], "label": x.get("ten") or goc, "slug": x.get("slug") or "", "namespace": ns, "config": {}, "perm": x.get("perm") or "full",
                            "deny_tools": x.get("bo") or [], "is_default": False, "connector": con, "enabled": True, "ten_tu_dat": False}, may))
        return ra
    except Exception as e:  # noqa: BLE001 - gọi nhờ hỏng không được làm mất công cụ của máy này
        print(f"[goi nho] {type(e).__name__}: {e}", file=sys.stderr)
        return conns


_cu = {"ds": None}


def xem_doi() -> None:
    """Mỗi nhịp: danh sách nhờ được vừa đổi (máy giữ vừa bật, vừa tắt) thì hộp công cụ dựng lại."""
    moi = {c["id"]: giu_o(c) for c in kkn.ds_zalo() + kkn.ds_dn() if c.get("enabled")}
    moi = {**{k: v for k, v in moi.items() if v}, **{k: v[0] for k, v in nho_tep().items()}}
    if moi != (_cu["ds"] or {}):
        import mcp_hub
        mcp_hub.invalidate_cache()
    _cu["ds"] = moi


def _ky(luc: str, may: str) -> str:
    return hmac.new(nm._khoa_nao(), f"goi-nho|{may}|{luc}".encode(), hashlib.sha256).hexdigest()


class KhongToi(Exception):
    """Thư chắc chắn chưa tới máy kia: làm lại không sợ trùng."""


class TuChoi(Exception):
    """Máy kia đọc được thư, trả lời là không làm. Mọi lỗi khác đều coi như thư có thể đã tới."""


async def _gui(may: str, d: dict, cho: float = CHO_MOT_LAN + 25) -> dict:
    import httpx
    url, luc = _dia_chi(may), str(int(time.time()))
    if not url:
        raise KhongToi(f"Chưa biết địa chỉ máy {kkn.ten_may(may)}.")
    ma = uuid.uuid4().hex
    than = nm.ma_hoa(nm._khoa_nao(), json.dumps({**d, "tu": kkn._toi(), "den": may, "luc": time.time(), "ma_thu": ma}, ensure_ascii=False).encode(), DI)
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(cho, connect=10)) as c:
            r = await c.post(url + DUONG, content=than, headers={"content-type": "application/octet-stream", "user-agent": "tisa-bot",
                                                                 "x-tisa-tu": kkn._toi(), "x-tisa-luc": luc, "x-tisa-ky": _ky(luc, kkn._toi())})
    except (httpx.ConnectError, httpx.ConnectTimeout) as e:
        raise KhongToi(f"Không nối được tới máy {kkn.ten_may(may)}.") from e
    if r.status_code == 404:                # máy kia không nhận thư (chưa vào nhóm, lệch giờ): chưa chạy gì
        raise KhongToi(f"Máy {kkn.ten_may(may)} chưa nhận được thư (mã 404).")
    if r.status_code != 200:                # 502, 503, 524, 530...: cổng giữa đường báo, máy kia có thể đã nhận và đang làm
        raise RuntimeError(f"mã {r.status_code}")
    ve = json.loads(nm.giai_ma(nm._khoa_nao(), r.content, VE).decode())
    if ve.get("ma_thu") != ma:
        raise RuntimeError("Thư trả lời không khớp.")
    if ve.get("loi"):
        raise TuChoi(str(ve["loi"]))
    return ve


async def list_tools(spec) -> list:
    s = spec.get("secrets") or {}
    return (await _gui(s["may"], {"viec": "ds", "cid": s["cid"]})).get("cong_cu") or []


_DUONG_DAN = re.compile(r"^(?:/|[A-Za-z]:[\\/]|~/)")


def _gom_tep(x, tep: dict, tong: list):
    """Tệp trên máy này nằm trong tham số: gửi kèm nội dung, máy kia đặt vào chỗ tạm rồi thay đường dẫn."""
    if isinstance(x, dict):
        return {k: _gom_tep(v, tep, tong) for k, v in x.items()}
    if isinstance(x, list):
        return [_gom_tep(v, tep, tong) for v in x]
    if not isinstance(x, str) or len(x) > 1000 or not _DUONG_DAN.match(x):
        return x
    p = Path(os.path.expanduser(x))
    try:
        if not p.is_file():
            return x
        tong[0] += p.stat().st_size
        if tong[0] > TEP_TOI_DA:
            raise ValueError("Tệp gửi kèm lớn hơn 25 MB.")
        ma = uuid.uuid4().hex[:12]
        tep[ma] = {"ten": p.name, "nd": base64.b64encode(p.read_bytes()).decode()}
        return f"@@tisa-tep:{ma}@@"
    except OSError:
        return x


async def call(name, args, spec) -> str:
    s = spec.get("secrets") or {}
    may, ma, ten = s["may"], uuid.uuid4().hex, kkn.ten_may(s["may"])
    tep: dict = {}
    try:
        args = await asyncio.to_thread(_gom_tep, args or {}, tep, [0])
    except ValueError as e:
        return f"ERROR: {e} Kết nối này đang ở máy {ten}, hãy giao việc gửi tệp lớn ở máy đó."
    lenh, het, lan, da_gui = {"viec": "goi", "cid": s["cid"], "ten": str(name), "args": args, "tep": tep, "ma": ma}, time.monotonic() + CHO_CA_VIEC, 0, False
    while time.monotonic() < het:
        try:
            ve = await _gui(may, {"viec": "hoi", "ma": ma} if da_gui else lenh, cho=CHO_MOT_LAN + (60 if tep and not da_gui else 25))
            lan = 0
        except KhongToi as e:
            lan += 1
            if lan >= (4 if not da_gui else 12):
                return f"ERROR: {e} Kết nối này đang ở máy đó nên chưa làm được" + (
                    ". Việc đã gửi sang nhưng chưa nhận được kết quả: xem lại ở nguồn trước khi làm lại." if da_gui else ". Chưa có gì được gửi đi, thử lại sau vài phút.")
            await asyncio.sleep(2 * lan)
            continue
        except TuChoi as e:
            return f"ERROR: {e}"
        except Exception as e:  # noqa: BLE001 - đứt giữa chừng: không biết thư tới chưa, hỏi lại bằng mã việc
            lan, da_gui = lan + 1, True
            if lan >= 12:
                return (f"ERROR: mất đường nối tới máy {ten} lúc đang làm ({str(e)[:80] or type(e).__name__}), chưa chắc việc đã xong hay chưa: "
                        "xem lại kết quả ở nguồn trước, đừng gọi lại ngay kẻo làm hai lần.")
            await asyncio.sleep(min(15, 2 * lan))
            continue
        if ve.get("khong_ro"):                 # máy kia đã nhận rồi tắt giữa chừng
            return (f"ERROR: máy {ten} khởi động lại lúc đang làm việc này, chưa chắc đã xong hay chưa: "
                    "xem lại kết quả ở nguồn trước, đừng gọi lại ngay kẻo làm hai lần.")
        if ve.get("khong_co"):                 # máy kia chưa từng nhận việc này: gửi lại không sợ trùng
            if not da_gui:
                return "ERROR: máy kia không nhận việc."
            da_gui = False
            continue
        if "tra" in ve:
            return ve["tra"]
        da_gui = True                          # đang làm, hỏi tiếp
    return f"ERROR: máy {ten} làm quá lâu, chưa có kết quả. Xem lại ở nguồn trước khi làm lại."


# ================================================================ bên giữ
def _dat_tep(x, tep: dict, cho: Path):
    if isinstance(x, dict):
        return {k: _dat_tep(v, tep, cho) for k, v in x.items()}
    if isinstance(x, list):
        return [_dat_tep(v, tep, cho) for v in x]
    m = re.fullmatch(r"@@tisa-tep:([0-9a-f]{12})@@", x) if isinstance(x, str) else None
    t = tep.get(m.group(1)) if m else None
    if not t:
        return x
    ten = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "_", str(t.get("ten") or "tep"))[-120:].lstrip(".") or "tep"
    d = cho / m.group(1)
    d.mkdir(parents=True, exist_ok=True)
    (d / ten).write_bytes(base64.b64decode(t["nd"]))
    return str(d / ten)


def _don_tep() -> None:
    for d in KHO_TEP.iterdir() if KHO_TEP.is_dir() else []:
        if time.time() - d.stat().st_mtime > 6 * 3600:
            shutil.rmtree(d, ignore_errors=True)


def _spec_giu(cid: str) -> tuple:
    """(kết nối, spec) khi máy này đang giữ `cid`. Lỗi có câu cho người đọc."""
    import mcp_client
    import mcp_store
    c = next((c for c in mcp_store.resolved(enabled_only=True) if c["id"] == cid), None)
    if c is None:
        raise ValueError(f"Máy {nm.ten_may()} không còn giữ kết nối này, thử lại sau nửa phút.")
    return c, mcp_client._conn_spec(c)


def _da_nhan(ma: str) -> bool:
    return (KHO_VIEC / ma).exists()


def _ghi_nhan(ma: str) -> None:
    """Ghi mã việc xuống đĩa. Không ghi được thì báo lỗi để việc KHÔNG chạy."""
    KHO_VIEC.mkdir(parents=True, exist_ok=True)
    for p in KHO_VIEC.iterdir():
        try:
            if time.time() - p.stat().st_mtime > GIU_MA:
                p.unlink()
        except OSError:
            pass
    fd = os.open(KHO_VIEC / ma, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


async def _lam_viec(d: dict) -> str:
    """Chạy một công cụ qua đúng lớp quyền, giới hạn tần suất, nhật ký của máy này."""
    import mcp_hub
    c, spec = await asyncio.to_thread(_spec_giu, str(d.get("cid") or ""))
    ten, args = str(d.get("ten") or ""), d.get("args") if isinstance(d.get("args"), dict) else {}
    if ten in set(c.get("deny_tools") or []):
        return f"ERROR: công cụ {ten} đang bị tắt ở máy {nm.ten_may()}."
    if d.get("tep"):
        await asyncio.to_thread(_don_tep)
        args = await asyncio.to_thread(_dat_tep, args, d["tep"], KHO_TEP / uuid.uuid4().hex[:12])
    ent = {"spec": spec, "tool": ten, "conn": {"id": c["id"], "namespace": c.get("namespace"), "perm": c.get("perm") or "full",
                                               "deny_tools": c.get("deny_tools") or [], "label": c.get("label", ""), "connector_id": c.get("connector_id", "custom")}}
    return await mcp_hub._guard(ent, ten, "full")(args)


async def _xu_ly(d: dict) -> dict:
    viec, ma = d.get("viec"), str(d.get("ma") or "")
    if viec == "ds":
        import mcp_client
        c, spec = await asyncio.to_thread(_spec_giu, str(d.get("cid") or ""))
        spec["headers"].update(await mcp_client._oauth_headers(c))
        bo = set(c.get("deny_tools") or [])
        return {"cong_cu": [t for t in await mcp_client.pool.list_tools(spec) if t.get("name") not in bo]}
    if viec not in ("goi", "hoi") or not re.fullmatch(r"[0-9a-f]{32}", ma):
        return {"loi": "Không hiểu việc."}
    for k in [k for k, v in _viec.items() if time.time() - v["luc"] > CHO_CA_VIEC + 600 and v["t"].done()]:
        _viec.pop(k, None)
    v = _viec.get(ma)
    if v is None:                           # từ đây tới lúc tạo việc không nhường lượt cho ai: hai thư cùng mã không thể cùng chạy
        if _da_nhan(ma):
            return {"khong_ro": True}
        if viec == "hoi":
            return {"khong_co": True}
        try:
            _ghi_nhan(ma)
        except OSError as e:
            return {"loi": f"Máy {nm.ten_may()} không ghi được sổ việc nên chưa làm ({type(e).__name__})."}
        v = _viec[ma] = {"t": asyncio.create_task(_lam_viec(d)), "luc": time.time(), "tu": d["tu"]}
    if v["tu"] != d["tu"]:
        return {"loi": "Không hiểu việc."}
    try:
        return {"tra": await asyncio.wait_for(asyncio.shield(v["t"]), CHO_MOT_LAN)}
    except asyncio.TimeoutError:
        return {"dang": True} if not v["t"].done() else {"tra": f"ERROR: quá giờ ở máy {nm.ten_may()}."}
    except Exception as e:  # noqa: BLE001
        return {"tra": f"ERROR: {e}"[:600]}


async def _doc_than(req: Request) -> bytes:
    ra = bytearray()
    async for k in req.stream():
        ra += k
        if len(ra) > THU_TOI_DA:
            raise ValueError("thư quá lớn")
    return bytes(ra)


def _dung_nguoi(req: Request) -> str:
    """Mã máy gửi thư, "" khi không phải máy trong nhóm. Xét trước khi đọc thân thư."""
    tu, luc, ky = (req.headers.get("x-tisa-" + k, "") for k in ("tu", "luc", "ky"))
    if not kkn._bat() or not re.fullmatch(r"\d{9,11}", luc) or abs(time.time() - int(luc)) > LECH_GIO + 60:
        return ""
    if tu == kkn._toi() or tu not in {m["id"] for m in kkn._ds_may()}:
        return ""
    return tu if hmac.compare_digest(ky.encode(), _ky(luc, tu).encode()) else ""


async def nhan(req: Request) -> Response:
    khong = Response(status_code=404)
    try:
        tu = await asyncio.to_thread(_dung_nguoi, req)
        if not tu:
            return khong
        khoa = await asyncio.to_thread(nm._khoa_nao)
        d = json.loads((await asyncio.to_thread(nm.giai_ma, khoa, await _doc_than(req), DI)).decode())
        nay = time.time()
        for k in [k for k, t in _da_thay.items() if nay - t > 2 * LECH_GIO]:
            _da_thay.pop(k, None)
        thu = str(d.get("ma_thu") or "")
        if d.get("tu") != tu or d.get("den") != kkn._toi() or abs(nay - float(d.get("luc") or 0)) > LECH_GIO or not thu or thu in _da_thay:
            return khong
        _da_thay[thu] = nay
    except Exception:  # noqa: BLE001 - thư hỏng, sai khóa: không nói gì thêm cho người lạ
        return khong
    try:
        ve = await _xu_ly(d)
    except Exception as e:  # noqa: BLE001
        ve = {"loi": f"Máy {nm.ten_may()}: {e}"[:400]}
    return Response(nm.ma_hoa(khoa, json.dumps({**ve, "ma_thu": thu}, ensure_ascii=False, default=str).encode(), VE), media_type="application/octet-stream")


def gan(app) -> None:
    app.post(DUONG)(nhan)
