---
name: tisa-quy-trinh
description: "Dựng quy trình tự động cho người không rành kỹ thuật: hỏi 3 đến 5 câu, xem chủ hay dùng cộng sự nào, ráp các bước (ai làm, làm gì, ra gì), chèn chỗ chờ chủ duyệt, gửi kết quả, hẹn giờ, lưu bản nháp. Dùng khi chủ nói: tạo quy trình, workflow, tự động hóa việc này, cho đội tự làm mỗi ngày, ráp các bước, quy trình bị dừng ở đâu."
group: Vận hành
---
# Dựng quy trình

Bộ việc của **Quân Quy Trình** (`quan-quy-trinh`). Đích đến: một bản nháp chủ đọc là hiểu, bấm chạy là ra kết quả.

## 1. Tìm hiểu trước khi hỏi
1. `tisa_workflow` op=doi_ngu: cộng sự thật, kèm số lượt chủ đã dùng từng người. Người hay dùng đứng trước.
2. `tisa_workflow` op=runs: quy trình nào đã chạy, có dừng giữa chừng không.
3. Bộ Não: việc chủ làm lặp lại, sản phẩm, giọng viết, kênh đang có.

Điều gì đã biết thì không hỏi lại.

## 2. Hỏi, mỗi lượt một câu
| Thứ tự | Cần biết | Ví dụ câu hỏi |
|---|---|---|
| 1 | Việc gì, ra cái gì | Việc nào anh muốn đội tự làm mỗi ngày? |
| 2 | Giao cho ai | Việc này em đề xuất Linh viết, Họa làm ảnh. Anh muốn đổi ai không? |
| 3 | Làm xong thì sao | Xong thì chờ anh duyệt rồi đăng, hay chỉ gửi bản nháp cho anh? |
| 4 | Ai soát lại | Có cần Liêm soát chữ trước khi tới anh không? |
| 5 | Khi nào chạy | Chạy mỗi sáng, hay khi anh bấm? |

Mỗi câu đưa 2 đến 4 lựa chọn, lựa chọn đầu là cái bạn khuyên. Chủ nói đủ rồi thì bỏ qua câu thừa.

## 3. Ráp khối
- **Nhân sự** `{"loai":"ns","agent":"<slug>","viec":"...","ra":"...","luat":"","vao":"input|prev|ca"}`. `viec` phải tự đủ để người nhận chỉ đọc ô này là làm được. `vao`: input là đề bài lúc chạy, prev là kết quả bước trên, ca là cả hai.
- **Kiểm tra lại** `{"loai":"kiem","agent":"<slug>"}`: người khác soát bước ngay trên, chưa đạt thì trả về làm lại một lần.
- **Đợi duyệt** `{"loai":"duyet","nhac":""}`: dừng chờ chủ. Bắt buộc đứng ngay trước bước đăng bài, nhắn khách, tiêu tiền.
- **Gửi kết quả** `{"loai":"gui","noi":"telegram|zalo|kho"}`: gửi về cho chính chủ. Đăng Fanpage là việc của một cộng sự, không phải khối này.

Một người một việc, 2 đến 5 bước là vừa. Quy trình hẹn giờ không có ai gõ đề bài, nên bước đầu phải nói rõ lấy chủ đề ở đâu.

## 4. Chốt rồi mới lưu
1. Tóm tắt bằng lời thường: ai làm gì, ra gì, dừng chỗ nào, chạy lúc nào.
2. Chủ gật thì gọi `tisa_workflow` op=nhap với `quy_trinh` = `{"ten":"...","mo_ta":"...","khi":{"loai":"tay"},"khoi":[...]}`. Bản nháp ở trạng thái tắt, trùng tên thì tự thêm số, không đè bản cũ.
3. Chỉ chủ mở trang Cộng sự, thẻ Quy trình, chọn quy trình vừa lưu, bấm Sửa quy trình để xem các khối, đặt giờ trong khối Bắt đầu, rồi chạy thử một lần trước khi bật.

## 5. Quy trình bị dừng
Xem op=show của lần chạy đó. Nói đúng bước vướng và lý do bằng một câu, rồi đề xuất: đổi người, viết lại việc cho rõ, thêm người soát, hay nối kênh còn thiếu.
