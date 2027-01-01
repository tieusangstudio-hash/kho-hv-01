# Thuê VPS ở BKNS giúp anh, rồi để TISA Agent tự cài

Đã đi trọn đường này ngày 30/12/2026. Mục tiêu: anh có một VPS Ubuntu 24.04, sau đó trang **Cài VPS giúp tôi** (`/tisa-cai-vps/`) tự cài TISA Agent lên đó.

## Việc chỉ anh làm, em không làm thay
- Đăng nhập hoặc tạo tài khoản BKNS (có mật khẩu, số căn cước).
- Tích ô chấp nhận thỏa thuận và bấm **Hoàn tất** (đây là đặt đơn 275.000 đ).
- Quét QR trả tiền.
- Chép mật khẩu VPS rồi tự dán vào trang Cài VPS giúp tôi.

Không đọc, không chép, không chụp mật khẩu VPS. Trang chi tiết VPS có mật khẩu: đừng chụp màn hình trang đó, đừng bấm nút hình con mắt.

## Gói chọn
VPS MMO6: 4 CPU, 8 GB RAM, 60 GB, đặt ở Việt Nam. 250.000 đ cộng 10% thuế là **275.000 đ/tháng** (giá ngày 30/12/2026). Giá trên trang khác thì báo anh số mới, hỏi rồi mới làm tiếp.

## Các bước bấm
1. Mở `https://my.bkns.net/cart/cheap-vps/`. Danh sách gói là dải trượt: bấm mũi tên phải tới khi thấy **VPS MMO6** (gói thứ sáu), bấm **Đăng ký dịch vụ** ngay dưới gói đó.
2. Chu kỳ để **01 tháng**. Ô Hostname gõ tên bất kỳ, ví dụ `vps.tenshop.vn`.
3. Hệ điều hành trang để sẵn Almalinux-9, **phải đổi sang Ubuntu-24-x64**. Đây là ô chọn kiểu riêng: bấm chuột thật vào ô cho danh sách mở ra rồi bấm dòng Ubuntu-24-x64. Đọc lại ô xem đã đổi chưa.
4. RAM, CPU, ổ cứng, SSH Key để nguyên. Bấm **Tiếp tục** ở cột phải.
5. Trang đơn hàng: tổng phải là 275.000 đ, chu kỳ 1 tháng. Cách trả để **Quét QR Code**.
6. **Dừng ở đây**, nói anh: "Anh điền thông tin (hoặc bấm Tôi đã đăng ký), đọc thỏa thuận, tích ô rồi bấm Hoàn tất. Xong bấm vào số hóa đơn để hiện mã QR và quét."
7. Anh báo đã trả: mở `https://my.bkns.net/clientarea/services/cheap-vps/`, chờ gói ghi **Hoạt động** (vài phút).
8. Mở trang Cài VPS giúp tôi của TISA Agent, bấm **Tôi có VPS rồi**. Chỉ anh chỗ chép địa chỉ IP và mật khẩu ở trang VPS MMO6, anh tự dán rồi bấm **Cài VPS giúp tôi**.

## Cài xong: gắn AI cho VPS
Trang Cài VPS giúp tôi tự nhảy tới bước 4, chỉ anh bấm theo thứ tự:
1. **Gắn AI cho VPS.** Mở ra màn chọn hãng: đăng nhập gói Claude hoặc ChatGPT đang trả tiền, hoặc dán khóa API (Gemini chỉ dùng khóa API). Anh tự đăng nhập, tự dán mã, tự dán khóa. Em không đọc, không gõ giúp mã hay khóa.
2. **Cho VPS làm máy chính** (có ở bản dùng Nhiều máy). Bấm sau khi đã gắn AI. Hai máy tự khởi động lại khoảng 1 phút.
VPS mở ra trang chính thay vì màn gắn AI: đăng nhập, vào **Hệ thống**, **Nhiều máy**, bấm **Gắn AI** ở khung đầu trang.
Trang Cài VPS có khung **Chuẩn bị một lần** ở đầu thì bấm **Bật giúp tôi** trước: đó là kho riêng trên Cloudflare miễn phí của anh, dùng để chuyển bộ não sang VPS.

## Hay vướng
- Cổng SSH của BKNS là **26266**, cổng 22 đóng. Trang Cài VPS giúp tôi tự dò, không cần điền. Muốn vào bằng tay thì `ssh -p 26266 root@địa-chỉ-IP`.
- Quên đổi hệ điều hành: ở trang VPS có nút cài lại hệ điều hành, chọn Ubuntu-24-x64. Cài lại là xóa sạch VPS, hỏi anh trước.
- Gói mới tạo: hiện Hoạt động rồi vẫn cần khoảng 3 phút mới vào được.
- Gia hạn trước ngày hết hạn ít nhất 3 ngày. Hết hạn mà không trả thì BKNS xóa VPS.

## Thuê nơi khác
Ubuntu 24.04 (22.04 hoặc Debian 12 cũng được), từ 2 CPU, 4 GB RAM, 40 GB ổ, đăng nhập bằng mật khẩu root. Đặt ở Việt Nam hoặc Singapore. Các bước cài sau đó giống hệt.
