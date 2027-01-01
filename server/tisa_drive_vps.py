"""tisa_drive_vps.py - Google Drive khi TISA Agent chạy trên VPS (V6.25, 31/12/2026).

Chủ: "nếu là VPS thì làm sao đấu nối Google Drive để đưa data bộ não lên? Học viên dùng máy 1 và VPS thì cho máy 1 đưa data lên Drive, còn VPS không cần, đúng không".

Đúng vậy. Google chỉ làm ứng dụng Google Drive cho Windows và Mac, nên trên VPS chỉ còn cách lấy khoá Google, rất khó với người không rành. Mà cũng không cần: các máy của
một chủ dùng chung một bộ não, máy tính nối Google Drive là phần VPS vừa làm cũng lên theo. Trang Google Drive trên VPS nói đúng điều đó: máy nào đang lo, bản sao lưu nào đã lên,
máy đó tắt thì sao. Không có máy tính thì cất bằng một chạm trên điện thoại (V6.38, tisa_cat_drive.py). Ai vẫn muốn VPS có Google Drive riêng thì cách cũ còn nguyên ở cuối trang.
"""
from __future__ import annotations


def la_vps() -> bool:
    try:
        import tisa_gan_ai
        return bool(tisa_gan_ai.la_vps())
    except Exception:  # noqa: BLE001
        return False


def xem() -> dict:
    """{} khi đây không phải VPS. Còn lại: {"may": [máy tính của chủ], "noi": tên nơi lưu hoặc "", "chep": máy đang lo phần Google Drive, "ket": bản sao lưu gần nhất, "gio": giờ sao lưu}"""
    if not la_vps():
        return {}
    try:
        import tisa_guong
    except ImportError:                                      # bản Nhiều máy: chỉ biết có những máy tính nào
        return _nhieu_may()
    try:
        return tisa_guong.drive_ho()
    except Exception:  # noqa: BLE001 - chưa đọc được sổ tài khoản: vẫn nói được là nối ở máy tính
        return {"may": [], "noi": "", "chep": {}, "ket": {}}


def _nhieu_may() -> dict:
    ds = []
    try:
        import tisa_nhieu_may as nm
        toi = nm.cau_hinh().get("may_id")
        ds = [{"id": m.get("id"), "ten": m.get("ten") or "Máy tính", "bat": bool(m.get("dang_bat")), "mo": False} for m in (nm._tt.get("nhip") or {}).get("may") or []
              if m.get("id") != toi and "linux" not in str(m.get("he") or "").lower()] if nm.dang_bat() else []
    except Exception:  # noqa: BLE001
        pass
    return {"may": ds, "noi": "", "chep": {}, "ket": {}, "so_sai": True}


def chi_dan() -> str:
    """Câu cho cộng sự khi việc cần Google Drive mà đang ở VPS. Rỗng: không phải VPS."""
    x = xem()
    if not x:
        return ""
    m = x.get("chep") or next((m for m in x["may"] if m.get("bat")), None) or next(iter(x["may"]), {})
    ten = m.get("ro") or m.get("ten") or ""
    if not ten:
        return ("DRIVE_KHONG_O_VPS: VPS không có ứng dụng Google Drive và chưa máy tính nào vào cùng tài khoản. Nói với chủ: muốn cất dữ liệu thì mở mục Google Drive trong TISA Agent, bấm Cất dữ liệu vào Google Drive, điện thoại làm được. Muốn mỗi đêm tự lên thì cài TISA Agent trên máy tính, đăng nhập cùng tài khoản, nối Google Drive ở đó. "
                "ĐỪNG tự đi lấy khoá Google trừ khi chủ yêu cầu rõ là muốn VPS có Google Drive riêng.")
    if x.get("so_sai"):                                      # bản Nhiều máy chưa có công cụ giao việc sang máy khác từ ô chat
        return (f"DRIVE_KHONG_O_VPS: Google Drive nối ở máy tính ({ten}), VPS không cần nối. Nói ngắn với chủ: mở TISA Agent trên {ten} rồi nhờ đúng câu này ở ô chat của máy đó, "
                "hai máy chung bộ não nên tệp ở đây máy đó cũng có. ĐỪNG tự đi lấy khoá Google.")
    return (f"DRIVE_KHONG_O_VPS: Google Drive nối ở máy tính ({ten}), VPS không cần nối. Việc cần Drive (đưa tệp lên, lấy tệp về, lấy link) thì gọi tisa_may_tinh op=giao, may=\"{ten}\", ghi rõ tên tệp và đường dẫn tính từ "
            "thư mục bộ não: hai máy chung bộ não nên tệp ở đây máy đó cũng có. Máy đó đang tắt thì việc xếp hàng, mở máy là tự làm. Tệp vừa tạo thì đợi khoảng một phút hãy giao. ĐỪNG tự đi lấy khoá Google.")
