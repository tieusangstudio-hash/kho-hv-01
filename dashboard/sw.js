/* Service worker của TISA Agent - CHỈ để nhận thông báo đẩy.

   Cố ý KHÔNG cache gì cả. TISA Agent là app tự host, người dùng cập nhật bằng cách kéo bản mới
   rồi tải lại trang; một service worker có cache sẽ phục vụ bản cũ và biến mỗi lần nâng cấp
   thành một cuộc đi tìm "sao sửa rồi mà không thấy đổi". Đổi lại, file này chỉ làm đúng hai
   việc: hiện thông báo, và đưa người dùng về đúng chỗ khi họ bấm vào.

   Phục vụ từ GỐC site qua route /sw.js (xem main.service_worker) để phạm vi điều khiển là "/",
   không phải "/static/".

   0.418.0, MỘT NGOẠI LỆ HẸP: đường lùi khi KHÔNG với tới máy chủ. Khách báo 30/10/2026: bấm cập nhật, trang mở lại
   giữa lúc máy chủ (hay đường hầm Cloudflare trước nó) còn khởi động và vỡ hẳn. Mở trang "/" và tải từ điển chữ
   (/static/i18n/*.json) vẫn LUÔN hỏi máy chủ trước và dùng bản mới. Chỉ khi máy chủ không trả lời được (mất mạng, 502,
   503, 504, 520-530) mới đưa ra bản tốt gần nhất đã thấy, để người dùng thấy TISA Agent kèm dải "Đang kết nối lại" thay cho
   trang lỗi. Bản đó có thể cũ hơn máy chủ: freshness.js hỏi phiên bản ngay khi máy chủ lên lại và tải lại trang khi
   lệch. Mọi yêu cầu khác service worker không đụng tới, nên lý do "không cache" ở trên vẫn nguyên.

   V6.44: trình duyệt mới vào lần đầu thì chưa có bản nào để đưa ra, tải lại đúng lúc đó vẫn lòi trang lỗi của Cloudflare
   (chủ gặp 01/01/2027 trên VPS: "Error 1033"). Khi ấy đưa màn chờ vẽ sẵn ngay trong tệp này, tự vào lại khi máy chủ lên. */
const KHO = "tisa-khung-v1";
const tam = (s) => s === 502 || s === 503 || s === 504 || (s >= 520 && s <= 530);

/* Màn chờ: không tải thêm tệp nào vì lúc này máy chủ không trả lời. Hỏi /health, đủ hai lần liền đều được mới tải lại. */
const MAN_CHO = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TISA Agent</title><style>
:root{color-scheme:light dark}*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#f5f7fc;color:#14224d;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:420px;text-align:center}
.q{width:46px;height:46px;margin:0 auto 22px;border-radius:50%;border:4px solid rgba(255,107,53,.22);border-top-color:#ff6b35;animation:q 1s linear infinite}
@keyframes q{to{transform:rotate(360deg)}}
h1{font-size:22px;line-height:1.3;margin:0 0 10px}p{margin:0 0 8px;opacity:.82}
button{margin-top:16px;min-height:46px;padding:0 22px;border:0;border-radius:12px;background:#c2410c;color:#fff;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer}
button:focus-visible{outline:3px solid #14224d;outline-offset:3px}
@media (prefers-color-scheme:dark){body{background:#0f1730;color:#eef2ff}button:focus-visible{outline-color:#fff}}
@media (prefers-reduced-motion:reduce){.q{animation-duration:6s}}
</style></head><body><main id="tisaCho" role="status" aria-live="polite"><div class="q" aria-hidden="true"></div>
<h1 id="t"></h1><p id="m"></p><button id="b" type="button" hidden></button></main><script>
(function () {
  var nn = ""; try { nn = localStorage.getItem("tisa.ui_lang") || ""; } catch (e) {}
  var vi = (nn || navigator.language || "vi").toLowerCase().indexOf("vi") === 0;
  var C = vi ? { t: "TISA Agent đang khởi động lại", m: "Trang tự mở lại khi xong, thường trong khoảng một phút. Anh/chị không cần bấm gì.",
      tl: "Chưa vào được TISA Agent", lau: "Lâu hơn bình thường. Nếu TISA Agent cài trên VPS, xem VPS còn bật không. Nếu cài trên máy tính, mở lại TISA Agent trên máy đó.",
      tm: "Chưa có mạng", mang: "Thiết bị này đang mất mạng. Có mạng lại thì trang tự mở.", b: "Thử lại" }
    : { t: "TISA Agent is restarting", m: "This page opens again by itself, usually within a minute. You do not need to do anything.",
      tl: "TISA Agent is not answering", lau: "This is taking longer than usual. If TISA Agent runs on a VPS, check that the VPS is on. If it runs on a computer, open TISA Agent there again.",
      tm: "No internet connection", mang: "This device is offline. The page opens again once you are back online.", b: "Try again" };
  var $ = function (i) { return document.getElementById(i); }, dau = Date.now(), dat = 0, cu = "";
  if (!vi) document.documentElement.lang = "en";
  $("b").textContent = C.b; $("b").onclick = function () { location.reload(); };
  function ve() {
    var mat = navigator.onLine === false, lau = Date.now() - dau > 120000, chu = mat ? C.mang : lau ? C.lau : C.m;
    if (chu !== cu) { cu = chu; $("t").textContent = mat ? C.tm : lau ? C.tl : C.t; $("m").textContent = chu; }
    $("b").hidden = !lau;
  }
  function hoi() {
    var h = new AbortController(), g = setTimeout(function () { h.abort(); }, 8000);
    fetch("/health", { cache: "no-store", signal: h.signal }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (d) {
      clearTimeout(g); dat = d && d.status === "ok" ? dat + 1 : 0;
      if (dat >= 2) { location.reload(); return; }
      ve(); setTimeout(hoi, dat ? 700 : 2000);
    });
  }
  ve(); hoi();
})();
</script></body></html>`;
const manCho = () => new Response(MAN_CHO, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "5" } });

function khoaKhung(req) {
  if (req.method !== "GET") return "";
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return "";
  if (req.mode === "navigate" && u.pathname === "/") return u.origin + "/";
  if (/^\/static\/i18n\/[a-z]{2,3}\.json$/.test(u.pathname)) return u.origin + u.pathname;
  return "";
}

self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // Kho của phiên bản trước (đổi tên KHO) thì dọn.
  for (const k of await caches.keys()) if (k.indexOf("tisa-khung-") === 0 && k !== KHO) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (event) => {
  const khoa = khoaKhung(event.request);
  if (!khoa) return;   // không gọi respondWith: trình duyệt tự đi như không có service worker
  event.respondWith((async () => {
    try {
      const r = await fetch(event.request);
      if (r.ok && !r.redirected) {
        const kho = await caches.open(KHO);
        await kho.put(khoa, r.clone()).catch(() => {});
        return r;
      }
      if (tam(r.status)) {
        const cu = await caches.match(khoa);
        if (cu) return cu;
        if (event.request.mode === "navigate") return manCho();
      }
      return r;
    } catch (loi) {
      const cu = await caches.match(khoa);
      if (cu) return cu;
      if (event.request.mode === "navigate") return manCho();
      throw loi;
    }
  })());
});

// Which chat a tab shows (push.js answers). null = no answer within 600 ms.
function askSession(client) {
  return new Promise((resolve) => {
    let done = false;
    const ch = new MessageChannel();
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    ch.port1.onmessage = (ev) => finish(String((ev.data && ev.data.session_id) || ""));
    setTimeout(() => finish(null), 600);
    try { client.postMessage({ type: "tisa-which-session" }, [ch.port2]); } catch (e) { finish(null); }
  });
}

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: (event.data && event.data.text()) || "" }; }
  const title = d.title || "TISA";
  const opts = {
    body: d.body || "",
    icon: "/static/icon-192.png",
    badge: "/static/icon-192.png",
    // tag: thông báo cùng tag thì cái mới ĐÈ cái cũ thay vì xếp chồng. Server đặt tag theo
    // id mẩu thư nên mỗi kết quả đúng một dòng, gửi lại không nhân đôi.
    tag: d.tag || "tisa",
    data: { url: d.url || "/", nid: d.nid || "" },
    renotify: true,
  };
  event.waitUntil((async () => {
    // quiet_if_visible: the server sends it for something the owner may be watching already (a long chat turn that
    // just ended). A device where TISA Agent is open and in front of them needs no notification: the answer is on screen.
    if (d.quiet_if_visible) {
      const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const front = list.filter((c) => c.visibilityState === "visible" && c.focused);
      if (front.length) {
        // session_id (2026-11-17): only a tab showing THAT chat counts as watching; another chat open on screen still
        // gets the notice. A tab that does not answer (an older page) keeps the old rule: in front = watching.
        if (!d.session_id) return;
        const shown = await Promise.all(front.map(askSession));
        if (shown.some((sid) => sid === null || sid === d.session_id)) return;
      }
    }
    await self.registration.showNotification(title, opts);
  })());
});

// What the owner did with a push (owner, 2026-11-23): a tap or a swipe teaches TISA Agent which kinds are worth a buzz
// (server/push_policy.py). Fire and forget: a lost report only means one data point less.
function engage(notification, ev) {
  const nid = notification && notification.data && notification.data.nid;
  if (!nid) return Promise.resolve();
  return fetch("/push/engage", { method: "POST", headers: { "Content-Type": "application/json" },
                                 body: JSON.stringify({ nid: nid, ev: ev }) }).catch(() => {});
}

self.addEventListener("notificationclose", (event) => {
  event.waitUntil(engage(event.notification, "close"));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil((async () => {
    await engage(event.notification, "open");
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    // Đã mở TISA Agent ở đâu đó thì FOCUS đúng tab đó rồi nhắn cho nó mở mẩu thư, chứ đừng mở
    // thêm một tab thứ hai - người dùng sẽ có hai bản TISA Agent chạy song song, mỗi bản một
    // hội thoại, và không hiểu vì sao.
    for (const c of list) {
      if (c.url && new URL(c.url).origin === self.location.origin) {
        try { c.postMessage({ type: "tisa-open-inbox", url: url }); } catch (e) {}
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
