/* video-huong-dan.js: phần giúp dùng Trình dựng video cho dễ (29/12/2026).
   1. Chế độ "Dễ dùng" (mặc định) và "Đầy đủ": Dễ dùng chỉ hiện nút hay dùng, bảng 4 bước, làn đang có nội dung.
   2. Màn "Bắt đầu" khi dự án còn trống: chọn việc muốn làm, không phải đoán nút.
   3. Chỉ từng bước ngay trên màn hình: nút cần bấm sáng lên, bấm là sang bước kế. window.TISAChi = {chay, sang, tat, ds}
   4. Mỗi hộp thoại có nút "Cách dùng". Kiến thức nằm ở tro-ly-du-lieu.js, dùng chung với trợ lý (video-tro-ly.js). */
(function () {
  "use strict";
  var V = window.TISAVideo, D = window.TISATroLyDuLieu || { viec: {}, nhom: [], tour: {}, hoi: [] }; if (!V) return;
  var S = V.S, esc = V.esc, NHO = "tisa.video.cd", BODY = document.body;
  function $(q) { return document.querySelector(q); }
  function hien(e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); }
  function tim(q) { if (typeof q === "function") return q(); var ds = String(q).split("|"); for (var i = 0; i < ds.length; i++) { var o = document.querySelectorAll(ds[i]); for (var j = 0; j < o.length; j++) if (hien(o[j])) return o[j]; } return null; }
  function nho(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function coVideo() { return !!(S.da && S.da.khoi.some(function (k) { return k.lan === "video"; })); }
  function coDung() { return !!(S.da && S.da.khoi.some(function (k) { return k.pd || k.gr || k.cn || k.nguon === "ai"; })); }
  function hopMo() { return !$("#nenHop").hidden; }

  // ------------------------------------------------------------ mọi việc trang làm được, gọi bằng một mã ngắn
  function lam(ma) {
    var i = String(ma).indexOf(":"), a = i < 0 ? ma : ma.slice(0, i), b = i < 0 ? "" : ma.slice(i + 1);
    if (hopMo() && a !== "chi" && a !== "tour") { if (!V.xinDong()) return false; }
    if (a === "mo") {
      if (b === "tat_ca") return moTatCa(), true;
      if (!V.hop[b]) return false;
      if (["du_an", "cong_cu", "zoom", "nhan_ban"].indexOf(b) < 0 && !coVideo()) { V.bao("Đưa video vào trước đã, rồi em mở phần này.", true); return false; }
      V.hop[b](); return true;
    }
    if (a === "tab") { moTab(b); return true; }
    if (a === "tai") { chonTep(); return true; }
    if (a === "tour") { TISAChi.chay(b); return true; }
    if (a === "chi") { if (hopMo()) V.xinDong(); TISAChi.sang(b); return true; }
    if (a === "trang") { if (b === "studio") location.href = "/tisa-video/studio"; else window.open("/tisa-video/huong-dan", "_blank", "noopener"); return true; }
    if (a === "khung") { V.doiTiLe(b); return true; }
    if (a === "che_do") { datCheDo(b === "du" ? "du" : "de", true); return true; }
    if (a === "lam") {
      if (b === "phat") V.phat(); else if (b === "dung") V.dungPhat(); else if (b === "ve_dau") V.tua(0); else if (b === "hoan_tac") V.hoanTac(); else if (b === "lam_lai") V.lamLai(); else if (b === "tach") V.tach(); else return false;
      return true;
    }
    return false;
  }
  function chonTep(sau) { S.sauTai = sau || null; $("#tepVao").click(); }

  // ------------------------------------------------------------ chế độ Dễ dùng / Đầy đủ
  function datCheDo(cd, noi) {
    S.gon = cd !== "du"; nho(NHO, S.gon ? "de" : "du"); BODY.classList.toggle("cd-de", S.gon); BODY.classList.toggle("cd-du", !S.gon);
    document.querySelectorAll("#cheDo button").forEach(function (b) { var on = (b.dataset.cd === "de") === S.gon; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    dongTab(); V.veTimeline(); V.veThuocTinh(); batDau(); window.dispatchEvent(new Event("resize"));
    if (noi) V.bao(S.gon ? "Đang ở chế độ Dễ dùng: chỉ hiện nút hay dùng." : "Đã hiện hết công cụ. Thấy rối thì bấm Dễ dùng ở đầu trang.");
  }
  function moTab(t) { var b = $("#tabTrai [data-tab='" + t + "']"); if (!b) return; b.click(); BODY.classList.add("mo-tv"); veRay(); window.dispatchEvent(new Event("resize")); }
  function dongTab() { if (!BODY.classList.contains("mo-tv")) return; BODY.classList.remove("mo-tv"); veRay(); window.dispatchEvent(new Event("resize")); }

  // thanh công cụ gọn
  var RAY = [["mo:gon", "✨", "AI dựng giúp", "dac de-dung"], ["mo:phu_de", "💬", "Phụ đề"], ["tab:chu", "🔤", "Thêm chữ"], ["tab:am", "🎵", "Nhạc"], ["tab:media", "🖼", "Video, ảnh"], ["mo:cat_lang", "🔇", "Cắt im lặng"], ["mo:gop_y", "🗣", "Góp ý AI sửa"], ["mo:tat_ca", "⋯", "Tất cả công cụ"], ["tro_ly", "🎧", "Hỏi trợ lý", "tl"]];
  function veRay() {
    var o = $("#rayDe"); if (!o) { o = document.createElement("div"); o.id = "rayDe"; o.className = "ray-de"; $("#tvRay").prepend(o); }
    var tab = BODY.classList.contains("mo-tv") ? S.tab : "";
    o.innerHTML = RAY.map(function (x) { return "<button class=\"tv-ray-nut " + (x[3] || "") + (x[0] === "tab:" + tab ? " on" : "") + "\" data-ma=\"" + x[0] + "\"><i>" + x[1] + "</i><span>" + x[2] + "</span></button>"; }).join("");
  }

  // bảng 4 bước bên phải
  S.veDe = function (el) {
    var v = coVideo(), d = coDung(), daXem = d && nho("tisa.video.xem." + S.da.id) === "1", xuat = (S.daXuat || []).length > 0, tl = (S.da && S.da.ti_le) || "9:16";
    var nay = !v ? 1 : !d ? 2 : !daXem ? 3 : 4;
    function b(so, xong, tieu, than) { return "<div class=\"de-buoc" + (so === nay ? " nay" : "") + (xong && so !== nay ? " xong" : "") + "\"><i>" + (xong && so !== nay ? "✓" : so) + "</i><div><b>" + tieu + "</b>" + than + "</div></div>"; }
    el.innerHTML = "<div class=\"de\"><div class=\"de-dau\"><b>Làm video trong 4 bước</b><span>Đang ở bước " + nay + "</span></div>" +
      b(1, v, "Đưa video vào", v ? "<button class=\"de-nho\" data-ma=\"tai\">＋ Thêm video, ảnh</button>" : "<p>Video đã quay bằng điện thoại, máy ảnh, Zoom đều được.</p><button class=\"tv-nut chinh\" data-ma=\"tai\">＋ Chọn video trong máy</button>") +
      b(2, d, "AI dựng giúp", nay === 2 ? "<p>Cắt chỗ thừa, phụ đề, chữ nổi bật, zoom, nhạc. Bạn duyệt rồi AI mới dựng.</p><button class=\"tv-nut chinh de-dung\" data-ma=\"mo:gon\">✨ AI dựng giúp</button><button class=\"de-nho\" data-ma=\"mo:phu_de\">Chỉ cần phụ đề thôi</button>" : v ? "<button class=\"de-nho\" data-ma=\"mo:gon\">Dựng lại kiểu khác</button>" : "") +
      b(3, daXem, "Xem lại, sửa chỗ chưa ưng", nay === 3 || nay === 4 ? "<p>Bấm thẳng vào chữ trên video để sửa. Hoặc nói cho AI biết chỗ cần sửa.</p><div class=\"de-hai\"><button class=\"tv-nut" + (nay === 3 ? " chinh" : "") + "\" data-ma=\"xem\">▶ Xem thử</button><button class=\"tv-nut\" id=\"deGopY\" data-ma=\"mo:gop_y\">🗣 Góp ý AI sửa</button></div>" : "") +
      b(4, xuat, "Xuất video để đăng", nay >= 3 ? "<button class=\"tv-nut" + (nay === 4 ? " chinh" : "") + "\" data-ma=\"mo:xuat\">⬇ Xuất video</button>" : v ? "<button class=\"de-nho\" data-ma=\"mo:xuat\">Xuất luôn, không cần dựng</button>" : "") +
      "<div class=\"de-giup\"><b>Chưa rõ chỗ nào?</b><button class=\"tv-nut\" data-ma=\"tro_ly\">🎧 Hỏi trợ lý</button><button class=\"tv-nut\" data-ma=\"chi_buoc\">👆 Chỉ tôi từng bước</button></div>" +
      "<div class=\"de-khung\"><span>Khung video</span>" + Object.keys(V.TI_LE).map(function (k) { return "<button data-ma=\"khung:" + k + "\" class=\"" + (k === tl ? "on" : "") + "\" title=\"" + ({ "9:16": "TikTok, Reels, Shorts", "16:9": "YouTube, ngang", "1:1": "Vuông", "4:5": "Bài Facebook, Instagram" }[k] || k) + "\"><i style=\"aspect-ratio:" + V.TI_LE[k][0] + "/" + V.TI_LE[k][1] + "\"></i>" + k + "</button>"; }).join("") + "</div>" + "</div>";
  };
  // bấm vào một khối: chỉ hiện ô hay dùng, còn lại gập
  var GIU = "[data-k=chu],[data-k=co],[data-k=mau],[data-k=am],[data-k=y],[data-k=rong],[data-kieu],[data-khung],[data-gr],[data-tu],.tt-toc-nhanh";
  S.rutGon = function (el) {
    var het = S.hetTT, an = 0;
    Array.prototype.forEach.call(el.children, function (c) { if (c.matches(".tt-dong,.tt-hai") && !c.matches(GIU) && !c.querySelector(GIU)) { c.classList.toggle("tt-an", !het); an++; } });
    el.insertAdjacentHTML("afterbegin", "<button class=\"de-nho de-ve\" data-ma=\"bo_chon\">← Về 4 bước</button>");
    if (an) el.insertAdjacentHTML("beforeend", "<button class=\"tv-nut nho nhe de-het\" data-ma=\"het_tt\">" + (het ? "Thu gọn tuỳ chỉnh" : "Thêm tuỳ chỉnh (" + an + ")") + "</button>");
  };

  // ------------------------------------------------------------ màn Bắt đầu
  var MAN = $("#manBatDau"), boQua = {}, daVua = "";
  var THE = [
    ["dung", "🎬", "Tôi đã quay video", "Chọn video, AI cắt gọn, làm phụ đề, đặt chữ, nhạc. Bạn chỉ duyệt.", "Dùng nhiều nhất"],
    ["phu_de", "💬", "Chỉ cần thêm phụ đề", "Nghe lời nói, tạo chữ chạy khớp từng từ."],
    ["zoom", "🎥", "Cắt buổi Zoom, livestream dài", "Buổi 1 đến 4 tiếng thành nhiều video ngắn."],
    ["studio", "💡", "Chưa có video, chỉ có ý tưởng", "AI viết kịch bản, tạo nhân vật, dựng từng cảnh."],
    ["tay", "✂️", "Tôi tự dựng bằng tay", "Cắt, ghép, thêm chữ, nhạc như CapCut."],
    ["hoi", "🎧", "Chưa biết bắt đầu từ đâu", "Nói chuyện với trợ lý, trợ lý chỉ từng nút."]
  ];
  function batDau() {
    if (!MAN) return;
    var trong = S.gon && S.da && !S.da.khoi.length && !boQua[S.da.id], dangTai = (S.dangTai || []).filter(function (x) { return S.da && x.da === S.da.id; });
    if (MAN.hidden === !!trong) { MAN.hidden = !trong; if (trong) veMan(); }
    BODY.classList.toggle("man-bd", !!trong);
    var kv = S.da && S.gon && coVideo() ? S.da.id : ""; if (kv !== daVua) { daVua = kv; if (kv) V.vuaKhung(); }      // mở dự án, vừa có video: thu dải thời gian vừa cả video
    if (trong) { var t = $("#bdTai"); if (t) { t.hidden = !dangTai.length; if (dangTai.length) { var x = dangTai[0]; t.innerHTML = "<b>Đang đưa video vào… " + x.pt + "%</b><span>" + esc(x.ten) + "</span><i><u style=\"width:" + x.pt + "%\"></u></i>"; } } MAN.classList.toggle("dang-tai", !!dangTai.length); }
  }
  function veMan() {
    MAN.innerHTML = "<div class=\"bd\"><h2>Hôm nay bạn muốn làm gì?</h2><p>Chọn một việc, hoặc kéo video thả vào đây.</p><div class=\"bd-luoi\">" + THE.map(function (x) { return "<button data-bd=\"" + x[0] + "\"><i>" + x[1] + "</i><span><b>" + x[2] + "</b><small>" + x[3] + "</small></span>" + (x[4] ? "<em>" + x[4] + "</em>" : "") + "</button>"; }).join("") + "</div><div id=\"bdTai\" class=\"bd-tai\" hidden></div><div id=\"bdCu\"></div></div>";
    V.api("/du-an").then(function (r) {
      var o = $("#bdCu"), ds = (r.du_an || []).filter(function (d) { return S.da && d.id !== S.da.id && (d.so_khoi == null || d.so_khoi > 0); }).slice(0, 4); if (!o || !ds.length) return;
      o.innerHTML = "<div class=\"bd-cu\"><span>Làm tiếp video cũ:</span>" + ds.map(function (d) { return "<button data-cu=\"" + esc(d.id) + "\">" + esc(d.ten || "Video") + "</button>"; }).join("") + "</div>";
    });
  }
  if (MAN) MAN.addEventListener("click", function (e) {
    var c = e.target.closest("[data-cu]"); if (c) { V.moDuAn(c.dataset.cu); return; }
    var b = e.target.closest("[data-bd]"); if (!b) return; var v = b.dataset.bd;
    if (v === "dung") chonTep(function () { if (coVideo() && !hopMo()) V.hop.gon(); });
    else if (v === "phu_de") chonTep(function () { if (coVideo() && !hopMo()) V.hop.phu_de(); });
    else if (v === "zoom") V.hop.zoom();
    else if (v === "studio") location.href = "/tisa-video/studio";
    else if (v === "tay") { boQua[S.da.id] = 1; batDau(); moTab("media"); }
    else if (v === "hoi" && window.TISATroLy) window.TISATroLy.mo();
  });

  // ------------------------------------------------------------ bảng Tất cả công cụ
  function moTatCa() {
    S.hopTen = "";
    V.moHop("<div class=\"tc\"><h3>Tất cả công cụ</h3><p>Chọn theo việc bạn cần làm.</p><input type=\"search\" id=\"tcTim\" placeholder=\"Tìm: phụ đề, nhạc, màu, cắt…\" aria-label=\"Tìm công cụ\"><div id=\"tcDs\"></div><div class=\"hang\"><button class=\"tv-nut nhe\" data-ma=\"che_do:du\">Hiện hết nút trên màn hình</button><span class=\"gian\"></span><button class=\"tv-nut nhe\" data-dong>Đóng</button></div></div>");
    $("#hop").classList.add("rong"); var cu = S.hop; S.hop = function () { $("#hop").classList.remove("rong"); if (cu) cu(); };
    function ve(q) {
      q = boDau(q || "");
      $("#tcDs").innerHTML = D.nhom.map(function (n) {
        var ds = n.viec.filter(function (id) { var v = D.viec[id]; return v && (!q || boDau(v.ten + " " + v.mo + " " + n.ten).indexOf(q) >= 0); });
        return ds.length ? "<h4>" + esc(n.ten) + "</h4><div class=\"tc-luoi\">" + ds.map(function (id) { var v = D.viec[id]; return "<button data-ma=\"" + v.lam + "\"><i>" + v.bt + "</i><span><b>" + esc(v.ten) + "</b><small>" + esc(v.mo) + "</small></span></button>"; }).join("") + "</div>" : "";
      }).join("") || "<p>Không thấy công cụ nào. Bấm 🎧 Hỏi trợ lý ở đầu trang để hỏi.</p>";
    }
    ve(""); $("#tcTim").oninput = function () { ve(this.value); };
  }
  function boDau(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9:]+/g, " ").replace(/\s+/g, " ").trim(); }

  // ------------------------------------------------------------ "Cách dùng" trong từng hộp thoại
  var gdMo = {}, lanXoe = -9, lanTen = ""; try { gdMo = JSON.parse(nho("tisa.video.gd") || "{}"); } catch (e) {}
  function chenCachDung() {
    var h = $("#hop"), t = S.hopTen, v = D.viec[t]; if (!hopMo() || !v || !(v.cach || []).length || t === "gon" || !h.children.length || h.querySelector(".hop-gd")) return;
    var xoe = !!gdMo[t] || (S.gon && (gdMo[t] === undefined || S.hopSo - lanXoe <= 2 && lanTen === t));      // lần đầu mở hộp này: tự xoè ra (hộp vẽ lại ngay thì vẫn xoè), lần sau gập
    if (xoe && gdMo[t] === undefined) { gdMo[t] = 0; nho("tisa.video.gd", JSON.stringify(gdMo)); } if (xoe) { lanXoe = S.hopSo; lanTen = t; }
    var o = document.createElement("div"); o.className = "hop-gd" + (xoe ? " mo" : "");
    o.innerHTML = "<button type=\"button\" class=\"hop-gd-nut\" aria-expanded=\"" + xoe + "\">❓ Cách dùng</button><div class=\"hop-gd-than\"><ol>" + v.cach.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol><button type=\"button\" class=\"tv-nut nho\" data-hoi>🎧 Hỏi trợ lý</button></div>";
    o.addEventListener("click", function (e) {
      e.stopPropagation();
      if (e.target.closest("[data-hoi]")) { if (window.TISATroLy) window.TISATroLy.mo(); return; }
      if (e.target.closest(".hop-gd-nut")) { gdMo[t] = o.classList.contains("mo") ? 0 : 1; lanTen = ""; nho("tisa.video.gd", JSON.stringify(gdMo)); o.classList.toggle("mo", !!gdMo[t]); e.target.closest(".hop-gd-nut").setAttribute("aria-expanded", String(!!gdMo[t])); }
    });
    h.prepend(o);
  }
  new MutationObserver(chenCachDung).observe($("#hop"), { childList: true });

  // ------------------------------------------------------------ chỉ từng bước

  var CHI = { tach: ["#btnTach", "Kéo vạch cam tới chỗ muốn cắt rồi bấm nút Tách này."], xoa: ["#btnXoaKhoi", "Bấm vào một khối trên dải thời gian rồi bấm Xoá."], hoan_tac: ["#btnHoanTac", "Bấm đây để lùi lại một bước. Bấm nhiều lần lùi nhiều bước."], phat: ["#btnPhat", "Bấm đây để xem video, bấm lần nữa để dừng. Phím cách cũng được."],
    ti_le: [".dk-tile", "Bấm đây để đổi khung: dọc, ngang, vuông."], timeline: [".tl-bo", "Dải thời gian: mỗi khối là một đoạn video, một dòng chữ, một bài nhạc. Kéo khối để dời, kéo hai đầu để dài ngắn."], video: ["#khung", "Khung xem video. Bấm thẳng vào chữ để sửa, kéo chữ để đổi chỗ."],
    du_an: ["#btnDuAn", "Bấm đây để mở video cũ hoặc tạo video mới."], xuat: ["#btnXuat", "Bấm đây khi đã ưng, máy ra tệp MP4 để đăng."], che_do: ["#cheDo", "Dễ dùng chỉ hiện nút cần thiết. Đầy đủ hiện hết công cụ."], cai_dat: ["#btnCongCu", "Bấm đây kiểm tra máy đủ bộ xuất video, bộ nghe lời nói chưa."] };
  var CO = {
    video: { el: "#manBatDau [data-bd=dung]|.de [data-ma=tai]|#btnTai|[data-lam=tai_video]", chu: "Bấm đây rồi chọn video đã quay trong máy. Chờ thanh chạy tới 100%.", xong: coVideo, bo: coVideo }
  };
  function hopLa(t) { return function () { return hopMo() && S.hopTen === t; }; }
  function hopDong() { return !hopMo(); }
  var TOUR = {
    dau_tien: [CO.video,
      { el: ".de-buoc .de-dung|#rayDe .de-dung|#btnThietLap", chu: "Giờ bấm AI dựng giúp.", xong: hopLa("gon"), bo: hopLa("gon") },
      { el: ".gon-loai", chu: "Chọn video của mình thuộc loại nào. AI dựa vào đây để chọn nhịp cắt và kiểu chữ." },
      { el: ".gon-kieu", chu: "Chọn một kiểu nhìn. Chưa biết chọn gì thì để kiểu có chữ Hợp nhất." },
      { el: "#gonMoTa", chu: "Gõ một câu video nói về gì. Càng rõ thì chữ AI viết càng trúng ý." },
      { el: "#gonChay", chu: "Bấm Bắt đầu, AI làm phần nặng.", xong: function () { return !!$("#tlBuoc .tv-buoc"); } },
      { el: "#tlBuoc", chu: "AI đang nghe lời, cắt gọn, làm phụ đề và nghĩ ý tưởng. Thường 2 đến 5 phút, cứ để hộp này mở.", cho: true, xong: function () { return !!tim(".tl-yt"); } },
      { el: ".tl-yt", chu: "Đây là bảng ý tưởng. Bỏ tick ý không thích, chưa rõ thì cứ để nguyên." },
      { el: "#tlChay", chu: "Bấm Duyệt và dựng.", xong: function () { var n = $("#tlChay"); return !n || /Xem kết quả/.test(n.textContent); } },
      { el: "#tlChay", chu: "Dựng xong rồi. Bấm Xem kết quả.", xong: hopDong },
      { el: "#deGopY|#btnGopY", chu: "Chỗ nào chưa ưng thì bấm đây, nói như nói với người: chữ to quá, bớt zoom, nhạc nhỏ lại." },
      { el: "#btnXuat", chu: "Ưng rồi thì bấm Xuất video, xong bấm Tải về máy là đăng được." }],
    phu_de: [CO.video,
      { el: "#rayDe [data-ma='mo:phu_de']|#btnPhuDe", chu: "Bấm Phụ đề.", xong: hopLa("phu_de"), bo: hopLa("phu_de") },
      { el: function () { var o = tim("#hop input[name=pdKieu]"); return (o && o.closest("label").parentNode) || tim("#hop"); }, chu: "Chọn một kiểu chữ. Rê chuột vào để xem chữ chạy thế nào." },
      { el: "#pdChay", chu: "Bấm Tạo phụ đề. Máy nghe lời nói, video 1 phút mất khoảng nửa phút đến 2 phút.", xong: hopDong },
      { el: "#btnPhat", chu: "Bấm Phát để xem chữ chạy theo lời.", xong: function () { return S.phat; } },
      { el: "#khung", chu: "Thấy chữ nào sai thì bấm thẳng vào dòng đó trên video, sửa ở cột bên phải." }],
    cat_tach: [CO.video,
      { el: "#tlThuoc", chu: "Bấm lên dải số giây này để đặt vạch cam vào đầu đoạn muốn bỏ." },
      { el: "#btnTach", chu: "Bấm Tách. Video chia làm hai ở chỗ vạch cam.", nho: "n", xong: function (n) { return S.da.khoi.length > n; } },
      { el: "#tlThuoc", chu: "Giờ đặt vạch cam vào cuối đoạn muốn bỏ." },
      { el: "#btnTach", chu: "Bấm Tách lần nữa.", nho: "n", xong: function (n) { return S.da.khoi.length > n; } },
      { el: function () { return T0.giua ? document.querySelector(".kh[data-id='" + T0.giua + "']") : tim(".tl-lan[data-lan=video]"); }, chu: "Bấm vào đoạn thừa ở giữa, nó sẽ có viền sáng.",
        vao: function () { var g = S.da.khoi.filter(function (k) { return k.lan === "video" && Math.abs(k.bd + k.dai - S.t) < 0.06; })[0]; T0.giua = g ? g.id : ""; V.chon(""); }, xong: function () { return T0.giua ? S.chon === T0.giua : !!S.chon; } },
      { el: "#btnXoaKhoi", chu: "Bấm Xoá. Đoạn đó biến mất.", nho: "n", xong: function (n) { return S.da.khoi.length < n; } },
      { el: "#btnHoanTac", chu: "Lỡ tay thì bấm nút mũi tên cong này, video trở về như cũ." }],
    chu_nhac: [CO.video,
      { el: "#rayDe [data-ma='tab:chu']|#tabTrai [data-tab=chu]", chu: "Bấm Thêm chữ.", xong: function () { return S.tab === "chu" && hien($("#thuVien")); }, bo: function () { return S.tab === "chu" && hien($("#thuVien")); } },
      { el: "#thuVien .tv-the", chu: "Bấm một kiểu chữ, chữ hiện ngay trên video.", nho: "n", xong: function (n) { return S.da.khoi.length > n; } },
      { el: "#thuocTinh textarea[data-k=chu]|#thuocTinh", chu: "Gõ nội dung ở đây. Kéo chữ trên video để đổi chỗ." },
      { el: "#rayDe [data-ma='tab:am']|#tabTrai [data-tab=am]", chu: "Giờ thêm nhạc: bấm Nhạc.", xong: function () { return S.tab === "am"; }, bo: function () { return S.tab === "am"; } },
      { el: "#thuVien", chu: "Bấm nút tam giác để nghe thử, bấm tên bài để thêm. Nhạc tự nhỏ lại khi có người nói." }],
    gop_y: [CO.video,
      { el: "#deGopY|#rayDe [data-ma='mo:gop_y']|#btnGopY", chu: "Bấm Góp ý AI sửa.", xong: hopLa("gop_y"), bo: hopLa("gop_y") },
      { el: "#gyChu", chu: "Gõ chỗ chưa ưng, hoặc bấm một câu gợi ý. Nói rõ giây thứ mấy thì AI sửa càng trúng." },
      { el: "#gySua", chu: "Bấm AI chỉnh sửa, chờ khoảng nửa phút. Không ưng thì Hoàn tác." }],
    zoom: [
      { el: "#manBatDau [data-bd=zoom]|#btnZoomCat", mo: function () { lam("mo:zoom"); }, chu: "Bấm Cắt buổi Zoom.", xong: hopLa("zoom"), bo: hopLa("zoom") },
      { el: "#zcTai", chu: "Tải bản ghi buổi Zoom hoặc livestream lên, tối đa 4 GB. Đã có video trong danh sách thì bỏ qua bước này." },
      { el: "#zcChuDe", chu: "Gõ chủ đề của buổi để AI đặt tiêu đề đúng." },
      { el: "#zcChia", chu: "Bấm Nghe và tách chủ đề. Buổi 3 tiếng mất 10 đến 40 phút, để hộp này mở và máy đừng ngủ.", cho: true, xong: function () { return !!$("#zcTao"); } },
      { el: "#zcTao", chu: "Bỏ chọn video không thích, sửa tiêu đề, rồi bấm Tạo. Mỗi video thành một dự án riêng." }],
    xuat: [CO.video,
      { el: "#btnXuat", chu: "Bấm Xuất video.", xong: hopLa("xuat"), bo: hopLa("xuat") },
      { el: "#hop .tv-o", chu: "Để mức nét nhất. Mạng yếu hoặc cần gửi nhanh thì chọn mức nhẹ." },
      { el: "#xChay", chu: "Bấm Bắt đầu xuất. Đóng hộp vẫn chạy tiếp.", cho: true, xong: function () { return !!(S.xuat && S.xuat.tt === "xong"); } },
      { el: "#xChay", chu: "Xong. Bấm Tải về máy, tệp MP4 nằm trong thư mục Tải về." }],
    man_hinh: [
      { el: "#khung", chu: "Đây là khung xem. Bấm vào chữ trên video để sửa, kéo để đổi chỗ.", bo: function () { return !hien($("#khung")); } },
      { el: ".tl-bo", chu: "Dải thời gian. Mỗi khối là một đoạn video, dòng chữ hoặc bài nhạc. Vạch cam là chỗ đang xem." },
      { el: "#rayDe|#tvRay", chu: "Các nút hay dùng nằm ở đây. Cần nút khác thì bấm Tất cả công cụ." },
      { el: "#thuocTinh", chu: "Cột này cho biết đang ở bước mấy và nên bấm gì tiếp. Bấm vào một khối thì cột này hiện ô để sửa khối đó.", bo: function () { return !hien($("#thuocTinh")); } },
      { el: "#btnHoanTac", chu: "Lỡ tay thì bấm mũi tên cong này để lùi lại. Video gốc luôn còn nguyên." },
      { el: "#btnTroLy", chu: "Bí chỗ nào thì bấm Hỏi trợ lý, gõ hoặc nói đều được." },
      { el: "#btnXuat", chu: "Làm xong thì bấm Xuất video." }]
  };
  var K = null, vong = 0, sangRieng = null;
  function dungKhung() {
    if (K) return; K = document.createElement("div"); K.id = "chiBuoc"; K.innerHTML = "<div class=\"cb-lo\"></div><div class=\"cb-bong\" role=\"dialog\" aria-live=\"polite\"></div>"; BODY.appendChild(K);
    K.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cb]"); if (!b) return; var a = b.dataset.cb;
      if (a === "thoat") TISAChi.tat(); else if (a === "tiep") sang(1); else if (a === "lui") sang(-1); else if (a === "ho") bamHo();
    });
  }
  function hienTai() { return T0.ds ? T0.ds[T0.i] : sangRieng; }
  var T0 = { ds: null, i: 0, ten: "", nho: 0, tu: 0, mat: 0 };
  function vao() {
    var b = hienTai(); if (!b) return TISAChi.tat();
    if (T0.ds && b.bo && b.bo()) { T0.i++; return T0.i < T0.ds.length ? vao() : TISAChi.tat(); }
    if (b.vao) b.vao(); T0.nho = S.da ? S.da.khoi.length : 0; T0.tu = Date.now(); T0.mat = 0; veBong();
    if (window.TISATroLy && T0.ds) window.TISATroLy.docBuoc(b.chu);
  }
  function sang(d) {
    if (!T0.ds) return TISAChi.tat();
    var i = T0.i + d; while (d < 0 && i > 0 && T0.ds[i].bo) i--;      // lùi: bỏ qua bước đã làm xong
    if (i < 0) return; T0.i = i;
    if (T0.i >= T0.ds.length) { var t = T0.ten; TISAChi.tat(); V.bao("Xong phần \"" + (D.tour[t] || "hướng dẫn") + "\". Cần gì cứ bấm Hỏi trợ lý."); return; }
    vao();
  }
  function bamHo() { var b = hienTai(), e = b && tim(b.el); if (b && b.mo && !e) { b.mo(); return; } if (e) { if (e.matches(".kh")) { V.chon(e.dataset.id); V.veThuocTinh(); return; } (e.matches("button,a,label,input") ? e : e.querySelector("button,a,.tv-the") || e).click(); } }
  function veBong() {
    var b = hienTai(), n = T0.ds ? T0.ds.length : 0;
    K.querySelector(".cb-bong").innerHTML = (T0.ds ? "<div class=\"cb-so\">" + esc(D.tour[T0.ten] || "") + " · " + (T0.i + 1) + "/" + n + "<button data-cb=\"thoat\" aria-label=\"Thoát hướng dẫn\">✕</button></div>" : "") + "<p>" + esc(b.chu) + "</p><p class=\"cb-mat\" hidden>Chưa thấy nút này trên màn hình. Bấm Tiếp để qua bước sau, hoặc Thoát.</p><div class=\"cb-nut\">" +
      (T0.ds ? (T0.i ? "<button class=\"tv-nut nho nhe\" data-cb=\"lui\">← Lùi</button>" : "") + "<span></span>" + (b.xong && !b.cho ? "<button class=\"tv-nut nho\" data-cb=\"ho\">Bấm hộ tôi</button>" : "") + "<button class=\"tv-nut nho chinh\" data-cb=\"tiep\">" + (T0.i === n - 1 ? "Xong" : "Tiếp →") + "</button>" : "<span></span><button class=\"tv-nut nho chinh\" data-cb=\"thoat\">Đã thấy</button>") + "</div>";
    dat();
  }
  function dat() {
    var b = hienTai(); if (!K || !b) return;
    var e = tim(b.el), lo = K.querySelector(".cb-lo"), bg = K.querySelector(".cb-bong"), W = innerWidth, H = innerHeight, m = K.querySelector(".cb-mat");
    if (!e) { T0.mat = T0.mat || Date.now(); lo.style.opacity = 0; if (m) m.hidden = Date.now() - T0.mat < 2500 || !T0.ds; bg.style.left = Math.max(12, (W - bg.offsetWidth) / 2) + "px"; bg.style.top = Math.max(12, H - bg.offsetHeight - 24) + "px"; return; }
    T0.mat = 0; if (m) m.hidden = true;
    var r = e.getBoundingClientRect();
    if ((r.top < 50 && r.height < H - 80 || r.bottom > H - 10 && r.top > H * 0.35 || r.right > W + 2 || r.left < -2) && T0.cuon !== e) { T0.cuon = e; e.scrollIntoView({ block: "center", inline: "center" }); r = e.getBoundingClientRect(); }
    var x = Math.max(4, r.left - 6), y = Math.max(4, r.top - 6), w = Math.min(W - 8, r.right + 6) - x, h = Math.min(H - 8, r.bottom + 6) - y;
    lo.style.cssText = "opacity:1;left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
    var bw = bg.offsetWidth, bh = bg.offsetHeight, l, t, G = 14;
    if (y + h + G + bh < H - 8) { t = y + h + G; l = x + w / 2 - bw / 2; } else if (y - G - bh > 8) { t = y - G - bh; l = x + w / 2 - bw / 2; }
    else if (x + w + G + bw < W - 8) { l = x + w + G; t = y + h / 2 - bh / 2; } else if (x - G - bw > 8) { l = x - G - bw; t = y + h / 2 - bh / 2; } else { l = x + w / 2 - bw / 2; t = y + h - bh - 16; }
    bg.style.left = Math.min(W - bw - 10, Math.max(10, l)) + "px"; bg.style.top = Math.min(H - bh - 10, Math.max(10, t)) + "px";
  }
  function nhip() {
    var b = hienTai(); if (!b) return;
    if (T0.ds && b.xong && Date.now() - T0.tu > 250) { var ok = false; try { ok = b.xong(T0.nho); } catch (e) {} if (ok) { sang(1); } }
    dat();
  }
  var TISAChi = window.TISAChi = {
    ds: D.tour,
    chay: function (t) { if (!TOUR[t]) return; dungKhung(); sangRieng = null; T0.ds = TOUR[t]; T0.ten = t; T0.i = 0; T0.cuon = null; if (hopMo() && S.hopTen !== "gon") V.xinDong(); if (window.TISATroLy) window.TISATroLy.thu(); K.hidden = false; BODY.classList.add("dang-chi"); clearInterval(vong); vong = setInterval(nhip, 200); vao(); },
    sang: function (ma) { var c = CHI[ma]; if (!c) return; dungKhung(); T0.ds = null; sangRieng = { el: c[0], chu: c[1] }; T0.cuon = null; K.hidden = false; clearInterval(vong); vong = setInterval(nhip, 200); veBong(); },
    tat: function () { clearInterval(vong); T0.ds = null; sangRieng = null; if (K) K.hidden = true; BODY.classList.remove("dang-chi"); if (window.TISATroLy) window.TISATroLy.docBuoc(""); },
    dang: function () { return !!(T0.ds || sangRieng); }
  };

  // ------------------------------------------------------------ gắn vào trang
  BODY.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ma]"); if (!b) return; var m = b.dataset.ma;
    if (m === "tro_ly") { if (window.TISATroLy) window.TISATroLy.mo(); return; }
    if (m === "chi_buoc") { TISAChi.chay(coVideo() && coDung() ? "gop_y" : "dau_tien"); return; }
    if (m === "xem") { nho("tisa.video.xem." + S.da.id, "1"); V.tua(0); V.phat(); V.veThuocTinh(); return; }
    if (m === "bo_chon") { V.chon(""); V.veThuocTinh(); return; }
    if (m === "het_tt") { S.hetTT = !S.hetTT; V.veThuocTinh(); return; }
    if (/^tab:/.test(m) && BODY.classList.contains("mo-tv") && S.tab === m.slice(4)) { dongTab(); return; }
    lam(m);
  });
  if ($("#cheDo")) $("#cheDo").addEventListener("click", function (e) { var b = e.target.closest("[data-cd]"); if (b) datCheDo(b.dataset.cd, true); });
  if ($("#btnTroLy")) $("#btnTroLy").onclick = function () { if (window.TISATroLy) window.TISATroLy.mo(); };
  var dongTv = document.createElement("button"); dongTv.id = "dongTv"; dongTv.className = "tv-nut nho"; dongTv.textContent = "✕ Đóng"; dongTv.onclick = dongTab; $(".tv-trai").appendChild(dongTv);
  $("#btnPhat").addEventListener("click", function () { if (S.da && coDung() && nho("tisa.video.xem." + S.da.id) !== "1") { nho("tisa.video.xem." + S.da.id, "1"); if (!S.chon) V.veThuocTinh(); } });
  setInterval(batDau, 300);      // dự án đổi, tệp đang tải: màn Bắt đầu tự hiện, tự ẩn
  window.TISAGiup = { lam: lam, coVideo: coVideo, coDung: coDung, boDau: boDau, moTab: moTab, datCheDo: datCheDo, tat_ca: moTatCa };
  veRay(); datCheDo(nho(NHO) === "du" ? "du" : "de");
  // mở từ trang Hướng dẫn: /tisa-video/?chi=phu_de
  var q = /[?&]chi=([a-z_]+)/.exec(location.search); if (q && TOUR[q[1]]) { var cho = setInterval(function () { if (!S.da) return; clearInterval(cho); history.replaceState(null, "", location.pathname + location.hash); setTimeout(function () { TISAChi.chay(q[1]); }, 500); }, 200); }

})();
