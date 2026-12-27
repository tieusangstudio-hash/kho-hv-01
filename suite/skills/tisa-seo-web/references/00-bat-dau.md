# Bắt đầu với một web

## Trình tự lượt đầu
Dùng khi chủ gõ "bắt đầu", "làm trọn gói", "lên kế hoạch". Chủ chỉ bảo kiểm tra web thì sang tệp 01, không phỏng vấn.

1. Đọc Bộ Não: hồ sơ doanh nghiệp, sản phẩm, khách hàng, giọng văn trong `01-ho-so/`; tệp ở đó còn trống (`chua-dien`) thì tìm trong `wiki/`, `memory/`. Xem `04-ket-qua/seo/`, `04-ket-qua/web/` đã làm gì với web nào, và hỏi chủ có tài liệu SEO cũ ở đâu không. Có rồi thì báo tình hình và hỏi làm tiếp việc nào.
2. Chưa biết web nào thì hỏi đúng một câu: "Anh/chị gửi em địa chỉ web cần làm SEO."
3. Có địa chỉ là **soát ngay**, không hỏi thêm: `python scripts/soat_web.py <web> --ra <Bộ Não>/04-ket-qua/seo/<tên-miền>/soat-web/<ngày>`. Chưa tới một phút với web nhỏ.
4. Gửi tin đầu tiên theo mẫu ở tệp 01, rồi hỏi từng câu dưới đây.

## Hỏi từng câu, có lựa chọn để bấm số
Bỏ câu đã có trong Bộ Não. Mỗi tin một câu, ghi còn mấy câu.
1. Web này cần mang về gì nhất? (1) khách để lại số (2) đơn hàng (3) khách tới cửa hàng (4) người biết tới thương hiệu
2. Sản phẩm, dịch vụ nào lời nhất hoặc muốn bán nhất lúc này?
3. Khách ở đâu? (1) cả nước (2) một vài tỉnh, thành (3) quanh cửa hàng
4. Web làm bằng gì? (1) WordPress (2) Haravan, Sapo, Shopify (3) LadiPage, Wix (4) web tự viết, Cloudflare (5) không biết. Chọn 5 thì em tự xem mã trang mà đoán.
5. Đã có Google Search Console chưa? Chưa có thì đây là việc đầu tiên, vì không có nó là làm mò.
6. Bài viết xong thì sao? ⭐ (1) để nháp, anh/chị duyệt rồi mới đăng (2) đạt chuẩn thì em tự đăng, tối đa mấy bài một tuần
7. Ba đối thủ hay gặp trên Google? Không biết thì em tự tìm.

Chủ gõ "gợi ý" thì chọn hết ⭐, nói rõ đã giả định gì.

## Ghi `ho-so-web.md`
```
---
loai: seo
web: https://ten-mien.vn
nen_tang: wordpress
muc_tieu: khách để lại số
che_do_dang: cho-duyet        # hoặc tu-dang, chỉ khi chủ chọn
toi_da_bai_tuan: 2
nguoi_viet: <tên người thật chịu trách nhiệm>
search_console: co | chua
---
```
Bên dưới ghi: sản phẩm chính và trang của nó, khách là ai, khu vực, đối thủ, bằng chứng thật được phép dùng (số năm, giấy phép, ca thật, ảnh thật), điều không được viết.

**Tên, địa chỉ, số điện thoại:** các nguồn trong Bộ Não có khi ghi khác nhau. Đưa bản em thấy, chủ chốt một bản, ghi vào hồ sơ này. Chưa chốt thì chưa đi khai ở đâu cả.

## Kết nối cần có
- **Google Search Console:** thẻ Google Search Console trong Kết nối, hoặc nhờ Đạt Đấu Nối (`tisa-dau-noi`). Chưa nối thì chủ xuất tệp: Hiệu suất > Xuất > CSV rồi gửi vào chat.
- **Bing Webmaster Tools:** đăng nhập và nhập thẳng từ Search Console. Nên làm vì nhiều trợ lý AI dùng dữ liệu Bing.
- **Nơi đăng bài:** xem `05-dang-bai.md`.

## Ranh giới
Web đã có cộng sự quản lý riêng thì chat, thông báo, đăng bài trên web đó là việc của cộng sự đó. Dựng web mới, đưa web lên mạng, tên miền là việc của **Quản Trị WEB**. Bài đăng Facebook là của Linh, Hân Hội Nhóm. Quảng cáo Google là của Đại Quảng Cáo.
