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
const sg = (n, it) => Math.max(it || 5, Math.round(n * MUC.ct));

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
  hinh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(this.aux, 2));
    if (this.xuong.length) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.xuong, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.nang, 4)); }
    g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); return g;
  }
  /* khối hay dùng */
  hop(w, h, d, c, x, y, z, o = {}) { const r = Math.min(o.r == null ? .05 : o.r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const g = r > .004 ? new RoundedBoxGeometry(w, h, d, o.seg || (r > .09 && MUC.ct > .7 ? 3 : 1), r) : new THREE.BoxGeometry(w, h, d); return this.them(g, mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  tru(r1, r2, h, c, x, y, z, o = {}) { return this.them(new THREE.CylinderGeometry(r1, r2, h, sg(o.seg || 18)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  cau(r, c, x, y, z, o = {}) { return this.them(new THREE.SphereGeometry(1, sg(o.seg || 16, 6), sg(o.seg2 || Math.round((o.seg || 16) * .72), 4)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1)), c, o); }
  nang_(r, len, c, x, y, z, o = {}) { return this.them(new THREE.CapsuleGeometry(r, len, sg(o.cap || 5, 2), sg(o.seg || 12, 5)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  xuyen(r, t, c, x, y, z, o = {}) { return this.them(new THREE.TorusGeometry(r, t, sg(o.seg2 || 8, 4), sg(o.seg || 28, 8), o.cung || Math.PI * 2), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1), c, o); }
  non(r, h, c, x, y, z, o = {}) { return this.them(new THREE.ConeGeometry(r, h, sg(o.seg || 18)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), c, o); }
  tien(ds, c, x, y, z, o = {}) { return this.them(new THREE.LatheGeometry(ds.map((p) => new THREE.Vector2(p[0], p[1])), sg(o.seg || 24, 8)), mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1), c, o); }
  /* tấm bo góc nằm ngang (nền nhà, thảm) */
  tam(w, d, h, r, c, x, y, z, o = {}) { return this.them(tamBo(w, d, h, r, o.vat == null ? .06 : o.vat), mt(x, y, z, 0, o.ry || 0, 0), c, o); }
  ep(shape, day, c, x, y, z, o = {}) { const g = new THREE.ExtrudeGeometry(shape, { depth: day, bevelEnabled: o.vat !== 0, bevelThickness: o.vat || .04, bevelSize: o.vat || .04, bevelSegments: o.bs || 2, curveSegments: o.seg || 16 }); g.translate(0, 0, -day / 2); g.computeVertexNormals(); return this.them(g, mt(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sc || 1), c, o); }
}

export function hinhBo(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2, d / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
const _tam = {};
export function tamBo(w, d, h, r, vat) { const k = [w, d, h, r, vat].map((x) => x.toFixed(2)).join('|'); if (_tam[k]) return _tam[k];
  const g = new THREE.ExtrudeGeometry(hinhBo(w - vat * 2, d - vat * 2, Math.max(.02, r - vat)), { depth: Math.max(.005, h - vat * 2), bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelSegments: 2, curveSegments: 7 });
  g.translate(0, 0, vat); g.rotateX(-Math.PI / 2); return (_tam[k] = g); }   // đáy ở y=0, mặt trên ở y=h
