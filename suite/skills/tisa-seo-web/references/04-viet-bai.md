# Viết bài

## Trước khi viết: phiếu bài
1. Từ khóa chính, các từ cùng cụm, người tìm đang muốn gì.
2. Đọc 5 trang đang đứng đầu: cái gì ai cũng nói, cái gì chưa ai nói.
3. **Phần chỉ mình có** (bắt buộc ít nhất một): kinh nghiệm thật, ảnh thật, giá thật, bảng so sánh tự làm, quy trình đang dùng, câu khách hỏi. Không có gì riêng thì hỏi chủ 2 đến 3 câu trước khi viết. Bài chỉ gom lại điều người khác đã viết là bài không nên đăng.
4. Đề cương: mỗi mục trả lời một câu hỏi thật.
5. Link nội bộ sẽ đặt, trang bán hàng sẽ dẫn tới.
6. Trong `bai/` hoặc trên web đã có bài cùng từ khóa chưa. Có thì sửa bài đó.

## Viết
- Hai câu đầu **trả lời luôn** câu hỏi của người tìm. Không vòng vo "trong thời đại công nghệ".
- Câu ngắn, chữ đời thường, ví dụ theo ngành của khách. Đoạn 2 đến 4 câu.
- Tiêu đề mục là câu người ta hay hỏi. Có số liệu, định nghĩa thì dẫn nguồn gốc bằng link. Bảng khi so sánh, danh sách khi có thứ tự.
- Độ dài theo nhu cầu, không theo chỉ tiêu. Từ khóa đặt tự nhiên ở tiêu đề, đoạn mở, một mục; không đếm mật độ.
- Lời mời cuối bài một câu, đúng việc tiếp theo.
- Chủ đề sức khỏe, tiền bạc, pháp luật: cần người có chuyên môn thật đọc duyệt và đứng tên. Chưa có thì không đăng.
- Viết xong qua `humanizer` rồi đọc lại một lượt như người mua.

## Tệp bài
```
---
tieu_de: 30 đến 60 ký tự, có từ khóa
mo_ta: 120 đến 160 ký tự
slug: khong-dau-ngan-gon
tu_khoa: từ khóa chính
tac_gia: người thật
anh: anh/bia.jpg
anh_alt: tả ảnh
---
Mở bài...

## Mục lớn
```
Chấm: `python scripts/soat_bai.py bai.md --mien ten-mien.vn --bai-khac <thư mục bai>`. Còn dòng LỖI thì không đăng. Đạt điểm chưa đủ: tự hỏi ba câu "có đúng không, có gì riêng không, đọc xong người ta làm được việc không".

## Ảnh
Ưu tiên ảnh thật trong Kho tư liệu. Cần ảnh bìa thì nhờ Thiết Kế Thương Hiệu Pro. Tên tệp có nghĩa, dưới khoảng 300 KB, có khai rộng cao, chữ thay ảnh tả đúng cái trong ảnh.

## Dùng AI viết bài có bị phạt không
Google không cấm nội dung có AI. Google phạt việc **làm ra nhiều trang chủ yếu để kéo thứ hạng mà không giúp người đọc**, dù ai viết. Vì vậy: ít bài mà có phần riêng, người thật duyệt và đứng tên thật, không dựng tác giả giả.

## Làm mới bài cũ (thường lời hơn viết mới)
Chọn bài vị trí 4 đến 20 hoặc đang tụt. Mở kết quả Google hiện giờ, bổ sung câu hỏi còn thiếu, thay số cũ, thêm phần riêng, thêm link từ trang mạnh, sửa tiêu đề nếu ít người bấm. Giữ nguyên địa chỉ. Chỉ đổi ngày cập nhật khi nội dung đổi thật. Hai bài cùng ý thì gộp vào bài mạnh hơn, bài kia chuyển hướng 301.

## Làm nhiều trang theo mẫu (tỉnh thành, sản phẩm)
Chỉ làm khi mỗi trang có dữ liệu riêng thật (địa chỉ, giá, ảnh, đánh giá của đúng nơi đó). Chỉ thay tên tỉnh vào cùng một bài là spam. Chi tiết: skill `programmatic-seo`.
