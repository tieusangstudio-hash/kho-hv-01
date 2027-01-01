"""tisa_ten.py - Tên sản phẩm, một chỗ duy nhất (01/01/2027: TISA BOT đổi tên thành TISA Agent).

Tên cũ vẫn nằm trong dữ liệu của người đang dùng: thư mục trên Google Drive, tên đã lưu trong cài đặt, thẻ của bảng Đội ngũ,
tin nhắn cũ. Chỗ nào đọc dữ liệu đó thì so với CA_HAI; chỗ nào viết ra thì viết TEN. Tệp này không chạy qua lệnh đổi tên."""
TEN = "TISA Agent"
TEN_CU = "TISA BOT"
CA_HAI = (TEN, TEN_CU)


def nan(ten: str) -> str:
    """Tên đã lưu từ trước trùng đúng tên mặc định cũ thì coi như tên mặc định mới; tên người dùng tự đặt giữ nguyên."""
    return TEN if str(ten or "").strip() == TEN_CU else ten

# Thông báo do chính phần mềm viết (không phải lời của AI hay của người dùng), theo ô `source` của hòm thư
NGUON_HE_THONG = {"engine", "connections", "connect", "models", "env", "security", "cost", "may", "may-tinh", "don-dep", "sao-luu-dem",
                  "cat-drive", "giam-sat", "voice", "github", "incident", "probe", "history"}


def sua_thu(thu: dict) -> dict:
    """Thông báo phần mềm đã ghi vào hòm thư trước khi đổi tên: mở ra thấy tên mới. Tên thư mục trên Drive ("TISA BOT - ...") giữ nguyên
    vì thư mục thật vẫn mang tên đó. Câu trả lời của AI và của người dùng không đụng."""
    if isinstance(thu, dict) and thu.get("source") in NGUON_HE_THONG:
        for o in ("title", "text", "body", "summary"):
            if isinstance(thu.get(o), str) and TEN_CU in thu[o]:
                thu[o] = thu[o].replace(TEN_CU + " - ", "\0").replace(TEN_CU, TEN).replace("\0", TEN_CU + " - ")
    return thu


def sua_phong(team: dict) -> bool:
    """Phòng Cộng Sự do phần mềm tự lập từ trước khi đổi tên còn dòng mô tả mang tên cũ. Mô tả chủ máy tự gõ giữ nguyên. Trả True khi có đổi."""
    doi = False
    for o in ("rooms", "roomsX"):
        for r in team.get(o) or []:
            if isinstance(r, dict) and r.get("id") == "x-cong-su" and r.get("desc") == "Cộng sự tạo bên " + TEN_CU:
                r["desc"], doi = "Cộng sự tạo bên " + TEN, True
    return doi


# Một câu trong lời dặn gốc: bộ nhớ, ghi chú, tin nhắn cũ của người dùng còn ghi tên cũ nên phải nói rõ là cùng một thứ.
KHOI_PROMPT = (f"\n\nPhần mềm này tên là {TEN} (trước 01/01/2027 tên là {TEN_CU}, cùng một thứ). Bộ nhớ, ghi chú, tin nhắn cũ còn ghi "
               f"tên cũ thì hiểu là {TEN}. Khi nhắc tới phần mềm hoặc xưng tên mặc định, luôn nói {TEN}.\n")
