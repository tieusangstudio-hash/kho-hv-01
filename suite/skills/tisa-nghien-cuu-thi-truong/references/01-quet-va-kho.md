# Quét và kho

## Miễn phí, làm trước
| Việc | Lệnh |
|---|---|
| Kho có gì, tháng này đã chi bao nhiêu | `op=trang_thai` |
| Tìm video YouTube, đọc bình luận YouTube, xem kênh TikTok | `op=mien_phi tu_khoa=[..] doi_thu=["@kenh"] link=[link YouTube] nganh=".."` |
| Link này quét chưa | `op=kiem_link link=[..]` |
| Đọc lại kho | `op=noi_bat`, `op=doc_binh_luan`, `op=dem_y`, `op=quang_cao`, `op=xu_huong` |
| Lời nói trong video YouTube | `op=loi_video link=[..]` |

## Tốn điểm Apify
1. `op=lua_chon tu_khoa=[..] doi_thu=[link Fanpage] link=[link người dùng gửi]`. Đưa nguyên bảng. Gợi ý một mức kèm lý do một câu:
   - **Mức 1, trần 1 USD:** thử một chủ đề, hoặc lần đầu dùng.
   - **Mức 2, trần 2 USD:** đủ cho content cả tháng, có thêm Fanpage đối thủ.
   - **Mức 3, trần 3 USD:** trước khi mở khóa hoặc sản phẩm mới.
2. Họ chọn: `op=bao_gia muc=.. ` với đúng từ khóa, đối thủ, link đó.
3. `op=quet ma=..`: công cụ trả `CAN_DUYET` và mã duyệt. Nói: "Mức [..], trần [..] USD. Anh bấm Duyệt trên thẻ giúp em." Họ duyệt rồi thì gọi lại `op=quet ma=.. duyet_id=..`.
4. Quét chạy vài phút: `op=tien_do ma=..` tới khi báo XONG.

Trần là số tiền cao nhất có thể mất, không phải số chắc chắn mất. Apify tự dừng khi chạm trần.

## Vì sao không tốn tiền hai lần
- Video đã đọc bình luận bị loại trước khi gửi cho Apify.
- Từ khóa đã tìm rồi thì chỉ tìm video mới đăng từ lần trước. TikTok vẫn có thể trả vài video cũ và vẫn tính tiền phần đó: nói thật nếu được hỏi.
- Máy tắt giữa chừng: `op=tiep_tuc ma=..` lấy tiếp kết quả cũ, không gọi lại bước đã trả tiền.

## Trang tính
Tệp `05 - Van Phong AI/05 - Tai nguyen/Kho nghien cuu thi truong/Kho-nghien-cuu.xlsx`, năm trang: Video, Bình luận, Đối thủ, Quảng cáo, Lần quét và chi phí. Tự ghi lại sau mỗi lần quét. Đừng sửa tay trong tệp này vì lần sau sẽ bị ghi đè; muốn ghi chú thì chép sang tệp khác.
Muốn xem trên Google: `op=trang_tinh`, rồi `tisa_drive_do op=tai_len` với tệp đó nếu máy đã nối Google Drive.

## Khi gặp lỗi
| Công cụ báo | Làm gì |
|---|---|
| Không thấy công cụ `tisa_nghien_cuu` | Tìm bằng `tisa_search_tools` với "nghiên cứu thị trường". Vẫn không có: TISA Agent chưa khởi động lại sau khi cập nhật, nhờ người dùng khởi động lại. Không đi đường khác |
| CHUA_KET_NOI | Làm tiếp phần miễn phí. Mời người dùng nối Apify ở trang Kết nối, hoặc nhờ Đạt Đấu Nối (`tisa-dau-noi`). Không xin khóa trong ô chat |
| Hết điểm tháng này | Nói rõ. Phần đã quét vẫn nằm trong kho. Có điểm lại thì `op=tiep_tuc` |
| Kết nối không nhận trần chi phí | Không quét. Nhờ Đạt kiểm lại kết nối Apify |
| Một bước lỗi, bước khác xong | Dùng phần đã có, ghi rõ thiếu phần nào trong báo cáo |
| Không đủ video mới để đọc bình luận | Đổi từ khóa hoặc chờ thêm, không ép quét |
