/* tisa-doc.js (01/01/2027): MỘT đường đọc thành tiếng cho mọi trang của TISA Agent, thay cho giọng đọc có sẵn của máy tính.
   Chủ: "Đạt nói giọng cũ nghe như robot, nâng cấp hết các chỗ nói giọng robot thành giọng mới, truyền cảm hơn".
   Trước đây mỗi trang tự gọi speechSynthesis (giọng Linh của macOS, giọng có sẵn của Windows), không đi qua bộ giọng Việt của TISA Agent.

   TISADoc.doc(chu, o) trả "xong" | "ngung" (bị ngắt) | "chan" (trình duyệt chặn tiếng, cần một cú bấm) | "hong" (không ra tiếng).
     o.ai     mã cộng sự đang nói, ví dụ "tisa-dau-noi" (Đạt): đọc đúng giọng của người đó
     o.giong  đúng một giọng trong bộ giọng Việt, ví dụ "doan-trang"
     o.toc    nhanh chậm, ví dụ "+8%"
     o.noi    true: đọc nối sau câu đang đọc. Không có thì ngắt câu đang đọc, đọc câu này ngay
   TISADoc.im() ngắt lời. TISADoc.dang() đang đọc không. TISADoc.nong() mở sẵn máy đọc. TISADoc.moKhoa() gọi trong cú bấm của người dùng.
   Chọn giọng nằm ở máy chủ (GET /tts, server/tisa_giong_viet.py): máy chưa có bộ giọng thì tự đọc bằng giọng miễn phí cùng giới.
   Không ra tiếng thì im và trả "hong" để trang báo bằng chữ, KHÔNG quay về giọng robot. */
(function (W) {
  "use strict";
  if (W.TISADoc) return;
  var IM = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";
  var DAI = 480, CHO_TIENG = 14000, CHO_TIEP = 7000;      // chưa ra tiếng / đang đọc mà đứng im quá chừng này thì coi như hỏng
  var loa = null, lan = 0, ngat = 0, ket = null, hang = Promise.resolve(), dangDoc = false, nongLuc = 0;

  function sach(t) {
    return String(t || "").replace(/```[\s\S]*?```/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "")
      .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ").replace(/[\[\]{}*_#`"“”|<>]/g, " ").replace(/\s+/g, " ").trim();
  }
  function cat(t) {                                         // cắt theo câu, mỗi khúc tối đa DAI chữ cái
    var ra = [], dem = "";
    (t.match(/[^.!?…;:]+[.!?…;:]*\s*|[.!?…;:]+/g) || [t]).forEach(function (c) {
      while (c.length > DAI) { var i = c.lastIndexOf(" ", DAI); if (i < 80) i = DAI; if (dem) { ra.push(dem); dem = ""; } ra.push(c.slice(0, i)); c = c.slice(i); }
      if ((dem + c).length > DAI) { ra.push(dem); dem = ""; }
      dem += c;
    });
    if (dem.trim()) ra.push(dem);
    return ra.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function lay() { if (!loa) { loa = new Audio(); loa.setAttribute("playsinline", ""); } return loa; }
  function moKhoa() {
    if (loa) return;
    lay().src = IM; var p = loa.play(); if (p && p.catch) p.catch(function () {});
  }
  function duong(chu, o) {
    var u = "/tts?en=0&rate=" + encodeURIComponent(o.toc || "+0%") + "&voice=" + encodeURIComponent(o.giong ? "viet:" + o.giong : "vi-VN-HoaiMyNeural");
    if (o.ai) u += "&ai=" + encodeURIComponent(o.ai);
    if (o.nao) u += "&brain=" + encodeURIComponent(o.nao);
    return u + "&text=" + encodeURIComponent(chu);
  }
  function motKhuc(u, toi) {
    return new Promise(function (tra) {
      var a = lay(), xong = false, cu = -1, luc = Date.now(), canh = 0;
      function het(k) { if (xong) return; xong = true; clearInterval(canh); a.onended = a.onerror = null; if (ket === het) ket = null; tra(k); }
      ket = het;
      a.onended = function () { het("xong"); };
      a.onerror = function () { het("hong"); };
      a.src = u;
      if (W.TISAAudioDevices && W.TISAAudioDevices.applySpeaker) try { W.TISAAudioDevices.applySpeaker(a); } catch (e) {}
      var p = a.play();
      if (p && p.catch) p.catch(function (e) { het(toi !== lan ? "ngung" : e && e.name === "NotAllowedError" ? "chan" : "hong"); });
      canh = setInterval(function () {
        var t = a.currentTime || 0;
        if (t > cu + 0.03) { cu = t; luc = Date.now(); }
        else if (Date.now() - luc > (t > 0 ? CHO_TIEP : CHO_TIENG)) { try { a.pause(); } catch (e) {} het("hong"); }
      }, 400);
    });
  }
  function docNgay(chu, o) {
    var ds = cat(chu), toi = ++lan;
    if (!ds.length) return Promise.resolve("xong");
    dangDoc = true;
    return (function tiep(i, lai) {
      if (toi !== lan) return Promise.resolve("ngung");
      if (i >= ds.length) return Promise.resolve("xong");
      return motKhuc(duong(ds[i], o) + (lai ? "&retry=1" : ""), toi).then(function (k) {
        if (toi !== lan) return "ngung";
        if (k === "hong" && !lai) return tiep(i, true);      // thử lại đúng một lần
        return k === "xong" ? tiep(i + 1, false) : k;
      });
    })(0, false).then(function (k) { if (toi === lan) dangDoc = false; return k; });
  }
  function im() {
    lan++; ngat++; dangDoc = false; hang = Promise.resolve();
    if (loa) try { loa.pause(); } catch (e) {}
    if (ket) ket("ngung");
  }
  W.TISADoc = {
    doc: function (chu, o) {
      o = o || {}; chu = sach(chu);
      if (!chu) return Promise.resolve("xong");
      if (!o.noi) im();
      var n = ngat, kq = hang.then(function () { return ngat === n ? docNgay(chu, o) : "ngung"; });
      hang = kq.then(function () {}, function () {});
      return kq;
    },
    im: im, moKhoa: moKhoa, sach: sach,
    dang: function () { return dangDoc; },
    nong: function () {
      if (Date.now() - nongLuc < 240000) return; nongLuc = Date.now();
      try { fetch("/tts/lam-nong", { method: "POST", credentials: "same-origin" }).catch(function () {}); } catch (e) {}
    }
  };
})(window);
