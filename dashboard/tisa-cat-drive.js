/* Cất dữ liệu của VPS vào Google Drive bằng một chạm và lấy về khi cần, làm được trên điện thoại (V6.38, 01/01/2027). Máy chủ: server/tisa_cat_drive.py.
   TISACatDrive.gan(khung, {gon}) vẽ thẻ vào `khung`. iPhone, iPad: bảng Chia sẻ của máy rồi chọn Google Drive. Android, máy tính: nút "Lưu vào Drive" của chính Google,
   tệp đi thẳng từ trình duyệt của người dùng vào Drive của họ nên TISA Agent không cần khoá hay quyền Google nào. Mã của Google chỉ tải khi gói đã sẵn sàng. */
(function () {
  "use strict";
  var W = window, N = navigator, A = "/tisa-sao-luu/api/", UA = N.userAgent || "";
  var IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && N.maxTouchPoints > 1), DT = IOS || /Android/i.test(UA);
  var TRONG_APP = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\//i.test(UA);
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dl(b) { b = +b || 0; return b >= 1e9 ? (b / 1e9).toFixed(1).replace(".", ",") + " GB" : b >= 1e6 ? Math.round(b / 1e6) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB"; }
  function luc(t) { var d = new Date(t * 1000), g = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); return d.toDateString() === new Date().toDateString() ? g + " hôm nay" : g + " ngày " + d.getDate() + "/" + (d.getMonth() + 1); }
  function api(u, body) {
    var o = { credentials: "same-origin", cache: "no-store" };
    if (body !== undefined) { o.method = "POST"; o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch(A + u, o).then(function (r) { return r.json(); }).catch(function () { return { ok: false, mat: true, error: "Không nối được TISA Agent. Xem lại mạng rồi thử lại." }; });
  }
  var CSS = ".tcd h2{margin:0 0 4px}.tcd p{margin:6px 0}.tcd .mo{color:var(--mo)}.tcd .nho{font-size:13px}.tcd .hg{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}" +
    ".tcd button,.tcd a.n{font:inherit;font-weight:600;min-height:46px;padding:10px 18px;border-radius:12px;border:1px solid var(--vien);background:transparent;color:var(--chu);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}" +
    ".tcd button.c{background:#1a56db;border-color:#1a56db;color:#fff}.tcd button:disabled{opacity:.55;cursor:default}.tcd button:focus-visible,.tcd a:focus-visible,.tcd summary:focus-visible{outline:3px solid #f0a53a;outline-offset:2px}" +
    ".tcd .b{margin-top:14px;padding:14px 16px;border:1px solid var(--vien);border-radius:12px}.tcd .b.sai{border-color:#d92d20}.tcd .b.dat{border-color:#0e9f6e}.tcd .ch{height:6px;border-radius:6px;background:rgba(127,127,127,.25);overflow:hidden;margin-top:10px}.tcd .ch i{display:block;height:100%;background:#1a56db;transition:width .3s}" +
    ".tcd label.k{display:flex;gap:10px;align-items:flex-start;margin-top:12px;cursor:pointer}.tcd label.k input{width:20px;height:20px;margin:2px 0 0;flex:none}.tcd ol{margin:8px 0 0;padding-left:22px}.tcd li{margin:4px 0}.tcd details{margin-top:14px}.tcd summary{cursor:pointer;font-weight:600;min-height:32px}.tcd .gg{min-height:40px;display:flex;align-items:center}.tcd hr{border:0;border-top:1px solid var(--vien);margin:20px 0}" +
    "@media(max-width:720px){.tcd .hg button,.tcd .hg a.n{flex:1 1 100%}}";

  function gan(el) {
    if (!document.getElementById("tcdCss")) { var s = document.createElement("style"); s.id = "tcdCss"; s.textContent = CSS; document.head.appendChild(s); }
    el.classList.add("tcd");
    var S = { d: null, u: null, kem: false, blob: null, blobMa: "", tai: 0, taiLoi: "", bao: null, ve: null, hen: 0, gg: "", mat: 0, cach: false }, songSot = true;

    function lay() {
      return api("cat-tay").then(function (r) {
        if (!r.ok) { if (S.choLai && r.mat) S.mat++; if (!S.d) S.loi = r.error; return ve(); }
        if (S.choLai && !r.cho_khoi_dong && !(r.viec || {}).loai && (r.khoi_phuc.luc || 0) > S.choLai) { S.choLai = 0; S.ve = null; S.bao = { k: "dat", t: "<b>Đã lấy dữ liệu về xong.</b> " + (r.khoi_phuc.so_tep || 0).toLocaleString("vi-VN") + " tệp từ bản lưu " + esc(ngay(r.khoi_phuc.luc_sao_luu)) + "." + (r.noi_lai.length ? " Cần nối lại: " + esc(r.noi_lai.slice(0, 8).join(", ")) + (r.noi_lai.length > 8 ? " và " + (r.noi_lai.length - 8) + " kết nối nữa" : "") + "." : "") + " Claude, ChatGPT và các kết nối có đăng nhập thì đăng nhập lại một lần." }; }
        else if (S.choLai && !(r.viec || {}).loai && r.loi) { S.choLai = 0; S.bao = { k: "sai", t: esc(r.loi) }; }
        S.d = r; S.loi = "";
        if (r.goi.ma && IOS && S.blobMa !== r.goi.ma && !S.dangTai) taiSan(r.goi);
        ve();
      });
    }
    function vong() { clearTimeout(S.hen); if (!songSot) return; var nhanh = S.choLai || ((S.d || {}).viec || {}).loai; S.hen = setTimeout(function () { if (!el.isConnected) { songSot = false; return; } if (document.hidden) return vong(); (nhanh || (S.d || {}).goi && S.d.goi.ma && !S.d.da_tai ? lay() : Promise.resolve()).then(vong); }, nhanh ? 1500 : 5000); }
    function ngay(s) { var m = /^(\d+)-(\d+)-(\d+) (\d+:\d+)/.exec(s || ""); return m ? m[4] + " ngày " + (+m[3]) + "/" + (+m[2]) + "/" + m[1] : s || ""; }
    function duong(g) { return A + "cat-tay/tep?m=" + g.ma; }

    /* iPhone chỉ cho mở bảng Chia sẻ ngay trong cú chạm, nên phải tải sẵn tệp vào trang trước. */
    function taiSan(g) {
      if (g.nang > 300 * 1048576) { S.blobMa = g.ma; S.taiLoi = "nang"; return; }
      S.dangTai = true; S.blob = null; S.tai = 0; S.taiLoi = ""; S.blobMa = g.ma;
      fetch(duong(g), { credentials: "same-origin" }).then(function (r) {
        if (!r.ok || !r.body) throw 0; var rd = r.body.getReader(), ph = [], co = 0;
        return (function doc() { return rd.read().then(function (x) { if (x.done) return ph; ph.push(x.value); co += x.value.length; var pt = Math.round(co / g.nang * 100); if (pt !== S.tai) { S.tai = pt; ve(); } return doc(); }); })();
      }).then(function (ph) {
        var f = new File(ph, g.ten, { type: "application/zip" }); S.dangTai = false;
        if (f.size !== g.nang) throw 0;
        if (!N.canShare || !N.canShare({ files: [f] })) { S.taiLoi = "khong"; return ve(); }
        S.blob = f; ve();
      }).catch(function () { S.dangTai = false; S.taiLoi = "mang"; ve(); });
    }
    function chiaSe() {
      var f = S.blob; if (!f) return;
      N.share({ files: [f] }).then(function () { S.da = true; ve(); }, function (e) { if (e && e.name !== "AbortError") { S.taiLoi = "khong"; ve(); } });
    }
    /* Nút của chính Google (developers.google.com/workspace/drive/api/guides/savetodrive). */
    function nutGoogle(g) {
      var o = el.querySelector(".gg"); if (!o || o.dataset.ma === g.ma) return; o.dataset.ma = g.ma;
      function render() { o.textContent = ""; var d = document.createElement("div"); o.appendChild(d); try { W.gapi.savetodrive.render(d, { src: duong(g), filename: g.ten, sitename: "TISA Agent" }); S.gg = "co"; } catch (e) { hong(); } setTimeout(function () { if (o.isConnected && !o.querySelector("iframe,[role=button],button")) hong(); }, 9000); }
      function hong() { S.gg = "hong"; S.cach = true; ve(); }
      if (S.gg === "hong") return; if (W.gapi && W.gapi.savetodrive) return render();
      W.___gcfg = { lang: "vi", parsetags: "explicit" };
      var s = document.createElement("script"); s.src = "https://apis.google.com/js/platform.js"; s.async = true;
      s.onload = function () { if (W.gapi && W.gapi.savetodrive) render(); else if (W.gapi && W.gapi.load) W.gapi.load("savetodrive", render); else hong(); }; s.onerror = hong; document.head.appendChild(s);
    }

    function veCat() {
      var d = S.d, g = d.goi || {}, v = d.viec || {}, h = '<h2>Cất dữ liệu vào Google Drive</h2><p class="mo">' +
        (d.cat_luc ? "Lần cất gần nhất: <b>" + luc(d.cat_luc) + "</b>. Nên cất lại mỗi tuần." : "Cất một bản để VPS có hỏng vẫn lấy lại được" + (DT ? ", làm ngay trên điện thoại này." : ".")) + "</p>";
      if (TRONG_APP) h += '<div class="b"><b>Đang mở trong Zalo hoặc Facebook.</b> Bấm dấu ba chấm ở góc, chọn mở bằng ' + (IOS ? "Safari" : "Chrome") + " rồi làm tiếp, vì ở đây không lưu tệp được.</div>";
      if (v.loai === "cat_tay") return h + '<div class="b" role="status"><b>Đang gom dữ liệu</b><p class="mo nho">' + esc(v.buoc) + '</p><div class="ch"><i style="width:' + (v.pt || 0) + '%"></i></div></div>';
      if (d.loi && !g.ma && !S.choLai) h += '<div class="b sai" role="alert">' + esc(d.loi) + "</div>";
      if (!g.ma) {
        var u = S.u;
        h += (u && u.nang_them > 1e6 ? '<label class="k"><input type="checkbox" data-c="kem"' + (S.kem ? " checked" : "") + "><span>Kèm cả ảnh, video đã làm (thêm " + dl(u.nang_them) + ')<br><span class="mo nho">Không chọn thì gói nhẹ, cất nhanh. Bộ não, khách hàng, lịch sử chat luôn có.</span></span></label>' : "") +
          '<div class="hg"><button type="button" class="c" data-c="goi">' + (d.cat_luc ? "Cất bản mới" : "Cất dữ liệu vào Google Drive") + "</button></div>";
        return h;
      }
      h += '<div class="b"><b>Gói dữ liệu đã sẵn sàng</b><p class="mo nho">' + esc(g.ten) + ", " + dl(g.nang) + ", " + (g.so_tep || 0).toLocaleString("vi-VN") + " tệp." +
        (!g.kem_nang && g.de_lai && g.de_lai.nang > 1e6 ? " Chưa kèm " + g.de_lai.so_tep.toLocaleString("vi-VN") + " ảnh, video nặng (" + dl(g.de_lai.nang) + ")." : "") + '</p><p class="mo nho">Trong gói có thông tin khách hàng, chỉ để trong Drive của mình, không gửi cho ai.</p>';
      var share = IOS && !S.taiLoi;
      if (share) h += S.blob ? '<div class="hg"><button type="button" class="c" data-c="chia">Lưu vào Google Drive</button></div><p class="mo nho">Bảng chia sẻ hiện ra, chọn biểu tượng <b>Drive</b> rồi bấm <b>Lưu</b>. Chưa có ứng dụng Google Drive thì cài từ App Store, miễn phí.</p>'
        : '<p class="nho" style="margin-top:12px" role="status">Đang chuẩn bị tệp trên điện thoại, ' + S.tai + '%</p><div class="ch"><i style="width:' + S.tai + '%"></i></div>';
      else if (S.gg !== "hong") h += '<p style="margin-top:12px">Bấm nút <b>Lưu</b> của Google ngay dưới đây. Lần đầu Google hỏi đăng nhập Gmail.</p><div class="gg">Đang mở nút của Google...</div>';
      h += '<details data-c="cach"' + (S.cach || S.taiLoi || S.gg === "hong" ? " open" : "") + "><summary>" + (share || S.gg !== "hong" ? "Không bấm được? Cách khác" : "Cất bằng ứng dụng Google Drive") + '</summary><ol class="nho"><li>Bấm <b>Tải tệp về máy</b>.</li><li>Mở Google Drive, bấm dấu <b>+</b>, chọn <b>Tải lên</b>.</li><li>Chọn tệp <b>' + esc(g.ten) + '</b>.</li></ol><div class="hg"><a class="n" href="' + esc(duong(g)) + '" download="' + esc(g.ten) + '">Tải tệp về máy</a><a class="n" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener">Mở Google Drive</a></div></details></div>';
      h += '<div class="b"><b>Đã thấy tệp trong Google Drive chưa?</b><p class="mo nho">Thấy rồi thì bấm để em ghi ngày và dọn gói tạm trên VPS.</p><div class="hg"><button type="button"' + (S.da || d.da_tai === g.ma ? ' class="c"' : "") + ' data-c="xong">Đã cất xong</button><button type="button" data-c="lai">Đóng gói lại</button></div></div>';
      return h;
    }
    function veVe() {
      var h = '<hr><h2>Lấy dữ liệu từ Google Drive về</h2><p class="mo">Dùng khi thuê VPS mới hoặc VPS bị mất dữ liệu.</p>', x = S.ve;
      if (S.choLai) return h + '<div class="b" role="status"><b>Đang đặt dữ liệu vào chỗ</b><p class="mo nho">' + (S.mat || (S.d || {}).cho_khoi_dong ? "TISA Agent đang khởi động lại, khoảng một phút. Trang này tự báo khi xong, đừng đóng." : esc((((S.d || {}).viec) || {}).buoc || "Đang kiểm tra")) + "</p></div>";
      if (x && x.b === "len") return h + '<div class="b" role="status"><b>Đang đưa tệp lên VPS, ' + x.pt + '%</b><p class="mo nho">' + (x.cho ? "Mạng chập chờn, đang tự nối lại." : "Giữ trang này mở tới khi xong.") + '</p><div class="ch"><i style="width:' + x.pt + '%"></i></div><div class="hg"><button type="button" data-c="thoi">Thôi</button></div></div>';
      if (x && x.b === "xem") return h + '<div class="b" role="status">Đang kiểm tra bản lưu...</div>';
      if (x && x.b === "hoi") return h + '<div class="b"><b>Bản lưu lúc ' + esc(ngay(x.r.luc)) + "</b><p>" + (x.r.so_tep || 0).toLocaleString("vi-VN") + " tệp, " + dl(x.r.nang) + "." + (x.r.canh_bao && x.r.canh_bao.length ? " Lưu ý: " + esc(x.r.canh_bao.join("; ")) + "." : "") + '</p><p class="mo nho">Tệp trùng tên trên VPS này sẽ được thay bằng bản trong gói. Mật khẩu đăng nhập và địa chỉ của VPS giữ nguyên. Xong TISA Agent tự khởi động lại.</p><div class="hg"><button type="button" class="c" data-c="ve-that">Lấy về VPS này</button><button type="button" data-c="thoi">Thôi</button></div></div>';
      return h + '<p class="mo nho">' + (IOS ? "Bấm nút, chọn <b>Chọn tệp</b>, rồi <b>Duyệt</b>, vào <b>Drive</b> và chọn tệp có tên TISA-BOT." : DT ? "Bấm nút, mở mục <b>Drive</b> ở danh sách bên trái và chọn tệp có tên TISA-BOT." : "Tải tệp TISA-BOT từ Google Drive về máy rồi bấm nút để chọn.") + '</p><div class="hg"><button type="button" data-c="chon">Chọn tệp đã cất</button><input type="file" accept=".zip,application/zip,application/x-zip-compressed,application/octet-stream" multiple hidden></div>';
    }
    function ve() {
      if (!S.d) { el.innerHTML = '<p class="mo">' + esc(S.loi || "Đang xem dữ liệu...") + "</p>"; return; }
      var h = (S.bao ? '<div class="b ' + S.bao.k + '" role="' + (S.bao.k === "sai" ? "alert" : "status") + '" style="margin:0 0 16px">' + S.bao.t + "</div>" : "") + veCat() + veVe();
      if (h === S.html) return; S.html = h;
      var gg = el.querySelector(".gg"), ma = (S.d.goi || {}).ma, tt = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.c : "";
      el.innerHTML = h;
      var moi = el.querySelector(".gg"); if (moi && gg && gg.dataset.ma === ma && ma) moi.replaceWith(gg); else if (moi) nutGoogle(S.d.goi);       // giữ nguyên nút Google đã vẽ
      if (tt) { var n = el.querySelector('[data-c="' + tt + '"]'); if (n) n.focus({ preventScroll: true }); }
    }

    function gui(files) {
      var ds = [].slice.call(files || []); if (!ds.length) return;
      var tong = ds.reduce(function (a, f) { return a + f.size; }, 0), luot = {}; S.bao = null; S.luot = luot; S.ve = { b: "len", pt: 0 }; ve();
      function loi(t) { if (S.luot !== luot) return; S.ve = null; S.bao = { k: "sai", t: esc(t) }; ve(); }
      api("nhan/mo", { tep: ds.map(function (f) { return { ten: f.name, nang: f.size }; }) }).then(function (r) {
        if (!r.ok) return loi(r.error); var ma = r.ma, xong = 0;
        function khuc(i, tu, hong) {
          if (S.luot !== luot) return;
          if (i >= ds.length) { S.ve = { b: "xem" }; ve(); return api("nhan/xem", { ma: ma }).then(function (k) { if (S.luot !== luot) return; if (!k.ok) return loi(k.error); S.ve = { b: "hoi", ma: ma, r: k }; ve(); }); }
          var f = ds[i], c = f.slice(tu, tu + r.khuc);
          fetch(A + "nhan/khuc?ma=" + ma + "&tep=" + i + "&tu=" + tu, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/octet-stream" }, body: c })
            .then(function (x) { return x.json().then(function (j) { if (x.status >= 500) throw 0; return j; }); })
            .then(function (k) { if (!k.ok) return loi(k.error); S.ve = { b: "len", pt: Math.min(100, Math.round((xong + k.co) / tong * 100)) }; ve(); if (k.du) { xong += f.size; khuc(i + 1, 0, 0); } else khuc(i, k.co, 0); })
            .catch(function () { if (hong >= 20) return loi("Mạng đứt lâu quá nên chưa đưa tệp lên được. Xem lại mạng rồi chọn tệp lần nữa."); if (S.luot !== luot) return; S.ve = { b: "len", pt: S.ve.pt || 0, cho: true }; ve(); setTimeout(function () { khuc(i, tu, hong + 1); }, Math.min(8000, 800 * (hong + 1))); });
        }
        khuc(0, 0, 0);
      });
    }

    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]"); if (!b || b.disabled) return; var c = b.dataset.c;
      if (c === "goi" || c === "lai") { b.disabled = true; S.bao = null; S.da = false; S.blob = null; S.blobMa = ""; S.taiLoi = ""; S.cach = false; if (S.gg === "hong") S.gg = ""; api("cat-tay/goi", { kem_nang: c === "lai" ? !!S.d.goi.kem_nang : S.kem }).then(function (r) { if (!r.ok) S.bao = { k: "sai", t: esc(r.error) }; S.html = ""; lay().then(vong); }); }
      else if (c === "chia") chiaSe();
      else if (c === "xong") { b.disabled = true; api("cat-tay/xong", {}).then(function (r) { S.blob = null; S.blobMa = ""; S.da = false; S.bao = r.ok ? { k: "dat", t: "<b>Đã ghi nhận.</b> Một tuần nữa em nhắc cất bản mới." } : { k: "sai", t: esc(r.error) }; lay(); }); }
      else if (c === "chon") el.querySelector("input[type=file]").click();
      else if (c === "thoi") { S.luot = null; S.ve = null; ve(); }
      else if (c === "ve-that") { b.disabled = true; var t = Date.now() / 1000 - 5; api("nhan/dung", { ma: S.ve.ma }).then(function (r) { if (!r.ok) { S.ve = null; S.bao = { k: "sai", t: esc(r.error) }; return ve(); } S.ve = null; S.mat = 0; S.choLai = t; ve(); vong(); }); }
    });
    el.addEventListener("change", function (e) { if (e.target.type === "file") { var f = e.target.files; gui(f); } else if (e.target.dataset.c === "kem") S.kem = e.target.checked; });
    el.addEventListener("toggle", function (e) { if (e.target.dataset && e.target.dataset.c === "cach") S.cach = e.target.open; }, true);
    lay().then(vong); api("cat-tay/uoc").then(function (r) { if (r.ok) { S.u = r; ve(); } });
    return { nap: lay };
  }
  W.TISACatDrive = { gan: gan };
})();
