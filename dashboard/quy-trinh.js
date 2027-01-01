/* quy-trinh.js: màn hình RÁP QUY TRÌNH bằng khối kéo thả (chủ yêu cầu 30/12/2026, thay form "Tạo Workflow" trong studio.js).

   Ba phần: Quân Quy Trình hỏi đáp (POST /workflows/quan) / các khối đang ráp / kho khối để kéo vào. Điện thoại thì ba phần thành ba thẻ.
   Tệp quy trình vẫn là `steps` như cũ: khoiTuSteps mở ra khối, stepsTuKhoi ghép lại, bước nào không sửa thì ghi lại đúng từng chữ và giữ mọi
   khoá lạ (vd `tools`). Khối "Kiểm tra lại" là verify_agent của bước ngay trên; khối "Bắt đầu" là lịch chạy (/workflows/lich).
   Quân chỉ soạn trên màn hình: bấm Lưu mới ghi tệp.

   Mở: TISAQuyTrinh.mo(w | null, { brain, onSaved(saved, {chay}), phien(slug), sauLich(slug), choChay }). Hàm thuần ở TISAQuyTrinh.thuan để kiểm thử. */
(function () {
  "use strict";
  var NOI = { telegram: "Telegram của tôi", zalo: "Zalo của tôi", kho: "Kho tệp" };
  var NGAY = { moi_ngay: "Mỗi ngày", t2_t6: "Thứ 2 đến thứ 6", t7_cn: "Thứ 7 và Chủ nhật", t2: "Thứ 2 hằng tuần", t3: "Thứ 3 hằng tuần",
    t4: "Thứ 4 hằng tuần", t5: "Thứ 5 hằng tuần", t6: "Thứ 6 hằng tuần", t7: "Thứ 7 hằng tuần", cn: "Chủ nhật hằng tuần" };
  var THU = { "*": "moi_ngay", "1-5": "t2_t6", "6,0": "t7_cn", "0,6": "t7_cn", "1": "t2", "2": "t3", "3": "t4", "4": "t5", "5": "t6", "6": "t7", "0": "cn", "7": "cn" };
  var VAO = { input: "Đề bài tôi gõ lúc chạy", prev: "Kết quả bước trên", ca: "Cả đề bài và kết quả bước trên", tu: "Đúng những gì ghi ở ô việc" };
  var dem = 1;
  function K(loai, o) { return Object.assign({ id: dem++, loai: loai }, o || {}); }
  function buoc() { return window.TISAWorkflowStep; }
  function hai(n) { return ("0" + n).slice(-2); }

  // ───────────── hàm thuần ─────────────
  function khoiTuSteps(steps) {
    var ra = [];
    (steps || []).forEach(function (st, i) {
      if (!st || typeof st !== "object") return;
      if (st.khoi === "duyet") return ra.push(K("duyet", { nhac: String(st.task || ""), goc: st }));
      if (st.khoi === "gui") return ra.push(K("gui", { noi: st.noi || "", goc: st }));
      if (st.khoi) return ra.push(K("la", { goc: st }));       // khối của bản TISA Agent mới hơn: giữ nguyên, không đụng
      var c = buoc().tachBuoc(st.task, i);
      ra.push(K("ns", { agent: st.agent || "", viec: c.viec, vao: c.vao, luat: c.luat, ra: c.ra, goc: st, tach: c }));
      if (st.verify_agent) ra.push(K("kiem", { agent: st.verify_agent, lan: st.max_retries }));
    });
    return ra;
  }
  function stepsTuKhoi(ds) {
    var ra = [];
    ds.forEach(function (k) {
      var s = Object.assign({}, k.goc || {});
      if (k.loai === "kiem") {
        var tren = ra[ra.length - 1];
        if (tren && !tren.khoi) { tren.verify_agent = k.agent; if (k.lan != null) tren.max_retries = k.lan; }
        return;
      }
      if (k.loai === "ns") {
        delete s.verify_agent; delete s.max_retries;
        s.agent = k.agent;
        var c = k.tach, nguyen = c && ["viec", "vao", "luat", "ra"].every(function (f) { return c[f] === k[f]; });
        if (!nguyen) {
          if (c && c.viec !== k.viec) { delete s.name; delete s.title; }   // tên bước cũ không còn đúng với việc mới
          s.task = buoc().ghepBuoc(k);
        }
      } else if (k.loai === "duyet") { s.khoi = "duyet"; s.task = k.nhac || ""; }
      else if (k.loai === "gui") { s.khoi = "gui"; s.noi = k.noi; if (s.task == null) s.task = ""; }
      ra.push(s);
    });
    return ra;
  }
  function khiTuLich(ds) {
    if (!ds || !ds.length) return { loai: "tay" };
    var l = ds[0], m = /^(\d{1,2}) (\d{1,2}) \* \* (\S+)$/.exec(String(l.cron || ""));
    if (ds.length > 1 || !m || !THU[m[3]]) return { loai: "giu", chu: l.cron_human || l.cron || "lịch đang có" };
    return { loai: "lich", gio: +m[2], phut: +m[1], ngay: THU[m[3]], de: /^(Chạy quy trình theo lịch|Scheduled workflow run)\.$/.test(l.text || "") ? "" : String(l.text || "") };
  }
  function chuKhi(k) {
    if (k.loai === "giu") return "Theo lịch đang có: " + k.chu;
    return k.loai === "lich" ? NGAY[k.ngay] + " lúc " + k.gio + ":" + hai(k.phut) : "Khi tôi bấm Chạy";
  }
  // Việc này có đăng, gửi ra ngoài thật không (để nhắc thêm khối Đợi duyệt). Đoán theo động từ, sai thì chỉ hiện thừa một dòng nhắc.
  function lamThat(viec) {
    var s = String(viec || "").toLowerCase().trim();
    if (/^(hãy |giúp \S+ )?(đăng|xuất bản|lên bài|gửi|nhắn|chạy quảng cáo|bật quảng cáo)(\s|$)/.test(s)) return !/^(hãy |giúp \S+ )?đăng (ký|nhập)/.test(s);
    // Giữa câu thì chỉ tính khi "đăng" là động từ ("rồi đăng lên nhóm"), bỏ qua "ảnh đăng Fanpage", "bài đăng", "bài mới đăng".
    return /(^|[.,;:!\n]\s*|\b(rồi|và|hãy|thì|tự|luôn) |sau đó |tự động |tiến hành )đăng\s(?!ký|nhập)[^.\n]{0,40}?(fanpage|facebook|nhóm|tiktok|zalo|youtube|instagram|website)/.test(s);
  }
  function thieuDuyet(ds) {
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].loai !== "ns" || !lamThat(ds[i].viec)) continue;
      var j = i - 1;
      while (j >= 0 && (ds[j].loai === "gui" || ds[j].loai === "la")) j--;
      if (j >= 0 && ds[j].loai !== "duyet") return i;
    }
    return -1;
  }
  function loiKhoi(ds, i, coNguoi) {
    var k = ds[i], tren = ds[i - 1];
    if (k.loai === "ns") return !k.agent || !coNguoi(k.agent) ? "Chưa chọn người làm. Bấm để chọn." : !k.viec.trim() ? "Chưa ghi việc cần làm. Bấm để điền." : "";
    if (k.loai === "kiem") return !tren || tren.loai !== "ns" ? "Khối này phải nằm ngay dưới bước của một nhân sự." : !k.agent || !coNguoi(k.agent) ? "Chưa chọn người kiểm. Bấm để chọn." : "";
    if (k.loai === "gui" && !NOI[k.noi]) return "Chưa chọn nơi nhận. Bấm để chọn.";
    return k.loai !== "la" && !ds.slice(0, i).some(function (x) { return x.loai === "ns"; }) ? "Cần có ít nhất một bước làm việc ở phía trên." : "";
  }
  function loiDau(ds, coNguoi) {
    if (!ds.some(function (k) { return k.loai === "ns"; })) return { i: -1, chu: "Quy trình chưa có bước nào." };
    for (var i = 0; i < ds.length; i++) { var c = loiKhoi(ds, i, coNguoi); if (c) return { i: i, chu: c }; }
    return null;
  }
  // Đổi thứ tự làm đổi người đứng đầu: người mới lên đầu không còn "bước trên", người cũ tụt xuống phải nhận thêm kết quả bước trên.
  function chinhVao(ds, dauCu) {
    var dau = ds.filter(function (k) { return k.loai === "ns"; })[0];
    if (!dau || dau.id === dauCu) return;
    if (dau.vao === "prev" || dau.vao === "ca") dau.vao = "input";
    ds.forEach(function (k) { if (k.id === dauCu && k.vao === "input") k.vao = "ca"; });
  }
  function gon(s) { return String(s || "").replace(/\u2014/g, ",").replace(/[ \t]+/g, " ").trim(); }
  function cung(a, b) { a = gon(a); b = gon(b); return a === b || (b.length > 390 && a.indexOf(b.slice(0, b.length - 5)) === 0); }   // máy chủ cắt bớt ô dài: vẫn là một
  // Bản Quân trả về + bản đang ráp -> bản mới, giữ mã khối, khoá lạ và từng chữ ở chỗ Quân không đổi.
  function gopQuan(cu, moi) {
    var con = cu.filter(function (k) { return k.loai !== "la"; });
    function lay(f) { for (var i = 0; i < con.length; i++) if (f(con[i])) return con.splice(i, 1)[0]; return null; }
    var khop = moi.map(function (k) { return k.loai === "ns" ? lay(function (c) { return c.loai === "ns" && c.agent === k.agent && cung(c.viec, k.viec); }) : null; });
    var ra = moi.map(function (k, i) {
      var c = khop[i] || lay(function (x) { return x.loai === k.loai && (k.loai === "ns" ? cung(x.viec, k.viec) || (k.agent && x.agent === k.agent) : (x.agent || "") === (k.agent || "")); });
      if (!c) return K(k.loai, k.loai === "kiem" ? { agent: k.agent, lan: 1 } : k);
      var n = Object.assign({}, c);
      ["viec", "ra", "luat", "nhac"].forEach(function (f) { if (k[f] != null && !cung(c[f], k[f])) n[f] = k[f]; });
      if (k.agent) n.agent = k.agent;
      if (k.noi) n.noi = k.noi;
      if (k.vao && !(c.vao === "tu" && (n.viec === c.viec || /\{\{(input|prev)\}\}/.test(n.viec)))) n.vao = k.vao;
      return n;
    });
    cu.forEach(function (k, i) { if (k.loai === "la") ra.splice(Math.min(i, ra.length), 0, k); });
    return ra;
  }
  function choQuan(ds) {
    return ds.filter(function (k) { return k.loai !== "la"; }).map(function (k) {
      return k.loai === "ns" ? { loai: "ns", agent: k.agent, viec: k.viec, ra: k.ra, luat: k.luat, vao: k.vao }
        : k.loai === "kiem" ? { loai: "kiem", agent: k.agent } : k.loai === "duyet" ? { loai: "duyet", nhac: k.nhac } : { loai: "gui", noi: k.noi };
    });
  }

  // ───────────── màn hình ─────────────
  var dangMo = null;      // hàm đóng của màn đang mở
  async function mo(w, tc) {
    if (dangMo) return;
    tc = tc || {};
    var brain = tc.brain || (window.currentBrainPath ? window.currentBrainPath() : "brain"), q = "brain=" + encodeURIComponent(brain);
    if (w && (w.nodes || []).length && !(w.steps || []).length) return window.alert("Quy trình này dựng kiểu sơ đồ rẽ nhánh nên chưa mở được ở đây. Nó vẫn chạy bình thường.");
    var goc = document.createElement("div");
    goc.className = "qt"; goc.setAttribute("role", "dialog"); goc.setAttribute("aria-modal", "true"); goc.setAttribute("aria-label", "Ráp quy trình");
    goc.innerHTML = '<div class="qt-cho">Đang mở bàn ráp…</div>';
    document.body.appendChild(goc);
    var truoc = document.activeElement, dong = false;
    dangMo = function () { dong = true; dangMo = null; if (dict && dict.active()) dict.cancel ? dict.cancel() : dict.stop(); document.removeEventListener("keydown", phim, true); goc.remove(); if (truoc && truoc.focus) truoc.focus(); };
    var dict = null;

    var tra = await Promise.all([lay("/agents?" + q + "&prompt=0"), lay("/workflows/doi-ngu?" + q), w ? lay("/workflows/lich?" + q + "&slug=" + encodeURIComponent(w.slug)) : {}]);
    if (dong) return;
    // Mã mới đã nằm trên máy mà máy chủ chưa khởi động lại: không mở, vì máy chủ cũ chưa hiểu khối Đợi anh duyệt.
    if (tra[1] && !tra[1].doi) { dangMo(); return window.alert("TISA Agent vừa có bản mới. Anh khởi động lại TISA Agent một lần rồi mở lại phần này giúp em."); }
    var nguoi = {}, kenh = (tra[1] && tra[1].kenh) || {}, ds0 = (tra[0] && tra[0].agents) || [];
    ds0.forEach(function (a) { nguoi[a.slug] = a; });
    var doi = (tra[1] && tra[1].doi) || ds0.map(function (a) { return { slug: a.slug, name: a.name, role: a.role || "", quy_trinh: 0, chat: 0 }; });
    if (!doi.length) { dangMo(); return window.alert("Chưa tải được danh sách cộng sự. Anh tạo ít nhất một cộng sự, hoặc thử lại sau ít giây."); }

    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
    var ic = function (n) { return window.ic ? window.ic(n) : ""; };
    var $ = function (s) { return goc.querySelector(s); };
    var coNguoi = function (s) { return !!nguoi[s]; };
    var ten = function (s) { return (nguoi[s] || {}).name || s || "Chưa chọn"; };
    var av = function (s, n) { return window.TISAAvatar && nguoi[s] ? window.TISAAvatar.html(nguoi[s], n) : '<span class="qt-chucai" style="--n:' + n + 'px">' + esc(ten(s)[0]) + "</span>"; };

    var slug = w ? w.slug : "", khi0 = khiTuLich((tra[2] || {}).lich);
    var S = { ten: w ? w.name || "" : "", mota: w ? w.description || "" : "", nhom: w ? w.group || "" : "", khi: khi0, ds: khoiTuSteps(w ? w.steps : []), bat: !w || w.status === "active" };
    var bandau = JSON.stringify(S), lui = [], moKhoi = null, chen = null, tenTay = !!w, sang = {}, luotSua = 0, dangLuu = false;
    var tatSan = w && w.status !== "active";

    goc.innerHTML =
      '<header class="qt-dau"><button type="button" class="qt-nut qt-dong" aria-label="Đóng">' + ic("x") + '</button>' +
      '<input class="qt-ten" aria-label="Tên quy trình" placeholder="Đặt tên quy trình" maxlength="120">' +
      '<button type="button" class="qt-nut qt-lui">Hoàn tác</button>' + (tc.choChay ? '<button type="button" class="qt-nut qt-chay">Lưu và chạy</button>' : "") +
      '<button type="button" class="qt-nut chinh qt-luu">Lưu</button></header>' +
      '<main class="qt-than"><section class="qt-hoi" aria-label="Hỏi đáp với Quân"><div class="qt-quan">' + (nguoi["quan-quy-trinh"] ? av("quan-quy-trinh", 40) : '<span class="qt-chucai" style="--n:40px">Q</span>') +
      '<div><b>Quân Quy Trình</b><small>Hỏi vài câu, ráp quy trình giúp anh</small></div></div><div class="qt-tin" aria-live="polite"></div>' +
      '<form class="qt-go"><textarea class="qt-nhap" rows="1" placeholder="Nhắn cho Quân" aria-label="Nhắn cho Quân"></textarea>' +
      (window.TISADictate ? '<button type="button" class="qt-nut qt-mic" aria-label="Nói">' + ic("mic") + "</button>" : "") + '<button class="qt-nut chinh qt-gui">Gửi</button></form></section>' +
      '<section class="qt-ban" aria-label="Các khối của quy trình"></section><section class="qt-kho" aria-label="Kho khối"></section></main>' +
      '<nav class="qt-the"><button type="button" data-t="hoi">Hỏi đáp</button><button type="button" data-t="ban">Quy trình</button><button type="button" data-t="kho">Thêm khối</button></nav>' +
      '<div class="qt-bao" role="status" hidden></div>';
    var ban = $(".qt-ban"), kho = $(".qt-kho"), oTen = $(".qt-ten"), oNhap = $(".qt-nhap"), khungTin = $(".qt-tin");
    oTen.value = S.ten;

    // ── dữ liệu ──
    function nho() { lui.push(JSON.stringify(S)); if (lui.length > 60) lui.shift(); }
    function dauNs() { var k = S.ds.filter(function (x) { return x.loai === "ns"; })[0]; return k ? k.id : 0; }
    function doiKhoi(f) { nho(); var d = dauNs(); f(); if (d) chinhVao(S.ds, d); luotSua++; ve(); }
    function tim(id) { for (var i = 0; i < S.ds.length; i++) if (S.ds[i].id === id) return i; return -1; }
    function tenKhoi(k) { return k.loai === "ns" ? ten(k.agent) : k.loai === "duyet" ? "Đợi anh duyệt" : k.loai === "kiem" ? ten(k.agent) + " kiểm lại" : k.loai === "gui" ? "Gửi kết quả" : "Khối của bản mới hơn"; }
    function moTaKhoi(k) {
      if (k.loai === "ns") return k.viec.replace(/\{\{input\}\}/g, "(đề bài)").replace(/\{\{prev\}\}/g, "(kết quả bước trước)");
      if (k.loai === "duyet") return k.nhac || "Quy trình dừng ở đây. Anh bấm Duyệt mới chạy tiếp.";
      if (k.loai === "kiem") { var n = k.lan == null ? 1 : k.lan; return n ? "Chưa đạt thì trả về bước trên làm lại, tối đa " + n + " lần" : "Chấm đạt hay chưa, không bắt làm lại"; }
      if (k.loai === "gui") return "Về " + NOI[k.noi] + (k.noi !== "kho" && kenh[k.noi] === false ? " (chưa nối, anh vào mục Kênh để nối)" : "");
      return "Máy này chưa hiểu khối này. Nó được giữ nguyên khi lưu.";
    }
    function tomTat() {
      if (!S.ds.length) return "Chưa có bước nào. Trả lời Quân, hoặc kéo một khối từ kho vào đây.";
      return chuKhi(S.khi) + ": " + S.ds.map(function (k) {
        return k.loai === "ns" ? ten(k.agent) + (k.ra ? " ra " + k.ra : "") : k.loai === "duyet" ? "chờ anh duyệt" : k.loai === "kiem" ? ten(k.agent) + " soát lại" : k.loai === "gui" ? "gửi về " + (NOI[k.noi] || "nơi nhận") : "một khối khác";
      }).join(", rồi ") + (S.ds.some(function (k) { return k.loai !== "ns" || k.ra; }) ? "." : S.ds.length > 1 ? " lần lượt làm." : " làm.");
    }

    // ── vẽ bàn ráp ──
    function chonNguoi(s) {
      return '<select data-f="agent">' + (coNguoi(s) ? "" : '<option value="" selected>Chọn người</option>') + doi.concat(coNguoi(s) && !doi.some(function (a) { return a.slug === s; }) ? [nguoi[s]] : [])
        .map(function (a) { return '<option value="' + esc(a.slug) + '"' + (a.slug === s ? " selected" : "") + ' data-desc="' + esc(a.role || "") + '">' + esc(a.name) + "</option>"; }).join("") + "</select>";
    }
    function luaChon(f, ds, dang) { return '<select data-f="' + f + '">' + Object.keys(ds).map(function (k) { return '<option value="' + k + '"' + (k === dang ? " selected" : "") + ">" + esc(ds[k]) + "</option>"; }).join("") + "</select>"; }
    function o(nhan, trong, phu) { return '<label>' + nhan + (phu ? " <small>" + phu + "</small>" : "") + trong + "</label>"; }
    function khungDau() {
      var k = S.khi, cach = { tay: "Khi tôi bấm Chạy", lich: "Tự chạy theo lịch" }; if (khi0.loai === "giu") cach.giu = "Giữ lịch đang có: " + khi0.chu;
      return '<div class="qt-sua" data-sua="dau">' + o("Khi nào chạy", luaChon("cach", cach, k.loai)) + (k.loai === "lich" ?
        '<div class="qt-hang">' + o("Ngày", luaChon("ngay", NGAY, k.ngay)) + o("Giờ", '<input type="time" data-f="gio" value="' + hai(k.gio) + ":" + hai(k.phut) + '">') + "</div>" +
        o("Đề bài cho mỗi lần chạy", '<textarea rows="2" data-f="de" placeholder="Ví dụ: Chủ đề hôm nay lấy từ lịch nội dung tuần">' + esc(k.de) + "</textarea>", "không bắt buộc") : "") +
        "<details><summary>Mô tả và nhóm</summary>" + o("Mô tả ngắn", '<input data-f="mota" value="' + esc(S.mota) + '" maxlength="300">') + o("Nhóm", '<input data-f="nhom" value="' + esc(S.nhom) + '" placeholder="Ví dụ: Marketing" maxlength="60">') + "</details>" +
        '<div class="qt-hang"><button type="button" class="qt-nut chinh" data-xong>Xong</button></div></div>';
    }
    function khung(k, i) {
      var h = "";
      if (k.loai === "ns") {
        var vao = Object.assign({}, VAO); if (k.vao !== "tu") delete vao.tu;
        h = o("Ai làm", chonNguoi(k.agent)) + o("Làm việc gì", '<textarea rows="3" data-f="viec" placeholder="Ví dụ: Viết 3 bài đăng Facebook, mỗi bài chạm một nỗi đau của khách">' + esc(k.viec) + "</textarea>") +
          o("Làm ra cái gì để đưa cho bước sau", '<input data-f="ra" value="' + esc(k.ra) + '" placeholder="Ví dụ: 3 bài viết">', "không bắt buộc") +
          "<details" + (k.luat ? " open" : "") + "><summary>Quy tắc riêng và nguồn vào</summary>" + o("Quy tắc phải theo", '<textarea rows="2" data-f="luat" placeholder="Ví dụ: Dưới 120 chữ, không hứa thu nhập">' + esc(k.luat) + "</textarea>") +
          o("Làm dựa trên", luaChon("vao", vao, k.vao)) + "</details>";
      }
      if (k.loai === "kiem") h = o("Ai kiểm lại", chonNguoi(k.agent)) + o("Chưa đạt thì làm lại tối đa", luaChon("lan", { 0: "Không làm lại, chỉ chấm", 1: "1 lần", 2: "2 lần", 3: "3 lần" }, String(k.lan == null ? 1 : k.lan)));
      if (k.loai === "gui") h = o("Gửi về đâu", luaChon("noi", Object.assign(NOI[k.noi] ? {} : { "": "Chọn nơi nhận" }, NOI), k.noi));
      if (k.loai === "duyet") h = o("Nhắc anh xem kỹ điều gì", '<input data-f="nhac" value="' + esc(k.nhac) + '" placeholder="Ví dụ: Xem lại giá và số điện thoại" maxlength="300">', "không bắt buộc");
      if (k.loai === "la") h = "<p>Khối này do bản TISA Agent mới hơn tạo. Cập nhật máy này để sửa.</p>";
      return '<div class="qt-sua" data-sua="' + k.id + '">' + h + '<div class="qt-hang"><button type="button" class="qt-nut chinh" data-xong>Xong</button>' +
        '<button type="button" class="qt-nut" data-len' + (i ? "" : " disabled") + '>Lên</button><button type="button" class="qt-nut" data-xuong' + (i < S.ds.length - 1 ? "" : " disabled") + '>Xuống</button><button type="button" class="qt-nut xoa" data-xoa>Xóa khối</button></div></div>';
    }
    function noiKhoi(i, sau) { return '<div class="qt-noi"><button type="button" data-them="' + i + '" aria-label="Thêm khối vào sau ' + esc(sau) + '">+</button></div>'; }
    function mach() {
      var c = thieuDuyet(S.ds), h = '<div class="qt-tom">' + esc(tomTat()) + (tatSan ? '<label class="qt-bat"><input type="checkbox" data-bat' + (S.bat ? " checked" : "") + "> Quy trình đang tắt, bật lên khi lưu</label>" : "") + "</div>";
      if (c >= 0) h += '<div class="qt-canh"><span>' + esc(ten(S.ds[c].agent)) + ' sẽ gửi hoặc đăng thật mà anh chưa xem bản nháp.</span><button type="button" class="qt-nut" data-duyet="' + c + '">Thêm khối Đợi anh duyệt</button></div>';
      h += '<div class="qt-chuoi"><div class="qt-k dau' + (S.ds.length ? "" : " cuoi") + '" data-id="dau" tabindex="0" role="button" aria-expanded="' + (moKhoi === "dau") + '"><div class="qt-nd"><b>Bắt đầu</b><p>' + esc(chuKhi(S.khi)) + "</p></div></div>" + (moKhoi === "dau" ? khungDau() : "") + noiKhoi(0, "Bắt đầu");
      S.ds.forEach(function (k, i) {
        var l = loiKhoi(S.ds, i, coNguoi);
        h += '<div class="qt-k ' + k.loai + (i === S.ds.length - 1 ? " cuoi" : "") + (l ? " loi" : "") + (sang[k.id] ? " sang" : "") + '" data-id="' + k.id + '" data-i="' + i + '" tabindex="0" role="button" aria-expanded="' + (moKhoi === k.id) + '">' +
          '<button type="button" class="qt-nam" aria-label="Kéo để đổi chỗ" tabindex="-1"><i></i></button>' + (k.agent ? av(k.agent, 36) : "") + '<div class="qt-nd"><b>' + esc(tenKhoi(k)) + "</b><p" + (l ? ' class="rong"' : "") + ">" + esc(l || moTaKhoi(k)) + "</p>" +
          (k.loai === "ns" && k.ra ? '<p class="ra">Ra: ' + esc(k.ra) + "</p>" : "") + '</div><span class="qt-so">' + (i + 1) + "</span></div>" + (moKhoi === k.id ? khung(k, i) : "") + noiKhoi(i + 1, tenKhoi(k));
      });
      return h + "</div>";
    }
    function ve() {
      var cuon = ban.scrollTop; ban.innerHTML = mach(); ban.scrollTop = cuon;
      ban.querySelectorAll('select[data-f="agent"]').forEach(function (s) { if (window.TISAAgentPicker) window.TISAAgentPicker.enhance(s, { title: "Chọn cộng sự" }); });
      dauTrang();
    }
    // Đang gõ trong ô sửa: thay chữ quanh nó, không đụng ô đang gõ (đụng là mất con trỏ và hỏng bộ gõ tiếng Việt).
    function veNhe() {
      var t = document.createElement("div"); t.innerHTML = mach();
      var c = ban.querySelector(".qt-canh"), cm = t.querySelector(".qt-canh"); if (c) c.remove(); if (cm) ban.querySelector(".qt-tom").after(cm);
      if (!ban.querySelector(".qt-tom").contains(document.activeElement)) ban.querySelector(".qt-tom").replaceWith(t.querySelector(".qt-tom"));
      var moi = t.querySelectorAll(".qt-k"); ban.querySelectorAll(".qt-k").forEach(function (x, i) { if (moi[i]) x.replaceWith(moi[i]); });
      dauTrang();
    }
    function dauTrang() { $(".qt-lui").disabled = !lui.length; if (document.activeElement !== oTen) oTen.value = S.ten; }

    // ── kho khối ──
    var tatCa = false, tuKhoa = "";
    function boDau(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase(); }
    function dsNguoi() {
      var k = boDau(tuKhoa), loc = doi.filter(function (a) { return !k || boDau(a.name + " " + a.role).indexOf(k) >= 0; }), xem = k || tatCa ? loc : loc.slice(0, 8);
      return (xem.map(function (a) {
        return '<button type="button" class="qt-m" data-moi="ns" data-a="' + esc(a.slug) + '">' + av(a.slug, 34) + "<span><b>" + esc(a.name) + "</b><small>" + esc(a.role.length > 60 ? a.role.slice(0, 58) + "…" : a.role) + "</small>" + (a.quy_trinh > 1 ? "<small class='luot'>Đã làm " + a.quy_trinh + " lượt cho anh</small>" : "") + "</span></button>";
      }).join("") || '<p class="qt-nho">Không có ai tên này.</p>') + (xem.length < loc.length ? '<button type="button" class="qt-nut qt-hetnguoi">Xem hết ' + loc.length + " người</button>" : "");
    }
    function veKho() {
      kho.innerHTML = '<h2>Khối điều khiển</h2><button type="button" class="qt-m duyet" data-moi="duyet"><span><b>Đợi anh duyệt</b><small>Dừng cho anh xem bản nháp</small></span></button>' +
        '<button type="button" class="qt-m kiem" data-moi="kiem"><span><b>Kiểm tra lại</b><small>Một người khác soát bước trên</small></span></button>' +
        '<button type="button" class="qt-m gui" data-moi="gui"><span><b>Gửi kết quả</b><small>Về Telegram, Zalo hoặc Kho tệp</small></span></button>' +
        '<h2>Nhân sự</h2><p class="qt-nho">' + (doi.some(function (a) { return a.quy_trinh + a.chat; }) ? "Người anh hay dùng đứng trước" : "Kéo vào giữa, hoặc bấm để thêm") + '</p><input class="qt-timnguoi" placeholder="Tìm theo tên hoặc việc" aria-label="Tìm nhân sự"><div class="qt-dsnguoi">' + dsNguoi() + "</div>";
    }
    function taoKhoi(d) {
      if (d.moi === "ns") return K("ns", { agent: d.a, viec: "", ra: "", luat: "", vao: S.ds.some(function (k) { return k.loai === "ns"; }) ? "prev" : "input" });
      if (d.moi === "duyet") return K("duyet", { nhac: "" });
      if (d.moi === "gui") return K("gui", { noi: kenh.telegram ? "telegram" : kenh.zalo ? "zalo" : "kho" });
      var liem = doi.filter(function (a) { return /kiểm duyệt|soát|kiểm chứng/i.test(a.name + " " + a.role); })[0];
      return K("kiem", { agent: liem ? liem.slug : "", lan: 1 });
    }
    function rap(d, vi) {
      var k = taoKhoi(d);
      doiKhoi(function () { S.ds.splice(vi, 0, k); moKhoi = k.loai === "ns" || (k.loai === "kiem" && !k.agent) ? k.id : moKhoi; });
      thayTab("ban");
      var el = ban.querySelector('.qt-k[data-id="' + k.id + '"]'); if (el) el.scrollIntoView({ block: "center" });
      if (moKhoi === k.id) { var ov = ban.querySelector('[data-sua="' + k.id + '"] textarea'); if (ov) ov.focus({ preventScroll: true }); }
      return k;
    }
    function thayTab(t) { goc.dataset.tab = t; goc.querySelectorAll(".qt-the button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.t === t); if (b.dataset.t === t) b.classList.remove("moi"); }); }
    var henBao = 0;
    function bao(chu) { var b = $(".qt-bao"); b.textContent = chu; b.hidden = false; clearTimeout(henBao); henBao = setTimeout(function () { b.hidden = true; }, 4200); }

    // ── kéo thả: chuột và ngón tay dùng chung. Không vẽ lại lúc đang kéo, chỉ dời ô "Thả vào đây" (vẽ lại là iPhone mất cú kéo). ──
    var g = null, boQua = false, oTha = document.createElement("div"); oTha.className = "qt-tha"; oTha.textContent = "Thả vào đây";
    goc.addEventListener("pointerdown", function (e) {
      var n = e.target.closest(".qt-nam"), m = e.target.closest(".qt-m"); if (e.button || (!n && !m) || (m && e.pointerType === "touch")) return;
      var el = n ? n.closest(".qt-k") : m; g = { x: e.clientX, y: e.clientY, el: el, tu: n ? +el.dataset.id : 0, moi: m ? Object.assign({}, m.dataset) : null, vi: -1 };
      if (n) { e.preventDefault(); try { n.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    goc.addEventListener("pointermove", function (e) {
      if (!g) return;
      if (!g.bong) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
        g.bong = g.el.cloneNode(true); g.bong.classList.add("qt-bong"); goc.appendChild(g.bong); if (g.tu) g.el.classList.add("nang"); goc.classList.add("keo");
      }
      g.bong.style.left = e.clientX - 40 + "px"; g.bong.style.top = e.clientY - 24 + "px";
      var b = ban.getBoundingClientRect(), vi = -1;
      if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) {
        vi = S.ds.length;
        // Trừ chỗ ô "Thả vào đây" đang chiếm, không thì chính nó đẩy khối xuống và vị trí thả nhảy lung tung.
        var kk = ban.querySelectorAll(".qt-k[data-i]"), chiem = oTha.parentNode ? oTha.offsetHeight + parseFloat(getComputedStyle(oTha).marginTop) + parseFloat(getComputedStyle(oTha).marginBottom) : 0;
        for (var j = 0; j < kk.length; j++) { var r = kk[j].getBoundingClientRect(); if (e.clientY < r.top - (chiem && g.vi <= j ? chiem : 0) + r.height / 2) { vi = j; break; } }
        if (e.clientY < b.top + 56) ban.scrollTop -= 12; if (e.clientY > b.bottom - 56) ban.scrollTop += 12;
      }
      if (vi === g.vi) return;
      g.vi = vi;
      if (vi < 0) return oTha.remove();
      var moc = ban.querySelector('.qt-k[data-i="' + vi + '"]'); if (moc) moc.before(oTha); else ban.querySelector(".qt-chuoi").appendChild(oTha);
    });
    function tha(bo) {
      if (!g) return; var x = g; g = null; if (!x.bong) return;
      x.bong.remove(); oTha.remove(); x.el.classList.remove("nang"); goc.classList.remove("keo"); boQua = true; setTimeout(function () { boQua = false; }, 0);
      if (bo || x.vi < 0) return;
      if (x.moi) return void rap(x.moi, x.vi);
      var i = tim(x.tu), den = x.vi > i ? x.vi - 1 : x.vi; if (i < 0 || den === i) return;
      doiKhoi(function () { S.ds.splice(den, 0, S.ds.splice(i, 1)[0]); });
    }
    goc.addEventListener("pointerup", function () { tha(false); });
    goc.addEventListener("pointercancel", function () { tha(true); });

    // ── bấm và gõ ──
    kho.addEventListener("click", function (e) {
      if (e.target.closest(".qt-hetnguoi")) { tatCa = true; $(".qt-dsnguoi").innerHTML = dsNguoi(); return; }
      var m = e.target.closest(".qt-m"); if (!m || boQua) return;
      var vi = chen == null ? S.ds.length : Math.min(chen, S.ds.length); chen = null; bao("Đã ráp khối " + tenKhoi(rap(m.dataset, vi)));
    });
    kho.addEventListener("input", function (e) { if (e.target.classList.contains("qt-timnguoi")) { tuKhoa = e.target.value; $(".qt-dsnguoi").innerHTML = dsNguoi(); } });
    ban.addEventListener("click", function (e) {
      if (boQua) return;
      var t = e.target.closest("button, .qt-k") || e.target, s = t.closest(".qt-sua"), d = t.dataset;
      if (d.them != null) { chen = +d.them; if (goc.clientWidth <= 1080) thayTab("kho"); else { kho.classList.add("moi"); setTimeout(function () { kho.classList.remove("moi"); }, 900); } return bao("Chọn khối muốn chèn vào chỗ này"); }
      if (d.duyet != null) return doiKhoi(function () { S.ds.splice(+d.duyet, 0, K("duyet", { nhac: "" })); });
      if (s) {
        var i = tim(+s.dataset.sua);
        if ("xong" in d) { moKhoi = null; ve(); }
        if ("xoa" in d) { doiKhoi(function () { S.ds.splice(i, 1); moKhoi = null; }); bao("Đã xóa khối. Bấm Hoàn tác để lấy lại."); }
        if ("len" in d && i > 0) doiKhoi(function () { S.ds.splice(i - 1, 0, S.ds.splice(i, 1)[0]); });
        if ("xuong" in d && i < S.ds.length - 1) doiKhoi(function () { S.ds.splice(i + 1, 0, S.ds.splice(i, 1)[0]); });
        return;
      }
      var k = t.closest(".qt-k"); if (k && !e.target.closest(".qt-nam")) { var id = k.dataset.id === "dau" ? "dau" : +k.dataset.id; moKhoi = moKhoi === id ? null : id; ve(); }
    });
    ban.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("qt-k")) { e.preventDefault(); var id = e.target.dataset.id; e.target.click(); var k = ban.querySelector('.qt-k[data-id="' + id + '"]'); if (k) k.focus(); } });
    var nhoRoi = false;
    ban.addEventListener("focusin", function () { nhoRoi = false; });
    ban.addEventListener("input", function (e) {
      var f = e.target.dataset.f, s = e.target.closest(".qt-sua"), v = e.target.value;
      if (e.target.dataset.bat != null) { nho(); S.bat = e.target.checked; return dauTrang(); }
      if (!f || !s) return;
      if (!nhoRoi) { nho(); nhoRoi = true; }      // mỗi lần vào một ô là một nấc Hoàn tác, không phải mỗi chữ một nấc
      luotSua++;
      if (s.dataset.sua === "dau") {
        if (f === "mota" || f === "nhom") S[f] = v;
        else if (f === "cach") { S.khi = v === "tay" ? { loai: "tay" } : v === "giu" ? khi0 : Object.assign({ gio: 6, phut: 0, ngay: "moi_ngay", de: "" }, khi0.loai === "lich" ? khi0 : {}, { loai: "lich" }); return ve(); }
        else if (f === "gio") { if (/^\d\d:\d\d/.test(v)) { S.khi.gio = +v.slice(0, 2); S.khi.phut = +v.slice(3, 5); } }
        else S.khi[f] = v;
      } else { var k = S.ds[tim(+s.dataset.sua)]; if (!k) return; k[f] = f === "lan" ? +v : v; }
      veNhe();
    });
    oTen.addEventListener("focus", nho);
    oTen.addEventListener("input", function () { S.ten = oTen.value; tenTay = true; dauTrang(); });
    oTen.addEventListener("blur", function () { if (lui.length && JSON.parse(lui[lui.length - 1]).ten === S.ten) lui.pop(); dauTrang(); });
    $(".qt-lui").onclick = function () { if (lui.length) { S = JSON.parse(lui.pop()); moKhoi = null; luotSua++; oTen.value = S.ten; ve(); } };
    $(".qt-the").onclick = function (e) { if (e.target.dataset.t) { chen = null; thayTab(e.target.dataset.t); } };

    // ── đóng, lưu, chạy ──
    async function xinDong() { if (JSON.stringify(S) !== bandau && !(await window.TISAHoi("Bỏ những thay đổi chưa lưu?"))) return; if (dangMo) dangMo(); }
    function phim(e) { if (e.key !== "Escape" || document.querySelector("dialog[open]") || e.defaultPrevented) return; if (g) return tha(true); if (document.querySelector(".ap-pop, .ap-sheet")) return; e.stopPropagation(); if (moKhoi != null) { moKhoi = null; return ve(); } xinDong(); }
    document.addEventListener("keydown", phim, true);
    $(".qt-dong").onclick = xinDong;
    $(".qt-luu").onclick = function () { luu(false); };
    if (tc.choChay) $(".qt-chay").onclick = function () { luu(true); };

    function hoiDeBai() {
      var dau = S.ds.filter(function (k) { return k.loai === "ns"; })[0], can = dau.vao === "input" || dau.vao === "ca" || /\{\{input\}\}/.test(dau.viec);
      return new Promise(function (xong) {
        var kq = null, h = document.createElement("dialog"); h.className = "tisa-hop-nhap";
        h.innerHTML = "<form><label><span class='tisa-hop-hoi'>" + (can ? "Đề bài cho lần chạy này" : "Dặn thêm cho lần chạy này (để trống cũng được)") + "</span><textarea rows='3' class='qt-debai' placeholder='Ví dụ: Chủ đề hôm nay là chăm sóc da mùa lạnh'></textarea></label>" +
          "<p class='tisa-hop-loi'>Đội sẽ làm thật từng bước, có dùng lượt AI." + (S.ds.some(function (k) { return k.loai === "duyet"; }) ? " Tới khối Đợi anh duyệt thì dừng chờ anh." : "") + "</p><div class='tisa-hop-nut'><button type='button' class='tisa-hop-huy'>Để sau</button><button type='submit' class='tisa-hop-ok'>Chạy</button></div></form>";
        var ta = h.querySelector("textarea"); if (S.khi.loai === "lich") ta.value = S.khi.de || "";
        h.querySelector("form").onsubmit = function (e) { e.preventDefault(); if (can && !ta.value.trim()) return ta.focus(); kq = ta.value.trim() || "Chạy quy trình"; h.close(); };
        h.querySelector(".tisa-hop-huy").onclick = function () { h.close(); };
        h.addEventListener("close", function () { h.remove(); xong(kq); });
        document.body.appendChild(h); h.showModal(); ta.focus();
      });
    }
    async function luu(chay) {
      if (dangLuu) return;
      var l = loiDau(S.ds, coNguoi);
      if (l) { if (l.i >= 0) { moKhoi = S.ds[l.i].id; ve(); } thayTab("ban"); var x = l.i >= 0 && ban.querySelector('.qt-k[data-i="' + l.i + '"]'); if (x) x.scrollIntoView({ block: "center" }); return bao(l.i >= 0 ? "Bước " + (l.i + 1) + ": " + l.chu : l.chu); }
      if (!S.ten.trim()) { oTen.focus(); return bao("Đặt tên cho quy trình giúp em"); }
      var de = chay ? await hoiDeBai() : null; if (chay && de === null) return;
      dangLuu = true; $(".qt-luu").disabled = true; $(".qt-luu").textContent = "Đang lưu";
      try {
        if (!slug) {      // máy chủ đặt tên tệp theo tên quy trình: trùng tên là ghi đè quy trình cũ, nên hỏi lại trước
          var co = await lay("/workflows?" + q);
          if (!co || !co.workflows) throw new Error("Chưa kết nối được máy chủ. Quy trình vẫn còn trên màn hình, anh bấm Lưu lại sau ít giây.");
          var gonTen = function (s) { return boDau(s).replace(/[^a-z0-9]+/g, "-"); };
          if (co.workflows.some(function (y) { return gonTen(y.name) === gonTen(S.ten) || y.slug === gonTen(S.ten); })) { oTen.focus(); oTen.select(); return bao("Đã có quy trình tên này. Anh đổi tên khác giúp em."); }
        }
        var f = new FormData(), gt = { name: S.ten.trim(), description: S.mota.trim(), group: S.nhom.trim(), steps: JSON.stringify(stepsTuKhoi(S.ds)), status: S.bat ? "active" : w ? w.status : "active", slug: slug, brain: brain };
        Object.keys(gt).forEach(function (k) { f.append(k, gt[k]); });
        var kq = await lay("/workflows", { method: "POST", body: f });
        if (!kq || !kq.ok) throw new Error((kq && (kq.error || kq.loi)) || "Chưa lưu được. Quy trình vẫn còn trên màn hình, anh bấm Lưu lại sau ít giây.");
        slug = kq.slug; var khi = S.khi, doiLich = JSON.stringify(khi) !== JSON.stringify(khi0);
        dangMo();
        if (tc.onSaved) await tc.onSaved(kq, { chay: de });
        if (doiLich) {      // đặt lịch SAU khi trang đã mở ô chat của quy trình: kết quả mỗi lần chạy gửi về đúng ô chat đó
          var r = khi.loai === "tay" ? await lay("/workflows/lich?" + q + "&slug=" + encodeURIComponent(slug), { method: "DELETE" })
            : await lay("/workflows/lich", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brain: brain, slug: slug, gio: khi.gio, phut: khi.phut, ngay: khi.ngay, text: khi.de || "", session_id: (tc.phien && tc.phien(slug)) || "" }) });
          if (!r || !r.ok) window.alert("Đã lưu quy trình, nhưng chưa đổi được lịch chạy. " + ((r && r.loi) || "Anh mở lại quy trình và đặt lịch lần nữa giúp em."));
          else if (tc.sauLich) tc.sauLich(slug);
        }
      } catch (err) { if (dong) window.alert(err.message); else bao(err.message); }
      finally { dangLuu = false; var n = $(".qt-luu"); if (n) { n.disabled = false; n.textContent = "Lưu"; } }
    }

    // ── Quân ──
    var hoiThoai = [], nghi = false;
    function themTin(chu, ai) { var d = document.createElement("div"); d.className = "qt-b" + (ai === "chu" ? " toi" : ai === "loi" ? " loi" : ""); d.textContent = chu; khungTin.appendChild(d); khungTin.scrollTop = 1e7; return d; }
    function nutTraLoi(ds) {      // ds: [chữ] hoặc [{chu, lam}]
      khungTin.querySelectorAll(".qt-lc").forEach(function (x) { x.remove(); }); if (!ds || !ds.length) return;
      var d = document.createElement("div"); d.className = "qt-lc";
      ds.forEach(function (n) { var b = document.createElement("button"); b.type = "button"; b.textContent = n.chu || n; b.onclick = n.lam || function () { hoiQuan(String(n)); }; d.appendChild(b); });
      khungTin.appendChild(d); khungTin.scrollTop = 1e7;
    }
    async function hoiQuan(tin, lai) {
      tin = String(tin || "").trim(); if (!tin || nghi) return;
      if (S.ds.length > 20) return bao("Quy trình dài quá 20 khối, Quân chưa sửa được. Anh sửa tay ở phần Quy trình nhé.");
      nghi = true; nutTraLoi(null); goc.querySelectorAll(".qt-b.loi").forEach(function (x) { x.remove(); });
      if (!lai) { themTin(tin, "chu"); hoiThoai.push({ ai: "chu", chu: tin }); }
      $(".qt-gui").disabled = true; var cho = themTin("Đang xem đội và các quy trình của anh…"); cho.classList.add("cho");
      var t0 = Date.now(), dongho = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); if (s > 5) cho.textContent = "Đang ráp… " + s + " giây"; }, 1000), luot = luotSua, r;
      r = await lay("/workflows/quan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brain: brain, tin: tin, hoi_thoai: hoiThoai.slice(0, -1), quy_trinh: { ten: S.ten, mo_ta: S.mota, khi: S.khi.loai === "lich" ? S.khi : { loai: "tay" }, khoi: choQuan(S.ds) } }) }, 350000);
      clearInterval(dongho); nghi = false; if (dong) return; cho.remove(); $(".qt-gui").disabled = false;
      if (!r || !r.ok) { themTin((r && r.loi) || "Chưa kết nối được máy chủ. Quy trình đang ráp vẫn còn.", "loi"); return nutTraLoi([{ chu: "Gửi lại", lam: function () { hoiQuan(tin, true); } }]); }
      hoiThoai.push({ ai: "quan", chu: r.noi }); themTin(r.noi);
      var dung = function () { dungBan(r.quy_trinh, tin); };
      if (luot !== luotSua) return nutTraLoi([{ chu: "Dùng bản Quân vừa ráp", lam: function () { dung(); nutTraLoi(r.nut); } }, { chu: "Giữ bản tôi vừa sửa", lam: function () { nutTraLoi(r.nut); } }]);
      dung();
      nutTraLoi(r.nut.length ? r.nut : r.xong && S.ds.length ? [tc.choChay ? { chu: "Lưu và chạy thử", lam: function () { luu(true); } } : { chu: "Lưu quy trình", lam: function () { luu(false); } }, { chu: "Để tôi xem lại từng khối", lam: function () { thayTab("ban"); nutTraLoi(null); } }] : []);
    }
    function dungBan(qt, tin) {
      if (!qt) return;
      var truocDs = {}, cu = JSON.stringify([S.khi, choQuan(S.ds)]); S.ds.forEach(function (k) { truocDs[k.id] = JSON.stringify(k); });
      nho();
      S.ds = gopQuan(S.ds, qt.khoi || []);
      if (qt.khi && !(S.khi.loai === "giu" && qt.khi.loai === "tay")) S.khi = qt.khi.loai === "lich" ? Object.assign({ de: S.khi.de || "" }, qt.khi) : { loai: "tay" };
      if (qt.ten && (!tenTay || /tên/i.test(tin))) S.ten = qt.ten;
      if (qt.mo_ta && (!w || !S.mota)) S.mota = qt.mo_ta;
      if (cu === JSON.stringify([S.khi, choQuan(S.ds)])) { if (JSON.parse(lui[lui.length - 1]).ten === S.ten) lui.pop(); return ve(); }
      moKhoi = null; sang = {}; S.ds.forEach(function (k) { if (truocDs[k.id] !== JSON.stringify(k)) sang[k.id] = 1; });
      oTen.value = S.ten; ve(); sang = {};
      if (goc.dataset.tab !== "ban") goc.querySelector('.qt-the [data-t="ban"]').classList.add("moi");
    }
    $(".qt-go").onsubmit = function (e) { e.preventDefault(); if (nghi) return; if (dict && dict.active()) return dict.stop(); var v = oNhap.value; if (!v.trim()) return; oNhap.value = ""; cao(); hoiQuan(v); };
    function cao() { oNhap.style.height = "auto"; oNhap.style.height = Math.min(oNhap.scrollHeight + 2, 140) + "px"; }
    oNhap.addEventListener("input", cao);
    oNhap.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $(".qt-go").requestSubmit(); } });
    var nutMic = $(".qt-mic");
    if (nutMic) nutMic.onclick = function () {
      var D = window.TISADictate; if (dict && dict.active()) return dict.stop();
      var nen = oNhap.value, nghe = "", song = !(D.isPhoneUA && D.isPhoneUA());
      dict = D.create({ box: function () { return dong ? null : oNhap; }, onHand: function () { nghe = ""; },
        onText: function (chu, cuoi) { nghe = String(chu || ""); if (!cuoi && song && !dong) { D.putText(oNhap, D.joinText(nen, nghe)); cao(); } },
        onState: function (st) { if (dong) return; if (st === "idle" && nghe) { oNhap.value = D.joinText(nen, nghe); nghe = ""; cao(); } nutMic.classList.toggle("ghi", st !== "idle"); nutMic.innerHTML = ic(st === "idle" ? "mic" : st === "transcribing" ? "loader" : "square"); nutMic.setAttribute("aria-label", st === "idle" ? "Nói" : "Dừng ghi"); },
        onError: function (m) { if (!dong) bao(m === "nothing" ? "Em chưa nghe được gì, anh nói lại giúp em." : m === "denied" ? "Trình duyệt đang chặn micro. Anh cho phép micro rồi bấm lại." : "Chưa dùng được micro ở đây, anh gõ giúp em."); } });
      dict.start();
    };

    function chaoAnh() {
      if (tra[1] && tra[1].quan) {      // gói của học viên chưa có Quân: nói rõ, vẫn tự kéo khối được
        $(".qt-go").hidden = true;
        themTin(tra[1].quan + " Anh vẫn tự kéo khối, lưu và chạy quy trình được như thường.");
        return nutTraLoi([{ chu: "Tôi tự ráp khối", lam: function () { thayTab(goc.clientWidth <= 1080 ? "kho" : "ban"); } }]);
      }
      if (w) {
        themTin('Em đang mở "' + S.ten + '", ' + S.ds.length + " khối. Anh muốn sửa chỗ nào thì nhắn em, hoặc bấm thẳng vào khối.");
        var g1 = []; if (!S.ds.some(function (k) { return k.loai === "duyet"; })) g1.push("Thêm chỗ cho tôi duyệt trước khi gửi ra ngoài");
        if (!S.ds.some(function (k) { return k.loai === "kiem"; })) g1.push("Thêm một người soát lại trước khi tới tôi"); if (S.khi.loai === "tay") g1.push("Cho quy trình này tự chạy theo lịch");
        return nutTraLoi(g1);
      }
      var hay = doi.filter(function (a) { return a.quy_trinh > 1; }).slice(0, 3).map(function (a) { return a.name; });
      themTin("Chào anh, em là Quân. " + (hay.length > 1 ? "Em thấy anh hay giao việc cho " + hay.slice(0, -1).join(", ") + " và " + hay[hay.length - 1] + ". " : "") + "Việc nào anh muốn đội tự làm? Kể tự nhiên thôi, em ráp giúp.");
      nutTraLoi(["Làm bài Fanpage mỗi ngày", "Báo cáo quảng cáo hằng tuần", "Chăm khách sau khi mua", { chu: "Tôi tự ráp khối", lam: function () { nutTraLoi(null); thayTab(goc.clientWidth <= 1080 ? "kho" : "ban"); } }]);
    }
    veKho(); ve(); thayTab(w || (tra[1] && tra[1].quan) ? "ban" : "hoi"); chaoAnh();
    if (!matchMedia("(pointer: coarse)").matches && !w && !(tra[1] && tra[1].quan)) oNhap.focus();
  }
  async function lay(u, o, ms) {
    var c = new AbortController(), h = setTimeout(function () { c.abort(); }, ms || 20000);
    try { return await (await fetch(u, Object.assign({ signal: c.signal }, o || {}))).json(); } catch (e) { return null; } finally { clearTimeout(h); }
  }
  window.TISAQuyTrinh = { mo: mo, thuan: { khoiTuSteps: khoiTuSteps, stepsTuKhoi: stepsTuKhoi, khiTuLich: khiTuLich, chuKhi: chuKhi, lamThat: lamThat, thieuDuyet: thieuDuyet, loiDau: loiDau, chinhVao: chinhVao, gopQuan: gopQuan, choQuan: choQuan } };
})();
