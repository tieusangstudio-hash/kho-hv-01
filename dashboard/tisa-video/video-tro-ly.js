/* video-tro-ly.js: Trợ lý dựng video (29/12/2026). Gõ hoặc nói, trợ lý trả lời bằng chữ và bằng tiếng, kèm nút bấm mở đúng công cụ.
   Có AI thì hỏi AI (POST /tisa-video/api/tro-ly, biết trang đang ở bước nào); AI chưa nối, chậm hoặc lỗi thì dùng câu trả lời có sẵn ở tro-ly-du-lieu.js.
   window.TISATroLy = {mo, dong, thu, hoi, docBuoc} */
(function () {
  "use strict";
  var V = window.TISAVideo, G = window.TISAGiup, D = window.TISATroLyDuLieu || { hoi: [], viec: {} }; if (!V || !G) return;
  var S = V.S, esc = V.esc, NHO = "tisa.video.troly", SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var T = { mo: false, am: true, taiCho: false, tin: [], nghi: 0, nghe: false, noi: false, rec: null, thu: null, chu: "", boSR: false, loa: null, lanDoc: 0, loi: "", giong: "", gi: null, giCho: null };
  try { var l0 = JSON.parse(localStorage.getItem(NHO) || "{}"); T.am = l0.am !== false; T.giong = /^[a-z_]{1,20}$/.test(l0.giong || "") ? l0.giong : ""; } catch (e) {}
  function luu() { try { localStorage.setItem(NHO, JSON.stringify({ am: T.am, giong: T.giong })); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  var MIC = "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/></svg>";
  var K = document.createElement("section"); K.id = "troLy"; K.className = "trl"; K.hidden = true; K.setAttribute("aria-label", "Trợ lý dựng video");
  K.innerHTML = "<div class=\"trl-dau\"><span class=\"trl-mat\">🎧</span><div><b>Trợ lý dựng video</b><small id=\"trlTt\" role=\"status\"></small></div><button id=\"trlAm\"></button><button id=\"trlDong\" title=\"Đóng\" aria-label=\"Đóng trợ lý\">✕</button></div>" +
    "<div class=\"trl-giong\"><label for=\"trlGi\">Giọng nói</label><select id=\"trlGi\"></select><small id=\"trlGiLoi\" role=\"status\"></small></div>" +
    "<div class=\"trl-ds\" id=\"trlDs\" aria-live=\"polite\"></div><div class=\"trl-chan\"><div class=\"trl-nghe\" id=\"trlNghe\"></div><div class=\"trl-hang\"><button id=\"trlMic\" aria-label=\"Bấm để nói\">" + MIC + "</button>" +
    "<textarea id=\"trlO\" rows=\"1\" maxlength=\"600\" placeholder=\"Gõ câu hỏi ở đây…\" aria-label=\"Gõ câu hỏi\"></textarea><button id=\"trlGui\" class=\"tv-nut chinh\">Gửi</button></div></div>";
  document.body.appendChild(K);

  // ---------------------------------------------------------------- lời chào theo đúng lúc đang làm gì
  function chao() {
    if (!G.coVideo()) return { chu: "Dạ em chào anh chị. Anh chị đã quay video sẵn chưa? Bấm một câu bên dưới, hoặc bấm micro rồi nói với em.", goi: ["Bắt đầu từ đâu?", "AI dựng giúp tôi", "Cắt buổi Zoom, livestream dài", "Chưa có video, chỉ có ý tưởng"] };
    if (!G.coDung()) return { chu: "Em thấy video đã vào rồi. Giờ anh chị muốn AI dựng giúp hết, hay chỉ làm một phần thôi ạ?", goi: ["AI dựng giúp tôi", "Thêm phụ đề thế nào?", "Bỏ chỗ im lặng, ừm à", "Cắt bỏ một đoạn"] };
    return { chu: "Video đã dựng rồi ạ. Anh chị xem thử, chỗ nào chưa ưng thì hỏi em.", goi: ["Sửa chỗ chưa ưng", "Phụ đề bị sai chữ", "Thêm nhạc nền", "Xuất video để đăng"] };
  }
  function tt() { var o = $("trlTt"); o.textContent = T.nghi ? "Em đang nghĩ…" : T.noi ? "Em đang nói, bấm micro để ngắt lời" : T.nghe ? "Em đang nghe, anh chị nói đi" : "Hỏi gì cũng được, em chỉ từng nút"; $("trlMic").className = T.nghe ? "nghe" : T.noi ? "noi" : ""; $("trlMic").title = T.noi ? "Bấm để ngắt lời em" : T.nghe ? "Bấm khi nói xong" : "Bấm để nói"; }
  function veAm() { var b = $("trlAm"); b.textContent = T.am ? "🔊" : "🔇"; b.title = T.am ? "Đang đọc thành tiếng, bấm để tắt" : "Đang tắt tiếng, bấm để em nói thành tiếng"; b.setAttribute("aria-label", b.title); }
  function ve() {
    var o = $("trlDs"), c = chao();
    var h = "<div class=\"trl-c em\">" + esc(c.chu) + "</div>" + (T.tin.length ? "" : "<div class=\"trl-goi\">" + c.goi.map(function (g) { return "<button data-goi=\"" + esc(g) + "\">" + esc(g) + "</button>"; }).join("") + "</div>");
    h += T.tin.map(function (x) { return "<div class=\"trl-c " + x.ai + "\">" + esc(x.chu) + "</div>" + ((x.nut || []).length ? "<div class=\"trl-nut\">" + x.nut.map(function (n) { return "<button data-lam=\"" + esc(n[0]) + "\">" + esc(n[1]) + "</button>"; }).join("") + "</div>" : ""); }).join("");
    if (T.nghi) h += "<div class=\"trl-c em cho\"><i></i><i></i><i></i></div>";
    o.innerHTML = h; o.scrollTop = o.scrollHeight;
  }
  function ngheChu(t, loi) { var o = $("trlNghe"); o.textContent = t || ""; o.classList.toggle("loi", !!loi); }

  // ---------------------------------------------------------------- trả lời
  function timSan(cau) {      // khớp cụm từ không dấu; trả {h, diem}
    var q = " " + G.boDau(cau) + " ", tot = null;
    D.hoi.forEach(function (h) {
      if (G.boDau(h.hoi) === q.trim()) { tot = { h: h, diem: 99 }; return; }
      var d = 0; h.tu.forEach(function (t) { if (q.indexOf(" " + t + " ") >= 0) d += t.split(" ").length + (t.length > 7 ? 0.5 : 0); });
      if (d > 0 && (!tot || d > tot.diem)) tot = { h: h, diem: d };
    });
    return tot;
  }
  function lenh(cau) {      // câu ra lệnh ngắn: làm luôn, không cần hỏi AI
    var q = G.boDau(cau).replace(/^(em oi|em|ban|tro ly|lam on|hay|giup toi|giup anh|giup chi)\s+/, "").replace(/\s+(di|nhe|nha|voi|giup toi|giup anh|giup chi|em|cho toi|cho anh|cho chi|ho toi)$/g, "").replace(/\s+(di|nhe|nha|voi|giup|ho|cho)$/g, "");
    var L = [[/^(phat|chay|xem thu|phat thu|play|bat video)( video| thu)?$/, "lam:phat", "Em phát video đây ạ."], [/^(dung|dung lai|tam dung|stop|ngung)( video)?$/, "lam:dung", "Dạ, em dừng rồi ạ."], [/^(hoan tac|quay lai buoc truoc|undo|lui lai|lui mot buoc)$/, "lam:hoan_tac", "Em lùi lại một bước rồi ạ."], [/^(lam lai|redo)$/, "lam:lam_lai", "Dạ xong ạ."], [/^(ve dau|tua ve dau|xem lai tu dau)( video)?$/, "lam:ve_dau", "Em đưa về đầu video rồi ạ."],
      [/^(chi (toi|anh|chi|minh) tung buoc|huong dan tung buoc|chi tung buoc|cam tay chi viec)$/, "tour:dau_tien", "Dạ, anh chị nhìn ô sáng trên màn hình, em chỉ từng nút."]];
    for (var i = 0; i < L.length; i++) if (L[i][0].test(q)) return [L[i][1], L[i][2]];
    var m = /^(mo|bat|vao|hien)\s+(.+)$/.exec(q); if (!m) return null;
    var ten = m[2].replace(/^(cho toi|giup toi|phan|muc|the|cong cu|hop|cai)\s+/, "");
    var TAT = { "phu de": "mo:phu_de", "nhac": "tab:am", "nhac nen": "tab:am", "am thanh": "tab:am", "them chu": "tab:chu", "chu": "tab:chu", "chu hieu ung": "tab:cn", "sticker": "tab:sticker", "graphic": "tab:pc", "kho": "tab:kho", "kho tu lieu": "tab:kho", "tu lieu": "tab:kho", "xuat video": "mo:xuat", "du an": "mo:du_an", "cai dat": "mo:cong_cu", "gop y": "mo:gop_y", "chuyen canh": "mo:chuyen", "mau": "mo:mau", "lam dep": "mo:mau", "chinh mau": "mo:mau", "cat khoang lang": "mo:cat_lang", "cat im lang": "mo:cat_lang", "cat got loi": "mo:cat_got", "hook": "mo:hook", "b roll": "mo:broll", "broll": "mo:broll", "cat zoom": "mo:zoom", "cat buoi zoom": "mo:zoom", "ai dung giup": "mo:gon", "ai dung": "mo:gon", "ai tu edit": "mo:gon", "tat ca cong cu": "mo:tat_ca", "studio": "trang:studio" };
    return TAT[ten] ? [TAT[ten], "Em mở cho anh chị rồi ạ."] : null;
  }
  function trangThai() {
    var k = S.chon && V.khoi(S.chon), kh = (S.da && S.da.khoi) || [], bao = $("thongBao");
    return { che_do: S.gon ? "de" : "du", ti_le: (S.da && S.da.ti_le) || "9:16", dai: Math.round(V.tongDai()), so_video: kh.filter(function (x) { return x.lan === "video"; }).length, phu_de: kh.filter(function (x) { return x.pd; }).length, graphic: kh.filter(function (x) { return x.gr || x.cn; }).length,
      broll: kh.filter(function (x) { return x.lan === "phu"; }).length, am: kh.filter(function (x) { return V.LOAI[x.lan] === "am"; }).length, chon: k ? (k.pd ? "phụ đề" : V.LOAI[k.lan]) : "", hop: $("nenHop").hidden ? "" : (S.hopTen || "khác"), hop_chu: $("nenHop").hidden ? "" : (($("hop").querySelector(".loi") || {}).textContent || "").slice(0, 200),
      bao: bao && !bao.hidden ? bao.textContent.slice(0, 200) : "", da_xuat: (S.daXuat || []).length, dang_xuat: V.xuatDangChay(), ai: !!S.ai, xuat_duoc: S.ff !== false };
  }
  function traLoi(chu, nut, lamLuon) {
    T.nghi = 0; T.tin.push({ ai: "em", chu: chu, nut: nut || [] }); if (T.tin.length > 40) T.tin.splice(0, T.tin.length - 40);
    ve(); tt(); doc(chu); if (lamLuon) setTimeout(function () { thucHien(lamLuon); }, 250);
  }
  function thucHien(ma) { var ok = G.lam(ma); if (ok !== false) neTranh(); return ok; }
  function hoi(cau, bamGoi) {
    cau = String(cau || "").trim().slice(0, 600); if (!cau || T.nghi) return;
    im(); noiSan(); ngheChu(""); $("trlO").value = ""; coO(); T.tin.push({ ai: "anh", chu: cau });
    var l = lenh(cau); if (l) return traLoi(l[1], [], l[0]);
    var san = timSan(cau);
    if (bamGoi && san) return traLoi(san.h.dap, san.h.nut);
    if (!S.ai) return traLoi(san ? san.h.dap : "Câu này em chưa rõ ý. Anh chị chọn một việc bên dưới, hoặc hỏi lại ngắn hơn giúp em.", san ? san.h.nut : MAC);
    var lan = T.nghi = Date.now(); ve(); tt();
    var goi = setTimeout(function () { if (T.nghi === lan && san && san.diem >= 2) ngheChu("Trong lúc chờ: " + san.h.dap.slice(0, 150) + (san.h.dap.length > 150 ? "…" : "")); }, 6000);
    var het = new Promise(function (r) { setTimeout(function () { r({ ok: false, cham: true }); }, 75000); });
    var truoc = T.tin.slice(-7, -1).map(function (x) { return { ai: x.ai, chu: x.chu.slice(0, 400) }; });
    Promise.race([V.api("/tro-ly", { body: { hoi: cau, truoc: truoc, tt: trangThai() } }), het]).then(function (r) {
      clearTimeout(goi); if (T.nghi !== lan) return; ngheChu("");
      if (r.ok && r.tra_loi) return traLoi(r.tra_loi, (r.nut || []).map(function (n) { return [n.lam, n.chu]; }), r.lam_luon || "");
      if (san) return traLoi(san.h.dap, san.h.nut);
      traLoi("Em chưa trả lời được câu này" + (r.error && /đăng nhập/.test(r.error) ? " vì bộ não AI chưa đăng nhập, anh chị vào trang Models của TISA BOT đăng nhập giúp em" : r.cham ? " vì AI đang trả lời chậm" : "") + ". Anh chị chọn một việc bên dưới nhé.", MAC);
    });
  }
  var MAC = [["tour:dau_tien", "Chỉ tôi từng bước"], ["mo:tat_ca", "Xem tất cả công cụ"], ["trang:huong-dan", "Đọc trang hướng dẫn"]];

  // ---------------------------------------------------------------- đọc thành tiếng
  function sachDoc(t) { return String(t || "").replace(/https?:\/\/\S+/g, "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ").replace(/[\[\]{}*_#`"“”|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 700); }
  var IM = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";
  function moKhoaLoa() { if (MG) MG.moKhoa(); if (T.loa) return; T.loa = new Audio(IM); giongMay(); var p = T.loa.play(); if (p && p.catch) p.catch(function () {}); }      // trình duyệt chỉ cho phát tiếng sau một cú bấm
  function im() { T.lanDoc++; if (MG) MG.im(); if (T.loa) try { T.loa.pause(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); if (T.noi) { T.noi = false; tt(); } }
  function giongMay() { return (window.speechSynthesis && speechSynthesis.getVoices().filter(function (x) { return /^vi/i.test(x.lang); })[0]) || null; }
  function doc(t, sau) {
    t = sachDoc(t); if (!t || !T.am || !T.mo) return; if (S.phat) return;      // đang xem video thì không nói chen
    im(); var lan = T.lanDoc, xong = false; T.noi = true; tt();
    function het() { if (xong || T.lanDoc !== lan) return; xong = true; T.noi = false; tt(); if (sau) sau(); else if (T.taiCho && T.mo && !T.nghi) setTimeout(function () { if (!T.noi && !T.nghe && T.taiCho) nghe(); }, 400); }      // đang nói chuyện bằng micro: nói xong thì nghe tiếp
    xemGiong().then(function () {
      if (xong || T.lanDoc !== lan) return; if (!dungGPT()) return docDuPhong(t);
      MG.doc(t).then(function (kq) {
        if (xong || T.lanDoc !== lan || kq === "ngung") return; if (kq === "xong") { loiGiong(""); return het(); } if (kq === "chan") return het();
        MG.nghiDen = Math.max(MG.nghiDen, Date.now() + 120000); loiGiong((MG.hong || "Giọng ChatGPT chưa nói được").replace(/[.\s]+$/, "") + ". Em tạm nói bằng giọng Hoài My."); docDuPhong(MG.conLai || t);      // hết lượt, rớt mạng: đọc nốt bằng giọng dự phòng, không im
      });
    });
    function docDuPhong(t) {
      var a = T.loa || (T.loa = new Audio()), giong = giongMay();
      if (giong && T.mangCham > Date.now()) return mayDoc();      // giọng mạng vừa chậm hoặc lỗi: 5 phút tới dùng luôn giọng của máy, khỏi chờ
      a.onended = het; a.onerror = function () { T.mangCham = Date.now() + 300000; mayDoc(); };
      a.src = "/tts?voice=vi-VN-HoaiMyNeural&rate=" + encodeURIComponent("+8%") + "&en=0&text=" + encodeURIComponent(t);
      var p = a.play(); if (p && p.then) p.then(null, function (e) { if (e && e.name === "NotAllowedError") het(); });
      setTimeout(function () { if (!xong && T.lanDoc === lan && a.currentTime === 0 && a.readyState < 2) { T.mangCham = Date.now() + 300000; try { a.pause(); } catch (e) {} mayDoc(); } }, giong ? 3500 : 14000);
      function mayDoc() {
        if (xong || T.lanDoc !== lan) return; var ss = window.speechSynthesis, v = giong || giongMay(); if (!v) return het();
        a.onended = a.onerror = null; var u = new SpeechSynthesisUtterance(t); u.lang = "vi-VN"; u.voice = v; u.onend = u.onerror = het; T.cau = u; ss.cancel(); ss.speak(u); setTimeout(het, 4000 + t.length * 110);
      }
    }
  }

  // ---------------------------------------------------------------- giọng ChatGPT của gói ChatGPT đã nối (server/tisa_giong_chatgpt.py): chỉ làm miệng, không gửi tiếng của người dùng đi
  var GOC = ["/tisa-video/api/giong", "/tisa-hoi-nhom/api/noi/giong"];      // đường sau dành cho lúc trang đã mới mà TISA BOT chưa khởi động lại
  var MG = window.TISAGiongChatGPT ? window.TISAGiongChatGPT(GOC[0]) : null, NU = { juniper: 1, maple: 1, sol: 1, vale: 1 };
  if (MG) MG.giong = T.giong === "du_phong" ? "" : T.giong;
  function dungGPT() { return !!(MG && T.giong !== "du_phong" && T.gi && T.gi.co && MG.duoc()); }
  function noiSan() { if (T.am) xemGiong().then(function () { if (T.mo && T.am && dungGPT()) MG.mo().catch(function () {}); }); }      // nối giọng trong lúc em nghĩ, có câu trả lời là nói ngay
  function loiGiong(s) { $("trlGiLoi").textContent = s; }
  function xemGiong() {      // hỏi máy chủ một lần; chưa nối ChatGPT thì mỗi lần mở khung hỏi lại
    if (T.giCho) return T.giCho; if (!MG) { T.gi = { co: false }; veGiong(); return (T.giCho = Promise.resolve()); }
    function thu(i) { return fetch(GOC[i], { credentials: "same-origin", cache: "no-store" }).then(function (r) { if (r.ok) return r.json(); throw 0; }).then(function (j) { MG.goc = GOC[i]; return j; }).catch(function () { return i + 1 < GOC.length ? thu(i + 1) : { co: false }; }); }
    var het = new Promise(function (r) { setTimeout(function () { r({ co: false, cham: true }); }, 4000); });
    return (T.giCho = Promise.race([thu(0), het]).then(function (j) { T.gi = j || { co: false }; veGiong(); if (!T.gi.co) setTimeout(function () { T.giCho = null; }, 20000); }));
  }
  function veGiong() {
    var g = T.gi || { co: false }, ds = (g.cac_giong || []).slice().sort(function (a, b) { return (NU[b] || 0) - (NU[a] || 0); });
    if (T.giong && T.giong !== "du_phong" && g.co && ds.indexOf(T.giong) < 0) { T.giong = ""; MG.giong = ""; }
    $("trlGi").innerHTML = (g.co ? ds.map(function (x) { return "<option value=\"" + esc(x) + "\">ChatGPT " + esc(x.charAt(0).toUpperCase() + x.slice(1)) + (NU[x] ? " (nữ)" : " (nam)") + "</option>"; }).join("") : "") + "<option value=\"du_phong\">Hoài My (nữ, không cần ChatGPT)</option>";
    $("trlGi").value = g.co && T.giong !== "du_phong" ? T.giong || g.giong : "du_phong";
    loiGiong(!g.co && g.ly_do && T.giong !== "du_phong" ? String(g.ly_do) : "");
  }
  $("trlGi").addEventListener("change", function () {
    T.giong = this.value; T.am = true; luu(); veAm(); moKhoaLoa(); im(); thoiNghe(true); loiGiong("");
    if (MG) { MG.dong(); MG.nghiDen = 0; MG.giong = T.giong === "du_phong" ? "" : T.giong; }
    doc("Dạ, em đổi sang giọng này rồi ạ. Anh chị nghe có dễ chịu không?", function () {});
  });

  // ---------------------------------------------------------------- nghe
  function micLoi(e) {
    var n = e && (e.name || e.error); T.nghe = false; T.taiCho = false; tt();
    ngheChu(n === "NotAllowedError" || n === "not-allowed" || n === "service-not-allowed" ? "Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang, cho phép Micro rồi bấm lại." : n === "NotFoundError" ? "Máy này chưa thấy micro nào. Anh chị cắm micro, hoặc gõ câu hỏi giúp em." : !window.isSecureContext ? "Micro chỉ dùng được khi mở trang bằng địa chỉ https hoặc ngay trên máy cài TISA BOT. Anh chị gõ câu hỏi giúp em." : "Em chưa mở được micro. Anh chị gõ câu hỏi giúp em.", true);
  }
  function nghe() {
    if (T.nghe) return; im(); noiSan(); T.taiCho = true; T.chu = ""; T.nghe = true; tt();
    if (SR && !T.boSR) return ngheSR(); ngheThu();
  }
  function ngheSR() {
    var r = T.rec = new SR(), het = 0, coChu = false; r.lang = "vi-VN"; r.interimResults = true; r.continuous = true;
    ngheChu("Em đang nghe. Nói xong ngưng một chút là em trả lời.");
    function chot() { clearTimeout(het); if (T.rec !== r) return; T.rec = null; T.nghe = false; try { r.stop(); } catch (e) {} tt(); var c = T.chu; T.chu = ""; if (c) hoi(c); else ngheChu(""); }
    r.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " "; T.chu = t.replace(/\s+/g, " ").trim(); coChu = !!T.chu; ngheChu(T.chu); clearTimeout(het); het = setTimeout(chot, 1500); };
    r.onerror = function (e) {
      if (T.rec !== r) return; if (e.error === "no-speech") return;
      T.rec = null; T.nghe = false; clearTimeout(het);
      if (e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported") { T.boSR = true; T.nghe = true; tt(); return ngheThu(); }      // trình duyệt không nghe hộ được: thu tiếng gửi bộ nghe của TISA BOT
      micLoi(e);
    };
    r.onend = function () { if (T.rec !== r) return; if (coChu) return chot(); T.rec = null; T.nghe = false; T.taiCho = false; tt(); ngheChu("Em chưa nghe thấy gì. Bấm micro rồi nói lại giúp em."); };
    r.chot = chot; try { r.start(); } catch (e) { T.rec = null; micLoi(e); }
  }
  function ngheThu() {
    var md = navigator.mediaDevices; if (!md || !md.getUserMedia || !window.MediaRecorder) return micLoi({});
    md.getUserMedia({ audio: true }).then(function (l) {
      if (!T.nghe) { l.getTracks().forEach(function (t) { t.stop(); }); return; }
      var kieu = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].filter(function (k) { return MediaRecorder.isTypeSupported(k); })[0], m = T.thu = new MediaRecorder(l, kieu ? { mimeType: kieu } : {}), ch = [], dau = Date.now();
      ngheChu("Đang thu tiếng. Nói xong bấm lại micro để gửi.");
      m.ondataavailable = function (e) { if (e.data.size) ch.push(e.data); };
      m.onstop = function () {
        l.getTracks().forEach(function (t) { t.stop(); }); T.thu = null; T.nghe = false; tt(); if (m.bo || Date.now() - dau < 500) return ngheChu("");
        ngheChu("Đang nghe lại lời anh chị…"); var fd = new FormData(); fd.append("file", new Blob(ch, { type: m.mimeType || "audio/webm" }), /mp4/.test(m.mimeType) ? "noi.m4a" : "noi.webm"); fd.append("lang", "vi");
        fetch("/stt", { method: "POST", body: fd, credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (r) { if (r.ok && r.text) { ngheChu(""); hoi(r.text); } else { T.taiCho = false; ngheChu(r.ly_do === "thieu_key" || r.ly_do === "tai_tat" ? "TISA BOT chưa bật bộ nghe giọng nói. Anh chị mở bằng Chrome, hoặc gõ câu hỏi giúp em." : "Em nghe chưa rõ, anh chị nói lại giúp em.", true); } }, function () { T.taiCho = false; ngheChu("Chưa gửi được tiếng nói, anh chị thử lại giúp em.", true); });
      };
      m.start(); setTimeout(function () { if (T.thu === m) m.stop(); }, 45000);
    }, micLoi);
  }
  function thoiNghe(bo) { T.taiCho = false; if (T.rec) { var r = T.rec; if (bo) { T.rec = null; T.nghe = false; try { r.abort(); } catch (e) {} } else r.chot(); } if (T.thu) { T.thu.bo = !!bo; try { T.thu.stop(); } catch (e) {} } if (bo) { T.nghe = false; ngheChu(""); } tt(); }

  // ---------------------------------------------------------------- mở, đóng, né hộp thoại
  function mo(noiLuon) { T.mo = true; K.hidden = false; document.body.classList.add("mo-trl"); moKhoaLoa(); xemGiong(); ve(); tt(); veAm(); neTranh(); if (!T.tin.length && !T.daChao) { T.daChao = 1; doc(chao().chu, function () {}); } if (noiLuon) nghe(); else if (innerWidth > 700) $("trlO").focus(); }
  function dong() { T.mo = false; im(); thoiNghe(true); K.hidden = true; document.body.classList.remove("mo-trl"); }
  function neTranh() { if (!T.mo) return; setTimeout(function () { if (innerWidth < 1100 && (!$("nenHop").hidden || (window.TISAChi && window.TISAChi.dang()))) dong(); }, 350); }
  function coO() { var o = $("trlO"); o.style.height = "auto"; o.style.height = Math.min(110, Math.max(44, o.scrollHeight)) + "px"; }
  K.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; moKhoaLoa();
    if (b.id === "trlDong") return dong();
    if (b.id === "trlAm") { T.am = !T.am; luu(); veAm(); if (!T.am) im(); return; }
    if (b.id === "trlMic") { if (T.noi) { im(); return nghe(); } if (T.nghe) return thoiNghe(false); return nghe(); }
    if (b.id === "trlGui") { thoiNghe(true); return hoi($("trlO").value); }
    if (b.dataset.goi) { thoiNghe(true); return hoi(b.dataset.goi, true); }
    if (b.dataset.lam) { im(); thoiNghe(true); thucHien(b.dataset.lam); }
  });
  $("trlO").addEventListener("input", coO);
  $("trlO").addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); thoiNghe(true); hoi(this.value); } if (e.key === "Escape") dong(); });
  window.TISATroLy = { mo: mo, dong: dong, hoi: hoi, dang: function () { return T.mo; },
    thu: function () { if (T.mo) { T.giuTieng = T.am; dong(); } },      // chỉ từng bước: nhường chỗ trên màn hình
    docBuoc: function (chu) { if (!chu) { T.giuTieng = false; im(); return; } if (T.giuTieng) { T.mo = true; doc(chu, function () {}); T.mo = false; } }, T: T };
  veAm(); tt();
})();
