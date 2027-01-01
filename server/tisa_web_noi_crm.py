"""Giữ mối nối giữa TISA Agent và Web CRM luôn đúng (30/12/2026).

Vì sao có tệp này: ngày 09/12 ba bản TISA Agent trên một máy cùng tự nối CRM một lúc. Mỗi lần nối là một lần tạo khoá mới và khoá
cũ bị tắt, nên hai bản giữ khoá chết; tệp cấu hình lại ghi địa chỉ của bản khác. Trang Quản lý web vẫn báo "Đã nối" vì chỉ so
địa chỉ, không thử khoá, còn khách để lại số thì kẹt lại không vào CRM.

Cách làm mới:
- "Đã nối" nghĩa là khoá thật sự mở được CRM (thử một lệnh chỉ đọc, nhớ 60 giây).
- Nối lại thì dùng lại khoá còn sống trước (trong ~/.config/tisa-crm hoặc trong kho kết nối), chỉ tạo khoá mới khi không còn khoá
  nào dùng được, và có khoá chung để các bản trên cùng máy không giành nhau.
- Biết tên miền công khai đang mở đúng CRM trên máy này hay CRM của máy khác (mã ngẫu nhiên ở /api/tisa-ma).
Không in khoá ra nhật ký hay giao diện.
"""
import hashlib
import json
import os
import re
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlparse

KET_NOI = "tisa-crm"
TEP_ENV = {"tro_ly": ("crm.env", "CRM_AGENT_KEY"), "chatbot": ("chatbot.env", "CRM_CHATBOT_KEY")}
_NHO = {}            # (địa chỉ, mã băm khoá, loại) -> (lúc, kết quả)
_NHO_LINK = {}       # (địa chỉ máy, link công khai) -> (lúc, kết quả)
_NHO_MK = {}         # tệp dữ liệu -> (dấu thời gian, còn mật khẩu mẫu)
_KHOA = threading.Lock()
_DANG_DO = set()


def thu_muc() -> Path:
    return Path(os.getenv("TISA_CRM_CONFIG_DIR") or (Path.home() / ".config" / "tisa-crm"))


def crm_url(bo) -> str:
    return "http://localhost:%s" % bo.get("cong_crm")


def _chuan(u) -> str:
    return str(u or "").strip().strip('"').rstrip("/").replace("://127.0.0.1", "://localhost")


def _tren_may(u) -> bool:
    return (urlparse(_chuan(u)).hostname or "") in ("localhost", "::1")


def doc_env(loai):
    """(địa chỉ, khoá) trong crm.env hoặc chatbot.env. Thiếu thì chuỗi trống."""
    ten, khoa = TEP_ENV[loai]
    try:
        s = (thu_muc() / ten).read_text(encoding="utf-8")
    except OSError:
        return "", ""
    kv = dict(d.strip().split("=", 1) for d in s.splitlines() if "=" in d and not d.lstrip().startswith("#"))
    return _chuan(kv.get("CRM_URL")), str(kv.get(khoa) or "").strip().strip('"')


def ghi_env(loai, url, khoa):
    ten, ten_khoa = TEP_ENV[loai]
    d = thu_muc()
    d.mkdir(parents=True, exist_ok=True, mode=0o700)
    tam = d / (ten + ".tam")
    fd = os.open(str(tam), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write("CRM_URL=%s\n%s=%s\n" % (url, ten_khoa, khoa))
    os.replace(tam, d / ten)


def _cua_bo(u, bo, site="") -> bool:
    """Địa chỉ này có phải của bộ web này không. siteUrl trên máy không tính: nó hay còn giữ cổng cũ."""
    u = _chuan(u)
    if not u:
        return False
    if u == crm_url(bo):
        return True
    return not _tren_may(u) and u in (_chuan(site), _chuan(bo.get("crm_public")))


def thu_khoa(url, khoa, loai, nho=60):
    """True: khoá mở được CRM. False: CRM từ chối khoá. None: chưa biết (CRM tắt, mạng lỗi)."""
    if not url or not khoa:
        return False
    k = (url, hashlib.sha256(khoa.encode()).hexdigest(), loai)
    cu = _NHO.get(k)
    if cu and time.time() - cu[0] < nho:
        return cu[1]
    import httpx
    h = {"authorization": "Bearer " + khoa, "user-agent": "TISA-BOT/1.0", "accept": "application/json, text/event-stream"}
    try:
        with httpx.Client(timeout=5) as cli:
            if loai == "tro_ly":
                r = cli.post(url + "/api/mcp", headers=h, json={"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {
                    "protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "tisa-bot", "version": "1"}}})
            else:       # mốc ở năm 2999: chỉ thử khoá, không lấy khách nào ra
                r = cli.get(url + "/api/chatbot-leads", headers=h, params={"since": "2999-01-01T00:00:00Z"})
        kq = True if r.status_code < 300 else False if r.status_code in (401, 403) or (loai == "chatbot" and r.status_code == 503) else None
    except httpx.HTTPError:
        kq = None
    if kq is None:
        return None
    if len(_NHO) > 200:
        _NHO.clear()
    _NHO[k] = (time.time(), kq)
    return kq


def quen():
    _NHO.clear()


def _ds_ket_noi():
    """[(id, địa chỉ, khoá, đang bật)] của các kết nối tisa-crm trong TISA Agent."""
    try:
        import mcp_store
        ra = []
        for c in mcp_store.list_connections():
            if (c.get("connector_id") or c.get("connector")) != KET_NOI:
                continue
            m = mcp_store.connection_secrets(c["id"]) or {}
            u = re.sub(r"/api/mcp/?$", "", str(c.get("url") or "")) or m.get("crm_url")       # địa chỉ đang gọi thật
            ra.append((c["id"], _chuan(u), str(m.get("api_key") or ""), bool(c.get("enabled", True))))
        return ra
    except Exception:  # noqa: BLE001 - chưa có kho kết nối thì coi như chưa nối
        return []


def trang_thai(bo, site="", dang_chay=True) -> dict:
    """{tro_ly, chatbot, ly_do}. CRM đang chạy thì thử khoá thật; CRM tắt thì chỉ so địa chỉ."""
    kq = {"tro_ly": False, "chatbot": False, "ly_do": ""}
    u1, k1 = doc_env("tro_ly")
    u2, k2 = doc_env("chatbot")
    noi = [x for x in _ds_ket_noi() if x[3] and _cua_bo(x[1], bo, site)]

    def song(u, k, loai):
        return bool(k) and (not dang_chay or thu_khoa(u, k, loai) is not False)
    kq["tro_ly"] = any(song(x[1], x[2], "tro_ly") for x in noi)
    kq["chatbot"] = _cua_bo(u2, bo, site) and song(u2, k2, "chatbot")
    if not (u1 or u2 or noi):
        kq["ly_do"] = "chua"                      # chưa nối lần nào
    elif not kq["tro_ly"] or not kq["chatbot"]:
        kq["ly_do"] = "sai-dia-chi" if (k2 and not _cua_bo(u2, bo, site)) or (k1 and not noi) else "khoa-het-han"
    return kq


def nen_tu_noi(bo, ds_bo, site="") -> bool:
    """Máy chỉ tự nối khi không giành mối nối của một CRM khác mà người dùng đã chọn (bộ khác trên máy, hoặc CRM trên mạng)."""
    for u in [doc_env("tro_ly")[0], doc_env("chatbot")[0]] + [x[1] for x in _ds_ket_noi() if x[3]]:
        if not u or _cua_bo(u, bo, site):
            continue
        if not _tren_may(u) or any(b.get("id") != bo.get("id") and _cua_bo(u, b) for b in ds_bo):
            return False
    return True


def khoa_con_song(bo, loai) -> str:
    """Khoá đang có trên máy mà CRM của bộ này còn nhận. Không có thì chuỗi trống."""
    ung = [doc_env(loai)[1]]
    if loai == "tro_ly":
        ung += [x[2] for x in _ds_ket_noi()]
    for k in dict.fromkeys(x for x in ung if x):
        if thu_khoa(crm_url(bo), k, loai, nho=0):
            return k
    return ""


@contextmanager
def khoa_noi(cho=45):
    """Một lúc chỉ một bản TISA Agent trên máy được nối CRM. Tệp khoá quá 2 phút là của bản đã tắt giữa chừng."""
    d = thu_muc()
    d.mkdir(parents=True, exist_ok=True, mode=0o700)
    f, het = d / ".dang-noi", time.time() + cho
    while True:
        try:
            os.close(os.open(str(f), os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
            break
        except FileExistsError:
            try:
                if time.time() - f.stat().st_mtime > 120:
                    f.unlink()
                    continue
            except OSError:
                continue
            if time.time() > het:
                raise TimeoutError("Một bản TISA Agent khác trên máy đang nối CRM, thử lại sau ít phút.")
            time.sleep(0.5)
    try:
        yield
    finally:
        try:
            f.unlink()
        except OSError:
            pass


def gan_ket_noi(bo, khoa):
    """Đặt khoá đúng vào kết nối CRM của TISA Agent: sửa kết nối đang có (giữ tên công cụ cũ), chưa có mới thêm. Trả id.
    TISA Agent chỉ làm việc với một CRM trên máy, nên kết nối trên máy còn sót từ những lần nối trước thì bỏ. CRM trên mạng không đụng."""
    import mcp_store
    url = crm_url(bo)
    co = sorted((x for x in _ds_ket_noi() if _tren_may(x[1]) or not x[1]), key=lambda x: x[1] != url)
    if co:
        cid = co[0][0]
        mcp_store.update_connection(cid, {"url": url + "/api/mcp", "fields": {"crm_url": url, "api_key": khoa}, "enabled": True})
        for x in co[1:]:
            mcp_store.delete_connection(x[0])
        return cid
    cid, loi = mcp_store.add_connection(KET_NOI, {"label": "CRM (%s)" % bo.get("ten", ""), "perm": "full", "fields": {"crm_url": url, "api_key": khoa}})
    if loi:
        raise ValueError(loi)
    return cid


# ---------------------------------------------------------------- địa chỉ công khai có mở đúng CRM trên máy này không
def _lay_ma(goc):
    import httpx
    with httpx.Client(timeout=8, follow_redirects=True) as cli:
        r = cli.get(goc.rstrip("/") + "/api/tisa-ma", headers={"user-agent": "TISA-BOT/1.0"})
    m = re.fullmatch(r"tisa-crm:([0-9a-f]{24})", r.text.strip()[:60])
    if m:
        return m.group(1)
    # 502, 504, 52x, 530: đường hầm hoặc máy phía sau đang tắt. Còn lại là có web trả lời thật (CRM bản cũ trả 503 "Build first").
    return None if r.status_code in (502, 504) or 520 <= r.status_code <= 530 else ""


def do_link(bo, link) -> str:
    may = _lay_ma(crm_url(bo))
    if not may:
        return "khong-ro"
    try:
        ngoai = _lay_ma(link)
    except Exception:  # noqa: BLE001 - không mở được trang
        ngoai = None
    return "tat" if ngoai is None else "dung" if ngoai == may else "may-khac"


def link_mo_dau(bo, link, cho=False) -> str:
    """dung: mở đúng CRM trên máy này. may-khac: mở một CRM khác. tat: link đang không mở được. khong-ro: CRM trên máy chưa trả mã nên chưa biết. dang-do: đang đo lần đầu. Trống: chưa có link."""
    if not link or _tren_may(link):
        return ""
    k = (crm_url(bo), link)
    cu = _NHO_LINK.get(k)
    if cu and time.time() - cu[0] < (600 if cu[1] in ("dung", "may-khac") else 60):
        return cu[1]

    def lam():
        try:
            kq = do_link(bo, link)
        except Exception:  # noqa: BLE001
            kq = "khong-ro"
        _NHO_LINK[k] = (time.time(), kq)
        with _KHOA:
            _DANG_DO.discard(k)
        return kq
    if cho:
        return lam()
    with _KHOA:
        chua = k not in _DANG_DO
        _DANG_DO.add(k)
    if chua:
        threading.Thread(target=lam, daemon=True, name="tisa-web-do-link").start()
    return cu[1] if cu else "dang-do"


def con_mat_khau_mau(goc_crm: Path) -> bool:
    """Tài khoản quản trị còn dùng mật khẩu mẫu 123456. Tính băm mất công nên nhớ theo dấu thời gian của tệp dữ liệu, tối thiểu 5 phút."""
    f = Path(goc_crm) / ".local" / "app.sqlite"
    if not f.is_file():
        return False
    cu = _NHO_MK.get(str(f))
    if cu and time.time() - cu[0] < 300:
        return cu[1]
    try:
        import tisa_web_thong_tin
        kq = bool(tisa_web_thong_tin.doc_dang_nhap(goc_crm).get("mac_dinh"))
    except Exception:  # noqa: BLE001
        return cu[1] if cu else False
    _NHO_MK[str(f)] = (time.time(), kq)
    return kq


def quen_mat_khau():
    _NHO_MK.clear()


def giu_khach(bo, goc_crm, link) -> bool:
    """Chưa đẩy khách thật vào CRM khi CRM đang mở công khai mà ai cũng vào được bằng mật khẩu mẫu."""
    return bool(link) and not _tren_may(link) and link_mo_dau(bo, link) not in ("may-khac", "tat") and con_mat_khau_mau(goc_crm)
