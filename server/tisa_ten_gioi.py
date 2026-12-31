"""Nhìn TÊN cộng sự đoán nam hay nữ, để chọn giọng nói cho hợp (31/12/2026).

Tên cộng sự thường là "[Tên người] [việc làm]": "Linh Content", "MẠNH - CONTENT MKT", "Trợ lý Khôi - Thầy Tiêu Sang". Nên chỉ xét
phần đứng đầu, bỏ các chữ chung ("trợ lý", "cộng sự"...), rồi tra tên. Cả cụm việc làm phía sau không được tính: "Thiết Kế Thương
Hiệu" không phải người tên Thương, "Thợ Ảnh Spa" không phải anh nào.

Thuần, không đụng máy chủ. Không đoán được thì trả "" và nơi gọi tự chia cho cân."""
from __future__ import annotations

import re
import unicodedata

NU = set("""an ánh ân bích cẩm châu chi cúc diễm diệp diệu dung duyên đào đoan gấm giang hà hân hằng hạnh hậu hiền hoa hoài hoan
hoàn hồng huệ huyền hương hường khuê kiều kim lam lan lê lệ liên liễu linh loan ly lý mai mận mi miên mơ my mỹ na nga ngà ngân nghi
ngọc nguyệt nhã nhạn nhàn nhi nhiên nhung như nụ nương oanh phụng phương phượng quế quyên quỳnh sen sương tâm thanh thảo thắm thi
thơ thoa thu thư thùy thuỳ thúy thuý thủy thuỷ thy tiên trà trâm trân trang trinh trúc tú tuyền tuyết tường uyên vân vi vy xuân xuyến
yên yến ý hòa hoà họa hoạ thương thêu hợi bống bông na sa""".split())
NAM = set("""anh ba bách bằng bảo bắc bình bính cảnh cao chiến chính chung chương công cương cường danh dân diện doanh du duy
dũng dương đại đạt đăng điền định đình đông đồng đôn đức giáp hải hào hiển hiệp hiếu hiệu hoàng hoạt hùng huân hưng huy huynh huỳnh
kha khải khang khánh khoa khoái khôi khương kiên kiệt kỳ lâm lân lập liêm long lộc lợi luân luận lực lương mạnh minh nam nghĩa
nghiêm nguyên nhân nhật ninh phát phi phong phú phúc phước quân quang quốc quý quyền quyết sang sáng sinh sơn sỹ sĩ tài tân tấn
thạch thái thắng thành thám thăng thế thi thiên thiện thịnh thông thống thuận thụy tiến tiệp tín toàn toản tông trí triết triều triệu
trọng trung trường tuân tuấn tùng tuyên tuyến tư văn viên việt vinh vĩnh vũ vương vượng xuyên""".split()) - {"ba", "tư", "du", "thi", "công", "chính", "viên",
                                                                                                    "thông", "chung", "thống"}
# Tên nước ngoài hay dùng cho trợ lý ảo.
NU |= set("""anna alice amy bella cindy clara daisy diana ella emily emma eva helen jane jenny jessica jolie julia kate katy
lily lisa lucy luna maria mary mia nancy nina olivia rose ruby sara sarah siri sophia sophie susan tina vicky vivian zoe""".split())
NAM |= set("""adam alex andrew andy ben bill bob brian chris daniel david eric frank george harry henry jack james jason jeff
jimmy john johnny ken kevin leo louis lucas mark max mike nick oliver oscar paul peter richard robert ryan sam simon steve steven thomas
tim tom tommy tony victor vincent william""".split())
XUNG_NU = {"cô", "chị", "bà", "dì", "thím", "mợ", "nàng", "nữ", "mẹ", "madam", "ms", "mrs", "miss"}
XUNG_NAM = {"anh", "chú", "ông", "thầy", "cậu", "dượng", "nam", "ba", "bố", "mr", "sir"}
HO = {"nguyễn", "trần", "lê", "phạm", "hoàng", "huỳnh", "phan", "vũ", "võ", "đặng", "bùi", "đỗ", "hồ", "ngô", "dương", "lý", "đinh",
      "trịnh", "đoàn", "lương", "tạ", "mai", "đào", "vương", "tô", "tiêu", "châu", "cao", "hà", "lâm", "thái", "la", "phùng", "quách",
      "tống", "tăng", "văn", "chu", "trương", "hứa", "kiều", "doãn", "nghiêm", "từ", "viên", "thạch", "sơn", "kim", "bạch", "lưu", "mạc"}
CUM_CHUNG = ("trợ lý ảo", "trợ lý", "trợ giảng", "cộng sự", "nhân viên", "nhân sự", "chuyên viên", "chuyên gia", "giám đốc", "quản lý",
             "trưởng phòng", "kỹ sư", "thư ký", "kế toán", "tư vấn viên", "bác sĩ", "luật sư", "huấn luyện viên", "marketing", "assistant",
             "agent", "bot", "ai", "bạn", "bé", "em", "sale", "coach")
# Hai chữ đầu là việc làm hay đồ vật chứ không phải tên người, dù chữ đầu trùng một cái tên ("Chiến lược phễu", "Tài liệu").
KHONG_PHAI_TEN = {" ".join(x.split()) for x in """chiến lược, chiến dịch, thông tin, thành viên, thành công, phát triển, phong cách, thư viện, thư ký,
thu hút, thu thập, thu chi, thu mua, thu ngân, minh bạch, minh họa, minh hoạ, tiến độ, tiến trình, tài chính, tài liệu, tài khoản, công việc,
công cụ, công ty, công thức, đại lý, đại diện, đại sứ, đạo diễn, quý khách, hoa tươi, hoa quả, lan tỏa, lan toả, liên hệ, liên kết, liên lạc,
mỹ phẩm, mỹ thuật, thương hiệu, thương mại, hiệu quả, thanh toán, thanh tra, thi công, thi cử, thảo luận, bảo hành, bảo mật, bảo hiểm, bảo trì,
bảo vệ, hải sản, khoa học, định giá, định vị, đông y, bách hóa, bách hoá, nhân sự, nhân bản, tâm lý, tâm linh, hồng sâm, trà sữa, hương liệu,
kim cương, kim loại, sơn nhà, sơn móng, thạch cao, phong thủy, phong thuỷ, an ninh, an toàn, vi tính, xuân hè, trung tâm, trung gian, quốc tế,
nam giới, nữ giới, hạnh phúc, hiền tài, phúc lợi, lộc xuân, lợi nhuận, lương thưởng, nguyên liệu, quyền lợi, sinh nhật, sinh viên, sáng tạo,
thái độ, thịnh hành, thế giới, thiên nhiên, toàn quốc, trí tuệ, vương quốc, đăng bài, đăng ký, đạt chuẩn, điền form, đồng bộ, đồng phục, đồng giảng, đồng hành, đăng tin, đăng video, đăng nhóm,
thiên tài, huy động, cường độ, hoạt động, hoạt hình, vận hành, phát hành, phát sóng, định hướng, thống kê, tuyên truyền, tuyển dụng,
hoàn tiền, hoàn thiện, yến sào, sang tên, tiên phong, ngân hàng, ngân sách, nga ngố, chi phí, chi tiêu, chính sách, tư liệu""".split(",")}
_CHU = re.compile(r"[^\W\d_]+", re.U)


def _chuan(s) -> str:
    return unicodedata.normalize("NFC", str(s or "")).strip().lower()


def _khong_dau(s: str) -> str:
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    return s.replace("đ", "d")


def _bang_khong_dau() -> dict:
    """Tên gõ không dấu ("Tuan", "Huong"): chỉ nhận khi mọi cách bỏ dấu ra chữ đó cùng một giới."""
    b: dict = {}
    for g, tap in (("f", NU), ("m", NAM)):
        for t in tap:
            b.setdefault(_khong_dau(t), set()).add(g)
    return {k: next(iter(v)) for k, v in b.items() if len(v) == 1}


_KD = _bang_khong_dau()


def _mot_ten(chu: str) -> str:
    if chu in NU and chu not in NAM:
        return "f"
    if chu in NAM and chu not in NU:
        return "m"
    if chu == _khong_dau(chu):
        return _KD.get(chu, "")
    return ""


def _doan_dau(ten: str) -> list:
    """Các chữ của phần đứng đầu tên, đã bỏ chữ chung."""
    s = re.sub(r"\([^)]*\)", " ", _chuan(ten))
    for phan in re.split(r"\s+[-–|:/]\s+|[-–|:/,.]", s):
        phan = " ".join(phan.split())
        doi = True
        while doi:
            doi = False
            for c in CUM_CHUNG:
                if phan == c or phan.startswith(c + " "):
                    phan, doi = phan[len(c):].strip(), True
                    break
        chu = _CHU.findall(phan)
        if chu:
            return chu
    return []


def doan(ten: str) -> str:
    """"f", "m" hoặc "" khi nhìn tên không ra."""
    chu = _doan_dau(ten)
    if not chu:
        return ""
    dau, hai = chu[0], chu[1] if len(chu) > 1 else ""
    if f"{dau} {hai}" in KHONG_PHAI_TEN:
        return ""
    if dau in XUNG_NU and hai:
        return "f"
    if dau in XUNG_NAM and hai:
        # "Anh Thư" là tên con gái, "Anh Tuấn" hay "Thầy Sang" là nam.
        return "f" if dau == "anh" and _mot_ten(hai) == "f" else "m"
    # Họ tên đầy đủ: "Nguyễn Thị Hoa", "Trần Văn Nam", "Lê Minh Thư", "Tiêu Sang".
    if dau in HO and hai:
        if hai == "thị":
            return "f"
        if hai == "văn":
            return "m"
        if len(chu) == 2 and _mot_ten(hai):
            return _mot_ten(hai)
        if len(chu) == 3 and _mot_ten(hai) and _mot_ten(chu[2]):
            return _mot_ten(chu[2])
        if _mot_ten(hai) and not _mot_ten(dau):
            return _mot_ten(hai)
    g1, g2 = _mot_ten(dau), _mot_ten(hai)
    # Tên kép ("Bảo Ngọc", "Minh Thư Content", "Thanh Tùng Kế Toán"): chữ sau quyết định, trừ "Anh" thì theo chữ trước, và trừ khi
    # chữ sau mở đầu một cụm việc làm ("Lan Đăng Bài", "Vy Đồng Giảng").
    if g1 and g2 and hai != "anh" and f"{hai} {chu[2] if len(chu) > 2 else ''}".strip() not in KHONG_PHAI_TEN:
        return g2
    return g1


if __name__ == "__main__":
    import sys
    for t in sys.stdin.read().splitlines():
        if t.strip():
            print(f"{doan(t) or '-'}  {t.strip()}")
