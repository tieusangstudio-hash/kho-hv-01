/* tisa-goi-noi.js - CỬA SỔ CUỘC GỌI nổi (31/12/2026).

   Chủ: "bật nói chuyện với cộng sự Đại Quảng Cáo, rồi bấm qua cộng sự khác, qua khu vực khác thì mic vẫn đang bật. Người dùng quên
   mất, muốn tắt mà không biết tắt ở đâu." Thanh gọi (call-bar.js) nằm trong khung chat nên rời khung chat là mất dấu.

   Cửa sổ này hiện ở MỌI trang suốt cuộc gọi: đang nói chuyện với ai, đang nghe hay đang nói, đã gọi bao lâu, và các nút Tắt mic,
   Dừng nói, Cúp máy, Về khung chat. Chỗ mặc định là khoảng trống giữa thanh trên cùng nên không che nội dung; kéo đi đâu cũng được
   (máy nhớ chỗ), bấm đúp vào cửa sổ là về chỗ cũ. Trên máy tính nó thay luôn thanh gọi trong khung chat; trên điện thoại, đang ở đúng
   khung chat của cuộc gọi thì giữ thanh gọi cũ vì màn hình hẹp.

   Không tự giữ trạng thái cuộc gọi: call-bar.js báo qua cap(), app.js giao các việc cần làm qua noi(). */
(function (root) {
  "use strict";
  var W = root, D = root.document;
  var KHOA = "tisa.goiNoi", HEP = 700, CAO = 54;
  var TRANG_CHAT = ["home", "chat", "workspace", "coding"];
  var nhip = 0, dauCu = "";
  var viec = {}, tt = null, el = null, n = {}, nguoi = null, sidNguoi = null, luotTim = 0, vt = null, keo = null, henPhu = 0;

  var HINH = {   // Lucide (ISC), cùng bộ biểu tượng của bảng điều khiển
    mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
    micTat: '<path d="M12 19v3"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M16.95 16.95A7 7 0 0 1 5 12v-2"/><path d="M18.89 13.23A7 7 0 0 0 19 12v-2"/><path d="m2 2 20 20"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/>',
    viec: '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
    dung: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>',
    cup: '<path d="M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272"/><path d="M22 2 2 22"/><path d="M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473"/>',
    ve: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    giong: '<path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/>',
  };
  function hinh(ten) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HINH[ten] + "</svg>"; }
  function t(k, p) { return W.t ? W.t(k, p) : k; }

  var CSS = [
    ".goi-noi{position:fixed;left:0;top:0;z-index:2147483100;display:flex;align-items:center;gap:12px;height:54px;padding:0 8px 0 9px;border-radius:27px;max-width:calc(100vw - 16px);box-sizing:border-box;",
    "color:#fff;background:linear-gradient(100deg,#1d3a8a,#172f72 45%,#101f52);border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 34px -12px rgba(8,16,48,.6),0 2px 6px rgba(8,16,48,.22);font-family:inherit;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;animation:goiNoiVao .28s cubic-bezier(.2,.9,.3,1.15)}",
    ".goi-noi[hidden],.goi-noi [hidden]{display:none!important}.goi-noi.keo{cursor:grabbing;transition:none}",
    "@keyframes goiNoiVao{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}",
    ".goi-noi button{font:700 14px/1 inherit;font-family:inherit;color:inherit;cursor:pointer;border:0;margin:0}",
    ".goi-noi button:focus-visible{outline:2.5px solid #ffb48f;outline-offset:2px}",
    ".gn-ai{display:flex;align-items:center;gap:10px;min-width:0;padding:0 6px 0 0;background:none;text-align:left;border-radius:20px}",
    ".gn-anh{position:relative;flex:none;width:36px;height:36px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 2.5px var(--gn-mau,#22c55e)}",
    ".gn-anh .agent-avatar{border-radius:50%}",
    ".goi-noi[data-tt=speaking] .gn-anh::after,.goi-noi[data-tt=listening] .gn-anh::after{content:'';position:absolute;inset:-2.5px;border-radius:50%;border:2.5px solid var(--gn-mau);animation:goiNoiSong 1.7s ease-out infinite}",
    "@keyframes goiNoiSong{from{transform:scale(1);opacity:.75}to{transform:scale(1.42);opacity:0}}",
    ".gn-chu{display:grid;gap:3px;min-width:0}",
    ".gn-chu small{font-size:12.5px;font-weight:500;line-height:1.15;color:#c9d6ff;white-space:nowrap}",
    ".gn-ten{font-size:15.5px;font-weight:750;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}",
    ".gn-tt{display:grid;grid-template-columns:minmax(0,1fr);gap:3px;width:148px;box-sizing:border-box;padding-left:12px;border-left:1px solid rgba(255,255,255,.2)}",
    ".gn-tt span{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:650;line-height:1.15;white-space:nowrap}",
    ".gn-tt span b{font-weight:inherit;overflow:hidden;text-overflow:ellipsis;min-width:0}.gn-tt.cho{width:246px}",
    ".gn-tt i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--gn-mau)}",
    ".gn-gio em{font-style:normal}",
    ".gn-gio{font-size:12.5px;line-height:1.15;color:#c9d6ff;font-variant-numeric:tabular-nums;padding-left:16px}",
    ".goi-noi{--gn-mau:#4ade80}.goi-noi[data-tt=speaking]{--gn-mau:#ff8a5c}.goi-noi[data-tt=working],.goi-noi[data-tt=connecting],.goi-noi[data-tt=reconnecting],.goi-noi[data-tt=waiting_wake]{--gn-mau:#fbbf24}.goi-noi[data-tt=muted]{--gn-mau:#f87171}",
    ".gn-nut{display:flex;align-items:center;gap:6px;flex:none}",
    ".goi-noi .gn-b{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;padding:0 13px;border-radius:19px;background:rgba(255,255,255,.14);white-space:nowrap;transition:background .15s,opacity .15s}",
    ".goi-noi .gn-b:hover{background:rgba(255,255,255,.26)}.goi-noi .gn-b:disabled{opacity:.38;cursor:default;background:rgba(255,255,255,.1)}",
    ".goi-noi .gn-mic[aria-pressed=true]{background:#fff;color:#b91c1c}.goi-noi .gn-mic[aria-pressed=true]:hover{background:#ffe9e6}",
    ".goi-noi .gn-dung:not(:disabled){background:#c2410c}.goi-noi .gn-dung:not(:disabled):hover{background:#9a3412}",
    ".goi-noi .gn-cup{background:#dc2626}.goi-noi .gn-cup:hover{background:#b91c1c}",
    ".goi-noi .gn-ve{background:none;border:1px solid rgba(255,255,255,.38);height:34px;padding:0 11px 0 12px;font-size:13px}.goi-noi .gn-ve:hover{background:rgba(255,255,255,.16)}.gn-ve svg{width:15px;height:15px}",
    ".gn-phu{position:absolute;left:24px;right:24px;top:calc(100% + 7px);display:flex;justify-content:center;pointer-events:none}",
    ".gn-phu span{max-width:100%;padding:7px 14px;border-radius:14px;background:#101f52;color:#fff;border:1px solid rgba(255,255,255,.2);box-shadow:0 10px 24px -12px rgba(8,16,48,.7);font-size:14px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
    ".gn-phu.loi span{background:#7f1d1d}",
    /* bảng chọn giọng (tisa-giong.js): mỗi cộng sự một giọng, hoặc một giọng cho tất cả */
    ".goi-noi.vua .gn-giong,.goi-noi.nho .gn-giong{width:38px;padding:0}.goi-noi.vua .gn-giong span,.goi-noi.hep .gn-giong span{display:none}.goi-noi .gn-giong[aria-expanded=true]{background:#fff;color:#172f72}",
    ".gn-bang{position:absolute;right:8px;top:calc(100% + 9px);width:min(330px,calc(100vw - 32px));box-sizing:border-box;display:grid;gap:4px;padding:12px;border-radius:18px;background:#101f52;border:1px solid rgba(255,255,255,.24);box-shadow:0 18px 40px -14px rgba(4,8,30,.75);font-size:15px;line-height:1.4;cursor:default}",
    ".gn-bang.tren{top:auto;bottom:calc(100% + 9px)}",
    ".gn-bang label{display:flex;align-items:center;gap:11px;min-height:44px;padding:0 10px;border-radius:11px;font-weight:650;cursor:pointer}.gn-bang label:hover{background:rgba(255,255,255,.1)}",
    ".gn-bang input{width:18px;height:18px;margin:0;accent-color:#ff8a5c}.gn-bang p{margin:4px 10px;font-size:14px;color:#dbe4ff}.gn-bang p.loi{color:#ffc2b8}.gn-bang p:empty{display:none}",
    ".gn-chon{display:grid;gap:6px;padding:9px 10px 6px;border-top:1px solid rgba(255,255,255,.18);margin-top:4px}.gn-chon span{font-size:14px;color:#dbe4ff}",
    ".gn-bang select{width:100%;min-height:42px;margin:0;padding:0 10px;border-radius:10px;border:0;background:#fff;color:#14213d;font:600 15px inherit;font-family:inherit}",
    ".goi-noi.hep .gn-b.gn-giong{flex:0 0 46px}",
    ".goi-noi .gn-viec[aria-expanded=true]{background:#fff;color:#172f72}.goi-noi.hep .gn-b.gn-viec{flex:0 0 auto;padding:0 12px}",
    /* vừa, nhỏ: bỏ bớt chữ trên nút, luôn giữ chữ Cúp máy */
    ".goi-noi.vua .gn-dung span,.goi-noi.vua .gn-may{display:none}.goi-noi.vua{gap:9px}.goi-noi.vua .gn-b{padding:0 11px}.goi-noi.vua .gn-dung{width:38px;padding:0}.goi-noi.vua .gn-ten{max-width:150px}.goi-noi.vua .gn-tt{width:120px;padding-left:10px}.goi-noi.vua .gn-tt.cho{width:170px}.goi-noi.vua .gn-ve svg{display:none}",
    ".goi-noi.nho .gn-ve span,.goi-noi.nho .gn-mic span{display:none}.goi-noi.nho .gn-ve svg{display:block}.goi-noi.nho .gn-ve{width:34px;padding:0}.goi-noi.nho .gn-mic{width:38px;padding:0}.goi-noi.nho .gn-ten{max-width:130px}",
    /* hẹp (điện thoại, cửa sổ nhỏ): hai hàng */
    ".goi-noi.hep{flex-wrap:wrap;height:auto;gap:9px 10px;padding:10px;border-radius:20px;width:calc(100vw - 16px);max-width:440px}",
    ".goi-noi.hep .gn-ai{flex:1 1 0}.goi-noi.hep .gn-ten{max-width:none}.goi-noi.hep .gn-tt{width:auto;max-width:52vw;border:0;padding:0;justify-items:end}.goi-noi.hep .gn-gio{padding:0}.goi-noi.hep .gn-ve{flex:none;width:40px;height:40px;padding:0;justify-content:center}.goi-noi.hep .gn-ve span{display:none}",
    ".goi-noi.hep .gn-nut{flex:1 0 100%;gap:8px}.goi-noi.hep .gn-b:not(.gn-ve){flex:1 1 0;height:44px;border-radius:14px;padding:0 6px}.goi-noi.hep .gn-ve{order:1}.goi-noi.hep .gn-tt{order:0}.goi-noi.hep .gn-nut{order:2}",
    "body.goi-noi-hien #callBar{display:none!important}",
    "@media (prefers-reduced-motion:reduce){.goi-noi,.gn-anh::after{animation:none!important}}",
  ].join("");

  function nut(lop, bieuTuong, khiBam) {
    var b = D.createElement("button"); b.type = "button"; b.className = "gn-b " + lop;
    b.innerHTML = hinh(bieuTuong) + "<span></span>";
    b.addEventListener("click", function (e) { e.stopPropagation(); if (khiBam) khiBam(); });
    return b;
  }
  function dat(b, chu, moTa) { var s = b.querySelector("span"); if (s.textContent !== chu) s.textContent = chu; b.title = moTa || chu; b.setAttribute("aria-label", moTa || chu); }
  function goi(ten, a) { try { return viec[ten] ? viec[ten](a) : undefined; } catch (e) { return undefined; } }

  function dung() {
    if (el || !D || !D.body) return;
    var st = D.createElement("style"); st.id = "goiNoiCss"; st.textContent = CSS; D.head.appendChild(st);
    el = D.createElement("div"); el.className = "goi-noi"; el.id = "goiNoi"; el.hidden = true;
    el.setAttribute("role", "region");
    n.ai = D.createElement("button"); n.ai.type = "button"; n.ai.className = "gn-ai";
    n.ai.innerHTML = '<span class="gn-anh"></span><span class="gn-chu"><small></small><span class="gn-ten"></span></span>';
    n.anh = n.ai.querySelector(".gn-anh"); n.nhan = n.ai.querySelector("small"); n.ten = n.ai.querySelector(".gn-ten");
    n.ai.addEventListener("click", function () { if (!keo || !keo.da) ve(); });
    n.tt = D.createElement("div"); n.tt.className = "gn-tt"; n.tt.innerHTML = "<span><i></i><b></b></span><div class='gn-gio'><em></em><em class='gn-may'></em></div>";
    n.chu = n.tt.querySelector("b"); n.gio = n.tt.querySelector(".gn-gio");
    n.ve = nut("gn-ve", "ve", ve);
    n.nut = D.createElement("div"); n.nut.className = "gn-nut";
    n.mic = nut("gn-mic", "mic", function () { goi("tatMic", !(tt && tt.muted)); });
    n.dung = nut("gn-dung", "dung", function () { goi("dungNoi"); });
    n.cup = nut("gn-cup", "cup", function () { goi("cupMay"); });
    n.giong = nut("gn-giong", "giong", function () { moBang(!n.bang); });
    n.giong.hidden = true; if (W.TISAGiong) W.TISAGiong.tai().then(function (d) { n.giong.hidden = !d; datCho(); }); n.giong.setAttribute("aria-expanded", "false");
    n.viec = nut("gn-viec", "viec", function () { moViec(!n.bangViec); }); n.viec.hidden = true; n.viec.setAttribute("aria-expanded", "false");
    if (W.TISABangViec) W.TISABangViec.khiDoi(veViec);
    D.addEventListener("pointerdown", function (e) { if (n.bang && !n.bang.contains(e.target) && !n.giong.contains(e.target)) moBang(false); }, true);
    D.addEventListener("keydown", function (e) { if (n.bang && e.key === "Escape") { e.stopPropagation(); moBang(false); n.giong.focus(); } }, true);
    [n.viec, n.mic, n.dung, n.giong, n.cup].forEach(function (b) { n.nut.appendChild(b); });
    n.phu = D.createElement("div"); n.phu.className = "gn-phu"; n.phu.hidden = true; n.phu.innerHTML = "<span></span>";
    [n.ai, n.tt, n.ve, n.nut, n.phu].forEach(function (x) { el.appendChild(x); });
    D.body.appendChild(el);
    try { vt = JSON.parse(W.localStorage.getItem(KHOA) || "null"); } catch (e) { vt = null; }
    if (!vt || typeof vt.x !== "number" || typeof vt.y !== "number") vt = null;
    batKeo();
    W.addEventListener("resize", datCho);
  }

  /* ---------- bảng việc 1, 2, 3 (tisa-tinh-hinh.js) khi không nhìn thấy khung chat của cuộc gọi ---------- */
  function moViec(mo) {
    if (n.bangViec) { n.bangViec.remove(); n.bangViec = null; }
    n.viec.setAttribute("aria-expanded", mo ? "true" : "false");
    if (!mo) return;
    moBang(false); phu("");
    var o = n.bangViec = D.createElement("div");
    o.className = "gn-bang gn-viec-bang"; o.setAttribute("role", "region"); o.setAttribute("aria-label", t("goiviec.tieu_de"));
    W.TISABangViec.veVao(o, goi("sid") || "");
    el.appendChild(o);
    o.classList.toggle("tren", el.getBoundingClientRect().bottom + Math.min(460, o.offsetHeight) + 16 > W.innerHeight);
  }
  var viecCu = 0;
  function veViec() {
    if (!el || !W.TISABangViec) return;
    var sid = goi("sid") || "", k = !el.hidden && !oKhung() ? W.TISABangViec.so(sid) : null;
    if (!k) { if (n.bangViec) moViec(false); viecCu = 0; if (!n.viec.hidden) { n.viec.hidden = true; datCho(); } return; }
    var chu = t("goiviec.nut", { n: k.chay || k.tong });
    if (n.viec.hidden || n.viec.textContent !== chu) { n.viec.hidden = false; dat(n.viec, chu, t("goiviec.nut_mo_ta")); datCho(); }
    if (k.tong > viecCu && viecCu !== -1) moViec(true);        // vừa giao thêm việc: thả bảng xuống cho anh thấy đã nhận những gì
    viecCu = k.tong;
    if (n.bangViec) W.TISABangViec.veVao(n.bangViec, sid);
  }

  function moBang(mo) {
    if (mo && n.bangViec) moViec(false);
    if (n.bang) { n.bang.remove(); n.bang = null; }
    n.giong.setAttribute("aria-expanded", mo ? "true" : "false");
    if (!mo) return;
    var o = n.bang = D.createElement("div");
    o.className = "gn-bang"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", t("call.pop_voice_tip"));
    var live = false; try { live = W.TISAVoiceMode.get() === "live"; } catch (e) {}
    W.TISAGiong.bang(o, { sid: goi("sid") || "", brain: goi("brain") || "brain", ten: nguoi ? nguoi.name : "", live: live }).then(function () {
      if (n.bang !== o) return;
      el.appendChild(o);
      o.classList.toggle("tren", el.getBoundingClientRect().bottom + o.offsetHeight + 16 > W.innerHeight);
      var i = o.querySelector("input:checked"); if (i) i.focus({ preventScroll: true });
    });
  }

  /* ---------- cộng sự đang nói chuyện là ai ---------- */
  var MAC_DINH = { slug: "tisa-core", name: "TISA Agent", kenh: "" };
  function trongDanhSach(slug) {
    try { var ds = W.TISAWorkspace && W.TISAWorkspace.state().agents || []; return ds.find(function (a) { return a.slug === slug; }) || null; } catch (e) { return null; }
  }
  function lay(u) { return W.fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function timNguoi(sid) {
    var luot = ++luotTim; sidNguoi = sid;
    var datNguoi = function (x) { if (luot === luotTim) { nguoi = x; veNguoi(); datCho(); } };
    // Trang Cộng sự vừa mở hội thoại này thì đã biết là của ai: hiện tên ngay, khỏi chờ mạng.
    var slug = "", S = null;
    try { S = W.TISAWorkspace && W.TISAWorkspace.state(); slug = (S && S.sessionCuaPhien && S.sessionCuaPhien[sid]) || ""; } catch (e) {}
    var a = slug && trongDanhSach(slug);
    if (a) { datNguoi({ slug: a.slug, name: a.name, avatar: a.avatar, role: a.role, kenh: "agent:" + a.slug }); return; }
    datNguoi(MAC_DINH);
    if (!sid) return;
    lay("/sessions/" + encodeURIComponent(sid) + "/meta").then(function (m) {
      var k = /^(agent|workflow):(.+)$/.exec(String((m && m.channel) || ""));
      if (!k || luot !== luotTim) return null;
      if (k[1] === "workflow") {
        datNguoi({ slug: k[2], name: m.title || k[2], kenh: k[0] });
        return lay("/workflows?brain=" + encodeURIComponent(goi("brain") || "brain")).then(function (d) {
          var w = ((d && d.workflows) || []).find(function (x) { return x.slug === k[2]; });
          if (w && w.name) datNguoi({ slug: w.slug, name: w.name, kenh: k[0] });
        });
      }
      var co = trongDanhSach(k[2]);
      if (co) { datNguoi({ slug: co.slug, name: co.name, avatar: co.avatar, role: co.role, kenh: k[0] }); return null; }
      return lay("/agents?brain=" + encodeURIComponent(goi("brain") || "brain") + "&prompt=0&system=1").then(function (d) {
        var x = ((d && d.agents) || []).find(function (y) { return y.slug === k[2]; });
        datNguoi(x ? { slug: x.slug, name: x.name, avatar: x.avatar, role: x.role, kenh: k[0] } : { slug: k[2], name: k[2], kenh: k[0] });
      });
    });
  }
  function veNguoi() {
    if (!el || !nguoi) return;
    n.ten.textContent = nguoi.name || nguoi.slug;
    var h = "";
    try { h = W.TISAAvatar ? W.TISAAvatar.html(nguoi, 36, "idle") : ""; } catch (e) { h = ""; }
    if (h) n.anh.innerHTML = h; else n.anh.textContent = "";
    el.setAttribute("aria-label", t("call.pop_with") + " " + (nguoi.name || ""));
  }

  /* ---------- hiện, ẩn ---------- */
  function trangChat() { try { return !W.TISANav || TRANG_CHAT.indexOf(W.TISANav.active()) >= 0; } catch (e) { return true; } }
  // Đang nhìn đúng khung chat của cuộc gọi (đúng hội thoại VÀ trang đang mở có khung chat).
  function oKhung() {
    if (goi("trenManHinh") === false || !trangChat()) return false;
    // Gọi từ khung Trò chuyện rồi sang trang Cộng sự mà chưa chọn ai: chưa thấy khung chat của cuộc gọi.
    try { if (!(nguoi && nguoi.kenh) && W.TISANav.active() === "workspace" && W.TISAWorkspace && !W.TISAWorkspace.canSend()) return false; } catch (e) {}
    return true;
  }
  function ve() { if (!oKhung()) goi("veKhung", nguoi ? nguoi.kenh : ""); }
  var CHU = { connecting: "call.connecting", listening: "call.listening", speaking: "call.pop_speaking", working: "call.working_plain",
              waiting_wake: "call.pop_waiting", reconnecting: "call.reconnecting", muted: "call.muted" };

  function veTatCa() {
    if (!tt || !tt.visible) { clearInterval(nhip); nhip = 0; if (n.bang) moBang(false); if (el) el.hidden = true; if (D && D.body) D.body.classList.remove("goi-noi-hien"); phu(""); luotTim++; sidNguoi = null; nguoi = null; return; }
    dung(); if (!el) return;
    // Bấm qua cộng sự khác, trang khác thì đổi theo ngay chứ không chờ nhịp đồng hồ một giây của cuộc gọi.
    if (!nhip) nhip = setInterval(function () { if ((goi("sid") || "") + oKhung() !== dauCu) veTatCa(); }, 200);
    var sid = goi("sid") || "";
    dauCu = sid + oKhung();
    if (!nguoi || sid !== sidNguoi) timNguoi(sid);
    var o = oKhung(), hien = !(o && W.innerWidth <= HEP), vuaHien = hien && el.hidden;
    el.hidden = !hien; D.body.classList.toggle("goi-noi-hien", hien);
    if (!hien) return;
    var s = tt.muted ? "muted" : tt.state;
    if (el.dataset.tt !== s) el.dataset.tt = s;
    n.nhan.textContent = t("call.pop_with");
    n.chu.textContent = s === "working" && tt.detail ? t("call.working", { tool: tt.detail }) : s === "listening" && tt.detail ? t("call.waiting_you", { what: tt.detail }) : t(CHU[s] || CHU.listening);
    n.chu.title = n.chu.textContent;
    var cho = s === "listening" && !!tt.detail; if (n.tt.classList.contains("cho") !== cho) { n.tt.classList.toggle("cho", cho); datCho(); }
    n.gio.firstChild.textContent = tt.clock || "";
    n.gio.lastChild.textContent = tt.engine ? " · " + tt.engine : "";
    n.ai.title = o ? "" : t("call.pop_back_tip", { name: nguoi ? nguoi.name : "" });
    if (n.ve.hidden !== o) n.ve.hidden = o;
    dat(n.ve, t("call.pop_back"), t("call.pop_back_tip", { name: nguoi ? nguoi.name : "" }));
    var tat = tt.muted ? "true" : "false";
    if (n.mic.getAttribute("aria-pressed") !== tat) { n.mic.setAttribute("aria-pressed", tat); n.mic.querySelector("svg").outerHTML = hinh(tt.muted ? "micTat" : "mic"); }
    dat(n.mic, t(tt.muted ? "call.unmute" : "call.mute"), t(tt.muted ? "call.pop_unmute_tip" : "call.pop_mute_tip"));
    n.dung.disabled = tt.state !== "speaking";
    dat(n.dung, t("call.stop_speak"), t("call.pop_stop_tip"));
    dat(n.cup, t("call.hangup"), t("call.pop_hangup_tip"));
    dat(n.giong, t("call.pop_voice"), t("call.pop_voice_tip"));
    if (vuaHien) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
    veViec();
    datCho();
  }

  /* ---------- chỗ đứng ---------- */
  function kep(x, y) {
    var r = { w: el.offsetWidth, h: el.offsetHeight };
    return { x: Math.max(8, Math.min(x, W.innerWidth - r.w - 8)), y: Math.max(4, Math.min(y, W.innerHeight - r.h - 8)) };
  }
  // Không vừa thanh trên cùng thì đứng ngay dưới nó, nhưng tránh đè lên nút của trang: dò xuống dần tới chỗ không có nút nào.
  // Dò xong giữ nguyên, chỉ dò lại khi đổi trang hay đổi bề ngang (và vài lần đầu, vì trang mới mở còn đang vẽ).
  var doXong = { khoa: "", y: 0, lan: 0 };
  function vuongNut(x, y, w, h) {
    for (var i = 0; i <= 8; i++) for (var j = 0; j <= 2; j++) {
      var ds = D.elementsFromPoint(Math.min(W.innerWidth - 1, x + 6 + (w - 12) * i / 8), y + 2 + (h - 4) * j / 2);
      for (var k = 0; k < ds.length; k++) if (!el.contains(ds[k]) && ds[k].closest("button,a,input,select,textarea,[role=tab],[role=button]")) return true;
    }
    return false;
  }
  function choTrong(x, y0, w, h) {
    var trang = ""; try { trang = W.TISANav.active(); } catch (e) {}
    var khoa = [trang, W.innerWidth, w, dauCu].join("|");
    if (khoa !== doXong.khoa) doXong = { khoa: khoa, y: y0, lan: 0 };
    if (doXong.lan++ < 4) {
      doXong.y = y0;
      for (var y = y0; y <= y0 + 150; y += 10) if (!vuongNut(x, y, w, h)) { doXong.y = y; break; }
    }
    return doXong.y;
  }
  function datCho() {
    if (!el || el.hidden || (keo && keo.da)) return;
    var trai = D.querySelector(".hud-top-left"), phai = D.querySelector(".hud-top-right"), dau = D.querySelector(".hud-top");
    var a = trai && trai.getBoundingClientRect(), b = phai && phai.getBoundingClientRect(), h = dau && dau.getBoundingClientRect();
    var coDau = !!(a && b && h && h.height > 30 && h.top < 10), x0 = coDau ? a.right + 14 : 8, x1 = coDau ? b.left - 14 : W.innerWidth - 8;
    var hep = W.innerWidth <= HEP, trong = x1 - x0;
    el.classList.toggle("hep", hep);
    // Chật dần thì bớt chữ dần: trước hết chữ "Dừng nói" và tên máy trả lời, sau cùng mới tới "Về khung chat".
    el.classList.remove("vua", "nho");
    var rong = el.offsetWidth, muc = ["vua", "nho"];
    for (var i = 0; !hep && i < 2 && (rong > trong || rong > W.innerWidth - 24); i++) { el.classList.add(muc[i]); rong = el.offsetWidth; }
    var x, y;
    if (vt) { x = vt.x * W.innerWidth - rong / 2; y = vt.y * W.innerHeight; }
    else if (!hep && coDau && rong <= trong) { x = x0 + (trong - rong) / 2; y = Math.max(4, h.top + (h.height - CAO) / 2); }
    else { x = (W.innerWidth - rong) / 2; if (coDau && !hep) x = a.left + (b.right - a.left - rong) / 2; x = kep(x, 0).x; y = choTrong(x, coDau ? h.bottom + 8 : (h && h.height && h.top < 10 ? h.bottom + 8 : 8), rong, el.offsetHeight); }
    var p = kep(x, y);
    el.style.left = Math.round(p.x) + "px"; el.style.top = Math.round(p.y) + "px";
  }
  function batKeo() {
    el.addEventListener("pointerdown", function (e) {
      if (e.button || e.target.closest(".gn-b,.gn-bang")) return;
      var r = el.getBoundingClientRect();
      keo = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, da: false };
    });
    W.addEventListener("pointermove", function (e) {
      if (!keo || e.pointerId !== keo.id || keo.xong) return;
      if (!keo.da && Math.abs(e.clientX - keo.x) + Math.abs(e.clientY - keo.y) < 7) return;
      keo.da = true; el.classList.add("keo");
      var p = kep(e.clientX - keo.dx, e.clientY - keo.dy);
      el.style.left = p.x + "px"; el.style.top = p.y + "px";
    });
    var tha = function (e) {
      if (!keo || e.pointerId !== keo.id) return;
      el.classList.remove("keo");
      if (keo.da) {
        var r = el.getBoundingClientRect();
        vt = { x: (r.left + r.width / 2) / W.innerWidth, y: r.top / W.innerHeight };
        try { W.localStorage.setItem(KHOA, JSON.stringify(vt)); } catch (x) {}
        keo.xong = true;
        setTimeout(function () { keo = null; }, 0);   // cú "click" sinh ra khi thả tay không được tính là bấm
      } else keo = null;
    };
    W.addEventListener("pointerup", tha); W.addEventListener("pointercancel", tha);
    el.addEventListener("dblclick", function (e) {
      if (e.target.closest(".gn-b,.gn-bang")) return;
      vt = null; try { W.localStorage.removeItem(KHOA); } catch (x) {} datCho();
    });
  }

  /* ---------- dòng phụ: chữ máy vừa nghe được, hoặc lỗi, khi không nhìn thấy khung chat ---------- */
  function phu(chu, loi) {
    clearTimeout(henPhu);
    if (!el) return;
    chu = String(chu || "").replace(/\s+/g, " ").trim();
    if (n.bangViec && !loi) chu = "";          // bảng việc đang thả xuống đúng chỗ đó
    n.phu.hidden = !chu; n.phu.classList.toggle("loi", !!loi);
    if (chu) n.phu.querySelector("span").textContent = chu.length > 220 ? "…" + chu.slice(-218) : chu;
  }

  var api = {
    noi: function (v) { viec = v || {}; },
    cap: function (x) { tt = x; veTatCa(); },
    // Chữ đang nghe: hiện lúc đang nói, nói xong giữ thêm 2,5 giây để kịp nhìn là máy nghe đúng chưa.
    nghe: function (chu) {
      if (!el || el.hidden) return;
      if (chu) phu(t("call.pop_heard", { text: chu }));
      else if (!n.phu.hidden && !n.phu.classList.contains("loi")) { clearTimeout(henPhu); henPhu = setTimeout(function () { phu(""); }, 2500); }
    },
    bao: function (chu) { if (!el || el.hidden) return; phu(chu, true); clearTimeout(henPhu); henPhu = setTimeout(function () { phu(""); }, 9000); },
    nguoi: function () { return nguoi; },
  };
  root.TISAGoiNoi = api;
})(typeof window !== "undefined" ? window : globalThis);
