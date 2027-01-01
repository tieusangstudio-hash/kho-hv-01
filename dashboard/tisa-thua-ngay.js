/* tisa-thua-ngay.js (01/01/2027): thưa NGAY khi người dùng vừa nói xong, rồi mới trả lời.
   Chủ: "khi anh đặt câu hỏi thì phản hồi lại ngay là dạ anh Sang, em đang phân tích và để em làm cho anh, tí xíu nữa em quét được thì em mới trả lời tiếp".

   Trước đây loa im từ lúc nói xong tới lúc có câu trả lời: nghe lại bằng tai tốt hơn 1 đến 3 giây, bộ não nghĩ 3 đến 8 giây, rồi mới dựng tiếng.
   Nay lúc bấm gọi trang tải sẵn vài câu thưa bằng đúng giọng cộng sự đang gọi; trình duyệt chốt xong câu nói là phát liền.

   loai(chu): "cho" | "hoi" | "lam" | "chung" | "" (không thưa: câu chào, câu quá ngắn, bảo chờ, bảo dừng, tắt việc).
   "cho" (01/01/2027, chủ: "chưa giao việc xong mà AI báo đang làm"): mới báo sắp gửi video, mới mở lời, đang dặn dở. Mẫu câu GIỐNG HỆT server/tisa_nghe_y.py.
   Câu thưa lấy từ máy chủ (GET /tts/thua-ngay), theo cách xưng hô chủ đã khai. Tắt bằng localStorage tisa.thuaNgay = "0". */
(function () {
  "use strict";
  var KHONG = /^(alo+|a ?lô|xin chào|chào|hello|hi|hey|cảm ơn|cám ơn|thank|thanks|ok|oke|okay|ừ|ừm|ờ|uh|vâng|dạ|đúng|phải|không|thôi|dừng|ngừng|ngưng|khoan|chờ|đợi|im|nghỉ|tắt|bỏ|huỷ|hủy|tạm biệt|bye|stop|wait|cancel|yes|no)(?=\s|$)/;
  var HOI = /(bao nhiêu|mấy giờ|mấy|thế nào|như nào|ra sao|sao rồi|khi nào|bao giờ|ở đâu|tại sao|vì sao|là gì|gì|ai|nào|được không|không|chưa)( rồi)?( vậy| thế| ạ| em| nhỉ| hả| ta| đó| nè| ha| luôn)*$/;
  var HOI_DAU = /^(bao nhiêu|mấy|ai |khi nào|bao giờ|tại sao|vì sao|what|how|when|why|who|where|which|is |are |do |does |can )/;
  var LAM = /(^| )(giúp|dùm|giùm|làm|tạo|viết|gửi|đăng|lấy|báo cáo|kiểm tra|xem|mở|tìm|soạn|phân tích|thống kê|lên|chạy|sửa|đặt|nhắc|gọi|tổng hợp|so sánh|đọc|dựng|thiết kế|lập|quét|cập nhật|tải|make|create|write|send|check|find|open|show|run|fix|build)(?= |$)/;
  var DUOI = /( đi| nha| nhé| nghen| nghe| liền| ngay)( em| nha| nhé)*$/;

  var BAO_TRUOC = [
    /(?:^| )(?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp) (?:sẽ|sắp|chuẩn bị|đang|định|tính|mới)(?: \S+){0,2}? (?:up|úp|ắp|upload|áp lốt|gửi|gởi|đưa|tải|quay|chụp|thả|kéo|chuyển|share|cung cấp|bỏ)(?: \S+){0,4}? (?:cho|lên|qua|vô|vào|em|đây|sang|xuống)(?= |$)/,
    /(?:^| )(?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp) (?:sẽ|sắp|chuẩn bị|đang|định|tính|mới)(?: \S+){0,2}? (?:nói|kể|hướng dẫn|chỉ|dặn|giải thích|trình bày|mô tả|giao|nhờ|hỏi|đọc)(?= |$)/,
    /(?:^| )(?:để|chờ|đợi) (?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp)(?: \S+){0,2}? (?:(?:up|úp|ắp|upload|áp lốt|gửi|gởi|đưa|tải|quay|chụp|thả|kéo|chuyển|share|cung cấp|bỏ)|(?:nói|kể|hướng dẫn|chỉ|dặn|giải thích|trình bày|mô tả|giao|nhờ|hỏi|đọc))(?= |$)/,
    /(?:^| )(?:lát|chút|tí|xíu|hồi|lúc)(?: nữa)?(?: \S+){0,1}? (?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp)(?: \S+){0,2}? (?:(?:up|úp|ắp|upload|áp lốt|gửi|gởi|đưa|tải|quay|chụp|thả|kéo|chuyển|share|cung cấp|bỏ)|(?:nói|kể|hướng dẫn|chỉ|dặn|giải thích|trình bày|mô tả|giao|nhờ|hỏi|đọc))(?= |$)/,
    /(?:^| )(?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp) (?:chưa|còn chưa|vẫn chưa) (?:(?:up|úp|ắp|upload|áp lốt|gửi|gởi|đưa|tải|quay|chụp|thả|kéo|chuyển|share|cung cấp|bỏ)|(?:nói|kể|hướng dẫn|chỉ|dặn|giải thích|trình bày|mô tả|giao|nhờ|hỏi|đọc))(?= |$)/,
    /(?:^| )(?:anh|chị|cô|chú|bác|thầy|tôi|tui|mình|tớ|sếp) (?:có|đang có|muốn) (?:(?:cái|một|mấy|vài) )?(?:việc |chuyện |cái |này |điều )*(?:muốn |cần |định )?(?:nhờ|hỏi|nói|trao đổi|bàn)(?: \S+){0,3}$/
  ];
  var NGUOI_KHAC = / cho (?:khách|sếp|họ|nó|team|nhóm|nhân viên|đối tác|học viên|mọi người|bên|người ta|bạn|ông|bà|tụi)(?= |$)/;
  var VIEC_NGAY = /(?:^| )(?:giờ|trước mắt|tiện thể|trong lúc (?:đó|chờ|đợi|này)|còn bây giờ|trước hết|trước tiên)(?: thì)? em(?= |$)|(?:^| )em \S+(?: \S+){0,12} trước (?:đi|nha|nhé|giúp)/;

  function gon(t) { return String(t == null ? "" : t).toLowerCase().replace(/[.,!?;:…"“”()]+/g, " ").replace(/\s+/g, " ").trim(); }
  function baoTruoc(chu) {
    var t = gon(chu);
    return !!t && !NGUOI_KHAC.test(t) && !VIEC_NGAY.test(t) && BAO_TRUOC.some(function (r) { return r.test(t); });
  }
  function loai(chu) {
    var t = gon(chu), n = t ? t.split(" ").length : 0;
    if (n < 3) return "";
    if (KHONG.test(t) && n < 7) return "";
    if (baoTruoc(chu)) return "cho";
    if (/\?\s*$/.test(chu) || HOI.test(t) || HOI_DAU.test(t)) return "hoi";
    if (LAM.test(t) || DUOI.test(t)) return "lam";
    return n < 4 ? "" : "chung";
  }

  function Bo(o) {                    // o: { url(cau) -> đường tải tiếng, lang(), dem: Map đường -> blob đã tải (voice.sanCo) }
    this.o = o; this.cau = null; this.cu = {}; this.dang = null; this.lan = 0;
  }
  Bo.prototype.bat = function () { try { return localStorage.getItem("tisa.thuaNgay") !== "0"; } catch (e) { return true; } };
  // Tải câu đầu của mỗi loại trước, phần còn lại sau. `ban()` true: loa đang đọc, nhường máy đọc cho câu trả lời.
  Bo.prototype.chuanBi = function (ban) {
    var me = this, lan = ++this.lan;
    if (!this.bat()) return Promise.resolve(false);
    var san = this.cau ? Promise.resolve(this.cau) : fetch("/tts/thua-ngay?lang=" + encodeURIComponent(this.o.lang()), { cache: "no-store" })
      .then(function (r) { return r.json(); }).then(function (d) { return (me.cau = d && d.ok && d.cau || null); });
    return san.then(function (c) {
      if (!c) return false;
      var ds = [], k = ["lam", "cho", "hoi", "chung"];
      for (var i = 0; i < 3; i++) k.forEach(function (x) { if (c[x] && c[x][i]) ds.push(c[x][i]); });
      return ds.reduce(function (truoc, cau) {
        return truoc.then(function () { return lan === me.lan ? me._tai(cau, ban, lan) : null; });
      }, Promise.resolve());
    }).catch(function () { return false; });
  };
  Bo.prototype._tai = function (cau, ban, lan) {
    var me = this, u = this.o.url(cau), kho = this.o.dem;
    if (kho.has(u)) return null;
    if (ban && ban()) return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return lan === me.lan ? me._tai(cau, ban, lan) : null; });
    return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      if (!b.size) return;
      while (kho.size > 40) { var k = kho.keys().next().value; try { URL.revokeObjectURL(kho.get(k)); } catch (e) {} kho.delete(k); }
      kho.set(u, URL.createObjectURL(b));
    }).catch(function () {});
  };
  // Câu thưa cho lời vừa nói, "" nếu không nên thưa hay chưa tải sẵn câu nào. Không nói lại đúng câu vừa dùng. `ep`: ép loại câu thưa.
  Bo.prototype.chon = function (chu, ep) {
    var l = this.bat() && this.cau ? loai(chu) : "", me = this;
    if (l && ep) l = ep;
    var b = (l && this.cau[l] || []).filter(function (c) { return me.o.dem.has(me.o.url(c)); });
    if (!b.length) return "";
    var khac = b.filter(function (c) { return c !== me.cu[l]; }), c = (khac.length ? khac : b)[Math.floor(Math.random() * (khac.length || b.length))];
    this.cu[l] = c;
    return c;
  };
  var api = { Bo: Bo, loai: loai, baoTruoc: baoTruoc };
  if (typeof window !== "undefined") window.TISAThuaNgay = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
