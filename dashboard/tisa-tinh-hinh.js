/* tisa-tinh-hinh.js - BẢNG VIỆC của cuộc gọi: mỗi việc giao bằng giọng là một thẻ có số (01/01/2027).

   Chủ: "khi nói chuyện anh giao việc 1-2-3 thì hiện lên các thẻ việc để biết đã giao các việc gì và đang làm việc nào, có nút tắt
   việc nếu không cần nữa, sắp xếp sao cho gọn gàng nhất, dễ hình dung và đẹp mắt".

   Một khuôn cho mọi đường gọi:
     - gọi bằng Claude và các bộ não nhanh: khung {"type":"viec_goi", session_id, viec:[...]} của máy chủ (server/tisa_viec_goi.py),
       app.js chuyển vào nhan(); nút bấm gửi lại qua chính WebSocket của khung chat (noi().gui);
     - gọi bằng ChatGPT Live, Gemini Live: sự kiện "tisa-live-jobs" của voice-live.js (server/tisa_tinh_hinh.py).
   Hai chỗ hiện, không bao giờ cùng lúc: thanh trên khung chat khi đang nhìn đúng hội thoại đó; còn đang ở trang khác thì cửa sổ cuộc
   gọi nổi (tisa-goi-noi.js) có nút "Việc" thả cùng các thẻ này xuống.

   Màu chỉ để báo trạng thái: vòng quay là đang làm, nét đứt là đang chờ, dấu tích là xong. Chỉ vẽ số liệu thật, không đoán phần trăm.
   Không dùng ký tự em dash. */
(function (root) {
  "use strict";
  var W = root, D = root.document;
  var GIU_THE = 120, GIU_THE_DT = 25, GIU_TAT = 15, GIU_SAU_GOI = 45;      // giây: thẻ xong (máy tính, điện thoại), thẻ vừa tắt, cả bảng sau khi cúp máy
  var so = {};            // hội thoại -> {viec: [...], luc: ms lúc nhận}
  var live = { viec: [], sid: "" };
  var noiVoi = {}, nghe = [], nhip = 0, moXong = false, bam = {}, dauVe = "";

  function t(k, p) { try { return W.t ? W.t(k, p) : k; } catch (e) { return k; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function goi(ten, a) { try { return noiVoi[ten] ? noiVoi[ten](a) : undefined; } catch (e) { return undefined; } }
  function dongHo(g) { g = Math.max(0, Math.floor(g)); var m = Math.floor(g / 60), s = g % 60; return m + ":" + (s < 10 ? "0" : "") + s; }

  /* ---------- luật thuần (thử bằng node) ---------- */
  // Các thẻ cần thấy và số việc đã xếp gọn. `qua` = số giây từ lúc nhận số liệu tới giờ.
  function chia(ds, qua, hep) {
    var the = [], gon = [], giu = hep ? GIU_THE_DT : GIU_THE;
    (ds || []).forEach(function (v) {
      var het = (v.da_het || 0) + qua, chay = v.tt === "lam" || v.tt === "cho";
      if (chay || (v.tt === "tat" ? het < GIU_TAT : het < giu)) the.push(v);
      else if (v.tt !== "tat") gon.push(v);
    });
    // Nhiều quá thì việc xong từ trước nhường chỗ cho việc đang làm.
    while (the.length > (hep ? 4 : 6)) {
      var i = the.findIndex(function (v) { return v.tt !== "lam" && v.tt !== "cho"; });
      if (i < 0) break;
      var x = the.splice(i, 1)[0];
      if (x.tt !== "tat") gon.push(x);
    }
    gon.sort(function (a, b) { return a.so - b.so; });
    return { the: the, gon: gon };
  }
  function dem(ds) {
    var k = { lam: 0, cho: 0, xong: 0, loi: 0 };
    (ds || []).forEach(function (v) { if (k[v.tt] != null) k[v.tt]++; });
    return k;
  }
  /* Kết quả việc nền, phần ĐỌC ra loa: đoạn đầu, tối đa ba câu. Bảng, danh sách, link để mắt đọc trong khung chat. */
  function loiDoc(viec, chu, nhieu) {
    var v = viec || {};
    if (v.status === "cancelled") return "";
    var s = String(chu || "").replace(/\r/g, "").replace(/```[\s\S]*?(```|$)/g, "\n").replace(/<!--[\s\S]*?-->/g, "").trim();
    var doan = s.split(/\n\s*\n|\n(?=\s*(?:[-*+]\s|\d+[.)]\s|#|\||>))/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x && !/^(#|\||>|-{3,}|!\[)/.test(x); });
    var la = doan.find(function (x) { return !/^([-*+]\s|\d+[.)]\s)/.test(x) && x.length > 12; }) || doan[0] || "";
    la = la.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/[*_`#]+/g, "").replace(/\s+/g, " ").trim();
    var cau = la.match(/[^.!?…]+(?:[.!?…]+(?=\s|$)|$)|[^.!?…]+[.!?…]+\S*/g) || [la], ra = "", i = 0;
    for (; i < cau.length && i < 3 && (ra + cau[i]).length <= 460; i++) ra += cau[i];
    ra = (ra || la.slice(0, 440).replace(/\s\S*$/, "")).trim();
    if (ra && !/[.!?…:]$/.test(ra)) ra += ".";
    ra = ra.replace(/:$/, ".");
    var con = s.replace(/\s+/g, " ").length - ra.length > 60;
    var dau = nhieu && v.so ? t(v.status === "done" || !v.status ? "goiviec.noi_xong" : "goiviec.noi_loi", { so: v.so }) + " " : "";
    return (dau + ra + (con ? " " + t("goiviec.noi_chi_tiet") : "")).trim();
  }

  /* ---------- vẽ ---------- */
  var CSS = [
    ".tinh-hinh{flex:none;margin-top:0;margin-bottom:10px;font-size:14px;line-height:1.35}.tinh-hinh[hidden]{display:none}",
    ".bv{container-type:inline-size;--bv-vien:var(--border,rgba(120,130,170,.28));--bv-nen:var(--panel-solid,var(--surface-1,#fff));--bv-chu2:var(--text2,#55505f);--bv-chu3:var(--text3,#6e6878);--bv-chay:var(--accent2,#4a6bf0);--bv-xong:var(--green,#15803d);--bv-loi:var(--red,#d11f1f);--bv-nhat:var(--surface-2,rgba(23,47,114,.06));display:grid;gap:8px}",
    ".bv-dau{display:flex;align-items:center;gap:8px;min-height:28px;padding:0 2px;color:var(--bv-chu2)}.bv-dau b{color:var(--text,inherit);font-weight:700}",
    ".bv-dau span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bv button{font-size:13px;line-height:1;font-weight:600;font-family:inherit;color:var(--bv-chu2);background:none;border:0;border-radius:999px;cursor:pointer;min-height:32px;padding:0 11px;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;transition:background .15s,color .15s,border-color .15s}",
    ".bv button svg{width:13px;height:13px;flex:none}.bv-the button,.bv-dau button[data-op=tat_het]{border:1px solid var(--bv-vien);background:var(--bv-nhat);color:var(--text,inherit)}",
    ".bv button:hover{background:var(--bv-nhat);color:var(--text,inherit)}.bv button[data-op^=tat]:hover{color:var(--bv-loi);border-color:currentColor}.bv button:focus-visible{outline:2px solid var(--bv-chay);outline-offset:1px}.bv button:disabled{opacity:.5;cursor:default}",
    ".bv-ds{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));margin:0;padding:0;list-style:none}",
    "@container (min-width:640px){.bv-ds[data-n='2'],.bv-ds[data-n='4']{grid-template-columns:1fr 1fr}}",
    ".bv-the{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:0 10px;min-height:60px;box-sizing:border-box;padding:7px 9px 7px 10px;border:1px solid var(--bv-vien);border-radius:14px;background:var(--bv-nen);transition:opacity .25s,border-color .25s}",
    ".bv-the[data-tt=lam]{border-color:color-mix(in srgb,var(--bv-chay) 55%,transparent)}.bv-the[data-tt=tat]{opacity:.6}.bv-the[data-tt=cho]{border-style:dashed}",
    ".bv-so{position:relative;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:15px;font-weight:750;font-variant-numeric:tabular-nums;color:var(--text,inherit);background:var(--bv-nhat)}",
    ".bv-the[data-tt=lam] .bv-so::before{content:'';position:absolute;inset:-2px;border-radius:50%;border:2.5px solid var(--bv-chay);border-right-color:transparent;animation:bvQuay 1.1s linear infinite}@keyframes bvQuay{to{transform:rotate(1turn)}}",
    ".bv-dau-tt{position:absolute;right:-4px;bottom:-3px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;color:#fff;background:var(--bv-xong);box-shadow:0 0 0 2px var(--bv-nen)}.bv-the[data-tt=loi] .bv-dau-tt{background:var(--bv-loi)}.bv-dau-tt svg{width:11px;height:11px}",
    ".bv-chu{min-width:0;display:grid;gap:3px}",
    ".bv-ten{font-weight:650;color:var(--text,inherit);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bv-the[data-tt=tat] .bv-ten{text-decoration:line-through;font-weight:500}",
    ".bv-tt{display:flex;gap:6px;min-width:0;font-size:13px;color:var(--bv-chu3)}.bv-tt span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bv-tt em{flex:none;font-style:normal;font-variant-numeric:tabular-nums}",
    ".bv-the[data-tt=loi] .bv-tt span{color:var(--bv-loi)}",
    ".bv-gon{justify-self:start}.bv-gon svg{width:14px;height:14px;vertical-align:-2px;margin-right:5px}",
    // điện thoại: dòng thấp, chữ một hàng; vùng chạm của nút vẫn đủ 44px nhờ ::after
    "@media (max-width:700px){.bv{gap:4px}.bv-ds{grid-template-columns:1fr;gap:5px}.bv-the{grid-template-columns:30px minmax(0,1fr) auto;min-height:48px;padding:4px 7px 4px 8px;border-radius:12px}.bv-so{width:30px;height:30px;font-size:14px}.bv-chu{gap:1px}.bv-ten{-webkit-line-clamp:1}.bv-tt{font-size:12.5px}.bv button{position:relative}.bv button::after{content:'';position:absolute;inset:-6px -4px}.tinh-hinh{max-height:40vh;overflow:auto;margin-bottom:6px}}",
    /* trong cửa sổ cuộc gọi nổi: nền xanh đậm */
    ".gn-bang.gn-viec-bang{left:8px;right:8px;width:auto;max-height:min(60vh,460px);overflow:auto;cursor:default}",
    ".gn-viec-bang .bv{--bv-vien:rgba(255,255,255,.22);--bv-nen:#1a2f6e;--bv-chu2:#dbe4ff;--bv-chu3:#c9d6ff;--bv-chay:#8fb2ff;--bv-xong:#16a34a;--bv-loi:#dc2626;--bv-nhat:rgba(255,255,255,.14);--text:#fff}.gn-viec-bang .bv-the[data-tt=loi] .bv-tt span{color:#ffc2b8}",
    "@media (prefers-reduced-motion:reduce){.bv-the[data-tt=lam] .bv-so::before{animation:none}}",
  ].join("");
  var TICH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var CAT = TICH + '<path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var HINH = { xong: TICH + '<path d="M20 6 9 17l-5-5"/></svg>', loi: TICH + '<path d="M12 6v7"/><path d="M12 18h.01"/></svg>' };

  function dong2(v, giay) {
    if (bam[v.id] && v.tt !== "tat" && v.tt !== "xong") return [t("goiviec.dang_tat"), ""];
    if (v.tt === "cho") return [t(v.doi_chuot ? "goiviec.cho_chuot" : "goiviec.cho"), ""];
    if (v.tt === "lam") return [v.buoc || v.nhan || t("goiviec.lam"), dongHo(giay)];
    if (v.tt === "xong") return [t("goiviec.xong"), v.giay ? dongHo(v.giay) : ""];
    if (v.tt === "loi") return [t("goiviec.loi"), ""];
    return [t("goiviec.da_tat"), ""];
  }
  function nutCua(v, chinh) {
    if (v.tt === "lam" || v.tt === "cho") return '<button type="button" data-op="tat"' + (bam[v.id] ? " disabled" : "") + ' aria-label="' + esc(t("goiviec.tat_mo_ta", { so: v.so, ten: v.ten })) + '">' + CAT + esc(t("goiviec.tat")) + "</button>";
    if (chinh && v.tt === "xong") return '<button type="button" data-op="xem" aria-label="' + esc(t("goiviec.xem_mo_ta", { so: v.so, ten: v.ten })) + '">' + esc(t("goiviec.xem")) + "</button>";
    if (v.lam_lai) return '<button type="button" data-op="lam_lai">' + esc(t("goiviec.lam_lai")) + "</button>";
    return "";
  }
  function theHtml(v, qua, chinh) {
    var d = dong2(v, (v.giay || 0) + (v.tt === "lam" ? qua : 0));
    return '<li class="bv-the" data-id="' + esc(v.id) + '" data-tt="' + esc(v.tt) + '">' +
      '<span class="bv-so">' + esc(v.so) + (HINH[v.tt] ? '<span class="bv-dau-tt">' + HINH[v.tt] + "</span>" : "") + "</span>" +
      '<span class="bv-chu"><span class="bv-ten" title="' + esc(v.day_du || v.ten) + '">' + esc(v.ten) + "</span>" +
      '<span class="bv-tt"><span>' + esc(d[0]) + "</span>" + (d[1] ? "<em>" + d[1] + "</em>" : "") + "</span></span>" + nutCua(v, chinh) + "</li>";
  }
  function tomTat(k) {
    var r = [];
    ["lam", "cho", "xong", "loi"].forEach(function (x) { if (k[x]) r.push(t("goiviec.dem_" + x, { n: k[x] })); });
    return r.join(" · ");
  }
  function hep() { return !!(W.matchMedia && W.matchMedia("(max-width:700px)").matches); }
  function bangHtml(ds, qua, chinh) {
    var c = chia(ds, qua, hep()), k = dem(ds), chay = k.lam + k.cho;
    var the = moXong ? c.gon.concat(c.the).sort(function (a, b) { return a.so - b.so; }) : c.the;
    return '<div class="bv"><div class="bv-dau"><span><b>' + esc(t("goiviec.tieu_de")) + "</b> " + esc(tomTat(k)) + "</span>" +
      (chay > 1 ? '<button type="button" data-op="tat_het">' + esc(t("goiviec.tat_het")) + "</button>" : "") +
      (c.gon.length ? '<button type="button" data-op="gon" aria-expanded="' + moXong + '">' + esc(t(moXong ? "goiviec.thu" : "goiviec.xem_xong", { n: c.gon.length })) + "</button>" : "") + "</div>" +
      (the.length ? '<ul class="bv-ds" data-n="' + the.length + '">' + the.map(function (v) { return theHtml(v, qua, chinh); }).join("") + "</ul>" : "") + "</div>";
  }

  /* ---------- việc của một hội thoại ---------- */
  function cua(sid) {
    if (live.viec.length && live.sid === sid) return { viec: live.viec, luc: live.luc, live: true };
    return so[sid] || null;
  }
  function qua(b) { return Math.max(0, (Date.now() - b.luc) / 1000); }
  // Còn đáng hiện không: có việc chưa xong, hoặc đang trong cuộc gọi đó, hoặc vừa xong chưa lâu.
  function conHien(sid) {
    var b = cua(sid); if (!b || !b.viec.length) return null;
    var q = qua(b), k = dem(b.viec);
    if (k.lam || k.cho) return b;
    if (goi("dangGoi") === sid) return chia(b.viec, q, hep()).the.length + k.xong + k.loi ? b : null;
    return b.viec.some(function (v) { return (v.da_het || 0) + q < (v.tt === "tat" ? GIU_TAT : GIU_SAU_GOI); }) ? b : null;
  }
  function lam(op, id, sid, b) {
    if (op === "gon") { moXong = !moXong; ve(true); return; }
    if (op === "xem") { xemKetQua(b && b.viec.find(function (v) { return v.id === id; })); return; }
    if (b && b.live) {
      (op === "tat_het" ? b.viec : b.viec.filter(function (v) { return String(v.id) === id; })).forEach(function (v) {
        if (v.tt === "lam" && W.TISAVoiceLive && W.TISAVoiceLive.huyViec && W.TISAVoiceLive.huyViec(v.maLive)) bam[v.id] = Date.now();
      });
    } else if (goi("gui", { action: "viec_goi", op: op, id: id, session_id: sid }) !== false) {
      if (op === "tat") bam[id] = Date.now();
      if (op === "tat_het") b.viec.forEach(function (v) { if (v.tt === "lam" || v.tt === "cho") bam[v.id] = Date.now(); });
    }
    ve(true);
  }
  // Cuộn tới thẻ kết quả của việc đó trong khung chat (chat-viec.js ghi "2. Tên việc").
  function xemKetQua(v) {
    if (!v) return;
    var ds = D.querySelectorAll("#chatArea .viec-head .viec-ten"), dau = v.so + ". ", i = ds.length - 1;
    for (; i >= 0; i--) if (ds[i].textContent.indexOf(dau) === 0 && (ds[i].title === v.ten || v.ten.indexOf(ds[i].title) === 0)) break;
    var m = i >= 0 && (ds[i].closest(".msg") || ds[i]);
    if (!m) return;
    m.scrollIntoView({ block: "start", behavior: "smooth" });
    if (m.animate) m.animate([{ outline: "2px solid transparent" }, { outline: "2px solid currentColor", outlineOffset: "3px", offset: 0.3 }, { outline: "2px solid transparent" }], { duration: 1600 });
  }
  // Vẽ vào một ô. Chỉ dựng lại khi có gì đổi thật; đồng hồ thì sửa tại chỗ để nút đang bấm không bị thay giữa chừng.
  function veVao(o, sid) {
    var b = conHien(sid), h = b ? bangHtml(b.viec, qua(b), o.id === "tinhHinhBar") : "";
    var khung = h.replace(/<em>\d+:\d\d<\/em>/g, "<em></em>");
    if (o._khung !== khung) {
      var giu = D.activeElement && o.contains(D.activeElement) ? [D.activeElement.dataset.op, (D.activeElement.closest("li") || { dataset: {} }).dataset.id] : null;
      o._khung = khung; o.innerHTML = h;
      if (giu) { var x = [].find.call(o.querySelectorAll("button"), function (n) { return n.dataset.op === giu[0] && (n.closest("li") || { dataset: {} }).dataset.id === giu[1]; }); if (x) x.focus({ preventScroll: true }); }
    } else if (b) {
      var q = qua(b);
      b.viec.forEach(function (v) { if (v.tt !== "lam") return; var e = o.querySelector('li[data-id="' + v.id + '"] em'); if (e) e.textContent = dongHo((v.giay || 0) + q); });
    }
    if (!o._nghe) {
      o._nghe = true;
      o.addEventListener("click", function (e) {
        var n = e.target.closest("button[data-op]"); if (!n || n.disabled) return;
        e.stopPropagation();
        var li = n.closest("li"); lam(n.dataset.op, li ? li.dataset.id : "", o._sid, cua(o._sid));
      });
    }
    o._sid = sid;
    return !!b;
  }
  function css() {
    if (D.getElementById("tinhHinhCss")) return;
    var s = D.createElement("style"); s.id = "tinhHinhCss"; s.textContent = CSS; D.head.appendChild(s);
  }
  function thanh() {
    var o = D.getElementById("tinhHinhBar");
    if (!o) {
      var a = D.getElementById("chatArea"); if (!a || !a.parentNode) return null;
      o = D.createElement("div"); o.id = "tinhHinhBar"; o.hidden = true; a.parentNode.insertBefore(o, a);
    }
    o.className = "tinh-hinh"; o.setAttribute("role", "region"); o.setAttribute("aria-label", t("goiviec.tieu_de"));
    return o;
  }
  function ve(ngay) {
    if (!D) return;
    css();
    var sid = goi("sid") || "", o = thanh(), co = o ? veVao(o, sid) : false;
    if (o && o.hidden === co) o.hidden = !co;
    Object.keys(bam).forEach(function (k) { if (Date.now() - bam[k] > 20000) delete bam[k]; });
    nghe.forEach(function (f) { try { f(!!ngay); } catch (e) {} });
    var chay = Object.keys(so).some(function (s) { return conHien(s); }) || !!live.viec.length;
    if (chay && !nhip) nhip = W.setInterval(ve, 1000);
    if (!chay && nhip) { W.clearInterval(nhip); nhip = 0; }
  }

  /* ---------- số liệu tới ---------- */
  function nhan(d) {
    var sid = String((d && d.session_id) || ""), ds = Array.isArray(d && d.viec) ? d.viec : [];
    if (!sid) return;
    if (!ds.length && !so[sid]) return;
    so[sid] = { viec: ds, luc: Date.now() };
    ds.forEach(function (v) { if (v.tt !== "lam" && v.tt !== "cho") delete bam[v.id]; });
    ve(true);
  }
  // Cuộc gọi Live (ChatGPT, Gemini): máy chủ báo việc đang chạy và việc vừa kết thúc, ở đây giữ thành thẻ như nhau.
  function nhanLive(d) {
    d = d || {};
    if (d.reset) { live = { viec: [], sid: "" }; ve(true); return; }
    var sid = goi("dangGoi") || goi("sid") || "";
    if (live.sid !== sid) live = { viec: [], sid: sid };
    var nay = Date.now(), q = live.luc ? (nay - live.luc) / 1000 : 0;
    var moi = (Array.isArray(d.jobs) ? d.jobs : []).map(function (j) {
      return { id: "lv" + j.id, maLive: j.id, so: j.id, ten: j.ten || "", tt: "lam", giay: j.giay || 0, buoc: j.gan_nhat || "", nhan: j.nhan || "", canh: j.canh_bao || "" };
    });
    live.viec.forEach(function (v) {
      if (moi.some(function (m) { return m.id === v.id; })) return;
      var x = (d.xong || []).find(function (y) { return "lv" + y.id === v.id; });
      if (v.tt === "lam") { if (x) moi.push(Object.assign({}, v, { tt: /^Đã dừng: /.test(x.ten || "") ? "tat" : x.loi ? "loi" : "xong", giay: Math.round(v.giay + q), da_het: 0 })); }
      else moi.push(Object.assign({}, v, { da_het: (v.da_het || 0) + q }));
    });
    moi.sort(function (a, b) { return a.so - b.so; });
    live.viec = moi.filter(function (v) { return !v.da_het || v.da_het < 1800; }); live.luc = nay;
    ve(true);
  }

  var api = {
    noi: function (v) { noiVoi = v || {}; ve(true); },
    nhan: nhan, onJobs: nhanLive, clock: dongHo, ve: ve, chia: chia, dem: dem, loiDoc: loiDoc,
    // Hỏi máy chủ bảng việc của hội thoại vừa mở (mở lại trang, nối lại mạng, đổi cộng sự).
    hoi: function (sid) { if (sid) goi("gui", { action: "viec_goi", op: "ds", session_id: sid }); ve(true); },
    nhieu: function (sid) { var b = cua(sid); return !!b && b.viec.filter(function (v) { return v.tt !== "tat"; }).length > 1; },
    // Cho cửa sổ cuộc gọi nổi: số việc chưa xong, và vẽ các thẻ vào ô của nó.
    so: function (sid) { var b = conHien(sid); if (!b) return null; var k = dem(b.viec); return { chay: k.lam + k.cho, tong: k.lam + k.cho + k.xong + k.loi }; },
    veVao: function (o, sid) { css(); return veVao(o, sid); },
    khiDoi: function (f) { nghe.push(f); },
  };
  root.TISATinhHinh = root.TISABangViec = api;
  if (D) W.addEventListener("tisa-live-jobs", function (e) { nhanLive(e.detail); });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
