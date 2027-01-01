/* TISA Agent, Trình dựng video V4.12: "Chữ hiệu ứng" kiểu CapCut (neon, vàng sang trọng BĐS, viết tay + chữ đậm,
   nhãn & nút CTA, số liệu, gradient trẻ trung). Mỗi mẫu là nhiều dòng chữ phối font/màu/ánh sáng, có chuyển động riêng
   và đi kèm hiệu ứng âm thanh hợp. Khối nằm ở làn Chữ: k.cn = {mau, chu:[…từng dòng], mau1, mau2}.
   Vẽ bằng canvas nên xem trước và xuất file giống nhau. */
(function () {
  "use strict";
  // ---- font: ưu tiên font trong Kho (font Việt hoá của chủ), thiếu thì dùng font web có sẵn
  var F = {
    brush: [["iCiel Pacifico", 400], ["Pacifico", 400]],
    show: [["ShowcaseScript", 400], ["Dancing Script", 700]],
    baliho: [["BalihoScript", 400], ["Dancing Script", 700]],
    bloom: [["BalihoScript", 400], ["Dancing Script", 700]],
    pac: [["iCiel Pacifico", 400], ["Pacifico", 400]],
    gil: [["SVN-Gilroy Black", 400], ["Be Vietnam Pro", 900]],
    gili: [["SVN-Gilroy Black Italic", 400], ["Be Vietnam Pro", 900, 1]],
    gilb: [["SVN-Gilroy Bold", 400], ["Be Vietnam Pro", 700]],
    mont: [["Montserrat-Black", 400], ["Be Vietnam Pro", 900]],
    koni: [["iCiel Koni Black", 400], ["Anton", 400]],
    panton: [["iCielPanton-Black", 400], ["Be Vietnam Pro", 900]],
    nove: [["iCielNovecentosans-UltraBold", 400], ["Barlow Condensed", 900]],
    anton: [["Anton", 400], ["Barlow Condensed", 900]],
    barlow: [["Barlow Condensed", 900]],
    paris: [["Noto Serif Display", 700]],
    serif: [["Noto Serif Display", 700]],
    lora: [["Lora", 600, 1]],
    baloo: [["Baloo 2", 800], ["Be Vietnam Pro", 800]],
    bvp: [["Be Vietnam Pro", 700]],
    bvp9: [["Be Vietnam Pro", 900]],
    emoji: [["Apple Color Emoji", 400], ["Segoe UI Emoji", 400], ["Noto Color Emoji", 400]]
  };
  var VANG = ["#FFF3C4", "#E9C46A", "#B8862B"], VANG2 = ["#FFE9A8", "#D4A537"];
  var NHOM = [["neon", "Neon rực rỡ"], ["bds_neon", "Neon bất động sản"], ["phoi", "Phối chữ kiểu CapCut"], ["vang", "Sang trọng vàng (BĐS)"], ["viet_tay", "Viết tay + chữ đậm"],
    ["nhan", "Nhãn & nút kêu gọi"], ["so", "Số liệu nổi bật"], ["tre", "Gradient trẻ trung"]];

  /* Mỗi dòng: chu, f (font), co (cỡ px ở khung 1080), mau (màu / mảng màu chuyển dọc, "@1" "@2" = màu nhấn đổi được),
     vien [màu, dày], sang [màu, độ toả], bong (đổ bóng), khoi [màu, sâu] (chữ nổi 3D), nen {mau, r, px, py, vien}
     dx dy xoay (lệch, độ), gian (giãn chữ), hoa, gach (vạch hai bên), gach_ngang (gạch giá cũ), icon (emoji),
     hieu: neon | pop | zoom | trai | phai | len | roi | go | viet | mo | dem | xoay, tre (giây trễ). */
  var DS = [
    // ---------- Neon
    { id: "neon_hong", nhom: "neon", ten: "Neon hồng – xanh", m1: "#FF2BD6", m2: "#22E4FF", dai: 3, sfx: [["glitch-1", 0], ["sparkle", 0.45]], lien: "nhay",
      lop: [{ chu: "SALE SỐC", f: "koni", co: 170, mau: "#FFFFFF", vien: ["@1", 5], sang: ["@1", 34], hieu: "neon", gian: 4 },
        { chu: "chỉ hôm nay", f: "pac", co: 96, mau: "#FFFFFF", vien: ["@2", 3], sang: ["@2", 26], hieu: "neon", tre: 0.35, dy: -10, xoay: -5 }] },
    { id: "neon_xanh", nhom: "neon", ten: "Neon xanh bí mật", m1: "#22E4FF", m2: "#7CFF6B", dai: 3, sfx: [["glitch-2", 0], ["ping", 0.5]],
      lop: [{ chu: "bí mật", f: "brush", co: 120, mau: "#FFFFFF", sang: ["@2", 28], vien: ["@2", 2], hieu: "viet", xoay: -4 },
        { chu: "ÍT AI BIẾT", f: "barlow", co: 150, mau: "#FFFFFF", vien: ["@1", 5], sang: ["@1", 36], hieu: "neon", tre: 0.4, gian: 6 }] },
    { id: "neon_khung", nhom: "neon", ten: "Biển neon có khung", m1: "#FF3B6B", m2: "#FFD23F", dai: 3, sfx: [["glitch-3", 0], ["bell-bright", 0.55]], lien: "nhay",
      khung: { mau: "@1", w: 7, r: 36, pad: 44, sang: 30 },
      lop: [{ chu: "HỌC NGAY", f: "nove", co: 150, mau: "#FFFFFF", vien: ["@1", 4], sang: ["@1", 30], hieu: "neon", gian: 8 },
        { chu: "hoàn toàn miễn phí", f: "show", co: 80, mau: "#FFFFFF", sang: ["@2", 22], vien: ["@2", 2], hieu: "neon", tre: 0.45 }] },
    { id: "neon_vang", nhom: "neon", ten: "Neon vàng 5 sao", m1: "#FFD23F", m2: "#FF8A00", dai: 3, sfx: [["sparkle-2", 0], ["ding", 0.5]],
      lop: [{ chu: "Tuyệt vời", f: "pac", co: 140, mau: "#FFFDF0", vien: ["@1", 4], sang: ["@1", 34], hieu: "neon", xoay: -4 },
        { chu: "★★★★★", f: "bvp9", co: 70, mau: "@1", sang: ["@2", 18], hieu: "pop", tre: 0.4, gian: 10 },
        { chu: "KHÁCH HÀNG ĐÁNH GIÁ", f: "gilb", co: 48, mau: "#FFFFFF", hieu: "len", tre: 0.6, gian: 6 }] },
    { id: "neon_do", nhom: "neon", ten: "Neon đỏ cảnh báo", m1: "#FF2D2D", m2: "#FFFFFF", dai: 3, sfx: [["error", 0], ["impact-bass-1", 0.35]], lien: "nhay",
      lop: [{ chu: "CẢNH BÁO", f: "anton", co: 170, mau: "#FFE5E5", vien: ["@1", 6], sang: ["@1", 40], hieu: "neon", gian: 6 },
        { chu: "đừng mắc sai lầm này", f: "brush", co: 82, mau: "@2", bong: 1, hieu: "viet", tre: 0.4 }] },
    { id: "neon_tim", nhom: "neon", ten: "Neon tím TOP 3", m1: "#B44BFF", m2: "#FF5FD2", dai: 3, sfx: [["whoosh-fast", 0], ["sparkle", 0.4]],
      lop: [{ chu: "TOP 3", f: "koni", co: 210, mau: "#FFFFFF", vien: ["@1", 6], sang: ["@1", 40], hieu: "zoom" },
        { chu: "bí quyết bán hàng", f: "pac", co: 84, mau: "#FFFFFF", sang: ["@2", 24], vien: ["@2", 2], hieu: "neon", tre: 0.35, xoay: -3 }] },
    // ---------- Neon bất động sản (chữ phát sáng + biểu tượng + nhãn)
    { id: "bn_tim_kiem", nhom: "bds_neon", ten: "Tìm kiếm bất động sản", m1: "#FF4FA3", m2: "#3DFF8F", dai: 3, sfx: [["glitch-2", 0], ["ping", 0.45]], lien: "nhay",
      lop: [{ chu: "TÌM KIẾM", f: "gil", co: 140, mau: "#FFE3F1", vien: ["@1", 4], sang: ["@1", 30], hieu: "neon" },
        { chu: "BẤT ĐỘNG SẢN", f: "gil", co: 76, mau: "#E9FFF1", vien: ["@2", 3], sang: ["@2", 24], hieu: "neon", tre: 0.35, dy: -6 },
        { icon: 1, chu: "🔍", f: "emoji", co: 96, hieu: "pop", tre: 0.6, dx: 330, dy: -60 }] },
    { id: "bn_to_am", nhom: "bds_neon", ten: "Tổ ấm đích thực", m1: "#FF2D55", m2: "#FFFFFF", dai: 3, sfx: [["whoosh-soft", 0], ["sparkle", 0.5]], lien: "nhay",
      lop: [{ icon: 1, chu: "🏡", f: "emoji", co: 100, hieu: "roi", dx: 230, dy: 70 },
        { chu: "TỔ ẤM", f: "anton", co: 170, mau: "@1", vien: ["#FFFFFF", 3], sang: ["@1", 30], hieu: "neon", gian: 4 },
        { chu: "đích thực", f: "show", co: 84, mau: "@2", nen: { mau: "rgba(255,45,85,.22)", r: 10, px: 40, py: 4, vien: "@1" }, sang: ["@1", 14], hieu: "viet", tre: 0.4, dy: -18 }] },
    { id: "bn_so_huu", nhom: "bds_neon", ten: "Sở hữu căn hộ mới", m1: "#FF5A7A", m2: "#FFFFFF", dai: 3, sfx: [["pop-soft", 0], ["bell-bright", 0.45]],
      lop: [{ chu: "SỞ HỮU", f: "serif", co: 150, mau: "#FFE8EE", vien: ["@1", 3], sang: ["@1", 28], hieu: "neon", gian: 4 },
        { chu: "Căn hộ mới nhất", f: "bvp", co: 50, mau: "@2", nen: { mau: "@1", r: 10, px: 26, py: 8 }, hieu: "trai", tre: 0.4, dy: -10 },
        { icon: 1, chu: "🔑", f: "emoji", co: 80, hieu: "xoay", tre: 0.6, dx: -250, dy: -40 }] },
    { id: "bn_thiet_bi", nhom: "bds_neon", ten: "Thiết bị hiện đại", m1: "#FFE600", m2: "#FFFFFF", dai: 3, sfx: [["glitch-3", 0], ["click", 0.4]], lien: "nhay",
      lop: [{ chu: "THIẾT BỊ", f: "gil", co: 150, mau: "#FFFBD0", vien: ["@1", 4], sang: ["@1", 30], hieu: "neon" },
        { chu: "HIỆN ĐẠI", f: "gilb", co: 120, mau: "rgba(255,255,255,0)", vien: ["@1", 3], sang: ["@1", 18], hieu: "neon", tre: 0.3, dy: -8 }] },
    { id: "bn_diem_vien", nhom: "bds_neon", ten: "Điềm viên mỗi sớm mai", m1: "#FF7AD9", m2: "#FFFFFF", dai: 3.5, sfx: [["chime", 0], ["sparkle-2", 0.5]],
      lop: [{ chu: "ĐIỀM VIÊN", f: "gil", co: 140, mau: "#FFF4FB", sang: ["@1", 34], hieu: "mo", gian: 2 },
        { chu: "mỗi sớm mai", f: "bvp", co: 46, mau: "@2", sang: ["@1", 12], hieu: "go", tre: 0.5, dy: -8 }] },
    { id: "bn_cho_doi", nhom: "bds_neon", ten: "Không cần chờ đợi", m1: "#FF8A1F", m2: "#FF2D55", dai: 3.5, sfx: [["whoosh", 0], ["pop", 0.55]],
      lop: [{ chu: "Không cần", f: "show", co: 56, mau: "#FFFFFF", hieu: "viet", dx: -210, dy: 6 },
        { chu: "Chờ đợi", f: "pac", co: 130, mau: "@1", sang: ["@1", 18], hieu: "viet", tre: 0.25, xoay: -3 },
        { chu: "Tất cả đều hiện hữu", f: "serif", co: 58, mau: "#FFFFFF", nen: { mau: "rgba(255,45,85,.25)", r: 6, px: 26, py: 8, vien: "@2" }, sang: ["@2", 14], hieu: "trai", tre: 0.6, dy: -6 }] },
    { id: "bn_thien_nhien", nhom: "bds_neon", ten: "Hoà quyện thiên nhiên", m1: "#3DFF6B", m2: "#FFFFFF", dai: 3.5, sfx: [["whoosh-soft", 0], ["chime", 0.6]], lien: "nhay",
      lop: [{ chu: "hoà quyện", f: "bvp", co: 40, mau: "@2", hieu: "mo", tre: 0.5, dx: 120, dy: 30 },
        { chu: "Nơi", f: "show", co: 120, mau: "@2", sang: ["#FFFFFF", 10], hieu: "viet", dx: -330, dy: 70 },
        { chu: "THIÊN NHIÊN", f: "gil", co: 120, mau: "#EFFFF1", vien: ["@1", 3], sang: ["@1", 28], hieu: "neon", tre: 0.3, dx: 40 },
        { chu: "trong từng nhịp thở", f: "bvp", co: 40, mau: "@2", hieu: "go", tre: 0.8, dx: 20, dy: -10 }] },
    { id: "bn_du_an", nhom: "bds_neon", ten: "Ra mắt dự án", m1: "#5BFF3D", m2: "#FFFFFF", dai: 3, sfx: [["riser", 0], ["impact-bass-2", 0.6]], lien: "nhay",
      lop: [{ chu: "ra mắt", f: "bvp", co: 50, mau: "@2", hieu: "mo", dx: -120, dy: 24 },
        { chu: "DỰ ÁN", f: "gili", co: 210, mau: "#F2FFE9", vien: ["@1", 5], sang: ["@1", 40], hieu: "neon", tre: 0.2 },
        { chu: "sang trọng", f: "bvp", co: 46, mau: "@2", hieu: "mo", tre: 0.6, dx: 140, dy: -24 }] },
    { id: "bn_sinh_thai", nhom: "bds_neon", ten: "Sinh thái quy mô lớn", m1: "#2FA8FF", m2: "#FF4FA3", dai: 3, sfx: [["whoosh-cinematic", 0], ["ding", 0.6]],
      lop: [{ chu: "KHÔNG GIAN", f: "bvp9", co: 34, mau: "@2", hieu: "mo", gian: 6 },
        { chu: "SINH THÁI", f: "gil", co: 140, mau: ["#E6F6FF", "@1"], sang: ["@1", 22], hieu: "zoom", tre: 0.15, dy: -4 },
        { chu: "QUY MÔ LỚN", f: "gilb", co: 66, mau: "#FFFFFF", hieu: "len", tre: 0.5, gian: 4, dy: -10 }] },
    { id: "bn_nha_pho", nhom: "bds_neon", ten: "Nhà phố + địa danh", m1: "#C6FF3D", m2: "#FFE14D", dai: 3, sfx: [["swoosh-rev", 0], ["impact-soft", 0.35]],
      lop: [{ chu: "NHÀ PHỐ", f: "gili", co: 150, mau: ["@1", "@2"], vien: ["#0C2A0C", 4], khoi: ["#0C2A0C", 8], hieu: "trai" },
        { chu: "NHA TRANG", f: "gili", co: 110, mau: "rgba(255,255,255,0)", vien: ["@1", 3], hieu: "phai", tre: 0.3, dy: -14 }] },
    // ---------- Phối chữ kiểu CapCut (chữ nhỏ bay quanh chữ chính, số to gradient)
    { id: "ph_tuong_lai", nhom: "phoi", ten: "Chữ chính + chữ bay", m1: "#38F5D0", m2: "#FFFFFF", dai: 3, sfx: [["whoosh-soft", 0], ["sparkle-2", 0.4]],
      lop: [{ chu: "phía trước", f: "bvp", co: 34, mau: "@2", hieu: "mo", tre: 0.45, dx: 250, dy: 30 },
        { chu: "tương lai", f: "bvp", co: 150, mau: "#E9FFFB", sang: ["@1", 26], hieu: "mo", it: 0 },
        { chu: "đây là", f: "bvp", co: 32, mau: "@2", hieu: "mo", tre: 0.6, dx: -180, dy: -30 }] },
    { id: "ph_danh_mat", nhom: "phoi", ten: "Đừng đánh mất…", m1: "#FFFFFF", m2: "#FFD23F", dai: 3, sfx: [["impact", 0], ["whoosh-short", 0.3]],
      lop: [{ chu: "đừng", f: "bvp9", co: 40, mau: "@2", hieu: "trai", dx: -220, dy: 20 },
        { chu: "đánh mất", f: "bvp9", co: 54, mau: "@1", hieu: "trai", tre: 0.1, dx: -190, dy: 8 },
        { chu: "TƯƠNG LAI", f: "gil", co: 150, mau: "@1", khoi: ["#3A3A3A", 10], hieu: "zoom", tre: 0.25 }] },
    { id: "ph_so_bai", nhom: "phoi", ten: "Số to gradient + bài học", m1: "#FF2BD6", m2: "#8B5CF6", dai: 3, sfx: [["boom", 0], ["whoosh-fast", 0.3]],
      lop: [{ chu: "7", f: "gili", co: 330, mau: ["@1", "@2"], khoi: ["#3B0A4A", 14], hieu: "zoom", dx: -90 },
        { chu: "BÀI HỌC", f: "gil", co: 84, mau: "#FFFFFF", hieu: "phai", tre: 0.3, dx: 120, dy: -230, xoay: -8 },
        { chu: "đáng nhớ", f: "show", co: 56, mau: "#FFFFFF", hieu: "viet", tre: 0.55, dx: 140, dy: -230 }] },
    { id: "ph_post_card", nhom: "phoi", ten: "Số + tiêu đề phụ", m1: "#4F7CFF", m2: "#C77DFF", dai: 3, sfx: [["impact-bass-1", 0], ["pop", 0.35]],
      lop: [{ chu: "5", f: "gili", co: 300, mau: ["#FFFFFF", "@1", "@2"], sang: ["@1", 20], hieu: "pop", dx: -150 },
        { chu: "ĐIỀU", f: "gil", co: 96, mau: "#FFFFFF", hieu: "trai", tre: 0.25, dx: 110, dy: -250 },
        { chu: "bạn nên biết", f: "bvp", co: 42, mau: "#FFFFFF", hieu: "len", tre: 0.45, dx: 110, dy: -250 }] },
    { id: "ph_moi_chuyen", nhom: "phoi", ten: "Mọi chuyện rồi sẽ qua", m1: "#FF3B3B", m2: "#FFFFFF", dai: 3.5, sfx: [["chime", 0], ["whoosh-soft", 0.5]],
      lop: [{ chu: "Mọi chuyện", f: "lora", co: 110, mau: "@1", sang: ["@1", 12], hieu: "viet" },
        { chu: "rồi sẽ qua", f: "bvp", co: 40, mau: "@2", hieu: "go", tre: 0.7, dx: 60, dy: -10 }] },
    { id: "ph_edit_viral", nhom: "phoi", ten: "Cách làm video viral", m1: "#FF4FD8", m2: "#7B5CFF", dai: 3, sfx: [["glitch-1", 0], ["pop", 0.4]],
      lop: [{ chu: "Cách", f: "bvp", co: 44, mau: "#FFFFFF", hieu: "mo", dx: -140, dy: 16 },
        { chu: "LÀM VIDEO", f: "gil", co: 116, mau: ["@1", "@2"], vien: ["#FFFFFF", 2], hieu: "trai", tre: 0.15 },
        { chu: "chuẩn", f: "show", co: 56, mau: "#FFFFFF", hieu: "viet", tre: 0.4, dx: -250, dy: -6 },
        { chu: "VIRAL", f: "gili", co: 120, mau: "@1", sang: ["@1", 22], hieu: "pop", tre: 0.5, dx: 100, dy: -60 }] },
    // ---------- Vàng sang trọng BĐS
    { id: "vang_dinh_danh", nhom: "vang", ten: "Định danh Tinh Hoa", m1: "#E9C46A", m2: "#FFFFFF", dai: 3.5, sfx: [["whoosh-cinematic", 0], ["chime", 0.6]], lien: "quet",
      lop: [{ chu: "Định danh", f: "bloom", co: 120, mau: VANG2, bong: 1, hieu: "viet", dy: 18 },
        { chu: "TINH HOA", f: "paris", co: 150, mau: VANG, bong: 1, hieu: "mo", tre: 0.35, gian: 10 },
        { chu: "ĐẲNG CẤP THƯỢNG LƯU", f: "bvp", co: 38, mau: "@2", gach: "@1", hieu: "len", tre: 0.7, gian: 10 }] },
    { id: "vang_view_song", nhom: "vang", ten: "Căn hộ VIEW SÔNG", m1: "#E9C46A", m2: "#FFFFFF", dai: 3.5, sfx: [["whoosh-soft", 0], ["sparkle-2", 0.55]], lien: "quet",
      lop: [{ chu: "Căn hộ cao cấp", f: "baliho", co: 96, mau: "@2", bong: 1, hieu: "viet" },
        { chu: "VIEW SÔNG", f: "serif", co: 170, mau: VANG, bong: 1, hieu: "zoom", tre: 0.35, gian: 6 }] },
    { id: "vang_khung", nhom: "vang", ten: "Biệt thự khung vàng", m1: "#D4A537", m2: "#FFFFFF", dai: 3.5, sfx: [["transition-soft", 0], ["bell", 0.6]], lien: "quet",
      khung: { mau: "@1", w: 3, r: 0, pad: 52, doi: 1 },
      lop: [{ chu: "BIỆT THỰ", f: "paris", co: 130, mau: VANG, hieu: "mo", gian: 12 },
        { chu: "ven sông", f: "bloom", co: 100, mau: "@2", hieu: "viet", tre: 0.35, dy: -14 },
        { chu: "CHỈ TỪ 15 TỶ", f: "bvp", co: 44, mau: "@1", hieu: "len", tre: 0.7, gian: 8 }] },
    { id: "vang_gia", nhom: "vang", ten: "Giá chỉ từ … tỷ", m1: "#E9C46A", m2: "#FFFFFF", dai: 3, sfx: [["whoosh-short", 0], ["impact-soft", 0.2], ["ding", 1.08]],
      lop: [{ chu: "GIÁ CHỈ TỪ", f: "bvp", co: 46, mau: "@2", gach: "@1", hieu: "len", gian: 10 },
        { chu: "3,9 TỶ", f: "anton", co: 220, mau: VANG, bong: 1, hieu: "dem", tre: 0.2 },
        { chu: "thanh toán 30% nhận nhà", f: "lora", co: 50, mau: "@2", hieu: "len", tre: 0.7 }] },
    { id: "vang_vi_tri", nhom: "vang", ten: "Vị trí kim cương", m1: "#E9C46A", m2: "#FFFFFF", dai: 3, sfx: [["pop-soft", 0], ["chime", 0.4]],
      lop: [{ icon: 1, chu: "📍", f: "emoji", co: 110, hieu: "roi" },
        { chu: "VỊ TRÍ KIM CƯƠNG", f: "serif", co: 104, mau: VANG, bong: 1, hieu: "mo", tre: 0.25, gian: 4 },
        { chu: "Trung tâm Quận 1 · 5 phút ra Bến Thành", f: "bvp", co: 40, mau: "@2", hieu: "len", tre: 0.6 }] },
    { id: "vang_ban_giao", nhom: "vang", ten: "Nhãn bàn giao", m1: "#D4A537", m2: "#1A1405", dai: 3, sfx: [["swoosh-rev", 0], ["click-soft", 0.45]],
      lop: [{ chu: "BÀN GIAO", f: "paris", co: 120, mau: VANG, bong: 1, hieu: "trai", gian: 8 },
        { chu: "QUÝ IV/2026", f: "bvp9", co: 56, mau: "@2", nen: { mau: VANG2, r: 999, px: 34, py: 12 }, hieu: "pop", tre: 0.4, gian: 4 }] },
    // ---------- Viết tay + chữ đậm
    { id: "vt_bi_quyet", nhom: "viet_tay", ten: "Bí quyết + chữ đậm", m1: "#FF4FA3", m2: "#FFFFFF", dai: 3, sfx: [["whoosh", 0], ["pop", 0.4]],
      lop: [{ chu: "bí quyết", f: "brush", co: 120, mau: "@1", bong: 1, hieu: "viet", xoay: -7, dx: -120, dy: 30 },
        { chu: "KINH DOANH", f: "gil", co: 150, mau: "@2", bong: 1, hieu: "len", tre: 0.3 }] },
    { id: "vt_cam_on", nhom: "viet_tay", ten: "Cảm ơn đã xem", m1: "#FFD23F", m2: "#FFFFFF", dai: 3, sfx: [["sparkle", 0], ["chime", 0.5]],
      lop: [{ chu: "Cảm ơn", f: "pac", co: 150, mau: "@1", bong: 1, vien: ["#1B1B1B", 4], hieu: "viet" },
        { chu: "BẠN ĐÃ XEM VIDEO", f: "gilb", co: 52, mau: "@2", bong: 1, hieu: "len", tre: 0.6, gian: 8 }] },
    { id: "vt_meo", nhom: "viet_tay", ten: "Mẹo nhỏ tiết kiệm", m1: "#FFD23F", m2: "#FFFFFF", dai: 3, sfx: [["pop-2", 0], ["impact", 0.35]],
      lop: [{ chu: "Mẹo nhỏ", f: "show", co: 110, mau: "@1", bong: 1, hieu: "viet", xoay: -5, dx: -90, dy: 24 },
        { chu: "TIẾT KIỆM 50%", f: "gili", co: 130, mau: "@2", vien: ["#111111", 6], bong: 1, hieu: "pop", tre: 0.35 }] },
    { id: "vt_chuyen_that", nhom: "viet_tay", ten: "Chuyện thật của tôi", m1: "#7CD3FF", m2: "#FFFFFF", dai: 3, sfx: [["whoosh-soft", 0], ["key-press", 0.45]],
      lop: [{ chu: "chuyện thật", f: "bloom", co: 116, mau: "@1", bong: 1, hieu: "viet", dy: 20 },
        { chu: "CỦA TÔI", f: "mont", co: 160, mau: "@2", bong: 1, hieu: "go", tre: 0.4, gian: 6 }] },
    { id: "vt_xin_chao", nhom: "viet_tay", ten: "Xin chào, mình là…", m1: "#FF8FB1", m2: "#FFFFFF", dai: 3, sfx: [["sparkle-2", 0], ["pop-soft", 0.6]],
      lop: [{ chu: "Xin chào", f: "baliho", co: 150, mau: "@1", bong: 1, hieu: "viet" },
        { chu: "MÌNH LÀ TISA", f: "gilb", co: 64, mau: "@2", nen: { mau: "rgba(0,0,0,.55)", r: 14, px: 26, py: 10 }, hieu: "len", tre: 0.6, gian: 4 }] },
    { id: "vt_wow", nhom: "viet_tay", ten: "Wow! Không thể tin", m1: "#FFE14D", m2: "#FFFFFF", dai: 2.5, sfx: [["boom", 0], ["sparkle", 0.3]],
      lop: [{ chu: "Wow!", f: "pac", co: 170, mau: "@1", vien: ["#1B1B1B", 6], khoi: ["#1B1B1B", 10], hieu: "pop", xoay: -6 },
        { chu: "KHÔNG THỂ TIN NỔI", f: "anton", co: 84, mau: "@2", vien: ["#111111", 5], hieu: "len", tre: 0.3, gian: 3 }] },
    // ---------- Nhãn & nút CTA
    { id: "cta_lien_he", nhom: "nhan", ten: "Nút LIÊN HỆ NGAY", m1: "#FF3B30", m2: "#FFFFFF", dai: 3.5, sfx: [["pop", 0], ["notification", 0.45]], lien: "nhip",
      lop: [{ chu: "LIÊN HỆ NGAY", f: "gil", co: 84, mau: "@2", nen: { mau: ["#FF7A45", "@1"], r: 999, px: 56, py: 22, vien: "#FFFFFF" }, bong: 1, hieu: "pop", gian: 2 },
        { chu: "📞 0909 000 000", f: "bvp9", co: 56, mau: "#111111", nen: { mau: "#FFFFFF", r: 999, px: 34, py: 12 }, hieu: "len", tre: 0.35 }] },
    { id: "cta_dang_ky", nhom: "nhan", ten: "Đăng ký ngay", m1: "#7B5CFF", m2: "#00D2FF", dai: 3.5, sfx: [["whoosh-short", 0], ["click", 0.4], ["ding", 0.5]], lien: "nhip",
      lop: [{ chu: "ĐĂNG KÝ NGAY", f: "gil", co: 86, mau: "#FFFFFF", nen: { mau: ["@1", "@2"], r: 24, px: 54, py: 22 }, bong: 1, hieu: "pop" },
        { chu: "👉 link ở phần bình luận", f: "bvp", co: 48, mau: "#FFFFFF", bong: 1, hieu: "len", tre: 0.4 }] },
    { id: "cta_inbox", nhom: "nhan", ten: "Inbox tư vấn", m1: "#0A84FF", m2: "#FFFFFF", dai: 3, sfx: [["notification", 0], ["pop-soft", 0.4]],
      lop: [{ chu: "INBOX NGAY", f: "mont", co: 96, mau: "@1", nen: { mau: "@2", r: 22, px: 46, py: 18 }, bong: 1, hieu: "phai" },
        { chu: "để nhận tư vấn miễn phí", f: "brush", co: 74, mau: "#FFFFFF", bong: 1, hieu: "viet", tre: 0.35 }] },
    { id: "nhan_moi", nhom: "nhan", ten: "Nhãn MỚI + tiêu đề", m1: "#FFD60A", m2: "#FFFFFF", dai: 3, sfx: [["pop-2", 0], ["whoosh-short", 0.3]],
      lop: [{ chu: "MỚI", f: "bvp9", co: 46, mau: "#111111", nen: { mau: "@1", r: 10, px: 20, py: 8 }, hieu: "pop", xoay: -4, dx: -170 },
        { chu: "SẢN PHẨM 2026", f: "gil", co: 110, mau: "@2", bong: 1, hieu: "trai", tre: 0.25 }] },
    { id: "nhan_hot", nhom: "nhan", ten: "Nhãn HOT cháy", m1: "#FF4D00", m2: "#FFE14D", dai: 3, sfx: [["whoosh-fast", 0], ["impact-hard", 0.25]],
      lop: [{ chu: "🔥 HOT", f: "anton", co: 60, mau: "#FFFFFF", nen: { mau: ["@2", "@1"], r: 999, px: 30, py: 10 }, hieu: "pop" },
        { chu: "BÁN CHẠY NHẤT THÁNG", f: "gil", co: 96, mau: "#FFFFFF", vien: ["#111111", 5], bong: 1, hieu: "len", tre: 0.25 }] },
    { id: "cta_follow", nhom: "nhan", ten: "Follow xem phần 2", m1: "#FF2D55", m2: "#FFFFFF", dai: 3, sfx: [["pop", 0], ["bell-bright", 0.4]], lien: "nhip",
      lop: [{ chu: "＋ FOLLOW", f: "gil", co: 80, mau: "#FFFFFF", nen: { mau: "@1", r: 18, px: 40, py: 18 }, bong: 1, hieu: "pop" },
        { chu: "để xem phần 2", f: "pac", co: 80, mau: "@2", bong: 1, hieu: "viet", tre: 0.35, xoay: -3 }] },
    // ---------- Số liệu
    { id: "so_tang", nhom: "so", ten: "+300% doanh thu", m1: "#3DFF8F", m2: "#FFFFFF", dai: 3, sfx: [["riser", 0.05], ["impact-bass-2", 0.88]],
      lop: [{ chu: "+300%", f: "koni", co: 240, mau: ["#B9FFD5", "@1"], vien: ["#0B2A18", 6], sang: ["@1", 22], hieu: "dem" },
        { chu: "DOANH THU SAU 3 THÁNG", f: "gilb", co: 52, mau: "@2", bong: 1, hieu: "len", tre: 0.6, gian: 4 }] },
    { id: "so_top1", nhom: "so", ten: "TOP 1 yêu thích", m1: "#FFC531", m2: "#FFFFFF", dai: 3, sfx: [["impact", 0], ["sparkle", 0.4]],
      lop: [{ chu: "TOP 1", f: "anton", co: 220, mau: VANG2, khoi: ["#7A4E00", 12], hieu: "zoom" },
        { chu: "thương hiệu được yêu thích", f: "show", co: 76, mau: "@2", bong: 1, hieu: "viet", tre: 0.4 }] },
    { id: "so_gia_soc", nhom: "so", ten: "Giá sốc gạch giá cũ", m1: "#FF2D2D", m2: "#FFFFFF", dai: 3, sfx: [["swoosh-rev", 0], ["impact-hard", 0.45], ["bell", 0.6]],
      lop: [{ chu: "1.990K", f: "gilb", co: 74, mau: "rgba(255,255,255,.85)", gach_ngang: "@1", bong: 1, hieu: "mo" },
        { chu: "990K", f: "koni", co: 210, mau: "@1", vien: ["#FFFFFF", 7], bong: 1, hieu: "pop", tre: 0.4 },
        { chu: "CHỈ 3 NGÀY", f: "bvp9", co: 46, mau: "#111111", nen: { mau: "#FFE14D", r: 8, px: 22, py: 8 }, hieu: "len", tre: 0.75, gian: 4 }] },
    { id: "so_ngay", nhom: "so", ten: "7 ngày thay đổi", m1: "#38BDF8", m2: "#FFFFFF", dai: 3, sfx: [["tick", 0], ["tick", 0.3], ["tick", 0.6], ["ding", 0.88]],
      lop: [{ chu: "7 NGÀY", f: "nove", co: 190, mau: ["#E0F7FF", "@1"], bong: 1, hieu: "dem", gian: 4 },
        { chu: "thay đổi thói quen", f: "brush", co: 86, mau: "@2", bong: 1, hieu: "viet", tre: 0.4 }] },
    { id: "so_hoc_vien", nhom: "so", ten: "10.000+ học viên", m1: "#FFB020", m2: "#FFFFFF", dai: 3, sfx: [["riser", 0.05], ["chime", 0.88]],
      lop: [{ chu: "10.000+", f: "mont", co: 190, mau: ["#FFF0C2", "@1"], bong: 1, hieu: "dem" },
        { chu: "HỌC VIÊN ĐÃ THAY ĐỔI", f: "gilb", co: 54, mau: "@2", gach: "@1", hieu: "len", tre: 0.6, gian: 4 }] },
    // ---------- Gradient trẻ trung
    { id: "tre_cuc_hot", nhom: "tre", ten: "CỰC HOT cam hồng", m1: "#FF7A18", m2: "#FF2D95", dai: 2.5, sfx: [["boom", 0], ["pop", 0.25]],
      lop: [{ chu: "CỰC HOT", f: "koni", co: 200, mau: ["@1", "@2"], vien: ["#FFFFFF", 9], bong: 1, hieu: "pop", xoay: -4 }] },
    { id: "tre_sieu_de", nhom: "tre", ten: "SIÊU DỄ sticker", m1: "#00E0FF", m2: "#3B5BFF", dai: 2.5, sfx: [["pop-2", 0], ["sparkle-2", 0.3]],
      lop: [{ chu: "SIÊU DỄ", f: "baloo", co: 180, mau: ["@1", "@2"], vien: ["#FFFFFF", 14], bong: 1, hieu: "roi" },
        { chu: "ai cũng làm được", f: "pac", co: 70, mau: "#FFFFFF", vien: ["@2", 5], hieu: "viet", tre: 0.35 }] },
    { id: "tre_wow_3d", nhom: "tre", ten: "Chữ nổi 3D", m1: "#FFE14D", m2: "#FF3B30", dai: 2.5, sfx: [["impact-hard", 0], ["whoosh-short", 0.2]],
      lop: [{ chu: "WOW", f: "anton", co: 260, mau: "@1", khoi: ["@2", 16], vien: ["#1B1B1B", 5], hieu: "zoom", xoay: -5 }] },
    { id: "tre_ban_co_biet", nhom: "tre", ten: "Bạn có biết?", m1: "#8B5CF6", m2: "#FFE14D", dai: 3, sfx: [["pop-soft", 0], ["ping", 0.4]],
      lop: [{ chu: "Bạn có biết?", f: "baloo", co: 110, mau: "@2", nen: { mau: "@1", r: 30, px: 44, py: 16 }, bong: 1, hieu: "roi", xoay: -3 }] },
    { id: "tre_khoan_da", nhom: "tre", ten: "KHOAN ĐÃ! meme", m1: "#FFFFFF", m2: "#FFE14D", dai: 2, sfx: [["glitch-1", 0], ["impact-bass-1", 0.05]], lien: "lac",
      lop: [{ chu: "KHOAN ĐÃ!", f: "anton", co: 190, mau: "@1", vien: ["#000000", 12], bong: 1, hieu: "zoom" },
        { chu: "nghe hết đã nhé", f: "brush", co: 74, mau: "@2", vien: ["#000000", 6], hieu: "go", tre: 0.3 }] },
    { id: "tre_gradient_tim", nhom: "tre", ten: "Gradient tím xanh", m1: "#C471F5", m2: "#12C2E9", dai: 3, sfx: [["transition", 0], ["sparkle", 0.4]], lien: "quet",
      lop: [{ chu: "ĐỈNH CAO", f: "gil", co: 170, mau: ["@1", "@2"], bong: 1, hieu: "trai" },
        { chu: "của sự đơn giản", f: "bloom", co: 90, mau: "#FFFFFF", bong: 1, hieu: "viet", tre: 0.4, dy: -16 }] }
  ];
  var THEO = {}; DS.forEach(function (p) { THEO[p.id] = p; });

  function kep(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function de(p) { return 1 - Math.pow(1 - p, 3); }
  function nayRa(p) { var c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  // ---- chọn font: font Kho chỉ dùng khi đã nạp xong, chưa có thì dùng font dự phòng
  var trangThai = {}, choNap = {}, khiNapFn = null, CAN = {};
  Object.keys(F).forEach(function (x) { F[x].forEach(function (c) { CAN[c[0]] = 1; }); });
  function quetFont() {
    trangThai = {};
    if (!document.fonts || !document.fonts.forEach) return;
    document.fonts.forEach(function (f) {
      var ten = String(f.family).replace(/^["']|["']$/g, "");
      if (f.status === "loaded") trangThai[ten] = "ok";
      else if (f.status !== "error" && trangThai[ten] !== "ok" && CAN[ten]) {
        trangThai[ten] = "cho";
        if (!choNap[ten]) { choNap[ten] = 1; try { f.load().then(function () { quetFont(); if (khiNapFn) khiNapFn(); }, function () {}); } catch (e) {} }
      }
    });
  }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", function () { quetFont(); if (khiNapFn) khiNapFn(); });
  function chuoiFont(L, co) {
    var ds = F[L.f] || F.bvp, c = ds[ds.length - 1];
    for (var i = 0; i < ds.length - 1; i++) { if (trangThai[ds[i][0]] === "ok") { c = ds[i]; break; } }
    var fb = L.f === "emoji" ? "sans-serif" : "\"Be Vietnam Pro\", Arial, sans-serif";
    return ((c[2] || L.it) ? "italic " : "") + c[1] + " " + Math.round(co) + "px \"" + c[0] + "\", " + fb;
  }

  function mauCua(gr, v) {
    if (v === "@1") return gr.mau1 || gr._p.m1;
    if (v === "@2") return gr.mau2 || gr._p.m2;
    return v;
  }
  function toMau(ctx, gr, v, y0, y1) {
    if (!Array.isArray(v)) return mauCua(gr, v);
    if (v.length === 1) return mauCua(gr, v[0]);
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    v.forEach(function (c, i) { g.addColorStop(i / (v.length - 1), mauCua(gr, c)); });
    return g;
  }
  function boGoc(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, h / 2, w / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // đếm số: "3,9 TỶ" chạy từ 0 lên đúng định dạng
  function demSo(s, q) {
    var m = /(\d[\d.,]*)/.exec(s); if (!m || q >= 1) return s;
    var goc = m[1], dsSo = goc.replace(/[^\d]/g, ""), n = parseInt(dsSo, 10); if (!n) return s;
    var cur = String(Math.round(n * q)); while (cur.length < dsSo.length && /[.,]/.test(goc)) cur = "0" + cur;
    if (cur.length > dsSo.length) cur = cur.slice(-dsSo.length);
    // đặt lại dấu chấm/phẩy theo đúng vị trí cũ (tính từ phải)
    var ra = "", j = cur.length - 1;
    for (var i = goc.length - 1; i >= 0; i--) { if (/\d/.test(goc[i])) { ra = (j >= 0 ? cur[j] : "0") + ra; j--; } else ra = goc[i] + ra; }
    if (!/[.,]/.test(goc)) ra = String(Math.round(n * q));
    return s.slice(0, m.index) + ra + s.slice(m.index + goc.length);
  }
  var TG = { neon: 0.7, pop: 0.4, zoom: 0.4, trai: 0.45, phai: 0.45, len: 0.4, roi: 0.55, go: 0, viet: 0.9, mo: 0.5, dem: 0.9, xoay: 0.45 };
  function tgVao(L, chu) { return L.hieu === "go" ? Math.min(1.2, Math.max(0.3, String(chu).length * 0.05)) : (TG[L.hieu] || 0.4); }
  function neonA(p) { return p < 0.06 ? 0 : p < 0.12 ? 1 : p < 0.18 ? 0.15 : p < 0.3 ? 1 : p < 0.34 ? 0.35 : p < 0.42 ? 1 : p < 0.45 ? 0.6 : 1; }

  function dongCua(k) {
    var gr = k.cn, p = THEO[gr.mau] || DS[0];
    return p.lop.map(function (L, i) { var c = gr.chu && gr.chu[i] != null ? gr.chu[i] : L.chu; return { L: L, chu: L.hoa ? String(c).toLocaleUpperCase("vi") : String(c) }; });
  }
  function doDong(ctx, d) {
    var L = d.L; ctx.font = chuoiFont(L, L.co);
    if ("letterSpacing" in ctx) ctx.letterSpacing = (L.gian || 0) + "px";
    var w = d.chu ? ctx.measureText(d.chu).width : 0;
    // chữ dài hơn khung: thu nhỏ dòng đó cho vừa (chữ AI viết thường dài hơn chữ mẫu)
    var rong = 960 - Math.abs(L.dx || 0) - (L.nen ? (L.nen.px || 24) * 2 : 0) - (L.gach ? 220 : 0);
    d.co = w > rong ? L.co * rong / w : L.co; if (w > rong) w = rong;
    var h = d.co * (L.f === "emoji" ? 1.1 : 1.08);
    if (L.nen) { w += (L.nen.px || 24) * 2; h += (L.nen.py || 10) * 2; }
    if (L.gach) w += 2 * 110;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    return { w: w, h: h };
  }
  // Bố cục: xếp dòng từ trên xuống, căn giữa; dx, dy, xoay của từng dòng để phối chồng chữ viết tay lên chữ đậm.
  function boCuc(ctx, k) {
    var ds = dongCua(k).filter(function (d) { return d.chu !== ""; }), tong = 0, gap = 8, maxW = 0;
    ds.forEach(function (d, i) { var m = doDong(ctx, d); d.w = m.w; d.h = m.h; tong += m.h + (i ? gap : 0); maxW = Math.max(maxW, Math.abs(d.L.dx || 0) * 2 + m.w); });
    var y = -tong / 2;
    ds.forEach(function (d) { d.y = y + d.h / 2 + (d.L.dy || 0); y += d.h + gap; });
    // các dòng có dy âm chồng lên nhau: thu gọn khung bao
    return { ds: ds, w: maxW, h: tong };
  }

  function sweepClip(ctx, w, h, q) {
    var x = -w / 2 - 200 + q * (w + 400);
    ctx.beginPath(); ctx.moveTo(x - 60, -h); ctx.lineTo(x + 20, -h); ctx.lineTo(x + 60 - 80, h); ctx.lineTo(x - 140, h); ctx.closePath(); ctx.clip();
  }

  // Vẽ một dòng tại (0, d.y), đã xét chuyển động vào.
  function veDong(ctx, gr, d, p, tinh, sc, lien) {
    var L = d.L, co = d.co || co, tv = tgVao(L, d.chu), q = tinh ? 1 : kep((p - (L.tre || 0)) / tv, 0, 1);
    if (!tinh && p < (L.tre || 0)) return;
    var a = 1, s = 1, dx = L.dx || 0, dy = 0, r = (L.xoay || 0) * Math.PI / 180, chu = d.chu, mo = 1;
    switch (L.hieu) {
      case "neon": a = tinh ? 1 : neonA(q); break;
      case "pop": s = 0.3 + 0.7 * nayRa(q); a = kep(q * 4, 0, 1); break;
      case "zoom": s = 1.7 - 0.7 * de(q); a = kep(q * 2.5, 0, 1); break;
      case "trai": dx -= (1 - de(q)) * 220; a = kep(q * 2, 0, 1); break;
      case "phai": dx += (1 - de(q)) * 220; a = kep(q * 2, 0, 1); break;
      case "len": dy = (1 - de(q)) * 60; a = de(q); break;
      case "roi": dy = -(1 - nayRa(q)) * 160; a = kep(q * 3, 0, 1); break;
      case "mo": a = de(q); s = 1.06 - 0.06 * de(q); break;
      case "xoay": r += (1 - de(q)) * -0.5; s = 0.6 + 0.4 * de(q); a = q; break;
      case "go": chu = Array.from(chu).slice(0, Math.ceil(Array.from(chu).length * q)).join(""); break;
      case "dem": chu = demSo(chu, de(q)); s = 0.85 + 0.15 * de(q); a = kep(q * 3, 0, 1); break;
      case "viet": mo = de(q); break;
    }
    if (lien === "nhay" && !tinh && L.hieu === "neon" && p > (L.tre || 0) + 1) { var c = (p * 7.3) % 9; if (c > 8.6) a *= 0.35; }
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(dx, d.y + dy); if (r) ctx.rotate(r); if (s !== 1) ctx.scale(s, s);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = chuoiFont(L, co);
    if ("letterSpacing" in ctx) ctx.letterSpacing = (L.gian || 0) + "px";
    var w = ctx.measureText(d.chu).width, wc = ctx.measureText(chu).width, h = co, x0 = -w / 2;
    if (L.hieu === "go") ctx.textAlign = "left";
    var tx = L.hieu === "go" ? x0 : 0;
    // khung lộ dần (viết tay): cắt theo chiều ngang
    if (mo < 1) { ctx.beginPath(); ctx.rect(-w / 2 - 40, -h, (w + 80) * mo, h * 2); ctx.clip(); }
    // nền nhãn
    if (L.nen) {
      var px = L.nen.px || 24, py = L.nen.py || 10, bw = w + px * 2, bh = h * 1.08 + py * 2;
      if (L.bong) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18 * sc; ctx.shadowOffsetY = 6 * sc; }
      ctx.fillStyle = Array.isArray(L.nen.mau) ? (function () { var g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0); L.nen.mau.forEach(function (c, i) { g.addColorStop(i / (L.nen.mau.length - 1), mauCua(gr, c)); }); return g; })() : mauCua(gr, L.nen.mau);
      boGoc(ctx, -bw / 2, -bh / 2, bw, bh, L.nen.r == null ? 16 : L.nen.r); ctx.fill();
      if (L.bong) ctx.restore();
      if (L.nen.vien) { ctx.lineWidth = 4; ctx.strokeStyle = mauCua(gr, L.nen.vien); ctx.stroke(); }
    }
    // vạch hai bên ("— CHỮ —")
    if (L.gach) {
      ctx.save(); ctx.strokeStyle = mauCua(gr, L.gach); ctx.lineWidth = Math.max(2, co * 0.06); ctx.globalAlpha *= 0.95;
      var gl = 80 * (tinh ? 1 : de(q));
      ctx.beginPath(); ctx.moveTo(-w / 2 - 24, 0); ctx.lineTo(-w / 2 - 24 - gl, 0); ctx.moveTo(w / 2 + 24, 0); ctx.lineTo(w / 2 + 24 + gl, 0); ctx.stroke(); ctx.restore();
    }
    var fill = L.icon ? "#000" : toMau(ctx, gr, L.mau || "#FFFFFF", -h * 0.5, h * 0.5);
    // chữ nổi 3D
    if (L.khoi) {
      var km = mauCua(gr, L.khoi[0]), sau = L.khoi[1];
      ctx.fillStyle = km; if (L.vien) { ctx.strokeStyle = km; ctx.lineWidth = L.vien[1] * 2; ctx.lineJoin = "round"; }
      for (var i = sau; i > 0; i -= 2) { if (L.vien) ctx.strokeText(chu, tx + i * 0.5, i); ctx.fillText(chu, tx + i * 0.5, i); }
    }
    // bóng đổ
    if (L.bong && !L.nen) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 16 * sc; ctx.shadowOffsetY = 5 * sc; ctx.fillStyle = "rgba(0,0,0,.01)"; ctx.fillText(chu, tx, 0); ctx.restore(); }
    // ánh sáng neon: vẽ nhiều lớp toả
    if (L.sang) {
      var sm = mauCua(gr, L.sang[0]), sb = L.sang[1];
      ctx.save(); ctx.shadowColor = sm; ctx.strokeStyle = sm; ctx.lineJoin = "round"; ctx.lineWidth = (L.vien ? L.vien[1] : 3) + 2;
      [1, 0.5, 0.25].forEach(function (k2) { ctx.shadowBlur = sb * k2 * sc * 1.4; ctx.strokeText(chu, tx, 0); });
      ctx.restore();
    }
    if (L.vien) { ctx.lineJoin = "round"; ctx.miterLimit = 2; ctx.strokeStyle = mauCua(gr, L.vien[0]); ctx.lineWidth = L.vien[1] * 2; ctx.strokeText(chu, tx, 0); }
    if (L.bong && !L.nen && !L.vien && !L.sang) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 10 * sc; ctx.shadowOffsetY = 4 * sc; ctx.fillStyle = fill; ctx.fillText(chu, tx, 0); ctx.restore(); }
    else { ctx.fillStyle = fill; ctx.fillText(chu, tx, 0); }
    if (L.sang && L.hieu === "neon") { ctx.save(); ctx.globalAlpha *= 0.55; ctx.shadowColor = "#fff"; ctx.shadowBlur = 6 * sc; ctx.fillStyle = "#FFFFFF"; ctx.fillText(chu, tx, 0); ctx.restore(); }
    // gạch giá cũ
    if (L.gach_ngang) {
      var gq = tinh ? 1 : kep((p - (L.tre || 0) - 0.15) / 0.3, 0, 1);
      ctx.save(); ctx.strokeStyle = mauCua(gr, L.gach_ngang); ctx.lineWidth = Math.max(4, co * 0.09); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-wc / 2 - 8, h * 0.06); ctx.lineTo(-wc / 2 - 8 + (wc + 16) * gq, -h * 0.06); ctx.stroke(); ctx.restore();
    }
    // vệt sáng quét qua chữ (vàng sang trọng / gradient)
    if (lien === "quet" && !tinh && !L.icon && !L.nen) {
      var qs = (p - (L.tre || 0) - tv - 0.05) / 0.8;
      if (qs > 0 && qs < 1) { ctx.save(); sweepClip(ctx, w, h, qs); ctx.globalAlpha *= 0.75; ctx.fillStyle = "#FFFFFF"; ctx.fillText(chu, tx, 0); ctx.restore(); }
    }
    ctx.restore();
  }

  // Vẽ khối lên ctx (đơn vị W×H). t = null: vẽ tĩnh đủ nội dung. Trả khung bao.
  function ve(ctx, k, t, W, H) {
    var gr = k.cn || {}, pr = THEO[gr.mau] || DS[0];
    Object.defineProperty(gr, "_p", { value: pr, enumerable: false, configurable: true, writable: true });
    var tinh = t == null, p = tinh ? 9 : t - k.bd, con = tinh ? 9 : k.bd + k.dai - t;
    var ra = tinh ? 1 : kep(con / 0.25, 0, 1);
    var m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }, sc0 = Math.hypot(m.a, m.b) || 1;
    var s = (k.rong || 1), cx = (k.x == null ? 0.5 : k.x) * W, cy = (k.y == null ? 0.62 : k.y) * H;
    ctx.save();
    var bc = boCuc(ctx, k);
    ctx.globalAlpha *= ra;
    ctx.translate(cx, cy);
    if (k.xoay) ctx.rotate(k.xoay * Math.PI / 180);
    var ss = s * (0.96 + 0.04 * ra);
    if (pr.lien === "nhip" && !tinh && p > 0.6) ss *= 1 + 0.035 * Math.sin((p - 0.6) * Math.PI * 2 / 0.9);
    if (pr.lien === "lac" && !tinh && p < 0.5) ctx.rotate(Math.sin(p * 46) * 0.05 * (1 - p / 0.5));
    ctx.scale(ss, ss);
    var sc = sc0 * ss;
    // khung quanh cả khối
    if (pr.khung) {
      var K = pr.khung, kw = bc.w + K.pad * 2, kh = bc.h + K.pad * 2, ka = tinh ? 1 : (pr.lien === "nhay" ? neonA(kep(p / 0.8, 0, 1)) : de(kep(p / 0.6, 0, 1)));
      ctx.save(); ctx.globalAlpha *= ka; ctx.strokeStyle = mauCua(gr, K.mau); ctx.lineWidth = K.w;
      if (K.sang) { ctx.shadowColor = mauCua(gr, K.mau); [1, 0.5].forEach(function (z) { ctx.shadowBlur = K.sang * z * sc * 1.4; boGoc(ctx, -kw / 2, -kh / 2, kw, kh, K.r); ctx.stroke(); }); ctx.shadowBlur = 0; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = K.w * 0.4; }
      boGoc(ctx, -kw / 2, -kh / 2, kw, kh, K.r); ctx.stroke();
      if (K.doi) { ctx.lineWidth = 1.5; boGoc(ctx, -kw / 2 + 12, -kh / 2 + 12, kw - 24, kh - 24, K.r); ctx.stroke(); }
      ctx.restore();
    }
    bc.ds.forEach(function (d) { veDong(ctx, gr, d, p, tinh, sc, pr.lien); });
    ctx.restore();
    var pad = pr.khung ? pr.khung.pad : 10, hw = (bc.w / 2 + pad) * s, hh = (bc.h / 2 + pad) * s;
    return { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh };
  }
  // Khoảng phải vẽ từng khung khi xuất
  function cuaSo(k) {
    var pr = THEO[k.cn && k.cn.mau] || DS[0], a = k.bd, b = k.bd + k.dai;
    if (pr.lien === "nhip" || pr.lien === "nhay") return [[a, b]];
    var het = 0;
    dongCua(k).forEach(function (d) { het = Math.max(het, (d.L.tre || 0) + tgVao(d.L, d.chu) + (pr.lien === "quet" ? 0.95 : 0) + 0.05); });
    if (pr.lien === "lac") het = Math.max(het, 0.5);
    return [[a, Math.min(b, a + het)], [Math.max(a, b - 0.27), b]];
  }
  function tomTat(k) { return dongCua(k).filter(function (d) { return !d.L.icon; }).map(function (d) { return d.chu; }).join(" · ").slice(0, 80); }
  function khoiMoi(id, lan, bd, idMoi) {
    var p = THEO[id]; if (!p) return null;
    var k = { id: idMoi(), lan: lan, bd: bd, dai: p.dai || 3, chu: "", kieu: "chu_hieu_ung", font: "Be Vietnam Pro", dam: 800, co: 60, mau: "#ffffff",
      x: 0.5, y: 0.62, rong: 1, can: "center", hieu_ung: "", cn: { mau: p.id, chu: p.lop.map(function (L) { return L.chu; }) } };
    k.chu = tomTat(k);
    return k;
  }

  // ---- thư viện (thẻ "Chữ hiệu ứng")
  function htmlThuVien() {
    quetFont();
    var h = "<p class=\"tv-goi-y cn-goi-y\">Rê chuột để xem chuyển động · bấm để thêm tại kim (tự kèm âm thanh) · sửa chữ, màu ở khung bên phải.</p>";
    NHOM.forEach(function (n) {
      var ds = DS.filter(function (p) { return p.nhom === n[0]; }); if (!ds.length) return;
      h += "<div class=\"tv-nhom\">" + esc(n[1]) + " <small>(" + ds.length + ")</small></div><div class=\"cn-luoi\">";
      ds.forEach(function (p) {
        h += "<div class=\"cn-mau\" draggable=\"true\" data-nguon=\"cn:" + p.id + "\" title=\"" + esc(p.ten) + " · âm thanh: " + esc(p.sfx.map(function (x) { return x[0]; }).join(", ")) + "\">" +
          "<canvas width=\"240\" height=\"170\" data-cn-xem=\"" + p.id + "\"></canvas><small>" + esc(p.ten) + "</small>" +
          "<button class=\"cn-nghe\" data-cn-nghe=\"" + p.id + "\" title=\"Xem chuyển động + nghe âm thanh\">▶</button></div>";
      });
      h += "</div>";
    });
    return h;
  }
  var NEN_XEM = { neon: ["#120B24", "#05030c"], bds_neon: ["#0b0b10", "#000000"], phoi: ["#111111", "#000000"], vang: ["#1d1a14", "#070604"], viet_tay: ["#4b5563", "#1f2937"], nhan: ["#475569", "#1e293b"], so: ["#1f2937", "#0b0f17"], tre: ["#5b6270", "#2b2f38"] };
  function veMot(cv, p, t) {
    var ctx = cv.getContext("2d"), s = cv.width / 1080 * 1.55, ww = cv.width / s, hh = cv.height / s;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    var c = NEN_XEM[p.nhom] || NEN_XEM.tre, g = ctx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    var k = khoiMoi(p.id, "chu1", 0, function () { return "xem"; });
    // thu cho vừa ô xem
    ctx.setTransform(s, 0, 0, s, 0, 0);
    var bc = boCuc(ctx, k), vua = Math.min(1, (ww * 0.9) / (bc.w + (p.khung ? p.khung.pad * 2 : 20)), (hh * 0.86) / (bc.h + (p.khung ? p.khung.pad * 2 : 20)));
    k.rong = vua; k.x = 0.5; k.y = 0.5; k.dai = 9;
    ve(ctx, k, t, ww, hh);
  }
  var dangChay = null, AM = {};
  // Tiếng được tải sẵn (rê chuột là nạp), lúc bấm ▶ chờ đủ tiếng rồi mới chạy hình: hình và tiếng khớp nhau.
  function amThanh(ten) {
    if (!AM[ten]) { var a = new Audio("/tisa-video/sfx/" + encodeURIComponent(ten) + ".mp3"); a.preload = "auto"; try { a.load(); } catch (e) {} AM[ten] = a; }
    return AM[ten];
  }
  function napTieng(p) { (p.sfx || []).forEach(function (x) { amThanh(x[0]); }); }
  function choTieng(p) {
    var ds = (p.sfx || []).map(function (x) { return amThanh(x[0]); });
    return Promise.race([new Promise(function (ok) { setTimeout(ok, 900); }), Promise.all(ds.map(function (a) {
      return a.readyState >= 3 ? 1 : new Promise(function (ok) { a.addEventListener("canplaythrough", ok, { once: true }); a.addEventListener("error", ok, { once: true }); });
    }))]);
  }
  function chay(cv, p, coTieng) {
    if (dangChay) dangChay.dung();
    var het = false, dai = Math.min(3, p.dai || 3);
    var o = { dung: function () { het = true; veMot(cv, p, null); } };
    dangChay = o;
    (coTieng ? choTieng(p) : Promise.resolve()).then(function () { if (!het) batDau(); });
    function batDau() {
    var t0 = performance.now();
    if (coTieng) p.sfx.forEach(function (x) { setTimeout(function () { if (het) return; try { var a = amThanh(x[0]).cloneNode(); a.volume = 0.7; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }, x[1] * 1000); });
    (function buoc() {
      if (het) return;
      var t = (performance.now() - t0) / 1000;
      if (t > dai + 0.4) { o.dung(); if (dangChay === o) dangChay = null; return; }
      veMot(cv, p, Math.min(t, dai - 0.3)); requestAnimationFrame(buoc);
    })();
    }
  }
  function veXem(root) {
    quetFont();
    (root || document).querySelectorAll("canvas[data-cn-xem]").forEach(function (cv, i) {
      var p = THEO[cv.dataset.cnXem]; if (!p) return;
      setTimeout(function () { veMot(cv, p, null); }, 10 + i * 8);
      if (!cv.dataset.ganXem) {
        cv.dataset.ganXem = 1;
        cv.addEventListener("mouseenter", function () { napTieng(p); chay(cv, p, false); });
        cv.addEventListener("mouseleave", function () { if (dangChay) { dangChay.dung(); dangChay = null; } });
      }
    });
    (root || document).querySelectorAll("[data-cn-nghe]").forEach(function (b) {
      if (b.dataset.gan) return; b.dataset.gan = 1;
      b.addEventListener("click", function (e) { e.stopPropagation(); var cv = b.parentNode.querySelector("canvas"); chay(cv, THEO[b.dataset.cnNghe], true); });
    });
  }

  // ---- khung Thuộc tính
  function htmlTT(k) {
    var gr = k.cn, p = THEO[gr.mau] || DS[0], h = "";
    h += "<div class=\"tt-dong\"><label>Mẫu chữ hiệu ứng</label><select data-c=\"mau\">" + NHOM.map(function (n) {
      return "<optgroup label=\"" + esc(n[1]) + "\">" + DS.filter(function (x) { return x.nhom === n[0]; }).map(function (x) { return "<option value=\"" + x.id + "\"" + (x.id === p.id ? " selected" : "") + ">" + esc(x.ten) + "</option>"; }).join("") + "</optgroup>";
    }).join("") + "</select></div>";
    p.lop.forEach(function (L, i) {
      var v = gr.chu && gr.chu[i] != null ? gr.chu[i] : L.chu;
      h += "<div class=\"tt-dong\"><label>" + (L.icon ? "Biểu tượng (emoji)" : "Dòng " + (i + 1)) + "</label><input type=\"text\" data-c=\"d." + i + "\" value=\"" + esc(v) + "\"></div>";
    });
    function mauO(nhan, kh, md) {
      return "<div class=\"tt-dong\"><div class=\"tt-nhan\">" + nhan + "</div><label class=\"tt-mau\"><input type=\"color\" data-c=\"" + kh + "\" value=\"" + (gr[kh] || md) + "\"><input type=\"checkbox\" data-ctat=\"" + kh + "\"" + (gr[kh] ? "" : " checked") + "> Theo mẫu</label></div>";
    }
    h += "<div class=\"tt-hai\">" + mauO("Màu nhấn 1", "mau1", p.m1) + mauO("Màu nhấn 2", "mau2", p.m2) + "</div>";
    h += "<div class=\"tt-hang\"><button class=\"tv-nut nho\" data-lam=\"cn_sfx\" title=\"Thêm lại các tiếng của mẫu này tại đầu khối\">🔊 Thêm âm thanh của mẫu</button></div>";
    return h;
  }
  function sua(k, kh, v) {
    var gr = k.cn, p = THEO[gr.mau] || DS[0];
    if (kh.indexOf("d.") === 0) { gr.chu = gr.chu || p.lop.map(function (L) { return L.chu; }); gr.chu[+kh.slice(2)] = v; k.chu = tomTat(k); return; }
    if (kh === "mau") {
      var moi = THEO[v]; if (!moi) return;
      var cu = gr.chu || [], ra = moi.lop.map(function (L, i) { return cu[i] != null && p.lop[i] && cu[i] !== p.lop[i].chu && !L.icon && !(p.lop[i] || {}).icon ? cu[i] : L.chu; });
      gr.mau = v; gr.chu = ra; delete gr.mau1; delete gr.mau2; k.dai = Math.max(k.dai, 1); k.chu = tomTat(k); return;
    }
    if (kh === "mau1" || kh === "mau2") { gr[kh] = v; return; }
  }
  // Điền chữ của video vào mẫu: dòng to nhất = ý chính, dòng to nhì = ý phụ, dòng trang trí khác bỏ trống (trừ biểu tượng)
  function dienChu(k, chu) {
    var p = THEO[k.cn.mau]; if (!p) return;
    var thu = p.lop.map(function (L, i) { return { i: i, co: L.icon ? -1 : L.co }; }).sort(function (a, b) { return b.co - a.co; });
    var ra = p.lop.map(function (L) { return L.icon ? L.chu : ""; });
    var gon = function (x) { return String(x || "").trim().replace(/[,.;:]+$/, ""); };
    var c0 = gon(chu[0]), c1 = gon(chu[1]);
    if (c1 && c1.toLocaleLowerCase("vi") === c0.toLocaleLowerCase("vi")) c1 = "";
    if (!c0) return;
    ra[thu[0].i] = p.lop[thu[0].i].hoa || p.lop[thu[0].i].chu === p.lop[thu[0].i].chu.toLocaleUpperCase("vi") ? c0.toLocaleUpperCase("vi") : c0;
    if (c1 && thu[1] && thu[1].co > 0) ra[thu[1].i] = p.lop[thu[1].i].chu === p.lop[thu[1].i].chu.toLocaleUpperCase("vi") ? c1.toLocaleUpperCase("vi") : c1;
    k.cn.chu = ra; k.chu = tomTat(k);
  }
  function tat(k, kh, tatDi, v) { if (tatDi) delete k.cn[kh]; else k.cn[kh] = v; }

  window.TISAChuNeon = { ds: function () { return DS; }, mau: function (id) { return THEO[id] || null; }, NHOM: NHOM,
    ve: ve, cuaSo: cuaSo, khoiMoi: khoiMoi, tomTat: tomTat, dienChu: dienChu, htmlThuVien: htmlThuVien, veXem: veXem, htmlTT: htmlTT, sua: sua, tat: tat,
    quetFont: quetFont, khiNap: function (fn) { khiNapFn = fn; } };
})();
