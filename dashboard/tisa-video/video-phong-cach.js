/* TISA Agent, Trình dựng video, Đợt 3 (V4.12): graphic động theo 14 bộ phong cách của Học Viện TISA.
   Mỗi bộ có màu, font, kiểu thẻ riêng; mỗi mẫu graphic quy về 1 trong 14 bố cục chung (bo) vẽ bằng canvas,
   nên xem trước và xuất ra file giống hệt nhau. Khối graphic nằm ở làn Chữ: k.gr = {pc, mau, bo, truong, full, mau1, mau_chu, mau_nen, font1, font2}. */
(function () {
  "use strict";
  var DS = [], THEO = {}, XEM = {};
  var BO_TEN = { so_lon: "Số lớn", hook: "Hook mở đầu", tu_khoa: "Từ khoá nhấn", buoc: "Các bước", checklist: "Danh sách tick",
    so_sanh: "So sánh", canh_bao: "Cảnh báo", cta: "Kêu gọi hành động", bieu_do: "Biểu đồ", trich_dan: "Trích dẫn",
    ten_nguoi: "Tên người", chuong: "Mở chương", bang_chung: "Bằng chứng", the: "Thẻ ý chính" };
  // Ô nhập của từng bố cục: [khoá, nhãn, nhiều dòng]
  var O = { nhan: ["nhan", "Dòng nhỏ phía trên"], tieu_de: ["tieu_de", "Tiêu đề", 1], nhan_manh: ["nhan_manh", "Chữ nhấn (màu nổi)"],
    phu: ["phu", "Dòng phụ"], so: ["so", "Con số"], hau_to: ["hau_to", "Đơn vị sau số"], muc: ["muc", "Các mục (mỗi dòng một mục)", 1],
    trai: ["trai", "Bên trái: tên"], trai_y: ["trai_y", "Bên trái: ý (mỗi dòng một ý)", 1], phai: ["phai", "Bên phải: tên"], phai_y: ["phai_y", "Bên phải: ý (mỗi dòng một ý)", 1] };
  var TRUONG = {
    so_lon: ["nhan", "so", "hau_to", "tieu_de", "phu"], bang_chung: ["so", "nhan", "tieu_de", "phu"],
    hook: ["nhan", "tieu_de", "nhan_manh", "phu"], tu_khoa: ["nhan", "tieu_de", "nhan_manh", "phu"],
    buoc: ["nhan", "tieu_de", "muc"], checklist: ["nhan", "tieu_de", "muc"], bieu_do: ["nhan", "tieu_de", "muc", "phu"],
    so_sanh: ["tieu_de", "trai", "trai_y", "phai", "phai_y"], canh_bao: ["nhan", "tieu_de", "phu", "muc"],
    cta: ["nhan", "tieu_de", "phu", "nhan_manh"], trich_dan: ["tieu_de", "phu"], ten_nguoi: ["tieu_de", "phu"],
    chuong: ["nhan", "tieu_de", "phu"], the: ["nhan", "tieu_de", "nhan_manh", "phu", "muc"] };
  var FULL_MD = { so_lon: 1, bieu_do: 1, buoc: 1, checklist: 1, so_sanh: 1, chuong: 1, bang_chung: 1 };

  function kep(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function de(p) { return 1 - Math.pow(1 - p, 3); }
  function nayRa(p) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function hexA(hex, a) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return hex || "#000";
    var n = parseInt(m[1], 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function sangToi(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return 0; var n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }

  function nap(ds) {
    DS = Array.isArray(ds) ? ds : []; THEO = {};
    DS.forEach(function (p) { THEO[p.id] = p; });
    // nạp sẵn font của các bộ để vẽ canvas không bị nhảy font
    if (document.fonts && document.fonts.load) {
      var f = {}; DS.forEach(function (p) { var g = p.giao || {}; f[(g.w1 || 800) + (g.i1 ? " italic" : "") + " 40px \"" + g.f1 + "\""] = 1; f[(g.w2 || 600) + " 40px \"" + g.f2 + "\""] = 1; if (g.f3) f["italic 600 40px \"" + g.f3 + "\""] = 1; });
      Object.keys(f).forEach(function (x) { try { document.fonts.load(x, "Tiếng Việt ĐđƯư"); } catch (e) {} });
    }
  }
  function boCua(id) { return THEO[id] || DS[0] || null; }
  function mauCua(pc, ma) { var p = THEO[pc]; if (!p) return null; return p.mau_graphic.filter(function (g) { return g.ma === ma; })[0] || null; }

  // Bảng màu + font thực dùng cho một khối (bộ phong cách + phần người dùng đổi)
  function kieu(gr) {
    var p = boCua(gr.pc) || { mau: {}, giao: {} }, m = p.mau || {}, g = p.giao || {};
    var nen = gr.mau_nen || m.nen || "#101114", nhan = gr.mau1 || m.nhan || "#F5A623";
    var st = { the: g.the || "toi", r: g.r == null ? 24 : g.r, goc: !!g.goc, sang: !!g.sang, hoa: !!g.hoa,
      f1: gr.font1 || g.f1 || "Be Vietnam Pro", w1: gr.font1 ? 800 : (g.w1 || 800), i1: gr.font1 ? 0 : (g.i1 || 0),
      f2: gr.font2 || g.f2 || "Be Vietnam Pro", w2: g.w2 || 600, f3: g.f3 || "",
      nen: nen, nen2: m.nen2 || nen, nhan: nhan, nhan2: gr.mau2 || m.nhan2 || nhan, chu: gr.mau_chu || m.chu || "#ffffff" };
    st.nenSang = sangToi(nen) > 0.6;
    // chữ trên thẻ: thẻ "đặc" (màu nhấn) thì chữ màu nền
    st.dac = st.the === "dac" && !gr.full;
    st.c = st.dac ? (sangToi(nhan) > 0.55 ? "#111111" : "#ffffff") : st.chu;
    st.cn = st.dac ? (sangToi(nhan) > 0.55 ? "#111111" : "#ffffff") : nhan;
    if (!st.dac && st.cn.toLowerCase() === st.nen.toLowerCase()) st.cn = st.nhan2;
    return st;
  }
  function fnt(st, loai, px, it) {
    if (loai === 1) return (st.i1 || it ? "italic " : "") + st.w1 + " " + Math.round(px) + "px \"" + st.f1 + "\", \"Be Vietnam Pro\", Arial, sans-serif";
    if (loai === 3) return "italic 600 " + Math.round(px) + "px \"" + (st.f3 || st.f1) + "\", Georgia, serif";
    return (it ? "italic " : "") + st.w2 + " " + Math.round(px) + "px \"" + st.f2 + "\", \"Be Vietnam Pro\", Arial, sans-serif";
  }
  function hoa(st, s, ep) { s = String(s || ""); return (st.hoa || ep) ? s.toLocaleUpperCase("vi") : s; }
  function boDong(ctx, chu, rong) {
    var ra = [];
    String(chu || "").split("\n").forEach(function (doan) {
      var tu = doan.split(/\s+/).filter(Boolean), dong = "";
      if (!tu.length) return;
      tu.forEach(function (w) { var thu = dong ? dong + " " + w : w; if (dong && ctx.measureText(thu).width > rong) { ra.push(dong); dong = w; } else dong = thu; });
      ra.push(dong);
    });
    return ra;
  }
  function boGoc(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, h / 2, w / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function dsMuc(s) { return String(s || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6); }

  // ---- Con số chạy: "245,5K" → 0 … 245,5 rồi giữ phần chữ
  function tachSo(s) {
    var m = /^([^\d]*)([\d][\d.,]*)(.*)$/.exec(String(s || "")); if (!m) return null;
    var so = m[2], thapPhan = 0, v;
    var cuoi = Math.max(so.lastIndexOf(","), so.lastIndexOf("."));
    if (cuoi >= 0 && so.length - cuoi - 1 <= 2 && so.charAt(cuoi) === ",") { thapPhan = so.length - cuoi - 1; v = parseFloat(so.slice(0, cuoi).replace(/[.,]/g, "") + "." + so.slice(cuoi + 1)); }
    else v = parseFloat(so.replace(/[.,]/g, ""));
    if (!isFinite(v)) return null;
    return { truoc: m[1], v: v, tp: thapPhan, sau: m[3], ngan: /\d{1,3}\.\d{3}/.test(so) };
  }
  function vietSo(o, x) {
    var s = o.tp ? x.toFixed(o.tp).replace(".", ",") : String(Math.round(x));
    if (o.ngan || (!o.tp && Math.abs(x) >= 10000)) { var p = s.split(","); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); s = p.join(","); }
    return o.truoc + s + o.sau;
  }

  // ---- Bố cục: mỗi bố cục trả danh sách "hàng" {h, ve(ctx, y, q)}; q = tiến độ hiện (0..1) của hàng đó
  function hangChu(ctx, st, chu, f, mau, px, rong, can, lh, them) {
    if (!chu) return null;
    ctx.font = f; var dongs = boDong(ctx, chu, rong); if (!dongs.length) return null;
    lh = lh || 1.12;
    return { h: dongs.length * px * lh, ve: function (c, y, q) {
      c.font = f; c.fillStyle = mau; c.textBaseline = "middle"; c.textAlign = can === "left" ? "left" : "center";
      var x = can === "left" ? -rong / 2 : 0;
      dongs.forEach(function (d, i) {
        var yy = y + i * px * lh + px * lh / 2;
        if (them && them.nen) { var w = c.measureText(d).width, pd = px * 0.22; c.save(); c.fillStyle = them.nen; boGoc(c, (can === "left" ? x : -w / 2) - pd, yy - px * 0.62, w + pd * 2, px * 1.24, px * 0.18); c.fill(); c.restore(); c.fillStyle = mau; }
        if (them && them.phat) { c.save(); c.shadowColor = them.phat; c.shadowBlur = px * 0.45; c.fillText(d, x, yy); c.restore(); }
        else c.fillText(d, x, yy);
        if (them && them.gach) { var w2 = c.measureText(d).width * de(kep(q * 1.4 - 0.3, 0, 1)); c.fillStyle = them.gach; c.fillRect(can === "left" ? x : -c.measureText(d).width / 2, yy + px * 0.55, w2, Math.max(4, px * 0.08)); c.fillStyle = mau; }
      });
    } };
  }
  function hangNhan(ctx, st, chu, px, kieuNhan) {   // nhãn nhỏ: pill hoặc chữ giãn
    if (!chu) return null;
    var f = fnt(st, 2, px), s = hoa(st, chu, true);
    ctx.font = f; var w = ctx.measureText(s).width + px * 1.2;
    return { h: px * 1.7, ve: function (c, y) {
      c.font = f; c.textBaseline = "middle"; c.textAlign = "center";
      if (kieuNhan === "pill") { c.fillStyle = st.dac ? hexA("#000000", 0.18) : hexA(st.nhan, st.nenSang ? 0.16 : 0.2); boGoc(c, -w / 2, y + px * 0.1, w, px * 1.5, px * 0.75); c.fill(); c.fillStyle = st.cn; }
      else c.fillStyle = st.dac ? st.c : hexA(st.c, 0.78);
      c.fillText(s, 0, y + px * 0.86);
    } };
  }
  function hangVach(st, rong, day) {
    return { h: day * 5, ve: function (c, y, q) {
      var w = rong * de(kep(q, 0, 1)), g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, hexA(st.cn, 0)); g.addColorStop(0.5, st.cn); g.addColorStop(1, hexA(st.cn, 0));
      c.fillStyle = g; boGoc(c, -w / 2, y + day * 2, w, day, day / 2); c.fill();
    } };
  }
  function hangSo(ctx, st, so, hauTo, px, p) {
    if (!so) return null;
    var o = tachSo(so), f1 = fnt(st, 1, px), f2 = fnt(st, 1, px * 0.34);
    return { h: px * 1.0, ve: function (c, y) {
      var q = de(kep((p - 0.25) / 1.0, 0, 1)), s = o ? vietSo(o, o.v * q) : so;
      if (o) s = vietSo(o, o.v);   // đo theo số cuối cho khỏi rung
      c.font = f1; var w1 = c.measureText(s).width; c.font = f2; var w2 = hauTo ? c.measureText(" " + hauTo).width : 0;
      var x0 = -(w1 + w2) / 2, yy = y + px * 0.52;
      s = o ? vietSo(o, o.v * q) : so;
      c.textBaseline = "middle"; c.textAlign = "left"; c.font = f1; c.fillStyle = st.cn;
      if (st.sang && !st.dac) { c.save(); c.shadowColor = hexA(st.nhan, 0.6); c.shadowBlur = px * 0.3; c.fillText(s, x0, yy); c.restore(); } else c.fillText(s, x0, yy);
      if (hauTo) { c.font = f2; c.fillStyle = st.c; c.fillText(" " + hauTo, x0 + w1, yy + px * 0.22); }
    } };
  }
  function hangDs(ctx, st, items, px, rong, kieuDs, p, t0) {
    if (!items.length) return null;
    var f = fnt(st, 2, px), hh = px * 1.75, ds = [];
    ctx.font = f;
    items.forEach(function (s) { var d = boDong(ctx, s, rong - px * 2.4); ds.push(d.slice(0, 2)); });
    var tong = 0; ds.forEach(function (d) { tong += Math.max(hh, d.length * px * 1.15 + px * 0.6); });
    return { h: tong, ve: function (c, y) {
      var yy = y;
      ds.forEach(function (d, i) {
        var h1 = Math.max(hh, d.length * px * 1.15 + px * 0.6), q = de(kep((p - t0 - i * 0.18) / 0.35, 0, 1));
        if (q <= 0) { yy += h1; return; }
        c.save(); c.globalAlpha *= q; c.translate((1 - q) * -px * 1.2, 0);
        var x = -rong / 2, cy = yy + h1 / 2, rr = px * 0.62;
        if (kieuDs === "so") {
          c.fillStyle = st.cn; c.beginPath(); c.arc(x + rr, cy, rr, 0, Math.PI * 2); c.fill();
          c.fillStyle = st.dac ? st.nhan : (sangToi(st.cn) > 0.55 ? "#111111" : "#ffffff"); c.font = fnt(st, 1, px * 0.72); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), x + rr, cy + px * 0.03);
          if (i < ds.length - 1) { c.fillStyle = hexA(st.cn, 0.35); c.fillRect(x + rr - 1.5, cy + rr + 4, 3, h1 - rr * 2 - 8); }
        } else if (kieuDs === "tick") {
          c.strokeStyle = st.cn; c.lineWidth = px * 0.1; boGoc(c, x + 2, cy - rr, rr * 2, rr * 2, rr * 0.35); c.stroke();
          var k2 = kep(q * 1.6 - 0.4, 0, 1); if (k2 > 0) { c.beginPath(); c.moveTo(x + rr * 0.5, cy); c.lineTo(x + rr * 0.9, cy + rr * 0.42 * Math.min(1, k2 * 2)); if (k2 > 0.5) c.lineTo(x + rr * 0.9 + rr * 0.85 * (k2 - 0.5) * 2, cy + rr * 0.42 - rr * 0.95 * (k2 - 0.5) * 2); c.lineWidth = px * 0.13; c.lineCap = "round"; c.stroke(); }
        } else if (kieuDs === "x") {
          c.strokeStyle = "#ff5a5f"; c.lineWidth = px * 0.12; c.lineCap = "round"; var a = rr * 0.6;
          c.beginPath(); c.moveTo(x + rr - a, cy - a); c.lineTo(x + rr + a, cy + a); c.moveTo(x + rr + a, cy - a); c.lineTo(x + rr - a, cy + a); c.stroke();
        } else { c.fillStyle = st.cn; c.beginPath(); c.arc(x + rr, cy, rr * 0.32, 0, Math.PI * 2); c.fill(); }
        c.font = f; c.fillStyle = st.c; c.textAlign = "left"; c.textBaseline = "middle";
        d.forEach(function (dong, j) { c.fillText(dong, x + rr * 2 + px * 0.6, cy + (j - (d.length - 1) / 2) * px * 1.15); });
        c.restore(); yy += h1;
      });
    } };
  }
  function hangBieuDo(ctx, st, items, px, rong, p) {
    var ds = items.map(function (s) { var m = /^(.*?)[:：]\s*([\d.,]+)\s*(.*)$/.exec(s); return m ? { t: m[1].trim(), v: parseFloat(m[2].replace(",", ".")) || 0, s: m[2] + (m[3] ? " " + m[3] : "") } : { t: s, v: 0, s: "" }; });
    if (!ds.length) return null;
    var max = Math.max.apply(null, ds.map(function (x) { return x.v; }).concat([1])), hh = px * 2.5;
    return { h: ds.length * hh, ve: function (c, y) {
      ds.forEach(function (d, i) {
        var q = de(kep((p - 0.35 - i * 0.15) / 0.7, 0, 1)), yy = y + i * hh;
        c.font = fnt(st, 2, px * 0.9); c.fillStyle = st.c; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(d.t, -rong / 2, yy + px * 0.95);
        c.fillStyle = hexA(st.c, 0.12); boGoc(c, -rong / 2, yy + px * 1.25, rong, px * 0.8, px * 0.4); c.fill();
        var w = Math.max(px * 0.8, rong * (d.v / max) * q), g = c.createLinearGradient(-rong / 2, 0, -rong / 2 + w, 0);
        g.addColorStop(0, st.nhan2); g.addColorStop(1, st.nhan); c.fillStyle = st.dac ? st.c : g; boGoc(c, -rong / 2, yy + px * 1.25, w, px * 0.8, px * 0.4); c.fill();
        if (d.s) { c.font = fnt(st, 1, px * 0.95); c.textAlign = "right"; c.fillStyle = st.cn; c.globalAlpha *= kep(q * 2 - 1, 0, 1); c.fillText(d.s, rong / 2, yy + px * 0.95); c.globalAlpha = 1; }
      });
    } };
  }
  function hangSoSanh(ctx, st, f, px, rong, p) {
    var cot = (rong - px * 1.4) / 2, fy = fnt(st, 2, px * 0.82);
    ctx.font = fy;
    var a = dsMuc(f.trai_y).map(function (s) { return boDong(ctx, s, cot - px * 0.8); }), b = dsMuc(f.phai_y).map(function (s) { return boDong(ctx, s, cot - px * 0.8); });
    var dem = function (ds) { var n = 0; ds.forEach(function (d) { n += d.length; }); return n; };
    var h = px * 2.2 + Math.max(dem(a), dem(b), 1) * px * 1.15 + ds2(a, b) * px * 0.4 + px * 1.2;
    function ds2(x, y) { return Math.max(x.length, y.length); }
    return { h: h, ve: function (c, y) {
      [[-1, f.trai, a, false], [1, f.phai, b, true]].forEach(function (o, i) {
        var q = de(kep((p - 0.3 - i * 0.25) / 0.45, 0, 1)); if (q <= 0) return;
        c.save(); c.globalAlpha *= q; c.translate(o[0] * (1 - q) * px * 2, 0);
        var x = o[0] < 0 ? -rong / 2 : px * 0.7, mauDau = o[3] ? st.cn : hexA(st.c, 0.55);
        c.fillStyle = o[3] ? hexA(st.nhan, st.dac ? 0.0 : 0.14) : hexA(st.c, 0.07); boGoc(c, x, y, cot, h, px * 0.5); c.fill();
        c.strokeStyle = o[3] ? st.cn : hexA(st.c, 0.25); c.lineWidth = 3; boGoc(c, x, y, cot, h, px * 0.5); c.stroke();
        c.font = fnt(st, 1, px * 1.05); c.fillStyle = mauDau; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(hoa(st, o[1] || "", true), x + cot / 2, y + px * 1.2);
        c.font = fy; c.fillStyle = o[3] ? st.c : hexA(st.c, 0.7); c.textAlign = "left";
        var yy = y + px * 2.6;
        o[2].forEach(function (d) { d.forEach(function (dong) { c.fillText(dong, x + px * 0.45, yy); yy += px * 1.15; }); yy += px * 0.4; });
        c.restore();
      });
      var q2 = nayRa(kep((p - 0.55) / 0.3, 0, 1)); if (q2 > 0) {
        c.save(); c.translate(0, y + h / 2); c.scale(q2, q2); c.fillStyle = st.cn; c.beginPath(); c.arc(0, 0, px * 0.85, 0, Math.PI * 2); c.fill();
        c.fillStyle = sangToi(st.cn) > 0.55 ? "#111" : "#fff"; c.font = fnt(st, 1, px * 0.7); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VS", 0, px * 0.03); c.restore();
      }
    } };
  }
  function hangNut(ctx, st, chu, px, p) {
    if (!chu) return null;
    var f = fnt(st, 1, px), s = hoa(st, chu, true); ctx.font = f; var w = ctx.measureText(s).width + px * 2.2;
    return { h: px * 2.1, ve: function (c, y) {
      var nhip = 1 + 0.04 * Math.sin(Math.max(0, p - 0.8) * 6);
      c.save(); c.translate(0, y + px * 1.05); c.scale(nhip, nhip);
      c.fillStyle = st.dac ? st.c : st.nhan; if (st.sang) { c.shadowColor = hexA(st.nhan, 0.6); c.shadowBlur = px * 0.6; }
      boGoc(c, -w / 2, -px * 0.85, w, px * 1.7, px * 0.85); c.fill(); c.shadowBlur = 0;
      c.fillStyle = st.dac ? st.nhan : (sangToi(st.nhan) > 0.55 ? "#111111" : "#ffffff"); c.font = f; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 0, px * 0.04);
      c.restore();
    } };
  }
  function hangIcon(st, kieuIcon, px, p) {
    return { h: px * 2.2, ve: function (c, y) {
      var q = nayRa(kep((p - 0.1) / 0.35, 0, 1)); c.save(); c.translate(0, y + px * 1.05); c.scale(q, q);
      if (kieuIcon === "canh_bao") {
        c.fillStyle = "#ff4d4f"; c.beginPath(); c.moveTo(0, -px * 0.95); c.lineTo(px * 1.05, px * 0.8); c.lineTo(-px * 1.05, px * 0.8); c.closePath(); c.fill();
        c.fillStyle = "#fff"; c.font = "900 " + Math.round(px * 1.1) + "px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", 0, px * 0.18);
      } else {
        c.font = fnt(st, 3, px * 2.6); c.fillStyle = st.cn; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("“", 0, px * 0.7);
      }
      c.restore();
    } };
  }

  // Dựng các hàng cho một khối
  function dungHang(ctx, k, st, p, CW) {
    var f = k.gr.truong || {}, bo = k.gr.bo, R = [], rong = CW - 110, full = !!k.gr.full, to = full ? 1.12 : 1;
    function them(h) { if (h) R.push(h); }
    var T = function (s, px, loai, mau, them2, can) { return hangChu(ctx, st, hoa(st, s), fnt(st, loai || 1, px * to), mau || st.c, px * to, rong, can, loai === 2 ? 1.25 : 1.08, them2); };
    if (bo === "so_lon" || bo === "bang_chung") {
      if (bo === "so_lon") them(hangNhan(ctx, st, f.nhan, 30 * to));
      them(hangSo(ctx, st, f.so, f.hau_to, 190 * to, p));
      if (bo === "bang_chung") them(hangNhan(ctx, st, f.nhan, 34 * to, "pill"));
      them(hangVach(st, 520, 6));
      them(T(f.tieu_de, 62)); them(T(f.phu, 34, 2, hexA(st.c, 0.8)));
    } else if (bo === "hook") {
      them(hangNhan(ctx, st, f.nhan, 30 * to, "pill"));
      them(T(f.tieu_de, 84)); them(T(f.nhan_manh, 92, st.f3 && !st.hoa ? 3 : 1, st.cn, st.sang ? { phat: hexA(st.nhan, 0.55) } : null));
      them(T(f.phu, 36, 2, hexA(st.c, 0.82)));
    } else if (bo === "tu_khoa") {
      them(hangNhan(ctx, st, f.nhan, 28 * to));
      them(T(f.tieu_de, 48, 2));
      them(T(f.nhan_manh, 86, 1, st.cn, st.the === "sang" || st.the === "dac" ? null : { gach: st.cn }));
      them(T(f.phu, 32, 2, hexA(st.c, 0.8)));
    } else if (bo === "buoc" || bo === "checklist" || bo === "the") {
      them(hangNhan(ctx, st, f.nhan, 28 * to, "pill"));
      them(T(f.tieu_de, bo === "the" ? 72 : 64));
      if (bo === "the") them(T(f.nhan_manh, 72, 1, st.cn));
      them(hangVach(st, 360, 5));
      them(hangDs(ctx, st, dsMuc(f.muc), 44 * to, rong, bo === "buoc" ? "so" : bo === "checklist" ? "tick" : "cham", p, 0.45));
      if (bo === "the") them(T(f.phu, 36, 2, hexA(st.c, 0.82)));
    } else if (bo === "bieu_do") {
      them(hangNhan(ctx, st, f.nhan, 28 * to, "pill")); them(T(f.tieu_de, 64)); them(hangVach(st, 360, 5));
      them(hangBieuDo(ctx, st, dsMuc(f.muc), 40 * to, rong, p)); them(T(f.phu, 32, 2, hexA(st.c, 0.75)));
    } else if (bo === "so_sanh") {
      them(T(f.tieu_de, 62)); R.push({ h: 24, ve: function () {} });
      them(hangSoSanh(ctx, st, f, 44 * to, rong, p));
    } else if (bo === "canh_bao") {
      them(hangIcon(st, "canh_bao", 56, p)); them(hangNhan(ctx, st, f.nhan, 30 * to));
      them(T(f.tieu_de, 76, 1, st.dac ? st.c : "#ff5a5f")); them(T(f.phu, 36, 2, hexA(st.c, 0.85)));
      them(hangDs(ctx, st, dsMuc(f.muc), 40 * to, rong, "x", p, 0.5));
    } else if (bo === "cta") {
      them(hangNhan(ctx, st, f.nhan, 28 * to)); them(T(f.tieu_de, 78)); them(T(f.phu, 36, 2, hexA(st.c, 0.85)));
      R.push({ h: 20, ve: function () {} }); them(hangNut(ctx, st, f.nhan_manh, 46 * to, p));
    } else if (bo === "trich_dan") {
      them(hangIcon(st, "trich", 60, p)); them(T(f.tieu_de, 66, st.f3 ? 3 : 1, st.c)); them(hangVach(st, 240, 5)); them(T(f.phu, 34, 2, st.cn));
    } else if (bo === "ten_nguoi") {
      them(T(f.tieu_de, 60, 1, st.c, null, "left")); them(T(f.phu, 34, 2, st.cn, null, "left"));
    } else if (bo === "chuong") {
      them(hangNhan(ctx, st, f.nhan, 34 * to, "pill")); them(T(f.tieu_de, 112)); them(hangVach(st, 480, 7)); them(T(f.phu, 38, 2, hexA(st.c, 0.82)));
    }
    return R;
  }

  function veNenFull(ctx, st, W, H, p, a) {
    ctx.save(); ctx.globalAlpha *= a;
    var g = ctx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, st.nen); g.addColorStop(1, st.nen2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var dx = Math.sin(p * 0.9) * W * 0.04, rg = ctx.createRadialGradient(W * 0.15 + dx, H * 0.12, 0, W * 0.15 + dx, H * 0.12, W * 0.95);
    rg.addColorStop(0, hexA(st.nhan, st.nenSang ? 0.22 : 0.26)); rg.addColorStop(1, hexA(st.nhan, 0)); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var rg2 = ctx.createRadialGradient(W * 0.9, H * 0.9, 0, W * 0.9, H * 0.9, W * 0.8);
    rg2.addColorStop(0, hexA(st.nhan2, 0.14)); rg2.addColorStop(1, hexA(st.nhan2, 0)); ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = hexA(st.nenSang ? "#000000" : st.nhan, 0.06); ctx.lineWidth = 2; var o = 90, lech = (p * 18) % o;
    ctx.beginPath(); for (var x = 0; x <= W; x += o) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (var y = -o + lech; y <= H; y += o) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    ctx.restore();
  }
  function veThe(ctx, st, x, y, w, h, full, bo) {
    if (full && bo !== "ten_nguoi") return;
    var r = st.r;
    ctx.save();
    if (st.the === "dac") { var g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, st.nhan); g.addColorStop(1, st.nhan2); ctx.fillStyle = g; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; }
    else if (st.the === "kinh") { ctx.fillStyle = hexA(st.nenSang ? "#ffffff" : st.nen, st.nenSang ? 0.82 : 0.74); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 50; }
    else if (st.the === "sang") { ctx.fillStyle = st.nenSang ? st.nen : "#ffffff"; ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; }
    else { ctx.fillStyle = hexA(st.nen2, 0.9); ctx.shadowColor = st.sang ? hexA(st.nhan, 0.35) : "rgba(0,0,0,.45)"; ctx.shadowBlur = st.sang ? 60 : 40; }
    boGoc(ctx, x, y, w, h, r); ctx.fill(); ctx.shadowColor = "transparent";
    if (st.the === "kinh") { ctx.strokeStyle = hexA(st.nenSang ? "#000000" : "#ffffff", 0.22); ctx.lineWidth = 2; boGoc(ctx, x, y, w, h, r); ctx.stroke();
      var gg = ctx.createLinearGradient(0, y, 0, y + h * 0.5); gg.addColorStop(0, "rgba(255,255,255,.10)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; boGoc(ctx, x, y, w, h, r); ctx.fill(); }
    else if (st.the === "toi") { ctx.strokeStyle = hexA(st.nhan, 0.38); ctx.lineWidth = 2.5; boGoc(ctx, x, y, w, h, r); ctx.stroke(); }
    if (bo === "ten_nguoi") { ctx.fillStyle = st.dac ? st.c : st.nhan; ctx.fillRect(x, y + h * 0.15, 10, h * 0.7); }
    if (st.goc) {
      ctx.strokeStyle = st.dac ? st.c : st.nhan; ctx.lineWidth = 5; var L = 46, m = -12;
      [[x - m * -1, y - m * -1, 1, 1], [x + w + m, y - m * -1, -1, 1], [x - m * -1, y + h + m, 1, -1], [x + w + m, y + h + m, -1, -1]].forEach(function (c) {
        var cx = c[0] - (c[2] > 0 ? 24 : -24), cy = c[1] - (c[3] > 0 ? 24 : -24);
        ctx.beginPath(); ctx.moveTo(cx, cy + L * c[3]); ctx.lineTo(cx, cy); ctx.lineTo(cx + L * c[2], cy); ctx.stroke();
      });
    }
    ctx.restore();
  }

  // Vẽ khối graphic lên ctx (đơn vị W×H). t = null: vẽ tĩnh đủ nội dung. Trả khung bao.
  function ve(ctx, k, t, W, H) {
    var gr = k.gr || {}, st = kieu(gr), p = t == null ? 9 : t - k.bd, con = t == null ? 9 : k.bd + k.dai - t;
    var full = !!gr.full, bo = gr.bo;
    var vao = de(kep(p / 0.45, 0, 1)), ra = t == null ? 1 : kep(con / 0.3, 0, 1);
    if (full) veNenFull(ctx, st, W, H, p, kep(p / 0.25, 0, 1) * ra);
    var lt = bo === "ten_nguoi";
    var CW = lt ? 720 : 930, s = (k.rong || 0.86) * W / 930;
    var R = dungHang(ctx, k, st, p, CW), gap = 16, ch = 0;
    R.forEach(function (r, i) { ch += r.h + (i ? gap : 0); });
    var pad = lt ? 34 : 64, hh = ch + pad * 2;
    var cx = (k.x == null ? 0.5 : k.x) * W, cy = (k.y == null ? (full ? 0.5 : 0.68) : k.y) * H;
    if (full) { cx = W / 2; cy = H / 2; }
    ctx.save();
    // Kiểu xuất hiện (gr.vao): mỗi graphic một kiểu khác nhau cho video đỡ đơn điệu
    var kv = gr.vao || "len", q0 = kep(p / 0.5, 0, 1), dx = 0, dy = 0, sc = s, xo = 0, sy = 1, al = vao;
    if (kv === "trai" || kv === "phai") { dx = (kv === "trai" ? -1 : 1) * (1 - vao) * W * 0.7; al = Math.min(1, vao * 1.6); }
    else if (kv === "pop") { var b = q0 < 1 ? 1 + 2.7 * Math.pow(q0 - 1, 3) + 1.7 * Math.pow(q0 - 1, 2) : 1; sc = s * (0.4 + 0.6 * b); al = kep(p / 0.15, 0, 1); }
    else if (kv === "zoom_ra") { sc = s * (1 + 0.6 * (1 - vao)); }
    else if (kv === "lat") { sy = Math.max(0.02, vao); al = kep(p / 0.12, 0, 1); }
    else if (kv === "xoay") { xo = (1 - vao) * -0.35; sc = s * (0.7 + 0.3 * vao); }
    else if (kv === "nay") { var u = kep(p / 0.6, 0, 1), n = u < 0.36 ? 7.56 * u * u : u < 0.73 ? 7.56 * (u - 0.545) * (u - 0.545) + 0.75 : u < 0.91 ? 7.56 * (u - 0.82) * (u - 0.82) + 0.94 : 7.56 * (u - 0.955) * (u - 0.955) + 0.984; dy = -(1 - n) * H * 0.35; al = kep(p / 0.1, 0, 1); }
    else if (kv === "giat") { var gq = p < 0.28 ? Math.floor(p * 40) % 2 : 0; dx = gq ? 14 : 0; al = p < 0.28 ? (Math.floor(p * 30) % 3 ? 1 : 0.35) : 1; }
    else { dy = (1 - vao) * 50; sc = s * (0.92 + 0.08 * vao); }
    ctx.globalAlpha *= al * ra;
    ctx.translate(cx + dx, cy + dy - (1 - ra) * 36);
    if (xo) ctx.rotate(xo);
    ctx.scale(sc, sc * sy);
    if (lt) ctx.translate(CW / 2 - 930 / 2 + 60, 0);
    veThe(ctx, st, -CW / 2, -hh / 2, CW, hh, full, bo);
    var y = -hh / 2 + pad;
    R.forEach(function (r, i) {
      var q = t == null ? 1 : de(kep((p - 0.08 - i * 0.07) / 0.4, 0, 1));
      ctx.save(); ctx.globalAlpha *= q; ctx.translate(lt ? 30 : 0, (1 - q) * 26);
      r.ve(ctx, y, t == null ? 1 : q, p); ctx.restore();
      y += r.h + gap;
    });
    // vệt sáng quét qua (bộ có ánh sáng)
    if (st.sang && t != null && p > 0.15 && p < 0.75) {
      var qq = (p - 0.15) / 0.6, xs = -CW + qq * CW * 2.2;
      ctx.save(); boGoc(ctx, -CW / 2, -hh / 2, CW, hh, st.r); ctx.clip();
      var g = ctx.createLinearGradient(xs - 120, 0, xs + 120, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, hexA(st.nhan2, 0.22)); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(-CW / 2, -hh / 2, CW, hh); ctx.restore();
    }
    ctx.restore();
    if (full) return { x0: 0, y0: 0, x1: W, y1: H };
    var ox = lt ? (CW / 2 - 930 / 2 + 60) * s : 0;
    return { x0: cx + ox - CW / 2 * s, y0: cy - hh / 2 * s, x1: cx + ox + CW / 2 * s, y1: cy + hh / 2 * s };
  }
  // Các khoảng phải vẽ từng khung khi xuất (vào, đếm số, danh sách hiện dần, nhịp nút, ra)
  function cuaSo(k) {
    var a = k.bd, b = k.bd + k.dai, ra = [[a, Math.min(b, a + 1.9)], [Math.max(a, b - 0.32), b]];
    if (k.gr && (k.gr.full || k.gr.bo === "cta")) ra = [[a, b]];
    return ra;
  }

  // ---- tạo khối mới từ mẫu
  function khoiMoi(pc, ma, lan, bd, idMoi, tuyChon) {
    var p = boCua(pc); if (!p) return null;
    var g = mauCua(p.id, ma) || p.mau_graphic[0];
    tuyChon = tuyChon || {};
    var full = tuyChon.full != null ? !!tuyChon.full : !!g.full;
    var k = { id: idMoi(), lan: lan, bd: bd, dai: tuyChon.dai || g.dai || 3, chu: "", kieu: "graphic", font: (p.giao || {}).f1 || "Be Vietnam Pro", dam: 800, co: 60, mau: "#ffffff",
      x: 0.5, y: full ? 0.5 : (g.bo === "ten_nguoi" ? 0.82 : 0.7), rong: g.bo === "ten_nguoi" ? 0.8 : 0.86, can: "center", hieu_ung: "",
      gr: { pc: p.id, mau: g.ma, bo: g.bo, full: full, truong: JSON.parse(JSON.stringify(g.truong || {})) } };
    ["mau1", "mau2", "mau_chu", "mau_nen", "font1", "font2"].forEach(function (x) { if (tuyChon[x]) k.gr[x] = tuyChon[x]; });
    if (tuyChon.chiTruong) k.gr.truong = {};      // AI / thiết lập: chỉ dùng chữ của video này, không lẫn chữ mẫu
    if (tuyChon.truong) Object.keys(tuyChon.truong).forEach(function (x) { if (tuyChon.truong[x] != null && tuyChon.truong[x] !== "") k.gr.truong[x] = String(tuyChon.truong[x]); });
    k.chu = tomTat(k);
    if (!full) delete k.gr.full;
    return k;
  }
  function tomTat(k) { var f = (k.gr && k.gr.truong) || {}; return [f.nhan, f.so, f.tieu_de, f.nhan_manh].filter(Boolean).join(" ").replace(/\s+/g, " ").slice(0, 80) || BO_TEN[k.gr && k.gr.bo] || "Graphic"; }
  // Chọn mẫu hợp bố cục trong bộ (AI và Thiết lập edit dùng)
  var KIEU_VAO = ["len", "pop", "trai", "zoom_ra", "phai", "lat", "nay", "xoay", "giat"];
  var TEN_VAO = { len: "Trượt lên", pop: "Bật nảy", trai: "Lướt từ trái", phai: "Lướt từ phải", zoom_ra: "Thu từ lớn", lat: "Lật mở", nay: "Rơi nảy", xoay: "Xoay vào", giat: "Nhấp nháy giật" };
  // Chọn mẫu đa dạng: ưu tiên mẫu chưa dùng trong video; hết mẫu cùng loại trong bộ thì mượn bộ khác (giữ màu bộ đang dùng)
  function chonDaDang(pc, bo, daDung, muon) {
    var p = boCua(pc); if (!p) return null;
    var ds = p.mau_graphic.filter(function (g) { return g.bo === bo; }).map(function (g) { return { pc: p.id, g: g }; });
    if (muon) DS.forEach(function (x) { if (x.id !== p.id) x.mau_graphic.forEach(function (g) { if (g.bo === bo) ds.push({ pc: x.id, g: g, muon: 1 }); }); });
    if (!ds.length) return null;
    var it = Math.min.apply(null, ds.map(function (x) { return daDung[x.pc + "/" + x.g.ma] || 0; }));
    var hop = ds.filter(function (x) { return (daDung[x.pc + "/" + x.g.ma] || 0) === it; });
    var nha = hop.filter(function (x) { return !x.muon; }); if (nha.length && Math.random() < 0.6) hop = nha;
    var c = hop[Math.floor(Math.random() * hop.length)];
    daDung[c.pc + "/" + c.g.ma] = (daDung[c.pc + "/" + c.g.ma] || 0) + 1;
    return c;
  }
  function timMau(pc, bo) {
    var p = boCua(pc); if (!p) return null;
    var ds = p.mau_graphic.filter(function (g) { return g.bo === bo; });
    return ds.length ? ds[Math.floor(Math.random() * ds.length)] : null;
  }

  // ---- thư viện (cột trái, thẻ "Phong cách")
  function htmlThuVien(S) {
    if (!DS.length) return "<p class=\"tv-goi-y\">Chưa có bộ phong cách nào.</p>";
    var p = boCua(S.pc) || DS[0], h = "<div class=\"tv-nhom\">Chọn bộ phong cách (14 bộ của Học Viện TISA)</div><div class=\"pc-ds\">";
    DS.forEach(function (x) {
      h += "<button class=\"pc-chip" + (x.id === p.id ? " on" : "") + "\" data-pc=\"" + esc(x.id) + "\" title=\"" + esc(x.mo_ta) + "\"><i style=\"background:" + x.mau.nen + "\"></i><i style=\"background:" + x.mau.nhan + "\"></i><i style=\"background:" + x.mau.nhan2 + "\"></i>" + "<span style=\"overflow:hidden;text-overflow:ellipsis\">" + esc(x.ten.replace(/^TISA\s+/, "").replace(/\s*\(.*\)$/, "")) + "</span></button>";
    });
    h += "</div><div class=\"pc-mo-ta\"><b>" + esc(p.ten) + "</b> · " + esc(p.mo_ta.slice(0, 160)) + (p.xem ? " <a href=\"" + esc(p.xem) + "\" target=\"_blank\">Xem ảnh mẫu gốc</a>" : "") + "</div>";
    h += "<div class=\"tv-nhom\">" + p.mau_graphic.length + " mẫu graphic: bấm để thêm tại kim (sửa chữ ở khung bên phải)</div><div class=\"pc-luoi\">";
    p.mau_graphic.forEach(function (g) {
      h += "<div class=\"pc-mau\" draggable=\"true\" data-nguon=\"gr:" + esc(p.id + "/" + g.ma) + "\" title=\"" + esc(g.ten + (g.dung_khi ? " · " + g.dung_khi : "")) + "\"><canvas width=\"180\" height=\"320\" data-gr-xem=\"" + esc(p.id + "/" + g.ma) + "\"></canvas><small>" + esc(g.ten) + "</small><em>" + esc(BO_TEN[g.bo] || "") + (g.full ? " · nền" : "") + "</em></div>";
    });
    return h + "</div>";
  }
  function veXem(root) {
    (root || document).querySelectorAll("canvas[data-gr-xem]").forEach(function (cv, i) {
      var key = cv.dataset.grXem, p = key.split("/"), anh = XEM[key];
      var ctx = cv.getContext("2d");
      function ve1() {
        var k = khoiMoi(p[0], p.slice(1).join("/"), "chu1", 0, function () { return "xem"; }); if (!k) return;
        var s = cv.width / 1080; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
        var g = ctx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, "#5b6270"); g.addColorStop(1, "#2b2f38"); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.beginPath(); ctx.arc(cv.width / 2, cv.height * 0.33, cv.width * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(cv.width * 0.22, cv.height * 0.45, cv.width * 0.56, cv.height * 0.6);
        ctx.setTransform(s, 0, 0, s, 0, 0); ve(ctx, k, null, 1080, 1920);
      }
      // vẽ dần cho khỏi khựng giao diện
      setTimeout(ve1, 20 + i * 12);
    });
    if (document.fonts && document.fonts.ready && !veXem.daCho) { veXem.daCho = 1; document.fonts.ready.then(function () { var r = document.querySelector(".pc-luoi"); if (r) veXem(r); }); }
  }

  window.TISAPhongCach = { nap: nap, ds: function () { return DS; }, bo: boCua, mau: mauCua, ve: ve, cuaSo: cuaSo, khoiMoi: khoiMoi,
    tomTat: tomTat, timMau: timMau, chonDaDang: chonDaDang, KIEU_VAO: KIEU_VAO, TEN_VAO: TEN_VAO, mauBo: function (pc) { var p = boCua(pc); return p ? p.mau : null; }, htmlThuVien: htmlThuVien, veXem: veXem, kieu: kieu, BO_TEN: BO_TEN, TRUONG: TRUONG, O: O, FULL_MD: FULL_MD };
})();
