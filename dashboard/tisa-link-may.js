/* Link riêng của từng máy và link nhân viên (V5.26, server/tisa_link_may.py): khung Tạo link dùng chung cho trang Nhiều máy và trang Tài khoản nhân viên.
 * TISALink.lay() lấy tình trạng, TISALink.ve(hop, L, tai) vẽ khung vào `hop`, TISALink.o(link, tt) vẽ một dòng link có nút Chép. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.TISALink) return;
  var GOC = "/tisa-nhieu-may/api/link";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  async function goi(duong, body) {
    var o = { credentials: "same-origin", cache: "no-store" };
    if (body) { o.method = "POST"; o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    var r = await fetch(GOC + duong, o), j = {};
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || j.ok === false) throw new Error(j.loi || j.error || "Lỗi " + r.status);
    return j;
  }
  var CSS = ".lk{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:7px;min-width:0}.lk-ten{font-weight:700;font-size:14.5px;color:var(--chu);text-decoration:none;overflow-wrap:anywhere}" +
    "a.lk-ten:hover{text-decoration:underline}.lk-nut{border:1px solid var(--vien);background:var(--the);color:var(--chu);border-radius:8px;padding:4px 10px;font-family:inherit;font-size:12.5px;font-weight:650;line-height:1.4;cursor:pointer}" +
    ".lk-nut:hover{border-color:var(--nhan)}.lk-tt{font-size:12.5px;color:var(--mo)}.lk-tt.sai{color:#b91c1c}:root.toi .lk-tt.sai{color:#fca5a5}" +
    ".lk-khung{padding:16px 18px;border-radius:14px;border:1px solid color-mix(in srgb,var(--nhan) 40%,var(--vien));background:color-mix(in srgb,var(--nhan) 7%,var(--the))}" +
    ".lk-khung b.lk-dau{display:block;font-size:15.5px}.lk-khung p{margin:5px 0 0}.lk-hang{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
    ".lk-thanh{height:8px;border-radius:6px;background:var(--nen2);overflow:hidden;margin-top:12px}.lk-thanh i{display:block;height:100%;background:var(--nhan);transition:width .3s}" +
    ".lk-ma{padding:6px 12px;border-radius:9px;background:var(--nen2);font:800 18px/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px}.lk-loi{color:#b91c1c;font-weight:600}:root.toi .lk-loi{color:#fca5a5}";
  function kieu() { if (!D.getElementById("lk-css")) { var s = D.createElement("style"); s.id = "lk-css"; s.textContent = CSS; D.head.appendChild(s); } }

  function chep(chu, nut) {
    function xong() { if (!nut) return; var cu = nut.getAttribute("data-cu") || nut.textContent; nut.setAttribute("data-cu", cu); nut.textContent = "Đã chép"; setTimeout(function () { nut.textContent = cu; }, 1800); }
    function tay() { var t = D.createElement("textarea"); t.value = chu; D.body.appendChild(t); t.select(); try { D.execCommand("copy"); } catch (e) {} t.remove(); xong(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(chu).then(xong, tay); else tay();
  }
  D.addEventListener("click", function (e) {
    var n = e.target.closest && e.target.closest("[data-lk-chep]");
    if (n) { e.preventDefault(); chep(n.getAttribute("data-lk-chep"), n); }
  });
  var TT = { cho: "đang mở, vào được sau một hai phút", sai: "đang vào nhầm máy, bấm Tạo lại", tat: "máy đang tắt" };
  /* Một dòng link: bấm chữ để mở (mo: đường mở, mặc định chính link), nút Chép, tình trạng khi chưa vào được. */
  function o(link, tt, mo) {
    if (!link) return "";
    kieu();
    return '<div class="lk"><a class="lk-ten" target="_blank" rel="noopener" href="' + esc(mo || link) + '">' + esc(link.replace(/^https?:\/\//, "").replace(/\/$/, "")) + '</a>' +
      '<button type="button" class="lk-nut" data-lk-chep="' + esc(link) + '">Chép link</button>' + (TT[tt] ? '<span class="lk-tt ' + esc(tt) + '">' + TT[tt] + "</span>" : "") + "</div>";
  }

  /* Khung Tạo link: chỉ hiện khi còn thiếu link, đang làm, hoặc vừa lỗi. Trả true khi khung đang hiện. */
  function ve(hop, L, tai) {
    kieu();
    var v = L.viec || {}, nv = L.nv || {}, thieu = L.bat && L.may.length > 1 ? L.may.filter(function (m) { return !m.link; }) : [], sai = L.may.some(function (m) { return m.tt === "sai"; }), h = "";
    var lamDuoc = L.bat || L.co_cert;
    if (v.dang_chay) {
      h = '<b class="lk-dau">Đang tạo link</b><p>' + esc(v.chu) + '</p><div class="lk-thanh"><i style="width:' + (v.phan_tram || 0) + '%"></i></div><div class="lk-hang">';
      if (v.gd === "chon") h += v.mien.map(function (m) { return '<button type="button" class="nut nho" data-lk-chon="' + esc(m) + '">Dùng ' + esc(m) + "</button>"; }).join("") + '<button type="button" class="nut phu nho" data-lk-chon="">Dùng link miễn phí của Cloudflare</button>';
      if (v.link) h += '<a class="nut nho" target="_blank" rel="noopener" href="' + esc(v.link) + '">Mở trang Cloudflare</a>';
      if (v.ma) h += '<span class="lk-ma">' + esc(v.ma) + "</span>";
      h += '<button type="button" class="nut phu nho" data-lk="huy">Dừng</button></div>';
    } else if (lamDuoc && (thieu.length || !nv.rieng || sai || v.gd === "loi")) {
      var nhieu = L.bat && L.may.length > 1, vd = L.co_cert ? "" : " Lần đầu Cloudflare hỏi cho phép, bấm Allow là xong.";
      h = '<b class="lk-dau">' + (thieu.length || sai ? "Mỗi máy một link riêng" : "Link riêng cho nhân viên") + "</b><p>" +
        (thieu.length || sai ? "Mở hai link ở hai thẻ trình duyệt là điều khiển hai máy cùng lúc, không phải đổi qua đổi lại. Tạo luôn link gọn cho nhân viên." :
          "Một địa chỉ ngắn chỉ dành cho nhân viên, mở ra là trang đăng nhập của họ. Địa chỉ này không đổi.") + vd + "</p>" +
        (v.gd === "loi" ? '<p class="lk-loi">' + esc(v.loi) + "</p>" : "") +
        '<div class="lk-hang"><button type="button" class="nut" data-lk="tao">' + (v.gd === "loi" ? "Thử lại" : sai ? "Tạo lại" : nhieu && thieu.length ? "Tạo link cho từng máy" : "Tạo link nhân viên") + "</button></div>";
    }
    if (v.gd === "xong" && (v.con || []).length) h += '<div class="lk-khung" style="margin-top:' + (h ? 12 : 0) + 'px">' + v.con.map(function (c) { return "<p>" + esc(c) + "</p>"; }).join("") + "</div>";
    if (hop.getAttribute("data-lk-cu") !== h) {
      hop.setAttribute("data-lk-cu", h);
      hop.innerHTML = h && h.indexOf('<div class="lk-khung"') !== 0 ? '<div class="lk-khung">' + h + "</div>" : h;
    }
    hop.onclick = async function (e) {
      var n = e.target.closest("[data-lk],[data-lk-chon]"); if (!n) return;
      var viec = n.getAttribute("data-lk"); n.disabled = true;
      try {
        if (viec === "tao") await goi("/tao", {});
        else if (viec === "huy") await goi("/huy", {});
        else await goi("/chon", { mien: n.getAttribute("data-lk-chon") });
      } catch (x) { hop.setAttribute("data-lk-cu", ""); hop.innerHTML = '<div class="lk-khung"><p class="lk-loi">' + esc(x.message) + "</p></div>"; setTimeout(tai, 6000); return; }
      n.disabled = false; tai();
    };
    return !!h;
  }
  /* Có link chưa vào được, hoặc đang tạo: trang nên hỏi dày hơn. */
  function dangCho(L) { return !!L && (!!(L.viec || {}).dang_chay || (L.nv || {}).tt === "cho" || L.may.some(function (m) { return m.tt === "cho"; })); }
  W.TISALink = { lay: function () { return goi(""); }, goi: goi, ve: ve, o: o, dangCho: dangCho, chep: chep };
})();
