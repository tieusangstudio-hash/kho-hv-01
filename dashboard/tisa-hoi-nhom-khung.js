/* tisa-hoi-nhom-khung.js: Hội nhóm chạy ngay trên VPS (V6.40, chủ yêu cầu 01/01/2027).
   VPS không có màn hình nên người dùng đăng nhập Facebook trong khung xem trực tiếp trình duyệt ngầm của VPS (mượn tisa-khung-trinh-duyet.js), tự gõ
   mật khẩu và mã xác thực. Đăng nhập xong thì mọi việc của Hội nhóm, kể cả lịch tự đăng, dùng đúng trình duyệt đó.
   HNKhung.dangNhap({ khung, id, ten }, xong)   mở để đăng nhập, xong(true/false) khi đóng
   HNKhung.xem(khung)                           xem TISA đang làm, không bấm được vào trang */
(function () {
  "use strict";
  var D = document, R = window.TKD_RIENG = { chat: "" }, TEP = "/static/tisa-khung-trinh-duyet.js?v=20", nap = null, hen = 0;
  var V = { id: "", ten: "", co: false, san: false, xong: null, luot: 0 };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var st = D.createElement("style");
  st.textContent = ".hnk-dau,.hnk-chan{display:flex;align-items:center;gap:12px;padding:12px 16px;flex:none;background:var(--n);color:var(--chu)}.hnk-dau{padding-bottom:10px}.hnk-dau div,.hnk-chan div{flex:1;min-width:0}" +
    ".hnk-dau h2{margin:0;font-size:17px;line-height:1.3;font-weight:700;color:var(--chu)}.hnk-dau p{margin:2px 0 0;font-size:13px;line-height:1.45;color:var(--mo)}.hnk-chan{border-top:1px solid var(--vien);font-size:13.5px;line-height:1.45}" +
    ".hnk-chan.co{background:var(--luc-nen)}.hnk-chan.co b{color:var(--luc)}.hnk-chan small{display:block;color:var(--mo);font-size:12.5px;line-height:1.4}.tkd .hnk-nut{height:40px;padding:0 16px;font-size:14px;border-radius:10px}" +
    "@media (max-width:820px){.hnk-dau,.hnk-chan{padding-left:12px;padding-right:12px}.hnk-dau h2{font-size:16px}.hnk-dau p{font-size:12.5px}}";
  D.head.appendChild(st);

  function napKhung() {
    return nap || (nap = new Promise(function (ok, hong) {
      var s = D.createElement("script"); s.src = TEP; s.onload = function () { ok(window.TISAKhungTD); };
      s.onerror = function () { nap = null; s.remove(); hong(new Error("Chưa tải được khung trình duyệt. Kiểm tra mạng rồi bấm lại.")); };
      D.head.appendChild(s);
    }));
  }
  function chan(el) {
    var c = el.querySelector(".hnk-chan"); if (!c) return;
    c.classList.toggle("co", V.co);
    c.innerHTML = R.xem ? "<div>Đang xem trực tiếp. Muốn dừng việc thì đóng khung này rồi bấm Dừng.</div><button type='button' class='tkd-nut hnk-nut' data-hnk>Đóng</button>"
      : V.co && V.san ? "<div><b>Đang đăng nhập Facebook.</b></div><button type='button' class='tkd-nut cam hnk-nut' data-hnk>Đóng</button>"
      : V.co ? "<div><b>Đã đăng nhập Facebook.</b><small>Facebook có hỏi lưu thiết bị này thì bấm Lưu, lần sau đỡ phải xác minh.</small></div><button type='button' class='tkd-nut cam hnk-nut' data-hnk>Xong</button>"
      : "<div>Chờ đăng nhập. Xong là dòng này tự đổi màu xanh.<small>Mật khẩu đi thẳng vào Facebook, TISA không đọc và không lưu.</small></div><button type='button' class='tkd-nut hnk-nut' data-hnk>Để sau</button>";
  }
  R.gan = function (el) {
    if (!el.querySelector(".hnk-dau")) {
      var d = D.createElement("div"), c = D.createElement("div"); d.className = "hnk-dau"; c.className = "hnk-chan";
      el.insertBefore(d, el.firstChild); el.appendChild(c);
      el.addEventListener("click", function (e) { if (e.target.closest("[data-hnk]")) window.TISAKhungTD.dong(); });
    }
    el.setAttribute("aria-label", R.xem ? "Xem trình duyệt của VPS" : V.san ? "Facebook trên VPS" : "Đăng nhập Facebook"); el.setAttribute("role", "dialog");
    el.querySelector(".hnk-dau").innerHTML = R.xem ? "<div><h2>TISA đang làm trên Facebook</h2><p>Hình trực tiếp từ trình duyệt ngầm của VPS.</p></div>"
      : V.san ? "<div><h2>Facebook" + (V.ten ? ": " + esc(V.ten) : "") + "</h2><p>Trình duyệt ngầm của VPS. Bấm và gõ như trên Facebook bình thường.</p></div>"
      : "<div><h2>Đăng nhập Facebook" + (V.ten ? ": " + esc(V.ten) : "") + "</h2><p>Gõ tài khoản, mật khẩu và mã xác thực ngay trên trang bên dưới. Chỉ cần làm một lần.</p></div>";
    chan(el);
    clearTimeout(hen); if (!R.xem) hen = setTimeout(hoi, 2500);
  };
  // Hỏi máy chủ tới khi thấy phiên đăng nhập. Chỉ hỏi khi khung đã nối được trang.
  function hoi() {
    var K = window.TISAKhungTD, luot = V.luot; if (!K || !K.dangMo() || V.co) return;
    if (!K.san()) { hen = setTimeout(hoi, 2000); return; }
    fetch("/tisa-hoi-nhom/api/tai-khoan/kiem", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: V.id }) })
      .then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (r) {
        if (luot !== V.luot || !K.dangMo()) return;
        if (r && r.fb === "co") { V.co = true; var el = D.querySelector(".tkd.rieng"); if (el) chan(el); } else hen = setTimeout(hoi, 3000);
      });
  }
  R.dong = function () { clearTimeout(hen); V.luot++; var x = V.xong; V.xong = null; if (x) x(V.co); };
  R.url = "https://www.facebook.com/";
  R.da = function (u) { return /^https:\/\/([a-z0-9-]+\.)*facebook\.com\//.test(u || ""); };

  window.HNKhung = {
    dangNhap: function (o, xong) { V.id = o.id; V.ten = o.ten; V.san = !!o.san; V.co = false; V.xong = xong; V.luot++; R.chat = o.khung; R.xem = false; return napKhung().then(function (K) { K.mo(); }); },
    xem: function (khung) { V.xong = null; V.co = false; V.luot++; R.chat = khung; R.xem = true; return napKhung().then(function (K) { K.mo(); }); },
    dong: function () { if (window.TISAKhungTD) window.TISAKhungTD.dong(); }
  };
})();
