/* robot.js - robot cộng sự theo đúng dáng linh vật trên tisaagent.com: đầu bo tròn, kính đen mắt sáng, ăng ten, vai và giày màu nhấn.
   Mỗi người một màu, một kiểu ăng ten, một kiểu tai, một món đồ nghề để nhìn là nhận ra ngay. */
import * as THREE from 'three';
import { MUC, bam, ngau, tron, mt } from './hinh.js';
const PI = Math.PI;

/* khối bầu dục vuông tròn: p nhỏ thì vuông hơn */
const _sc = {};
function bau(p, q) { const ct = MUC.ct > .9 ? 40 : MUC.ct > .7 ? 30 : MUC.ct > .4 ? 20 : 14, k = p + '|' + q + '|' + ct; if (_sc[k]) return _sc[k]; const g = new THREE.SphereGeometry(1, ct, Math.round(ct * .68)), P = g.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z) || 1e-6, cy = Math.pow(r, q), sx = f(x / r, p), sz = f(z / r, p); P.setXYZ(i, sx * cy, f(y, q), sz * cy); } g.computeVertexNormals(); const N = g.attributes.normal, w = ct + 1; for (let r = 0; r < P.count / w; r++) { const a = r * w, b = a + w - 1, n = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } return (_sc[k] = g); }

/* mảnh kính ôm theo mặt đầu: hình bo góc, mép cong mượt */
function manh(w, hh, dy, zD, noi, n) { const N = MUC.ct > .9 ? 56 : MUC.ct > .7 ? 40 : MUC.ct > .4 ? 28 : 18, R = MUC.ct > .9 ? 9 : MUC.ct > .7 ? 6 : MUC.ct > .4 ? 4 : 2, pos = [], id = []; for (let i = 0; i <= R + 1; i++) { const t = Math.min(1, i / R); for (let j = 0; j < N; j++) { const a = j / N * PI * 2, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.pow(Math.abs(c), n) * w * t, y = Math.sign(s) * Math.pow(Math.abs(s), n) * hh * t + dy, k = i > R ? -.03 : noi * (1 - Math.pow(t, 9) * .45); pos.push(x * (i > R ? 1.012 : 1), y, zD(x, y) + k); } } for (let i = 0; i <= R; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, e = a + N, f = b + N; id.push(a, e, b, b, e, f); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); const M = g.attributes.normal; for (let j = 0; j < N; j++) M.setXYZ(j, 0, 0, 1); return g; }
/* bảng màu: thân, màu nhấn */
const NHAN = ['#ff9a2e', '#ffd23f', '#2f3b75', '#ffffff', '#ff6f91', '#35d0c0', '#ffb14a', '#5a4fcf'];
const MAT = ['#19dff0', '#19dff0', '#19dff0', '#3df08c', '#ffc933', '#ff7ad9'];
/* dáng riêng của 15 cộng sự gốc */
const GOC = {
  tam: { than: '#8457d6', nhan: '#ff9a2e', ang: 'sao', tai: 'taiNghe', do: 'bangViec', co: 'khan', dau: 0 },
  my: { nhan: '#ffd23f', ang: 'bong', tai: 'dia', do: 'kinhLup', dau: 1 },
  linh: { nhan: '#ffffff', ang: 'la', tai: 'dia', do: 'but', dau: 0, co: 'no' },
  hoa: { than: '#e8607a', nhan: '#ffd23f', ang: 'coVe', tai: 'bong', do: 'mau', dau: 1 },
  dung: { than: '#23a6c4', nhan: '#ff5c7a', ang: 'doi', tai: 'dia', do: 'phim', dau: 2 },
  trang: { nhan: '#ff8f5a', ang: 'song', tai: 'taiNghe', do: 'dienThoai', dau: 0 },
  dai: { nhan: '#2f3b75', ang: 'set', tai: 'canh', do: 'loa', dau: 2 },
  bao: { nhan: '#ffd23f', ang: 'bong', tai: 'dia', do: 'bieuDo', dau: 2 },
  thao: { nhan: '#ff9a2e', ang: 'tim', tai: 'taiNghe', do: 'boDam', dau: 0 },
  ngoc: { than: '#4cc9c0', nhan: '#ff6f91', ang: 'hoa', tai: 'taiNghe', do: 'qua', dau: 1, co: 'no' },
  minh: { nhan: '#2f3b75', ang: 'muTotNghiep', tai: 'dia', do: 'sach', dau: 0 },
  phuc: { nhan: '#2f6b4f', ang: 'xu', tai: 'dia', do: 'mayTinh', dau: 2, co: 'caVat' },
  liem: { nhan: '#ffffff', ang: 'coi', tai: 'canh', do: 'khien', dau: 2 },
  hien: { nhan: '#ffd23f', ang: 'bong', tai: 'bong', do: 'tui', dau: 1 },
  kien: { nhan: '#ff9a2e', ang: 'chongChong', tai: 'oc', do: 'co_le', dau: 2 },
  'thu-ky': { than: '#ff7fb0', nhan: '#ffffff', ang: 'tim', tai: 'taiNghe', do: 'bangViec', dau: 1, co: 'no' },
};
const DO_THEO_TEN = [[/video|phim|flow|đạo diễn|dựng/i, 'phim'], [/ảnh|camera/i, 'mayAnh'], [/thiết kế|thương hiệu|họa/i, 'mau'], [/live|trực/i, 'boDam'], [/seo|thám|nghiên cứu|thị trường/i, 'kinhLup'], [/quảng cáo|ads/i, 'loa'], [/kế toán|tài chính/i, 'mayTinh'], [/báo cáo|số liệu/i, 'bieuDo'], [/hội nhóm|share|đăng|facebook|tiktok|youtube|kênh/i, 'dienThoai'], [/kỹ thuật|đấu nối|web|quy trình|công nghệ/i, 'co_le'], [/duyệt|kiểm/i, 'khien'], [/giảng|huấn|hồ sơ|khóa|học/i, 'sach'], [/chốt|bán|sản phẩm|mỹ phẩm/i, 'tui'], [/content|viết|kịch bản|biên tập|truyện/i, 'but'], [/chăm|tư vấn|khách/i, 'qua']];
const ANG = ['bong', 'doi', 'la', 'sao', 'set', 'song', 'tim', 'hoa', 'chongChong', 'xu', 'coVe'], TAI = ['dia', 'dia', 'bong', 'canh', 'oc', 'taiNghe'];
export function dangRobot(a, mauPhong, thu, tong) {
  const h = bam(a.id), r = ngau(h), g = GOC[a.id] || {}, c = new THREE.Color(mauPhong), hsl = {}; c.getHSL(hsl);
  /* trong cùng phòng: giữ tông phòng nhưng lệch sắc, lệch độ sáng cho khỏi trùng */
  const k = thu || 0, lech = k ? ((k % 2 ? 1 : -1) * Math.ceil(k / 2)) * Math.min(.085, .5 / Math.max(4, tong || 4)) : 0; const than = g.than || new THREE.Color().setHSL((hsl.h + lech + 1) % 1, Math.min(.78, Math.max(.42, hsl.s * 1.02)), Math.min(.68, Math.max(.44, hsl.l + [0, .06, -.06, .1, -.02][k % 5]))).getStyle();
  const ten = String(a.name || '') + ' ' + String(a.title || ''), dm = DO_THEO_TEN.find((x) => x[0].test(String(a.name || ''))) || DO_THEO_TEN.find((x) => x[0].test(ten)), chon = (m) => m[Math.floor(r() * m.length)];
  return { robot: 1, than, nhan: g.nhan || NHAN[(h + k) % NHAN.length], matMau: MAT[g.than || GOC[a.id] ? 0 : h % MAT.length], ang: g.ang || ANG[(k + h) % ANG.length], tai: g.tai || chon(TAI), dau: g.dau != null ? g.dau : h % 3, doNghe: g.do || (dm ? dm[1] : chon(['bangViec', 'but', 'dienThoai'])), coAo: g.co || [null, null, 'khan', 'no', null, 'caVat'][h % 6], kieuMat: GOC[a.id] ? 0 : h % 4 };
}

export function dungRobot(m, o, X, V) {
  const c = o.than, c2 = tron(c, '#ffffff', .16), c3 = tron(c, '#1c1836', .34), n = o.nhan, n2 = tron(n, '#1c1836', .22), kl = '#c9cede', toi = '#3a3d52', y = V.hong, h = y + V.co + V.dau, D = { x: X.dau, b: .34 }, T = { x: X.than, b: .36 };
  const kho = (geo, x, yy, z, sx, sy, sz, mau, q) => m.them(geo, mt(x, yy, z, q.rx || 0, q.ry || 0, q.rz || 0, sx, sy, sz), mau, q);
  /* đầu: ba dáng (bầu, tròn, vuông bo) */
  const dg = [[.42, .325, .355, .82, .86], [.4, .355, .365, .95, .95], [.425, .315, .345, .66, .72]][o.dau || 0], [ax, ay, az, p, q] = dg;
  const zD = (x, yy) => { const y1 = Math.pow(Math.min(1, Math.abs(yy) / ay), 1 / q), r1 = Math.sqrt(Math.max(0, 1 - y1 * y1)), cy = Math.pow(r1, q), s1 = Math.min(1, Math.pow(Math.min(1, Math.abs(x) / (ax * cy + 1e-6)), 1 / p)); return az * Math.pow(Math.sqrt(1 - s1 * s1), p) * cy; };
  kho(bau(p, q), 0, h, 0, ax, ay, az, c, D); m.them(manh(ax * .8, ay * .76, -.012, zD, .02, .55), mt(0, h, 0), c3, { ...D, b: .4 }); m.them(manh(ax * .72, ay * .665, -.012, zD, .031, .5), mt(0, h, 0), '#0b0d18', { ...D, b: .09 });
  if (o.dau === 2) for (const s of [-1, 1]) m.cau(.016, c3, s * ax * .72, h + ay * .82, az * .3, { ...D, seg: 7 });
  /* mắt và miệng phát sáng */
  const zf = zD(.125, .012) + .04, zm = zD(0, .1) + .036, mx = { x: X.mat, s: 1.05, b: .3 }, e = o.matMau;
  for (const s of [-1, 1]) { const x = s * .125; if (o.kieuMat === 1) m.cau(.055, e, x, h + .012, zf - .012, { ...mx, sz: .3, seg: 14 }); else if (o.kieuMat === 2) { m.hop(.08, .115, .02, e, x, h + .012, zf - .004, { ...mx, r: .035 }); } else if (o.kieuMat === 3) m.xuyen(.047, .017, e, x, h - .008, zf - .004, { ...mx, cung: PI, seg: 14, seg2: 6 }); else m.cau(.046, e, x, h + .012, zf - .012, { ...mx, sx: .9, sy: 1.42, sz: .34, seg: 16 }); }
  m.xuyen(.042, .0095, e, 0, h - .088, zm, { x: X.cuoi, s: 1.05, cung: PI * .8, rz: PI + PI * .1, seg: 12, seg2: 5 }); m.cau(.046, e, 0, h - .108, zm - .006, { x: X.mieng, s: .95, sx: 1.2, sy: .95, sz: .3, seg: 14 });
  /* tai */
  const xt = ax * .985;
  for (const s of [-1, 1]) { const t = o.tai, zz = -.01, R = { ...D, rz: PI / 2 };
    if (t === 'taiNghe') { m.tru(.125, .125, .07, n, s * (xt + .02), h - .015, zz, R); m.tru(.09, .1, .05, n2, s * (xt + .065), h - .015, zz, { ...D, rz: s * -PI / 2 }); }
    else if (t === 'canh') { m.tru(.09, .1, .06, kl, s * xt, h, zz, R); m.hop(.035, .2, .13, n, s * (xt + .05), h + .07, zz - .03, { ...D, rz: s * -.35, rx: -.3, r: .016 }); }
    else if (t === 'bong') { m.cau(.1, n, s * (xt + .005), h, zz, { ...D, sx: .65, seg: 16 }); m.xuyen(.082, .015, kl, s * (xt - .01), h, zz, { ...D, ry: PI / 2 }); }
    else if (t === 'oc') { m.tru(.1, .1, .055, kl, s * (xt + .005), h, zz, { ...R, seg: 6, b: .3 }); m.tru(.055, .055, .1, toi, s * (xt + .02), h, zz, R); }
    else { m.tru(.115, .12, .05, kl, s * (xt - .005), h, zz, { ...R, b: .28 }); m.tru(.075, .075, .07, tron(kl, '#6f7590', .35), s * (xt + .012), h, zz, { ...R, b: .28 }); } }
  if (o.tai === 'taiNghe') { m.xuyen(ax + .045, .026, '#2a3566', 0, h, -.01, { ...D, cung: PI, sy: (ay + .06) / (ax + .045), seg: 36 }); m.nang_(.013, .19, '#2a3566', -xt + .075, h - .155, .19, { ...D, rx: -1.15, ry: .45, seg: 6 }); m.nang_(.03, .05, n, -xt + .17, h - .19, .3, { ...D, rz: PI / 2, ry: -.4, seg: 10 }); }
  /* ăng ten */
  const yt = h + ay * .97, can = (l) => { m.tru(.045, .06, .04, kl, 0, yt + .005, -.01, D); m.tru(.013, .016, l, kl, 0, yt + l / 2, -.01, { ...D, seg: 8 }); return yt + l; };
  const k = o.ang; if (k !== 'muTotNghiep' && k !== 'doi' && k !== 'coi') { const Y = can(.15); const S = { ...D, s: .22, b: .3 };
    if (k === 'sao') m.ep(sao(.1, .046), .05, '#ffd23f', 0, Y + .06, -.01, { ...S, vat: .014 }); else if (k === 'la') { m.cau(.06, '#7ed957', .055, Y + .02, -.01, { ...S, sx: 1.4, sy: .5, sz: .75, rz: .5 }); m.cau(.05, '#5fc24a', -.045, Y + .005, -.01, { ...S, sx: 1.4, sy: .5, sz: .75, rz: -.5 }); } else if (k === 'set') m.ep(set(.11), .035, '#ffd23f', 0, Y + .06, -.01, { ...S, s: .6, vat: .01 }); else if (k === 'song') { m.cau(.038, n, 0, Y, -.01, S); for (let i = 1; i < 3; i++) for (const s of [0, PI]) m.xuyen(.045 + i * .034, .009, n, 0, Y, -.01, { ...S, cung: 1.3, rz: s - .65, seg: 8, seg2: 5, s: .5 }); } else if (k === 'tim') { for (const s of [-1, 1]) m.cau(.045, '#ff5d86', s * .032, Y + .055, -.01, { ...S, sy: 1.1 }); m.cau(.05, '#ff5d86', 0, Y + .02, -.01, { ...S, sy: 1.05, rz: .78 }); } else if (k === 'hoa') { for (let i = 0; i < 5; i++) m.cau(.036, i % 2 ? '#ffffff' : '#ffc2d9', Math.sin(i * 1.257) * .05, Y + .03 + Math.cos(i * 1.257) * .05, -.01, { ...S, sz: .6, seg: 9 }); m.cau(.032, '#ffd23f', 0, Y + .03, .012, S); } else if (k === 'chongChong') { m.cau(.034, n, 0, Y, -.01, S); for (const s of [-1, 1]) m.cau(.1, '#ffd23f', s * .1, Y + .02, -.01, { ...S, sy: .1, sz: .34, rx: s * .3 }); } else if (k === 'xu') { m.tru(.075, .075, .025, '#ffd23f', 0, Y + .05, -.01, { ...S, rx: PI / 2, b: .2 }); m.hop(.018, .07, .034, '#d99a1c', 0, Y + .05, -.01, { ...S, r: .006 }); } else if (k === 'coVe') { m.tru(.022, .026, .05, kl, 0, Y, -.01, { ...D, seg: 10 }); m.non(.045, .13, n, 0, Y + .085, -.01, { ...S, seg: 14 }); } else m.cau(.058, n, 0, Y + .03, -.01, S); }
  else if (k === 'doi') for (const s of [-1, 1]) { m.tru(.012, .014, .17, kl, s * .16, yt + .035, -.01, { ...D, rz: s * -.42, seg: 8 }); m.cau(.047, n, s * .2, yt + .13, -.01, { ...D, s: .22 }); }
  else if (k === 'coi') { m.tru(.075, .085, .05, toi, 0, yt + .015, -.01, D); m.cau(.068, '#ff4d4d', 0, yt + .06, -.01, { ...D, s: 1.1, sy: 1.05 }); }
  else { m.tien([[.2, 0], [.215, .1], [0, .12]], '#2a2f52', 0, yt - .06, -.02, { ...D, b: .8 }); m.hop(.56, .035, .56, '#2a2f52', 0, yt + .075, -.02, { ...D, ry: PI / 4, r: .012, b: .8 }); m.cau(.024, '#ffd23f', 0, yt + .1, -.02, D); m.nang_(.009, .16, '#ffd23f', .27, yt + .0, .1, { ...D, seg: 5 }); m.cau(.032, '#ffd23f', .27, yt - .09, .1, { ...D, sy: 1.5 }); }
  /* cổ, thân */
  m.tru(.07, .08, .1, toi, 0, y + V.co - .005, 0, { ...T, b: .5 }); m.xuyen(.082, .018, kl, 0, y + V.co - .035, 0, { ...T, rx: PI / 2, b: .3 });
  m.tien([[0, -.075], [.085, -.07], [.15, -.03], [.19, .06], [.208, .17], [.206, .26], [.175, .345], [.11, .395], [0, .405]], c, 0, y, 0, { ...T, sz: .86, seg: 30 });
  m.ep(bo(.225, .205, .05), .03, c2, 0, y + .175, .158, { ...T, rx: -.04, vat: .012 }); m.ep(bo(.24, .22, .055), .02, c3, 0, y + .175, .152, { ...T, rx: -.04, vat: .006 }); m.cau(.02, n, -.075, y + .24, .188, { ...T, s: .9, seg: 9 }); m.hop(.085, .016, .012, n, .038, y + .24, .188, { ...T, r: .006, s: .25 }); for (let i = 0; i < 3; i++) m.hop(.022, .03 + i * .022, .012, i === 2 ? n : '#ffffff', -.04 + i * .04, y + .115 + i * .011, .189, { ...T, r: .006, s: .3 });
  m.tien([[.155, -.055], [.182, -.02], [.18, .0], [.15, -.03]], toi, 0, y - .005, 0, { ...T, sz: .86 });
  if (o.coAo === 'khan') { m.xuyen(.115, .042, n, 0, y + V.co - .045, .0, { ...T, rx: PI / 2 - .1, b: .85, sy: .95 }); m.hop(.075, .19, .035, n2, .075, y + .27, .185, { ...T, rz: .16, rx: -.16, r: .015, b: .85 }); } else if (o.coAo === 'no') { for (const s of [-1, 1]) m.cau(.055, n, s * .052, y + .345, .168, { ...T, sx: 1.05, sy: .8, sz: .55, rz: s * .3, b: .7 }); m.cau(.026, n2, 0, y + .345, .192, T); } else if (o.coAo === 'caVat') { m.hop(.05, .042, .035, n, 0, y + .345, .165, { ...T, r: .012, b: .7 }); m.hop(.062, .12, .022, n2, 0, y + .272, .186, { ...T, r: .01, rx: -.1, b: .7 }); }
  /* tay: vai màu nhấn, ống tay có khớp, bàn tay ba ngón */
  const vai = y + V.vaiY - .015; for (const s of [-1, 1]) { const a = s < 0 ? X.vaiT : X.vaiP, x = s * V.vaiX, A = { x: a, b: .36 }, B = { x: a + 1, b: .36 }, C = { x: a + 2, b: .4 };
    m.cau(.092, n, x * .98, vai + .012, 0, { ...A, sx: 1.05, sy: .98, seg: 18 }); m.tru(.047, .052, .15, c, x, vai - .115, 0, { ...A, seg: 14 }); m.cau(.05, toi, x, vai + .015 - V.bap, 0, { x: a + 1, b: .5, seg: 12 }); m.tien([[.044, 0], [.07, -.03], [.066, -.13], [.05, -.155], [0, -.155]].reverse(), c, x, vai + .0 - V.bap - .01, 0, { ...B, seg: 18 }); m.xuyen(.052, .012, n, x, vai - V.bap - .16, 0, { ...B, rx: PI / 2 });
    const hy = vai - V.bap - V.cang2 - .01; m.cau(.057, c2, x, hy, .004, { ...C, sx: .8, sy: 1, sz: 1.02, seg: 14 }); for (let i = 0; i < 3; i++) m.nang_(.0195, .034, c2, x + s * .002, hy - .058, .036 - i * .036, { ...C, rx: (1 - i) * -.16, seg: 8, cap: 3 }); m.nang_(.0195, .026, c2, x - s * .032, hy - .012, .05, { ...C, rx: -.6, rz: s * .3, seg: 8, cap: 3 });
    /* chân: đùi ngắn, ống loe, giày tròn to */
    const H = s < 0 ? X.dungT : X.dungP, hx = s * .1, Dd = { x: H, b: .36 }, G = { x: H + 1, b: .36 }; m.cau(.07, toi, hx, y - .03, 0, { x: H, b: .5, seg: 12 }); m.tru(.062, .066, .17, c, hx, y - .125, 0, { ...Dd, seg: 16 }); m.cau(.062, toi, hx, y - V.dui, 0, { x: H + 1, b: .5, seg: 12 }); m.tien([[0, -.205], [.108, -.205], [.112, -.175], [.09, -.09], [.062, -.015], [0, 0]], c, hx, y - V.dui, .002, { ...G, seg: 22 }); m.xuyen(.1, .013, n, hx, y - V.dui - .185, .002, { ...G, rx: PI / 2 });
    m.them(bau(.85, .8), mt(hx, .062, .035, 0, 0, 0, .108, .092, .158), n, { x: H + 1, b: .4 }); m.hop(.205, .038, .305, '#77799a', hx, .019, .035, { x: H + 1, r: .017, b: .8 }); m.hop(.1, .02, .02, '#ffffff', hx, .075, .186, { x: H + 1, r: .008, rx: -.5 }); }
  if (o.mu === 'nonRom') { m.tru(.6, .62, .03, '#efd08a', 0, h + ay * .72, -.01, { ...D, seg: 30, b: .9 }); m.tien([[.35, 0], [.34, .12], [.28, .24], [.1, .28], [0, .285]], '#efd08a', 0, h + ay * .72, -.02, { ...D, b: .9 }); m.tien([[.36, 0], [.356, .07], [.33, .075]], '#ff6f91', 0, h + ay * .73, -.02, D); }
  if (o.mu === 'kinhMat') for (const s of [-1, 1]) m.hop(.2, .13, .03, '#1a1b28', s * .13, h + .015, zf + .012, { ...D, r: .05, b: .08 });
}
const bo = (w, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, PI / 2); s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };
const sao = (R, r) => { const q = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, k = i % 2 ? r : R; i ? q.lineTo(Math.cos(a) * k, Math.sin(a) * k) : q.moveTo(Math.cos(a) * k, Math.sin(a) * k); } q.closePath(); return q; };
const set = (s) => { const q = new THREE.Shape(); [[.25, 1], [-.5, -.1], [-.02, -.1], [-.25, -1], [.55, .18], [.06, .18]].forEach((p, i) => (i ? q.lineTo(p[0] * s, p[1] * s) : q.moveTo(p[0] * s, p[1] * s))); q.closePath(); return q; };

/* món đồ nghề cầm tay (tay phải), giống linh vật trên web */
export function doNghe(m, ten, X, V, n) {
  const x = V.vaiX + .015, y = V.hong + V.vaiY - V.bap - V.cang2 - .03, z = .09, P = { x: X.tayP, b: .4 }, T = '#ffffff', N = '#26315f', C = '#ff9a2e', q = (o) => ({ ...P, ...o });
  switch (ten) {
    case 'bangViec': m.hop(.27, .35, .03, N, x, y + .05, z + .06, q({ r: .025, rx: -.25 })); m.hop(.23, .29, .012, T, x, y + .04, z + .08, q({ r: .008, rx: -.25, s: .15 })); m.hop(.12, .045, .035, C, x, y + .21, z + .03, q({ r: .015, rx: -.25 })); for (let i = 0; i < 3; i++) { m.hop(.03, .03, .008, C, x - .075, y + .12 - i * .08, z + .07 + i * .02, q({ rx: -.25, r: .004 })); m.hop(.12, .014, .008, N, x + .025, y + .12 - i * .08, z + .07 + i * .02, q({ rx: -.25, r: .003 })); } break;
    case 'kinhLup': m.xuyen(.125, .024, N, x, y + .3, z, q({ b: .3 })); m.tru(.115, .115, .012, '#cdefff', x, y + .3, z, q({ rx: PI / 2, b: .1, s: .3 })); m.nang_(.028, .17, C, x, y + .07, z, q({})); break;
    case 'but': m.tru(.042, .042, .34, C, x, y + .1, z, q({ rz: .3, seg: 6 })); m.non(.042, .09, '#ffe2bd', x + .064, y - .105, z, q({ rz: .3 + PI, seg: 6 })); m.tru(.044, .044, .05, '#ff8fab', x - .06, y + .285, z, q({ rz: .3 })); m.tru(.045, .045, .025, '#c9cede', x - .049, y + .25, z, q({ rz: .3 })); break;
    case 'mau': m.tru(.02, .024, .26, '#c98f5a', x, y + .12, z, q({})); m.tru(.03, .03, .05, '#c9cede', x, y + .27, z, q({})); m.non(.036, .12, C, x, y + .35, z, q({})); m.tru(.15, .15, .025, '#fff3de', x - .47, y + .1, z + .1, { x: X.tayT, rx: 1.2, b: .6, seg: 24 }); [['#ef5d60', -.06, .04], ['#4fb0e8', .05, .06], ['#6cc067', -.02, -.07], ['#f6c445', .08, -.03]].forEach((k) => m.cau(.028, k[0], x - .47 + k[1], y + .11 + k[2] * .9, z + .13 - k[2] * .3, { x: X.tayT, sz: .6, seg: 9 })); break;
    case 'phim': m.hop(.36, .25, .035, N, x - .02, y + .04, z + .07, q({ r: .015 })); m.hop(.36, .05, .04, '#1c2445', x - .02, y + .19, z + .07, q({ r: .01 })); m.hop(.36, .05, .04, '#1c2445', x - .035, y + .275, z + .07, q({ r: .01, rz: .28 })); for (let i = 0; i < 4; i++) { m.hop(.045, .052, .044, T, x - .15 + i * .09, y + .19, z + .07, q({ r: .004, rz: -.4 })); m.hop(.045, .052, .044, T, x - .165 + i * .088, y + .24 + i * .0255, z + .07, q({ r: .004, rz: .65 })); } break;
    case 'mayAnh': m.hop(.32, .2, .13, '#343a55', x, y + .08, z + .05, q({ r: .04 })); m.tru(.08, .085, .1, '#1c2036', x, y + .08, z + .14, q({ rx: PI / 2 })); m.tru(.055, .055, .02, '#8fd6ff', x, y + .08, z + .195, q({ rx: PI / 2, b: .1, s: .4 })); m.hop(.1, .05, .08, C, x - .06, y + .2, z + .05, q({ r: .015 })); break;
    case 'loa': m.tien([[.045, 0], [.06, .03], [.15, .26], [.165, .27], [.15, .285], [.04, .04], [0, .03]], T, x, y + .05, z + .02, q({ rx: 1.15, b: .5, seg: 22 })); m.tru(.055, .055, .12, C, x, y + .035, z - .03, q({ rx: 1.15 })); m.nang_(.018, .08, N, x, y - .02, z, q({})); break;
    case 'bieuDo': m.hop(.36, .27, .03, N, x, y + .1, z + .06, q({ r: .025, rx: -.1 })); m.hop(.31, .22, .01, T, x, y + .1, z + .08, q({ r: .01, rx: -.1, s: .2 })); for (let i = 0; i < 4; i++) m.hop(.045, .05 + i * .035, .01, i === 3 ? C : '#5b8def', x - .1 + i * .065, y + .035 + i * .0175, z + .09, q({ r: .004, rx: -.1, s: .4 })); break;
    case 'mayTinh': m.hop(.21, .29, .045, N, x, y + .1, z + .05, q({ r: .03 })); m.hop(.16, .06, .02, '#bfe9ff', x, y + .19, z + .072, q({ r: .008, s: .5 })); for (let i = 0; i < 9; i++) m.hop(.042, .036, .02, i === 8 ? C : T, x - .055 + (i % 3) * .055, y + .115 - Math.floor(i / 3) * .05, z + .074, q({ r: .008 })); break;
    case 'dienThoai': m.hop(.17, .31, .028, '#1c2036', x, y + .1, z + .04, q({ r: .025 })); m.hop(.145, .26, .01, '#eaf6ff', x, y + .1, z + .056, q({ r: .012, s: .5 })); for (const s of [-1, 1]) m.cau(.03, '#ff5d73', x + s * .02, y + .135, z + .062, q({ sz: .4, s: .5, seg: 10 })); m.cau(.034, '#ff5d73', x, y + .11, z + .062, q({ sz: .4, s: .5, seg: 10 })); break;
    case 'boDam': m.nang_(.026, .16, '#343a55', x, y + .08, z, q({})); m.cau(.058, '#c9cede', x, y + .22, z, q({ b: .3 })); m.xuyen(.05, .012, C, x, y + .175, z, q({ rx: PI / 2 })); break;
    case 'qua': m.hop(.21, .19, .21, '#ff6f91', x, y + .06, z + .07, q({ r: .02 })); m.hop(.045, .2, .22, T, x, y + .06, z + .07, q({ r: .008 })); m.hop(.22, .2, .045, T, x, y + .06, z + .07, q({ r: .008 })); for (const s of [-1, 1]) m.xuyen(.035, .014, T, x + s * .035, y + .185, z + .07, q({ rz: s * .5 })); break;
    case 'sach': for (let i = 0; i < 2; i++) { m.hop(.27, .05, .2, ['#5b8def', C][i], x, y + .02 + i * .062, z + .06, q({ r: .012, ry: i * .2 })); m.hop(.255, .034, .205, T, x + .01, y + .02 + i * .062, z + .062, q({ r: .004, ry: i * .2 })); } break;
    case 'khien': m.ep(khien(.17), .035, '#4fb36b', x, y + .1, z + .07, q({ vat: .012 })); m.nang_(.018, .05, T, x - .04, y + .075, z + .105, q({ rz: .78, seg: 6 })); m.nang_(.018, .11, T, x + .03, y + .1, z + .105, q({ rz: -.66, seg: 6 })); break;
    case 'tui': m.hop(.25, .24, .12, C, x, y - .06, z + .05, q({ r: .015 })); m.xuyen(.055, .012, N, x, y + .06, z + .05, q({ cung: PI })); m.cau(.04, T, x, y - .05, z + .112, q({ sz: .2, s: .3 })); break;
    case 'co_le': m.hop(.05, .25, .025, '#c9cede', x, y + .1, z, q({ r: .012, b: .25 })); m.xuyen(.062, .026, '#c9cede', x, y + .29, z, q({ b: .25, cung: PI * 1.5, rz: PI * .75 })); m.xuyen(.035, .02, C, x, y - .04, z, q({ b: .3 })); break;
  }
}
const khien = (s) => { const q = new THREE.Shape(); q.moveTo(0, s * 1.05); q.quadraticCurveTo(s * .5, s * .86, s * .92, s * .8); q.quadraticCurveTo(s, -s * .45, 0, -s * 1.1); q.quadraticCurveTo(-s, -s * .45, -s * .92, s * .8); q.quadraticCurveTo(-s * .5, s * .86, 0, s * 1.05); return q; };
