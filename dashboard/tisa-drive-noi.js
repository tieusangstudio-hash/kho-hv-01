/* tisa-drive-noi.js - Nối Google Drive một chỗ (30/12/2026, chủ: "kết nối Drive nằm ở 1 chỗ... có nút Đạt làm hết, người dùng chỉ đăng nhập, Đạt làm tới khi xong thì thôi").
   Chạy ở khung ngoài của TISA Agent nên vẫn canh được khi anh mở trang khác. Trang nối: /tisa-drive/ (dashboard/tisa-drive.html), máy chủ: server/tisa_drive_chung.py.
   TISADriveNoi.mo()     mở trang Google Drive.
   TISADriveNoi.nhoDat() giao Đạt Đấu Nối, rồi canh: máy tự hỏi máy chủ đã nối chưa. Đạt dừng giữa chừng thì nhắc làm tiếp; anh vừa bấm Cho phép là máy tự kiểm
                         và đặt sẵn chỗ, không cần chờ Đạt. Chỉ dừng khi kiểm thật đạt, khi anh bấm Dừng, hoặc đã nhắc đủ lần. */
(function () {
  "use strict";
  var W = window, D = document, KHOA = "tisa.drive.canh", TEN = "Kết nối Google Drive", NHAC_TOI_DA = 5;
  var BUOC = ["Xem máy có sẵn gì", "Lấy khoá Google", "Anh đăng nhập, bấm Cho phép", "Kiểm tra và đặt chỗ"];
  var hen = 0, dangHoi = false;

  function doc() { try { return JSON.parse(sessionStorage.getItem(KHOA) || "null"); } catch (e) { return null; } }
  function ghi(c) { try { if (c) sessionStorage.setItem(KHOA, JSON.stringify(c)); else sessionStorage.removeItem(KHOA); } catch (e) {} }
  function api(u, body) {
    var o = { credentials: "same-origin", cache: "no-store" };
    if (body !== undefined) { o.method = "POST"; o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch(u, o).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function phien() { try { return (W.TISASessions && W.TISASessions.current && W.TISASessions.current()) || ""; } catch (e) { return ""; } }
  function aiDangLam(sid) { try { return !!(sid && W.TISAChatApi.dangChay(sid)); } catch (e) { return false; } }      // đúng ô chat của Đạt, dù anh đang mở ô khác
  function mo() { if (W.TISADoiQuan) W.TISADoiQuan.moTrang("/tisa-drive/", "dq-drive"); else location.hash = "#p=dq-drive"; }
  function bao(t, xong) {
    var b = D.getElementById("tisaDriveBao");
    if (!b) {
      b = D.createElement("button"); b.id = "tisaDriveBao"; b.type = "button"; b.setAttribute("role", "status");
      b.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483000;max-width:min(560px,92vw);padding:12px 18px;border:0;border-radius:13px;color:#fff;font:600 14px/1.45 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.35);cursor:pointer;text-align:left";
      b.onclick = function () { b.remove(); mo(); }; D.body.appendChild(b);
    }
    b.style.background = xong ? "#0b7f58" : "#131a3a"; b.textContent = t;
    clearTimeout(b.__h); b.__h = setTimeout(function () { b.remove(); }, xong ? 12000 : 8000);
  }

  function nhoDat() {
    if (typeof W.TISANhoAI !== "function") { bao("Khung trò chuyện chưa sẵn sàng, tải lại trang rồi bấm lại giúp em."); return Promise.resolve(false); }
    var truoc = phien();
    return api("/tisa-drive/api/loi-dat").then(function (r) {
      if (!r || !r.loi) { bao("Chưa giao được việc cho Đạt. Bấm lại giúp em."); return false; }
      return W.TISANhoAI(r.loi, TEN, "tisa-dau-noi", function () {
        if (W.TISATroLyNoi) W.TISATroLyNoi.bat(TEN, false, { buoc: BUOC, goi: true,
          chao: "Chào anh, em là Đạt Đấu Nối. Em nối Google Drive cho anh, một lần là phần nào của TISA Agent cũng dùng được. Tới lúc cần, anh chỉ đăng nhập Google và bấm Cho phép, còn lại em làm tới khi xong." });
      }).then(function (ok) {
        if (ok) { ghi({ t0: Date.now(), sid: "", truoc: truoc, lan: 0, nghi: 0 }); chay(4000); }
        return ok;
      });
    });
  }

  function xong(r) {
    ghi(null);
    bao("Đã nối xong Google Drive" + (r && r.email ? " (" + r.email + ")" : "") + ". Kho tệp, Sao lưu, Kho tư liệu, Dựng video dùng được ngay.", true);
    try { W.dispatchEvent(new CustomEvent("tisa-drive-doi")); } catch (e) {}
  }
  function dung(ly) { ghi(null); if (ly) bao(ly); }

  function chay(ms) { clearTimeout(hen); hen = setTimeout(nhip, ms); }
  function nhip() {
    var c = doc();
    if (!c) return;
    if (dangHoi) return chay(3000);
    if (Date.now() - c.t0 > 60 * 60000) return dung("Đạt chưa nối xong Google Drive sau một giờ. Mở trang Google Drive để làm tiếp.");
    dangHoi = true;
    Promise.all([api("/tisa-drive/api/nhanh"), api("/trinh-duyet/trang-thai?nhe=1")]).then(function (k) {
      dangHoi = false;
      var d = k[0], t = k[1] || {}, sid = phien(), lam;
      c = doc(); if (!c) return;
      if (!d || !d.ok) return chay(5000);
      if (!c.sid && sid && sid !== c.truoc) c.sid = sid;                       // ô chat mới mở ra khi giao việc là ô của Đạt
      lam = !c.sid || aiDangLam(c.sid);                                        // chưa có mã ô chat: việc vừa giao, coi như đang làm
      if (lam) c.nghi = 0; else if (!c.nghi) c.nghi = Date.now();
      ghi(c);
      if (d.da_noi && d.da_kiem) return xong();
      if (d.da_noi) {                                                           // anh vừa cho phép xong: máy tự kiểm, khỏi chờ Đạt
        if (!lam || Date.now() - (c.noi_luc || (c.noi_luc = Date.now())) > 25000) {
          ghi(c);
          return api("/tisa-drive/api/kiem", {}).then(function (r) { if (r && r.ok) return xong(r); c.loi = (r && r.error) || "chưa kiểm được"; ghi(c); nhac(c, t, lam, sid); chay(6000); });
        }
        ghi(c); return chay(3000);
      }
      nhac(c, t, lam, sid); chay(4000);
    });
  }
  /* Đạt đã dừng mà chưa nối xong: nhắc làm tiếp trong đúng ô chat đó. Đang chờ anh đăng nhập, chờ anh duyệt hoặc anh đã bấm Dừng thì không giục. */
  function nhac(c, t, lam, sid) {
    if (lam || t.cho_nguoi || (t.cho_duyet || []).length || t.dung || !c.sid || !c.nghi) return;
    if (sid !== c.sid) {                                                        // anh đang mở ô chat khác: không gửi nhầm vào đó, chỉ báo một lần
      if (!c.baoO && Date.now() - c.nghi > 30000) { c.baoO = 1; ghi(c); bao("Google Drive chưa nối xong, Đạt đang chờ. Bấm vào đây rồi bấm Xem Đạt làm."); }
      return;
    }
    if (Date.now() - c.nghi < 20000 + c.lan * 25000) return;
    if (c.lan >= NHAC_TOI_DA) return dung("Đạt đang vướng, chưa nối xong Google Drive. Mở ô chat xem Đạt cần gì, hoặc bấm vào đây.");
    c.lan++; c.nghi = 0; ghi(c);
    if (W.TISATroLyNoi) W.TISATroLyNoi.gui("Máy kiểm tra thấy Google Drive VẪN CHƯA nối xong" + (c.loi ? " (lỗi: " + String(c.loi).slice(0, 160) + ")" : "") +
      ". Gọi tisa_drive_do op=trang_thai xem đang ở bước nào rồi làm tiếp tới khi op=kiem_noi trả DAT. Đang chờ anh đăng nhập hay bấm Cho phép thì mở sẵn đúng trang đó và gọi wait_user để chờ, đừng kết thúc lượt.");
  }

  /* Dải Google Drive trên đầu trang Kết nối: người ta quen vào đây tìm chỗ nối. */
  function dai() {
    var N = W.Alpine && W.Alpine.store && W.Alpine.store("nav"), cu = D.getElementById("tisaDriveDai");
    if (!N || N.active !== "mcp") { if (cu) cu.remove(); return; }
    var the = D.querySelector(".cview-section .prov-list, .cat-card"), muc = the && the.closest(".cview-section");
    if (cu || !muc || !muc.parentNode) return;
    var o = D.createElement("div"); o.id = "tisaDriveDai";
    o.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;max-width:740px;margin:0 0 16px;padding:13px 16px;border-radius:14px;border:1px solid color-mix(in srgb,#7c3aed 38%,transparent);background:color-mix(in srgb,#7c3aed 9%,transparent)";
    o.innerHTML = '<div style="flex:1 1 300px"><b style="display:block;font-size:15px">Google Drive</b><span class="gcard-meta" style="opacity:1" data-tt>Nối một lần, Kho tệp, Sao lưu, Kho tư liệu và Dựng video cùng dùng.</span></div><button type="button" class="gcard-btn" style="width:auto;flex:none">Mở</button>';
    o.querySelector("button").onclick = mo;
    var truoc = muc.parentNode.querySelector(".cview-section") || muc; truoc.parentNode.insertBefore(o, truoc);
    api("/tisa-drive/api/nhanh").then(function (r) { if (!r || !r.ok) return; o.querySelector("[data-tt]").textContent = !r.da_noi && r.vps && r.vps.may ? "Nối ở máy tính của anh, VPS không cần nối." : r.da_noi ? "Đã nối, mọi phần của TISA Agent đang dùng chung." : "Chưa nối. Nối một lần, mọi phần của TISA Agent cùng dùng."; o.querySelector("button").textContent = r.da_noi ? "Xem" : "Nối Google Drive"; });
  }
  setInterval(function () { if (!D.hidden) dai(); }, 900);
  W.TISADriveNoi = { mo: mo, nhoDat: nhoDat, dung: function () { ghi(null); }, dangCanh: function () { return doc(); }, BUOC: BUOC };
  if (doc()) chay(3000);
})();
