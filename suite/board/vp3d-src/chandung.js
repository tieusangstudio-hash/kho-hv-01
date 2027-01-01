/* chandung.js - chụp chân dung từng robot (nền trong suốt) từ chính mô hình 3D, dùng cho sơ đồ 2D, thẻ nhân sự, phòng họp.
   chanDung({ AGENTS, mauPhong(roomId), nu, chu }, co) -> Promise<{ id: 'blob:…' }>. Máy không có WebGL thì trả {}. */
import * as THREE from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Nguoi, dangSep } from './nguoi.js'; import { dangRobot } from './robot.js'; import { CHUNG } from './vatlieu.js';
export async function chanDung(ctx, co) {
  co = co || 208; const ra = {}; let ren;
  try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' }); } catch (e) { return ra; }
  const giuDen = CHUNG.uDen.value, giuDem = CHUNG.uDem.value;
  try {
    ren.setPixelRatio(1); ren.setSize(co, co); ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = .9; ren.setClearColor(0, 0);
    const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(ren); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5;
    const d = new THREE.DirectionalLight('#fff1dc', 2.5); d.position.set(3, 5, 6); s.add(d); const v = new THREE.DirectionalLight('#a9c8ff', 1.6); v.position.set(-4, 3, -3); s.add(v); s.add(new THREE.HemisphereLight('#dcebff', '#ecd6b4', .8));
    const t0 = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t0.needsUpdate = true;
    const c = new THREE.PerspectiveCamera(24, 1, .1, 50); c.position.set(.46, 1.3, 2.62); c.lookAt(.0, 1.2, 0);
    const ds = ctx.AGENTS.map((a) => { const ng = ctx.AGENTS.filter((b) => b.room === a.room); return [a.id, () => Object.assign(dangRobot(a, ctx.mauPhong(a.room), ng.indexOf(a), ng.length), { cam: [] })]; });
    ds.push(['thu-ky', () => Object.assign(dangRobot({ id: 'thu-ky' }, '#E8559A', 0, 1), { cam: [] })]); if (ctx.chu) ds.push(['chu', () => dangSep(ctx.nu)]);
    for (let i = 0; i < ds.length; i++) {
      const [id, lam] = ds[i], n = new Nguoi(lam(), .8); n.dat(0, 0, 0, .06); n.tu = 'dung'; n.chop = 9; n.pha = 1; s.add(n.goc); n.capNhat(1, .016);
      if (id === 'chu') { c.position.set(.4, 1.66, 2.3); c.lookAt(0, 1.52, 0); }
      CHUNG.uDen.value = t0; CHUNG.uDem.value = 0; ren.render(s, c); CHUNG.uDen.value = giuDen || t0; CHUNG.uDem.value = giuDem;
      const b = await new Promise((x) => ren.domElement.toBlob(x, 'image/png')); if (b) ra[id] = URL.createObjectURL(b);
      s.remove(n.goc); n.luoi.geometry.dispose(); n.luoi.skeleton.dispose(); await new Promise((x) => setTimeout(x, 8));   /* nghỉ sau mỗi người cho trang không khựng */
    }
    s.environment.dispose(); pm.dispose();
  } catch (e) { console.warn('[van phong] chua chup duoc chan dung', e); }
  finally { try { ren.dispose(); ren.forceContextLoss(); } catch (e) {} }
  return ra;
}
