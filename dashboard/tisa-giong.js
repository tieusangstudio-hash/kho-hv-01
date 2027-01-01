/* tisa-giong.js - MỖI CỘNG SỰ MỘT GIỌNG (31/12/2026).

   Chủ: "khi nói chuyện thì có hai lựa chọn: cố định một giọng do người dùng chọn, hoặc tự thay đổi theo từng cộng sự; máy nhìn tên để
   biết nam hay nữ rồi chia giọng." Máy chủ (server/tisa_giong_viet.py) lo việc chia và đọc; tệp này là phần nhìn thấy:
     - khối trong Cài đặt, Giọng nói: hai lựa chọn, tình trạng bộ giọng, danh sách cộng sự để đổi từng người và nghe thử;
     - bảng nhỏ mở từ cửa sổ cuộc gọi (tisa-goi-noi.js): cũng hai lựa chọn đó, và giọng của người đang nói chuyện. */
(function (root) {
  "use strict";
  var W = root, D = root.document, nho = null, loa = null, hen = 0;
  function t(k, p) { return W.t ? W.t(k, p) : k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function bo_nao() { try { return W.currentBrainPath() || "brain"; } catch (e) { return "brain"; } }
  function hoi(u, d) {
    var o = d ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) } : { cache: "no-store" };
    return W.fetch(u, o).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || t("giong.fail")); if (d && /^\/settings\//.test(u)) { try { W.TISAVoiceMode.voice.quenSan(); } catch (e) {} } return j; }); });
  }
  // Bảng chung {kieu, chinh, bo, giong}. Máy chủ bản cũ hay người không có quyền: null, chỗ gọi vẽ như trước.
  function tai(moi) {
    if (nho && !moi) return Promise.resolve(nho);
    return hoi("/tts/giong-viet").then(function (d) { nho = d; return d; }).catch(function () { return null; });
  }
  function mien(m) { return t(m === "Bắc" ? "giong.north" : m === "Trung" ? "giong.central" : "giong.south"); }
  function mot(g, dau, chon) { return '<option value="' + dau + g.id + '"' + (dau + g.id === chon ? " selected" : "") + ">" + esc(g.ten + " · " + mien(g.mien)) + "</option>"; }
  function nhom(dau, chon) {
    return [["f", "giong.group_f"], ["m", "giong.group_m"]].map(function (x) {
      return '<optgroup label="' + esc(t(x[1])) + '">' + (nho ? nho.giong : []).filter(function (g) { return g.gioi === x[0]; })
        .map(function (g) { return mot(g, dau, chon); }).join("") + "</optgroup>";
    }).join("");
  }
  function tenGiong(id) { var g = (nho ? nho.giong : []).find(function (x) { return x.id === id; }); return g ? g.ten : ""; }

  function dungNghe() {
    if (!loa) return;
    try { loa.a.pause(); } catch (e) {}
    loa.b.classList.remove("dang"); loa.b.textContent = "▶"; loa = null;
  }
  function nghe(id, ten, b) {
    var lai = loa && loa.b === b;
    dungNghe();
    if (lai) return;
    var a = new Audio("/tts?voice=viet:" + encodeURIComponent(id) + "&en=0&text=" + encodeURIComponent(t("giong.sample", { name: ten })));
    loa = { a: a, b: b };
    b.classList.add("dang"); b.textContent = "■";
    var xong = function () { if (loa && loa.a === a) dungNghe(); };
    a.onended = xong; a.onerror = xong;
    a.play().catch(xong);
  }

  var CSS = [
    ".gk{display:grid;gap:12px;margin:4px 0 16px}.gk [hidden]{display:none!important}",
    ".gk-hai{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}",
    ".gk-the{position:relative;display:grid;gap:4px;align-content:start;padding:13px 14px 13px 44px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg2);cursor:pointer}",
    ".gk-the:hover{border-color:var(--accent-line)}.gk-the:has(input:checked){border-color:var(--accent);background:var(--accent-wash)}",
    ".gk-the:has(input:focus-visible){outline:2px solid var(--accent);outline-offset:2px}",
    ".gk-the input{position:absolute;left:14px;top:15px;width:18px;height:18px;margin:0;accent-color:var(--accent)}",
    ".gk-the b{font-size:16px;line-height:1.35;color:var(--text)}.gk-the span{font-size:14.5px;line-height:1.45;color:var(--text2)}",
    ".gk-bo{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:15px;line-height:1.45;color:var(--text2)}",
    ".gk-bo .gk-chu{flex:1 1 220px}.gk-bo button,.gk-nut{font:600 14.5px/1 inherit;font-family:inherit;padding:0 14px;min-height:38px;border-radius:10px;border:1px solid var(--border);background:var(--bg2);color:var(--text);cursor:pointer}",
    ".gk-bo button:hover,.gk-nut:hover{border-color:var(--accent-line)}",
    ".gk-thanh{flex:1 0 100%;height:7px;border-radius:4px;background:var(--bg3);overflow:hidden}.gk-thanh i{display:block;height:100%;background:var(--accent);border-radius:4px;transition:width .5s}",
    ".gk-ds{border:1px solid var(--border);border-radius:12px;background:var(--bg2);overflow:hidden}",
    ".gk-dau{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--border)}",
    ".gk-dau b{flex:1 1 200px;font-size:16px;color:var(--text)}.gk-dau input{flex:0 1 210px;min-height:38px;margin:0;padding:0 12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font:15px inherit;font-family:inherit}",
    ".gk-cuon{max-height:392px;overflow:auto}",
    ".gk-ng{display:grid;grid-template-columns:36px minmax(0,1fr) minmax(150px,230px) 42px;gap:10px;align-items:center;padding:8px 14px;border-top:1px solid var(--border)}.gk-ng:first-child{border-top:0}",
    ".gk-ng .gk-anh{width:36px;height:36px}.gk-ten{display:grid;gap:2px;min-width:0}.gk-ten b{font-size:15.5px;font-weight:650;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".gk-ten small{font-size:13.5px;color:var(--text2)}",
    ".gk-ng select{width:100%;min-width:0;min-height:40px;margin:0;font-size:15px}",
    ".gk-nghe{width:42px;height:40px;padding:0;border-radius:10px;border:1px solid var(--border);background:var(--bg3);color:var(--text);font-size:14px;cursor:pointer}.gk-nghe:hover{border-color:var(--accent-line)}.gk-nghe.dang{background:var(--accent-solid);color:#fff}",
    ".gk-loi{font-size:15px;color:var(--red,#dc2626)}.gk-loi:empty{display:none}",
    "@media (max-width:560px){.gk-ng{grid-template-columns:36px minmax(0,1fr) 42px}.gk-ng select{grid-column:1/-1;grid-row:2}.gk-dau input{flex:1 1 100%}}",
  ].join("");
  function kieuChu() {
    if (D.getElementById("giongCss")) return;
    var s = D.createElement("style"); s.id = "giongCss"; s.textContent = CSS; D.head.appendChild(s);
  }

  /* ---------- tình trạng bộ giọng ---------- */
  function boHtml(b) {
    var nut = function (viec, k) { return '<button type="button" data-viec="' + viec + '">' + esc(t(k)) + "</button>"; };
    var chu = function (k, p) { return '<div class="gk-chu">' + esc(t(k, p)) + "</div>"; };
    if (b.ma === "san_sang") return chu("giong.pack_ready", { n: nho.giong.length }) + nut("go", "giong.pack_remove");
    if (b.ma === "dang_tai") return chu("giong.pack_loading", { p: b.phan_tram }) + '<div class="gk-thanh"><i style="width:' + Math.max(2, b.phan_tram) + '%"></i></div>';
    if (b.ma === "chua_tai") return chu("giong.pack_soon", { size: b.dung_luong }) + nut("tai", "giong.pack_now");
    if (b.ma === "da_go") return chu("giong.pack_removed", { size: b.dung_luong }) + nut("tai", "giong.pack_now");
    if (b.ma === "cham") return chu("giong.pack_slow") + nut("do", "giong.pack_retest");
    if (b.ma === "khong_hop") return chu("giong.pack_cannot", { why: b.ly_do });
    return chu("giong.pack_error", { why: b.ly_do }) + nut("tai", "giong.pack_retry");
  }
  function veBo(khoi, ve_lai) {
    var o = khoi.querySelector(".gk-bo"), cu = nho.bo.ma;
    o.innerHTML = boHtml(nho.bo);
    o.querySelectorAll("button").forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.viec === "go" && !W.confirm(t("giong.pack_remove_ask"))) return;
        b.disabled = true;
        hoi("/settings/giong-viet/bo", { viec: b.dataset.viec }).then(function (d) { nho = d; ve_lai(); })
          .catch(function (e) { b.disabled = false; khoi.querySelector(".gk-loi").textContent = e.message; });
      };
    });
    clearTimeout(hen);
    if (cu === "dang_tai" || cu === "chua_tai") hen = setTimeout(function () {
      if (!khoi.isConnected || !khoi.offsetParent) return;
      tai(true).then(function (d) { if (d) { if (d.bo.ma !== cu) ve_lai(); else veBo(khoi, ve_lai); } });
    }, cu === "dang_tai" ? 2000 : 8000);
  }

  /* ---------- khối trong Cài đặt ---------- */
  function luuKieu(kieu) { return hoi("/settings/giong-viet/luu", { kieu: kieu }).then(function (d) { nho = d; return d; }); }
  function chonOKieu(ten) {
    return [["cong_su", "giong.each", "giong.each_sub"], ["co_dinh", "giong.one", "giong.one_sub"]].map(function (x) {
      return '<label class="gk-the"><input type="radio" name="' + ten + '" value="' + x[0] + '"' + (nho.kieu === x[0] ? " checked" : "") + "><b>"
        + esc(t(x[1])) + "</b><span>" + esc(t(x[2])) + "</span></label>";
    }).join("");
  }
  function ve(khoi, ve_lai) {
    if (!khoi) return;
    if (!nho) { khoi.innerHTML = ""; return; }
    kieuChu(); dungNghe();
    khoi.innerHTML = '<div class="gk"><div class="gk-hai" role="radiogroup" aria-label="' + esc(t("giong.title")) + '">' + chonOKieu("gkKieu")
      + '</div><div class="gk-bo" role="status"></div><div class="gk-loi" role="alert"></div><div class="gk-ds" hidden></div></div>';
    var loi = khoi.querySelector(".gk-loi");
    khoi.querySelectorAll('input[name="gkKieu"]').forEach(function (r) {
      r.onchange = function () { luuKieu(r.value).then(ve_lai).catch(function (e) { loi.textContent = e.message; }); };
    });
    veBo(khoi, ve_lai);
    if (nho.kieu === "cong_su") veDs(khoi.querySelector(".gk-ds"), loi);
  }
  function veDs(o, loi) {
    hoi("/tts/giong-viet/cong-su?brain=" + encodeURIComponent(bo_nao())).then(function (d) {
      if (!d.ds.length) return;
      o.hidden = false;
      o.innerHTML = '<div class="gk-dau"><b>' + esc(t("giong.list", { n: d.ds.length })) + "</b>"
        + (d.ds.length > 8 ? '<input type="search" placeholder="' + esc(t("giong.find")) + '" aria-label="' + esc(t("giong.find")) + '">' : "") + '</div><div class="gk-cuon"></div>';
      var c = o.querySelector(".gk-cuon");
      d.ds.sort(function (a, b) { return a.ten.localeCompare(b.ten, "vi"); }).forEach(function (a) {
        var h = D.createElement("div"); h.className = "gk-ng"; h.dataset.ten = khongDau(a.ten);
        h.innerHTML = '<span class="gk-anh"></span><span class="gk-ten"><b></b><small></small></span><select class="js-input"></select><button type="button" class="gk-nghe">▶</button>';
        try { h.querySelector(".gk-anh").innerHTML = W.TISAAvatar ? W.TISAAvatar.html({ slug: a.slug, name: a.ten, avatar: a.avatar }, 36, "idle") : ""; } catch (e) {}
        h.querySelector("b").textContent = a.ten; h.querySelector("b").title = a.ten;
        var s = h.querySelector("select"), n = h.querySelector(".gk-nghe");
        s.setAttribute("aria-label", t("giong.of", { name: a.ten })); n.title = t("giong.try", { name: a.ten }); n.setAttribute("aria-label", n.title);
        var dien = function () {
          h.querySelector("small").textContent = t(a.gioi === "f" ? "giong.f" : "giong.m") + (a.tay ? " · " + t("giong.by_hand") : "");
          s.innerHTML = '<option value="">' + esc(a.tay ? t("giong.auto") : t("giong.auto_is", { voice: tenGiong(a.giong) })) + "</option>" + nhom("", a.tay ? a.giong : "-");
          s.value = a.tay ? a.giong : "";
        };
        dien();
        s.onchange = function () {
          loi.textContent = "";
          hoi("/settings/giong-viet/cong-su", { brain: bo_nao(), slug: a.slug, giong: s.value })
            .then(function (k) { a.giong = k.giong; a.gioi = k.gioi; a.tay = k.tay; dien(); if (a.tay) nghe(a.giong, a.ten, n); })
            .catch(function (e) { loi.textContent = e.message; dien(); });
        };
        n.onclick = function () { nghe(a.giong, a.ten, n); };
        c.appendChild(h);
      });
      var tim = o.querySelector("input");
      if (tim) tim.oninput = function () {
        var k = khongDau(tim.value.trim());
        c.querySelectorAll(".gk-ng").forEach(function (h) { h.hidden = !!k && h.dataset.ten.indexOf(k) < 0; });
      };
    }).catch(function (e) { loi.textContent = e.message; });
  }
  function khongDau(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase(); }

  /* ---------- bảng nhỏ trong cửa sổ cuộc gọi ---------- */
  // x: {sid, brain, ten: tên người đang nói chuyện, live: đang gọi bằng ChatGPT hay Gemini (đổi từ cuộc gọi sau)}
  function bang(o, x) {
    o.innerHTML = "";
    return Promise.all([tai(true), hoi("/tts/giong-viet/cong-su?brain=" + encodeURIComponent(x.brain) + "&sid=" + encodeURIComponent(x.sid)).catch(function () { return {}; })]).then(function (r) {
      if (!nho || !r[0]) { o.textContent = t("giong.fail"); return; }
      var rieng = nho.kieu === "cong_su" && r[1].slug, dung = rieng ? r[1].giong : nho.chinh;
      o.innerHTML = [["cong_su", "giong.each"], ["co_dinh", "giong.one"]].map(function (k) {
        return '<label><input type="radio" name="gnKieu" value="' + k[0] + '"' + (nho.kieu === k[0] ? " checked" : "") + "><span>" + esc(t(k[1])) + "</span></label>";
      }).join("") + (x.live ? '<p>' + esc(t("giong.next_call")) + "</p>"
        : '<div class="gn-chon"><span>' + esc(rieng ? t("giong.of", { name: x.ten }) : t("giong.main")) + '</span><select>'
          + (dung ? "" : '<option value="" selected>' + esc(t("giong.in_settings")) + "</option>") + nhom("", dung) + "</select></div>"
          + (nho.bo.ma === "san_sang" ? "" : '<p>' + esc(t(nho.bo.ma === "dang_tai" ? "giong.pack_loading" : "giong.pack_wait", { p: nho.bo.phan_tram })) + "</p>")) + '<p class="loi" role="alert"></p>';
      var loi = function (e) { o.querySelector(".loi").textContent = e.message; };
      o.querySelectorAll("input").forEach(function (i) { i.onchange = function () { luuKieu(i.value).then(function () { return bang(o, x); }).catch(loi); }; });
      var s = o.querySelector("select");
      if (s) s.onchange = function () {
        if (!s.value) return;
        (rieng ? hoi("/settings/giong-viet/cong-su", { brain: x.brain, slug: r[1].slug, giong: s.value }) : hoi("/settings/giong-viet/luu", { chinh: s.value })).catch(loi);
      };
    });
  }

  root.TISAGiong = { tai: tai, nhom: nhom, ve: ve, bang: bang };
})(typeof window !== "undefined" ? window : globalThis);
