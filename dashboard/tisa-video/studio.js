/* TISA Studio: ý tưởng -> kịch bản (duyệt) -> hình (duyệt) -> video (duyệt) -> giọng + ghép -> Trình dựng video.
   Máy chủ: server/tisa_video_studio.py. Video tạo bằng SnapGen (Veo 3.1) hoặc học viên tự làm trên Flow rồi tải clip lên. */
(function () {
  "use strict";
  var API = "/tisa-video/api/studio";
  var S = { meta: null, sx: null, viec: {}, buoc: "y_tuong", hen: 0, hoi: 0, sua: {} };
  var BUOC = [["y_tuong", "Ý tưởng"], ["kich_ban", "Kịch bản & nhân vật"], ["hinh", "Duyệt hình"], ["video", "Video từng cảnh"], ["ghep", "Giọng & ghép"]];
  var THOI = [15, 30, 45, 60, 90];
  var LOAI_TT = { nhan_vat: "👤 Nhân vật", san_pham: "📦 Sản phẩm", boi_canh: "🏞 Bối cảnh" };
  var VAI = { kol: "KOL · gương mặt thương hiệu", koc: "KOC · khách dùng thật", khac: "Nhân vật khác" };

  function $(s, g) { return (g || document).querySelector(s); }
  function $$(s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); }
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  function api(duong, opt) {
    opt = opt || {};
    var o = { method: opt.method || (opt.body || opt.form ? "POST" : "GET"), credentials: "same-origin", headers: {} };
    if (opt.body) { o.body = JSON.stringify(opt.body); o.headers["content-type"] = "application/json"; }
    if (opt.form) o.body = opt.form;
    return fetch(API + duong, o).then(function (r) { return r.json().catch(function () { return { ok: false, error: "Máy chủ trả lỗi " + r.status }; }); })
      .catch(function () { return { ok: false, error: "Không kết nối được TISA Agent." }; });
  }
  var tbHen = 0;
  function bao(msg, loi) { var e = $("#thongBao"); e.textContent = msg; e.className = "tv-thong-bao" + (loi ? " loi" : ""); e.hidden = false; clearTimeout(tbHen); tbHen = setTimeout(function () { e.hidden = true; }, loi ? 7000 : 3000); }
  function moHop(html) { $("#hop").innerHTML = html; $("#nenHop").hidden = false; }
  function dongHop() { $("#nenHop").hidden = true; $("#hop").innerHTML = ""; }
  function tep(t) { return t ? API + "/" + S.sx.id + "/tep/" + encodeURIComponent(t) : ""; }
  function y() { return S.sx.y_tuong; }
  function dangChay() { return !!(S.viec && S.viec.dang); }
  function soChu(s) { return String(s || "").trim().split(/\s+/).filter(Boolean).length; }

  // ------------------------------------------------------------ lưu
  function goiLuu() {
    var d = S.sx;
    return { ten: d.ten, y_tuong: d.y_tuong,
      thuc_the: d.thuc_the.map(function (x) { return { ma: x.ma, loai: x.loai, ten: x.ten, mo_ta: x.mo_ta, mo_ta_en: x.mo_ta_en, vai: x.vai, ghi_chu: x.ghi_chu, giong: x.giong, bi_danh: x.bi_danh }; }),
      canh: d.canh.map(function (c) { return { id: c.id, dai: c.dai, loi: c.loi, chu: c.chu, goc_may: c.goc_may, hinh: c.hinh, chuyen_dong: c.chuyen_dong, thuc_the: c.thuc_the, noi: c.noi, nguoi_noi: c.nguoi_noi, noi_tiep: c.noi_tiep }; }),
      buoc: S.buoc };
  }
  function luuSau() { $("#stLuu").textContent = "Chưa lưu"; clearTimeout(S.hen); S.hen = setTimeout(luu, 900); }
  function luu() {
    clearTimeout(S.hen);
    return api("/" + S.sx.id, { body: goiLuu() }).then(function (r) {
      if (!r.ok) { bao(r.error || "Không lưu được", true); return r; }
      $("#stLuu").textContent = "Đã lưu"; nhan(r, true); return r;
    });
  }
  function nhan(r, imLang) {     // nhận bản mới từ máy (giữ chữ người dùng đang gõ)
    if (!r || !r.sx) return;
    var dangGo = document.activeElement && /^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement.tagName);
    var cu = S.viec && S.viec.dang;
    S.viec = r.viec || {};
    if (dangGo || imLang) {
      var map = {}; r.sx.canh.forEach(function (c) { map[c.id] = c; });
      S.sx.canh.forEach(function (c) { var m = map[c.id]; if (m) ["anh", "anh_ok", "video", "video_ok", "giong", "giong_dai", "tt_anh", "loi_anh", "tt_video", "loi_video", "buoc_video", "video_goc", "dong_bo"].forEach(function (k) { c[k] = m[k]; }); });
      var tm = {}; r.sx.thuc_the.forEach(function (x) { tm[x.ma] = x; });
      S.sx.thuc_the.forEach(function (x) { if (tm[x.ma]) x.anh = tm[x.ma].anh; });
      S.sx.da_id = r.sx.da_id; S.sx.y_tuong.giong = r.sx.y_tuong.giong;
      veViec();
      if (!dangGo && (cu || S.viec.dang)) ve();
      return;
    }
    S.sx = r.sx; veViec(); ve();
  }
  function hoi() {      // đang chạy việc nền: hỏi tiến độ mỗi 3 giây
    clearTimeout(S.hoi);
    if (!S.sx || !dangChay()) return;
    S.hoi = setTimeout(function () {
      api("/" + S.sx.id).then(function (r) {
        if (!r.ok) return;
        var xongGio = S.viec.dang && !(r.viec || {}).dang;
        nhan(r);
        if (xongGio) {
          if (r.viec.loi) bao(r.viec.loi, true); else bao("Xong: " + (S.viecTen || "việc nền") + ".");
          if (S.viecSau) { var f = S.viecSau; S.viecSau = null; f(); }
        }
        hoi();
      });
    }, 3000);
  }
  function veViec() {
    var e = $("#stViec"), v = S.viec || {};
    var f = v.flow || {};
    if (v.dang && f.can_nguoi) { e.hidden = false; e.className = "st-viec can"; e.innerHTML = "<span>🙋</span><span><b>Cần anh/chị làm trên cửa sổ Flow:</b> " + h(f.can_nguoi) + "<br><small>Đăng nhập Google, CAPTCHA hay xác minh là anh/chị tự làm, AI không gõ mật khẩu. Xong AI tự làm tiếp.</small></span><span class=\"gian\"></span><button class=\"tv-nut nho\" data-act=\"flow_mo\">🌐 Mở cửa sổ Flow</button><button class=\"tv-nut nho chinh\" data-act=\"flow_xong_nguoi\">Tôi làm xong rồi</button>"; }
    else if (v.dang && f.duyet) { e.hidden = false; e.className = "st-viec can"; e.innerHTML = "<span>✋</span><span><b>AI xin phép:</b> " + h(f.duyet.mo_ta) + "</span><span class=\"gian\"></span><button class=\"tv-nut nho nhe\" data-act=\"flow_duyet\" data-dy=\"0\" data-id=\"" + h(f.duyet.id) + "\">Không</button><button class=\"tv-nut nho chinh\" data-act=\"flow_duyet\" data-dy=\"1\" data-id=\"" + h(f.duyet.id) + "\">Duyệt</button>"; }
    else if (v.dang) { e.hidden = false; e.className = "st-viec"; e.innerHTML = "<span class=\"quay\"></span><span>" + h(v.buoc || "Đang chạy") + "</span><span class=\"gian\"></span><button class=\"tv-nut nho nhe\" data-act=\"dung\">Dừng sau cảnh này</button>"; }
    else if (v.loi) { e.hidden = false; e.className = "st-viec loi"; e.innerHTML = "<span>⚠️ " + h(v.loi) + "</span><span class=\"gian\"></span><button class=\"tv-nut nho nhe\" data-act=\"an_loi\">Đóng</button>"; }
    else e.hidden = true;
  }
  function chay(viec, opt) {
    opt = opt || {};
    var lam = function () {
      return api("/" + S.sx.id + "/tao", { body: { viec: viec, ids: opt.ids || [], tu_dong: !!opt.tu_dong } }).then(function (r) {
        if (!r.ok) { bao(r.error || "Không chạy được", true); return; }
        S.viecTen = opt.ten || viec; S.viecSau = opt.sau || null; nhan(r); hoi();
      });
    };
    return luu().then(function (r) { if (r && r.ok) return lam(); });
  }

  // ------------------------------------------------------------ trang đầu
  function veDau() {
    $("#stBuoc").hidden = true; $("#stTen").hidden = true; $("#stViec").hidden = true; $("#stLuu").textContent = "";
    var m = S.meta;
    var html = "<h2 class=\"st-h2\">Bạn muốn làm video gì hôm nay?</h2><p class=\"st-mo\">Chọn một loại video, gõ ý tưởng. AI viết kịch bản, tạo nhân vật, sản phẩm, bối cảnh nhất quán, dựng từng cảnh bằng Veo, đọc lời tiếng Việt và ghép thành video hoàn chỉnh. Bạn duyệt từng bước hoặc để AI làm toàn bộ.</p>" +
      "<div class=\"st-the\"><h3>✨ Bắt đầu video mới</h3><div class=\"st-luoi\">" + m.mau.map(function (x) {
        return "<button class=\"st-mau\" data-act=\"moi\" data-mau=\"" + x.id + "\"><span>" + x.icon + "</span><b>" + h(x.ten) + "</b><small>" + h(x.huong || "Tự viết hướng đi theo ý bạn") + "</small></button>"; }).join("") + "</div>" +
      (m.snapgen ? "" : "<p class=\"st-meo\" style=\"margin-top:10px\">⚠️ Chưa có khoá SnapGen: vẫn làm được kịch bản, giọng đọc, và tự tạo video trên Flow (labs.google) rồi tải clip lên. Muốn TISA Agent tự tạo ảnh, video: vào TISA Agent &gt; Kết nối &gt; snapgen.</p>") + "</div>";
    html += "<div class=\"st-the\"><h3>📚 Kho thương hiệu <span class=\"gian\"></span><button class=\"tv-nut nho\" data-act=\"kho_quan_ly\">⚙ Quản lý kho</button></h3>" +
      "<p class=\"st-meo\" style=\"margin:-4px 0 10px\">Gương mặt KOL/KOC và sản phẩm hay dùng. Lưu một lần, video nào cũng bấm chọn là dùng, giữ đúng một khuôn mặt và một sản phẩm.</p><div id=\"khoDau\"><p class=\"st-meo\">Đang mở kho…</p></div></div>";
    taiKho().then(function () { var k = $("#khoDau"); if (k) k.innerHTML = (S.kho.ds || []).length ? luoiKho(S.kho.ds, {}, "kho_sua", true) : "<div class=\"st-kho-trong\"><b>Kho đang trống.</b> Thêm gương mặt KOL/KOC và 5-10 sản phẩm hay bán của công ty.</div>" + luoiKho([], {}, "kho_sua", true); });
    if (m.ds.length) html += "<div class=\"st-the\"><h3>📁 Video đang làm</h3><div class=\"st-ds\">" + m.ds.map(function (x) {
      return "<a href=\"#sx=" + x.id + "\"><div class=\"anh\" style=\"" + (x.anh ? "background-image:url(" + API + "/" + x.id + "/tep/" + encodeURIComponent(x.anh) + ")" : "") + "\">" + (x.anh ? "" : "🎬") + "</div><div class=\"ten\">" + h(x.ten) +
        "<small>" + x.so_canh + " cảnh · " + (BUOC.filter(function (b) { return b[0] === x.buoc; })[0] || ["", ""])[1] + (x.da_id ? " · đã ghép" : "") + "</small></div></a>"; }).join("") + "</div></div>";
    $("#stThan").innerHTML = html;
  }

  // ------------------------------------------------------------ các bước
  function ve() {
    if (!S.sx) return veDau();
    var d = S.sx, i0 = BUOC.map(function (b) { return b[0]; }).indexOf(S.buoc);
    $("#stTen").hidden = false; if (document.activeElement !== $("#stTen")) $("#stTen").value = d.ten || "";
    var xong = { y_tuong: !!d.canh.length, kich_ban: d.canh.length && d.canh.every(function (c) { return c.anh; }), hinh: d.canh.length && d.canh.every(function (c) { return c.anh_ok; }),
      video: d.canh.length && d.canh.every(function (c) { return c.video_ok; }), ghep: !!d.da_id };
    $("#stBuoc").hidden = false;
    $("#stBuoc").innerHTML = BUOC.map(function (b, i) { return "<button data-buoc=\"" + b[0] + "\" class=\"" + (b[0] === S.buoc ? "on" : (xong[b[0]] ? "xong" : "")) + "\"><i>" + (xong[b[0]] && b[0] !== S.buoc ? "✓" : i + 1) + "</i>" + b[1] + "</button>"; }).join("");
    veViec();
    ({ y_tuong: veYTuong, kich_ban: veKichBan, hinh: veHinh, video: veVideo, ghep: veGhep })[S.buoc]();
    void i0;
  }
  function chip(ten, ds, gt) { return "<div class=\"st-chip\" data-chip=\"" + ten + "\">" + ds.map(function (x) { return "<button data-gt=\"" + h(x[0]) + "\" class=\"" + (String(x[0]) === String(gt) ? "on" : "") + "\">" + h(x[1]) + "</button>"; }).join("") + "</div>"; }
  // Nghe thử: một câu mẫu chung, đọc sẵn và lưu trên máy nên bấm là phát (tốc độ đổi ngay trên trình duyệt)
  var CAU_MAU = "Xin chào, mình là giọng đọc cho video của bạn. Bạn nghe thử xem giọng này có hợp không nhé!";
  function ngheMau() {
    var g = y().giong || {}, tt = function (x) { var o = $("#ngheTT"); if (o) o.textContent = x; };
    if (S.am) { S.am.pause(); S.am = null; }
    var phat = function (src) {
      var am = S.am = new Audio(src); am.playbackRate = g.toc || 1.1; am.preservesPitch = true;
      var cham = setTimeout(function () { if (S.am === am) tt("Đang chuẩn bị giọng " + (g.ten || "") + "…"); }, 400);
      am.onplaying = function () { clearTimeout(cham); tt("🔊 Đang nghe: " + (g.ten || "giọng đã chọn")); };
      am.onended = function () { tt("Bấm vào giọng là nghe ngay"); };
      am.onerror = function () { clearTimeout(cham); if (S.am === am) { tt(""); bao("Chưa nghe được giọng này, thử lại sau ít giây.", true); } };
      am.play().catch(function () {});
    };
    if (g.nguon === "vieneu" || g.nguon === "edge") {
      if (!g.ten) return bao("Chọn một giọng trước đã.", true);
      return phat("/tisa-video/api/studio/giong-mau?n=" + g.nguon + "&t=" + encodeURIComponent(g.ten));
    }
    tt("Đang đọc thử…");
    return api("/" + S.sx.id + "/nghe-thu", { body: { giong: g, chu: CAU_MAU } }).then(function (r) {
      if (!r.ok) { tt(""); return bao(r.error, true); }
      phat(tep(r.tep));
    });
  }

  function veGiong() {
    var g = y().giong || {}, gm = S.meta.giong, html = "";
    var nguon = [];
    if (gm.vieneu && gm.vieneu.length) nguon.push(["vieneu", "🇻🇳 VieNeu · 3 miền, miễn phí"]);
    if (gm.edge && gm.edge.length) nguon.push(["edge", "Edge · miền Bắc"]);
    if (gm.eleven) nguon.push(["eleven", "ElevenLabs"]);
    if (gm.vieneu && gm.vieneu.length) nguon.push(["nhan_ban", "🎙 Nhân bản giọng của bạn"]);
    nguon.push(["tai_len", "⬆ Tải file giọng (HeyGen, thu âm…)"]);
    html += chip("nguon_giong", nguon, g.nguon);
    if (g.nguon === "vieneu" || g.nguon === "edge") {
      var ds = gm[g.nguon] || [], chon = ds.filter(function (x) { return x.ten === g.ten; })[0];
      html += "<div class=\"st-gchon\"><button class=\"st-play\" data-act=\"nghe_thu\" title=\"Nghe thử\">▶</button><div class=\"gian\"><small>Giọng đang chọn</small><b>" + h(chon ? chon.ten : "Chưa chọn") + "</b>" +
        (chon ? "<span>" + h(chon.gioi) + " · miền " + h(chon.mien) + (chon.kieu ? " · " + h(chon.kieu) : "") + "</span>" : "") + "</div>" +
        "<label class=\"st-toc\"><small>Tốc độ đọc <b id=\"tocSo\">" + (g.toc || 1.1) + "x</b></small><input type=\"range\" min=\"0.9\" max=\"1.3\" step=\"0.05\" value=\"" + (g.toc || 1.1) + "\" data-toc></label></div>" +
        "<p class=\"st-meo\" id=\"ngheTT\">👇 Bấm vào một giọng để nghe ngay và chọn.</p>";
      ["Nam", "Bắc", "Trung"].forEach(function (mien) {
        var nh = ds.filter(function (x) { return x.mien === mien; });
        if (!nh.length) return;
        html += "<div class=\"st-gnhom\"><div class=\"st-gnhom-ten\">Miền " + mien + " <small>" + nh.length + " giọng</small></div><div class=\"st-giong\">" + nh.map(function (x) {
          return "<button data-giong=\"" + h(x.ten) + "\" class=\"" + (x.ten === g.ten ? "on" : "") + "\"><i>" + (x.ten === g.ten ? "🔊" : "▶") + "</i><span><b>" + h(x.ten) + "</b><small>" + h(x.gioi) + (x.kieu ? " · " + h(x.kieu) : "") + "</small></span></button>"; }).join("") + "</div></div>";
      });
    }
    if (g.nguon === "tai_len") html += "<div class=\"st-gchon\"><div class=\"gian\"><b>" + (g.tep ? "✅ Đã có file giọng" : "Chưa có file giọng") + "</b><span>Tạo giọng ở HeyGen (hoặc tự thu âm), xuất file mp3/wav cả bài rồi tải lên. Giọng chạy suốt video, các cảnh nối theo thứ tự.</span></div><button class=\"tv-nut\" data-act=\"tai_giong\">⬆ " + (g.tep ? "Đổi file giọng" : "Tải file giọng") + "</button></div>";
    if (g.nguon === "nhan_ban") html += "<div class=\"st-gchon\">" + (g.mau ? "<button class=\"st-play\" data-act=\"nghe_thu\" title=\"Nghe thử\">▶</button>" : "") + "<div class=\"gian\"><b>" + (g.mau ? "✅ Đã có giọng mẫu" : "Chưa có giọng mẫu") + "</b><span>Tải 1 file 10-20 giây bạn tự nói rõ, không nhạc nền. Máy nhân bản đúng giọng này cho MỌI cảnh nên giọng đồng nhất từ đầu tới cuối.</span></div><button class=\"tv-nut\" data-act=\"tai_giong_mau\">⬆ " + (g.mau ? "Đổi giọng mẫu" : "Tải giọng mẫu") + "</button></div>";
    if (g.nguon === "eleven") html += "<div class=\"st-gchon\"><button class=\"st-play\" data-act=\"nghe_thu\" title=\"Nghe thử\">▶</button><div class=\"gian\"><b>ElevenLabs</b><span>Dùng giọng đã chọn trong TISA Agent &gt; Giọng nói.</span></div>" +
      "<label class=\"st-toc\"><small>Tốc độ đọc <b id=\"tocSo\">" + (g.toc || 1.1) + "x</b></small><input type=\"range\" min=\"0.9\" max=\"1.3\" step=\"0.05\" value=\"" + (g.toc || 1.1) + "\" data-toc></label></div><p class=\"st-meo\" id=\"ngheTT\"></p>";
    return html;
  }
  function muc(so, tieu, phu, than) {
    return "<section class=\"st-muc\"><div class=\"st-muc-so\">" + so + "</div><div class=\"st-muc-than\"><h3>" + tieu + "</h3>" + (phu ? "<p class=\"st-muc-phu\">" + phu + "</p>" : "") + than + "</div></section>";
  }
  function veYTuong() {
    var t = y(), m = S.meta, flow = t.che_do === "flow";
    var html = "<h2 class=\"st-h2\">Ý tưởng video</h2><p class=\"st-mo\">Chỉ cần gõ ý tưởng và chọn giọng. Những phần khác đã có sẵn lựa chọn hợp lý, AI lo phần còn lại.</p>";
    html += muc(1, "Bạn muốn làm video gì?", "",
      "<div class=\"st-loai\">" + m.mau.map(function (x) { return "<button class=\"" + (x.id === t.mau ? "on" : "") + "\" data-mau-chon=\"" + x.id + "\" title=\"" + h(x.huong || "") + "\">" + x.icon + " " + h(x.ten) + "</button>"; }).join("") + "</div>" +
      "<textarea class=\"st-y\" data-y=\"chu_de\" placeholder=\"Gõ ý tưởng bằng lời của bạn. Ví dụ: Quảng cáo serum vitamin C Mộc Lan cho chị em văn phòng 25-35 tuổi da xỉn màu, nhấn mạnh 7 ngày sáng da, có cô gái dùng thử buổi sáng trước khi đi làm…\">" + h(t.chu_de) + "</textarea>" +
      "<details class=\"st-them\"" + (t.doi_tuong || t.thong_diep || t.cta ? " open" : "") + "><summary>➕ Thêm chi tiết cho AI <small>(không bắt buộc)</small></summary><div class=\"st-3\">" +
      "<label class=\"st-o\"><span>Khán giả</span><input type=\"text\" data-y=\"doi_tuong\" value=\"" + h(t.doi_tuong) + "\" placeholder=\"chị em văn phòng 25-35\"></label>" +
      "<label class=\"st-o\"><span>Thông điệp chính</span><input type=\"text\" data-y=\"thong_diep\" value=\"" + h(t.thong_diep) + "\" placeholder=\"7 ngày da sáng rõ\"></label>" +
      "<label class=\"st-o\"><span>Kêu gọi cuối video</span><input type=\"text\" data-y=\"cta\" value=\"" + h(t.cta) + "\" placeholder=\"Nhắn tin để nhận ưu đãi\"></label></div>" +
      "<label class=\"st-o\" style=\"max-width:360px\"><span>Phong cách hình</span><select data-y=\"pc\">" + Object.keys(m.phong_cach).map(function (k) { return "<option value=\"" + k + "\"" + (k === t.pc ? " selected" : "") + ">" + h(m.phong_cach[k]) + "</option>"; }).join("") + "</select></label></details>");
    html += muc(2, "Gương mặt &amp; sản phẩm của thương hiệu", "Bấm chọn KOL/KOC và sản phẩm đã lưu trong kho: AI giữ đúng một khuôn mặt, đúng một sản phẩm ở mọi cảnh. Không chọn thì AI tự nghĩ nhân vật.",
      "<div id=\"khuKho\">" + veKhoChon() + "</div>");
    html += muc(3, "Độ dài và kiểu video", "",
      "<div class=\"st-luoi-o\"><div><div class=\"st-nhan\">Thời lượng</div>" + chip("dai", THOI.map(function (x) { return [x, x + " giây"]; }), t.dai) + "<p class=\"st-meo\">Khoảng " + Math.ceil(t.dai / 7) + " cảnh, mỗi cảnh 7-8 giây.</p></div>" +
      "<div><div class=\"st-nhan\">Khung hình</div>" + chip("ti_le", [["9:16", "📱 Dọc (TikTok, Reels)"], ["16:9", "🖥 Ngang (YouTube)"]], t.ti_le) + "</div>" +
      "<div><div class=\"st-nhan\">Lời trong video</div>" + chip("loi_thoai", [["dan", "🎙 Giọng đọc dẫn"], ["nhan_vat", "🗣 Nhân vật tự nói"], ["khong", "🎵 Không lời, chỉ nhạc"]], t.loi_thoai) + "</div>" +
      "<div><div class=\"st-nhan\">Thêm vào video</div><div class=\"st-hang\"><label class=\"tl-chk\"><input type=\"checkbox\" data-yc=\"phu_de\"" + (t.phu_de ? " checked" : "") + "><span>Phụ đề</span></label>" +
      "<label class=\"tl-chk\"><input type=\"checkbox\" data-yc=\"nhac\"" + (t.nhac ? " checked" : "") + "><span>Nhạc nền</span></label></div></div></div>");
    html += t.loi_thoai === "khong" ? muc(4, "Giọng đọc", "Video không lời nên không cần giọng đọc. Muốn có giọng thì chọn \"Giọng đọc dẫn\" ở mục 3.", "") :
      muc(4, "Chọn giọng đọc", t.loi_thoai === "nhan_vat" ? "Nhân vật tự nói trong clip Veo. Giọng này dùng để đọc lời dẫn và phụ đề khi cần." : "", "<div id=\"khuGiong\">" + veGiong() + "</div>");
    var gfl = t.che_do === "gflow", sg = !flow && !gfl;
    html += muc(5, "Ai tạo hình và video?", "Đề xuất chọn A hoặc B. C là cách cũ, chậm hơn, chỉ dùng khi A và B không được.",
      "<div class=\"st-cach\" data-chip=\"che_do\">" +
      "<button data-gt=\"snapgen\" class=\"" + (sg ? "on" : "") + "\"><b>A · ⚡ API SnapGen <small>(đề xuất)</small></b><span>Dán khoá SnapGen một lần. Tạo ảnh và video Veo 3.1, chạy song song 3 cảnh, không cần trình duyệt. Trừ credit SnapGen.</span>" + (m.snapgen ? "" : "<em>Chưa kết nối SnapGen</em>") + "</button>" +
      "<button data-gt=\"gflow\" class=\"" + (gfl ? "on" : "") + "\"><b>B · 🚀 Google Flow nhanh (gflow) <small>(đề xuất)</small></b><span>Đăng nhập tài khoản Google có gói Flow một lần. Máy chạy ngầm, không mở cửa sổ, tự tạo ảnh và clip Veo rồi tự tải về. Dùng tín dụng Flow của bạn (Veo Lite khoảng 10 tín dụng một clip).</span>" + (m.gflow ? "" : "<em>Chưa cài gflow</em>") + "</button>" +
      "<button data-gt=\"flow\" class=\"" + (flow ? "on" : "") + "\"><b>C · 🌐 AI điều khiển Chrome trên Flow</b><span>AI mở cửa sổ Chrome và bấm từng nút trên Flow như người. Chậm hơn, làm từng cảnh. Dùng tín dụng Flow, không cần SnapGen.</span></button></div>" +
      (gfl ? "<div id=\"khuGflow\" class=\"st-flow\" style=\"margin-top:10px\">Đang kiểm gflow…</div>" : ""));
    html += "<div class=\"st-cuoi\"><button class=\"tv-nut nhe nho\" data-act=\"xoa_sx\">🗑 Xoá video này</button><span class=\"gian\"></span>" +
      "<button class=\"tv-nut lon st-phu\" data-act=\"tat_ca\"><b>🚀 Làm toàn bộ tự động</b><small>AI làm hết, không dừng lại hỏi</small></button>" +
      "<button class=\"tv-nut chinh lon st-phu\" data-act=\"viet_kb\"><b>✍️ AI viết kịch bản →</b><small>Bạn xem và duyệt từng bước</small></button></div>";
    $("#stThan").innerHTML = html;
    if (gfl) veGflow();
  }
  function veKichBan() {
    var d = S.sx;
    if (!d.canh.length) {
      $("#stThan").innerHTML = "<div class=\"st-the st-xong\"><h2>Chưa có kịch bản</h2><p class=\"st-mo\">Quay lại bước Ý tưởng và bấm AI viết kịch bản, hoặc thêm cảnh tay.</p><button class=\"tv-nut chinh\" data-act=\"viet_kb\">✍️ AI viết kịch bản</button> <button class=\"tv-nut\" data-act=\"them_canh\">+ Thêm cảnh tay</button></div>";
      return;
    }
    var tong = d.canh.reduce(function (a, c) { return a + (+c.dai || 0); }, 0);
    var html = "<h2 class=\"st-h2\">2. " + h(d.tieu_de || "Kịch bản") + "</h2><p class=\"st-mo\">" + h(d.tom_tat || "") + " · " + d.canh.length + " cảnh · ~" + Math.round(tong) + " giây. Sửa thẳng vào chữ, hoặc gõ góp ý để AI viết lại.</p>";
    html += "<div class=\"st-the\"><h3>Nhân vật · Sản phẩm · Bối cảnh <span class=\"gian\"></span><button class=\"tv-nut nho\" data-act=\"them_tt\">+ Thêm</button><button class=\"tv-nut nho chinh\" data-act=\"kho_chon\">📚 Chọn từ kho thương hiệu</button><button class=\"tv-nut nho nhe\" data-act=\"thu_vien\">🗂 Từ video cũ</button></h3>" +
      "<p class=\"st-meo\" style=\"margin:-4px 0 10px\">Ảnh tham chiếu giữ nhân vật, sản phẩm giống nhau ở mọi cảnh. Có ảnh thật (ảnh sản phẩm, ảnh người mẫu) thì tải lên; chưa có thì để AI tạo.</p><div class=\"st-tt\">" +
      d.thuc_the.map(function (x, i) {
        return "<div class=\"st-tt-o\" data-tt=\"" + i + "\"><div class=\"anh\" style=\"" + (x.anh ? "background-image:url(" + tep(x.anh) + ")" : "") + "\">" + (x.anh ? "" : "Chưa có ảnh tham chiếu") + "</div>" +
          "<div class=\"st-hang\"><select data-ttk=\"loai\">" + Object.keys(LOAI_TT).map(function (k) { return "<option value=\"" + k + "\"" + (k === x.loai ? " selected" : "") + ">" + LOAI_TT[k] + "</option>"; }).join("") + "</select>" +
          (x.loai === "nhan_vat" ? "<select data-ttk=\"vai\" title=\"Vai trong video\"><option value=\"\">Vai…</option>" + Object.keys(VAI).map(function (k) { return "<option value=\"" + k + "\"" + (k === x.vai ? " selected" : "") + ">" + VAI[k].split(" · ")[0] + "</option>"; }).join("") + "</select>" : "") +
          (x.kho_id ? "<span class=\"st-kho-nhan\" title=\"Lấy từ kho thương hiệu\">📚 Kho</span>" : "") + "</div>" +
          "<input data-ttk=\"ten\" value=\"" + h(x.ten) + "\" placeholder=\"Tên\"><textarea data-ttk=\"mo_ta\" placeholder=\"Mô tả ngoại hình\">" + h(x.mo_ta) + "</textarea>" +
          "<details><summary class=\"st-meo\">Mô tả tiếng Anh cho AI vẽ · Ghi chú cho AI</summary><textarea data-ttk=\"mo_ta_en\">" + h(x.mo_ta_en) + "</textarea><textarea data-ttk=\"ghi_chu\" placeholder=\"Ghi chú cho AI: điểm nổi bật sản phẩm, câu cửa miệng, cách nói của KOL…\">" + h(x.ghi_chu || "") + "</textarea>" +
          (x.loai === "nhan_vat" ? "<textarea data-ttk=\"giong\" placeholder=\"Giọng nói cố định (tiếng Anh), vd: warm young female voice, Southern Vietnamese accent\">" + h(x.giong || "") + "</textarea>" : "") + "</details>" +
          "<div class=\"st-hang\"><button class=\"tv-nut nho\" data-act=\"tai_tt\">⬆ Tải ảnh</button>" + (taoDuoc() ? "<button class=\"tv-nut nho nhe\" data-act=\"tao_tt\"" + (dangChay() ? " disabled" : "") + ">🎨 AI tạo</button>" : "") + "<button class=\"tv-nut nho nhe\" data-act=\"luu_kho\" title=\"" + (x.kho_id ? "Cập nhật mẫu này trong kho (tên, mô tả, ảnh)" : "Lưu vào kho để video sau bấm chọn là dùng") + "\">" + (x.kho_id ? "⭐ Cập nhật kho" : "⭐ Lưu vào kho") + "</button><span class=\"gian\"></span><button class=\"tv-nut nho nhe nguy\" data-act=\"xoa_tt\" title=\"Bỏ khỏi video này (kho vẫn giữ)\">✕</button></div></div>"; }).join("") + "</div></div>";
    var tt = d.thuc_the;
    html += "<div class=\"st-the\"><h3>Các cảnh <span class=\"gian\"></span><button class=\"tv-nut nho\" data-act=\"them_canh\">+ Thêm cảnh</button></h3>" + d.canh.map(function (c, i) {
      var n = soChu(c.loi), toiDa = Math.round((+c.dai || 7) * 2.7);
      return "<div class=\"st-canh\" data-c=\"" + i + "\"><div class=\"st-canh-dau\"><span class=\"so\">" + (i + 1) + "</span><b>Cảnh " + (i + 1) + "</b>" +
        "<select data-ck=\"dai\" title=\"Độ dài cảnh\">" + [3, 4, 5, 6, 7, 7.5].map(function (v) { return "<option value=\"" + v + "\"" + (+c.dai === v ? " selected" : "") + ">" + v + " giây</option>"; }).join("") + "</select><span class=\"gian\"></span>" +
        "<button class=\"st-ic\" data-act=\"len\" title=\"Đưa lên\">↑</button><button class=\"st-ic\" data-act=\"xuong\" title=\"Đưa xuống\">↓</button><button class=\"st-ic nguy\" data-act=\"xoa_canh\" title=\"Xoá cảnh\">🗑</button></div>" +
        "<label class=\"st-o\"><span>🎙 Lời đọc</span><textarea class=\"loi-tt\" data-ck=\"loi\" placeholder=\"Lời thoại / lời dẫn tiếng Việt\">" + h(c.loi) + "</textarea></label>" +
        "<div class=\"dem" + (n > toiDa ? " qua" : "") + "\">" + n + " chữ" + (n > toiDa ? " · hơi dài cho " + c.dai + " giây (nên ≤ " + toiDa + ")" : "") + "</div>" +
        (tt.length ? "<div class=\"st-ttc\"><small>Xuất hiện trong cảnh:</small>" + tt.map(function (x) { var on = (c.thuc_the || []).indexOf(x.ma) >= 0; return "<button data-act=\"bat_tt\" data-ma=\"" + h(x.ma) + "\" class=\"" + (on ? "on" : "") + "\">" + (on ? "✓ " : "+ ") + h(x.ten || x.ma) + "</button>"; }).join("") + "</div>" : "") +
        "<details><summary>⚙️ Chữ trên màn hình, góc máy, prompt cho AI</summary>" +
        "<div class=\"st-2\"><label class=\"st-o\"><span>🔤 Chữ to trên màn hình</span><input data-ck=\"chu\" value=\"" + h(c.chu) + "\" placeholder=\"Không bắt buộc\"></label>" +
        "<label class=\"st-o\"><span>🎥 Góc máy</span><input data-ck=\"goc_may\" value=\"" + h(c.goc_may) + "\" placeholder=\"cận, trung, toàn…\"></label></div>" +
        "<label class=\"st-o\"><span>🖼 Prompt hình (tiếng Anh, AI dùng để vẽ khung đầu)</span><textarea data-ck=\"hinh\">" + h(c.hinh) + "</textarea></label>" +
        "<label class=\"st-o\"><span>🎬 Chuyển động, máy quay (tiếng Anh)</span><textarea data-ck=\"chuyen_dong\">" + h(c.chuyen_dong) + "</textarea></label></details>" +
        "</div>"; }).join("") + "</div>";
    html += "<div class=\"st-the\"><h3>💬 Chưa ưng? Góp ý để AI viết lại</h3><textarea class=\"st-in\" id=\"gopY\" placeholder=\"Ví dụ: hook mạnh hơn, thêm cảnh khách hàng cười, đổi nhân vật thành nam 30 tuổi, rút còn 4 cảnh…\" style=\"min-height:60px\"></textarea>" +
      "<div class=\"st-hang\" style=\"margin-top:8px\"><span class=\"gian\"></span><button class=\"tv-nut\" data-act=\"gop_y\">✍️ AI sửa theo góp ý</button></div></div>";
    var thieu = d.thuc_the.filter(function (x) { return !x.anh; }).length;
    html += "<div class=\"st-cuoi\"><button class=\"tv-nut nhe\" data-buoc=\"y_tuong\">← Ý tưởng</button><span class=\"gian\"></span>" +
      "<button class=\"tv-nut chinh lon\" data-act=\"duyet_kb\"" + (dangChay() ? " disabled" : "") + ">✅ Duyệt kịch bản, tạo hình" + (thieu ? " (kèm " + thieu + " ảnh tham chiếu)" : "") + " →</button></div>";
    $("#stThan").innerHTML = html;
  }
  function loiDe(loi) {
    var l = String(loi), ngan = "Tạo chưa được, bấm Tạo lại.";
    if (/INSUFFICIENT|credit|balance|402/i.test(l)) ngan = "Hết credit SnapGen. Nạp thêm rồi bấm Tạo lại.";
    else if (/INVALID_FILE|content type|ảnh tham chiếu/i.test(l)) ngan = "Ảnh tham chiếu bị từ chối. Bấm Tạo lại.";
    else if (/safety|policy|blocked|moderat/i.test(l)) ngan = "Bị chặn vì nội dung nhạy cảm. Sửa prompt ✏️ rồi tạo lại.";
    else if (/quá lâu|timeout|timed out/i.test(l)) ngan = "Chờ quá lâu. Bấm Tạo lại.";
    else if (/401|403|khoá|key/i.test(l)) ngan = "Khoá SnapGen chưa đúng. Kiểm tra ở TISA Agent > Kết nối.";
    return "<details class=\"loi\"><summary>⚠️ " + h(ngan) + "</summary><small>" + h(l) + "</small></details>";
  }
  function theCanh(c, i, loai) {
    var co = loai === "anh" ? c.anh : c.video, ok = loai === "anh" ? c.anh_ok : c.video_ok, dang = loai === "anh" ? c.tt_anh === "dang" : c.tt_video === "dang";
    var loi = loai === "anh" ? (c.tt_anh === "loi" && c.loi_anh) : (c.tt_video === "loi" && c.loi_video);
    var nen = loai === "anh" || !co ? (c.anh ? "background-image:url(" + tep(c.anh) + ")" : "") : "";
    var flow = loai === "video" && y().che_do === "flow";
    return "<div class=\"st-ac" + (ok ? " ok" : "") + "\" data-c=\"" + i + "\"><div class=\"khung\" style=\"" + nen + "\"><span class=\"nhan" + (ok ? " ok" : "") + "\">Cảnh " + (i + 1) + (ok ? " ✓ đã duyệt" : "") + "</span>" +
      (loai === "video" && co ? "<video src=\"" + tep(c.video) + "\" controls playsinline preload=\"metadata\"></video>" : "") +
      (!co && !nen ? (dang ? "<span class=\"dang\">Đang tạo…</span>" : "Chưa có") : "") + (dang && (co || nen) ? "<span class=\"nhan\" style=\"top:auto;bottom:8px\">⏳ " + h(c.buoc_video || "Đang tạo") + "</span>" : "") + "</div>" +
      "<div class=\"than\"><p>" + h(c.loi || c.chu || "") + "</p>" + (loi ? loiDe(loi) : "") +
      (S.sua[loai + c.id] ? "<textarea data-sua=\"" + loai + "\">" + h(loai === "anh" ? c.hinh : c.chuyen_dong) + "</textarea>" : "") +
      "<div class=\"nut\">" + (co && !ok ? "<button class=\"tv-nut nho chinh\" data-act=\"duyet_" + loai + "\">✅ Duyệt</button>" : "") + (co && ok ? "<button class=\"tv-nut nho nhe\" data-act=\"bo_duyet_" + loai + "\">Bỏ duyệt</button>" : "") +
      (flow ? "<button class=\"tv-nut nho\" data-act=\"tao_video\"" + (dangChay() ? " disabled" : "") + ">" + (co ? "🔁 AI làm lại" : "🤖 AI làm") + "</button><button class=\"st-ic\" data-act=\"chep_prompt\" title=\"Chép prompt để tự làm tay\">📋</button>" :
        (taoDuoc() && (loai === "anh" || c.anh || y().che_do === "gflow") ? "<button class=\"tv-nut nho\" data-act=\"tao_" + loai + "\"" + (dangChay() ? " disabled" : "") + ">" + (co ? "🔁 Tạo lại" : "🎨 Tạo") + "</button>" : "")) +
      "<span class=\"gian\"></span><button class=\"st-ic\" data-act=\"sua_" + loai + "\" title=\"Sửa prompt rồi tạo lại\">✏️</button><button class=\"st-ic\" data-act=\"tai_" + loai + "\" title=\"Tải " + (loai === "anh" ? "ảnh" : "clip") + " của bạn lên\">⬆</button></div></div></div>";
  }
  function veHinh() {
    var d = S.sx, ngang = y().ti_le === "16:9", n = d.canh.filter(function (c) { return c.anh; }).length, ok = d.canh.filter(function (c) { return c.anh_ok; }).length;
    var html = "<h2 class=\"st-h2\">3. Duyệt hình từng cảnh</h2><p class=\"st-mo\">Ảnh khung đầu quyết định nhân vật, bối cảnh, bố cục của clip. Duyệt ảnh ưng ý; chưa ưng thì sửa prompt ✏️ rồi tạo lại, hoặc tải ảnh của bạn ⬆. " + n + "/" + d.canh.length + " cảnh có ảnh, " + ok + " đã duyệt.</p>";
    html += "<div class=\"st-hang\" style=\"margin-bottom:12px\">" + (taoDuoc() ? "<button class=\"tv-nut\" data-act=\"tao_anh_thieu\"" + (dangChay() ? " disabled" : "") + ">🎨 Tạo ảnh các cảnh còn thiếu</button>" : "<span class=\"st-meo\">Chưa có khoá SnapGen: tải ảnh khung đầu của bạn lên từng cảnh (hoặc tạo ảnh trên Flow / ChatGPT).</span>") +
      "<span class=\"gian\"></span><button class=\"tv-nut nhe\" data-act=\"duyet_het_anh\">✅ Duyệt tất cả ảnh đang có</button></div>";
    html += "<div class=\"st-anh-luoi" + (ngang ? " ngang" : "") + "\">" + d.canh.map(function (c, i) { return theCanh(c, i, "anh"); }).join("") + "</div>";
    html += "<div class=\"st-cuoi\"><button class=\"tv-nut nhe\" data-buoc=\"kich_ban\">← Kịch bản</button><span class=\"gian\"></span><button class=\"tv-nut chinh lon\" data-act=\"sang_video\"" + (ok || y().che_do === "flow" ? "" : " disabled") + ">🎬 " + (y().che_do === "flow" ? "Sang bước AI làm clip trên Flow" : "Tạo video " + ok + " cảnh đã duyệt") + " →</button></div>";
    $("#stThan").innerHTML = html;
  }
  function veVideo() {
    var d = S.sx, flow = y().che_do === "flow", ngang = y().ti_le === "16:9", n = d.canh.filter(function (c) { return c.video; }).length, ok = d.canh.filter(function (c) { return c.video_ok; }).length;
    var html = "<h2 class=\"st-h2\">4. Video từng cảnh</h2><p class=\"st-mo\">" + n + "/" + d.canh.length + " cảnh có clip, " + ok + " đã duyệt. Xem từng clip: ưng thì ✅, chưa ưng thì sửa chuyển động ✏️ rồi tạo lại.</p>";
    if (flow) {
      var fl = S.flow || {}, daVao = fl.mo && fl.flow && fl.dang_nhap;
      html += "<div class=\"st-flow\"><div class=\"st-hang\"><b style=\"font-size:15px\">🌐 AI tự làm clip trên Google Flow</b><span class=\"gian\"></span>" +
        "<span class=\"st-fl-tt " + (daVao ? "ok" : "") + "\">" + (daVao ? "✅ Flow đã sẵn sàng" : fl.mo ? "⏳ Chưa thấy đăng nhập Flow" : "○ Chưa mở Flow") + "</span></div>" +
        "<ol><li>Bấm <b>Mở Flow để đăng nhập</b>: một cửa sổ Chrome riêng của TISA Agent mở trang Flow. Anh đăng nhập tài khoản Google của mình (chỉ lần đầu, lần sau tự nhớ).</li>" +
        "<li>Bấm <b>🤖 AI làm clip trên Flow</b>: AI tự tạo dự án, tải ảnh khung đầu, dán prompt, bấm tạo, chờ xong rồi đưa clip về đúng cảnh. Anh/chị xem được AI làm trong cửa sổ Flow.</li>" +
        "<li>Gặp CAPTCHA hay xác minh: AI dừng, báo anh/chị tự làm, xong AI làm tiếp. Dùng credit Flow trong tài khoản Google của anh.</li></ol>" +
        "<div class=\"st-hang\" style=\"margin-top:10px\"><button class=\"tv-nut\" data-act=\"flow_mo\">🌐 Mở Flow để đăng nhập</button>" +
        "<button class=\"tv-nut chinh\" data-act=\"flow_lam\"" + (dangChay() ? " disabled" : "") + ">🤖 AI làm clip " + (d.canh.length - n) + " cảnh còn thiếu trên Flow</button>" +
        "<span class=\"gian\"></span><button class=\"tv-nut nhe\" data-act=\"duyet_het_video\">✅ Duyệt tất cả clip</button></div>" +
        "<details class=\"st-them\" style=\"margin-top:8px\"><summary>Tự làm tay trên Flow (chép prompt, tải ảnh, tải clip lên)</summary><div class=\"st-hang\"><a class=\"tv-nut nho\" href=\"https://labs.google/fx/tools/flow\" target=\"_blank\" rel=\"noopener\">Mở Flow ở tab mới</a><a class=\"tv-nut nho nhe\" href=\"" + API + "/" + d.id + "/flow.txt\">⬇ Tải gói prompt (.txt)</a></div></details></div>";
      if (!S.flowHoi) { S.flowHoi = 1; hoiFlow("trang_thai"); }
    }
    else html += "<div class=\"st-hang\" style=\"margin-bottom:12px\"><button class=\"tv-nut\" data-act=\"tao_video_thieu\"" + (dangChay() || !taoDuoc() ? " disabled" : "") + ">🎬 Tạo video các cảnh còn thiếu</button><span class=\"st-meo\">" + (y().che_do === "gflow" ? "Veo Lite qua gflow (Google Flow của bạn), khoảng 2 phút mỗi cảnh, làm lần lượt." : "Veo 3.1 qua SnapGen, mỗi cảnh 1-4 phút, chạy song song 3 cảnh.") + "</span><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-act=\"duyet_het_video\">✅ Duyệt tất cả clip</button></div>";
    html += "<div class=\"st-anh-luoi" + (ngang ? " ngang" : "") + "\">" + d.canh.map(function (c, i) { return theCanh(c, i, "video"); }).join("") + "</div>";
    html += "<div class=\"st-cuoi\"><button class=\"tv-nut nhe\" data-buoc=\"hinh\">← Hình</button><span class=\"gian\"></span><button class=\"tv-nut chinh lon\" data-buoc=\"ghep\"" + (n ? "" : " disabled") + ">🎙 Sang giọng & ghép →</button></div>";
    $("#stThan").innerHTML = html;
  }
  function veGhep() {
    var d = S.sx, g = y().giong || {}, coLoi = d.canh.some(function (c) { return c.loi; }), daDoc = d.canh.filter(function (c) { return c.giong; }).length;
    var html = "<h2 class=\"st-h2\">5. Giọng đọc và ghép video</h2>";
    if (d.da_id) html += "<div class=\"st-the st-xong\"><h2>🎉 Video đã ghép xong</h2><p class=\"st-mo\">Đã có đủ cảnh, chuyển cảnh, giọng, phụ đề, nhạc nền trong Trình dựng video. Mở ra xem, chỉnh màu, thêm graphic rồi bấm Xuất video.</p>" +
      "<a class=\"tv-nut chinh lon\" href=\"/tisa-video/#da=" + d.da_id + "\">✂️ Mở trong Trình dựng video để xem và xuất</a> <button class=\"tv-nut lon\" data-act=\"ghep\"" + (dangChay() ? " disabled" : "") + ">🔁 Ghép lại (tạo bản mới)</button></div>";
    html += "<div class=\"st-the\"><h3>🎙 Giọng đọc</h3><div id=\"khuGiong\">" + veGiong() + "</div>" +
      (coLoi && g.nguon !== "tai_len" && g.nguon !== "khong" ? "<div class=\"st-hang\" style=\"margin-top:12px\"><button class=\"tv-nut\" data-act=\"doc_loi\"" + (dangChay() ? " disabled" : "") + ">🔊 Đọc lời thoại " + d.canh.length + " cảnh</button><span class=\"st-meo\">" + daDoc + "/" + d.canh.filter(function (c) { return c.loi; }).length + " cảnh đã đọc. Đổi giọng hoặc sửa lời thì bấm đọc lại.</span></div>" : "") + "</div>";
    var nvNoi = d.canh.filter(function (c) { return c.video && c.loi && (c.noi === "nhan_vat" || (!c.noi && y().loi_thoai === "nhan_vat")); }), daDB = d.canh.filter(function (c) { return c.dong_bo; }).length;
    if (nvNoi.length) html += "<div class=\"st-the\"><h3>🔁 Đồng bộ giọng nhân vật</h3><p class=\"st-mo\">Veo tự đặt giọng mới cho mỗi clip nên mỗi cảnh một giọng. Bấm để máy đọc lại lời của " + nvNoi.length + " cảnh nhân vật nói bằng đúng MỘT giọng đang chọn ở trên (" + (g.nguon === "nhan_ban" ? "giọng mẫu của bạn" : h(g.ten || "")) + "), khớp vào đúng đoạn đang nói và giữ tiếng nền. Chạy trên máy, không tốn credit.</p>" +
      "<div class=\"st-hang\"><button class=\"tv-nut chinh\" data-act=\"dong_bo\"" + (dangChay() ? " disabled" : "") + ">🔁 " + (daDB ? "Đồng bộ lại" : "Đồng bộ giọng") + " " + nvNoi.length + " cảnh</button>" +
      (daDB ? "<span class=\"st-meo\">✅ " + daDB + " cảnh đã đồng bộ. Đổi giọng thì bấm lại, rồi Ghép lại.</span><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-act=\"bo_dong_bo\"" + (dangChay() ? " disabled" : "") + ">↩ Trả giọng gốc Veo</button>" : "") + "</div></div>";
    if (daDoc) html += "<div class=\"st-the\"><h3>Nghe từng cảnh</h3>" + d.canh.map(function (c, i) { return c.giong ? "<div class=\"st-hang\" style=\"margin-bottom:6px\"><b style=\"width:70px\">Cảnh " + (i + 1) + "</b><audio class=\"st-am\" style=\"flex:1\" controls preload=\"none\" src=\"" + tep(c.giong) + "\"></audio><span class=\"st-meo\">" + (c.giong_dai || "") + "s</span></div>" : ""; }).join("") + "</div>";
    var thieu = d.canh.filter(function (c) { return !c.video; }).length;
    html += "<div class=\"st-cuoi\"><button class=\"tv-nut nhe\" data-buoc=\"video\">← Video</button><span class=\"gian\"></span>" + (thieu ? "<span class=\"st-meo\">" + thieu + " cảnh chưa có clip sẽ dùng ảnh có zoom nhẹ.</span>" : "") +
      (d.da_id ? "" : "<button class=\"tv-nut chinh lon\" data-act=\"ghep\"" + (dangChay() ? " disabled" : "") + ">🎬 Ghép thành video hoàn chỉnh</button>") + "</div>";
    $("#stThan").innerHTML = html;
  }

  // ------------------------------------------------------------ thao tác
  function canh(e) { var o = e.closest("[data-c]"); return o ? S.sx.canh[+o.dataset.c] : null; }
  function taiTep(cho, accept) {
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = accept;
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      var fd = new FormData(); fd.append("cho", cho); fd.append("tep", f);
      bao("Đang tải lên " + f.name + "…");
      luu().then(function () { return api("/" + S.sx.id + "/tai-len", { form: fd }); }).then(function (r) { if (!r.ok) return bao(r.error || "Không tải lên được", true); bao("Đã tải lên."); S.sx = r.sx; ve(); });
    };
    inp.click();
  }
  function taoDuoc() { return S.meta.snapgen || y().che_do === "gflow"; }
  function hoiGflow(lam) {
    var o = lam ? { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ lam: lam }) } : { credentials: "same-origin" };
    return fetch("/tisa-video/api/gflow", o).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) { bao(r.error || "gflow lỗi", true); return r; }
      S.gflow = r.gflow || {}; S.meta.gflow = !!S.gflow.cai; if (r.bao) bao(r.bao); return r;
    });
  }
  function veGflow(daCo) {
    var k = $("#khuGflow"); if (!k) return;
    (daCo ? Promise.resolve() : hoiGflow()).then(function () {
      var g = S.gflow || {}, k2 = $("#khuGflow"); if (!k2) return;
      var tt = !g.cai ? (g.dang_cai ? "⏳ Đang cài: " + h(g.buoc_cai || "") : "○ Máy chưa cài gflow" + (g.loi_cai ? " · lỗi: " + h(g.loi_cai) : "")) :
        g.dang_dang_nhap ? "⏳ Cửa sổ Chrome đăng nhập Google Flow đang mở. Đăng nhập xong, vào tới màn hình làm việc của Flow là nó tự đóng." :
        g.dang_nhap ? "✅ Đã đăng nhập · " + h(g.tai_khoan || "") + (g.tin_dung != null ? " · còn " + g.tin_dung + " tín dụng Flow" : " · bấm Kiểm lại để xem tín dụng") :
        "○ Chưa đăng nhập Google Flow" + (g.loi_dang_nhap ? " · " + h(g.loi_dang_nhap) : "");
      k2.innerHTML = "<div class=\"st-hang\"><b>B · gflow</b><span class=\"st-fl-tt " + (g.dang_nhap ? "ok" : "") + "\">" + tt + "</span><span class=\"gian\"></span>" +
        (!g.cai && !g.dang_cai ? "<button class=\"tv-nut chinh nho\" data-act=\"gf_cai\">⬇ Cài gflow (một lần, ~3 phút)</button>" : "") +
        (g.cai && !g.dang_nhap && !g.dang_dang_nhap ? "<button class=\"tv-nut chinh nho\" data-act=\"gf_dn\">🔑 Đăng nhập Google Flow</button>" : "") +
        "<button class=\"tv-nut nhe nho\" data-act=\"gf_kiem\">↻ Kiểm lại</button>" +
        (g.cai && g.dang_nhap ? "<button class=\"tv-nut nhe nho\" data-act=\"gf_dongy\" title=\"Chỉ cần khi tải video lên Flow (đổi người, đổi trang phục giữ chuyển động). Flow hỏi một lần: chủ tài khoản tự gõ xác nhận trong Terminal.\">📝 Đồng ý tải video lên</button>" : "") + "</div>" +
        "<p class=\"st-meo\" style=\"margin:6px 0 0\">gflow là công cụ mã nguồn mở (gflow-cli), không phải của Google. Nó dùng chính phiên đăng nhập Flow của bạn nên điều khoản của Google áp dụng. Hết tín dụng thì gflow tự dừng trước khi tạo, không mất gì. Clip dọc 9:16 chạy ngầm, không bật cửa sổ.</p>";
      if (g.dang_cai || g.dang_dang_nhap) setTimeout(veGflow, 4000);
    });
  }
  function hoiChiPhi(so_anh, so_video, tiep) {
    if (y().che_do === "gflow") {
      moHop("<h3>Xác nhận tạo bằng Google Flow (gflow)</h3><p>Lượt này sẽ tạo <b>" + (so_anh ? so_anh + " ảnh" : "") + (so_anh && so_video ? " và " : "") + (so_video ? so_video + " clip Veo Lite 8 giây" : "") + "</b> trong tài khoản Google Flow của bạn" + (S.gflow && S.gflow.tin_dung != null ? " (đang còn " + S.gflow.tin_dung + " tín dụng)" : "") + ". Clip Veo Lite khoảng 10 tín dụng một clip.</p>" +
        "<div class=\"hang\"><button class=\"tv-nut nhe\" data-dong>Huỷ</button><button class=\"tv-nut chinh\" id=\"cpOk\">Đồng ý tạo</button></div>");
      $("#cpOk").onclick = function () { dongHop(); tiep(); };
      return;
    }
    moHop("<h3>Xác nhận tạo bằng SnapGen</h3><p>Lượt này sẽ tạo <b>" + (so_anh ? so_anh + " ảnh" : "") + (so_anh && so_video ? " và " : "") + (so_video ? so_video + " video Veo 8 giây" : "") + "</b>, trừ credit trong tài khoản SnapGen của bạn. Video Veo tốn credit nhiều hơn ảnh.</p>" +
      "<div class=\"hang\"><button class=\"tv-nut nhe\" data-dong>Huỷ</button><button class=\"tv-nut chinh\" id=\"cpOk\">Đồng ý tạo</button></div>");
    $("#cpOk").onclick = function () { dongHop(); tiep(); };
  }
  function hoiFlow(lam) {
    return api("/" + S.sx.id + "/flow", { body: { lam: lam } }).then(function (r) {
      if (!r.ok) { bao(r.error || "Không mở được Flow", true); return r; }
      var cu = JSON.stringify(S.flow || {}); S.flow = r.flow || {};
      if (JSON.stringify(S.flow) !== cu && S.buoc === "video" && !dangChay()) ve();
      return r;
    });
  }
  function vietKichBan(gop) {
    if (!y().chu_de.trim() && !gop) { bao("Gõ ý tưởng trước đã.", true); return; }
    var nut = $$("[data-act=viet_kb],[data-act=gop_y]"); nut.forEach(function (b) { b.disabled = true; b.textContent = "AI đang viết kịch bản…"; });
    luu().then(function () { return api("/" + S.sx.id + "/kich-ban", { body: { gop_y: gop || "" } }); }).then(function (r) {
      if (!r.ok) { bao(r.error || "AI chưa viết được", true); ve(); return; }
      S.buoc = "kich_ban"; S.sx = r.sx; S.viec = r.viec || {}; ve(); luuSau(); window.scrollTo(0, 0); bao("AI đã viết " + r.sx.canh.length + " cảnh. Đọc, sửa rồi bấm Duyệt.");
    });
  }
  function doiBuoc(b) { S.buoc = b; ve(); luuSau(); window.scrollTo(0, 0); }
  function thaoTac(a, e) {
    var d = S.sx, c = d ? canh(e) : null, tt = d && e.closest("[data-tt]") ? d.thuc_the[+e.closest("[data-tt]").dataset.tt] : null;
    if (a === "moi") return api("", { body: { mau: e.dataset.mau } }).then(function (r) { if (!r.ok) return bao(r.error, true); location.hash = "sx=" + r.sx.id; });
    if (a === "dung") return api("/" + d.id + "/dung", { body: {} }).then(function () { bao("Sẽ dừng sau cảnh đang tạo."); });
    if (a === "an_loi") { S.viec = {}; veViec(); return; }
    if (a === "viet_kb") return vietKichBan("");
    if (a === "gop_y") { var g = $("#gopY").value.trim(); if (!g) return bao("Gõ góp ý trước đã.", true); return vietKichBan(g); }
    if (a === "tat_ca") {
      if (!y().chu_de.trim()) return bao("Gõ ý tưởng trước đã.", true);
      var so = d.canh.length || Math.ceil(y().dai / 7);
      var lam = function () { S.buoc = "ghep"; bao("AI đang viết kịch bản rồi tạo hình, video, giọng, ghép. Có thể mất 5-15 phút."); chay("tat_ca", { tu_dong: true, ten: "làm toàn bộ video", sau: function () { S.buoc = "ghep"; ve(); } }).then(ve); };
      if (y().che_do === "flow") return hoiFlow("trang_thai").then(function (r) { var f = (r && r.flow) || {}; if (!(f.mo && f.flow && f.dang_nhap)) { hoiFlow("mo"); return bao("Đăng nhập Google trong cửa sổ Flow vừa mở, rồi bấm Làm toàn bộ tự động lần nữa.", true); } lam(); });
      return hoiChiPhi(so + d.thuc_the.filter(function (x) { return !x.anh; }).length + 3, so, lam);
    }
    if (a === "xoa_sx") { if (!confirm("Xoá video Studio này? Ảnh, clip đã tạo cũng bị xoá.")) return; return api("/" + d.id + "/xoa", { body: {} }).then(function () { location.hash = ""; }); }
    if (a === "nghe_thu") return ngheMau();
    if (a === "tai_giong") return taiTep("giong", "audio/*");
    if (a === "tai_giong_mau") return taiTep("giongmau", "audio/*");
    if (a === "them_tt") { d.thuc_the.push({ ma: "tt" + Math.random().toString(36).slice(2, 6), loai: "nhan_vat", ten: "", mo_ta: "", mo_ta_en: "" }); ve(); return luuSau(); }
    if (a === "xoa_tt") { d.thuc_the.splice(d.thuc_the.indexOf(tt), 1); goTTKhoiCanh(d, tt); ve(); return luuSau(); }
    if (a === "tai_tt") return luu().then(function () { taiTep("tt:" + tt.ma, "image/*"); });
    if (a === "tao_tt") { if (!tt.ten) return bao("Đặt tên và mô tả trước đã.", true); return hoiChiPhi(1, 0, function () { var x = tt.anh; tt.anh = ""; void x; chay("tham_chieu", { ten: "ảnh tham chiếu" }); }); }
    if (a === "thu_vien") return thuVien();
    if (a === "kho_bat") return khoBat(e.dataset.kid);
    if (a === "kho_lan_truoc") return khoDung(S.kho.lan_cuoi.filter(function (i) { return !khoDaChon()[i]; }), "Đã dùng lại bộ lần trước.");
    if (a === "kho_them") return khoForm(null, e.dataset.loai);
    if (a === "kho_sua") return khoForm((S.kho.ds || []).filter(function (o) { return o.id === e.dataset.kid; })[0]);
    if (a === "kho_quan_ly") return khoQuanLy();
    if (a === "kho_chon") return khoChonHop();
    if (a === "luu_kho") {
      if (!tt.anh) return bao("Cần có ảnh tham chiếu trước: bấm ⬆ Tải ảnh hoặc 🎨 AI tạo.", true);
      if (!tt.ten) return bao("Đặt tên trước đã.", true);
      return luu().then(function () { return api("/" + d.id + "/luu-kho", { body: { ma: tt.ma, vai: tt.vai || "" } }); }).then(function (r) {
        if (!r.ok) return bao(r.error || "Chưa lưu được vào kho", true);
        S.sx = r.sx; S.kho = r.kho; ve(); bao("Đã lưu \"" + r.moi.ten + "\" vào kho thương hiệu. Video sau bấm chọn ở bước Ý tưởng là dùng.");
      });
    }
    if (a === "bat_tt") { var m = e.dataset.ma, ds = c.thuc_the = c.thuc_the || []; if (ds.indexOf(m) >= 0) ds.splice(ds.indexOf(m), 1); else ds.push(m); e.classList.toggle("on"); return luuSau(); }
    if (a === "them_canh") { d.canh.push({ id: Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, "a"), dai: 7, loi: "", chu: "", hinh: "", chuyen_dong: "", thuc_the: [] }); if (S.buoc !== "kich_ban") S.buoc = "kich_ban"; ve(); return luuSau(); }
    if (a === "xoa_canh") { if (!confirm("Xoá cảnh " + (d.canh.indexOf(c) + 1) + "?")) return; d.canh.splice(d.canh.indexOf(c), 1); ve(); return luuSau(); }
    if (a === "len" || a === "xuong") { var i = d.canh.indexOf(c), j = a === "len" ? i - 1 : i + 1; if (j < 0 || j >= d.canh.length) return; d.canh[i] = d.canh[j]; d.canh[j] = c; ve(); return luuSau(); }
    if (a === "duyet_kb") {
      var thieuTT = d.thuc_the.filter(function (x) { return !x.anh && x.ten; }).length, thieuAnh = d.canh.filter(function (x) { return !x.anh; }).length;
      if (!taoDuoc()) { doiBuoc("hinh"); return; }
      if (!thieuAnh && !thieuTT) return doiBuoc("hinh");
      return hoiChiPhi(thieuTT + thieuAnh, 0, function () { S.buoc = "hinh"; chay(thieuTT ? "hinh" : "anh", { ten: "tạo hình" }).then(ve); });
    }
    if (a === "tao_anh_thieu") { var t1 = d.canh.filter(function (x) { return !x.anh; }).length; if (!t1) return bao("Cảnh nào cũng có ảnh rồi. Muốn đổi ảnh: bấm 🔁 ở cảnh đó."); return hoiChiPhi(t1, 0, function () { chay("anh", { ten: "tạo ảnh" }); }); }
    if (a === "tao_anh") { var txa = e.closest(".st-ac").querySelector("textarea[data-sua]"); if (txa) c.hinh = txa.value; delete S.sua["anh" + c.id]; return hoiChiPhi(1, 0, function () { chay("anh", { ids: [c.id], ten: "tạo lại ảnh cảnh " + (d.canh.indexOf(c) + 1) }); }); }
    if (a === "tao_video") { var txv = e.closest(".st-ac").querySelector("textarea[data-sua]"); if (txv) c.chuyen_dong = txv.value; delete S.sua["video" + c.id]; if (y().che_do === "flow") return chay("video", { ids: [c.id], ten: "làm lại clip trên Flow" }); return hoiChiPhi(0, 1, function () { chay("video", { ids: [c.id], ten: "tạo lại video cảnh " + (d.canh.indexOf(c) + 1) }); }); }
    if (a === "gf_cai") return hoiGflow("cai").then(function () { setTimeout(veGflow, 1500); });
    if (a === "gf_dn") return hoiGflow("dang_nhap").then(function () { setTimeout(veGflow, 2000); });
    if (a === "gf_dongy") return hoiGflow("dong_y_tai_video");
    if (a === "gf_kiem") { bao("Đang hỏi Google Flow (vài giây)…"); return hoiGflow("kiem").then(function () { veGflow(true); }); }
    if (a === "flow_mo") return hoiFlow("mo").then(function (r) { if (r && r.ok) bao("Đã mở Flow trong cửa sổ Trình duyệt TISA. Đăng nhập Google của anh ở đó."); });
    if (a === "flow_xong_nguoi") return hoiFlow("xong_nguoi").then(function () { bao("AI làm tiếp."); });
    if (a === "flow_duyet") return fetch("/trinh-duyet/duyet", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: e.dataset.id, ok: e.dataset.dy === "1" }) }).then(function () { bao(e.dataset.dy === "1" ? "Đã duyệt, AI làm tiếp." : "Đã từ chối."); });
    if (a === "flow_lam") {
      var idf = d.canh.filter(function (x) { return !x.video; }).map(function (x) { return x.id; });
      if (!idf.length) return bao("Cảnh nào cũng có clip rồi. Muốn làm lại cảnh nào thì bấm 🔁 ở cảnh đó.", true);
      return hoiFlow("trang_thai").then(function (r) {
        var f = (r && r.flow) || {};
        if (!(f.mo && f.flow && f.dang_nhap) && !confirm("Chưa thấy anh đăng nhập Flow. Vẫn bắt đầu? (AI sẽ mở Flow và dừng chờ anh đăng nhập)")) return;
        chay("video", { ids: idf, ten: "làm clip trên Flow" });
      });
    }
    if (a === "tao_video_thieu") { var ids = d.canh.filter(function (x) { return x.anh_ok && !x.video; }).map(function (x) { return x.id; }); if (!ids.length) return bao("Không có cảnh nào đã duyệt ảnh mà chưa có video.", true); return hoiChiPhi(0, ids.length, function () { chay("video", { ids: ids, ten: "tạo video" }); }); }
    if (a === "sang_video") {
      if (y().che_do === "flow") return doiBuoc("video");
      var ids2 = d.canh.filter(function (x) { return x.anh_ok && !x.video; }).map(function (x) { return x.id; });
      if (!ids2.length) return doiBuoc("video");
      return hoiChiPhi(0, ids2.length, function () { S.buoc = "video"; chay("video", { ids: ids2, ten: "tạo video" }).then(ve); });
    }
    if (/^(duyet|bo_duyet)_(anh|video)$/.test(a)) { var lo = a.replace(/^(bo_)?duyet_/, ""); return datDuyet([c], lo, a.indexOf("bo_") !== 0); }
    if (a === "duyet_het_anh") return datDuyet(d.canh.filter(function (x) { return x.anh; }), "anh", true);
    if (a === "duyet_het_video") return datDuyet(d.canh.filter(function (x) { return x.video; }), "video", true);
    if (a === "sua_anh" || a === "sua_video") { var k = a.slice(4) + c.id; S.sua[k] = !S.sua[k]; return ve(); }
    if (a === "tai_anh") return taiTep("anh:" + c.id, "image/*");
    if (a === "tai_video") return taiTep("video:" + c.id, "video/*");
    if (a === "chep_prompt") {
      var p = (c.chuyen_dong || "") + ". Scene: " + (c.hinh || "");
      return (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(function () { bao("Đã chép prompt cảnh " + (d.canh.indexOf(c) + 1) + ". Dán vào Flow."); }, function () { prompt("Chép prompt này:", p); });
    }
    if (a === "doc_loi") return chay("giong", { ten: "đọc lời thoại" });
    if (a === "dong_bo") return chay("dong_bo", { ten: "đồng bộ giọng", sau: function () { ve(); } });
    if (a === "bo_dong_bo") return chay("bo_dong_bo", { ten: "trả giọng gốc", sau: function () { ve(); } });
    if (a === "ghep") return chay("ghep", { ten: "ghép video", sau: function () { ve(); } });
  }
  function datDuyet(ds, loai, ok) {
    var map = {}; ds.forEach(function (c) { c[loai + "_ok"] = ok; map[c.id] = 1; });
    ve();
    return api("/" + S.sx.id, { body: { canh: S.sx.canh.map(function (c) { var o = { id: c.id, dai: c.dai, thuc_the: c.thuc_the }; if (map[c.id]) o[loai + "_ok"] = ok; return o; }) } }).then(function (r) { if (r.ok) nhan(r, true); });
  }
  function thuVien() {
    api("").then(function (r) {
      var ds = (r.ds || []).filter(function (x) { return x.id !== S.sx.id; });
      Promise.all(ds.slice(0, 20).map(function (x) { return api("/" + x.id); })).then(function (rs) {
        var tt = [];
        rs.forEach(function (q) { if (q.ok) q.sx.thuc_the.forEach(function (x) { if (x.anh) tt.push({ sx: q.sx.id, x: x }); }); });
        if (!tt.length) return bao("Chưa có nhân vật, sản phẩm có ảnh ở video cũ.", true);
        moHop("<h3>📚 Chọn từ video cũ</h3><p>Dùng lại nhân vật, sản phẩm, bối cảnh đã có ảnh để video mới giữ đúng hình ảnh thương hiệu.</p><div class=\"st-tt\">" + tt.map(function (o, i) {
          return "<button class=\"st-mau\" data-tv=\"" + i + "\" style=\"padding:6px\"><div style=\"aspect-ratio:1;border-radius:8px;background:center/cover url(" + API + "/" + o.sx + "/tep/" + encodeURIComponent(o.x.anh) + ")\"></div><b>" + h(o.x.ten) + "</b><small>" + LOAI_TT[o.x.loai] + "</small></button>"; }).join("") +
          "</div><div class=\"hang\"><button class=\"tv-nut nhe\" data-dong>Đóng</button></div>");
        $$("[data-tv]", $("#hop")).forEach(function (b) {
          b.onclick = function () {
            var o = tt[+b.dataset.tv];
            fetch(API + "/" + o.sx + "/tep/" + encodeURIComponent(o.x.anh), { credentials: "same-origin" }).then(function (r2) { return r2.blob(); }).then(function (bl) {
              var ma = "tt" + Math.random().toString(36).slice(2, 6);
              S.sx.thuc_the.push({ ma: ma, loai: o.x.loai, ten: o.x.ten, mo_ta: o.x.mo_ta, mo_ta_en: o.x.mo_ta_en });
              var fd = new FormData(); fd.append("cho", "tt:" + ma); fd.append("tep", new File([bl], "tv" + (o.x.anh.match(/\.\w+$/) || [".png"])[0], { type: bl.type }));
              luu().then(function () { return api("/" + S.sx.id + "/tai-len", { form: fd }); }).then(function (r3) { if (!r3.ok) return bao(r3.error, true); S.sx = r3.sx; dongHop(); ve(); bao("Đã thêm " + o.x.ten + ". Bấm vào tên ở từng cảnh để gắn."); });
            });
          };
        });
      });
    });
  }


  // ------------------------------------------------------------ kho thương hiệu (KOL/KOC, sản phẩm, bối cảnh hay dùng)
  function khoAnh(t) { return t ? API + "-kho/anh/" + encodeURIComponent(t) : ""; }
  function taiKho() { return api("-kho").then(function (r) { if (r.ok) S.kho = r; return r; }); }
  function khoDaChon() { var m = {}; ((S.sx && S.sx.thuc_the) || []).forEach(function (x) { if (x.kho_id) m[x.kho_id] = x; }); return m; }
  function theKho(x, chon, act) {
    return "<button class=\"st-kho-the" + (chon ? " on" : "") + "\" data-act=\"" + act + "\" data-kid=\"" + x.id + "\" title=\"" + h(x.mo_ta || x.ten) + "\">" +
      "<div class=\"anh\" style=\"" + (x.anh ? "background-image:url(" + khoAnh(x.anh) + ")" : "") + "\">" + (x.anh ? "" : (x.loai === "san_pham" ? "📦" : x.loai === "boi_canh" ? "🏞" : "👤")) + "</div>" +
      (x.ghim ? "<i class=\"ghim\" title=\"Đã ghim\">📌</i>" : "") + (chon ? "<i class=\"tick\">✓</i>" : "") +
      "<b>" + h(x.ten) + "</b><small>" + (x.loai === "nhan_vat" ? h((VAI[x.vai] || VAI.kol).split(" · ")[0]) + " · " : "") + (x.dung ? "dùng " + x.dung + " lần" : "mới") + "</small></button>";
  }
  function luoiKho(ds, chon, act, themNut) {
    var nhom = [["nhan_vat", "👤 Gương mặt KOL / KOC"], ["san_pham", "📦 Sản phẩm"], ["boi_canh", "🏞 Bối cảnh"]];
    return nhom.map(function (n) {
      var con = ds.filter(function (x) { return x.loai === n[0]; });
      if (!con.length && n[0] === "boi_canh") return "";
      return "<div class=\"st-kho-nhom\"><div class=\"st-nhan\">" + n[1] + " <small>" + con.length + "</small></div><div class=\"st-kho-luoi\">" +
        con.map(function (x) { return theKho(x, chon[x.id], act); }).join("") +
        (themNut ? "<button class=\"st-kho-the them\" data-act=\"kho_them\" data-loai=\"" + n[0] + "\"><div class=\"anh\">＋</div><b>Thêm " + (n[0] === "nhan_vat" ? "gương mặt" : n[0] === "san_pham" ? "sản phẩm" : "bối cảnh") + "</b><small>lưu dùng lâu dài</small></button>" : "") +
        "</div></div>";
    }).join("");
  }
  function veKhoChon() {
    if (!S.kho) { taiKho().then(function () { var k = $("#khuKho"); if (k) k.innerHTML = veKhoChon(); }); return "<p class=\"st-meo\">Đang mở kho thương hiệu…</p>"; }
    var chon = khoDaChon(), ds = S.kho.ds || [], soChon = Object.keys(chon).length;
    var lai = (S.kho.lan_cuoi || []).filter(function (i) { return !chon[i]; });
    var html = "<div class=\"st-hang st-kho-dau\">" + (soChon ? "<span class=\"st-kho-dem\">✓ Đã chọn " + soChon + "</span>" : "") +
      (lai.length ? "<button class=\"tv-nut nho\" data-act=\"kho_lan_truoc\">↺ Dùng lại bộ lần trước (" + lai.length + ")</button>" : "") +
      "<span class=\"gian\"></span><button class=\"tv-nut nho nhe\" data-act=\"kho_quan_ly\">⚙ Quản lý kho</button></div>";
    if (!ds.length) html += "<div class=\"st-kho-trong\"><b>Kho thương hiệu đang trống.</b> Thêm gương mặt KOL/KOC của thương hiệu và 5-10 sản phẩm hay bán (ảnh thật, nền sạch). Lần sau chỉ cần bấm chọn, AI dùng đúng khuôn mặt và sản phẩm đó.</div>";
    return html + luoiKho(ds, chon, "kho_bat", true);
  }
  function veKhoLai() { var k = $("#khuKho"); if (k) k.innerHTML = veKhoChon(); var g = $("#khoHopLuoi"); if (g) g.innerHTML = luoiKho(S.kho.ds, khoDaChon(), "kho_bat", true); }
  function khoDung(ids, xong) {
    if (!ids.length) return bao("Bộ lần trước đã có trong video này rồi.");
    return luu().then(function () { return api("/" + S.sx.id + "/dung-kho", { body: { ids: ids } }); }).then(function (r) {
      if (!r.ok) return bao(r.error || "Chưa thêm được", true);
      S.sx = r.sx; S.kho = r.kho; if (S.buoc !== "y_tuong") ve(); veKhoLai(); bao(xong);
    });
  }
  // Gỡ một thực thể khỏi video: bỏ mã khỏi các cảnh; nếu là nhân vật và chỉ còn đúng một nhân vật khác thì cảnh đó dùng nhân vật còn lại
  function goTTKhoiCanh(d, x) {
    var con = x.loai === "nhan_vat" ? d.thuc_the.filter(function (o) { return o.loai === "nhan_vat"; }) : [];
    d.canh.forEach(function (c) {
      var ds = c.thuc_the || [], co = ds.indexOf(x.ma) >= 0;
      ds = ds.filter(function (m) { return m !== x.ma; });
      if (co && con.length === 1 && ds.indexOf(con[0].ma) < 0) ds.unshift(con[0].ma);
      c.thuc_the = ds;
    });
  }
  function khoBat(kid) {
    var chon = khoDaChon(), x = chon[kid];
    if (x) {        // bỏ chọn: gỡ khỏi video này, kho vẫn giữ
      var d = S.sx; d.thuc_the.splice(d.thuc_the.indexOf(x), 1);
      goTTKhoiCanh(d, x);
      if (S.buoc !== "y_tuong") ve(); veKhoLai(); luuSau(); return;
    }
    var k = (S.kho.ds || []).filter(function (o) { return o.id === kid; })[0];
    return khoDung([kid], "Đã thêm " + (k ? k.ten : "") + (S.sx.canh.length ? ". Bấm vào tên ở từng cảnh để gắn, hoặc bấm AI sửa kịch bản." : ". AI sẽ dùng khi viết kịch bản."));
  }
  function khoChonHop() {
    taiKho().then(function () {
      if (!(S.kho.ds || []).length) return khoForm(null);
      moHop("<h3>📚 Kho thương hiệu</h3><p>Bấm để thêm vào video này (bấm lần nữa để bỏ). Ghim và hay dùng nằm trước.</p><div id=\"khoHopLuoi\">" + luoiKho(S.kho.ds, khoDaChon(), "kho_bat", true) + "</div>" +
        "<div class=\"hang\"><button class=\"tv-nut nhe\" data-act=\"kho_quan_ly\">⚙ Quản lý kho</button><span class=\"gian\"></span><button class=\"tv-nut chinh\" data-dong>Xong</button></div>");
    });
  }
  function khoForm(x, loai) {
    x = x || { loai: loai || "nhan_vat", vai: "kol", ten: "", mo_ta: "", mo_ta_en: "", ghi_chu: "", ghim: false };
    moHop("<h3>" + (x.id ? "✏️ Sửa mẫu trong kho" : "＋ Thêm vào kho thương hiệu") + "</h3>" +
      "<div class=\"st-kho-form\"><label class=\"st-kho-anh\" id=\"khoAnhO\" style=\"" + (x.anh ? "background-image:url(" + khoAnh(x.anh) + ")" : "") + "\"><input type=\"file\" accept=\"image/*\" id=\"khoTep\" hidden><span>" + (x.anh ? "Đổi ảnh" : "⬆ Chọn ảnh<br><small>ảnh thật, rõ mặt / rõ sản phẩm, nền sạch</small>") + "</span></label><div class=\"st-kho-cot\">" +
      "<div class=\"st-hang\"><select id=\"khoLoai\">" + Object.keys(LOAI_TT).map(function (k) { return "<option value=\"" + k + "\"" + (k === x.loai ? " selected" : "") + ">" + LOAI_TT[k] + "</option>"; }).join("") + "</select>" +
      "<select id=\"khoVai\"" + (x.loai === "nhan_vat" ? "" : " hidden") + ">" + Object.keys(VAI).map(function (k) { return "<option value=\"" + k + "\"" + (k === (x.vai || "kol") ? " selected" : "") + ">" + VAI[k] + "</option>"; }).join("") + "</select></div>" +
      "<input id=\"khoTen\" value=\"" + h(x.ten) + "\" placeholder=\"Tên (vd: Chị Lan KOL, Serum Mộc Lan 30ml)\">" +
      "<textarea id=\"khoMoTa\" placeholder=\"Mô tả ngoại hình: tuổi, tóc, trang phục quen thuộc / màu chai, nắp, nhãn, kích thước…\">" + h(x.mo_ta) + "</textarea>" +
      "<textarea id=\"khoGhiChu\" placeholder=\"Ghi chú cho AI (không bắt buộc): điểm nổi bật, giá, câu cửa miệng, cách xưng hô…\">" + h(x.ghi_chu || "") + "</textarea>" +
      "<details><summary class=\"st-meo\">Mô tả tiếng Anh cho AI vẽ (để trống, AI tự dịch khi viết kịch bản)</summary><textarea id=\"khoMoTaEn\">" + h(x.mo_ta_en || "") + "</textarea></details>" +
      "<label class=\"tl-chk\"><input type=\"checkbox\" id=\"khoGhim\"" + (x.ghim ? " checked" : "") + "><span>📌 Ghim lên đầu (gương mặt chính, sản phẩm chủ lực)</span></label>" +
      (S.sx && !x.id ? "<label class=\"tl-chk\"><input type=\"checkbox\" id=\"khoVaoVideo\" checked><span>➕ Thêm vào video đang làm</span></label>" : "") +
      "<p class=\"st-kho-canh\" id=\"khoCanh\"" + (x.anh ? " hidden" : "") + ">Chưa có ảnh: AI chỉ vẽ theo mô tả, khuôn mặt / sản phẩm có thể lệch giữa các video. Nên chọn ảnh thật.</p></div></div>" +
      "<div class=\"hang\">" + (x.id ? "<button class=\"tv-nut nhe nguy\" id=\"khoXoa\">🗑 Xoá khỏi kho</button>" : "") + "<span class=\"gian\"></span><button class=\"tv-nut nhe\" data-dong>Huỷ</button><button class=\"tv-nut chinh\" id=\"khoLuu\">Lưu vào kho</button></div>");
    var tepChon = null;
    $("#khoLoai").onchange = function () { $("#khoVai").hidden = this.value !== "nhan_vat"; };
    $("#khoTep").onchange = function () { tepChon = this.files[0]; if (tepChon) { $("#khoAnhO").style.backgroundImage = "url(" + URL.createObjectURL(tepChon) + ")"; $("#khoAnhO span").textContent = "Đổi ảnh"; $("#khoCanh").hidden = true; } };
    if ($("#khoXoa")) $("#khoXoa").onclick = function () {
      if (!this.dataset.chac) { this.dataset.chac = "1"; this.textContent = "Bấm lần nữa để xoá"; this.classList.add("chac"); return; }   // video đã dùng vẫn giữ ảnh
      api("-kho/" + x.id + "/xoa", { body: {} }).then(function (r) { if (!r.ok) return bao(r.error, true); S.kho = r; bao("Đã xoá khỏi kho."); khoQuanLy(); if (S.sx && S.buoc === "y_tuong") veKhoLai(); });
    };
    $("#khoLuu").onclick = function () {
      var o = { loai: $("#khoLoai").value, vai: $("#khoVai").value, ten: $("#khoTen").value.trim(), mo_ta: $("#khoMoTa").value.trim(), ghi_chu: $("#khoGhiChu").value.trim(), mo_ta_en: $("#khoMoTaEn").value.trim(), ghim: $("#khoGhim").checked };
      if (x.id) o.id = x.id;
      if (!o.ten) return bao("Đặt tên trước đã.", true);
      var fd = new FormData(); fd.append("du_lieu", JSON.stringify(o)); if (tepChon) fd.append("tep", tepChon);
      var vaoVideo = !!($("#khoVaoVideo") && $("#khoVaoVideo").checked);
      this.disabled = true; this.textContent = "Đang lưu…";
      api("-kho", { form: fd }).then(function (r) {
        if (!r.ok) { $("#khoLuu").disabled = false; $("#khoLuu").textContent = "Lưu vào kho"; return bao(r.error || "Chưa lưu được", true); }
        S.kho = r;
        if (vaoVideo) { dongHop(); return khoDung([r.moi.id], "Đã lưu \"" + r.moi.ten + "\" vào kho và thêm vào video này."); }
        bao("Đã lưu \"" + r.moi.ten + "\" vào kho.");
        dongHop(); if (S.sx) { if (S.buoc === "y_tuong") veKhoLai(); } else veDau();
      });
    };
  }
  function khoQuanLy() {
    taiKho().then(function () {
      var ds = S.kho.ds || [];
      moHop("<h3>⚙ Quản lý kho thương hiệu</h3><p>Bấm vào một mẫu để sửa tên, mô tả, đổi ảnh, ghim hoặc xoá. Kho dùng chung cho mọi video Studio.</p>" +
        (ds.length ? "" : "<div class=\"st-kho-trong\">Chưa có mẫu nào.</div>") + luoiKho(ds, {}, "kho_sua", true) +
        "<div class=\"hang\"><span class=\"gian\"></span><button class=\"tv-nut chinh\" data-dong>Đóng</button></div>");
    });
  }

  // ------------------------------------------------------------ sự kiện
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act],[data-buoc],[data-mau-chon],[data-giong],[data-chip] button,[data-dong]");
    if (!b) { if (ev.target === $("#nenHop")) dongHop(); return; }
    if (b.hasAttribute("data-dong")) return dongHop();
    if (b.dataset.buoc && b.closest("#stBuoc,.st-cuoi,.st-the")) return doiBuoc(b.dataset.buoc);
    if (b.dataset.mauChon) {
      var m = S.meta.mau.filter(function (x) { return x.id === b.dataset.mauChon; })[0];
      y().mau = m.id; if (!y().chu_de) { y().pc = m.pc; y().dai = m.dai; } ve(); return luuSau();
    }
    if (b.dataset.giong) { y().giong.ten = b.dataset.giong; $("#khuGiong").innerHTML = veGiong(); ngheMau(); return luuSau(); }
    var ch = b.closest("[data-chip]");
    if (ch && b.dataset.gt != null) {
      var ten = ch.dataset.chip, v = b.dataset.gt;
      if (ten === "nguon_giong") { y().giong.nguon = v; var dsg = S.meta.giong[v]; if (dsg && dsg.length && !dsg.some(function (x) { return x.ten === y().giong.ten; })) y().giong.ten = dsg[0].ten; $("#khuGiong").innerHTML = veGiong(); return luuSau(); }
      if (ten === "mien") { S.locMien = v; $("#khuGiong").innerHTML = veGiong(); return; }
      y()[ten] = ten === "dai" ? +v : v; ve(); return luuSau();
    }
    if (b.dataset.act) { ev.preventDefault(); thaoTac(b.dataset.act, b); }
  });
  document.addEventListener("input", function (ev) {
    var e = ev.target;
    if (e.id === "stTen") { S.sx.ten = e.value; return luuSau(); }
    if (e.dataset.y) { y()[e.dataset.y] = e.value; return luuSau(); }
    if (e.dataset.yc) { y()[e.dataset.yc] = e.checked; return luuSau(); }
    if (e.hasAttribute("data-toc")) { y().giong.toc = +e.value; $("#tocSo").textContent = e.value + "x"; if (S.am) S.am.playbackRate = +e.value; return luuSau(); }
    if (e.dataset.ttk) { var t = S.sx.thuc_the[+e.closest("[data-tt]").dataset.tt]; t[e.dataset.ttk] = e.value; return luuSau(); }
    if (e.dataset.ck) {
      var c = canh(e); c[e.dataset.ck] = e.dataset.ck === "dai" ? +e.value : e.value;
      if (e.dataset.ck === "loi") { var n = soChu(e.value), toiDa = Math.round((+c.dai || 7) * 2.7), dm = e.parentNode.querySelector(".dem"); dm.className = "dem" + (n > toiDa ? " qua" : ""); dm.textContent = n + " chữ" + (n > toiDa ? " · hơi dài cho " + c.dai + " giây (nên ≤ " + toiDa + ")" : ""); }
      return luuSau();
    }
    if (e.dataset.sua) { var c2 = canh(e); c2[e.dataset.sua === "anh" ? "hinh" : "chuyen_dong"] = e.value; return luuSau(); }
  });
  document.addEventListener("change", function (ev) { var e = ev.target; if (e.tagName === "SELECT" || e.type === "checkbox") e.dispatchEvent(new Event("input", { bubbles: true })); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !$("#nenHop").hidden) dongHop(); });

  function mo() {
    var m = location.hash.match(/sx=(sx[a-z0-9]+)/);
    clearTimeout(S.hoi);
    return api("").then(function (r) {
      if (!r.ok) { $("#stThan").innerHTML = "<p class=\"st-cho\">" + h(r.error || "Không mở được Studio") + "</p>"; return; }
      S.meta = r;
      if (!m) { S.sx = null; return veDau(); }
      return api("/" + m[1]).then(function (q) {
        if (!q.ok) { location.hash = ""; return; }
        S.sx = q.sx; S.viec = q.viec || {}; S.buoc = q.sx.buoc || "y_tuong"; S.sua = {};
        ve(); hoi();
      });
    });
  }
  window.addEventListener("hashchange", mo);
  mo();
})();
