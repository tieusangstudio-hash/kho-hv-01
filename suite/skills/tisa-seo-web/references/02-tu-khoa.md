# Từ khóa

## 1. Lấy hạt giống từ người thật
Tên sản phẩm, vấn đề khách kể, câu khách hỏi trong tin nhắn Fanpage, Zalo (Bộ Não có thì đọc), từ khách đang tìm ra web (Search Console). 5 đến 10 hạt giống là đủ, mỗi lần chạy đưa 2 đến 3 hạt cùng chủ đề để hỏi được sâu.

## 2. Mở rộng
`python scripts/tu_khoa.py tim "hạt giống 1" "hạt giống 2" --ra <...>/tu-khoa.csv --sau`
Đây là gợi ý thật của Google tại Việt Nam. Cột `so_lan_duoc_goi_y` là số lần xuất hiện khi hỏi, **không phải lượt tìm**. Lượt tìm chỉ lấy từ Search Console, Google Keyword Planner, hoặc công cụ trả phí chủ đang có. Không có thì ghi "chưa đo", đừng đoán.

## 3. Mở Google xem ai đang đứng
Với khoảng 10 đến 20 từ đáng làm nhất, dùng `tisa_web_search` hoặc mở trình duyệt, xem 10 kết quả thường và ghi:
- Google đang cho hiện loại gì: bài hướng dẫn, trang bán hàng, danh mục, video, bản đồ, câu trả lời AI. **Làm đúng loại đó.** Từ toàn trang bán hàng thì bài blog khó chen vào.
- Có web nhỏ nào lên được không. Có là tín hiệu mình cũng lên được; toàn báo lớn, sàn lớn thì chọn từ dài hơn.
- Mười trang đó còn thiếu gì mà mình có thật.
**Phải là kết quả Google tại Việt Nam.** Công cụ tìm kiếm trả về web nước ngoài, hoặc không giống khi mở Google thật, thì không dùng để chấm. Không lấy được thì ghi "Dễ thắng: chưa đo", nói rõ với chủ đây là **thứ tự tạm**, và bỏ qua bước gom cụm.
Soi bằng tay khoảng 40 lượt là Google bắt xác minh. Chia ra nhiều ngày, bị chặn thì dừng.

## 4. Gom cụm
Ghi 10 địa chỉ của từng từ vào `serp.json` rồi chạy `python scripts/tu_khoa.py gom serp.json --ra cum-tu-khoa.md`. Trùng 7/10 trở lên thì **một bài**; 4 đến 6 cùng chủ đề, bài riêng; 2 đến 3 dẫn link qua lại. Đừng gom theo cảm giác "nghe giống nhau".

## 5. Gắn trang và chấm ưu tiên
Mỗi cụm đúng **một** trang đích. Trang có sẵn thì sửa trang đó, chưa có mới viết mới.

| Điểm 1 đến 3 | 3 | 1 |
|---|---|---|
| Gần tiền | đang muốn mua, đặt lịch, hỏi giá | đọc cho biết |
| Dễ thắng | có web nhỏ đang lên, mình có kinh nghiệm thật | toàn báo và sàn lớn |
| Hợp mình | đúng sản phẩm lời nhất | liên quan xa |

Tổng 8 đến 9 làm trước. Bỏ từ có tên thương hiệu của người khác và nơi mình không phục vụ. Điền `trang_dich`, `uu_tien` vào `tu-khoa.csv`. Bản cho chủ đọc: một bảng 10 dòng, mỗi dòng có lý do bằng lời thường.

## Cấu trúc chủ đề
Một trang trụ cột nói bao quát, 4 đến 8 bài con đi sâu từng câu hỏi. Bài con dẫn về trụ cột, trụ cột dẫn tới mọi bài con, bài con cùng nhóm dẫn nhau 1 đến 2 link. Trang bán hàng nhận link từ cả nhóm. Làm xong một nhóm rồi mới sang nhóm khác.
