/* Khung trình duyệt cạnh ô chat (V3.43, chủ yêu cầu 22/11/2026).
   Nút "Trình duyệt" trên thanh khung chat mở một khung bên phải: thấy trực tiếp trình duyệt AI đang dùng, tự bấm, gõ, đăng nhập
   ngay trong khung (kể cả khi mở TISA Agent qua tên miền, trên máy khác). Giao việc ở ô chat bên trái, AI làm trong đúng tab đang xem.
   Máy chủ: server/tisa_khung_trinh_duyet.py (WebSocket /trinh-duyet/khung/ws). Không ghi lại phím hay chữ anh gõ. */
(function () {
  "use strict";
  if (window.TISAKhungTD) return;
  // (V6.40) Trang khác mượn khung này cho một việc riêng (Hội nhóm trên VPS: đăng nhập Facebook, xem TISA đăng bài): đặt window.TKD_RIENG trước khi nạp tệp.
  // { chat: mã khung, url: trang cần mở, da: trang đang mở đúng chưa (hàm), xem: chỉ xem, gan(el): dựng xong, dong(): vừa đóng }.
  var RIENG = window.TKD_RIENG || null;
  var D = document, LS = "tkd-", MOBI = 820;
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>';
  function luu(k, v) { try { localStorage.setItem(LS + k, v); } catch (e) {} }
  function doc(k) { try { return localStorage.getItem(LS + k); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function api(u, body) {
    return fetch(u, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" } : { credentials: "same-origin" })
      .then(function (r) { return r.json(); }).catch(function () { return {}; });
  }

  function css() {
    if (D.getElementById("tkdCss")) return;
    var s = D.createElement("style"); s.id = "tkdCss";
    s.textContent =
      ".tkd,.tkd-gl{--n:#0f1530;--n2:#171e3f;--the:#1d2549;--vien:rgba(255,255,255,.11);--chu:#eef1ff;--mo:#a3aeda;--nut:rgba(255,255,255,.07);--nut-h:rgba(255,255,255,.14);--cam:#ff8a3d;--cam-chu:#ffb27d;--cam-nen:rgba(255,138,61,.14);--cam-vien:rgba(255,138,61,.42);--xanh:#7ea2ff;--xanh-nen:rgba(91,140,255,.16);--luc:#5fd39a;--luc-nen:rgba(63,178,127,.16);--do:#ff8f8f;--do-nen:rgba(255,90,90,.13);--do-vien:rgba(255,90,90,.4);--bong:0 14px 40px rgba(0,0,0,.45)}" +
      "html[data-theme='light'] .tkd,html[data-theme='light'] .tkd-gl{--n:#ffffff;--n2:#f4f6fc;--the:#ffffff;--vien:rgba(30,40,90,.13);--chu:#1b2350;--mo:#5d678f;--nut:rgba(30,40,90,.05);--nut-h:rgba(30,40,90,.1);--cam:#ff8a3d;--cam-chu:#b4430a;--cam-nen:#fff1e7;--cam-vien:#ffc9a5;--xanh:#2f5be0;--xanh-nen:#eaf0ff;--luc:#177a4c;--luc-nen:#e6f6ee;--do:#c02b2b;--do-nen:#fdeeee;--do-vien:#f3bcbc;--bong:0 14px 40px rgba(30,40,90,.18)}" +
      "body.tkd-mo #cview{right:var(--tkd-w)!important;width:auto!important}body.tkd-mo>.hud{width:calc(100% - var(--tkd-w))}body.tkd-mo.has-rail>.hud{width:calc(100% - var(--rail-w,0px) - var(--tkd-w))}" +
      ".tkd{position:fixed;top:0;right:0;bottom:0;width:var(--tkd-w);z-index:400;display:flex;flex-direction:column;background:var(--n);color:var(--chu);border-left:1px solid var(--vien);font-size:13px;line-height:1.45;font-family:inherit;font-family:inherit;container:tkd/inline-size}.tkd *{box-sizing:border-box}.tkd [hidden]{display:none!important}" +
      ".tkd button{font-family:inherit}.tkd button:focus-visible,.tkd input:focus-visible,.tkd a:focus-visible{outline:2px solid var(--xanh);outline-offset:1px}" +
      ".tkd-keo{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;z-index:9}.tkd-keo:hover{background:rgba(91,140,255,.25)}" +
      ".tkd-ic{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:32px;padding:0 7px;border:0;border-radius:9px;background:transparent;color:var(--chu);cursor:pointer;font-weight:600;font-size:13px;line-height:1;font-family:inherit;gap:6px;white-space:nowrap}" +
      ".tkd-ic:hover,.tkd-ic[aria-expanded=true]{background:var(--nut-h)}.tkd-ic:disabled{opacity:.32;cursor:default;background:transparent}.tkd-ic svg{width:17px;height:17px;flex:none}" +
      /* đầu khung: đang dùng trình duyệt nào, giải thích, thêm, đóng */
      ".tkd-dau{display:flex;align-items:center;gap:6px;padding:8px 10px 6px;flex:none}.tkd-gian{flex:1;min-width:0}" +
      ".tkd-loai{display:inline-flex;align-items:center;gap:8px;min-width:0;height:34px;padding:0 10px 0 6px;border-radius:10px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font-weight:700;font-size:13.5px;line-height:1;font-family:inherit;cursor:pointer}.tkd-loai:hover,.tkd-loai[aria-expanded=true]{border-color:var(--xanh)}" +
      ".tkd-loai i{flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;background:var(--xanh-nen);color:var(--xanh)}.tkd-loai i svg{width:15px;height:15px}.tkd-loai.c i{background:var(--luc-nen);color:var(--luc)}.tkd-loai.m i{background:var(--cam-nen);color:var(--cam-chu)}" +
      ".tkd-loai span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.tkd-loai>svg{width:14px;height:14px;opacity:.6;flex:none}" +
      ".tkd-gthich{color:var(--xanh)}.tkd-dong{color:var(--mo)}.tkd-dong:hover{background:var(--do-nen);color:var(--do)}" +
      /* thẻ trang */
      ".tkd-tabs{display:flex;align-items:center;gap:4px;padding:0 10px 6px;overflow-x:auto;scrollbar-width:none;flex:none}.tkd-tabs::-webkit-scrollbar{display:none}" +
      ".tkd-tab{display:flex;align-items:center;gap:7px;max-width:190px;min-width:132px;height:30px;padding:0 5px 0 7px;border-radius:8px;background:transparent;color:var(--mo);cursor:pointer;flex:0 1 auto;border:1px solid transparent}.tkd-tab:hover{background:var(--nut)}" +
      ".tkd-tab.on{background:var(--n2);color:var(--chu);border-color:var(--vien);font-weight:600}.tkd-tab span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
      ".tkd-tab i{flex:none;width:17px;height:17px;border-radius:5px;display:grid;place-items:center;background:var(--nut-h);font-weight:700;font-size:10px;line-height:1;font-family:inherit;font-style:normal;text-transform:uppercase}.tkd-tab.on i{background:var(--xanh-nen);color:var(--xanh)}.tkd-tab i svg{width:11px;height:11px}" +
      ".tkd-tab b{flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;font-weight:400;font-size:14px;line-height:1;font-family:inherit;opacity:.55}.tkd-tab b:hover{opacity:1;background:var(--nut-h)}" +
      /* ô địa chỉ */
      ".tkd-thanh{display:flex;align-items:center;gap:2px;padding:0 10px 8px;border-bottom:1px solid var(--vien);flex:none}" +
      ".tkd-dcb{position:relative;flex:1;min-width:60px;margin-left:4px}.tkd-dcb svg{position:absolute;left:11px;top:9px;width:15px;height:15px;color:var(--mo);pointer-events:none}" +
      ".tkd-dc{width:100%;height:34px;padding:0 12px 0 33px;border-radius:10px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font:inherit;outline:none}.tkd-dc::placeholder{color:var(--mo);opacity:1}.tkd .tkd-dc:focus{border-color:var(--xanh);outline:none;box-shadow:0 0 0 3px var(--xanh-nen)}" +
      /* dải nhắc khi trang có ô mật khẩu */
      ".tkd-mk-nhac{display:flex;align-items:center;gap:8px;padding:7px 12px;background:var(--luc-nen);color:var(--chu);border-bottom:1px solid var(--vien);flex:none;font-size:12.5px}.tkd-mk-nhac>svg{width:15px;height:15px;flex:none;color:var(--luc)}.tkd-mk-nhac span{flex:1;min-width:0}.tkd-mk-nhac input{flex:1;min-width:90px;height:28px;border-radius:8px;border:1px solid var(--vien);background:var(--n);color:var(--chu);font:inherit;padding:0 9px}" +
      ".tkd-nut{flex:none;height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--vien);background:var(--nut);color:var(--chu);font-weight:600;font-size:13px;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap}.tkd-nut:hover{background:var(--nut-h)}.tkd-nut:disabled{opacity:.55;cursor:default}a.tkd-nut{display:inline-flex;align-items:center;text-decoration:none}" +
      ".tkd-nut.do{border-color:var(--do-vien);color:var(--do);background:var(--do-nen)}.tkd-nut.do:hover{border-color:var(--do)}.tkd-nut.cam{background:var(--cam);border-color:var(--cam);color:#241100;font-weight:700}.tkd-nut.cam:hover{filter:brightness(1.05)}" +
      ".tkd-gl .tkd-nut{font-family:inherit}" +
      /* màn hình trang */
      ".tkd-man{position:relative;flex:1;min-height:0;overflow:hidden;background:var(--n2);display:flex;align-items:flex-start;justify-content:center;outline:none}" +
      ".tkd-man canvas{display:block;user-select:none;-webkit-user-drag:none;cursor:default;touch-action:none}" +
      ".tkd-go{position:absolute;left:-9999px;top:0;width:20px;height:20px;opacity:0}" +
      ".tkd-bao{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:max-content;max-width:min(92%,460px);padding:10px 15px;border-radius:12px;background:#131a3a;color:#eef1ff;font-size:13px;pointer-events:none;text-align:center;z-index:4;box-shadow:var(--bong)}" +
      ".tkd-duoi{position:absolute;left:12px;right:12px;bottom:12px;display:flex;flex-direction:column;gap:8px;z-index:5;pointer-events:none}.tkd-duoi>*{pointer-events:auto}" +
      ".tkd-tai{display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:10px;background:var(--the);border:1px solid var(--vien);box-shadow:var(--bong);font-size:12.5px}.tkd-tai p{flex:1;min-width:0;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tkd-tai .tkd-nut{flex:none}" +
      ".tkd-hop{padding:10px 12px;border-radius:12px;background:var(--the);border:1px solid var(--vien);box-shadow:var(--bong);display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tkd-hop p{flex:1;margin:0;min-width:160px}.tkd-hop input{flex:1 1 160px;height:32px;border-radius:8px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font:inherit;padding:0 10px}" +
      /* trang chủ của trình duyệt ngầm */
      ".tkd-nha{position:absolute;inset:0;overflow:auto;background:var(--n2);padding:22px 20px 26px;z-index:3;overscroll-behavior:contain}.tkd-nha-trong{max-width:620px;margin:0 auto}.tkd-nha h2{margin:0;font-size:19px;line-height:1.3;font-weight:700;color:var(--chu)}.tkd-nha h3{margin:22px 0 9px;font-size:13px;font-weight:700;color:var(--chu);display:flex;align-items:baseline;gap:8px}.tkd-nha h3 small{font-weight:400;color:var(--mo)}.tkd-nha p{margin:5px 0 0;color:var(--mo)}" +
      ".tkd-o{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:8px;margin-top:16px}" +
      ".tkd-o button{display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 11px;border-radius:12px;border:1px solid var(--vien);background:var(--the);color:var(--chu);text-align:left;cursor:pointer;font:inherit}.tkd-o button:hover{border-color:var(--xanh)}" +
      ".tkd-o i{flex:none;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:15px;line-height:1;font-family:inherit;font-style:normal}.tkd-o b{display:block;font-weight:700;line-height:1.3}.tkd-o small{display:block;color:var(--mo);font-size:12px;line-height:1.35}.tkd-o small.co{color:var(--luc);font-weight:600}" +
      ".tkd-chips{display:flex;flex-wrap:wrap;gap:6px}.tkd-chip{display:inline-flex;align-items:center;height:32px;border-radius:9px;border:1px solid var(--vien);background:var(--the);overflow:hidden}.tkd-chip button{height:100%;border:0;background:transparent;color:var(--chu);font-weight:600;font-size:12.5px;line-height:1;font-family:inherit;padding:0 10px;cursor:pointer}.tkd-chip button:hover{background:var(--nut-h)}.tkd-chip button+button{padding:0 9px;border-left:1px solid var(--vien);color:var(--mo);font-weight:400}.tkd-chip.hoi{border-color:var(--do-vien)}.tkd-chip.hoi button{color:var(--do)}" +
      ".tkd-ghi{display:flex;gap:10px;margin-top:20px;padding:12px 13px;border-radius:12px;background:var(--luc-nen);color:var(--chu);line-height:1.5}.tkd-ghi svg{flex:none;width:18px;height:18px;margin-top:1px;color:var(--luc)}" +
      ".tkd-lk{display:inline;border:0;background:none;padding:0;margin:0;color:var(--xanh);font-weight:600;font-size:13px;line-height:1.5;font-family:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:2px}" +
      ".tkd-tay{margin-top:16px}.tkd-tay summary{cursor:pointer;color:var(--mo)}.tkd-tay .tkd-nut{margin-top:10px}.tkd-the{max-width:460px;margin:8vh auto 0;padding:20px;border-radius:14px;background:var(--the);border:1px solid var(--vien)}.tkd-the p{color:var(--mo)}.tkd-the pre{margin:12px 0 0;padding:10px 12px;border-radius:9px;background:var(--n2);border:1px solid var(--vien);color:var(--chu);font:12.5px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all}.tkd-the .hang{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}" +
      ".tkd-vach{height:7px;border-radius:99px;background:var(--nut-h);overflow:hidden;margin-top:14px}.tkd-vach i{display:block;height:100%;width:35%;border-radius:99px;background:var(--cam);animation:tkdV 1.5s ease-in-out infinite}.tkd-vach.co i{animation:none;transition:width .4s}@keyframes tkdV{0%{transform:translateX(-110%)}100%{transform:translateX(310%)}}@media (prefers-reduced-motion:reduce){.tkd-vach i{animation:none}}" +
      /* chân khung: AI */
      ".tkd-chan{display:flex;align-items:center;gap:9px;min-height:46px;padding:7px 10px;border-top:1px solid var(--vien);background:var(--n);flex:none}" +
      ".tkd-muc{flex:none;display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 9px 0 10px;border-radius:9px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font-weight:700;font-size:13px;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap}.tkd-muc:hover,.tkd-muc[aria-expanded=true]{border-color:var(--cam)}.tkd-muc i{width:8px;height:8px;border-radius:50%;background:var(--mo);flex:none}.tkd-muc svg{width:13px;height:13px;opacity:.6}" +
      ".tkd-muc.tq{background:var(--cam-nen);border-color:var(--cam-vien);color:var(--cam-chu)}.tkd-muc.tq i{background:var(--cam)}.tkd-muc.nghi{background:var(--do-nen);border-color:var(--do-vien);color:var(--do)}.tkd-muc.nghi i{background:var(--do)}" +
      ".tkd-vua{flex:1;min-width:0;color:var(--mo);font-size:12.5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
      ".tkd-chan.goi{background:var(--cam-nen);border-top-color:var(--cam-vien)}.tkd-chan.goi .tkd-vua{color:var(--chu);white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.35}.tkd-chan.goi .tkd-vua b{color:var(--cam-chu)}" +
      /* bảng chọn thả xuống */
      ".tkd-menu{position:absolute;z-index:8;width:min(348px,calc(100% - 20px));max-height:calc(100% - 70px);overflow:auto;padding:6px;border-radius:14px;background:var(--the);border:1px solid var(--vien);box-shadow:var(--bong)}" +
      ".tkd-menu button.m{display:flex;align-items:flex-start;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:var(--chu);text-align:left;cursor:pointer;font:inherit}.tkd-menu button.m:hover{background:var(--nut)}.tkd-menu button.m.on{background:var(--xanh-nen)}.tkd-menu button.m:disabled{opacity:.55;cursor:default;background:transparent}" +
      ".tkd-menu button.m>svg{flex:none;width:18px;height:18px;margin-top:1px;color:var(--xanh)}.tkd-menu button.m>span{flex:1;min-width:0}.tkd-menu b{display:block;font-weight:700}.tkd-menu small{display:block;margin-top:1px;color:var(--mo);font-size:12px;line-height:1.4}.tkd-menu em{font-style:normal;font-size:11.5px;font-weight:700;color:var(--luc);margin-left:6px}.tkd-menu .tick{color:var(--xanh)}" +
      ".tkd-menu hr{border:0;border-top:1px solid var(--vien);margin:6px 4px}.tkd-menu .chu{padding:6px 10px 4px;color:var(--mo);font-size:12px;line-height:1.45}.tkd-menu label{display:block;padding:2px 10px 8px 38px;color:var(--mo);font-size:12px}.tkd-menu select{display:block;width:100%;height:32px;margin-top:4px;border-radius:8px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font:inherit;padding:0 8px}" +
      /* tấm giải thích */
      ".tkd-gt{position:absolute;inset:0;z-index:10;background:var(--n);display:flex;flex-direction:column}.tkd-gt-dau{display:flex;align-items:center;gap:8px;padding:12px 12px 10px 18px;border-bottom:1px solid var(--vien);flex:none}.tkd-gt-dau h2{flex:1;margin:0;font-size:17px;line-height:1.3;color:var(--chu)}" +
      ".tkd-gt-than{flex:1;overflow:auto;padding:16px 18px 24px;overscroll-behavior:contain}.tkd-gt-hai{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tkd-gt section{display:flex;flex-direction:column;border:1px solid var(--vien);border-radius:14px;padding:14px;background:var(--n2)}.tkd-gt section.on{border-color:var(--xanh);box-shadow:0 0 0 1px var(--xanh)}" +
      ".tkd-gt section header{display:flex;align-items:center;gap:9px;margin:0 0 6px;font-weight:700;font-size:15px}.tkd-gt section header i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--xanh-nen);color:var(--xanh);flex:none}.tkd-gt section.c header i{background:var(--luc-nen);color:var(--luc)}.tkd-gt section header svg{width:17px;height:17px}.tkd-gt section header em{margin-left:auto;font-style:normal;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:7px;background:var(--cam-nen);color:var(--cam-chu);white-space:nowrap}" +
      ".tkd-gt p{margin:0;line-height:1.5}.tkd-gt h4{margin:13px 0 5px;font-size:13px;font-weight:700}.tkd-gt ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.tkd-gt li{position:relative;padding-left:21px;line-height:1.45}.tkd-gt li svg{position:absolute;left:0;top:2px;width:14px;height:14px;color:var(--luc)}.tkd-gt li.luu svg{color:var(--cam-chu)}.tkd-gt section .tkd-nut{margin-top:auto;align-self:flex-start}.tkd-gt section .day{height:14px;flex:none}" +
      ".tkd-gt ol{margin:0;padding:0;list-style:none;display:grid;gap:9px;counter-reset:b}.tkd-gt ol li{padding-left:32px;counter-increment:b;min-height:22px}.tkd-gt ol li:before{content:counter(b);position:absolute;left:0;top:-1px;width:22px;height:22px;border-radius:50%;background:var(--xanh-nen);color:var(--xanh);display:grid;place-items:center;font-weight:700;font-size:12px}.tkd-gt .cach{margin-top:18px}.tkd-gt .cach h3{margin:0 0 10px;font-size:15px}" +
      "@container tkd (max-width:600px){.tkd-gt-hai{grid-template-columns:1fr}}@container tkd (max-width:470px){.tkd-gthich span,.tkd-dong span{display:none}.tkd-vua.an-hep{display:none}.tkd-chan .tkd-gian{display:block}}@container tkd (min-width:471px){.tkd-chan .tkd-gian{display:none}}" +
      /* màn hình máy chủ */
      ".tkd-mk.khoa{background:var(--cam);border-color:var(--cam);color:#241100}.tkd-mk-o{display:flex;gap:6px;flex-wrap:wrap;width:100%;align-items:center}.tkd-mk-o small{flex:1 1 100%;color:var(--mo);font-size:11.5px}" +
      ".tkd-may{display:none;user-select:none;-webkit-user-drag:none;touch-action:none;cursor:crosshair}.tkd-man.may canvas,.tkd-man.may .tkd-nha{display:none}.tkd-man.may .tkd-may{display:block}" +
      ".tkd-may-thanh{display:none;gap:6px;padding:2px 10px 8px;border-bottom:1px solid var(--vien);flex:none;align-items:center;flex-wrap:wrap}.tkd.may .tkd-may-thanh{display:flex}.tkd.may .tkd-thanh,.tkd.may .tkd-tabs,.tkd.may .tkd-mk-nhac{display:none}" +
      ".tkd-may-thanh input{flex:1;min-width:120px;height:30px;border-radius:8px;border:1px solid var(--vien);background:var(--n2);color:var(--chu);font:inherit;padding:0 9px}" +
      ".tkd-mo-nut svg{width:15px;height:15px}" +
      ".tkd-td{margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px dashed rgba(91,140,255,.55);background:rgba(91,140,255,.07)}" +
      ".tkd-td label{display:flex;align-items:center;gap:6px;font-weight:700;margin:0 0 8px}.tkd-td label svg{width:16px;height:16px}" +
      ".tkd-td-hang{display:flex;gap:8px}.tkd-td-hang input{flex:1;min-width:0}" +
      ".tkd-td-nut{flex:none;padding:0 16px;min-height:40px;border:0;border-radius:10px;background:#172f72;color:#fff;font-weight:700;font-size:14px;line-height:1;font-family:inherit;font-family:inherit;cursor:pointer}.tkd-td-nut:disabled{opacity:.6}" +
      ".tkd-td small{display:block;margin-top:6px;opacity:.75;line-height:1.45}" +
      ".tkd-mo-nut-cp{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:9px;border:1px solid var(--line,rgba(120,130,170,.3));background:transparent;color:inherit;font-weight:600;font-size:13px;line-height:1;font-family:inherit;font-family:inherit;cursor:pointer}" +
      ".tkd-mo-nut-cp:hover,.tkd-mo-nut-cp.on{background:rgba(91,140,255,.14)}" +
      ".tkd-gl{position:fixed;right:16px;bottom:16px;z-index:2147482000;max-width:420px;padding:12px 14px;border-radius:12px;background:var(--the,#141a33);color:var(--chu,#eef1ff);border:1px solid var(--cam-vien);box-shadow:var(--bong);display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;line-height:1.45;font-family:inherit;font-family:inherit}" +
      ".tkd-gl p{margin:0;flex:1 1 100%}.tkd-gl[hidden]{display:none}" +
      "@media (max-width:" + MOBI + "px){.tkd{width:100%!important;left:0;border-left:0;z-index:2147481000}.tkd-keo{display:none}body.tkd-mo #cview{right:0!important}body.tkd-mo>.hud,body.tkd-mo.has-rail>.hud{width:100%}.tkd-gl{left:12px;right:12px;bottom:12px;max-width:none}.tkd-dc,.tkd-mk-nhac input,.tkd-may-thanh input,.tkd-hop input{font-size:16px}.tkd-ic{min-width:38px;height:38px}.tkd-nut,.tkd-muc{height:36px}.tkd-chan{padding-bottom:calc(7px + env(safe-area-inset-bottom))}.tkd-dau{padding-top:calc(8px + env(safe-area-inset-top))}}";
    if (RIENG) s.textContent += ".tkd.rieng{left:0;width:100%!important;border-left:0;z-index:2147481000;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}" +
      ".tkd.rieng .tkd-dc{padding:0 12px 0 33px;background:var(--n2);border-color:var(--vien)}"+
      ".tkd.rieng .tkd-keo,.tkd.rieng .tkd-dau,.tkd.rieng .tkd-chan,.tkd.rieng [data-k=nha],.tkd.rieng [data-k=tab_moi],.tkd.xem .tkd-thanh,.tkd.xem .tkd-tabs,.tkd.xem .tkd-mk-nhac{display:none!important}.tkd.xem .tkd-man canvas{pointer-events:none}" +
      "@media (min-width:" + (MOBI + 1) + "px){.tkd.rieng{inset:22px max(22px,calc(50vw - 620px));width:auto!important;border:1px solid var(--vien);border-radius:18px;overflow:hidden;box-shadow:0 0 0 100vmax rgba(8,12,32,.55),var(--bong)}}";
    D.head.appendChild(s);
  }

  /* ------------------------------------------------------------ trạng thái */
  var el = null, man = null, img = null, go = null, ws = null, mo = false, meta = { w: 0, h: 0 }, thu = 0, henNoi = null, henKt = null, henTt = null, vua = doc("vua") !== "0";
  var TT = {}, ST = {}, hop = null, tai = null, NGOAI = false, CHAT = "", henChat = null, CHO = false;
  // (V6.28) SAN: đã nối được trang; CAI: đang tải trình duyệt ngầm hoặc cần anh làm một bước; TK: tài khoản đã đăng nhập; MENU, GT: bảng đang mở; DAN: ô dán tay; RA: đang hỏi đăng xuất.
  // KHOAN: chưa có trang nào để chiếu, đang chờ việc ({loi: lý do lần mở trước chưa được}); MOI: anh bấm "mở trang mới" ở Google Chrome, địa chỉ gõ tiếp theo mở thành trang mới.
  var KHOAN = null, MOI = false;
  var SAN = false, CAI = null, TK = {}, MENU = "", GT = false, DAN = false, RA = "", MAN_HINH = true;
  // (V3.44) MAY: khung đang xem MÀN HÌNH MÁY CHỦ (AI của ô chat điều khiển chuột/bàn phím máy tính, không phải trình duyệt).
  // Anh ngồi máy khác vẫn thấy bot đang làm gì và tự bấm, gõ được trên máy chủ.
  var MAY = false, MAY_TAY = false, mayImg = null, henMay = null, mayUrl = "", mayDang = false, mayLan = 0;
  // Mỗi ô chat một trình duyệt riêng (tab riêng): đổi ô chat thì khung nối lại, chỉ thấy tab của ô chat đó.
  function chatHienTai() { if (RIENG) return RIENG.chat || ""; try { return (window.TISASessions && window.TISASessions.current && window.TISASessions.current()) || ""; } catch (e) { return ""; } }
  function theoChat() {
    if (!mo) return;
    var c = chatHienTai();
    if (c && c !== CHAT) {
      var cho = HS_CHO; thu = 0; clearTimeout(henNoi); MAY_TAY = false; batMay(false);
      if (cho && !CHAT) { CHAT = c; chonHs(cho); return; }     // ô chat vừa có mã: áp dụng trình duyệt anh đã chọn trước đó
      noi(); taiHs();
    }
  }

  function beRong() {
    var w = parseInt(doc("w"), 10), vw = innerWidth;
    if (!(w > 0)) w = Math.round(vw * 0.46);
    return Math.max(380, Math.min(w, Math.round(vw * 0.75)));
  }
  function datBeRong(w) { D.documentElement.style.setProperty("--tkd-w", w + "px"); }

  function gui(o) { if (RIENG && RIENG.xem && !/^(kt|vua)$/.test(o.t)) return; if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function bao(chu, giu) {
    if (!el) return; var b = el.querySelector(".tkd-bao"); if (!b) return;
    b.textContent = chu || ""; b.hidden = !chu; clearTimeout(bao.t); clearInterval(demNoi);
    if (chu && !giu) bao.t = setTimeout(function () { b.hidden = true; }, 3500);
  }

  // 20/12/2026: mất đường thì nói ĐÚNG lý do máy chủ vừa báo (Chrome chưa bật, chưa bấm Cho phép...) kèm nút Nối lại. Trước đây câu
  // "Mất kết nối trình duyệt" đè mất lý do, và khung nối lại mỗi giây làm Chrome bật hộp hỏi liên tục.
  var demNoi = null, loiCuoi = null;
  function baoMat(chu, giay) {
    if (!el) return; var b = el.querySelector(".tkd-bao"); if (!b) return;
    bao(chu, true);
    var p = D.createElement("div"), s = D.createElement("small"), n = D.createElement("button");
    p.style.cssText = "margin-top:8px;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;pointer-events:auto";
    n.type = "button"; n.className = "tkd-nut cam"; n.textContent = "Nối lại ngay";
    n.onclick = function (e) { e.stopPropagation(); thu = 0; noi(); };
    if (giay > 0) {
      var con = giay; s.textContent = "Tự nối lại sau " + con + " giây"; p.appendChild(s);
      demNoi = setInterval(function () { con--; if (con < 1) { clearInterval(demNoi); return; } s.textContent = "Tự nối lại sau " + con + " giây"; }, 1000);
    }
    p.appendChild(n); b.appendChild(p);
  }

  /* ------------------------------------------------------------ dựng khung */
  function ic(d) { return "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + d + "</svg>"; }
  var I = {
    ngam: ic("<rect x='3' y='4' width='18' height='16' rx='3'/><path d='M3 9h18M7 6.5h.01M10 6.5h.01'/>"),
    chrome: ic("<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='3.4'/><path d='M12 8.6h8.3M9.1 13.8 5 6.6M14.9 13.8l-4.1 7.1'/>"),
    may: ic("<rect x='3' y='4' width='18' height='12' rx='2'/><path d='M8 20h8M12 16v4'/>"),
    xuong: ic("<path d='m6 9 6 6 6-6'/>"), hoi: ic("<circle cx='12' cy='12' r='9'/><path d='M9.4 9.3a2.7 2.7 0 1 1 3.9 2.6c-.8.4-1.3 1-1.3 1.9M12 17h.01'/>"),
    them: ic("<path d='M5 12h.01M12 12h.01M19 12h.01' stroke-width='3'/>"), dong: ic("<path d='M6 6l12 12M18 6 6 18'/>"), cong: ic("<path d='M12 5v14M5 12h14'/>"),
    lui: ic("<path d='m15 5-7 7 7 7'/>"), toi: ic("<path d='m9 5 7 7-7 7'/>"), tai: ic("<path d='M20 11a8 8 0 1 0-2.3 6M20 5v6h-6'/>"), nha: ic("<path d='m4 11 8-7 8 7M6 10v9h12v-9'/>"),
    tim: ic("<circle cx='11' cy='11' r='6.5'/><path d='m20 20-4-4'/>"), khoa: ic("<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>"),
    dan: ic("<rect x='6' y='5' width='12' height='16' rx='2'/><path d='M9 5V3h6v2'/>"), vua: ic("<path d='M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5'/>"), cd: ic("<path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/>"),
    tick: ic("<path d='m5 12.5 4.5 4.5L19 7.5'/>"), luu: ic("<path d='M12 8v5M12 16.5h.01'/><circle cx='12' cy='12' r='9'/>")
  };
  function dung() {
    css();
    el = D.createElement("div"); el.className = "tkd"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Trình duyệt của AI");
    el.innerHTML =
      "<div class='tkd-keo' title='Kéo để đổi bề rộng'></div>" +
      "<div class='tkd-dau'><button type='button' class='tkd-loai' data-m='loai' aria-haspopup='menu' aria-expanded='false' title='Đổi nơi AI làm việc'></button>" +
        "<button type='button' class='tkd-ic tkd-gthich' data-k='giai_thich' title='Trình duyệt ngầm và Google Chrome khác nhau thế nào' aria-label='Trình duyệt ngầm và Google Chrome khác nhau thế nào'>" + I.hoi + "<span>Khác nhau thế nào?</span></button><div class='tkd-gian'></div>" +
        "<button type='button' class='tkd-ic' data-m='them' aria-haspopup='menu' aria-expanded='false' title='Thêm' aria-label='Thêm'>" + I.them + "</button>" +
        "<button type='button' class='tkd-ic tkd-dong' data-k='dong' title='Đóng khung trình duyệt' aria-label='Đóng khung trình duyệt'>" + I.dong + "<span>Đóng</span></button></div>" +
      "<div class='tkd-tabs'></div>" +
      "<div class='tkd-thanh'>" +
        "<button type='button' class='tkd-ic' data-k='lui' title='Lùi' aria-label='Lùi' disabled>" + I.lui + "</button>" +
        "<button type='button' class='tkd-ic' data-k='toi' title='Tới' aria-label='Tới' disabled>" + I.toi + "</button>" +
        "<button type='button' class='tkd-ic' data-k='tai' title='Tải lại' aria-label='Tải lại'>" + I.tai + "</button>" +
        "<button type='button' class='tkd-ic' data-k='nha' title='Trang chủ: các tài khoản đã đăng nhập' aria-label='Trang chủ'>" + I.nha + "</button>" +
        "<div class='tkd-dcb'>" + I.tim + "<input class='tkd-dc' type='text' spellcheck='false' autocomplete='off' autocapitalize='off' inputmode='url' placeholder='Gõ địa chỉ hoặc điều cần tìm' aria-label='Địa chỉ trang'></div>" +
      "</div>" +
      "<div class='tkd-mk-nhac' hidden></div>" +
      "<div class='tkd-may-thanh'><button type='button' class='tkd-nut' data-k='che_td'>Về trình duyệt</button><input data-may-chu placeholder='Gõ chữ gửi vào máy rồi Enter' aria-label='Gõ vào máy chủ'>" +
        "<button type='button' class='tkd-nut' data-mk='enter'>Enter</button><button type='button' class='tkd-nut' data-mk='escape'>Esc</button>" +
        "<button type='button' class='tkd-nut' data-mk='cmd+a'>⌘A</button><button type='button' class='tkd-nut' data-mk='tab'>Tab</button>" +
        "<button type='button' class='tkd-nut tkd-mk' data-mo-khoa title='Máy đang khóa màn hình: TISA Agent gõ mật khẩu máy (cất trong Keychain của máy đó) để mở'>Mở khóa máy</button>" +
        "<div class='tkd-mk-o' hidden><input type='password' data-mk-pw autocomplete='current-password' placeholder='Mật khẩu đăng nhập của máy' aria-label='Mật khẩu máy chủ'>" +
        "<button type='button' class='tkd-nut cam' data-mk-luu>Lưu và mở khóa</button><small>Kiểm đúng với máy rồi cất vào Keychain của máy đó, không nằm trong chat. Chỉ nhập một lần.</small></div></div>" +
      "<div class='tkd-man' tabindex='-1'><canvas class='tkd-hinh' role='img' aria-label='Màn hình trình duyệt của AI'></canvas><img class='tkd-may' alt='Màn hình máy chủ'><textarea class='tkd-go' aria-label='Gõ vào trang' autocapitalize='off' autocomplete='off' spellcheck='false'></textarea><div class='tkd-nha' hidden></div><div class='tkd-bao' role='status' hidden></div><div class='tkd-duoi'></div></div>" +
      "<div class='tkd-chan'></div><div class='tkd-menu' role='menu' hidden></div><div class='tkd-gt' role='dialog' aria-label='Trình duyệt ngầm và Google Chrome' hidden></div>";
    D.body.appendChild(el);
    man = el.querySelector(".tkd-man"); img = man.querySelector("canvas"); go = man.querySelector(".tkd-go"); mayImg = man.querySelector(".tkd-may");
    noiSuKien(); noiMay(); veDau(); veQuyen();
  }
  function dat(o, h) { if (o && o.__sig !== h) { o.innerHTML = h; o.__sig = h; } }      // chỉ dựng lại khi nội dung thật sự đổi: trạng thái về mỗi vài giây, dựng lại mãi làm nút chớp và mất con trỏ

  // Đầu khung: đang làm ở trình duyệt nào.
  function tenHs() { var t = ""; (HS.ds || []).forEach(function (x) { if (x.thu_muc === HS.ho_so) t = x.ten || x.thu_muc; }); return t; }
  function laChrome() { return NGOAI || HS.loai === "chrome"; }
  function veDau() {
    if (!el) return;
    var b = el.querySelector(".tkd-loai"), k = MAY ? "m" : laChrome() ? "c" : "";
    b.className = "tkd-loai" + (k ? " " + k : "");
    dat(b, "<i>" + (MAY ? I.may : k ? I.chrome : I.ngam) + "</i><span>" + (MAY ? "Màn hình máy tính" : k ? "Google Chrome" + (tenHs() ? ": " + esc(tenHs()) : "") : "Trình duyệt ngầm") + "</span>" + I.xuong);
  }
  function trong() { return !TT.url || TT.url === "about:blank" || /^data:/.test(TT.url) || /^(chrome|edge|brave):\/\/new-?tab/.test(TT.url); }
  function chuDau(t) { try { var h = new URL(t.url).hostname.replace(/^(www|m|web|business|accounts|login)\./, ""); return h ? h[0] : ""; } catch (e) { return ""; } }

  function veTabs() {
    if (!el) return;
    var ds = TT.tabs || [], h = ds.map(function (t) {
      var rong = !t.url || t.url === "about:blank" || /^data:/.test(t.url), c = rong ? "" : chuDau(t);
      return "<div class='tkd-tab" + (t.id === TT.tab ? " on" : "") + "' data-tab='" + esc(t.id) + "' title='" + esc(rong ? "Trang chủ" : t.url) + "'><i>" + (c ? esc(c) : I.nha) + "</i><span>" + esc(rong ? "Trang chủ" : t.tieu_de || "Trang mới") + "</span><b data-dong='" + esc(t.id) + "' title='Đóng trang' role='button' aria-label='Đóng trang'>×</b></div>";
    }).join("") + "<button type='button' class='tkd-ic' data-k='tab_moi' title='Mở trang mới' aria-label='Mở trang mới'>" + I.cong + "</button>";
    dat(el.querySelector(".tkd-tabs"), h);
    var dc = el.querySelector(".tkd-dc");
    if (D.activeElement !== dc) dc.value = trong() ? "" : TT.url;      // trang chủ không hiện địa chỉ
    el.querySelector("[data-k=lui]").disabled = !TT.lui;
    el.querySelector("[data-k=toi]").disabled = !TT.toi;
    el.querySelector(".tkd-thanh [data-k=nha]").hidden = laChrome();      // về trang chủ ở Google Chrome là một trang trắng: bỏ nút
    veDau(); veNha(); veNhac();
  }

  // Trang đang có ô mật khẩu: nhắc anh tự gõ, kèm nút Dán (điện thoại và VPS không dán thẳng vào hình được).
  function veNhac() {
    if (!el) return;
    var o = el.querySelector(".tkd-mk-nhac"), co = SAN && !MAY && (DAN || (TT.mk && !trong()));
    o.hidden = !co; if (!co) return;
    dat(o, I.khoa + (DAN ? "<input " + (TT.mk ? "type='password'" : "type='text'") + " data-dan-o autocomplete='off' placeholder='Dán vào đây rồi Enter' aria-label='Dán chữ vào trang'><button type='button' class='tkd-nut cam' data-k='dan_gui'>Đưa vào trang</button><button type='button' class='tkd-nut' data-k='dan_thoi'>Thôi</button>"
      : "<span>Anh tự gõ mật khẩu ngay trên trang. AI không đọc và không lưu ô này.</span><button type='button' class='tkd-nut' data-k='dan'>Dán</button>"));
  }
  function guiChu(s) { if (MAY) mayGui({ t: "chu", s: s }); else gui({ t: "chu", s: s }); }
  function danChu() {
    function tay() { DAN = true; veNhac(); var i = el && el.querySelector("[data-dan-o]"); if (i) i.focus(); }
    if (!(navigator.clipboard && navigator.clipboard.readText)) return tay();
    navigator.clipboard.readText().then(function (s) { if (s) { guiChu(s); go.focus({ preventScroll: true }); } else bao("Chưa có gì để dán."); }, tay);
  }
  function danGui() { var i = el.querySelector("[data-dan-o]"), s = i ? i.value : ""; if (i) i.value = ""; DAN = false; veNhac(); if (s) guiChu(s); go.focus({ preventScroll: true }); }

  /* Trang chủ của trình duyệt ngầm, vẽ ngay trong khung (không phải trang web): mở nhanh, tài khoản nào đã đăng nhập, đang cài, thiếu thư viện. */
  var DV = [["fb", "Facebook", "https://www.facebook.com/", "#1877f2", "f"], ["fb", "Quảng cáo Facebook", "https://adsmanager.facebook.com/", "#0a5cc2", "Q"], ["fb", "Meta Business", "https://business.facebook.com/", "#0668e1", "M"],
    ["gg", "Google", "https://accounts.google.com/", "#d93025", "G"], ["gg", "YouTube Studio", "https://studio.youtube.com/", "#e62117", "Y"], ["tt", "TikTok", "https://www.tiktok.com/login", "#111318", "T"],
    ["ig", "Instagram", "https://www.instagram.com/", "#c13584", "I"], ["zl", "Zalo OA", "https://oa.zalo.me/", "#0068ff", "Z"], ["cv", "Canva", "https://www.canva.com/", "#7d2ae8", "C"]];
  function veNha() {
    if (!el) return;
    var o = el.querySelector(".tkd-nha"), hien = !MAY && (!!CAI || (SAN && !RIENG && trong()));
    if (o.hidden === hien) { o.hidden = !hien; if (hien) taiTk(); }
    if (!hien) return;
    var h;
    if (CAI) {
      var pt = Math.max(0, Math.min(100, Math.round(+CAI.phan_tram || 0)));
      h = "<div class='tkd-the'><h2>" + esc(CAI.ten || "Đang chuẩn bị trình duyệt ngầm") + "</h2><p>" + esc(CAI.chu || "") + "</p>" +
        (CAI.lenh ? "<div class='hang'><button type='button' class='tkd-nut cam' data-k='thu_lai'>Thử lại</button></div><details class='tkd-tay'><summary>Cách làm tay, khi thử lại vẫn không được</summary><p>Mở cửa sổ dòng lệnh của VPS, dán lệnh này rồi bấm Enter, chỉ làm một lần.</p><pre>" + esc(CAI.lenh) + "</pre><button type='button' class='tkd-nut' data-k='chep_lenh'>Chép lệnh</button></details>"
          : CAI.hong ? "<div class='hang'><button type='button' class='tkd-nut cam' data-k='thu_lai'>Thử lại</button></div>"
          : "<div class='tkd-vach" + (pt ? " co" : "") + "' role='progressbar' aria-label='Đang cài'" + (pt ? " aria-valuenow='" + pt + "'" : "") + "><i" + (pt ? " style='width:" + pt + "%'" : "") + "></i></div>") + "</div>";
    } else if (laChrome() && KHOAN) {
      h = "<div class='tkd-the'><h2>" + (KHOAN.loi ? "Chưa mở được Google Chrome" : "Đã chọn Google Chrome" + (tenHs() ? ", hồ sơ " + esc(tenHs()) : "")) + "</h2><p>" +
        (KHOAN.loi ? esc(KHOAN.loi) : "Chưa có gì được mở. Anh giao việc trong ô chat như bình thường, tới lúc cần AI mới mở đúng trang đó trong Chrome và khung này chiếu lại cho anh xem. Muốn xem ngay một trang thì gõ địa chỉ ở trên.") + "</p>" +
        "<div class='hang'>" + (KHOAN.loi ? "<button type='button' class='tkd-nut cam' data-k='giai_thich'>Cách bật cho Chrome</button><button type='button' class='tkd-nut' data-cd='r'>Dùng trình duyệt ngầm</button>"
          : "<button type='button' class='tkd-nut' data-cd='r'>Dùng trình duyệt ngầm</button><button type='button' class='tkd-nut' data-k='giai_thich'>Khác nhau thế nào?</button>") + "</div></div>";
    } else if (laChrome()) {
      h = "<div class='tkd-the'><h2>AI đang dùng Google Chrome của anh</h2><p>Trang mở ở cửa sổ Chrome bên ngoài" + (tenHs() ? ", hồ sơ " + esc(tenHs()) : "") + ". Khung này chiếu lại trang của việc đang làm. Gõ địa chỉ ở trên, hoặc giao việc trong ô chat.</p>" +
        "<div class='hang'><button type='button' class='tkd-nut cam' data-cd='r'>Chuyển sang trình duyệt ngầm</button><button type='button' class='tkd-nut' data-k='giai_thich'>Khác nhau thế nào?</button></div></div>";
    } else {
      var dn = TK.dv || {};
      h = "<div class='tkd-nha-trong'><h2>Mở trang cần làm việc</h2><p>Đăng nhập một lần ngay trong khung này, lần sau AI vào thẳng.</p>" +
        "<div class='tkd-o'>" + DV.map(function (x, i) {
          return "<button type='button' data-dv='" + i + "'><i style='background:" + x[3] + "'>" + x[4] + "</i><span><b>" + x[1] + "</b><small" + (dn[x[0]] ? " class='co'>Đã đăng nhập" : ">" + (dn[x[0]] === false ? "Bấm để đăng nhập" : "Mở trang")) + "</small></span></button>";
        }).join("") + "</div>" +
        ((TK.mien || []).length ? "<h3>Tài khoản đang giữ đăng nhập</h3><div class='tkd-chips'>" + TK.mien.map(function (m) {
          return RA === m ? "<span class='tkd-chip hoi'><button type='button' data-ra-ok='" + esc(m) + "'>Đăng xuất khỏi " + esc(m) + "</button><button type='button' data-ra=''>Thôi</button></span>"
            : "<span class='tkd-chip'><button type='button' data-mo-mien='" + esc(m) + "' title='Mở " + esc(m) + "'>" + esc(m) + "</button><button type='button' data-ra='" + esc(m) + "' title='Đăng xuất khỏi " + esc(m) + "' aria-label='Đăng xuất khỏi " + esc(m) + "'>×</button></span>";
        }).join("") + "</div>" : "") +
        "<div class='tkd-ghi'>" + I.khoa + "<div>Mật khẩu và mã xác nhận anh tự gõ, chữ đi thẳng vào trang web. AI không đọc, không lưu. AI cũng không tự thanh toán.<br><button type='button' class='tkd-lk' data-k='giai_thich'>Trình duyệt ngầm khác Google Chrome thế nào?</button></div></div></div>";
    }
    dat(o, h);
  }
  function taiTk() {
    if (laChrome()) return;
    api("/trinh-duyet/khung/tai-khoan?chat=" + encodeURIComponent(CHAT || "")).then(function (d) { if (d && d.ok) { TK = d; TK.luc = 1; MAN_HINH = d.man_hinh !== false; veNha(); } });
  }
  function moTrang(url, ten) { if (!SAN) return; bao("Đang mở " + (ten || "trang") + "..."); gui({ t: "di", url: url }); TT.url = url; veNha(); go.focus({ preventScroll: true }); }

  /* Chân khung: AI đang ở mức nào, vừa làm gì, đang chờ anh việc gì. */
  var MUC = [["toan_quyen", "Toàn quyền", "AI tự bấm, gõ, đăng, gửi tới khi xong, không hỏi lại."],
    ["quan_trong", "Hỏi bước quan trọng", "AI tự làm, chỉ hỏi trước khi đăng, gửi, xóa."], ["hoi_het", "Hỏi mọi bước", "AI hỏi trước từng lần bấm, gõ. Chậm nhất."]];
  var TEN_MUC = { toan_quyen: "AI toàn quyền", quan_trong: "AI hỏi bước quan trọng", hoi_het: "AI hỏi mọi bước" };
  // Việc AI vừa làm, nói bằng lời thường. mo_ta của máy chủ đã là câu tiếng Việt; thiếu thì dịch tên việc.
  var VIEC = { open: "mở trang", new_tab: "mở tab mới", look: "xem trang", tim: "tìm chỗ cần bấm", bieu_mau: "đọc biểu mẫu", screenshot: "chụp ảnh trang", click: "bấm", double_click: "bấm đúp", right_click: "bấm chuột phải", hover: "rê chuột", drag: "kéo thả",
    type: "gõ chữ", select: "chọn trong danh sách", press: "nhấn phím", press_enter: "nhấn Enter", scroll: "cuộn trang", upload: "đưa tệp lên", download: "tải tệp về", download_xem: "xem tệp đã tải", luu_pdf: "lưu trang thành PDF", zoom: "phóng to, thu nhỏ", dien_bieu_mau: "điền biểu mẫu",
    dan_ma: "chuyển mã sang ô khác", back: "quay lại trang trước", forward: "sang trang sau", reload: "tải lại trang", tabs: "xem các trang đang mở", switch_tab: "sang trang khác", close_tab: "đóng trang", wait: "chờ trang", wait_user: "chờ anh", gui_live: "trả lời bình luận", doc_live: "đọc bình luận" };
  function cauVua(nk) {
    if (nk.ket_qua === "lỗi") return "Bước vừa rồi chưa được" + (VIEC[nk.op] ? " (" + VIEC[nk.op] + ")" : "") + ", AI đang thử cách khác";
    if (nk.op === "wait_user") return "Vừa chờ anh: " + (nk.mo_ta || "làm một bước");
    if (nk.op === "open" && nk.mo_ta) return "Vừa làm: mở " + nk.mo_ta.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    return "Vừa làm: " + (nk.mo_ta && nk.mo_ta !== nk.op ? nk.mo_ta : (VIEC[nk.op] || "một bước trên trang") + (nk.ten ? " " + nk.ten : ""));
  }
  function veQuyen() {
    if (!el) return;
    var c = el.querySelector(".tkd-chan"), cur = ST.muc || "toan_quyen", nk = (ST.nhat_ky || [])[(ST.nhat_ky || []).length - 1], cho = ST.cho_nguoi, dy = (ST.cho_duyet || [])[0];
    var goi = !ST.dung && !!(cho || dy), h;
    c.classList.toggle("goi", goi);
    if (goi && dy) h = "<div class='tkd-vua'><b>AI xin duyệt:</b> " + esc(dy.mo_ta || dy.op) + (dy.ten ? " (" + esc(dy.ten) + ")" : "") + (dy.host ? " trên " + esc(dy.host) : "") + "</div><button type='button' class='tkd-nut' data-duyet='" + esc(dy.id) + "' data-ok='0'>Không</button><button type='button' class='tkd-nut cam' data-duyet='" + esc(dy.id) + "' data-ok='1'>Duyệt</button>";
    else if (goi) h = "<div class='tkd-vua'><b>AI đang chờ anh" + (cho.chat && cho.chat !== CHAT ? " ở ô chat khác" : "") + ":</b> " + esc(cho.ly_do || "làm bước này") + "</div>" +
        (SAN && cho.tab && cho.tab !== TT.tab && cho.ngam && !cho.chat && !laChrome() ? "<button type='button' class='tkd-nut' data-k='xem_cho' data-id='" + esc(cho.tab) + "'>Mở trang đó</button>" : "") + "<button type='button' class='tkd-nut cam' data-k='nguoi_xong'>Anh làm xong rồi</button>";
    else h = "<button type='button' class='tkd-muc" + (ST.dung ? " nghi" : cur === "toan_quyen" ? " tq" : "") + "' data-m='muc' aria-haspopup='menu' aria-expanded='" + (MENU === "muc") + "' title='Mức tự làm của AI'><i></i>" + (ST.dung ? "AI đang dừng" : TEN_MUC[cur] || TEN_MUC.toan_quyen) + I.xuong + "</button>" +
        "<div class='tkd-vua an-hep' title='" + esc(nk ? nk.mo_ta : "") + "'>" + (cur === "toan_quyen" && ST.muc_den ? "Toàn quyền tới " + new Date(ST.muc_den * 1000).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + ". " : "") +
        esc(ST.dung ? "Bấm Cho AI làm tiếp khi anh sẵn sàng" : nk && (nk.mo_ta || nk.op) ? cauVua(nk) : "Giao việc trong ô chat, AI làm ngay ở khung này") + "</div><div class='tkd-gian'></div>" +
        (ST.dung ? "<button type='button' class='tkd-nut cam' data-k='tiep'>Cho AI làm tiếp</button>" : "<button type='button' class='tkd-nut do' data-k='dungai'>Dừng AI</button>");
    dat(c, h);
  }
  // Một mức cho cả trình duyệt và điều khiển máy tính (gõ phím, bấm chuột thật): chọn Toàn quyền ở khung là bot không hỏi nữa ở cả hai.
  // Quyền xóa tệp luôn giữ tắt.
  function datMuc(v, phut) {
    ST.muc = v; ST.dung = v === "toan_quyen" ? false : ST.dung; veQuyen();
    Promise.all([api("/trinh-duyet/muc", { muc: v, phut: phut }),
      api("/may-ai/trang-thai").then(function (sm) { return (sm && sm.ho_tro === false) ? 0 : Promise.all([api("/may-ai/muc", { muc: v, phut: phut }), api("/may-ai/cho-xoa", { phut: 0 })]); }).catch(function () {})
    ]).then(taiTT);
  }

  /* Bảng chọn thả xuống: nơi AI làm việc, việc khác, mức tự làm. */
  function mucMenu(o) { return "<button type='button' role='menuitem' class='m" + (o.on ? " on" : "") + "' " + o.a + (o.tat ? " disabled" : "") + ">" + (o.ic || "") + "<span><b>" + o.ten + (o.nhan ? "<em>" + o.nhan + "</em>" : "") + "</b>" + (o.chu ? "<small>" + o.chu + "</small>" : "") + "</span>" + (o.on ? "<svg class='tick'" + I.tick.slice(4) : "") + "</button>"; }
  function noiDungMenu(k) {
    if (k === "muc") return MUC.map(function (m) { return mucMenu({ a: "data-muc='" + m[0] + "'", on: (ST.muc || "toan_quyen") === m[0], ten: m[1], nhan: m[0] === "toan_quyen" ? "Mặc định" : "", chu: m[2] }); }).join("") +
      "<hr><div class='chu'>Áp dụng cho trình duyệt và khi AI dùng chuột, bàn phím của máy. Mức nào thì mật khẩu, mã OTP, số thẻ và thanh toán vẫn do anh tự làm.</div>";
    if (k === "them") {
      var nhieu = (TT.tabs || []).length > 1;
      return (laChrome() ? "" : mucMenu({ a: "data-k='nha'", ic: I.nha, ten: "Trang chủ và tài khoản", chu: "Xem trang nào đã đăng nhập, đăng xuất khi cần." })) +
        mucMenu({ a: "data-k='dan'", ic: I.dan, ten: "Dán chữ vào trang", chu: "Dán vào ô đang chọn trên trang." }) +
        (NGOAI ? "" : mucMenu({ a: "data-k='vua'", ic: I.vua, on: vua, ten: "Vừa khung", chu: "Bật: chữ to, trang dàn theo khung. Tắt: xem như màn hình máy tính." })) +
        (nhieu ? mucMenu({ a: "data-k='dong_het'", ic: I.dong, ten: "Đóng các trang khác", chu: "Chỉ giữ lại trang đang xem." }) : "") +
        (window.TISATrinhDuyet ? mucMenu({ a: "data-k='cai_dat'", ic: I.cd, ten: "Cài đặt trình duyệt", chu: "Nhiều trình duyệt cho nhiều tài khoản, nhật ký AI." }) : "");
    }
    var chrome = !MAY && (laChrome() || CHON_CHROME), het = HS.ds && !HS.ds.length;
    return mucMenu({ a: "data-cd='r'", ic: I.ngam, on: !MAY && !chrome, ten: "Trình duyệt ngầm", nhan: "Nên dùng", chu: "Nằm ngay trong khung này, không mở cửa sổ nào ra ngoài." }) +
      mucMenu({ a: "data-cd='c'", ic: I.chrome, on: chrome, tat: het, ten: "Google Chrome của anh", chu: het ? "Máy đang chạy TISA Agent không có Google Chrome nào đã đăng nhập." : "AI mở trang ở cửa sổ Chrome bên ngoài, dùng tài khoản đã đăng nhập sẵn." }) +
      (chrome && !het ? "<label>Hồ sơ Chrome<select data-k='hs' aria-label='Hồ sơ Chrome'>" + moHs() + "</select></label>" : "") +
      (MAN_HINH ? "<hr>" + mucMenu({ a: "data-k='che_may'", ic: I.may, on: MAY, ten: "Xem màn hình máy tính", chu: "Khi AI dùng chuột, bàn phím ngoài trình duyệt." }) : "") +
      "<hr>" + mucMenu({ a: "data-k='giai_thich'", ic: I.hoi, ten: "Hai trình duyệt khác nhau thế nào?" });
  }
  function veMenu() {
    if (!el) return;
    var m = el.querySelector(".tkd-menu");
    el.querySelectorAll("[data-m]").forEach(function (b) { b.setAttribute("aria-expanded", b.getAttribute("data-m") === MENU ? "true" : "false"); });
    if (!MENU) { m.hidden = true; return; }
    var nut = el.querySelector("[data-m='" + MENU + "']"); if (!nut) { MENU = ""; m.hidden = true; return; }
    if (!m.contains(D.activeElement) || D.activeElement.tagName !== "SELECT") dat(m, noiDungMenu(MENU));
    m.hidden = false;
    var K = el.getBoundingClientRect(), r = nut.getBoundingClientRect(), w = m.offsetWidth;
    m.style.left = Math.max(10, Math.min(r.left - K.left, K.width - w - 10)) + "px";
    if (MENU === "muc") { m.style.top = "auto"; m.style.bottom = (K.bottom - r.top + 6) + "px"; } else { m.style.bottom = "auto"; m.style.top = (r.bottom - K.top + 6) + "px"; }
  }
  function dongMenu() { if (MENU) { MENU = ""; veMenu(); } }

  /* Tấm giải thích: hai trình duyệt khác nhau thế nào, khi nào dùng cái nào. */
  function moGt(on) {
    if (!el) return;
    var g = el.querySelector(".tkd-gt"); GT = !!on; g.hidden = !GT; dongMenu();
    if (!GT) { g.__sig = null; go.focus({ preventScroll: true }); return; }
    veGt(); g.querySelector("[data-k=gt_dong]").focus();
  }
  function veGt() {
    if (!GT || !el) return;
    var c = laChrome(), het = HS.ds && !HS.ds.length;
    function li(ds, l) { return ds.map(function (t) { return "<li" + (l ? " class='luu'" : "") + ">" + (l ? I.luu : I.tick) + t + "</li>"; }).join(""); }
    dat(el.querySelector(".tkd-gt"), "<div class='tkd-gt-dau'><h2>Trình duyệt ngầm và Google Chrome</h2><button type='button' class='tkd-ic' data-k='gt_dong' aria-label='Đóng phần giải thích' title='Đóng'>" + I.dong + "</button></div>" +
      "<div class='tkd-gt-than'><div class='tkd-gt-hai'>" +
      "<section class='" + (c ? "" : "on") + "'><header><i>" + I.ngam + "</i>Trình duyệt ngầm<em>Nên dùng</em></header><p>Trình duyệt riêng của TISA Agent, nằm ngay trong khung này. Không mở cửa sổ nào ra màn hình.</p>" +
        "<h4>Lợi ích</h4><ul>" + li(["AI làm việc mà anh vẫn dùng chuột, bàn phím bình thường.", "Đăng nhập một lần trong khung, lần sau AI vào thẳng.", "Tách riêng, không đụng tới Google Chrome của anh.", "Chạy được trên VPS, xem được từ máy khác và điện thoại."]) + "</ul>" +
        "<h4>Dùng khi</h4><p>Việc hằng ngày: đăng bài, trả lời khách, tra cứu, điền biểu mẫu, lấy số liệu, việc chạy lâu.</p><div class='day'></div>" +
        (c ? "<button type='button' class='tkd-nut cam' data-cd='r'>Dùng trình duyệt ngầm</button>" : "<b>Ô chat này đang dùng</b>") + "</section>" +
      "<section class='c" + (c ? " on" : "") + "'><header><i>" + I.chrome + "</i>Google Chrome của anh</header><p>Chính Google Chrome trên máy đang chạy TISA Agent. AI mở thêm trang ở cửa sổ Chrome bên ngoài.</p>" +
        "<h4>Lợi ích</h4><ul>" + li(["Dùng luôn tài khoản anh đã đăng nhập sẵn trong Chrome.", "Dùng được tiện ích đã cài trong Chrome."]) + "</ul>" +
        "<h4>Cần biết</h4><ul>" + li(["Chọn xong chưa mở gì cả. Tới lúc cần AI mới mở trang trong Chrome.", "Lần đầu, mở Chrome vào <b>chrome://inspect/#remote-debugging</b>, bật ô Allow remote debugging. Chrome hỏi thì bấm Cho phép.", "VPS không có Google Chrome."], 1) + "</ul>" +
        "<h4>Dùng khi</h4><p>Trang không cho đăng nhập trong trình duyệt ngầm, hoặc việc cần tiện ích của Chrome.</p><div class='day'></div>" +
        (c ? "<b>Ô chat này đang dùng</b>" : "<button type='button' class='tkd-nut' data-cd='c'" + (het ? " disabled>Máy này không có Chrome" : ">Dùng Google Chrome") + "</button>") + "</section></div>" +
      "<div class='cach'><h3>Đăng nhập trong trình duyệt ngầm, kể cả trên VPS</h3><ol><li>Bấm tên trang ở trang chủ của khung, hoặc gõ địa chỉ ở trên.</li><li>Tự gõ tài khoản, mật khẩu, mã xác nhận ngay trên trang. Dùng điện thoại cũng được.</li><li>Đăng nhập xong thì giao việc trong ô chat. Từ lần sau AI vào thẳng, không hỏi lại.</li></ol></div></div>");
  }

  // Trình duyệt của ô chat: trình duyệt riêng chạy ngầm, hoặc một hồ sơ Chrome đã đăng nhập sẵn của anh (đọc từ Chrome trên máy).
  var HS = { ds: null, loai: "", ho_so: "" };
  var CHON_CHROME = false;      // anh vừa chọn Google Chrome mà chưa chọn hồ sơ: hiện danh sách hồ sơ để chọn
  function moHs() {
    var on = HS.loai === "chrome" ? "c:" + HS.ho_so : "";
    var h = on ? "" : "<option value='' selected>Chọn hồ sơ Chrome...</option>";
    (HS.ds || []).forEach(function (x) {
      var v = "c:" + x.thu_muc;
      h += "<option value='" + esc(v) + "'" + (on === v ? " selected" : "") + ">" + esc(x.ten || x.thu_muc) + (x.email ? " (" + esc(x.email) + ")" : "") + "</option>";
    });
    return h;
  }
  function veHs() { veDau(); veNha(); veMenu(); veGt(); }
  function taiHs() {
    var c = CHAT || chatHienTai();
    return Promise.all([HS.ds ? Promise.resolve(null) : api("/may-ai/chrome-ho-so"), c ? api("/trinh-duyet/khung/chat?chat=" + encodeURIComponent(c)) : Promise.resolve({})]).then(function (r) {
      if (r[0]) HS.ds = r[0].ho_so || [];
      HS.loai = (r[1] || {}).loai || ""; HS.ho_so = (r[1] || {}).ho_so || "";
      veHs();
    });
  }
  var MO_URL = "";        // (V6.28) nơi khác nhờ khung mở sẵn một trang: nối xong thì mở
  var HS_CHO = "";        // (V4.37) chọn trình duyệt khi ô chat CHƯA có mã (Hội thoại mới, Hỏi nhanh): nhớ lại, áp dụng ngay khi ô chat có mã
  function chonHs(v) {
    var c = CHAT || chatHienTai(); if (!v) return;
    if (!c) {
      HS_CHO = v; CHON_CHROME = v !== "r";
      if (v !== "r") { luu("hs_cuoi", v.slice(2)); HS.loai = "chrome"; HS.ho_so = v.slice(2); } else { HS.loai = "rieng"; HS.ho_so = ""; }
      veHs();
      bao(v === "r" ? "Hội thoại này dùng trình duyệt ngầm." : "Đã chọn Google Chrome. Có việc cần tới AI mới mở.", false);
      return;
    }
    HS_CHO = "";
    var body = v === "r" ? { chat: c, loai: "rieng" } : { chat: c, loai: "chrome", ho_so: v.slice(2) };
    if (v !== "r") luu("hs_cuoi", v.slice(2));
    bao("Đang đổi trình duyệt...", true);
    api("/trinh-duyet/khung/chon", body).then(function (r) {
      bao(r && r.ok ? r.tin : ((r && (r.loi || r.error)) || "Chưa đổi được trình duyệt."), !(r && r.ok));
      if (r && r.ok) { CHO = false; CHON_CHROME = false; thu = 0; noi(); }
      taiHs();
    });
  }
  // Nối xong đường tới máy chủ: chiếu được trang rồi (kh = null), hoặc chưa có trang nào, đang chờ việc.
  function sanSang(kh, ngoai) {
    SAN = true; CAI = null; KHOAN = kh; NGOAI = ngoai;
    if (kh) TT = {};
    veTabs(); taiTk();
    if (MO_URL) { gui({ t: "tab_moi", url: MO_URL }); MO_URL = ""; }
  }
  // Khung mượn: chưa đúng trang cần làm thì đi tới, một lần cho mỗi lượt mở. Đang ở đúng trang (đăng nhập dở, TISA vừa dùng) thì để nguyên.
  function moRieng() {
    if (RIENG.xem || !RIENG.url || RIENG.toi) return;
    RIENG.toi = true;
    if (!(RIENG.da && RIENG.da(TT.url))) { bao("Đang mở trang...", true); gui({ t: "di", url: RIENG.url }); setTimeout(function () { bao(""); }, 4000); }
  }
  function datMoi(on) {
    MOI = on; if (!el) return;
    var dc = el.querySelector(".tkd-dc"); dc.placeholder = on ? "Địa chỉ trang mới, rồi Enter" : "Gõ địa chỉ hoặc điều cần tìm";
    if (on) { dc.value = ""; dc.focus(); }
  }
  function taiTT() {
    return api("/trinh-duyet/trang-thai?nhe=1").then(function (d) { ST = d || {}; veQuyen(); if (MENU === "muc") veMenu(); });
  }

  function coTep(n) { return n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  // Anh chọn tệp cho ô tải lên của trang: gửi lên máy chạy TISA Agent rồi đưa vào đúng ô đó.
  function duaTep(ds) {
    if (!ds || !ds.length) return;
    var ma = [], i = 0; hop = null; veHop();
    (function tiep() {
      if (i >= ds.length) { gui({ t: "tep", ma: ma }); bao("Đã đưa " + (ds.length > 1 ? ds.length + " tệp" : ds[0].name) + " vào trang."); return; }
      var f = ds[i++]; bao("Đang đưa " + f.name + " (" + coTep(f.size) + ")...", true);
      fetch("/trinh-duyet/khung/tep?ten=" + encodeURIComponent(f.name), { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/octet-stream" }, body: f }).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.ok) { ma.push(r.ma); tiep(); } else bao((r && (r.loi || r.error)) || "Chưa đưa được tệp lên.", false);
      }, function () { bao("Đứt mạng giữa chừng, anh chọn lại tệp."); });
    })();
  }

  // Hộp hỏi của trang và dòng "Đã tải về" nằm hai chỗ riêng, dòng tải về ở trên. Trước đây chung một chỗ: tệp vừa tải xong là hộp đang hỏi
  // biến mất, chữ anh đang gõ dở trong hộp cũng mất theo.
  function veTai() {
    var c = man && man.querySelector(".tkd-tai"); if (c) c.remove();
    if (!tai || !man) return;
    var d = D.createElement("div"); d.className = "tkd-tai"; d.setAttribute("role", "status");
    d.innerHTML = "<p title='" + esc(tai.ten) + "'><b>Đã tải về:</b> " + esc(tai.ten) + (tai.co ? " (" + coTep(tai.co) + ")" : "") + "</p><a class='tkd-nut cam' download href='/trinh-duyet/khung/tai-ve?ten=" + encodeURIComponent(tai.ten) + "'>Lưu về máy này</a><button type='button' class='tkd-nut' data-tai-dong>Đóng</button>";
    var o = man.querySelector(".tkd-duoi"); o.insertBefore(d, o.firstChild);
  }
  function veHop() {
    if (RIENG && RIENG.xem) return;
    var c = man && man.querySelector(".tkd-hop"); if (c) c.remove();
    if (!hop || !man) return;
    var o = man.querySelector(".tkd-duoi");
    var d = D.createElement("div"); d.className = "tkd-hop"; d.setAttribute("role", "alertdialog");
    if (hop.kieu === "tep") {
      d.innerHTML = "<p><b>Trang muốn anh chọn tệp.</b> Tệp lấy từ máy anh đang ngồi.</p><button type='button' class='tkd-nut' data-tep-thoi>Thôi</button><button type='button' class='tkd-nut cam' data-tep-chon>Chọn tệp</button><input type='file' hidden" + (hop.nhieu ? " multiple" : "") + ">";
      o.appendChild(d); return;
    }
    d.innerHTML = "<p>Trang hỏi: <b>" + esc(hop.kieu === "beforeunload" ? "Rời khỏi trang này? Nội dung đang soạn có thể mất." : hop.chu) + "</b></p>" + (hop.kieu === "prompt" ? "<input data-hop-chu aria-label='Trả lời trang'>" : "") +
      (hop.kieu !== "alert" ? "<button type='button' class='tkd-nut' data-hop='0'>Hủy</button>" : "") + "<button type='button' class='tkd-nut cam' data-hop='1'>Đồng ý</button>";
    o.appendChild(d);
  }

  /* ------------------------------------------------------------ kết nối */
  function kichThuoc() {
    if (!man) return { t: "kt", w: 0, h: 0, dpr: window.devicePixelRatio || 1, vua: vua };   // khung chưa dựng xong (báo lỗi null trên điện thoại)
    var r = man.getBoundingClientRect();
    if (RIENG) {       // chỉ xem thì giữ nguyên cỡ trang TISA đang làm; trên điện thoại trang Facebook cần ít nhất 500 điểm ngang, hẹp hơn là cụt chữ
      var k = Math.max(1, 500 / (r.width || 500));
      return { t: "kt", w: Math.round(r.width * k), h: Math.round(r.height * k), dpr: (window.devicePixelRatio || 1) / k, vua: !RIENG.xem };
    }
    return { t: "kt", w: Math.round(r.width), h: Math.round(r.height), dpr: window.devicePixelRatio || 1, vua: vua };
  }
  function noi() {
    if (!mo) return;
    clearTimeout(henNoi);
    CHAT = chatHienTai();
    var u = (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/trinh-duyet/khung/ws?chat=" + encodeURIComponent(CHAT) + (CHO ? "&cho=1" : "");
    TT = {}; SAN = false; KHOAN = null; NGOAI = false; DAN = false; if (el) { datMoi(false); veTabs(); }
    if (!CAI) bao("Đang nối trình duyệt...", true);
    if (ws) { var cu = ws; ws = null; try { cu.close(); } catch (e) {} }      // chỉ giữ MỘT kết nối: kết nối cũ còn sống sẽ vẽ tab của ô chat khác
    try { ws = new WebSocket(u); } catch (e) { henNoi = setTimeout(noi, 3000); return; }
    var w = ws; loiCuoi = null;
    w.onopen = function () { w.send(JSON.stringify(kichThuoc())); };      // chưa đặt thu = 0 ở đây: mở được đường chưa phải là nối được trình duyệt
    w.onmessage = function (e) {
      if (w !== ws) return;          // tin của kết nối đã bỏ (ô chat trước): không vẽ
      var d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (d.t === "hinh" || d.t === "san_sang" || d.t === "cho") { thu = 0; loiCuoi = null; }
      if (d.t === "hinh") {
        if (d.m) meta = { w: d.m.w || meta.w, h: d.m.h || meta.h };
        veHinh(d.d);
      } else if (d.t === "trang") { var cu0 = trong(); TT = d; KHOAN = null; veTabs(); if (RIENG) moRieng(); else if (trong() && !cu0) taiTk(); }
      else if (d.t === "san_sang") { bao(d.ngoai ? "Đang xem trang TISA Agent mở trong Chrome của anh (chỉ trang của việc này)" : ""); sanSang(null, !!d.ngoai); }
      else if (d.t === "cho") { bao(""); sanSang({ loi: d.loi || "" }, !!d.ngoai); }
      else if (d.t === "cai") { SAN = false; CAI = d; bao(""); veNha(); }
      else if (d.t === "bao") bao(d.chu, !!d.giu);
      else if (d.t === "loi") { loiCuoi = d; if (d.lenh || d.ten) { CAI = { ten: d.ten, chu: d.chu, lenh: d.lenh, hong: true }; bao(""); veNha(); } else { CAI = null; bao(d.chu, true); } }
      else if (d.t === "hop") { hop = d; veHop(); }
      else if (d.t === "hop_dong") { hop = null; veHop(); }
      else if (d.t === "chon_tep") { hop = { kieu: "tep", nhieu: d.nhieu }; veHop(); }
      else if (d.t === "tep") { tai = { ten: d.ten, co: d.co }; veTai(); }
      else if (d.t === "chep") { if (d.s && navigator.clipboard) navigator.clipboard.writeText(d.s).then(function () { bao("Đã chép"); }, function () {}); }
    };
    w.onclose = function (ev) {
      if (ws !== w) return;          // mình tự đóng (đổi ô chat, nối lại): không hẹn nối thêm
      ws = null;
      if (!mo) return;
      if (ev && ev.code === 4401) { bao("Phiên đăng nhập TISA Agent đã hết. Anh tải lại trang rồi đăng nhập lại.", true); return; }
      thu++;
      var l = loiCuoi; loiCuoi = null; SAN = false;
      hop = null; veHop();
      if (l && (l.lenh || l.ten)) return;          // chưa có trình duyệt để mở: tấm hướng dẫn đang hiện, chờ anh bấm Thử lại
      veNha();
      if (l && l.tay) { baoMat(l.chu, 0); return; }          // cần anh bấm Cho phép trên Chrome: chờ anh bấm Nối lại, không tự nối để khỏi bật hộp hỏi liên tục
      var giay = Math.min(30, l ? 5 * thu : thu);
      baoMat(l ? l.chu : "Mất kết nối với máy chủ TISA Agent.", giay);
      henNoi = setTimeout(noi, 1000 * giay);
    };
  }

  // Vẽ khung hình lên canvas: giải mã xong mới thay, không có lúc trống giữa hai khung (đổi img.src liên tục làm khung nháy).
  var soGui = 0, soVe = 0;
  function veHinh(b64) {
    var so = ++soGui, bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var blob = new Blob([u8], { type: "image/jpeg" });
    function ve(nguon, w, h, xong) {
      if (!img || so < soVe) { if (xong) xong(); return; }
      soVe = so;
      if (img.width !== w || img.height !== h) { img.width = w; img.height = h; }
      var cx = img.getContext("2d"); cx.clearRect(0, 0, w, h); cx.drawImage(nguon, 0, 0, w, h);
      if (xong) xong();
      vuaAnh();
    }
    if (window.createImageBitmap) createImageBitmap(blob).then(function (bm) { ve(bm, bm.width, bm.height, function () { if (bm.close) bm.close(); }); }, function () {});
    else { var im = new Image(), u = URL.createObjectURL(blob); im.onload = function () { ve(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(u); }; im.src = u; }
  }
  // Hình nhỏ hơn khung (Chrome của anh, hoặc tắt Vừa khung): phóng cho vừa khung, giữ đúng tỉ lệ.
  function vuaAnh() {
    if (!man || !img || !img.width || !img.height) return;
    var W = man.clientWidth, H = man.clientHeight, k = Math.min(W / img.width, H / img.height);
    img.style.width = Math.floor(img.width * k) + "px"; img.style.height = Math.floor(img.height * k) + "px";
  }

  /* ------------------------------------------------------------ chuột, phím */
  function toaDo(e) {
    var r = img.getBoundingClientRect();
    if (!r.width || !meta.w) return null;
    return { x: (e.clientX - r.left) / r.width * meta.w, y: (e.clientY - r.top) / r.height * meta.h };
  }
  function mods(e) { return (e.altKey ? 1 : 0) | (e.ctrlKey ? 2 : 0) | (e.metaKey ? 4 : 0) | (e.shiftKey ? 8 : 0); }
  var NUT = ["left", "middle", "right"], dangGiu = 0, henDi = 0, diCho = null;
  function lamChuot(kieu, e) {
    var p = toaDo(e); if (!p) return;
    gui({ t: "chuot", kieu: kieu, x: p.x, y: p.y, nut: kieu === "mouseMoved" ? (dangGiu ? "left" : "none") : (NUT[e.button] || "left"), nuts: e.buttons || 0, lan: kieu === "mouseMoved" ? 0 : (e.detail || 1), mods: mods(e) });
  }
  var DAC_BIET = /^(Enter|Backspace|Tab|Escape|Delete|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End|PageUp|PageDown|F5)$/;

  function noiSuKien() {
    el.addEventListener("click", function (e) {
      var mk = e.target.closest("[data-mk]"); if (mk) { mayGui({ t: "phim", key: mk.getAttribute("data-mk") }); return; }
      if (e.target.closest("[data-mo-khoa]")) { moKhoa(); return; }
      if (e.target.closest("[data-mk-luu]")) { luuMatKhau(); return; }
      var cdn = e.target.closest("[data-cd]");
      if (cdn) {
        moGt(false);
        if (cdn.getAttribute("data-cd") === "r") { CHON_CHROME = false; dongMenu(); if (MAY) { MAY_TAY = true; batMay(false); } if (HS.loai !== "rieng" || NGOAI) chonHs("r"); else veHs(); return; }
        if (HS.loai === "chrome" && !HS_CHO && !MAY) { MENU = "loai"; veMenu(); return; }
        if (MAY) { MAY_TAY = true; batMay(false); }
        var cuoi = doc("hs_cuoi"), ds = HS.ds || [], co = ds.filter(function (x) { return x.thu_muc === cuoi; })[0] || (ds.length === 1 ? ds[0] : null);
        if (co) { dongMenu(); chonHs("c:" + co.thu_muc); return; }
        CHON_CHROME = true; MENU = "loai"; veMenu(); return;
      }
      var mb = e.target.closest("[data-m]");
      if (mb) { var km = mb.getAttribute("data-m"); MENU = MENU === km ? "" : km; if (MENU === "loai" && !HS.ds) taiHs(); veMenu(); return; }
      var mu = e.target.closest("[data-muc]"); if (mu) { dongMenu(); if (mu.getAttribute("data-muc") !== ST.muc || ST.dung) datMuc(mu.getAttribute("data-muc"), 0); return; }
      var du = e.target.closest("[data-duyet]"); if (du) { du.disabled = true; api("/trinh-duyet/duyet", { id: du.getAttribute("data-duyet"), ok: du.getAttribute("data-ok") === "1" }).then(taiTT); return; }
      var dv = e.target.closest("[data-dv]"); if (dv) { var x = DV[+dv.getAttribute("data-dv")]; moTrang(x[0] === "gg" && x[1] === "Google" && (TK.dv || {}).gg ? "https://www.google.com/" : x[2], x[1]); return; }
      var mm = e.target.closest("[data-mo-mien]"); if (mm) { moTrang("https://" + mm.getAttribute("data-mo-mien") + "/", mm.getAttribute("data-mo-mien")); return; }
      var ra = e.target.closest("[data-ra]"); if (ra) { RA = ra.getAttribute("data-ra"); veNha(); return; }
      var ro = e.target.closest("[data-ra-ok]");
      if (ro) {
        ro.disabled = true; ro.textContent = "Đang đăng xuất..."; var mien = ro.getAttribute("data-ra-ok");
        api("/trinh-duyet/khung/dang-xuat", { chat: CHAT, mien: mien }).then(function (r) { RA = ""; bao(r && r.ok ? "Đã đăng xuất khỏi " + mien + " trong trình duyệt ngầm." : (r && r.loi) || "Chưa đăng xuất được."); taiTk(); veNha(); });
        return;
      }
      if (e.target.closest("[data-tep-chon]")) { var ct = man.querySelector(".tkd-hop input[type=file]"); if (ct) ct.click(); return; }
      if (e.target.closest("[data-tep-thoi]")) { hop = null; veHop(); return; }
      if (e.target.closest("[data-tai-dong]") || e.target.closest(".tkd-tai a[download]")) { setTimeout(function () { tai = null; veTai(); }, 50); return; }
      var t = e.target.closest("[data-k],[data-tab],[data-dong],[data-hop]"); if (!t) return;
      if (t.hasAttribute("data-dong")) { e.stopPropagation(); gui({ t: "dong_tab", id: t.getAttribute("data-dong") }); return; }
      if (t.hasAttribute("data-tab")) { gui({ t: "tab", id: t.getAttribute("data-tab") }); return; }
      if (t.hasAttribute("data-hop")) { var c = man.querySelector("[data-hop-chu]"); gui({ t: "hop", ok: t.getAttribute("data-hop") === "1", chu: c ? c.value : null }); hop = null; veHop(); return; }
      var k = t.getAttribute("data-k");
      if (k === "hs") return;
      if (k !== "giai_thich") dongMenu();
      if (k === "che_may") { MAY_TAY = true; batMay(true); }
      else if (k === "che_td") { MAY_TAY = true; batMay(false); }
      else if (k === "giai_thich") moGt(!GT);
      else if (k === "gt_dong") moGt(false);
      else if (k === "dong") dong();
      else if (k === "lui" || k === "toi" || k === "tai") gui({ t: k });
      else if (k === "nha") { if (MAY) { MAY_TAY = true; batMay(false); } RA = ""; if (!trong()) gui({ t: "nha" }); taiTk(); }
      else if (k === "tab_moi") { if (laChrome()) datMoi(true); else gui({ t: "tab_moi" }); }      // Google Chrome: không mở tab trắng, hỏi địa chỉ trước
      else if (k === "dong_het") (TT.tabs || []).forEach(function (x) { if (x.id !== TT.tab) gui({ t: "dong_tab", id: x.id }); });
      else if (k === "vua") { vua = !vua; luu("vua", vua ? "1" : "0"); gui({ t: "vua", on: vua }); veTabs(); bao(vua ? "Trang dàn theo bề rộng khung." : "Xem trang như trên màn hình máy tính."); }
      else if (k === "dan") danChu();
      else if (k === "dan_gui") danGui();
      else if (k === "dan_thoi") { DAN = false; veNhac(); }
      else if (k === "cai_dat") { if (window.TISATrinhDuyet) window.TISATrinhDuyet.mo(); }
      else if (k === "thu_lai") { CAI = null; thu = 0; veNha(); noi(); }
      else if (k === "chep_lenh") { var lenh = CAI && CAI.lenh; if (lenh && navigator.clipboard) navigator.clipboard.writeText(lenh).then(function () { t.textContent = "Đã chép"; }, function () { t.textContent = "Bôi đen rồi chép tay"; }); }
      else if (k === "xem_cho") gui({ t: "xem_tab", id: t.getAttribute("data-id") });
      else if (k === "nguoi_xong") { t.disabled = true; api("/trinh-duyet/nguoi-xong", {}).then(taiTT); }
      else if (k === "dungai") { ST.dung = true; veQuyen(); api("/trinh-duyet/dung", {}).then(taiTT); }
      else if (k === "tiep") { ST.dung = false; veQuyen(); api("/trinh-duyet/tiep-tuc", {}).then(taiTT); }
    });
    el.addEventListener("change", function (e) { if (e.target.type === "file") { duaTep([].slice.call(e.target.files || [])); return; } if (e.target.getAttribute("data-k") === "hs") { var v = e.target.value; e.target.blur(); dongMenu(); chonHs(v); } });
    // Bấm ra ngoài hoặc Esc: đóng bảng đang mở. Đang không có bảng nào thì Esc đi vào trang như thường.
    el.addEventListener("mousedown", function (e) { if (MENU && !e.target.closest(".tkd-menu,[data-m]")) dongMenu(); }, true);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.isComposing && e.target.hasAttribute("data-dan-o")) { e.preventDefault(); danGui(); return; }
      if (e.key === "Enter" && !e.isComposing && e.target.hasAttribute("data-hop-chu")) { e.preventDefault(); el.querySelector("[data-hop='1']").click(); return; }
      if (e.key !== "Escape" || !(MENU || GT || DAN)) return;
      e.preventDefault(); e.stopPropagation(); if (MENU) dongMenu(); else if (GT) moGt(false); else { DAN = false; veNhac(); }
    }, true);
    var dc = el.querySelector(".tkd-dc");
    dc.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing && dc.value.trim()) { gui({ t: MOI ? "tab_moi" : "di", url: dc.value }); dc.blur(); } });
    dc.addEventListener("blur", function () { if (MOI) { datMoi(false); dc.value = trong() ? "" : TT.url; } });
    dc.addEventListener("focus", function () { dc.select(); });

    // kéo đổi bề rộng
    el.querySelector(".tkd-keo").addEventListener("mousedown", function (e) {
      e.preventDefault();
      function di(ev) { datBeRong(Math.max(380, Math.min(innerWidth - ev.clientX, innerWidth * 0.75))); }
      function tha() { D.removeEventListener("mousemove", di); D.removeEventListener("mouseup", tha); luu("w", parseInt(getComputedStyle(D.documentElement).getPropertyValue("--tkd-w"), 10) || ""); }
      D.addEventListener("mousemove", di); D.addEventListener("mouseup", tha);
    });

    // chuột
    img.addEventListener("mousedown", function (e) { e.preventDefault(); go.focus({ preventScroll: true }); dangGiu = 1; lamChuot("mousePressed", e); });
    D.addEventListener("mouseup", function (e) { if (!dangGiu) return; dangGiu = 0; lamChuot("mouseReleased", e); });
    img.addEventListener("mousemove", function (e) {
      diCho = e; var now = Date.now();
      if (now - henDi < (dangGiu ? 30 : 90)) return;
      henDi = now; lamChuot("mouseMoved", diCho);
    });
    img.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    man.addEventListener("wheel", function (e) {
      e.preventDefault(); var p = toaDo(e); if (!p) return;
      var k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? man.clientHeight : 1;
      gui({ t: "cuon", x: p.x, y: p.y, dx: e.deltaX * k, dy: e.deltaY * k, mods: mods(e) });
    }, { passive: false });

    // chạm (điện thoại): chạm = bấm, vuốt = cuộn
    var cham = null;
    img.addEventListener("touchstart", function (e) { if (e.touches.length !== 1) return; var t = e.touches[0]; cham = { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, keo: false }; }, { passive: true });
    img.addEventListener("touchmove", function (e) {
      if (!cham || e.touches.length !== 1) return; e.preventDefault();
      var t = e.touches[0], dx = cham.x - t.clientX, dy = cham.y - t.clientY;
      if (Math.abs(t.clientX - cham.x0) + Math.abs(t.clientY - cham.y0) > 8) cham.keo = true;
      var p = toaDo(t); if (p && cham.keo) gui({ t: "cuon", x: p.x, y: p.y, dx: dx * 1.5, dy: dy * 1.5, mods: 0 });
      cham.x = t.clientX; cham.y = t.clientY;
    }, { passive: false });
    img.addEventListener("touchend", function (e) {
      if (!cham) return; var c = cham; cham = null; if (c.keo) return;
      e.preventDefault(); var ev = { clientX: c.x0, clientY: c.y0, button: 0, buttons: 1, detail: 1 };
      go.focus({ preventScroll: true }); lamChuot("mousePressed", ev); ev.buttons = 0; lamChuot("mouseReleased", ev);
    }, { passive: false });

    // phím: chữ (kể cả gõ dấu tiếng Việt) đi qua ô ẩn rồi insertText; phím đặc biệt và phím tắt đi thẳng
    var dangGo = false;
    go.addEventListener("compositionstart", function () { dangGo = true; });
    go.addEventListener("compositionend", function (e) { dangGo = false; if (e.data) guiChu(e.data); go.value = ""; });
    go.addEventListener("input", function (e) { if (dangGo || e.isComposing) return; if (go.value) guiChu(go.value); go.value = ""; });
    go.addEventListener("paste", function (e) { e.preventDefault(); var s = (e.clipboardData || window.clipboardData).getData("text"); if (s) guiChu(s); });
    go.addEventListener("copy", function (e) { e.preventDefault(); gui({ t: "chep" }); });
    go.addEventListener("cut", function (e) { e.preventDefault(); gui({ t: "chep" }); gui({ t: "phim", kieu: "down", key: "x", code: "KeyX", ma: 88, mods: 4 }); });
    function phim(kieu, e) {
      if (e.isComposing || e.keyCode === 229 || dangGo) return;
      var tat = (e.metaKey || e.ctrlKey) && e.key.length === 1;
      if (tat && /^[vc]$/i.test(e.key)) return;        // dán, chép: để trình duyệt của anh lo (sự kiện paste / copy ở trên)
      if (!DAC_BIET.test(e.key) && !tat) return;
      e.preventDefault();
      if (MAY) { if (kieu === "down") { var ten = phimMay(e); if (ten) mayGui({ t: "phim", key: ten }); } return; }
      if (e.key === "F5") { if (kieu === "down") gui({ t: "tai" }); return; }
      gui({ t: "phim", kieu: kieu, key: e.key, code: e.code, ma: e.keyCode, mods: mods(e) });
    }
    go.addEventListener("keydown", function (e) { phim("down", e); });
    go.addEventListener("keyup", function (e) { phim("up", e); });
    man.addEventListener("mousedown", function (e) { if (e.target === man) go.focus({ preventScroll: true }); });

    // đổi cỡ khung thì báo máy chủ (trang dàn lại theo khung)
    if (window.ResizeObserver) new ResizeObserver(function () { vuaAnh(); clearTimeout(henKt); henKt = setTimeout(function () { gui(kichThuoc()); }, 250); }).observe(man);
  }

  /* ------------------------------------------------------------ (V3.44) màn hình máy chủ */
  function mayGui(o) {
    return api("/trinh-duyet/khung/may", o).then(function (r) {
      if (r && r.ok === false) bao(r.tin || "Chưa làm được trên máy chủ.");
      clearTimeout(henMay); henMay = setTimeout(vongMay, 350);
    });
  }
  function phimMay(e) {
    var M = { Enter: "enter", Escape: "escape", Backspace: "backspace", Tab: "tab", Delete: "delete", ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
      Home: "home", End: "end", PageUp: "pageup", PageDown: "pagedown", " ": "space" };
    var k = M[e.key] || (e.key && e.key.length === 1 ? e.key.toLowerCase() : "");
    if (!k) return "";
    var m = (e.metaKey ? "cmd+" : "") + (e.ctrlKey ? "ctrl+" : "") + (e.altKey ? "alt+" : "") + (e.shiftKey ? "shift+" : "");
    return m + k;
  }
  function batMay(on) {
    MAY = !!on;
    if (!el) return;
    el.classList.toggle("may", MAY); man.classList.toggle("may", MAY);
    veDau(); veNha(); veNhac();
    clearTimeout(henMay);
    if (MAY) { bao("Đang xem màn hình máy tính đang chạy TISA Agent. Anh bấm, gõ được trực tiếp.", false); vongMay(); }
  }
  function vuaMay() {
    if (!mayImg || !mayImg.naturalWidth || !man) return;
    var W = man.clientWidth, H = man.clientHeight, k = Math.min(W / mayImg.naturalWidth, H / mayImg.naturalHeight);
    mayImg.style.width = Math.floor(mayImg.naturalWidth * k) + "px"; mayImg.style.height = Math.floor(mayImg.naturalHeight * k) + "px";
  }
  // (V3.44, chủ 22/11) Máy chủ ngủ, sang màn hình khóa: anh bấm Mở khóa máy ngay trong khung từ máy khác.
  var KHOA = { khoa: false, luc: 0, dang: false };
  function xemKhoa() {
    if (Date.now() - KHOA.luc < (KHOA.khoa ? 1500 : 3000)) return;
    KHOA.luc = Date.now();
    api("/trinh-duyet/khung/khoa").then(function (d) {
      if (!el || !d) return;
      var b = el.querySelector("[data-mo-khoa]"); if (!b) return;
      b.hidden = d.ho_tro === false;
      var cu = KHOA.khoa; KHOA.khoa = !!d.khoa;
      b.classList.toggle("khoa", KHOA.khoa);
      // Máy chủ khóa: ô gõ chuyển sang ẩn chữ (anh hay gõ mật khẩu máy vào đây), mở lại thì hiện chữ như cũ.
      var o = el.querySelector("[data-may-chu]");
      if (o && o.type !== (KHOA.khoa ? "password" : "text")) {
        o.type = KHOA.khoa ? "password" : "text";
        o.placeholder = KHOA.khoa ? "Máy chủ đang khóa: gõ mật khẩu máy rồi Enter (chữ được ẩn)" : "Gõ chữ gửi vào máy chủ rồi Enter";
        o.autocomplete = KHOA.khoa ? "off" : "";
      }
      if (KHOA.khoa && !cu) bao("Máy chủ đang ở màn hình khóa. Bấm Mở khóa máy để TISA Agent mở giúp.", true);
    });
  }
  function moKhoa() {
    if (KHOA.dang || !el) return;
    var b = el.querySelector("[data-mo-khoa]"); KHOA.dang = true; b.disabled = true; b.textContent = "Đang mở khóa...";
    bao("Đang mở khóa máy chủ (đánh thức màn hình, gõ mật khẩu từ Keychain)...", true);
    api("/trinh-duyet/khung/mo-khoa", {}).then(function (r) {
      KHOA.dang = false; b.disabled = false; b.textContent = "Mở khóa máy";
      r = r || {};
      bao(r.tin || "Chưa mở khóa được.", !r.ok);
      var o = el && el.querySelector(".tkd-mk-o"); if (o) { o.hidden = !r.can_mat_khau; if (r.can_mat_khau) o.querySelector("input").focus(); }
      KHOA.luc = 0; xemKhoa(); clearTimeout(henMay); henMay = setTimeout(vongMay, 600);
    });
  }
  function luuMatKhau() {
    var o = el && el.querySelector(".tkd-mk-o"); if (!o) return;
    var i = o.querySelector("input"), pw = i.value; if (!pw) { i.focus(); return; }
    var nut = o.querySelector("[data-mk-luu]"); nut.disabled = true;
    api("/mo-khoa/mat-khau", { mat_khau: pw }).then(function (r) {
      i.value = ""; pw = null; nut.disabled = false;
      if (r && r.ok) { o.hidden = true; moKhoa(); }
      else bao((r && (r.loi || r.error)) || "Chưa lưu được mật khẩu.", true);
    });
  }
  function vongMay() {
    clearTimeout(henMay);
    if (!mo || !MAY || !mayImg) return;
    if (D.hidden || mayDang) { henMay = setTimeout(vongMay, 1000); return; }
    xemKhoa();
    mayDang = true;
    var w = Math.round((man.clientWidth || 800) * Math.min(2, window.devicePixelRatio || 1));
    fetch("/trinh-duyet/khung/man-hinh?canh=" + Math.max(640, Math.min(w, 1800)) + "&_=" + (++mayLan), { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error((j && (j.loi || j.detail)) || ("mã " + r.status + (r.status === 404 ? ", máy chủ TISA Agent chưa khởi động lại bản mới" : ""))); }); return r.blob(); })
      .then(function (b) {
        var u = URL.createObjectURL(b);
        mayImg.onload = function () { if (mayUrl && mayUrl !== u) URL.revokeObjectURL(mayUrl); mayUrl = u; vuaMay(); };
        mayImg.src = u;
      }, function (e) { mayImg.removeAttribute("src"); bao("Chưa xem được màn hình máy chủ: " + String(e && e.message || "lỗi") + ". Đang thử lại...", true); })
      .then(function () { mayDang = false; if (mo && MAY) henMay = setTimeout(vongMay, 900); });
  }
  function tiLe(e) {
    var r = mayImg.getBoundingClientRect(); if (!r.width) return null;
    return { rx: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), ry: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  }
  function noiMay() {
    var henBam = 0, lanCuoi = null;
    mayImg.addEventListener("mousedown", function (e) { e.preventDefault(); go.focus({ preventScroll: true }); });
    mayImg.addEventListener("click", function (e) {
      var p = tiLe(e); if (!p) return;
      clearTimeout(henBam); lanCuoi = p;
      henBam = setTimeout(function () { mayGui({ t: "bam", rx: lanCuoi.rx, ry: lanCuoi.ry }); }, 230);     // chờ xem có bấm đúp không
    });
    mayImg.addEventListener("dblclick", function (e) { clearTimeout(henBam); var p = tiLe(e); if (p) mayGui({ t: "bam_doi", rx: p.rx, ry: p.ry }); });
    mayImg.addEventListener("contextmenu", function (e) { e.preventDefault(); var p = tiLe(e); if (p) mayGui({ t: "bam_phai", rx: p.rx, ry: p.ry }); });
    mayImg.addEventListener("wheel", function (e) {
      e.preventDefault(); e.stopPropagation(); var p = tiLe(e); if (!p) return;
      if (Math.abs(e.deltaY) < 4) return;
      mayGui({ t: "cuon", dy: e.deltaY > 0 ? 3 : -3, rx: p.rx, ry: p.ry });
    }, { passive: false });
    mayImg.addEventListener("load", vuaMay);
    if (window.ResizeObserver) new ResizeObserver(vuaMay).observe(man);
    var pwo = el.querySelector("[data-mk-pw]");
    pwo.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); luuMatKhau(); } });
    var o = el.querySelector("[data-may-chu]");
    o.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing) return;
      e.preventDefault();
      var s = o.value; o.value = "";
      (s ? mayGui({ t: "chu", s: s }) : Promise.resolve()).then(function () { if (s) mayGui({ t: "phim", key: "enter" }); else mayGui({ t: "phim", key: "enter" }); });
    });
  }

  /* ------------------------------------------------------------ (V3.44) Chrome máy chủ hỏi "Cho phép gỡ lỗi từ xa?" */
  var glEl = null, glDang = false;
  function veGoLoi(g) {
    if (!g) { if (glEl) glEl.hidden = true; return; }
    css();
    if (!glEl) {
      glEl = D.createElement("div"); glEl.className = "tkd-gl"; glEl.setAttribute("role", "alertdialog");
      D.body.appendChild(glEl);
      glEl.addEventListener("click", function (e) {
        var b = e.target.closest("[data-gl]"); if (!b || glDang) return;
        glDang = true; b.disabled = true; b.textContent = "Đang bấm trên máy chủ...";
        api("/trinh-duyet/khung/go-loi", { cho_phep: b.getAttribute("data-gl") === "1" }).then(function (r) {
          glDang = false; glEl.hidden = true; if (mo) bao((r && r.tin) || "", false);
        });
      });
    }
    if (!glEl.hidden && glEl.getAttribute("data-trinh") === g.trinh) return;
    glEl.setAttribute("data-trinh", g.trinh);
    glEl.innerHTML = "<p><b>" + esc(g.ten_trinh) + " trên máy chủ đang hỏi \"Cho phép gỡ lỗi từ xa?\"</b><br>TISA Agent cần quyền này để làm việc trong Chrome đã đăng nhập của anh. Anh bấm hộ từ đây, không cần ngồi máy chủ. " +
      "Bật Toàn quyền thì lần sau TISA Agent tự bấm.</p><button type='button' class='tkd-nut cam' data-gl='1'>Cho phép</button><button type='button' class='tkd-nut' data-gl='0'>Huỷ</button>";
    glEl.hidden = false;
  }

  /* ------------------------------------------------------------ mở / đóng */
  // opts.cho: tự mở để XEM bot làm (đấu nối MCP/API, bot dùng trình duyệt): đi theo đúng trình duyệt và tab bot đang dùng,
  // chưa có tab thì chờ, không tự mở trình duyệt riêng. Anh bấm nút Trình duyệt thì như cũ (trình duyệt chạy ngầm riêng của khung).
  function moKhung(opts) {
    var cho = !!(opts && opts.cho); if (opts && opts.url) { if (mo && SAN) { gui({ t: "tab_moi", url: opts.url }); return; } MO_URL = opts.url; }
    if (mo) { if (cho !== CHO) { CHO = cho; thu = 0; noi(); } else if (el && !cho) el.querySelector(".tkd-dc").focus(); return; }
    CHO = cho;
    mo = true; if (RIENG) RIENG.toi = false; else luu("mo", "1");
    datBeRong(beRong());
    if (!el) dung(); else el.hidden = false;
    D.body.classList.add("tkd-mo");
    MAY = false; MAY_TAY = false; CAI = null; MENU = ""; GT = false; DAN = false; RA = "";
    if (RIENG) { el.classList.add("rieng"); el.classList.toggle("xem", !!RIENG.xem); if (RIENG.gan) RIENG.gan(el); noi(); return; }
    noi(); taiTT(); taiHs(); henTt = setInterval(function () { if (!D.hidden) taiTT(); }, 4000);
    henChat = setInterval(theoChat, 1000);
    capNhatNut(); baoKhung();
  }
  function dong() {
    if (CHAT) { try { sessionStorage.setItem(LS + "tat:" + CHAT, "1"); } catch (e) {} }      // anh tự đóng: không tự mở lại cho ô chat này
    mo = false; CHO = false; if (!RIENG) luu("mo", "0");
    clearTimeout(henNoi); clearInterval(demNoi); clearInterval(henTt); clearInterval(henChat); clearTimeout(henMay); MAY = false;
    if (mayUrl) { URL.revokeObjectURL(mayUrl); mayUrl = ""; }
    if (ws) { var w = ws; ws = null; try { w.close(); } catch (e) {} }
    if (el) { el.remove(); el = null; man = img = go = mayImg = null; tai = null; }
    D.body.classList.remove("tkd-mo");
    capNhatNut(); baoKhung();
    if (RIENG && RIENG.dong) RIENG.dong();
  }

  /* ------------------------------------------------------------ nút trên thanh khung chat */
  function baoKhung() { try { window.dispatchEvent(new CustomEvent("tisa:khung-trinh-duyet", { detail: { mo: mo } })); } catch (e) {} }
  function capNhatNut() {
    // Chỉ ghi khi khác: ghi thuộc tính mỗi lần quét làm MutationObserver tự kích lại chính nó (vòng lặp nhỏ vô ích).
    D.querySelectorAll(".tkd-mo-nut").forEach(function (b) { var v = mo ? "true" : "false"; if (b.getAttribute("aria-pressed") !== v) b.setAttribute("aria-pressed", v); if (b.classList.contains("on") !== mo) b.classList.toggle("on", mo); });
  }
  function camNut() {
    css();          // nút và ô Kết nối tự động cần kiểu ngay cả khi khung chưa mở lần nào (thiếu là biểu tượng phình to)
    // Trang Cộng sự: thanh .ws-bar; trang Hỏi nhanh / Trò chuyện: thanh .chatpage-bar (Thu nhỏ + tên hội thoại).
    var them = false;
    D.querySelectorAll(".ws-bar, .chatpage-bar").forEach(function (bar) {
      if (bar.querySelector(".tkd-mo-nut")) return;
      them = true;
      var b = D.createElement("button"); b.type = "button"; b.className = "ws-btn tkd-mo-nut"; b.title = "Mở trình duyệt ngầm bên cạnh: đăng nhập, xem và làm cùng AI";
      b.innerHTML = ICON + ' <span class="ws-mo-lbl">Trình duyệt</span>'; b.setAttribute("aria-label", "Trình duyệt");
      b.onclick = function () { mo ? dong() : moKhung(); };      // bấm tay: khung dùng trình duyệt chạy ngầm riêng
      if (bar.classList.contains("chatpage-bar")) { b.className = "tkd-mo-nut tkd-mo-nut-cp"; bar.appendChild(b); return; }
      var phai = bar.querySelector("#wsRightBtn"); bar.insertBefore(b, phai || null);
    });
    if (them) capNhatNut();
  }
  /* (V3.43, chủ 22/11) Hộp "Tự thêm MCP server": thêm ô Kết nối tự động. Anh gõ tên app/công cụ, bấm Tự động: Đạt Đấu Nối tìm MCP hoặc API chính thức,
     mở trang nhà cung cấp trong Chrome đã đăng nhập của anh, lấy link/khóa, thêm vào TISA Agent và kiểm tra; khung Trình duyệt bên cạnh cho anh xem bot làm. */
  function camTuDong() {
    D.querySelectorAll(".mcpf-dan").forEach(function (dan) {
      var than = dan.parentNode; if (!than || than.querySelector(".tkd-td")) return;
      var o = D.createElement("div"); o.className = "tkd-td";
      o.innerHTML = "<label for='tkdTdTen'>" + ICON + " Kết nối tự động</label>" +
        "<div class='tkd-td-hang'><input class='js-input' id='tkdTdTen' autocomplete='off' spellcheck='false' placeholder='Tên app cần kết nối, ví dụ: Notion, Google Sheets, Canva, TikTok Ads'>" +
        "<button type='button' class='tkd-td-nut'>Tự động</button></div>" +
        "<small>TISA Agent tự tìm cách kết nối chính thức, mở trình duyệt bên cạnh và làm giúp anh. Gặp đăng nhập, mã OTP hay bấm Cho phép thì anh làm trong khung.</small>";
      than.insertBefore(o, dan);
      var inp = o.querySelector("input"), nut = o.querySelector("button");
      function chay() {
        var ten = String(inp.value || "").trim();
        if (!ten) { inp.focus(); return; }
        if (!window.TISANhoAI) { nut.textContent = "Chưa sẵn sàng, thử lại"; return; }
        var text = "Đấu nối tự động (skill dq-dau-noi-cong-cu): kết nối \"" + ten + "\" vào TISA Agent để em dùng được trong chat.\n" +
          "1. Tìm cách kết nối CHÍNH THỨC của " + ten + ": ưu tiên MCP server chính thức (link https hoặc lệnh npx/uvx), không có thì API key/OAuth của nhà cung cấp. Nói rõ cách đã chọn.\n" +
          "2. Mở trang của nhà cung cấp trong trình duyệt (Chrome có sẵn đăng nhập của anh), tự bấm, tạo khóa hoặc link. Trang bắt đăng nhập, mã OTP, CAPTCHA, thanh toán thì dừng và nhờ anh làm trong khung Trình duyệt.\n" +
          "3. Thêm vào TISA Agent (Kết nối > MCP: Tự thêm MCP server, hoặc ô API tương ứng), lưu và kiểm tra kết nối chạy thật.\n" +
          "4. Báo lại ngắn: đã nối gì, kiểm tra ra sao, còn thiếu gì. Không ghi khóa vào chat hay bộ não.";
        var hop = o.closest(".pkm, .conn-modal, [role=dialog]");
        var dong = hop && hop.querySelector("[data-close], .pkm-x, .modal-close, button[aria-label='Đóng'], button[aria-label='Close']");
        nut.disabled = true; nut.textContent = "Đang giao...";
        window.TISANhoAI(text, "Kết nối " + ten, "tisa-dau-noi").then(function (ok) {
          if (ok && dong) dong.click();
          nut.disabled = false; nut.textContent = "Tự động";
        });
      }
      nut.addEventListener("click", chay);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); chay(); } });
    });
  }
  window.TISAKhungTD = { mo: moKhung, dong: dong, dangMo: function () { return mo; }, san: function () { return SAN; } };
  if (RIENG) { window.addEventListener("resize", function () { if (mo) gui(kichThuoc()); }); return; }       // trang mượn khung tự mở, tự đóng; phần dưới là của ô chat
  var henCam = 0;
  new MutationObserver(function () { if (henCam) return; henCam = setTimeout(function () { henCam = 0; camNut(); camTuDong(); }, 300); }).observe(D.documentElement, { childList: true, subtree: true });
  camNut();
  window.addEventListener("resize", function () { if (mo) { datBeRong(beRong()); veMenu(); } });
  if (doc("mo") === "1" && innerWidth > MOBI) setTimeout(moKhung, 800);      // lần trước để mở thì mở lại (máy tính), điện thoại thì không tự mở

  // Bot của ô chat đang mở vừa dùng trình duyệt (đấu nối, cài MCP/API, làm web...): tự mở khung để anh thấy bot đang làm gì, ở trang nào.
  // Chỉ trên máy tính (điện thoại: khung che hết ô chat). Anh đóng khung thì không tự mở lại cho ô chat đó.
  // (V3.44) Cùng một vòng hỏi: (1) tự mở khung khi bot dùng trình duyệt HOẶC điều khiển máy tính; (2) khung đang mở thì tự chuyển sang
  // "Màn hình máy chủ" khi bot của ô chat đang điều khiển máy (anh chưa tự chọn); (3) Chrome máy chủ hỏi "Cho phép gỡ lỗi từ xa?" thì hiện thẻ
  // Cho phép / Huỷ ở MỌI máy đang mở TISA Agent (kể cả điện thoại), anh bấm hộ được mà không cần ngồi máy chủ.
  var henTu = 0;
  setInterval(function () {
    if (D.hidden || henTu) return;
    var c = chatHienTai();
    henTu = 1;
    api("/trinh-duyet/khung/chat?chat=" + encodeURIComponent(c || "")).then(function (d) {
      henTu = 0; d = d || {};
      veGoLoi(d.go_loi);
      if (d.hoi_nhom && window.TISADoiQuan) return window.TISADoiQuan.moTrang("/tisa-hoi-nhom/", "dq-hoi-nhom");      // em Hân bấm bằng chuột cam ngay trên trang Hội nhóm, mở ra cho người dùng nhìn
      if (!c || chatHienTai() !== c) return;
      if (mo) { if (d.may && !MAY && !MAY_TAY) batMay(true); return; }
      if (innerWidth <= MOBI) return;
      try { if (sessionStorage.getItem(LS + "tat:" + c) === "1") return; } catch (e) {}
      if (d.moi || d.may) { moKhung({ cho: true }); if (d.may && !d.moi) batMay(true); }
    }, function () { henTu = 0; });
  }, 3000);
})();
