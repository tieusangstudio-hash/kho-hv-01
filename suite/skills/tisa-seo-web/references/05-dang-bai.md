# Đăng bài

## Hai chế độ (ghi trong `ho-so-web.md`)
- **`cho-duyet` (mặc định):** đưa lên nháp, gửi chủ link xem thử, điểm soát bài, chờ "đăng".
- **`tu-dang`:** chủ đã chọn cho web này. Chỉ tự đăng khi đủ cả bốn: `soat_bai.py` không còn LỖI và từ 85 điểm; chưa vượt `toi_da_bai_tuan` (không quá 3 nếu chủ không dặn); không thuộc sức khỏe, tiền bạc, pháp luật; bài mới, không đè bài đang có. Đăng xong báo ngay link và cách gỡ. Thiếu một điều kiện thì để nháp và nói vì sao.
Chủ nói "đăng luôn bài này" thì chỉ có hiệu lực cho bài đó.

## Đường đăng theo loại web
**WordPress**
1. Nối một lần: chủ vào WordPress > Người dùng > Hồ sơ > Mật khẩu ứng dụng, đặt tên "TISA Agent", bấm Thêm. Em chạy `python scripts/dang_wordpress.py noi https://ten-mien.vn --ten <tên đăng nhập>`, một hộp hiện ra để chủ tự dán. **Không dán mật khẩu vào chat.** Nên dùng tài khoản vai trò Biên tập viên, không cần Quản trị.
2. Đưa lên: `python scripts/dang_wordpress.py dang https://ten-mien.vn bai.md --chuyen-muc "..."` (nháp). Thêm `--dang-luon` hoặc `--hen 2027-01-05T08:00:00` khi được phép. Sửa bài cũ: `--id`.
3. Mở WordPress điền tiêu đề, mô tả cho Google ở ô Yoast hoặc Rank Math.
Không dùng được mật khẩu ứng dụng (tường lửa chặn) thì đi bằng Trình duyệt TISA, chủ đăng nhập, em dán bài và lưu nháp.

**Web đã có cộng sự hoặc công cụ riêng để đăng:** giao đúng cộng sự đó, hoặc dùng đúng công cụ đó.

**Web tự viết, Cloudflare:** xuất bài thành trang theo mẫu của web, giao Quản Trị WEB đưa lên. Nhớ thêm trang vào sơ đồ, trang danh sách, và dòng cho phép trong robots.txt nếu web chặn theo mặc định.

**Haravan, Sapo, Shopify, Wix, LadiPage:** Trình duyệt TISA theo `dq-trinh-duyet`, chủ đăng nhập (`op=wait_user`), em tạo bài ở dạng ẩn hoặc nháp, chủ duyệt rồi mới hiện.

## Ngay sau khi đăng
1. Mở địa chỉ thật ở khung điện thoại: đúng tiêu đề, ảnh, link, không noindex.
2. Thêm 2 đến 3 link từ bài cũ liên quan sang bài mới (hỏi chủ nếu phải sửa trang đang chạy).
3. Trang có trong sơ đồ. Search Console > Kiểm tra URL > Yêu cầu lập chỉ mục, làm cho trang quan trọng. **Không dùng Indexing API** cho bài thường: Google chỉ dành cho tin tuyển dụng và video trực tiếp.
4. Chia sẻ lên kênh của chính chủ: Fanpage, Zalo OA, LinkedIn, YouTube (Linh, Trang Đa Kênh làm).
5. Ghi `nhat-ky.md`, cập nhật `tu-khoa.csv`.
