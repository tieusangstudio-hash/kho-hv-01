/* nen.js - hòn đảo, mặt biển, bầu trời theo giờ thật */
import * as THREE from 'three';
import { Me, ngau, mt, tron } from './hinh.js';
import { datMo, CHUNG } from './vatlieu.js';
const PI = Math.PI, kep = (v, a, b) => Math.max(a, Math.min(b, v)), mem = (t) => { t = kep(t, 0, 1); return t * t * (3 - 2 * t); };
export const BIEN = -.46;

/* ---------- hình đảo: đường bờ và khoảng cách tới bờ ---------- */
export class Dao {
  constructor(a, b, them) {
    this.a = a; this.b = b; const n = 260, P = []; this.P = P; const sieu = (A, B, th) => { const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th)); return Math.pow(Math.pow(c / A, 2.7) + Math.pow(s / B, 2.7), -1 / 2.7); };
    for (let i = 0; i < n; i++) { const th = i / n * PI * 2, nam = Math.exp(-Math.pow((Math.atan2(Math.sin(th - PI / 2), Math.cos(th - PI / 2))) / .82, 2));
      let r = sieu(a + 8.2, b + 7.6, th) * (1 + .022 * Math.sin(3 * th + 1.2) + .018 * Math.sin(5 * th + 2.1) + .01 * Math.sin(9 * th)); r += nam * them; P.push([Math.cos(th) * r, Math.sin(th) * r, 3.4 + nam * 8.6]); }
    this.X = Math.max(...P.map((p) => Math.abs(p[0]))) + 4; this.Z0 = Math.min(...P.map((p) => p[1])) - 4; this.Z1 = Math.max(...P.map((p) => p[1])) + 4;
    const L = 26, o = 1; this.lx0 = -this.X - L; this.lz0 = this.Z0 - L; this.nx = Math.ceil((this.X + L) * 2 / o); this.nz = Math.ceil((this.Z1 - this.Z0 + L * 2) / o); this.D = new Float32Array(this.nx * this.nz); this.C = new Float32Array(this.nx * this.nz);
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const x = this.lx0 + i + .5, z = this.lz0 + j + .5; let d = 1e9, trong = false, cat = 3.4; for (let k = 0, m = n - 1; k < n; m = k++) { const A = P[k], B = P[m], ex = B[0] - A[0], ez = B[1] - A[1], wx = x - A[0], wz = z - A[1], t = kep((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1), q = Math.hypot(wx - ex * t, wz - ez * t); if (q < d) { d = q; cat = A[2]; } if ((A[1] > z) !== (B[1] > z) && x < (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]) + A[0]) trong = !trong; } this.D[j * this.nx + i] = trong ? d : -d; this.C[j * this.nx + i] = cat; }
  }
  _m(T, x, z) { const u = kep(x - this.lx0 - .5, 0, this.nx - 1.001), v = kep(z - this.lz0 - .5, 0, this.nz - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * this.nx + i; return (T[k] * (1 - f) + T[k + 1] * f) * (1 - g) + (T[k + this.nx] * (1 - f) + T[k + this.nx + 1] * f) * g; }
  bo(x, z) { return this._m(this.D, x, z); }      /* dương: trong đảo */
  cat(x, z) { return this._m(this.C, x, z); }
  cao(x, z) { const d = this.bo(x, z), c = this.cat(x, z); if (d <= 0) return Math.max(-3.4, BIEN + d * .24); const k = c * 1.12; return d >= k ? 0 : BIEN * (1 - Math.sin(d / k * PI / 2)); }
  anhKhoangCach() { const h = new Uint16Array(this.D.length); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(this.D[i]); const t = new THREE.DataTexture(h, this.nx, this.nz, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
}

/* ---------- mặt đất vẽ tay: cỏ, cát, lối đi ---------- */
export function matDat(scene, dao, ve, CL) {
  const W = dao.X * 2, H = dao.Z1 - dao.Z0, pw = CL ? 1024 : 2048, k = pw / W, ph = Math.round(H * k), c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d'), r = ngau(41);
  const X = (x) => (x + dao.X) * k, Z = (z) => (z - dao.Z0) * k;
  g.fillStyle = '#f0ddb4'; g.fillRect(0, 0, pw, ph);
  for (let i = 0; i < 26000 * (pw / 2048); i++) { g.fillStyle = r() < .5 ? 'rgba(205,172,118,.22)' : 'rgba(255,250,235,.3)'; const s = 1 + r() * 1.6; g.fillRect(r() * pw, r() * ph, s, s); }
  g.strokeStyle = 'rgba(208,176,124,.18)'; g.lineWidth = 2.2; for (let i = 0; i < 90; i++) { const x = r() * pw, z = r() * ph; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + 40, z - 8 - r() * 8, x + 84, z + r() * 6); g.stroke(); }
  /* cỏ: cùng đường bờ, lùi vào theo độ rộng bãi cát, mép mềm */
  const co = (lui) => { g.beginPath(); dao.P.forEach((p, i) => { const L = Math.hypot(p[0], p[1]), q = (L - p[2] - lui + Math.sin(i * .7) * .35 + Math.sin(i * .23) * .5) / L; i ? g.lineTo(X(p[0] * q), Z(p[1] * q)) : g.moveTo(X(p[0] * q), Z(p[1] * q)); }); g.closePath(); };
  co(-.35); g.fillStyle = 'rgba(178,190,110,.55)'; g.fill(); co(0); const gr = g.createRadialGradient(X(0), Z(0), 0, X(0), Z(0), X(dao.a + 6) - X(0)); gr.addColorStop(0, '#a4cf74'); gr.addColorStop(.6, '#8fc265'); gr.addColorStop(1, '#7fb45a'); g.fillStyle = gr; g.fill();
  g.save(); co(.1); g.clip();
  for (let i = 0; i < 130; i++) { const x = r() * pw, z = r() * ph, q = (18 + r() * 52) * (pw / 2048), a = g.createRadialGradient(x, z, 0, x, z, q), s = r() < .5; a.addColorStop(0, s ? 'rgba(190,224,130,.34)' : 'rgba(96,156,78,.26)'); a.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(x - q, z - q, q * 2, q * 2); }
  for (let i = 0; i < 24000 * (pw / 2048); i++) { g.fillStyle = r() < .5 ? 'rgba(74,136,62,.24)' : 'rgba(214,240,150,.26)'; g.fillRect(r() * pw, r() * ph, 1.4, 2 + r() * 2.6); }
  g.restore(); ve(g, X, Z, k, r);
  const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = CL ? 2 : 4; T.flipY = false;
  /* lưới địa hình */
  const nx = Math.round((W + 16) / .9), nz = Math.round((H + 16) / .9), pos = [], uv = [], id = [], aux = [], col = [], w2 = dao.X + 8, z0 = dao.Z0 - 8;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -w2 + i / nx * w2 * 2, z = z0 + j / nz * (H + 16); pos.push(x, dao.cao(x, z), z); uv.push((x + dao.X) / W, (z - dao.Z0) / H); aux.push(0, 1); const d = dao.bo(x, z), uot = 1 - .3 * mem((1.5 - d) / 1.7); col.push(uot, uot, uot * (d < 1.4 ? .97 : 1)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; id.push(a, e, b, b, e, f); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('aux', new THREE.Float32BufferAttribute(aux, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(id); G.computeVertexNormals();
  const M = new THREE.Mesh(G, datMo({ map: T })); M.receiveShadow = true; M.matrixAutoUpdate = false; scene.add(M); return M;
}

/* ---------- biển ---------- */
/* Hoa văn nước vẽ sẵn một lần thành ảnh lặp 256x256: R lưới nắng, G gợn lớn, BA độ nghiêng mặt nước.
   Trước đây card đồ hoạ phải tính lại hoa văn cho từng điểm ảnh ở mọi khung hình, riêng mặt biển đã đủ làm máy yếu bị giật. */
function anhNuoc() {
  const n = 256, D = new Uint8Array(n * n * 4), r = ngau(91), luoi = (k) => { const g = new Float32Array(k * k); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x *= k; y *= k; const i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const a = i % k, b = (i + 1) % k, c = (j % k) * k, d = ((j + 1) % k) * k; return (g[c + a] * (1 - f) + g[c + b] * f) * (1 - h) + (g[d + a] * (1 - f) + g[d + b] * f) * h; }; };
  const a1 = luoi(5), a2 = luoi(11), a3 = luoi(23), b1 = luoi(9), b2 = luoi(21), b3 = luoi(45), H = new Float32Array(n * n), G = new Float32Array(n * n), k = 9, px = new Float32Array(k * k), py = new Float32Array(k * k); for (let i = 0; i < k * k; i++) { px[i] = .12 + r() * .76; py[i] = .12 + r() * .76; }
  let lo = 9, hi = -9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n, y = j / n, q = j * n + i, v = a1(x, y) * .6 + a2(x, y) * .28 + a3(x, y) * .12; G[q] = v; if (v < lo) lo = v; if (v > hi) hi = v; H[q] = b1(x, y) * .5 + b2(x, y) * .32 + b3(x, y) * .18; }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i, x = i / n * k + (G[q] - .5) * .9, y = j / n * k + (H[q] - .5) * .9, cx = Math.floor(x), cy = Math.floor(y); let d = 9, e = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const gx = cx + u, gy = cy + v, o = ((gy % k + k) % k) * k + (gx % k + k) % k, ax = gx + px[o] - x, ay = gy + py[o] - y, l = ax * ax + ay * ay; if (l < d) { e = d; d = l; } else if (l < e) e = l; }
    const m = 1 - Math.min(1, (Math.sqrt(e) - Math.sqrt(d)) / .34), nx = H[j * n + (i + 1) % n] - H[j * n + (i + n - 1) % n], ny = H[((j + 1) % n) * n + i] - H[((j + n - 1) % n) * n + i]; D[q * 4] = m * 255; D[q * 4 + 1] = (G[q] - lo) / (hi - lo) * 255; D[q * 4 + 2] = kep(128 + nx * 900, 0, 255); D[q * 4 + 3] = kep(128 + ny * 900, 0, 255); }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}
export function matBien(scene, dao) {
  const u = { uT: { value: 0 }, uN: { value: anhNuoc() }, uK: { value: dao.anhKhoangCach() }, uO: { value: new THREE.Vector4(dao.lx0, dao.lz0, 1 / dao.nx, 1 / dao.nz) }, uNong: { value: new THREE.Color() }, uSau: { value: new THREE.Color() }, uChan: { value: new THREE.Color() }, uTroi: { value: new THREE.Color() }, uNang: { value: new THREE.Color() }, uHuong: { value: new THREE.Vector3(0, 1, 0) }, uChoi: { value: 1 }, uDem: CHUNG.uDem };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `
varying vec3 w; uniform float uT,uChoi,uDem; uniform sampler2D uK,uN; uniform vec4 uO; uniform vec3 uNong,uSau,uChan,uTroi,uNang,uHuong;
void main(){
  vec2 p=w.xz, k=(p-uO.xy)*uO.zw, bien=abs(k-.5); float d=max(bien.x,bien.y)>.5?26.:-texture2D(uK,k).r;
  vec4 A=texture2D(uN,p*.0135+vec2(uT*.0035,uT*.002)), B=texture2D(uN,p*.047+vec2(uT*.016,-uT*.011)), C=texture2D(uN,p*.039+vec2(-uT*.009,uT*.013)+A.g*.05);
  float e=A.g, song=B.g, dd=max(d,0.), sau=1.-exp(-dd*(.105+.03*(e-.5)));
  vec3 c=mix(uNong,uSau,sau); c=mix(c,mix(uNong,uSau,.8)*1.18,smoothstep(.45,.9,e)*.35*sau);
  /* lưới nắng đáy biển: hai lớp trôi ngược nhau, lấy chỗ giao */
  float luoi=min(B.r,C.r); luoi=luoi*luoi*luoi; c+=uNong*luoi*(1.5*exp(-dd*.17)*mix(1.,.35,uDem)+.2*(1.-.5*uDem));
  /* bọt sóng: viền sát bờ và ba vòng lan ra */
  float mep=.06+.2*sin(uT*.75+e*7.)+song*.42, bot=smoothstep(mep+.3,mep-.05,d), vong=0.;
  if(d<11.)for(int i=0;i<3;i++){float f=fract(uT*.055+float(i)/3.),r=7.4*(1.-f)+.4;vong+=smoothstep(.2+.16*f,0.,abs(d-r-(e-.5)*2.6-song*.8))*smoothstep(0.,.25,f)*(1.-smoothstep(.82,1.,f))*smoothstep(.36,.62,song+f*.28);}
  float tr=clamp(bot*.95+vong*.62,0.,1.);
  /* mặt nước nghiêng, ánh trời, tia lấp lánh */
  vec2 ng=(B.ba+C.ba+texture2D(uN,p*.17+vec2(uT*.03,uT*.024)).ba-1.5)*.34; vec3 N=normalize(vec3(ng.x,1.,ng.y)),toi=cameraPosition-w; float xa=length(toi); vec3 Vv=toi/xa;
  float fr=1.-max(dot(N,Vv),0.); fr*=fr; fr*=fr; c=mix(c,uTroi,min(fr*.75,.6));
  float g=max(dot(reflect(-Vv,N),uHuong),0.), xg=smoothstep(170.,40.,xa); c+=uNang*(pow(g,mix(90.,240.,xg))*mix(.35,1.3,xg)+pow(g,14.)*.14)*uChoi;
  c=mix(c,mix(vec3(.95,.99,1.),vec3(.42,.55,.75),uDem),tr*.94);
  c=mix(c,uChan,smoothstep(150.,520.,xa));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const M = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), m); M.rotation.x = -PI / 2; M.position.y = BIEN; M.matrixAutoUpdate = false; M.updateMatrix(); M.renderOrder = 1; scene.add(M); return { u, luoi: M };
}

/* ---------- trời, mây, sao, trăng ---------- */
export function bauTroi(scene) {
  const u = { uTren: { value: new THREE.Color() }, uChan: { value: new THREE.Color() }, uNang: { value: new THREE.Color() }, uHuong: { value: new THREE.Vector3(0, 1, 0) }, uTrang: { value: new THREE.Vector3(0, 1, 0) }, uCoNang: { value: 1 }, uCoTrang: { value: 0 }, uT: { value: 0 }, uDem: CHUNG.uDem };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*900.,1.);gl_Position=p.xyww;}', fragmentShader: `
varying vec3 d; uniform vec3 uTren,uChan,uNang,uHuong,uTrang; uniform float uCoNang,uCoTrang,uT,uDem;
float h3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);return fract((p.x+p.y)*p.z);}
void main(){vec3 v=normalize(d);float k=pow(clamp(v.y,0.,1.),.55);vec3 c=mix(uChan,uTren,k);
 float s=max(dot(v,normalize(uHuong)),0.);c+=uNang*(pow(s,8.)*.22+pow(s,80.)*.5+smoothstep(.9985,.9992,s)*4.)*uCoNang;
 float t=max(dot(v,normalize(uTrang)),0.);c+=vec3(.95,.97,1.)*(smoothstep(.9982,.9988,t)*1.6+pow(t,60.)*.22)*uCoTrang;
 vec3 q=floor(v*150.);float r=h3(q);float g=length(fract(v*150.)-.5);c+=vec3(1.,.96,.88)*step(.9945,r)*smoothstep(.42,.05,g)*(.55+.45*sin(uT*2.+r*900.))*uDem*smoothstep(.02,.3,v.y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const M = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); M.frustumCulled = false; M.renderOrder = 2; scene.add(M);
  /* mây khối, trôi chậm quanh đảo */
  const may = new THREE.Group(), r = ngau(77), vl = datMo(), ds = [];
  for (let k = 0; k < 9; k++) { const e = new Me(), n = 5 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, R = 1.5 + (1 - Math.abs(t) * 1.7) * 1.9 + r() * .7; e.cau(R, '#ffffff', t * 11, R * .42, (r() - .5) * 2.6, { sy: .74, seg: 12, b: 1 }); } const l = new THREE.Mesh(e.hinh(), vl), a = k / 9 * PI * 2 + r() * .5; l.scale.setScalar(.8 + r() * .8); ds.push({ l, a, R: 66 + r() * 40, y: 8 + r() * 8, v: .0035 + r() * .004 }); may.add(l); }
  scene.add(may); return { u, luoi: M, may, ds, vl };
}

/* màu theo giờ: [giờ, trời trên, chân trời, biển nông, biển sâu, màu nắng, nắng, trời dịu, đêm, phơi sáng, tên] */
const GIO = [
  [0, '#0a1233', '#1d2c5c', '#1a5a72', '#0a2140', '#ffe0b0', 0, .42, 1, 1.0, 'Đêm'], [4.6, '#0d1638', '#26356a', '#1a5a72', '#0a2140', '#ffe0b0', 0, .42, 1, 1.0, 'Đêm'],
  [5.6, '#3c528f', '#f7b08a', '#58a7a8', '#24557e', '#ffb98a', 1.1, .62, .55, .98, 'Bình minh'], [6.7, '#5f9ddb', '#ffdcb8', '#62d2c6', '#2089b0', '#ffd9a8', 2.3, .82, .1, .94, 'Sáng sớm'],
  [8.5, '#4c9ff0', '#cdeaf8', '#6fe3d2', '#1b8fc4', '#fff0d6', 3.0, .95, 0, .92, 'Buổi sáng'], [12, '#3f97ee', '#d2eefa', '#76e8d6', '#178cc6', '#fff8ea', 3.15, 1, 0, .9, 'Buổi trưa'], [15.2, '#4c9ff0', '#cfeaf6', '#6fe3d2', '#1b8bbf', '#fff0d2', 3.0, .95, 0, .92, 'Buổi chiều'],
  [16.7, '#5a83c8', '#ffd09a', '#69cdbf', '#2478a6', '#ffcb86', 2.6, .82, .1, .94, 'Chiều tà'], [17.7, '#4a4f9c', '#ff9d72', '#5d98a4', '#2b4c7c', '#ff9c62', 1.7, .62, .5, .98, 'Hoàng hôn'],
  [18.5, '#252c68', '#c86f7e', '#33697f', '#173258', '#ff9068', .4, .5, .86, 1.0, 'Chạng vạng'], [19.4, '#0f183f', '#2c3a72', '#1d6078', '#0c2648', '#ffe0b0', 0, .44, 1, 1.0, 'Buổi tối'], [24, '#0a1233', '#1d2c5c', '#1a5a72', '#0a2140', '#ffe0b0', 0, .42, 1, 1.0, 'Đêm'],
];
export function theoGio(h) {
  let i = 0; while (i < GIO.length - 2 && GIO[i + 1][0] <= h) i++; const a = GIO[i], b = GIO[i + 1], t = mem((h - a[0]) / ((b[0] - a[0]) || 1)), M = (k) => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t), S = (k) => a[k] + (b[k] - a[k]) * t, g = (h - 6) / 12 * PI, el = Math.sin(g);
  /* mặt trời đi từ phải sang trái, luôn hơi nghiêng về phía người xem để khối nổi rõ và mặt nhân vật có sáng */
  const nang = new THREE.Vector3(Math.cos(g) * .95, Math.max(.32, el * 1.15), .62).normalize(), that = new THREE.Vector3(Math.cos(g), Math.max(-.2, el) * 1.05, -1.9).normalize(), g2 = g + PI, trang = new THREE.Vector3(Math.cos(g2) * .8, Math.max(-.2, Math.sin(g2)) * .85 + .12, -1.9).normalize();
  return { tren: M(1), chan: M(2), nong: M(3), sau: M(4), mauNang: M(5), nang: S(6), diu: S(7), dem: S(8), phoi: S(9), ten: t < .5 ? a[10] : b[10], huong: nang, matTroi: that, coNang: kep((el + .08) * 6, 0, 1), trang, coTrang: S(8) * kep((Math.sin(g2) + .15) * 4, 0, 1) };
}

/* ---------- bản đồ ánh đèn đêm nhìn từ trên xuống ---------- */
export function banDoDen(dao, ve, veToi) {
  const n = 512, W = dao.X * 2, H = dao.Z1 - dao.Z0, tao = () => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); return [c, g]; };
  const X = (x) => (x + dao.X) / W * n, Z = (z) => (z - dao.Z0) / H * n, [, g] = tao(), [, q] = tao(); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; ve(g, X, Z, n / W, n / H); q.fillStyle = '#fff'; q.fillRect(0, 0, n, n); veToi(q, X, Z, n / W, n / H);
  const A = g.getImageData(0, 0, n, n).data, B = q.getImageData(0, 0, n, n).data, D = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const e = i % n === 0 || i % n === n - 1 || i < n || i >= n * (n - 1); D[i * 4] = e ? 0 : A[i * 4]; D[i * 4 + 1] = e ? 0 : A[i * 4 + 1]; D[i * 4 + 2] = e ? 0 : A[i * 4 + 2]; D[i * 4 + 3] = e ? 255 : B[i * 4]; }
  const T = new THREE.DataTexture(D, n, n); T.magFilter = T.minFilter = THREE.LinearFilter; T.needsUpdate = true; CHUNG.uDen.value = T; CHUNG.uDenO.value.set(-dao.X, dao.Z0, 1 / W, 1 / H); return T;
}

/* ---------- quầng sáng quanh đèn ban đêm: một lệnh vẽ cho tất cả, thay cho hiệu ứng loá toàn màn hình ---------- */
export function quangDen(scene, ds, anh) {
  const p = [], c = [], s = [], C = new THREE.Color(); ds.forEach((q) => { p.push(q[0], q[1], q[2]); C.set(q[3]); c.push(C.r, C.g, C.b); s.push(q[4]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('mau', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('co', new THREE.Float32BufferAttribute(s, 1));
  const u = { uA: { value: anh }, uH: { value: 800 }, uDem: CHUNG.uDem }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 mau;attribute float co;uniform float uH,uDem;varying vec3 v;void main(){v=mau;vec4 q=modelViewMatrix*vec4(position,1.);q.z+=.5;gl_Position=projectionMatrix*q;gl_PointSize=uDem<.05?0.:min(220.,co*uH*projectionMatrix[1][1]/gl_Position.w);}', fragmentShader: 'varying vec3 v;uniform sampler2D uA;uniform float uDem;void main(){gl_FragColor=vec4(v,texture2D(uA,gl_PointCoord).a*uDem*.62);\n#include <colorspace_fragment>\n}' });
  const l = new THREE.Points(g, m); l.frustumCulled = false; l.renderOrder = 8; scene.add(l); return { l, u };
}

/* ---------- cây cỏ ---------- */
export function duaCay(m, x, y, z, cao, h, r) {
  const n = 7, ng = .5 + r() * .5; let px = x, py = y, pz = z; for (let i = 0; i < n; i++) { const t = (i + 1) / n, nx = x + Math.sin(h) * ng * t * t * 1.7, nz = z + Math.cos(h) * ng * t * t * 1.7, ny = y + cao * t; const d = new THREE.Vector3(nx - px, ny - py, nz - pz), L = d.length(), qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.them(new THREE.CylinderGeometry(.13 - t * .045, .17 - t * .045, L * 1.06, 9), new THREE.Matrix4().compose(new THREE.Vector3((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2), qt, new THREE.Vector3(1, 1, 1)), i % 2 ? '#b98a5c' : '#a97a4e', { b: .95 }); px = nx; py = ny; pz = nz; }
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + r() * .3, g = laDua(1.55 + r() * .35, .5 + r() * .25); m.them(g, mt(px, py + .02, pz, 0, a, 0), k % 2 ? '#5fae58' : '#4b9a52', { b: .75, mau2: undefined }); } for (let k = 0; k < 3; k++) m.cau(.115, '#8a5a34', px + Math.cos(k * 2.1) * .16, py - .1, pz + Math.sin(k * 2.1) * .16, { seg: 9 });
}
function laDua(l, ru) { const n = 7, pos = [], id = []; for (let i = 0; i <= n; i++) { const t = i / n, z = l * t, y = Math.sin(t * PI * .62) * .42 - t * t * ru * 1.7, w = Math.sin(Math.min(1, t * 1.15 + .1) * PI) * .3 + .02; pos.push(-w, y - w * .35, z, 0, y, z, w, y - w * .35, z); if (i < n) { const a = i * 3; id.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); id.push(a + 1, a + 3, a, a + 4, a + 3, a + 1, a + 2, a + 4, a + 1, a + 5, a + 4, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, (i % 3 - 1) * .4, .9, .1); return g; }
export function cayTron(m, x, y, z, s, r, mauLa) { const c = mauLa || ['#7cc06a', '#69b063', '#8fcb6c', '#5fa764'][Math.floor(r() * 4)]; m.tru(.1 * s, .15 * s, .8 * s, '#a8754a', x, y + .4 * s, z, { seg: 9 }); m.cau(.62 * s, c, x, y + 1.25 * s, z, { sy: .92, b: .95, seg: 26 }); m.cau(.42 * s, tron(c, '#eaf7b0', .22), x + .3 * s, y + 1.55 * s, z + .16 * s, { b: .95, seg: 20 }); m.cau(.4 * s, tron(c, '#20503c', .16), x - .36 * s, y + 1.08 * s, z + .1 * s, { b: .95, seg: 18 }); }
export function cayThong(m, x, y, z, s, r) { const c = r() < .5 ? '#4f9a68' : '#5ca874'; m.tru(.09 * s, .12 * s, .5 * s, '#9a6a42', x, y + .25 * s, z, { seg: 8 }); for (let i = 0; i < 3; i++) m.non((.72 - i * .17) * s, .82 * s, tron(c, '#d8f0a8', i * .1), x, y + (.8 + i * .48) * s, z, { seg: 14, b: .95 }); }
export function buiCo(m, x, y, z, s, r) { const c = ['#79bd66', '#66ad5f', '#8dca70'][Math.floor(r() * 3)]; m.cau(.32 * s, c, x, y + .16 * s, z, { sy: .8, seg: 12, b: .95 }); m.cau(.22 * s, tron(c, '#e8f7ae', .2), x + .24 * s, y + .12 * s, z + .1 * s, { seg: 10, b: .95 }); if (r() < .55) for (let i = 0; i < 4; i++) m.cau(.05 * s, ['#ff8fab', '#ffd166', '#ffffff', '#c79bff'][Math.floor(r() * 4)], x + (r() - .5) * .5 * s, y + (.24 + r() * .14) * s, z + .14 * s + r() * .12, { seg: 7 }); }
export function da(m, x, y, z, s, r) { m.them(new THREE.IcosahedronGeometry(.5 * s, 1), mt(x, y + .12 * s, z, r() * 3, r() * 3, r() * 3, 1, .72, .9), ['#b9b3ab', '#a9a49f', '#c8c1b6'][Math.floor(r() * 3)], { b: 1 }); }
