/* vatlieu.js - vật liệu "đất nặn": mềm, có viền sáng, nhận ánh đèn ấm ban đêm từ một bản đồ ánh sáng nhìn từ trên xuống
   (thay cho hàng chục ngọn đèn thật, vốn làm máy yếu bị giật). */
import * as THREE from 'three';

export const CHUNG = {           // giá trị dùng chung cho mọi vật liệu
  uDem: { value: 0 }, uDen: { value: null }, uDenO: { value: new THREE.Vector4(0, 0, 1, 1) }, uVien: { value: new THREE.Color('#bfe0ff') }, uVienDo: { value: .35 }, uGio: { value: 0 }, uAm: { value: 1 },
};
const DINH_KHAI = `
attribute vec4 aux; varying vec2 vAux; varying vec3 vWP;`;
const MANH_KHAI = `
varying vec2 vAux; varying vec3 vWP; uniform float uDem, uVienDo, uAm; uniform sampler2D uDen; uniform vec4 uDenO; uniform vec3 uVien;`;
export function va(m, o = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, CHUNG, o.uni || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + DINH_KHAI + (o.dinhKhai || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux=vec2(aux.x*4.,aux.y);\n' + (o.dinh || ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp_=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wp_=instanceMatrix*wp_;
        #endif
        vWP=(modelMatrix*wp_).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + MANH_KHAI + (o.manhKhai || ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*vAux.y;')
      .replace('#include <emissivemap_fragment>', `
        vec4 den_=texture2D(uDen,(vWP.xz-uDenO.xy)*uDenO.zw);
        float cao_=smoothstep(7.,.2,vWP.y);
        vec3 huong_=vec3(0.);
        float mat_=clamp(normal.y*.5+.62,0.,1.);
        totalEmissiveRadiance+=diffuseColor.rgb*den_.rgb*uDem*cao_*mat_*1.55;
        totalEmissiveRadiance+=diffuseColor.rgb*min(vAux.x*mix(.55,1.5,uDem),1.05/max(.05,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))));   /* chặn trên để vàng không cháy thành vàng chanh */
        diffuseColor.rgb*=mix(1.,den_.a,smoothstep(1.4,0.,vWP.y)*uAm);
        { float nv_=1.-saturate(dot(normalize(vViewPosition),normal)); totalEmissiveRadiance+=uVien*diffuseColor.rgb*pow(nv_,3.)*uVienDo; }
        ${o.manh || ''}`);
  };
  m.customProgramCacheKey = () => 'tisa' + (o.khoa || '');
  return m;
}
export function datNan(o = {}) { return va(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, o))); }
/* bản mờ cho nhà cửa, cây cối, mặt đất: bỏ phần phản chiếu (tốn nhất với card đồ hoạ yếu), phần bù sáng nằm ở đèn bầu trời trong chinh.js */
export function datMo(o = {}) { return va(new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o)), { khoa: 'mo' }); }
