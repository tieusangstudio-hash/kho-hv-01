/* tisa-menu-gop.js - Menu gọn, không trùng (30/12/2026, chủ: "có 1 số cái trùng lặp... sắp xếp lại cho logic, gom vô theo đúng menu").
   Các trang cùng một việc gộp thành MỘT mục trên thanh bên, mở ra có dải thẻ ở đầu trang để qua lại. Không trang nào bị bỏ: mã trang, liên kết cũ
   (#p=...), lệnh nói và quyền nhân viên giữ nguyên. Mục chỉ còn một trang xem được (nhân viên, gói, máy không có) thì hiện đúng tên trang đó, không có thẻ. */
(function () {
  "use strict";
  // Mục gộp: tên trên thanh bên, biểu tượng, các trang bên trong theo thứ tự thẻ. Mục nằm ở chỗ trang đầu tiên còn thấy được.
  var CUM = [
    { ten: "Kho tệp", icon: "tisa-kho-tep", the: [["dq-kho-tep", "Đội đã làm ra"], ["dq-kho", "Kho tư liệu"], ["files", "Tệp tin bộ não"]] },
    { ten: "Tài khoản", icon: "tisa-tai-khoan", the: [["account", "Đăng nhập"], ["dq-nhan-vien", "Tài khoản nhân viên"], ["dq-tai-khoan", "Tài khoản TISA"], ["dq-kich-hoat", "Kích hoạt học viên"]] },
    { ten: "Nhiều máy", icon: "tisa-nhieu-may", the: [["dq-nhieu-may", "Nhiều máy"], ["dq-chuyen-may", "Chuyển máy chủ"], ["dq-ban-thu", "Bản thử"]] }
  ];
  function cumCua(id) { return CUM.filter(function (c) { return c.the.some(function (x) { return x[0] === id; }); })[0] || null; }

  // Nhận các nhóm đã lọc quyền, gói, máy (console.js railGroups) và gộp mục.
  function gom(nhom) {
    var thay = {}, daGom = [];
    nhom.forEach(function (g) { g.items.forEach(function (i) { thay[i.id] = i; }); });
    return nhom.map(function (g) {
      var ra = [];
      g.items.forEach(function (i) {
        var c = cumCua(i.id), con;
        if (!c) { ra.push(i); return; }
        if (daGom.indexOf(c) >= 0) return;
        daGom.push(c);
        con = c.the.filter(function (x) { return thay[x[0]]; });
        if (con.length < 2) { ra.push(i); return; }
        ra.push({ id: con[0][0], icon: window.ic ? window.ic(c.icon) : i.icon, label: c.ten, gop: con.map(function (x) { return x[0]; }), the: con });
      });
      return Object.assign({}, g, { items: ra });
    }).filter(function (g) { return g.items.length; });
  }
  function laMuc(it, dang) { return !!it && (it.id === dang || !!(it.gop && it.gop.indexOf(dang) >= 0)); }

  /* ---------- dải thẻ ở đầu trang ---------- */
  var dai = null, dangVe = "";
  function nav() { try { return window.Alpine && Alpine.store("nav"); } catch (e) { return null; } }
  function dungDai() {
    if (dai) return dai;
    dai = document.createElement("div");
    dai.id = "tisaTheGop"; dai.className = "tisa-the-gop"; dai.hidden = true;
    dai.setAttribute("role", "tablist");
    dai.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-muc]"), s = nav();
      if (b && s) s.go(b.getAttribute("data-muc"));
    });
    dai.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var ds = [].slice.call(dai.querySelectorAll("button")), i = ds.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); ds[(i + (e.key === "ArrowRight" ? 1 : ds.length - 1)) % ds.length].focus();
    });
    document.body.appendChild(dai);
    return dai;
  }
  function ve(groups, dang) {
    var muc = null;
    groups.forEach(function (g) { g.items.forEach(function (i) { if (i.gop && i.gop.indexOf(dang) >= 0) muc = i; }); });
    if (!muc) { if (dai) dai.hidden = true; document.body.classList.remove("co-the-gop"); dangVe = ""; return; }
    var d = dungDai(), khoa = muc.label + "|" + muc.gop.join(",");
    if (khoa !== dangVe) {
      dangVe = khoa; d.textContent = ""; d.setAttribute("aria-label", muc.label);
      muc.the.forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("data-muc", x[0]); b.textContent = x[1];
        d.appendChild(b);
      });
    }
    [].forEach.call(d.children, function (b) {
      var on = b.getAttribute("data-muc") === dang;
      b.classList.toggle("dang", on); b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1;
      if (on && b.scrollIntoView && d.scrollWidth > d.clientWidth) b.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    d.hidden = false;
    document.body.classList.add("co-the-gop");
  }
  document.addEventListener("alpine:initialized", function () {
    Alpine.effect(function () { var s = nav(); if (!s) return; var g = s.groups, a = s.active; setTimeout(function () { ve(g, a); }, 0); });
  });

  window.TISAMenuGop = { gom: gom, laMuc: laMuc, cumCua: cumCua };
})();
