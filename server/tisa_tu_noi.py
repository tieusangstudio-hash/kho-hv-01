"""tisa_tu_noi.py - kết nối MCP, API đã dùng được mà bị văng thì TISA Agent tự nối lại (V6.13).

Chủ dặn 30/12/2026: "nếu đã kết nối rồi mà nó bị văng ra thì hệ thống tự xin kết nối lại luôn, không cần người dùng phải tự bấm. Trừ khi
lỗi nào nặng quá không xin kết nối lại được thì mới hướng dẫn người dùng cách bấm, hoặc nhờ Đạt Đấu Nối kết nối lại giùm".

Trước bản này trang Kết nối chỉ kiểm 10 phút một lần, hỏng là hiện nút bảo người dùng bấm, kể cả khi chỉ rớt mạng vài giây.

Cách làm, theo thứ tự:
  1. connect_health.check_one và mcp_client.call_tool báo mọi lần nối được, nối hỏng về đây (nghe, bao_van).
  2. Vòng nền thử lại nhanh rồi giãn dần theo kiểu hỏng (LICH). Trước mỗi lần thử thì dọn chỗ kẹt: phiên cũ, quãng nghỉ, mã đăng nhập sắp hết hạn.
  3. Mất mạng thì đứng chờ, không tính là thử hỏng; có mạng lại hoặc máy vừa ngủ dậy thì nối lại hết ngay.
  4. Đang chat mà gọi trúng nguồn vừa rớt: nối lại tại chỗ rồi chạy tiếp (noi_ngay).
  5. Chỉ khi chắc là máy không tự làm được (nhà cung cấp thu hồi đăng nhập, khóa bị từ chối, Zalo đăng xuất...) mới nhờ người: thẻ ở góc màn hình
     (dashboard/tisa-tu-noi.js) có một nút bấm đúng chỗ, từng bước, và nút nhờ Đạt.

Không tự bấm "Cho phép" thay người dùng và không giữ mật khẩu. Tệp trạng thái chỉ có mã kết nối, giờ và số lần, không có khóa hay token.
"""
from __future__ import annotations

import asyncio
import json
import os
import re
import sys
import threading
import time
import urllib.parse
from pathlib import Path

from fastapi import Request

NHIP = 5                       # giây giữa hai nhịp của vòng nền
CHO_BAO = 20                   # gom các kết nối cùng hỏng vào một thông báo
# Giây chờ trước lần thử thứ 1, 2, 3...; hết bảng thì giữ mức cuối.
LICH = {
    "net": (8, 20, 45, 90, 180, 300, 600),
    "starting": (60, 120, 300, 600),
    "install": (125, 180, 600, 900),
    "spawn": (15, 60, 300, 900),
    "empty": (10, 45, 180, 600),
    "unknown": (15, 60, 180, 600, 900),
    "auth": (10, 60, 240, 900),
}
NHO_NGUOI = {"spawn": 3, "install": 4, "empty": 4, "unknown": 5, "starting": 5}      # tự thử chừng này lần không được thì nhờ người
NET_LAU = 6 * 3600             # máy có mạng mà dịch vụ im suốt chừng này thì mới nhờ người
CHAM = 1800                    # đã nhờ người: vẫn tự thử, nhưng thưa
SONG_SONG = 3
_META_NGHI = 3600              # hỏi Facebook tối đa một lần mỗi giờ cho mỗi kết nối
_FB = os.getenv("TISA_QC_FB_GOC", "https://graph.facebook.com")

_LUU = ("tot", "hong", "bao", "an", "an_lan", "ten", "the")      # phần được ghi ra đĩa
_so: dict = {}                 # mã kết nối -> bản ghi (xem _moi)
_nk: list = []                 # nhật ký ngắn: nối lại được, nhờ người
_khoa = threading.RLock()
_dang: dict = {}               # mã kết nối -> task đang thử
_task = None
_vong = None
_mang = {"co": True, "xem": 0.0, "thay": 0.0}
_meta: dict = {}
_nap_xong = False
_bao_luc = 0.0


# ---------------------------------------------------------------- sổ
def _tep() -> Path:
    import config
    return Path(config.STATE_DIR) / "tu_noi.json"


def _nap() -> None:
    global _nap_xong
    with _khoa:
        if _nap_xong:
            return
        _nap_xong = True
        try:
            d = json.loads(_tep().read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return
        for k, v in (d.get("so") or {}).items() if isinstance(d, dict) else ():
            if isinstance(v, dict):
                # Khởi động lại là thử lại từ đầu; giữ: đã từng nối được, hỏng từ lúc nào, đã báo chưa, anh hẹn để sau tới bao giờ.
                _so[str(k)] = {**_moi(), **{x: v[x] for x in _LUU if x in v}}
        _nk.extend(x for x in (d.get("nk") or [])[-30:] if isinstance(x, dict))


def _ghi() -> None:
    with _khoa:
        d = {"so": {k: {x: v.get(x) for x in _LUU} for k, v in _so.items()}, "nk": _nk[-30:]}
    try:
        p = _tep()
        tam = p.with_name(p.name + ".tmp")
        tam.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
        os.replace(tam, p)
    except OSError as e:
        print(f"[tu noi] chưa ghi được sổ: {type(e).__name__}", file=sys.stderr)


def _moi() -> dict:
    return {"tot": 0.0, "hong": 0.0, "loai": "", "cau": "", "lan": 0, "sau": 0.0, "nguoi": "", "bao": 0.0, "an": 0.0, "an_lan": 0, "ten": "", "the": "",
            "thu_luc": 0.0}


def _nhat_ky(cid, viec, them="") -> None:
    _nk.append({"luc": time.time(), "id": cid, "ten": (_so.get(cid) or {}).get("ten") or "", "viec": viec, "them": str(them)[:160]})
    del _nk[:-30]
    print(f"[tu noi] {(_so.get(cid) or {}).get('ten') or cid}: {viec} {them}".rstrip(), file=sys.stderr)


# ---------------------------------------------------------------- nghe kết quả
def _oauth():
    import oauth_mcp
    return oauth_mcp


def _tung_noi(conn, s) -> bool:
    """Kết nối này đã từng dùng được chưa. Chưa từng thì là chuyện nối lần đầu, không phải bị văng. Loại dán khóa, quét QR chỉ được lưu sau khi
    đã nối được, nên đang bật là đã từng dùng; loại đăng nhập web thì phải có lượt đăng nhập rồi mới tính."""
    if s.get("tot") or conn.get("auth") != "oauth":
        return True
    try:
        return bool((_oauth()._load().get(conn["id"]) or {}).get("access_token"))
    except Exception:  # noqa: BLE001
        return False


def _cho(loai, lan) -> float:
    b = LICH.get(loai) or LICH["unknown"]
    return b[min(lan, len(b) - 1)]


def _zalo_bi_gianh(conn) -> bool:
    """Nick Zalo này đang bị nơi khác giành phiên: zalo_personal_channel đã báo riêng, ở đây đừng giục và đừng mở lại dồn dập."""
    if conn.get("connector_id") != "zalo":
        return False
    import zalo_personal_channel
    return zalo_personal_channel.evicted_recently(conn["id"])


def _can_nguoi(conn, s, rec) -> str:
    """Kiểu việc cần người làm, "" khi máy còn tự làm được."""
    loai, lan, the = rec.get("kind") or "unknown", s["lan"], str(conn.get("connector_id") or "")
    if loai != "auth" and _zalo_bi_gianh(conn):
        return ""
    if loai == "auth":
        if the == "zalo" or (conn.get("connector") or {}).get("auth", {}).get("type") == "qr":
            return "qr" if lan >= 2 else ""
        if conn.get("auth") == "oauth":
            if rec.get("thieu_quyen"):
                return "quyen"
            o = _oauth()
            loi = o.loi_gia_han(conn["id"])
            if loi in ("chu", "tam"):
                return ""
            if loi == "het":
                return "dang_nhap" if lan >= 2 else ""
            if not o.con_dung_duoc(conn["id"]):
                return "dang_nhap" if lan >= 1 else ""
            return "dang_nhap" if lan >= 3 else ""
        return "khoa" if lan >= 3 else ""
    if loai == "net":
        return "lau" if _mang["co"] and lan >= 5 and time.time() - s["hong"] > NET_LAU else ""
    if lan >= NHO_NGUOI.get(loai, 99):
        return "chay" if loai in ("spawn", "install", "starting") else "la"
    return ""


def nghe(conn, rec) -> None:
    """connect_health.check_one gọi sau MỌI lần kiểm. Không gọi mạng, không ném lỗi."""
    try:
        _nghe(conn, rec)
    except Exception as e:  # noqa: BLE001 - phần tự nối lại không được làm hỏng vòng kiểm
        print(f"[tu noi] {type(e).__name__}: {e}", file=sys.stderr)


def _nho_may_khac(cid) -> bool:
    """(V6.15) Ở máy này chưa đăng nhập nhưng máy khác trong nhóm đang có và làm giúp: không phải việc cần chủ bấm."""
    import tisa_goi_nho
    return cid in tisa_goi_nho.nho_tep()


def _nghe(conn, rec) -> None:
    _nap()
    cid = conn["id"]
    nho = not rec.get("ok") and _nho_may_khac(cid)
    if rec.get("kind") == "may_khac" or conn.get("enabled") is False or nho:
        with _khoa:
            if cid in _so:
                _so[cid].update(hong=0.0, nguoi="", lan=0)
        return
    with _khoa:
        s = _so.setdefault(cid, _moi())
        s["ten"] = str(conn.get("label") or (conn.get("connector") or {}).get("name") or s["ten"] or "Kết nối")[:80]
        s["the"] = str(conn.get("connector_id") or "")
        nay = time.time()
        if rec.get("ok"):
            if str(conn.get("url") or "").startswith("https://"):
                _mang["thay"] = nay                    # vừa nói chuyện được với một dịch vụ ngoài: máy có mạng
            truoc, lan, nguoi = s["hong"], s["lan"], s["nguoi"]
            moi_tot = not s["tot"]
            s.update(tot=nay, hong=0.0, loai="", cau="", lan=0, sau=0.0, nguoi="", bao=0.0, an=0.0, an_lan=0)
            if truoc:
                _nhat_ky(cid, "đã nối lại", ("sau khi anh nối" if nguoi else "tự nối, thử %d lần" % lan) + ", rớt %d giây" % (nay - truoc))
            if truoc or moi_tot:
                _ghi()
            if truoc:
                _mo_lai_cong_cu(cid)
            return
        loai = rec.get("kind") or "unknown"
        if not _tung_noi(conn, s) or (rec.get("thieu_quyen") and not s["tot"]):      # thiếu quyền ngay từ lần nối đầu: trang Kết nối đã nói, không phải bị văng
            s.update(loai=loai, cau=str(rec.get("message") or ""), hong=0.0, nguoi="")
            return
        dau = not s["hong"]
        if dau:
            s.update(hong=nay, lan=0, bao=0.0, an=0.0, an_lan=0)
        elif (loai == "auth") != (s["loai"] == "auth") and not s["nguoi"]:
            s["lan"] = min(s["lan"], 1)            # đổi hẳn kiểu hỏng (mất mạng xong mới biết là hết phiên): đếm lại
        s.update(loai=loai, cau=str(rec.get("message") or "")[:400])
        nguoi = _can_nguoi(conn, s, rec)
        if nguoi and not s["nguoi"]:
            _nhat_ky(cid, "cần anh", "%s: %s" % (nguoi, s["cau"][:110]))
        s["nguoi"] = nguoi or (s["nguoi"] if loai == "net" else "")      # đang cần đăng nhập mà mạng chập chờn: vẫn là cần đăng nhập
        s["sau"] = nay + (CHAM if s["nguoi"] else _cho(loai, s["lan"]))
        if dau or nguoi:
            _ghi()


def bao_van(cid, loi="") -> None:
    """mcp_client.call_tool: gọi công cụ mà nguồn không nối được. Hẹn thử ngay ở nhịp kế, không chờ vòng 10 phút. Gọi từ luồng nào cũng được."""
    _nap()
    with _khoa:
        s = _so.get(str(cid))
        if not s or s["nguoi"]:
            return
        if not s["hong"] and s["tot"]:
            s.update(hong=time.time(), lan=0, loai="net", cau=str(loi)[:200])
        if s["hong"]:
            s["sau"] = min(s["sau"] or 9e12, time.time() + 1)


def quen(cid) -> None:
    """Kết nối bị xóa."""
    with _khoa:
        if _so.pop(str(cid), None) is not None:
            _ghi()


def _mo_lai_cong_cu(cid) -> None:
    """Nối lại được thì công cụ của nguồn này có mặt ngay ở lượt chat sau, không đợi các quãng nghỉ và bảng công cụ thiếu."""
    try:
        import mcp_client
        mcp_client._NGHI_CHET.pop(cid, None)
        mcp_client._LOI_XAC_THUC.pop(cid, None)
        import mcp_hub
        mcp_hub.lam_moi_bang_cong_cu()
    except Exception as e:  # noqa: BLE001
        print(f"[tu noi] làm mới bảng công cụ: {type(e).__name__}: {e}", file=sys.stderr)


# ---------------------------------------------------------------- đèn xanh giả
async def mat_dang_nhap(conn) -> bool:
    """Kết nối OAuth mà danh sách công cụ không cần đăng nhập (Google Ads chạy trên máy, Fanpage, Meta Ads): kiểm riêng lượt đăng nhập, nếu không đèn
    vẫn xanh tới khi có việc cần dùng mới biết đã văng."""
    if conn.get("auth") != "oauth":
        return False
    cid, o = conn["id"], _oauth()
    ent = await asyncio.to_thread(lambda: dict(o._load().get(cid) or {}))
    if not ent.get("access_token"):
        return False
    if ent.get("provider") != "meta":
        if o.loi_gia_han(cid) == "het" and time.time() > float(ent.get("expires_at") or 0) - 60:
            return True
        return False
    if time.time() > float(ent.get("expires_at") or 9e12):
        return True
    cu = _meta.get(cid) or (0.0, "", False)
    dau = str(ent["access_token"])[-24:]
    if cu[1] == dau and time.time() - cu[0] < _META_NGHI:
        return cu[2]
    chet = await _meta_chet(o, cid)
    if chet is not None:
        _meta[cid] = (time.time(), dau, chet)
    return bool(chet)


async def _meta_chet(o, cid):
    """True khi Facebook nói thẳng token hỏng (mã 190), False khi còn dùng được, None khi chưa hỏi được."""
    import httpx
    hd = await o.auth_headers(cid)
    if not hd:
        return None
    try:
        async with httpx.AsyncClient(timeout=10) as c:
            r = await c.get(_FB.rstrip("/") + "/me", params={"fields": "id"}, headers=hd)
        d = r.json()
    except Exception:  # noqa: BLE001
        return None
    e = d.get("error") if isinstance(d, dict) else None
    if not e:
        return False
    return True if isinstance(e, dict) and e.get("code") == 190 else None


# ---------------------------------------------------------------- tự nối
async def _co_mang() -> bool:
    if time.time() - _mang["thay"] < 60:
        return True
    if any(os.getenv(k) for k in ("HTTPS_PROXY", "https_proxy", "ALL_PROXY", "all_proxy")):
        return True               # đi qua proxy thì gõ cửa thẳng không nói lên điều gì

    async def go(host):
        try:
            _r, w = await asyncio.wait_for(asyncio.open_connection(host, 443), 3)
            w.close()
            return True
        except (OSError, asyncio.TimeoutError):
            return False
    for nhom in (("1.1.1.1", "8.8.8.8"), ("www.google.com", "www.cloudflare.com")):
        if any(await asyncio.gather(*[go(h) for h in nhom])):
            return True
    return False


def _tim(cid):
    import mcp_store
    return next((c for c in mcp_store.resolved(True) if c["id"] == cid), None)


async def _don_duong(conn, s) -> None:
    """Gỡ những thứ giữ kết nối ở trạng thái hỏng, trước mỗi lần thử."""
    import mcp_client
    import npx_cache
    cid = conn["id"]
    mcp_client.pool._down.pop(cid, None)
    # Quãng nghỉ của trình khởi động có lý do (đừng tải lại gói liên tục): chỉ mấy lần đầu mới bỏ qua. Zalo báo đã đăng xuất thì để nguyên,
    # mở lại liên tục chỉ làm hai nơi cùng nick đá nhau.
    if s["lan"] <= 3 and not _zalo_bi_gianh(conn) and not (conn.get("connector_id") == "zalo" and s["loai"] == "auth" and s["lan"] > 1):
        npx_cache.start_reset(cid)
    if s["loai"] in ("empty", "unknown", "net"):
        mcp_client.pool.invalidate(cid, defer_if_starting=True, defer_if_busy=True)
    if conn.get("auth") == "oauth" and s["loai"] in ("auth", "net", "unknown"):
        _oauth().thu_lai_ngay(cid, ca_thu_hoi=s["lan"] == 2)


async def _thu(cid) -> bool:
    """Một lần tự nối lại. True khi kết nối dùng được."""
    import connect_health
    conn = await asyncio.to_thread(_tim, cid)
    with _khoa:
        s = _so.get(cid)
        if not conn or s is None:
            if s is not None:
                s.update(hong=0.0, nguoi="", lan=0)      # đang tắt, hoặc máy khác giữ
            return False
        s["lan"] += 1
        s["thu_luc"] = time.time()
    await _don_duong(conn, s)
    rec = await connect_health.check_one(conn)
    return bool(rec.get("ok"))


def _chay_thu(cid):
    """Task thử của `cid`; đang thử thì trả đúng task đó, không mở hai lần cùng lúc."""
    t = _dang.get(cid)
    if t is None or t.done():
        t = _dang[cid] = asyncio.ensure_future(_thu(cid))
        t.add_done_callback(lambda x: (x.cancelled() or x.exception() and print(f"[tu noi] {type(x.exception()).__name__}: {x.exception()}",
                                                                              file=sys.stderr)))
    return t


async def noi_ngay(cid, giay=20.0) -> bool:
    """Có người đang chờ (lượt chat, nút Thử nối ngay): nối lại luôn, chờ tối đa `giay`. Hết giờ thì việc nối vẫn chạy tiếp ở nền."""
    _nap()
    cid = str(cid)
    if cid not in _so:
        return False
    try:
        return bool(await asyncio.wait_for(asyncio.shield(_o_vong_chinh(cid)), giay))
    except (asyncio.TimeoutError, TimeoutError):
        return False
    except Exception as e:  # noqa: BLE001
        print(f"[tu noi] {cid}: {type(e).__name__}: {e}", file=sys.stderr)
        return False


async def cuu(cid) -> bool:
    """mcp_client.call_tool đang cần nguồn này: nối lại tại chỗ. Vừa thử trong 25 giây hoặc đang phải chờ người thì trả lời ngay, không bắt lượt chat đợi."""
    s = _so.get(str(cid))
    if not s or not s["hong"] or s["nguoi"]:
        return False
    if time.time() - s.get("thu_luc", 0.0) < 25 and not (str(cid) in _dang and not _dang[str(cid)].done()):
        return False
    return await noi_ngay(cid)


def _o_vong_chinh(cid):
    """Phiên MCP sống trên vòng lặp chính, nên thử nối cũng phải chạy ở đó."""
    if _vong is None or _vong is asyncio.get_running_loop():
        return _chay_thu(cid)

    async def lam():
        return await _chay_thu(cid)
    return asyncio.wrap_future(asyncio.run_coroutine_threadsafe(lam(), _vong))


def tu_noi_duoc(cid) -> bool:
    """Nguồn này đang trong lúc máy tự nối lại (chưa phải nhờ người)."""
    s = _so.get(str(cid))
    return bool(s and s["hong"] and not s["nguoi"])


def cau_cho_ai(cid) -> str:
    """Câu kèm vào lỗi công cụ để AI nói đúng với người dùng."""
    s = _so.get(str(cid)) or {}
    if s.get("nguoi"):
        return (" Nguồn này cần anh nối lại, TISA Agent đã tự thử không được. Màn hình TISA Agent đang có thẻ hướng dẫn ở góc phải trên: bấm nút trên thẻ, "
                "hoặc bấm Nhờ Đạt nối giúp. Đừng gọi lại công cụ này cho tới khi anh nối xong.")
    if s.get("hong"):
        return " TISA Agent đang tự nối lại nguồn này, anh không phải bấm gì. Chờ khoảng nửa phút rồi gọi lại MỘT lần; vẫn lỗi thì làm việc khác trước."
    return ""


async def _nhip() -> None:
    nay = time.time()
    with _khoa:
        hong = {k: dict(v) for k, v in _so.items() if v["hong"]}
    if not hong:
        return
    if any(v["loai"] in ("net", "unknown", "spawn", "install", "starting", "auth") for v in hong.values()):
        cach = 10 if not _mang["co"] else 30
        if nay - _mang["xem"] >= cach:
            truoc, _mang["co"], _mang["xem"] = _mang["co"], await _co_mang(), nay
            if not _mang["co"] and truoc:
                print("[tu noi] máy đang mất mạng: chờ có mạng rồi nối lại", file=sys.stderr)
            if _mang["co"] and not truoc:
                _co_mang_lai()
                with _khoa:
                    hong = {k: dict(v) for k, v in _so.items() if v["hong"]}
    if not _mang["co"]:
        return                    # mất mạng: chưa thử, không tính là một lần hỏng
    ranh = SONG_SONG - sum(1 for t in _dang.values() if not t.done())
    for k, v in sorted(hong.items(), key=lambda x: x[1]["sau"]):
        if ranh <= 0 or v["sau"] > nay:
            break
        if k in _dang and not _dang[k].done():
            continue
        _chay_thu(k)
        ranh -= 1
    await _bao_nguoi()


def _co_mang_lai() -> None:
    import npx_cache
    npx_cache.start_reset()
    with _khoa:
        n = 0
        for v in _so.values():
            if v["hong"] and v["nguoi"] not in ("dang_nhap", "khoa", "quyen"):
                v.update(lan=0, sau=time.time() + 1.5 * n, nguoi="")
                n += 1
    print(f"[tu noi] có mạng lại, nối lại {n} kết nối", file=sys.stderr)


async def _tinh_day() -> None:
    """Máy vừa ngủ dậy: chờ có mạng rồi kiểm mọi kết nối một lượt, khỏi đợi tới vòng 10 phút."""
    import connect_health
    for _ in range(12):
        if await _co_mang():
            _mang.update(co=True, xem=time.time())
            await connect_health.sweep()
            return
        await asyncio.sleep(5)
    _mang.update(co=False, xem=time.time())


async def _bao_nguoi() -> None:
    """Một thông báo cho mỗi lần văng thật sự cần người, gom các kết nối hỏng cùng lúc."""
    global _bao_luc
    with _khoa:
        cho = [k for k, v in _so.items() if v["nguoi"] and v["hong"] and not v["bao"]]
    if not cho:
        _bao_luc = 0.0
        return
    if not _bao_luc:
        _bao_luc = time.time()
        return
    if time.time() - _bao_luc < CHO_BAO:
        return
    _bao_luc = 0.0
    import connect_health
    gui = connect_health.on_connections_down or connect_health.on_engine_down
    ds = [x for x in (huong_dan(k) for k in cho) if x]
    with _khoa:
        for k in cho:
            _so[k]["bao"] = time.time()
        _ghi()
    if gui and ds:
        ten = ", ".join(x["ten"] for x in ds[:5]) + (" và %d kết nối nữa" % (len(ds) - 5) if len(ds) > 5 else "")
        coro = gui("⚠ %s bị văng, TISA Agent đã tự nối lại mà không được. %s Mở TISA Agent: thẻ ở góc phải trên có nút %s và nút Nhờ Đạt nối giúp."
                   % (ten, ds[0]["cau"] if len(ds) == 1 else "", ds[0]["nut"]["nhan"] if len(ds) == 1 else "nối lại cho từng cái"))
        if asyncio.iscoroutine(coro):
            await coro


async def _chay_vong() -> None:
    truoc = time.time()
    while True:
        await asyncio.sleep(NHIP)
        nay = time.time()
        ngu, truoc = nay - truoc > NHIP + 60, nay
        try:
            if ngu:
                print(f"[tu noi] máy vừa ngủ dậy ({int(nay - truoc)}s), kiểm lại các kết nối", file=sys.stderr)
                await _tinh_day()
            await _nhip()
        except asyncio.CancelledError:
            raise
        except Exception as e:  # noqa: BLE001
            print(f"[tu noi] nhịp lỗi: {type(e).__name__}: {e}", file=sys.stderr)
        truoc = time.time()


def bat_dau() -> None:
    """connect_health.start gọi. Tắt hẳn bằng TISA_TU_NOI=0 (khi đó mọi thứ như trước bản này)."""
    global _task, _vong
    if os.getenv("TISA_TU_NOI") == "0":
        return
    _nap()
    _vong = asyncio.get_running_loop()
    if _task is None or _task.done():
        _task = asyncio.create_task(_chay_vong())


def dang_chay() -> bool:
    return _task is not None and not _task.done()


# ---------------------------------------------------------------- hướng dẫn cho người dùng
_BAY_NGAY = ("Google bắt đăng nhập lại mỗi 7 ngày vì ứng dụng Google Cloud của anh còn ở chế độ Testing. Vào console.cloud.google.com, mở Google Auth "
             "Platform, mục Audience, bấm Publish app. Sau đó đăng nhập lại một lần là không bị lặp nữa.")


def _bay_ngay(cid) -> bool:
    """Lượt đăng nhập Google này chỉ sống 7 ngày (ứng dụng chưa Publish)."""
    ent = _oauth()._load().get(cid) or {}
    if "googleapis.com" not in str(ent.get("token_endpoint") or ""):
        return False
    if 0 < float(ent.get("rt_song") or 0) <= 8 * 86400:
        return True
    s, luc = _so.get(cid) or {}, float(ent.get("dang_nhap_luc") or 0)
    return bool(luc and s.get("hong") and 6.5 * 86400 < s["hong"] - luc < 8 * 86400)


def huong_dan(cid) -> dict:
    """Thẻ nhờ người của một kết nối: lý do một câu, nút bấm, từng bước. {} khi không cần người."""
    s = _so.get(str(cid))
    if not s or not s["nguoi"] or not s["hong"]:
        return {}
    import mcp_catalog
    con = mcp_catalog.get(s["the"]) or {}
    ten, dv, ly = s["ten"], re.sub(r"( Agent)? MCP$", "", str(con.get("name") or s["ten"])), s["nguoi"]
    ghi = ""
    dang_ky = str((con.get("auth") or {}).get("guide_url") or "")
    if ly == "dang_nhap":
        cau = "%s đã hủy lượt đăng nhập cũ nên cần đăng nhập lại." % dv
        nut = {"kieu": "dang_nhap", "nhan": "Đăng nhập lại"}
        buoc = ["Bấm Đăng nhập lại. Trang đăng nhập của %s mở ở thẻ mới." % dv, "Chọn đúng tài khoản đang dùng cho \"%s\"." % ten,
                "Bấm Cho phép (Allow).", "Quay lại đây. Thẻ này tự tắt là đã nối xong."]
        if _bay_ngay(cid):
            ghi = _BAY_NGAY
    elif ly == "quyen":
        cau = s["cau"].split(" - ")[0] + "."
        nut = {"kieu": "dang_nhap", "nhan": "Đăng nhập lại"}
        buoc = ["Bấm Đăng nhập lại.", "Chọn đúng tài khoản đang dùng cho \"%s\"." % ten, "Tick ĐỦ mọi ô quyền rồi bấm Cho phép.", "Quay lại đây, thẻ này tự tắt là xong."]
    elif ly == "qr":
        cau = "%s đã đăng xuất phiên của tài khoản này nên cần quét lại mã QR." % ("Zalo" if s["the"] == "zalo" else dv)
        nut = {"kieu": "qr", "nhan": "Quét mã QR"}
        buoc = ["Bấm Quét mã QR, rồi bấm nút hiện mã trong ô vừa mở.", "Mở ứng dụng trên điện thoại, đúng tài khoản \"%s\", chọn quét mã QR." % ten,
                "Bấm Đăng nhập trên điện thoại.", "Bot và cài đặt cũ giữ nguyên, thẻ này tự tắt là xong."]
    elif ly == "khoa":
        cau = "%s không nhận khóa (API key) đang lưu nữa, có thể khóa đã bị đổi, xóa hoặc hết hạn." % dv
        nut = {"kieu": "khoa", "nhan": "Dán khóa mới"}
        buoc = ["Mở trang quản lý khóa của %s, tạo khóa mới và chép lại." % dv, "Bấm Dán khóa mới.", "Dán vào ô khóa, bấm Lưu và kiểm tra.", "Thẻ này tự tắt là đã nối xong."]
    elif ly == "chay":
        cau = "Trình kết nối của %s không khởi động được trên máy này." % dv
        nut = {"kieu": "thu", "nhan": "Thử nối ngay"}
        buoc = ["Bấm Thử nối ngay.", "Vẫn không được thì bấm Nhờ Đạt nối giúp. Đạt xem lỗi, sửa trên máy rồi kiểm lại."]
    elif ly == "lau":
        cau = "%s không trả lời suốt %d giờ, máy của anh vẫn có mạng. Có thể dịch vụ đang bảo trì." % (dv, max(6, int((time.time() - s["hong"]) / 3600)))
        nut = {"kieu": "thu", "nhan": "Thử nối ngay"}
        buoc = ["Chờ cũng được, TISA Agent vẫn tự thử và tự nối lại khi dịch vụ chạy.", "Cần gấp thì bấm Thử nối ngay, hoặc nhờ Đạt kiểm địa chỉ và tài khoản."]
    else:
        cau = "%s báo lỗi lạ: %s" % (dv, s["cau"][:160])
        nut = {"kieu": "thu", "nhan": "Thử nối ngay"}
        buoc = ["Bấm Thử nối ngay.", "Vẫn lỗi thì bấm Nhờ Đạt nối giúp, Đạt đọc lỗi này và sửa."]
    return {"id": str(cid), "ten": ten, "dich_vu": dv, "icon": str(con.get("icon") or "plug"), "ly": ly, "cau": cau, "nut": nut, "buoc": buoc,
            "ghi_chu": ghi, "link": dang_ky if ly == "khoa" else "", "tu_luc": s["hong"], "da_thu": s["lan"], "an_toi": s["an"]}


def trang_thai() -> dict:
    _nap()
    with _khoa:
        so = {k: dict(v) for k, v in _so.items() if v["hong"]}
    nay = time.time()
    import mcp_store
    bat = {c["id"] for c in mcp_store.list_connections() if c.get("enabled")}      # vừa tắt hoặc xóa thì thôi hiện ngay
    so = {k: v for k, v in so.items() if k in bat}
    return {"ok": True, "chay": dang_chay(), "mang": _mang["co"],
            "nguoi": [x for x in (huong_dan(k) for k, v in so.items() if v["nguoi"]) if x],
            "dang": [{"id": k, "ten": v["ten"], "lan": v["lan"], "sau": max(0, int(v["sau"] - nay))} for k, v in so.items() if not v["nguoi"]],
            "nk": [x for x in _nk[-12:]][::-1]}


def cho_the(cid) -> dict:
    """Phần thêm vào đèn sức khỏe của trang Kết nối."""
    s = _so.get(str(cid)) or {}
    if not s.get("hong"):
        return {}
    return {"tu_noi": "nguoi" if s["nguoi"] else "dang", "tu_noi_lan": s["lan"]}


# ---------------------------------------------------------------- nhờ Đạt
BUOC_DAT = ["Xem vì sao bị văng", "Mở trang đăng nhập hoặc lấy khóa", "Anh đăng nhập khi được nhờ", "Kiểm tra lại"]


def loi_dat(cid) -> str:
    h = huong_dan(cid)
    if not h:
        return ""
    ten, ly = h["ten"], h["ly"]
    L = ["NỐI LẠI \"%s\" (%s) CHO TISA Agent, làm TỚI KHI XONG. Kết nối này ĐÃ CÓ SẴN, mã %s, trước đây dùng tốt, nay bị văng." % (ten, h["dich_vu"], cid),
         "VÌ SAO: %s TISA Agent đã tự nối lại %d lần không được." % (h["cau"], h["da_thu"]),
         "",
         "THẾ NÀO LÀ XONG: tisa_browser_do op=noi_lai ma=%s lenh=kiem trả về \"DAT\". Chưa có chữ đó thì chưa xong, đừng kết thúc lượt." % cid,
         "GIỮ NGUYÊN kết nối cũ: KHÔNG thêm kết nối mới, KHÔNG xóa, không đổi tên, không đổi mức quyền. Bot và cộng sự đang gắn vào mã này.",
         "",
         "CÁC BƯỚC:"]
    if ly in ("dang_nhap", "quyen"):
        L += ["1. Gọi tisa_browser_do op=noi_lai ma=%s. TISA Agent tự mở đúng trang đăng nhập của kết nối này trong trình duyệt đã chọn rồi trả về nội dung trang." % cid,
              "2. Trang hỏi chọn tài khoản thì chọn đúng tài khoản đang dùng cho \"%s\". Không chắc là tài khoản nào thì hỏi anh một câu." % ten,
              "3. Trang xin quyền: anh bấm nút Nhờ Đạt là muốn nối lại đúng kết nối này, nên em bấm Cho phép (Allow). Công cụ đòi duyệt thì chờ anh duyệt. "
              "Trang xin quyền liên quan tới thanh toán, hoặc của một ứng dụng khác thì DỪNG và hỏi anh." + (" Tick đủ mọi ô quyền." if ly == "quyen" else ""),
              "4. Cần mật khẩu, mã xác thực, CAPTCHA: op=wait_user, nói đúng một việc anh cần làm; anh xong thì em làm tiếp.",
              "5. Hiện trang \"Đã kết nối thành công\" thì gọi op=noi_lai ma=%s lenh=kiem." % cid,
              "Trang đăng nhập báo sai địa chỉ quay về (redirect_uri) hoặc không mở được: nhờ anh bấm \"Anh tự làm\" rồi \"Đăng nhập lại\" ở thẻ góc phải trên màn hình TISA Agent."]
        if h["ghi_chu"]:
            L += ["6. SỬA TẬN GỐC để không bị lặp lại, làm TRƯỚC bước 1: " + h["ghi_chu"] + " Bước Publish app hỏi xác nhận thì nhờ anh bấm."]
    elif ly == "qr":
        L += ["1. op=ui_tisa lenh=noi_lai ma=%s: ô quét mã của ĐÚNG kết nối này hiện trên màn hình của anh. Ô hỏi xác nhận thì bấm nút tạo mã." % cid,
              "2. op=wait_user: nhờ anh mở điện thoại, đúng tài khoản \"%s\", quét mã rồi bấm Đăng nhập. Mã hết hạn thì mở lại mã mới." % ten,
              "3. op=noi_lai ma=%s lenh=kiem." % cid]
    elif ly == "khoa":
        L += ["1. Mở trang quản lý khóa của %s%s bằng trình duyệt đã chọn, tạo khóa mới. Chưa đăng nhập thì op=wait_user nhờ anh đăng nhập." % (h["dich_vu"], " (" + h["link"] + ")" if h["link"] else ""),
              "2. op=ui_tisa lenh=noi_lai ma=%s để mở ô thay khóa của ĐÚNG kết nối này, chọn ô khóa bằng lenh=chon_o, rồi op=dan_vao_tisa. Không đọc khóa, không chép khóa vào chat." % cid,
              "3. Bấm Lưu và kiểm tra, rồi op=noi_lai ma=%s lenh=kiem. Kiểm đạt rồi mới hỏi anh có muốn xóa khóa cũ không." % cid]
    else:
        L += ["1. Gọi op=noi_lai ma=%s lenh=kiem để đọc lỗi mới nhất. Lỗi đang ghi: %s" % (cid, (_so.get(str(cid)) or {}).get("cau", "")[:300]),
              "2. Tìm nguyên nhân: xem tisa_connections, mục gỡ rối dq-dau-noi-cong-cu/references/90-thang-go-roi.md, thiếu chương trình (Node, uv), sai đường dẫn, dịch vụ đổi địa chỉ, dịch vụ đang bảo trì.",
              "3. Sửa đúng chỗ hỏng rồi kiểm lại. Dịch vụ đang bảo trì thì nói anh biết, TISA Agent tự nối lại khi họ chạy."]
    L += ["",
          "BÁO TIẾN ĐỘ: sang giai đoạn mới viết MỘT dòng mở đầu \"Bước N/4: <việc đang làm>\" theo 4 giai đoạn: 1 Xem vì sao bị văng; 2 Mở trang đăng nhập hoặc lấy khóa; 3 Anh đăng nhập; 4 Kiểm tra lại. Xong viết dòng \"ĐÃ NỐI XONG\".",
          "LUẬT: không đọc, không chép mật khẩu, mã xác thực, khóa ra chat. Không nhập thẻ, không thanh toán."]
    return "\n".join(L)


async def trang_dang_nhap(cid) -> dict:
    """Địa chỉ trang đăng nhập để Đạt mở trong trình duyệt trên chính máy này. {ok, url} hoặc {ok: False, loi}."""
    import mcp_store
    o = _oauth()
    c = await asyncio.to_thread(mcp_store.get_connection, cid)
    if not c:
        return {"ok": False, "loi": "Không có kết nối nào mang mã này. Xem mã đúng ở lời nhờ."}
    if c.get("auth") != "oauth":
        return {"ok": False, "loi": "Kết nối này không đăng nhập bằng trang web. Dùng op=ui_tisa lenh=noi_lai ma=%s." % cid}
    ent = o._load().get(cid) or {}
    ve = str(ent.get("quay_ve") or "") if ent.get("quay_ve_ban") == o._toi() else ""
    if not urllib.parse.urlsplit(ve).path.endswith("/connect/oauth/callback"):
        ve = "http://localhost:%s/connect/oauth/callback" % (os.getenv("TISA_PORT", "7777"))
    r = await o.start_auth(cid, ve)
    return {"ok": True, "url": r["url"]} if r.get("ok") else {"ok": False, "loi": str(r.get("error") or "Không mở được trang đăng nhập.")}


async def kiem(cid) -> dict:
    """Kiểm ngay một kết nối và nói bằng lời. Dùng cho nút Thử nối ngay và cho Đạt."""
    import connect_health
    _nap()
    if cid in _so and _so[cid]["hong"]:
        await noi_ngay(cid, 60)
    else:
        await connect_health.check_by_id(cid)
    rec = connect_health.snapshot().get(cid) or {}
    return {"ok": bool(rec.get("ok")), "cau": "Đã nối lại, dùng được ngay." if rec.get("ok") else str(rec.get("message") or "Chưa nối được."),
            "cong_cu": int(rec.get("tools") or 0)}


# ---------------------------------------------------------------- đường API
def gan(app) -> None:
    from fastapi.responses import JSONResponse

    async def than(request):
        try:
            b = await request.json()
        except Exception:  # noqa: BLE001
            b = {}
        return b if isinstance(b, dict) else {}

    def _tra(d, ma=200):
        return JSONResponse(d, status_code=ma, headers={"Cache-Control": "no-store"})

    @app.get("/tisa-tu-noi/trang-thai")
    async def _tt():
        return _tra(await asyncio.to_thread(trang_thai))

    @app.post("/tisa-tu-noi/thu")
    async def _t(request: Request):
        cid = str((await than(request)).get("id") or "")
        if cid not in _so:
            return _tra({"ok": False, "cau": "Không tìm thấy kết nối này."}, 404)
        return _tra(await kiem(cid))

    @app.post("/tisa-tu-noi/de-sau")
    async def _ds(request: Request):
        ds = [str(x) for x in (await than(request)).get("ds") or []][:50]
        with _khoa:
            for k in ds:
                if k in _so:
                    n = _so[k]["an_lan"] = min(int(_so[k].get("an_lan") or 0) + 1, 3)
                    _so[k]["an"] = time.time() + (1, 3, 7)[n - 1] * 86400      # bấm Để sau càng nhiều lần thì nhắc càng thưa
            _ghi()
        return _tra({"ok": True})

    @app.get("/tisa-tu-noi/loi-dat")
    async def _ld(id: str = ""):
        loi = loi_dat(id)
        h = huong_dan(id)
        return _tra({"ok": bool(loi), "loi": loi, "buoc": BUOC_DAT, "ten": h.get("ten", ""), "dich_vu": h.get("dich_vu", ""), "ly": h.get("ly", "")})
