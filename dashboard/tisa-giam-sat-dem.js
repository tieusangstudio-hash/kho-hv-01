// V5.16: con số cạnh mục Giám sát trên thanh menu (việc đang chờ quyết + đang kẹt, của mọi bộ não).
// Hỏi /tisa-giam-sat/api/dem lúc mở trang, mỗi phút một lần khi trang đang hiện, và ngay sau khi bấm nút trên bảng.
(function () {
  var hen = null, dang = false, tat = false;
  function nav() { try { return (window.Alpine && Alpine.store && Alpine.store("nav")) || null; } catch (e) { return null; } }
  function hoi() {
    if (dang || tat || !nav()) return;
    dang = true;
    fetch("/tisa-giam-sat/api/dem", { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { if (r.status === 401 || r.status === 403) tat = true; return r.ok ? r.json() : null; })
      .then(function (j) { var s = nav(); if (j && j.ok && s && s.canXuLy !== j.can) s.canXuLy = j.can; })
      .catch(function () { /* mất mạng: lần sau hỏi lại */ })
      .then(function () { dang = false; });
  }
  function som(ms) { clearTimeout(hen); hen = setTimeout(hoi, ms == null ? 800 : ms); }
  ["tisa:team-event", "tisa:chat-activity"].forEach(function (n) { window.addEventListener(n, function () { som(4000); }); });
  document.addEventListener("alpine:initialized", function () { som(2500); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") som(400); });
  setInterval(function () { if (document.visibilityState === "visible") hoi(); }, 60000);
  som(4000);
  window.TISAGiamSat = { dem: hoi };
})();
