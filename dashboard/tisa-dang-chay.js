// Ô "Đang chạy" trên thanh trên cùng (31/12/2026): mọi việc TISA Agent đang làm ngay lúc này ở mọi nơi (khung chat, cộng sự, việc
// nền, Team, Giao dự án, lịch, webhook, lệnh chạy ngầm), tắt được từng việc hoặc tắt hết.
//
// Nút chỉ hiện khi có việc đang chạy. Số liệu: GET /tisa-giam-sat/api/dang-chay (server/tisa_giam_sat.py dang_chay). Tắt: đúng nút dừng
// của bảng Giám sát (POST /tisa-giam-sat/api/lam), nên hai nơi luôn làm như nhau.
(function () {
  "use strict";
  var G = "/tisa-giam-sat/api/", ds = [], lech = 0, mo = false, hen = null, dang = false, thoi = false, nut = null, hop = null;
  var tat = {}, loi = {}, cho = "", henCho = null, veCu = "";
  var MOI = 6;      // câu trả lời nhanh trong khung chat xong trước chừng này giây thì khỏi nháy nút lên
  function t(k, b) { return window.t(k, b); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function gio() { return Date.now() / 1000 + lech; }
  function hien() { return ds.filter(function (v) { return v.id.indexOf("lc:") !== 0 || gio() - v.tao >= MOI; }); }
  function tatDuoc() { return ds.filter(function (v) { return v.dung && !tat[v.id]; }); }
  function lau(v) {
    var g = Math.max(0, gio() - (v.tu || v.tao || gio())), dai;
    if (g < 60) return t("dchay.moi");
    if (g < 3600) dai = t("dchay.phut", { n: Math.floor(g / 60) });
    else if (g < 86400) dai = t("dchay.gio", { n: Math.floor(g / 3600), p: Math.floor(g % 3600 / 60) });
    else dai = t("dchay.ngay", { n: Math.floor(g / 86400) });
    return t(v.tu ? "dchay.da_chay" : "dchay.da_giao", { g: dai });      // không biết lúc bắt đầu chạy thì chỉ nói lúc giao
  }

  /* ---------- hỏi máy chủ ---------- */
  function nhip() { return mo ? 3000 : ds.length ? 5000 : 12000; }
  function hoi() {
    clearTimeout(hen);
    if (thoi) return;
    if (dang || document.visibilityState !== "visible") { hen = setTimeout(hoi, nhip()); return; }
    dang = true;
    fetch(G + "dang-chay", { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { if (r.status === 401 || r.status === 403) { thoi = true; ds = []; } return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.ok) return;
        lech = j.luc - Date.now() / 1000;
        ds = j.viec || [];
        var con = {}; ds.forEach(function (v) { con[v.id] = 1; });
        [tat, loi].forEach(function (o) { Object.keys(o).forEach(function (k) { if (!con[k]) delete o[k]; }); });
        if (cho && cho !== "*" && !con[cho]) cho = "";
      })
      .catch(function () { /* mất mạng: lần sau hỏi lại */ })
      .then(function () { dang = false; ve(); if (!thoi) hen = setTimeout(hoi, nhip()); });
  }
  function som(ms) { clearTimeout(hen); hen = setTimeout(hoi, ms); }

  /* ---------- tắt ---------- */
  function tatMot(v) {
    tat[v.id] = 1; delete loi[v.id]; ve();
    // Khung chat đang chạy một mục tiêu (/goal): tạm dừng mục tiêu, không thì vòng kế tự chạy tiếp ngay sau khi tắt.
    try { if (v.id.indexOf("lc:") === 0 && v.mo && window.TISALenh && TISALenh.dangCoMucTieu(v.mo.sid)) TISALenh.tamDungVi(v.mo.sid); } catch (e) {}
    return fetch(G + "lam", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: v.id, op: v.dung }) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, loi: t("dchay.mat_mang") }; })
      .then(function (j) {
        if (!j.ok) { delete tat[v.id]; loi[v.id] = j.loi || t("dchay.loi"); }
        ve(); som(700);
      });
  }
  function hoiLai(k, lam) {      // bấm lần một: đổi chữ để hỏi lại; bấm lần hai trong 4 giây: làm
    if (cho === k) { cho = ""; clearTimeout(henCho); lam(); return; }
    cho = k; ve();
    clearTimeout(henCho); henCho = setTimeout(function () { cho = ""; ve(); }, 4000);
  }

  /* ---------- mở đúng chỗ của việc ---------- */
  function vao(m) {
    dong();
    try {
      if (m.loai === "team") return TISAInbox.moMuc({ channel: "team:" + m.team, session_id: m.sid, brain_ui: m.nao });
      if (m.loai === "chat") return TISAInbox.moMuc({ channel: m.kenh || "", session_id: m.sid, brain_ui: m.nao });
      if (m.loai === "du_an") return TISADoiQuan.mo("ban-lam-viec/viec/" + encodeURIComponent(m.viec), "dq-du-an");
      var toi = function () { if (m.muc && window.TISAOpenTask) TISAOpenTask(m.muc); else Alpine.store("nav").go(m.url || "tasks"); };
      if (TISAInbox.doiBrain(m.nao)) setTimeout(toi, 900); else toi();
    } catch (e) { console.warn("[dang chay]", e); }
  }

  /* ---------- vẽ ---------- */
  function dong(tieuDiem) {
    if (!mo) return;
    mo = false; cho = ""; hop.hidden = true; nut.setAttribute("aria-expanded", "false");
    if (tieuDiem) nut.focus();
    ve();
  }
  function hang(v) {
    var phu = [v.loai, v.ai, v.mo && v.mo.ten !== v.ten ? v.mo.ten : ""].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(" · ");
    var td = v.tien_do && v.tien_do.tong ? t("dchay.phan", { x: v.tien_do.xong, n: v.tien_do.tong }) : "";
    return '<li class="dc-hang' + (tat[v.id] ? " tat" : "") + '" data-id="' + esc(v.id) + '"><div class="dc-chu"><b>' + esc(v.ten) + "</b><span>" + esc(phu) + "</span><span>" +
      esc([lau(v), td, v.o_dau].filter(Boolean).join(" · ")) + "</span>" + (v.de_y ? '<span class="dc-y">' + esc(v.de_y) + "</span>" : "") +
      (loi[v.id] ? '<span class="dc-loi" role="alert">' + esc(loi[v.id]) + "</span>" : "") + '</div><div class="dc-nut">' +
      (v.mo ? '<button type="button" data-dc="mo">' + esc(t("dchay.mo")) + "</button>" : "") +
      (v.dung ? '<button type="button" class="do" data-dc="tat"' + (tat[v.id] ? " disabled" : "") + ">" + esc(t(tat[v.id] ? "dchay.dang_tat" : cho === v.id ? "dchay.chac" : "dchay.tat")) + "</button>" : "") +
      "</div></li>";
  }
  function ve() {
    if (!nut) return;
    var chuong = document.getElementById("notificationTrigger");      // điện thoại dời chuông sang chỗ khác (mobile-chat.js): nút đi theo chuông
    if (chuong && nut.nextElementSibling !== chuong) chuong.parentNode.insertBefore(nut, chuong);
    var n = hien().length;
    nut.hidden = !n && !mo;
    nut.querySelector("b").textContent = n;
    nut.querySelector("span").textContent = t("dchay.nut");
    nut.title = t("dchay.nut_title", { n: n });
    nut.setAttribute("aria-label", nut.title);
    if (!mo) { veCu = ""; return; }
    var td = tatDuoc();
    var h = '<div class="dc-dau"><b id="dcTen">' + esc(ds.length ? t("dchay.ten", { n: ds.length }) : t("dchay.ten_0")) + "</b>" +
      (td.length > 1 ? '<button type="button" class="do" data-dc="het">' + esc(cho === "*" ? t("dchay.het_chac", { n: td.length }) : t("dchay.het")) + "</button>" : "") +
      '<button type="button" class="dc-x" data-dc="dong" aria-label="' + esc(t("common.close")) + '">&times;</button></div>' +
      (ds.length ? "<ul>" + ds.map(hang).join("") + "</ul>" : '<p class="dc-trong">' + esc(t("dchay.trong")) + "</p>") +
      '<button type="button" class="dc-chan" data-dc="gs">' + esc(t("dchay.giam_sat")) + "</button>";
    if (h === veCu) return;
    veCu = h;
    // Vẽ lại giữ chỗ đang cuộn và nút đang được chọn bằng bàn phím.
    var ul = hop.querySelector("ul"), cuon = ul ? ul.scrollTop : 0, a = document.activeElement, nho = a && hop.contains(a) ? [a.closest(".dc-hang") ? a.closest(".dc-hang").dataset.id : "", a.dataset.dc] : null;
    hop.innerHTML = h;
    if ((ul = hop.querySelector("ul"))) ul.scrollTop = cuon;
    if (nho) {
      var tim = [].filter.call(hop.querySelectorAll('[data-dc="' + nho[1] + '"]'), function (b) { var g = b.closest(".dc-hang"); return (g ? g.dataset.id : "") === nho[0]; })[0];
      (tim && !tim.disabled ? tim : hop).focus();
    }
  }
  function datCho() {
    var r = nut.getBoundingClientRect(), hep = innerWidth <= 720;
    hop.style.top = Math.round(r.bottom + 8) + "px";
    hop.style.right = hep ? "10px" : Math.max(10, Math.round(innerWidth - r.right)) + "px";
  }

  var KIEU = ".dc-mo{position:relative;height:34px;padding:0 12px;display:inline-flex;align-items:center;gap:7px;border:1px solid var(--accent-line);border-radius:10px;color:var(--text-hi);" +
    "background:var(--accent-wash-2);font-family:var(--font);font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}.dc-mo[hidden]{display:none}.dc-mo:hover,.dc-mo[aria-expanded=true]{border-color:var(--accent)}" +
    ".dc-mo i{width:8px;height:8px;border-radius:50%;background:var(--accent);flex:none}.dc-mo b{font-weight:700;font-variant-numeric:tabular-nums}" +
    ".dc-hop{position:fixed;z-index:170;width:min(420px,calc(100vw - 20px));max-height:min(70vh,560px);display:flex;flex-direction:column;background:var(--bg2);color:var(--text);border:1px solid var(--border);" +
    "border-radius:14px;box-shadow:var(--shadow-2);font-family:var(--font);overflow:hidden}.dc-hop[hidden]{display:none}.dc-hop:focus,.dc-hop:focus-visible{outline:none;box-shadow:var(--shadow-2)}" +
    ".dc-dau{display:flex;align-items:center;gap:8px;padding:12px 10px 10px 16px}.dc-dau>b{flex:1;font-size:15px}.dc-hop ul{list-style:none;margin:0;padding:0;overflow-y:auto;overscroll-behavior:contain}" +
    ".dc-hang{display:flex;gap:10px;align-items:flex-start;padding:11px 12px 11px 16px;border-top:1px solid var(--hairline)}.dc-hang.tat{opacity:.6}.dc-chu{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}" +
    ".dc-chu b{font-size:14px;font-weight:600;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.dc-chu span{font-size:12.5px;line-height:1.45;color:var(--text2);overflow-wrap:anywhere}" +
    ".dc-chu .dc-y{color:var(--accent-ink)}.dc-chu .dc-loi{color:var(--red)}.dc-nut{display:flex;gap:6px;flex:none}.dc-hop button{font-family:inherit;font-size:12.5px;font-weight:600;min-height:32px;padding:0 11px;border-radius:9px;" +
    "border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer;white-space:nowrap}.dc-hop button:hover{background:var(--surface-3)}.dc-hop button.do{color:var(--red);border-color:currentColor}.dc-hop button:disabled{cursor:default}" +
    ".dc-hop .dc-x{border:0;font-size:20px;font-weight:400;padding:0 9px;color:var(--text2)}.dc-hop .dc-chan{border:0;border-top:1px solid var(--hairline);border-radius:0;min-height:42px;color:var(--text2)}" +
    ".dc-trong{margin:0;padding:14px 16px 20px;font-size:14px;color:var(--text2);border-top:1px solid var(--hairline)}" +
    "@media(max-width:720px){.dc-mo{padding:0 10px}.dc-mo span{display:none}.dc-hop button{min-height:40px}.dc-hang{flex-wrap:wrap}.dc-chu{flex-basis:100%}.dc-nut{margin-left:auto}}" +
    "@media(prefers-reduced-motion:no-preference){.dc-mo i{animation:dcNhip 1.8s ease-in-out infinite}@keyframes dcNhip{50%{opacity:.35}}}";

  function dung() {
    var chuong = document.getElementById("notificationTrigger");
    if (!chuong || nut) return;
    var st = document.createElement("style"); st.textContent = KIEU; document.head.appendChild(st);
    nut = document.createElement("button");
    nut.type = "button"; nut.id = "dangChayBtn"; nut.className = "dc-mo"; nut.hidden = true;
    nut.setAttribute("aria-haspopup", "dialog"); nut.setAttribute("aria-expanded", "false"); nut.setAttribute("aria-controls", "dangChayHop");
    nut.innerHTML = '<i aria-hidden="true"></i><b></b><span></span>';
    hop = document.createElement("div");
    hop.id = "dangChayHop"; hop.className = "dc-hop"; hop.hidden = true; hop.tabIndex = -1;
    hop.setAttribute("role", "dialog"); hop.setAttribute("aria-labelledby", "dcTen");
    chuong.parentNode.insertBefore(nut, chuong);
    document.body.appendChild(hop);
    nut.onclick = function () {
      if (mo) { dong(); return; }
      mo = true; hop.hidden = false; nut.setAttribute("aria-expanded", "true"); ve(); datCho(); hop.focus(); som(0);
    };
    hop.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dc]"); if (!b) return;
      var op = b.dataset.dc, g = b.closest(".dc-hang"), v = g && ds.filter(function (x) { return x.id === g.dataset.id; })[0];
      if (op === "dong") return dong(true);
      if (op === "gs") { dong(); Alpine.store("nav").go("dq-giam-sat"); return; }
      if (op === "het") return hoiLai("*", function () { tatDuoc().reduce(function (p, x) { return p.then(function () { return tatMot(x); }); }, Promise.resolve()); });
      if (!v) return;
      if (op === "mo") return vao(v.mo);
      if (op === "tat") return hoiLai(v.id, function () { tatMot(v); });
    });
    // Ô vẽ lại sau mỗi lần bấm nên nút vừa bấm có thể đã rời trang: xét theo đường đi của cú bấm, không theo cây hiện tại.
    document.addEventListener("click", function (e) { var d = e.composedPath(); if (mo && d.indexOf(hop) < 0 && d.indexOf(nut) < 0) dong(); });
    document.addEventListener("keydown", function (e) { if (mo && e.key === "Escape") { e.stopPropagation(); dong(true); } }, true);
    addEventListener("resize", function () { if (mo) { ve(); datCho(); } });
    ["tisa:team-event", "tisa:chat-activity", "tisa:agent-jobs-changed"].forEach(function (n) { addEventListener(n, function () { som(900); }); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") som(200); });
    som(1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", dung); else dung();
  window.TISADangChay = { hoi: function () { som(0); } };
})();
