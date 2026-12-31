/* phong-hop.js (31/12/2026): nói chuyện với cộng sự trong Văn phòng. Máy chủ: server/tisa_phong_hop.py.
   Bấm một cộng sự là nói chuyện riêng, mời thêm người thì cả nhóm vào phòng họp. Mỗi người một giọng: ưu tiên giọng ChatGPT, không có thì giọng miễn phí.
   Hai cách xem cùng một khung: nằm đè lên cảnh 3D (robot thật cử động), hoặc lưới chân dung khi đang ở sơ đồ 2D, màn hình nhỏ, máy không chạy được 3D.
   window.TISAPhongHop(X) trả { rieng(id), chon(id), mo(ds), hop(phong), ve(), dong(), dangMo() }. X: xem chỗ gọi trong board.html. */
(function () {
  "use strict";
  if (window.TISAPhongHop) return;
  var TEN_NAM = /^(đạt|kiên|tài|quân|đại|dũng|bảo|minh|phúc|liêm|tiêu sang|hải|hùng|nam|tuấn|đức|việt|thám|thợ)(?=\s|$)/i;
  var TEN_RIENG = /^(tâm|mỹ|linh|họa|hoạ|dũng|trang|đại|bảo|thảo|ngọc|minh|phúc|liêm|hiền|kiên|hà|hải|hằng|vy|đạt|tài|hân|quân|hùng|nam|tuấn|đức|việt|mai|lan|an|tiêu sang)(?=\s|$)/i;
  var GPT_NU = ["maple", "juniper", "vale", "sol"], GPT_NAM = ["cove", "arbor", "spruce", "ember", "breeze"], CAO = [0, 14, -12, 24, -20, 7, -6];
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, TOI_DA = 7;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cho(ms) { return new Promise(function (x) { setTimeout(x, ms); }); }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var I = { mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), dung: svg('<rect x="7" y="7" width="10" height="10" rx="2"/>'), gui: svg('<path d="M4 12l16-8-6 16-3-7z"/>'),
    loa: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'), tat: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>'), them: svg('<path d="M12 5v14M5 12h14"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    ghi: svg('<path d="M4 6h16M4 12h16M4 18h10"/>'), to: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), cup: svg('<path d="M3 14c5-5 13-5 18 0l-2.4 2.6-3.6-1.6v-2.4a12 12 0 0 0-6 0V15l-3.6 1.6z"/>') };

  window.TISAPhongHop = function (X) {
    var G = X.chu.goi, GC = G.charAt(0).toUpperCase() + G.slice(1), GOC = X.goc, K = null, MG = {}, AC = null, DO = null, MAU = null, nguon = null;
    var S = { mo: false, ds: [], hoi: "", phien: "", log: [], su: [], hang: [], the: [], ghi: [], am: true, nghe: false, noi: "", nghi: false, lan: 0, tt: null, loiGPT: 0, viet: null, loiViet: 0, kieuGiong: "tu" };
    try { S.am = localStorage.getItem("vp-hop-am") !== "0"; S.kieuGiong = localStorage.getItem("vp-hop-giong") || "tu"; } catch (e) {}
    var A = {}, THU = {}; X.AGENTS.forEach(function (a) { A[a.id] = a; var n = nam(a) ? "nam" : "nu"; THU[n] = THU[n] || []; a.__so = THU[n].push(a.id) - 1; });
    function nam(a) { return a.gender === "m" || TEN_NAM.test(String(a.name || "").trim()); }
    function ten(id) { return X.ten(id); }
    function ngan(id) { var m = TEN_RIENG.exec(ten(id)); return m ? m[0] : ten(id); }
    function $(q) { return K && K.querySelector(q); }
    function la3D() { return !!(X.la3D() && X.stage.clientWidth > 760); }
    function O() { return X.office(); }

    // ---------------------------------------------------------------- giọng từng người
    /* Ba nguồn giọng: "gpt" (gói ChatGPT đã nối), "viet" (bộ giọng Việt chạy trên máy, dùng chung với ô chat: cùng một người thì hai nơi cùng một giọng), "edge" (miễn phí, đọc tạm).
       Ai vào phòng thì được xếp một giọng chưa ai trong phòng dùng và giữ nguyên tới lúc rời phòng; hết giọng ChatGPT cùng giới thì lấy giọng Việt, hết nữa thì giọng miễn phí, không bao giờ hai người một giọng. */
    var RG = {};
    function laNam(id) { var v = S.viet || {}, m = (v.cho || {})[id], x = m && (v.ds || []).filter(function (y) { return y.id === m; })[0]; return x ? !!x.nam : nam(A[id]); }      // theo bảng chia giọng của ô chat, không có thì nhìn tên
    function coGPT() { return !!(window.TISAGiongChatGPT && window.RTCPeerConnection && S.tt && S.tt.giong && S.tt.giong.co && Date.now() > S.loiGPT); }
    function coViet() { return !!(AC && S.viet && S.viet.co && Date.now() > S.loiViet); }
    function chonGiong(id) {
      var a = A[id], n = laNam(id), co = S.tt && S.tt.giong && S.tt.giong.cac_giong || [];
      var ban = function (k, g) { return Object.keys(RG).some(function (x) { return x !== id && RG[x].k === k && RG[x].g === g; }); };
      var ds = (n ? GPT_NAM : GPT_NU).filter(function (g) { return !co.length || co.indexOf(g) >= 0; }), v = S.viet || {}, mac = (v.cho || {})[id], dv = (v.ds || []).filter(function (x) { return !!x.nam === n; }).map(function (x) { return x.id; });
      var xoay = function (d) { return d.map(function (_, i) { return d[(a.__so + i) % d.length]; }); };
      var lay = { gpt: coGPT() ? xoay(ds) : [], viet: coViet() ? (mac ? [mac] : []).concat(xoay(dv)) : [] }, thu = S.kieuGiong === "viet" ? ["viet", "gpt"] : ["gpt", "viet"];
      for (var i = 0; i < 2; i++) for (var j = 0; j < lay[thu[i]].length; j++) if (!ban(thu[i], lay[thu[i]][j])) return { k: thu[i], g: lay[thu[i]][j] };
      return { k: "edge", g: "" };
    }
    function giong(id) { return RG[id] || (S.tt ? RG[id] = chonGiong(id) : { k: "edge", g: "" }); }
    function xepLai() { RG = {}; S.ds.forEach(giong); veGiong(); }
    function mieng(id) {
      var m = MG[id], g = giong(id).g; if (!m) { m = MG[id] = window.TISAGiongChatGPT(GOC + "/giong"); m.vai = { ten: ngan(id), nam: laNam(id) }; m.giong = g; m.moKhoa(); }
      if (g && m.giong !== g) { if (m.dangMo) { m.dong(); m.dangMo = false; } m.giong = g; } return m;
    }
    function moMieng(id) {                                                  // máy chủ giữ tối đa ba miệng: đóng người lâu chưa nói nhất
      var m = mieng(id); m.luc = Date.now(); if (m.dangMo) return m;
      var mo = Object.keys(MG).filter(function (k) { return MG[k].dangMo && k !== id; }).sort(function (a, b) { return MG[a].luc - MG[b].luc; });
      var giu = keTiep().concat(S.noi), bo = mo.filter(function (k) { return giu.indexOf(k) < 0; }).concat(mo.filter(function (k) { return giu.indexOf(k) >= 0 && k !== S.noi; }));
      for (var con = mo.length; con >= 3 && bo.length; con--) { var k = bo.shift(); MG[k].dong(); MG[k].dangMo = false; }
      m.dangMo = true; return m;
    }
    function moSan(id) { if (!S.am || giong(id).k !== "gpt") return; var m = moMieng(id), p = m.mo(); if (p && p.catch) p.catch(function () { m.dangMo = false; }); }
    /* Hai người sắp nói: chỉ mở sẵn giọng cho họ. Mở cho cả hàng thì người sau đẩy mất giọng của người trước, ai cũng phải chờ mở lại. */
    function keTiep() { var ra = []; S.hang.some(function (x) { if (x.t === "noi" && x.ai !== S.noi && ra.indexOf(x.ai) < 0) ra.push(x.ai); return ra.length > 1; }); return ra; }
    function sanKe() { keTiep().forEach(function (id) { if (!(MG[id] && MG[id].dangMo)) moSan(id); }); }
    function moKhoa() {                                                     // trình duyệt chỉ cho phát tiếng sau một cú bấm
      if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); DO = AC.createAnalyser(); DO.fftSize = 1024; MAU = new Float32Array(1024); DO.connect(AC.destination); } catch (e) { AC = null; }
      if (AC && AC.state === "suspended") AC.resume().catch(function () {});
      Object.keys(MG).forEach(function (k) { MG[k].moKhoa(); });
    }
    function sach(t) { return String(t || "").replace(/https?:\/\/\S+/g, "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ").replace(/[\[\]{}*_#`"“”|]/g, " ").replace(/\s+/g, " ").trim(); }
    var KHO = {};
    function taiTieng(id, chu) {                                           // giọng Việt trên máy hoặc giọng miễn phí: máy chủ đọc, trang phát
      var r = giong(id), k = r.k + r.g + id + "|" + chu; if (KHO[k]) return KHO[k];
      var so = A[id].__so, d = { chu: chu, nam: laNam(id), so: so, cao: CAO[Math.floor(so / 2) % CAO.length], nhanh: 6 + so % 3 * 3 }; if (r.k === "viet") d.viet = r.g;
      var h = KHO[k] = fetch(GOC + "/doc", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok || r.status === 204) throw new Error("tts"); return r.arrayBuffer(); }).then(function (b) { return AC.decodeAudioData(b); });
      setTimeout(function () { if (KHO[k] === h) delete KHO[k]; }, 60000); return h;
    }
    /* Câu dài tách thành từng câu ngắn: câu đầu xong là cất tiếng ngay, câu sau tải trong lúc câu trước đang đọc. */
    function tach(chu) {
      var ra = [], gom = ""; (chu.match(/[^.!?…]+[.!?…]*\s*/g) || [chu]).forEach(function (c) { gom += c; if (gom.trim().length >= 28 && /[.!?…]\s*$/.test(gom)) { ra.push(gom.trim()); gom = ""; } });
      gom = gom.trim(); if (gom) { if (ra.length && gom.length < 28) ra[ra.length - 1] += " " + gom; else ra.push(gom); } return ra;
    }
    function phat(b) { return new Promise(function (x) { var s = AC.createBufferSource(); s.buffer = b; s.connect(DO); s.onended = function () { if (nguon && nguon.s === s) nguon = null; x(); }; nguon = { s: s, x: x }; s.start(); }); }
    function docTep(id, chu) {
      if (!AC) return docMay(id, chu); var lan = S.lan, r = giong(id), ds = tach(chu);
      return (function tiep(i) {
        if (i >= ds.length || S.lan !== lan) return Promise.resolve(); var k = r.k + r.g + id + "|" + ds[i];
        return taiTieng(id, ds[i]).then(function (b) {
          delete KHO[k]; if (S.lan !== lan) return;
          if (AC.state !== "running") { biChan(); return lang(ds.slice(i).join(" ")); }
          if (ds[i + 1]) taiTieng(id, ds[i + 1]).catch(function () {}); return phat(b).then(function () { return tiep(i + 1); });
        }, function () {
          delete KHO[k]; if (S.lan !== lan) return; var con = ds.slice(i).join(" ");
          if (r.k === "viet") { S.loiViet = Date.now() + 120000; xepLai(); return docTieng(id, con); }      // bộ giọng Việt trục trặc: cả phòng đổi nguồn, đọc tiếp từ đúng câu này
          return docMay(id, con);
        });
      })(0);
    }
    function docMay(id, chu) {
      var ss = window.speechSynthesis, v = ss && ss.getVoices().filter(function (y) { return /^vi/i.test(y.lang); })[0]; if (!v) { bao("Máy này chưa phát được tiếng, " + G + " đọc phụ đề giúp em."); return lang(chu); }
      return new Promise(function (x) { var u = new SpeechSynthesisUtterance(chu); u.voice = v; u.lang = v.lang; u.rate = 1.06; u.pitch = nam(A[id]) ? .8 : 1.05 + A[id].__so % 4 * .08; u.onend = u.onerror = x; S.cau = u; ss.speak(u); setTimeout(x, 3500 + chu.length * 100); });
    }
    function lang(chu) { var lan = S.lan, t = Math.max(1300, chu.split(" ").length * 250), d = Date.now(); return (function vong() { return S.lan !== lan || Date.now() - d > t ? Promise.resolve() : cho(120).then(vong); })(); }
    function docTieng(id, chu) {
      chu = sach(chu); if (!chu) return Promise.resolve(); if (!S.am) return lang(chu);
      if (!S.tt) { var l0 = S.lan, t0 = Date.now(); return (function vong() { return S.lan !== l0 ? Promise.resolve() : S.tt || Date.now() - t0 > 4000 ? (S.tt ? docTieng(id, chu) : docTep(id, chu)) : cho(60).then(vong); })(); }      // mời thêm người ngay giây đầu: đợi biết máy có giọng gì rồi mới cất tiếng
      if (giong(id).k !== "gpt") return docTep(id, chu);
      var lan = S.lan, m = moMieng(id);
      return m.doc(chu).then(function (kq) {
        if (kq === "xong" || kq === "ngung" || S.lan !== lan) return;
        if (kq === "chan") { biChan(); return lang(chu); }
        m.dangMo = false; S.loiGPT = Date.now() + 180000; xepLai();           // ChatGPT hết lượt, rớt mạng: cả phòng đổi nguồn, khỏi chờ lại từng người
        return docTieng(id, m.conLai || chu);
      });
    }
    function mucAm() {
      var v = 0, m = MG[S.noi]; if (m && m.dangDoc) v = m.mucAm ? m.mucAm() : 0;
      else if (nguon && DO) { DO.getFloatTimeDomainData(MAU); var s = 0; for (var i = 0; i < MAU.length; i++) s += MAU[i] * MAU[i]; v = Math.min(1, Math.sqrt(s / MAU.length) * 7); }
      else return .3 + .3 * Math.abs(Math.sin(Date.now() / 95));
      return v;
    }
    function nhip() {
      if (!S.mo) return; requestAnimationFrame(nhip);
      if (!X.dangXem()) return dong();
      var v = S.noi ? mucAm() : 0; if (K.__v !== v) { K.__v = v; K.style.setProperty("--muc", v.toFixed(2)); }
      if (S.o3 && O().dangNoi) O().dangNoi(S.noi, v);
    }
    function ngungTieng() { Object.keys(MG).forEach(function (k) { MG[k].im(); }); if (nguon) { var n = nguon; nguon = null; try { n.s.stop(); } catch (e) {} n.x(); } if (window.speechSynthesis && S.cau) { speechSynthesis.cancel(); S.cau = null; } }

    // ---------------------------------------------------------------- nói qua nói lại
    function gui(chu) {
      chu = String(chu || "").replace(/\s+/g, " ").trim(); if (!chu || !S.mo) return;
      if (S.tt && !S.tt.nao) { bao("Máy này chưa nối gói AI để trò chuyện. " + GC + " mở trang Models, nối Claude hoặc ChatGPT rồi quay lại."); return; }
      var ngat = !!(S.noi || S.hang.length || S.nghi); if (ngat) ngung(true);
      nghiMic(); S.cu = ""; ghi({ ai: "chu", chu: chu }); phuDe("chu", chu); S.nghi = true; S.ketThuc = false; veNut();
      S.boLoi = {}; var lan = ++S.lan, huy = S.huy = new AbortController(), d = duLieu(); d.noi = chu; d.trong_phong = S.ds.slice(); d.hoi = S.hoi; d.lich_su = S.su.slice(-14); d.tinh_hinh = X.tinhHinh(); d.ngat = ngat; d.ghi_chu = S.ghi.splice(0);
      S.su.push({ role: "user", content: chu });
      fetch(GOC + "/noi", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), signal: huy.signal }).then(function (r) {
        if (!r.ok || !r.body) throw new Error("HTTP " + r.status);
        var doc = r.body.getReader(), giai = new TextDecoder(), dem = "";
        return (function doc1() { return doc.read().then(function (x) {
          if (S.lan !== lan) return;
          dem += x.value ? giai.decode(x.value, { stream: true }) : ""; var i;
          while ((i = dem.indexOf("\n")) >= 0) { var l = dem.slice(0, i); dem = dem.slice(i + 1); if (l.trim()) nhan(JSON.parse(l), lan); }
          if (!x.done) return doc1();
        }); })();
      }).catch(function (e) { if (S.lan === lan && !(e && e.name === "AbortError")) nhan({ t: "hong", chu: "Mạng vừa chập chờn, " + G + " nói lại giúp em." }, lan); })
        .then(function () { if (S.lan !== lan) return; S.nghi = false; veNut(); chayHang(); });
    }
    function duLieu() { return { phien: S.phien, anh: G, chu_goi: X.chu.ten, doi: X.AGENTS.map(function (a) { return { id: a.id, ten: ten(a.id), ngan: ngan(a.id), vai: a.title, phong: X.phong(a.room), viec: (a.can || []).slice(0, 3).join(", ") }; }) }; }
    function nhan(x, lan) {
      if (S.lan !== lan || x.t === "song") return;
      if (x.t === "xong") { S.nghi = false; veNut(); chayHang(); return; }
      if (x.t === "hong") { S.nghi = false; bao(x.chu); veNut(); chayHang(); return; }
      if (x.t === "noi" && !x.dau) { var c = S.hang[S.hang.length - 1]; if (c && c.t === "noi" && c.ai === x.ai) { c.chu += " " + x.chu; return; } }
      if (x.t === "noi" && S.boLoi[x.ai]) return; S.hang.push(x); if (x.t === "noi") sanKe();
      chayHang();
    }
    function chayHang() {
      if (S.chay || !S.mo) return; var lan = S.lan, x = S.hang.shift();
      if (!x) { if (S.nghi) return; if (S.noi) { S.noi = ""; veNoi(); } if (S.ketThuc) { dong(); return; } veNut(); if (S.nghe) setTimeout(nghe, 380); return; }
      S.chay = true; nghiMic(); var p;
      if (x.t === "moi") { them(x.ai); p = cho(S.o3 ? 750 : 420); }
      else if (x.t === "ra") { bot(x.ai); p = cho(250); }
      else if (x.t === "giao") { theGiao(x); p = cho(500); }
      else if (x.t === "ketthuc") { S.ketThuc = true; p = Promise.resolve(); }
      else {
        if (!A[x.ai]) p = Promise.resolve();
        else {
          S.noi = x.ai; S.nghi = S.nghi && true; ghi({ ai: x.ai, chu: x.chu }); S.su.push({ role: "assistant", content: "@" + x.ai + ": " + x.chu }); if (S.su.length > 40) S.su.splice(0, 20);
          phuDe(x.ai, x.chu); veNoi(); veNut(); sanKe();
          var ke = S.hang[0]; if (ke && ke.t === "noi" && A[ke.ai] && S.tt && S.am && AC && giong(ke.ai).k !== "gpt") { var cd = tach(sach(ke.chu))[0]; if (cd) taiTieng(ke.ai, cd).catch(function () {}); }      // tải sẵn câu kế cho khỏi khựng
          p = docTieng(x.ai, x.chu).then(function () { return cho(160); });
        }
      }
      p.catch(function () {}).then(function () { S.chay = false; if (S.lan === lan || S.hang.length) chayHang(); });
    }
    /* Ngắt lời: dừng tiếng, bỏ các câu chưa nói. Việc chưa hiện thẻ thì coi như chưa giao, báo lại cho đội biết ở câu sau. */
    function ngung(guiTiep) {
      S.hang.forEach(function (x) { if (x.t === "moi") them(x.ai); else if (x.t === "ra") bot(x.ai); else if (x.t === "giao") S.ghi.push('Việc "' + x.tieu_de + '" CHƯA được giao vì ' + G + " ngắt lời."); });
      S.hang = []; S.lan++; S.nghi = false; if (S.huy) try { S.huy.abort(); } catch (e) {} ngungTieng(); S.noi = ""; veNoi(); veNut(); if (!guiTiep && S.nghe) setTimeout(nghe, 320);
    }

    // ---------------------------------------------------------------- giao việc thật
    function theGiao(x) {
      var t = { id: "v" + Date.now().toString(36) + S.the.length, x: x, con: 8, tt: "cho" }; S.the.push(t); ghi({ the: t });
      var mau = X.mau(x.ai); if (S.o3 && O().giao) O().giao(x.boi && S.ds.indexOf(x.boi) >= 0 ? x.boi : S.ds[0], x.ai, mau); else tiaThe(x.boi, x.ai, mau);
      t.hen = setInterval(function () { if (t.tt !== "cho") return clearInterval(t.hen); if (S.chon) return; t.con--; if (t.con <= 0) xongThe(t); else veThe(t); }, 1000);
    }
    var NOI_TIEP = Promise.resolve();
    function xongThe(t) {
      if (t.tt !== "cho") return; clearInterval(t.hen); t.tt = "dang"; veThe(t);
      NOI_TIEP = NOI_TIEP.then(function () { return X.giaoViec(t.x.ai, t.x.tieu_de, t.x.noi_dung); }).then(function (ok) { t.tt = ok ? "xong" : "loi"; if (ok) { S.daGiao = (S.daGiao || 0) + 1; if (S.o3 && S.mo && S.kieu === "hop") O().bangHop(bang()); } S.ghi.push('Việc "' + t.x.tieu_de + '" ' + (ok ? "đã giao thật cho " + ngan(t.x.ai) : "giao KHÔNG được, máy báo lỗi") + "."); veThe(t); return cho(60); }, function () { t.tt = "loi"; veThe(t); });
    }
    function huyThe(t) { if (t.tt !== "cho") return; clearInterval(t.hen); t.tt = "huy"; S.boLoi[t.x.ai] = 1; S.hang = S.hang.filter(function (y) { return !(y.t === "noi" && y.ai === t.x.ai); });      /* huỷ rồi thì đừng để bạn ấy nói "em nhận việc" */ S.ghi.push(GC + ' đã HUỶ việc "' + t.x.tieu_de + '", không giao nữa.'); veThe(t); }
    function chuThe(t) {
      var c = t.tt === "cho";
      return '<div class="ph-viec la-' + t.tt + '" data-the="' + t.id + '" style="--rc:' + X.mau(t.x.ai) + '"><div class="ph-v-d"><span class="ph-av">' + X.hinh(t.x.ai) + "</span><div><small>" + ({ cho: "Giao cho ", dang: "Đang giao cho ", xong: "Đã giao cho ", huy: "Đã huỷ, không giao ", loi: "Chưa giao được cho " }[t.tt]) + esc(ngan(t.x.ai)) + "</small><b>" + esc(t.x.tieu_de) + "</b></div></div>" +
        (c || t.tt === "loi" ? "<p>" + esc(t.x.noi_dung) + "</p>" : "") +
        (c ? '<div class="ph-v-n"><button type="button" class="chinh" data-ph-giao="' + t.id + '">Giao ngay (' + t.con + ')</button><button type="button" data-ph-huy="' + t.id + '">Huỷ</button></div>' : t.tt === "xong" ? '<div class="ph-v-x">Đội đang nhận việc. Xem ở trang Tiến độ.</div>' : "") + "</div>";
    }
    function veThe(t) { if (!K) return; Array.prototype.forEach.call(K.querySelectorAll('[data-the="' + t.id + '"]'), function (e) { if (t.tt === "cho") { var b = e.querySelector("[data-ph-giao]"); if (b) { b.textContent = "Giao ngay (" + t.con + ")"; return; } } e.outerHTML = chuThe(t); }); veTheNoi(); }
    function veTheNoi() { var o = $(".ph-the"); if (!o) return; var c = S.the.filter(function (t) { return t.tt === "cho"; }).slice(-2), h = c.map(function (t) { return t.id; }).join(); if (o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = c.map(chuThe).join(""); } }

    // ---------------------------------------------------------------- người trong phòng
    function them(id) {
      if (!A[id] || S.ds.indexOf(id) >= 0 || S.ds.length >= TOI_DA) return false; S.ds.push(id); moSan(id);
      if (S.o3) { if (S.kieu === "gap") { S.kieu = "hop"; O().moHop(S.ds.slice(0, -1), { nhanh: true, bang: bang() }); } O().vaoGhe(id); O().bangHop(bang()); leHop(); }
      else if (S.ds.length > 1) setTimeout(function () { tiaThe(S.ds[0], id, X.mau(id)); }, 60);
      ghi({ tin: ngan(id) + " vào phòng" }); ve(); return true;
    }
    function bot(id) {
      var i = S.ds.indexOf(id); if (i < 0 || S.ds.length < 2) return; S.ds.splice(i, 1); if (S.hoi === id) S.hoi = ""; if (MG[id]) { MG[id].dong(); MG[id].dangMo = false; } delete RG[id];
      if (S.o3 && S.kieu === "hop") { O().raHop(id); O().bangHop(bang()); } ghi({ tin: ngan(id) + " ra khỏi phòng" }); ve();
    }
    function bang() { return { tieuDe: S.ds.length > 1 ? "Trao đổi cùng " + S.ds.length + " cộng sự" : "Trao đổi với " + ngan(S.ds[0]), tren: S.daGiao ? "ĐÃ GIAO " + S.daGiao + " VIỆC" : "ĐANG HỌP", dong: [] }; }
    function leHop() { if (S.o3 && O().leHop) O().leHop(S.mo && K && S.kieu === "hop" && !K.classList.contains("an-log") && X.stage.clientWidth > 820 ? 314 : 0); }
    function chon(id) { if (!S.mo || S.ds.indexOf(id) < 0) return; S.hoi = S.hoi === id ? "" : id; ve(); bao(S.hoi ? GC + " đang nói với " + ngan(id) + "." : GC + " đang nói với cả phòng."); }
    function tiaThe(a, b, mau) {
      var x = K && K.querySelector('.ph-o[data-ai="' + a + '"]'), y = K && K.querySelector('.ph-o[data-ai="' + b + '"]'), l = $(".ph-luoi"); if (!x || !y || x === y || S.o3 || X.it) return;
      var L = l.getBoundingClientRect(), p = x.getBoundingClientRect(), q = y.getBoundingClientRect(), x0 = p.left + p.width / 2 - L.left, y0 = p.top + p.height / 2 - L.top, x1 = q.left + q.width / 2 - L.left, y1 = q.top + q.height / 2 - L.top, s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      s.setAttribute("class", "ph-tia"); s.style.setProperty("--t", mau); var d = "M" + x0 + " " + y0 + "Q" + (x0 + x1) / 2 + " " + (Math.min(y0, y1) - 90) + " " + x1 + " " + y1; s.innerHTML = '<path class="a" pathLength="100" d="' + d + '"/><path class="b" pathLength="100" d="' + d + '"/>'; l.appendChild(s); y.classList.add("la-nhan");
      setTimeout(function () { s.remove(); y.classList.remove("la-nhan"); }, 1500);
    }

    // ---------------------------------------------------------------- nghe micro
    function ngheChu(t, loi) { var o = $(".ph-nghe"); if (!o) return; o.innerHTML = t || ""; o.classList.toggle("la-loi", !!loi); }
    function batMic() { S.nghe = true; S.hong = 0; S.cu = ""; veNut(); nghe(); }
    function tatMic() { S.nghe = false; nghiMic(); veNut(); }
    function nghiMic() { clearTimeout(S.hen); var r = S.rec; S.rec = null; if (r) try { r.abort(); } catch (e) {} var t = S.thu; S.thu = null; if (t) { t.bo = true; try { t.stop(); } catch (e) {} } }
    function ban() { return !!(S.noi || S.nghi || S.chay || S.hang.length); }
    function loiMic(t) { S.nghe = false; ngheChu(t, true); veNut(); }
    function nghe() {
      if (!S.nghe || ban() || S.rec || S.thu || !S.mo) return; if (!SR || S.boSR) return thuTieng();
      var r = new SR(), luc = Date.now(); r.lang = "vi-VN"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1; S.rec = r; veNut();
      r.onresult = function (e) {
        if (S.rec !== r || ban()) return; var chu = "", xong = true;
        for (var i = 0; i < e.results.length; i++) { chu += " " + e.results[i][0].transcript.trim(); if (!e.results[i].isFinal) xong = false; }
        chu = chu.replace(/\s+/g, " ").trim(); if (!chu) return; S.hong = 0; S.cu = chu; phuDe("chu", chu, true); clearTimeout(S.hen);
        var lung = /(^|\s)(và|rồi|là|thì|cho|với|của|vào|trong|ở|tên|đến|tới|lên|lúc|từ|hoặc|nhưng|mà|để|cái|ờ|à)$/i.test(chu), it = chu.split(" ").length <= 4;      // câu còn lửng thì chờ thêm
        S.hen = setTimeout(function () { if (S.rec === r) gui(chu); }, lung ? 2600 : it && xong ? 850 : xong ? 1300 : 1900);
      };
      r.onerror = function (e) {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") loiMic("Micro đang bị chặn. Bấm biểu tượng bên trái địa chỉ trang, chọn Cho phép Micro, rồi bấm lại nút micro. Hoặc " + G + " gõ vào ô bên cạnh.");
        else if (e.error === "audio-capture") loiMic("Em không thấy micro nào trên máy này. " + GC + " cắm micro hoặc gõ vào ô bên cạnh.");
        else if (e.error === "network" || e.error === "language-not-supported") { S.hong += 3; if (S.hong > 5) S.boSR = true; }
      };
      r.onend = function () {
        var con = S.rec === r; if (con) S.rec = null; if (Date.now() - luc < 700) S.hong++;
        if (con && S.cu && S.nghe) { clearTimeout(S.hen); gui(S.cu); return; }
        if (S.hong > 7) { if (S.boSR) return loiMic("Trình duyệt không nghe được lúc này. " + GC + " bấm lại micro, hoặc gõ vào ô bên cạnh."); S.boSR = true; S.hong = 0; }
        if (S.nghe && !ban()) setTimeout(nghe, S.hong ? 600 : 120);
      };
      try { r.start(); } catch (x) { S.rec = null; S.hong++; if (S.hong < 8) setTimeout(nghe, 600); }
    }
    function thuTieng() {                                                   // trình duyệt không tự nghe ra chữ: thu tiếng, bấm lại micro thì gửi máy chủ nghe
      if (!navigator.mediaDevices || !window.MediaRecorder) return loiMic("Trình duyệt này không dùng được micro. " + GC + " mở TISA BOT bằng Chrome hoặc Edge, hoặc gõ vào ô bên cạnh.");
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (m) {
        if (!S.nghe || S.thu || ban() || !S.mo) { m.getTracks().forEach(function (t) { t.stop(); }); return; }
        var manh = [], r = S.thu = new MediaRecorder(m); veNut();
        r.ondataavailable = function (e) { if (e.data.size) manh.push(e.data); };
        r.onstop = function () {
          m.getTracks().forEach(function (t) { t.stop(); }); if (S.thu === r) S.thu = null; if (r.bo || !manh.length) return;
          var f = new FormData(); f.append("file", new Blob(manh, { type: r.mimeType }), /mp4/.test(r.mimeType) ? "noi.mp4" : /ogg/.test(r.mimeType) ? "noi.ogg" : "noi.webm"); f.append("lang", "vi"); ngheChu("Em đang nghe lại câu vừa nói…");
          fetch("/stt", { method: "POST", body: f, credentials: "same-origin" }).then(function (x) { return x.json(); }).then(function (j) { if (j.ok && j.text) gui(j.text); else ngheChu("Máy này chưa có phần nghe tiếng cho trình duyệt đang dùng. " + GC + " mở bằng Chrome hoặc Edge, hoặc gõ vào ô bên cạnh.", true); })
            .catch(function () { ngheChu("Chưa nghe lại được, " + G + " nói lại hoặc gõ vào ô bên cạnh.", true); });
        };
        r.start();
      }).catch(function (e) { loiMic(e && e.name === "NotFoundError" ? "Em không thấy micro nào trên máy này. " + GC + " cắm micro hoặc gõ vào ô bên cạnh." : "Micro đang bị chặn. Bấm biểu tượng bên trái địa chỉ trang, chọn Cho phép Micro, rồi bấm lại."); });
    }

    // ---------------------------------------------------------------- vẽ
    function ghi(x) {
      S.log.push(x); if (S.log.length > 160) S.log.shift(); var o = $(".ph-log"); if (!o) return;
      var h = x.the ? chuThe(x.the) : x.tin ? '<p class="ph-tin">' + esc(x.tin) + "</p>" : '<div class="ph-c' + (x.ai === "chu" ? " la-chu" : "") + '" style="--rc:' + (x.ai === "chu" ? "#E0B53E" : X.mau(x.ai)) + '">' + (x.ai === "chu" ? "" : '<span class="ph-av">' + X.hinh(x.ai) + "</span>") + "<div><b>" + esc(x.ai === "chu" ? GC : ngan(x.ai)) + '</b><p class="ct">' + esc(x.chu) + "</p></div></div>";
      o.insertAdjacentHTML("beforeend", h); o.scrollTop = 1e6; if (x.the) veTheNoi();
    }
    function phuDe(ai, chu, tam) { var o = $(".ph-phude"); if (!o) return; o.style.setProperty("--rc", ai === "chu" ? "#E0B53E" : X.mau(ai)); o.className = "ph-phude ct" + (chu ? "" : " la-trong") + (tam ? " la-tam" : "") + (ai === "chu" ? " la-chu" : ""); o.innerHTML = chu ? "<b>" + esc(ai === "chu" ? GC : ngan(ai)) + "</b><span>" + esc(chu.length > 260 ? chu.slice(0, 258) + "…" : chu) + "</span>" : ""; }
    function bao(t) { ngheChu(t); clearTimeout(S.henBao); S.henBao = setTimeout(function () { if (S.mo) veNut(); }, 6500); S.baoDen = Date.now() + 6400; }
    function biChan() { ngheChu('Trình duyệt đang chặn tiếng. <button type="button" data-ph="motieng">Bấm để nghe</button>', true); S.baoDen = Date.now() + 20000; }
    function veNoi() { if (!K) return; Array.prototype.forEach.call(K.querySelectorAll(".ph-o"), function (e) { e.classList.toggle("la-noi", e.dataset.ai === S.noi); }); if (S.o3 && O().dangNoi) O().dangNoi(S.noi, 0); }
    function veNut() {
      if (!K) return; var m = $(".ph-mic"), noi = !!S.noi, ng = !!(S.rec || S.thu); m.className = "ph-mic" + (noi || S.nghi ? " la-ngat" : S.nghe ? " la-nghe" : ""); m.innerHTML = noi || S.nghi ? I.dung : I.mic; m.setAttribute("aria-label", noi || S.nghi ? "Ngắt lời để " + G + " nói" : S.nghe ? "Tắt micro" : "Bật micro"); m.title = m.getAttribute("aria-label");
      K.classList.toggle("la-nghi", S.nghi && !noi); $('[data-ph="am"]').innerHTML = S.am ? I.loa : I.tat; $('[data-ph="am"]').setAttribute("aria-label", S.am ? "Tắt tiếng" : "Bật tiếng");
      if (Date.now() < (S.baoDen || 0)) return;
      ngheChu(noi ? "Bấm nút vuông hoặc phím cách để ngắt lời" : S.nghi ? "Đội đang suy nghĩ…" : ng ? (S.thu ? "Đang thu tiếng, nói xong bấm lại micro để gửi" : "Đang nghe, " + G + " cứ nói tự nhiên") : S.nghe ? "Đang mở micro…" : "Bấm micro để nói, hoặc gõ vào ô bên cạnh");
    }
    var TEN_NGUON = { gpt: "Giọng ChatGPT", viet: "Giọng Việt", edge: "Giọng miễn phí" };
    function veGiong() {
      var o = $(".ph-giong"); if (!o) return; if (!S.tt) { o.textContent = ""; o.hidden = true; return; } o.hidden = false; var k = giong(S.ds[0]).k; o.textContent = TEN_NGUON[k]; o.title = "Đổi loại giọng của cộng sự";
      var m = $(".ph-gm"); if (!m) return; m.hidden = !S.moGiong; o.setAttribute("aria-expanded", S.moGiong ? "true" : "false"); if (!S.moGiong) return;
      var v = S.viet || {}, chon = coViet() && (S.kieuGiong === "viet" || !coGPT()) ? "viet" : "gpt", tg = S.tt.giong || {};
      var dong = function (id, ten, ta, duoc) { return '<button type="button" role="menuitemradio" aria-checked="' + (chon === id) + '" data-ph-giong="' + id + '"' + (duoc ? "" : " disabled") + '><i></i><span><b>' + ten + "</b><small>" + esc(ta) + "</small></span></button>"; };
      m.innerHTML = "<h4>Giọng của cộng sự</h4>" + dong("gpt", "ChatGPT trước", coGPT() ? "9 giọng, dùng gói ChatGPT đã nối. Phòng đông quá thì mượn thêm giọng Việt cho khỏi trùng." : tg.ly_do || "ChatGPT đang bận, thử lại sau ít phút.", coGPT()) +
        dong("viet", "Giọng Việt trên máy", coViet() ? (v.ds || []).length + " giọng Bắc, Trung, Nam. Không cần gói ChatGPT." : v.ly_do || "Bộ giọng Việt chưa có trên máy này.", coViet()) +
        "<ul>" + S.ds.map(function (id) { var r = giong(id), x = r.k === "viet" && (v.ds || []).filter(function (y) { return y.id === r.g; })[0]; return '<li style="--rc:' + X.mau(id) + '"><b>' + esc(ngan(id)) + "</b><span>" + esc(x ? x.ten + (x.mien ? ", " + x.mien : "") : r.k === "gpt" ? "ChatGPT " + r.g : "Giọng miễn phí") + "</span></li>"; }).join("") + "</ul>";
    }
    function doiGiong(k) { if (S.kieuGiong !== k) { S.kieuGiong = k; try { localStorage.setItem("vp-hop-giong", k); } catch (e) {} KHO = {}; Object.keys(MG).forEach(function (x) { if (x !== S.noi) { MG[x].dong(); MG[x].dangMo = false; } }); xepLai(); sanKe(); } S.moGiong = false; veGiong(); }
    /* Bộ giọng Việt của ô chat: máy chủ cho biết đã chạy được chưa và ai giọng nào. Trả lời trễ thì phòng cứ mở, có rồi mới xếp cho ai còn đọc tạm. */
    function hoiViet() {
      var h = fetch(GOC + "/giong-viet", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ doi: X.AGENTS.map(function (a) { return { id: a.id, ten: ten(a.id), nam: nam(a) }; }) }) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (v) {
        S.viet = v; if (S.mo && S.tt) { S.ds.forEach(function (id) { if (RG[id] && RG[id].k === "edge" && id !== S.noi) delete RG[id]; }); veGiong(); } });
      return Promise.race([h, cho(1200)]);
    }
    function ve() {
      if (!K) return; var mot = S.ds.length === 1; $(".ph-tua b").textContent = mot ? "Nói chuyện với " + ngan(S.ds[0]) : "Phòng họp, " + S.ds.length + " cộng sự"; veGiong();
      $(".ph-luoi").innerHTML = '<div class="ph-o la-chu" data-ai="chu" style="--rc:#E0B53E"><span class="ph-mat">' + X.hinh("chu") + "</span><b>" + esc(X.chu.ngan) + "</b></div>" + S.ds.map(function (id) {
        return '<div class="ph-o' + (S.hoi === id ? " la-hoi" : "") + (S.noi === id ? " la-noi" : "") + '" data-ai="' + id + '" style="--rc:' + X.mau(id) + '"><button type="button" class="ph-chonn" data-ph-chon="' + id + '" title="Nói riêng với ' + esc(ngan(id)) + '"><span class="ph-mat">' + X.hinh(id) + "</span><b>" + esc(ten(id)) + "</b><small>" + esc(A[id].title || "") + '</small></button><span class="ph-song" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + (mot ? "" : '<button type="button" class="ph-ra" data-ph-ra="' + id + '" aria-label="Mời ' + esc(ngan(id)) + ' ra">' + I.x + "</button>") + "</div>"; }).join("");
      $(".ph-luoi").style.setProperty("--n", S.ds.length + 1); $('[data-ph="hoso"]').hidden = !mot; $('[data-ph="moi"]').disabled = S.ds.length >= TOI_DA;
    }
    function veChon(loc) {
      var o = $(".ph-chon"); if (!S.chon) { o.hidden = true; o.innerHTML = ""; return; } o.hidden = false; var ph = {}; X.AGENTS.forEach(function (a) { (ph[a.room] = ph[a.room] || []).push(a); });
      if (!o.firstChild) { o.innerHTML = '<div class="ph-ch"><div class="ph-ch-d"><b>Mời ai vào phòng?</b><input type="search" placeholder="Tìm tên hoặc việc" aria-label="Tìm cộng sự"><button type="button" class="ph-n" data-ph="dongchon" aria-label="Đóng">' + I.x + '</button></div><div class="ph-ch-ds"></div></div>'; o.querySelector("input").addEventListener("input", function () { veChon(this.value); }); if (!("ontouchstart" in window)) o.querySelector("input").focus(); }
      var bo = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }, q = bo(loc != null ? loc : o.querySelector("input").value);
      o.querySelector(".ph-ch-ds").innerHTML = Object.keys(ph).map(function (r) {
        var ds = ph[r].filter(function (a) { return !q || bo(ten(a.id) + " " + a.title + " " + X.phong(r)).indexOf(q) >= 0; }); if (!ds.length) return "";
        return '<section><h4><i style="background:' + X.mau(ds[0].id) + '"></i>' + esc(X.phong(r)) + "</h4><div>" + ds.map(function (a) { var co = S.ds.indexOf(a.id) >= 0; return '<button type="button" class="ph-ng' + (co ? " la-co" : "") + '" data-ph-them="' + a.id + '" style="--rc:' + X.mau(a.id) + '"' + (!co && S.ds.length >= TOI_DA ? " disabled" : "") + '><span class="ph-av">' + X.hinh(a.id) + "</span><span><b>" + esc(ten(a.id)) + "</b><small>" + (co ? "Đang trong phòng" : esc(a.title || "")) + "</small></span></button>"; }).join("") + "</div></section>"; }).join("") || '<p class="ph-tin">Không tìm thấy ai.</p>';
    }
    function dungKhung() {
      if (!document.getElementById("ph-css")) { var c = document.createElement("style"); c.id = "ph-css"; c.textContent = CSS; document.head.appendChild(c); }
      K = document.createElement("div"); K.className = "ph" + (S.o3 ? " la-3d" : " la-luoi"); K.setAttribute("role", "dialog"); K.setAttribute("aria-label", "Phòng họp với cộng sự");
      K.innerHTML = '<div class="ph-dau"><span class="ph-tua"><i></i><b></b><button type="button" class="ph-giong" data-ph="giong" aria-haspopup="menu" hidden></button></span><span class="ph-nut"><button type="button" data-ph="moi">' + I.them + '<span>Mời thêm</span></button><button type="button" data-ph="hoso"><span>Hồ sơ</span></button><button type="button" class="ph-n" data-ph="ghi" aria-label="Ẩn hiện lời ghi">' + I.ghi + "</button>" + (S.o3 && document.fullscreenEnabled ? '<button type="button" class="ph-n" data-ph="toan" aria-label="Toàn màn hình">' + I.to + "</button>" : "") + '<button type="button" class="ph-do" data-ph="dong">' + I.cup + "<span>Kết thúc</span></button></span></div>" +
        '<div class="ph-giua"><div class="ph-luoi"></div><aside class="ph-ben"><div class="ph-log" aria-live="polite"></div></aside></div><div class="ph-the"></div><div class="ph-gm" role="menu" hidden></div><div class="ph-duoi"><div class="ph-phude la-trong ct"></div><div class="ph-thanh"><button type="button" class="ph-mic" data-ph="mic"></button><div class="ph-go"><input type="text" maxlength="1500" placeholder="Gõ để nói…" aria-label="Gõ để nói"><button type="button" class="ph-n" data-ph="gui" aria-label="Gửi">' + I.gui + '</button></div><button type="button" class="ph-n" data-ph="am"></button></div><div class="ph-nghe" aria-live="polite"></div></div><div class="ph-chon" hidden></div>';
      (S.o3 ? X.stage : document.body).appendChild(K); X.stage.classList.toggle("co-ph", S.o3); if (S.o3 && X.stage.clientHeight < 520) K.classList.add("an-log");
      K.addEventListener("click", bam); K.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); K.addEventListener("wheel", function (e) { e.stopPropagation(); }, { passive: true });
      K.querySelector(".ph-go input").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); moKhoa(); var v = this.value; this.value = ""; gui(v); } });
      K.querySelector(".ph-go input").addEventListener("focus", function () { if (S.nghe && !S.cu) nghiMic(); }); K.querySelector(".ph-go input").addEventListener("blur", function () { if (S.nghe) setTimeout(nghe, 200); });
      ve(); veNut(); leHop();
    }
    function bam(e) {
      var b = e.target.closest("button"); if (!b) return; e.stopPropagation(); moKhoa(); var v = b.dataset.ph, t;
      var tim = function (id) { return S.the.filter(function (y) { return y.id === id; })[0]; };
      if (b.dataset.phGiao) { if ((t = tim(b.dataset.phGiao))) xongThe(t); return; } if (b.dataset.phHuy) { if ((t = tim(b.dataset.phHuy))) huyThe(t); return; }
      if (b.dataset.phChon) return chon(b.dataset.phChon); if (b.dataset.phRa) return bot(b.dataset.phRa);
      if (b.dataset.phThem) { var id = b.dataset.phThem; if (S.ds.indexOf(id) >= 0) bot(id); else if (them(id) && !ban()) chaoVao(id); veChon(); return; }
      if (v === "dong") return dong(); if (v === "moi") { S.chon = !S.chon; return veChon(); } if (v === "dongchon") { S.chon = false; return veChon(); }
      if (v === "hoso") { var ai = S.ds[0]; dong(); return X.hoSo(ai); } if (v === "ghi") { K.classList.toggle("an-log"); leHop(); return; }
      if (v === "toan") { if (document.fullscreenElement) document.exitFullscreen(); else X.stage.requestFullscreen().catch(function () {}); return; }
      if (v === "giong") { S.moGiong = !S.moGiong; return veGiong(); } if (b.dataset.phGiong) return doiGiong(b.dataset.phGiong);
      if (v === "am") { S.am = !S.am; try { localStorage.setItem("vp-hop-am", S.am ? "1" : "0"); } catch (x) {} if (!S.am) ngungTieng(); return veNut(); }
      if (v === "motieng") { S.baoDen = 0; return veNut(); }
      if (v === "gui") { var o = K.querySelector(".ph-go input"), c = o.value; o.value = ""; return gui(c); }
      if (v === "mic") return bamMic();
    }
    function bamMic() { S.baoDen = 0; if (S.noi || S.nghi || S.hang.length) { ngung(); if (!S.nghe) batMic(); return; } if (S.thu) { try { S.thu.stop(); } catch (e) {} S.nghe = false; veNut(); return; } if (S.nghe) { if (S.cu) { clearTimeout(S.hen); gui(S.cu); } else tatMic(); } else batMic(); }
    document.addEventListener("keydown", function (e) {
      if (!S.mo) return; var go = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).nodeName) || (e.target || {}).isContentEditable;
      if (e.key === "Escape" && S.chon) { S.chon = false; veChon(); return; } if (e.code === "Space" && !go && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); moKhoa(); bamMic(); }
    });
    window.addEventListener("tisa-khung-an", function () { if (S.mo) { tatMic(); ngung(true); } });
    window.addEventListener("pagehide", function () { nghiMic(); ngungTieng(); Object.keys(MG).forEach(function (k) { MG[k].dong(); }); });

    // ---------------------------------------------------------------- mở, đóng
    var CHAO = ["Dạ em nghe đây {a}.", "Em đây {a} ơi, {a} nói đi ạ.", "Dạ {a} gọi em.", "Em có mặt rồi {a}, {a} cần gì ạ?"];
    function noiSan(id, chu) { S.hang.push({ t: "noi", ai: id, chu: chu.replace(/\{a\}/g, G), dau: true }); chayHang(); }
    function chaoVao(id) { noiSan(id, CHAO[A[id].__so % CHAO.length]); }
    function goi() { return fetch(GOC + "/tinh-trang", { credentials: "same-origin", cache: "no-store" }).then(function (r) { if (r.status === 401 || r.status === 403) throw new Error("quyen"); if (!r.ok) throw new Error("khong"); return r.json(); }); }
    function mo(ds, o) {
      if (!X.co) { X.toast("Phần nói chuyện chạy trong TISA BOT. " + GC + " mở Văn phòng từ TISA BOT giúp em."); return false; }
      ds = (ds || []).filter(function (x) { return A[x]; }).slice(0, TOI_DA); if (!ds.length) return false;
      if (S.mo) { ds.forEach(function (x) { if (them(x) && !ban()) chaoVao(x); }); return true; }
      o = o || {}; S.mo = true; S.ds = ds.slice(); S.hoi = ""; S.log = []; S.su = []; S.hang = []; S.the = []; S.boLoi = {}; RG = {}; S.moGiong = false; S.daGiao = 0; S.ghi = []; S.noi = ""; S.nghi = S.chay = S.chon = S.ketThuc = false; S.baoDen = 0; S.lan++; S.phien = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      S.o3 = la3D(); S.kieu = ds.length > 1 ? "hop" : "gap"; dungKhung(); moKhoa(); if (window.speechSynthesis) speechSynthesis.getVoices();
      if (S.o3) { if (S.kieu === "gap") O().gap(ds[0]); else O().moHop(ds, { bang: bang() }); }
      requestAnimationFrame(nhip); S.nghe = o.mic !== false; var p = S.phien;
      Promise.all([goi(), hoiViet()]).then(function (t) {
        t = t[0]; if (S.phien !== p || !S.mo) return; S.tt = t; xepLai();
        if (!t.nao) { S.nghe = false; veNut(); bao("Máy này chưa nối gói AI để trò chuyện. " + GC + " mở trang Models, nối Claude hoặc ChatGPT rồi quay lại."); return; }
        var d = duLieu(); fetch(GOC + "/mo", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }).catch(function () {});      // mở sẵn bộ não trong lúc chào
        S.ds.slice(0, 3).forEach(moSan);
        if (S.ds.length === 1) chaoVao(S.ds[0]); else noiSan(S.ds[0], "Dạ cả đội có mặt rồi {a}, {a} nói đi ạ.");
        if (o.moi) { S.chon = true; veChon(); }
      }).catch(function (e) {
        if (S.phien !== p || !S.mo) return; S.nghe = false; S.tt = { nao: "x" }; veNut(); bao(e && e.message === "quyen" ? "Tài khoản này chưa được mở phần nói chuyện với cộng sự. Nhờ chủ máy cấp quyền." : "Bản TISA BOT đang chạy chưa có phần nói chuyện. " + GC + " khởi động lại TISA BOT rồi thử lại."); S.baoDen = Date.now() + 6e5;
      });
      return true;
    }
    function dong() {
      if (!S.mo) return; S.mo = false; S.lan++; S.hang = []; S.noi = ""; if (S.huy) try { S.huy.abort(); } catch (e) {} S.nghe = false; nghiMic(); ngungTieng(); Object.keys(MG).forEach(function (k) { MG[k].dong(); delete MG[k]; }); KHO = {};
      var con = S.the.filter(function (t) { return t.tt === "cho"; }); con.forEach(xongThe); if (con.length) X.toast("Em giao tiếp " + con.length + " việc vừa chốt.");
      if (S.o3) { if (O().dangNoi) O().dangNoi("", 0); if (S.kieu === "hop") O().thoiHop(); else O().thoiGap(); if (document.fullscreenElement === X.stage) document.exitFullscreen().catch(function () {}); }
      X.stage.classList.remove("co-ph"); var k = K; K = null; k.classList.add("la-dong"); setTimeout(function () { k.remove(); }, 260);
    }
    return { rieng: function (id) { return A[id] && X.co ? mo([id]) : false; }, chon: chon, mo: mo, dong: dong, dangMo: function () { return S.mo; }, ve: function () { if (S.mo) ve(); }, noi: gui, __S: S, __giong: function (id) { return giong(id); },
      hop: function (r) { var ds = X.AGENTS.filter(function (a) { return a.room === r; }).map(function (a) { return a.id; }); if (ds.indexOf("tam") < 0 && A.tam) ds.unshift("tam"); return mo(ds); } };
  };

  var CSS = `
.ph{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;color:#fff;font-family:var(--font-body);animation:ph-vao .28s ease-out;pointer-events:none}
.ph>*{pointer-events:auto}.ph button{font-family:inherit}.ph.la-dong{opacity:0;transition:opacity .22s}@keyframes ph-vao{from{opacity:0}}
.ph.la-luoi{position:fixed;z-index:900;pointer-events:auto;background:radial-gradient(70% 60% at 18% 8%,#4c2fb0 0,transparent 70%),radial-gradient(60% 60% at 90% 90%,#0f6f8f 0,transparent 70%),#10143a}
.ph-dau{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;padding:12px 14px}
.ph-tua{display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border-radius:999px;background:rgba(14,18,46,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.ph-tua i{width:9px;height:9px;border-radius:50%;background:#34D27B;box-shadow:0 0 0 4px rgba(52,210,123,.25)}.ph-tua b{font:700 14.5px/1.2 var(--font-display)}.ph .ph-giong{all:unset;cursor:pointer;font:500 12px/1 var(--font-body);color:rgba(255,255,255,.86);padding:5px 9px;margin:-3px -6px -3px 0;border-radius:999px;background:rgba(255,255,255,.13)}.ph .ph-giong::after{content:"";display:inline-block;width:5px;height:5px;margin:0 1px 2px 7px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}.ph .ph-giong:hover{background:rgba(255,255,255,.24)}.ph .ph-giong[hidden]{display:none}
.ph-gm{position:absolute;z-index:4;left:14px;top:58px;width:min(330px,calc(100% - 28px));max-height:calc(100% - 190px);overflow:auto;padding:14px;border-radius:18px;color:var(--ink);background:var(--surface);box-shadow:0 26px 50px -20px rgba(0,0,0,.65)}.ph-gm[hidden]{display:none}.ph-gm h4{margin:0 0 8px;font:700 14px/1.2 var(--font-display)}
.ph .ph-gm button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;width:100%;padding:9px 10px;border-radius:12px}.ph .ph-gm button:hover{background:color-mix(in srgb,var(--b2) 9%,transparent)}.ph .ph-gm button:disabled{opacity:.6;cursor:default;background:none}.ph-gm button i{flex:none;width:16px;height:16px;margin-top:1px;border-radius:50%;border:2px solid var(--muted);box-sizing:border-box}.ph-gm button[aria-checked=true] i{border:5px solid var(--b1)}
.ph-gm b{font:700 13px/1.3 var(--font-body);display:block}.ph-gm small{display:block;margin-top:2px;font:500 12px/1.4 var(--font-body);color:var(--muted)}.ph-gm ul{list-style:none;margin:8px 0 0;padding:10px 0 0;border-top:1px solid var(--line);display:grid;gap:6px}.ph-gm li{display:flex;justify-content:space-between;gap:12px;font:500 12.5px/1.3 var(--font-body);color:var(--muted)}.ph-gm li b{color:var(--ink)}.ph-gm li b::before{content:"";display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:var(--rc)}
.ph-nut{display:inline-flex;flex-wrap:wrap;gap:7px}.ph-nut button,.ph-n{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;padding:0 14px;border-radius:999px;font:600 13px/1 var(--font-body);color:#fff;background:rgba(14,18,46,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.ph .ph-n{width:38px;padding:0;flex:none}.ph-nut button:hover,.ph-n:hover{background:rgba(52,60,120,.88)}.ph-nut button[hidden]{display:none}.ph-nut button:disabled{opacity:.45;cursor:default}.ph svg{width:18px;height:18px}
.ph .ph-do{background:#E0362C}.ph .ph-do:hover{background:#f04a40}.ph button:focus-visible{outline:2px solid #FFD166;outline-offset:2px}.ph-go:focus-within{box-shadow:0 0 0 3px rgba(255,209,102,.75)}.ph .ph-go input{outline:0;box-shadow:none}
.ph-giua{flex:1;min-height:0;display:flex;gap:14px;padding:0 14px}.la-3d .ph-giua{justify-content:flex-end;pointer-events:none}.la-3d .ph-luoi{display:none}
.ph-ben{width:300px;flex:none;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none}.an-log .ph-ben{display:none}
.ph-log{pointer-events:auto;max-height:100%;overflow-y:auto;display:flex;flex-direction:column;gap:9px;padding:12px;border-radius:18px;background:rgba(14,18,46,.6);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}.ph-log:empty{display:none}
.la-luoi .ph-ben{justify-content:stretch}.la-luoi .ph-log{flex:1;background:rgba(255,255,255,.07)}
.ph-av{flex:none;width:32px;height:32px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:radial-gradient(90% 90% at 50% 18%,#fff,color-mix(in srgb,var(--rc) 45%,#fff));color:var(--rc)}.ph-av img,.ph-mat img{display:block;width:100%;height:100%;object-fit:cover}
.ph-c{display:flex;gap:8px;align-items:flex-start}.ph-c>div{min-width:0}.ph-c b{font-size:12px;color:color-mix(in srgb,var(--rc) 55%,#fff)}.ph-c p{margin:1px 0 0;font-size:13.5px;line-height:1.45;overflow-wrap:anywhere}
.ph-c.la-chu{justify-content:flex-end}.ph-c.la-chu>div{max-width:88%;padding:7px 11px;border-radius:14px 14px 4px 14px;background:rgba(255,255,255,.15)}.ph-tin{margin:0;text-align:center;font-size:12px;color:rgba(255,255,255,.66)}
.ph-the{position:absolute;left:14px;top:64px;width:min(320px,calc(100% - 28px));display:flex;flex-direction:column;gap:8px}.ph-the:empty{display:none}.la-3d:not(.an-log) .ph-log .ph-viec.la-cho{display:none}.la-luoi:not(.an-log) .ph-the{display:none}
.ph-viec{padding:11px 12px;border-radius:16px;color:#1b2147;background:#fff;border-left:5px solid var(--rc);box-shadow:0 16px 34px -18px rgba(0,0,0,.7);animation:ph-the .35s cubic-bezier(.2,1.3,.4,1)}@keyframes ph-the{from{transform:translateY(12px) scale(.96);opacity:0}}
.ph-v-d{display:flex;gap:9px;align-items:center}.ph-v-d>div{min-width:0}.ph-v-d small{display:block;font-size:12px;color:#5b6483}.ph-v-d b{font-size:14px;line-height:1.3}.ph-viec p{margin:7px 0 0;font-size:12.5px;line-height:1.45;color:#3b4366;max-height:5.8em;overflow:auto}
.ph-v-n{display:flex;gap:7px;margin-top:9px}.ph-v-n button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;text-align:center;padding:9px 10px;border-radius:10px;font:700 13px/1 var(--font-body);color:#1b2147;background:#e9ecf6}.ph-v-n .chinh{color:#fff;background:linear-gradient(135deg,var(--b1),#FF9152)}
.ph-v-x{margin-top:7px;font-size:12px;color:#15803D}.ph-viec.la-huy{opacity:.6}.ph-viec.la-huy b{text-decoration:line-through}.ph-viec.la-loi{border-left-color:#E0362C}
.ph-duoi{display:flex;flex-direction:column;align-items:center;gap:9px;padding:10px 14px 12px}.la-3d .ph-duoi{background:linear-gradient(180deg,transparent,rgba(8,10,30,.62) 60%)}
.ph-phude{max-width:min(720px,100%);padding:9px 16px;border-radius:16px;font-size:16px;line-height:1.45;text-align:center;background:rgba(10,13,38,.8);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--rc) 60%,transparent)}.ph-phude b{margin-right:8px;color:color-mix(in srgb,var(--rc) 62%,#fff)}.ph-phude.la-trong{display:none}.ph-phude.la-tam span{opacity:.8}
.ph-thanh{display:flex;align-items:center;gap:10px;width:min(560px,100%)}.ph .ph-mic{all:unset;box-sizing:border-box;position:relative;cursor:pointer;flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--b1),#FF9152);box-shadow:0 10px 24px -10px var(--b1)}.ph .ph-mic svg{width:25px;height:25px}
.ph .ph-mic.la-nghe{background:linear-gradient(135deg,#1FA463,#34D27B)}.ph .ph-mic.la-nghe::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 3px rgba(52,210,123,.7);animation:ph-song 1.5s ease-out infinite}@keyframes ph-song{to{transform:scale(1.45);opacity:0}}.ph .ph-mic.la-ngat{background:#E0362C}
.ph-go{flex:1;min-width:0;display:flex;align-items:center;height:46px;padding:0 4px 0 16px;border-radius:999px;background:rgba(255,255,255,.95)}.ph-go input{all:unset;flex:1;min-width:0;font:500 15px/1.2 var(--font-body);color:#1b2147}.ph-go input::placeholder{color:#717a99}.ph .ph-go .ph-n{color:#fff;background:var(--b2,#172F72)}
.ph-nghe{min-height:18px;font-size:12.5px;line-height:1.4;text-align:center;color:rgba(255,255,255,.86);text-shadow:0 1px 3px rgba(0,0,0,.5)}.ph-nghe.la-loi{color:#FFD8A8}.ph-nghe button{all:unset;cursor:pointer;font-weight:700;text-decoration:underline}
.ph-luoi{position:relative;flex:1;min-width:0;min-height:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));grid-auto-rows:minmax(150px,430px);align-content:center;gap:12px;overflow:auto}
.ph-o{position:relative;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:24px;overflow:hidden;background:linear-gradient(180deg,color-mix(in srgb,var(--rc) 38%,#1a1f4d),color-mix(in srgb,var(--rc) 14%,#141842));box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition:box-shadow .15s}
.ph-chonn{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;height:100%;min-height:0;padding:12px;box-sizing:border-box}.ph-mat{flex:0 1 auto;width:min(210px,72%);aspect-ratio:1;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:radial-gradient(80% 80% at 50% 16%,#fff,color-mix(in srgb,var(--rc) 55%,#fff));transform:scale(calc(1 + var(--m,0)*.05))}.ph-mat svg{width:42%;height:42%;color:var(--rc)}
.ph-o b{font:700 15px/1.3 var(--font-display);text-align:center}.ph-o small{font-size:12px;color:rgba(255,255,255,.74);text-align:center;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.ph-o.la-noi{--m:var(--muc);box-shadow:inset 0 0 0 3px var(--rc),0 0 calc(18px + var(--muc)*44px) color-mix(in srgb,var(--rc) 70%,transparent)}.ph-o.la-hoi{box-shadow:inset 0 0 0 3px #FFD166}.ph-o.la-nhan{animation:ph-nhan 1.1s ease-out .4s}@keyframes ph-nhan{0%{box-shadow:inset 0 0 0 4px var(--rc)}100%{box-shadow:inset 0 0 0 0 transparent}}
.ph-song{position:absolute;left:12px;bottom:12px;display:none;align-items:flex-end;gap:3px;height:20px}.la-noi .ph-song{display:flex}.ph-song i{width:4px;border-radius:3px;background:#fff;height:calc(5px + var(--muc)*15px)}.ph-song i:nth-child(2){height:calc(4px + var(--muc)*9px)}.ph-song i:nth-child(4){height:calc(4px + var(--muc)*7px)}
.ph-ra{all:unset;cursor:pointer;position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.35);opacity:.75}.ph-ra:hover{opacity:1;background:#E0362C}.ph .ph-ra svg{width:15px;height:15px}
.ph-tia{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}.ph-tia path{fill:none;stroke-linecap:round;stroke-dasharray:26 200;stroke-dashoffset:26;animation:ph-bay 1.25s cubic-bezier(.5,.1,.4,1) forwards}.ph-tia .a{stroke:var(--t);stroke-width:14;opacity:.4}.ph-tia .b{stroke:#fff;stroke-width:4}@keyframes ph-bay{to{stroke-dashoffset:-104}}
.la-nghi .ph-nghe::before{content:"";display:inline-block;width:12px;height:12px;margin-right:7px;vertical-align:-2px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;animation:sd-quay .8s linear infinite}
.ph-chon{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:14px;background:rgba(8,10,30,.55)}.ph-chon[hidden]{display:none}.ph-ch{width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:22px;overflow:hidden;color:var(--ink);background:var(--surface);box-shadow:0 30px 60px -24px rgba(0,0,0,.7)}
.ph-ch-d{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line)}.ph-ch-d b{font:700 16px/1.2 var(--font-display);white-space:nowrap}.ph-ch-d input{flex:1;min-width:0;height:38px;box-sizing:border-box;padding:0 13px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:500 14px/1 var(--font-body)}.ph .ph-ch-d .ph-n{color:var(--ink);background:var(--surface-2)}
.ph-ch-ds{overflow:auto;padding:6px 16px 16px}.ph-ch-ds h4{display:flex;align-items:center;gap:8px;margin:12px 0 7px;font:700 13px/1.2 var(--font-display)}.ph-ch-ds h4 i{width:9px;height:9px;border-radius:50%}.ph-ch-ds section>div{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px}
.ph-ng{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:9px;min-width:0;padding:7px 9px;border-radius:13px;border:1px solid var(--line)}.ph-ng:hover{border-color:var(--rc)}.ph-ng:disabled{opacity:.45;cursor:default}.ph-ng .ph-av{width:38px;height:38px}.ph-ng>span:last-child{min-width:0}.ph-ng b,.ph-ng small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ph-ng b{font-size:13px}.ph-ng small{font-size:12px;color:var(--muted)}.ph-ng.la-co{border-color:var(--rc);background:color-mix(in srgb,var(--rc) 12%,var(--surface))}
.ph .ph-ch-ds .ph-tin{color:var(--muted);padding:20px}
.stage.co-ph .stage-ctrl,.stage.co-ph .stage-modes,.stage.co-ph .room-bar-wrap,.stage.co-ph .stage-time,.stage.co-ph .stage-hint{display:none!important}
@media (max-width:820px){.la-luoi .ph-ben{display:none}.la-luoi .ph-luoi{grid-template-columns:repeat(2,minmax(0,1fr))}.ph-nut button span{display:none}.ph-nut button{width:38px;padding:0}.ph-nut [data-ph=hoso]{width:auto;padding:0 14px}.ph-nut [data-ph=hoso] span{display:inline}.ph-nut [data-ph=ghi]{display:none}.ph-o{min-height:128px}.ph-phude{font-size:15px}.la-luoi .ph-the,.la-luoi:not(.an-log) .ph-the{display:flex;position:static;width:auto;margin:10px 14px 0}.la-luoi .ph-the:empty{display:none!important}.ph-the .ph-viec p{max-height:2.9em}.ph-luoi{grid-auto-rows:minmax(128px,1fr);align-content:stretch}.ph-mat{width:min(120px,58%)}}
@media (prefers-reduced-motion:reduce){.ph,.ph *,.ph *::after{animation-duration:.01s!important}}
`;
})();
