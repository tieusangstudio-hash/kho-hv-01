"""Nghe hết ý rồi mới nhận việc (chủ báo 01/01/2027).

Chủ nói "Bây giờ anh sẽ up lên cho em một video sau đó em sẽ cắt dựng cho anh thành một video một phút nha", chưa gửi video, mà màn hình
đã hiện thẻ "đang làm". Bộ não giọng hiểu đúng và đáp đúng ("Anh gửi video vào khung chat của em nhé"), nhưng lưới tự giao việc ở máy chủ
(tisa_giong_lam_that) thấy chữ "dựng" là tự mở việc, và câu thưa ngay thì nói "em làm ngay cho anh đây".

  LUAT                  ba kiểu câu: chưa giao xong, đã giao mà thiếu thứ bắt buộc, đã rõ và đủ. Ghép vào lời dặn của mọi đường gọi.
  bao_truoc(câu)        câu mới báo sắp gửi, sắp dặn, mới mở lời. dashboard/tisa-thua-ngay.js có bản y hệt (bài kiểm so hai bên).
  dang_cho(câu đáp)     câu đáp đang chờ hay đang hỏi người dùng: lưới tự giao việc phải đứng yên.
  chan_giao(câu, yc)    model vẫn giao việc trên đúng thứ người dùng mới báo sẽ gửi: trả tên thứ đó để đáp "anh gửi ... xong em làm".

Thuần chữ, không đọc ghi gì."""
from __future__ import annotations

import re
import unicodedata

CHO_MARKER = "TISA_CHO:"            # "<thứ đang chờ người dùng>": chưa giao việc nào

LUAT = (
    "HIỂU Ý TRƯỚC, NHẬN VIỆC SAU (quy tắc cao nhất, thắng mọi quy tắc giao việc khác). Mỗi yêu cầu thuộc đúng MỘT kiểu:\n"
    "A. CHƯA GIAO XONG: họ mới báo trước ('bây giờ anh sẽ gửi video rồi em cắt', 'lát anh đưa file'), đang gửi dở, mới mở lời ('anh có việc này nhờ em'), "
    "đang dặn dò từng ý một, đang kể hay nghĩ thành tiếng. KHÔNG giao việc. Đáp MỘT câu ngắn cho thấy em hiểu đúng điều họ vừa nói và đang chờ gì, "
    "kèm nhiều nhất MỘT câu hỏi thật sự cần, rồi một dòng riêng " + CHO_MARKER + " <thứ đang chờ, 2 đến 6 từ>.\n"
    "B. ĐÃ NHỜ NHƯNG THIẾU THỨ BẮT BUỘC mà bộ não chính không thể tự tìm: tệp, ảnh, video họ chưa gửi; không biết làm về cái gì; không biết gửi cho ai. "
    "KHÔNG giao việc. Hỏi đúng thứ còn thiếu trong một câu, rồi dòng " + CHO_MARKER + " như trên. Không tính là thiếu: số liệu, lịch, email, ghi chú, tệp có sẵn trong máy "
    "(bộ não chính tự lấy), và chi tiết phụ như phong cách, độ dài, màu sắc (cứ chọn hợp lý).\n"
    "C. ĐÃ RÕ VÀ ĐỦ: giao NGAY trong lượt này, không hỏi lại 'anh muốn em làm luôn không'.\n"
    "Kiểu A và B CẤM nói 'em làm ngay', 'em đang làm', 'em nhận việc rồi', 'em bắt đầu dựng đây', 'em chuyển đi làm': chưa có gì để làm mà nói vậy là sai sự thật. "
    "Một câu vừa báo trước việc này vừa nhờ rõ việc khác thì vẫn giao việc đã rõ.\n"
    "Khi thứ đang chờ đã tới (tệp đã tải lên, họ dặn xong, họ bảo 'làm đi') thì là kiểu C: giao MỘT việc, yêu cầu gom ĐỦ mọi điều họ đã dặn ở các câu trước "
    "và đường dẫn tệp. Tệp tới mà trước đó họ chưa dặn làm gì với nó thì là kiểu B: hỏi họ muốn làm gì. "
    "Ngữ cảnh giao diện có 'tệp_đang_tải' nghĩa là tệp CHƯA tới: coi như còn thiếu.\n"
)

# Đường ChatGPT không có dòng lệnh, giao việc bằng công cụ.
LUAT_LIVE = (
    " HIỂU Ý TRƯỚC, NHẬN VIỆC SAU (thắng mọi quy tắc giao việc khác, trừ lệnh điều khiển máy): họ mới báo trước ('bây giờ anh sẽ gửi video rồi em cắt'), mới mở lời, "
    "đang dặn dò từng ý, hay nhờ mà thiếu thứ bắt buộc không ai tự tìm được (tệp chưa gửi, không rõ làm về cái gì, gửi cho ai) thì KHÔNG giao việc: đáp một câu ngắn là em "
    "hiểu và đang chờ gì, hỏi nhiều nhất một điều, và CẤM nói 'em làm ngay', 'em đang làm'. Số liệu, lịch, email, tệp có sẵn trong máy không tính là thiếu. Đã rõ và đủ thì giao "
    "ngay, gom đủ mọi điều họ đã dặn trước đó vào một yêu cầu."
)

# Kèm mọi việc đã giao cho bộ não chính: chốt cuối nếu việc lọt qua mà vẫn thiếu đầu vào.
DAN_THIEU = ("[Thiếu tệp hay thông tin bắt buộc mà tìm trong cuộc trò chuyện và trong máy không ra thì dừng ngay, nói một câu đúng thứ cần anh đưa. "
             "Không làm thử bằng dữ liệu tự nghĩ ra, không thay bằng tệp khác.]")

LIVE_CHUA_GIAO = ("CHƯA GIAO VIỆC: người dùng mới báo là sẽ gửi {thu}, chưa gửi. Nói một câu ngắn là em chờ họ gửi, cần gì thì hỏi một điều. "
                  "KHÔNG nói đang làm. Khi họ gửi xong mới gọi lại ask_tisa với đủ lời dặn.")

_TEP_KEM = re.compile(r"^\s*\[File đính kèm.*?\]\s*(?:\n\s*\n|$)", re.S)

# ---- Giữ GIỐNG HỆT bản trong dashboard/tisa-thua-ngay.js ----
_AI = r"(?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp)"
_SAP = r"(?:sẽ|sắp|chuẩn bị|đang|định|tính|mới)"
_DUA = r"(?:up|úp|ắp|upload|áp lốt|gửi|gởi|đưa|tải|quay|chụp|thả|kéo|chuyển|share|cung cấp|bỏ)"
_NOI = r"(?:nói|kể|hướng dẫn|chỉ|dặn|giải thích|trình bày|mô tả|giao|nhờ|hỏi|đọc)"
_NG = r"(?:cho|lên|qua|vô|vào|em|đây|sang|xuống)"
_BAO_TRUOC = [re.compile(x) for x in (
    r"(?:^| )" + _AI + r" " + _SAP + r"(?: \S+){0,2}? " + _DUA + r"(?: \S+){0,4}? " + _NG + r"(?= |$)",     # anh sẽ up lên cho em một video
    r"(?:^| )" + _AI + r" " + _SAP + r"(?: \S+){0,2}? " + _NOI + r"(?= |$)",                               # anh sẽ hướng dẫn em từng bước
    r"(?:^| )(?:để|chờ|đợi) " + _AI + r"(?: \S+){0,2}? (?:" + _DUA + r"|" + _NOI + r")(?= |$)",              # để anh gửi cái video
    r"(?:^| )(?:lát|chút|tí|xíu|hồi|lúc)(?: nữa)?(?: \S+){0,1}? " + _AI + r"(?: \S+){0,2}? (?:" + _DUA + r"|" + _NOI + r")(?= |$)",  # lát nữa anh gửi
    r"(?:^| )" + _AI + r" (?:chưa|còn chưa|vẫn chưa) (?:" + _DUA + r"|" + _NOI + r")(?= |$)",                # anh chưa gửi, anh chưa nói xong
    r"(?:^| )" + _AI + r" (?:có|đang có|muốn) (?:(?:cái|một|mấy|vài) )?(?:việc |chuyện |cái |này |điều )*(?:muốn |cần |định )?(?:nhờ|hỏi|nói|trao đổi|bàn)(?: \S+){0,3}$",  # anh có cái này muốn nhờ em nè
)]
# Gửi cho người khác không phải gửi cho em; cùng câu đã nhờ rõ một việc làm được ngay thì không còn là báo trước.
_NGUOI_KHAC = re.compile(r" cho (?:khách|sếp|họ|nó|team|nhóm|nhân viên|đối tác|học viên|mọi người|bên|người ta|bạn|ông|bà|tụi)(?= |$)")
_VIEC_NGAY = re.compile(r"(?:^| )(?:giờ|trước mắt|tiện thể|trong lúc (?:đó|chờ|đợi|này)|còn bây giờ|trước hết|trước tiên)(?: thì)? em(?= |$)|(?:^| )em \S+(?: \S+){0,12} trước (?:đi|nha|nhé|giúp)")
# ---- hết phần giống nhau ----

_THU = (("video", r"video|clip|đoạn phim|phim"), ("ảnh", r"ảnh|hình|tấm hình"), ("bài viết", r"bài viết|bài"), ("bảng số liệu", r"bảng|số liệu|excel"),
        ("link", r"link|đường dẫn"), ("bản ghi âm", r"ghi âm|audio|bản ghi"), ("tài liệu", r"tài liệu|văn bản|hợp đồng|kịch bản|pdf"), ("tệp", r"file|tệp|phai"))

_NGUOI_DUNG = r"(?:anh|chị|cô|chú|bác|thầy|sếp|bạn|ông|bà|dì|cậu)"
# "dựng video anh gửi" là nói về thứ ĐÃ có, không phải đang chờ gửi.
_DA_CO = "".join(r"(?<!%s )" % x for x in ("video", "clip", "tệp", "file", "ảnh", "hình", "cái", "bài", "link", "liệu", "những gì", "như", "điều", "đúng", "cho", "lời"))
_TOI = r"(?:em|mình|tôi|con|cháu)"
_DANG_CHO = re.compile(
    _DA_CO + r"(?<!\w)" + _NGUOI_DUNG + r"\s+(?:(?:cứ|hãy|nhớ|chỉ|cần|có thể|vui lòng|tiếp tục|chưa)\s+){0,3}(?:gửi|up|úp|tải|đưa|thả|dán|chụp|quay|nói|dặn|kể|đọc|bảo|chọn|cho " + _TOI + r")(?!\w)"
    r"|(?<!\w)(?:gửi|cho|nói|dặn|nhắn|bổ sung|đưa)\s+(?:thêm\s+|giúp\s+|giùm\s+)?" + _TOI + r"\s+(?:biết|xin|hỏi|thêm|nhé|nha|với|luôn|video|ảnh|file|tệp|link|nội dung)(?!\w)"
    r"|(?<!\w)" + _TOI + r"\s+(?:vẫn\s+|đang\s+|sẽ\s+)*(?:chờ|đợi|nghe đây|nghe đấy|lắng nghe|nghe kỹ)(?!\w)"
    r"|(?<!\w)(?:khi nào|lúc nào|chừng nào|sau khi|đợi|chờ)(?!\w).{0,60}(?<!\w)(?:thì|là|rồi)\s+" + _TOI + r"(?!\w)"
    r"|(?<!\w)chưa (?:nhận được|thấy|có)(?!\w).{0,30}(?:video|clip|ảnh|hình|file|tệp|link|tài liệu|nội dung)"
    r"|(?<!\w)còn (?:thiếu|cần)(?!\w)", re.I)
_HOI = re.compile(r"\?|(?<!\w)(?:chưa|không|nào|gì|đâu|hay sao|thế nào|ra sao)\s*(?:ạ|anh|chị|nhỉ|vậy|thế|hả|ha)*\s*[.!]*$", re.I)


def _gon(s) -> str:
    s = unicodedata.normalize("NFC", str(s or "")).lower()
    return re.sub(r"\s+", " ", re.sub(r"[.,!?;:…\"“”()]+", " ", s)).strip()


def co_tep(cau) -> bool:
    """Tin này mang theo tệp đã tải lên xong."""
    return bool(_TEP_KEM.match(str(cau or "")))


def bao_truoc(cau) -> bool:
    """Người dùng mới báo sắp gửi, sắp dặn, đang dặn dở hay mới mở lời; chưa có việc nào làm được ngay."""
    if co_tep(cau):
        return False
    t = _gon(cau)
    if not t or _NGUOI_KHAC.search(t) or _VIEC_NGAY.search(t):
        return False
    return any(r.search(t) for r in _BAO_TRUOC)


def _lien(s) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(s or ""))).strip()


def dang_cho(dap) -> bool:
    """Câu đáp của bộ não giọng đang chờ người dùng đưa thêm: chưa có gì để làm."""
    return bool(_DANG_CHO.search(_lien(dap)))


def dang_hoi(dap) -> bool:
    """Câu đáp có hỏi lại người dùng."""
    return bool(_HOI.search(_lien(dap)))


def thu_sap_gui(cau) -> str:
    """Thứ người dùng báo sẽ gửi cho em ("video", "ảnh"...), "" khi không rõ."""
    if co_tep(cau):
        return ""
    t = _gon(cau)
    if _NGUOI_KHAC.search(t) or _VIEC_NGAY.search(t):
        return ""
    for r in (_BAO_TRUOC[0], _BAO_TRUOC[2], _BAO_TRUOC[3], _BAO_TRUOC[4]):
        m = r.search(t)
        if m and re.search(r"(?:^| )" + _DUA + r"(?= |$)", m.group(0)):
            quanh = t[m.start():m.end() + 30]
            for ten, mau in _THU:
                if re.search(r"(?<!\w)(?:" + mau + r")(?!\w)", quanh):
                    return ten
    return ""


def chan_giao(cau, yeu_cau) -> str:
    """Model giao việc trên chính thứ người dùng mới báo sẽ gửi: trả tên thứ đó, không thì "". Hai bên cùng nói tới một thứ mới chặn, vì chặn
    nhầm là người dùng ngồi chờ một việc không ai làm."""
    thu = thu_sap_gui(cau)
    if not thu:
        return ""
    return thu if re.search(r"(?<!\w)(?:" + dict(_THU)[thu] + r")(?!\w)", _gon(yeu_cau)) else ""
