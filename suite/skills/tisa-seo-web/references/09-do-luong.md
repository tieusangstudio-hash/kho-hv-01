# Đo lường, báo cáo, xử lý tụt hạng

## Lấy số
Dùng công cụ Google Search Console đã nối (tìm bằng `tisa_search_tools` với "search console"), lấy theo `query,page`, 28 ngày gần nhất so với 28 ngày trước. Số 2 đến 3 ngày cuối chưa đủ. Chưa nối thì chủ xuất tệp CSV.
`python scripts/co_hoi_gsc.py <tệp> --ra <...>/co-hoi.md --ten "tên thương hiệu"` chỉ ra: từ khóa gần lên trang đầu, trang hiện nhiều ít bấm, hai trang giành nhau.
Vị trí trong Search Console là trung bình, không phải chỗ đứng cố định. Không cào Google hằng ngày để đo hạng.

## Con số đáng nhìn, theo thứ tự
1. Khách để lại số, đơn hàng đến từ tìm kiếm tự nhiên.
2. Lượt bấm từ các từ khóa **không có tên thương hiệu**.
3. Lượt hiện và số từ khóa trong 10, trong 20 của cụm đang làm.
4. Số trang được lập chỉ mục, lỗi mới.
5. Nơi mới có dẫn link thật.

## Báo cáo tuần: 5 dòng
Tuần này làm gì. Số nào đổi và vì sao (chưa chắc thì nói chưa chắc). Điều đáng lo. Tuần sau làm gì. Chủ cần quyết một việc.

## Báo cáo tháng
Mở đầu bằng một câu: tốt lên, đứng yên hay xấu đi, về khách và đơn. Rồi: bảng so với tháng trước và với mốc xuất phát, 3 trang lên nhiều nhất, 3 trang tụt, link mới và link mất, lỗi còn lại, kế hoạch tháng sau. Chưa có kết quả thì nói thẳng.

## Tụt hạng: đi từng bước, đừng sửa bừa
1. Tụt thật không: so cùng kỳ, xem mùa vụ, lỗi mã đo. Lượt hiện giữ mà lượt bấm giảm thì có thể Google thêm phần trả lời sẵn.
2. Tụt cả web hay vài trang, một nhóm từ hay tất cả, điện thoại hay máy tính.
3. Search Console: Tác vụ thủ công, Vấn đề bảo mật, Lập chỉ mục.
4. Mở `nhat-ky.md`: mấy ngày trước đó đã đổi gì. Chạy `soat_web.py --so-voi`.
5. Có trùng ngày Google cập nhật không: https://status.search.google.com
6. Mở Google xem ai thay chỗ mình và họ hơn gì.
Lỗi kỹ thuật thì sửa ngay. Do cập nhật cốt lõi thì chờ xong đợt rồi cải thiện nội dung cả nhóm, không đổi tiêu đề loạn lên. Mỗi lần thử một nguyên nhân, ghi nhật ký, chờ vài tuần mới kết luận.
