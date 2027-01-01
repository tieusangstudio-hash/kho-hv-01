"""tisa_ten.py - Tên sản phẩm, một chỗ duy nhất (01/01/2027: TISA BOT đổi tên thành TISA Agent).

Tên cũ vẫn nằm trong dữ liệu của người đang dùng: thư mục trên Google Drive, tên đã lưu trong cài đặt, thẻ của bảng Đội ngũ,
tin nhắn cũ. Chỗ nào đọc dữ liệu đó thì so với CA_HAI; chỗ nào viết ra thì viết TEN. Tệp này không chạy qua lệnh đổi tên."""
TEN = "TISA Agent"
TEN_CU = "TISA BOT"
CA_HAI = (TEN, TEN_CU)


def nan(ten: str) -> str:
    """Tên đã lưu từ trước trùng đúng tên mặc định cũ thì coi như tên mặc định mới; tên người dùng tự đặt giữ nguyên."""
    return TEN if str(ten or "").strip() == TEN_CU else ten
