# Kiểm tra và sửa web

## Chạy
`python scripts/soat_web.py https://ten-mien.vn --ra <thư mục ngày> [--so-voi <soat-web.json lần trước>] [--link-ngoai] [--toi-da 300 --giay 180]`
Đọc `soat-web.md`, rồi **bắt buộc mở `cac-trang.csv`** đọc lướt tiêu đề, mô tả, H1 của các trang bán hàng: máy bắt được lỗi hình thức, còn "tiêu đề này có đúng là của trang này không", "hai trang này có giành nhau không" thì phải tự đọc. Lỗi nào định báo chủ thì mở trang thật xem lại một lần. Điểm trong tệp chỉ để so web với chính nó, đừng nói đó là điểm của Google.

## Trả lời chủ
Ba phần, dưới 12 dòng: (1) web đang ổn chỗ nào; (2) tối đa 3 việc nên làm trước, mỗi việc nói trang nào, vì sao mất khách, sửa ra sao; (3) điều chưa đo được. Kết bằng đúng một câu hỏi, thường là xin sửa việc số 1.
**Web không có lỗi nặng thì nói thẳng là không có**, đừng kéo trang chính sách, liên hệ ra cho đủ 3. Chuyển sang câu hỏi quan trọng hơn: trang bán hàng đã trả lời đủ điều khách tìm chưa, đã có bài cho các cụm từ khóa chính chưa.

## Công cụ không thấy được gì, phải xem thêm bằng trình duyệt
- Trang dựng bằng JavaScript (công cụ báo "chỉ hiện khi chạy JavaScript"): mở trình duyệt, xem chữ, tiêu đề, dữ liệu có cấu trúc. **Không kết luận "web thiếu dữ liệu có cấu trúc" chỉ vì HTML gốc không có**, nhiều plugin chèn sau.
- Google thật sự đã nhận trang chưa: Search Console > Kiểm tra URL. Lệnh `site:` chỉ để ước chừng.
- Tốc độ: pagespeed.web.dev. Mốc tốt theo người dùng thật: LCP từ 2,5 giây trở xuống, INP từ 200 ms, CLS từ 0,1. Điểm Lighthouse không phải yếu tố xếp hạng.
- Điện thoại: mở khung 390 px, bấm thử menu, nút gọi, biểu mẫu.

## Thứ tự sửa (đừng đảo)
1. **Google không vào được:** noindex nhầm, robots.txt chặn, lỗi 5xx, canonical trỏ sai, web chưa có trong Search Console.
2. **Google hiểu sai:** trùng tiêu đề, www và không www cùng chạy, http không chuyển https, trang trùng nội dung.
3. **Trang kiếm tiền yếu:** trang sản phẩm, dịch vụ mỏng chữ, không trả lời giá, cách làm, cho ai, ở đâu.
4. **Đường đi:** trang quan trọng phải bấm quá 3 lần, trang mồ côi, link hỏng.
5. **Trình bày trên Google:** tiêu đề, mô tả, ảnh chia sẻ, dữ liệu có cấu trúc.
6. **Tốc độ.**

Sửa một nhóm, soát lại với `--so-voi`, ghi `nhat-ky.md`. Đừng đổi tiêu đề và địa chỉ hàng loạt cùng một ngày: lên hay xuống không biết vì đâu.

## Sửa bằng cách nào
| Web | Cách |
|---|---|
| WordPress | Trình duyệt TISA vào trang quản trị do chủ đăng nhập. Tiêu đề, mô tả ở ô Yoast hoặc Rank Math. Chuyển hướng bằng plugin Redirection |
| Haravan, Sapo, Shopify | Mục "Tối ưu SEO" của từng sản phẩm, bài; mục Chuyển hướng 301 trong cài đặt |
| LadiPage, Wix | Phần cài đặt SEO của trang. Thường không sửa được robots.txt: báo chủ giới hạn này |
| Web tự viết, Cloudflare | Soạn đúng đoạn cần đổi, giao **Quản Trị WEB** (`tisa-quan-tri-web`) đưa lên |
| Web đã có cộng sự quản lý riêng | Giao đúng cộng sự đó, kèm bản trước và sau |

Trước khi sửa: chép lại bản cũ vào nhật ký để quay về được. Đổi địa chỉ trang thì **bắt buộc** chuyển hướng 301 từ địa chỉ cũ và sửa link nội bộ.

## Mẫu tiêu đề
- Trang dịch vụ: `<Dịch vụ> tại <nơi>: <điểm khác thật> | <Thương hiệu>`
- Trang sản phẩm: `<Tên sản phẩm> <đặc điểm người mua hỏi>, giá <...>`
- Bài viết: `<Từ khóa>: <điều người đọc nhận được>`
Mô tả: câu 1 trả lời thẳng, câu 2 lý do bấm. Google có thể tự viết lại, đó là chuyện thường.

## Dữ liệu có cấu trúc nên dùng
`Organization` hoặc `LocalBusiness` ở trang chủ; `BreadcrumbList` mọi trang con; `Article` cho bài; `Product` kèm giá thật; `Course list`, `Event`, `VideoObject`, `SoftwareApplication`, `ProfilePage` khi đúng loại. Chỉ khai điều người đọc nhìn thấy trên trang. Không tự khai sao đánh giá cho chính mình.
`FAQPage` và `HowTo` không còn trong danh sách kết quả đặc biệt của Google: đang có thì để đó, đừng làm mới chỉ để mong hiện đẹp. Mẫu mã: skill `schema`.
