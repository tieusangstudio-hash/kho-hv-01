/* Trình dựng video (V4.10) - dashboard/tisa-video/video.js
   Xem trước hoàn toàn trong trình duyệt: làn Video phát bằng thẻ <video>/<img>, làn Hình + Chữ vẽ trên canvas (cùng một hàm
   vẽ với lúc xuất, nên chữ ra file y như lúc xem). Máy chủ (server/tisa_video.py) lưu dự án, tải tệp, xuất bằng ffmpeg. */
(function () {
  "use strict";
  var API = "/tisa-video/api";
  var W = 1080, H = 1920;
  // Tỷ lệ khung (cạnh ngắn 1080). Chữ, hình đặt theo phần trăm khung nên đổi tỷ lệ vẫn giữ bố cục tương đối.
  var TI_LE = { "9:16": [1080, 1920, "9:16 · TikTok, Reels, Shorts"], "16:9": [1920, 1080, "16:9 · YouTube, màn hình ngang"],
    "1:1": [1080, 1080, "1:1 · Vuông, bài đăng"], "4:5": [1080, 1350, "4:5 · Facebook, Instagram"] };
  var tlDangDung = "";
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var LAN = [
    { id: "chu1", ten: "Chữ 1", loai: "chu" }, { id: "chu2", ten: "Chữ 2", loai: "chu" }, { id: "chu3", ten: "Chữ 3", loai: "chu" },
    { id: "hinh", ten: "Hình", loai: "hinh" }, { id: "phu", ten: "B-roll", loai: "phu" }, { id: "video", ten: "Video", loai: "video" },
    { id: "am1", ten: "Âm thanh 1", loai: "am" }, { id: "am2", ten: "Âm thanh 2", loai: "am" }];
  var LOAI = {}; LAN.forEach(function (l) { LOAI[l.id] = l.loai; });
  var MAU_LAN = { chu: "#7a4dd8", hinh: "#c2417c", phu: "#0e8f9e", video: "#2563b8", am: "#1e8a55" };
  var THU_TU_VE = ["hinh", "chu1", "chu2", "chu3"];   // dưới -> trên
  var FONT = [["Be Vietnam Pro", "Be Vietnam Pro"], ["Baloo 2", "Baloo 2 (tròn)"], ["Dancing Script", "Viết tay"], ["Pacifico", "Pacifico"], ["Arial", "Arial"],
    ["Barlow Condensed", "Barlow Condensed (hẹp, nghiêng)"], ["Anton", "Anton (cao, đậm)"], ["Lora", "Lora (có chân)"], ["Noto Serif Display", "Noto Serif Display (có chân)"]];
  var KIEU = {
    nhan_kem: { ten: "Nhãn kem", font: "Be Vietnam Pro", dam: 800, co: 62, mau: "#3b2a18", nen: "#f6e6c4", vien: "", bong: false },
    chu_trang: { ten: "Chữ trắng", font: "Be Vietnam Pro", dam: 800, co: 72, mau: "#ffffff", nen: "", vien: "#000000", bong: true },
    nhan_hong: { ten: "Nhãn hồng", font: "Be Vietnam Pro", dam: 800, co: 62, mau: "#ffffff", nen: "#ff4f9a", vien: "", bong: false },
    viet_tay: { ten: "Chữ viết tay", font: "Dancing Script", dam: 700, co: 92, mau: "#ffffff", nen: "", vien: "", bong: true },
    tieu_de_vang: { ten: "Tiêu đề vàng", font: "Be Vietnam Pro", dam: 900, co: 86, mau: "#ffd43b", nen: "", vien: "#111111", bong: true },
    nhan_den: { ten: "Nhãn đen", font: "Be Vietnam Pro", dam: 700, co: 56, mau: "#ffffff", nen: "rgba(0,0,0,0.72)", vien: "", bong: false },
    tron_vui: { ten: "Chữ tròn", font: "Baloo 2", dam: 800, co: 80, mau: "#ffffff", nen: "", vien: "#ff7a1a", bong: true },
    phu_de: { ten: "Phụ đề", font: "Be Vietnam Pro", dam: 700, co: 54, mau: "#ffffff", nen: "", vien: "#000000", bong: false },
    hoa_den: { ten: "CHỮ HOA ĐẬM", font: "Be Vietnam Pro", dam: 900, co: 78, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true },
    vang_den: { ten: "Đen nền vàng", font: "Be Vietnam Pro", dam: 900, co: 60, mau: "#111111", nen: "#ffd43b", vien: "", bong: false },
    may_chu: { ten: "Hộp trắng", font: "Be Vietnam Pro", dam: 700, co: 54, mau: "#111111", nen: "#ffffff", vien: "", bong: false },
    do_trang: { ten: "Đỏ viền trắng", font: "Be Vietnam Pro", dam: 900, co: 84, mau: "#ff2d2d", nen: "", vien: "#ffffff", bong: true },
    chuyen_mau: { ten: "Vàng chuyển cam", font: "Baloo 2", dam: 800, co: 92, mau: "#fff06a", mau2: "#ff7a1a", nen: "", vien: "#2a1200", bong: true },
    neon_hong: { ten: "Neon hồng", font: "Baloo 2", dam: 800, co: 88, mau: "#ffffff", nen: "", vien: "", bong: false, sang: "#ff3fd0" },
    neon_xanh: { ten: "Neon xanh", font: "Baloo 2", dam: 800, co: 88, mau: "#eafffd", nen: "", vien: "", bong: false, sang: "#19d9ff" },
    xanh_la: { ten: "Nhãn xanh lá", font: "Be Vietnam Pro", dam: 800, co: 60, mau: "#ffffff", nen: "#16a34a", vien: "", bong: false },
    nhan_tim: { ten: "Nhãn tím", font: "Be Vietnam Pro", dam: 800, co: 60, mau: "#ffffff", nen: "#7c3aed", vien: "", bong: false }
  };
  var KIEU_THEM = ["mau2", "sang", "hoa"];   // thuộc tính kiểu không phải kiểu nào cũng có
  // Kiểu phụ đề tự động: nhan = cách nhấn từ đang nói; so_tu = số từ mỗi dòng phụ đề.
  var KIEU_PD = {
    vang_noi: { ten: "Vàng nổi (TikTok)", font: "Be Vietnam Pro", dam: 900, co: 66, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "to_mau", mau_nhan: "#ffd43b", so_tu: 3 },
    hop_xanh: { ten: "Hộp xanh lá", font: "Be Vietnam Pro", dam: 900, co: 64, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "nen_tu", mau_nhan: "#16a34a", so_tu: 3 },
    tung_tu: { ten: "Từng từ to", font: "Baloo 2", dam: 800, co: 118, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "mot_tu", mau_nhan: "#ffd43b", so_tu: 4 },
    hong_noi: { ten: "Hồng nổi", font: "Baloo 2", dam: 800, co: 70, mau: "#ffffff", nen: "", vien: "#2b0a1a", bong: true, nhan: "nen_tu", mau_nhan: "#ff4f9a", so_tu: 3 },
    karaoke: { ten: "Hiện dần từng từ", font: "Be Vietnam Pro", dam: 800, co: 60, mau: "#ffffff", nen: "", vien: "#000000", bong: true, nhan: "tung_tu", mau_nhan: "#ffd43b", so_tu: 5 },
    kem_nau: { ten: "Nhãn kem", font: "Be Vietnam Pro", dam: 800, co: 54, mau: "#3b2a18", nen: "#f6e6c4", vien: "", bong: false, nhan: "to_mau", mau_nhan: "#d9480f", so_tu: 4 },
    toi_gian: { ten: "Tối giản", font: "Be Vietnam Pro", dam: 600, co: 46, mau: "#ffffff", nen: "rgba(0,0,0,0.55)", vien: "", bong: false, nhan: "", mau_nhan: "#ffd43b", so_tu: 7 },
    // ---- mẫu mới: cách hiện + cách nhấn từ khác nhau
    bat_tu_vang: { ten: "Bật từng từ (Hormozi)", nhom: "Nhấn từ", font: "Anton", dam: 400, co: 92, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "bat_tu", mau_nhan: "#ffe14d", so_tu: 3, hieu_ung: "bat_len" },
    nay_tu_xanh: { ten: "Từ nhảy lên", nhom: "Nhấn từ", font: "Baloo 2", dam: 800, co: 78, mau: "#ffffff", nen: "", vien: "#0b1b3a", bong: true, nhan: "nay_tu", mau_nhan: "#4cc9f0", so_tu: 3 },
    gach_tu_cam: { ten: "Gạch chân từ đang nói", nhom: "Nhấn từ", font: "Be Vietnam Pro", dam: 900, co: 66, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "gach_tu", mau_nhan: "#ff7a1a", so_tu: 3 },
    mo_tu_sang: { ten: "Sáng dần theo lời", nhom: "Nhấn từ", font: "Be Vietnam Pro", dam: 800, co: 62, mau: "#ffffff", nen: "", vien: "", bong: true, nhan: "mo_tu", mau_nhan: "#ffffff", so_tu: 5, hieu_ung: "mo_dan" },
    marker_vang: { ten: "Bút dạ quang", nhom: "Nhấn từ", font: "Be Vietnam Pro", dam: 900, co: 64, mau: "#ffffff", nen: "", vien: "#000000", bong: true, hoa: true, nhan: "marker", mau_nhan: "#ffe14d", so_tu: 3 },
    hop_trang: { ten: "Hộp trắng chữ đen", nhom: "Có nền", font: "Be Vietnam Pro", dam: 800, co: 58, mau: "#111111", nen: "#ffffff", vien: "", bong: false, nhan: "to_mau", mau_nhan: "#e03131", so_tu: 4, hieu_ung: "bat_len" },
    hop_den: { ten: "Hộp đen chữ vàng", nhom: "Có nền", font: "Be Vietnam Pro", dam: 900, co: 58, mau: "#ffffff", nen: "#111111", vien: "", bong: false, hoa: true, nhan: "to_mau", mau_nhan: "#ffd43b", so_tu: 3, hieu_ung: "truot_len" },
    kinh_mo: { ten: "Kính mờ sang", nhom: "Có nền", font: "Be Vietnam Pro", dam: 700, co: 52, mau: "#ffffff", nen: "rgba(255,255,255,0.16)", vien: "", bong: true, nhan: "nen_tu", mau_nhan: "#7048e8", so_tu: 5, hieu_ung: "mo_dan" },
    neon_hong_pd: { ten: "Neon hồng", nhom: "Nổi bật", font: "Baloo 2", dam: 800, co: 70, mau: "#ffffff", nen: "", vien: "", sang: "#ff2d95", bong: false, nhan: "to_mau", mau_nhan: "#ffe3f1", so_tu: 3, hieu_ung: "bat_len" },
    vang_gold: { ten: "Vàng gold sang trọng", nhom: "Nổi bật", font: "Lora", dam: 700, co: 64, mau: "#fff3bf", mau2: "#d4a017", nen: "", vien: "#2b1d00", bong: true, nhan: "to_mau", mau_nhan: "#ffffff", so_tu: 4, hieu_ung: "mo_dan" },
    cam_gradient: { ten: "Cam chuyển màu", nhom: "Nổi bật", font: "Anton", dam: 400, co: 88, mau: "#ffe066", mau2: "#ff6b00", nen: "", vien: "#1a0a00", bong: true, hoa: true, nhan: "bat_tu", mau_nhan: "#ffffff", so_tu: 3, hieu_ung: "phong_to" },
    dien_anh: { ten: "Điện ảnh (chữ mảnh)", nhom: "Tối giản", font: "Barlow Condensed", dam: 600, co: 54, mau: "#f1f3f5", nen: "", vien: "", bong: true, nhan: "mo_tu", mau_nhan: "#ffffff", so_tu: 6, hieu_ung: "mo_dan" },
    viet_tay_pd: { ten: "Viết tay mềm mại", nhom: "Tối giản", font: "Dancing Script", dam: 700, co: 72, mau: "#ffffff", nen: "", vien: "", bong: true, nhan: "to_mau", mau_nhan: "#ffd8a8", so_tu: 4, hieu_ung: "go_chu" },
    tron_vui: { ten: "Tròn vui nhộn", nhom: "Nổi bật", font: "Baloo 2", dam: 800, co: 80, mau: "#ffffff", nen: "", vien: "#5f3dc4", bong: true, nhan: "nay_tu", mau_nhan: "#ffd43b", so_tu: 3, hieu_ung: "nay" }
  };
  // Kiểu phụ đề riêng người dùng lưu (cá nhân hoá): nằm cùng danh sách, đánh dấu "rieng"
  (function () { try { var r = JSON.parse(localStorage.getItem("tisa.video.pd_rieng") || "{}"); Object.keys(r).forEach(function (id) { if (/^r_/.test(id)) KIEU_PD[id] = r[id]; }); } catch (e) {} })();
  var HIEU_UNG = [["", "Không"], ["bat_len", "Bật lên"], ["truot_len", "Trượt lên"], ["phong_to", "Thu từ to về"], ["mo_dan", "Hiện dần, mờ dần"], ["go_chu", "Gõ từng chữ"], ["lac", "Rung nhấn"], ["nay", "Nhún liên tục"]];
  var NHAN = [["", "Không nhấn"], ["to_mau", "Đổi màu từ đang nói"], ["nen_tu", "Nền màu từ đang nói"], ["tung_tu", "Hiện dần từng từ"], ["mot_tu", "Từng từ một, chữ to"],
    ["bat_tu", "Từ đang nói bật to lên"], ["nay_tu", "Từ đang nói nhảy lên"], ["gach_tu", "Gạch chân từ đang nói"], ["mo_tu", "Chữ chưa nói mờ, sáng dần"], ["marker", "Bút dạ quang (nền vàng chữ đen)"]];
  // Mẫu chữ phối hợp: nhiều lớp chữ + sticker đặt cùng lúc, lệch nhau một nhịp (dt giây).
  var MAU_GHEP = [
    { id: "hai_tang", ten: "Tiêu đề 2 tầng", lop: [{ lan: "chu1", kieu: "nhan_hong", chu: "MẸO SỐ 1", co: 44, y: 0.215, hieu_ung: "bat_len" }, { lan: "chu2", kieu: "tieu_de_vang", chu: "Tiêu đề thật kêu", y: 0.29, dt: 0.2, hieu_ung: "truot_len" }] },
    { id: "hook_hoi", ten: "Hook câu hỏi", lop: [{ lan: "hinh", sticker: "🤯", y: 0.17, rong: 0.16, hieu_ung: "bat_len" }, { lan: "chu1", kieu: "hoa_den", chu: "Bạn có biết điều này?", y: 0.27, dt: 0.15, hieu_ung: "phong_to" }] },
    { id: "keu_goi", ten: "Kêu gọi nhắn tin", lop: [{ lan: "chu1", kieu: "nhan_hong", chu: "Nhắn tin ngay", y: 0.6, hieu_ung: "bat_len" }, { lan: "hinh", sticker: "👇", y: 0.675, rong: 0.12, dt: 0.2, hieu_ung: "nay" }] },
    { id: "danh_sach", ten: "Danh sách 3 ý", lop: [{ lan: "chu1", kieu: "vang_den", chu: "3 điều cần nhớ", y: 0.24, hieu_ung: "bat_len" }, { lan: "chu2", kieu: "chu_trang", chu: "1. Ý thứ nhất\n2. Ý thứ hai\n3. Ý thứ ba", co: 58, can: "left", y: 0.36, dt: 0.3, hieu_ung: "go_chu" }] },
    { id: "gia_uu_dai", ten: "Giá ưu đãi", lop: [{ lan: "chu1", kieu: "nhan_den", chu: "Giá gốc 990K", co: 44, y: 0.39 }, { lan: "chu2", kieu: "do_trang", chu: "CHỈ 499K", co: 120, y: 0.47, dt: 0.3, hieu_ung: "phong_to" }, { lan: "chu3", kieu: "vang_den", chu: "Hôm nay thôi", co: 42, y: 0.55, dt: 0.6, hieu_ung: "lac" }] },
    { id: "ten_nguoi", ten: "Tên người nói", lop: [{ lan: "chu1", kieu: "may_chu", chu: "Tên của bạn", co: 50, x: 0.36, y: 0.69, can: "left", hieu_ung: "truot_len" }, { lan: "chu2", kieu: "nhan_den", chu: "Chức danh, thương hiệu", co: 34, x: 0.36, y: 0.738, can: "left", dt: 0.2, hieu_ung: "truot_len" }] },
    { id: "trich_dan", ten: "Trích dẫn", lop: [{ lan: "hinh", sticker: "💬", y: 0.3, rong: 0.14, hieu_ung: "bat_len" }, { lan: "chu1", kieu: "viet_tay", chu: "Câu nói đắt giá của bạn", y: 0.39, dt: 0.2, hieu_ung: "mo_dan" }] },
    { id: "neon_sale", ten: "Neon SALE", lop: [{ lan: "chu1", kieu: "neon_hong", chu: "SALE", co: 150, y: 0.3, hieu_ung: "phong_to" }, { lan: "chu2", kieu: "neon_xanh", chu: "cuối tuần", co: 70, y: 0.385, dt: 0.3, hieu_ung: "truot_len" }] }
  ];
  // Mẫu edit cho "AI làm giúp": kiểu phụ đề, độ cắt khoảng lặng, nhịp zoom, độ dày hiệu ứng âm.
  var MAU_EDIT = {
    nang_dong: { ten: "Năng động TikTok", mo: "Nhịp nhanh, phụ đề vàng nổi, zoom nhấn nhịp dày, hiệu ứng âm vừa phải.", pd: "vang_noi", lang: -35, toi_thieu: 0.35, chua: 0.08, zoom: 1.12, nhip: 4, sfx: 2, hook: "hoa_den" },
    ban_hang: { ten: "Bán hàng chốt đơn", mo: "Hook đánh nỗi đau, nhấn giá trị và ưu đãi, kêu gọi nhắn tin cuối video.", pd: "hop_xanh", lang: -35, toi_thieu: 0.4, chua: 0.1, zoom: 1.1, nhip: 5, sfx: 2, hook: "tieu_de_vang" },
    ke_chuyen: { ten: "Kể chuyện cảm xúc", mo: "Nhịp chậm, phụ đề hiện dần, zoom nhẹ ở khoảnh khắc quan trọng, ít hiệu ứng.", pd: "karaoke", lang: -38, toi_thieu: 0.7, chua: 0.2, zoom: 1.06, nhip: 8, sfx: 0, hook: "viet_tay" },
    meo_nhanh: { ten: "Mẹo nhanh / dạy", mo: "Tiêu đề đánh số từng ý, âm 'tách' khi sang ý mới, phụ đề từng từ to.", pd: "tung_tu", lang: -35, toi_thieu: 0.35, chua: 0.08, zoom: 1.1, nhip: 5, sfx: 1, hook: "vang_den" },
    review: { ten: "Review sản phẩm", mo: "Hook kết luận trước, nhấn ưu nhược điểm, chấm điểm cuối video.", pd: "hong_noi", lang: -35, toi_thieu: 0.45, chua: 0.1, zoom: 1.1, nhip: 5, sfx: 1, hook: "do_trang" },
    toi_gian: { ten: "Tối giản sang trọng", mo: "Rất ít chữ, phụ đề gọn, gần như không hiệu ứng.", pd: "toi_gian", lang: -38, toi_thieu: 0.6, chua: 0.15, zoom: 1.04, nhip: 10, sfx: 0, hook: "phu_de" }
  };
  var STICKER = ["⭐", "🔥", "❤️", "👍", "😍", "😂", "🎉", "✅", "❌", "👉", "👇", "👆", "💯", "💥", "✨", "🎁", "📣", "💰", "🛒", "📌", "⚡", "😎", "🙏", "💡", "🤯", "😱", "🥰", "👏"];

  var S = {
    da: null, t: 0, phat: false, t0: 0, p0: 0, pxs: 60, chon: "", lich: [], lai: [], ban: 0, daLuu: true, hen: 0,
    ff: null, ai: false, ve: true, hop: null, thumb: {}, anh: {}, tab: "chu", dangTai: [], loi: {}, sfx: null, nghe: []
  };

  // ------------------------------------------------------------ tiện ích
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function idMoi() { return Math.random().toString(16).slice(2, 10); }
  function gio(s, du) { s = Math.max(0, s || 0); var p = Math.floor(s / 60), g = s - p * 60; return p + ":" + (g < 10 ? "0" : "") + (du === false ? Math.floor(g) : g.toFixed(1)); }
  function so(v, mac) { v = parseFloat(v); return isFinite(v) ? v : mac; }
  function kep(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function api(duong, opt) {
    opt = opt || {};
    var o = { method: opt.method || (opt.body ? "POST" : "GET"), credentials: "same-origin", headers: {} };
    if (opt.body) { o.body = JSON.stringify(opt.body); o.headers["content-type"] = "application/json"; }
    return fetch(API + duong, o).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: "Máy chủ trả lỗi " + r.status }; });
    }).catch(function () { return { ok: false, mat: true, error: "Không kết nối được TISA Agent. Xem TISA Agent còn chạy không rồi thử lại." }; });
  }
  var tbHen = 0;
  function bao(msg, loi) {
    var e = $("#thongBao"); e.textContent = msg; e.className = "tv-thong-bao" + (loi ? " loi" : ""); e.hidden = false;
    clearTimeout(tbHen); tbHen = setTimeout(function () { e.hidden = true; }, loi ? 6000 : 2600);
  }
  function mediaUrl(m) { return API + "/du-an/" + S.da.id + "/media/" + encodeURIComponent(m.file); }
  function media(id) { return (S.da && S.da.media || []).filter(function (m) { return m.id === id; })[0] || null; }
  function khoi(id) { return (S.da && S.da.khoi || []).filter(function (k) { return k.id === id; })[0] || null; }
  function tongDai() { var t = 0; (S.da ? S.da.khoi : []).forEach(function (k) { t = Math.max(t, k.bd + k.dai); }); return t; }
  function dangHien(k, t) { return t >= k.bd && t < k.bd + k.dai; }
  function veLai() { S.ve = true; }

  // ------------------------------------------------------------ lịch sử (hoàn tác / làm lại)
  function anh() { return JSON.stringify({ ten: S.da.ten, media: S.da.media, khoi: S.da.khoi, ti_le: S.da.ti_le || "9:16", mat: S.da.mat || null, ket: S.da.ket || null, mau: S.da.mau || null, dep: S.da.dep || null }); }
  function truocSua(chup) {
    S.lich.push(chup || anh()); if (S.lich.length > 150) S.lich.shift();
    S.lai = []; nutLichSu();
  }
  function apAnh(a) { var j = JSON.parse(a); S.da.ten = j.ten; S.da.media = j.media; S.da.khoi = j.khoi; if (j.ti_le) S.da.ti_le = j.ti_le; if ("mat" in j) S.da.mat = j.mat; if ("ket" in j) S.da.ket = j.ket; if ("mau" in j) S.da.mau = j.mau; if ("dep" in j) S.da.dep = j.dep; if (S.chon && !khoi(S.chon)) S.chon = ""; daDoi(true); $("#tenDuAn").value = S.da.ten || ""; }
  function hoanTac() { if (!S.lich.length) return; S.lai.push(anh()); apAnh(S.lich.pop()); nutLichSu(); }
  function lamLai() { if (!S.lai.length) return; S.lich.push(anh()); apAnh(S.lai.pop()); nutLichSu(); }
  function nutLichSu() { $("#btnHoanTac").disabled = !S.lich.length; $("#btnLamLai").disabled = !S.lai.length; }

  // Gọi sau mỗi thay đổi dữ liệu: vẽ lại timeline + thuộc tính, hẹn lưu.
  function daDoi(veTT) {
    S.ban++; veLai(); dongBoPhanTu(); veTimeline(); if (veTT !== false) veThuocTinh(); hienTrong(); luuSau();
  }

  // ------------------------------------------------------------ lưu
  function trangThaiLuu(s) { $("#ttLuu").textContent = s; }
  function luuSau() { S.daLuu = false; trangThaiLuu("Chưa lưu"); clearTimeout(S.hen); S.hen = setTimeout(luu, 1200); }
  function goiLuu() { return { du_an: { ten: S.da.ten, media: S.da.media, khoi: S.da.khoi, ti_le: S.da.ti_le || "9:16", mat: S.da.mat || null, ket: S.da.ket || null, mau: S.da.mau || null, dep: S.da.dep || null, thiet_lap: S.da.thiet_lap || {} } }; }

  // ------------------------------------------------------------ tỷ lệ khung, cỡ khung xem
  function apTiLe() {
    var tl = S.da && TI_LE[S.da.ti_le] ? S.da.ti_le : "9:16"; tlDangDung = tl;
    W = TI_LE[tl][0]; H = TI_LE[tl][1];
    var o = $("#chonTiLe"); if (o) o.value = tl;
    var nhan = $("#tiLeNhan"); if (nhan) nhan.textContent = tl;
    var chk = $("#chkAnToan"); if ($("#anToan")) $("#anToan").hidden = tl !== "9:16" || !(chk && chk.checked);
    khungCo(); if (cv) coCanvas(); veLai();
  }
  function khungCo() {
    var bo = $("#xemBo"), k = $("#khung"); if (!bo || !k) return;
    var aw = bo.clientWidth - 28, ah = bo.clientHeight - 28; if (aw < 40 || ah < 40) return;
    var sc = Math.min(aw / W, ah / H), w = Math.floor(W * sc) + "px", h = Math.floor(H * sc) + "px";
    if (k.style.width !== w) k.style.width = w;
    if (k.style.height !== h) k.style.height = h;
  }
  function tiLeGoc() {
    var v = (S.da.khoi || []).filter(function (k) { return k.lan === "video"; }).sort(function (a, b) { return a.bd - b.bd; })
      .map(function (k) { return media(k.media); }).filter(function (m) { return m && m.w && m.h; })[0];
    if (!v) return "";
    var r = v.w / v.h, tot = "9:16", sai = 9;
    Object.keys(TI_LE).forEach(function (k) { var d = Math.abs(Math.log(r / (TI_LE[k][0] / TI_LE[k][1]))); if (d < sai) { sai = d; tot = k; } });
    return tot;
  }
  function doiTiLe(tl) {
    if (!S.da) return;
    if (tl === "goc") { tl = tiLeGoc(); if (!tl) { apTiLe(); return bao("Chưa có video trên làn Video để lấy tỷ lệ gốc.", true); } }
    if (!TI_LE[tl] || tl === (S.da.ti_le || "9:16")) { apTiLe(); return; }
    truocSua(anh()); S.da.ti_le = tl; apTiLe(); daDoi();
    bao("Khung " + tl + ". Kéo video trên khung xem để chọn phần hiển thị.");
  }
  var BO_CUC = [["", "Phủ kín", "B-roll phủ toàn khung"], ["tron_trai", "Tròn trái", "Người nói trong khung tròn góc dưới trái"], ["tron_phai", "Tròn phải", "Người nói trong khung tròn góc dưới phải"],
    ["tron_giua", "Tròn giữa", "Người nói trong khung tròn giữa dưới"], ["bo_trai", "Khung trái", "Người nói trong khung bo góc dưới trái"], ["bo_phai", "Khung phải", "Người nói trong khung bo góc dưới phải"],
    ["chia_tren", "B-roll trên", "Chia đôi: B-roll nửa trên, người nói nửa dưới"], ["chia_duoi", "B-roll dưới", "Chia đôi: người nói nửa trên, B-roll nửa dưới"]];
  function chan(v) { return Math.max(2, Math.round(v / 2) * 2); }
  function matDa() { return (S.da && S.da.mat) || { x: 0.5, y: 0.33, w: 0.3, h: 0.2 }; }
  function khungPip(bo) {
    var m = matDa(), ngan = Math.min(W, H), doc = H > W, le = chan(0.05 * ngan), dayDuoi = doc ? Math.floor(0.2 * H) : le;
    var fx = m.x * W, fy = m.y * H, fw = m.w * W, fh = m.h * H;
    function catQuanh(cw, ch, lech) { cw = Math.min(cw, W); ch = Math.min(ch, H); var x0 = Math.max(0, Math.min(W - cw, fx - cw / 2)), y0 = Math.max(0, Math.min(H - ch, fy + lech - ch / 2)); return [chan(x0), chan(y0), chan(cw), chan(ch)]; }
    if (bo === "chia_tren" || bo === "chia_duoi") {
      var nua = chan(H / 2), tren = bo === "chia_tren", ch = Math.max(fh * 3.2, H * 0.32), cw = ch * W / nua;
      if (cw > W) { cw = W; ch = W * nua / W; }
      return { br: [0, tren ? 0 : H - nua, W, nua], dat: [0, tren ? nua : 0, W, H - nua], hinh: "vuong", cat: catQuanh(cw, ch, fh * 0.35) };
    }
    if (bo.indexOf("bo_") === 0) {
      var dw = doc ? chan(0.36 * W) : chan(0.42 * H * 0.8), dh = chan(dw * 1.25), x = bo === "bo_trai" ? le : W - dw - le, sw = Math.max(fw * 2.4, ngan * 0.3);
      return { br: [0, 0, W, H], dat: [chan(x), chan(H - dh - dayDuoi), dw, dh], hinh: "bo", cat: catQuanh(sw, sw * dh / dw, fh * 0.45) };
    }
    var d = chan(0.38 * ngan), x2 = bo === "tron_trai" ? le : (bo === "tron_phai" ? W - d - le : (W - d) / 2), sw2 = Math.max(fw * 2.2, ngan * 0.25);
    return { br: [0, 0, W, H], dat: [chan(x2), chan(H - d - dayDuoi), d, d], hinh: "tron", cat: catQuanh(sw2, sw2, fh * 0.3) };
  }
  // Vùng mặt: tìm tự động (OpenCV trên máy) từ video chính, đổi sang toạ độ khung xuất
  function matTuNguon(b, k, m) {
    var vw = m.w || W, vh = m.h || H, vua = k.khung === "vua", sc = vua ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh);
    var ox = (vw * sc - W) * (vua ? 0.5 : (1 + (k.px || 0)) / 2), oy = (vh * sc - H) * (vua ? 0.5 : (1 + (k.py || 0)) / 2);
    return { x: kep((b.x * vw * sc - ox) / W, 0, 1), y: kep((b.y * vh * sc - oy) / H, 0, 1), w: kep(b.w * vw * sc / W, 0.03, 1), h: kep(b.h * vh * sc / H, 0.03, 1), tu_dong: true };
  }
  function timMat(imLang) {
    if (!S.da) return Promise.resolve(null);
    var k = S.da.khoi.filter(function (x) { return x.lan === "video" && media(x.media) && media(x.media).loai === "video"; }).sort(function (a, b) { return b.dai - a.dai; })[0];
    if (!k) { if (!imLang) bao("Chưa có video người nói trên làn Video.", true); return Promise.resolve(null); }
    var m = media(k.media);
    return api("/du-an/" + S.da.id + "/tim-mat", { body: { media: m.id, bd: k.cat || 0, kt: (k.cat || 0) + k.dai * (k.toc || 1) } }).then(function (r) {
      if (!r.ok) { if (!imLang) { if (r.thieu) kiemCongCu().then(function () { hopCongCu("tìm vùng mặt người nói"); }); else bao(r.error || "Không tìm được mặt", true); } return null; }
      if (!r.mat) { if (!imLang) bao("Không thấy mặt rõ trong video. Kéo vùng mặt trên khung xem để đặt tay.", true); return null; }
      S.da.mat = matTuNguon(r.mat, k, m); daDoi(); veLai();
      if (!imLang) bao("Đã tìm vùng mặt. Chữ, graphic sẽ tránh vùng này; khung tròn người nói lấy đúng mặt.");
      return S.da.mat;
    });
  }
  // Chữ, graphic, phụ đề: không che mặt người nói (dời xuống dưới cằm, hết chỗ thì lên trên đầu)
  function caoUocTinh(k) { if (k.gr) return k.gr.full ? 0 : 0.2; if (k.cn) return 0.16; if (k.pd) return 0.09; return Math.min(0.3, ((k.co || 60) * 1.4) / H); }
  function tranhMat(k) {
    if (!S.da || !S.da.mat || LOAI[k.lan] !== "chu") return false;
    var h = caoUocTinh(k); if (!h) return false;
    if (k.x != null && Math.abs(k.x - S.da.mat.x) - (k.rong || 0.86) / 2 > S.da.mat.w / 2) return false;     // đặt bên cạnh mặt: không cần dời
    var m = S.da.mat, tren = m.y - m.h / 2 - 0.02, duoi = m.y + m.h / 2 + 0.04, y = k.y == null ? 0.5 : k.y;
    if (y + h / 2 <= tren || y - h / 2 >= duoi) return false;
    var moi = duoi + h / 2; if (moi + h / 2 > 0.9) moi = Math.max(0.1, tren - h / 2);
    k.y = r3(moi); return true;
  }
  function tranhMatTatCa(chiAi) {
    var n = 0; if (!S.da || !S.da.mat) return 0;
    S.da.khoi.forEach(function (k) { if ((!chiAi || k.nguon === "ai" || k.pd) && tranhMat(k)) n++; });
    return n;
  }
  // Tâm zoom mượt: giữa mặt người nói (đã tìm vùng mặt), không có thì hơi cao hơn giữa khung
  // Chuyển cảnh vào đầu khối (máy chủ xuất y hệt: tisa_video.py CHUYEN_CANH)
  var CHUYEN_V = [["", "Cắt thẳng"], ["giat", "Phóng giật"], ["flash", "Chớp trắng"], ["den", "Nháy đen"], ["glitch", "Nhiễu màu"], ["rung", "Rung máy"], ["zoom", "Phóng nhẹ"], ["mo", "Mờ dần"]];
  var CHUYEN_P = CHUYEN_V.concat([["trai", "Trượt từ phải"], ["len", "Trượt từ dưới"]]);
  function chuyenTai(k, t) {      // {s: hệ số phóng, x, y: dịch %, op: độ rõ, loc: css filter}
    var r = { s: 1, x: 0, y: 0, op: 1, loc: "" }, kv = k && k.vao, p = t - (k ? k.bd : 0);
    if (!kv || p < 0 || p > 0.6 || (LOAI[k.lan] === "video" && k.bd < 0.05)) return r;
    if (kv === "giat") r.s = 1 + 0.13 * Math.pow(Math.max(0, 1 - p / 0.28), 2);
    else if (kv === "rung") { var a = Math.max(0, 1 - p / 0.4); r.s = 1.08; r.x = 1.7 * Math.sin(p * 55) * a; r.y = 0.75 * Math.cos(p * 47) * a; }
    else if (kv === "zoom" || kv === "truot") r.s = 1 + 0.14 * Math.max(0, 1 - p / 0.45);
    else if (kv === "mo") r.op = kep(p / 0.22, 0, 1);
    else if (kv === "glitch" && p < 0.14) { r.x = (Math.floor(p * 60) % 2 ? 2 : -2); r.loc = "hue-rotate(" + (Math.floor(p * 50) % 2 ? 70 : -70) + "deg) saturate(1.8)"; }
    else if (kv === "trai") r.x = 100 * Math.pow(Math.max(0, 1 - p / 0.35), 2);
    else if (kv === "len") r.y = 100 * Math.pow(Math.max(0, 1 - p / 0.35), 2);
    return r;
  }
  // Đặt chuyển cảnh cho các chỗ cắt và lúc B-roll vào. muc: it | vua | nhieu | hoặc một kiểu cố định (giat, flash…)
  function apChuyenTuDong(muc, apBroll) {
    var vs = S.da.khoi.filter(function (k) { return LOAI[k.lan] === "video"; }).sort(function (a, b) { return a.bd - b.bd; });
    var tron = { it: ["giat", "giat", "mo"], vua: ["giat", "giat", "flash", "rung", "glitch", "zoom"], nhieu: ["giat", "flash", "rung", "glitch", "den", "zoom", "giat"] };
    var buoc = { it: 4, vua: 2, nhieu: 1 }[muc] || 1, ds = tron[muc] || [muc], truoc = "", dem = 0;
    vs.forEach(function (k, i) {
      if (i === 0 || k.bd < 0.05) return;
      if (i % buoc) { if (tron[muc]) delete k.vao; return; }
      var hop = ds.filter(function (x) { return x !== truoc || ds.length === 1; });
      k.vao = truoc = hop[Math.floor(Math.random() * hop.length)]; dem++;
    });
    if (apBroll !== false) {
      var br = ["trai", "len", "zoom", "mo", "flash", "glitch"], tb = "";
      S.da.khoi.forEach(function (k) { if (LOAI[k.lan] !== "phu" || k.bo_cuc) return; var h = br.filter(function (x) { return x !== tb; }); k.vao = tb = tron[muc] ? h[Math.floor(Math.random() * h.length)] : (CHUYEN_P.some(function (x) { return x[0] === muc; }) ? muc : "mo"); dem++; });
    }
    return dem;
  }
  function hopChuyen() {
    S.hopTen = "chuyen";
    if (!S.da) return;
    var n = S.da.khoi.filter(function (k) { return LOAI[k.lan] === "video"; }).length;
    moHop("<h3>✨ Hiệu ứng chuyển cảnh</h3><p>Đặt hiệu ứng ở chỗ cắt giữa các đoạn video (" + Math.max(0, n - 1) + " chỗ) và lúc B-roll xuất hiện. Muốn đổi riêng một chỗ: bấm khối đó, chọn <b>Chuyển cảnh vào</b> ở khung Thuộc tính.</p>" +
      "<div class=\"cc-luoi\">" + [["vua", "🎛 Trộn vừa", "Mỗi 2 chỗ cắt một hiệu ứng, đổi kiểu liên tục"], ["nhieu", "⚡ Trộn dày", "Chỗ cắt nào cũng có, nhịp nhanh kiểu TikTok"], ["it", "🌿 Nhẹ nhàng", "Thưa, chủ yếu phóng giật nhẹ"]].concat(CHUYEN_V.slice(1).map(function (x) { return [x[0], x[1], "Dùng một kiểu cho mọi chỗ cắt"]; })).map(function (x) {
        return "<button class=\"cc-o\" data-cc=\"" + x[0] + "\"><b>" + x[1] + "</b><small>" + x[2] + "</small></button>"; }).join("") + "</div>" +
      "<label class=\"tl-chk\"><input type=\"checkbox\" id=\"ccBr\" checked><span>Áp cả cho B-roll (trượt vào, chớp, nhiễu…)</span></label>" +
      "<div class=\"hang\"><button class=\"tv-nut nho nguy\" id=\"ccBo\">Bỏ hết chuyển cảnh</button><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-dong>Đóng</button></div>");
    $("#hop").querySelectorAll("[data-cc]").forEach(function (b) { b.onclick = function () { truocSua(); var d = apChuyenTuDong(b.dataset.cc, $("#ccBr").checked); daDoi(); dongHop(); bao("Đã đặt " + d + " hiệu ứng chuyển cảnh. Bấm ▶ xem lại."); }; });
    $("#ccBo").onclick = function () { truocSua(); S.da.khoi.forEach(function (k) { if (LOAI[k.lan] === "video" || LOAI[k.lan] === "phu") delete k.vao; }); daDoi(); dongHop(); bao("Đã bỏ hết chuyển cảnh."); };
  }
  // V4.14: chuyển cảnh theo NHỊP Ý của kế hoạch AI (như editor thật). Chỗ cắt nhảy trong cùng một nhịp: không chớp nhiễu,
  // chỉ đổi cỡ khung xen kẽ (punch-in) cho liền mạch; hiệu ứng chuyển chỉ đặt ở chỗ sang nhịp mới, chọn theo năng lượng.
  function apChuyenTheoNhip(nhip, dd) {
    var vs = S.da.khoi.filter(function (k) { return k.lan === "video" && !k.hook; }).sort(function (a, b) { return a.bd - b.bd; });
    var BO = { cao: ["giat", "flash", "zoom", "rung"], vua: ["giat", "zoom", "mo", "giat"], thap: ["mo", "zoom"] }, truoc = "", dem = 0, iN = -1, le = 0;
    if (dd === "nhieu") BO.cao = BO.cao.concat(["glitch", "den"]);
    if (dd === "it") { BO.cao = ["giat", "zoom"]; BO.vua = ["giat", "mo"]; }
    vs.forEach(function (k, i) {
      delete k.vao;
      if (i === 0 || k.bd < 0.05) return;
      var j = -1; nhip.forEach(function (n, x) { if (k.bd >= n.bd - 0.35) j = x; });
      var nl = (nhip[j] || {}).nang_luong || "vua";
      if (j !== iN) {          // chỗ sang nhịp mới
        iN = j; le = 0;
        var hop = BO[nl].filter(function (x) { return x !== truoc; });
        k.vao = truoc = hop[Math.floor(Math.random() * hop.length)]; dem++;
        return;
      }
      le++;                    // cắt nhảy trong nhịp: đổi cỡ khung (khối đã có zoom nhấn thì giữ nguyên)
      if ((!k.zoom || k.zoom <= 1.001) && !k.zm && nl !== "thap" && le % 2 === 1) k.zoom = nl === "cao" ? 1.12 : 1.07;
    });
    var br = ["trai", "len", "zoom", "mo"], tb = "";
    S.da.khoi.forEach(function (k) { if (LOAI[k.lan] !== "phu" || k.bo_cuc) return; var h = br.filter(function (x) { return x !== tb; }); k.vao = tb = h[Math.floor(Math.random() * h.length)]; dem++; });
    return dem;
  }
  // V4.14: vị trí graphic theo vùng mặt: trên đầu nếu còn chỗ, không thì vùng ngực; luôn né dải phụ đề (y 0.72)
  function viTriGraphic() {
    var m = S.da && S.da.mat, pdY = 0.72;
    S.da.khoi.some(function (k) { if (k.pd) { pdY = k.y || 0.72; return true; } return false; });
    var duoiPd = pdY - 0.06;     // mép trên phụ đề
    if (W > H) {                 // khung ngang: người nói ở giữa, graphic thu nhỏ đặt hai bên (luân phiên trái/phải), chữ hiệu ứng trên đầu
      var cx = m ? m.x : 0.5, ben = cx >= 0.5 ? [0.22, 0.2] : [0.78, 0.8];
      return { gr: 0.47, cn: 0.17, ten: 0.8, ngang: true, x: m ? [ben[0]] : [0.22, 0.78], rong: 0.38 };
    }
    if (!m) return { gr: r3(Math.min(0.56, duoiPd - 0.11)), cn: r3(Math.min(0.56, duoiPd - 0.09)), ten: r3(Math.min(0.6, duoiPd - 0.06)) };
    var tren = m.y - m.h / 2, duoi = m.y + m.h / 2;
    if (tren - 0.04 >= 0.32) return { gr: 0.2, cn: 0.2, ten: r3(Math.min(duoiPd - 0.06, duoi + 0.1)) };
    var gr = kep(duoi + 0.15, 0.48, duoiPd - 0.1);
    return { gr: r3(gr), cn: r3(kep(duoi + 0.12, 0.46, duoiPd - 0.08)), ten: r3(kep(duoi + 0.08, 0.44, duoiPd - 0.05)) };
  }
  // V4.14: sửa từ máy nghe sai trong phụ đề theo cặp {sai, dung} AI đưa (giữ mốc thời gian từng từ)
  function suaLoiNghe(ds) {
    if (!ds || !ds.length || !S.da) return 0;
    var pd = S.da.khoi.filter(function (k) { return k.pd && k.tu && k.tu.length; }).sort(function (a, b) { return a.bd - b.bd; }), n = 0;
    ds.forEach(function (c) {
      var sai = String(c.sai).split(/\s+/).map(chuanTu).filter(Boolean), dung = String(c.dung).trim().split(/\s+/).filter(Boolean);
      if (!sai.length || !dung.length) return;
      var seq = []; pd.forEach(function (k) { k.tu.forEach(function (w, i) { seq.push({ k: k, i: i, w: w }); }); });
      for (var i = seq.length - sai.length; i >= 0; i--) {        // từ cuối lên để cắt bớt từ không làm lệch chỉ số phía trước
        var ok = true; for (var j = 0; j < sai.length; j++) if (chuanTu(seq[i + j].w.w) !== sai[j]) { ok = false; break; }
        if (!ok) continue;
        var cuoi = seq[i + sai.length - 1], dau = (cuoi.w.w.match(/[.,!?…:;]+$/) || [""])[0];
        if (dung.length === sai.length) { for (j = 0; j < sai.length; j++) seq[i + j].w.w = dung[j] + (j === sai.length - 1 ? dau : ""); }
        else if (cuoi.k === seq[i].k) { var a0 = seq[i].w; a0.w = dung.join(" ") + dau; a0.b = cuoi.w.b; if (cuoi.w.n) a0.n = 1; seq[i].k.tu.splice(seq[i].i + 1, sai.length - 1); }
        else continue;           // khác số từ mà vắt qua 2 dòng: bỏ qua cho an toàn
        n++;
      }
    });
    pd.forEach(function (k) { k.chu = k.tu.map(function (w) { return w.w; }).join(" "); });
    return n;
  }
  function veChuyen(ctx, t) {      // chớp trắng / nháy đen / vệt nhiễu vẽ lên lớp phủ
    S.da.khoi.forEach(function (k) {
      var l = LOAI[k.lan]; if ((l !== "video" && l !== "phu") || !k.vao || (l === "video" && k.bd < 0.05)) return;
      var d = t - k.bd - 0.02;
      if (k.vao === "flash" && Math.abs(d) < 0.16) { ctx.save(); ctx.globalAlpha = 0.85 * (1 - Math.abs(d) / 0.16); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (k.vao === "den" && Math.abs(d) < 0.2) { ctx.save(); ctx.globalAlpha = 0.9 * (1 - Math.abs(d) / 0.2); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (k.vao === "glitch" && d >= -0.02 && d < 0.14) {
        ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.5;
        for (var i = 0; i < 7; i++) { var y = ((i * 397 + Math.floor(d * 90) * 131) % H), h = 12 + (i * 53) % 60; ctx.fillStyle = i % 2 ? "#ff1f6b" : "#1fe5ff"; ctx.fillRect(((i * 211) % 80) - 40, y, W, h); }
        ctx.restore();
      }
    });
  }
  // ---------------------------------------------------------------- Màu sắc và làm đẹp (xuất: tisa_video.loc_mau / ban_do_dep)
  var BO_LOC = [["", "Gốc", {}], ["trong_treo", "Trong trẻo", { sang: 6, tuong_phan: 10, bao_hoa: 12, nhiet: -6 }], ["am_ap", "Ấm áp", { nhiet: 28, bao_hoa: 8, sang: 3 }],
    ["tuoi_sang", "Tươi sáng", { sang: 10, bao_hoa: 25, tuong_phan: 6 }], ["da_dep", "Da đẹp", { sang: 6, nhiet: 10, tuong_phan: -6, bao_hoa: 6 }],
    ["dien_anh", "Điện ảnh", { tuong_phan: 18, bao_hoa: -18, nhiet: -10, toi_goc: 45 }], ["lanh", "Lạnh hiện đại", { nhiet: -30, tuong_phan: 6 }],
    ["ruc_ro", "Rực rỡ", { bao_hoa: 40, tuong_phan: 14 }], ["hoai_co", "Hoài cổ", { bao_hoa: -35, nhiet: 25, tuong_phan: -8, toi_goc: 30 }],
    ["dem_toi", "Đêm sâu", { sang: -10, tuong_phan: 22, nhiet: -18, toi_goc: 55 }], ["den_trang", "Đen trắng", { bao_hoa: -100, tuong_phan: 15 }]];
  var KHOA_MAU = [["sang", "Độ sáng", -100], ["tuong_phan", "Tương phản", -100], ["bao_hoa", "Bão hoà", -100], ["nhiet", "Nhiệt độ (lạnh ↔ ấm)", -100], ["sac", "Sắc (xanh lá ↔ hồng)", -100], ["toi_goc", "Tối góc", 0]];
  var MUC_DEP = [["tat", "Tắt", { min: 0, trang: 0, bop: 0 }], ["nhe", "Nhẹ", { min: 30, trang: 20, bop: 20 }], ["vua", "Vừa", { min: 55, trang: 40, bop: 40 }], ["manh", "Mạnh", { min: 85, trang: 60, bop: 70 }]];
  function giaTriMau(m) {
    var p = (BO_LOC.filter(function (x) { return x[0] === ((m && m.loc) || ""); })[0] || BO_LOC[0])[2], v = {};
    KHOA_MAU.forEach(function (x) { v[x[0]] = Math.max(x[2], Math.min(100, ((m && +m[x[0]]) || 0) + (p[x[0]] || 0))); });
    return v;
  }
  function maTranMau(m) {       // cùng hướng với bản xuất: eq (sáng/tương phản/bão hoà) + dịch U/V (nhiệt độ, sắc)
    var v = giaTriMau(m), b = v.sang / 100 * 0.25, c = 1 + v.tuong_phan / 100 * 0.5, s = 1 + v.bao_hoa / 100, t = v.nhiet / 100, g = v.sac / 100;
    var lr = 0.2126, lg = 0.7152, lb = 0.0722, nh = [1 + 0.13 * t + 0.05 * g, 1 + 0.01 * t - 0.08 * g, 1 - 0.13 * t + 0.05 * g], ra = [];
    var S3 = [[lr * (1 - s) + s, lg * (1 - s), lb * (1 - s)], [lr * (1 - s), lg * (1 - s) + s, lb * (1 - s)], [lr * (1 - s), lg * (1 - s), lb * (1 - s) + s]];
    for (var i = 0; i < 3; i++) ra.push(S3[i][0] * nh[i] * c, S3[i][1] * nh[i] * c, S3[i][2] * nh[i] * c, 0, (0.5 - 0.5 * c) + b);
    ra.push(0, 0, 0, 1, 0);
    return { mt: ra.map(function (x) { return x.toFixed(4); }).join(" "), toi: Math.max(0, v.toi_goc) / 100, co: !!(v.sang || v.tuong_phan || v.bao_hoa || v.nhiet || v.sac || v.toi_goc) };
  }
  function anhCv(w, h, ve) { var c = document.createElement("canvas"); c.width = w; c.height = h; ve(c.getContext("2d"), w, h); return c.toDataURL("image/png"); }
  function svgMau() { var s = $("#svgMau"); if (!s) { s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.id = "svgMau"; s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.style.position = "absolute"; document.body.appendChild(s); } return s; }
  function dungLocMau(id, mau, dep) {
    var q = maTranMau(mau), f = "", tr = "SourceGraphic", fx = matDa();
    if (dep && dep.bop) {        // bóp mặt: bản đồ dịch chuyển kéo hai má về giữa (như remap lúc xuất)
      var k = dep.bop / 100 * 0.13, cx = fx.x, cy = fx.y + fx.h * 0.18, rx = fx.w * 0.62, ry = fx.h * 0.62, SC = 0.12;
      var map = anhCv(96, 96, function (c, w, h) {
        var im = c.createImageData(w, h);
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var X = (x + 0.5) / w, Y = (y + 0.5) / h, wt = Math.exp(-2 * (Math.pow((X - cx) / rx, 2) + Math.pow((Y - cy) / ry, 2))), dx = (X - cx) * k * wt, o = (y * w + x) * 4;
          im.data[o] = Math.max(0, Math.min(255, Math.round(128 + 255 * dx / SC))); im.data[o + 1] = 128; im.data[o + 2] = 128; im.data[o + 3] = 255;
        }
        c.putImageData(im, 0, 0);
      });
      f += "<feImage href=\"" + map + "\" x=\"0\" y=\"0\" width=\"1\" height=\"1\" preserveAspectRatio=\"none\" result=\"bd\"/>" +
        "<feDisplacementMap in=\"SourceGraphic\" in2=\"bd\" scale=\"" + SC + "\" xChannelSelector=\"R\" yChannelSelector=\"G\" result=\"bop\"/>";
      tr = "bop";
    }
    if (dep && (dep.min || dep.trang)) {     // mịn da + sáng da trong vùng mặt
      var a = Math.max(dep.min || 0, dep.trang || 0) / 100, mcx = fx.x, mcy = fx.y + fx.h * 0.1, mrx = fx.w * 0.7, mry = fx.h * 0.85;
      var mn = anhCv(64, 64, function (c, w, h) {
        var im = c.createImageData(w, h);
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var X = (x + 0.5) / w, Y = (y + 0.5) / h, r = Math.sqrt(Math.pow((X - mcx) / mrx, 2) + Math.pow((Y - mcy) / mry, 2)), o = (y * w + x) * 4;
          im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.round(255 * a * Math.max(0, Math.min(1, 1.6 - 1.6 * r)));
        }
        c.putImageData(im, 0, 0);
      });
      var sb = 1 + 0.12 * (dep.trang || 0) / 100;
      f += "<feGaussianBlur in=\"" + tr + "\" stdDeviation=\"" + (0.0012 + 0.0028 * (dep.min || 0) / 100).toFixed(4) + "\" result=\"mo\"/>" +
        "<feComponentTransfer in=\"mo\" result=\"mo2\"><feFuncR type=\"linear\" slope=\"" + sb + "\"/><feFuncG type=\"linear\" slope=\"" + sb + "\"/><feFuncB type=\"linear\" slope=\"" + sb + "\"/></feComponentTransfer>" +
        "<feImage href=\"" + mn + "\" x=\"0\" y=\"0\" width=\"1\" height=\"1\" preserveAspectRatio=\"none\" result=\"mn\"/>" +
        "<feComposite in=\"mo2\" in2=\"mn\" operator=\"in\" result=\"da\"/><feMerge result=\"dep\"><feMergeNode in=\"" + tr + "\"/><feMergeNode in=\"da\"/></feMerge>";
      tr = "dep";
    }
    if (q.co) { f += "<feColorMatrix in=\"" + tr + "\" type=\"matrix\" values=\"" + q.mt + "\" result=\"mau\"/>"; tr = "mau"; }
    if (q.toi > 0.03) {
      var vg = anhCv(64, 64, function (c, w, h) { var g = c.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.75); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgb(" + Math.round(255 * (1 - 0.75 * q.toi)) + "," + Math.round(255 * (1 - 0.75 * q.toi)) + "," + Math.round(255 * (1 - 0.75 * q.toi)) + ")"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      f += "<feImage href=\"" + vg + "\" x=\"0\" y=\"0\" width=\"1\" height=\"1\" preserveAspectRatio=\"none\" result=\"vg\"/><feBlend in=\"" + tr + "\" in2=\"vg\" mode=\"multiply\"/>";
    }
    if (!f) return "";
    var s = svgMau(), cu = document.getElementById(id); if (cu) cu.remove();
    var el = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    el.id = id; el.setAttribute("x", "0"); el.setAttribute("y", "0"); el.setAttribute("width", "1"); el.setAttribute("height", "1");
    el.setAttribute("primitiveUnits", "objectBoundingBox"); el.setAttribute("color-interpolation-filters", "sRGB"); el.innerHTML = f;
    s.appendChild(el);
    return "url(#" + id + ")";
  }
  var LOC_MAU = { khoa: "", chinh: "", phu: "" };
  function locMau(laBroll) {
    if (!S.da || S.soSanhMau) return "";
    var m = S.da.mau || null, d = S.da.dep || null, k = JSON.stringify([m, d, matDa()]);
    if (k !== LOC_MAU.khoa) {
      LOC_MAU.khoa = k; LOC_MAU.n = (LOC_MAU.n || 0) + 1;
      LOC_MAU.chinh = dungLocMau("tvMauA" + LOC_MAU.n, m, d);
      LOC_MAU.phu = m && m.broll ? dungLocMau("tvMauB" + LOC_MAU.n, m, null) : "";
      ["tvMauA", "tvMauB"].forEach(function (p) { var o = document.getElementById(p + (LOC_MAU.n - 1)); if (o) o.remove(); });
    }
    return laBroll ? LOC_MAU.phu : LOC_MAU.chinh;
  }
  function chuanMau(m) { if (!m) return null; var co = m.loc || KHOA_MAU.some(function (x) { return +m[x[0]]; }); return co ? m : null; }
  function chuanDep(d) { return d && (d.min || d.trang || d.bop) ? d : null; }
  function phanTichKhung() {    // lấy mẫu khung hình đang hiện: sáng trung bình, độ tương phản, bão hoà, cân bằng đỏ/xanh
    var e = Object.keys(PT).map(function (k) { return PT[k]; }).filter(function (x) { return x.tagName === "VIDEO" && x.style.display !== "none" && x.readyState >= 2; })[0];
    if (!e) return null;
    var c = document.createElement("canvas"); c.width = 48; c.height = 64; var x = c.getContext("2d");
    try { x.drawImage(e, 0, 0, 48, 64); var d = x.getImageData(0, 0, 48, 64).data; } catch (er) { return null; }
    var n = 0, L = 0, L2 = 0, Sa = 0, R = 0, B = 0;
    for (var i = 0; i < d.length; i += 4) { var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, l = 0.2126 * r + 0.7152 * g + 0.0722 * b, mx = Math.max(r, g, b), mi = Math.min(r, g, b); n++; L += l; L2 += l * l; Sa += mx ? (mx - mi) / mx : 0; R += r; B += b; }
    L /= n; return { sang: L, tp: Math.sqrt(Math.max(0, L2 / n - L * L)), bh: Sa / n, lech: (R - B) / n };
  }
  function mauTuDong(im) {
    var p = phanTichKhung();
    if (!p) { if (!im) bao("Chưa đọc được khung hình. Bấm ▶ cho video chạy một chút rồi thử lại.", true); return false; }
    var gh = function (v, a) { return Math.round(Math.max(-a, Math.min(a, v))); };
    var m = Object.assign({}, S.da.mau || {});
    m.sang = gh((0.5 - p.sang) * 110, 30); m.tuong_phan = gh((0.21 - p.tp) * 160, 25); m.bao_hoa = gh((0.32 - p.bh) * 90, 30); m.nhiet = gh(-p.lech * 120 + 6, 25); m.sac = m.sac || 0;
    S.da.mau = chuanMau(m); daDoi();
    if (!im) bao("Đã tự chỉnh màu theo khung hình: sáng " + (m.sang > 0 ? "+" : "") + m.sang + ", tương phản " + (m.tuong_phan > 0 ? "+" : "") + m.tuong_phan + ", nhiệt độ " + (m.nhiet > 0 ? "+" : "") + m.nhiet + ".");
    return true;
  }
  function hopMau() {
    S.hopTen = "mau";
    if (!S.da) return;
    var m0 = JSON.stringify([S.da.mau || null, S.da.dep || null]);
    function o() { return S.da.mau || {}; } function dp() { return S.da.dep || {}; }
    function thanh(nhom, k, ten, nho) { var v = (nhom === "dep" ? dp() : o())[k] || 0; return "<label class=\"mu-tt\"><span>" + ten + "<b data-so=\"" + nhom + ":" + k + "\">" + v + "</b></span><input type=\"range\" min=\"" + nho + "\" max=\"100\" value=\"" + v + "\" data-mu=\"" + nhom + ":" + k + "\"></label>"; }
    function ve() {
      var loc = o().loc || "", dd = dp(), muc = (MUC_DEP.filter(function (x) { return x[2].min === (dd.min || 0) && x[2].trang === (dd.trang || 0) && x[2].bop === (dd.bop || 0); })[0] || [""])[0];
      $("#hop").innerHTML = "<h3>🎨 Màu sắc và làm đẹp</h3><p>Xem thay đổi ngay trên khung hình bên trái. Bản xuất dùng đúng các thông số này.</p>" +
        "<h4 class=\"mu-h\">Bộ lọc màu</h4><div class=\"mu-loc\">" + BO_LOC.map(function (x) { return "<button class=\"mu-o" + (x[0] === loc ? " on" : "") + "\" data-muloc=\"" + x[0] + "\"><i" + (x[0] ? " style=\"filter:url(#svgMauMau" + x[0] + ")\"" : "") + "></i><span>" + x[1] + "</span></button>"; }).join("") + "</div>" +
        "<div class=\"hang trai\"><button class=\"tv-nut nho\" id=\"muTu\">🪄 Tự động chỉnh màu</button><button class=\"tv-nut nho nhe\" id=\"muSoSanh\" title=\"Giữ chuột để xem bản gốc\">👁 Giữ để so với gốc</button></div>" +
        "<details class=\"mu-chi\"" + (S.muMo ? " open" : "") + "><summary>Chỉnh tay</summary>" + KHOA_MAU.map(function (x) { return thanh("mau", x[0], x[1], x[2]); }).join("") +
        "<label class=\"tl-chk\"><input type=\"checkbox\" id=\"muBr\"" + (o().broll ? " checked" : "") + "><span>Áp màu cho cả B-roll</span></label></details>" +
        "<h4 class=\"mu-h\">Làm đẹp người nói</h4><div class=\"mu-muc\">" + MUC_DEP.map(function (x) { return "<button class=\"tv-nut nho" + (x[0] === muc ? " chinh" : " nhe") + "\" data-dep=\"" + x[0] + "\">" + x[1] + "</button>"; }).join("") + "</div>" +
        thanh("dep", "min", "Mịn da", 0) + thanh("dep", "trang", "Sáng da", 0) + thanh("dep", "bop", "Bóp mặt (thon gọn)", 0) +
        "<p class=\"tt-meo\">Làm đẹp áp trong vùng mặt" + (S.da.mat && S.da.mat.tu_dong ? " (đã tìm tự động)" : " mặc định") + ". <button class=\"tv-nut nho\" data-lam=\"tim_mat_mu\">🔍 Tìm mặt</button></p>" +
        "<div class=\"hang\"><button class=\"tv-nut nho nguy\" id=\"muBo\">Bỏ hết</button><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"muHuy\">Huỷ</button><button class=\"tv-nut chinh\" id=\"muXong\">Xong</button></div>";
      BO_LOC.forEach(function (x) { if (x[0] && !document.getElementById("svgMauMau" + x[0])) dungLocMau("svgMauMau" + x[0], { loc: x[0] }, null); });
      gan();
    }
    function doi(f) { f(); S.da.mau = chuanMau(S.da.mau); S.da.dep = chuanDep(S.da.dep); daDoi(); capNhatPhat(); }
    function gan() {
      var h = $("#hop");
      h.querySelectorAll("[data-muloc]").forEach(function (b) { b.onclick = function () { doi(function () { S.da.mau = Object.assign({}, o(), { loc: b.dataset.muloc }); }); ve(); }; });
      h.querySelectorAll("[data-dep]").forEach(function (b) { b.onclick = function () { var x = MUC_DEP.filter(function (y) { return y[0] === b.dataset.dep; })[0]; doi(function () { S.da.dep = Object.assign({}, x[2]); }); ve(); }; });
      h.querySelectorAll("[data-mu]").forEach(function (r) {
        r.oninput = function () {
          var p = r.dataset.mu.split(":"), v = +r.value; h.querySelector("[data-so=\"" + r.dataset.mu + "\"]").textContent = v;
          doi(function () { if (p[0] === "dep") { S.da.dep = Object.assign({}, dp()); S.da.dep[p[1]] = v; } else { S.da.mau = Object.assign({}, o()); S.da.mau[p[1]] = v; } });
        };
      });
      h.querySelector(".mu-chi").ontoggle = function () { S.muMo = this.open; };
      $("#muBr").onchange = function () { var c = this.checked; doi(function () { S.da.mau = Object.assign({}, o()); if (c) S.da.mau.broll = true; else delete S.da.mau.broll; }); };
      $("#muTu").onclick = function () { if (mauTuDong()) ve(); };
      var ss = $("#muSoSanh"), bat = function (v) { return function (ev) { ev.preventDefault(); S.soSanhMau = v; capNhatPhat(); }; };
      ss.onmousedown = ss.ontouchstart = bat(true); ss.onmouseup = ss.onmouseleave = ss.ontouchend = bat(false);
      h.querySelector("[data-lam=tim_mat_mu]").onclick = function () { timMat().then(function () { LOC_MAU.khoa = ""; capNhatPhat(); ve(); }).catch(function (e) { bao(e.message || "Không tìm được mặt.", true); }); };
      $("#muBo").onclick = function () { doi(function () { S.da.mau = null; S.da.dep = null; }); ve(); };
      $("#muHuy").onclick = function () { var j = JSON.parse(m0); S.da.mau = j[0]; S.da.dep = j[1]; daDoi(); dongHop(); };
      $("#muXong").onclick = function () { dongHop(); if (JSON.stringify([S.da.mau || null, S.da.dep || null]) !== m0) bao("Đã lưu màu sắc và làm đẹp. Bản xuất sẽ dùng đúng như bạn thấy."); };
    }
    truocSua();
    moHop(""); $("#hop").classList.add("ben"); $("#nenHop").classList.add("ben");
    var dongCu = S.hop; S.hop = function () { $("#hop").classList.remove("ben"); $("#nenHop").classList.remove("ben"); S.soSanhMau = false; capNhatPhat(); if (dongCu) dongCu(); };
    ve();
  }
  function goc_zoom() { var m = S.da && S.da.mat; return m ? (m.x * 100).toFixed(1) + "% " + (m.y * 100).toFixed(1) + "%" : "50% 42%"; }
  function viTri(k) { return ((1 + (k.px || 0)) * 50).toFixed(1) + "% " + ((1 + (k.py || 0)) * 50).toFixed(1) + "%"; }
  function luu() {
    clearTimeout(S.hen);
    if (!S.da) return Promise.resolve();
    var ban = S.ban; trangThaiLuu("Đang lưu…");
    return api("/du-an/" + S.da.id, { body: goiLuu() }).then(function (r) {
      if (!r.ok) { trangThaiLuu("Chưa lưu được"); bao(r.error || "Lưu lỗi", true); return; }
      if (ban === S.ban) { S.daLuu = true; var d = new Date(); trangThaiLuu("Đã lưu " + d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2)); }
    });
  }
  window.addEventListener("pagehide", function () {
    if (S.da && !S.daLuu && navigator.sendBeacon) navigator.sendBeacon(API + "/du-an/" + S.da.id, new Blob([JSON.stringify(goiLuu())], { type: "application/json" }));
  });

  // Mở trong khung TISA Agent mà chuyển sang menu khác: dừng phát để không còn tiếng chạy ngầm, và lưu ngay phần đang sửa.
  window.addEventListener("tisa-khung-an", function () { dungPhat(); if (S.da && !S.daLuu) luu(); });

  // ------------------------------------------------------------ mở dự án
  function chuanHoa(d) {
    d.media = d.media || []; d.khoi = d.khoi || [];
    d.khoi.forEach(function (k) {
      var l = LOAI[k.lan];
      if (l === "chu") {
        var b = KIEU[k.kieu] || KIEU.chu_trang;
        ["font", "dam", "co", "mau"].forEach(function (x) { if (!k[x]) k[x] = b[x]; });
        if (k.nen === undefined) k.nen = b.nen; if (k.vien === undefined) k.vien = b.vien; if (k.bong === undefined) k.bong = b.bong;
        if (k.x == null) k.x = 0.5; if (k.y == null) k.y = 0.3; k.can = k.can || "center"; k.hieu_ung = k.hieu_ung || "";
        k.nhan = k.nhan || ""; k.mau_nhan = k.mau_nhan || "#ffd43b";
      } else if (l === "hinh") {
        if (k.x == null) k.x = 0.5; if (k.y == null) k.y = 0.5; if (!k.rong) k.rong = 0.3; k.xoay = k.xoay || 0; k.hieu_ung = k.hieu_ung || "";
      } else {
        k.cat = k.cat || 0; k.toc = k.toc || 1; if (k.am == null) k.am = 1; if (l === "video") { k.khung = k.khung || "day"; k.zoom = k.zoom || 1; }
      }
    });
    return d;
  }
  function moDuAn(id) {
    return api("/du-an/" + encodeURIComponent(id)).then(function (r) {
      if (!r.ok) return false;
      dungPhat();
      S.da = chuanHoa(r.du_an); S.daXuat = r.da_xuat || []; S.loi = {}; S.lich = []; S.lai = []; S.chon = ""; S.t = 0; S.daLuu = true;
      nutLichSu(); $("#tenDuAn").value = S.da.ten || "";
      try { localStorage.setItem("tisa.video.da", S.da.id); } catch (e) {}
      history.replaceState(null, "", location.pathname + location.search + "#da=" + S.da.id);
      trangThaiLuu(""); xoaPhanTu(); daDoi(); clearTimeout(S.hen); S.daLuu = true; trangThaiLuu(""); vuaKhung(); veThuVien(); veTTDa(); veTTXuat();
      S.brCanh = []; S.brChuDe = ""; S.gopY = []; S.nhieu = {};      // đề xuất, góp ý là của dự án vừa rời
      if (S.da.cong_tac && S.da.cong_tac.trang_thai === "can_sua") bao("Video này được trả về cần sửa. Bấm 📤 Gửi duyệt lại để xem nhận xét của chủ.");
      S.da.media.forEach(function (m) { if (!m.dai && m.loai !== "anh") doDai(m); });
      return true;
    });
  }
  function taoDuAn(ten) {
    return api("/du-an", { body: { ten: ten || "Video mới" } }).then(function (r) {
      if (!r.ok) { bao(r.error || "Không tạo được dự án", true); return; }
      return moDuAn(r.du_an.id);
    });
  }

  // ------------------------------------------------------------ phần tử phát (video/ảnh/âm thanh)
  var PT = {};   // "v:<id tệp>" (làn Video, một trình phát cho mỗi tệp dù chia nhiều khối) | "a:<id khối>" (làn Âm thanh)
  function xoaPhanTu() { Object.keys(PT).forEach(function (id) { boPhanTu(id); }); }
  function boPhanTu(id) { var e = PT[id]; if (!e) return; try { e.pause && e.pause(); e.removeAttribute("src"); e.load && e.load(); } catch (x) {} e.remove(); delete PT[id]; }
  function dongBoPhanTu() {
    if (!S.da) return;
    var con = {};
    S.da.khoi.forEach(function (k) {
      var l = LOAI[k.lan]; if (l !== "video" && l !== "am" && l !== "phu") return;
      var m = media(k.media); if (!m) return;
      var can = l === "am" ? "audio" : (m.loai === "anh" ? "img" : "video"), url = mediaUrl(m);
      var khoas = l === "am" ? ["a:" + k.id] : l === "phu" ? ["p:" + k.id] : can === "img" ? ["v:" + m.id + ":0"] : ["v:" + m.id + ":0", "v:" + m.id + ":1"];
      khoas.forEach(function (khoa, i) {
        con[khoa] = 1;
        var e = PT[khoa];
        if (e && (e.tagName.toLowerCase() !== can || e.dataset.url !== url)) { boPhanTu(khoa); e = null; }
        if (!e) {
          e = document.createElement(can); e.dataset.url = url;
          if (can !== "img") { e.preload = i ? "metadata" : "auto"; e.playsInline = true; e.setAttribute("playsinline", ""); }
          e.src = url;
          if (khoa.charAt(0) === "p") e.classList.add("phu");
          if (can === "audio") document.body.appendChild(e).hidden = true; else $("#lopVideo").appendChild(e);
          PT[khoa] = e;
        }
      });
    });
    Object.keys(PT).forEach(function (id) { if (!con[id]) boPhanTu(id); });
  }

  // Làn Video chia thành đoạn liền nhau; chỗ chồng nhau thì khối bắt đầu SAU nằm trên (giống tisa_video.doan_video).
  function doanVideo() {
    var ds = S.da.khoi.filter(function (k) { return k.lan === "video"; }), tong = tongDai();
    var moc = [0, tong]; ds.forEach(function (k) { moc.push(Math.min(tong, k.bd), Math.min(tong, k.bd + k.dai)); });
    moc = moc.filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    var ra = [];
    for (var i = 0; i + 1 < moc.length; i++) {
      var a = moc[i], b = moc[i + 1]; if (b - a < 1e-3) continue;
      var g = (a + b) / 2, k = null;
      ds.forEach(function (x) { if (x.bd <= g && g < x.bd + x.dai && (!k || x.bd >= k.bd)) k = x; });
      if (ra.length && ra[ra.length - 1].k === k) ra[ra.length - 1].t1 = b; else ra.push({ t0: a, t1: b, k: k });
    }
    // Hai đoạn liền nhau cùng một tệp (sau khi tách, cắt) dùng hai trình phát luân phiên: trình phát của đoạn sau
    // được tua sẵn tới điểm cắt nên chuyển cảnh không khựng.
    ra.forEach(function (d, i) { var tr = ra[i - 1]; d.khe = tr && tr.k && d.k && tr.k.media === d.k.media ? 1 - tr.khe : 0; });
    return ra;
  }
  var doanCache = { ban: -1, ds: [] };
  function doanNay() { if (doanCache.ban !== S.ban) { doanCache = { ban: S.ban, ds: doanVideo() }; } return doanCache.ds; }

  function dongBoMot(e, k, t, phat, nguong) {
    var tg = k.cat + (t - k.bd) * k.toc;
    try {
      var vol = kep(k.am * ketAm(t), 0, 1); if (Math.abs(e.volume - vol) > 0.01) e.volume = vol; if (e.muted !== (k.am <= 0)) e.muted = k.am <= 0;
      if (phat) {
        if (e.playbackRate !== k.toc) e.playbackRate = k.toc;
        if (!e.seeking && Math.abs(e.currentTime - tg) > (nguong || 0.35)) e.currentTime = tg;
        if (e.paused) { var p = e.play(); if (p && p.catch) p.catch(function () {}); }
      } else {
        if (!e.paused) e.pause();
        if (Math.abs(e.currentTime - tg) > 0.04) e.currentTime = tg;
      }
    } catch (x) {}
  }
  // Khối làn Video đang hiện ở thời điểm t (và khối kế tiếp).
  function khoiVideoTai(t) {
    var ds = doanNay();
    for (var i = 0; i < ds.length; i++) if (t >= ds[i].t0 && t < ds[i].t1) return { k: ds[i].k, d: ds[i], sau: ds[i + 1] && ds[i + 1].k, dSau: ds[i + 1] };
    return { k: null, sau: null };
  }
  function ptDoan(d) { if (!d || !d.k) return null; var m = media(d.k.media); return m ? (PT["v:" + m.id + ":" + (m.loai === "anh" ? 0 : d.khe)] || null) : null; }
  function capNhatPhat() {
    if (!S.da) return;
    var t = S.t, kv = khoiVideoTai(t), hien = kv.k, sau = kv.sau;
    var eHien = ptDoan(kv.d), eSau = ptDoan(kv.dSau);
    Object.keys(PT).forEach(function (khoa) {
      if (khoa.charAt(0) !== "v") return;
      var e = PT[khoa], on = e === eHien;
      if (on) {
        e.classList.toggle("vua", hien.khung === "vua");
        var vt = hien.khung === "vua" ? "50% 50%" : viTri(hien); if (e.style.objectPosition !== vt) e.style.objectPosition = vt;
        var go = hien.zm ? goc_zoom() : vt; if (e.style.transformOrigin !== go) e.style.transformOrigin = go;
        var cc = chuyenTai(hien, t), zt = zoomTai(hien, t) * cc.s;
        var tf = (cc.x || cc.y ? "translate(" + cc.x.toFixed(2) + "%," + cc.y.toFixed(2) + "%) " : "") + (zt > 1.001 ? "scale(" + zt.toFixed(4) + ")" : "");
        if (e.style.transform !== tf) e.style.transform = tf;
        var lc = (cc.loc + " " + locMau()).trim(); if (e.style.filter !== lc) e.style.filter = lc;
        var op0 = String(cc.op); if (e.style.opacity !== op0 && !(cc.op === 1 && !e.style.opacity)) e.style.opacity = cc.op === 1 ? "" : op0;
      }
      if (e.classList.contains("hien") !== on) e.classList.toggle("hien", on);
      if (e.tagName === "IMG") return;
      if (on) dongBoMot(e, hien, t, S.phat, 0.6);
      else {
        if (!e.paused) e.pause();
        // Trình phát của cảnh kế tiếp: tua sẵn tới điểm cắt để lúc chuyển cảnh không khựng, không đen.
        if (e === eSau) { var tg = sau.cat + (kv.dSau.t0 - sau.bd) * (sau.toc || 1); if (!e.seeking && Math.abs(e.currentTime - tg) > 0.1) { try { e.currentTime = tg; } catch (x) {} } }
      }
    });
    var pip = null;
    S.da.khoi.forEach(function (k) {
      var l = LOAI[k.lan];
      if (l === "phu") {      // B-roll: phủ kín khung trong khoảng của nó, có chuyển cảnh vào
        var ep = PT["p:" + k.id]; if (!ep) return;
        var on = dangHien(k, t);
        if (ep.classList.contains("hien") !== on) ep.classList.toggle("hien", on);
        if (!on) { if (ep.pause && !ep.paused) ep.pause(); return; }
        ep.classList.toggle("vua", k.khung === "vua");
        var g = k.bo_cuc ? khungPip(k.bo_cuc) : null, kh = g ? g.br : null;
        var st = kh ? [kh[0] / W * 100 + "%", kh[1] / H * 100 + "%", kh[2] / W * 100 + "%", kh[3] / H * 100 + "%"] : ["0px", "0px", "100%", "100%"];
        if (ep.style.left !== st[0] || ep.style.top !== st[1] || ep.style.width !== st[2] || ep.style.height !== st[3]) { ep.style.left = st[0]; ep.style.top = st[1]; ep.style.width = st[2]; ep.style.height = st[3]; }
        if (g) pip = { k: k, g: g };
        var vtp = k.khung === "vua" ? "50% 50%" : viTri(k); if (ep.style.objectPosition !== vtp) { ep.style.objectPosition = vtp; ep.style.transformOrigin = vtp; }
        var cp = chuyenTai(k, t), z = (k.zoom || 1) * cp.s;
        var op = k.vao === "mo" ? Math.min(kep((t - k.bd) / 0.22, 0, 1), kep((k.bd + k.dai - t) / 0.18, 0, 1)) : 1;
        var tf = (cp.x || cp.y ? "translate(" + cp.x.toFixed(2) + "%," + cp.y.toFixed(2) + "%) " : "") + (z > 1.001 ? "scale(" + z.toFixed(4) + ")" : "");
        var lp = (cp.loc + " " + locMau(true)).trim(); if (ep.style.filter !== lp) ep.style.filter = lp;
        if (ep.style.transform !== tf) ep.style.transform = tf;
        if (ep.style.opacity !== String(op)) ep.style.opacity = op;
        if (ep.tagName !== "IMG") dongBoMot(ep, k, t, S.phat, 0.5);
        return;
      }
      if (l !== "am") return;
      var e = PT["a:" + k.id]; if (!e) return;
      if (dangHien(k, t)) dongBoMot(e, k, t, S.phat, 0.35); else if (!e.paused) e.pause();
    });
    vePip(pip, eHien, hien);
    veVungMat();
  }
  function veVungMat() {
    var v = $("#vungMat"), at = $("#chkAnToan"); if (!v) return;
    var hien = !!(S.da && at && at.checked && S.da.khoi.some(function (k) { return k.lan === "video"; }));
    if (v.hidden === hien) v.hidden = !hien; if (!hien) return;
    var m = matDa(), st = [(m.x - m.w / 2) * 100 + "%", (m.y - m.h / 2) * 100 + "%", m.w * 100 + "%", m.h * 100 + "%"];
    if (v.style.left !== st[0]) v.style.left = st[0]; if (v.style.top !== st[1]) v.style.top = st[1];
    if (v.style.width !== st[2]) v.style.width = st[2]; if (v.style.height !== st[3]) v.style.height = st[3];
    v.firstChild.textContent = S.da.mat ? "Vùng mặt · chữ không che" : "Vùng mặt (mặc định, kéo để đặt)";
  }
  function ganVungMat() {
    var v = $("#vungMat"), keoM = null; if (!v) return;
    v.addEventListener("pointerdown", function (e) {
      if (!S.da) return; e.preventDefault(); e.stopPropagation(); v.setPointerCapture(e.pointerId);
      var r = $("#khung").getBoundingClientRect(); keoM = { co: e.target.tagName === "I", x0: e.clientX, y0: e.clientY, m: Object.assign({}, matDa()), rw: r.width, rh: r.height, chup: anh() };
    });
    v.addEventListener("pointermove", function (e) {
      if (!keoM) return;
      var dx = (e.clientX - keoM.x0) / keoM.rw, dy = (e.clientY - keoM.y0) / keoM.rh, m = Object.assign({}, keoM.m);
      if (keoM.co) { m.w = kep(m.w + dx * 2, 0.06, 1); m.h = kep(m.h + dy * 2, 0.04, 1); } else { m.x = kep(m.x + dx, 0, 1); m.y = kep(m.y + dy, 0, 1); }
      m.tu_dong = true; S.da.mat = m; veLai(); veVungMat();
    });
    function thaM() { if (!keoM) return; var c = keoM.chup; keoM = null; truocSua(c); daDoi(); }
    v.addEventListener("pointerup", thaM); v.addEventListener("pointercancel", thaM);
  }
  // Người nói trong khung (tròn, bo góc, nửa màn hình) khi B-roll đang hiện: vẽ lại từ video chính
  function vePip(pip, e, k) {
    var cv = $("#pipCv"); if (!cv) return;
    if (!pip || !e || !k || e.tagName !== "VIDEO" || !e.videoWidth) { if (!cv.hidden) cv.hidden = true; return; }
    var g = pip.g, d = g.dat, c = g.cat, vw = e.videoWidth, vh = e.videoHeight, vua = k.khung === "vua";
    var sc = vua ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh);
    var ox = (vw * sc - W) * (vua ? 0.5 : (1 + (k.px || 0)) / 2), oy = (vh * sc - H) * (vua ? 0.5 : (1 + (k.py || 0)) / 2);
    var cw = Math.round(d[2] / 2), ch = Math.round(d[3] / 2);
    if (cv.width !== cw) cv.width = cw; if (cv.height !== ch) cv.height = ch;
    var lop = "tv-pip " + g.hinh; if (cv.className !== lop) cv.className = lop;
    cv.style.left = d[0] / W * 100 + "%"; cv.style.top = d[1] / H * 100 + "%"; cv.style.width = d[2] / W * 100 + "%"; cv.style.height = d[3] / H * 100 + "%";
    try { cv.getContext("2d").drawImage(e, (c[0] + ox) / sc, (c[1] + oy) / sc, c[2] / sc, c[3] / sc, 0, 0, cw, ch); } catch (x) {}
    cv.style.opacity = Math.min(1, (S.t - pip.k.bd) / 0.2);
    if (cv.hidden) cv.hidden = false;
  }
  // Lúc phát, video đang hiện LÀ đồng hồ: kim chạy theo khung hình thật (video chờ tải thì kim chờ theo), khỏi phải
  // tua video đuổi theo một đồng hồ riêng (đó là chỗ làm giật ở bản đầu). Khoảng trống, ảnh, hết tệp: dùng đồng hồ máy.
  function gioTuVideo() {
    var kv = khoiVideoTai(S.t), k = kv.k; if (!k) return null;
    var e = ptDoan(kv.d);
    if (!e || e.tagName !== "VIDEO" || e.paused || e.seeking || e.ended || e.readyState < 3) return null;
    var t = k.bd + (e.currentTime - k.cat) / (k.toc || 1);
    if (t < k.bd - 0.25 || t > k.bd + k.dai + 0.25) return null;   // video chưa tua tới đúng cảnh
    return t;
  }

  // ------------------------------------------------------------ vẽ lớp chữ / hình
  var fontDaNap = {};
  function chuoiFont(k) { return k.dam + " " + Math.round(k.co) + "px \"" + k.font + "\", \"Be Vietnam Pro\", Arial, sans-serif"; }
  function napFont(k) {
    if (LOAI[k.lan] !== "chu" || k.gr || k.cn || !document.fonts || !document.fonts.load) return Promise.resolve();
    var f = k.dam + " 40px \"" + k.font + "\"";
    if (!fontDaNap[f]) { try { fontDaNap[f] = document.fonts.load(f, "Tiếng Việt ĐđƯư").then(function () { veLai(); }, function () {}); } catch (e) { fontDaNap[f] = Promise.resolve(); } }
    return fontDaNap[f];
  }
  function boDong(ctx, chu, rong) {
    var ra = [];
    String(chu || "").split("\n").forEach(function (doan) {
      var tu = doan.split(/\s+/).filter(Boolean), dong = "";
      if (!tu.length) { ra.push(""); return; }
      tu.forEach(function (w) {
        var thu = dong ? dong + " " + w : w;
        if (dong && ctx.measureText(thu).width > rong) { ra.push(dong); dong = w; } else dong = thu;
      });
      ra.push(dong);
    });
    return ra;
  }
  function boGoc(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // ---- chuyển động của chữ/hình (xem trước và xuất dùng chung, nên ra file y như lúc xem)
  var FPS = 30;
  function de(p) { return 1 - Math.pow(1 - p, 3); }
  function nayRa(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function tgGo(k) { return Math.min(1.2, k.dai * 0.6); }
  // Các khoảng (giây trên timeline) khối đổi hình từng khung: lúc xuất phải vẽ từng khung hình ở đây.
  function cuaSoDong(k) {
    if (k.gr && window.TISAPhongCach) return window.TISAPhongCach.cuaSo(k);
    if (k.cn && window.TISAChuNeon) return window.TISAChuNeon.cuaSo(k);
    var a = k.bd, b = k.bd + k.dai, ra = [];
    if (k.hieu_ung === "mo_dan") { var mo = Math.min(0.35, k.dai / 3); ra.push([a, a + mo], [b - mo, b]); }
    else if (k.hieu_ung === "bat_len" || k.hieu_ung === "phong_to") ra.push([a, a + 0.3]);
    else if (k.hieu_ung === "truot_len") ra.push([a, a + 0.35]);
    else if (k.hieu_ung === "lac") ra.push([a, a + 0.5]);
    else if (k.hieu_ung === "go_chu") ra.push([a, a + tgGo(k)]);
    else if (k.hieu_ung === "nay") ra.push([a, b]);
    if ((k.nhan === "mot_tu" || k.nhan === "bat_tu" || k.nhan === "nay_tu") && k.tu) k.tu.forEach(function (w) { ra.push([a + w.a, a + w.a + (k.nhan === "mot_tu" ? 0.12 : 0.2)]); });
    return ra;
  }
  function trongCua(k, t) { return cuaSoDong(k).some(function (w) { return t >= w[0] && t < w[1]; }); }
  // Từ đang nói: từ cuối cùng đã bắt đầu (giữ sáng qua chỗ ngắt hơi cho khỏi nháy).
  function tuHien(k, t) {
    if (!k.tu || t == null) return -1;
    var tl = t - k.bd, j = -1;
    for (var i = 0; i < k.tu.length; i++) { if (k.tu[i].a <= tl + 1e-4) j = i; else break; }
    return j;
  }
  function bienDong(k, t) {
    var o = { s: 1, dy: 0, r: 0, a: 1 }; if (t == null) return o;
    var p = t - k.bd, chu = LOAI[k.lan] === "chu", co = k.co || 60, q;
    if (k.hieu_ung === "mo_dan") { var mo = Math.min(0.35, k.dai / 3); o.a = kep(Math.min(p / mo, (k.dai - p) / mo), 0, 1); }
    else if (k.hieu_ung === "bat_len") { q = kep(p / 0.3, 0, 1); o.s = 0.4 + 0.6 * nayRa(q); o.a = kep(q * 3, 0, 1); }
    else if (k.hieu_ung === "phong_to") { q = kep(p / 0.3, 0, 1); o.s = 1.6 - 0.6 * de(q); o.a = kep(q * 2, 0, 1); }
    else if (k.hieu_ung === "truot_len") { q = kep(p / 0.35, 0, 1); o.dy = (1 - de(q)) * (chu ? co * 1.3 : H * 0.04); o.a = de(q); }
    else if (k.hieu_ung === "lac") { if (p < 0.5) o.r = Math.sin(p * 40) * 4 * (1 - p / 0.5); }
    else if (k.hieu_ung === "nay") o.dy = -Math.abs(Math.sin(p * Math.PI * 1.6)) * (chu ? co * 0.25 : H * 0.015);
    return o;
  }
  // Dấu của hình vẽ khối k lúc t: hai thời điểm cùng dấu thì vẽ ra y hệt (lúc xuất khỏi vẽ lại).
  function kyHieu(k, t) { return k.id + (trongCua(k, t) ? "@" + Math.round(t * FPS) : "") + (k.tu && k.nhan ? "#" + tuHien(k, t) : ""); }
  function anhCua(m) {
    var a = S.anh[m.id];
    if (!a) { a = new Image(); a.onload = veLai; a.src = mediaUrl(m); S.anh[m.id] = a; }
    return a.complete && a.naturalWidth ? a : null;
  }
  function veMotTu(ctx, k, w, x, y, mau, co) {
    ctx.save();
    if (k.sang) { ctx.shadowColor = k.sang; ctx.shadowBlur = co * 0.5; ctx.fillStyle = k.sang; ctx.fillText(w, x, y); ctx.shadowBlur = co * 0.22; }
    else if (k.bong) { ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = co * 0.16; ctx.shadowOffsetY = co * 0.05; }
    if (k.vien) { ctx.lineJoin = "round"; ctx.lineWidth = co * 0.16; ctx.strokeStyle = k.vien; ctx.strokeText(w, x, y); if (!k.sang) ctx.shadowColor = "transparent"; }
    var f = mau;
    if (k.mau2 && mau === (k.mau || "#ffffff")) { var g = ctx.createLinearGradient(0, y - co * 0.45, 0, y + co * 0.45); g.addColorStop(0, mau); g.addColorStop(1, k.mau2); f = g; }
    ctx.fillStyle = f; ctx.fillText(w, x, y);
    ctx.restore();
  }
  function veChu(ctx, k, t, bd) {
    napFont(k);
    var co = k.co, coNen = !!k.nen, raw = String(k.chu || "");
    if (k.hoa) raw = raw.toLocaleUpperCase("vi");
    ctx.font = chuoiFont(k); ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var padX = coNen ? co * 0.4 : 0, padY = coNen ? co * 0.14 : 0, sp = ctx.measureText(" ").width;
    var doans = raw.split("\n").map(function (d) { return d.split(/\s+/).filter(Boolean); });
    var nTok = 0; doans.forEach(function (d) { nTok += d.length; });
    var coTu = !!(k.tu && k.tu.length === nTok), hien = coTu ? tuHien(k, t) : -1, mode = coTu && t != null ? k.nhan : "";
    var rongMax = (k.rong || 0.88) * W - padX * 2, dongs = [], idx = 0;
    if (mode === "mot_tu") {
      var all = []; doans.forEach(function (d) { all = all.concat(d); });
      var j0 = Math.max(0, hien); dongs = [[{ w: all[j0] || "", i: j0, wd: ctx.measureText(all[j0] || "").width }]];
    } else doans.forEach(function (d) {
      var dong = [], rd = 0;
      if (!d.length) { dongs.push([]); return; }
      d.forEach(function (w) {
        var wd = ctx.measureText(w).width;
        if (dong.length && rd + sp + wd > rongMax) { dongs.push(dong); dong = []; rd = 0; }
        rd += (dong.length ? sp : 0) + wd; dong.push({ w: w, i: idx, wd: wd }); idx++;
      });
      dongs.push(dong);
    });
    var lh = co * 1.24;
    var rongs = dongs.map(function (d) { var r = 0; d.forEach(function (x, i) { r += x.wd + (i ? sp : 0); }); return r; });
    var maxw = Math.max.apply(null, rongs.concat([co * 0.5]));
    var cx = k.x * W, cy = k.y * H, tren = cy - dongs.length * lh / 2, trai = cx - maxw / 2;
    function xDong(w) { return k.can === "left" ? trai : k.can === "right" ? trai + maxw - w : cx - w / 2; }
    var s = bd.s;
    if (mode === "mot_tu" && hien >= 0) { var pp = t - k.bd - k.tu[hien].a; if (pp < 0.12) s *= 0.7 + 0.3 * de(kep(pp / 0.12, 0, 1)); }
    ctx.translate(cx, cy + bd.dy); if (bd.r) ctx.rotate(bd.r * Math.PI / 180); if (s !== 1) ctx.scale(s, s); ctx.translate(-cx, -cy);
    if (coNen) {
      ctx.fillStyle = k.nen;
      dongs.forEach(function (d, i) {
        if (!d.length) return; var w = rongs[i];
        boGoc(ctx, xDong(w) - padX, tren + i * lh - padY + lh * 0.04, w + padX * 2, lh + padY * 2 - lh * 0.08, co * 0.26); ctx.fill();
      });
    }
    var goCon = Infinity;
    if (k.hieu_ung === "go_chu" && t != null) goCon = Math.floor(raw.replace(/\s/g, "").length * kep((t - k.bd) / tgGo(k), 0, 1));
    dongs.forEach(function (d, li) {
      var x = xDong(rongs[li]), y = tren + li * lh + lh / 2 + co * 0.02;
      d.forEach(function (o) {
        var ve = o.w;
        if (mode === "tung_tu" && o.i > hien) ve = "";
        if (goCon !== Infinity) { ve = goCon <= 0 ? "" : ve.slice(0, goCon); goCon -= o.w.length; }
        if (ve) {
          var mau = k.mau || "#ffffff", dang = mode && o.i === hien;
          if (coTu && k.tu[o.i].n) mau = k.mau_nhan || "#ffd43b";
          if (dang && (mode === "to_mau" || mode === "tung_tu" || mode === "mot_tu")) mau = mode === "mot_tu" && !(coTu && k.tu[o.i].n) ? mau : (k.mau_nhan || "#ffd43b");
          if (dang && mode === "nen_tu") { ctx.save(); ctx.fillStyle = k.mau_nhan || "#16a34a"; boGoc(ctx, x - co * 0.14, y - lh * 0.47, o.wd + co * 0.28, lh * 0.92, co * 0.2); ctx.fill(); ctx.restore(); }
          if (dang && mode === "marker") { ctx.save(); ctx.fillStyle = k.mau_nhan || "#ffe14d"; ctx.translate(x, y); ctx.rotate(-0.025); boGoc(ctx, -co * 0.1, -lh * 0.4, o.wd + co * 0.2, lh * 0.8, co * 0.08); ctx.fill(); ctx.restore(); mau = "#111111"; }
          if (dang && (mode === "bat_tu" || mode === "nay_tu")) {
            var pw = kep((t - k.bd - k.tu[o.i].a) / 0.2, 0, 1), cxw = x + o.wd / 2;
            ctx.save();
            if (mode === "bat_tu") { var sc = 1 + 0.18 * nayRa(pw) - 0.04 * pw; ctx.translate(cxw, y); ctx.scale(sc, sc); ctx.translate(-cxw, -y); }
            else ctx.translate(0, -co * 0.22 * Math.sin(Math.PI * Math.min(1, pw * 1.4)) - co * 0.06);
            veMotTu(ctx, k, ve, x, y, k.mau_nhan || mau, co); ctx.restore();
          } else if (mode === "mo_tu" && o.i > hien) { ctx.save(); ctx.globalAlpha *= 0.38; veMotTu(ctx, k, ve, x, y, mau, co); ctx.restore(); }
          else veMotTu(ctx, k, ve, x, y, mau, co);
          if (dang && mode === "gach_tu") { ctx.save(); ctx.fillStyle = k.mau_nhan || "#ff7a1a"; var gp = coTu ? kep((t - k.bd - k.tu[o.i].a) / 0.15, 0, 1) : 1; boGoc(ctx, x, y + co * 0.46, o.wd * de(gp), co * 0.11, co * 0.05); ctx.fill(); ctx.restore(); }
        }
        x += o.wd + sp;
      });
    });
    return { x0: trai - padX, y0: tren - padY, x1: trai + maxw + padX, y1: tren + dongs.length * lh + padY };
  }
  // Video của khối làn Hình: mỗi khối một thẻ video ẩn, chạy theo kim phát (đứng yên thì tua đúng khung, đang phát thì chạy cùng)
  var VH = {}, vhDung = {};
  function vidHinh(m, k) {
    var v = VH[k.id];
    if (!v || v.dataset.m !== m.id) {
      v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.playsInline = true; v.dataset.m = m.id; v.src = mediaUrl(m);
      v.addEventListener("seeked", veLai); v.addEventListener("loadeddata", veLai); VH[k.id] = v;
    }
    vhDung[k.id] = 1;
    var tg = (k.cat || 0) + (S.t - k.bd);
    try {
      if (S.phat) { if (!v.seeking && Math.abs(v.currentTime - tg) > 0.25) v.currentTime = tg; if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - tg) > 0.03) v.currentTime = tg; }
    } catch (x) {}
    return v;
  }
  function vhDon() { Object.keys(VH).forEach(function (id) { if (!vhDung[id] && !VH[id].paused) VH[id].pause(); }); vhDung = {}; }
  function laHinhVideo(k) { var m = k.lan === "hinh" && k.media ? media(k.media) : null; return !!(m && m.loai === "video"); }
  function veHinh(ctx, k, bd) {
    var m = k.media ? media(k.media) : null, rw = k.rong * W, rh, cx2 = k.x * W, cy2 = k.y * H;
    ctx.translate(cx2, cy2 + bd.dy); if (k.xoay || bd.r) ctx.rotate(((k.xoay || 0) + bd.r) * Math.PI / 180); if (bd.s !== 1) ctx.scale(bd.s, bd.s);
    if (m && m.loai === "video") {       // V4.20: graphic động (video trong suốt), vd từng graphic Remotion
      var v = vidHinh(m, k); rh = v && v.videoWidth ? rw * v.videoHeight / v.videoWidth : rw * ((m.h && m.w) ? m.h / m.w : 0.5);
      if (v && v.readyState >= 2) ctx.drawImage(v, -rw / 2, -rh / 2, rw, rh);
    } else if (m) {
      var a = anhCua(m); rh = a ? rw * a.naturalHeight / a.naturalWidth : rw;
      if (a) ctx.drawImage(a, -rw / 2, -rh / 2, rw, rh);
    } else {
      rh = rw; ctx.font = Math.round(rw * 0.82) + "px \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Noto Color Emoji\", sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(k.sticker || "⭐", 0, rw * 0.04);
    }
    return { x0: cx2 - rw / 2, y0: cy2 - rh / 2, x1: cx2 + rw / 2, y1: cy2 + rh / 2 };
  }
  // Vẽ một khối Chữ/Hình lên ctx (đơn vị 1080x1920) ở thời điểm t (null = vẽ tĩnh, đủ chữ). Trả khung bao.
  // Phụ đề tạm ẩn lúc graphic đang hiện (graphic thay chữ, không chồng lên nhau)
  function grDangHien(t) { return t != null && S.da && S.da.khoi.some(function (x) { return (x.gr || x.cn) && t >= x.bd && t < x.bd + x.dai; }); }
  function veKhoi(ctx, k, alpha, t) {
    if (k.pd && grDangHien(t)) return { x0: 0, y0: 0, x1: 0, y1: 0 };
    var bd = bienDong(k, t);
    ctx.save(); ctx.globalAlpha = alpha * bd.a;
    var hop = k.gr && window.TISAPhongCach ? (ctx.globalAlpha = alpha, window.TISAPhongCach.ve(ctx, k, t, W, H)) : k.cn && window.TISAChuNeon ? (ctx.globalAlpha = alpha, window.TISAChuNeon.ve(ctx, k, t, W, H)) : LOAI[k.lan] === "chu" ? veChu(ctx, k, t, bd) : veHinh(ctx, k, bd);
    ctx.restore();
    return hop;
  }
  var cv = null, hops = [], dauKeo = null;
  function veLopPhu() {
    if (!cv || !S.da) return;
    var ctx = cv.getContext("2d"), s = cv.width / W;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(s, 0, 0, s, 0, 0);
    hops = [];
    THU_TU_VE.forEach(function (lan) {
      S.da.khoi.filter(function (k) { return k.lan === lan && dangHien(k, S.t); }).sort(function (a, b) { return a.bd - b.bd; }).forEach(function (k) {
        var h = veKhoi(ctx, k, 1, !S.phat && k.id === S.chon && !k.tu ? Math.max(S.t, k.bd + Math.min(1, k.dai / 2)) : S.t); hops.push({ k: k, h: h });
      });
    });
    vhDon();
    veChuyen(ctx, S.t);
    veKet(ctx, S.t);
    var c = S.chon && hops.filter(function (x) { return x.k.id === S.chon; })[0];
    if (c) {
      var h = c.h; ctx.save(); ctx.strokeStyle = "#ff9b4d"; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
      ctx.strokeRect(h.x0 - 8, h.y0 - 8, h.x1 - h.x0 + 16, h.y1 - h.y0 + 16); ctx.setLineDash([]);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#ff7a1a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(h.x1 + 8, h.y1 + 8, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    if (dauKeo && dauKeo.giua) { ctx.save(); ctx.strokeStyle = "#ff4f9a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.restore(); }
  }
  function coCanvas() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(10, Math.round(r.width * dpr)), h = Math.round(w * H / W);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; veLai(); }
  }

  // Kéo chữ/hình ngay trên khung xem (nút tròn ở góc là đổi cỡ).
  function diemCanvas(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function ganKeoKhung() {
    cv.addEventListener("pointerdown", function (e) {
      if (!S.da) return;
      var p = diemCanvas(e), hit = null, mode = "doi";
      var c = S.chon && hops.filter(function (x) { return x.k.id === S.chon; })[0];
      if (c && Math.hypot(p.x - (c.h.x1 + 8), p.y - (c.h.y1 + 8)) < 40) { hit = c; mode = "co"; }
      for (var i = hops.length - 1; !hit && i >= 0; i--) { var h = hops[i].h; if (p.x >= h.x0 - 10 && p.x <= h.x1 + 10 && p.y >= h.y0 - 10 && p.y <= h.y1 + 10) hit = hops[i]; }
      if (!hit) {
        var br = S.da.khoi.filter(function (k) { return LOAI[k.lan] === "phu" && dangHien(k, S.t); }).sort(function (a, b) { return b.bd - a.bd; })[0];
        var v = doanNay().filter(function (d) { return S.t >= d.t0 && S.t < d.t1; })[0];
        var kv = br || (v && v.k) || null;
        chon(kv ? kv.id : "");
        if (kv && kv.khung !== "vua" && media(kv.media)) {       // kéo để chọn phần video hiện trong khung
          e.preventDefault(); cv.setPointerCapture(e.pointerId);
          dauKeo = { mode: "pan", p: p, px: kv.px || 0, py: kv.py || 0, chup: anh(), doi: false, ban: [] };
        }
        return;
      }
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      chon(hit.k.id);
      var k = hit.k, h = hit.h, tam = { x: (h.x0 + h.x1) / 2, y: (h.y0 + h.y1) / 2 };
      var ban = S.da.khoi.filter(function (x) { return x !== k && ((k.nhom && x.nhom === k.nhom) || (k.pd && x.pd)); });
      dauKeo = { mode: mode, p: p, x: k.x, y: k.y, co: k.co, rong: k.rong, kc: Math.max(20, Math.hypot(p.x - tam.x, p.y - tam.y)), tam: tam, chup: anh(), doi: false,
        ban: ban.map(function (x) { return { k: x, x: x.x, y: x.y, co: x.co, rong: x.rong }; }) };
    });
    cv.addEventListener("pointermove", function (e) {
      if (!dauKeo) { if (S.da) { var p0 = diemCanvas(e), c = S.chon && hops.filter(function (x) { return x.k.id === S.chon; })[0]; cv.style.cursor = c && Math.hypot(p0.x - (c.h.x1 + 8), p0.y - (c.h.y1 + 8)) < 40 ? "nwse-resize" : hops.some(function (x) { return p0.x >= x.h.x0 && p0.x <= x.h.x1 && p0.y >= x.h.y0 && p0.y <= x.h.y1; }) ? "move" : "default"; } return; }
      var k = khoi(S.chon); if (!k) return;
      var p = diemCanvas(e);
      if (!dauKeo.doi && Math.hypot(p.x - dauKeo.p.x, p.y - dauKeo.p.y) < 4) return;
      if (!dauKeo.doi) { dauKeo.doi = true; truocSua(dauKeo.chup); }
      if (dauKeo.mode === "pan") {
        var mm = media(k.media) || {}, mw = mm.w || W, mh = mm.h || H, sc = Math.max(W / mw, H / mh), ox = mw * sc - W, oy = mh * sc - H;
        if (ox > 2) k.px = Math.round(kep(dauKeo.px - (p.x - dauKeo.p.x) * 2 / ox, -1, 1) * 1000) / 1000;
        if (oy > 2) k.py = Math.round(kep(dauKeo.py - (p.y - dauKeo.p.y) * 2 / oy, -1, 1) * 1000) / 1000;
        veLai(); return;
      }
      if (dauKeo.mode === "co") {
        var ti = Math.hypot(p.x - dauKeo.tam.x, p.y - dauKeo.tam.y) / dauKeo.kc;
        if (LOAI[k.lan] === "chu" && !k.gr && !k.cn) k.co = kep(Math.round(dauKeo.co * ti), 12, 320); else k.rong = kep((dauKeo.rong || (k.cn ? 1 : 0.86)) * ti, 0.03, 2.5);
        dauKeo.ban.forEach(function (g) { if (LOAI[g.k.lan] === "chu" && !g.k.gr && !g.k.cn) g.k.co = kep(Math.round(g.co * ti), 12, 320); else g.k.rong = kep(g.rong * ti, 0.03, 2.5); });
      } else {
        var nx = dauKeo.x + (p.x - dauKeo.p.x) / W, ny = dauKeo.y + (p.y - dauKeo.p.y) / H;
        dauKeo.giua = Math.abs(nx - 0.5) < 0.015; if (dauKeo.giua) nx = 0.5;
        k.x = kep(nx, -0.2, 1.2); k.y = kep(ny, -0.1, 1.1);
        dauKeo.ban.forEach(function (g) { g.k.x = kep(g.x + k.x - dauKeo.x, -0.2, 1.2); g.k.y = kep(g.y + k.y - dauKeo.y, -0.1, 1.1); });
      }
      veLai();
    });
    function tha() { if (!dauKeo) return; var doi = dauKeo.doi; dauKeo = null; veLai(); if (doi) daDoi(); }
    cv.addEventListener("pointerup", tha); cv.addEventListener("pointercancel", tha);
  }

  // ------------------------------------------------------------ vòng lặp phát
  function vong() {
    if (S.phat) {
      var bay = performance.now(), tv = gioTuVideo();
      // Kim không bao giờ lùi: video chậm hơn một chút thì kim đứng chờ video đuổi kịp.
      if (tv !== null && tv >= S.t - 0.5) { S.t = Math.max(S.t, tv); S.t0 = S.t; S.p0 = bay; }
      else S.t = S.t0 + (bay - S.p0) / 1000;
      var tong = tongDai();
      if (S.t >= tong) { S.t = tong; dungPhat(); }
      S.ve = true;
    }
    if (S.da && (TI_LE[S.da.ti_le] ? S.da.ti_le : "9:16") !== tlDangDung) apTiLe();
    if (S.ve) { S.ve = false; capNhatPhat(); veLopPhu(); veKim(); }
    requestAnimationFrame(vong);
  }
  function phat() {
    if (!S.da || S.phat) return;
    if (tongDai() <= 0) { bao("Timeline còn trống."); return; }
    if (S.t >= tongDai() - 0.02) S.t = 0;
    S.phat = true; S.t0 = S.t; S.p0 = performance.now(); $("#btnPhat").textContent = "❚❚"; veLai();
  }
  function dungPhat() {
    if (!S.phat) return;
    S.phat = false; $("#btnPhat").textContent = "▶";
    Object.keys(PT).forEach(function (id) { var e = PT[id]; if (e.pause) e.pause(); }); S.t0 = S.t; veLai();
  }
  function tua(t) { var dang = S.phat; if (dang) dungPhat(); S.t = kep(t, 0, Math.max(tongDai(), 0)); veLai(); if (dang) phat(); }
  function veKim() {
    $("#tlKim").style.left = (S.t * S.pxs) + "px";
    $("#gio").textContent = gio(S.t) + " / " + gio(tongDai());
    if (S.phat) { // giữ kim trong tầm nhìn
      var c = $("#tlCuon"), x = S.t * S.pxs;
      if (x > c.scrollLeft + c.clientWidth - 40) c.scrollLeft = x - 80;
    }
  }

  // ------------------------------------------------------------ timeline
  // S.gon: chế độ Dễ dùng (video-huong-dan.js bật). Chỉ hiện làn Video và làn đang có nội dung.
  function lanHien() {
    if (!S.gon || !S.da) return LAN;
    var co = { video: 1 }; S.da.khoi.forEach(function (k) { co[k.lan] = 1; });
    return LAN.filter(function (l) { return co[l.id]; });
  }
  function veTenLan() {
    var ds = lanHien(), khoa = ds.map(function (l) { return l.id; }).join(), o = $("#tlTen");
    if (o.dataset.khoa === khoa) return; o.dataset.khoa = khoa;
    o.innerHTML = ds.map(function (l) { return "<div><i style=\"background:" + MAU_LAN[l.loai] + "\"></i>" + l.ten + "</div>"; }).join("");
  }
  function buocThuoc() { var ds = [0.5, 1, 2, 5, 10, 15, 30, 60, 120]; for (var i = 0; i < ds.length; i++) if (ds[i] * S.pxs >= 64) return ds[i]; return 300; }
  function veTimeline() {
    if (!S.da) return;
    var tong = tongDai(), dai = Math.max(tong + 10, ($("#tlCuon").clientWidth || 800) / S.pxs);
    $("#tlNoi").style.width = Math.ceil(dai * S.pxs) + "px";
    var b = buocThuoc(), h = [];
    for (var t = 0; t <= dai; t += b) {
      h.push("<span style=\"left:" + (t * S.pxs) + "px\">" + gio(t, b < 1 ? undefined : false) + "</span>");
      if (b * S.pxs >= 120) for (var j = 1; j < 4; j++) h.push("<span class=\"nho\" style=\"left:" + ((t + b * j / 4) * S.pxs) + "px\"></span>");
    }
    $("#tlThuoc").innerHTML = h.join("");
    veTenLan();
    $("#tlLans").innerHTML = lanHien().map(function (l) {
      return "<div class=\"tl-lan\" data-lan=\"" + l.id + "\">" + S.da.khoi.filter(function (k) { return k.lan === l.id; }).map(htmlKhoi).join("") + "</div>";
    }).join("");
    veKim();
  }
  function nhanKhoi(k) {
    var l = LOAI[k.lan], m = k.media ? media(k.media) : null;
    if (l === "chu") return k.chu || "(chữ trống)";
    if (l === "hinh") return m ? m.ten : (k.sticker || "Sticker");
    return m ? m.ten : "(thiếu tệp)";
  }
  function htmlKhoi(k) {
    var l = LOAI[k.lan], m = k.media ? media(k.media) : null, nen = "";
    if ((l === "video" || l === "phu") && m) { var th = m.loai === "anh" ? mediaUrl(m) : S.thumb[m.id]; if (th) nen = "background-image:url('" + th + "');"; else if (m.loai === "video") taoThumb(m); }
    return "<div class=\"kh l-" + l + (k.id === S.chon ? " chon" : "") + (S.nhieu && S.nhieu[k.id] ? " nhieu" : "") + "\" data-id=\"" + k.id + "\" style=\"left:" + (k.bd * S.pxs) + "px;width:" + Math.max(6, k.dai * S.pxs) + "px;" + nen + "\" title=\"" + esc(nhanKhoi(k)) + "\">" +
      "<i class=\"mep trai\" data-mep=\"trai\"></i><span>" + esc(nhanKhoi(k)) + "</span>" + (k.toc && k.toc !== 1 ? "<em class=\"toc\">" + k.toc + "x</em>" : "") + "<i class=\"mep phai\" data-mep=\"phai\"></i></div>";
  }
  function taoThumb(m) {
    if (S.thumb[m.id] !== undefined) return;
    S.thumb[m.id] = "";
    var v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.src = mediaUrl(m);
    v.addEventListener("loadeddata", function () { try { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); } catch (e) {} });
    v.addEventListener("seeked", function () {
      try {
        var c = document.createElement("canvas"), r = v.videoWidth / v.videoHeight || 0.5625; c.height = 90; c.width = Math.round(90 * r);
        c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); S.thumb[m.id] = c.toDataURL("image/jpeg", 0.7);
      } catch (e) {}
      v.removeAttribute("src"); v.load(); veTimeline(); if (S.tab === "media" || S.tab === "am") veThuVien();
    }, { once: true });
  }
  function tuX(clientX) { var r = $("#tlNoi").getBoundingClientRect(); return (clientX - r.left) / S.pxs; }
  function lanTaiY(clientY) {
    var ds = document.querySelectorAll(".tl-lan");
    for (var i = 0; i < ds.length; i++) { var r = ds[i].getBoundingClientRect(); if (clientY >= r.top && clientY < r.bottom) return ds[i].dataset.lan; }
    return "";
  }
  function diemBat(k) {
    var ds = [0, S.t]; S.da.khoi.forEach(function (x) { if (x !== k) ds.push(x.bd, x.bd + x.dai); }); return ds;
  }
  function bat(v, ds) { var nguong = 8 / S.pxs, tot = null; ds.forEach(function (d) { if (Math.abs(d - v) < nguong && (tot === null || Math.abs(d - v) < Math.abs(tot - v))) tot = d; }); return tot; }
  function daiToiDa(k) { var m = media(k.media); if (!m || m.loai === "anh" || !m.dai) return 36000; return Math.max(0.05, (m.dai - k.cat) / (k.toc || 1)); }

  var keo = null, quet = null;
  function ganTimeline() {
    var lans = $("#tlLans");
    lans.addEventListener("pointerdown", function (e) {
      var el = e.target.closest(".kh");
      if (!el) {
        // vùng trống: kéo để quét chọn nhiều khối, bấm nhanh để tua kim
        if (!e.target.closest(".tl-lan")) return;
        e.preventDefault(); lans.setPointerCapture(e.pointerId);
        quet = { x0: e.clientX, y0: e.clientY, them: e.shiftKey || e.metaKey || e.ctrlKey, cu: Object.keys(S.nhieu || {}), hop: null };
        return;
      }
      var k = khoi(el.dataset.id); if (!k) return;
      if (e.shiftKey || e.metaKey || e.ctrlKey) {   // Shift/Cmd + bấm: thêm hoặc bớt khỏi nhóm chọn
        e.preventDefault();
        var ds = Object.keys(S.nhieu || {}); if (!ds.length && S.chon && S.chon !== k.id) ds.push(S.chon);
        var i = ds.indexOf(k.id); if (i >= 0) ds.splice(i, 1); else ds.push(k.id);
        datNhieu(ds); if (i < 0) chon(k.id); return;
      }
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      var trongNhom = S.nhieu && S.nhieu[k.id] && soNhieu() > 1;
      if (!trongNhom && soNhieu()) datNhieu([]);
      if (S.chon !== k.id) chon(k.id);
      var cung = trongNhom ? S.da.khoi.filter(function (x) { return x !== k && S.nhieu[x.id]; }) : (k.nhom ? S.da.khoi.filter(function (x) { return x !== k && x.nhom === k.nhom; }) : []);
      keo = { el: el, k: k, mep: trongNhom ? "" : (e.target.dataset.mep || ""), x0: e.clientX, bd: k.bd, dai: k.dai, cat: k.cat || 0, lan: k.lan, chup: anh(), doi: false, ds: diemBat(k), giuLan: trongNhom,
        nhom: cung.map(function (x) { return { k: x, bd: x.bd }; }) };
      el.classList.add("keo");
    });
    lans.addEventListener("pointermove", function (e) {
      if (quet) {
        if (!quet.hop && Math.abs(e.clientX - quet.x0) + Math.abs(e.clientY - quet.y0) < 6) return;
        if (!quet.hop) { quet.hop = document.createElement("div"); quet.hop.className = "tl-quet"; document.body.appendChild(quet.hop); }
        var x1 = Math.min(quet.x0, e.clientX), y1 = Math.min(quet.y0, e.clientY), x2 = Math.max(quet.x0, e.clientX), y2 = Math.max(quet.y0, e.clientY);
        Object.assign(quet.hop.style, { left: x1 + "px", top: y1 + "px", width: (x2 - x1) + "px", height: (y2 - y1) + "px" });
        var ds = quet.them ? quet.cu.slice() : [];
        document.querySelectorAll("#tlLans .kh").forEach(function (k2) { var r = k2.getBoundingClientRect(); if (r.right > x1 && r.left < x2 && r.bottom > y1 && r.top < y2 && ds.indexOf(k2.dataset.id) < 0) ds.push(k2.dataset.id); });
        datNhieu(ds); return;
      }
      if (!keo) return;
      var k = keo.k, d = (e.clientX - keo.x0) / S.pxs;
      if (!keo.doi && Math.abs(e.clientX - keo.x0) < 3 && !(keo.mep === "" && lanTaiY(e.clientY) !== keo.lan)) return;
      if (!keo.doi) { keo.doi = true; truocSua(keo.chup); }
      var media_ = LOAI[k.lan] === "video" || LOAI[k.lan] === "am" || LOAI[k.lan] === "phu", toc = k.toc || 1, hit = null;
      if (keo.mep === "trai") {
        var nbd = keo.bd + d, b = bat(nbd, keo.ds); if (b !== null) { nbd = b; hit = b; }
        var nho = keo.bd + keo.dai - 0.1;
        if (media_ && media(k.media) && media(k.media).loai !== "anh") nbd = Math.max(nbd, keo.bd - keo.cat / toc);
        nbd = kep(nbd, 0, nho);
        k.bd = nbd; k.dai = keo.bd + keo.dai - nbd; if (media_) k.cat = Math.max(0, keo.cat + (nbd - keo.bd) * toc);
      } else if (keo.mep === "phai") {
        var het = keo.bd + keo.dai + d, b2 = bat(het, keo.ds); if (b2 !== null) { het = b2; hit = b2; }
        k.dai = kep(het - keo.bd, 0.1, media_ ? daiToiDa(k) : 36000);
      } else {
        var nb = Math.max(0, keo.bd + d), b3 = bat(nb, keo.ds), b4 = bat(nb + k.dai, keo.ds);
        if (b3 !== null) { nb = b3; hit = b3; } else if (b4 !== null) { nb = b4 - k.dai; hit = b4; }
        k.bd = Math.max(0, nb);
        keo.nhom.forEach(function (g) { g.k.bd = Math.max(0, g.bd + k.bd - keo.bd); var ge = document.querySelector(".kh[data-id='" + g.k.id + "']"); if (ge) ge.style.left = (g.k.bd * S.pxs) + "px"; });
        var lan = keo.giuLan ? "" : lanTaiY(e.clientY);
        if (lan && lan !== k.lan && LOAI[lan] === LOAI[k.lan]) {
          k.lan = lan; var dich = document.querySelector(".tl-lan[data-lan='" + lan + "']");
          if (dich) { dich.appendChild(keo.el); try { keo.el.setPointerCapture(e.pointerId); } catch (x) {} }
        }
      }
      keo.el.style.left = (k.bd * S.pxs) + "px"; keo.el.style.width = Math.max(6, k.dai * S.pxs) + "px";
      var hl = $("#tlHit"); hl.hidden = hit === null; if (hit !== null) hl.style.left = (hit * S.pxs) + "px";
      veLai();
    });
    function tha(e) {
      if (quet) {
        var q = quet; quet = null;
        if (q.hop) { q.hop.remove(); var n = soNhieu(); if (n === 1) { var id1 = Object.keys(S.nhieu)[0]; datNhieu([]); chon(id1); } else if (n > 1) { chon(""); datNhieu(Object.keys(S.nhieu)); } }
        else { if (!q.them) datNhieu([]); chon(""); if (e && e.clientX != null) tua(Math.max(0, tuX(q.x0))); }
        return;
      }
      if (!keo) return;
      var doi = keo.doi; keo.el.classList.remove("keo"); keo = null; $("#tlHit").hidden = true;
      if (doi) { S.da.khoi.forEach(function (x) { x.bd = Math.round(x.bd * 1000) / 1000; x.dai = Math.round(x.dai * 1000) / 1000; }); daDoi(); }
    }
    lans.addEventListener("pointerup", tha); lans.addEventListener("pointercancel", tha);

    // thước + kim: bấm / kéo để tua
    var keoKim = false;
    function tuaTheo(e) { tua(Math.max(0, tuX(e.clientX))); }
    $("#tlThuoc").addEventListener("pointerdown", function (e) { keoKim = true; e.target.setPointerCapture(e.pointerId); tuaTheo(e); });
    $("#tlThuoc").addEventListener("pointermove", function (e) { if (keoKim) tuaTheo(e); });
    $("#tlThuoc").addEventListener("pointerup", function () { keoKim = false; });
    var kim = $("#tlKim i");
    kim.addEventListener("pointerdown", function (e) { keoKim = true; kim.setPointerCapture(e.pointerId); e.stopPropagation(); });
    kim.addEventListener("pointermove", function (e) { if (keoKim) tuaTheo(e); });
    kim.addEventListener("pointerup", function () { keoKim = false; });

    $("#tlCuon").addEventListener("scroll", function () { $("#tlTen").scrollTop = this.scrollTop; });
    // Cmd/Ctrl + lăn chuột: thu phóng quanh con trỏ
    $("#tlCuon").addEventListener("wheel", function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      var t = tuX(e.clientX), c = $("#tlCuon"), lech = e.clientX - c.getBoundingClientRect().left;
      datZoom(S.pxs * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
      c.scrollLeft = t * S.pxs - lech;
    }, { passive: false });

    // thả từ thư viện hoặc tệp từ máy vào làn
    lans.addEventListener("dragover", function (e) {
      var l = e.target.closest(".tl-lan"); if (!l) return;
      e.preventDefault(); document.querySelectorAll(".tl-lan.nhan-tha").forEach(function (x) { if (x !== l) x.classList.remove("nhan-tha"); }); l.classList.add("nhan-tha");
    });
    lans.addEventListener("dragleave", function (e) { var l = e.target.closest(".tl-lan"); if (l && !l.contains(e.relatedTarget)) l.classList.remove("nhan-tha"); });
    lans.addEventListener("drop", function (e) {
      var l = e.target.closest(".tl-lan"); if (!l) return;
      e.preventDefault(); e.stopPropagation(); l.classList.remove("nhan-tha");
      if (e.dataTransfer.files && e.dataTransfer.files.length) { taiTep(e.dataTransfer.files); return; }
      var raw = e.dataTransfer.getData("text/plain") || ""; if (raw.indexOf("tisa:") !== 0) return;
      themTuThuVien(raw.slice(5), l.dataset.lan, Math.max(0, tuX(e.clientX)));
    });
  }
  function datZoom(v) { S.pxs = kep(v, 8, 320); $("#zoom").value = Math.round(S.pxs); veTimeline(); }
  function vuaKhung() { var c = $("#tlCuon"); datZoom(((c.clientWidth || 800) - 40) / Math.max(tongDai(), 10)); c.scrollLeft = 0; }

  // ------------------------------------------------------------ thêm, tách, xoá
  function cuoiLan(lan) { var t = 0; S.da.khoi.forEach(function (k) { if (k.lan === lan) t = Math.max(t, k.bd + k.dai); }); return t; }
  function lanTrong(nhom, bd, dai) {
    var ds = LAN.filter(function (l) { return l.loai === nhom; }).map(function (l) { return l.id; });
    for (var i = 0; i < ds.length; i++) {
      var dung = S.da.khoi.some(function (k) { return k.lan === ds[i] && k.bd < bd + dai && bd < k.bd + k.dai; });
      if (!dung) return ds[i];
    }
    return ds[0];
  }
  function khoiChu(kieu, lan, bd) {
    var b = KIEU[kieu] || KIEU.nhan_kem;
    return { id: idMoi(), lan: lan, bd: bd, dai: 3, chu: b.ten === "Phụ đề" ? "Phụ đề của bạn" : "Nhập chữ của bạn", kieu: kieu, font: b.font, dam: b.dam, co: b.co,
      mau: b.mau, nen: b.nen, vien: b.vien, bong: b.bong, x: 0.5, y: lan === "chu1" ? 0.3 : lan === "chu2" ? 0.5 : 0.7, can: "center", hieu_ung: "bat_len" };
  }
  function datKieu(k, id, nguon) {
    var b = (nguon || KIEU)[id]; if (!b) return;
    k.kieu = id; ["font", "dam", "co", "mau", "nen", "vien", "bong"].forEach(function (x) { k[x] = b[x]; });
    KIEU_THEM.forEach(function (x) { if (b[x]) k[x] = b[x]; else delete k[x]; });
  }
  function themGhep(id, bd) {
    var g = MAU_GHEP.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    var nhom = idMoi(), ds = [];
    g.lop.forEach(function (l) {
      var dt = l.dt || 0, k;
      if (l.lan === "hinh") k = { id: idMoi(), lan: "hinh", bd: r3(bd + dt), dai: 3.5 - dt, sticker: l.sticker, x: l.x || 0.5, y: l.y, rong: l.rong || 0.16, xoay: 0, hieu_ung: l.hieu_ung || "" };
      else {
        k = khoiChu(l.kieu, l.lan, r3(bd + dt)); k.dai = 3.5 - dt; datKieu(k, l.kieu); k.chu = l.chu;
        if (l.co) k.co = l.co; if (l.x) k.x = l.x; k.y = l.y; k.can = l.can || "center"; k.hieu_ung = l.hieu_ung || "";
      }
      k.nhom = nhom; ds.push(k);
    });
    truocSua(); S.da.khoi = S.da.khoi.concat(ds); chuanHoa(S.da); S.chon = ds[ds.length - 1].id; daDoi();
    bao("Đã thêm mẫu \"" + g.ten + "\". Kéo một lớp là cả mẫu đi theo; bấm từng chữ để sửa nội dung.");
  }
  function khoiMedia(m, lan, bd) {
    var l = LOAI[lan];
    if (l === "hinh") return { id: idMoi(), lan: lan, bd: bd, dai: m.loai === "video" ? (m.dai || 3) : 3, media: m.id, x: 0.5, y: 0.5, rong: 0.5, xoay: 0, hieu_ung: "" };
    var dai = m.loai === "anh" ? 3 : (m.dai || 5);
    var k = { id: idMoi(), lan: lan, bd: bd, dai: dai, media: m.id, cat: 0, toc: 1, am: 1 };
    if (l === "video") k.khung = "day";
    return k;
  }
  // nguồn: "kieu:<id>" | "st:<emoji>" | "m:<media id>"
  // Chữ mới khi chưa biết mặt người nói ở đâu: đặt ngang ngực (vùng ít khi trúng mặt), né chữ khác đang hiện cùng lúc
  function choChu(k) {
    if (S.da.mat || !S.da.khoi.some(function (v) { return LOAI[v.lan] === "video"; })) return;
    var cho = [0.64, 0.54, 0.12, 0.84, 0.44];
    for (var i = 0; i < cho.length; i++) {
      var dung = S.da.khoi.some(function (v) { return LOAI[v.lan] === "chu" && v.id !== k.id && v.bd < k.bd + k.dai && k.bd < v.bd + v.dai && Math.abs((v.y == null ? 0.5 : v.y) - cho[i]) < 0.09; });
      if (!dung) { k.y = cho[i]; return; }
    }
    k.y = cho[0];
  }
  function themTuThuVien(nguon, lan, bd) {
    if (!S.da) return;
    var p = nguon.indexOf(":"), loai = nguon.slice(0, p), gt = nguon.slice(p + 1), k = null;
    bd = r3(bd == null ? S.t : bd);
    if (loai === "ghep") return themGhep(gt, bd);
    if (loai === "pd") return hopPhuDe(gt);
    if (loai === "sx") return themSfx(gt, lan && LOAI[lan] === "am" ? lan : "", bd);
    if (loai === "ks") return themSfxKho(gt, lan && LOAI[lan] === "am" ? lan : "", bd);
    if (loai === "kn") return themNhacNen(gt);
    if (loai === "kb") return themBroll(gt, bd);
    if (loai === "gr") return themGraphic(gt, lan && LOAI[lan] === "chu" ? lan : "", bd);
    if (loai === "cn") return themChuNeon(gt, lan && LOAI[lan] === "chu" ? lan : "", bd);
    if (loai === "kieu") {
      if (!lan || LOAI[lan] !== "chu") lan = lanTrong("chu", bd, 3);
      k = khoiChu(gt, lan, bd); datKieu(k, gt); choChu(k);
    } else if (loai === "st") {
      k = { id: idMoi(), lan: "hinh", bd: bd, dai: 3, sticker: gt, x: 0.5, y: 0.45, rong: 0.22, xoay: 0, hieu_ung: "" };
    } else if (loai === "m") {
      var m = media(gt); if (!m) return;
      if (!lan) lan = m.loai === "am" ? lanTrong("am", bd, m.dai || 5) : "video";
      var l = LOAI[lan];
      if (l === "chu") return bao("Làn Chữ chỉ nhận chữ. Thả video vào làn Video, ảnh vào làn Video hoặc Hình.", true);
      if (l === "hinh" && m.loai === "am") return bao("Làn Hình nhận ảnh, sticker và graphic động (video nền trong suốt). Thả âm thanh vào làn Âm thanh.", true);
      if (l === "phu" && m.loai === "am") return bao("Làn B-roll nhận video và ảnh phủ lên video chính.", true);
      if (l === "video" && m.loai === "am") return bao("Tệp âm thanh thả vào làn Âm thanh.", true);
      if (l === "video" && arguments.length < 3) bd = cuoiLan("video");
      k = khoiMedia(m, lan, bd);
    }
    if (!k) return;
    if (LOAI[k.lan] === "hinh" && !m && S.da.mat) { var mt = S.da.mat; if (Math.abs(k.y - mt.y) < mt.h / 2 + 0.07) { k.y = r3(mt.y - mt.h / 2 > 0.3 ? mt.y - mt.h / 2 - 0.09 : Math.min(0.88, mt.y + mt.h / 2 + 0.1)); } }      // sticker mới: đặt cạnh mặt, không đè lên mặt
    if (k.chu != null && !k.pd) tranhMat(k);
    truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi();
    if (LOAI[k.lan] === "video" && arguments.length < 3) tua(k.bd);
  }
  function soNhieu() { return S.nhieu ? Object.keys(S.nhieu).filter(function (id) { return khoi(id); }).length : 0; }
  function datNhieu(ids) {
    S.nhieu = {}; (ids || []).forEach(function (id) { S.nhieu[id] = 1; });
    document.querySelectorAll(".kh").forEach(function (e) { e.classList.toggle("nhieu", !!S.nhieu[e.dataset.id]); });
    var n = soNhieu(), b = $("#btnXoaKhoi"); if (b) b.innerHTML = n > 1 ? "🗑 Xoá " + n + " mục" : "🗑 Xoá";
    var tt = $("#tlChonNhieu"); if (tt) { tt.hidden = n < 2; tt.textContent = n + " mục đang chọn · Delete để xoá · Esc bỏ chọn"; }
  }
  function xoaNhieu() {
    var n = soNhieu(); if (n < 2) return false;
    truocSua(); S.da.khoi = S.da.khoi.filter(function (x) { return !S.nhieu[x.id]; }); S.chon = ""; datNhieu([]); daDoi();
    bao("Đã xoá " + n + " mục. Bấm Hoàn tác (Cmd/Ctrl+Z) nếu lỡ tay."); return true;
  }
  function chon(id) { S.chon = id || ""; document.querySelectorAll(".kh.chon").forEach(function (e) { e.classList.remove("chon"); }); var e = id && document.querySelector(".kh[data-id='" + id + "']"); if (e) e.classList.add("chon"); veThuocTinh(); veLai(); }
  function xoaChon() { if (xoaNhieu()) return; var k = khoi(S.chon); if (!k) return; truocSua(); S.da.khoi = S.da.khoi.filter(function (x) { return x !== k; }); S.chon = ""; daDoi(); }
  function nhanDoi() { var k = khoi(S.chon); if (!k) return; truocSua(); var n = JSON.parse(JSON.stringify(k)); n.id = idMoi(); n.bd = k.bd + k.dai; S.da.khoi.push(n); S.chon = n.id; daDoi(); }
  function tach() {
    var k = khoi(S.chon);
    if (!k || !dangHien(k, S.t)) { var ds = S.da.khoi.filter(function (x) { return dangHien(x, S.t) && x.lan === "video"; }); k = ds[ds.length - 1] || k; }      // khối đang chọn không nằm ở kim: tách đoạn video ngay chỗ kim
    if (!k || !(S.t > k.bd + 0.05 && S.t < k.bd + k.dai - 0.05)) return bao("Đặt vạch cam vào giữa một đoạn rồi bấm Tách.");
    truocSua();
    var n = JSON.parse(JSON.stringify(k)), cat = r3(S.t - k.bd);
    n.id = idMoi(); n.bd = r3(k.bd + cat); n.dai = r3(k.dai - cat); if (n.cat != null && LOAI[k.lan] !== "chu" && LOAI[k.lan] !== "hinh") n.cat = k.cat + cat * (k.toc || 1);
    if (k.tu && k.tu.length) {     // phụ đề: chia từ theo mốc nói
      var truoc = k.tu.filter(function (w) { return w.a < cat; }), sau = k.tu.filter(function (w) { return w.a >= cat; });
      k.tu = truoc; k.chu = truoc.map(function (w) { return w.w; }).join(" ");
      n.tu = sau.map(function (w) { return { w: w.w, a: r3(w.a - cat), b: r3(w.b - cat), n: w.n }; }); n.chu = sau.map(function (w) { return w.w; }).join(" ");
      if (!k.tu.length) delete k.tu; if (!n.tu.length) delete n.tu;
    }
    k.dai = cat; S.da.khoi.push(n); S.chon = n.id; daDoi();
  }

  // ------------------------------------------------------------ Đợt 3: Kho chung (font, nhạc nền, hiệu ứng âm, tư liệu B-roll)
  function taiKho(lamMoi) {
    if (S.khoDang) return S.khoDang;
    if (S.kho && !lamMoi) return Promise.resolve(S.kho);
    S.khoDang = api("/kho").then(function (r) {
      S.khoDang = null;
      if (!r.ok) return S.kho;
      S.kho = r; dangKyFontKho(); if (window.TISAChuNeon) window.TISAChuNeon.quetFont(); if (window.TISAPhongCach && r.phong_cach) window.TISAPhongCach.nap(r.phong_cach);
      if (["am", "kho", "pc"].indexOf(S.tab) >= 0) veThuVien();
      if (S.chon) veThuocTinh();
      return r;
    }, function () { S.khoDang = null; return S.kho; });
    return S.khoDang;
  }
  var fontKhoDaDk = {};
  function dangKyFontKho() {
    if (!S.kho || !window.FontFace || !document.fonts) return;
    (S.kho.font || []).forEach(function (f) {
      if (fontKhoDaDk[f.ten]) return; fontKhoDaDk[f.ten] = 1;
      try { document.fonts.add(new FontFace(f.ten, "url('/tisa-video/kho/font/" + encodeURIComponent(f.tep) + "')", { display: "swap" })); } catch (e) {}
    });
  }
  function htmlFontChon(k, khoa) {
    var cur = k[khoa || "font"] || "", co = false;
    var h = FONT.map(function (f) { if (f[0] === cur) co = true; return "<option value=\"" + esc(f[0]) + "\"" + (f[0] === cur ? " selected" : "") + ">" + esc(f[1]) + "</option>"; }).join("");
    var kf = (S.kho && S.kho.font) || [];
    if (kf.length) {
      var nhom = { tieu_de: "Kho font: tiêu đề, đậm", khong_chan: "Kho font: không chân", co_chan: "Kho font: có chân", viet_tay: "Kho font: viết tay" };
      Object.keys(nhom).forEach(function (n) {
        var ds = kf.filter(function (f) { return (f.nhom || "khong_chan") === n; }); if (!ds.length) return;
        h += "<optgroup label=\"" + nhom[n] + " (" + ds.length + ")\">" + ds.map(function (f) { if (f.ten === cur) co = true; return "<option value=\"" + esc(f.ten) + "\"" + (f.ten === cur ? " selected" : "") + ">" + esc(f.ten) + "</option>"; }).join("") + "</optgroup>";
      });
    }
    if (cur && !co) h = "<option value=\"" + esc(cur) + "\" selected>" + esc(cur) + "</option>" + h;
    return h;
  }
  function khoUrl(loai, tep) { return "/tisa-video/kho/" + loai + "/" + encodeURIComponent(tep); }
  function ngheKho(loai, tep) {
    if (!amThu) amThu = new Audio();
    if (amThu.dataset && amThu.dataset.dang === loai + tep && !amThu.paused) { amThu.pause(); return; }
    amThu.pause(); amThu.src = khoUrl(loai, tep); amThu.currentTime = 0; if (amThu.dataset) amThu.dataset.dang = loai + tep;
    var p = amThu.play(); if (p && p.catch) p.catch(function () {});
  }
  // Đưa một mục Kho chung vào dự án (máy chủ chép/liên kết tệp), trả media.
  function layTuKho(loai, id) {
    return api("/du-an/" + S.da.id + "/them-kho", { body: { loai: loai, id: id } }).then(function (r) {
      if (!r.ok) { bao(r.error || "Không lấy được từ kho", true); return null; }
      var m = media(r.media.id); if (!m) { m = r.media; S.da.media.push(m); } return m;
    });
  }
  function themNhacNen(id, imLang, am) {
    if (!S.da) return Promise.resolve(null);
    return layTuKho("nhac", id).then(function (m) {
      if (!m) return null;
      var tong = tongDai() || m.dai || 30;
      var k = { id: idMoi(), lan: "am2", bd: 0, dai: r3(tong), media: m.id, cat: 0, toc: 1, am: am == null ? 0.22 : am, nhac: true, mo_dan: 1.5 };
      if (imLang) return k;
      truocSua(); S.da.khoi = S.da.khoi.filter(function (x) { var mm = x.media && media(x.media); return !(x.nhac || (mm && mm.nhac)); });
      S.da.khoi.push(k); S.chon = k.id; daDoi(); bao("Đã đặt nhạc nền cả video. Khi xuất, nhạc tự nhỏ xuống lúc có giọng nói.");
      return k;
    });
  }
  function themSfxKho(id, lan, bd, am, imLang) {
    return layTuKho("sfx", id).then(function (m) {
      if (!m) return null;
      var t = bd == null ? S.t : bd, k = { id: idMoi(), lan: lan || lanTrong("am", t, m.dai || 1), bd: r3(t), dai: m.dai || 1, media: m.id, cat: 0, toc: 1, am: am == null ? 0.7 : am };
      if (imLang) return k;
      truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi(); return k;
    });
  }
  function themBroll(id, bd, dai, imLang, vao) {
    return layTuKho("broll", id).then(function (m) {
      if (!m) return null;
      var t = bd == null ? S.t : bd, d = dai || Math.min(m.loai === "anh" ? 3 : 4, m.dai || 3);
      if (m.loai !== "anh" && m.dai) d = Math.min(d, m.dai);
      var k = { id: idMoi(), lan: "phu", bd: r3(t), dai: r3(d), media: m.id, cat: 0, toc: 1, am: 0, khung: "day", zoom: 1, vao: vao == null ? "mo" : vao };
      if (imLang) return k;
      truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi(); return k;
    });
  }
  function htmlAmKho() {
    if (!S.kho) { taiKho(); return "<p class=\"tv-goi-y\">Đang mở kho…</p>"; }
    var h = "", nh = S.kho.nhac || [];
    h += "<div class=\"tv-nhom\" style=\"margin-top:14px\">Nhạc nền không lời (" + nh.length + "): ▶ nghe thử, bấm tên để đặt cho cả video</div>";
    if (nh.length) h += "<div class=\"tv-sfx\">" + nh.map(function (x) {
      return "<div class=\"tv-sfx-mot nhac\" data-nguon=\"kn:" + x.id + "\" title=\"" + esc(x.ten) + " · " + gio(x.dai || 0) + "\"><button class=\"nghe\" data-nghe-kho=\"nhac\" data-tep=\"" + esc(x.tep) + "\">▶</button><span>" + esc(x.ten) + "</span><small>" + gio(x.dai || 0) + "</small></div>";
    }).join("") + "</div>";
    else h += "<p class=\"tv-goi-y\">Kho chưa có nhạc. " + (S.kho.nap && S.kho.nap.dang ? "Đang nạp: " + esc(S.kho.nap.buoc) : "<button class=\"tv-nut nho\" data-lam-kho=\"nap\">Tải 94 bản nhạc nền miễn phí bản quyền (khoảng 430 MB)</button>") + "</p>";
    var sx = S.kho.sfx || [];
    if (sx.length) {
      var NH = { chuyen: "Chuyển cảnh", nhan: "Nhấn mạnh", bat: "Bấm, bật, gõ", sang: "Sáng, ting", cang: "Căng thẳng, điện ảnh", vui: "Vui, hài", khac: "Khác" };
      var q = khongDau(S.timSfx || "").toLowerCase();
      h += "<div class=\"tv-nhom\" style=\"margin-top:14px\">Kho hiệu ứng âm mở rộng (" + sx.length + ")</div><input class=\"tv-tim\" id=\"timSfx\" placeholder=\"Tìm: woosh, pop, ding…\" value=\"" + esc(S.timSfx || "") + "\">";
      Object.keys(NH).forEach(function (n) {
        var ds = sx.filter(function (x) { return (x.nhom || "khac") === n && (!q || khongDau(x.ten).toLowerCase().indexOf(q) >= 0); }); if (!ds.length) return;
        h += "<div class=\"tv-sfx-nhom\">" + NH[n] + "</div><div class=\"tv-sfx\">" + ds.map(function (x) {
          return "<div class=\"tv-sfx-mot\" draggable=\"true\" data-nguon=\"ks:" + x.id + "\" title=\"" + esc(x.ten) + " · " + x.dai + " giây" + (x.quyen === "chua_ro" ? " · chưa rõ quyền dùng cho quảng cáo" : "") + "\"><button class=\"nghe\" data-nghe-kho=\"sfx\" data-tep=\"" + esc(x.tep) + "\">▶</button><span>" + esc(x.ten) + "</span><i>＋</i></div>";
        }).join("") + "</div>";
      });
      if (sx.some(function (x) { return x.quyen === "chua_ro"; })) h += "<p class=\"tv-goi-y\">Một số hiệu ứng trong kho của máy này chưa rõ quyền sử dụng, tránh dùng cho quảng cáo trả phí.</p>";
    }
    return h;
  }
  function htmlKhoTuLieu() {
    var h = "<button class=\"tv-tai\" id=\"btnTaiKho\">＋ Thêm tư liệu vào kho<br><small>video cảnh quay, ảnh sản phẩm, logo… dùng lại cho mọi video</small></button>";
    h += "<input type=\"file\" id=\"tepKho\" multiple accept=\"video/*,image/*,.mov,.mp4,.jpg,.jpeg,.png,.webp\" hidden>";
    h += (S.dangTaiKho || []).map(function (x) { return "<div class=\"tv-dang-tai\">" + esc(x.ten) + " " + x.pt + "%<div class=\"thanh\"><i style=\"width:" + x.pt + "%\"></i></div></div>"; }).join("");
    if (!S.kho) { taiKho(); return h + "<p class=\"tv-goi-y\">Đang mở kho…</p>"; }
    h += htmlNguon();
    var ds = S.kho.broll || [], q = khongDau(S.timKho || "").toLowerCase();
    h += "<input class=\"tv-tim\" id=\"timKho\" placeholder=\"Tìm theo tên hoặc thẻ: phòng khách, sản phẩm…\" value=\"" + esc(S.timKho || "") + "\">";
    var loc = ds.filter(function (x) { return (!q || khongDau(x.ten + " " + (x.the || []).join(" ") + " " + (x.ghi_chu || "") + " " + (x.cau || "")).toLowerCase().indexOf(q) >= 0) && (!S.khoAi || x.tao === "ai"); });
    var soAi = ds.filter(function (x) { return x.tao === "ai"; }).length;
    if (soAi) h += "<div class=\"tv-kho-loc\"><button data-kho-loc=\"\" class=\"" + (S.khoAi ? "" : "on") + "\">Tất cả " + ds.length + "</button><button data-kho-loc=\"ai\" class=\"" + (S.khoAi ? "on" : "") + "\">✨ B-roll AI đã tạo " + soAi + "</button></div>";
    if (!ds.length) h += "<p class=\"tv-goi-y\">Kho tư liệu còn trống. Tải lên các cảnh quay phụ (B-roll), ảnh sản phẩm, ảnh khách hàng… và gắn thẻ. Khi \"AI làm tự động\", TISA Agent tìm tư liệu có thẻ khớp lời nói để chèn phủ lên đúng chỗ.</p>";
    h += "<div class=\"tv-kho-luoi\">" + loc.map(function (x) {
      var nho = x.anh_nho ? khoUrl("broll", x.anh_nho) : (x.loai === "anh" ? khoUrl("broll", x.tep) : "");
      return "<div class=\"tv-kho-mot\" draggable=\"true\" data-nguon=\"kb:" + x.id + "\" title=\"" + esc((x.ghi_chu ? "Ghi chú: " + x.ghi_chu + "\n" : "") + (x.cau ? "Câu thoại: " + x.cau + "\n" : "") + (x.tao_luc ? "Tạo lúc " + x.tao_luc + (x.du_an ? " · video " + x.du_an : "") + "\n" : "") + "Bấm để chèn phủ tại kim (làn B-roll)") + "\"><div class=\"anh\" style=\"" + (nho ? "background-image:url('" + nho + "')" : "") + "\">" + (nho ? "" : "🎬") + (x.nguon ? "<b class=\"ng-dau\" title=\"Từ nguồn đã nối\">" + (((S.kho.nguon || []).filter(function (n) { return n.id === x.nguon; })[0] || {}).loai === "drive" ? "☁" : "📁") + "</b>" : "") + (x.loai !== "anh" ? "<em>" + gio(x.dai || 0) + "</em>" : "") + "</div>" +
        "<div class=\"ten\">" + (x.tao === "ai" ? "<b class=\"kho-ai\">AI</b>" : "") + esc(x.ten) + "</div>" + (x.ghi_chu ? "<div class=\"ghi\">" + esc(x.ghi_chu) + "</div>" : "") + "<div class=\"the\">" + (x.the || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
        "<div class=\"nut\"><button data-kho-sua=\"" + x.id + "\" title=\"Đổi tên, thẻ, ghi chú\">✎</button><button data-kho-xoa=\"" + x.id + "\" title=\"Xoá khỏi kho\">🗑</button></div></div>";
    }).join("") + "</div>";
    return h;
  }
  function taiLenKho(files) {
    var ds = Array.prototype.slice.call(files || []); if (!ds.length) return;
    var the = prompt("Gắn thẻ cho " + ds.length + " tệp (cách nhau bằng dấu phẩy), ví dụ: phòng khách, nhà phố, sản phẩm. Thẻ giúp AI tìm đúng cảnh để chèn.", "") || "";
    S.dangTaiKho = S.dangTaiKho || [];
    ds.reduce(function (p, f) {
      return p.then(function () {
        return new Promise(function (xong) {
          var muc = { ten: f.name, pt: 0 }; S.dangTaiKho.push(muc); if (S.tab === "kho") veThuVien();
          var fd = new FormData(); fd.append("the", the); fd.append("tep", f, f.name);
          var x = new XMLHttpRequest(); x.open("POST", API + "/kho/broll");
          x.upload.onprogress = function (e) { if (e.lengthComputable) { muc.pt = Math.round(e.loaded / e.total * 100); if (S.tab === "kho") veThuVien(); } };
          x.onload = x.onerror = function () {
            S.dangTaiKho = S.dangTaiKho.filter(function (y) { return y !== muc; });
            var r = {}; try { r = JSON.parse(x.responseText); } catch (e) {}
            if (!r.ok) bao((r.error || "Không tải được") + ": " + f.name, true); else if (S.kho) S.kho.broll.unshift(r.muc);
            if (S.tab === "kho") veThuVien(); xong();
          };
          x.send(fd);
        });
      });
    }, Promise.resolve());
  }
  function ganKho() {
    var tv = $("#thuVien");
    tv.addEventListener("click", function (e) {
      var ng = e.target.closest("[data-nghe-kho]"); if (ng) { e.stopPropagation(); ngheKho(ng.dataset.ngheKho, ng.dataset.tep); return; }
      if (e.target.closest("#btnTaiKho")) { $("#tepKho").click(); return; }
      var ng = e.target.closest("[data-ng]"); if (ng) { if (ng.dataset.ng === "ai") hopBrollAi(); else hopNguon(ng.dataset.ng); return; }
      var nq = e.target.closest("[data-ng-quet]");
      if (nq) { api("/kho/nguon/" + nq.dataset.ngQuet + "/quet", { body: {} }).then(function (r) { if (!r.ok) return bao(r.error, true); bao("Đang quét lại nguồn…"); taiKho(true).then(theoDoiNguon); }); return; }
      var nx = e.target.closest("[data-ng-xoa]");
      if (nx) {
        if (!confirm("Bỏ nối nguồn này? Tư liệu của nguồn sẽ rời khỏi kho. Tệp gốc trên máy giữ nguyên (bản tải từ Drive sẽ được xoá).")) return;
        api("/kho/nguon/" + nx.dataset.ngXoa + "/xoa", { body: {} }).then(function (r) { if (!r.ok) return bao(r.error, true); taiKho(true); });
        return;
      }
      var kl = e.target.closest("[data-kho-loc]"); if (kl) { S.khoAi = kl.dataset.khoLoc === "ai"; veThuVien(); return; }
      var lk = e.target.closest("[data-lam-kho]");
      if (lk && lk.dataset.lamKho === "nap") { api("/kho/nap", { body: {} }).then(function () { bao("Đang tải nhạc nền vào kho. Có thể mất vài phút, anh/chị cứ làm việc khác."); theoDoiNap(); }); return; }
      var su = e.target.closest("[data-kho-sua]");
      if (su) {
        e.stopPropagation(); var x = (S.kho.broll || []).filter(function (y) { return y.id === su.dataset.khoSua; })[0]; if (!x) return;
        var ten = prompt("Tên tư liệu:", x.ten); if (ten === null) return;
        var the = prompt("Thẻ (cách nhau bằng dấu phẩy):", (x.the || []).join(", ")); if (the === null) return;
        var gc = prompt("Ghi chú: B-roll này là cảnh gì, dùng cho nội dung nào (AI dựa vào đây để dùng lại):", x.ghi_chu || ""); if (gc === null) return;
        api("/kho/broll/" + x.id, { body: { ten: ten, the: the, ghi_chu: gc } }).then(function (r) { if (r.ok) { Object.assign(x, r.muc); veThuVien(); } else bao(r.error, true); });
        return;
      }
      var xo = e.target.closest("[data-kho-xoa]");
      if (xo) {
        e.stopPropagation(); if (!confirm(xo.dataset.khoXoa.charAt(0) === "n" ? "Ẩn tư liệu này khỏi kho? Tệp gốc trong thư mục của bạn vẫn giữ nguyên." : "Xoá tư liệu này khỏi kho? Video đã dùng nó vẫn giữ bản riêng.")) return;
        api("/kho/broll/" + xo.dataset.khoXoa + "/xoa", { body: {} }).then(function (r) { if (r.ok) { S.kho.broll = S.kho.broll.filter(function (y) { return y.id !== xo.dataset.khoXoa; }); veThuVien(); } });
      }
    }, true);
    tv.addEventListener("change", function (e) { if (e.target.id === "tepKho") { taiLenKho(e.target.files); e.target.value = ""; } });
    tv.addEventListener("input", function (e) {
      if (e.target.id === "timSfx" || e.target.id === "timKho") {
        S[e.target.id] = e.target.value; var pos = e.target.selectionStart, id = e.target.id; veThuVien();
        var o = $("#" + id); if (o) { o.focus(); try { o.setSelectionRange(pos, pos); } catch (x) {} }
      }
    });
  }
  function theoDoiNap() {
    setTimeout(function () { taiKho(true).then(function (r) { if (r && r.nap && r.nap.dang) theoDoiNap(); else if (r && r.nap) bao(r.nap.loi ? "Nạp kho lỗi: " + r.nap.loi : "Kho đã sẵn sàng: " + (r.font || []).length + " font, " + (r.nhac || []).length + " bài nhạc, " + (r.sfx || []).length + " hiệu ứng.", !!r.nap.loi); }); }, 4000);
  }
  // ------------------------------------------------------------ Nguồn B-roll: thư mục trên máy, link Google Drive
  function htmlNguon() {
    var ds = (S.kho && S.kho.nguon) || [];
    var h = "<div class=\"ng\"><div class=\"ng-dau\">Nguồn tư liệu cho AI <small>TISA Agent tự lấy B-roll từ đây</small></div>" +
      "<div class=\"ng-nut\"><button data-ng=\"thu_muc\">📁 Thư mục trên máy</button><button data-ng=\"drive\">🔗 Link Google Drive</button><button data-ng=\"ai\" class=\"ai\">🎬 Tạo B-roll bằng AI (SnapGen) từ lời thoại</button></div>";
    h += ds.map(function (n) {
      var tt = n.dang ? "<span class=\"ng-quay\"></span>" + esc(n.buoc || "Đang quét…") : n.loi ? "<em>" + esc(n.loi) + "</em>" : (n.so || 0) + " tư liệu" + (n.quet_luc ? " · quét " + esc(String(n.quet_luc).slice(11, 16)) : "");
      return "<div class=\"ng-mot\"><i>" + (n.loai === "drive" ? "☁" : "📁") + "</i><div><b>" + esc(n.ten) + "</b><small title=\"" + esc(n.duong || n.link || "") + "\">" + tt + "</small></div>" +
        "<button data-ng-quet=\"" + n.id + "\" title=\"Quét lại (lấy tệp mới thêm)\"" + (n.dang ? " disabled" : "") + ">↻</button><button data-ng-xoa=\"" + n.id + "\" title=\"Bỏ nối\">✕</button></div>";
    }).join("");
    if (!ds.length) h += "<p class=\"ng-goi-y\">Chọn thư mục chứa cảnh quay (kể cả thư mục Google Drive đã đồng bộ trên máy) hoặc dán link thư mục Drive. Tên thư mục con thành thẻ, ví dụ <b>Phòng khách/</b>, để AI chèn đúng cảnh theo lời nói.</p>";
    return h + "</div>";
  }
  function hopNguon(loai) {
    var laMay = loai === "thu_muc";
    S.hopTen = ""; moHop("<div class=\"ngh\"><div class=\"tl-dau\"><h3>" + (laMay ? "📁 Nối thư mục B-roll trên máy" : "🔗 Nối thư mục Google Drive") + "</h3><p>" +
      (laMay ? "TISA Agent được quyền <b>đọc</b> tư liệu trong thư mục này để AI tự chèn B-roll. Không sửa, không xoá, không chép tệp gốc. Thêm tệp mới vào thư mục rồi bấm ↻ là kho cập nhật."
        : "Dán link thư mục (hoặc một tệp) trên Google Drive, TISA Agent tải tư liệu về kho trên máy để dựng nhanh. Đã nối ở mục <b>Google Drive</b> trên menu thì thư mục riêng cũng lấy được. Chưa nối thì bật chia sẻ <b>Bất kỳ ai có đường liên kết</b>.") + "</p></div>" +
      (laMay ? "<div class=\"ngh-chon\"><button class=\"tv-nut chinh\" id=\"ngChon\">📂 Chọn thư mục…</button><span>hoặc dán đường dẫn:</span></div>" +
        "<input class=\"tv-o-chu\" id=\"ngDuong\" placeholder=\"/Users/ten/Movies/B-roll\">"
        : "<input class=\"tv-o-chu\" id=\"ngLink\" placeholder=\"https://drive.google.com/drive/folders/…\">") +
      "<label class=\"ngh-o\"><span>Tên gọi (tuỳ chọn)</span><input class=\"tv-o-chu\" id=\"ngTen\" placeholder=\"" + (laMay ? "Cảnh quay dự án A" : "B-roll trên Drive") + "\"></label>" +
      "<label class=\"ngh-o\"><span>Thẻ chung cho cả nguồn (tuỳ chọn)</span><input class=\"tv-o-chu\" id=\"ngThe\" placeholder=\"bất động sản, căn hộ mẫu\"></label>" +
      "<p class=\"ngh-meo\">💡 Đặt tư liệu theo thư mục con: <b>Phòng khách/</b>, <b>Hồ bơi/</b>, <b>Sản phẩm/</b>… TISA Agent lấy tên thư mục làm thẻ, AI nghe lời nói có chữ trùng là chèn đúng cảnh.</p>" +
      (laMay ? "<p class=\"ngh-meo\">☁ Đã cài Google Drive cho máy tính? Chọn thư mục trong <b>Google Drive › Drive của tôi</b> là dùng thẳng, khỏi tải lại.</p>" : "") +
      "<div id=\"ngLoi\"></div><div class=\"hang\"><button class=\"tv-nut nhe\" id=\"ngHuy\">Huỷ</button><button class=\"tv-nut chinh\" id=\"ngNoi\">Nối và quét</button></div></div>");
    $("#ngHuy").onclick = dongHop;
    var chon = $("#ngChon");
    if (chon) chon.onclick = function () {
      chon.disabled = true; chon.textContent = "Đang mở hộp chọn (xem cửa sổ Finder)…";
      api("/kho/nguon/chon-thu-muc", { body: {} }).then(function (r) {
        chon.disabled = false; chon.textContent = "📂 Chọn thư mục…";
        if (!r.ok) { $("#ngLoi").innerHTML = "<div class=\"loi\">" + esc(r.error || "Không mở được hộp chọn thư mục.") + "</div>"; return; }
        if (r.duong) { $("#ngDuong").value = r.duong; if (!$("#ngTen").value) $("#ngTen").value = r.duong.replace(/\/+$/, "").split("/").pop(); }
      });
    };
    $("#ngNoi").onclick = function () {
      var b = this, body = { loai: loai, ten: $("#ngTen").value, the: $("#ngThe").value };
      if (laMay) body.duong = $("#ngDuong").value; else body.link = $("#ngLink").value;
      if (!(body.duong || body.link || "").trim()) { $("#ngLoi").innerHTML = "<div class=\"loi\">" + (laMay ? "Chọn hoặc dán đường dẫn thư mục." : "Dán link Google Drive.") + "</div>"; return; }
      b.disabled = true; b.textContent = "Đang nối…";
      api("/kho/nguon", { body: body }).then(function (r) {
        b.disabled = false; b.textContent = "Nối và quét";
        if (!r.ok) { $("#ngLoi").innerHTML = "<div class=\"loi\">" + esc(r.error || "Chưa nối được.") + "</div>"; return; }
        dongHop(); bao(laMay ? "Đã nối thư mục, đang quét tư liệu…" : "Đã nối Drive, đang tải tư liệu về…");
        S.tab = "kho"; document.querySelectorAll(".tv-tab").forEach(function (t) { t.classList.toggle("on", t.dataset.tab === "kho"); });
        taiKho(true).then(theoDoiNguon);
      });
    };
  }
  var hNguon = 0;
  function theoDoiNguon() {
    clearTimeout(hNguon);
    if (!((S.kho && S.kho.nguon) || []).some(function (n) { return n.dang; })) return;
    hNguon = setTimeout(function () {
      taiKho(true).then(function (r) {
        if (r && (r.nguon || []).some(function (n) { return n.dang; })) return theoDoiNguon();
        (r && r.nguon || []).forEach(function (n) { if (n.loi) bao(n.ten + ": " + n.loi, true); });
        bao("Kho tư liệu đã cập nhật: " + ((r && r.broll) || []).length + " tư liệu.");
      });
    }, 2500);
  }

  // ------------------------------------------------------------ Bộ công cụ edit: thiếu gì báo ngay, bấm là cài
  var CC_VIEC = { btnXuat: [["ffmpeg"], "xuất video"], btnNhanBan: [["ffmpeg", "yt_dlp", "pillow"], "nhân bản mẫu edit"],
    btnThietLap: [["ffmpeg"], "AI tự edit"], btnAi: [["ffmpeg"], "AI làm nhanh"], btnPhuDe: [["ffmpeg"], "làm phụ đề tự động"], btnBrollAi: [["ffmpeg"], "tạo B-roll bằng AI"], btnCatLang: [["ffmpeg"], "cắt khoảng lặng"] };
  function kiemCongCu(hienNeuThieu) {
    return api("/cong-cu").then(function (r) {
      if (!r.ok) return null;
      S.cc = r; if (r.ds) r.ds.forEach(function (x) { if (x.id === "ffmpeg") S.ff = x.co; });
      var nut = $("#btnCongCu"); if (nut) { nut.classList.toggle("canh", !r.du); nut.title = r.du ? "Công cụ edit: đã đủ" : "Máy còn thiếu " + r.thieu.length + " công cụ edit: bấm để cài"; }
      var deSau = false; try { deSau = sessionStorage.getItem("tisa.video.cc.desau") === "1"; } catch (e) {}
      if (hienNeuThieu && !r.du && !deSau && !S.hop) hopCongCu();
      return r;
    });
  }
  function thieuCho(ids) { return S.cc ? ids.filter(function (i) { return S.cc.thieu.indexOf(i) >= 0; }) : []; }
  function hopCongCu(viec, tiep) {
    S.hopTen = "cong_cu";
    var r = S.cc || { ds: [], thieu: [] };
    var can = r.ds.filter(function (x) { return x.bat_buoc && !x.co; });
    var hang = r.ds.map(function (x) {
      var tt = x.co ? "<span class=\"cc-co\">Đã có</span>" : x.bat_buoc ? "<span class=\"cc-thieu\">Thiếu</span>"
        : "<button class=\"tv-nut nho\" data-cc-cai=\"" + x.id + "\">Cài (" + esc(x.dung_luong.replace("khoảng ", "~")) + ")</button>";
      return "<div class=\"cc-mot " + (x.co ? "ok" : x.bat_buoc ? "thieu" : "tuy") + "\"><i>" + (x.co ? "✓" : x.bat_buoc ? "!" : "○") + "</i><div><b>" + esc(x.ten) + "</b><small>" + esc(x.dung_de) + (x.bat_buoc ? "" : " · không bắt buộc") + "</small></div>" + tt + "</div>";
    }).join("");
    moHop("<div class=\"cc\"><div class=\"tl-dau\"><h3>🧰 " + (can.length ? "Cài công cụ để edit video" : "Công cụ edit video") + "</h3><p>" +
      (can.length ? (viec ? "Để <b>" + esc(viec) + "</b>, máy" : "Máy") + " còn thiếu <b>" + can.length + " công cụ</b>. Bấm <b>Cài đặt ngay</b>: TISA Agent tự tải và cài, khoảng 1 đến 3 phút, không cần mở Terminal hay khởi động lại."
        : "Máy đã đủ công cụ để edit, xuất video và nhân bản mẫu.") + "</p></div>" +
      "<div class=\"cc-ds\">" + hang + "</div><div id=\"ccTT\"></div>" +
      "<div class=\"hang\"><button class=\"tv-nut nhe\" id=\"ccDong\">" + (can.length ? "Để sau" : "Đóng") + "</button>" +
      (can.length ? "<button class=\"tv-nut chinh\" id=\"ccCai\">⚡ Cài đặt ngay</button>" : "") + "</div></div>");
    $("#ccDong").onclick = function () { if (can.length) try { sessionStorage.setItem("tisa.video.cc.desau", "1"); } catch (e) {} dongHop(); };
    function chay(ids) {
      var nut = $("#ccCai"); if (nut) nut.disabled = true;
      $("#ccTT").innerHTML = "<div class=\"cc-dang\"><span class=\"ng-quay\"></span><span id=\"ccBuoc\">Đang bắt đầu…</span></div>";
      api("/cai-cong-cu", { body: { ds: ids } }).then(function (k) {
        if (!k.ok) { if (nut) nut.disabled = false; $("#ccTT").innerHTML = "<div class=\"loi\">" + esc(k.error && /quyền|403|cấm/i.test(k.error) ? "Chỉ chủ máy cài được công cụ. Nhờ chủ máy mở trang này và bấm Cài đặt ngay." : (k.error || "Chưa cài được.")) + "</div>"; return; }
        (function cho() {
          setTimeout(function () {
            kiemCongCu(false).then(function (t) {
              if (!t) return cho();
              if (t.dang_cai) { var b = $("#ccBuoc"); if (b) b.textContent = t.buoc || "Đang cài…"; return cho(); }
              if (t.loi && !thieuCho(ids).length === false) { $("#ccTT").innerHTML = "<div class=\"loi\">" + esc(t.loi) + "</div>"; if (nut) { nut.disabled = false; nut.textContent = "Thử lại"; } return; }
              if (thieuCho(ids).length) { $("#ccTT").innerHTML = "<div class=\"loi\">" + esc(t.loi || "Chưa cài xong, bấm Thử lại.") + "</div>"; if (nut) { nut.disabled = false; nut.textContent = "Thử lại"; } return; }
              api("/trang-thai").then(function (q) { S.ff = !!q.ffmpeg; S.ffHd = q.huong_dan || ""; S.nghe = q.nghe || S.nghe; });
              $("#hop").querySelector(".cc").innerHTML = "<div class=\"cc-xong\"><div class=\"to\">✅</div><h3>Máy đã đủ công cụ</h3><p>" + (t.loi ? esc(t.loi) : "Anh/chị edit, xuất video và nhân bản mẫu được ngay.") + "</p>" +
                "<div class=\"hang\"><button class=\"tv-nut chinh\" id=\"ccTiep\">" + (viec ? "Tiếp tục " + esc(viec) : "Bắt đầu edit") + "</button></div></div>";
              $("#ccTiep").onclick = function () { dongHop(); if (tiep) tiep(); };
            });
          }, 2000);
        })();
      });
    }
    var nut = $("#ccCai"); if (nut) nut.onclick = function () { chay(can.map(function (x) { return x.id; })); };
    $("#hop").querySelectorAll("[data-cc-cai]").forEach(function (b) { b.onclick = function () { b.disabled = true; chay([b.dataset.ccCai]); }; });
    if (r.dang_cai) chay([]);
  }
  function ganChanCongCu() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[id]"); if (!b || !CC_VIEC[b.id] || !S.cc) return;
      var c = CC_VIEC[b.id]; if (!thieuCho(c[0]).length) return;
      e.preventDefault(); e.stopImmediatePropagation();
      hopCongCu(c[1], function () { b.click(); });
    }, true);
  }
  function khongDau(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D"); }

  // ------------------------------------------------------------ thư viện (cột trái)
  function veThuVien() {
    var el = $("#thuVien"), h = "";
    if (S.tab === "chu") {
      h += "<div class=\"tv-nhom\">Kiểu chữ: bấm để thêm tại kim, hoặc kéo vào làn Chữ</div><div class=\"tv-luoi\">";
      Object.keys(KIEU).forEach(function (id) {
        var b = KIEU[id], st = "font-family:'" + b.font + "';font-weight:" + b.dam + ";color:" + b.mau + ";font-size:15px;" +
          (b.nen ? "background:" + b.nen + ";padding:3px 8px;border-radius:6px;" : "") + (b.vien ? "-webkit-text-stroke:" + (b.vien === "#000000" || b.vien === "#111111" ? "0.6px" : "0.8px") + " " + b.vien + ";paint-order:stroke fill;" : "") + (b.bong ? "text-shadow:0 2px 4px rgba(0,0,0,.6);" : "");
        if (b.mau2) st += "background:linear-gradient(" + b.mau + "," + b.mau2 + ");-webkit-background-clip:text;color:transparent;";
        if (b.sang) st += "text-shadow:0 0 6px " + b.sang + ",0 0 12px " + b.sang + ";";
        h += "<div class=\"tv-the\" draggable=\"true\" data-nguon=\"kieu:" + id + "\" title=\"" + b.ten + "\" style=\"background:#3a3d48\"><span class=\"mau\" style=\"" + st + "\">" + b.ten + "</span></div>";
      });
      h += "</div><div class=\"tv-nhom\" style=\"margin-top:14px\">Mẫu chữ phối hợp (nhiều lớp, có chuyển động)</div><div class=\"tv-luoi\">";
      MAU_GHEP.forEach(function (g) { h += "<div class=\"tv-the ghep\" draggable=\"true\" data-nguon=\"ghep:" + g.id + "\" title=\"" + esc(g.ten) + "\">" + veMauNho(g) + "<small>" + esc(g.ten) + "</small></div>"; });
      h += "</div><div class=\"tv-nhom\" style=\"margin-top:14px\">Phụ đề tự động: bấm một kiểu để nghe lời và tạo phụ đề</div><div class=\"tv-luoi\">";
      Object.keys(KIEU_PD).forEach(function (id) {
        var b = KIEU_PD[id], st = "font-family:'" + b.font + "';font-weight:" + b.dam + ";color:" + b.mau + ";font-size:14px;" + (b.nen ? "background:" + b.nen + ";padding:2px 6px;border-radius:5px;" : "") + (b.vien ? "-webkit-text-stroke:0.6px " + b.vien + ";paint-order:stroke fill;" : "");
        var mau = b.nhan === "nen_tu" ? "<b style=\"background:" + b.mau_nhan + ";border-radius:4px;padding:0 3px\">" : "<b style=\"color:" + (b.nhan ? b.mau_nhan : b.mau) + "\">";
        h += "<div class=\"tv-the\" data-nguon=\"pd:" + id + "\" title=\"" + esc(b.ten) + "\" style=\"background:#3a3d48\"><span class=\"mau\" style=\"" + st + "\">" + (b.hoa ? "XIN " : "Xin ") + mau + (b.hoa ? "CHÀO" : "chào") + "</b>" + (b.hoa ? " BẠN" : " bạn") + "</span><small>" + esc(b.ten) + "</small></div>";
      });
      h += "</div><p class=\"tv-goi-y\">Mẹo: chữ vẽ lên khung bên giữa, kéo để dời chỗ, kéo nút tròn ở góc để đổi cỡ. Tránh vùng đỏ khi bật \"Vùng an toàn TikTok\".</p>";
    } else if (S.tab === "kho") {
      h += htmlKhoTuLieu();
    } else if (S.tab === "cn") {
      h += window.TISAChuNeon ? window.TISAChuNeon.htmlThuVien() : "<p class=\"tv-goi-y\">Đang tải…</p>";
    } else if (S.tab === "pc") {
      h += window.TISAPhongCach ? window.TISAPhongCach.htmlThuVien(S) : "<p class=\"tv-goi-y\">Đang tải phong cách…</p>";
    } else if (S.tab === "sticker") {
      h += "<div class=\"tv-nhom\">Sticker: bấm để thêm vào làn Hình</div><div class=\"tv-luoi st\">";
      STICKER.forEach(function (s) { h += "<div class=\"tv-the tv-st\" draggable=\"true\" data-nguon=\"st:" + s + "\">" + s + "</div>"; });
      h += "</div>";
      var anhs = S.da ? S.da.media.filter(function (m) { return m.loai === "anh"; }) : [];
      if (anhs.length) { h += "<div class=\"tv-nhom\" style=\"margin-top:14px\">Ảnh của bạn (thả vào làn Hình để làm logo, ảnh chèn)</div><div class=\"tv-ds\">" + anhs.map(htmlMedia).join("") + "</div>"; }
    } else {
      var am = S.tab === "am";
      h += "<button class=\"tv-tai\" id=\"btnTai\">＋ " + (am ? "Tải nhạc / âm thanh lên" : "Tải video, ảnh lên") + "<br><small>hoặc kéo thả tệp vào đây</small></button>";
      h += S.dangTai.map(function (x) { return "<div class=\"tv-dang-tai\">" + esc(x.ten) + " " + x.pt + "%<div class=\"thanh\"><i style=\"width:" + x.pt + "%\"></i></div></div>"; }).join("");
      var ds = S.da ? S.da.media.filter(function (m) { return !m.sfx && (am ? m.loai === "am" || m.loai === "video" : m.loai !== "am"); }) : [];
      if (ds.length) h += "<div class=\"tv-nhom\">" + (am ? "Âm thanh (video cũng lấy được tiếng)" : "Đã tải lên: bấm để thêm vào cuối làn Video") + "</div><div class=\"tv-ds\">" + ds.map(htmlMedia).join("") + "</div>";
      else h += "<p class=\"tv-goi-y\">" + (am ? "Chưa có âm thanh. TISA Agent không tự thêm nhạc nền: bạn tải nhạc có bản quyền hoặc nhạc của mình." : "Chưa có tệp nào. Tải video quay bằng điện thoại (dọc 9:16 là đẹp nhất), ảnh sản phẩm…") + "</p>";
      if (am) h += htmlKhoSfx() + htmlAmKho();
    }
    el.innerHTML = h;
    if (S.tab === "pc" && window.TISAPhongCach) window.TISAPhongCach.veXem(el);
    if (S.tab === "cn" && window.TISAChuNeon) window.TISAChuNeon.veXem(el);
  }
  function htmlKhoSfx() {
    if (!S.sfx) { taiKhoSfx(); return "<div class=\"tv-nhom\" style=\"margin-top:14px\">Kho hiệu ứng âm thanh</div><p class=\"tv-goi-y\">Đang tải…</p>"; }
    var h = "<div class=\"tv-nhom\" style=\"margin-top:14px\">Kho hiệu ứng âm thanh (" + S.sfx.ds.length + "): ▶ nghe thử, ＋ thêm tại kim, hoặc kéo vào làn Âm thanh</div>";
    Object.keys(S.sfx.nhom || {}).forEach(function (n) {
      var ds = S.sfx.ds.filter(function (x) { return x.nhom === n; }); if (!ds.length) return;
      h += "<div class=\"tv-sfx-nhom\">" + esc(S.sfx.nhom[n]) + "</div><div class=\"tv-sfx\">" + ds.map(function (x) {
        return "<div class=\"tv-sfx-mot\" draggable=\"true\" data-nguon=\"sx:" + esc(x.ten) + "\" title=\"" + esc(x.nhan) + " · " + x.dai + " giây\"><button class=\"nghe\" data-nghe=\"" + esc(x.ten) + "\" title=\"Nghe thử\">▶</button><span>" + esc(x.nhan) + "</span><i>＋</i></div>";
      }).join("") + "</div>";
    });
    return h;
  }
  function taiKhoSfx() {
    if (S.sfxDangTai) return; S.sfxDangTai = true;
    api("/sfx").then(function (r) { S.sfxDangTai = false; if (r.ok) { S.sfx = r; if (S.tab === "am") veThuVien(); } });
  }
  var amThu = null;
  function ngheThu(ten) {
    if (!amThu) amThu = new Audio();
    amThu.pause(); amThu.src = "/tisa-video/sfx/" + encodeURIComponent(ten); amThu.currentTime = 0;
    var p = amThu.play(); if (p && p.catch) p.catch(function () {});
  }
  // Hiệu ứng âm: chép từ kho vào dự án (một lần) rồi đặt khối ở làn Âm thanh còn trống tại bd.
  function themSfx(ten, lan, bd, am, imLang) {
    if (!S.da) return Promise.resolve(null);
    return api("/du-an/" + S.da.id + "/them-sfx", { body: { ten: ten } }).then(function (r) {
      if (!r.ok) { bao(r.error || "Không thêm được hiệu ứng", true); return null; }
      var m = media(r.media.id); if (!m) { m = r.media; S.da.media.push(m); }
      var t = bd == null ? S.t : bd, k = { id: idMoi(), lan: lan || lanTrong("am", t, m.dai || 1), bd: r3(t), dai: m.dai || 1, media: m.id, cat: 0, toc: 1, am: am == null ? 0.7 : am };
      if (imLang) return k;
      truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi(); return k;
    });
  }
  function veMauNho(g) {
    return "<span class=\"mau\" style=\"font-size:12px\">" + g.lop.map(function (l) {
      if (l.sticker) return "<span style=\"font-size:16px\">" + l.sticker + "</span>";
      var b = KIEU[l.kieu] || KIEU.chu_trang;
      return "<span style=\"display:inline-block;font-family:'" + b.font + "';font-weight:" + b.dam + ";color:" + b.mau + ";" + (b.nen ? "background:" + b.nen + ";padding:1px 5px;border-radius:4px;" : "") + (b.vien ? "-webkit-text-stroke:0.5px " + b.vien + ";paint-order:stroke fill;" : "") + (b.sang ? "text-shadow:0 0 6px " + b.sang + ";" : "") + "\">" + esc(String(l.chu).split("\n")[0].slice(0, 16)) + "</span>";
    }).join("<br>") + "</span>";
  }
  function htmlMedia(m) {
    var th = m.loai === "anh" ? mediaUrl(m) : (m.loai === "video" ? S.thumb[m.id] : "");
    if (m.loai === "video" && !th) taoThumb(m);
    var bieu = m.loai === "am" ? "🎵" : (th ? "" : "🎬");
    return "<div class=\"tv-mt\" draggable=\"true\" data-nguon=\"m:" + m.id + "\" title=\"" + esc(m.ten) + "\"><div class=\"anh\" style=\"" + (th ? "background-image:url('" + th + "')" : "") + "\">" + bieu + "</div>" +
      "<div style=\"min-width:0\"><div class=\"ten\">" + esc(m.ten) + "</div><small>" + (m.loai === "anh" ? "Ảnh" : gio(m.dai || 0)) + (m.w ? " · " + m.w + "×" + m.h : "") + "</small></div><span>＋</span></div>";
  }
  function ganThuVien() {
    $("#tabTrai").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-tab]"); if (!b) return;
      S.tab = b.dataset.tab; document.querySelectorAll("#tabTrai button").forEach(function (x) { x.classList.toggle("on", x === b); }); veThuVien();
    });
    var tv = $("#thuVien");
    tv.addEventListener("click", function (e) {
      if (e.target.closest("#btnTai")) { $("#tepVao").click(); return; }
      var pcb = e.target.closest("[data-pc]"); if (pcb) { S.pc = pcb.dataset.pc; veThuVien(); return; }
      var ng = e.target.closest("[data-nghe]"); if (ng) { e.stopPropagation(); ngheThu(ng.dataset.nghe); return; }
      var t = e.target.closest("[data-nguon]"); if (!t) return;
      var n = t.dataset.nguon;
      if (n.indexOf("m:") === 0) { var m = media(n.slice(2)); if (m && S.tab === "am") return themTuThuVien(n, lanTrong("am", S.t, m.dai || 5), S.t); if (m && S.tab === "sticker" && m.loai === "anh") return themTuThuVien(n, "hinh", S.t); }
      themTuThuVien(n);
    });
    tv.addEventListener("dragstart", function (e) { var t = e.target.closest("[data-nguon]"); if (!t) return; e.dataTransfer.setData("text/plain", "tisa:" + t.dataset.nguon); e.dataTransfer.effectAllowed = "copy"; });
    tv.addEventListener("dragover", function (e) { if (e.dataTransfer.types.indexOf("Files") >= 0) e.preventDefault(); });
    tv.addEventListener("drop", function (e) { if (e.dataTransfer.files.length) { e.preventDefault(); taiTep(e.dataTransfer.files); } });
    $("#tepVao").addEventListener("change", function () { var f = S.sauTai, p = taiTep(this.files); S.sauTai = null; this.value = ""; if (f && p) p.then(f); });
    $("#tepVao").addEventListener("cancel", function () { S.sauTai = null; });
    var khung = $("#khung");
    khung.addEventListener("dragover", function (e) { e.preventDefault(); khung.classList.add("keo-tha"); });
    khung.addEventListener("dragleave", function () { khung.classList.remove("keo-tha"); });
    khung.addEventListener("drop", function (e) {
      e.preventDefault(); khung.classList.remove("keo-tha");
      if (e.dataTransfer.files.length) return taiTep(e.dataTransfer.files);
      var raw = e.dataTransfer.getData("text/plain") || ""; if (raw.indexOf("tisa:") === 0) themTuThuVien(raw.slice(5));
    });
  }

  // ------------------------------------------------------------ tải tệp lên
  // Tải nhiều tệp cùng lúc: tệp nào xong trước cũng chờ để vào timeline đúng thứ tự đã chọn. Đang tải mà mở dự án khác thì tệp ở lại dự án cũ.
  function taiTep(files) {
    if (!S.da) return;
    var g = giuDuAn(), hang = Promise.resolve(), ds = Array.prototype.slice.call(files || []);
    ds.forEach(function (f) {
      var x = { ten: f.name, pt: 0, da: g.id }; S.dangTai.push(x);
      if (S.tab === "chu" || S.tab === "sticker") { S.tab = /^audio\//.test(f.type) ? "am" : "media"; document.querySelectorAll("#tabTrai button").forEach(function (b) { b.classList.toggle("on", b.dataset.tab === S.tab); }); }
      veThuVien();
      var tai = taiMot(g.id, f, function (pt) { x.pt = pt; veThuVien(); }).then(function (m) {
        S.dangTai = S.dangTai.filter(function (y) { return y !== x; });
        return m;
      }, function (e) { S.dangTai = S.dangTai.filter(function (y) { return y !== x; }); veThuVien(); bao(e.message + " (" + f.name + ")", true); return null; });
      hang = hang.then(function () { return tai; }).then(function (m) {
        if (!m) return;
        if (!g.con()) { veThuVien(); bao("Đã tải " + f.name + " vào dự án trước đó. Mở lại dự án đó, xem ở thẻ Video."); return; }
        if (!media(m.id)) S.da.media.push(m);
        return new Promise(function (ok) { if (!m.dai && m.loai !== "anh") doDai(m, ok); else ok(); }).then(function () {
          if (!g.con()) return;
          truocSua();
          if (m.loai === "am") S.da.khoi.push(khoiMedia(m, lanTrong("am", 0, m.dai || 5), 0));
          else S.da.khoi.push(khoiMedia(m, "video", cuoiLan("video")));
          daDoi(); veThuVien(); if (tongDai() > S.pxs && S.da.khoi.length < 4) vuaKhung();
          bao("Đã tải " + f.name);
          if (S.khiTai) S.khiTai(m);
        });
      });
    });
    return hang;
  }
  function taiMot(daId, f, tienDo) {
    return new Promise(function (ok, hong) {
      var fd = new FormData(); fd.append("tep", f, f.name);
      var xhr = new XMLHttpRequest(); xhr.open("POST", API + "/du-an/" + daId + "/tai-len");
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) tienDo(Math.round(e.loaded / e.total * 100)); };
      xhr.onload = function () { var r = {}; try { r = JSON.parse(xhr.responseText); } catch (e) { r = { error: "Máy chủ trả lỗi " + xhr.status }; } if (r.ok) ok(r.media); else hong(new Error(r.error || "Tải lên lỗi")); };
      xhr.onerror = function () { hong(new Error("Mất kết nối khi tải")); };
      xhr.send(fd);
    });
  }
  // Máy chưa có ffmpeg thì máy chủ không đo được độ dài: trình duyệt tự đo.
  function doDai(m, xong) {
    var e = document.createElement(m.loai === "am" ? "audio" : "video"); e.preload = "metadata"; e.muted = true;
    e.onloadedmetadata = function () {
      m.dai = Math.round((e.duration || 0) * 1000) / 1000; if (e.videoWidth) { m.w = e.videoWidth; m.h = e.videoHeight; }
      e.removeAttribute("src"); e.load();
      S.da.khoi.forEach(function (k) { if (k.media === m.id && LOAI[k.lan] !== "hinh" && k.dai > daiToiDa(k)) k.dai = daiToiDa(k); });
      if (xong) xong(); else daDoi(false);
    };
    e.onerror = function () { if (xong) xong(); };
    e.src = mediaUrl(m);
  }

  // ------------------------------------------------------------ thuộc tính (cột phải)
  function oSo(nhan, khoa, gt, buoc, min, max, donVi) {
    return "<div class=\"tt-dong\"><label>" + nhan + "</label><input type=\"number\" data-k=\"" + khoa + "\" value=\"" + (Math.round(gt * 100) / 100) + "\" step=\"" + buoc + "\"" + (min != null ? " min=\"" + min + "\"" : "") + (max != null ? " max=\"" + max + "\"" : "") + "></div>";
  }
  function oTruot(nhan, khoa, gt, min, max, buoc, hien) {
    return "<div class=\"tt-dong\"><label>" + nhan + "<b data-hien=\"" + khoa + "\">" + hien + "</b></label><input type=\"range\" data-k=\"" + khoa + "\" min=\"" + min + "\" max=\"" + max + "\" step=\"" + buoc + "\" value=\"" + gt + "\"></div>";
  }
  function hexMau(c) { if (/^#[0-9a-f]{6}$/i.test(c || "")) return c; if (/^#[0-9a-f]{3}$/i.test(c || "")) return "#" + c.slice(1).split("").map(function (x) { return x + x; }).join(""); return "#000000"; }
  function oMau(nhan, khoa, gt, coTat) {
    return "<div class=\"tt-dong\"><div class=\"tt-nhan\">" + nhan + "</div><div class=\"tt-mau\"><input type=\"color\" data-k=\"" + khoa + "\" value=\"" + hexMau(gt) + "\"" + (coTat && !gt ? " disabled" : "") + ">" +
      (coTat ? "<label><input type=\"checkbox\" data-tat=\"" + khoa + "\"" + (gt ? "" : " checked") + "> Không có</label>" : "") + "</div></div>";
  }
  function veThuocTinh() {
    var el = $("#thuocTinh"), k = khoi(S.chon);
    if (!k && S.gon && S.veDe) { S.veDe(el); return; }
    if (!k) {
      var coVid = (S.da && S.da.khoi || []).some(function (x) { return x.lan === "video"; });
      var coAi = (S.da && S.da.khoi || []).some(function (x) { return x.pd || x.gr || x.cn; });
      var coBr = (S.da && S.da.khoi || []).some(function (x) { return x.lan === "phu"; });
      var tlHien = (S.da && S.da.ti_le) || "9:16";
      function bc(so, xong, tieu, mo, nut) { return "<div class=\"ag-buoc" + (xong ? " xong" : "") + "\"><i>" + (xong ? "✓" : so) + "</i><div><b>" + tieu + "</b><span>" + mo + "</span>" + (nut || "") + "</div></div>"; }
      el.innerHTML = "<div class=\"ag\"><div class=\"ag-dau\"><span>AI Agent</span><b>Dựng video trong 4 bước</b></div>" +
        bc(1, coVid, "Tải video quay", coVid ? "Đã có video trên timeline." : "Kéo thả video vào khung giữa hoặc bấm nút dưới.", coVid ? "" : "<button class=\"tv-nut nho\" data-lam=\"tai_video\">＋ Tải video lên</button>") +
        bc(2, true, "Khung hình", "Video xuất ra theo tỷ lệ này.", "<div class=\"ag-tile\">" + Object.keys(TI_LE).map(function (k) { return "<button data-tile=\"" + k + "\"" + (k === tlHien ? " class=\"on\"" : "") + "><i style=\"aspect-ratio:" + TI_LE[k][0] + "/" + TI_LE[k][1] + "\"></i>" + k + "</button>"; }).join("") + "</div>") +
        bc(3, coAi, "AI tự edit", "Nghe lời nói, cắt khoảng lặng, phụ đề, hook, graphic, zoom, nhạc, hiệu ứng âm.", "<div class=\"ag-hai\"><button class=\"tv-nut chinh ag-to\" data-lam=\"mo_tl\">✨ AI tự edit</button><button class=\"tv-nut nho\" data-lam=\"mo_hook\" title=\"AI chọn đoạn hay nhất đưa lên 3 giây đầu\">🪝 Tối ưu hook</button><button class=\"tv-nut nho\" data-lam=\"mo_cg\" title=\"AI bỏ ừm ờ, lặp từ, câu nói lại; xem lại trước khi cắt\">✂️ Cắt gọt lời</button></div>" + (coAi ? "<button class=\"tv-nut nho ag-gy\" data-lam=\"mo_gy\">💬 Góp ý để AI sửa lại</button>" : "")) +
        bc(4, coBr, "Thêm B-roll", "AI đọc lời thoại, tạo cảnh minh hoạ bằng SnapGen, hoặc lấy từ kho của bạn.", "<div class=\"ag-hai\"><button class=\"tv-nut nho ai\" data-lam=\"mo_br_ai\">🎬 B-roll AI</button><button class=\"tv-nut nho\" data-lam=\"tab_kho\">📁 Kho tư liệu</button></div>") +
        "<div class=\"ag-xuat\"><button class=\"tv-nut chinh\" data-lam=\"xuat\">⬇ Xuất video " + tlHien + "</button></div></div>" +
        "<div class=\"tt-tieu\" style=\"margin-top:16px\">Công cụ khác</div><div class=\"bd-the\">" +
        "<button data-lam=\"mo_zoom\" class=\"bd-mot zoomcat\"><b>✂️ Cắt buổi Zoom thành video ngắn</b><span>Buổi Zoom, livestream 1 đến 4 tiếng: AI tách từng chủ đề thành video có tiêu đề, hook, phụ đề</span></button>" +
        "<button data-lam=\"mo_nb\" class=\"bd-mot tim\"><b>🧬 Nhân bản mẫu edit</b><span>Dán link video có kiểu edit bạn thích, AI đóng gói thành mẫu dùng lâu dài</span></button>" +
        "<button data-lam=\"tab_cn\" class=\"bd-mot\"><b>🔤 Chữ hiệu ứng</b><span>Neon, vàng sang trọng, viết tay, nút CTA kèm âm thanh</span></button></div>" +
        "<details class=\"ag-phim\"><summary>Phím tắt</summary><div class=\"tt-trong\">Phím cách: phát / dừng<br>Cmd/Ctrl+Z: hoàn tác · Shift: làm lại<br>Cmd/Ctrl+B: tách tại kim<br>Cmd/Ctrl+D: nhân đôi<br>Delete: xoá khối<br>← →: lùi / tới 1 khung (Shift: 1 giây)<br>Cmd/Ctrl+lăn chuột: thu phóng timeline<br>Kéo video trên khung xem: chọn phần hiển thị</div></details>";
      return;
    }
    var l = LOAI[k.lan], m = k.media ? media(k.media) : null, h = "";
    h += "<div class=\"tt-tieu\"><i class=\"cham\" style=\"background:" + MAU_LAN[l] + "\"></i>" + ({ chu: k.gr ? "Graphic" : k.cn ? "Chữ hiệu ứng" : "Chữ", hinh: m ? "Ảnh chèn" : "Sticker", video: "Cảnh video", phu: "B-roll phủ", am: m && m.nhac ? "Nhạc nền" : "Âm thanh" }[l]) + " · " + (LAN.filter(function (x) { return x.id === k.lan; })[0].ten) + "</div>";
    if (l === "chu" && k.gr) h += htmlGraphicTT(k);
    else if (l === "chu" && k.cn) h += window.TISAChuNeon ? window.TISAChuNeon.htmlTT(k) : "";
    else if (l === "chu") {
      h += "<div class=\"tt-dong\"><label>Nội dung</label><textarea data-k=\"chu\" spellcheck=\"false\">" + esc(k.chu) + "</textarea></div>";
      h += "<div class=\"tt-dong\"><div class=\"tt-nhan\">Kiểu có sẵn</div><div class=\"tt-kieu\">" + Object.keys(KIEU).map(function (id) { return "<button data-kieu=\"" + id + "\"" + (k.kieu === id ? " class=\"on\"" : "") + ">" + KIEU[id].ten + "</button>"; }).join("") + "</div></div>";
      h += "<div class=\"tt-hai\"><div class=\"tt-dong\"><label>Font</label><select data-k=\"font\">" + htmlFontChon(k) + "</select></div>" +
        "<div class=\"tt-dong\"><label>Độ đậm</label><select data-k=\"dam\">" + [[400, "Thường"], [600, "Vừa"], [700, "Đậm"], [800, "Rất đậm"], [900, "Đen"]].map(function (d) { return "<option value=\"" + d[0] + "\"" + (+k.dam === d[0] ? " selected" : "") + ">" + d[1] + "</option>"; }).join("") + "</select></div></div>";
      h += oTruot("Cỡ chữ", "co", k.co, 16, 220, 1, Math.round(k.co));
      h += "<div class=\"tt-hai\">" + oMau("Màu chữ", "mau", k.mau, false) + oMau("Nền nhãn", "nen", k.nen, true) + "</div>";
      h += "<div class=\"tt-hai\">" + oMau("Viền chữ", "vien", k.vien, true) + "<div class=\"tt-dong\"><div class=\"tt-nhan\">Đổ bóng</div><label class=\"tt-mau\"><input type=\"checkbox\" data-k=\"bong\"" + (k.bong ? " checked" : "") + "> Có bóng</label></div></div>";
      h += "<div class=\"tt-dong\"><div class=\"tt-nhan\">Căn lề</div><div class=\"tt-nhom\">" + [["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]].map(function (c) { return "<button data-can=\"" + c[0] + "\"" + (k.can === c[0] ? " class=\"on\"" : "") + ">" + c[1] + "</button>"; }).join("") + "</div></div>";
      h += "<div class=\"tt-hai\">" + oMau("Màu chuyển xuống", "mau2", k.mau2 || "", true) + oMau("Phát sáng", "sang", k.sang || "", true) + "</div>";
      h += "<div class=\"tt-dong\"><label class=\"tt-mau\"><input type=\"checkbox\" data-k=\"hoa\"" + (k.hoa ? " checked" : "") + "> VIẾT HOA TOÀN BỘ</label></div>";
      if (k.tu && k.tu.length) {
        h += "<div class=\"tt-hai\"><div class=\"tt-dong\"><label>Nhấn từ đang nói</label><select data-k=\"nhan\">" + NHAN.map(function (x) { return "<option value=\"" + x[0] + "\"" + (k.nhan === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>" + oMau("Màu nhấn", "mau_nhan", k.mau_nhan, false) + "</div>";
        h += "<div class=\"tt-dong tt-trong\">Bấm vào một từ để tô màu nhấn cố định (từ khoá):<div class=\"tt-tu\">" + k.tu.map(function (w, i) { return "<button data-tu=\"" + i + "\"" + (w.n ? " class=\"on\"" : "") + ">" + esc(w.w) + "</button>"; }).join("") + "</div></div>";
      }
      if (k.pd) h += "<div class=\"tt-hang\"><button class=\"tv-nut nho\" data-lam=\"pd_mau\">🎨 Đổi mẫu phụ đề</button><button class=\"tv-nut nho\" data-lam=\"pd_luu\" title=\"Lưu font, màu, cỡ, cách nhấn, hiệu ứng này thành kiểu của bạn\">💾 Lưu kiểu của tôi</button></div>";
      if (k.pd) h += "<div class=\"tt-hang\"><button class=\"tv-nut nho\" data-lam=\"pd_ap\" title=\"Font, cỡ, màu, vị trí, cách nhấn từ của khối này áp cho mọi khối phụ đề\">Áp kiểu này cho mọi phụ đề</button><button class=\"tv-nut nho nguy\" data-lam=\"pd_xoa\">Xoá mọi phụ đề</button></div>";
    } else if (l === "hinh") {
      h += oTruot("Kích thước", "rong", k.rong, 0.03, 1.5, 0.01, Math.round(k.rong * 100) + "%");
    }
    if (l === "chu" && (k.gr || k.cn)) {
      h += oTruot("Kích thước", "rong", k.rong || (k.cn ? 1 : 0.86), 0.3, k.cn ? 2 : 1.4, 0.01, Math.round((k.rong || (k.cn ? 1 : 0.86)) * 100) + "%");
      h += oTruot("Xoay", "xoay", k.xoay || 0, -180, 180, 1, (k.xoay || 0) + "°");
    }
    if (l === "chu" || l === "hinh") {
      h += "<div class=\"tt-hai\">" + oTruot("Ngang", "x", k.x, 0, 1, 0.005, Math.round(k.x * 100) + "%") + oTruot("Dọc", "y", k.y, 0, 1, 0.005, Math.round(k.y * 100) + "%") + "</div>";
      if (!k.gr && !k.cn) h += "<div class=\"tt-dong\"><label>Hiệu ứng xuất hiện</label><select data-k=\"hieu_ung\">" + HIEU_UNG.filter(function (x) { return l === "chu" || x[0] !== "go_chu"; }).map(function (x) { return "<option value=\"" + x[0] + "\"" + ((k.hieu_ung || "") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>";
    }
    if (l === "video" || l === "am" || l === "phu") {
      if (m) h += "<div class=\"tt-dong tt-trong\">Tệp: " + esc(m.ten) + (m.dai ? " (" + gio(m.dai) + ")" : "") + "</div>";
      h += "<div class=\"tt-hai\">" + oSo("Lấy từ giây", "cat", k.cat || 0, 0.1, 0, m && m.dai ? m.dai : null) + "</div>" +
        "<div class=\"tt-dong tt-toc\"><label>Tốc độ <small>0.25x đến 4x</small></label><div class=\"tt-toc-o\"><input type=\"range\" data-k=\"toc\" min=\"0.25\" max=\"4\" step=\"0.05\" value=\"" + (+k.toc || 1) + "\">" +
        "<label class=\"tt-toc-so\"><input type=\"number\" data-k=\"toc\" min=\"0.25\" max=\"4\" step=\"0.05\" value=\"" + (+k.toc || 1) + "\">x</label></div>" +
        "<div class=\"tt-toc-nhanh\">" + [0.5, 0.75, 1, 1.25, 1.5, 2].map(function (v) { return "<button type=\"button\" data-toc=\"" + v + "\"" + (+k.toc === v ? " class=\"on\"" : "") + ">" + v + "x</button>"; }).join("") + "</div></div>";
      if (!(m && m.loai === "anh")) h += oTruot("Âm lượng", "am", k.am, 0, 2, 0.05, Math.round(k.am * 100) + "%");
      if (l === "video" || l === "phu") h += oTruot("Phóng to (zoom nhấn)", "zoom", k.zoom || 1, 1, 2, 0.01, Math.round((k.zoom || 1) * 100) + "%");
      if (l === "video") h += "<div class=\"tt-dong\"><label>Kiểu zoom</label><select data-k=\"zm\">" + [["", "Giật (cắt thẳng vào)"], ["muot", "Mượt: phóng từ từ, lùi ra êm"], ["ra", "Phóng nhanh rồi lùi dần"]].map(function (x) { return "<option value=\"" + x[0] + "\"" + ((k.zm || "") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>";
      if (l === "phu" || l === "video") h += "<div class=\"tt-dong\"><label>Chuyển cảnh vào</label><select data-k=\"vao\">" + (l === "phu" ? CHUYEN_P : CHUYEN_V).map(function (x) { return "<option value=\"" + x[0] + "\"" + ((k.vao || "") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>";
      if (l === "am" && m && m.nhac) h += "<div class=\"tt-dong tt-trong\">Nhạc nền tự nhỏ xuống khi có giọng nói và mờ dần ở cuối khi xuất video.</div>";
      if (l === "phu") h += "<div class=\"tt-dong\"><div class=\"tt-nhan\">Bố cục khi B-roll hiện <small>người nói vẫn thấy được</small></div><div class=\"tt-bocuc\">" + BO_CUC.map(function (b) {
          return "<button data-bocuc=\"" + b[0] + "\" class=\"" + ((k.bo_cuc || "") === b[0] ? "on" : "") + "\" title=\"" + esc(b[2]) + "\"><i class=\"bc bc-" + (b[0] || "day") + "\"><b></b><u></u></i><span>" + esc(b[1]) + "</span></button>";
        }).join("") + "</div>" + (k.bo_cuc && !(S.da.mat && S.da.mat.tu_dong) ? "<p class=\"tt-meo\">Khung người nói đang lấy theo vùng mặt mặc định. <button class=\"tv-nut nho\" data-lam=\"tim_mat\">🔍 Tìm mặt tự động</button></p>" : "") +
        "<button class=\"tv-nut nho\" data-lam=\"bocuc_het\" style=\"margin-top:6px\">Áp bố cục này cho mọi B-roll</button></div>";
      if (l === "video" || l === "phu") h += "<div class=\"tt-dong\"><div class=\"tt-nhan\">Khung hình</div><div class=\"tt-nhom\"><button data-khung=\"day\"" + (k.khung !== "vua" ? " class=\"on\"" : "") + ">Lấp đầy " + tlDangDung + "</button><button data-khung=\"vua\"" + (k.khung === "vua" ? " class=\"on\"" : "") + ">Vừa khung</button></div>" +
        (k.khung !== "vua" ? "<p class=\"tt-meo\">✋ Kéo video trên khung xem để chọn phần hiển thị." + ((k.px || k.py) ? " <button class=\"tv-nut nho\" data-lam=\"giua_khung\">Về giữa</button>" : "") + "</p>" : "") + "</div>";
    }
    h += "<hr class=\"tt\"><div class=\"tt-hai\">" + oSo("Bắt đầu (giây)", "bd", k.bd, 0.1, 0) + oSo("Độ dài (giây)", "dai", k.dai, 0.1, 0.1) + "</div>";
    h += "<div class=\"tt-hang\"><button class=\"tv-nut nho\" data-lam=\"tach\">✂ Tách tại kim</button><button class=\"tv-nut nho\" data-lam=\"nhan\">⧉ Nhân đôi</button><button class=\"tv-nut nho nguy\" data-lam=\"xoa\">🗑 Xoá</button></div>";
    el.innerHTML = h;
    if (S.gon && S.rutGon) S.rutGon(el, k);
  }
  // ---- Đợt 3: bảng thuộc tính của khối graphic (bộ phong cách, mẫu, chữ từng ô, màu, font)
  function htmlGraphicTT(k) {
    var P = window.TISAPhongCach, g = k.gr, p = P && P.bo(g.pc), h = "";
    if (!P || !p) return "<div class=\"tt-dong tt-trong\">Đang tải bộ phong cách…</div>";
    var st = P.kieu(g);
    h += "<div class=\"tt-hai\"><div class=\"tt-dong\"><label>Bộ phong cách</label><select data-g=\"pc\">" + P.ds().map(function (x) { return "<option value=\"" + x.id + "\"" + (x.id === p.id ? " selected" : "") + ">" + esc(x.ten) + "</option>"; }).join("") + "</select></div>" +
      "<div class=\"tt-dong\"><label>Mẫu graphic</label><select data-g=\"mau\">" + p.mau_graphic.map(function (x) { return "<option value=\"" + esc(x.ma) + "\"" + (x.ma === g.mau ? " selected" : "") + ">" + esc(x.ten) + " (" + esc(P.BO_TEN[x.bo] || x.bo) + ")</option>"; }).join("") + "</select></div></div>";
    if (P.KIEU_VAO) h += "<div class=\"tt-dong\"><label>Kiểu xuất hiện</label><select data-g=\"vao\">" + P.KIEU_VAO.map(function (x) { return "<option value=\"" + x + "\"" + ((g.vao || "len") === x ? " selected" : "") + ">" + P.TEN_VAO[x] + "</option>"; }).join("") + "</select></div>";
    (P.TRUONG[g.bo] || ["tieu_de"]).forEach(function (kh) {
      var o = P.O[kh], v = (g.truong || {})[kh] || "";
      h += "<div class=\"tt-dong\"><label>" + o[1] + "</label>" + (o[2] ? "<textarea rows=\"" + (kh === "muc" || /_y$/.test(kh) ? 4 : 2) + "\" data-g=\"t." + kh + "\" spellcheck=\"false\">" + esc(v) + "</textarea>" : "<input type=\"text\" data-g=\"t." + kh + "\" value=\"" + esc(v) + "\">") + "</div>";
    });
    function mauO(nhan, kh, gt, coTat) {
      return "<div class=\"tt-dong\"><div class=\"tt-nhan\">" + nhan + "</div><label class=\"tt-mau\"><input type=\"color\" data-g=\"" + kh + "\" value=\"" + (gt || "#ffffff") + "\">" + (coTat ? "<input type=\"checkbox\" data-gtat=\"" + kh + "\"" + (g[kh] ? "" : " checked") + "> Theo bộ" : "") + "</label></div>";
    }
    h += "<div class=\"tt-hai\">" + mauO("Màu nhấn", "mau1", g.mau1 || st.nhan, true) + mauO("Nhấn phụ", "mau2", g.mau2 || st.nhan2, true) + "</div>";
    h += "<div class=\"tt-hai\">" + mauO("Màu chữ", "mau_chu", g.mau_chu || st.chu, true) + mauO("Màu nền / thẻ", "mau_nen", g.mau_nen || st.nen, true) + "</div>";
    h += "<div class=\"tt-dong\"><label>Font tiêu đề</label><select data-g=\"font1\"><option value=\"\">Theo bộ (" + esc(st.f1) + ")</option>" + htmlFontChon({ font1: g.font1 || "" }, "font1") + "</select></div>";
    h += "<div class=\"tt-dong\"><label class=\"tt-mau\"><input type=\"checkbox\" data-g=\"full\"" + (g.full ? " checked" : "") + "> Nền phủ toàn khung (che video, hợp số lớn, mở chương)</label></div>";
    return h;
  }
  function suaGraphic(k, kh, v) {
    var P = window.TISAPhongCach, g = k.gr;
    if (kh.indexOf("t.") === 0) { g.truong = g.truong || {}; g.truong[kh.slice(2)] = v; k.chu = P.tomTat(k); return; }
    if (kh === "full") { if (v) { g.full = true; } else delete g.full; return; }
    if (kh === "pc" || kh === "mau") {
      var pc = kh === "pc" ? v : g.pc, p = P.bo(pc), m = kh === "mau" ? P.mau(pc, v) : (P.timMau(pc, g.bo) || p.mau_graphic[0]);
      if (!m) return;
      var cu = g.truong || {}, moi = JSON.parse(JSON.stringify(m.truong || {}));
      (P.TRUONG[m.bo] || []).forEach(function (x) { if (cu[x] && g.bo === m.bo) moi[x] = cu[x]; else if (cu[x] && ["tieu_de", "nhan", "phu", "nhan_manh"].indexOf(x) >= 0) moi[x] = cu[x]; });
      g.pc = pc; g.mau = m.ma; g.bo = m.bo; g.truong = moi; if (m.full) g.full = true; else delete g.full; k.chu = P.tomTat(k); return;
    }
    if (kh === "font1" || kh === "font2") { if (v) g[kh] = v; else delete g[kh]; return; }
    g[kh] = v;
  }
  // Chữ hiệu ứng (neon, vàng BĐS, viết tay…): thêm khối + các tiếng đi kèm của mẫu
  function themChuNeon(id, lan, bd) {
    var N = window.TISAChuNeon; if (!N || !S.da) return;
    var p = N.mau(id); if (!p) return;
    if (!lan) lan = lanTrong("chu", bd, p.dai || 3);
    var k = N.khoiMoi(id, lan, r3(bd), idMoi); if (!k) return;
    tranhMat(k);
    truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi();
    sfxChuNeon(k);
    bao("Đã thêm chữ \"" + p.ten + "\" kèm " + p.sfx.length + " tiếng. Sửa chữ, màu ở khung Thuộc tính bên phải.");
    return k;
  }
  function sfxChuNeon(k) {
    var N = window.TISAChuNeon, p = N && N.mau(k.cn.mau); if (!p) return;
    // lần lượt từng tiếng (máy chủ ghi tệp dự án mỗi lần, gửi song song sẽ giẫm nhau)
    var ks = [];
    p.sfx.reduce(function (pr, x) { return pr.then(function () { return themSfx(x[0] + ".mp3", "", r3(k.bd + x[1]), 0.8, true).then(function (ka) { if (ka) ks.push(ka); }); }); }, Promise.resolve()).then(function () {
      if (!ks.length) return;
      // mỗi tiếng một làn Âm thanh còn trống
      ks.forEach(function (ka) { ka.lan = lanTrong("am", ka.bd, ka.dai); S.da.khoi.push(ka); });
      S.chon = k.id; daDoi();
    });
  }
  // Tiếng đi kèm graphic, lấy từ Kho hiệu ứng âm (106 tiếng): mỗi loại graphic một kiểu tiếng chọn lọc,
  // âm lượng tính theo độ to đã đo (to, dB) để mọi tiếng đều nhau, vừa phải; vào sớm đúng bằng khoảng lặng đầu (dau).
  var SFX_GR = {
    vao: { ten: ["Woosh", "Swoosh", "Woosh #1", "Woosh #2", "Swish_swoosh", "Short Wind"], nhom: "chuyen", db: -24 },
    nhan: { ten: ["Hit", "Boom", "Fx Boom", "Sundon impact", "Downer"], nhom: "nhan", db: -23 },
    bat: { ten: ["Pop", "Click mouse", "Mouse Click", "Toggle", "Camera Shutter"], nhom: "bat", db: -23 },
    sang: { ten: ["Ui Ding", "Bell ding", "Magic reveal", "Correct Sound", "Twinkle", "Notification", "Coin Collect"], nhom: "sang", db: -22 }
  };
  var BO_SFX = {
    hook: [["vao", 0], ["nhan", 0.35]], so_lon: [["vao", 0], ["nhan", 0.4]], canh_bao: [["vao", 0], ["nhan", 0.3]],
    checklist: [["vao", 0], ["bat", 0.45]], buoc: [["vao", 0], ["bat", 0.4]], tu_khoa: [["bat", 0]],
    cta: [["vao", 0], ["sang", 0.5]], trich_dan: [["vao", 0], ["sang", 0.5]], bang_chung: [["vao", 0], ["sang", 0.5]],
    so_sanh: [["vao", 0], ["sang", 0.7]], bieu_do: [["vao", 0], ["sang", 0.7]]
  };
  function bam(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function sfxGraphic(bo, ma, bd) {
    var sx = (S.kho && S.kho.sfx) || []; if (!sx.length) return [];
    return (BO_SFX[bo] || [["vao", 0]]).map(function (b) {
      var G = SFX_GR[b[0]], ds = [], da = {};
      sx.forEach(function (x) { if (G.ten.indexOf(x.ten) >= 0 && !da[x.ten] && (x.dai || 1) <= 2.5) { da[x.ten] = 1; ds.push(x); } });
      if (!ds.length) ds = sx.filter(function (x) { return x.nhom === G.nhom && (x.dai || 1) <= 2.5; });
      if (!ds.length) return null;
      var x = ds[bam((ma || "") + bo + b[0]) % ds.length], to = typeof x.to === "number" ? x.to : -22;
      return { kho: x.id, t: r3(Math.max(0, bd + b[1] - (x.dau || 0) - (b[1] ? 0 : 0.05))), am: r3(kep(Math.pow(10, (G.db - to) / 20), 0.1, 1)), giu: true };
    }).filter(Boolean);
  }
  function themSfxGraphic(k) {
    var tl = (S.da && S.da.thiet_lap) || {}; if (tl.sfx === "khong" || !k.gr) return;
    var ds = sfxGraphic(k.gr.bo, k.gr.mau, k.bd), ks = []; if (!ds.length) return;
    ds.reduce(function (pr, x) { return pr.then(function () { return themSfxKho(x.kho, "", x.t, x.am, true).then(function (ka) { if (ka) ks.push(ka); }); }); }, Promise.resolve()).then(function () {
      if (!ks.length) return;
      ks.forEach(function (ka) { ka.lan = lanTrong("am", ka.bd, ka.dai); S.da.khoi.push(ka); });
      S.chon = k.id; daDoi();
    });
  }
  function themGraphic(gt, lan, bd) {
    var P = window.TISAPhongCach; if (!P || !S.da) return;
    var i = gt.indexOf("/"), pc = gt.slice(0, i), ma = gt.slice(i + 1), m = P.mau(pc, ma);
    var dai = m ? m.dai : 3;
    if (!lan) lan = lanTrong("chu", bd, dai);
    var tl = S.da.thiet_lap || {}, tc = {};
    if (tl.pc === pc || tl.tone_th) ["mau1", "mau2", "mau_chu", "mau_nen", "font1"].forEach(function (x) { if (tl[x] && (tl.pc === pc || x !== "font1")) tc[x] = tl[x]; });
    var k = P.khoiMoi(pc, ma, lan, r3(bd), idMoi, tc); if (!k) return;
    tranhMat(k);
    truocSua(); S.da.khoi.push(k); S.chon = k.id; daDoi(); S.pc = pc;
    themSfxGraphic(k);
    bao("Đã thêm graphic \"" + (m ? m.ten : "") + "\" kèm tiếng hiệu ứng. Sửa chữ, màu, font ở khung Thuộc tính bên phải.");
    return k;
  }
  function ganThuocTinh() {
    var el = $("#thuocTinh"), cho = null;
    el.addEventListener("focusin", function () { if (S.da) cho = anh(); });
    el.addEventListener("pointerdown", function () { if (S.da && !cho) cho = anh(); });
    function sua(fn) {
      var k = khoi(S.chon); if (!k) return;
      if (cho !== "da") { truocSua(cho || anh()); cho = "da"; }
      fn(k); S.ban++; veLai(); veTimeline(); luuSau();
    }
    el.addEventListener("input", function (e) {
      var t = e.target;
      if (t.dataset.g) { sua(function (k) { suaGraphic(k, t.dataset.g, t.type === "checkbox" ? t.checked : t.value); }); return; }
      if (t.dataset.c && window.TISAChuNeon) { sua(function (k) { if (k.cn) window.TISAChuNeon.sua(k, t.dataset.c, t.value); }); if (t.type === "color") { var tc = el.querySelector("[data-ctat='" + t.dataset.c + "']"); if (tc) tc.checked = false; } return; }
      var khoa = t.dataset.k; if (!khoa) return;
      sua(function (k) {
        var v = t.type === "checkbox" ? t.checked : t.value;
        if (["co", "x", "y", "rong", "xoay", "am", "dam", "toc", "cat", "bd", "dai", "zoom"].indexOf(khoa) >= 0) v = so(v, k[khoa]);
        if (khoa === "toc") { v = kep(v, 0.25, 4); el.querySelectorAll("[data-k=toc]").forEach(function (o) { if (o !== t) o.value = v; }); el.querySelectorAll("[data-toc]").forEach(function (b) { b.classList.toggle("on", +b.dataset.toc === v); }); }
        if (khoa === "chu" && k.tu) suaTuTheoChu(k, v);
        if (khoa === "dai") v = kep(v, 0.1, LOAI[k.lan] === "video" || LOAI[k.lan] === "am" || LOAI[k.lan] === "phu" ? daiToiDa(k) : 36000);
        if (khoa === "bd") v = Math.max(0, v);
        if (khoa === "cat") { var m = media(k.media); v = kep(v, 0, m && m.dai ? m.dai - 0.1 : 36000); }
        k[khoa] = v;
        if (khoa === "toc" || khoa === "cat") k.dai = Math.min(k.dai, daiToiDa(k));
        var b = el.querySelector("[data-hien='" + khoa + "']");
        if (b) b.textContent = khoa === "co" ? Math.round(v) : khoa === "xoay" ? v + "°" : Math.round(v * 100) + "%";
        if (k.pd && ["co", "x", "y", "nhan", "mau_nhan", "mau", "font", "dam", "hoa"].indexOf(khoa) >= 0) S.da.khoi.forEach(function (x) { if (x.pd && x !== k) x[khoa] = k[khoa]; });
      });
      if (["toc", "khung", "bd"].indexOf(khoa) >= 0) dongBoPhanTu();
    });
    el.addEventListener("change", function (e) {
      var t = e.target;
      if (t.dataset.g && /^(pc|mau|full|font1|font2)$/.test(t.dataset.g)) { veThuocTinh(); veTimeline(); }
      if (t.dataset.c === "mau") { veThuocTinh(); veTimeline(); }
      if (t.dataset.ctat && window.TISAChuNeon) { sua(function (k) { var o = el.querySelector("input[type=color][data-c='" + t.dataset.ctat + "']"); window.TISAChuNeon.tat(k, t.dataset.ctat, t.checked, o && o.value); }); veThuocTinh(); }
      if (t.dataset.gtat) { sua(function (k) { if (t.checked) delete k.gr[t.dataset.gtat]; else { var o = el.querySelector("input[type=color][data-g='" + t.dataset.gtat + "']"); k.gr[t.dataset.gtat] = o.value; } }); veThuocTinh(); }
      if (t.dataset.tat) { sua(function (k) { k[t.dataset.tat] = t.checked ? "" : el.querySelector("input[type=color][data-k='" + t.dataset.tat + "']").value; }); veThuocTinh(); }
      if (t.dataset.k === "toc" || t.dataset.k === "cat" || t.dataset.k === "dai") veThuocTinh();
      cho = null;
    });
    el.addEventListener("focusout", function () { setTimeout(function () { if (!el.contains(document.activeElement)) cho = null; }, 0); });
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tile) { doiTiLe(b.dataset.tile); veThuocTinh(); return; }
      if (b.dataset.toc) { cho = null; sua(function (k) { k.toc = +b.dataset.toc; }); cho = null; veThuocTinh(); return; }
      if (b.dataset.bocuc != null) { cho = null; sua(function (k) { if (b.dataset.bocuc) k.bo_cuc = b.dataset.bocuc; else delete k.bo_cuc; }); cho = null; veThuocTinh(); if (b.dataset.bocuc && !S.da.mat) timMat(true); return; }
      if (b.dataset.lam === "tim_mat") { timMat().then(veThuocTinh); return; }
      if (b.dataset.lam === "bocuc_het") { var k0 = khoi(S.chon); if (!k0) return; truocSua(); var n0 = 0; S.da.khoi.forEach(function (x) { if (LOAI[x.lan] === "phu") { if (k0.bo_cuc) x.bo_cuc = k0.bo_cuc; else delete x.bo_cuc; n0++; } }); daDoi(); bao("Đã áp bố cục cho " + n0 + " B-roll."); return; }
      if (b.dataset.kieu) { cho = null; sua(function (k) { datKieu(k, b.dataset.kieu); }); cho = null; veThuocTinh(); }
      else if (b.dataset.tu) { cho = null; sua(function (k) { var w = k.tu[+b.dataset.tu]; if (w.n) delete w.n; else w.n = 1; }); cho = null; veThuocTinh(); }
      else if (b.dataset.lam === "pd_ap") { cho = null; sua(function (k) { apKieuPd(k); }); cho = null; bao("Đã áp kiểu cho mọi phụ đề."); }
      else if (b.dataset.lam === "pd_xoa") { truocSua(); S.da.khoi = S.da.khoi.filter(function (x) { return !x.pd; }); S.chon = ""; daDoi(); bao("Đã xoá phụ đề. Bấm Hoàn tác nếu lỡ tay."); }
      else if (b.dataset.can) { cho = null; sua(function (k) { k.can = b.dataset.can; }); cho = null; veThuocTinh(); }
      else if (b.dataset.khung) { cho = null; sua(function (k) { k.khung = b.dataset.khung; }); cho = null; dongBoPhanTu(); veThuocTinh(); }
      else if (b.dataset.lam === "giua_khung") { cho = null; sua(function (k) { delete k.px; delete k.py; }); cho = null; veThuocTinh(); }
      else if (b.dataset.lam === "mo_br_ai") hopBrollAi();
      else if (b.dataset.lam === "mo_hook") hopHook();
      else if (b.dataset.lam === "pd_mau") hopPhuDe(S.pdKieu);
      else if (b.dataset.lam === "pd_luu") { var kp = khoi(S.chon); if (kp) luuKieuPdTu(kp); }
      else if (b.dataset.lam === "mo_cg") hopCatGot();
      else if (b.dataset.lam === "mo_cc") hopChuyen();
      else if (b.dataset.lam === "mo_mau") hopMau();
      else if (b.dataset.lam === "mo_gy") hopGopY();
      else if (b.dataset.lam === "mo_zoom") hopCatZoom();
      else if (b.dataset.lam === "tai_video") $("#tepVao").click();
      else if (b.dataset.lam === "xuat") $("#btnXuat").click();
      else if (b.dataset.lam === "tab_kho") { var tk = document.querySelector("#tabTrai button[data-tab='kho']"); if (tk) tk.click(); }
      else if (b.dataset.lam === "mo_tl") { if (S.gon) hopGon(); else hopThietLap(); }
      else if (b.dataset.lam === "mo_nb") hopNhanBan();
      else if (b.dataset.lam === "tab_cn") { var tb = document.querySelector("#tabTrai button[data-tab='cn']"); if (tb) tb.click(); }
      else if (b.dataset.lam === "cn_sfx") { var kc = khoi(S.chon); if (kc && kc.cn) sfxChuNeon(kc); }
      else if (b.dataset.lam === "tach") tach(); else if (b.dataset.lam === "nhan") nhanDoi(); else if (b.dataset.lam === "xoa") xoaChon();
    });
  }

  function hienTrong() { $("#khungTrong").hidden = !!(S.da && S.da.khoi.length); }

  // ------------------------------------------------------------ Đợt 2: phụ đề tự động, cắt khoảng lặng, AI làm giúp
  function suaTuTheoChu(k, chu) {
    var ws = String(chu || "").split(/\s+/).filter(Boolean);
    if (!k.tu || !k.tu.length || !ws.length) return;
    if (ws.length === k.tu.length) { k.tu.forEach(function (w, i) { w.w = ws[i]; }); return; }
    var a = k.tu[0].a, b = k.tu[k.tu.length - 1].b, d = (b - a) / ws.length;
    k.tu = ws.map(function (w, i) { return { w: w, a: r3(a + i * d), b: r3(a + (i + 1) * d) }; });
  }
  var KHOA_PD = ["font", "dam", "co", "mau", "nen", "vien", "bong", "mau2", "sang", "hoa", "nhan", "mau_nhan", "x", "y", "can", "hieu_ung", "kieu", "rong"];
  function apKieuPd(k) {
    S.da.khoi.forEach(function (x) { if (x.pd && x !== k) KHOA_PD.forEach(function (c) { if (k[c] === undefined) delete x[c]; else x[c] = k[c]; }); });
  }
  // Nguồn lời nói: các đoạn đang hiện của làn Video (tệp có tiếng). Không có video thì khối Âm thanh (trừ hiệu ứng).
  function nguonLoi() {
    var ra = [];
    doanVideo().forEach(function (d) {      // tính mới: cắt/zoom giữa chừng chưa kịp đổi S.ban
      var k = d.k, m = k && media(k.media);
      if (m && m.loai === "video" && m.co_am !== false) ra.push({ m: m, k: k, t0: d.t0, t1: d.t1 });
    });
    if (!ra.length) S.da.khoi.forEach(function (k) {
      var m = LOAI[k.lan] === "am" && media(k.media);
      if (m && !m.sfx && m.loai === "am") ra.push({ m: m, k: k, t0: k.bd, t1: k.bd + k.dai });
    });
    return ra;
  }
  function tlCua(k, x) { return k.bd + (x - k.cat) / (k.toc || 1); }
  // Từ đã nghe (mốc trong tệp) -> từ trên timeline; chỉ lấy từ rơi vào đoạn đang hiện, nên cắt/tách xong vẫn đúng.
  function tuTrenTimeline() {
    var ra = [];
    nguonLoi().forEach(function (n) {
      (S.loi[n.m.id] || []).forEach(function (w) {
        var a = tlCua(n.k, w.a), b = tlCua(n.k, w.b), giua = a + Math.min(b - a, 0.3) / 2;
        if (giua < n.t0 || giua >= n.t1) return;
        ra.push({ w: w.w, a: r3(Math.max(a, n.t0)), b: r3(Math.min(Math.max(b, a + 0.05), n.t1)) });
      });
    });
    ra.sort(function (x, y) { return x.a - y.a; });
    return ra;
  }
  // Gom từ thành dòng: tối đa soTu từ, ngắt ở dấu câu, chỗ ngừng nói, hoặc dòng dài quá tran giây.
  function nhomTu(ws, soTu, tran) {
    var cau = [], hien = null;
    ws.forEach(function (w, i) {
      var tr = ws[i - 1];
      if (!hien || hien.length >= soTu || w.a - tr.b > 0.6 || /[.?!…]$/.test(tr.w) || (/[,;:]$/.test(tr.w) && hien.length >= Math.min(2, soTu)) || w.b - hien[0].a > tran) { hien = []; cau.push(hien); }
      hien.push(w);
    });
    return cau;
  }
  function chuanTu(s) { return String(s || "").toLocaleLowerCase("vi").replace(/[^\p{L}\p{N}]+/gu, ""); }
  // cfg: {kieu: id KIEU_PD} hoặc {mau: khối phụ đề cũ làm mẫu}; soTu, y tuỳ chọn. Trả số dòng. Không tự lưu lịch sử.
  function taoPhuDe(cfg) {
    var b = cfg.mau || KIEU_PD[cfg.kieu] || KIEU_PD.vang_noi, ws = tuTrenTimeline();
    var soTu = cfg.soTu || b.so_tu || 3, nhan = {};
    S.da.khoi.forEach(function (k) { if (k.pd && k.tu) k.tu.forEach(function (w) { if (w.n) nhan[chuanTu(w.w)] = 1; }); });
    var cau = nhomTu(ws, soTu, b.nhan === "mot_tu" ? 2.4 : 3.2);
    var ds = cau.map(function (c, i) {
      var bd = c[0].a, kt = c[c.length - 1].b + 0.15, sau = cau[i + 1];
      if (sau) kt = sau[0].a - kt < 0.35 ? sau[0].a : Math.min(kt, sau[0].a);
      var k = { id: idMoi(), lan: "chu3", bd: r3(bd), dai: r3(sau ? Math.min(Math.max(0.25, kt - bd), Math.max(0.05, sau[0].a - bd)) : Math.max(0.25, kt - bd)), chu: c.map(function (w) { return w.w; }).join(" "), pd: 1,
        tu: c.map(function (w) { var x = { w: w.w, a: r3(w.a - bd), b: r3(w.b - bd) }; if (nhan[chuanTu(w.w)]) x.n = 1; return x; }),
        kieu: "phu_de", x: 0.5, y: 0.7, can: "center", hieu_ung: "", rong: 0.84, nen: "", vien: "", bong: false, nhan: "", mau_nhan: "#ffd43b" };
      KHOA_PD.forEach(function (c2) { if (b[c2] !== undefined && (cfg.mau || ["x", "y", "can", "kieu", "rong"].indexOf(c2) < 0)) k[c2] = b[c2]; });
      if (cfg.y != null) k.y = cfg.y;
      return k;
    });
    S.da.khoi = S.da.khoi.filter(function (k) { return !k.pd; }).concat(ds);
    chuanHoa(S.da);
    return ds.length;
  }
  function ngheMot(m, bao, lamLai) {
    if (S.loi[m.id] && !lamLai) return Promise.resolve();
    var g = giuDuAn(), hut = 0;
    return api("/du-an/" + g.id + "/nghe", { body: { media: m.id, lam_lai: !!lamLai } }).then(function (r) {
      if (!r.ok) { var e = new Error(r.error || "Không nghe được lời nói."); e.r = r; throw e; }
      if (r.tu) { S.loi[m.id] = r.tu; return; }
      return new Promise(function (ok, hong) {
        (function hoi() {
          api("/du-an/" + g.id + "/viec/" + r.viec).then(function (t) {
            if (!g.con()) return hong(new Error(DA_DOI));
            if (!t.ok) return ++hut < 6 && t.mat ? setTimeout(hoi, 2500) : hong(new Error(t.error));      // rớt mạng một nhịp thì hỏi lại
            hut = 0;
            if (t.trang_thai === "dang_chay") { if (bao) bao(t.buoc + " · " + t.giay + " giây"); return setTimeout(hoi, 1500); }
            if (t.trang_thai === "xong") { S.loi[m.id] = t.tu; return ok(); }
            hong(new Error(t.loi || "Không nghe được lời nói."));
          });
        })();
      });
    });
  }
  // Nghe mọi tệp đang làm nguồn lời nói (tệp đã nghe thì lấy bản lưu, rất nhanh).
  function ngheHet(bao, lamLai) {
    var ms = [];
    nguonLoi().forEach(function (n) { if (ms.indexOf(n.m) < 0) ms.push(n.m); });
    if (!ms.length) return Promise.reject(new Error("Timeline chưa có video có tiếng nói. Tải video quay người nói lên trước."));
    return luu().then(function () {
      return ms.reduce(function (p, m, i) {
        return p.then(function () { return ngheMot(m, function (st) { if (bao) bao((ms.length > 1 ? "Tệp " + (i + 1) + "/" + ms.length + ": " : "") + st); }, lamLai); });
      }, Promise.resolve());
    });
  }
  // Máy chưa có bộ nghe: mời cài Whisper offline (trang Công cụ của TISA Agent làm việc cài).
  function htmlCaiNghe(r) {
    var c = (r && r.nghe_cai) || {};
    if (c.khong_ho_tro) return "<div class=\"loi\">Máy chưa có bộ nghe lời nói. Thêm khoá Groq (miễn phí) ở trang Models của TISA Agent, hoặc cài Whisper offline ở trang Công cụ.</div>";
    return "<div class=\"loi\">Máy chưa có bộ nghe lời nói. Cài <b>Whisper offline</b> (miễn phí, chạy ngay trên máy, khoảng 700 MB, 3 đến 10 phút) " +
      "hoặc thêm khoá Groq ở trang Models.</div><div class=\"hang\"><span class=\"gian\" id=\"cnTT\" style=\"color:var(--mo);font-size:12px\">" + esc(c.tien_do || "") + "</span><button class=\"tv-nut\" id=\"btnCaiNghe\">Cài Whisper offline</button></div>";
  }
  function ganCaiNghe(xong) {
    var b = $("#btnCaiNghe"); if (!b) return;
    b.onclick = function () {
      b.disabled = true; b.textContent = "Đang cài…";
      api("/cai-nghe", { body: {} }).then(function (r) {
        if (!r.ok) { b.disabled = false; b.textContent = "Thử lại"; $("#cnTT").textContent = r.error || "Chưa cài được"; return; }
        (function hoi() {
          api("/trang-thai").then(function (t) {
            var c = t.nghe_cai || {};
            if (c.co) { S.nghe = t.nghe || []; bao("Đã cài xong Whisper offline."); return xong(); }
            if (c.dang_cai) { $("#cnTT").textContent = c.tien_do || "Đang tải…"; return setTimeout(hoi, 3000); }
            b.disabled = false; b.textContent = "Thử lại"; $("#cnTT").textContent = c.loi || "Chưa cài được";
          });
        })();
      });
    };
  }

  // ---- thư viện mẫu phụ đề (có hình xem trước, rê chuột xem chuyển động)
  var PD_MAU_CHU = ["Chỉ", "3", "bước", "để", "bán", "hàng", "nhanh"];
  function khoiMauPd(id, n) {
    var b = KIEU_PD[id], so = Math.min(b.so_tu || 3, 4), ws = PD_MAU_CHU.slice(0, Math.max(2, so)), t = 0;
    var k = { id: "xem", lan: "chu3", bd: 0, dai: 3, pd: 1, chu: ws.join(" "), x: 0.5, y: 0.5, can: "center", rong: 0.92, tu: ws.map(function (w) { var x = { w: w, a: r3(t), b: r3(t + 0.32) }; t += 0.4; return x; }) };
    KHOA_PD.forEach(function (c) { if (b[c] !== undefined && ["x", "y", "can", "kieu", "rong"].indexOf(c) < 0) k[c] = b[c]; });
    if (b.nhan === "mot_tu") k.co = Math.min(k.co, 110);
    return k;
  }
  function vePdMau(c, id, t) {
    var k = khoiMauPd(id), ctx = c.getContext("2d"), sc = c.width / W, cao = c.height / sc;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.setTransform(sc, 0, 0, sc, 0, 0);
    k.y = cao / 2 / H; k.co = Math.min(k.co * 1.35, 140);
    napFont(k);
    try { ctx.save(); var bd = bienDong(k, t); ctx.globalAlpha = bd.a; veChu(ctx, k, t, bd); ctx.restore(); } catch (e) {}
  }
  function htmlPdMau(chon) {
    var nhom = {}; Object.keys(KIEU_PD).forEach(function (id) { var n = /^r_/.test(id) ? "Kiểu của tôi" : (KIEU_PD[id].nhom || "Phổ biến"); (nhom[n] = nhom[n] || []).push(id); });
    return "<div class=\"pd-mau\">" + Object.keys(nhom).map(function (n) {
      return "<div class=\"pd-nhom\">" + esc(n) + "</div><div class=\"pd-luoi\">" + nhom[n].map(function (id) {
        return "<label class=\"pd-the" + (id === chon ? " on" : "") + "\" data-pdm=\"" + id + "\"><input type=\"radio\" name=\"pdKieu\" value=\"" + id + "\"" + (id === chon ? " checked" : "") + "><canvas width=\"360\" height=\"150\"></canvas><span>" + esc(KIEU_PD[id].ten) + "</span>" +
          (/^r_/.test(id) ? "<i data-pd-xoa=\"" + id + "\" title=\"Xoá kiểu này\">✕</i>" : "") + "</label>";
      }).join("") + "</div>";
    }).join("") + "</div>";
  }
  function ganPdMau(root, khiChon) {
    var hen = null;
    root.querySelectorAll("[data-pdm]").forEach(function (el) {
      var id = el.dataset.pdm, c = el.querySelector("canvas");
      vePdMau(c, id, 0.45);
      el.onmouseenter = function () { var t0 = performance.now(); clearInterval(hen); hen = setInterval(function () { var t = ((performance.now() - t0) / 1000) % 3.2; vePdMau(c, id, t); }, 33); };
      el.onmouseleave = function () { clearInterval(hen); vePdMau(c, id, 0.45); };
      el.querySelector("input").onchange = function () { root.querySelectorAll(".pd-the").forEach(function (x) { x.classList.toggle("on", x === el); }); if (khiChon) khiChon(id); };
      var x = el.querySelector("[data-pd-xoa]");
      if (x) x.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (!confirm("Xoá kiểu phụ đề \"" + KIEU_PD[id].ten + "\"?")) return; delete KIEU_PD[id]; luuPdRieng(); el.remove(); };
    });
    setTimeout(function () { root.querySelectorAll("[data-pdm]").forEach(function (el) { vePdMau(el.querySelector("canvas"), el.dataset.pdm, 0.45); }); }, 600);   // vẽ lại khi font nạp xong
  }
  function luuPdRieng() { var r = {}; Object.keys(KIEU_PD).forEach(function (id) { if (/^r_/.test(id)) r[id] = KIEU_PD[id]; }); try { localStorage.setItem("tisa.video.pd_rieng", JSON.stringify(r)); } catch (e) {} }
  function luuKieuPdTu(k) {
    var ten = prompt("Đặt tên cho kiểu phụ đề này (lưu lại để dùng cho video sau):", "Kiểu của tôi"); if (!ten) return;
    var b = { ten: ten.slice(0, 40), so_tu: Math.max(1, Math.min(8, k.tu ? k.tu.length : 3)) };
    KHOA_PD.forEach(function (c) { if (["x", "kieu", "rong"].indexOf(c) < 0 && k[c] !== undefined && k[c] !== "") b[c] = k[c]; });
    KIEU_PD["r_" + idMoi()] = b; luuPdRieng(); bao("Đã lưu kiểu phụ đề \"" + b.ten + "\". Chọn lại trong hộp Phụ đề tự động.");
  }
  function hopPhuDe(idKieu) {
    S.hopTen = "phu_de";
    if (!S.da) return;
    var cu = S.da.khoi.filter(function (k) { return k.pd; })[0];
    idKieu = KIEU_PD[idKieu] ? idKieu : (S.pdKieu || "vang_noi");
    moHop("<h3>💬 Phụ đề tự động</h3><p>TISA Agent nghe lời nói trong video (Whisper) và chép thành phụ đề khớp từng từ, từ đang nói được tô sáng. " +
      "Sửa chữ: bấm khối phụ đề trên timeline. Cắt video xong phụ đề tự xếp lại.</p>" +
      "<div class=\"tv-nhom\">Kiểu phụ đề <small style=\"color:var(--mo);font-weight:400\">· xem trước chuyển động khi rê chuột</small></div>" + htmlPdMau(idKieu) +
      "<div class=\"tv-nhom\" style=\"margin-top:12px\">Số từ mỗi dòng: <b id=\"pdSoHien\">" + KIEU_PD[idKieu].so_tu + "</b></div><input type=\"range\" id=\"pdSo\" min=\"1\" max=\"8\" step=\"1\" value=\"" + KIEU_PD[idKieu].so_tu + "\" style=\"width:100%\">" +
      "<div class=\"tv-nhom\" style=\"margin-top:12px\">Vị trí</div><div class=\"tv-o\">" + [[0.3, "Trên"], [0.5, "Giữa"], [0.7, "Dưới (tránh chú thích TikTok)"]].map(function (v) { return "<label><input type=\"radio\" name=\"pdY\" value=\"" + v[0] + "\"" + (v[0] === 0.7 ? " checked" : "") + "> " + v[1] + "</label>"; }).join("") + "</div>" +
      "<label class=\"tv-chon\" style=\"margin-top:12px;display:flex\"><input type=\"checkbox\" id=\"pdLai\"> Nghe lại từ đầu (khi phụ đề sai nhiều)</label>" +
      "<div id=\"pdTT\"></div><div class=\"hang\">" + (cu ? "<span class=\"gian\" style=\"color:var(--mo);font-size:12px\">Phụ đề hiện có sẽ được thay.</span>" : "") + "<button class=\"tv-nut nhe\" id=\"pdDong\">Đóng</button>" + (cu ? "<button class=\"tv-nut\" id=\"pdDoi\" title=\"Giữ nguyên chữ đã sửa, chỉ đổi cách hiển thị\">Chỉ đổi kiểu</button>" : "") + "<button class=\"tv-nut chinh\" id=\"pdChay\">Tạo phụ đề</button></div>");
    $("#hop").classList.add("rong"); var dongCu0 = S.hop; S.hop = function () { $("#hop").classList.remove("rong"); if (dongCu0) dongCu0(); };
    $("#pdDong").onclick = dongHop;
    ganPdMau($("#hop"), function (id) { $("#pdSo").value = KIEU_PD[id].so_tu; $("#pdSoHien").textContent = KIEU_PD[id].so_tu; });
    if ($("#pdDoi")) $("#pdDoi").onclick = function () {
      var id = $("#hop").querySelector("input[name=pdKieu]:checked").value, b = KIEU_PD[id], y = +$("#hop").querySelector("input[name=pdY]:checked").value;
      truocSua(); S.da.khoi.forEach(function (k) { if (!k.pd) return; KHOA_PD.forEach(function (c) { if (["x", "y", "can", "kieu", "rong"].indexOf(c) >= 0) return; if (b[c] === undefined) { if (KIEU_THEM.indexOf(c) >= 0 || c === "hieu_ung") delete k[c]; } else k[c] = b[c]; }); k.y = y; });
      S.pdKieu = id; daDoi(); dongHop(); bao("Đã đổi phụ đề sang kiểu \"" + b.ten + "\".");
    };
    $("#pdSo").oninput = function () { $("#pdSoHien").textContent = this.value; };
    $("#pdChay").onclick = function chay() {
      var b = $("#pdChay"), ma = S.hopSo; b.disabled = true; b.textContent = "Đang làm…";
      var kieu = $("#hop").querySelector("input[name=pdKieu]:checked").value, so = +$("#pdSo").value, y = +$("#hop").querySelector("input[name=pdY]:checked").value;
      var tt = $("#pdTT"); tt.innerHTML = "<p style=\"margin-top:10px\" id=\"pdBuoc\">Đang nghe lời nói…</p>";
      ngheHet(function (st) { var e = $("#pdBuoc"); if (e) e.textContent = st; }, $("#pdLai").checked).then(function () {
        if (ma !== S.hopSo) return;
        truocSua(); var n = taoPhuDe({ kieu: kieu, soTu: so, y: y }); S.pdKieu = kieu; S.chon = ""; daDoi(); dongHop();
        bao(n ? "Đã tạo " + n + " dòng phụ đề. Bấm Phát để xem." : "Không nghe thấy lời nói nào trong video.", !n);
      }).catch(function (e) {
        b.disabled = false; b.textContent = "Thử lại";
        if (e.r && e.r.chua_co_bo_nghe) { tt.innerHTML = htmlCaiNghe(e.r); ganCaiNghe(function () { tt.innerHTML = "<p style=\"margin-top:10px;color:var(--la)\">Đã có bộ nghe. Bấm Tạo phụ đề.</p>"; }); return; }
        tt.innerHTML = "<div class=\"loi\" style=\"margin-top:10px\">" + esc(e.message || e) + "</div>";
      });
    };
  }

  // ---- cắt khoảng lặng
  function timCat(o) {
    var ns = nguonLoi().filter(function (n) { return LOAI[n.k.lan] === "video"; }), ms = [];
    ns.forEach(function (n) { if (ms.indexOf(n.m) < 0) ms.push(n.m); });
    if (!ms.length) return Promise.reject(new Error("Làn Video chưa có video có tiếng."));
    return luu().then(function () {
      return Promise.all(ms.map(function (m) {
        return api("/du-an/" + S.da.id + "/lang", { body: { media: m.id, nguong: o.nguong, toi_thieu: o.toi_thieu } }).then(function (r) { if (!r.ok) throw new Error(r.error || "Không dò được khoảng lặng"); return { m: m, r: r }; });
      }));
    }).then(function (kq) {
      var ra = [];
      kq.forEach(function (x) {
        ns.filter(function (n) { return n.m === x.m; }).forEach(function (n) {
          x.r.lang.forEach(function (l) {
            var a = Math.max(tlCua(n.k, l[0]), n.t0), b = Math.min(tlCua(n.k, l[1]), n.t1);
            if (b - a > 0.005) ra.push({ a: a, b: b, loai: "lang" });   // chừa hai bên sau khi gộp các mẩu ở mép khúc
          });
          if (o.dem) (x.r.dem || []).forEach(function (d) {
            var a = Math.max(tlCua(n.k, d[0]) - 0.02, n.t0), b = Math.min(tlCua(n.k, d[1]) + 0.02, n.t1);
            if (b - a > 0.05) ra.push({ a: r3(a), b: r3(b), loai: "dem", chu: d[2] });
          });
        });
      });
      ra.sort(function (p, q) { return p.a - q.a; });
      var gop = [], het = tongDai();
      ra.forEach(function (c) {
        var cuoi = gop[gop.length - 1], noi = cuoi && c.a <= cuoi.b + (c.loai === cuoi.loai && c.loai === "lang" ? 0.005 : 0.03);
        if (noi) { cuoi.b = Math.max(cuoi.b, c.b); if (c.chu) cuoi.chu = (cuoi.chu ? cuoi.chu + " " : "") + c.chu; if (c.loai !== cuoi.loai) cuoi.loai = "ca_hai"; }
        else gop.push({ a: c.a, b: c.b, loai: c.loai, chu: c.chu || "" });
      });
      return gop.map(function (c) {
        if (c.loai !== "dem") { if (c.a > 0.01) c.a += o.chua; if (c.b < het - 0.01) c.b -= o.chua; }
        c.a = r3(c.a); c.b = r3(c.b); return c;
      }).filter(function (c) { return c.b - c.a >= (c.loai === "dem" ? 0.05 : 0.12); });
    });
  }
  function tongCat(cuts) { var t = 0; cuts.forEach(function (c) { t += c.b - c.a; }); return t; }
  // Cắt các đoạn [a, b] trên timeline rồi dồn mọi thứ phía sau lên (ripple). Cảnh video bị chẻ đôi, chữ/hình/âm thanh
  // bị rút ngắn. Phụ đề tự xếp lại theo lời nói. Không tự ghi lịch sử (người gọi truocSua trước).
  function catKhoang(cuts) {
    var xepLai = S.da.khoi.some(function (k) { return k.pd; }) && tuTrenTimeline().length > 0, mauPd = S.da.khoi.filter(function (k) { return k.pd; })[0];
    var soTu = 0; S.da.khoi.forEach(function (k) { if (k.pd && k.tu) soTu = Math.max(soTu, k.tu.length); });
    cuts.slice().sort(function (x, y) { return y.a - x.a; }).forEach(function (c) {
      var a = c.a, b = c.b, len = b - a; if (len <= 0.01) return;
      var moi = [];
      S.da.khoi.forEach(function (k) {
        var e = k.bd + k.dai, l = LOAI[k.lan];
        if (e <= a + 1e-6) { moi.push(k); return; }
        if (k.bd >= b - 1e-6) { k.bd = r3(k.bd - len); moi.push(k); return; }
        if (k.pd && xepLai) return;
        if (l === "video") {
          if (k.bd < a - 0.02) { var L = JSON.parse(JSON.stringify(k)); L.dai = r3(a - k.bd); moi.push(L); }
          if (e > b + 0.02) { var R = JSON.parse(JSON.stringify(k)); R.id = idMoi(); R.cat = r3(k.cat + (b - k.bd) * (k.toc || 1)); R.bd = r3(a); R.dai = r3(e - b); moi.push(R); }
          return;
        }
        var bo = Math.min(e, b) - Math.max(k.bd, a);
        if (k.bd >= a) { if (l === "am" || l === "phu") k.cat = r3((k.cat || 0) + (b - k.bd) * (k.toc || 1)); k.dai = r3(e - b); k.bd = r3(a); }
        else k.dai = r3(k.dai - bo);
        if (k.dai > 0.05) moi.push(k);
      });
      S.da.khoi = moi;
    });
    if (xepLai) taoPhuDe({ mau: mauPd, soTu: soTu || 3 });
  }
  function hopCatLang() {
    S.hopTen = "cat_lang";
    if (!S.da) return;
    var o = S.catCfg || { nguong: -35, toi_thieu: 0.4, chua: 0.08, dem: true };
    function truot(id, nhan, gt, min, max, buoc, donVi) { return "<div class=\"tv-nhom\" style=\"margin-top:10px\">" + nhan + ": <b id=\"" + id + "H\">" + gt + donVi + "</b></div><input type=\"range\" id=\"" + id + "\" min=\"" + min + "\" max=\"" + max + "\" step=\"" + buoc + "\" value=\"" + gt + "\" data-dv=\"" + donVi + "\" style=\"width:100%\">"; }
    moHop("<h3>✂ Cắt khoảng lặng</h3><p>Tìm chỗ không nói trong video (và tiếng đệm à, ờ, ừm nếu bật), cắt đi rồi dồn cả timeline lên. Xem danh sách trước, bỏ chọn chỗ muốn giữ, bấm vào một dòng để nghe thử chỗ đó.</p>" +
      truot("clNguong", "Coi là lặng khi nhỏ hơn", o.nguong, -55, -20, 1, " dB") + truot("clToi", "Chỉ cắt chỗ lặng dài từ", o.toi_thieu, 0.2, 2, 0.05, " giây") + truot("clChua", "Chừa lại hai bên cho tự nhiên", o.chua, 0, 0.4, 0.01, " giây") +
      "<label class=\"tv-chon\" style=\"margin-top:12px;display:flex\"><input type=\"checkbox\" id=\"clDem\"" + (o.dem ? " checked" : "") + "> Cắt cả tiếng đệm (à, ờ, ừm…): TISA Agent nghe lời nói trước</label>" +
      "<div id=\"clKq\"></div><div class=\"hang\"><span class=\"gian\" id=\"clTong\" style=\"color:var(--mo);font-size:12px\"></span><button class=\"tv-nut nhe\" id=\"clDong\">Đóng</button><button class=\"tv-nut\" id=\"clTim\">Tìm chỗ lặng</button><button class=\"tv-nut chinh\" id=\"clCat\" hidden>Cắt</button></div>");
    $("#clDong").onclick = dongHop;
    ["clNguong", "clToi", "clChua"].forEach(function (id) { $("#" + id).oninput = function () { $("#" + id + "H").textContent = this.value + this.dataset.dv; $("#clCat").hidden = true; }; });
    var cuts = [];
    $("#clTim").onclick = function () {
      var b = this, ma = S.hopSo; b.disabled = true; b.textContent = "Đang tìm…"; $("#clCat").hidden = true;
      o = { nguong: +$("#clNguong").value, toi_thieu: +$("#clToi").value, chua: +$("#clChua").value, dem: $("#clDem").checked }; S.catCfg = o;
      $("#clKq").innerHTML = "<p style=\"margin-top:10px\" id=\"clBuoc\">Đang dò…</p>";
      (o.dem ? ngheHet(function (st) { var e = $("#clBuoc"); if (e) e.textContent = st; }) : Promise.resolve()).catch(function (e) {
        if (ma !== S.hopSo) throw e;
        if (e.r && e.r.chua_co_bo_nghe) { o.dem = false; $("#clDem").checked = false; bao("Chưa có bộ nghe nên chỉ cắt khoảng lặng, chưa cắt được tiếng đệm.", true); return; }
        throw e;
      }).then(function () { return ma === S.hopSo ? timCat(o) : []; }).then(function (ds) {
        if (ma !== S.hopSo) return;
        cuts = ds; b.disabled = false; b.textContent = "Tìm lại";
        if (!ds.length) { $("#clKq").innerHTML = "<p style=\"margin-top:10px\">Không thấy chỗ lặng nào đủ dài. Thử giảm \"Chỉ cắt chỗ lặng dài từ\" hoặc tăng độ nhạy.</p>"; $("#clTong").textContent = ""; return; }
        $("#clKq").innerHTML = "<div class=\"tv-ds-cat\">" + ds.map(function (c, i) {
          return "<label><input type=\"checkbox\" data-i=\"" + i + "\" checked><span data-xem=\"" + c.a + "\">" + gio(c.a) + " → " + gio(c.b) + "</span><small>" + (c.b - c.a).toFixed(2) + " giây · " + (c.loai === "lang" ? "lặng" : c.loai === "dem" ? "tiếng đệm \"" + esc(c.chu) + "\"" : "lặng + \"" + esc(c.chu) + "\"") + "</small></label>";
        }).join("") + "</div>";
        var tinh = function () { var chon = cuts.filter(function (c, i) { return $("#clKq").querySelector("input[data-i='" + i + "']").checked; }); $("#clTong").textContent = "Video " + gio(tongDai()) + " → " + gio(tongDai() - tongCat(chon)); $("#clCat").textContent = "Cắt " + chon.length + " chỗ"; $("#clCat").hidden = !chon.length; };
        $("#clKq").onchange = tinh;
        $("#clKq").onclick = function (e) { var x = e.target.closest("[data-xem]"); if (x) { e.preventDefault(); tua(Math.max(0, +x.dataset.xem - 0.6)); phat(); setTimeout(dungPhat, 1800); } };
        tinh();
      }).catch(function (e) { if (ma !== S.hopSo) return; b.disabled = false; b.textContent = "Thử lại"; $("#clKq").innerHTML = "<div class=\"loi\" style=\"margin-top:10px\">" + esc(e.message || e) + "</div>"; });
    };
    $("#clCat").onclick = function () {
      var chon = cuts.filter(function (c, i) { return $("#clKq").querySelector("input[data-i='" + i + "']").checked; });
      var coPd = S.da.khoi.some(function (k) { return k.pd; }), ma = S.hopSo; this.disabled = true;
      (coPd ? ngheHet() : Promise.resolve()).catch(function () {}).then(function () {
        if (ma !== S.hopSo) return;
        truocSua(); var truoc = tongDai(); catKhoang(chon); S.chon = ""; S.t = 0; daDoi(); vuaKhung(); dongHop();
        bao("Đã cắt " + chon.length + " chỗ, video ngắn đi " + (truoc - tongDai()).toFixed(1) + " giây. Bấm Hoàn tác nếu muốn lấy lại.");
      });
    };
  }

  // ---- AI làm giúp
  function cauLoi() {
    return nhomTu(tuTrenTimeline(), 16, 7).map(function (c) { return { bd: r3(c[0].a), kt: r3(c[c.length - 1].b), chu: c.map(function (w) { return w.w; }).join(" ") }; });
  }
  function tachVideoTai(t) {
    S.da.khoi.filter(function (k) { return k.lan === "video" && t > k.bd + 0.05 && t < k.bd + k.dai - 0.05; }).forEach(function (k) {
      var n = JSON.parse(JSON.stringify(k)), c = t - k.bd; n.id = idMoi(); n.bd = r3(t); n.dai = r3(k.dai - c); n.cat = r3(k.cat + c * (k.toc || 1)); k.dai = r3(c); S.da.khoi.push(n);
    });
  }
  // zm: "" giật (cắt thẳng vào khung phóng) | "muot" phóng từ từ vào, giữ, rồi lùi ra êm | "ra" phóng nhanh rồi lùi dần
  function apZoom(bd, kt, muc, zm) {
    tachVideoTai(bd); tachVideoTai(kt);
    S.da.khoi.forEach(function (k) { if (k.lan === "video" && k.bd >= bd - 0.02 && k.bd + k.dai <= kt + 0.02) { k.zoom = muc; if (zm) k.zm = zm; else delete k.zm; } });
  }
  function eem(a) { a = kep(a, 0, 1); return a * a * (3 - 2 * a); }
  // Mức phóng tại thời điểm t của một khối video (khớp công thức máy chủ dùng khi xuất)
  function zoomTai(k, t) {
    var z = k.zoom || 1; if (z <= 1.001 || !k.zm) return z;
    var o = t - k.bd, D = Math.max(0.1, k.dai);
    if (k.zm === "ra") return 1 + (z - 1) * (1 - eem(o / D));
    var R = Math.min(0.6, D / 3);
    return 1 + (z - 1) * eem(Math.min(o / R, (D - o) / R));
  }
  // Zoom theo từ khoá: khi người nói chạm từ khoá / con số thì phóng nhẹ mượt vào mặt, xen kẽ vào-ra và phóng-lùi cho đỡ nhàm.
  function zoomTuKhoa(mau, tuKhoa) {
    var ws = tuTrenTimeline(); if (!ws.length) return [];
    var muc = Math.max(1.06, Math.min(mau.zoom || 1.1, 1.18)), gian = Math.max(2.2, (mau.nhip || 5) * 0.55), cau = cauLoi();
    var kw = {}; (tuKhoa || []).forEach(function (x) { String(x).split(/\s+/).forEach(function (w) { var c = chuanTu(w); if (c.length > 1) kw[c] = 1; }); });
    S.da.khoi.forEach(function (k) { if (k.pd && k.tu) k.tu.forEach(function (w) { if (w.n) kw[chuanTu(w.w)] = 1; }); });
    var ra = [], cuoi = -99;
    ws.forEach(function (w) {
      var c = chuanTu(w.w); if (!(kw[c] || /\d/.test(c))) return;
      if (w.a - cuoi < gian) return;
      var c0 = cau.filter(function (x) { return x.bd <= w.a + 0.01 && x.kt >= w.a; })[0];
      var bd = Math.max(c0 ? c0.bd : 0, w.a - 0.45), kt = Math.min(c0 ? c0.kt + 0.25 : w.b + 1.6, w.b + 1.8);
      if (kt - bd < 1) kt = bd + 1.2;
      var i = ra.length;
      ra.push({ bd: r3(bd), kt: r3(kt), muc: r3(i % 3 === 2 ? 1 + (muc - 1) * 0.6 : muc), zm: i % 2 ? "ra" : "muot" });
      cuoi = kt;
    });
    return ra;
  }
  function zoomTuDong(mau, tuKhoa) {
    var tk = zoomTuKhoa(mau, tuKhoa); if (tk.length >= 2) return tk;
    var buoc = mau.nhip <= 5 ? 2 : 3;
    return cauLoi().filter(function (c, i) { return i % buoc === buoc - 1 && c.kt - c.bd >= 1; }).map(function (c, i) { return { bd: c.bd, kt: c.kt, muc: mau.zoom, zm: i % 2 ? "ra" : "muot" }; });
  }
  function danhDauTuKhoa(ds) {
    var pd = S.da.khoi.filter(function (k) { return k.pd && k.tu; }).sort(function (a, b) { return a.bd - b.bd; }), seq = [];
    pd.forEach(function (k) { k.tu.forEach(function (w) { seq.push({ w: w, c: chuanTu(w.w) }); }); });
    var dem = 0;
    ds.forEach(function (kw) {
      var t = String(kw).split(/\s+/).map(chuanTu).filter(Boolean); if (!t.length) return;
      for (var i = 0; i + t.length <= seq.length; i++) {
        var khop = true; for (var j = 0; j < t.length; j++) if (seq[i + j].c !== t[j]) { khop = false; break; }
        if (khop) { for (j = 0; j < t.length; j++) seq[i + j].w.n = 1; dem++; }
      }
    });
    return dem;
  }
  function boAi() {
    S.da.khoi = S.da.khoi.filter(function (k) { return k.nguon !== "ai"; });
    S.da.khoi.forEach(function (k) { if (k.lan === "video") k.zoom = 1; });
  }
  function apKeHoach(kh, mau, o) {
    kh = kh || {}; var tong = tongDai(), dem = { zoom: 0, sfx: 0, chu: 0, kw: 0 };
    boAi();
    if (kh.tu_khoa) dem.kw = danhDauTuKhoa(kh.tu_khoa);
    var zs = o.zoom && mau.zoom > 1.001 ? zoomTuDong(mau, kh.tu_khoa) : [];
    if (zs.length < 2 && o.zoom && kh.zoom && kh.zoom.length) zs = kh.zoom.map(function (z, i) { return { bd: z.bd, kt: z.kt, muc: z.muc, zm: i % 2 ? "ra" : "muot" }; });
    zs.forEach(function (z) { apZoom(z.bd, z.kt, mau.zoom > 1.05 ? z.muc : Math.min(z.muc, mau.zoom), z.zm); }); dem.zoom = zs.length;
    function chu(kieu, lan, bd, dai, y, hu, noi) {
      var k = khoiChu(kieu, lan, r3(bd)); datKieu(k, kieu); k.chu = noi; k.dai = r3(Math.max(0.5, Math.min(dai, tong - bd))); k.y = y; k.hieu_ung = hu; k.nguon = "ai";
      S.da.khoi.push(k); dem.chu++; return k;
    }
    if (kh.hook) chu(mau.hook, "chu1", 0, kh.hook.dai, 0.24, "phong_to", kh.hook.chu);
    (kh.tieu_de || []).forEach(function (t) { if (!kh.hook || t.bd >= kh.hook.dai) chu("vang_den", "chu2", t.bd, t.dai, 0.24, "bat_len", t.chu); });
    if (kh.cta) {
      chu("nhan_hong", "chu1", kh.cta.bd, tong - kh.cta.bd, 0.58, "bat_len", kh.cta.chu);
      S.da.khoi.push({ id: idMoi(), lan: "hinh", bd: r3(kh.cta.bd + 0.2), dai: r3(Math.max(0.5, tong - kh.cta.bd - 0.2)), sticker: "👇", x: 0.5, y: 0.645, rong: 0.11, xoay: 0, hieu_ung: "nay", nguon: "ai" });
    }
    if (mau.sfx || mau.id !== "toi_gian") (kh.sticker || []).forEach(function (st, i) {
      S.da.khoi.push({ id: idMoi(), lan: "hinh", bd: st.t, dai: Math.min(st.dai, tong - st.t), sticker: st.emoji, x: i % 2 ? 0.2 : 0.8, y: 0.2, rong: 0.13, xoay: i % 2 ? -8 : 8, hieu_ung: "bat_len", nguon: "ai" });
    });
    var sfxs = [];
    if (o.sfx && mau.sfx) {
      sfxs = kh.sfx && kh.sfx.length ? kh.sfx : zs.filter(function (z, i) { return mau.sfx >= 2 || i % 2 === 0; }).map(function (z, i) { var xoay = mau.id === "ke_chuyen" || mau.id === "toi_gian" ? ["whoosh-soft.mp3", "transition-soft.mp3", "sparkle.mp3"] : mau.id === "meo_nhanh" ? ["pop.mp3", "click-soft.mp3", "ding.mp3", "pop-soft.mp3"] : ["whoosh-soft.mp3", "pop.mp3", "whoosh-fast.mp3", "impact-soft.mp3", "swoosh-rev.mp3", "ding.mp3"]; return { t: Math.max(0, z.bd - 0.15), ten: xoay[i % xoay.length] }; });
      if (kh.hook && !(kh.sfx && kh.sfx.length)) sfxs.unshift({ t: 0, ten: "impact-soft.mp3" });
    }
    return sfxs.reduce(function (p, x) {
      return p.then(function () { return themSfx(x.ten, "", x.t, 0.55, true).then(function (k) { if (k) { k.nguon = "ai"; S.da.khoi.push(k); dem.sfx++; } }); });
    }, Promise.resolve()).then(function () { return dem; });
  }
  function hopAiLamGiup() {
    S.hopTen = "lam_nhanh";
    if (!S.da) return;
    var mauChon = S.mauEdit || "nang_dong";
    moHop("<h3>✨ AI làm giúp</h3><p>Chọn mẫu edit. TISA Agent nghe lời nói, cắt khoảng lặng và tiếng đệm, làm phụ đề, rồi AI đọc lời thoại để đặt hook, tiêu đề, từ khoá nổi bật, zoom nhấn nhịp và hiệu ứng âm. " +
      "Làm xong không ưng thì bấm Hoàn tác một lần là về như cũ.</p><div class=\"tv-mau-edit\">" + Object.keys(MAU_EDIT).map(function (id) {
        var m = MAU_EDIT[id]; return "<label><input type=\"radio\" name=\"meMau\" value=\"" + id + "\"" + (id === mauChon ? " checked" : "") + "><b>" + m.ten + "</b><small>" + m.mo + "</small></label>";
      }).join("") + "</div><div class=\"tv-o\" style=\"margin-top:12px\">" +
      [["meCat", "Cắt khoảng lặng, tiếng đệm"], ["mePd", "Phụ đề tự động"], ["meZoom", "Zoom nhấn nhịp"], ["meSfx", "Hiệu ứng âm"], ["meAi", "AI viết hook, tiêu đề, từ khoá" + (S.ai ? "" : " (máy chưa nối AI)")]].map(function (x) {
        return "<label><input type=\"checkbox\" id=\"" + x[0] + "\"" + (x[0] === "meAi" && !S.ai ? " disabled" : " checked") + "> " + x[1] + "</label>";
      }).join("") + "</div><textarea id=\"meMoTa\" style=\"min-height:64px;margin-top:12px\" placeholder=\"(Tuỳ chọn) Video này để làm gì? Ví dụ: giới thiệu TISA Agent cho chủ shop online, kêu gọi nhắn tin nhận bản dùng thử.\"></textarea>" +
      "<div id=\"meBuoc\"></div><div class=\"hang\"><button class=\"tv-nut nhe\" id=\"meNhap\" title=\"Kiểu cũ: AI chọn đoạn từ nhiều clip rồi ghép\">Ghép cảnh từ nhiều clip…</button><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"meDong\">Đóng</button><button class=\"tv-nut chinh\" id=\"meChay\">Làm giúp</button></div>");
    $("#meDong").onclick = dongHop;
    $("#meNhap").onclick = function () { dongHop(); hopAi(); };
    $("#meChay").onclick = function () {
      var b = this; b.disabled = true; b.textContent = "Đang làm…";
      var o = { mau: $("#hop").querySelector("input[name=meMau]:checked").value, cat: $("#meCat").checked, pd: $("#mePd").checked, zoom: $("#meZoom").checked, sfx: $("#meSfx").checked, ai: $("#meAi").checked && S.ai, mo_ta: $("#meMoTa").value };
      S.mauEdit = o.mau; var mau = MAU_EDIT[o.mau]; mau.id = o.mau;
      var BUOC = [["nghe", "Nghe lời nói"], ["cat", "Cắt khoảng lặng, tiếng đệm"], ["pd", "Làm phụ đề"], ["ai", "AI phân tích lời thoại"], ["ap", "Đặt chữ, zoom, hiệu ứng âm"]];
      $("#meBuoc").innerHTML = "<div class=\"tv-buoc\">" + BUOC.map(function (x) { return "<div data-b=\"" + x[0] + "\"><i>○</i><span>" + x[1] + "</span><small></small></div>"; }).join("") + "</div>";
      function buoc(id, tt, ghi) {
        var e = $("#meBuoc").querySelector("[data-b='" + id + "']"); if (!e) return;
        e.className = tt; e.querySelector("i").textContent = tt === "xong" ? "✓" : tt === "loi" ? "!" : tt === "bo" ? "–" : "…"; if (ghi != null) e.querySelector("small").textContent = ghi;
      }
      if (!o.cat) buoc("cat", "bo", "bỏ qua"); if (!o.pd) buoc("pd", "bo", "bỏ qua"); if (!o.ai) buoc("ai", "bo", S.ai ? "bỏ qua" : "máy chưa nối AI");
      var chup = anh(), ghiChu = "", kv = khoaViec($("#meDong"), chup, function () { hopAiLamGiup(); });
      var p = (o.pd || o.ai || o.cat || o.zoom) ? (buoc("nghe", "dang"), ngheHet(function (st) { if (kv.con()) buoc("nghe", "dang", st); }).then(function () { kv.chac(); buoc("nghe", "xong", tuTrenTimeline().length + " từ"); })) : Promise.resolve();
      if (o.cat) p = p.then(function () { buoc("cat", "dang"); return timCat({ nguong: mau.lang, toi_thieu: mau.toi_thieu, chua: mau.chua, dem: true }); }).then(kv.chac).then(function (cuts) {
        var truoc = tongDai(); catKhoang(cuts); buoc("cat", "xong", cuts.length ? cuts.length + " chỗ, ngắn đi " + (truoc - tongDai()).toFixed(1) + " giây" : "không có chỗ đáng cắt");
      });
      if (o.pd) p = p.then(function () { buoc("pd", "dang"); var n = taoPhuDe({ kieu: mau.pd, y: 0.7 }); S.pdKieu = mau.pd; buoc("pd", "xong", n + " dòng"); });
      p.then(function () {
        if (!o.ai) return null;
        buoc("ai", "dang", "thường 1 đến 3 phút, đừng đóng trang");
        return api("/du-an/" + S.da.id + "/ai-lam-giup", { body: { mau: o.mau, mo_ta: o.mo_ta, loi: cauLoi(), tong: tongDai() } }).then(kv.chac).then(function (r) {
          if (!r.ok) { buoc("ai", "loi", r.error || "AI lỗi, vẫn làm phần còn lại"); return null; }
          buoc("ai", "xong"); return r.ke_hoach;
        });
      }).then(function (kh) {
        buoc("ap", "dang");
        return apKeHoach(kh, mau, o).then(function (d) {
          ghiChu = kh && kh.ghi_chu || "";
          buoc("ap", "xong", [d.chu ? d.chu + " chữ" : "", d.zoom ? d.zoom + " lần zoom" : "", d.sfx ? d.sfx + " hiệu ứng âm" : "", d.kw ? d.kw + " từ khoá" : ""].filter(Boolean).join(", ") || "xong");
        });
      }).then(kv.chac).then(function () {
        kv.xong(); truocSua(chup); chuanHoa(S.da); S.chon = ""; S.t = 0; daDoi(); vuaKhung();
        b.disabled = false; b.textContent = "Xem kết quả"; b.onclick = function () { dongHop(); phat(); };
        if (ghiChu) $("#meBuoc").insertAdjacentHTML("beforeend", "<p style=\"margin-top:10px\"><b>AI nhận xét:</b> " + esc(ghiChu) + "</p>");
      }).catch(function (e) {
        if (!kv.con()) return;
        kv.xong(); apAnh(chup);
        b.disabled = false; b.textContent = "Thử lại";
        if (e.r && e.r.chua_co_bo_nghe) { $("#meBuoc").innerHTML = htmlCaiNghe(e.r); ganCaiNghe(function () { $("#meBuoc").innerHTML = "<p style=\"margin-top:10px;color:var(--la)\">Đã có bộ nghe. Bấm Làm giúp.</p>"; }); return; }
        $("#meBuoc").insertAdjacentHTML("beforeend", "<div class=\"loi\" style=\"margin-top:10px\">" + esc(e.message || e) + "</div>");
      });
    };
  }

  // ------------------------------------------------------------ Đợt 3: Thiết lập edit + AI làm tự động
  var LOAI_VIDEO = [
    { id: "kien_thuc", ten: "Chia sẻ kiến thức (nói trước ống kính)", mau: "meo_nhanh", pc: "xanh-cam" },
    { id: "ban_hang", ten: "Bán hàng, chốt đơn", mau: "ban_hang", pc: "black-gold" },
    { id: "review", ten: "Review sản phẩm", mau: "review", pc: "red-white" },
    { id: "bds", ten: "Bất động sản", mau: "ban_hang", pc: "gold-system" },
    { id: "case_study", ten: "Case study, kết quả học viên", mau: "nang_dong", pc: "black-gold" },
    { id: "ke_chuyen", ten: "Kể chuyện, thương hiệu cá nhân", mau: "ke_chuyen", pc: "kem-cam" },
    { id: "su_kien", ten: "Sự kiện, tổng kết (recap)", mau: "nang_dong", pc: "recap-cam" },
    { id: "tin_nhanh", ten: "Tin nhanh, xu hướng, công nghệ", mau: "nang_dong", pc: "command-motion" }
  ];
  var TL_MD = { loai_video: "kien_thuc", mau: "meo_nhanh", pc: "xanh-cam", mat_do: "vua", nhac: "tu_dong", sfx: "vua", broll: true, graphic: true,
    cat: true, pd: true, zoom: true, zoom_kieu: "tu_khoa", ket: "mo_den", ten_nguoi: false, pd_kieu: "", nen_ok: true };
  function tlHienTai() {
    var tl = {}; Object.keys(TL_MD).forEach(function (k) { tl[k] = TL_MD[k]; });
    var luu = (S.da && S.da.thiet_lap) || {};
    Object.keys(luu).forEach(function (k) { tl[k] = luu[k]; });
    return tl;
  }
  var TL_NB = ["cn_ds", "pd_mau", "pd_y", "mau_nb", "mau_nb_ten"];
  function docTL() {
    var tl = {}, hop = $("#hop");
    hop.querySelectorAll("[data-tl]").forEach(function (e) {
      var k = e.dataset.tl;
      if (e.type === "checkbox") tl[k] = e.checked;
      else if (e.type === "radio") { if (e.checked) tl[k] = e.value; }
      else tl[k] = e.value;
    });
    var on = hop.querySelector(".tl-pc.on"); if (on) tl.pc = on.dataset.tlPc;
    ["mau1", "mau2", "mau_chu", "mau_nen"].forEach(function (k) { var c = hop.querySelector("[data-tl-tat='" + k + "']"); if (c && c.checked) delete tl[k]; });
    var cuTone = tlHienTai().tone_th; if (S.toneTam || cuTone) tl.tone_th = S.toneTam || cuTone;
    if (S.tlBr && hop.querySelector("#tlBrCai")) tl.br_ai = brCfg(S.tlBr); else if (tlHienTai().br_ai) tl.br_ai = tlHienTai().br_ai;
    var p = window.TISAPhongCach && window.TISAPhongCach.bo(tl.pc); if (p) tl.pc_ten = p.ten;
    // phần của mẫu nhân bản không có ô nhập: giữ nguyên
    var cu = tlHienTai(); TL_NB.forEach(function (k) { if (cu[k] != null && cu[k] !== "") tl[k] = cu[k]; });
    return tl;
  }
  function veXemTL() {
    var P = window.TISAPhongCach, hopXem = $("#tlXem"); if (!P || !hopXem) return;
    var tl = docTL();
    if (tl.pc === RM_PC) { if (hopXem.dataset.khoa !== RM_PC) { hopXem.dataset.khoa = RM_PC; hopXem.innerHTML = htmlXemRemotion(); } return; }
    var p = P.bo(tl.pc) || { mau_graphic: [] }, ds = [], da = {};
    // ưu tiên mỗi loại graphic một mẫu, rồi thêm các mẫu còn lại; tối đa 12
    p.mau_graphic.forEach(function (g) { if (!da[g.bo]) { da[g.bo] = 1; ds.push(g); } });
    p.mau_graphic.forEach(function (g) { if (ds.indexOf(g) < 0) ds.push(g); });
    ds = ds.slice(0, 12);
    var khoa = tl.pc + "|" + ds.length;
    if (hopXem.dataset.khoa !== khoa) {
      hopXem.dataset.khoa = khoa;
      hopXem.innerHTML = ds.map(function (g) { return "<figure><canvas width=\"216\" height=\"384\"></canvas><figcaption>" + esc(P.BO_TEN[g.bo] || g.bo) + "</figcaption></figure>"; }).join("") || "<p class=\"tv-goi-y\">Bộ này chưa có mẫu graphic.</p>";
    }
    var cvs = hopXem.querySelectorAll("canvas");
    ds.forEach(function (g, i) {
      var cv = cvs[i]; if (!cv) return;
      var tc = { mau1: tl.mau1, mau2: tl.mau2, mau_chu: tl.mau_chu, mau_nen: tl.mau_nen, font1: tl.font1, truong: {} };
      if (g.bo === "hook" && tl.chu_de) tc.truong.tieu_de = tl.chu_de;
      if (g.bo === "hook" && tl.tu_khoa) tc.truong.nhan_manh = tl.tu_khoa.split(",")[0];
      if (g.bo === "cta" && tl.cta) tc.truong.tieu_de = tl.cta;
      if (g.bo === "cta" && tl.uu_dai) tc.truong.phu = tl.uu_dai;
      if (g.bo === "ten_nguoi" && tl.nguoi_noi) tc.truong.tieu_de = tl.nguoi_noi;
      var k = P.khoiMoi(tl.pc, g.ma, "chu1", 0, function () { return "x"; }, tc); if (!k) return;
      k.gr.bo = g.bo; delete k.gr.full; k.y = 0.5; k.rong = 1.3;
      var ctx = cv.getContext("2d"), sc = cv.width / 1080;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      var gg = ctx.createLinearGradient(0, 0, 0, cv.height); gg.addColorStop(0, "#606775"); gg.addColorStop(1, "#262a33"); ctx.fillStyle = gg; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.setTransform(sc, 0, 0, sc, 0, 0);
      try { P.ve(ctx, k, null, 1080, 1920); } catch (e) { /* mẫu lỗi vẽ: bỏ qua ô này */ }
    });
  }
  var BANG_NHANH = [["Vàng đen sang", "#FFD400", "#FF9F1C", "#FFFFFF", "#111216"], ["Cam năng động", "#FF7A1A", "#FFC145", "#FFFFFF", "#1B1F2A"],
    ["Xanh tin cậy", "#2F80ED", "#56CCF2", "#FFFFFF", "#0D1B2A"], ["Xanh lá tươi", "#27AE60", "#B8F35A", "#FFFFFF", "#0F1F17"],
    ["Đỏ bán hàng", "#E63946", "#FFB703", "#FFFFFF", "#1A0F12"], ["Hồng trẻ", "#FF4D8D", "#FFC2D9", "#FFFFFF", "#24121B"],
    ["Tím hiện đại", "#8B5CF6", "#22D3EE", "#FFFFFF", "#141127"], ["Vàng BĐS", "#D4AF37", "#F5E6B8", "#FFFFFF", "#0E1A2B"],
    ["Tối giản sáng", "#111111", "#FF5A36", "#111111", "#FFFFFF"], ["Kem nâu", "#8B5E34", "#E9C46A", "#3B2A1A", "#FFF4E0"]];
  function htmlTone(t) {
    if (!t || !t.bang || !t.bang.length) return "";
    return "<div class=\"tl-tone-kq\"><span>Tone thương hiệu" + (t.ai ? " (AI đã phân tích)" : " (máy đo)") + ":</span>" + t.bang.map(function (c) { return "<i title=\"" + esc(c) + "\" style=\"background:" + esc(c) + "\"></i>"; }).join("") +
      "<button type=\"button\" class=\"tv-nut nho\" data-tl-tone-ap>Dùng lại</button>" + (t.ghi ? "<small>" + esc(t.ghi) + "</small>" : "") + "</div>";
  }
  // ---- Bản đơn giản của AI tự edit: 3 câu hỏi, phần còn lại lấy theo loại video hoặc theo thiết lập đã lưu
  var GON_LOAI = { kien_thuc: ["🎓", "Chia sẻ kiến thức"], ban_hang: ["🛒", "Bán hàng, chốt đơn"], review: ["⭐", "Review sản phẩm"], bds: ["🏠", "Bất động sản"], case_study: ["🏆", "Kết quả khách hàng"], ke_chuyen: ["💬", "Kể chuyện"], su_kien: ["🎉", "Sự kiện"], tin_nhanh: ["📰", "Tin nhanh"] };
  var GON_CTA = ["Nhắn tin để được tư vấn", "Bình luận để nhận tài liệu", "Bấm link bên dưới", "Theo dõi kênh"];
  function hopGon() {
    S.hopTen = "gon";
    if (!S.da) return;
    if (!S.da.khoi.some(function (k) { return LOAI[k.lan] === "video"; })) return bao("Đưa video quay vào trước, rồi AI mới dựng được.", true);
    var P = window.TISAPhongCach, tl = tlHienTai(), luuMau = (S.kho && S.kho.thiet_lap) || [], tuChon = !!(S.da.thiet_lap && S.da.thiet_lap.pc), het = false;
    if (!S.kho) taiKho();
    function loaiCua(id) { return LOAI_VIDEO.filter(function (x) { return x.id === id; })[0] || LOAI_VIDEO[0]; }
    if (!P || !P.bo(tl.pc) || tl.pc === RM_PC) tl.pc = loaiCua(tl.loai_video).pc;
    function doc() { if ($("#gonMoTa")) { tl.mo_ta = $("#gonMoTa").value.trim(); tl.cta = $("#gonCta").value.trim(); } }
    function dsKieu() {
      var goiY = loaiCua(tl.loai_video).pc, ds = P ? P.ds().slice() : [];
      ds.sort(function (a, b) { return (b.id === goiY) - (a.id === goiY); });
      if (het) return ds;
      var i = ds.map(function (x) { return x.id; }).indexOf(tl.pc); if (i > 5) ds.splice(5, 0, ds.splice(i, 1)[0]);
      return ds.slice(0, 6);
    }
    function ve() {
      var goiY = loaiCua(tl.loai_video).pc;
      moHop("<div class=\"tl gon\"><h3>✨ AI dựng video giúp bạn</h3><p>Trả lời 3 câu là đủ. AI cắt chỗ thừa, làm phụ đề, đặt chữ, zoom, nhạc, rồi đưa bảng ý tưởng cho bạn duyệt trước khi dựng.</p>" +
        (luuMau.length ? "<div class=\"tl-luu\"><span>Mẫu đã lưu:</span>" + luuMau.slice(0, 6).map(function (x) { return "<button class=\"tv-nut nho\" data-gon-mau=\"" + x.id + "\">" + esc(x.ten) + "</button>"; }).join("") + "</div>" : "") +
        "<h4><i>1</i> Video này thuộc loại nào?</h4><div class=\"gon-loai\">" + LOAI_VIDEO.map(function (x) { var g = GON_LOAI[x.id] || ["🎬", x.ten]; return "<button data-gon-loai=\"" + x.id + "\" class=\"" + (tl.loai_video === x.id ? "on" : "") + "\"><i>" + g[0] + "</i>" + esc(g[1]) + "</button>"; }).join("") + "</div>" +
        "<h4><i>2</i> Thích kiểu nhìn nào?</h4><div class=\"gon-kieu\">" + (tl.mau_nb ? "<button class=\"on\" data-gon-nb><img src=\"/tisa-video/nhan-ban/" + esc(tl.mau_nb) + "/bang.jpg\" alt=\"\"><span>🧬 " + esc(tl.mau_nb_ten || "Mẫu của bạn") + "</span></button>" : "") +
        dsKieu().map(function (x) { return "<button data-gon-pc=\"" + esc(x.id) + "\" class=\"" + (!tl.mau_nb && x.id === tl.pc ? "on" : "") + "\" title=\"" + esc(x.mo_ta) + "\"><canvas width=\"300\" height=\"200\"></canvas><span>" + esc(x.ten.replace(/^TISA\s+/, "")) + "</span>" + (x.id === goiY ? "<em>Hợp nhất</em>" : "") + "</button>"; }).join("") + "</div>" +
        (P && P.ds().length > 6 ? "<button class=\"tv-nut nho nhe\" id=\"gonHet\">" + (het ? "Thu gọn" : "Xem tất cả " + P.ds().length + " kiểu") + "</button>" : "") +
        "<h4><i>3</i> Video nói về gì, muốn người xem làm gì?</h4><textarea id=\"gonMoTa\" rows=\"2\" placeholder=\"VD: 3 cách dùng AI để trả lời khách nhanh hơn, cho chủ shop online\">" + esc(tl.mo_ta || tl.chu_de || "") + "</textarea>" +
        "<input type=\"text\" id=\"gonCta\" value=\"" + esc(tl.cta || "") + "\" placeholder=\"Câu kêu gọi ở cuối video (bỏ trống cũng được)\"><div class=\"gon-goi\">" + GON_CTA.map(function (x) { return "<button data-gon-cta=\"" + esc(x) + "\">" + esc(x) + "</button>"; }).join("") + "</div>" +
        "<div class=\"gon-bat\">" + [["pd", "Phụ đề chạy theo lời"], ["nhac", "Nhạc nền nhỏ"], ["cat", "Bỏ chỗ im lặng, ừm à"], ["hook_dau", "Đưa câu hay nhất lên đầu"]].map(function (x) { return "<label><input type=\"checkbox\" data-gon-bat=\"" + x[0] + "\"" + (tl[x[0]] ? " checked" : "") + "> " + x[1] + "</label>"; }).join("") + "</div>" +
        (S.ai ? "" : "<p class=\"tl-ghi\"><b>Máy chưa đăng nhập AI:</b> vẫn dựng được, chữ lấy từ lời nói trong video. Muốn AI nghĩ ý tưởng thì vào trang Models của TISA Agent đăng nhập.</p>") +
        "<div class=\"hang\"><button class=\"tv-nut nhe\" id=\"gonDu\">Tuỳ chỉnh chi tiết</button><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"gonDong\">Đóng</button><button class=\"tv-nut chinh to\" id=\"gonChay\">✨ Bắt đầu, AI làm giúp</button></div></div>");
      gan(); setTimeout(veXem, 20);
    }
    function veXem() {
      if (!P) return;
      $("#hop").querySelectorAll("[data-gon-pc]").forEach(function (b) {
        var cv2 = b.querySelector("canvas"), bp = P.bo(b.dataset.gonPc), m = P.timMau(b.dataset.gonPc, "hook") || P.timMau(b.dataset.gonPc, "tu_khoa") || (bp && bp.mau_graphic[0]); if (!cv2 || !m) return;
        var k = P.khoiMoi(b.dataset.gonPc, m.ma, "chu1", 0, function () { return "x"; }, { truong: {} }); if (!k) return;
        k.gr.bo = "hook"; delete k.gr.full; k.y = 0.5; k.rong = 1.05;
        k.gr.truong = { nhan: "BẠN CÓ BIẾT", tieu_de: "Chỉ 3 bước", nhan_manh: "ra đơn mỗi ngày" };      // cùng một câu cho mọi kiểu để dễ so
        var c = cv2.getContext("2d"), sc = cv2.width / 1080, g = c.createLinearGradient(0, 0, 0, cv2.height); g.addColorStop(0, "#5d6473"); g.addColorStop(1, "#2a2e38");
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = g; c.fillRect(0, 0, cv2.width, cv2.height); c.setTransform(sc, 0, 0, sc, 0, -(1920 * sc - cv2.height) / 2);
        try { P.ve(c, k, null, 1080, 1920); } catch (e) { /* mẫu lỗi vẽ: để nền trơn */ }
      });
    }
    function gan() {
      var hop = $("#hop");
      hop.onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.gonLoai) { doc(); var l = loaiCua(b.dataset.gonLoai); tl.loai_video = l.id; tl.mau = l.mau; if (!tuChon) tl.pc = l.pc; ve(); return; }
        if (b.dataset.gonPc) { doc(); tuChon = true; tl.pc = b.dataset.gonPc; TL_NB.forEach(function (k) { delete tl[k]; }); hop.querySelectorAll(".gon-kieu button").forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
        if (b.dataset.gonCta) { $("#gonCta").value = b.dataset.gonCta; return; }
        if (b.dataset.gonMau) { var x = luuMau.filter(function (y) { return y.id === b.dataset.gonMau; })[0]; if (x) { doc(); var mt = tl.mo_ta, ct = tl.cta; tl = Object.assign({}, TL_MD, x.tl); if (mt) tl.mo_ta = mt; if (ct) tl.cta = ct; if (tl.mau_nb) tl.mau_nb_ten = x.ten.replace(/^🧬\s*/, ""); tuChon = true; if (!P.bo(tl.pc) || tl.pc === RM_PC) tl.pc = loaiCua(tl.loai_video).pc; ve(); bao("Đã lấy mẫu \"" + x.ten + "\"."); } return; }
        if (b.id === "gonHet") { doc(); het = !het; ve(); return; }
        if (b.id === "gonDong") return dongHop();
        if (b.id === "gonDu") { doc(); ghiLai(); hopThietLap(); return; }
        if (b.id === "gonChay") { doc(); ghiLai(); chay(); }
      };
      hop.querySelectorAll("[data-gon-bat]").forEach(function (o) { o.onchange = function () { var k = o.dataset.gonBat; tl[k] = k === "nhac" ? (o.checked ? "tu_dong" : "") : o.checked; }; });
    }
    function ghiLai() { var p = P && P.bo(tl.pc); if (p) tl.pc_ten = p.ten; S.da.thiet_lap = tl; if (tl.pc && tl.pc !== RM_PC) S.pc = tl.pc; daDoi(); }
    function chay() {
      S.hopTen = "gon";
      moHop("<div class=\"tl gon dang-chay\"><h3>✨ AI đang dựng video</h3><p>Video 1 phút thường mất 2 đến 5 phút. Cứ để hộp này mở, muốn ngừng thì bấm Dừng.</p><div id=\"tlBuoc\"></div><div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"tlDong\">Đóng</button><button class=\"tv-nut chinh to\" id=\"tlChay\">Đang làm…</button></div></div>");
      $("#tlDong").onclick = dongHop; chayTuDong(tl, $("#tlChay"), hopGon);
    }
    ve();
  }
  function hopThietLap() {
    S.hopTen = "thiet_lap";
    if (!S.da) return;
    S.toneTam = null;
    S.tlBr = brCfg(tlHienTai().br_ai);
    var P = window.TISAPhongCach, tl = tlHienTai(), dsPc = P ? P.ds() : [], nhac = (S.kho && S.kho.nhac) || [], luu = (S.kho && S.kho.thiet_lap) || [];
    if (!S.kho) taiKho();
    function o(k, nhan, ph, nhieu) {
      return "<label class=\"tl-o\"><span>" + nhan + "</span>" + (nhieu ? "<textarea data-tl=\"" + k + "\" rows=\"2\" placeholder=\"" + esc(ph || "") + "\">" + esc(tl[k] || "") + "</textarea>" :
        "<input type=\"text\" data-tl=\"" + k + "\" value=\"" + esc(tl[k] || "") + "\" placeholder=\"" + esc(ph || "") + "\">") + "</label>";
    }
    function chk(k, nhan, goiY) { return "<label class=\"tl-chk\"><input type=\"checkbox\" data-tl=\"" + k + "\"" + (tl[k] ? " checked" : "") + "><span>" + nhan + (goiY ? "<small>" + goiY + "</small>" : "") + "</span></label>"; }
    function chon(k, ds) { return "<select data-tl=\"" + k + "\">" + ds.map(function (x) { return "<option value=\"" + esc(x[0]) + "\"" + (String(tl[k] || "") === String(x[0]) ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>"; }
    var h = "<div class=\"tl\"><div class=\"tl-dau\"><h3>⚙ Thiết lập edit · AI làm tự động</h3><button class=\"tv-nut nho tl-gon-mo\" data-tl-gon>← Bản đơn giản, 3 câu hỏi</button><p>Điền một lần, chọn phong cách, rồi bấm <b>AI làm tự động</b>. AI nghe lời nói, cắt khoảng lặng, làm phụ đề, đề xuất bảng ý tưởng (graphic, B-roll, nhạc, hiệu ứng âm) để bạn duyệt trước khi dựng. Mọi thứ sửa lại được, Hoàn tác một lần là về như cũ.</p>" +
      (tl.mau_nb ? "<div class=\"tl-nb\"><img src=\"/tisa-video/nhan-ban/" + esc(tl.mau_nb) + "/bang.jpg\" alt=\"\"><span>🧬 Đang edit theo mẫu nhân bản <b>" + esc(tl.mau_nb_ten || "") + "</b>: chữ hiệu ứng, màu và vị trí phụ đề, nhịp cắt lấy từ video mẫu.</span><button class=\"tv-nut nho\" data-tl-bo-nb>Bỏ mẫu</button></div>" : "") +
      (luu.length ? "<div class=\"tl-luu\"><span>Mẫu đã lưu:</span>" + luu.map(function (x) { return "<button class=\"tv-nut nho\" data-tl-mo=\"" + x.id + "\">" + esc(x.ten) + "</button><button class=\"tl-x\" data-tl-xoa=\"" + x.id + "\" title=\"Xoá mẫu này\">×</button>"; }).join("") + "</div>" : "") + "</div>";
    h += "<div class=\"tl-luoi\"><section><h4><i>1</i> Loại video</h4><div class=\"tl-loai\">" + LOAI_VIDEO.map(function (x) {
      return "<label><input type=\"radio\" name=\"tlLoai\" data-tl=\"loai_video\" value=\"" + x.id + "\"" + (tl.loai_video === x.id ? " checked" : "") + "><span>" + esc(x.ten) + "</span></label>";
    }).join("") + "</div><label class=\"tl-o\"><span>Nhịp edit</span>" + chon("mau", Object.keys(MAU_EDIT).map(function (id) { return [id, MAU_EDIT[id].ten + " · " + MAU_EDIT[id].mo]; })) + "</label></section>";
    h += "<section><h4><i>2</i> Thông tin để AI viết chữ<button type=\"button\" class=\"tv-nut nho tl-bonao\" data-tl-bonao title=\"AI đọc Bộ Não Thứ 2 và Hồ sơ doanh nghiệp, cùng lời thoại video, rồi điền các ô bên dưới\">🧠 Gợi ý từ Bộ não doanh nghiệp</button></h4><div id=\"tlBoNao\" class=\"tl-bonao-tt\"></div>" + o("chu_de", "Chủ đề video", "VD: 3 cách dùng AI chốt đơn nhanh") +
      "<div class=\"tl-hai\">" + o("thuong_hieu", "Thương hiệu", "VD: Tiệm Bánh Mây") + o("doi_tuong", "Người xem", "VD: chủ shop online") + "</div>" +
      "<div class=\"tl-hai\">" + o("nguoi_noi", "Tên người nói", "VD: Nguyễn Lan") + o("vai_tro", "Vai trò", "VD: Nhà sáng lập") + "</div>" +
      "<div class=\"tl-hai\">" + o("cta", "Kêu gọi hành động", "VD: Bình luận \"AI\" để nhận tài liệu") + o("uu_dai", "Ưu đãi", "VD: Giảm 30% hôm nay") + "</div>" +
      "<div class=\"tl-hai\">" + o("lien_he", "SĐT / link", "VD: 09xx xxx xxx") + o("tu_khoa", "Từ khoá chính", "cách nhau bằng dấu phẩy") + "</div>" +
      o("mo_ta", "Mô tả thêm cho AI", "Video này để làm gì, muốn nhấn mạnh điều gì…", true) + "</section>";
    h += "<section class=\"tl-rong\"><h4><i>3</i> Phong cách graphic, font, màu</h4><div class=\"tl-pcs\">" + (S.rm || tl.pc === RM_PC ? htmlTheRemotion(tl.pc === RM_PC) : "") + dsPc.map(function (x) {
      return "<button class=\"tl-pc" + (x.id === tl.pc ? " on" : "") + "\" data-tl-pc=\"" + esc(x.id) + "\" title=\"" + esc(x.mo_ta) + "\"><b style=\"background:linear-gradient(135deg," + x.mau.nen + " 0 55%," + x.mau.nhan + " 55% 80%," + x.mau.nhan2 + " 80%)\"></b><span>" + esc(x.ten.replace(/^TISA\s+/, "")) + "</span><small>" + x.mau_graphic.length + " mẫu</small></button>";
    }).join("") + "</div><div class=\"tl-xem-dai\" id=\"tlXem\"></div><div class=\"tl-xem\">" +
      "<div class=\"tl-mau\"><div class=\"tl-mau4\">" + [["mau1", "Nhấn chính", "#ffd400"], ["mau2", "Nhấn phụ", "#ff7a18"], ["mau_chu", "Chữ", "#ffffff"], ["mau_nen", "Nền thẻ", "#111216"]].map(function (x) {
        return "<label class=\"tl-o\"><span>" + x[1] + "</span><span class=\"tl-mau-o\"><input type=\"color\" data-tl=\"" + x[0] + "\" value=\"" + esc(tl[x[0]] || x[2]) + "\"><label><input type=\"checkbox\" data-tl-tat=\"" + x[0] + "\"" + (tl[x[0]] ? "" : " checked") + "> Theo bộ</label></span></label>";
      }).join("") + "</div>" +
      "<div class=\"tl-bang\"><span>Bảng màu nhanh</span>" + BANG_NHANH.map(function (b, i) {
        return "<button type=\"button\" class=\"tl-bang-o\" data-tl-bang=\"" + i + "\" title=\"" + esc(b[0]) + "\">" + b.slice(1).map(function (c) { return "<i style=\"background:" + c + "\"></i>"; }).join("") + "</button>";
      }).join("") + "</div>" +
      "<div class=\"tl-tone\"><button type=\"button\" class=\"tv-nut nho\" data-tl-tone>🎨 Tải tone màu thương hiệu</button><input type=\"file\" id=\"tlToneTep\" accept=\"image/*\" multiple hidden>" +
      "<small>Logo, bảng màu, ấn phẩm (tối đa 6 ảnh). AI phân tích rồi đặt màu theo đúng tone thương hiệu.</small><div id=\"tlTone\">" + htmlTone(tl.tone_th) + "</div></div>" +
      "<label class=\"tl-o\"><span>Font tiêu đề</span><select data-tl=\"font1\"><option value=\"\">Theo bộ phong cách</option>" + htmlFontChon({ font1: tl.font1 || "" }, "font1") + "</select></label>" +
      "<label class=\"tl-o\"><span>Kiểu phụ đề</span>" + chon("pd_kieu", [["", "Theo nhịp edit"]].concat(Object.keys(KIEU_PD).map(function (id) { return [id, KIEU_PD[id].ten]; }))) + "</label>" +
      chk("pd_mau_pc", "Phụ đề dùng màu nhấn của bộ") + "</div></div></section>";
    h += "<section><h4><i>4</i> Âm thanh</h4><label class=\"tl-o\"><span>Nhạc nền (tự nhỏ khi có giọng nói)</span>" +
      chon("nhac", [["", "Không dùng nhạc nền"], ["tu_dong", "Tự chọn từ kho (" + nhac.length + " bài)"]].concat(nhac.slice(0, 200).map(function (x) { return [x.id, "♪ " + x.ten]; }))) + "</label>" +
      "<label class=\"tl-o\"><span>Kết video (không kết ngang)</span>" + chon("ket", KET.map(function (x) { return [x[0], x[1] + (x[0] ? " · " + x[2].split(",")[0] : "")]; })) + "</label>" +
      "<label class=\"tl-o\"><span>Hiệu ứng âm (SFX)</span>" + chon("sfx", [["khong", "Không dùng"], ["it", "Ít: chỉ lúc mở đầu và kết"], ["vua", "Vừa: mỗi graphic"], ["nhieu", "Nhiều: graphic, B-roll, zoom"]]) + "</label></section>";
    h += "<section><h4><i>5</i> Hình ảnh và nhịp</h4>" +
      "<label class=\"tl-o\"><span>Chuyển cảnh</span>" + chon("chuyen", [["tu_dong", "Tự động theo độ đa dạng"], ["vua", "Trộn vừa"], ["nhieu", "Trộn dày"], ["it", "Nhẹ nhàng"], ["giat", "Chỉ phóng giật"], ["flash", "Chỉ chớp trắng"], ["khong", "Không dùng"]]) + "</label>" +
      "<label class=\"tl-o\"><span>Độ đa dạng</span>" + chon("da_dang", [["vua", "Vừa: đổi mẫu, đổi kiểu xuất hiện, xen chữ hiệu ứng"], ["nhieu", "Nhiều: trộn mẫu nhiều bộ, chữ hiệu ứng dày, chuyển cảnh mỗi lần cắt"], ["it", "Ít: giữ đúng một bộ, đơn giản"]]) + "</label>" +
      "<label class=\"tl-o\"><span>Mật độ graphic</span>" + chon("mat_do", [["it", "Ít (mỗi 8 đến 10 giây)"], ["vua", "Vừa (mỗi 5 đến 6 giây)"], ["day", "Dày (mỗi 3 đến 4 giây)"]]) + "</label>" +
      chk("graphic", "Graphic động theo phong cách", "hook, số liệu, các bước, so sánh, kêu gọi") +
      chk("broll", "Tự chèn B-roll từ Kho tư liệu", ((S.kho && S.kho.broll) || []).length + " tư liệu; gắn thẻ để AI tìm đúng") +
      chk("nen_ok", "Cho phép graphic nền phủ toàn khung", "số lớn, mở chương; tắt nếu muốn luôn thấy mặt") +
      chk("mau_tu_dong", "Tự chỉnh màu sau khi dựng", "cân sáng, tương phản, nhiệt độ theo khung hình; chỉnh lại ở 🎨 Màu & làm đẹp") +
      chk("hook_dau", "Tối ưu hook: đưa đoạn hay nhất lên 3 giây đầu", "AI chọn câu gây tò mò nhất trong video, kèm tiêu đề hook") +
      chk("ten_nguoi", "Hiện tên người nói ở đầu video") + chk("cat", "Cắt khoảng lặng, tiếng đệm") + chk("pd", "Phụ đề tự động") + chk("zoom", "Zoom nhấn nhịp") +
      "<label class=\"tl-o\"><span>Kiểu zoom</span>" + chon("zoom_kieu", [["tu_khoa", "Mượt theo từ khoá (vào ra nhẹ nhàng)"], ["giat", "Giật theo nhịp câu (nhanh, mạnh)"]]) + "</label></section>" +
      "<section class=\"tl-rong\"><h4><i>6</i> B-roll AI (SnapGen)</h4>" +
      "<div class=\"tl-br-dau\">" + chk("br_ai_bat", "Sau khi dựng, AI phân tích kịch bản và đề xuất B-roll AI", "bạn duyệt từng cảnh trước khi tạo, không tự tốn credit") +
      "<label class=\"tl-o\"><span>Số cảnh B-roll</span><select id=\"tlBrSo\">" + [3, 4, 5, 6, 8, 10].map(function (n) { return "<option value=\"" + n + "\"" + (n === (S.tlBr.so || 5) ? " selected" : "") + ">" + n + " cảnh</option>"; }).join("") + "</select></label></div>" +
      "<div id=\"tlBrCai\">" + htmlBrCaiDat(S.tlBr, S.brTT) + "</div></section></div>";
    h += "<div id=\"tlBuoc\"></div><div class=\"hang\"><button class=\"tv-nut nhe\" id=\"tlLuuMau\">Lưu thành mẫu của tôi</button><span class=\"gian\"></span>" +
      "<button class=\"tv-nut nhe\" id=\"tlDong\">Đóng</button><button class=\"tv-nut nhe\" id=\"tlLuu\">Lưu thiết lập</button><button class=\"tv-nut chinh\" id=\"tlChay\">✨ AI làm tự động</button></div></div>";
    moHop(h); $("#hop").classList.add("rong");
    var dongCu = S.hop; S.hop = function () { $("#hop").classList.remove("rong"); if (dongCu) dongCu(); };
    var hop = $("#hop");
    function luuDa() { S.da.thiet_lap = docTL(); if (S.da.thiet_lap.pc && S.da.thiet_lap.pc !== RM_PC) S.pc = S.da.thiet_lap.pc; daDoi(); }
    function veBr() { var o = $("#tlBrCai"); if (!o) return; var n = document.createElement("div"); n.id = "tlBrCai"; n.innerHTML = htmlBrCaiDat(S.tlBr, S.brTT); o.replaceWith(n); ganBrCaiDat(n, S.tlBr, veBr); }
    ganBrCaiDat($("#tlBrCai"), S.tlBr, veBr);
    $("#tlBrSo").onchange = function () { S.tlBr.so = +this.value; };
    brTT().then(veBr);
    function datMau(m) {
      [["mau1", m.nhan], ["mau2", m.nhan2], ["mau_chu", m.chu], ["mau_nen", m.nen]].forEach(function (x) {
        if (!x[1]) return; var o = hop.querySelector("input[data-tl='" + x[0] + "']"), c = hop.querySelector("[data-tl-tat='" + x[0] + "']");
        if (o) o.value = x[1].toLowerCase(); if (c) c.checked = false;
      });
      veXemTL();
    }
    var tepTone = $("#tlToneTep");
    tepTone.onchange = function () {
      var fs = Array.prototype.slice.call(tepTone.files || [], 0, 6); tepTone.value = ""; if (!fs.length) return;
      var nut = hop.querySelector("[data-tl-tone]"), fd = new FormData(); fs.forEach(function (f) { fd.append("tep", f, f.name); });
      nut.disabled = true; nut.textContent = "⏳ AI đang phân tích màu…";
      fetch("/tisa-video/api/tone-thuong-hieu", { method: "POST", body: fd, credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) { bao(r.error || "Không phân tích được ảnh", true); return; }
        S.toneTam = { mau: r.mau, bang: r.bang, ai: r.ai, ghi: r.ghi };
        $("#tlTone").innerHTML = htmlTone(S.toneTam); datMau(r.mau);
        bao(r.ai ? "AI đã đọc tone thương hiệu và đặt 4 màu. Bấm Lưu thiết lập để giữ." : "Đã tách màu từ ảnh và đặt 4 màu (máy đo, chưa có AI xem ảnh).");
      }).catch(function () { bao("Không gửi được ảnh, thử lại.", true); }).then(function () { nut.disabled = false; nut.textContent = "🎨 Tải tone màu thương hiệu"; });
    };
    function goiYBoNao(nut) {
      var KH = ["chu_de", "thuong_hieu", "doi_tuong", "nguoi_noi", "vai_tro", "cta", "uu_dai", "lien_he", "tu_khoa", "mo_ta"], hien = {};
      KH.forEach(function (k) { var o = hop.querySelector("[data-tl='" + k + "']"); if (o && o.value.trim()) hien[k] = o.value.trim(); });
      nut.disabled = true; nut.textContent = "⏳ AI đang đọc Bộ não…"; $("#tlBoNao").innerHTML = "";
      api("/bo-nao/goi-y", { body: { hien_tai: hien, loi: cauLoi() } }).then(function (r) {
        nut.disabled = false; nut.textContent = "🧠 Gợi ý từ Bộ não doanh nghiệp";
        if (!r.ok) { $("#tlBoNao").innerHTML = "<div class=\"loi\">" + esc(r.error || "Chưa gợi ý được.") + "</div>"; return; }
        var trong = KH.filter(function (k) { return !hien[k] && r.truong[k]; }), ghiDe = !trong.length, dien = [];
        KH.forEach(function (k) {
          var v = r.truong[k], o = hop.querySelector("[data-tl='" + k + "']"); if (!v || !o) return;
          if (hien[k] && !ghiDe) { o.title = "Bộ não gợi ý: " + v; return; }
          o.value = v; dien.push(k); o.classList.remove("tl-moi"); void o.offsetWidth; o.classList.add("tl-moi");
        });
        $("#tlBoNao").innerHTML = "✓ Đã điền " + dien.length + " ô" + (r.bo_nao ? " từ <b>" + esc(r.bo_nao) + "</b>" : "") + (r.co_ho_so ? " + Hồ sơ doanh nghiệp" : "") +
          (ghiDe ? "" : ". Ô bạn đã gõ được giữ nguyên (rê chuột vào ô để xem gợi ý; bấm lại lần nữa khi mọi ô đã có chữ sẽ thay bằng gợi ý mới)") + ". Sửa lại tuỳ ý rồi bấm Lưu.";
      });
    }
    hop.onclick = function (e) {
      if (e.target.closest("[data-tl-gon]")) { luuDa(); hopGon(); return; }
      var bnn = e.target.closest("[data-tl-bonao]"); if (bnn) { goiYBoNao(bnn); return; }
      if (e.target.closest("[data-tl-tone]")) { tepTone.click(); return; }
      if (e.target.closest("[data-tl-tone-ap]")) { var tt = S.toneTam || tlHienTai().tone_th; if (tt && tt.mau) datMau(tt.mau); return; }
      var bn = e.target.closest("[data-tl-bang]");
      if (bn) { var x0 = BANG_NHANH[+bn.dataset.tlBang]; datMau({ nhan: x0[1], nhan2: x0[2], chu: x0[3], nen: x0[4] }); return; }
      var b = e.target.closest("[data-tl-pc]");
      if (b) { hop.querySelectorAll(".tl-pc").forEach(function (x) { x.classList.toggle("on", x === b); }); veXemTL(); return; }
      var mo = e.target.closest("[data-tl-mo]");
      if (e.target.closest("[data-tl-bo-nb]")) { var t0 = docTL(); TL_NB.forEach(function (k) { delete t0[k]; }); S.da.thiet_lap = t0; daDoi(); hopThietLap(); bao("Đã bỏ mẫu nhân bản, quay về thiết lập thường."); return; }
      if (mo) { var x = luu.filter(function (y) { return y.id === mo.dataset.tlMo; })[0]; if (x) { S.da.thiet_lap = Object.assign({}, x.tl); if (x.tl.mau_nb) S.da.thiet_lap.mau_nb_ten = x.ten.replace(/^🧬\s*/, ""); hopThietLap(); bao("Đã mở mẫu \"" + x.ten + "\"."); } return; }
      var xo = e.target.closest("[data-tl-xoa]");
      if (xo && confirm("Xoá mẫu thiết lập này?")) api("/thiet-lap/" + xo.dataset.tlXoa + "/xoa", { body: {} }).then(function () { S.kho.thiet_lap = luu.filter(function (y) { return y.id !== xo.dataset.tlXoa; }); luuDa(); hopThietLap(); });
    };
    hop.oninput = function (e) {
      if (e.target.name === "tlLoai") { var lv = LOAI_VIDEO.filter(function (x) { return x.id === e.target.value; })[0];
        if (lv) { hop.querySelector("select[data-tl=mau]").value = lv.mau; var pb = hop.querySelector("[data-tl-pc='" + lv.pc + "']"); if (pb) { hop.querySelectorAll(".tl-pc").forEach(function (x) { x.classList.toggle("on", x === pb); }); pb.scrollIntoView({ block: "nearest" }); } } }
      if (e.target.type === "color") { var c = hop.querySelector("[data-tl-tat='" + e.target.dataset.tl + "']"); if (c) c.checked = false; }
      clearTimeout(S.tlHen); S.tlHen = setTimeout(veXemTL, 120);
    };
    hop.onchange = function () { clearTimeout(S.tlHen); S.tlHen = setTimeout(veXemTL, 60); };
    $("#tlDong").onclick = dongHop;
    $("#tlLuu").onclick = function () { luuDa(); bao("Đã lưu thiết lập cho video này."); dongHop(); };
    $("#tlLuuMau").onclick = function () {
      var ten = prompt("Tên mẫu thiết lập (VD: Video bán hàng đen vàng):", (docTL().pc_ten || "Mẫu") + " · " + (LOAI_VIDEO.filter(function (x) { return x.id === docTL().loai_video; })[0] || { ten: "" }).ten);
      if (!ten) return; luuDa();
      api("/thiet-lap", { body: { ten: ten, tl: S.da.thiet_lap } }).then(function (r) { if (!r.ok) return bao(r.error || "Không lưu được", true); if (S.kho) S.kho.thiet_lap = [r.thiet_lap].concat(luu.filter(function (y) { return y.id !== r.thiet_lap.id; })); bao("Đã lưu mẫu \"" + ten + "\", lần sau mở lại một chạm."); });
    };
    $("#tlChay").onclick = function () { luuDa(); if (S.da.thiet_lap.pc === RM_PC) chayRemotion(S.da.thiet_lap, this); else chayTuDong(S.da.thiet_lap, this); };
    if (S.rmViec && S.rmViec.da === S.da.id) theoDoiRemotion(S.rmViec.jid);      // đang dựng kiểu Studio: mở lại bảng thì hiện tiếp tiến độ
    setTimeout(veXemTL, 30); if (document.fonts && document.fonts.ready) document.fonts.ready.then(veXemTL);
  }

  // Ý tưởng dự phòng khi máy chưa nối AI hoặc AI lỗi: dựa vào lời nói + thiết lập
  function keHoachDuPhong(tl) {
    var cau = cauLoi(), tong = tongDai(), kh = { graphic: [], broll: [], tu_khoa: [] };
    var nhip = { it: 9, vua: 5.5, day: 3.6 }[tl.mat_do] || 5.5, kw = String(tl.tu_khoa || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    kh.tu_khoa = kw.slice();
    var c0 = cau[0] ? cau[0].chu.split(/\s+/) : [];
    kh.graphic.push({ bo: "hook", bd: 0, dai: Math.min(3.2, Math.max(2, tong * 0.3)), truong: { nhan: tl.thuong_hieu || "", tieu_de: tl.chu_de || c0.slice(0, 6).join(" ") || "Xem ngay", nhan_manh: kw[0] || c0.slice(6, 10).join(" ") } });
    var cuoi = kh.graphic[0].dai + 1.2;
    if (tl.ten_nguoi && tl.nguoi_noi) { kh.graphic.push({ bo: "ten_nguoi", bd: cuoi, dai: 3, truong: { tieu_de: tl.nguoi_noi, phu: tl.vai_tro || tl.thuong_hieu || "" } }); cuoi += 4; }
    var vong = ["tu_khoa", "the", "tu_khoa", "trich_dan"], i = 0, hetCta = Math.max(0, tong - 3.5);
    cau.forEach(function (c) {
      if (c.bd < cuoi || c.bd + 2.5 > hetCta) return;
      var tu = c.chu.split(/\s+/), so = /(\d[\d.,]*)\s*(%|triệu|tỷ|nghìn|ngàn|k|lần|người|khách|đơn|ngày|tháng|năm)?/i.exec(c.chu), g;
      if (so && tl.nen_ok !== false) g = { bo: "so_lon", truong: { so: so[1], hau_to: so[2] || "", tieu_de: tu.slice(0, 6).join(" "), nhan: "" } };
      else { var bo = vong[i++ % vong.length]; g = { bo: bo, truong: bo === "trich_dan" ? { tieu_de: tu.slice(0, 10).join(" "), phu: tl.nguoi_noi || tl.thuong_hieu || "" } : { tieu_de: tu.slice(0, Math.min(4, tu.length - 2)).join(" "), nhan_manh: tu.slice(Math.max(1, tu.length - 4)).join(" ") } }; }
      g.bd = c.bd; g.dai = Math.min(3.5, Math.max(2.2, c.kt - c.bd)); kh.graphic.push(g); cuoi = g.bd + g.dai + nhip - 3;
    });
    if (tong > 6) kh.graphic.push({ bo: "cta", bd: hetCta, dai: tong - hetCta, truong: { tieu_de: tl.cta || "Theo dõi để xem tiếp", phu: tl.uu_dai || tl.lien_he || "", nhan_manh: tl.lien_he ? "NHẮN TIN NGAY" : "FOLLOW" } });
    // B-roll: thẻ/tên tư liệu trùng chữ trong câu
    var br = ((S.kho && S.kho.broll) || []).map(function (x) { return { x: x, tu: khongDau((x.ten + " " + (x.the || []).join(" ")).toLowerCase()).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; }) }; });
    var dungBr = {}, lanBr = -99;
    if (tl.broll && br.length) cau.forEach(function (c) {
      if (c.bd < 3 || c.bd - lanBr < 6 || c.bd > tong - 4) return;
      var cc = " " + khongDau(c.chu.toLowerCase()) + " ", tot = null, diem = 0;
      br.forEach(function (b) { if (dungBr[b.x.id]) return; var d = 0; b.tu.forEach(function (w) { if (cc.indexOf(" " + w + " ") >= 0) d++; }); if (d > diem) { diem = d; tot = b; } });
      if (tot) { dungBr[tot.x.id] = 1; lanBr = c.bd; kh.broll.push({ id: tot.x.id, bd: c.bd, dai: Math.min(3.5, Math.max(2, c.kt - c.bd)) }); }
    });
    kh.ghi_chu = "Bản dựng nháp theo thiết lập (chưa dùng AI): chữ lấy từ lời nói, bạn sửa lại trong khung Thuộc tính cho hay hơn.";
    return kh;
  }
  // Gộp kế hoạch AI + thiết lập thành danh sách ý tưởng để duyệt
  function yTuong(kh, tl) {
    var P = window.TISAPhongCach, ra = [], tong = tongDai(), gs = (kh.graphic || []).slice();
    if (tl.graphic !== false) {
      if (kh.hook && !gs.some(function (g) { return g.bd < 1; })) gs.unshift({ bo: "hook", bd: 0, dai: kh.hook.dai || 3, truong: { tieu_de: kh.hook.chu, nhan: tl.thuong_hieu || "" } });
      if (kh.cta && !gs.some(function (g) { return g.bo === "cta"; })) gs.push({ bo: "cta", bd: kh.cta.bd, dai: Math.max(2, tong - kh.cta.bd), truong: { tieu_de: kh.cta.chu, phu: tl.uu_dai || tl.lien_he || "", nhan_manh: tl.lien_he ? "NHẮN TIN NGAY" : "FOLLOW" } });
      if (tl.ten_nguoi && tl.nguoi_noi && !gs.some(function (g) { return g.bo === "ten_nguoi"; })) gs.push({ bo: "ten_nguoi", bd: Math.min(3.5, tong / 3), dai: 3, truong: { tieu_de: tl.nguoi_noi, phu: tl.vai_tro || "" } });
      gs.forEach(function (g) { if (g.bo === "cta" && g.bd < tong * 0.7 && tong > 8) { g.bd = Math.max(0, tong - 3.5); g.dai = tong - g.bd; } });   // kêu gọi luôn ở cuối
      gs.sort(function (a, b) { return a.bd - b.bd; });
      var het = -1;
      gs.forEach(function (g) {
        if (g.bd < het - 0.05) return; if (!tl.nen_ok && P && P.FULL_MD[g.bo] && g.bo !== "so_lon") {} 
        het = g.bd + g.dai;
        var tr = {}, dung = (P && P.TRUONG[g.bo]) || Object.keys(g.truong || {});
        dung.forEach(function (x) { if (g.truong && g.truong[x]) tr[x] = String(g.truong[x]); });
        g.truong = tr;
        var nd = [tr.nhan, tr.so ? tr.so + (tr.hau_to ? " " + tr.hau_to : "") : "", tr.tieu_de, tr.nhan_manh, tr.muc ? tr.muc.replace(/\n/g, " · ") : "", tr.trai ? tr.trai + " / " + tr.phai : ""].filter(Boolean).join(" · ");
        ra.push({ loai: "graphic", bd: g.bd, dai: g.dai, ten: (P && P.BO_TEN[g.bo]) || g.bo, nd: nd, g: g, chon: true });
      });
    }
    (kh.broll || []).forEach(function (b) { var x = ((S.kho && S.kho.broll) || []).filter(function (y) { return y.id === b.id; })[0]; if (x) ra.push({ loai: "broll", bd: b.bd, dai: b.dai, ten: "B-roll", nd: x.ten + ((x.the || []).length ? " (" + x.the.join(", ") + ")" : ""), b: b, chon: true }); });
    var nh = (S.kho && S.kho.nhac) || [], idNhac = tl.nhac;
    if (tl.nhac === "tu_dong" && nh.length) {     // chọn theo loại video: nhạc kho chia nhóm Vlog / Kiến thức / BĐS / Sản phẩm
      var nhom = { kien_thuc: "kien thuc", tin_nhanh: "kien thuc", bds: "bds", review: "san pham", ban_hang: "san pham", case_study: "kien thuc", ke_chuyen: "vlog", su_kien: "vlog" }[tl.loai_video] || "";
      var hop = nh.filter(function (x) { return nhom && khongDau(String(x.ten || x.tep)).toLowerCase().indexOf(nhom) >= 0; });
      if (!hop.length) hop = nh;
      idNhac = hop[Math.floor(Math.random() * hop.length)].id;
    }
    var bai = nh.filter(function (x) { return x.id === idNhac; })[0];
    if (bai) ra.push({ loai: "nhac", bd: 0, dai: tong, ten: "Nhạc nền", nd: bai.ten + " (nhỏ dần khi có giọng nói, mờ ở cuối)", id: bai.id, chon: true });
    if (tl.zoom !== false && ((kh.zoom || []).length || (kh.tu_khoa || []).length)) ra.push({ loai: "zoom", bd: (kh.zoom && kh.zoom[0] || { bd: 0 }).bd, dai: 0, ten: "Zoom nhấn", nd: (tl.zoom_kieu === "giat" ? "Zoom giật theo nhịp câu" : "Zoom mượt vào ra khi nói từ khoá, con số"), chon: true });
    if ((kh.tu_khoa || []).length) ra.push({ loai: "tu_khoa", bd: 0, dai: 0, ten: "Từ khoá", nd: "Tô màu trong phụ đề: " + kh.tu_khoa.slice(0, 10).join(", "), chon: true });
    ra.sort(function (a, b) { return a.bd - b.bd; });
    return ra;
  }
  function apYTuong(ds, kh, tl, mau) {
    var P = window.TISAPhongCach, tong = tongDai(), dem = { graphic: 0, broll: 0, sfx: 0, nhac: 0, zoom: 0 }, sfxs = [];
    boAi();
    var chon = function (loai) { return ds.filter(function (x) { return x.loai === loai && x.chon; }); };
    dem.sua = suaLoiNghe(kh.sua_chu || []);
    if (chon("tu_khoa").length) danhDauTuKhoa(kh.tu_khoa || []);
    var yG = viTriGraphic();
    if (chon("zoom").length) {
      var zk = tl.zoom_kieu || "tu_khoa", zds = (zk === "giat" || (kh.nhip || []).length) && kh.zoom && kh.zoom.length >= 2 ? kh.zoom : zoomTuDong(mau, kh.tu_khoa);
      if (zds.length < 2 && kh.zoom && kh.zoom.length) zds = kh.zoom;
      zds.forEach(function (z, i) { apZoom(z.bd, z.kt, z.muc || mau.zoom, zk === "giat" ? "" : (z.zm || (i % 2 ? "ra" : "muot"))); dem.zoom++; if (tl.sfx === "nhieu" && (zk === "giat" || z.zm === "ra")) sfxs.push({ t: Math.max(0, z.bd - 0.1), ten: "whoosh-soft.mp3" }); });
    }
    var N = window.TISAChuNeon, cnDs = (Array.isArray(tl.cn_ds) ? tl.cn_ds : []).filter(function (id) { return N && N.mau(id); }), cnI = 0;
    // Đa dạng: mỗi graphic một mẫu khác + một kiểu xuất hiện khác; xen chữ hiệu ứng vào các chỗ nhấn từ khoá
    var hetFull = -99, benI = 0, dd = tl.da_dang || "vua", daDung = {}, vaoTruoc = "", KV = (P && P.KIEU_VAO) || ["len"], demTk = 0, mauNha = (P && P.mauBo(tl.pc)) || {};
    var cnTron = N && dd !== "it" && !cnDs.length ? N.ds().filter(function (x) { return /neon|vang|bn_|nhan|sang/.test(x.nhom + " " + x.id); }).map(function (x) { return x.id; }) : [];
    if (cnTron.length < 6 && N && dd !== "it" && !cnDs.length) cnTron = N.ds().map(function (x) { return x.id; });
    chon("graphic").forEach(function (y, i) {
      var g = y.g;
      if (cnTron.length && /^(tu_khoa|canh_bao|the)$/.test(g.bo) && (++demTk) % (dd === "nhieu" ? 2 : 3) === 0) {
        var idc = cnTron[Math.floor(Math.random() * cnTron.length)], kc2 = N.khoiMoi(idc, "chu1", r3(g.bd), idMoi);
        if (kc2) {
          var tr2 = g.truong || {};
          N.dienChu(kc2, [tr2.nhan_manh || tr2.tieu_de || "", tr2.nhan_manh && tr2.tieu_de ? tr2.tieu_de : (tr2.phu || "")]);
          kc2.dai = r3(Math.max(1.2, Math.min(g.dai || 2.5, tong - g.bd))); kc2.y = yG.cn;
          if (tl.mau1 && !/^vang|^bn_/.test(idc)) kc2.cn.mau1 = tl.mau1;
          kc2.lan = lanTrong("chu", kc2.bd, kc2.dai); if (kc2.lan === "chu3") kc2.lan = "chu2";
          kc2.nguon = "ai"; S.da.khoi.push(kc2); dem.graphic++;
          var pr2 = N.mau(idc); if (tl.sfx !== "khong" && pr2) pr2.sfx.slice(0, tl.sfx === "it" ? 0 : 2).forEach(function (x) { sfxs.push({ t: Math.max(0, kc2.bd + x[1] - 0.02), ten: x[0] + ".mp3" }); });
          return;
        }
      }
      // mẫu nhân bản có chữ hiệu ứng: hook, từ khoá, cta dùng chữ hiệu ứng (đúng chất video mẫu) thay graphic thẻ
      if (cnDs.length && /^(hook|tu_khoa|cta|canh_bao)$/.test(g.bo)) {
        var id = g.bo === "cta" ? cnDs[cnDs.length - 1] : cnDs[(cnI++) % Math.max(1, cnDs.length - (cnDs.length > 2 ? 1 : 0))];
        var kc = N.khoiMoi(id, "chu1", r3(g.bd), idMoi);
        if (kc) {
          var tr = g.truong || {};
          N.dienChu(kc, [tr.tieu_de || tr.nhan_manh || "", tr.nhan_manh && tr.tieu_de ? tr.nhan_manh : (tr.phu || tr.nhan || "")]);
          kc.dai = r3(Math.max(1.2, Math.min(g.dai || 3, tong - g.bd)));
          if (tl.mau1 && !/^vang|^bn_/.test(id)) kc.cn.mau1 = tl.mau1;
          kc.y = yG.cn;
          kc.lan = lanTrong("chu", kc.bd, kc.dai); if (kc.lan === "chu3") kc.lan = "chu2";
          kc.nguon = "ai"; S.da.khoi.push(kc); dem.graphic++;
          var pr = N.mau(id);
          if (tl.sfx !== "khong" && pr) pr.sfx.forEach(function (x) { sfxs.push({ t: Math.max(0, kc.bd + x[1] - 0.02), ten: x[0] + ".mp3", giu: true }); });
          return;
        }
      }
      var cm = P && dd !== "it" && P.chonDaDang ? P.chonDaDang(tl.pc, g.bo, daDung, dd === "nhieu" || (g.bo !== "hook" && g.bo !== "cta" && Math.random() < 0.35)) : null;
      var m = cm ? cm.g : P && (P.timMau(tl.pc, g.bo) || (P.bo(tl.pc) || { mau_graphic: [] }).mau_graphic[0]); if (!m) return;
      var tc = { dai: r3(Math.max(1, Math.min(g.dai, tong - g.bd))), truong: g.truong || {}, chiTruong: true, mau1: tl.mau1, mau2: tl.mau2, mau_chu: tl.mau_chu, mau_nen: tl.mau_nen, font1: tl.font1 };
      if (cm && cm.muon) { tc.mau1 = tc.mau1 || mauNha.nhan; tc.mau2 = tc.mau2 || mauNha.nhan2; tc.mau_chu = tc.mau_chu || mauNha.chu; tc.mau_nen = tc.mau_nen || mauNha.nen; }
      var k = P.khoiMoi(cm ? cm.pc : tl.pc, m.ma, "chu1", r3(g.bd), idMoi, tc); if (!k) return;
      if (dd !== "it") { var kv = KV.filter(function (x) { return x !== vaoTruoc && (g.bo === "hook" || x !== "giat"); }); k.gr.vao = vaoTruoc = kv[Math.floor(Math.random() * kv.length)]; }
      k.gr.bo = g.bo; if (P.FULL_MD[g.bo] && m.bo === g.bo && m.full && tl.nen_ok !== false && k.bd - hetFull >= 12) { k.gr.full = true; hetFull = k.bd + k.dai; } else delete k.gr.full;
      if (k.gr.full) k.y = 0.5; else k.y = g.bo === "ten_nguoi" ? yG.ten : yG.gr;     // vùng trống quanh mặt, không đè phụ đề (V4.14)
      if (yG.ngang && !k.gr.full) { k.x = yG.x[(benI++) % yG.x.length]; k.rong = yG.rong; if (g.bo === "ten_nguoi") { k.x = yG.x[0]; k.y = 0.8; } }
      k.lan = lanTrong("chu", k.bd, k.dai); if (k.lan === "chu3") k.lan = "chu2";
      k.chu = P.tomTat(k); k.nguon = "ai"; S.da.khoi.push(k); dem.graphic++;
      if (tl.sfx === "vua" || tl.sfx === "nhieu" || (tl.sfx === "it" && (g.bo === "hook" || g.bo === "cta"))) {
        var gk = sfxGraphic(g.bo, m.ma, k.bd);
        if (tl.sfx === "it") gk = gk.slice(0, 1);
        if (gk.length) gk.forEach(function (x) { sfxs.push(x); });
        else sfxs.push({ t: Math.max(0, k.bd - 0.05), ten: (m.sfx || "pop") + ".mp3" });
      }
    });
    var p = Promise.resolve();
    chon("broll").forEach(function (y) { p = p.then(function () { return themBroll(y.b.id, y.b.bd, y.b.dai, true, "mo").then(function (k) { if (k) { k.nguon = "ai"; var bc = (tl.br_ai || {}).bo_cuc; if (bc && bc !== "day") k.bo_cuc = bc; S.da.khoi.push(k); dem.broll++; if (tl.sfx === "nhieu") sfxs.push({ t: Math.max(0, k.bd - 0.1), ten: "whoosh-fast.mp3" }); } }); }); });
    chon("nhac").forEach(function (y) { p = p.then(function () { return themNhacNen(y.id, true, 0.18).then(function (k) { if (k) { S.da.khoi = S.da.khoi.filter(function (x) { var mm = x.media && media(x.media); return !(x.nhac || (mm && mm.nhac)); }); k.nguon = "ai"; S.da.khoi.push(k); dem.nhac++; } }); }); });
    return p.then(function () {
      var ten = {}; ((S.sfx && S.sfx.ds) || []).forEach(function (x) { ten[x.ten] = 1; });
      var cuoiT = -9, lanTen = {};
      return sfxs.sort(function (a, b) { return a.t - b.t; }).filter(function (x) {
        var ma = x.kho || x.ten;
        if (!x.giu && (x.t - cuoiT < 1.2 || x.t - (lanTen[ma] == null ? -99 : lanTen[ma]) < 6)) return false;
        cuoiT = x.t; lanTen[ma] = x.t; return true;
      }).reduce(function (pp, x) {
        return pp.then(function () { if (x.kho) return themSfxKho(x.kho, "", x.t, x.am, true).then(function (k) { if (k) { k.nguon = "ai"; k.lan = lanTrong("am", k.bd, k.dai); S.da.khoi.push(k); dem.sfx++; } });
          if (S.sfx && !ten[x.ten]) x.ten = "pop.mp3"; return themSfx(x.ten, "", x.t, 0.5, true).then(function (k) { if (k) { k.nguon = "ai"; S.da.khoi.push(k); dem.sfx++; } }); });
      }, Promise.resolve());
    }).then(function () { return dem; });
  }
  function htmlYTuong(ds) {
    var BIEU = { graphic: "🎨", broll: "🎬", nhac: "🎵", zoom: "🔍", tu_khoa: "✏️" };
    return "<div class=\"tl-yt\"><h4>Bảng ý tưởng · bỏ tick mục không ưng rồi bấm Duyệt và dựng</h4><div class=\"tl-yt-ds\">" + ds.map(function (y, i) {
      return "<label><input type=\"checkbox\" data-yt=\"" + i + "\"" + (y.chon ? " checked" : "") + "><em>" + (y.dai ? gio(y.bd) : "") + "</em><b>" + (BIEU[y.loai] || "") + " " + esc(y.ten) + "</b><span>" + esc(y.nd) + "</span></label>";
    }).join("") + "</div></div>";
  }
  // ------------------------------------------------------------ V4.18: Studio Remotion trong AI tự edit (V4.20: ra từng lớp sửa được)
  // Chọn thẻ này ở mục ③ rồi bấm AI làm tự động: máy dựng bằng quy trình Remotion (AI đạo diễn bố cục người nói,
  // graphic động, phụ đề karaoke, nhạc nén theo giọng, ảnh bìa ở khung đầu), xong đưa video hoàn chỉnh vào dự án.
  var RM_PC = "studio-remotion";
  var RM_BUOC = ["Chuẩn bị", "Nghe lời", "AI lên kịch bản dựng", "Cắt khoảng lặng", "Đặt graphic & phụ đề", "Remotion dựng nền người nói", "Remotion dựng từng graphic", "Ảnh bìa", "Đóng gói lớp", "Đưa vào dự án"];
  function htmlTheRemotion(on) {
    return "<button class=\"tl-pc" + (on ? " on" : "") + "\" data-tl-pc=\"" + RM_PC + "\" title=\"Quy trình Remotion: AI đạo diễn bố cục người nói và graphic động, phụ đề karaoke, nhạc nén theo giọng, ảnh bìa ở khung đầu. Dựng ra video hoàn chỉnh rồi đưa vào dự án.\">" +
      "<b style=\"background:linear-gradient(135deg,#f3eefc 0 50%,#7c5cff 50% 78%,#ff7a1a 78%)\"></b><span>🎞 Studio Remotion</span><small>bìa khung đầu · video hoàn chỉnh</small></button>";
  }
  function htmlXemRemotion() {
    return "<div class=\"tv-goi-y\" style=\"line-height:1.6;max-width:760px\"><b>🎞 Studio Remotion</b><br>" +
      "Bấm <b>✨ AI làm tự động</b>: máy lấy video người nói dài nhất trên làn Video, khung hình đang chọn của dự án (" + esc(S.da.ti_le || "9:16") + ") và thông tin ở mục ② để AI lên kịch bản dựng. " +
      "AI chia đoạn, đổi bố cục người nói (toàn khung, lệch trái phải, khung nhỏ), đặt graphic động (tiêu đề, các bước, chip, nhãn, kêu gọi), phụ đề karaoke, hiệu ứng âm, cắt khoảng lặng, trộn nhạc nén theo giọng và làm <b>ảnh bìa ở khung đầu</b>. " +
      "Dựng xong, timeline được thay bằng các lớp sửa được: người nói + nền, mỗi graphic một khối trên làn Hình (kéo, phóng to thu nhỏ, xoá), phụ đề, nhạc, SFX, ảnh bìa (bấm Hoàn tác để quay lại). Video 1 phút thường mất 5 đến 8 phút.<br>" +
      "<small>Ở thẻ này máy dùng: mục ② (chủ đề, thương hiệu, CTA, từ khoá, mô tả) và nhạc nền ở mục ④. Các ô màu, font, phụ đề, B-roll, zoom chỉ dùng cho các bộ graphic khác.</small></div>";
  }
  function khungRemotion(jid) {
    var box = $("#tlBuoc"); if (!box) return null;
    if (box.dataset.rm !== jid) {
      box.dataset.rm = jid;
      box.innerHTML = "<div class=\"tv-buoc\">" + RM_BUOC.map(function (x, i) { return "<div data-rb=\"" + (i + 1) + "\"><i>○</i><span>" + x + "</span><small></small></div>"; }).join("") + "</div>" +
        "<div class=\"rm-thanh\" style=\"height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:10px;overflow:hidden\"><i style=\"display:block;height:100%;width:0;background:linear-gradient(90deg,#7c5cff,#ff7a1a);transition:width .6s\"></i></div><div class=\"rm-kq\"></div>";
      box.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    return box;
  }
  function buocRm(box, so, tt, ghi) {
    var e = box.querySelector("[data-rb='" + so + "']"); if (!e) return;
    e.className = tt; e.querySelector("i").textContent = tt === "xong" ? "✓" : tt === "loi" ? "!" : tt === "dang" ? "…" : "○"; if (ghi != null) e.querySelector("small").textContent = ghi;
  }
  function veRemotion(v) {
    var box = khungRemotion(v.id); if (!box) return;
    var b = +v.buoc || 0, tt = v.trang_thai, n = RM_BUOC.length - 1;
    for (var i = 1; i <= n; i++) {
      if (tt === "xong" || i < b) buocRm(box, i, "xong", "");
      else if (i === b) buocRm(box, i, tt === "loi" || tt === "huy" ? "loi" : "dang", tt === "loi" ? (v.loi || "lỗi") : tt === "huy" ? "đã huỷ" : String(v.buoc_ten || "").split(" · ").slice(1).join(" · "));
      else buocRm(box, i, "", "");
    }
    if (tt === "cho") buocRm(box, 1, "dang", "đang xếp hàng sau việc khác");
    var th = box.querySelector(".rm-thanh i"); if (th) th.style.width = (tt === "xong" ? 100 : Math.max(2, +v.phan_tram || 0)) + "%";
    var nut = $("#tlChay");
    if (nut && (tt === "cho" || tt === "dang")) {
      nut.disabled = true; nut.textContent = "Đang dựng kiểu Studio… " + (+v.phan_tram || 0) + "%";
      if (!$("#rmHuy")) { var h = document.createElement("button"); h.className = "tv-nut nhe"; h.id = "rmHuy"; h.textContent = "Huỷ dựng"; h.onclick = function () { if (confirm("Huỷ việc dựng kiểu Studio đang chạy?")) api("/remotion/" + v.id + "/huy", { body: {} }); }; nut.parentNode.insertBefore(h, nut); }
    }
  }
  function theoDoiRemotion(jid) {
    var vi = S.rmViec; if (!vi || vi.jid !== jid) return;
    if (vi.v) veRemotion(vi.v);
    if (vi.hen) return;          // đã có vòng theo dõi
    (function lap() {
      vi.hen = setTimeout(function () {
        vi.hen = 0;
        if (S.rmViec !== vi) return;
        api("/remotion/" + jid).then(function (r) {
          if (S.rmViec !== vi) return;
          if (!r.ok) { vi.loiMang = (vi.loiMang || 0) + 1; if (vi.loiMang < 20) { lap(); } return; }
          vi.loiMang = 0; vi.v = r.viec; veRemotion(r.viec);
          var tt = r.viec.trang_thai;
          if (tt === "xong") return vaoDuAnRemotion(vi);
          if (tt === "loi" || tt === "huy") return xongRemotion(vi, tt === "loi" ? (r.viec.loi || "Dựng kiểu Studio bị lỗi.") : "Đã huỷ.");
          lap();
        });
      }, 3000);
    })();
  }
  function xongRemotion(vi, loiMsg) {
    S.rmViec = null;
    var h = $("#rmHuy"); if (h) h.remove();
    var nut = $("#tlChay");
    if (nut && $("#tlBuoc") && $("#tlBuoc").dataset.rm === vi.jid) {
      nut.disabled = false; nut.textContent = loiMsg ? "Thử lại" : "▶ Xem kết quả";
      nut.onclick = loiMsg ? function () { chayRemotion(S.da.thiet_lap || docTL(), nut); } : function () { dongHop(); phat(); };
    }
    if (loiMsg) bao(loiMsg, true);
  }
  function vaoDuAnRemotion(vi) {
    var v = vi.v, kq = v.ket_qua || {};
    if (!S.da || S.da.id !== vi.da) { S.rmViec = null; bao("Video kiểu Studio đã dựng xong (dự án khác). Mở lại dự án đó để xem."); return; }
    var box = $("#tlBuoc"), dung = box && box.dataset.rm === vi.jid;
    if (dung) buocRm(box, RM_BUOC.length, "dang", "");
    api("/remotion/" + vi.jid + "/vao-du-an", { body: { da_id: vi.da } }).then(function (r) {
      if (!r.ok) { if (dung) buocRm(box, RM_BUOC.length, "loi", r.error || "lỗi"); return xongRemotion(vi, r.error || "Không đưa được video vào dự án."); }
      var dm = r.du_an || {};
      truocSua(anh());
      S.da.media = dm.media || S.da.media; S.da.khoi = dm.khoi || [];       // V4.20: từng lớp sửa được (nền, graphic, phụ đề, nhạc, SFX, bìa)
      if (dm.ti_le) S.da.ti_le = dm.ti_le;
      S.da.mat = null; S.da.ket = null; S.da.mau = null; S.da.dep = null;
      chuanHoa(S.da); S.chon = ""; S.t = 0;
      daDoi(); vuaKhung();
      if (dung) {
        buocRm(box, RM_BUOC.length, "xong", (kq.dai ? kq.dai + " giây" : "") + (kq.so_lop != null ? " · " + kq.so_lop + " graphic tách lớp" : ""));
        var tep = function (ten, tai) { return API + "/remotion/" + vi.jid + "/tep/" + encodeURIComponent(ten) + (tai ? "?tai=1" : ""); };
        var o = box.querySelector(".rm-kq");
        if (o) o.innerHTML = "<div style=\"display:flex;gap:14px;align-items:flex-start;margin-top:12px;flex-wrap:wrap\">" +
          (kq.bia ? "<img src=\"" + tep(kq.bia) + "\" alt=\"Ảnh bìa\" style=\"max-width:260px;max-height:200px;border-radius:8px;border:1px solid var(--vien)\">" : "") +
          "<div style=\"display:flex;flex-direction:column;gap:6px\"><b>Đã dựng xong và đưa vào timeline thành từng lớp.</b><small class=\"tv-goi-y\">Làn Hình: mỗi graphic một khối (bấm để kéo, phóng to thu nhỏ, xoá) và ảnh bìa ở đầu. Làn Chữ 3: phụ đề sửa được. Làn Âm thanh: SFX và nhạc nền. Xong bấm Xuất video. Không ưng: Hoàn tác.</small>" +
          "<div class=\"hang\" style=\"gap:6px;flex-wrap:wrap\">" + (kq.bia ? "<a class=\"tv-nut nho\" href=\"" + tep(kq.bia, 1) + "\">🖼 Tải ảnh bìa</a>" : "") + (kq.srt ? "<a class=\"tv-nut nho\" href=\"" + tep(kq.srt, 1) + "\">💬 Tải phụ đề .srt</a>" : "") + "</div></div></div>";
      }
      xongRemotion(vi, "");
      bao("Đã dựng kiểu Studio xong, video hoàn chỉnh đã vào timeline. Không ưng: Hoàn tác một lần.");
    });
  }
  function chayRemotion(tl, nut) {
    if (S.rmViec) { bao("Đang có một việc dựng kiểu Studio chạy, chờ xong đã.", true); return; }
    var vk = S.da.khoi.filter(function (x) { return x.lan === "video" && media(x.media) && media(x.media).loai === "video"; }).sort(function (a, b) { return b.dai - a.dai; })[0];
    if (!vk) { bao("Chưa có video người nói trên làn Video. Thêm video vào timeline trước.", true); return; }
    var m = media(vk.media);
    var NHAN = [["chu_de", "Chủ đề"], ["thuong_hieu", "Thương hiệu"], ["doi_tuong", "Người xem"], ["nguoi_noi", "Người nói"], ["vai_tro", "Vai trò người nói"], ["cta", "Kêu gọi hành động (đặt ở đoạn cuối)"], ["uu_dai", "Ưu đãi"], ["lien_he", "SĐT / link"], ["tu_khoa", "Từ khoá cần nhấn"], ["mo_ta", "Dặn thêm"]];
    var yc = NHAN.filter(function (x) { return String(tl[x[0]] || "").trim(); }).map(function (x) { return x[1] + ": " + String(tl[x[0]]).trim(); }).join("\n");
    var nhac = tl.nhac === "" ? "khong" : (!tl.nhac || tl.nhac === "tu_dong") ? "knowledge-flow.mp3" : tl.nhac;
    var khung = { "16:9": "ngang", "9:16": "doc" }[S.da.ti_le || "9:16"] || "tu-dong";
    nut.disabled = true; nut.textContent = "Đang gửi…";
    api("/remotion", { body: { da_id: S.da.id, mid: m.id, ten: S.da.ten || (m.ten || "video").replace(/\.[^.]+$/, ""), khung: khung, yeu_cau: yc, nhac: nhac, nhan_bia: tl.thuong_hieu || "" } }).then(function (r) {
      if (!r.ok) { nut.disabled = false; nut.textContent = "Thử lại"; bao(r.error || "Không bắt đầu được việc dựng kiểu Studio.", true); return; }
      S.rmViec = { jid: r.viec.id, da: S.da.id, v: r.viec, hen: 0 };
      if (vk.cat || vk.dai < (m.dai || 0) - 0.5) bao("Lưu ý: dựng kiểu Studio dùng nguyên video gốc, không theo đoạn đã cắt trên timeline.");
      theoDoiRemotion(r.viec.id);
    });
  }

  function chayTuDong(tl, nut, quayLai) {
    var bang = $("#hop .tl"); if (bang) bang.classList.add("dang-chay");
    var mau = MAU_EDIT[tl.mau] || MAU_EDIT.nang_dong; mau.id = tl.mau || "nang_dong"; S.mauEdit = mau.id;
    var BUOC = [["nghe", "Nghe lời nói"], ["cat", "Cắt khoảng lặng, tiếng đệm"], ["pd", "Làm phụ đề"], ["ai", "AI lên ý tưởng (graphic, B-roll, nhạc)"], ["duyet", "Bạn duyệt bảng ý tưởng"], ["ap", "Dựng lên timeline"]];
    $("#tlBuoc").innerHTML = "<div class=\"tv-buoc\">" + BUOC.map(function (x) { return "<div data-b=\"" + x[0] + "\"><i>○</i><span>" + x[1] + "</span><small></small></div>"; }).join("") + "</div>";
    $("#hop").scrollTop = 0;
    function buoc(id, tt, ghi) {
      var e = $("#tlBuoc").querySelector("[data-b='" + id + "']"); if (!e) return;
      e.className = tt; e.querySelector("i").textContent = tt === "xong" ? "✓" : tt === "loi" ? "!" : tt === "bo" ? "–" : "…"; if (ghi != null) e.querySelector("small").textContent = ghi;
    }
    nut.disabled = true; nut.textContent = "Đang làm…";
    if (!tl.cat) buoc("cat", "bo", "bỏ qua"); if (!tl.pd) buoc("pd", "bo", "bỏ qua");
    var chup = anh(), kh = null, kv = khoaViec($("#tlDong"), chup, function () { (quayLai || hopThietLap)(); });
    var p = (buoc("nghe", "dang"), ngheHet(function (st) { if (kv.con()) buoc("nghe", "dang", st); }).then(function () { kv.chac(); buoc("nghe", "xong", tuTrenTimeline().length + " từ"); }));
    if (tl.cat) p = p.then(function () { buoc("cat", "dang"); return timCat({ nguong: mau.lang, toi_thieu: mau.toi_thieu, chua: mau.chua, dem: true }); }).then(kv.chac).then(function (cuts) {
      var truoc = tongDai(); catKhoang(cuts); buoc("cat", "xong", cuts.length ? cuts.length + " chỗ, ngắn đi " + (truoc - tongDai()).toFixed(1) + " giây" : "không có chỗ đáng cắt");
    });
    if (tl.pd) p = p.then(function () {
      buoc("pd", "dang"); var kieuPd = tl.pd_kieu || mau.pd, n = taoPhuDe({ kieu: kieuPd, y: +tl.pd_y > 0 ? +tl.pd_y : 0.72 }); S.pdKieu = kieuPd;
      var pc = window.TISAPhongCach && window.TISAPhongCach.bo(tl.pc);
      if (tl.pd_mau && /^#[0-9a-f]{6}$/i.test(tl.pd_mau)) S.da.khoi.forEach(function (k) { if (k.pd) k.mau_nhan = tl.pd_mau; });
      if (tl.pd_mau_pc && pc) S.da.khoi.forEach(function (k) { if (k.pd) k.mau_nhan = tl.mau1 || (pc.phu_de && pc.phu_de.nhan) || pc.mau.nhan; });
      buoc("pd", "xong", n + " dòng");
    });
    p.then(function () {
      if (!S.ai) { buoc("ai", "bo", "máy chưa nối AI: dựng theo thiết lập"); return keHoachDuPhong(tl); }
      buoc("ai", "dang", "thường 1 đến 3 phút, đừng đóng trang");
      var mt = [tl.mo_ta, tl.chu_de && "Chủ đề: " + tl.chu_de].filter(Boolean).join(". ");
      return api("/du-an/" + S.da.id + "/ai-lam-giup", { body: { mau: mau.id, mo_ta: mt, loi: cauLoi(), tong: tongDai(), thiet_lap: tl } }).then(kv.chac).then(function (r) {
        if (!r.ok) { buoc("ai", "loi", (r.error || "AI lỗi") + ", dùng bản dựng theo thiết lập"); return keHoachDuPhong(tl); }
        var k2 = r.ke_hoach || {};
        if (tl.graphic !== false && (k2.graphic || []).length < 2) {     // AI gần như không đặt graphic: mới lấp bằng ý tưởng dựng từ lời nói
          var dp = keHoachDuPhong(tl), gs = (k2.graphic || []).slice(), nhip = { it: 9, vua: 5.5, day: 3.6 }[tl.mat_do] || 5.5;
          dp.graphic.forEach(function (g) {
            if ((g.bo === "hook" || g.bo === "cta") && gs.some(function (x) { return x.bo === g.bo; })) return;
            var gan = gs.some(function (x) { return g.bd < x.bd + x.dai + nhip - 2.5 && x.bd < g.bd + g.dai + nhip - 2.5; });
            if (!gan) gs.push(g);
          });
          k2.graphic = gs.sort(function (a, b) { return a.bd - b.bd; });
          if (!(k2.broll || []).length) k2.broll = dp.broll;
        }
        if (!(k2.broll || []).length && tl.broll) k2.broll = keHoachDuPhong(tl).broll;
        k2.tu_khoa = (k2.tu_khoa || []).concat(String(tl.tu_khoa || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean));
        buoc("ai", "xong", ((k2.nhip || []).length ? k2.nhip.length + " nhịp ý, " : "") + ((k2.graphic || []).length) + " graphic" + (k2.da_soat ? ", đã qua tổng biên tập soát" : "")); return k2;
      });
    }).then(kv.chac).then(function (k3) {
      kh = k3 || {}; S.hopKhoa = "Bảng ý tưởng đang chờ bạn. Bấm \"Duyệt và dựng\" để dựng, hoặc bấm Dừng để bỏ.";
      var ds = yTuong(kh, tl);
      buoc("duyet", "dang", ds.length + " ý tưởng");
      $("#tlBuoc").insertAdjacentHTML("beforeend", htmlYTuong(ds) + (kh.ghi_chu ? "<p class=\"tl-ghi\"><b>Ghi chú:</b> " + esc(kh.ghi_chu) + "</p>" : ""));
      $("#tlBuoc").querySelector(".tl-yt").scrollIntoView({ block: "nearest", behavior: "smooth" });
      $("#tlBuoc").onchange = function (e) { var c = e.target.closest("[data-yt]"); if (c) ds[+c.dataset.yt].chon = c.checked; };
      nut.disabled = false; nut.textContent = "✓ Duyệt và dựng";
      return new Promise(function (ok) { nut.onclick = function () { ok(ds); }; });
    }).then(function (ds) {
      kv.chac(); S.hopKhoa = "Đang dựng lên timeline, chờ một chút."; nut.disabled = true; nut.textContent = "Đang dựng…"; buoc("duyet", "xong"); buoc("ap", "dang");
      return (S.da.mat ? Promise.resolve() : timMat(true).catch(function () {})).then(function () { kv.chac(); return apYTuong(ds, kh, tl, mau); });
    }).then(kv.chac).then(function (d) {
      kv.xong();
      var nm = tranhMatTatCa(true); if (nm) d.tranh = nm;
      if (!S.da.mat) $("#tlBuoc").insertAdjacentHTML("beforeend", "<p class=\"tl-ghi\"><b>Lưu ý:</b> máy chưa tìm được vùng mặt (chưa cài bộ nhận diện khuôn mặt hoặc video không rõ mặt), chữ và graphic được đặt theo vị trí người nói ở giữa khung. Bấm ⚙ Cài đặt → Nhận diện khuôn mặt rồi dựng lại để AI né mặt chính xác.</p>");
      buoc("ap", "xong", [d.sua ? "sửa " + d.sua + " chỗ phụ đề nghe sai" : "", d.graphic ? d.graphic + " graphic" : "", d.broll ? d.broll + " B-roll" : "", d.nhac ? "nhạc nền" : "", d.sfx ? d.sfx + " hiệu ứng âm" : "", d.zoom ? d.zoom + " zoom" : "", d.tranh ? d.tranh + " chữ dời khỏi mặt" : ""].filter(Boolean).join(", ") || "xong");
      truocSua(chup); chuanHoa(S.da); S.chon = ""; S.t = 0; S.pc = tl.pc; if (tl.ket != null) apKet(tl.ket, true);
      if (tl.chuyen !== "khong") {
        if ((!tl.chuyen || tl.chuyen === "tu_dong") && (kh.nhip || []).length >= 2) apChuyenTheoNhip(kh.nhip, tl.da_dang || "vua");
        else apChuyenTuDong(tl.chuyen && tl.chuyen !== "tu_dong" ? tl.chuyen : ({ nhieu: "nhieu", it: "it" }[tl.da_dang] || "vua"));
      }
      if (tl.mau_tu_dong) mauTuDong(true);
      daDoi(); vuaKhung();
      nut.disabled = false; nut.textContent = "▶ Xem kết quả"; nut.onclick = function () { dongHop(); S.t = 0; phat(); };
      if (bang && bang.classList.contains("gon")) { bang.classList.add("da-xong"); bang.querySelector("h3").textContent = "✓ Video đã dựng xong"; }
      if (S.gon) $("#tlBuoc").insertAdjacentHTML("afterbegin", "<p class=\"x-xong\">✓ Dựng xong rồi. Bấm <b>Xem kết quả</b>. Chỗ nào chưa ưng thì bấm <b>Góp ý để AI sửa</b>, ưng rồi thì bấm <b>Xuất video</b>.</p>");
      var ng = document.createElement("button"); ng.className = "tv-nut"; ng.textContent = "💬 Góp ý để AI sửa"; ng.onclick = function () { dongHop(); hopGopY(); }; nut.parentNode.insertBefore(ng, nut);
      bao("Đã dựng xong. Bấm từng graphic để sửa chữ, màu. Không ưng: Hoàn tác một lần.");
      if (tl.hook_dau) {
        var nh = document.createElement("button"); nh.className = "tv-nut"; nh.textContent = "🪝 Đang tìm hook…"; nh.disabled = true;
        nut.parentNode.insertBefore(nh, nut);
        var loiH = cauLoi(), gh = giuDuAn(), banH = S.ban;
        api("/du-an/" + gh.id + "/hook", { body: { loi: loiH, tong: tongDai(), chu_de: tl.chu_de || "" } }).then(function (r) {
          if (!gh.con()) return;
          if (S.ban !== banH) { nh.textContent = "🪝 Tối ưu hook"; nh.disabled = false; nh.onclick = function () { dongHop(); hopHook(); }; return; }      // đã sửa video trong lúc chờ: mốc giây cũ không còn đúng
          var h0 = r.ok && r.hook && r.hook.filter(function (h) { return h.bd >= 4; })[0];      // hook nằm sẵn ở đầu thì không chép lặp lên đầu nữa
          if (h0) { apHook(h0, false); buoc("ap", "xong", "đã đưa hook \"" + h0.tieu_de + "\" lên đầu"); nh.textContent = "🪝 Chọn hook khác"; }
          else nh.textContent = "🪝 Tối ưu hook";
          nh.disabled = false; nh.onclick = function () { dongHop(); hopHook(); };
        });
      }
      if (tl.br_ai_bat) {
        var nb = document.createElement("button"); nb.className = "tv-nut ai"; nb.textContent = "🎬 Bước tiếp: B-roll AI theo kịch bản";
        nb.onclick = function () { S.brCfg = brCfg(tl.br_ai); S.brCanh = []; S.brSo = (tl.br_ai || {}).so || 5; S.brChuDe = tl.chu_de || ""; dongHop(); hopBrollAi({ tuDong: true }); };
        nut.parentNode.insertBefore(nb, nut);
      }
    }).catch(function (e) {
      if (!kv.con()) return;
      if (!kv.da) { kv.xong(); apAnh(chup); }
      nut.disabled = false; nut.textContent = "Thử lại"; nut.onclick = function () { chayTuDong(quayLai ? tl : docTL(), nut, quayLai); };
      if (e && e.r && e.r.chua_co_bo_nghe) { $("#tlBuoc").innerHTML = htmlCaiNghe(e.r); ganCaiNghe(function () { $("#tlBuoc").innerHTML = "<p style=\"margin-top:10px;color:var(--la)\">Đã có bộ nghe. Bấm AI làm tự động.</p>"; }); return; }
      $("#tlBuoc").insertAdjacentHTML("beforeend", "<div class=\"loi\" style=\"margin-top:10px\">" + esc((e && e.message) || e) + "</div>");
    });
  }

  // ------------------------------------------------------------ V4.12: Nhân bản mẫu edit từ video
  // Dán link (Facebook, TikTok, YouTube…) hoặc tải video có phong cách ưng ý → máy đo nhịp cắt, rút khung hình, đo màu,
  // AI xem ảnh đọc phong cách → đóng gói thành mẫu dùng lâu dài (cũng hiện trong "Mẫu đã lưu" của Thiết lập).
  var NHOM_CN_TEN = { neon: "Neon rực rỡ", bds_neon: "Neon bất động sản", phoi: "Phối chữ kiểu CapCut", vang: "Vàng sang trọng", viet_tay: "Viết tay + chữ đậm", nhan: "Nhãn & nút", so: "Số liệu nổi bật", tre: "Gradient trẻ trung" };
  function anhNb(m, ten) { return "/tisa-video/nhan-ban/" + m.id + "/" + (ten || m.anh || "bang.jpg"); }
  function htmlMauNb(m) {
    var P = window.TISAPhongCach, pc = P && P.bo(m.tl && m.tl.pc), lv = LOAI_VIDEO.filter(function (x) { return m.tl && x.id === m.tl.loai_video; })[0];
    var me = MAU_EDIT[m.tl && m.tl.mau], pd = KIEU_PD[m.phu_de && m.phu_de.kieu];
    var h = "<div class=\"nb-kq\"><img class=\"nb-bang\" src=\"" + anhNb(m) + "\" alt=\"\"><div class=\"nb-tt\">";
    h += "<div class=\"nb-ten\"><b>" + esc(m.ten) + "</b>" + (m.ai ? "<span class=\"nb-the ai\">AI đã xem</span>" : "<span class=\"nb-the\">Máy đo</span>") + "</div>";
    if (m.mo_ta) h += "<p class=\"nb-mo\">" + esc(m.mo_ta) + "</p>";
    h += "<div class=\"nb-mau\">" + ["nen", "nhan", "nhan2", "chu"].map(function (k) { return "<i style=\"background:" + esc(m.mau[k]) + "\" title=\"" + k + " " + esc(m.mau[k]) + "\"></i>"; }).join("") + "</div>";
    h += "<dl class=\"nb-so\"><div><dt>Nhịp cắt</dt><dd>" + m.nhip.so_canh + " cảnh · " + m.nhip.giay_canh + " giây/cảnh</dd></div>" +
      "<div><dt>Nhịp edit</dt><dd>" + esc(me ? me.ten : "") + "</dd></div>" +
      "<div><dt>Loại video</dt><dd>" + esc(lv ? lv.ten : "") + "</dd></div>" +
      "<div><dt>Bộ graphic gần nhất</dt><dd>" + esc(pc ? pc.ten.replace(/^TISA\s+/, "") : "") + "</dd></div>" +
      "<div><dt>Phụ đề</dt><dd>" + esc(pd ? pd.ten : "Theo nhịp edit") + " · " + ({ 0.2: "phía trên", 0.5: "giữa", 0.72: "phía dưới" }[m.phu_de.vi_tri] || "") + "</dd></div>" +
      "<div><dt>Chữ hiệu ứng</dt><dd>" + esc(NHOM_CN_TEN[m.chu_hieu_ung] || m.chu_hieu_ung) + "</dd></div></dl>";
    if ((m.tl.cn_ds || []).length && window.TISAChuNeon) h += "<div class=\"nb-cn\">" + m.tl.cn_ds.map(function (id) { return "<canvas width=\"240\" height=\"170\" data-cn-xem=\"" + esc(id) + "\"></canvas>"; }).join("") + "</div>";
    if ((m.quy_tac || []).length) h += "<ul class=\"nb-quy\">" + m.quy_tac.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    if (m.ai_ghi) h += "<p class=\"nb-ghi\">" + esc(m.ai_ghi) + "</p>";
    h += "<div class=\"hang\"><button class=\"tv-nut nho nguy\" data-nb-xoa=\"" + m.id + "\">Xoá mẫu</button><span class=\"gian\"></span><button class=\"tv-nut chinh\" data-nb-dung=\"" + m.id + "\">✨ Dùng mẫu này để AI edit video</button></div>";
    return h + "</div></div>";
  }
  function hopNhanBan(chonId) {
    S.hopTen = "nhan_ban";
    if (!S.da) return;
    var ds = [], chon = null, dangViec = null;
    moHop("<div class=\"nb\"><div class=\"tl-dau\"><h3>🧬 Nhân bản mẫu edit từ video</h3><p>Dán link video có phong cách edit bạn thích (Facebook, TikTok, YouTube, Instagram) hoặc tải video lên. " +
      "AI xem video, đọc nhịp cắt, phụ đề, chữ hiệu ứng, màu sắc, rồi đóng gói thành <b>một mẫu dùng lâu dài</b>. Lần sau chỉ cần chọn mẫu, bấm AI làm tự động là video của bạn được edit theo đúng phong cách đó.</p></div>" +
      "<div class=\"nb-vao\"><input type=\"url\" id=\"nbLink\" placeholder=\"Dán link video, VD: https://www.facebook.com/reel/…\" autocomplete=\"off\"><button class=\"tv-nut chinh\" id=\"nbPhanTich\">🔍 Phân tích</button>" +
      "<span class=\"nb-hoac\">hoặc</span><button class=\"tv-nut nhe\" id=\"nbTai\">⬆ Tải video lên</button><input type=\"file\" id=\"nbTep\" accept=\"video/*\" hidden></div>" +
      "<div id=\"nbTien\"></div><div id=\"nbKq\"></div><div class=\"tv-nhom\" style=\"margin-top:14px\">Mẫu đã nhân bản</div><div id=\"nbDs\" class=\"nb-ds\"><p class=\"tv-goi-y\">Đang tải…</p></div>" +
      "<div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"nbDong\">Đóng</button></div></div>");
    $("#hop").classList.add("rong");
    var dongCu = S.hop; S.hop = function () { $("#hop").classList.remove("rong"); dangViec = null; if (dongCu) dongCu(); };
    function veDs() {
      $("#nbDs").innerHTML = ds.length ? ds.map(function (m) {
        return "<button class=\"nb-mot" + (chon && chon.id === m.id ? " on" : "") + "\" data-nb=\"" + m.id + "\"><img src=\"" + anhNb(m, "k" + Math.min(5, m.khung.length) + ".jpg") + "\" alt=\"\" loading=\"lazy\"><span>" + esc(m.ten) + "</span>" +
          "<em>" + ["nhan", "nhan2"].map(function (k) { return "<i style=\"background:" + esc(m.mau[k]) + "\"></i>"; }).join("") + esc(NHOM_CN_TEN[m.chu_hieu_ung] || "") + "</em></button>";
      }).join("") : "<p class=\"tv-goi-y\">Chưa có mẫu nào. Dán link video đầu tiên ở trên.</p>";
    }
    function xem(m) {
      chon = m; veDs(); $("#nbKq").innerHTML = m ? htmlMauNb(m) : "";
      if (m && window.TISAChuNeon) window.TISAChuNeon.veXem($("#nbKq"));
    }
    function taiDs() { return api("/nhan-ban").then(function (r) { if (!r.ok) return; ds = r.ds || []; veDs(); if (chonId) { xem(ds.filter(function (x) { return x.id === chonId; })[0] || null); chonId = ""; } if (!r.xem_anh) $("#nbTien").innerHTML = "<p class=\"nb-ghi\">Máy chưa kết nối bộ não xem được ảnh: mẫu sẽ dựa trên số đo nhịp cắt và màu. Kết nối Claude hoặc ChatGPT để AI đọc phong cách chính xác hơn.</p>"; }); }
    function theoDoi(job) {
      dangViec = job;
      var buoc = function (st, loi) { $("#nbTien").innerHTML = "<div class=\"nb-tien" + (loi ? " loi" : "") + "\">" + (loi ? "⚠ " : "<i class=\"nb-xoay\"></i>") + esc(st) + "</div>"; };
      buoc("Đang bắt đầu…");
      (function hoi() {
        if (dangViec !== job) return;
        api("/nhan-ban/viec/" + job).then(function (r) {
          if (dangViec !== job) return;
          if (!r.ok) { buoc(r.error || "Lỗi", true); nut(false); return; }
          if (r.trang_thai === "dang_chay") { buoc(r.buoc); setTimeout(hoi, 1500); return; }
          nut(false);
          if (r.trang_thai === "loi") { buoc(r.loi || "Không phân tích được video này.", true); return; }
          $("#nbTien").innerHTML = "<div class=\"nb-tien xong\">✓ Đã đóng gói thành mẫu \"" + esc(r.mau.ten) + "\". Mẫu cũng có trong Thiết lập › Mẫu đã lưu.</div>";
          if (S.kho) taiKho();
          taiDs().then(function () { xem(ds.filter(function (x) { return x.id === r.mau.id; })[0] || r.mau); });
        });
      })();
    }
    function nut(dang) { var b = $("#nbPhanTich"); if (b) { b.disabled = dang; b.textContent = dang ? "Đang phân tích…" : "🔍 Phân tích"; } var t = $("#nbTai"); if (t) t.disabled = dang; }
    $("#nbPhanTich").onclick = function () {
      var url = $("#nbLink").value.trim();
      if (!/^https?:\/\//.test(url)) { $("#nbLink").focus(); return bao("Dán link video bắt đầu bằng https://", true); }
      nut(true);
      api("/nhan-ban/link", { body: { url: url } }).then(function (r) { if (!r.ok) { nut(false); return $("#nbTien").innerHTML = "<div class=\"nb-tien loi\">⚠ " + esc(r.error || "Lỗi") + "</div>"; } theoDoi(r.viec); });
    };
    $("#nbLink").onkeydown = function (e) { if (e.key === "Enter") $("#nbPhanTich").click(); };
    $("#nbTai").onclick = function () { $("#nbTep").click(); };
    $("#nbTep").onchange = function () {
      var f = this.files[0]; this.value = ""; if (!f) return;
      nut(true);
      var fd = new FormData(); fd.append("tep", f, f.name);
      var xhr = new XMLHttpRequest(); xhr.open("POST", API + "/nhan-ban/tai-len");
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) $("#nbTien").innerHTML = "<div class=\"nb-tien\"><i class=\"nb-xoay\"></i>Đang tải video lên " + Math.round(e.loaded / e.total * 100) + "%</div>"; };
      xhr.onload = function () { var r = {}; try { r = JSON.parse(xhr.responseText); } catch (e) { r = { error: "Máy chủ trả lỗi " + xhr.status }; } if (!r.ok) { nut(false); $("#nbTien").innerHTML = "<div class=\"nb-tien loi\">⚠ " + esc(r.error || "Lỗi") + "</div>"; return; } theoDoi(r.viec); };
      xhr.onerror = function () { nut(false); $("#nbTien").innerHTML = "<div class=\"nb-tien loi\">⚠ Mất kết nối khi tải lên.</div>"; };
      xhr.send(fd);
    };
    $("#nbDong").onclick = dongHop;
    $("#hop").onclick = function (e) {
      var b = e.target.closest("[data-nb]"); if (b) { xem(ds.filter(function (x) { return x.id === b.dataset.nb; })[0] || null); return; }
      var x = e.target.closest("[data-nb-xoa]");
      if (x && confirm("Xoá mẫu nhân bản này?")) { api("/nhan-ban/" + x.dataset.nbXoa + "/xoa", { body: {} }).then(function () { xem(null); taiDs(); if (S.kho) taiKho(); }); return; }
      var d = e.target.closest("[data-nb-dung]");
      if (d) { var m = ds.filter(function (y) { return y.id === d.dataset.nbDung; })[0]; if (!m) return; dungMauNb(m); }
    };
    taiDs();
  }
  // Áp mẫu vào Thiết lập của video này (giữ phần thông tin người dùng đã điền) rồi mở Thiết lập để bấm AI làm tự động
  function dungMauNb(m) {
    var cu = tlHienTai(), giu = {};
    ["chu_de", "thuong_hieu", "doi_tuong", "nguoi_noi", "vai_tro", "cta", "uu_dai", "lien_he", "tu_khoa"].forEach(function (k) { if (cu[k]) giu[k] = cu[k]; });
    S.da.thiet_lap = Object.assign({}, TL_MD, m.tl, giu, { mau_nb_ten: m.ten });
    if (cu.mo_ta && cu.mo_ta.indexOf("Edit theo mẫu") !== 0) S.da.thiet_lap.mo_ta = cu.mo_ta + "\n" + (m.tl.mo_ta || "");
    if (m.tl.pc) S.pc = m.tl.pc;
    daDoi(); dongHop(); if (S.gon) hopGon(); else hopThietLap();
    bao("Đã áp mẫu \"" + m.ten + "\". Điền chủ đề rồi bấm " + (S.gon ? "Bắt đầu." : "✨ AI làm tự động."));
  }

  // ------------------------------------------------------------ hộp thoại
  // ------------------------------------------------------------ B-roll AI: AI đọc lời thoại, SnapGen tạo cảnh minh hoạ
  // ---- Cài đặt B-roll AI dùng chung (hộp B-roll AI + Thiết lập AI tự edit): phong cách, kiểu tạo, ảnh tham chiếu
  var BR_LOAI = [["anh", "🖼", "Ảnh AI", "Rẻ, nhanh (~3 credit). Trang tự thêm chuyển động nhẹ."],
    ["video", "🎥", "Video Veo 3.1 Lite", "8 giây, có tiếng. Có ảnh tham chiếu: tạo khung đầu giữ đúng nhân vật rồi mới chuyển động."],
    ["omni", "🧑", "Video Omni nhân vật", "Đưa thẳng nhân vật, sản phẩm vào cảnh, 3 đến 15 giây (3 credit/giây tới 10 giây, từ giây 11 là 6)."],
    ["gpt", "🎨", "Ảnh ChatGPT", "OpenAI gpt-image-1: chữ trong ảnh đẹp, giữ nhân vật/sản phẩm theo ảnh tham chiếu. Tính phí theo tài khoản OpenAI."],
    ["mang", "🌐", "Ảnh trên mạng", "Miễn phí: tìm ảnh bản quyền mở (Openverse) hợp câu thoại, bạn chọn ảnh ưng ý. Tự ghi tác giả, giấy phép."]];
  function brCfg(nguon) {
    var c = Object.assign({ pc: "dien_anh", loai: "video", tc: [], so: 5, bo_cuc: "tron_phai" }, nguon || {});
    c.tc = (c.tc || []).slice(); return c;
  }
  function brTT() {
    if (S.brTT) return Promise.resolve(S.brTT);
    return api("/broll-ai").then(function (r) { S.brTT = r.ok ? r : { co_khoa: false, phong_cach: [], tham_chieu: [], loai_tc: {} }; return S.brTT; });
  }
  function brUocTinh(ds) {
    var n = 0, veo = 0, gpt = 0;
    ds = ds.filter(function (c) { if (c.loai === "gpt") gpt++; return c.loai !== "gpt" && c.loai !== "mang" && c.loai !== "kho"; });
    if (!ds.length) return gpt ? gpt + " ảnh ChatGPT (tính theo tài khoản OpenAI)" : "Không tốn credit SnapGen";
    ds.forEach(function (c) {
      if (c.loai === "omni") { var g = Math.max(3, Math.min(15, Math.round(c.dai || 5))); n += g <= 10 ? 3 * g : 30 + 6 * (g - 10); }
      else if (c.loai === "video") { veo++; if ((c.tc || []).length) n += 3; }
      else n += 3;
    });
    return "Ước tính ~" + n + " credit SnapGen" + (veo ? " + " + veo + " video Veo" : "") + (gpt ? " + " + gpt + " ảnh ChatGPT" : "");
  }
  function htmlBrCaiDat(cfg, tt) {
    tt = tt || {}; var pcs = tt.phong_cach || [], tcs = tt.tham_chieu || [], LT = tt.loai_tc || { nhan_vat: "Nhân vật", san_pham: "Sản phẩm", nen: "Bối cảnh", phong_cach: "Ảnh mẫu phong cách" };
    var h = "<div class=\"brc\"><div class=\"brc-muc\"><b>Phong cách B-roll</b><div class=\"brc-pc\">" + (pcs.length ? pcs.map(function (p) {
      return "<button type=\"button\" data-brpc=\"" + p.id + "\" class=\"" + (cfg.pc === p.id ? "on" : "") + "\" title=\"" + esc(p.mo) + "\">" + esc(p.ten) + "</button>";
    }).join("") : "<small class=\"br-phu\">Đang tải…</small>") + "</div></div>";
    h += "<div class=\"brc-muc\"><b>Kiểu tạo mặc định</b><div class=\"brc-loai\">" + BR_LOAI.map(function (x) {
      return "<button type=\"button\" data-brloai=\"" + x[0] + "\" class=\"" + (cfg.loai === x[0] ? "on" : "") + "\"><i>" + x[1] + "</i><span><b>" + x[2] + "</b><small>" + x[3] + "</small></span></button>";
    }).join("") + "</div></div>";
    h += "<div class=\"brc-muc\"><b>Bố cục khi B-roll hiện <small class=\"br-phu\">người nói vẫn hiện trong khung nhỏ, người xem vừa thấy B-roll vừa thấy người nói</small></b><div class=\"brc-bc\">" + BO_CUC.map(function (b) {
      return "<button type=\"button\" data-brbc=\"" + (b[0] || "day") + "\" class=\"" + ((cfg.bo_cuc || "day") === (b[0] || "day") ? "on" : "") + "\" title=\"" + esc(b[2]) + "\"><i class=\"bc bc-" + (b[0] || "day") + "\"><b></b></i><span>" + esc(b[1]) + "</span></button>";
    }).join("") + "</div></div>";
    h += "<div class=\"brc-muc\"><b>Ảnh tham chiếu <small class=\"br-phu\">để B-roll có đúng người, đúng sản phẩm, đúng nơi chốn. Bấm ảnh để bật/tắt.</small></b><div class=\"brc-tc\">" +
      Object.keys(LT).map(function (lo) {
        var ds = tcs.filter(function (x) { return x.loai === lo; });
        return "<div class=\"brc-tc-nhom\"><div class=\"brc-tc-ten\">" + esc(LT[lo]) + "</div><div class=\"brc-tc-ds\">" + ds.map(function (x) {
          var on = cfg.tc.indexOf(x.id) >= 0;
          return "<div class=\"brc-tc-o" + (on ? " on" : "") + "\" data-brtc=\"" + x.id + "\" title=\"" + esc(x.ten + (x.mo_ta ? "\n" + x.mo_ta : "")) + "\"><img src=\"/tisa-video/tham-chieu/" + esc(x.tep) + "\" alt=\"\" loading=\"lazy\"><em>" + (on ? "✓" : "") + "</em><button type=\"button\" data-brtc-xoa=\"" + x.id + "\" title=\"Xoá ảnh này\">×</button></div>";
        }).join("") + "<button type=\"button\" class=\"brc-tc-them\" data-brtc-them=\"" + lo + "\" title=\"Tải ảnh " + esc(LT[lo].toLowerCase()) + "\">＋</button></div></div>";
      }).join("") + "</div><input type=\"file\" accept=\"image/*\" hidden data-brtc-tep></div>";
    h += "<label class=\"brc-dunglai\"><input type=\"checkbox\" data-brdl" + (cfg.dung_lai !== false ? " checked" : "") + "> <b>♻️ Ưu tiên dùng lại B-roll có sẵn trong kho</b><small>AI tìm B-roll đã tạo trước đây hợp với câu thoại (dựa vào ghi chú, thẻ), dùng lại thay vì tạo mới để đỡ tốn credit.</small></label></div>";
    return h;
  }
  function ganBrCaiDat(root, cfg, veLai) {
    var tep = root.querySelector("[data-brtc-tep]"), loaiTai = "";
    root.addEventListener("click", function (e) {
      var x = e.target.closest("[data-brtc-xoa]");
      if (x) { e.stopPropagation(); if (!confirm("Xoá ảnh tham chiếu này?")) return; var id = x.dataset.brtcXoa;
        api("/broll-ai/tham-chieu/" + id, { body: { xoa: true } }).then(function () { S.brTT.tham_chieu = S.brTT.tham_chieu.filter(function (y) { return y.id !== id; }); cfg.tc = cfg.tc.filter(function (y) { return y !== id; }); veLai(); }); return; }
      var b = e.target.closest("[data-brpc],[data-brloai],[data-brtc],[data-brtc-them],[data-brbc]"); if (!b || !root.contains(b)) return;
      if (b.dataset.brbc) cfg.bo_cuc = b.dataset.brbc;
      else if (b.dataset.brpc) cfg.pc = b.dataset.brpc;
      else if (b.dataset.brloai) cfg.loai = b.dataset.brloai;
      else if (b.dataset.brtc) { var i = cfg.tc.indexOf(b.dataset.brtc); if (i >= 0) cfg.tc.splice(i, 1); else cfg.tc.push(b.dataset.brtc); }
      else if (b.dataset.brtcThem) { loaiTai = b.dataset.brtcThem; tep.click(); return; }
      veLai();
    });
    var dl = root.querySelector("[data-brdl]"); if (dl) dl.onchange = function () { cfg.dung_lai = dl.checked; };
    tep.onchange = function () {
      var f = tep.files && tep.files[0]; tep.value = ""; if (!f) return;
      var fd = new FormData(); fd.append("tep", f, f.name); fd.append("loai", loaiTai); fd.append("ten", f.name.replace(/\.[^.]+$/, "").slice(0, 60));
      var nut = root.querySelector("[data-brtc-them='" + loaiTai + "']"); if (nut) { nut.disabled = true; nut.innerHTML = "<span class=\"ng-quay\"></span>"; }
      bao(S.brTT && S.brTT.xem_anh ? "Đang tải ảnh, AI đang xem để mô tả…" : "Đang tải ảnh tham chiếu…");
      fetch("/tisa-video/api/broll-ai/tham-chieu", { method: "POST", body: fd, credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) return bao(r.error || "Không tải được ảnh", true);
        S.brTT.tham_chieu = [r.muc].concat(S.brTT.tham_chieu || []); cfg.tc.push(r.muc.id);
        bao("Đã thêm ảnh tham chiếu" + (r.muc.mo_ta ? ": " + r.muc.mo_ta.slice(0, 80) : "") + "."); veLai();
      }).catch(function () { bao("Không tải được ảnh, thử lại.", true); veLai(); });
    };
  }
  function hopBrollAi(tuy) {
    S.hopTen = "broll";
    if (!S.da) return;
    tuy = tuy || {};
    var canh = S.brCanh || [], tt = S.brTT || null, dangTao = false, g = giuDuAn();
    var cfg = S.brCfg || brCfg((S.da.thiet_lap || {}).br_ai); S.brCfg = cfg;
    function tenTc(id) { var x = ((tt && tt.tham_chieu) || []).filter(function (y) { return y.id === id; })[0]; return x; }
    function ngan(t) { return gio(t).replace(/\.\d$/, ""); }
    function ve() {
      var chon = canh.filter(function (c) { return c.chon !== false; });
      var soKho = chon.filter(function (c) { return c.loai === "kho"; }).length, soAnh = chon.filter(function (c) { return c.loai === "anh" || c.loai === "gpt" || c.loai === "mang"; }).length, soVid = chon.length - soAnh - soKho;
      var dau = "<div class=\"br-dau\"><div><h3>🎬 Tạo B-roll bằng AI</h3><p>AI đọc lời thoại của video, chọn câu nên minh hoạ và viết mô tả cảnh. Bạn duyệt, rồi SnapGen tạo ảnh hoặc video và TISA Agent chèn vào làn B-roll đúng câu đó.</p></div>" +
        "<div class=\"br-credit\">" + (!tt ? "<span class=\"ng-quay\"></span>" : !tt.co_khoa ? "<b class=\"do\">Chưa nối SnapGen</b>" : tt.loi_khoa ? "<b class=\"do\" title=\"" + esc(tt.loi_khoa) + "\">Khoá lỗi</b>" : "<small>SnapGen</small><b>" + (tt.credit != null ? tt.credit + " credit" : "đã nối") + "</b>") + "</div></div>";
      var canhBao = tt && !tt.co_khoa ? "<div class=\"br-bao\">Chưa có khoá SnapGen. Vào <b>TISA Agent › Kết nối › snapgen</b>, dán API key (lấy ở snapgen.ai), rồi mở lại hộp này. Bạn vẫn có thể để AI đề xuất cảnh, hoặc <b>tự tải B-roll lên</b> ở thẻ Tư liệu.</div>"
        : tt && tt.loi_khoa ? "<div class=\"br-bao\">" + esc(tt.loi_khoa) + "</div>" : "";
      var buoc0 = "<details class=\"br-buoc br-cai\"" + (canh.length ? "" : " open") + "><summary><i>1</i><b>Phong cách, kiểu tạo, nhân vật và sản phẩm</b><small class=\"br-phu\">" +
        esc(((tt && tt.phong_cach) || []).filter(function (p) { return p.id === cfg.pc; }).map(function (p) { return p.ten; })[0] || "") + " · " + esc((BR_LOAI.filter(function (x) { return x[0] === cfg.loai; })[0] || [])[2] || "") +
        (cfg.tc.length ? " · " + cfg.tc.length + " ảnh tham chiếu" : "") + "</small></summary><div id=\"brCai\">" + htmlBrCaiDat(cfg, tt) + "</div></details>";
      var buoc1 = "<div class=\"br-buoc\"><i>2</i><div class=\"br-b1\"><b>AI đọc lời thoại, đề xuất cảnh</b><div class=\"br-hang\">" +
        "<input class=\"br-chude\" id=\"brChuDe\" placeholder=\"Chủ đề video (giúp AI chọn cảnh đúng), ví dụ: căn hộ cao cấp ven sông\" value=\"" + esc(S.brChuDe || ((S.da.thiet_lap || {}).chu_de) || "") + "\">" +
        "<select id=\"brSo\">" + [3, 4, 5, 6, 8, 10].map(function (n) { return "<option value=\"" + n + "\"" + (n === (S.brSo || cfg.so || 5) ? " selected" : "") + ">" + n + " cảnh</option>"; }).join("") + "</select>" +
        "<button class=\"tv-nut chinh\" id=\"brGoiY\">✨ " + (canh.length ? "Đề xuất lại" : "AI đề xuất cảnh") + "</button></div><div id=\"brTT1\"></div></div></div>";
      var ds = canh.map(function (c, i) {
        var o = c.tt || {};
        var trang = o.trang_thai === "xong" ? "<span class=\"br-ok\">✓ Đã chèn</span>" : o.trang_thai === "loi" ? "<span class=\"br-loi\" title=\"" + esc(o.loi || "") + "\">Lỗi: " + esc((o.loi || "").slice(0, 70)) + "</span>"
          : o.trang_thai === "dang" ? "<span class=\"br-dang\"><span class=\"ng-quay\"></span>" + esc(o.buoc || "Đang tạo") + "</span>" : o.trang_thai === "cho" ? "<span class=\"br-dang\">Chờ lượt…</span>" : "";
        return "<div class=\"br-canh" + (c.chon === false ? " tat" : "") + "\" data-i=\"" + i + "\">" +
          "<label class=\"br-chk\"><input type=\"checkbox\" data-br=\"chon\"" + (c.chon !== false ? " checked" : "") + (dangTao ? " disabled" : "") + "></label>" +
          "<div class=\"br-giua\"><div class=\"br-moc\"><button class=\"br-gio\" data-br=\"tua\" title=\"Tua tới đây\">▶ " + ngan(c.bd) + "–" + ngan(c.bd + c.dai) + "</button><input class=\"br-ten\" data-br=\"ten\" value=\"" + esc(c.ten || "") + "\">" + trang + "</div>" +
          (c.cau ? "<q>" + esc(c.cau) + "</q>" : "") +
          "<textarea data-br=\"prompt\" rows=\"2\" placeholder=\"Mô tả cảnh (tiếng Anh cho kết quả tốt nhất)\">" + esc(c.prompt || "") + "</textarea>" +
          (cfg.tc.length ? "<div class=\"br-tc\"><small>Dùng ảnh:</small>" + cfg.tc.map(function (id) { var x = tenTc(id); if (!x) return "";
            var on = (c.tc || []).indexOf(id) >= 0; return "<button data-br=\"tc\" data-id=\"" + id + "\" class=\"" + (on ? "on" : "") + "\" title=\"" + esc(x.ten) + "\"><img src=\"/tisa-video/tham-chieu/" + esc(x.tep) + "\" alt=\"\"></button>"; }).join("") + "</div>" : "") +
          (c.loai === "mang" ? "<div class=\"br-mang\"><div class=\"br-hang\"><input data-br=\"mq\" value=\"" + esc(c.mq != null ? c.mq : ((c.the || []).join(" ") || c.ten || "")) + "\" placeholder=\"Từ khoá tìm ảnh (tiếng Anh ra nhiều ảnh hơn)\"><button class=\"tv-nut nho\" data-br=\"mtim\">🔎 Tìm ảnh</button></div>" +
            (c.mkq ? (c.mkq.length ? "<div class=\"br-mang-luoi\">" + c.mkq.map(function (x, j) { return "<button data-br=\"mchon\" data-j=\"" + j + "\" class=\"" + (c.mchon === j ? "on" : "") + "\" title=\"" + esc(x.ten + " · " + x.tac_gia + " · " + x.quyen) + "\"><img src=\"" + esc(x.nho) + "\" loading=\"lazy\" alt=\"\" referrerpolicy=\"no-referrer\"><em>" + esc(x.quyen) + "</em></button>"; }).join("") + "</div>" : "<small class=\"br-phu\">Không thấy ảnh, thử từ khoá khác (tiếng Anh).</small>") : "") + "</div>" : "") +
          ((c.kho || []).length ? "<div class=\"br-kho\"><small>♻️ Kho đã có, dùng lại không tốn credit:</small>" + c.kho.map(function (x) {
            var nho = x.anh_nho ? khoUrl("broll", x.anh_nho) : (x.loai === "anh" ? khoUrl("broll", x.tep) : "");
            return "<button data-br=\"kho\" data-id=\"" + x.id + "\" class=\"" + (c.loai === "kho" && c.kho_id === x.id ? "on" : "") + "\" title=\"" + esc(x.ten + (x.ghi_chu ? "\n" + x.ghi_chu : "")) + "\"><i style=\"" + (nho ? "background-image:url('" + nho + "')" : "") + "\">" + (nho ? "" : "🎬") + "</i><span>" + esc(x.ten.replace(/^AI /, "")) + "</span></button>";
          }).join("") + "</div>" : "") + "</div>" +
          "<div class=\"br-loai\">" + BR_LOAI.map(function (x) { return "<button data-br=\"" + x[0] + "\"" + (c.loai === x[0] ? " class=\"on\"" : "") + " title=\"" + esc(x[3]) + "\">" + x[1] + " " + esc(x[2].replace(/^Video /, "").replace(" 3.1 Fast", "")) + "</button>"; }).join("") +
          "<button data-br=\"xoa\" class=\"x\" title=\"Bỏ cảnh này\">✕</button></div></div>";
      }).join("");
      var buoc2 = "<div class=\"br-buoc\"><i>3</i><div style=\"flex:1;min-width:0\"><b>Duyệt cảnh</b> <small class=\"br-phu\">Sửa mô tả, chọn kiểu tạo, ảnh tham chiếu cho từng cảnh, bỏ chọn cảnh không cần.</small>" +
        (canh.length ? "<div class=\"br-ds\">" + ds + "</div>" : "<p class=\"br-trong\">Chưa có cảnh. Bấm <b>AI đề xuất cảnh</b> ở trên, hoặc tự thêm một cảnh tại kim.</p>") +
        "<button class=\"tv-nut nho\" id=\"brThem\"" + (dangTao ? " disabled" : "") + ">＋ Thêm cảnh tại kim (" + ngan(S.t) + ")</button></div></div>";
      var chuNut = chon.length ? "🎬 " + (soKho === chon.length ? "Chèn " + soKho + " B-roll từ kho" : "Tạo " + (chon.length - soKho) + " B-roll" + (soVid ? " (" + soAnh + " ảnh, " + soVid + " video)" : "") + (soKho ? " + dùng lại " + soKho : "")) : "Chọn cảnh để tạo";
      var moi = chon.filter(function (c) { return c.loai !== "kho" && c.loai !== "mang" && c.loai !== "gpt"; });
      moHop("<div class=\"br\">" + dau + canhBao + buoc0 + buoc1 + buoc2 +
        "<div class=\"br-chan\"><small>" + (moi.length ? esc(brUocTinh(moi)) + " · " : soKho ? "Không tốn credit · " : "") + "Tạo xong tự lưu vào Kho tư liệu kèm ghi chú để lần sau dùng lại.</small>" +
        "<button class=\"tv-nut nhe\" id=\"brDong\">" + (dangTao ? "Chạy nền, đóng" : "Đóng") + "</button><button class=\"tv-nut chinh\" id=\"brTao\"" + (!chon.length || dangTao || (moi.length && !(tt && tt.co_khoa && !tt.loi_khoa)) ? " disabled" : "") + ">" + (dangTao ? "Đang tạo…" : chuNut) + "</button></div></div>");
      gan();
    }
    function luuO() {
      var c = $("#brChuDe"); if (c) S.brChuDe = c.value;
      var n = $("#brSo"); if (n) S.brSo = +n.value;
      $("#hop").querySelectorAll(".br-canh").forEach(function (e) {
        var c = canh[+e.dataset.i]; if (!c) return;
        c.prompt = e.querySelector("[data-br=prompt]").value; c.ten = e.querySelector("[data-br=ten]").value;
      });
      S.brCanh = canh;
    }
    function gan() {
      var cai = $("#brCai"); if (cai) ganBrCaiDat(cai, cfg, function () { luuO(); var mo = cai.closest("details").open; ve(); var d = $("#hop .br-cai"); if (d) d.open = mo; });
      $("#brDong").onclick = function () { luuO(); dongHop(); };
      $("#brThem").onclick = function () { luuO(); canh.push({ id: Math.random().toString(16).slice(2, 8), bd: r3(S.t), dai: 4, ten: "Cảnh mới", prompt: "", the: [], loai: cfg.loai, tc: cfg.tc.slice() }); ve(); };
      $("#brGoiY").onclick = goiY;
      $("#brTao").onclick = tao;
      $("#hop").querySelectorAll(".br-canh").forEach(function (e) {
        var c = canh[+e.dataset.i];
        e.addEventListener("click", function (ev) {
          var b = ev.target.closest("[data-br]"); if (!b) return;
          var a = b.dataset.br;
          if (a === "tua") { tua(c.bd); return; }
          if (dangTao) return;
          if (a === "anh" || a === "video" || a === "omni" || a === "gpt" || a === "mang") { luuO(); c.loai = a; ve(); }
          else if (a === "mtim") { luuO(); var q = e.querySelector("[data-br=mq]").value; c.mq = q; b.disabled = true; b.textContent = "Đang tìm…";
            api("/broll-ai/tim-anh", { body: { q: q, ti_le: S.da.ti_le || "9:16" } }).then(function (r) { c.mkq = r.ok ? r.anh : []; if (!r.ok) bao(r.error || "Không tìm được ảnh", true); delete c.mchon; ve(); }); }
          else if (a === "mchon") { luuO(); c.mchon = +b.dataset.j; ve(); }
          else if (a === "kho") { luuO(); if (c.loai === "kho" && c.kho_id === b.dataset.id) { c.loai = cfg.loai; delete c.kho_id; } else { c.loai = "kho"; c.kho_id = b.dataset.id; } ve(); }
          else if (a === "tc") { luuO(); c.tc = c.tc || []; var j = c.tc.indexOf(b.dataset.id); if (j >= 0) c.tc.splice(j, 1); else c.tc.push(b.dataset.id); ve(); }
          else if (a === "xoa") { luuO(); canh.splice(+e.dataset.i, 1); ve(); }
        });
        e.querySelector("[data-br=chon]").onchange = function () { luuO(); c.chon = this.checked; ve(); };
      });
    }
    function goiY() {
      luuO();
      var nut = $("#brGoiY"), tt1 = $("#brTT1");
      var ma = S.hopSo; nut.disabled = true;
      function bao1(s) { tt1.innerHTML = "<div class=\"cc-dang\"><span class=\"ng-quay\"></span>" + esc(s) + "</div>"; }
      var co = cauLoi().length ? Promise.resolve() : (bao1("Đang nghe lời nói của video…"), ngheHet(function (st) { bao1("Nghe lời nói: " + st); }));
      co.then(function () {
        var loi = cauLoi(); if (!loi.length) throw new Error("Không nghe được lời nói trong video.");
        bao1("AI đang đọc " + loi.length + " câu thoại và chọn cảnh…");
        return api("/du-an/" + S.da.id + "/broll-ai/goi-y", { body: { loi: loi, tong: tongDai(), so: S.brSo || cfg.so || 5, chu_de: S.brChuDe || "", phong_cach: cfg.pc, tc: cfg.tc } });
      }).then(function (r) {
        if (ma !== S.hopSo) return;
        if (!r.ok) throw new Error(r.error || "AI chưa đề xuất được.");
        canh = r.canh.map(function (c) { c.loai = cfg.loai; if (cfg.dung_lai !== false && c.kho && c.kho[0] && c.kho[0].diem >= 3) { c.loai = "kho"; c.kho_id = c.kho[0].id; } c.tc = (c.tc || []).filter(function (id) { return cfg.tc.indexOf(id) >= 0; }); return c; }); S.brCanh = canh; ve();
      }).catch(function (e) { if (ma !== S.hopSo) return; nut.disabled = false; tt1.innerHTML = "<div class=\"loi\">" + esc(e.message || String(e)) + "</div>"; });
    }
    function tao() {
      luuO();
      var dungLai = canh.filter(function (c) { return c.chon !== false && c.loai === "kho" && c.kho_id; });
      if (dungLai.length) {
        dungLai.reduce(function (p, c) { return p.then(function () { return themBroll(c.kho_id, c.bd, c.dai, true, "mo"); }).then(function (kb) { c.tt = { trang_thai: "xong" }; if (kb && cfg.bo_cuc && cfg.bo_cuc !== "day") { kb.bo_cuc = cfg.bo_cuc; daDoi(); } }); }, taiKho(true))
          .then(function () { bao("Đã chèn " + dungLai.length + " B-roll có sẵn trong kho (không tốn credit)."); if ($("#hop .br")) { luuO(); ve(); } });
      }
      var mang = canh.filter(function (c) { return c.chon !== false && c.loai === "mang" && c.mkq && c.mchon != null && !(c.tt && c.tt.trang_thai === "xong"); });
      if (mang.length) {
        mang.forEach(function (c) { c.tt = { trang_thai: "dang", buoc: "Đang tải ảnh" }; }); ve();
        mang.reduce(function (p, c) { var x = c.mkq[c.mchon]; return p.then(function () {
          return api("/broll-ai/lay-anh", { body: { url: x.url, ten: x.ten, tac_gia: x.tac_gia, quyen: x.quyen, nguon: x.nguon, cau: c.cau || "", ghi_chu: c.ten || "", the: c.the || [] } }).then(function (r) {
            if (!r.ok) { c.tt = { trang_thai: "loi", loi: r.error }; return; }
            return taiKho(true).then(function () { return themBroll(r.muc.id, c.bd, c.dai, true, "mo"); }).then(function (kb) { c.tt = { trang_thai: "xong" }; if (kb && cfg.bo_cuc && cfg.bo_cuc !== "day") { kb.bo_cuc = cfg.bo_cuc; daDoi(); } });
          }); }); }, Promise.resolve()).then(function () { if ($("#hop .br")) { luuO(); ve(); } bao("Đã chèn ảnh từ mạng (đã ghi tác giả, giấy phép trong ghi chú kho)."); });
      }
      var chon = canh.filter(function (c) { return c.chon !== false && c.loai !== "kho" && c.loai !== "mang" && (c.prompt || "").trim() && !(c.tt && c.tt.trang_thai === "xong"); });
      if (!chon.length) { if (!dungLai.length && !mang.length) bao(canh.some(function (c) { return c.loai === "mang"; }) ? "Cảnh ảnh mạng: bấm Tìm ảnh rồi chọn một ảnh." : "Cảnh đã chọn chưa có mô tả.", true); return; }
      if (chon.some(function (c) { return c.loai === "gpt"; }) && tt && !tt.co_openai) { bao("Chưa có khoá OpenAI cho ảnh ChatGPT. Vào TISA Agent › Models, dán OpenAI API key.", true); return; }
      var soVid = chon.filter(function (c) { return c.loai === "video" || c.loai === "omni"; }).length;
      if (!confirm("Tạo " + chon.length + " B-roll bằng AI" + (soVid ? " (" + soVid + " video)" : "") + ".\n" + brUocTinh(chon) + ".\nViệc này dùng credit/phí thật của tài khoản SnapGen hoặc OpenAI. Tiếp tục?")) return;
      dangTao = true; chon.forEach(function (c) { c.tt = { trang_thai: "cho" }; }); ve();
      api("/broll-ai/tao", { body: { ti_le: S.da.ti_le || "9:16", phong_cach: cfg.pc, du_an: S.da.ten || "", canh: chon.map(function (c) { return { id: c.id, ten: c.ten, prompt: c.prompt, chuyen_dong: c.chuyen_dong || "", the: c.the, loai: c.loai, dai: c.dai, tc: c.tc || [], cau: c.cau || "", ghi_chu: c.ghi_chu || c.ten }; }) } }).then(function (r) {
        if (!r.ok) { dangTao = false; chon.forEach(function (c) { c.tt = { trang_thai: "loi", loi: r.error }; }); return ve(); }
        var hut = 0;
        (function cho() {
          setTimeout(function () {
            api("/broll-ai/viec/" + r.viec).then(function (v) {
              if (!v.ok) { if (v.mat && (hut = (hut || 0) + 1) < 10) return cho(); dangTao = false; if ($("#hop .br") && g.con()) ve(); return bao("Mất dấu việc tạo B-roll. Ảnh, video đã tạo nằm trong Kho tư liệu.", true); }
              hut = 0;
              var hua = Promise.resolve();
              chon.forEach(function (c) {
                var o = v.canh[c.id]; if (!o) return;
                var cu = c.tt || {}; c.tt = o;
                if (o.trang_thai === "xong" && o.muc && cu.trang_thai !== "xong") {
                  hua = hua.then(function () { return taiKho(true); }).then(function () { if (!g.con()) return null; return themBroll(o.muc.id, c.bd, c.dai, false, "mo"); }).then(function (kb) { if (kb && cfg.bo_cuc && cfg.bo_cuc !== "day") { kb.bo_cuc = cfg.bo_cuc; daDoi(); } });
                }
              });
              hua.then(function () {
                if (!v.xong) { if (g.con() && $("#hop .br")) { luuO(); ve(); } return cho(); }
                dangTao = false; if (!g.con()) { bao("B-roll AI đã tạo xong, nằm trong Kho tư liệu. Mở lại dự án cũ rồi kéo vào làn B-roll."); taiKho(true); return; }
                if ($("#hop .br")) { luuO(); ve(); }
                var ok = chon.filter(function (c) { return c.tt && c.tt.trang_thai === "xong"; }).length;
                bao(ok ? "Đã tạo và chèn " + ok + " B-roll vào timeline." : "Chưa tạo được B-roll nào.", !ok);
                taiKho(true);
              });
            });
          }, 3500);
        })();
      });
    }
    ve();
    S.brTT = null;
    brTT().then(function (r) { tt = r; if ($("#hop .br")) { luuO(); ve(); if (tuy.tuDong && !canh.length && $("#brGoiY")) goiY(); } });
  }

  // ------------------------------------------------------------ Tối ưu hook mở đầu
  // AI đọc lời thoại, chọn đoạn gây tò mò nhất; "Đưa lên đầu" chép đoạn đó (kèm phụ đề) ra trước video, đẩy phần còn lại lùi,
  // thêm graphic tiêu đề hook ở nửa dưới khung (không che mặt) kèm tiếng hiệu ứng.
  function hookGraphic(h, bd, dai) {
    var P = window.TISAPhongCach; if (!P) return null;
    var tl = S.da.thiet_lap || {}, pc = (tl.pc !== RM_PC && tl.pc) || S.pc || (P.ds()[0] || {}).id; if (!pc) return null;
    var m = P.timMau(pc, "hook") || (P.bo(pc) || { mau_graphic: [] }).mau_graphic[0]; if (!m) return null;
    var tc = { dai: r3(Math.max(1.5, Math.min(dai || 3, 4))), chiTruong: true, truong: { tieu_de: h.tieu_de || "", nhan_manh: h.nhan_manh || "" }, mau1: tl.mau1, mau2: tl.mau2, mau_chu: tl.mau_chu, mau_nen: tl.mau_nen, font1: tl.font1 };
    var k = P.khoiMoi(pc, m.ma, "chu1", r3(bd || 0), idMoi, tc); if (!k) return null;
    var vt = viTriGraphic(); k.gr.bo = "hook"; delete k.gr.full; k.y = vt.gr; if (vt.ngang) { k.x = vt.x[0]; k.rong = vt.rong; } k.chu = P.tomTat(k); k.nguon = "hook";
    k.lan = lanTrong("chu", k.bd, k.dai); if (k.lan === "chu3") k.lan = "chu2";
    tranhMat(k);
    return { k: k, ma: m.ma };
  }
  function apHook(h, chiTieuDe) {
    var D = r3(h.kt - h.bd); if (!(D > 0.3)) return;
    truocSua();
    // bỏ graphic hook cũ ở đầu video (AI tự edit đã thêm) để không chồng hai tiêu đề
    S.da.khoi = S.da.khoi.filter(function (k) { return !(k.gr && k.gr.bo === "hook" && k.bd < 3) && !(LOAI[k.lan] === "am" && k.nguon === "ai" && k.bd < 2.5 && !(media(k.media) || {}).nhac); });
    if (!chiTieuDe) {
      var moi = [];
      S.da.khoi.forEach(function (k) {
        var a = Math.max(h.bd, k.bd), b = Math.min(h.kt, k.bd + k.dai);
        if (k.lan === "video" && b - a > 0.05) { var n = JSON.parse(JSON.stringify(k)); n.id = idMoi(); n.cat = r3((k.cat || 0) + (a - k.bd) * (k.toc || 1)); n.bd = r3(a - h.bd); n.dai = r3(b - a); n.hook = 1; moi.push(n); }
        else if (k.pd && k.bd >= h.bd - 0.05 && k.bd < h.kt - 0.1) { var p = JSON.parse(JSON.stringify(k)); p.id = idMoi(); p.bd = r3(k.bd - h.bd); p.dai = r3(Math.min(k.dai, h.kt - k.bd)); moi.push(p); }
      });
      S.da.khoi.forEach(function (k) {
        var m = k.media && media(k.media);
        if (LOAI[k.lan] === "am" && m && m.nhac && k.bd < 0.05) { k.dai = r3(Math.min(k.dai + D, daiToiDa(k))); return; }   // nhạc nền chạy luôn từ giây 0
        k.bd = r3(k.bd + D);
      });
      S.da.khoi = moi.concat(S.da.khoi);
    }
    var g = hookGraphic(h, 0, chiTieuDe ? 3.2 : D);
    if (g) S.da.khoi.push(g.k);
    chuanHoa(S.da); S.chon = g ? g.k.id : ""; S.t = 0; daDoi(); vuaKhung();
    if (g) themSfxGraphic(g.k);
    bao(chiTieuDe ? "Đã thêm tiêu đề hook ở đầu video." : "Đã đưa đoạn hook " + D.toFixed(1) + " giây lên đầu video, phần sau lùi lại. Không ưng: Hoàn tác.");
  }
  function hopHook(tuy) {
    S.hopTen = "hook";
    if (!S.da) return;
    tuy = tuy || {};
    var ds = [], chuDe = (S.da.thiet_lap || {}).chu_de || "";
    function ve(tt) {
      moHop("<div class=\"hk-dau\"><h3>🪝 Tối ưu hook mở đầu</h3><p>3 giây đầu quyết định người xem có ở lại. AI đọc lời thoại, chọn đoạn gây tò mò nhất trong video (kết quả bất ngờ, con số, nỗi đau, câu hỏi) để đưa lên đầu, kèm tiêu đề hook trên màn hình.</p></div>" +
        "<div class=\"br-hang\"><input class=\"br-chude\" id=\"hkChuDe\" placeholder=\"Chủ đề video (không bắt buộc)\" value=\"" + esc(chuDe) + "\"><button class=\"tv-nut chinh\" id=\"hkTim\">✨ " + (ds.length ? "Tìm lại" : "AI tìm hook") + "</button></div>" +
        "<div id=\"hkTT\">" + (tt || "") + "</div><div class=\"hk-ds\">" + ds.map(function (h, i) {
          return "<div class=\"hk-mot\" data-i=\"" + i + "\"><div class=\"hk-diem\"><b>" + Math.round(h.diem) + "</b><small>/10</small></div><div class=\"hk-giua\">" +
            "<input class=\"hk-td\" data-hk=\"td\" value=\"" + esc(h.tieu_de) + "\" title=\"Tiêu đề hook trên màn hình, sửa được\">" +
            "<q>" + esc(h.cau) + "</q><small>" + gio(h.bd) + " → " + gio(h.kt) + " · " + (h.kt - h.bd).toFixed(1) + " giây · " + esc(h.ly_do) + "</small></div>" +
            "<div class=\"hk-nut\"><button class=\"tv-nut nho\" data-hk=\"xem\">▶ Nghe thử</button><button class=\"tv-nut nho chinh\" data-hk=\"dua\">⬆ Đưa lên đầu</button><button class=\"tv-nut nho nhe\" data-hk=\"td_chi\" title=\"Giữ nguyên video, chỉ thêm tiêu đề này ở 3 giây đầu\">Chỉ thêm tiêu đề</button></div></div>";
        }).join("") + "</div><div class=\"hang\"><span class=\"gian\" style=\"color:var(--mo);font-size:12px\">Mẹo: hook hay nhất thường là câu kết quả hoặc con số nằm giữa video.</span><button class=\"tv-nut nhe\" id=\"hkDong\">Đóng</button></div>");
      $("#hkDong").onclick = dongHop;
      $("#hkTim").onclick = tim;
      $("#hop").querySelectorAll(".hk-mot").forEach(function (el) {
        var h = ds[+el.dataset.i];
        el.querySelector("[data-hk=td]").oninput = function () { h.tieu_de = this.value; };
        el.querySelector("[data-hk=xem]").onclick = function () { dungPhat(); tua(h.bd); phat(); clearTimeout(S.hkHen); S.hkHen = setTimeout(dungPhat, (h.kt - h.bd) * 1000 + 150); };
        el.querySelector("[data-hk=dua]").onclick = function () { dongHop(); apHook(h, false); };
        el.querySelector("[data-hk=td_chi]").onclick = function () { dongHop(); apHook(h, true); };
      });
    }
    function tim() {
      chuDe = ($("#hkChuDe") || {}).value || chuDe;
      var nut = $("#hkTim"), ma = S.hopSo; nut.disabled = true;
      function tt(s) { var e = $("#hkTT"); if (e) e.innerHTML = "<p class=\"hk-cho\"><span class=\"ng-quay\"></span>" + esc(s) + "</p>"; }
      tt("Đang nghe lời nói…");
      return ngheHet(tt).then(function () {
        if (ma !== S.hopSo) return null;
        var loi = cauLoi(); if (!loi.length) throw new Error("Chưa nghe được lời nói trong video.");
        tt("AI đang đọc " + loi.length + " câu, chọn đoạn hay nhất…");
        return api("/du-an/" + S.da.id + "/hook", { body: { loi: loi, tong: tongDai(), chu_de: chuDe } });
      }).then(function (r) {
        if (ma !== S.hopSo) return;
        if (!r.ok) throw new Error(r.error || "AI chưa chọn được hook.");
        ds = r.hook || []; ve();
        if (tuy.tuDong && ds[0]) { tuy.tuDong = false; dongHop(); apHook(ds[0], false); }
      }).catch(function (e) {
        if (ma !== S.hopSo) return;
        if (e && e.r && e.r.chua_co_bo_nghe) { $("#hkTT").innerHTML = htmlCaiNghe(e.r); ganCaiNghe(tim); nut.disabled = false; return; }
        $("#hkTT").innerHTML = "<div class=\"loi\">" + esc((e && e.message) || e) + "</div>"; nut.disabled = false;
      });
    }
    ve(); if (tuy.tuDong || !ds.length) tim();
  }

  // ------------------------------------------------------------ Cắt buổi Zoom / livestream dài thành nhiều video ngắn
  // 1) chọn hoặc tải video buổi dài  2) nghe lời nói + AI tách từng chủ đề  3) duyệt, rồi mỗi đoạn thành một dự án riêng:
  // câu hook đưa lên đầu, tiêu đề hook, tiêu đề cố định, phụ đề khớp từng từ. Mở từng dự án để AI tự edit thêm nếu muốn.
  var ZOOM_DAI = [["30-60", 30, 60, "30 đến 60 giây"], ["45-90", 45, 90, "45 đến 90 giây"], ["60-120", 60, 120, "1 đến 2 phút"], ["90-180", 90, 180, "1,5 đến 3 phút"]];
  function dungDoanZoom(m, v, cfg) {
    var cu = S.da, tmp = { id: cu.id, ten: v.tieu_de, media: [m], khoi: [], ti_le: cfg.ti_le, mat: null,
      thiet_lap: JSON.parse(JSON.stringify(cu.thiet_lap || {})) };
    if (cfg.pc) tmp.thiet_lap.pc = cfg.pc;
    var t = 0, hk = cfg.hook && v.hook_bd != null ? r3(v.hook_kt - v.hook_bd) : 0;
    S.da = tmp;
    try {
      if (hk) { var a = khoiMedia(m, "video", 0); a.cat = v.hook_bd; a.dai = hk; a.hook = 1; tmp.khoi.push(a); t = hk; }
      var b = khoiMedia(m, "video", t); b.cat = v.bd; b.dai = r3(v.kt - v.bd); tmp.khoi.push(b);
      if (cfg.pd) taoPhuDe({ kieu: cfg.pd, y: cfg.ti_le === "16:9" ? 0.82 : 0.7 });
      if (cfg.td_hook) { var g = hookGraphic({ tieu_de: v.hook_tieu_de || v.tieu_de, nhan_manh: v.nhan_manh }, 0, hk || 3.2); if (g) tmp.khoi.push(g.k); }
      if (cfg.td_tren) {
        var k = khoiChu("nhan_kem", "chu1", r3(hk || 0)); k.chu = v.tieu_de; k.dai = r3(tongDai() - (hk || 0)); k.co = 50; k.y = cfg.ti_le === "16:9" ? 0.09 : 0.11; k.rong = 0.88; k.hieu_ung = "bat_len";
        tmp.khoi.push(k);
      }
      chuanHoa(tmp);
    } finally { S.da = cu; }
    return { ten: v.tieu_de, du_an: { khoi: tmp.khoi, ti_le: tmp.ti_le, thiet_lap: tmp.thiet_lap } };
  }
  function hopCatZoom() {
    S.hopTen = "zoom";
    if (!S.da) return;
    var kho = S.zooms || (S.zooms = {}), Z = kho[S.da.id] || (kho[S.da.id] = { cfg: { dai: "45-90", ti_le: "9:16", pd: (S.da.thiet_lap || {}).pd_kieu || "vang_noi", hook: true, td_hook: true, td_tren: true, pc: (S.da.thiet_lap || {}).pc || "" }, ds: [], mid: "", chuDe: "" });
    var cfg = Z.cfg, dangChay = false, P = window.TISAPhongCach;
    function vids() { return (S.da.media || []).filter(function (m) { return m.loai === "video" && m.co_am !== false; }).sort(function (a, b) { return (b.dai || 0) - (a.dai || 0); }); }
    if (!Z.mid || !media(Z.mid)) Z.mid = (vids()[0] || {}).id || "";
    function gioDai(s) { s = Math.round(s || 0); var h = Math.floor(s / 3600), p = Math.floor(s % 3600 / 60), g = s % 60; return (h ? h + ":" + ("0" + p).slice(-2) : p) + ":" + ("0" + g).slice(-2); }
    function chon(id, ds, gt) { return "<select data-zc=\"" + id + "\">" + ds.map(function (x) { return "<option value=\"" + x[0] + "\"" + (x[0] === gt ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select>"; }
    function ve(tt) {
      var vs = vids(), chonDs = Z.ds.filter(function (v) { return v.chon !== false; });
      var h = "<div class=\"zc-dau\"><div><h3>✂️ Cắt buổi Zoom thành video ngắn</h3><p>Đưa buổi Zoom, livestream, hội thảo 1 đến 4 tiếng vào. AI nghe toàn bộ, tách từng chủ đề nhỏ thành video ngắn trọn ý: câu hook đưa lên đầu, tiêu đề, phụ đề khớp từng từ. Mỗi video thành một dự án riêng để bạn chỉnh tiếp.</p></div></div>";
      h += "<div class=\"zc-buoc\"><i>1</i><div class=\"zc-than\"><b>Video buổi Zoom</b><div class=\"zc-vids\">" + (vs.length ? vs.map(function (m) {
        return "<label class=\"zc-vid" + (m.id === Z.mid ? " on" : "") + "\"><input type=\"radio\" name=\"zcVid\" value=\"" + m.id + "\"" + (m.id === Z.mid ? " checked" : "") + "><span>🎥 " + esc(m.ten) + "</span><small>" + gioDai(m.dai) + "</small></label>";
      }).join("") : "<p class=\"zc-trong\">Dự án này chưa có video. Tải video buổi Zoom lên (mp4, mov, tối đa 4 GB).</p>") +
        "<button class=\"tv-nut nho\" id=\"zcTai\">＋ Tải video buổi Zoom</button><input type=\"file\" id=\"zcTep\" accept=\"video/*\" hidden><span id=\"zcTaiTT\"></span></div></div></div>";
      h += "<div class=\"zc-buoc\"><i>2</i><div class=\"zc-than\"><b>Cách cắt</b><div class=\"zc-luoi\">" +
        "<label class=\"tl-o\"><span>Chủ đề buổi (giúp AI đặt tiêu đề đúng)</span><input id=\"zcChuDe\" value=\"" + esc(Z.chuDe) + "\" placeholder=\"Ví dụ: Lớp đầu tư BĐS buổi 3\"></label>" +
        "<label class=\"tl-o\"><span>Độ dài mỗi video</span>" + chon("dai", ZOOM_DAI.map(function (x) { return [x[0], x[3]]; }), cfg.dai) + "</label>" +
        "<label class=\"tl-o\"><span>Khung hình</span>" + chon("ti_le", Object.keys(TI_LE).map(function (k) { return [k, TI_LE[k][2]]; }), cfg.ti_le) + "</label>" +
        "<label class=\"tl-o\"><span>Phụ đề</span>" + chon("pd", [["", "Không làm phụ đề"]].concat(Object.keys(KIEU_PD).map(function (id) { return [id, KIEU_PD[id].ten]; })), cfg.pd) + "</label>" +
        (P ? "<label class=\"tl-o\"><span>Bộ graphic tiêu đề hook</span>" + chon("pc", [["", "Theo thiết lập dự án"]].concat(P.ds().map(function (p) { return [p.id, p.ten]; })), cfg.pc) + "</label>" : "") +
        "</div><div class=\"zc-chk\">" +
        "<label><input type=\"checkbox\" data-zc=\"hook\"" + (cfg.hook ? " checked" : "") + "> Đưa câu hook lên 3 giây đầu</label>" +
        "<label><input type=\"checkbox\" data-zc=\"td_hook\"" + (cfg.td_hook ? " checked" : "") + "> Tiêu đề hook trên màn hình</label>" +
        "<label><input type=\"checkbox\" data-zc=\"td_tren\"" + (cfg.td_tren ? " checked" : "") + "> Tiêu đề cố định phía trên</label></div>" +
        "<div class=\"br-hang\"><button class=\"tv-nut chinh\" id=\"zcChia\"" + (Z.mid ? "" : " disabled") + ">✨ " + (Z.ds.length ? "Phân tích lại" : "Nghe và tách chủ đề") + "</button><small class=\"zc-goi\">Buổi 3 tiếng: nghe lời nói mất khoảng 10 đến 40 phút (lần sau dùng lại bản đã nghe). Cứ để hộp này mở.</small></div><div id=\"zcTT\">" + (tt || "") + "</div></div></div>";
      if (Z.ds.length) {
        h += "<div class=\"zc-buoc\"><i>3</i><div class=\"zc-than\"><div class=\"zc-ds-dau\"><b>" + Z.ds.length + " video AI đề xuất</b><span><button class=\"tv-nut nho nhe\" data-zc-tat=\"1\">Chọn hết</button><button class=\"tv-nut nho nhe\" data-zc-tat=\"0\">Bỏ hết</button></span></div>" +
          "<video id=\"zcXem\" class=\"zc-xem\" hidden playsinline></video><div class=\"zc-ds\">" + Z.ds.map(function (v, i) {
            var d = v.kt - v.bd + (cfg.hook && v.hook_bd != null ? v.hook_kt - v.hook_bd : 0);
            return "<div class=\"zc-mot" + (v.chon === false ? " tat" : "") + (v.da ? " xong" : "") + "\" data-i=\"" + i + "\"><label class=\"br-chk\"><input type=\"checkbox\" data-zv=\"chon\"" + (v.chon !== false ? " checked" : "") + "></label>" +
              "<div class=\"hk-diem\"><b>" + Math.round(v.diem) + "</b><small>/10</small></div><div class=\"zc-giua\">" +
              "<input class=\"hk-td\" data-zv=\"td\" value=\"" + esc(v.tieu_de) + "\">" +
              "<small>" + gioDai(v.bd) + " → " + gioDai(v.kt) + " · video " + Math.round(d) + " giây" + (v.tom_tat ? " · " + esc(v.tom_tat) : "") + "</small>" +
              (v.hook_cau ? "<q title=\"Câu hook đưa lên đầu\">🪝 " + esc(v.hook_cau) + "</q>" : "") + "</div>" +
              "<div class=\"hk-nut\"><button class=\"tv-nut nho\" data-zv=\"xem\">▶ Xem</button>" + (v.hook_bd != null ? "<button class=\"tv-nut nho nhe\" data-zv=\"xem_hook\">▶ Hook</button>" : "") +
              (v.da ? "<button class=\"tv-nut nho chinh\" data-zv=\"mo\">Mở dự án</button>" : "") + "</div></div>";
          }).join("") + "</div></div></div>";
      }
      h += "<div class=\"hang\"><span class=\"gian\" id=\"zcKq\"></span><button class=\"tv-nut nhe\" id=\"zcDong\">Đóng</button>" +
        (Z.ds.length ? "<button class=\"tv-nut chinh\" id=\"zcTao\"" + (chonDs.length ? "" : " disabled") + ">🎬 Tạo " + chonDs.length + " video</button>" : "") + "</div>";
      moHop(h); $("#hop").classList.add("rong");
      var dongCu = S.hop; S.hop = function () { $("#hop").classList.remove("rong"); var x = $("#zcXem"); if (x) x.pause(); if (dongCu) dongCu(); };
      gan();
    }
    function gan() {
      var hop = $("#hop");
      $("#zcDong").onclick = dongHop;
      hop.querySelectorAll("input[name=zcVid]").forEach(function (r) { r.onchange = function () { if (Z.mid !== r.value) { Z.mid = r.value; Z.ds = []; } ve(); }; });
      hop.querySelectorAll("[data-zc]").forEach(function (e) { e.onchange = function () { cfg[e.dataset.zc] = e.type === "checkbox" ? e.checked : e.value; if (e.dataset.zc === "hook" && Z.ds.length) ve(); }; });
      $("#zcChuDe").oninput = function () { Z.chuDe = this.value; };
      $("#zcTai").onclick = function () { $("#zcTep").click(); };
      $("#zcTep").onchange = function () { if (this.files[0]) taiZoom(this.files[0]); };
      $("#zcChia").onclick = chia;
      hop.querySelectorAll("[data-zc-tat]").forEach(function (b) { b.onclick = function () { Z.ds.forEach(function (v) { v.chon = b.dataset.zcTat === "1"; }); ve(); }; });
      hop.querySelectorAll(".zc-mot").forEach(function (el) {
        var v = Z.ds[+el.dataset.i];
        el.querySelector("[data-zv=chon]").onchange = function () { v.chon = this.checked; ve(); };
        el.querySelector("[data-zv=td]").oninput = function () { v.tieu_de = this.value; };
        el.querySelectorAll("[data-zv^=xem]").forEach(function (b) { b.onclick = function () { xem(b.dataset.zv === "xem_hook" ? v.hook_bd : v.bd, b.dataset.zv === "xem_hook" ? v.hook_kt : v.kt); }; });
        var mo = el.querySelector("[data-zv=mo]"); if (mo) mo.onclick = function () { dongHop(); moDuAn(v.da).then(function () { bao("Đã mở \"" + v.tieu_de + "\". Bấm ✨ AI tự edit để thêm graphic, zoom, nhạc, B-roll."); }); };
      });
      if ($("#zcTao")) $("#zcTao").onclick = tao;
    }
    function xem(a, b) {
      var x = $("#zcXem"), m = media(Z.mid); if (!x || !m) return;
      x.hidden = false; if (x.dataset.m !== m.id) { x.src = mediaUrl(m); x.dataset.m = m.id; }
      x.currentTime = a; x.play().catch(function () {});
      x.ontimeupdate = function () { if (x.currentTime >= b) x.pause(); };
      x.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    function taiZoom(f) {
      var dat = function () {
        var fd = new FormData(); fd.append("tep", f, f.name);
        var xhr = new XMLHttpRequest(); xhr.open("POST", API + "/du-an/" + S.da.id + "/tai-len");
        xhr.upload.onprogress = function (e) { if (e.lengthComputable) $("#zcTaiTT").textContent = "Đang tải " + Math.round(e.loaded / e.total * 100) + "%"; };
        xhr.onload = function () {
          var r = {}; try { r = JSON.parse(xhr.responseText); } catch (e) { r = { error: "Máy chủ trả lỗi " + xhr.status }; }
          if (!r.ok) { $("#zcTaiTT").textContent = r.error || "Tải lên lỗi"; return; }
          var m = r.media; S.da.media.push(m);
          var xong = function () { truocSua(); S.da.khoi.push(khoiMedia(m, "video", cuoiLan("video"))); daDoi(); vuaKhung(); luu(); Z.mid = m.id; Z.ds = []; ve(); };
          if (!m.dai) doDai(m, xong); else xong();
        };
        xhr.onerror = function () { $("#zcTaiTT").textContent = "Mất kết nối khi tải."; };
        xhr.send(fd);
      };
      // dự án đang có nội dung: mở dự án riêng cho buổi Zoom, không trộn vào video đang dựng
      if (S.da.khoi.length) {
        $("#zcTaiTT").textContent = "Đang tạo dự án cho buổi Zoom…";
        api("/du-an", { body: { ten: "🎥 Buổi Zoom · " + f.name.replace(/\.[^.]+$/, "").slice(0, 80) } }).then(function (r) {
          if (!r.ok) { $("#zcTaiTT").textContent = r.error || "Không tạo được dự án"; return; }
          return moDuAn(r.du_an.id).then(function () { S.hopTen = "zoom"; Z.ds = []; kho[r.du_an.id] = Z; ve(); dat(); });
        });
      } else dat();
    }
    function chia() {
      var m = media(Z.mid); if (!m || dangChay) return;
      dangChay = true; $("#zcChia").disabled = true; var g = giuDuAn();
      S.hopKhoa = "Đang nghe và tách buổi Zoom, để hộp này mở. Muốn thoát thì bấm Đóng: phần đã nghe được giữ lại.";
      function tt(s) { var e = $("#zcTT"); if (e) e.innerHTML = "<p class=\"hk-cho\"><span class=\"ng-quay\"></span>" + esc(s) + "</p>"; }
      tt("Đang nghe lời nói…");
      luu().then(function () { return ngheMot(m, function (s) { tt("Nghe lời nói: " + s); }); }).then(function () {
        var ws = S.loi[m.id] || []; if (!ws.length) throw new Error("Không nghe được lời nói trong video.");
        var cau = nhomTu(ws, 18, 8).map(function (c) { return { bd: r3(c[0].a), kt: r3(c[c.length - 1].b), chu: c.map(function (w) { return w.w; }).join(" ") }; });
        var d = ZOOM_DAI.filter(function (x) { return x[0] === cfg.dai; })[0] || ZOOM_DAI[1];
        tt("AI đang đọc " + cau.length + " câu (" + gioDai(m.dai) + "), tách chủ đề… buổi dài có thể mất vài phút.");
        return api("/du-an/" + g.id + "/zoom/chia", { body: { loi: cau, chu_de: Z.chuDe, dai_min: d[1], dai_max: d[2] } });
      }).then(function (r) {
        dangChay = false; S.hopKhoa = null;
        if (!r.ok) throw new Error(r.error || "AI chưa tách được.");
        Z.ds = r.video || []; if (!g.con() || !$("#zcTT")) return bao("Buổi Zoom đã tách xong " + Z.ds.length + " video. Mở lại dự án đó, bấm Cắt buổi Zoom để xem."); ve();
        $("#zcKq").textContent = "AI tách được " + Z.ds.length + " video. Bỏ chọn video không ưng, sửa tiêu đề, rồi bấm Tạo.";
      }).catch(function (e) {
        dangChay = false; if (!$("#zcTT") || !g.con()) return; S.hopKhoa = null; var nut = $("#zcChia"); if (nut) nut.disabled = false;
        if (e && e.r && e.r.chua_co_bo_nghe) { $("#zcTT").innerHTML = htmlCaiNghe(e.r); ganCaiNghe(chia); return; }
        var el = $("#zcTT"); if (el) el.innerHTML = "<div class=\"loi\">" + esc((e && e.message) || e) + "</div>";
      });
    }
    function tao() {
      var m = media(Z.mid), ds = Z.ds.filter(function (v) { return v.chon !== false && !v.da; }); if (!m || !ds.length) return;
      var nut = $("#zcTao"); nut.disabled = true; nut.textContent = "Đang tạo " + ds.length + " video…";
      ngheMot(m).then(function () {
        var goi = ds.map(function (v) { return dungDoanZoom(m, v, cfg); });
        return api("/du-an/" + S.da.id + "/zoom/tao", { body: { media: m.id, ds: goi } });
      }).catch(function (e) { return { ok: false, error: (e && e.message) || String(e) }; }).then(function (r) {
        if (!r.ok) { nut.disabled = false; nut.textContent = "Thử lại"; return bao(r.error || "Chưa tạo được.", true); }
        var n = 0; (r.du_an || []).forEach(function (x, i) { if (x.id && ds[i]) { ds[i].da = x.id; n++; } });
        if ($("#zcTT")) { ve(); $("#zcKq").textContent = "Đã tạo " + n + " dự án video ngắn. Bấm Mở dự án để xem, xuất, hoặc AI tự edit thêm."; }
        bao("Đã tạo " + n + " video ngắn từ buổi Zoom. Xem ở danh sách Dự án.");
      });
    }
    ve();
  }

  // ------------------------------------------------------------ AI cắt gọt lời thoại (xem lại, chốt rồi mới cắt)
  // AI chỉ đánh dấu từ nên bỏ (ừm ờ, lặp từ, câu nói hỏng rồi nói lại); không thêm, không sửa lời người quay.
  // Người dùng bấm từng từ để giữ/bỏ, nghe thử từng chỗ cắt hoặc cả bản đã cắt, rồi mới áp vào timeline.
  var DEM_VN = { "à": 1, "ờ": 1, "ừ": 1, "ừm": 1, "ờm": 1, "ơ": 1, "hử": 1, "ầy": 1, "ấy": 0, "uhm": 1, "um": 1, "ah": 1, "uh": 1 };
  function catGotNhanh(ws) {
    var ra = [];
    ws.forEach(function (w, i) {
      var c = chuanTu(w.w);
      if (DEM_VN[c]) ra.push({ tu: i, den: i, loai: "dem", ly_do: "Tiếng đệm" });
      else if (i > 0 && c && c === chuanTu(ws[i - 1].w) && w.a - ws[i - 1].b < 0.6) ra.push({ tu: i - 1, den: i - 1, loai: "lap", ly_do: "Lặp từ do vấp" });
    });
    return ra;
  }
  function hopCatGot() {
    S.hopTen = "cat_got";
    if (!S.da) return;
    var ws = [], bo = {}, nhom = [], muc = S.cgMuc || "vua", xem = null;
    function dungXem() { if (xem) { clearInterval(xem); xem = null; dungPhat(); } }
    function vungCat() {           // gom từ bị bỏ liền nhau thành khoảng thời gian trên timeline
      var ra = [], cur = null;
      ws.forEach(function (w, i) {
        if (bo[i]) { if (!cur) cur = { i0: i, a: w.a }; cur.i1 = i; cur.b = w.b; }
        else if (cur) { cur.b = w.a - cur.b < 0.5 ? w.a - 0.04 : cur.b + 0.04; ra.push(cur); cur = null; }
      });
      if (cur) { cur.b += 0.04; ra.push(cur); }
      return ra.map(function (c) { return { a: r3(Math.max(0, c.a - 0.02)), b: r3(c.b), i0: c.i0, i1: c.i1 }; }).filter(function (c) { return c.b - c.a > 0.05; });
    }
    function nghe(tu, den, vung) {
      dungXem(); tua(Math.max(0, tu)); phat();
      xem = setInterval(function () {
        if (!S.phat) return dungXem();
        for (var i = 0; i < vung.length; i++) if (S.t >= vung[i].a && S.t < vung[i].b - 0.02) { tua(vung[i].b); break; }
        if (den != null && S.t >= den) dungXem();
      }, 25);
    }
    function ve(tt) {
      var soBo = Object.keys(bo).length, vung = vungCat(), giay = vung.reduce(function (t, c) { return t + c.b - c.a; }, 0);
      var LOAI_CG = { dem: "Tiếng đệm", lap: "Lặp từ", noi_lai: "Nói lại", thua: "Thừa ý" };
      var nhomTheo = {}; nhom.forEach(function (n) { for (var i = n.tu; i <= n.den; i++) nhomTheo[i] = n; });
      var h = "<div class=\"cg-dau\"><h3>✂️ AI cắt gọt lời thoại</h3><p>AI đọc lời thoại, đánh dấu chỗ <b>ừm ờ, lặp từ, nói vấp rồi nói lại</b>. Chỉ cắt bỏ, <b>không thêm hay sửa lời</b> của người quay. Bấm vào từ để giữ hoặc bỏ, nghe thử rồi mới chốt.</p></div>" +
        "<div class=\"br-hang\"><div class=\"cg-muc\">" + [["nhe", "Nhẹ", "chỉ ừm ờ, lặp từ"], ["vua", "Vừa", "thêm câu nói hỏng rồi nói lại"], ["manh", "Mạnh", "thêm câu lặp ý, dẫn dắt thừa"]].map(function (x) {
          return "<button data-cgm=\"" + x[0] + "\" class=\"" + (muc === x[0] ? "on" : "") + "\" title=\"" + x[2] + "\">" + x[1] + "</button>"; }).join("") + "</div>" +
        "<button class=\"tv-nut chinh\" id=\"cgChay\">✨ " + (ws.length ? "AI đọc lại" : "AI đọc lời thoại") + "</button></div><div id=\"cgTT\">" + (tt || "") + "</div>";
      if (ws.length) {
        h += "<div class=\"cg-tom\"><span><b>" + soBo + "</b> từ sẽ bỏ · <b>" + vung.length + "</b> chỗ cắt · ngắn đi <b>" + giay.toFixed(1) + "</b> giây</span><span class=\"cg-chu\"><i class=\"bo\"></i>bỏ <i></i>giữ · bấm từ để đổi</span>" +
          "<button class=\"tv-nut nho\" id=\"cgNgheHet\">▶ Nghe bản đã cắt</button><button class=\"tv-nut nho nhe\" id=\"cgDung\">■</button></div>" +
          "<div class=\"cg-loi\">" + ws.map(function (w, i) {
            var n = nhomTheo[i];
            return (i && w.a - ws[i - 1].b > 0.9 ? "<br>" : "") + "<span data-cg=\"" + i + "\" class=\"" + (bo[i] ? "bo" : "") + (n ? " de" : "") + "\" title=\"" + esc(gio(w.a) + (n ? " · " + (LOAI_CG[n.loai] || "") + (n.ly_do ? ": " + n.ly_do : "") : "")) + "\">" + esc(w.w) + "</span>";
          }).join(" ") + "</div>" +
          (vung.length ? "<details class=\"cg-ds\"><summary>Danh sách " + vung.length + " chỗ cắt (nghe thử từng chỗ)</summary>" + vung.map(function (c, j) {
            var n = nhomTheo[c.i0];
            return "<div class=\"cg-mot\"><button class=\"tv-nut nho\" data-cgn=\"" + j + "\">▶</button><span class=\"cg-t\">" + gio(c.a) + "</span><s>" + esc(ws.slice(c.i0, c.i1 + 1).map(function (w) { return w.w; }).join(" ")) + "</s><small>" + esc(n ? (LOAI_CG[n.loai] || "") + (n.ly_do ? ": " + n.ly_do : "") : "Bạn chọn bỏ") + "</small><button class=\"x\" data-cgg=\"" + j + "\" title=\"Giữ lại chỗ này\">Giữ</button></div>";
          }).join("") + "</details>" : "");
      }
      h += "<div class=\"hang\"><span class=\"gian\" style=\"color:var(--mo);font-size:12px\">Cắt xong phụ đề tự xếp lại. Không ưng: Hoàn tác.</span><button class=\"tv-nut nhe\" id=\"cgDong\">Đóng</button>" +
        (ws.length ? "<button class=\"tv-nut chinh\" id=\"cgAp\"" + (vung.length ? "" : " disabled") + ">✓ Chốt và cắt " + vung.length + " chỗ</button>" : "") + "</div>";
      moHop(h); $("#hop").classList.add("rong");
      var dongCu = S.hop; S.hop = function () { dungXem(); $("#hop").classList.remove("rong"); if (dongCu) dongCu(); };
      var hop = $("#hop");
      $("#cgDong").onclick = dongHop; $("#cgChay").onclick = chay;
      hop.querySelectorAll("[data-cgm]").forEach(function (b) { b.onclick = function () { muc = S.cgMuc = b.dataset.cgm; hop.querySelectorAll("[data-cgm]").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
      var loi = hop.querySelector(".cg-loi");
      if (loi) loi.onclick = function (e) { var sp = e.target.closest("[data-cg]"); if (!sp) return; var i = +sp.dataset.cg; if (bo[i]) delete bo[i]; else bo[i] = 1; var cu = loi.scrollTop; ve(); var l2 = $("#hop .cg-loi"); if (l2) l2.scrollTop = cu; };
      hop.querySelectorAll("[data-cgn]").forEach(function (b) { b.onclick = function () { var c = vung[+b.dataset.cgn]; nghe(c.a - 2, c.b + 2, [c]); }; });
      hop.querySelectorAll("[data-cgg]").forEach(function (b) { b.onclick = function () { var c = vung[+b.dataset.cgg]; for (var i = c.i0; i <= c.i1; i++) delete bo[i]; ve(); }; });
      if ($("#cgNgheHet")) $("#cgNgheHet").onclick = function () { nghe(Math.max(0, S.t >= tongDai() - 0.5 ? 0 : S.t), null, vung); };
      if ($("#cgDung")) $("#cgDung").onclick = dungXem;
      if ($("#cgAp")) $("#cgAp").onclick = function () {
        dungXem(); var cuts = vung.map(function (c) { return { a: c.a, b: c.b }; });
        truocSua(); var truoc = tongDai(); catKhoang(cuts); S.chon = ""; S.t = 0; daDoi(); vuaKhung(); dongHop();
        bao("Đã cắt " + cuts.length + " chỗ, video ngắn đi " + (truoc - tongDai()).toFixed(1) + " giây. Bấm Hoàn tác nếu muốn lấy lại.");
      };
    }
    function chay() {
      var nut = $("#cgChay"), ma = S.hopSo; nut.disabled = true;
      function tt(s) { var e = $("#cgTT"); if (e) e.innerHTML = "<p class=\"hk-cho\"><span class=\"ng-quay\"></span>" + esc(s) + "</p>"; }
      tt("Đang nghe lời nói…");
      ngheHet(tt).then(function () {
        if (ma !== S.hopSo) return null;
        ws = tuTrenTimeline(); if (!ws.length) throw new Error("Chưa nghe được lời nói trong video.");
        tt("AI đang đọc " + ws.length + " từ, tìm chỗ vấp, lặp, ừm ờ…");
        return api("/du-an/" + S.da.id + "/cat-got", { body: { tu: ws.map(function (w) { return w.w; }), muc: muc } });
      }).then(function (r) {
        if (ma !== S.hopSo) return;
        var ghi = "";
        if (r.ok) { nhom = r.cat || []; if (!nhom.length) ghi = "<p class=\"cg-ghi\">✓ Lời nói đã gọn, AI không thấy chỗ nào cần cắt. Muốn cắt thêm thì chọn mức Mạnh rồi bấm AI đọc lại, hoặc tự bấm vào từ muốn bỏ.</p>"; }
        else { nhom = catGotNhanh(ws); ghi = "<p class=\"cg-ghi\">" + esc(r.error || "AI chưa đọc được") + ". Đang dùng cách lọc nhanh trên máy (chỉ ừm ờ và lặp từ).</p>"; }
        bo = {}; nhom.forEach(function (n) { for (var i = n.tu; i <= n.den; i++) bo[i] = 1; });
        ve(ghi);
      }).catch(function (e) {
        if (ma !== S.hopSo) return;
        if (e && e.r && e.r.chua_co_bo_nghe) { $("#cgTT").innerHTML = htmlCaiNghe(e.r); ganCaiNghe(chay); nut.disabled = false; return; }
        $("#cgTT").innerHTML = "<div class=\"loi\">" + esc((e && e.message) || e) + "</div>"; nut.disabled = false;
      });
    }
    ve(); chay();
  }

  // ------------------------------------------------------------ Góp ý để AI sửa lại bản dựng
  // Gõ góp ý bằng lời ("tiêu đề to hơn", "bớt zoom", "phụ đề màu hồng", "thêm kêu gọi cuối video") → AI trả thao tác cụ thể,
  // trang áp vào một lần (Hoàn tác một lần là về như cũ), gõ tiếp góp ý khác để sửa tiếp.
  function moTaKhoi(k) {
    var l = LOAI[k.lan], m = k.media && media(k.media);
    if (k.gr) { var f = k.gr.truong || {}; return { loai: "graphic " + (k.gr.bo || ""), mo_ta: [f.tieu_de, f.nhan_manh, f.so, f.nhan].filter(Boolean).join(" | ") + " · y=" + k.y }; }
    if (k.cn) return { loai: "chữ hiệu ứng", mo_ta: (k.chu || "") + " · y=" + k.y };
    if (l === "chu") return { loai: "chữ", mo_ta: (k.chu || "").slice(0, 80) + " · cỡ " + Math.round(k.co || 0) + " · màu " + (k.mau || "") + " · y=" + k.y + (k.hieu_ung ? " · " + k.hieu_ung : "") };
    if (l === "video") return { loai: "video chính", mo_ta: (m ? m.ten : "") + ((k.zoom || 1) > 1.001 ? " · zoom " + k.zoom + (k.zm ? " " + k.zm : "") : "") };
    if (l === "phu") return { loai: "B-roll", mo_ta: (m ? m.ten : "") + (k.bo_cuc ? " · bố cục " + k.bo_cuc : "") };
    if (l === "am") return { loai: m && m.nhac ? "nhạc nền" : "âm thanh", mo_ta: (m ? m.ten : "") + " · âm lượng " + k.am };
    if (l === "hinh") return { loai: "hình", mo_ta: k.sticker || (m ? m.ten : "") };
    return { loai: l, mo_ta: "" };
  }
  function apThaoTac(ds) {
    var ghi = [], P = window.TISAPhongCach, tl = S.da.thiet_lap || {};
    var SO = ["y", "x", "co", "bd", "dai", "am", "zoom"];
    ds.forEach(function (o) {
      try {
        if (o.lam === "xoa") { var n0 = S.da.khoi.length; S.da.khoi = S.da.khoi.filter(function (k) { return k.id !== o.id; }); if (S.da.khoi.length < n0) ghi.push("Xoá 1 khối"); }
        else if (o.lam === "sua") {
          var k = khoi(o.id); if (!k || !o.dat) return;
          Object.keys(o.dat).forEach(function (c) {
            var v = o.dat[c];
            if (k.gr && (c === "tieu_de" || c === "nhan_manh" || c === "chu")) { suaGraphic(k, "t." + (c === "chu" ? "tieu_de" : c), String(v)); return; }
            if (k.gr && (c === "mau" || c === "mau_nhan")) { k.gr[c === "mau" ? "mau_chu" : "mau1"] = v; return; }
            if (SO.indexOf(c) >= 0) v = so(v, k[c]);
            if (c === "y" || c === "x") v = kep(v, 0.03, 0.97);
            if (c === "co") v = kep(v, 16, 220);
            if (c === "zoom") v = kep(v, 1, 1.5);
            if (c === "chu" && k.pd) return;              // không đổi lời thoại gốc
            k[c] = v;
          });
          ghi.push("Sửa " + moTaKhoi(k).loai);
        }
        else if (o.lam === "them_chu") { var kc = khoiChu("chu_trang", lanTrong("chu", so(o.bd, 0), so(o.dai, 3)), r3(so(o.bd, 0))); kc.chu = String(o.chu || "").slice(0, 200); kc.dai = r3(kep(so(o.dai, 3), 0.5, 20)); kc.y = kep(so(o.y, 0.3), 0.05, 0.95); tranhMat(kc); S.da.khoi.push(kc); ghi.push("Thêm chữ \"" + kc.chu.slice(0, 30) + "\""); }
        else if (o.lam === "zoom") { apZoom(so(o.bd, 0), so(o.kt, 1), kep(so(o.muc, 1.1), 1.02, 1.4), o.zm === "" ? "" : (o.zm || "muot")); ghi.push("Zoom " + gio(so(o.bd, 0))); }
        else if (o.lam === "bo_zoom") { S.da.khoi.forEach(function (k) { if (k.lan === "video") { k.zoom = 1; delete k.zm; } }); ghi.push("Bỏ mọi zoom"); }
        else if (o.lam === "phu_de" && o.dat) {
          S.da.khoi.forEach(function (k) { if (!k.pd) return; Object.keys(o.dat).forEach(function (c) { if (KHOA_PD.indexOf(c) < 0 || c === "chu") return; var v = o.dat[c]; if (SO.indexOf(c) >= 0) v = so(v, k[c]); k[c] = v; }); });
          ghi.push("Sửa kiểu phụ đề");
        }
        else if (o.lam === "kieu_phu_de" && KIEU_PD[o.kieu]) { var b = KIEU_PD[o.kieu]; S.da.khoi.forEach(function (k) { if (k.pd) KHOA_PD.forEach(function (c) { if (["x", "y", "can", "kieu", "rong"].indexOf(c) < 0 && b[c] !== undefined) k[c] = b[c]; }); }); S.pdKieu = o.kieu; ghi.push("Đổi phụ đề sang " + b.ten); }
        else if (o.lam === "cat") { var a = so(o.bd, 0), z = so(o.kt, 0); if (z - a > 0.05) { catKhoang([{ a: a, b: z }]); ghi.push("Cắt " + gio(a) + "–" + gio(z)); } }
        else if (o.lam === "nhac") { S.da.khoi.forEach(function (k) { var m = k.media && media(k.media); if (LOAI[k.lan] === "am" && m && m.nhac) k.am = kep(so(o.am, k.am), 0, 1.5); }); ghi.push("Chỉnh nhạc nền"); }
        else if (o.lam === "ket") { apKet(KET.some(function (x) { return x[0] === o.kieu; }) ? o.kieu : "mo_den", true); ghi.push("Đổi kiểu kết video"); }
      } catch (e) {}
    });
    return ghi;
  }
  function hopGopY() {
    S.hopTen = "gop_y";
    if (!S.da) return;
    var lichSu = S.gopY || (S.gopY = []);
    var GOI_Y = ["Tiêu đề hook to hơn, nổi hơn", "Bớt zoom, chỉ zoom chỗ quan trọng", "Phụ đề chữ to hơn, màu vàng", "Thêm lời kêu gọi theo dõi cuối video", "Nhạc nền nhỏ lại", "Chữ đừng che mặt, dời xuống dưới", "Kết video mờ dần cho mượt", "Bỏ bớt graphic, gọn hơn"];
    function ve(tt) {
      moHop("<h3>💬 Góp ý để AI sửa</h3><p>Xem bản dựng, thấy chỗ nào chưa ưng thì nói như nói với thợ edit. AI sửa đúng chỗ đó, không đổi lời thoại gốc. Không ưng: <b>Hoàn tác</b> một lần là về như cũ.</p>" +
        (lichSu.length ? "<div class=\"gy-ls\">" + lichSu.map(function (x) { return "<div class=\"gy-mot\"><b>Bạn:</b> " + esc(x.gop) + "<br><span>🤖 " + esc(x.tl || "") + "</span>" + (x.ghi && x.ghi.length ? "<small>" + esc(x.ghi.join(" · ")) + "</small>" : "") + "</div>"; }).join("") + "</div>" : "") +
        "<textarea id=\"gyChu\" rows=\"3\" placeholder=\"Ví dụ: tiêu đề đầu video to hơn và màu vàng; giây 12 đến 15 cắt bỏ; phụ đề lên cao một chút\"></textarea>" +
        "<div class=\"gy-goi\">" + GOI_Y.map(function (g) { return "<button type=\"button\" data-gy=\"" + esc(g) + "\">" + esc(g) + "</button>"; }).join("") + "</div>" +
        "<div id=\"gyTT\">" + (tt || "") + "</div><div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut nhe\" id=\"gyDong\">Đóng</button><button class=\"tv-nut chinh\" id=\"gySua\">✏️ AI chỉnh sửa</button></div>");
      $("#gyDong").onclick = dongHop;
      $("#hop").querySelectorAll("[data-gy]").forEach(function (b) { b.onclick = function () { var t = $("#gyChu"); t.value = (t.value ? t.value.replace(/\s*$/, "; ") : "") + b.dataset.gy; t.focus(); }; });
      $("#gySua").onclick = sua;
      setTimeout(function () { var t = $("#gyChu"); if (t) t.focus(); }, 50);
    }
    function sua() {
      var gop = $("#gyChu").value.trim(); if (!gop) return $("#gyChu").focus();
      var nut = $("#gySua"), g = giuDuAn(); nut.disabled = true; nut.textContent = "AI đang sửa…"; S.hopKhoa = "AI đang sửa theo góp ý, chờ một chút.";
      $("#gyTT").innerHTML = "<p class=\"hk-cho\"><span class=\"ng-quay\"></span>AI đang đọc bản dựng và góp ý của bạn…</p>";
      var ds = S.da.khoi.filter(function (k) { return !k.pd; }).map(function (k) { var o = moTaKhoi(k); return { id: k.id, loai: o.loai, mo_ta: o.mo_ta, bd: k.bd, dai: k.dai }; });
      var pd = S.da.khoi.filter(function (k) { return k.pd; });
      if (pd.length) ds.push({ id: "phu_de", loai: "phụ đề (" + pd.length + " dòng)", mo_ta: "font " + pd[0].font + " · cỡ " + Math.round(pd[0].co) + " · màu " + pd[0].mau + " · nhấn " + (pd[0].nhan || "") + " " + (pd[0].mau_nhan || "") + " · y=" + pd[0].y, bd: 0, dai: tongDai() });
      if (S.da.ket) ds.push({ id: "ket", loai: "kết video", mo_ta: S.da.ket.kieu, bd: tongDai(), dai: 0 });
      api("/du-an/" + S.da.id + "/ai-sua", { body: { gop_y: gop, khoi: ds, loi: cauLoi(), tong: tongDai(),
        kieu_pd: Object.keys(KIEU_PD).map(function (id) { return id + " (" + KIEU_PD[id].ten + ")"; }).join(", "), kieu_ket: KET.map(function (x) { return x[0]; }).filter(Boolean).join("|") } }).then(function (r) {
        S.hopKhoa = null; if (!g.con()) return;
        if (!r.ok) { nut.disabled = false; nut.textContent = "✏️ AI chỉnh sửa"; $("#gyTT").innerHTML = "<div class=\"loi\">" + esc(r.error || "AI chưa sửa được.") + "</div>"; return; }
        truocSua(); var ghi = apThaoTac(r.thao_tac || []); chuanHoa(S.da); daDoi();
        lichSu.push({ gop: gop, tl: r.tra_loi || ("Đã sửa " + ghi.length + " chỗ."), ghi: ghi });
        ve("<div class=\"gy-xong\">✓ Đã sửa " + ghi.length + " chỗ. Bấm ▶ xem lại; chưa ưng thì góp ý tiếp, hoặc <button class=\"tv-nut nho nhe\" id=\"gyHoan\">↶ Hoàn tác lần sửa này</button></div>");
        var h = $("#gyHoan"); if (h) h.onclick = function () { hoanTac(); lichSu.pop(); ve("<p class=\"cg-ghi\">Đã hoàn tác lần sửa vừa rồi.</p>"); };
      });
    }
    ve();
  }

  // S.hopSo đổi mỗi lần mở hoặc đóng hộp: việc chờ AI trả lời xong mà số đã khác thì bỏ, không bật hộp cũ lên lại.
  function moHop(html, dong) {
    S.hopSo = (S.hopSo || 0) + 1; S.hopKhoa = null;
    $("#hop").onclick = $("#hop").oninput = $("#hop").onchange = null;
    $("#hop").classList.remove("rong", "ben"); $("#nenHop").classList.remove("ben"); var cuon = S.hopTen && S.hopTen === S.hopMo ? $("#hop").scrollTop : 0;      // vẽ lại cùng một hộp thì giữ chỗ đang cuộn
    $("#hop").innerHTML = html; $("#nenHop").hidden = false; S.hop = dong || null; $("#hop").scrollTop = cuon; S.hopMo = S.hopTen;
    if (S.khiMoHop) S.khiMoHop(S.hopTen || "");
  }
  function dongHop() { S.hopSo = (S.hopSo || 0) + 1; S.hopKhoa = null; S.hopTen = S.hopMo = ""; $("#nenHop").hidden = true; $("#hop").innerHTML = ""; var f = S.hop; S.hop = null; if (f) f(); if (S.khiDongHop) S.khiDongHop(); }
  // Người dùng muốn đóng (bấm ra ngoài, Esc). Đang chạy việc lâu thì không đóng, chỉ nhắc.
  function xinDong() { if (S.hopKhoa) { bao(S.hopKhoa, true); return false; } dongHop(); return true; }
  $("#nenHop").addEventListener("pointerdown", function (e) { if (e.target === this) xinDong(); });
  // Việc chạy lâu gắn với đúng dự án lúc bấm: dự án đã đổi thì dừng, không ghi sang dự án khác.
  var DA_DOI = "__tisa_dung__";
  // Khoá hộp trong lúc AI làm: nút Đóng thành nút Dừng, bấm Dừng thì trả video về như trước lúc chạy.
  function khoaViec(nutDong, chup, khiDung) {
    var g = giuDuAn(), v = { dung: false, da: false }, chu = nutDong ? nutDong.textContent : "", lam = nutDong ? nutDong.onclick : null;
    S.hopKhoa = "Đang làm dở. Muốn ngừng thì bấm nút Dừng, video trở về như trước lúc chạy.";
    if (nutDong) { nutDong.textContent = "■ Dừng"; nutDong.onclick = function () { v.dung = true; v.xong(); if (g.con()) apAnh(chup); bao("Đã dừng, video trở về như trước lúc chạy."); if (khiDung) khiDung(); }; }
    v.xong = function () { if (v.da) return; v.da = true; S.hopKhoa = null; if (nutDong) { nutDong.textContent = chu; nutDong.onclick = lam; } };
    v.chac = function (x) { if (v.dung) throw new Error(DA_DOI); g.chac(); return x; };
    v.con = function () { return !v.dung && g.con(); };
    return v;
  }
  function giuDuAn() { var id = S.da && S.da.id; return { id: id, con: function () { return !!S.da && S.da.id === id; }, chac: function () { if (!S.da || S.da.id !== id) throw new Error(DA_DOI); } }; }

  // ------------------------------------------------------------ Cộng sự: dự án tổng, gửi duyệt, chủ duyệt
  // Nhân viên (cộng sự) tạo "dự án tổng" và các video con trong đó → xuất → Gửi duyệt. Chủ mở mục Chờ duyệt, xem video,
  // bấm Duyệt hoặc Cần sửa kèm nhận xét theo mốc giây. Bị trả về: cộng sự mở lại đúng dự án, đọc nhận xét, sửa, gửi lại.
  var TT_MAU = { dang_lam: "#74c0fc", cho_duyet: "#ffd43b", can_sua: "#ff8787", da_duyet: "#8ce99a" };
  var TT_TEN = { dang_lam: "Đang làm", cho_duyet: "Chờ duyệt", can_sua: "Cần sửa", da_duyet: "Đã duyệt" };
  function nhanTT(tt) { return tt ? "<span class=\"cs-tt\" style=\"--m:" + (TT_MAU[tt] || "#adb5bd") + "\">" + (TT_TEN[tt] || tt) + "</span>" : ""; }
  function ngayNgan(s) { return String(s || "").replace("T", " ").slice(5, 16).replace(/^(\d\d)-(\d\d)/, "$2/$1"); }
  function veTTDa() {
    var o = $("#daTT"); if (!o || !S.da) return;
    var c = S.da.cong_tac || {}, tt = c.trang_thai || "";
    o.innerHTML = (S.da.nhom && S.tong ? "<span class=\"cs-nhom\" title=\"Thuộc dự án tổng\">📁 " + esc((S.tong.filter(function (t) { return t.id === S.da.nhom; })[0] || {}).ten || "") + "</span>" : "") +
      (tt && tt !== "dang_lam" ? nhanTT(tt) : "");
    o.hidden = !o.innerHTML;
    var g = $("#btnGuiDuyet");
    if (g) { var la = S.toi && S.toi.admin; g.textContent = la && tt === "cho_duyet" ? "✅ Duyệt video" : (tt === "can_sua" ? "📤 Gửi duyệt lại" : "📤 Gửi duyệt"); g.classList.toggle("cs-goi", tt === "can_sua" || (la && tt === "cho_duyet")); }
  }
  function taiTong() { return api("/du-an-tong").then(function (r) { if (r.ok) { S.tong = r.ds || []; S.toi = r.toi || S.toi; veTTDa(); } return r; }); }
  function hopDuAn(loc) {
    S.hopTen = "du_an";
    api("/du-an").then(function (r) {
      var ds = r.du_an || [], tong = r.tong || [], toi = r.toi || { admin: true };
      S.tong = tong; S.toi = toi; loc = (typeof loc === "string" && loc) || S.locDa || "tat"; S.locDa = loc;
      var dem = { cho_duyet: 0, can_sua: 0 }; ds.forEach(function (d) { if (dem[d.trang_thai] != null) dem[d.trang_thai]++; });
      var loc1 = ds.filter(function (d) { return loc === "tat" || d.trang_thai === loc; });
      function dong(d) {
        return "<div class=\"" + (S.da && d.id === S.da.id ? "dang" : "") + "\"><div class=\"ten\" data-mo=\"" + d.id + "\">" + esc(d.ten || "Không tên") + " " + nhanTT(d.trang_thai !== "dang_lam" ? d.trang_thai : "") +
          "<small>" + (d.dai ? gio(d.dai, false) + " · " : "") + d.so_khoi + " khối · sửa " + esc(ngayNgan(d.sua_luc)) + (d.nguoi_lam ? " · 👤 " + esc(d.nguoi_lam) : "") + "</small></div>" +
          (toi.admin && d.trang_thai === "cho_duyet" ? "<button class=\"tv-nut nho cs-goi\" data-duyet=\"" + d.id + "\">Duyệt</button>" : "") +
          "<select class=\"cs-chuyen\" data-chuyen=\"" + d.id + "\" title=\"Đưa vào dự án tổng\"><option value=\"\">Video lẻ</option>" + tong.map(function (t) { return "<option value=\"" + esc(t.id) + "\"" + (t.id === d.nhom ? " selected" : "") + ">📁 " + esc(t.ten) + "</option>"; }).join("") + "</select>" +
          "<button class=\"tv-nut nho\" data-mo=\"" + d.id + "\">Mở</button>" + (toi.admin ? "<button class=\"tv-nut nho nguy\" data-xoa=\"" + d.id + "\" title=\"Chuyển vào thùng rác\">Xoá</button>" : "") + "</div>";
      }
      var h = "<h3>Dự án video</h3><p>Gom nhiều video vào một <b>dự án tổng</b> (ví dụ: chiến dịch tháng 12, khoá học A). Cộng sự làm từng video con rồi bấm <b>📤 Gửi duyệt</b>; " + (toi.admin ? "bạn duyệt ở mục Chờ duyệt." : "chủ duyệt hoặc trả về kèm nhận xét để bạn sửa.") + "</p>" +
        "<div class=\"cs-loc\">" + [["tat", "Tất cả (" + ds.length + ")"], ["cho_duyet", "Chờ duyệt (" + dem.cho_duyet + ")"], ["can_sua", "Cần sửa (" + dem.can_sua + ")"], ["da_duyet", "Đã duyệt"]].map(function (x) {
          return "<button class=\"" + (loc === x[0] ? "on" : "") + "\" data-loc=\"" + x[0] + "\">" + x[1] + "</button>"; }).join("") + "</div><div class=\"cs-ds\">";
      tong.forEach(function (t) {
        var con = loc1.filter(function (d) { return d.nhom === t.id; });
        if (loc !== "tat" && !con.length) return;
        var xong = ds.filter(function (d) { return d.nhom === t.id && d.trang_thai === "da_duyet"; }).length, tc = ds.filter(function (d) { return d.nhom === t.id; }).length;
        h += "<div class=\"cs-tong\"><div class=\"cs-tong-dau\"><b>📁 " + esc(t.ten) + "</b><small>" + tc + " video · " + xong + " đã duyệt" + (t.han ? " · hạn " + esc(t.han) : "") + (t.tao_boi && t.tao_boi.ten ? " · tạo bởi " + esc(t.tao_boi.ten) : "") + "</small>" +
          "<span class=\"gian\"></span><button class=\"tv-nut nho\" data-moi-con=\"" + esc(t.id) + "\">＋ Video con</button><button class=\"tv-nut nho nhe\" data-sua-tong=\"" + esc(t.id) + "\" title=\"Đổi tên, mô tả, hạn\">✎</button>" +
          (toi.admin ? "<button class=\"tv-nut nho nhe\" data-xoa-tong=\"" + esc(t.id) + "\" title=\"Bỏ dự án tổng (video con giữ nguyên, thành video lẻ)\">×</button>" : "") + "</div>" +
          (t.mo_ta ? "<div class=\"cs-mota\">" + esc(t.mo_ta) + "</div>" : "") + "<div class=\"tv-ds-da\">" + (con.length ? con.map(dong).join("") : "<p class=\"cg-ghi\">Chưa có video con.</p>") + "</div></div>";
      });
      var le = loc1.filter(function (d) { return !d.nhom || !tong.some(function (t) { return t.id === d.nhom; }); });
      if (le.length || !tong.length) h += "<div class=\"cs-tong\"><div class=\"cs-tong-dau\"><b>🎬 Video lẻ</b></div><div class=\"tv-ds-da\">" + (le.length ? le.map(dong).join("") : "<p>Chưa có dự án.</p>") + "</div></div>";
      h += "</div><div class=\"hang\"><button class=\"tv-nut nhe\" data-dong>Đóng</button><span class=\"gian\"></span><button class=\"tv-nut\" data-tong-moi>📁 Dự án tổng mới</button><button class=\"tv-nut chinh\" data-moi>＋ Video mới</button></div>";
      moHop(h); $("#hop").classList.add("rong");
      S.hop = function () { $("#hop").classList.remove("rong"); };
    });
  }
  function hopTong(t) {
    t = t || {}; S.hopTen = "";
    moHop("<h3>📁 " + (t.id ? "Sửa dự án tổng" : "Dự án tổng mới") + "</h3><p>Một dự án tổng chứa nhiều video con, ví dụ cả chuỗi video của một chiến dịch. Ghi rõ yêu cầu để cộng sự làm đúng ý.</p>" +
      "<label class=\"tl-o\"><span>Tên</span><input id=\"csTen\" type=\"text\" value=\"" + esc(t.ten || "") + "\" placeholder=\"VD: Chiến dịch Tết 2027\"></label>" +
      "<label class=\"tl-o\"><span>Yêu cầu, ghi chú cho cộng sự</span><textarea id=\"csMoTa\" rows=\"4\" placeholder=\"VD: 5 video 30 giây, phong cách TISA Vàng, cuối video mời nhắn tin\">" + esc(t.mo_ta || "") + "</textarea></label>" +
      "<label class=\"tl-o\"><span>Hạn nộp</span><input id=\"csHan\" type=\"date\" value=\"" + esc(t.han || "") + "\"></label>" +
      "<div id=\"csTT\"></div><div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-dong>Huỷ</button><button class=\"tv-nut chinh\" id=\"csLuu\">" + (t.id ? "Lưu" : "Tạo dự án tổng") + "</button></div>");
    $("#csLuu").onclick = function () {
      var body = { ten: $("#csTen").value, mo_ta: $("#csMoTa").value, han: $("#csHan").value };
      api(t.id ? "/du-an-tong/" + t.id : "/du-an-tong", { body: body }).then(function (r) {
        if (!r.ok) { $("#csTT").innerHTML = "<div class=\"loi\">" + esc(r.error || "Không lưu được") + "</div>"; return; }
        hopDuAn();
      });
    };
  }
  function ganDuAnPhu(b) {
    if (b.dataset.loc) { hopDuAn(b.dataset.loc); return true; }
    if (b.hasAttribute("data-tong-moi")) { hopTong(); return true; }
    if (b.dataset.suaTong) { hopTong((S.tong || []).filter(function (t) { return t.id === b.dataset.suaTong; })[0]); return true; }
    if (b.dataset.xoaTong) {
      if (confirm("Bỏ dự án tổng này? Các video con vẫn giữ nguyên, chỉ thành video lẻ.")) api("/du-an-tong/" + b.dataset.xoaTong, { body: { xoa: true } }).then(function (r) { if (!r.ok) bao(r.error || "Không xoá được", true); hopDuAn(); });
      return true;
    }
    if (b.dataset.moiCon) {
      var nhom = b.dataset.moiCon, t = (S.tong || []).filter(function (x) { return x.id === nhom; })[0] || {};
      luu().then(function () { dongHop(); return api("/du-an", { body: { ten: (t.ten ? t.ten + " · " : "") + "Video " + new Date().toLocaleDateString("vi-VN"), nhom: nhom } }); })
        .then(function (r) { if (!r || !r.ok) return bao((r && r.error) || "Không tạo được video con", true); moDuAn(r.du_an.id); });
      return true;
    }
    if (b.dataset.duyet) { var id = b.dataset.duyet; luu().then(function () { dongHop(); return moDuAn(id); }).then(function () { hopCongTac(); }); return true; }
    return false;
  }
  function hopCongTac() {
    S.hopTen = "gui_duyet";
    if (!S.da) return;
    var c = S.da.cong_tac || {}, tt = c.trang_thai || "dang_lam", la = !S.toi || S.toi.admin, xuat = S.daXuat || [];
    var ls = (c.lich_su || []).slice().reverse().map(function (x) { return "<div class=\"gy-mot\"><b>" + esc(x.ai || "") + "</b> · " + esc(x.viec || "") + " <small style=\"display:inline\">" + esc(ngayNgan(x.luc)) + "</small>" + (x.ghi ? "<br><span style=\"white-space:pre-wrap\">" + esc(x.ghi) + "</span>" : "") + "</div>"; }).join("");
    var h = "<h3>" + (la && tt === "cho_duyet" ? "✅ Duyệt video" : "📤 Gửi duyệt") + " " + nhanTT(tt) + "</h3>";
    if (tt === "can_sua" && c.nhan_xet) h += "<div class=\"cs-nx\"><b>Chủ yêu cầu sửa:</b><div>" + esc(c.nhan_xet).replace(/\[(\d+):(\d\d)\]/g, "<a href=\"#\" data-toi=\"$1:$2\">[$1:$2]</a>") + "</div><small>Bấm mốc giờ để nhảy tới chỗ đó trên timeline. Sửa xong thì Xuất video lại rồi gửi duyệt.</small></div>";
    if (la && tt === "cho_duyet" && c.tep) {
      h += "<video id=\"csVid\" class=\"cs-vid\" controls preload=\"metadata\" src=\"" + API + "/du-an/" + S.da.id + "/tai-ve/" + encodeURIComponent(c.tep) + "\"></video>" +
        "<p class=\"cg-ghi\">Gửi bởi <b>" + esc((c.nguoi_lam || {}).ten || "") + "</b> lúc " + esc(ngayNgan(c.gui_luc)) + " · tệp " + esc(c.tep) + "</p>" +
        "<textarea id=\"csNx\" rows=\"4\" placeholder=\"Nhận xét. Dừng video ở chỗ chưa ưng rồi bấm 📍 để chèn mốc giây, ví dụ: [0:12] chữ che mặt, dời xuống\"></textarea>" +
        "<div class=\"hang\"><button class=\"tv-nut nho nhe\" id=\"csMoc\">📍 Chèn mốc giây đang xem</button><span class=\"gian\"></span><button class=\"tv-nut nguy\" id=\"csSua\">↩ Cần sửa</button><button class=\"tv-nut chinh\" id=\"csDat\">✓ Duyệt đạt</button></div>";
    } else {
      h += xuat.length ? "<label class=\"tl-o\"><span>Bản xuất gửi duyệt</span><select id=\"csTep\">" + xuat.map(function (x) { return "<option value=\"" + esc(x.file) + "\">" + esc(x.file) + " · " + esc(x.luc || "") + "</option>"; }).join("") + "</select></label>" +
        "<label class=\"tl-o\"><span>Lời nhắn cho chủ</span><textarea id=\"csGhi\" rows=\"2\" placeholder=\"VD: em đã sửa chữ che mặt và đổi nhạc như anh dặn\"></textarea></label>" +
        "<div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut chinh\" id=\"csGui\">📤 Gửi duyệt</button></div>"
        : "<div class=\"loi\">Chưa có bản xuất. Bấm <b>Xuất video</b> trước, xong quay lại đây gửi duyệt.</div>";
    }
    h += (ls ? "<div class=\"tv-nhom\" style=\"margin-top:12px\">Lịch sử</div><div class=\"gy-ls\">" + ls + "</div>" : "") + "<div id=\"csTT\"></div><div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-dong>Đóng</button></div>";
    moHop(h);
    $("#hop").querySelectorAll("[data-toi]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var p = a.dataset.toi.split(":"); dongHop(); tua(+p[0] * 60 + +p[1]); }; });
    function xong(r, msg) {
      if (!r.ok) { $("#csTT").innerHTML = "<div class=\"loi\">" + esc(r.error || "Không gửi được") + "</div>"; return; }
      S.da.cong_tac = r.cong_tac; veTTDa(); dongHop(); bao(msg);
    }
    if ($("#csGui")) $("#csGui").onclick = function () { this.disabled = true; api("/du-an/" + S.da.id + "/gui-duyet", { body: { tep: $("#csTep").value, ghi_chu: $("#csGhi").value } }).then(function (r) { xong(r, "Đã gửi duyệt. Chủ sẽ thấy trong mục Chờ duyệt."); }); };
    if ($("#csMoc")) $("#csMoc").onclick = function () { var t = Math.floor($("#csVid").currentTime || 0), o = $("#csNx"); o.value += (o.value && !/\n$/.test(o.value) ? "\n" : "") + "[" + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0") + "] "; o.focus(); };
    function duyet(ket) { api("/du-an/" + S.da.id + "/duyet", { body: { ket: ket, nhan_xet: $("#csNx").value } }).then(function (r) { xong(r, ket === "dat" ? "Đã duyệt đạt." : "Đã trả về cho cộng sự sửa."); }); }
    if ($("#csDat")) $("#csDat").onclick = function () { duyet("dat"); };
    if ($("#csSua")) $("#csSua").onclick = function () { duyet("sua"); };
  }

  $("#hop").addEventListener("click", function (e) {
    var b = e.target.closest("[data-mo],[data-xoa],[data-moi],[data-dong],[data-loc],[data-tong-moi],[data-sua-tong],[data-xoa-tong],[data-moi-con],[data-duyet]"); if (!b) return;
    if (b.hasAttribute("data-dong")) return dongHop();
    if (ganDuAnPhu(b)) return;
    if (b.hasAttribute("data-moi")) { luu().then(function () { dongHop(); taoDuAn("Video " + new Date().toLocaleDateString("vi-VN")); }); return; }
    if (b.dataset.mo) { var id = b.dataset.mo; luu().then(function () { dongHop(); moDuAn(id); }); return; }
    if (b.dataset.xoa) {
      if (!confirm("Chuyển dự án này vào thùng rác? (tệp vẫn còn trong thư mục _thung-rac của TISA Agent)")) return;
      api("/du-an/" + b.dataset.xoa + "/xoa", { body: {} }).then(function (r) {
        if (!r.ok) return bao(r.error || "Không xoá được", true);
        if (S.da && b.dataset.xoa === S.da.id) { S.da = null; xoaPhanTu(); khoiDong(true); }
        hopDuAn();
      });
    }
  });

  $("#hop").addEventListener("change", function (e) {
    var s = e.target.closest("[data-chuyen]"); if (!s) return;
    api("/du-an/" + s.dataset.chuyen + "/nhom", { body: { nhom: s.value } }).then(function (r) {
      if (!r.ok) return bao(r.error || "Không chuyển được", true);
      if (S.da && S.da.id === s.dataset.chuyen) { S.da.nhom = s.value; veTTDa(); }
      hopDuAn();
    });
  });

  // ---- AI dựng nháp
  function hopAi() {
    if (!S.da) return;
    var co = S.da.media.some(function (m) { return m.loai !== "am"; });
    S.hopTen = ""; moHop("<h3>✨ AI dựng nháp</h3><p>Mô tả video bạn muốn (sản phẩm, thông điệp, khách hàng, lời kêu gọi). AI chọn đoạn cắt từ các video đã tải và viết chữ lên màn hình, bạn sửa tay tiếp. " +
      "Đợt này AI chỉ biết tên và độ dài tệp, chưa xem được hình và nghe lời nói.</p>" +
      (co ? "" : "<div class=\"loi\">Tải ít nhất một video hoặc ảnh trước đã.</div>") +
      "<textarea id=\"aiMoTa\" placeholder=\"Ví dụ: Video giới thiệu khoá học nấu ăn online cho mẹ bỉm, hook đánh vào việc không có thời gian, cuối video mời nhắn tin nhận ưu đãi.\"></textarea>" +
      "<div class=\"tv-o\" style=\"margin-top:10px\">" + [15, 30, 45, 60].map(function (s) { return "<label><input type=\"radio\" name=\"aiDai\" value=\"" + s + "\"" + (s === 30 ? " checked" : "") + "> " + s + " giây</label>"; }).join("") + "</div>" +
      "<div id=\"aiTT\"></div><div class=\"hang\"><span class=\"gian\" style=\"color:var(--nhat);font-size:12px\">Timeline hiện tại sẽ được thay (bấm Hoàn tác để quay lại).</span><button class=\"tv-nut nhe\" id=\"aiDong\">Huỷ</button><button class=\"tv-nut chinh\" id=\"aiChay\"" + (co && S.ai ? "" : " disabled") + ">Dựng nháp</button></div>");
    $("#aiDong").onclick = dongHop;
    $("#aiChay").onclick = function () {
      var b = this; b.disabled = true; b.textContent = "AI đang dựng…";
      $("#aiTT").innerHTML = "<p style=\"margin-top:10px\">Thường mất 20 đến 60 giây.</p>";
      var dai = +((document.querySelector("input[name=aiDai]:checked") || {}).value || 30);
      luu().then(function () { return api("/du-an/" + S.da.id + "/ai-nhap", { body: { mo_ta: $("#aiMoTa").value, dai: dai } }); }).then(function (r) {
        if (!r.ok) { b.disabled = false; b.textContent = "Thử lại"; $("#aiTT").innerHTML = "<div class=\"loi\" style=\"margin-top:10px\">" + esc(r.error || "AI lỗi") + "</div>"; return; }
        truocSua();
        S.da.khoi = S.da.khoi.filter(function (k) { return LOAI[k.lan] !== "video" && LOAI[k.lan] !== "chu"; }).concat(r.khoi);
        chuanHoa(S.da); S.chon = ""; S.t = 0; daDoi(); vuaKhung(); dongHop();
        bao(r.ghi_chu ? "AI: " + r.ghi_chu : "Đã dựng nháp. Bấm Phát để xem.");
      });
    };
  }

  // ---- Xuất video
  function taiAnh(m) { return new Promise(function (ok) { var a = anhCua(m); if (a) return ok(); var i = S.anh[m.id]; i.addEventListener("load", function () { ok(); }); i.addEventListener("error", function () { ok(); }); }); }
  // Lớp chữ/hình/phụ đề khi xuất: chia timeline thành các khoảng mà hình vẽ không đổi (đổi từ đang nói, khối hiện/ẩn) và
  // từng khung hình trong lúc chữ đang chuyển động; mỗi hình khác nhau vẽ thành MỘT ảnh PNG. Máy chủ ghép chuỗi ảnh này
  // (kèm thời lượng) thành một luồng rồi chồng lên video một lần.
  function khoiPhuTai(lop, t) { return lop.filter(function (k) { return dangHien(k, t); }); }
  // Trang bị khuất (qua mục khác, thẻ khác): trình duyệt giữ toBlob lại đủ 1 giây mỗi ảnh, video nhiều graphic phải chờ cả chục phút.
  // Thấy một ảnh chờ quá 0,4 giây thì đổi sang cách đóng ảnh ngay tại chỗ; MessageChannel để trang vẫn thở mà không bị hãm như setTimeout.
  function anhPng(c, xong) {
    if (!anhPng.ngay) {
      var bd = performance.now();
      return c.toBlob(function (b) { if (performance.now() - bd > 400) anhPng.ngay = true; xong(b); }, "image/png");
    }
    var b = null;
    try {
      var d = atob(c.toDataURL("image/png").split(",")[1] || ""), u = new Uint8Array(d.length);
      for (var i = 0; i < d.length; i++) u[i] = d.charCodeAt(i);
      b = u.length ? new Blob([u], { type: "image/png" }) : null;
    } catch (e) { b = null; }
    var kenh = new MessageChannel(); kenh.port1.onmessage = function () { kenh.port1.close(); xong(b); }; kenh.port2.postMessage(0);
  }
  function veLopXuat(cao, tienDo) {
    anhPng.ngay = false;
    var lop = S.da.khoi.filter(function (k) { return THU_TU_VE.indexOf(k.lan) >= 0 && !laHinhVideo(k); });
    lop.sort(function (a, b) { return THU_TU_VE.indexOf(a.lan) - THU_TU_VE.indexOf(b.lan) || a.bd - b.bd; });
    if (!lop.length) return Promise.resolve({ khung: [], anh: [] });
    var cho = lop.filter(function (k) { return k.media && media(k.media); }).map(function (k) { return taiAnh(media(k.media)); });
    cho = cho.concat(lop.map(napFont));
    return Promise.all(cho).then(function () { return document.fonts ? document.fonts.ready : null; }).then(function () {
      var tong = tongDai(), het = Math.round(tong * FPS), moc = {};
      function them(t) { var f = Math.round(t * FPS); if (f >= 0 && f < het) moc[f] = 1; }
      moc[0] = 1;
      lop.forEach(function (k) {
        them(k.bd); them(k.bd + k.dai);
        cuaSoDong(k).forEach(function (w) { for (var f = Math.round(w[0] * FPS); f < Math.round(w[1] * FPS); f++) them(f / FPS); });
        if (k.tu && k.nhan) k.tu.forEach(function (w) { them(k.bd + w.a); });
      });
      var ds = Object.keys(moc).map(Number).sort(function (a, b) { return a - b; });
      var nhe = cao === "1280", w2 = nhe ? Math.floor(W * 2 / 3) : W, h2 = nhe ? Math.floor(H * 2 / 3) : H; w2 -= w2 % 2; h2 -= h2 % 2; var sc = w2 / W;
      var c = document.createElement("canvas"); c.width = w2; c.height = h2; var ctx = c.getContext("2d");
      var khung = [], anhs = [], theoKy = {}, kyTruoc = null, i = 0;
      return new Promise(function (ok, hong) {
        function tiep() {
          while (i < ds.length) {
            var f = ds[i], fSau = i + 1 < ds.length ? ds[i + 1] : het, t = f / FPS + 1e-4, d = (fSau - f) / FPS;
            var hien = khoiPhuTai(lop, t), ky = hien.map(function (k) { return kyHieu(k, t); }).join("|");
            i++;
            if (ky === kyTruoc) { khung[khung.length - 1].d = r3(khung[khung.length - 1].d + d); continue; }
            kyTruoc = ky;
            if (theoKy[ky] != null) { khung.push({ i: theoKy[ky], d: r3(d) }); continue; }
            ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w2, h2); ctx.setTransform(sc, 0, 0, sc, 0, 0);
            hien.forEach(function (k) { veKhoi(ctx, k, 1, t); });
            var so = anhs.length; theoKy[ky] = so; khung.push({ i: so, d: r3(d) }); anhs.push(null);
            anhPng(c, function (b) {
              if (!b) return hong(new Error("Trình duyệt không vẽ được ảnh lớp chữ."));
              anhs[so] = b; if (tienDo && so % 5 === 0) tienDo(i, ds.length, anhs.length); tiep();
            });
            return;
          }
          ok({ khung: khung, anh: anhs });
        }
        tiep();
      });
    });
  }
  function guiXuat(goi, anhs, tienDo) {
    return new Promise(function (ok) {
      var fd = new FormData(); fd.append("meta", JSON.stringify(goi));
      anhs.forEach(function (b, i) { fd.append("a" + i, b, "a" + i + ".png"); });
      var xhr = new XMLHttpRequest(); xhr.open("POST", API + "/du-an/" + S.da.id + "/xuat");
      xhr.upload.onprogress = function (e) { if (e.lengthComputable && tienDo) tienDo(e.loaded / e.total); };
      xhr.onload = function () { var r; try { r = JSON.parse(xhr.responseText); } catch (e) { r = { ok: false, error: "Máy chủ trả lỗi " + xhr.status }; } ok(r); };
      xhr.onerror = function () { ok({ ok: false, error: "Mất kết nối với TISA Agent khi gửi lớp chữ." }); };
      xhr.send(fd);
    });
  }
  // ---- Kết video: không cắt ngang. Hình mờ dần, âm nhỏ dần (xem trước vẽ ở đây, lúc xuất máy chủ làm bằng ffmpeg).
  var KET = [["", "Cắt thẳng", "Hết là dừng, không hiệu ứng"], ["mo_den", "Mờ dần về đen", "Hình tối dần, nhạc và giọng nhỏ dần (1,2 giây). Hợp mọi video"],
    ["mo_trang", "Mờ sang trắng", "Sáng dần sang trắng, nhẹ nhàng, hợp video làm đẹp, gia đình"], ["keo_gan", "Phóng chậm rồi tối", "Khung phóng chậm vào 2,5 giây cuối rồi tối dần, cảm giác điện ảnh"],
    ["nhac_keo", "Nhạc ngân thêm", "Hình tối dần ở câu cuối, nhạc nền ngân thêm 2 giây rồi mới nhỏ dần"], ["the_ket", "Thẻ kết kêu gọi", "3 giây cuối hiện thẻ kêu gọi (theo dõi, nhắn tin) rồi tối dần"]];
  function ketThoi() { var k = S.da && S.da.ket; if (!k || !k.kieu) return null; var tong = tongDai(), D = Math.min(k.dai || 1.2, tong / 3), st = tong - D;
    if (k.kieu === "nhac_keo") { var hh = 0; S.da.khoi.forEach(function (x) { if (LOAI[x.lan] === "video" || LOAI[x.lan] === "phu") hh = Math.max(hh, x.bd + x.dai); }); st = Math.min(hh, tong) - D; }
    return { k: k, st: Math.max(0, st), D: D, tong: tong }; }
  function veKet(ctx, t) {
    var o = ketThoi(); if (!o || t < o.st) return;
    var a = kep((t - o.st) / o.D, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = o.k.kieu === "mo_trang" ? "#ffffff" : "#000000"; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function ketAm(t) {
    var o = ketThoi(); if (!o) return 1;
    var Da = Math.min(o.tong / 3, o.D + (o.k.kieu === "nhac_keo" ? 1.2 : 0.3)); return kep((o.tong - t) / Da, 0, 1);
  }
  function apKet(kieu, khongLs) {
    if (!khongLs) truocSua();
    S.da.khoi = S.da.khoi.filter(function (k) { return k.nguon !== "ket"; });
    S.da.khoi.forEach(function (k) { if (k.ketThem) { k.dai = r3(Math.max(0.5, k.dai - k.ketThem)); delete k.ketThem; } });
    S.da.ket = kieu ? { kieu: kieu, dai: kieu === "keo_gan" ? 1.6 : 1.2 } : null;
    if (kieu === "nhac_keo") {        // nhạc nền ngân thêm 2 giây sau hình
      var hh = 0; S.da.khoi.forEach(function (x) { if (LOAI[x.lan] === "video") hh = Math.max(hh, x.bd + x.dai); });
      S.da.khoi.forEach(function (k) { var m = k.media && media(k.media); if (LOAI[k.lan] === "am" && m && m.nhac && k.bd + k.dai >= hh - 0.5) { k.ketThem = 2; k.dai = r3(hh + 2 - k.bd); } });
    }
    if (kieu === "the_ket") {
      var P = window.TISAPhongCach, tl = S.da.thiet_lap || {}, pc = (tl.pc !== RM_PC && tl.pc) || S.pc || (P && (P.ds()[0] || {}).id), tong = tongDai();
      var m = P && pc && (P.timMau(pc, "cta") || null);
      if (m) {
        var g = P.khoiMoi(pc, m.ma, "chu1", r3(Math.max(0, tong - 3)), idMoi, { dai: 3, chiTruong: true, truong: { tieu_de: tl.cta || "Theo dõi để xem thêm", nhan_manh: tl.thuong_hieu || "", phu: tl.sdt || "" }, mau1: tl.mau1, mau2: tl.mau2, mau_chu: tl.mau_chu, mau_nen: tl.mau_nen, font1: tl.font1 });
        if (g) { g.gr.bo = "cta"; delete g.gr.full; g.y = 0.62; g.nguon = "ket"; g.chu = P.tomTat(g); g.lan = lanTrong("chu", g.bd, g.dai); tranhMat(g); S.da.khoi.push(g); }
      }
    }
    daDoi();
  }
  function htmlKet(chon) {
    return "<div class=\"ket-ds\">" + KET.map(function (x) { return "<button type=\"button\" data-ket=\"" + x[0] + "\" class=\"" + ((chon || "") === x[0] ? "on" : "") + "\" title=\"" + esc(x[2]) + "\"><i class=\"ket-i ket-" + (x[0] || "thang") + "\"></i><b>" + esc(x[1]) + "</b><small>" + esc(x[2]) + "</small></button>"; }).join("") + "</div>";
  }
  // S.xuat = {da, viec, pt, tt, giay, file, loi}: lần xuất đang chạy sống ngoài hộp thoại, đóng hộp hay mở dự án khác vẫn theo dõi tới xong.
  var CO_XUAT = { "9:16": [[1080, 1920], [720, 1280]], "16:9": [[1920, 1080], [1280, 720]], "1:1": [[1080, 1080], [720, 720]], "4:5": [[1080, 1350], [720, 900]] };
  function theoDoiXuat(x) {
    var hut = 0;
    (function hoi() {
      if (S.xuat !== x || x.huy) return;
      api("/du-an/" + x.da + "/xuat/" + x.viec).then(function (t) {
        if (S.xuat !== x || x.huy) return;
        if (!t.ok) {
          if (t.mat && ++hut < 40) { x.chu = "Mất kết nối, đang thử lại…"; veTTXuat(); return setTimeout(hoi, 3000); }
          x.tt = "loi"; x.loi = t.error; return veTTXuat();
        }
        hut = 0; x.chu = ""; x.tt = t.trang_thai; x.pt = t.phan_tram; x.giay = t.giay; x.file = t.file; x.loi = t.loi;
        if (t.trang_thai === "dang_chay") { veTTXuat(); return setTimeout(hoi, 1000); }
        if (t.trang_thai === "xong") {
          if (S.da && S.da.id === x.da) S.daXuat = [{ file: t.file, luc: "vừa xong", mb: "" }].concat((S.daXuat || []).filter(function (y) { return y.file !== t.file; }));
          if (!$("#xTT")) bao("Video \"" + x.ten + "\" đã xuất xong. Bấm Xuất video để xem và tải về.");
        } else if (!$("#xTT") && t.trang_thai !== "da_huy") bao("Xuất video bị lỗi. Bấm Xuất video để xem.", true);
        veTTXuat();
      });
    })();
  }
  function xuatDangChay() { var x = S.xuat; return !!(x && S.da && x.da === S.da.id && (x.tt === "dang_chay" || x.tt === "ve")); }
  function veTTXuat() {
    var nx = $("#btnXuat"), x = S.xuat, day = x && S.da && x.da === S.da.id;
    if (nx) nx.textContent = day && (x.tt === "dang_chay" || x.tt === "ve") ? "Đang xuất " + (x.pt || 0) + "%" : "Xuất video";
    var o = $("#xTT"), b = $("#xChay"); if (!o || !b) return;
    if (!day) return;
    var chay = x.tt === "dang_chay" || x.tt === "ve";
    $("#hop").querySelectorAll("input[name=xCao], [data-ket]").forEach(function (e) { e.disabled = chay; });
    if (chay) {
      if (!$("#xThanh")) o.innerHTML = "<div class=\"tv-tien-do\"><i id=\"xThanh\"></i></div><p id=\"xChu\"></p>";
      $("#xThanh").style.width = (x.pt || 0) + "%";
      $("#xChu").textContent = x.chu || "Đang dựng " + (x.pt || 0) + "% · " + (x.giay || 0) + " giây. Đóng hộp này vẫn chạy tiếp, cứ làm việc khác.";
      b.classList.remove("chinh"); b.textContent = "Huỷ xuất"; b.disabled = x.tt === "ve";
      b.onclick = function () { x.huy = true; x.tt = "da_huy"; api("/du-an/" + x.da + "/xuat/" + x.viec + "/huy", { body: {} }); S.xuat = null; veTTXuat(); dongHop(); bao("Đã huỷ xuất video."); };
      return;
    }
    b.disabled = false; b.classList.add("chinh");
    if (x.tt === "xong") {
      if (o.dataset.f === x.file) return; o.dataset.f = x.file;
      var u = API + "/du-an/" + x.da + "/tai-ve/" + encodeURIComponent(x.file);
      o.innerHTML = "<p class=\"x-xong\">✓ Xong sau " + (x.giay || 0) + " giây. Bấm <b>Tải về máy</b> để lưu video.</p><video controls playsinline src=\"" + u + "\"></video><p><button class=\"tv-nut nho nhe\" id=\"xLai\">Xuất lại bản mới</button></p>";
      b.textContent = "⬇ Tải về máy"; b.onclick = function () { location.href = u + "?tai=1"; };
      $("#xLai").onclick = function () { S.xuat = null; hopXuat(); };
      return;
    }
    if (x.tt === "loi" || x.tt === "da_huy") { o.innerHTML = "<div class=\"loi\">" + esc(x.loi || "Lần xuất trước đã dừng.") + "</div>"; b.textContent = "Thử lại"; b.onclick = function () { S.xuat = null; hopXuat(); }; }
  }
  function hopXuat() {
    S.hopTen = "xuat";
    if (!S.da) return;
    dungPhat();
    if (!tongDai()) return bao("Timeline còn trống: tải video lên trước.", true);
    var daXuat = (S.daXuat || []).map(function (x) { return "<div><div class=\"ten\">" + esc(x.file) + "<small>" + x.luc + (x.mb ? " · " + x.mb + " MB" : "") + "</small></div><a class=\"tv-nut nho\" href=\"" + API + "/du-an/" + S.da.id + "/tai-ve/" + encodeURIComponent(x.file) + "?tai=1\">Tải về</a></div>"; }).join("");
    var khongFF = S.ff === false, tl = S.da.ti_le || "9:16", co = CO_XUAT[tl] || CO_XUAT["9:16"];
    var huong = { "9:16": "Video dọc 9:16", "16:9": "Video ngang 16:9", "1:1": "Video vuông 1:1", "4:5": "Video dọc 4:5" }[tl] || "Video " + tl;
    moHop("<h3>Xuất video</h3><p>" + huong + ", dài " + gio(tongDai()) + ". TISA Agent dựng ngay trên máy này, bạn cứ làm việc khác trong lúc chờ.</p>" +
      (khongFF ? "<div class=\"loi\" id=\"ffLoi\">Máy chưa có bộ xuất video (ffmpeg).</div><div class=\"hang\"><button class=\"tv-nut\" id=\"btnCaiFF\">⚡ Cài đặt ngay</button></div>" : "") +
      "<div class=\"tv-o\" style=\"margin-top:6px\"><label><input type=\"radio\" name=\"xCao\" value=\"1920\" checked> " + co[0].join("×") + " (nét nhất)</label><label><input type=\"radio\" name=\"xCao\" value=\"1280\"> " + co[1].join("×") + " (nhẹ, nhanh)</label></div>" +
      "<div class=\"tv-nhom\" style=\"margin-top:12px\">Kết video <small style=\"color:var(--mo);font-weight:400\">· không kết ngang, hình và âm thanh khép lại mượt</small></div>" + htmlKet((S.da.ket || {}).kieu) +
      "<div id=\"xTT\"></div>" +
      "<div class=\"hang\"><button class=\"tv-nut nhe\" id=\"xDong\">Đóng</button><button class=\"tv-nut chinh\" id=\"xChay\"" + (khongFF ? " disabled" : "") + ">Bắt đầu xuất</button></div>" +
      (daXuat ? "<hr class=\"tt\"><div class=\"tv-nhom\">Đã xuất trước đây</div><div class=\"tv-ds-da\">" + daXuat + "</div>" : ""));
    $("#xDong").onclick = dongHop;
    $("#hop").querySelectorAll("[data-ket]").forEach(function (b) { b.onclick = function () { apKet(b.dataset.ket); $("#hop").querySelectorAll("[data-ket]").forEach(function (x) { x.classList.toggle("on", x === b); }); dungPhat(); tua(Math.max(0, tongDai() - 4)); phat(); }; });
    var cai = $("#btnCaiFF");
    if (cai) cai.onclick = function () { kiemCongCu(false).then(function () { hopCongCu("xuất video", hopXuat); }); };
    $("#xChay").onclick = function () {
      var b = this, g = giuDuAn(); b.disabled = true; b.textContent = "Đang chuẩn bị…";
      var cao = (document.querySelector("input[name=xCao]:checked") || {}).value || "1920";
      var x = S.xuat = { da: g.id, ten: S.da.ten || "", tt: "ve", pt: 0, chu: "Đang vẽ chữ và hình…" };
      S.hopKhoa = "Đang vẽ chữ để xuất, chờ vài giây rồi hãy đóng.";
      function tien(pt, chu) { x.pt = pt; if (chu) x.chu = chu; veTTXuat(); }
      veTTXuat();
      veLopXuat(cao, function (i, n, so) { tien(Math.round(i / n * 100), "Đang vẽ chữ và hình… " + so + " ảnh"); }).then(function (l) {
        tien(0, "Đang gửi lớp chữ (" + l.anh.length + " ảnh)…");
        return guiXuat({ du_an: goiLuu().du_an, cao: cao, khung: l.khung }, l.anh, function (f) { tien(Math.round(f * 100)); });
      }).then(function (r) {
        S.hopKhoa = null;
        if (!r.ok) { x.tt = "loi"; x.loi = r.error || "Không xuất được"; if (r.ffmpeg === false) S.ff = false; return veTTXuat(); }
        if (g.con()) { S.daLuu = true; trangThaiLuu("Đã lưu"); }
        x.viec = r.viec; x.tt = "dang_chay"; x.pt = 0; x.chu = ""; veTTXuat(); theoDoiXuat(x);
      }).catch(function (e) { S.hopKhoa = null; x.tt = "loi"; x.loi = (e && e.message) || String(e); veTTXuat(); });
    };
    veTTXuat();
  }

  // ------------------------------------------------------------ phím tắt
  document.addEventListener("keydown", function (e) {
    var t = e.target, go = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
    var cmd = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if (cmd && k === "s") { e.preventDefault(); luu(); return; }
    if (!$("#nenHop").hidden) { if (e.key === "Escape") xinDong(); return; }
    if (go && t.type !== "range" && t.type !== "checkbox") return;
    if (cmd && k === "z") { e.preventDefault(); if (e.shiftKey) lamLai(); else hoanTac(); return; }
    if (cmd && k === "y") { e.preventDefault(); lamLai(); return; }
    if (cmd && k === "b") { e.preventDefault(); tach(); return; }
    if (cmd && k === "d") { e.preventDefault(); nhanDoi(); return; }
    if (e.key === " ") { e.preventDefault(); if (S.phat) dungPhat(); else phat(); return; }
    if (cmd && k === "a" && S.da) { e.preventDefault(); chon(""); datNhieu(S.da.khoi.map(function (x) { return x.id; })); return; }
    if (e.key === "Delete" || e.key === "Backspace") { if (S.chon || soNhieu() > 1) { e.preventDefault(); xoaChon(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); tua(S.t + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 1 : 1 / 30)); return; }
    if (e.key === "Escape") { chon(""); datNhieu([]); }
  });

  // ------------------------------------------------------------ khởi động
  function khoiDong(boQua) {
    var id = "";
    if (!boQua) { var m = /#da=([a-z0-9-]+)/.exec(location.hash); id = m ? m[1] : ""; if (!id) try { id = localStorage.getItem("tisa.video.da") || ""; } catch (e) {} }
    (id ? moDuAn(id) : Promise.resolve(false)).then(function (ok) {
      if (ok) return;
      return api("/du-an").then(function (r) {
        if (!r.ok) { bao(r.error || "Không mở được Trình dựng video", true); return; }
        if (r.du_an && r.du_an.length) return moDuAn(r.du_an[0].id);
        return taoDuAn("Video đầu tiên");
      });
    });
  }
  function batDau() {
    cv = $("#lopPhu");
    veTenLan(); ganKeoKhung(); ganTimeline(); ganThuVien(); ganThuocTinh(); ganKho(); veThuVien(); veThuocTinh(); taiKho();
    if (window.ResizeObserver) new ResizeObserver(function () { coCanvas(); veTimeline(); }).observe($("#khung")); else window.addEventListener("resize", coCanvas);
    coCanvas();
    $("#btnPhat").onclick = function () { if (S.phat) dungPhat(); else phat(); };
    $("#btnLui1").onclick = function () { tua(S.t - 1); };
    $("#btnToi1").onclick = function () { tua(S.t + 1); };
    $("#btnHoanTac").onclick = hoanTac; $("#btnLamLai").onclick = lamLai;
    $("#btnLuu").onclick = function () { luu().then(function () { if (S.daLuu) bao("Đã lưu."); }); };
    $("#btnXuat").onclick = hopXuat; if ($("#btnGuiDuyet")) $("#btnGuiDuyet").onclick = hopCongTac; if ($("#daTT")) $("#daTT").onclick = hopCongTac; taiTong(); $("#btnAi").onclick = hopAiLamGiup; $("#btnThietLap").onclick = function () { if (S.gon) hopGon(); else hopThietLap(); }; $("#btnNhanBan").onclick = function () { hopNhanBan(); };
    if (window.TISAChuNeon) window.TISAChuNeon.khiNap(function () { veLai(); if (S.tab === "cn") window.TISAChuNeon.veXem($("#thuVien")); }); $("#btnDuAn").onclick = hopDuAn;
    $("#btnPhuDe").onclick = function () { hopPhuDe(); }; $("#btnCatLang").onclick = hopCatLang;
    $("#btnTach").onclick = tach; $("#btnNhan").onclick = nhanDoi; $("#btnXoaKhoi").onclick = xoaChon;
    $("#btnVua").onclick = vuaKhung;
    $("#btnThu").onclick = function () { datZoom(S.pxs / 1.3); }; $("#btnPhong").onclick = function () { datZoom(S.pxs * 1.3); };
    $("#zoom").oninput = function () { datZoom(+this.value); };
    var at = $("#chkAnToan"); try { at.checked = localStorage.getItem("tisa.video.antoan") === "1"; } catch (e) {}
    $("#anToan").hidden = !at.checked || (S.da && S.da.ti_le && S.da.ti_le !== "9:16");
    at.onchange = function () { $("#anToan").hidden = !at.checked || tlDangDung !== "9:16"; veVungMat(); try { localStorage.setItem("tisa.video.antoan", at.checked ? "1" : "0"); } catch (e) {} };
    ganVungMat();
    var ten = $("#tenDuAn"), chupTen = null;
    ten.addEventListener("focus", function () { if (S.da) chupTen = anh(); });
    ten.addEventListener("input", function () { if (!S.da) return; if (chupTen) { truocSua(chupTen); chupTen = null; } S.da.ten = ten.value; luuSau(); });
    ten.addEventListener("keydown", function (e) { if (e.key === "Enter") ten.blur(); });
    document.addEventListener("dragover", function (e) { e.preventDefault(); });
    document.addEventListener("drop", function (e) { e.preventDefault(); if (e.dataTransfer.files.length) taiTep(e.dataTransfer.files); });
    if (document.fonts) document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", veLai);
    api("/trang-thai").then(function (r) { S.ff = !!r.ffmpeg; S.ffHd = r.huong_dan || ""; S.ai = !!r.ai; S.rm = !!r.remotion; S.nghe = r.nghe || []; });
    ganChanCongCu(); kiemCongCu(true);
    if ($("#btnBrollAi")) $("#btnBrollAi").onclick = hopBrollAi;
    if ($("#btnHook")) $("#btnHook").onclick = function () { hopHook(); };
    if ($("#btnCatGot")) $("#btnCatGot").onclick = function () { hopCatGot(); };
    if ($("#btnChuyen")) $("#btnChuyen").onclick = function () { hopChuyen(); };
    if ($("#btnMau")) $("#btnMau").onclick = function () { hopMau(); };
    if ($("#btnGopY")) $("#btnGopY").onclick = function () { hopGopY(); };
    if ($("#btnZoomCat")) $("#btnZoomCat").onclick = function () { hopCatZoom(); };
    var ctl = $("#chonTiLe"); if (ctl) ctl.onchange = function () { doiTiLe(ctl.value); };
    if (window.ResizeObserver) new ResizeObserver(function () { khungCo(); if (cv) coCanvas(); }).observe($("#xemBo"));
    window.addEventListener("resize", function () { khungCo(); });
    apTiLe();
    if ($("#btnCongCu")) $("#btnCongCu").onclick = function () { kiemCongCu(false).then(function () { hopCongCu(); }); };
    requestAnimationFrame(vong);
    khoiDong();
  }
  window.TISAVideo = {
    api: api, bao: bao, esc: esc, gio: gio, media: media, khoi: khoi, LOAI: LOAI, TI_LE: TI_LE, tongDai: tongDai, phat: phat, dungPhat: dungPhat, hoanTac: hoanTac, lamLai: lamLai, tach: tach, xoaChon: xoaChon,
    moHop: moHop, dongHop: dongHop, xinDong: xinDong, taiTep: taiTep, moDuAn: moDuAn, taoDuAn: taoDuAn, doiTiLe: doiTiLe, veTimeline: veTimeline, veThuocTinh: veThuocTinh, vuaKhung: vuaKhung, chon: chon, xuatDangChay: xuatDangChay,
    hop: { gon: hopGon, thiet_lap: hopThietLap, lam_nhanh: hopAiLamGiup, gop_y: hopGopY, zoom: hopCatZoom, nhan_ban: hopNhanBan, phu_de: hopPhuDe, chuyen: hopChuyen, mau: hopMau, cat_got: hopCatGot, cat_lang: hopCatLang, hook: hopHook, broll: hopBrollAi,
      xuat: hopXuat, gui_duyet: hopCongTac, du_an: hopDuAn, cong_cu: function () { kiemCongCu(false).then(function () { hopCongCu(); }); } },
    S: S, luu: luu, tua: tua, them: themTuThuVien, veKhoi: veKhoi, doan: doanVideo, catKhoang: catKhoang, taoPhuDe: taoPhuDe, veLopXuat: veLopXuat, tuTrenTimeline: tuTrenTimeline };
  batDau();
})();
