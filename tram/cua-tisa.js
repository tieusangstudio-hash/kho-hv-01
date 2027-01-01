// Cửa TISA: một Worker nhỏ cho MỘT link cố định (V5.26). Mỗi máy trong Nhiều máy có một cửa riêng (may1, may2...), nhân viên có một cửa riêng.
//
// Trạm (tram-tisa.js) là cổng CHUNG, luôn đưa về máy chính và nhớ máy đang chọn bằng cookie, nên mở hai thẻ trình duyệt thì cả hai cùng ra một máy.
// Cửa thì mỗi link một máy, không cookie: mở hai link cạnh nhau là điều khiển hai máy cùng lúc.
// Máy của link này tắt thì báo tắt, KHÔNG tự nhảy sang máy khác (nhảy là người dùng giao việc nhầm máy mà không biết).
//
// Bindings: DB (D1 của Trạm, đọc sổ máy), CUA (tên cửa), LOAI ("may" hoặc "nhanvien").

const MAY_TAT_SAU = 180;
const NHO = 8000;                                       // mili giây nhớ máy của cửa, khỏi hỏi D1 ở từng tệp của trang
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function bam(chu) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chu));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function bangNhau(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let k = 0;
  for (let i = 0; i < a.length; i++) k |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return k === 0;
}

let coBang = false;
async function chuanBi(env) {
  if (coBang) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS cua (ten TEXT PRIMARY KEY, may_id TEXT, luc INTEGER)").run();
  coBang = true;
}

// Cùng cách xác thực máy với Trạm: Authorization: Bearer <may_id>.<khoa>
async function mayGoi(req, env) {
  const m = /^Bearer ([A-Za-z0-9]{6,40})\.([A-Za-z0-9_-]{20,100})$/.exec(req.headers.get("authorization") || "");
  if (!m) return null;
  const r = await env.DB.prepare("SELECT id, khoa_bam, trang_thai FROM may WHERE id = ?").bind(m[1]).first();
  return r && r.trang_thai !== "da_go" && bangNhau(r.khoa_bam, await bam(m[2])) ? r : null;
}

let nho = { luc: 0, may: null };
async function mayCua(env) {
  if (Date.now() - nho.luc < NHO) return nho.may;
  await chuanBi(env);
  const may = await env.DB.prepare("SELECT m.id, m.dia_chi, m.lan_cuoi FROM cua c JOIN may m ON m.id = c.may_id WHERE c.ten = ? AND m.trang_thai != 'da_go'").bind(env.CUA).first();
  nho = { luc: Date.now(), may };
  return may;
}

async function api(req, env, p) {
  await chuanBi(env);
  if (p === "/chao") return json({ ok: true, cua: env.CUA, loai: env.LOAI });
  if (p !== "/dat" || req.method !== "POST") return json({ ok: false, loi: "Không có đường này." }, 404);
  if (!(await mayGoi(req, env))) return json({ ok: false, loi: "Máy chưa ghép với Trạm hoặc khóa máy sai." }, 401);
  let b = {};
  try { b = await req.json(); } catch (_) {}
  const id = String(b.may_id || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 40);
  if (id && !(await env.DB.prepare("SELECT id FROM may WHERE id = ? AND trang_thai != 'da_go'").bind(id).first())) return json({ ok: false, loi: "Máy không có trong nhóm." }, 400);
  await env.DB.prepare("INSERT INTO cua (ten, may_id, luc) VALUES (?1, ?2, ?3) ON CONFLICT(ten) DO UPDATE SET may_id = ?2, luc = ?3").bind(env.CUA, id, Math.floor(Date.now() / 1000)).run();
  nho = { luc: 0, may: null };
  return json({ ok: true, cua: env.CUA, may_id: id });
}

function trang(env, tieuDe, chu, ma = 503) {
  return new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="20"><title>${tieuDe}</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f8ff;color:#172033;font:16px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif">
<main style="max-width:440px;margin:24px;padding:28px;background:#fff;border:1px solid #e3e8f3;border-radius:18px"><h1 style="margin:0 0 8px;font-size:22px">${tieuDe}</h1><p style="margin:0">${chu}</p></main></body></html>`,
    { status: ma, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "20" } });
}

const tat = (env) => (env.LOAI === "nhanvien"
  ? trang(env, "Hệ thống đang tạm nghỉ", "Trang này tự mở lại khi hệ thống chạy. Cần gấp thì nhắn quản lý của bạn.")
  : trang(env, "Máy này đang tắt", "Bật máy lên, mở TISA Agent rồi đợi khoảng một phút. Trang này tự mở lại."));

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith("/_cua/")) return await api(req, env, url.pathname.slice("/_cua".length));
      const may = await mayCua(env);
      if (!may) return trang(env, "Link chưa gắn với máy nào", "Mở TISA Agent, vào Hệ thống, Nhiều máy để gắn link này.", 404);
      if (!may.dia_chi || Date.now() / 1000 - (may.lan_cuoi || 0) > MAY_TAT_SAU) return tat(env);
      const goc = new URL(may.dia_chi), mo = url.origin;
      if (goc.host === url.host) return tat(env);                          // máy lỡ báo chính link này làm địa chỉ: đừng tự gọi mình
      const h = new Headers(req.headers);
      if (h.get("origin") === mo) h.set("origin", goc.origin);
      const ref = h.get("referer");
      if (ref && ref.startsWith(mo)) h.set("referer", goc.origin + ref.slice(mo.length));
      h.set("x-forwarded-host", url.host);
      h.set("x-tisa-cua", env.LOAI);
      h.delete("cf-connecting-ip");
      const init = { method: req.method, headers: h, redirect: "manual" };
      if (!["GET", "HEAD"].includes(req.method)) init.body = req.body;
      let res;
      try { res = await fetch(new URL(url.pathname + url.search, goc).toString(), init); } catch (_) { return tat(env); }
      if (res.status === 101) return res;
      if (res.status >= 520 && res.status <= 530) return tat(env);
      const out = new Headers(res.headers), loc = out.get("location");
      if (loc && loc.startsWith(goc.origin)) out.set("location", mo + loc.slice(goc.origin.length));
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
    } catch (e) {
      return json({ ok: false, loi: "Cửa gặp lỗi: " + String((e && e.message) || e).slice(0, 200) }, 500);
    }
  },
};
