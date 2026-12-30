/* tisa-tu-noi.js - thẻ "cần anh nối lại" (V6.13, chủ dặn 30/12/2026: kết nối bị văng thì hệ thống tự nối lại, chỉ khi không tự nối được mới chỉ người dùng
   bấm ở đâu, hoặc nhờ Đạt Đấu Nối nối lại giùm). Máy chủ: server/tisa_tu_noi.py.
   Đang tự nối lại thì không hiện gì. Chỉ hiện khi máy chủ nói chắc là cần người: một câu vì sao, một nút bấm đúng chỗ, từng bước, nút nhờ Đạt.
   Nối xong thì thẻ tự tắt và báo một dòng. */
(function () {
  "use strict";
  if (window.TISA_NV) return;                 // tài khoản nhân viên không quản lý kết nối của chủ (máy chủ cũng chặn: tisa_phan_quyen.py)
  var W = window, D = document, API = "/tisa-tu-noi/";
  var ds = [], mo = "", hienBuoc = {}, cho = {}, loi = {}, dat = {}, link = {}, thu = false, hen = 0, truoc = "";

  var DAT = {
    dang_nhap: "Đạt mở trang và bấm Cho phép lại cho đúng kết nối này. Mật khẩu, mã xác thực thì anh tự nhập.",
    qr: "Đạt mở mã lên màn hình và chờ tới khi nối xong. Quét mã thì anh làm trên điện thoại.",
    khoa: "Đạt mở trang của dịch vụ, tạo khóa mới rồi dán vào đúng chỗ. Mật khẩu, mã xác thực thì anh tự nhập.",
    thu: "Đạt tìm vì sao hỏng, sửa rồi nối lại cho đúng kết nối này."
  };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function goi(u, body) {
    var o = { credentials: "same-origin", cache: "no-store" };
    if (body) { o.method = "POST"; o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch(API + u, o).then(function (r) { return r.ok || r.status === 404 ? r.json() : null; }).catch(function () { return null; });
  }
  function css() {
    if (D.getElementById("ttnCss")) return;
    var s = D.createElement("style"); s.id = "ttnCss";
    s.textContent = [
      ".ttn{position:fixed;right:18px;top:70px;z-index:2147480500;width:min(372px,calc(100vw - 24px));max-height:calc(100vh - 100px);overflow:auto;box-sizing:border-box;padding:14px 16px 13px;border-radius:16px;",
      "background:linear-gradient(var(--panel-solid,#fff),var(--panel-solid,#fff)),var(--bg2,#fff);color:var(--text,#141a33);border:1px solid var(--hairline,rgba(120,130,160,.3));box-shadow:0 18px 46px rgba(8,14,40,.28);font:500 14px/1.5 'Be Vietnam Pro',system-ui,sans-serif}",
      ".ttn *{box-sizing:border-box}.ttn h4{margin:0;padding-right:62px;font-size:15px;line-height:1.35;font-weight:700}.ttn p{margin:6px 0 0;color:var(--text2,#4a5378)}",
      ".ttn .g{position:absolute;right:10px;top:9px;display:flex;gap:2px}.ttn .g button{width:30px;height:30px;border:0;border-radius:9px;background:transparent;color:var(--text2,#4a5378);font-size:18px;line-height:1;cursor:pointer}.ttn .g button:hover{background:color-mix(in srgb,currentColor 12%,transparent)}",
      ".ttn .n{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ttn .b{min-height:40px;padding:8px 14px;border-radius:11px;border:1px solid var(--hairline,rgba(120,130,160,.35));background:transparent;color:inherit;font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer}",
      ".ttn .b.c{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.ttn .b:hover{filter:brightness(1.08)}.ttn .b:disabled{opacity:.6;cursor:default}.ttn button:focus-visible{outline:2px solid #6ea0ff;outline-offset:2px}",
      ".ttn .m{border:0;background:none;padding:6px 0 0;color:var(--text2,#4a5378);font:600 13px/1.4 inherit;font-family:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}",
      ".ttn ol{margin:10px 0 0;padding-left:20px}.ttn li{margin:4px 0}.ttn .k{margin-top:10px;padding:9px 11px;border-radius:10px;background:color-mix(in srgb,#d98a00 14%,transparent);font-size:13px}.ttn .s{font-size:12.5px;color:var(--text2,#4a5378);margin-top:9px}",
      ".ttn .kh{margin-top:12px;padding-top:10px;border-top:1px solid var(--hairline,rgba(120,130,160,.3))}.ttn .kh button{display:flex;justify-content:space-between;gap:10px;width:100%;padding:7px 0;border:0;background:none;color:inherit;font:600 13.5px/1.35 inherit;font-family:inherit;text-align:left;cursor:pointer}.ttn .kh span{color:#d98a00;white-space:nowrap}",
      ".ttn-v{position:fixed;right:18px;top:70px;z-index:2147480500;min-height:40px;padding:9px 15px;border:1px solid var(--hairline,rgba(120,130,160,.3));border-radius:999px;background:var(--panel-solid,#fff);color:var(--text,#141a33);font:700 13.5px/1.2 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 10px 28px rgba(8,14,40,.24);cursor:pointer}.ttn-v i{display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:#e5484d}",
      ".ttn-x{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483000;max-width:min(520px,92vw);padding:12px 18px;border-radius:13px;background:#0b7f58;color:#fff;font:600 14px/1.45 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.35)}",
      "@media(max-width:640px){.ttn{left:12px;right:12px;width:auto;top:62px;max-height:calc(100vh - 150px)}.ttn .b{flex:1 1 auto;min-height:44px}.ttn-v{right:12px;top:62px}}"
    ].join("");
    D.head.appendChild(s);
  }
  function bo(id) { var x = D.getElementById(id); if (x) x.remove(); }
  function xong(ten) {
    bo("ttnXong"); css();
    var x = D.createElement("div"); x.id = "ttnXong"; x.className = "ttn-x"; x.setAttribute("role", "status"); x.textContent = "Đã nối lại " + ten + ", dùng được ngay.";
    D.body.appendChild(x); setTimeout(function () { x.remove(); }, 7000);
  }

  /* ---------- vẽ ---------- */
  function hien() { var n = Date.now() / 1000; return ds.filter(function (x) { return !(x.an_toi > n); }); }
  function ve() {
    var h = hien(), x = h.filter(function (y) { return y.id === mo; })[0] || h[0], khoa = JSON.stringify([h, x && x.id, hienBuoc, cho, loi, dat, link, thu]);
    if (khoa === truoc) return;
    truoc = khoa;
    if (!x) { bo("ttnThe"); bo("ttnVien"); return; }
    css();
    if (thu) {
      bo("ttnThe");
      var v = D.getElementById("ttnVien") || D.body.appendChild(Object.assign(D.createElement("button"), { id: "ttnVien", type: "button", className: "ttn-v" }));
      v.innerHTML = "<i></i>" + h.length + " kết nối cần nối lại"; v.onclick = function () { thu = false; ve(); }; return;
    }
    bo("ttnVien"); mo = x.id;
    var t = D.getElementById("ttnThe");
    if (!t) { t = D.createElement("section"); t.id = "ttnThe"; t.className = "ttn"; t.setAttribute("role", "region"); t.setAttribute("aria-label", "Kết nối cần nối lại"); D.body.appendChild(t); t.addEventListener("click", bam); }
    var dangDat = dat[x.id] && Date.now() - dat[x.id] < 15 * 60000, b = "";
    b += '<div class="g"><button type="button" data-v="thu" title="Thu nhỏ" aria-label="Thu nhỏ">–</button><button type="button" data-v="sau" title="Để sau" aria-label="Để sau">×</button></div>';
    b += "<h4>" + esc(x.ten) + (x.ten.toLowerCase().indexOf(x.dich_vu.toLowerCase()) < 0 ? " (" + esc(x.dich_vu) + ")" : "") + " cần nối lại</h4><p>" + esc(x.cau) + "</p>";
    if (x.ghi_chu) b += '<div class="k">' + esc(x.ghi_chu) + "</div>";
    if (dangDat) b += '<p role="status"><b>Đạt đang nối lại giúp anh.</b> Xem ở cửa sổ trợ lý. Khi Đạt nhờ thì anh đăng nhập, nối xong thẻ này tự tắt.</p><button type="button" class="m" data-v="tulam">Anh tự làm</button>';
    else {
      b += '<div class="n"><button type="button" class="b c" data-v="nut"' + (cho[x.id] === "thu" ? " disabled" : "") + ">" + esc(cho[x.id] === "thu" ? "Đang nối..." : x.nut.nhan) + '</button><button type="button" class="b" data-v="dat">Nhờ Đạt nối giúp</button></div>';
      if (link[x.id]) b += '<p>Trình duyệt chặn cửa sổ mới. <a href="' + esc(link[x.id]) + '" target="_blank" rel="noopener">Bấm vào đây để mở trang đăng nhập</a>.</p>';
      if (cho[x.id] === "nguoi") b += '<p role="status">Đang chờ anh làm xong ở cửa sổ vừa mở. Xong là thẻ này tự tắt.</p>';
      if (loi[x.id]) b += '<p role="alert" style="color:#d64545">' + esc(loi[x.id]) + "</p>";
      if (hienBuoc[x.id]) b += "<ol>" + x.buoc.map(function (y) { return "<li>" + esc(y) + "</li>"; }).join("") + "</ol>" + (x.link ? '<p><a href="' + esc(x.link) + '" target="_blank" rel="noopener">Mở hướng dẫn lấy khóa</a></p>' : "");
      else b += '<button type="button" class="m" data-v="buoc">Xem từng bước</button>';
      b += '<div class="s">Nhờ Đạt: ' + (DAT[x.nut.kieu] || DAT.thu) + "</div>";
    }
    var kh = h.filter(function (y) { return y.id !== x.id; });
    if (kh.length) b += '<div class="kh">' + kh.slice(0, 5).map(function (y) { return '<button type="button" data-v="chon" data-id="' + esc(y.id) + '">' + esc(y.ten) + "<span>" + esc(y.nut.nhan) + "</span></button>"; }).join("") + (kh.length > 5 ? '<div class="s">và ' + (kh.length - 5) + " kết nối nữa</div>" : "") + "</div>";
    t.innerHTML = b;
  }

  /* ---------- bấm ---------- */
  function bam(e) {
    var n = e.target.closest("[data-v]"), x = ds.filter(function (y) { return y.id === mo; })[0]; if (!n || !x) return;
    var v = n.getAttribute("data-v"), id = x.id;
    if (v === "thu") { thu = true; return ve(); }
    if (v === "chon") { mo = n.getAttribute("data-id"); return ve(); }
    if (v === "buoc") { hienBuoc[id] = 1; return ve(); }
    if (v === "tulam") { delete dat[id]; return ve(); }
    if (v === "sau") { x.an_toi = Date.now() / 1000 + 86400; ve(); return goi("de-sau", { ds: [id] }); }
    delete loi[id]; delete link[id];
    if (v === "dat") return nhoDat(x);
    if (x.nut.kieu === "thu") {
      cho[id] = "thu"; ve();
      return goi("thu", { id: id }).then(function (r) { delete cho[id]; if (!r || !r.ok) loi[id] = (r && r.cau) || "Chưa nối được. Bấm Nhờ Đạt nối giúp."; hoi(); });
    }
    if (typeof W.TISANoiLai !== "function") { loi[id] = "Trang chưa tải xong, anh bấm lại giúp em."; return ve(); }
    cho[id] = "nguoi"; hienBuoc[id] = 1;
    W.TISANoiLai(id, x.nut.kieu, hoi).then(function (r) {
      if (!r || !r.ok) { delete cho[id]; loi[id] = ((r && r.loi) || "Chưa mở được.") + " Bấm Nhờ Đạt nối giúp."; }
      else if (r.chan) link[id] = r.url;
      ve(); chay(3000);
    });
    ve();
  }
  function nhoDat(x) {
    if (typeof W.TISANhoAI !== "function") { loi[x.id] = "Khung trò chuyện chưa sẵn sàng, tải lại trang rồi bấm lại giúp em."; return ve(); }
    goi("loi-dat?id=" + encodeURIComponent(x.id)).then(function (r) {
      if (!r || !r.ok) return hoi();                       // vừa nối lại được rồi thì không còn gì để nhờ
      var ten = "Nối lại " + x.ten;
      return W.TISANhoAI(r.loi, ten, "tisa-dau-noi", function () {
        if (W.TISATroLyNoi) W.TISATroLyNoi.bat(ten, false, { buoc: r.buoc, goi: true,
          chao: "Chào anh, em là Đạt Đấu Nối. Em nối lại " + x.ten + " cho anh, giữ nguyên kết nối cũ. Khi em nhờ thì anh đăng nhập, còn lại em làm tới khi dùng được." });
      }).then(function (ok) { if (ok) { dat[x.id] = Date.now(); ve(); chay(4000); } });
    });
  }

  /* ---------- hỏi máy chủ ---------- */
  function chay(ms) { clearTimeout(hen); hen = setTimeout(hoi, ms); }
  function hoi() {
    clearTimeout(hen);
    if (D.hidden && !Object.keys(cho).length) return chay(60000);
    return goi("trang-thai").then(function (r) {
      if (!r || !r.ok) return chay(120000);
      var con = {}; r.nguoi.forEach(function (x) { con[x.id] = 1; });
      ds.forEach(function (x) {
        if (con[x.id]) return;
        var lai = r.nk.some(function (n) { return n.id === x.id && n.viec === "đã nối lại" && Date.now() / 1000 - n.luc < 180; });
        delete cho[x.id]; delete loi[x.id]; delete link[x.id]; delete dat[x.id]; delete hienBuoc[x.id];
        if (lai) xong(x.ten);
      });
      ds = r.nguoi; ve();
      chay(Object.keys(cho).length || Object.keys(dat).length ? 3000 : 30000);
    });
  }
  D.addEventListener("visibilitychange", function () { if (!D.hidden) chay(400); });
  W.TISATuNoi = { hoi: hoi, mo: function () { thu = false; ds.forEach(function (x) { x.an_toi = 0; }); ve(); } };
  chay(5000);
})();
