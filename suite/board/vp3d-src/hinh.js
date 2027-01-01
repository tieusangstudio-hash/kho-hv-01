/* hinh.js - bộ dựng hình khối: gom nhiều khối nhỏ thành ít lưới lớn, mỗi đỉnh mang màu, độ bóng và độ tự sáng riêng.
   Nhờ vậy cả hòn đảo chỉ còn vài lệnh vẽ, máy yếu vẫn chạy mượt. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Matrix3();
export function mau(h) { return new THREE.Color(h); }
export function tron(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t).getStyle(); }

/* số giả ngẫu nhiên có hạt giống: lần nào mở cũng ra đúng hòn đảo đó */
export function ngau(hat) { let s = (hat || 7) % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
export function bam(chu) { let h = 2166136261; for (const k of String(chu)) { h ^= k.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; }

export function mt(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy, sz) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy == null ? sx : sy, sz == null ? sx : sz));
}

/* mức chi tiết: 1 là đầy đủ (nhìn gần), .5 là nhẹ (nhìn cả đảo) */
export const MUC = { ct: 1 };
const sg = (n, it) => n <= 8 && !it ? (MUC.ct < .5 ? Math.min(n, 5) : n) : Math.max(it || 5, n >= 44 ? Math.round(n * Math.max(.72, MUC.ct)) : Math.round(n * MUC.ct));

export class Me {   // "mẻ": gom khối
  constructor(goc) { this.pos = []; this.nor = []; this.col = []; this.aux = []; this.idx = []; this.xuong = []; this.nang = []; this.n = 0; this.goc = goc || new THREE.Matrix4(); }
  /* o: {b: độ bóng 0..1 (1 là mờ), s: tự sáng, x: số xương, mau2: màu đỉnh trên (chuyển màu theo chiều cao)} */
  them(geo, m, h, o = {}) {
    const g = geo, P = g.attributes.position, N = g.attributes.normal, M = m ? this.goc.clone().multiply(m) : this.goc;
    _n.getNormalMatrix(M); _c.set(h); const r = _c.r, gg = _c.g, b = _c.b; let c2 = null, y0 = 0, y1 = 1;
    if (o.mau2) { c2 = new THREE.Color(o.mau2); g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y || 1; }
    const lat = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); const ty = _v.y; _v.applyMatrix4(M); this.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.nor.push(_v.x, _v.y, _v.z);
      if (c2) { const t = Math.min(1, Math.max(0, (ty - y0) / (y1 - y0))); this.col.push(r + (c2.r - r) * t, gg + (c2.g - gg) * t, b + (c2.b - b) * t); } else this.col.push(r, gg, b);
      this.aux.push(o.s || 0, o.b == null ? .72 : o.b);
      if (o.x != null) { if (o.w) { const w = o.w(P.getX(i), P.getY(i), P.getZ(i)); this.xuong.push(o.x, o.x2, 0, 0); this.nang.push(1 - w, w, 0, 0); } else { this.xuong.push(o.x, 0, 0, 0); this.nang.push(1, 0, 0, 0); } }
    }
    const I = g.index, k = this.n;
    if (I) for (let j = 0; j < I.count; j += 3) { const a = I.getX(j), b2 = I.getX(j + 1), c = I.getX(j + 2); if (lat) this.idx.push(a + k, c + k, b2 + k); else this.idx.push(a + k, b2 + k, c + k); }
    else for (let j = 0; j < P.count; j += 3) { if (lat) this.idx.push(j + k, j + 2 + k, j + 1 + k); else this.idx.push(j + k, j + 1 + k, j + 2 + k); }
    this.n += P.count; return this;
  }
  hinh() { return dong(this, null, this.idx); }
  /* chia một mẻ lớn thành nhiều ô vuông cạnh o (mét): phóng to thì chỉ vẽ ô đang nhìn thấy */
  hinhO(o) {
    const N = new Map(), I = this.idx, P = this.pos; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / o) * 1000 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / o); let q = N.get(k); if (!q) N.set(k, (q = [])); q.push(I[i], I[i + 1], I[i + 2]); }
    const moi = new Int32Array(this.n); return [...N.values()].map((q) => { moi.fill(-1); const giu = []; const id = new Array(q.length); for (let i = 0; i < q.length; i++) { const v = q[i]; if (moi[v] < 0) { moi[v] = giu.length; giu.push(v); } id[i] = moi[v]; } return dong(this, giu, id); });
  }
  /* nhập cả một mẻ khác vào, kèm phép dời */
  gop(g, M) { _n.getNormalMatrix(M); const k = this.n; for (let i = 0; i < g.n; i++) { _v.fromArray(g.pos, i * 3).applyMatrix4(M); this.pos.push(_v.x, _v.y, _v.z); _v.fromArray(g.nor, i * 3).applyMatrix3(_n).normalize(); this.nor.push(_v.x, _v.y, _v.z); this.col.push(g.col[i * 3], g.col[i * 3 + 1], g.col[i * 3 + 2]); this.aux.push(g.aux[i * 2], g.aux[i * 2 + 1]); } for (let i = 0; i < g.idx.length; i++) this.idx.push(g.idx[i] + k); this.n += g.n; return this; }
  /* khối hay dùng */
  hop(w, h, d, c, x, y, z, o = {}) { const r = Math.min(o.r == null ? .05 : o.r, w / 2 - .001, h / 2 - .001, d / 2 - .001); /* cạnh bo dưới 2 cm mắt không thấy: dùng hộp thường, nhẹ hơn 9 lần */ const g = r > (MUC.ct > .7 ? .012 : .021) ? new RoundedBoxGeometry(w, h, d, o.seg || (r > .09 && MUC.ct > .7 ? 3 : 1), r) : new THREE.BoxGeometry(w, h, d); return this.them(g, mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  tru(r1, r2, h, c, x, y, z, o = {}) { return this.them(new THREE.CylinderGeometry(r1, r2, h, sg(o.seg || 18)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  cau(r, c, x, y, z, o = {}) { return this.them(new THREE.SphereGeometry(1, sg(o.seg || 16, 6), sg(o.seg2 || Math.round((o.seg || 16) * .72), 4)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1)), c, o); }
  nang_(r, len, c, x, y, z, o = {}) { return this.them(new THREE.CapsuleGeometry(r, len, sg(o.cap || 5, 2), sg(o.seg || 12, 5)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  xuyen(r, t, c, x, y, z, o = {}) { return this.them(new THREE.TorusGeometry(r, t, sg(o.seg2 || 8, 4), sg(o.seg || 28, 8), o.cung || Math.PI * 2), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1), c, o); }
  non(r, h, c, x, y, z, o = {}) { return this.them(new THREE.ConeGeometry(r, h, sg(o.seg || 18)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  tien(ds, c, x, y, z, o = {}) { return this.them(new THREE.LatheGeometry(ds.map((p) => new THREE.Vector2(p[0], p[1])), sg(o.seg || 24, 8)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1), c, o); }
  /* tấm bo góc nằm ngang (nền nhà, thảm) */
  tam(w, d, h, r, c, x, y, z, o = {}) { return this.them(tamBo(w, d, h, r, o.vat == null ? .06 : o.vat), mt(x, y, z, 0, o.ry || 0, 0), c, o); }
  ep(shape, day, c, x, y, z, o = {}) { const g = new THREE.ExtrudeGeometry(shape, { depth: day, bevelEnabled: o.vat !== 0, bevelThickness: o.vat || .04, bevelSize: o.vat || .04, bevelSegments: o.bs || (MUC.ct > .7 ? 2 : 1), curveSegments: MUC.ct < .5 ? 2 : sg(o.seg || 16, 5) }); g.translate(0, 0, -day / 2); g.computeVertexNormals(); return this.them(g, mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sc || 1), c, o); }
}

/* nén dữ liệu đỉnh: pháp tuyến, màu, độ bóng, trọng số xương ghi bằng số nguyên nhỏ, tốn bộ nhớ card đồ hoạ bằng nửa trước */
function dong(m, giu, idx) {
  const n = giu ? giu.length : m.n, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4), A = new Uint8Array(n * 4), co = m.xuong.length, X = co ? new Uint8Array(n * 4) : null, W = co ? new Uint8Array(n * 4) : null;
  for (let i = 0; i < n; i++) { const v = giu ? giu[i] : i, a = v * 3, b = i * 3, c = i * 4; P[b] = m.pos[a]; P[b + 1] = m.pos[a + 1]; P[b + 2] = m.pos[a + 2]; N[c] = m.nor[a] * 127; N[c + 1] = m.nor[a + 1] * 127; N[c + 2] = m.nor[a + 2] * 127; C[c] = m.col[a] * 65535; C[c + 1] = m.col[a + 1] * 65535; C[c + 2] = m.col[a + 2] * 65535; C[c + 3] = 65535; A[c] = Math.min(255, m.aux[v * 2] / 4 * 255 + .5); A[c + 1] = Math.min(255, m.aux[v * 2 + 1] * 255 + .5);
    if (co) { const e = v * 4, w = Math.round(m.nang[e + 1] * 255); X[c] = m.xuong[e]; X[c + 1] = m.xuong[e + 1]; W[c] = 255 - w; W[c + 1] = w; } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aux', new THREE.BufferAttribute(A, 4, true));
  if (co) { g.setAttribute('skinIndex', new THREE.BufferAttribute(X, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true)); }
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.computeBoundingSphere(); return g;
}

export function hinhBo(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2, d / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
const _tam = {};
export function tamBo(w, d, h, r, vat) { const min = MUC.ct > .7 ? 1 : 0, k = [w, d, h, r, vat, min].map((x) => x.toFixed(2)).join('|'); if (_tam[k]) return _tam[k];
  const g = new THREE.ExtrudeGeometry(hinhBo(w - vat * 2, d - vat * 2, Math.max(.02, r - vat)), { depth: Math.max(.005, h - vat * 2), bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelSegments: min ? 2 : 1, curveSegments: min ? 7 : 5 });
  g.translate(0, 0, vat); g.rotateX(-Math.PI / 2); return (_tam[k] = g); }   // đáy ở y=0, mặt trên ở y=h
