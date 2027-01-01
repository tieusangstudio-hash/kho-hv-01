/* nguoi.js - nhân vật đất nặn dựng hoàn toàn bằng mã: đầu to, tóc từng khối, mắt chớp, miệng mở theo tiếng nói, khớp tay chân.
   Mỗi người là MỘT lưới có xương nên cả đội 50 người chỉ tốn 50 lệnh vẽ. */
import * as THREE from 'three';
import { Me, MUC, bam, ngau, tron } from './hinh.js';
import { datNan } from './vatlieu.js';
import { dungRobot, doNghe } from './robot.js';

/* thứ tự xương */
export const X = { hong: 0, than: 1, dau: 2, vaiT: 3, khuyuT: 4, tayT: 5, vaiP: 6, khuyuP: 7, tayP: 8, dungT: 9, goiT: 10, dungP: 11, goiP: 12, mat: 13, mieng: 14, cuoi: 15, may: 16 };
const V = { hong: .56, dui: .25, cang: .25, vaiY: .345, vaiX: .235, bap: .2, cang2: .19, co: .43, dau: .335 };
const BIND = (() => { const y = V.hong, v = y + V.vaiY; return [[0, y, 0], [0, y, 0], [0, y + V.co, 0], [-V.vaiX, v, 0], [-V.vaiX, v - V.bap, 0], [-V.vaiX, v - V.bap - V.cang2, 0], [V.vaiX, v, 0], [V.vaiX, v - V.bap, 0], [V.vaiX, v - V.bap - V.cang2, 0],
  [-.1, y - .02, 0], [-.1, y - V.dui, 0], [.1, y - .02, 0], [.1, y - V.dui, 0], [0, y + V.co + V.dau, 0], [0, y + V.co + .17, .33], [0, y + V.co + .17, .33], [0, y + V.co + V.dau + .1, 0]]; })();
const BIND_R = BIND.map((p, i) => (i === X.mieng || i === X.cuoi ? [0, V.hong + V.co + V.dau - .108, .38] : p));
const CHA = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 0, 11, 2, 2, 2, 2];

export const DA = ['#f7d3b5', '#f2c6a2', '#e8b48c', '#dba47c', '#f9dcc4'];
const TOC = ['#2a1c17', '#3b261c', '#1f1a1e', '#54331f', '#6b3f24', '#2b2433'];
const NEN_AO = ['#ffffff', '#f3ede2', '#dfe9f7'];

/* bộ dáng theo nghề: tóc, áo, phụ kiện. Người thêm mới tự suy ra từ id và màu phòng */
const DANG = {
  tam: { ao: '#1e2a4a', trong: '#ffffff', kieu: 'vest', toc: 'bui', mauToc: '#2a1c17', da: 0, pk: ['taiNghe', 'ghimVang'], quan: '#1e2a4a' },
  my: { toc: 'bob', mauToc: '#3b261c', pk: ['kinhTron'], kieu: 'len' },
  linh: { toc: 'dai', mauToc: '#54331f', pk: ['butTai'], kieu: 'len' },
  hoa: { toc: 'xoan', mauToc: '#6b3f24', pk: ['noi'], kieu: 'yem' },
  dung: { toc: 'roi', mauToc: '#1f1a1e', pk: ['taiNgheTo'], kieu: 'hoodie' },
  trang: { toc: 'duoi', mauToc: '#2a1c17', kieu: 'thun' },
  dai: { toc: 're', mauToc: '#1f1a1e', kieu: 'vest', pk: [] },
  bao: { toc: 'dung', mauToc: '#2b2433', kieu: 'somi', pk: ['kinhVuong'] },
  thao: { toc: 'dai', mauToc: '#2a1c17', kieu: 'vest', pk: ['taiNghe'] },
  ngoc: { toc: 'haiBui', mauToc: '#54331f', kieu: 'len', pk: ['taiNghe'] },
  minh: { toc: 're', mauToc: '#3b261c', kieu: 'somi', pk: ['kinhTron', 'caVat'] },
  phuc: { toc: 'ngan', mauToc: '#1f1a1e', kieu: 'somi', pk: ['kinhVuong', 'caVat'] },
  liem: { toc: 'ngan', mauToc: '#2b2433', kieu: 'vest', pk: ['caVat'] },
  hien: { toc: 'bob', mauToc: '#2a1c17', kieu: 'len', pk: [] },
  kien: { toc: 'ngan', mauToc: '#3b261c', kieu: 'hoodie', pk: ['muLuoi'] },
};
const TOC_NU = ['bob', 'dai', 'duoi', 'bui', 'xoan', 'haiBui'], TOC_NAM = ['re', 'dung', 'roi', 'ngan'];
const TEN_NAM = /^(đạt|kiên|tài|quân|đại|dũng|bảo|minh|phúc|liêm|tiêu sang|hải|hùng|nam|tuấn|đức|việt|thám|thợ)(?=\s|$)/i;
export function laNam(a) { return a.gender === 'm' || (!DANG[a.id] ? TEN_NAM.test(String(a.name || '').trim()) : ['dung', 'dai', 'bao', 'minh', 'phuc', 'liem', 'kien'].includes(a.id) && a.gender !== 'f'); }
export function dang(a, mauPhong) {
  const r = ngau(bam(a.id)), nam = laNam(a), d = DANG[a.id] || {}, chon = (m) => m[Math.floor(r() * m.length)];
  const kieu = d.kieu || chon(nam ? ['hoodie', 'somi', 'vest', 'thun'] : ['len', 'vest', 'thun', 'yem', 'somi']);
  const pk = d.pk || [[], ['kinhTron'], ['taiNghe'], [], ['kinhVuong']][Math.floor(r() * 5)];
  return { nam, toc: d.toc || chon(nam ? TOC_NAM : TOC_NU), mauToc: d.mauToc || chon(TOC), da: DA[d.da != null ? d.da : Math.floor(r() * DA.length)], kieu, pk,
    ao: d.ao || (kieu === 'somi' ? tron(mauPhong, '#ffffff', .62) : kieu === 'vest' ? tron(mauPhong, '#1a2038', .45) : tron(mauPhong, '#ffffff', .1 + r() * .16)), trong: d.trong || chon(NEN_AO),
    quan: d.quan || chon(['#2f3650', '#3d4157', '#4a3f45', '#2b3b52', '#5a5f73']), giay: chon(['#ffffff', '#f0e6d8', '#30323d', '#8a4b32']), nhan: mauPhong };
}

const PI = Math.PI;
/* đầu một khối liền: trên tròn, má phúng phính, cằm thon nhẹ */
const _dau = {};
function khoiDau() {
  const k = MUC.ct > .7 ? 1 : 0; if (_dau[k]) return _dau[k]; const g = new THREE.SphereGeometry(.36, k ? 40 : 20, k ? 30 : 14), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const t = y / .36, ma = Math.exp(-Math.pow((t + .38) / .34, 2)), cam = Math.max(0, -t - .45); x *= 1.04 + ma * .055 - cam * .1; z *= .96 + ma * .05 + (z > 0 ? cam * .06 : -cam * .1); y *= t < 0 ? .985 : .97; P.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); /* nối mép đường kinh tuyến cho khỏi có vệt */ const N = g.attributes.normal, w = (k ? 40 : 20) + 1; for (let r = 0; r < P.count / w; r++) { const a = r * w, b = a + w - 1, n = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); }
  return (_dau[k] = g);
}
function matMui(m, o) {
  const h = BIND[X.dau][1] + V.dau, d = { x: X.dau };
  /* đầu: khối hơi vuông tròn, cằm thon */
  m.them(khoiDau(), new THREE.Matrix4().makeTranslation(0, h, 0), o.da, { ...d, b: .58 });
  for (const s of [-1, 1]) {
    m.cau(.075, o.da, s * .365, h - .04, -.01, { ...d, b: .6, sx: .55, sy: 1, sz: .8, seg: 12 }); m.cau(.04, tron(o.da, '#d9735e', .35), s * .39, h - .04, .012, { ...d, sx: .4, seg: 8 });
    /* mắt */
    const mx = { x: X.mat };
    m.cau(.052, '#231a1c', s * .135, h - .012, .33, { ...mx, b: .12, sx: .82, sy: 1.28, sz: .42, seg: 16 });
    m.cau(.017, '#ffffff', s * .135 + .016, h + .018, .354, { ...mx, b: .2, s: .7, sz: .5, seg: 8, seg2: 6 }); m.cau(.009, '#ffffff', s * .135 - .014, h - .034, .354, { ...mx, s: .5, sz: .5, seg: 6, seg2: 5 });
    if (!o.nam) { m.nang_(.007, .03, '#231a1c', s * .186, h + .036, .312, { ...mx, rz: s * -1.0, seg: 6, cap: 2 }); }
    m.cau(.06, tron(o.da, '#ff6f61', .42), s * .215, h - .105, .268, { ...d, b: .8, sx: 1, sy: .62, sz: .34, ry: s * .62, seg: 12 });
    m.nang_(o.nam ? .0135 : .009, .062, o.mauToc, s * .138, h + .1, .333, { x: X.may, rz: PI / 2 - s * .16, ry: s * .3, seg: 7, cap: 3 });
  }
  m.cau(.03, tron(o.da, '#d9735e', .2), 0, h - .075, .35, { ...d, b: .6, sy: .8, seg: 10 });
  /* miệng cười khép và miệng nói */
  m.xuyen(.052, .0105, '#8f3a34', 0, h - .118, .322, { x: X.cuoi, cung: PI * .84, rz: PI + PI * .08, rx: .1, seg: 14, seg2: 6 });
  m.cau(.052, '#6b1f22', 0, h - .15, .312, { x: X.mieng, b: .5, sx: 1.05, sy: .95, sz: .5, seg: 14 }); m.cau(.03, '#f08a80', 0, h - .172, .326, { x: X.mieng, sx: 1, sy: .5, sz: .42, seg: 10 }); m.hop(.058, .014, .012, '#ffffff', 0, h - .118, .334, { x: X.mieng, r: .005 });
}
function toc(m, o) {
  const h = BIND[X.dau][1] + V.dau, c = o.mauToc, c2 = tron(c, '#8a5a3c', .1), d = { x: X.dau, b: .62 }, k = o.toc;
  /* mũ tóc: nửa cầu dày ôm sau đầu */
  const chom = (r, xo) => { const g = new THREE.SphereGeometry(r, Math.round(26 * Math.max(.5, MUC.ct)), Math.round(16 * Math.max(.5, MUC.ct)), 0, PI * 2, 0, PI * .54); m.them(g, new THREE.Matrix4().compose(new THREE.Vector3(0, h + .022, -.028), new THREE.Quaternion().setFromEuler(new THREE.Euler(xo, 0, 0)), new THREE.Vector3(1.04, 1, 1)), c, d); };
  chom(.39, -.46); m.cau(.372, c, 0, h - .02, -.07, { ...d, sy: .92, sz: .88, seg: 22 });
  const mai = (ds, r) => ds.forEach(([x, y, z, rz, s]) => m.nang_(r || .062, .12, x % 2 ? c : c2, x, h + y, z, { ...d, rz: rz, rx: -.35, sx: 1, seg: 10, cap: 4 }));
  const long = (x, y, z, l, r, rx, rz) => m.nang_(r, l, c, x, h + y, z, { ...d, rx: rx || 0, rz: rz || 0, seg: 12, cap: 5 });
  if (k === 're' || k === 'ngan') {
    if (k === 're') { m.cau(.2, c, -.1, h + .27, .17, { ...d, sx: 1.25, sy: .55, sz: .85, rz: .3 }); m.cau(.17, c2, .13, h + .275, .15, { ...d, sx: 1.05, sy: .5, sz: .85, rz: -.42 }); m.cau(.13, c, .0, h + .36, .03, { ...d, sx: 1.6, sy: .5, sz: 1.2 }); }
    else if (!(o.pk && o.pk.includes('muLuoi'))) { m.cau(.22, c, 0, h + .262, .13, { ...d, sx: 1.42, sy: .5, sz: .92 }); m.cau(.16, c2, 0, h + .34, .02, { ...d, sx: 1.6, sy: .42, sz: 1.3 }); }
    for (const s of [-1, 1]) m.hop(.05, .16, .12, c, s * .357, h + .03, .05, { ...d, r: .02 });
  } else if (k === 'dung') { for (let i = 0; i < 7; i++) { const a = -1.05 + i * .35; m.non(.085, .2, i % 2 ? c : c2, Math.sin(a) * .27, h + .31 - Math.abs(a) * .05, .14 - Math.abs(a) * .05, { ...d, rz: -a * .55, rx: .5, seg: 9 }); } m.cau(.24, c, 0, h + .26, .02, { ...d, sx: 1.3, sy: .55, sz: 1.15 }); }
  else if (k === 'roi') { const r = ngau(bam(c + k)); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2, q = .22 + r() * .05; m.cau(.1 + r() * .035, i % 3 ? c : c2, Math.sin(a) * q, h + .25 + r() * .07 - (Math.cos(a) > .3 ? .01 : .03), Math.cos(a) * q * .95 + .03, { ...d, sy: .8, seg: 12 }); } m.cau(.2, c, 0, h + .31, 0, { ...d, sx: 1.2, sy: .55 }); }
  else {
    /* tóc nữ: mái và hai bên */
    if (k === 'xoan') { const r = ngau(bam(c)); for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; if (Math.cos(a) > .62) { m.cau(.092, i % 2 ? c : c2, Math.sin(a) * .28, h + .22, Math.cos(a) * .29, { ...d, seg: 12 }); continue; } m.cau(.115 + r() * .03, i % 2 ? c : c2, Math.sin(a) * .35, h + .08 - r() * .26, Math.cos(a) * .32 - .05, { ...d, seg: 12 }); m.cau(.115, c, Math.sin(a) * .28, h + .25, Math.cos(a) * .26 - .04, { ...d, seg: 12 }); } }
    else {
      const cach = k === 'dai' || k === 'bui' ? 1 : 0;
      if (cach) { m.cau(.19, c, -.135, h + .215, .225, { ...d, sx: 1.12, sy: .72, sz: .55, rz: .62, ry: -.3 }); m.cau(.19, c2, .135, h + .215, .225, { ...d, sx: 1.12, sy: .72, sz: .55, rz: -.62, ry: .3 }); }
      else for (let i = 0; i < 5; i++) { const x = -.2 + i * .1; m.cau(.085, i % 2 ? c2 : c, x, h + .185 - Math.abs(x) * .12, .3 - Math.abs(x) * .32, { ...d, sx: .85, sy: 1.25, sz: .55, rz: -x * .8, seg: 12 }); }
      const s0 = k === 'dai' ? .34 : k === 'bob' ? .17 : .07;
      for (const s of [-1, 1]) { long(s * .345, .02 - s0 / 2, .06, s0, k === 'dai' ? .072 : .07, .04, s * -.05); if (k === 'dai' || k === 'bob') long(s * .315, -.02 - s0 / 2, -.1, s0 + .06, .1, 0, s * -.03); }
      if (k === 'dai') { m.cau(.3, c, 0, h - .27, -.17, { ...d, sx: 1.02, sy: 1.12, sz: .5 }); m.cau(.2, c2, 0, h - .5, -.18, { ...d, sx: 1.2, sy: .8, sz: .5 }); }
      if (k === 'bob') m.cau(.33, c, 0, h - .16, -.1, { ...d, sx: 1.06, sy: .74, sz: .8 });
      if (k === 'duoi') { m.cau(.075, o.nhan, 0, h + .17, -.4, { ...d, sz: .8 }); m.cau(.13, c, 0, h + .13, -.5, { ...d }); m.nang_(.11, .26, c2, 0, h - .07, -.53, { ...d, rx: .2 }); m.non(.1, .2, c, 0, h - .3, -.5, { ...d, rx: PI + .2 }); }
      if (k === 'bui') { m.cau(.165, c, 0, h + .4, -.12, { ...d, seg: 18 }); m.xuyen(.1, .035, o.nhan, 0, h + .315, -.1, { ...d, rx: PI / 2 - .25 }); }
      if (k === 'haiBui') for (const s of [-1, 1]) { m.cau(.135, c, s * .27, h + .31, -.06, { ...d, seg: 16 }); m.xuyen(.085, .025, o.nhan, s * .225, h + .245, -.05, { ...d, rz: s * -.75, rx: PI / 2 }); }
    }
  }
}
function phuKien(m, o) {
  const h = BIND[X.dau][1] + V.dau, d = { x: X.dau, b: .4 }, co = (k) => o.pk && o.pk.includes(k);
  if (co('kinhTron')) { for (const s of [-1, 1]) m.xuyen(.082, .011, '#2b2430', s * .135, h - .012, .365, { ...d, ry: s * .16, seg: 22 }); m.nang_(.009, .05, '#2b2430', 0, h + .005, .378, { ...d, rz: PI / 2, seg: 6, cap: 2 }); }
  if (co('kinhVuong')) { for (const s of [-1, 1]) for (const [w, hh, x, y] of [[.17, .016, 0, .058], [.17, .012, 0, -.055], [.013, .12, .08, 0], [.013, .12, -.08, 0]]) m.hop(w, hh, .014, '#23242e', s * .135 + x, h - .012 + y, .362 - Math.abs(x) * .1, { ...d, r: .005, ry: s * .12 }); m.nang_(.009, .04, '#23242e', 0, h + .01, .374, { ...d, rz: PI / 2, seg: 6, cap: 2 }); }
  if (co('kinhMat')) { for (const s of [-1, 1]) m.hop(.16, .1, .03, '#15161c', s * .125, h - .005, .355, { ...d, r: .035, b: .1, ry: s * .14 }); m.nang_(.011, .06, '#15161c', 0, h + .015, .37, { ...d, rz: PI / 2, seg: 6, cap: 2 }); }
  if (co('kinhBoi')) { for (const s of [-1, 1]) m.cau(.075, '#38b6e8', s * .125, h - .005, .335, { ...d, sz: .5, b: .1 }); m.xuyen(.378, .016, '#1d4ed8', 0, h, 0, { ...d, rx: PI / 2 }); }
  if (co('taiNghe')) { m.xuyen(.405, .017, '#f4f5f9', 0, h + .02, -.01, { ...d, cung: PI }); m.tru(.066, .066, .05, '#f4f5f9', -.405, h - .035, 0, { ...d, rz: PI / 2 }); m.cau(.05, o.nhan, -.432, h - .035, 0, { ...d, sx: .4 }); m.nang_(.01, .17, '#f4f5f9', -.35, h - .14, .16, { ...d, rx: -1.12, ry: .5, seg: 6 }); m.cau(.027, '#30323d', -.27, h - .176, .262, d); }
  if (co('taiNgheTo')) { m.xuyen(.415, .028, '#2c2d38', 0, h + .02, -.01, { ...d, cung: PI }); for (const s of [-1, 1]) { m.tru(.105, .105, .075, '#2c2d38', s * .4, h - .03, 0, { ...d, rz: PI / 2 }); m.tru(.07, .07, .02, o.nhan, s * .444, h - .03, 0, { ...d, rz: PI / 2, s: .35 }); } }
  if (co('noi')) { m.cau(.27, '#c8453b', -.05, h + .36, -.04, { ...d, sx: 1.42, sy: .42, sz: 1.3, rz: .14, b: .9 }); m.nang_(.014, .04, '#c8453b', -.07, h + .485, -.04, { ...d, seg: 6 }); }
  if (co('muLuoi')) { m.them(new THREE.SphereGeometry(.405, 24, 12, 0, PI * 2, 0, PI * .46), new THREE.Matrix4().makeRotationX(-.12).setPosition(0, h + .045, -.01), o.nhan, d); m.them(new THREE.CylinderGeometry(.25, .25, .025, 24, 1, false, -PI / 2, PI), new THREE.Matrix4().makeRotationX(.14).setPosition(0, h + .1, .29), tron(o.nhan, '#000000', .18), d); m.cau(.03, '#ffffff', 0, h + .45, -.04, d); }
  if (co('nonRom')) { m.tru(.62, .64, .03, '#efd08a', 0, h + .15, -.01, { ...d, seg: 30, rx: -.06 }); m.tien([[.36, 0], [.355, .12], [.3, .24], [.12, .29], [0, .295]], '#efd08a', 0, h + .15, -.02, d); m.tien([[.368, 0], [.366, .07], [.35, .075]], '#c2553d', 0, h + .16, -.02, d); }
  if (co('nonThuyen')) { m.tien([[.34, 0], [.35, .08], [.43, .16], [.42, .21], [0, .235]], '#ffffff', 0, h + .17, -.02, d); m.tien([[.36, 0], [.365, .07], [.34, .075]], '#1b2136', 0, h + .165, -.02, d); m.them(new THREE.CylinderGeometry(.2, .2, .02, 20, 1, false, -PI / 2, PI), new THREE.Matrix4().makeRotationX(.25).setPosition(0, h + .16, .27), '#1b2136', { ...d, b: .2 }); m.cau(.035, '#e9b949', 0, h + .25, .4, { ...d, sz: .5, b: .3 }); }
  if (co('nonTaiBeo')) { m.tien([[.5, -.06], [.38, .06], [.35, .2], [.28, .25], [0, .255]], '#7f8f4a', 0, h + .13, -.02, d); }
  if (co('bangDau')) m.tien([[.375, 0], [.385, .035], [.375, .07]], '#ff6b35', 0, h + .1, -.01, { ...d, sx: 1.04 });
  if (co('butTai')) m.tru(.014, .014, .22, '#f5b83d', .37, h + .06, .03, { ...d, rx: 1.35, rz: .1, seg: 6 });
  if (co('vuong')) { m.tien([[.2, 0], [.24, .13], [.22, .13], [.18, 0]], '#f0c24a', 0, h + .345, -.03, { ...d, b: .25, s: .15 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; m.non(.055, .11, '#f0c24a', Math.sin(a) * .22, h + .51, Math.cos(a) * .22 - .03, { ...d, b: .25, s: .15, seg: 6 }); m.cau(.022, i % 2 ? '#e5483f' : '#38b6e8', Math.sin(a) * .23, h + .57, Math.cos(a) * .23 - .03, { ...d, b: .1 }); } }
}
function than(m, o) {
  const y = V.hong, T = { x: X.than }, k = o.kieu, ao = o.ao, dam = tron(ao, '#000000', .16);
  /* thân: hạt đậu mềm */
  const than0 = [[0, -.075], [.1, -.075], [.175, -.045], [.2, .03], [.198, .13], [.205, .23], [.2, .31], [.165, .375], [.1, .41], [0, .42]];
  m.tien(o.aoTran ? than0 : than0, o.aoTran ? o.da : ao, 0, y, 0, { ...T, sz: .84, seg: 26, b: .82 });
  m.tru(.075, .085, .09, o.da, 0, y + V.co, .005, { ...T, seg: 14, b: .6 });
  if (o.vay) m.tien([[0, .08], [.16, .08], [.205, .02], [.265, -.16], [.255, -.175], [0, -.12]], o.vay, 0, y, 0, { x: X.hong, sz: .88, seg: 26 });
  if (k === 'vest') { /* ve áo, áo trong, nút */
    m.ep(hinh([[-.075, .39], [.075, .39], [0, .14]]), .03, o.trong, 0, y, .148, { ...T, rx: -.04, vat: .01 });
    for (const s of [-1, 1]) m.ep(hinh([[0, 0], [.075, .03], [.05, -.1], [-.03, -.24]]), .022, dam, s * .058, y + .36, .172, { ...T, rx: -.06, ry: s * .2, rz: 0, vat: .008, sc: 1 });
    m.cau(.013, '#f0c24a', 0, y + .1, .172, T); m.cau(.013, '#f0c24a', 0, y + .03, .172, T); m.tien([[.09, 0], [.108, .02], [.1, .06], [.085, .06]], o.trong, 0, y + .385, 0, { ...T, sz: .9 });
  } else if (k === 'somi') { for (const s of [-1, 1]) m.hop(.095, .05, .026, '#ffffff', s * .05, y + .392, .105, { ...T, rz: s * -.55, ry: s * .3, r: .01 }); for (let i = 0; i < 3; i++) m.cau(.011, '#ffffff', 0, y + .3 - i * .085, .17 + (i === 1 ? .003 : 0), T); m.hop(.07, .012, .012, dam, .09, y + .27, .158, { ...T, r: .004, ry: .4 }); }
  else if (k === 'hoodie') { m.xuyen(.125, .052, dam, 0, y + .39, -.02, { ...T, rx: PI / 2 - .22, sy: 1, seg: 22 }); m.hop(.2, .1, .03, dam, 0, y + .07, .158, { ...T, r: .03 }); for (const s of [-1, 1]) m.nang_(.008, .1, '#ffffff', s * .045, y + .29, .172, { ...T, seg: 6 }); }
  else if (k === 'len') { m.xuyen(.1, .032, dam, 0, y + .4, 0, { ...T, rx: PI / 2, seg: 22 }); m.tien([[.178, -.07], [.206, -.05], [.208, 0], [.2, .01]], dam, 0, y, 0, { ...T, sz: .85 }); }
  else if (k === 'polo') { for (const s of [-1, 1]) { m.hop(.1, .052, .028, ao, s * .052, y + .39, .108, { ...T, rz: s * -.5, ry: s * .3, r: .01 }); m.hop(.1, .008, .03, '#e5483f', s * .056, y + .371, .117, { ...T, rz: s * -.5, ry: s * .3, r: .002 }); m.hop(.1, .008, .03, '#ffffff', s * .057, y + .379, .1155, { ...T, rz: s * -.5, ry: s * .3, r: .002 }); } m.hop(.036, .13, .012, dam, 0, y + .315, .164, { ...T, r: .005, rx: -.12 }); for (let i = 0; i < 2; i++) m.cau(.009, '#c9cede', 0, y + .345 - i * .05, .171 + i * .005, T); m.xuyen(.022, .006, '#ffffff', .09, y + .28, .163, { ...T, ry: .45, seg: 14 }); m.hop(.05, .007, .008, '#ffffff', .09, y + .238, .167, { ...T, ry: .45, r: .002 }); }
  else if (k === 'thun') { m.xuyen(.095, .02, dam, 0, y + .405, 0, { ...T, rx: PI / 2 }); m.cau(.045, '#ffffff', .085, y + .27, .155, { ...T, sz: .3, ry: .4 }); }
  else if (k === 'yem') { m.hop(.2, .19, .04, '#4a6fa5', 0, y + .2, .15, { ...T, r: .03 }); m.tien([[0, -.085], [.12, -.085], [.185, -.05], [.212, .03], [.21, .1], [.2, .1]], '#4a6fa5', 0, y, 0, { ...T, sz: .85 }); for (const s of [-1, 1]) { m.nang_(.018, .13, '#4a6fa5', s * .085, y + .33, .125, { ...T, rx: -.5, seg: 6 }); m.cau(.014, '#f0c24a', s * .08, y + .275, .172, T); } }
  if (o.pk && o.pk.includes('caVat')) { m.hop(.045, .04, .03, o.nhan, 0, y + .372, .135, { ...T, r: .01 }); m.ep(hinh([[-.02, 0], [.02, 0], [.036, -.19], [0, -.23], [-.036, -.19]]), .014, o.nhan, 0, y + .36, .172, { ...T, vat: .006 }); }
  if (o.pk && o.pk.includes('ghimVang')) m.cau(.024, '#f0c24a', -.1, y + .3, .165, { ...T, sz: .5, b: .2, s: .3 });
  if (o.the !== false && k !== 'boi') { for (const s of [-1, 1]) m.nang_(.006, .2, o.nhan, s * .055, y + .29, .168, { ...T, rz: s * .3, rx: -.07, seg: 5, cap: 2 }); m.hop(.075, .095, .012, '#ffffff', 0, y + .155, .183, { ...T, r: .008 }); m.hop(.055, .022, .006, o.nhan, 0, y + .18, .19, { ...T, r: .002 }); }
}
function hinh(ds) { const s = new THREE.Shape(); ds.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); return s; }
function chi(m, o) {
  /* tay, chân: viên nang mềm, khớp cong mượt nhờ trọng số chuyển dần */
  const y = V.hong, vai = y + V.vaiY, tayDai = o.tay || (o.kieu === 'thun' || o.kieu === 'yem' || o.kieu === 'polo' ? 'ngan' : 'dai');
  for (const s of [-1, 1]) {
    const a = s < 0 ? X.vaiT : X.vaiP, x = s * V.vaiX, l = V.bap + V.cang2;
    const coAo = tayDai !== 'khong' && !o.aoTran, c1 = coAo ? o.ao : o.da, c2 = coAo && tayDai === 'dai' ? o.ao : o.da;
    m.cau(.078, c1, x * .93, vai - .008, 0, { x: X.than, seg: 14, b: .82 });
    m.nang_(coAo ? .067 : .056, V.bap, c1, x, vai - V.bap / 2, 0, { x: a, x2: a + 1, w: (px, py) => suave(-py, V.bap / 2 - .05, V.bap / 2 + .06), b: .82, cap: 6, seg: 14 });
    m.nang_(c2 === o.ao ? .06 : .05, V.cang2 - .03, c2, x, vai - V.bap - V.cang2 / 2 + .015, 0, { x: a + 1, b: .8, cap: 6, seg: 14 });
    if (coAo && o.kieu === 'polo') { m.xuyen(.064, .0085, '#e5483f', x, vai - V.bap + .02, 0, { x: a, rx: PI / 2 }); m.xuyen(.064, .0085, '#ffffff', x, vai - V.bap + .006, 0, { x: a, rx: PI / 2 }); m.xuyen(.063, .0085, '#3457b8', x, vai - V.bap - .008, 0, { x: a, rx: PI / 2 }); }
    if (coAo && tayDai === 'dai') m.tru(.062, .064, .035, o.kieu === 'vest' ? o.trong : tron(o.ao, '#000000', .14), x, vai - l + .035, 0, { x: a + 1, seg: 14 });
    m.cau(.062, o.da, x, vai - l - .03, .005, { x: a + 2, sx: .85, sy: 1.08, b: .58, seg: 14 }); m.cau(.026, o.da, x - s * .045, vai - l - .015, .03, { x: a + 2, sy: 1.4, b: .58, seg: 8 });
    const h = s < 0 ? X.dungT : X.dungP, hx = s * .1, daiQ = o.quanNgan ? 0 : 1, q = o.quan || o.da;
    m.nang_(.092, V.dui - .05, q, hx, y - V.dui / 2 - .015, 0, { x: h, x2: h + 1, w: (px, py) => suave(-py, .04, .17), b: .85, cap: 6, seg: 14 });
    m.nang_(daiQ && o.quan ? .085 : .06, V.cang - .1, daiQ && o.quan ? q : o.da, hx, y - V.dui - V.cang / 2 + .03, 0, { x: h + 1, b: .85, cap: 5, seg: 14 });
    if (o.giay) { m.cau(.085, o.giay, hx, .06, .035, { x: h + 1, sx: .9, sy: .68, sz: 1.42, b: .6, seg: 16 }); m.hop(.145, .032, .235, tron(o.giay, '#000000', .3), hx, .017, .035, { x: h + 1, r: .015 }); } else m.cau(.07, o.da, hx, .045, .04, { x: h + 1, sx: .85, sy: .6, sz: 1.5, b: .6, seg: 12 });
  }
  m.cau(.185, o.quan || o.da, 0, y - .015, 0, { x: X.hong, sx: 1.02, sy: .66, sz: .86, b: .85 });
}
function suave(v, a, b) { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
/* đồ cầm tay */
function cam(m, ds) {
  const y = V.hong + V.vaiY - V.bap - V.cang2 - .04, xP = V.vaiX, P = { x: X.tayP }, Tt = { x: X.tayT }, co = (k) => ds && ds.includes(k);
  if (co('bang')) { m.hop(.3, .012, .22, '#30323d', -xP + .06, y - .01, .11, { ...Tt, r: .006 }); m.hop(.27, .008, .19, '#bfe3ff', -xP + .06, y - .001, .11, { ...Tt, r: .003, s: .7 }); }
  if (co('hoSo')) { m.hop(.24, .02, .3, '#f0c24a', xP - .03, y - .02, .12, { ...P, r: .008 }); m.hop(.2, .01, .25, '#ffffff', xP - .03, y - .004, .13, { ...P, r: .004, s: .25 }); }
  if (co('ly')) { m.tien([[0, 0], [.04, 0], [.052, .11], [.044, .11], [.036, .02]], '#ffffff', xP, y - .03, .07, P); m.tru(.044, .044, .01, '#6b3f24', xP, y + .062, .07, P); }
  if (co('dua')) { m.cau(.1, '#7fae3f', xP, y + .02, .1, P); m.tru(.05, .05, .02, '#fff8e6', xP, y + .1, .1, P); m.tru(.007, .007, .16, '#e5483f', xP + .02, y + .17, .1, { ...P, rz: -.25, seg: 6 }); }
  if (co('co')) m.tru(.011, .02, 1.5, '#b9803f', xP, y, .6, { ...P, rx: PI / 2, seg: 8 });
  if (co('vot')) { m.tru(.018, .018, .12, '#b9803f', xP, y - .08, .02, { ...P, seg: 8 }); m.tru(.1, .1, .018, '#e5483f', xP, y - .2, .02, { ...P, rx: PI / 2 }); }
  if (co('ta')) for (const [sx, B] of [[-1, Tt], [1, P]]) { m.tru(.014, .014, .26, '#aeb4c2', sx * xP, y, .02, { ...B, rz: PI / 2, seg: 8 }); for (const s of [-1, 1]) m.tru(.062, .062, .07, '#30323d', sx * xP + s * .11, y, .02, { ...B, rz: PI / 2, seg: 14 }); }
  if (co('can')) { m.tru(.008, .02, 1.9, '#8a5a34', xP, y + .5, .8, { ...P, rx: 1.02, seg: 7 }); m.tru(.035, .035, .05, '#30323d', xP, y - .02, .14, { ...P, rz: PI / 2, seg: 10 }); }
  if (co('mai')) { m.tru(.014, .014, 1.6, '#dfe3ec', xP, y - .3, .03, { ...P, seg: 8 }); m.hop(.17, .42, .025, '#30323d', xP, y - 1.2, .03, { ...P, r: .012 }); }
}

export function dungHinh(o, ct) { const cu = MUC.ct; MUC.ct = ct || 1; const m = new Me(); if (o.robot) { dungRobot(m, o, X, V); if (o.cam && o.cam.includes('do')) doNghe(m, o.doNghe, X, V, o.nhan); } else { than(m, o); chi(m, o); matMui(m, o); if (!o.troc) toc(m, o); phuKien(m, o); } cam(m, o.cam); MUC.ct = cu; return m.hinh(); }

let _vl = null;
export function vatLieuNguoi() { return _vl || (_vl = datNan({ roughness: 1 })); }

export class Nguoi {
  constructor(o, ct) {
    this.o = o; this.ct = ct || 1; const BD = o.robot ? BIND_R : BIND; this.xuong = BD.map(() => new THREE.Bone()); BD.forEach((p, i) => { const c = CHA[i], q = c < 0 ? [0, 0, 0] : BD[c]; this.xuong[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (c >= 0) this.xuong[c].add(this.xuong[i]); });
    this.goc = new THREE.Group(); this.goc.rotation.order = 'YXZ'; this.luoi = new THREE.SkinnedMesh(dungHinh(o, this.ct), vatLieuNguoi()); this.goc.add(this.xuong[0]); this.goc.add(this.luoi); this.goc.updateMatrixWorld(true);
    this.luoi.bind(new THREE.Skeleton(this.xuong)); this.luoi.frustumCulled = false; this.luoi.castShadow = false; /* bóng dưới chân vẽ riêng trong chinh.js */ this.luoi.receiveShadow = true;
    this.pha = Math.random() * 6.28; this.chop = 1 + Math.random() * 4; this.dangChop = 0; this.mo = 0; this.moMuon = 0; this.dau = new THREE.Vector3(0, 0, 0); this.tu = 'dung'; this.ghe = .42; this.nghieng = 0; this.nhin = null; this.kyLuat = 0;
    this.x = 0; this.y = 0; this.z = 0; this.h = 0; this.duong = []; this.toc = 3; this.cho = 0; this._gat = 0;
  }
  doi(o) { Object.assign(this.o, o); this.luoi.geometry.dispose(); this.luoi.geometry = dungHinh(this.o, this.ct); }
  net(ct) { if (ct === this.ct) return; this.ct = ct; this.doi({}); }
  camDo(ds) { const k = (ds || []).join(); if (k === (this.o.cam || []).join()) return; this.doi({ cam: ds || [] }); }
  dat(x, y, z, h) { this.x = x; this.y = y; this.z = z; if (h != null) this.h = h; this.goc.position.set(x, y, z); this.goc.rotation.set(0, this.h, 0); }
  dinhDau(v) { return this.xuong[X.dau].getWorldPosition(v); }
  /* cử động theo tư thế; t: giây, dt: bước, noi: 0..1 độ mở miệng */
  capNhat(t, dt) {
    const B = this.xuong, p = this.tu, s1 = (i, x, y, z) => B[i].rotation.set(x || 0, y || 0, z || 0), pi = PI, f = this.pha;
    for (let i = 0; i < 13; i++) s1(i, 0, 0, 0); B[0].position.set(0, V.hong, 0); s1(X.vaiT, 0, 0, -.13); s1(X.vaiP, 0, 0, .13); s1(X.khuyuT, -.12); s1(X.khuyuP, -.12);
    const ngoi = (y) => { B[0].position.y = y + .1; for (const i of [X.dungT, X.dungP]) s1(i, -1.5, 0, i === X.dungT ? -.07 : .07); s1(X.goiT, 1.45); s1(X.goiP, 1.45); };
    const tho = Math.sin(t * 1.7 + f); B[1].scale.set(1 + tho * .006, 1 + tho * .012, 1 + tho * .01);
    const noi = this.moMuon > .02;
    switch (p) {
      case 'di': case 'chay': { const c = p === 'chay'; this.buoc = (this.buoc || 0) + dt * (c ? 12.5 : 8.6); const s = Math.sin(this.buoc), a = c ? .95 : .62; s1(X.dungT, -s * a); s1(X.dungP, s * a); s1(X.goiT, Math.max(0, s) * (c ? 1.4 : .75)); s1(X.goiP, Math.max(0, -s) * (c ? 1.4 : .75)); const g = (this.o.cam || []).length ? .25 : 1; s1(X.vaiT, s * a * .8 * (this.o.cam && this.o.cam.includes('bang') ? .1 : 1) - (this.o.cam && this.o.cam.includes('bang') ? .75 : 0), 0, -.16); s1(X.vaiP, -s * a * .8 * g - (g < 1 ? .5 : 0), 0, .16); s1(X.khuyuT, c ? -1.5 : -.45); s1(X.khuyuP, c ? -1.5 : -.45); B[0].position.y = V.hong + Math.abs(Math.cos(this.buoc)) * (c ? .07 : .035) - .02; s1(X.than, c ? .16 : .05, Math.sin(this.buoc) * .06, 0); s1(X.dau, -.03, 0, Math.sin(this.buoc) * .035); break; }
      case 'go': { ngoi(this.ghe); const k = t * 11 + f; s1(X.than, .1 + Math.sin(t * .8 + f) * .02); s1(X.vaiT, -.72 + Math.sin(k) * .06, .28, -.1); s1(X.vaiP, -.72 + Math.sin(k + 1.9) * .06, -.28, .1); s1(X.khuyuT, -.85); s1(X.khuyuP, -.85); s1(X.dau, .1 + Math.sin(t * 1.3 + f) * .03, Math.sin(t * .6 + f) * .12, Math.sin(t * .9 + f) * .025); break; }
      case 'nghi': { ngoi(this.ghe); s1(X.vaiT, -.5, .3, -.06); s1(X.vaiP, -.5, -.3, .06); s1(X.khuyuT, -.95); s1(X.khuyuP, -.95); s1(X.than, .03 + Math.sin(t * .7 + f) * .02, Math.sin(t * .31 + f) * .06); s1(X.dau, .03 + Math.sin(t * .53 + f) * .04, Math.sin(t * .37 + f * 2) * .34, Math.sin(t * .29 + f) * .05); break; }
      case 'hop': { ngoi(this.ghe); const n = this.nangNoi || 0; s1(X.than, .04 - n * .03, Math.sin(t * .4 + f) * .03); const g = Math.sin(t * 2.3 + f), g2 = Math.sin(t * 1.7 + f * 2);
        s1(X.vaiT, -.62 - n * (.25 + .22 * g2), .25, -.1 - n * .12); s1(X.khuyuT, -.95 - n * .35 * (g2 * .5 + .5)); s1(X.vaiP, -.62 - n * (.4 + .3 * g), -.25, .1 + n * .18); s1(X.khuyuP, -.95 - n * .5 * (g * .5 + .5)); s1(X.dau, .02 + n * Math.sin(t * 3.1) * .05, Math.sin(t * .4 + f) * .06 * (1 - n), n * Math.sin(t * 1.9 + f) * .05); break; }
      case 'ngoi': ngoi(this.ghe); s1(X.vaiT, -.55, .1, -.05); s1(X.vaiP, -.55, -.1, .05); s1(X.khuyuT, -.55); s1(X.khuyuP, -.55); s1(X.dau, 0, Math.sin(t * .5 + f) * .2); break;
      case 'massage': ngoi(this.ghe); s1(X.than, -.38); s1(X.dau, -.12, 0, Math.sin(t * .6) * .08); B[0].position.x = Math.sin(t * 38) * .005; s1(X.vaiT, -.45, 0, -.12); s1(X.vaiP, -.45, 0, .12); s1(X.khuyuT, -.4); s1(X.khuyuP, -.4); break;
      case 'cau': ngoi(this.ghe); s1(X.than, .06); s1(X.vaiT, -.95, .3, 0); s1(X.vaiP, -.95 + Math.sin(t * .9) * .05, -.1, 0); s1(X.khuyuT, -.6); s1(X.khuyuP, -.45); break;
      case 'uong': { ngoi(this.ghe); const d = (Math.sin(t * .9 + f) + 1) / 2; s1(X.vaiP, -.65 - d * .55, -.25, 0); s1(X.khuyuP, -1.1 - d * .95); s1(X.vaiT, -.6, .2, 0); s1(X.khuyuT, -.7); s1(X.dau, -.08 * d, Math.sin(t * .5) * .15); break; }
      case 'ke': { ngoi(this.ghe); s1(X.vaiT, -.6, .2, 0); s1(X.khuyuT, -.7); s1(X.vaiP, -.75 + Math.sin(t * 2.4) * .28, -.1, .2); s1(X.khuyuP, -1.15); s1(X.dau, 0, Math.sin(t * .7) * .2, Math.sin(t * 1.1) * .06); break; }
      case 'nam': this.goc.rotation.x = this.nghieng || -1.5; s1(X.vaiT, -.2, 0, -.35); s1(X.vaiP, (this.o.cam || []).includes('dua') ? -1.1 : -.2, 0, .35); s1(X.khuyuP, (this.o.cam || []).includes('dua') ? -1.3 : -.2); s1(X.dungT, this.nghieng > -1.3 ? -.3 : 0, 0, -.06); s1(X.dungP, this.nghieng > -1.3 ? -.3 : 0, 0, .06); break;
      case 'co': s1(X.than, .72); s1(X.dau, -.4); s1(X.dungT, -.3); s1(X.dungP, .2); s1(X.vaiT, -1.5, .2, -.3); s1(X.vaiP, -1.25 + Math.max(0, Math.sin(t * 1.6)) * .4); s1(X.khuyuP, -.3); break;
      case 'bong': { const q = Math.sin(t * 4.2 + f); B[0].position.set(q * .1, V.hong - .05, 0); s1(X.dungT, -.35); s1(X.dungP, -.35); s1(X.goiT, .5); s1(X.goiP, .5); s1(X.than, .22, q * .4); s1(X.vaiP, -.85, 0, .4 + q * .5); s1(X.khuyuP, -.9); s1(X.vaiT, -.5); s1(X.khuyuT, -.9); break; }
      case 'nangTa': { const a = Math.max(0, Math.sin(t * 2.4)), b = Math.max(0, -Math.sin(t * 2.4)); s1(X.khuyuT, -.2 - a * 2); s1(X.khuyuP, -.2 - b * 2); s1(X.dau, 0, 0, (a - b) * .06); break; }
      case 'coVu': { const c = Math.sin(t * 7 + f), b = (this.o.cam || []).includes('bang'); B[0].position.y = V.hong + Math.abs(c) * .03; s1(X.vaiP, -2.2 + c * .3, 0, .3); s1(X.khuyuP, -.5); if (b) { s1(X.vaiT, -.75, .2, 0); s1(X.khuyuT, -.95); } else { s1(X.vaiT, -2.2 - c * .3, 0, -.3); s1(X.khuyuT, -.5); } break; }
      case 'day': { const q = Math.sin(t * 1.6); s1(X.vaiT, -1.25 - q * .25); s1(X.vaiP, -1.25 - q * .25); s1(X.than, .12 + q * .07); break; }
      case 'cheo': { const w = Math.sin(t * 2.2 + f); s1(X.dungT, -.2); s1(X.dungP, -.2); s1(X.goiT, .3); s1(X.goiP, .3); s1(X.than, .16 + Math.max(0, w) * .2, w * .28); s1(X.vaiP, -1 - w * .5); s1(X.khuyuP, -.4); s1(X.vaiT, -1.4 - w * .4, .5, 0); s1(X.khuyuT, -.5); break; }
      case 'boi': { this.goc.rotation.x = 1.42; const w = t * 3.4; s1(X.vaiT, -(w % (pi * 2))); s1(X.vaiP, -((w + pi) % (pi * 2))); s1(X.dungT, Math.sin(t * 9) * .3); s1(X.dungP, -Math.sin(t * 9) * .3); s1(X.dau, -1.1); break; }
      case 'phao': s1(X.vaiT, -.2, 0, -1.2); s1(X.vaiP, -.2, 0, 1.2); s1(X.dungT, Math.sin(t * 2) * .35); s1(X.dungP, Math.sin(t * 2 + 3) * .35); break;
      case 'noi': { const n = this.nangNoi || 0, g = Math.sin(t * 2.3 + f), g2 = Math.sin(t * 1.7 + f * 2), b = (this.o.cam || []).length; s1(X.than, .02, Math.sin(t * .6 + f) * .05); s1(X.vaiP, b ? -.5 : -.3 - n * (.55 + .3 * g), 0, .16 + n * .14); s1(X.khuyuP, b ? -.7 : -.45 - n * (.7 + .4 * g)); s1(X.vaiT, -.3 - n * (.4 + .25 * g2), 0, -.16 - n * .12); s1(X.khuyuT, -.45 - n * (.6 + .4 * g2)); s1(X.dau, n * Math.sin(t * 3.1) * .05, Math.sin(t * .4 + f) * .07 * (1 - n), Math.sin(t * 1.3 + f) * .045); B[0].position.y = V.hong + tho * .005; break; }
      case 'chao': { s1(X.vaiP, -2.5, 0, .35 + Math.sin(t * 8) * .25); s1(X.khuyuP, -.35 + Math.sin(t * 8) * .2); s1(X.dau, 0, 0, .08); B[0].position.y = V.hong + Math.abs(Math.sin(t * 4)) * .02; break; }
      case 'nhan': s1(X.vaiT, -1.0, .2, 0); s1(X.vaiP, -1.0, -.2, 0); s1(X.khuyuT, -.6); s1(X.khuyuP, -.6); s1(X.dau, .1 + Math.sin(t * 5) * .07); break;
      default: B[0].position.y = V.hong + tho * .004; s1(X.dau, Math.sin(t * .5 + f) * .03, Math.sin(t * .4 + f) * .16); if ((this.o.cam || []).includes('bang')) { s1(X.vaiT, -.75, .2, 0); s1(X.khuyuT, -.95); }
    }
    /* ngoái đầu nhìn người đang nói */
    if (this.nhin) { const dx = this.nhin.x - this.x, dz = this.nhin.z - this.z; let g = Math.atan2(dx, dz) - this.h; g = ((g + pi * 3) % (pi * 2)) - pi; g = Math.max(-.85, Math.min(.85, g)); this._gat += (g - this._gat) * Math.min(1, dt * 5); } else this._gat *= Math.max(0, 1 - dt * 4);
    if (Math.abs(this._gat) > .003) { B[X.dau].rotation.y = B[X.dau].rotation.y * .3 + this._gat * .8; B[X.than].rotation.y += this._gat * .16; }
    if (this.gatDau > 0) { this.gatDau -= dt; B[X.dau].rotation.x += Math.max(0, Math.sin(this.gatDau * 9)) * .16; }
    /* mắt chớp, miệng nói */
    this.chop -= dt; if (this.chop < 0) { this.dangChop = .15; this.chop = 2.2 + Math.random() * 4.2; } let m = 1; if (this.dangChop > 0) { this.dangChop -= dt; m = Math.abs(this.dangChop - .075) / .075; } if (p === 'massage') m = .08; B[X.mat].scale.y = Math.max(.08, m);
    this.mo += (this.moMuon - this.mo) * Math.min(1, dt * 22); const o = Math.max(0, Math.min(1, this.mo)), noi2 = noi || o > .04;
    if (noi2) { B[X.mieng].scale.set(.85 + o * .35, .28 + o * 1.15, 1); B[X.cuoi].scale.setScalar(.0001); } else { B[X.mieng].scale.setScalar(.0001); B[X.cuoi].scale.setScalar(1); }
    if (!this.o.robot) B[X.may].position.y = V.dau + .1 + (noi2 ? o * .022 : 0);
    this.nangNoi = (this.nangNoi || 0) + ((noi ? 1 : 0) - (this.nangNoi || 0)) * Math.min(1, dt * 4);
  }
  /* bước theo đường đi; trả true khi còn đi */
  buocDi(dt, caoDat) {
    if (this.cho > 0) { this.cho -= dt; return this.duong.length > 0; } if (!this.duong.length) return false;
    let con = this.toc * dt; while (con > 0 && this.duong.length) { const g = this.duong[0], dx = g[0] - this.x, dz = g[1] - this.z, d = Math.hypot(dx, dz); if (d <= con) { this.x = g[0]; this.z = g[1]; con -= d; this.duong.shift(); } else { this.x += dx / d * con; this.z += dz / d * con; con = 0; const w = Math.atan2(dx, dz); let q = ((w - this.h + PI * 3) % (PI * 2)) - PI; this.h += q * Math.min(1, dt * 10); } }
    this.y += (caoDat(this.x, this.z) - this.y) * Math.min(1, dt * 12); this.goc.position.set(this.x, this.y, this.z); this.goc.rotation.set(0, this.h, 0); return this.duong.length > 0;
  }
  xoayVe(h, dt) { let q = ((h - this.h + PI * 3) % (PI * 2)) - PI; this.h += q * Math.min(1, dt * 7); this.goc.rotation.set(0, this.h, 0); return Math.abs(q) < .03; }
}

/* dáng của chủ (dùng cho chân dung): đúng bộ polo đen viền đỏ trắng xanh khi đi làm */
export function dangSep(nu) { return { nam: !nu, da: '#f2c6a2', mauToc: '#1d1a1e', toc: nu ? 'dai' : 're', trong: '#ffffff', nhan: '#ff9a2e', the: false, pk: [], vay: null, aoTran: false, quanNgan: false, tay: null, kieu: 'polo', ao: '#17191f', quan: '#2c3142', giay: '#ffffff', cam: [] }; }
