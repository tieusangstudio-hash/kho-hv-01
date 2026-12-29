/* Giao diện sáng / tối cho Trình dựng video và TISA Studio (V4.13).
   Dùng chung cài đặt "tisa.theme" của TISA BOT (dark | light | auto), nên đổi ở đây thì cả TISA BOT cũng đổi theo và ngược lại. */
(function () {
  "use strict";
  function laSang() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function dat(sang) {
    if (sang) document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
    try { window.dispatchEvent(new CustomEvent("tisa-theme-change", { detail: { mode: sang ? "light" : "dark" } })); } catch (e) { /* trình duyệt cũ */ }
  }
  function doi() {
    var sang = !laSang();
    try { localStorage.setItem("tisa.theme", sang ? "light" : "dark"); } catch (e) { /* chế độ riêng tư */ }
    dat(sang);
  }
  document.addEventListener("click", function (ev) {
    if (ev.target.closest("#btnGiaoDien")) { ev.preventDefault(); doi(); }
  });
  window.addEventListener("storage", function (ev) {       // đổi giao diện ở tab TISA BOT khác thì tab này theo luôn
    if (ev.key === "tisa.theme") dat(ev.newValue === "light");
  });
})();
