"""Tên của từng nick Zalo cá nhân: giữ đúng tên chủ đặt, và hiện tên mới ở mọi nơi (V5.29).

Chủ 30/12/2026: "add vô mới có đổi tên nhưng vẫn hiện tên cũ, khó để biết cái nào là cái nào". Hai nick thêm với hai tên riêng ("Shop Lan 1",
"Shop Lan 2") đều hiện thành "Shop Lan", vì tên gõ lúc quét QR bị thay bằng tên hiển thị trên Zalo, mà hai nick của cùng một người thường
trùng tên hiển thị. Từ bản này:
  - Tên chủ gõ luôn thắng (zalo_login). Để trống mới lấy tên hiển thị trên Zalo, trùng nick có sẵn thì thêm số.
  - Hai tên có hai việc khác nhau: tên chủ đặt để CHỦ phân biệt, tên hiển thị trên Zalo là tên người trong nhóm gọi. Bot nghe gọi theo tên
    hiển thị (`ten_goi`), nên đặt "Shop Lan 2" không làm bot điếc khi có người tag "@Shop Lan".
  - Đổi tên thì Hộp thư đổi theo ngay, trước đây chờ tới tin nhắn kế tiếp.
  - Nhiều máy: đổi ở máy nào máy kia theo, lần đặt sau cùng thắng (tisa_khoa_ket_noi._theo_ten_moi, dấu thời gian `label_luc`)."""
from __future__ import annotations

import sys
import threading
import time

_nho = {}                       # thư mục phiên -> (lúc đọc, tên hiển thị)
_NHO_GIAY = 60
_da_ghi = {}                    # id kết nối -> tên đã ghi vào Hộp thư
_khoa = threading.Lock()


def ten_nick(home: str) -> str:
    """Tên hiển thị trên Zalo của nick đăng nhập trong một thư mục phiên, "" khi chưa biết."""
    home = str(home or "")
    if not home:
        return ""
    x = _nho.get(home)
    if x and time.time() - x[0] < _NHO_GIAY:
        return x[1]
    try:
        import zalo_login
        rows, _ = zalo_login._read_registry_raw(home)
        r = next((r for r in rows if r.get("active")), rows[0] if rows else {})
        ten = str(r.get("name") or "").strip()
        if ten == str(r.get("ownId") or ""):            # Zalo không cho biết tên thì bộ đăng nhập ghi id vào chỗ tên
            ten = ""
    except Exception as e:  # noqa: BLE001
        print(f"[tisa_ten_zalo] {type(e).__name__}: {e}", file=sys.stderr)
        ten = ""
    _nho[home] = (time.time(), ten)
    return ten


def ten_goi(conn: dict) -> tuple:
    """Những tên người trong nhóm có thể dùng để gọi nick này. `conn`: bản đầy đủ của mcp_store.resolved.

    Tên chủ tự đặt là ghi chú của riêng chủ: đặt "Sang" mà tính luôn là tên gọi thì thành viên khác tên Sang bị tag là bot nhảy vào. Nên có tên
    hiển thị rồi thì chỉ dùng tên đó. Kết nối cũ chưa ai đặt lại tên thì giữ cả nhãn như trước."""
    import zalo_login
    nhan, nick = str((conn or {}).get("label") or "").strip(), ten_nick(zalo_login.conn_home(conn))
    if nick and (conn or {}).get("ten_tu_dat"):
        return (nick,)
    return tuple(x for x in dict.fromkeys((nhan, nick)) if x)


def ten_chua_dung(ten: str) -> str:
    """Tên tự lấy từ Zalo cho kết nối mới: đã có kết nối Zalo khác tên y vậy thì thêm số, "Shop Lan (2)"."""
    import mcp_store
    ten = str(ten or "Zalo").strip() or "Zalo"
    co = {str(c.get("label") or "").strip().lower() for c in mcp_store.list_connections() if c.get("connector_id") == "zalo"}
    moi, i = ten, 2
    while moi.lower() in co:
        moi, i = f"{ten[:54]} ({i})", i + 1
    return moi


def _dong_bo_hop_thu(ds: dict) -> None:
    try:
        import conversations
        for cid, ten in ds.items():
            conversations.dat_ten_tai_khoan("zalo_personal", cid, ten)
    except Exception as e:  # noqa: BLE001 - Hộp thư chưa mở được thì tin kế tiếp vẫn mang tên mới
        print(f"[tisa_ten_zalo] hộp thư: {type(e).__name__}: {e}", file=sys.stderr)


def _khi_luu() -> None:
    """Danh sách kết nối vừa được ghi (đổi tên ở đây, hay nhận từ máy khác): tên nào đổi thì đổi trong Hộp thư. Gọi khi đang giữ khóa của
    mcp_store nên việc ghi Hộp thư làm ở luồng riêng."""
    import mcp_store
    co = {c["id"]: str(c.get("label") or "").strip() for c in mcp_store.list_connections() if c.get("connector_id") == "zalo" and c.get("id")}
    with _khoa:
        doi = {cid: ten for cid, ten in co.items() if ten and _da_ghi.get(cid) != ten}
        _da_ghi.update(doi)
    if doi:
        threading.Thread(target=_dong_bo_hop_thu, args=(doi,), daemon=True).start()


def gan() -> None:
    import mcp_store
    if _khi_luu not in mcp_store.ON_SAVE:
        mcp_store.ON_SAVE.append(_khi_luu)
    _khi_luu()
