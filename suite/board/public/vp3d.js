/* TISA Văn phòng 3D. Mã nguồn: suite/board/vp3d-src, đóng gói bằng suite/board/dung-vp3d.sh. Gồm three.js (MIT), giấy phép đầy đủ ở vp3d-giay-phep.txt */
(()=>{var ci={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},vi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Nd=0,lu=1,Ud=2;var Js=1,Od=2,jr=3,ws=0,ln=1,kn=2,$s=0,As=1,jn=2,hu=3,uu=4,Fd=5;var js=100,Bd=101,zd=102,kd=103,Hd=104,Gd=200,Vd=201,Wd=202,Xd=203,fu=204,du=205,qd=206,Yd=207,Zd=208,Kd=209,Jd=210,$d=211,jd=212,Qd=213,tp=214,bc=0,Sc=1,Ec=2,Or=3,Tc=4,wc=5,Ac=6,Rc=7,il=0,ep=1,np=2,Ii=0,pu=1,mu=2,gu=3,_u=4,xu=5,yu=6,Qs=7,Kh="attached",ip="detached",vu=300,tr=301,Qr=302,sl=303,rl=304,Fr=1e3,Ai=1001,Cc=1002,_n=1003,sp=1004;var fo=1005;var cn=1006,al=1007;var Mi=1008;var Hn=1009,Mu=1010,bu=1011,ta=1012,ol=1013,bi=1014,Qn=1015,ti=1016,cl=1017,ll=1018,er=1020,Su=35902,Eu=35899,Tu=1021,wu=1022,li=1023,Qi=1026,is=1027,ea=1028,hl=1029,Rs=1030,ul=1031;var fl=1033,po=33776,mo=33777,go=33778,_o=33779,dl=35840,pl=35841,ml=35842,gl=35843,_l=36196,xl=37492,yl=37496,vl=37488,Ml=37489,xo=37490,bl=37491,Sl=37808,El=37809,Tl=37810,wl=37811,Al=37812,Rl=37813,Cl=37814,Pl=37815,Il=37816,Dl=37817,Ll=37818,Nl=37819,Ul=37820,Ol=37821,Fl=36492,Bl=36494,zl=36495,kl=36283,Hl=36284,yo=36285,Gl=36286;var Pa=2300,Pc=2301,vc=2302,Jh=2303,$h=2400,jh=2401,Qh=2402;var rp=3200;var vo=0,ap=1,ss="",mn="srgb",Ia="srgb-linear",Da="linear",Be="srgb";var Mc=7680;var op=519,cp=512,lp=513,hp=514,Au=515,up=516,fp=517,Ru=518,Cu=519,Pu=35044;var Iu="300 es",ri=2e3,Br=2001;function _0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function x0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function La(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function dp(){let i=La("canvas");return i.style.display="block",i}var Wf={},zr=null;function Na(...i){let t="THREE."+i.shift();zr?zr("log",t,...i):console.log(t,...i)}function pp(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Qt(...i){i=pp(i);let t="THREE."+i.shift();if(zr)zr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ie(...i){i=pp(i);let t="THREE."+i.shift();if(zr)zr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Ta(...i){let t=i.join(" ");t in Wf||(Wf[t]=!0,Qt(...i))}function mp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var gp={[bc]:bc,[Ec]:Ac,[Tc]:Tc,[Or]:wc,[Sc]:Sc,[Ac]:Ec,[Rc]:Rc,[wc]:Or},_i=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},wn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Xf=1234567,wa=Math.PI/180,kr=180/Math.PI;function Di(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(wn[i&255]+wn[i>>8&255]+wn[i>>16&255]+wn[i>>24&255]+"-"+wn[t&255]+wn[t>>8&255]+"-"+wn[t>>16&15|64]+wn[t>>24&255]+"-"+wn[e&63|128]+wn[e>>8&255]+"-"+wn[e>>16&255]+wn[e>>24&255]+wn[n&255]+wn[n>>8&255]+wn[n>>16&255]+wn[n>>24&255]).toLowerCase()}function ge(i,t,e){return Math.max(t,Math.min(e,i))}function Du(i,t){return(i%t+t)%t}function y0(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function v0(i,t,e){return i!==t?(e-i)/(t-i):0}function Aa(i,t,e){return(1-e)*i+e*t}function M0(i,t,e,n){return Aa(i,t,1-Math.exp(-e*n))}function b0(i,t=1){return t-Math.abs(Du(i,t*2)-t)}function S0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function E0(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function T0(i,t){return i+Math.floor(Math.random()*(t-i+1))}function w0(i,t){return i+Math.random()*(t-i)}function A0(i){return i*(.5-Math.random())}function R0(i){i!==void 0&&(Xf=i);let t=Xf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function C0(i){return i*wa}function P0(i){return i*kr}function I0(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function D0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Lu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function L0(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),u=a((t+n)/2),d=r((t-n)/2),h=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(s){case"XYX":i.set(o*u,c*d,c*h,o*l);break;case"YZY":i.set(c*h,o*u,c*d,o*l);break;case"ZXZ":i.set(c*d,c*h,o*u,o*l);break;case"XZX":i.set(o*u,c*p,c*f,o*l);break;case"YXY":i.set(c*f,o*u,c*p,o*l);break;case"ZYZ":i.set(c*p,c*f,o*u,o*l);break;default:Qt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Vl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nu(i,t){if(t.constructor===Float32Array)return i;let e=Vl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Uu(i,t){if(t.constructor===Float32Array)return i;let e=Vl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Ou={DEG2RAD:wa,RAD2DEG:kr,generateUUID:Di,clamp:ge,euclideanModulo:Du,mapLinear:y0,inverseLerp:v0,lerp:Aa,damp:M0,pingpong:b0,smoothstep:S0,smootherstep:E0,randInt:T0,randFloat:w0,randFloatSpread:A0,seededRandom:R0,degToRad:C0,radToDeg:P0,isPowerOfTwo:I0,ceilPowerOfTwo:D0,floorPowerOfTwo:Lu,setQuaternionFromProperEuler:L0,normalize:Uu,denormalize:Nu},Gu=class Gu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ge(this.x,t.x,e.x),this.y=ge(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ge(this.x,t,e),this.y=ge(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ge(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Gu.prototype.isVector2=!0;var dt=Gu,Qe=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],d=n[s+3],h=r[a+0],f=r[a+1],p=r[a+2],y=r[a+3];if(d!==y||c!==h||l!==f||u!==p){let m=c*h+l*f+u*p+d*y;m<0&&(h=-h,f=-f,p=-p,y=-y,m=-m);let _=1-o;if(m<.9995){let x=Math.acos(m),S=Math.sin(x);_=Math.sin(_*x)/S,o=Math.sin(o*x)/S,c=c*_+h*o,l=l*_+f*o,u=u*_+p*o,d=d*_+y*o}else{c=c*_+h*o,l=l*_+f*o,u=u*_+p*o,d=d*_+y*o;let x=1/Math.sqrt(c*c+l*l+u*u+d*d);c*=x,l*=x,u*=x,d*=x}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],d=r[a],h=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+u*d+c*f-l*h,t[e+1]=c*p+u*h+l*d-o*f,t[e+2]=l*p+u*f+o*h-c*d,t[e+3]=u*p-o*d-c*h-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),d=o(r/2),h=c(n/2),f=c(s/2),p=c(r/2);switch(a){case"XYZ":this._x=h*u*d+l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d-h*f*p;break;case"YXZ":this._x=h*u*d+l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d+h*f*p;break;case"ZXY":this._x=h*u*d-l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d-h*f*p;break;case"ZYX":this._x=h*u*d-l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d+h*f*p;break;case"YZX":this._x=h*u*d+l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d-h*f*p;break;case"XZY":this._x=h*u*d-l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d+h*f*p;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],u=e[6],d=e[10],h=n+o+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(u-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+u)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ge(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Vu=class Vu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(qf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(qf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),u=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+c*l+a*d-o*u,this.y=n+c*u+o*l-r*d,this.z=s+c*d+r*u-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ge(this.x,t.x,e.x),this.y=ge(this.y,t.y,e.y),this.z=ge(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ge(this.x,t,e),this.y=ge(this.y,t,e),this.z=ge(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ge(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Sh.copy(this).projectOnVector(t),this.sub(Sh)}reflect(t){return this.sub(Sh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Vu.prototype.isVector3=!0;var I=Vu,Sh=new I,qf=new Qe,Wu=class Wu{constructor(t,e,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],d=n[7],h=n[2],f=n[5],p=n[8],y=s[0],m=s[3],_=s[6],x=s[1],S=s[4],M=s[7],w=s[2],A=s[5],v=s[8];return r[0]=a*y+o*x+c*w,r[3]=a*m+o*S+c*A,r[6]=a*_+o*M+c*v,r[1]=l*y+u*x+d*w,r[4]=l*m+u*S+d*A,r[7]=l*_+u*M+d*v,r[2]=h*y+f*x+p*w,r[5]=h*m+f*S+p*A,r[8]=h*_+f*M+p*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8];return e*a*u-e*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],d=u*a-o*l,h=o*c-u*r,f=l*r-a*c,p=e*d+n*h+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=d*y,t[1]=(s*l-u*n)*y,t[2]=(o*n-s*a)*y,t[3]=h*y,t[4]=(u*e-s*c)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(n*c-l*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return Ta("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Eh.makeScale(t,e)),this}rotate(t){return Ta("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Eh.makeRotation(-t)),this}translate(t,e){return Ta("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Eh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Wu.prototype.isMatrix3=!0;var re=Wu,Eh=new re,Yf=new re().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Zf=new re().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function N0(){let i={enabled:!0,workingColorSpace:Ia,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Be&&(s.r=ji(s.r),s.g=ji(s.g),s.b=ji(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Be&&(s.r=Ur(s.r),s.g=Ur(s.g),s.b=Ur(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ss?Da:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ia]:{primaries:t,whitePoint:n,transfer:Da,toXYZ:Yf,fromXYZ:Zf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:mn},outputColorSpaceConfig:{drawingBufferColorSpace:mn}},[mn]:{primaries:t,whitePoint:n,transfer:Be,toXYZ:Yf,fromXYZ:Zf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:mn}}}),i}var Ae=N0();function ji(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ur(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _r,Ic=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{_r===void 0&&(_r=La("canvas")),_r.width=t.width,_r.height=t.height;let s=_r.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=_r}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=La("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ji(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ji(e[n]/255)*255):e[n]=ji(e[n]);return{data:e,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},U0=0,Hr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=Di(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Th(s[a].image)):r.push(Th(s[a]))}else r=Th(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Th(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ic.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var O0=0,wh=new I,Nn=class i extends _i{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ai,s=Ai,r=cn,a=Mi,o=li,c=Hn,l=i.DEFAULT_ANISOTROPY,u=ss){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:O0++}),this.uuid=Di(),this.name="",this.source=new Hr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new dt(0,0),this.repeat=new dt(1,1),this.center=new dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new re,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(wh).x}get height(){return this.source.getSize(wh).y}get depth(){return this.source.getSize(wh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==vu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fr:t.x=t.x-Math.floor(t.x);break;case Ai:t.x=t.x<0?0:1;break;case Cc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fr:t.y=t.y-Math.floor(t.y);break;case Ai:t.y=t.y<0?0:1;break;case Cc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Nn.DEFAULT_IMAGE=null;Nn.DEFAULT_MAPPING=vu;Nn.DEFAULT_ANISOTROPY=1;var Xu=class Xu{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],d=c[8],h=c[1],f=c[5],p=c[9],y=c[2],m=c[6],_=c[10];if(Math.abs(u-h)<.01&&Math.abs(d-y)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+y)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(l+1)/2,M=(f+1)/2,w=(_+1)/2,A=(u+h)/4,v=(d+y)/4,T=(p+m)/4;return S>M&&S>w?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=A/n,r=v/n):M>w?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=A/s,r=T/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=v/r,s=T/r),this.set(n,s,r,e),this}let x=Math.sqrt((m-p)*(m-p)+(d-y)*(d-y)+(h-u)*(h-u));return Math.abs(x)<.001&&(x=1),this.x=(m-p)/x,this.y=(d-y)/x,this.z=(h-u)/x,this.w=Math.acos((l+f+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ge(this.x,t.x,e.x),this.y=ge(this.y,t.y,e.y),this.z=ge(this.z,t.z,e.z),this.w=ge(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ge(this.x,t,e),this.y=ge(this.y,t,e),this.z=ge(this.z,t,e),this.w=ge(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ge(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Xu.prototype.isVector4=!0;var Le=Xu,Dc=class extends _i{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Le(0,0,t,e),this.scissorTest=!1,this.viewport=new Le(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Nn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Hr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Yn=class extends Dc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ua=class extends Nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=_n,this.minFilter=_n,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Lc=class extends Nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=_n,this.minFilter=_n,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var nl=class nl{constructor(t,e,n,s,r,a,o,c,l,u,d,h,f,p,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,u,d,h,f,p,y,m)}set(t,e,n,s,r,a,o,c,l,u,d,h,f,p,y,m){let _=this.elements;return _[0]=t,_[4]=e,_[8]=n,_[12]=s,_[1]=r,_[5]=a,_[9]=o,_[13]=c,_[2]=l,_[6]=u,_[10]=d,_[14]=h,_[3]=f,_[7]=p,_[11]=y,_[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new nl().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/xr.setFromMatrixColumn(t,0).length(),r=1/xr.setFromMatrixColumn(t,1).length(),a=1/xr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let h=a*u,f=a*d,p=o*u,y=o*d;e[0]=c*u,e[4]=-c*d,e[8]=l,e[1]=f+p*l,e[5]=h-y*l,e[9]=-o*c,e[2]=y-h*l,e[6]=p+f*l,e[10]=a*c}else if(t.order==="YXZ"){let h=c*u,f=c*d,p=l*u,y=l*d;e[0]=h+y*o,e[4]=p*o-f,e[8]=a*l,e[1]=a*d,e[5]=a*u,e[9]=-o,e[2]=f*o-p,e[6]=y+h*o,e[10]=a*c}else if(t.order==="ZXY"){let h=c*u,f=c*d,p=l*u,y=l*d;e[0]=h-y*o,e[4]=-a*d,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*u,e[9]=y-h*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let h=a*u,f=a*d,p=o*u,y=o*d;e[0]=c*u,e[4]=p*l-f,e[8]=h*l+y,e[1]=c*d,e[5]=y*l+h,e[9]=f*l-p,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let h=a*c,f=a*l,p=o*c,y=o*l;e[0]=c*u,e[4]=y-h*d,e[8]=p*d+f,e[1]=d,e[5]=a*u,e[9]=-o*u,e[2]=-l*u,e[6]=f*d+p,e[10]=h-y*d}else if(t.order==="XZY"){let h=a*c,f=a*l,p=o*c,y=o*l;e[0]=c*u,e[4]=-d,e[8]=l*u,e[1]=h*d+y,e[5]=a*u,e[9]=f*d-p,e[2]=p*d-f,e[6]=o*u,e[10]=y*d+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(F0,t,B0)}lookAt(t,e,n){let s=this.elements;return Xn.subVectors(t,e),Xn.lengthSq()===0&&(Xn.z=1),Xn.normalize(),ds.crossVectors(n,Xn),ds.lengthSq()===0&&(Math.abs(n.z)===1?Xn.x+=1e-4:Xn.z+=1e-4,Xn.normalize(),ds.crossVectors(n,Xn)),ds.normalize(),Xo.crossVectors(Xn,ds),s[0]=ds.x,s[4]=Xo.x,s[8]=Xn.x,s[1]=ds.y,s[5]=Xo.y,s[9]=Xn.y,s[2]=ds.z,s[6]=Xo.z,s[10]=Xn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],d=n[5],h=n[9],f=n[13],p=n[2],y=n[6],m=n[10],_=n[14],x=n[3],S=n[7],M=n[11],w=n[15],A=s[0],v=s[4],T=s[8],U=s[12],P=s[1],N=s[5],F=s[9],B=s[13],L=s[2],W=s[6],k=s[10],G=s[14],K=s[3],X=s[7],nt=s[11],ot=s[15];return r[0]=a*A+o*P+c*L+l*K,r[4]=a*v+o*N+c*W+l*X,r[8]=a*T+o*F+c*k+l*nt,r[12]=a*U+o*B+c*G+l*ot,r[1]=u*A+d*P+h*L+f*K,r[5]=u*v+d*N+h*W+f*X,r[9]=u*T+d*F+h*k+f*nt,r[13]=u*U+d*B+h*G+f*ot,r[2]=p*A+y*P+m*L+_*K,r[6]=p*v+y*N+m*W+_*X,r[10]=p*T+y*F+m*k+_*nt,r[14]=p*U+y*B+m*G+_*ot,r[3]=x*A+S*P+M*L+w*K,r[7]=x*v+S*N+M*W+w*X,r[11]=x*T+S*F+M*k+w*nt,r[15]=x*U+S*B+M*G+w*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],u=t[2],d=t[6],h=t[10],f=t[14],p=t[3],y=t[7],m=t[11],_=t[15],x=c*f-l*h,S=o*f-l*d,M=o*h-c*d,w=a*f-l*u,A=a*h-c*u,v=a*d-o*u;return e*(y*x-m*S+_*M)-n*(p*x-m*w+_*A)+s*(p*S-y*w+_*v)-r*(p*M-y*A+m*v)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],u=t[10];return e*(a*u-o*l)-n*(r*u-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],d=t[9],h=t[10],f=t[11],p=t[12],y=t[13],m=t[14],_=t[15],x=e*o-n*a,S=e*c-s*a,M=e*l-r*a,w=n*c-s*o,A=n*l-r*o,v=s*l-r*c,T=u*y-d*p,U=u*m-h*p,P=u*_-f*p,N=d*m-h*y,F=d*_-f*y,B=h*_-f*m,L=x*B-S*F+M*N+w*P-A*U+v*T;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/L;return t[0]=(o*B-c*F+l*N)*W,t[1]=(s*F-n*B-r*N)*W,t[2]=(y*v-m*A+_*w)*W,t[3]=(h*A-d*v-f*w)*W,t[4]=(c*P-a*B-l*U)*W,t[5]=(e*B-s*P+r*U)*W,t[6]=(m*M-p*v-_*S)*W,t[7]=(u*v-h*M+f*S)*W,t[8]=(a*F-o*P+l*T)*W,t[9]=(n*P-e*F-r*T)*W,t[10]=(p*A-y*M+_*x)*W,t[11]=(d*M-u*A-f*x)*W,t[12]=(o*U-a*N-c*T)*W,t[13]=(e*N-n*U+s*T)*W,t[14]=(y*S-p*w-m*x)*W,t[15]=(u*w-d*S+h*x)*W,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,u=a+a,d=o+o,h=r*l,f=r*u,p=r*d,y=a*u,m=a*d,_=o*d,x=c*l,S=c*u,M=c*d,w=n.x,A=n.y,v=n.z;return s[0]=(1-(y+_))*w,s[1]=(f+M)*w,s[2]=(p-S)*w,s[3]=0,s[4]=(f-M)*A,s[5]=(1-(h+_))*A,s[6]=(m+x)*A,s[7]=0,s[8]=(p+S)*v,s[9]=(m-x)*v,s[10]=(1-(h+y))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=xr.set(s[0],s[1],s[2]).length(),o=xr.set(s[4],s[5],s[6]).length(),c=xr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),pi.copy(this);let l=1/a,u=1/o,d=1/c;return pi.elements[0]*=l,pi.elements[1]*=l,pi.elements[2]*=l,pi.elements[4]*=u,pi.elements[5]*=u,pi.elements[6]*=u,pi.elements[8]*=d,pi.elements[9]*=d,pi.elements[10]*=d,e.setFromRotationMatrix(pi),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,s,r,a,o=ri,c=!1){let l=this.elements,u=2*r/(e-t),d=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),p,y;if(c)p=r/(a-r),y=a*r/(a-r);else if(o===ri)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Br)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=ri,c=!1){let l=this.elements,u=2/(e-t),d=2/(n-s),h=-(e+t)/(e-t),f=-(n+s)/(n-s),p,y;if(c)p=1/(a-r),y=a/(a-r);else if(o===ri)p=-2/(a-r),y=-(a+r)/(a-r);else if(o===Br)p=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=d,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};nl.prototype.isMatrix4=!0;var qt=nl,xr=new I,pi=new qt,F0=new I(0,0,0),B0=new I(1,1,1),ds=new I,Xo=new I,Xn=new I,Kf=new qt,Jf=new Qe,Cn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],d=s[2],h=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ge(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ge(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ge(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Kf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Kf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Jf.setFromEuler(this),this.setFromQuaternion(Jf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Cn.DEFAULT_ORDER="XYZ";var Gr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},z0=0,$f=new I,yr=new Qe,Xi=new qt,qo=new I,pa=new I,k0=new I,H0=new Qe,jf=new I(1,0,0),Qf=new I(0,1,0),td=new I(0,0,1),ed={type:"added"},G0={type:"removed"},vr={type:"childadded",child:null},Ah={type:"childremoved",child:null},sn=class i extends _i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:z0++}),this.uuid=Di(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new I,e=new Cn,n=new Qe,s=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new qt},normalMatrix:{value:new re}}),this.matrix=new qt,this.matrixWorld=new qt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Gr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return yr.setFromAxisAngle(t,e),this.quaternion.multiply(yr),this}rotateOnWorldAxis(t,e){return yr.setFromAxisAngle(t,e),this.quaternion.premultiply(yr),this}rotateX(t){return this.rotateOnAxis(jf,t)}rotateY(t){return this.rotateOnAxis(Qf,t)}rotateZ(t){return this.rotateOnAxis(td,t)}translateOnAxis(t,e){return $f.copy(t).applyQuaternion(this.quaternion),this.position.add($f.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(jf,t)}translateY(t){return this.translateOnAxis(Qf,t)}translateZ(t){return this.translateOnAxis(td,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?qo.copy(t):qo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),pa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xi.lookAt(pa,qo,this.up):Xi.lookAt(qo,pa,this.up),this.quaternion.setFromRotationMatrix(Xi),s&&(Xi.extractRotation(s.matrixWorld),yr.setFromRotationMatrix(Xi),this.quaternion.premultiply(yr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ie("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ed),vr.child=t,this.dispatchEvent(vr),vr.child=null):ie("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(G0),Ah.child=t,this.dispatchEvent(Ah),Ah.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ed),vr.child=t,this.dispatchEvent(vr),vr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pa,t,k0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pa,H0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),u=a(t.images),d=a(t.shapes),h=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};sn.DEFAULT_UP=new I(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rn=class extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},V0={type:"move"},Vr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Rn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Rn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Rn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),_=this._getHandJoint(l,y);m!==null&&(_.matrix.fromArray(m.transform.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=m.radius),_.visible=m!==null}let u=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,p=.005;l.inputState.pinching&&h>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&h<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(V0)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Rn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},_p={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ps={h:0,s:0,l:0},Yo={h:0,s:0,l:0};function Rh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Lt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=mn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ae.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Ae.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ae.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Ae.workingColorSpace){if(t=Du(t,1),e=ge(e,0,1),n=ge(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Rh(a,r,t+1/3),this.g=Rh(a,r,t),this.b=Rh(a,r,t-1/3)}return Ae.colorSpaceToWorking(this,s),this}setStyle(t,e=mn){function n(r){r!==void 0&&parseFloat(r)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=mn){let n=_p[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ji(t.r),this.g=ji(t.g),this.b=ji(t.b),this}copyLinearToSRGB(t){return this.r=Ur(t.r),this.g=Ur(t.g),this.b=Ur(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=mn){return Ae.workingToColorSpace(An.copy(this),t),Math.round(ge(An.r*255,0,255))*65536+Math.round(ge(An.g*255,0,255))*256+Math.round(ge(An.b*255,0,255))}getHexString(t=mn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ae.workingColorSpace){Ae.workingToColorSpace(An.copy(this),e);let n=An.r,s=An.g,r=An.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let d=a-o;switch(l=u<=.5?d/(a+o):d/(2-a-o),a){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=Ae.workingColorSpace){return Ae.workingToColorSpace(An.copy(this),e),t.r=An.r,t.g=An.g,t.b=An.b,t}getStyle(t=mn){Ae.workingToColorSpace(An.copy(this),t);let e=An.r,n=An.g,s=An.b;return t!==mn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ps),this.setHSL(ps.h+t,ps.s+e,ps.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ps),t.getHSL(Yo);let n=Aa(ps.h,Yo.h,e),s=Aa(ps.s,Yo.s,e),r=Aa(ps.l,Yo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},An=new Lt;Lt.NAMES=_p;var ts=class extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Cn,this.environmentIntensity=1,this.environmentRotation=new Cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},mi=new I,qi=new I,Ch=new I,Yi=new I,Mr=new I,br=new I,nd=new I,Ph=new I,Ih=new I,Dh=new I,Lh=new Le,Nh=new Le,Uh=new Le,Ji=class i{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),mi.subVectors(t,e),s.cross(mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){mi.subVectors(s,e),qi.subVectors(n,e),Ch.subVectors(t,e);let a=mi.dot(mi),o=mi.dot(qi),c=mi.dot(Ch),l=qi.dot(qi),u=qi.dot(Ch),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;let h=1/d,f=(l*c-o*u)*h,p=(a*u-o*c)*h;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Yi)===null?!1:Yi.x>=0&&Yi.y>=0&&Yi.x+Yi.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,Yi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Yi.x),c.addScaledVector(a,Yi.y),c.addScaledVector(o,Yi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return Lh.setScalar(0),Nh.setScalar(0),Uh.setScalar(0),Lh.fromBufferAttribute(t,e),Nh.fromBufferAttribute(t,n),Uh.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Lh,r.x),a.addScaledVector(Nh,r.y),a.addScaledVector(Uh,r.z),a}static isFrontFacing(t,e,n,s){return mi.subVectors(n,e),qi.subVectors(t,e),mi.cross(qi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mi.subVectors(this.c,this.b),qi.subVectors(this.a,this.b),mi.cross(qi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Mr.subVectors(s,n),br.subVectors(r,n),Ph.subVectors(t,n);let c=Mr.dot(Ph),l=br.dot(Ph);if(c<=0&&l<=0)return e.copy(n);Ih.subVectors(t,s);let u=Mr.dot(Ih),d=br.dot(Ih);if(u>=0&&d<=u)return e.copy(s);let h=c*d-u*l;if(h<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),e.copy(n).addScaledVector(Mr,a);Dh.subVectors(t,r);let f=Mr.dot(Dh),p=br.dot(Dh);if(p>=0&&f<=p)return e.copy(r);let y=f*l-c*p;if(y<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(n).addScaledVector(br,o);let m=u*p-f*d;if(m<=0&&d-u>=0&&f-p>=0)return nd.subVectors(r,s),o=(d-u)/(d-u+(f-p)),e.copy(s).addScaledVector(nd,o);let _=1/(m+y+h);return a=y*_,o=h*_,e.copy(n).addScaledVector(Mr,a).addScaledVector(br,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},xi=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(gi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(gi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=gi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,gi):gi.fromBufferAttribute(r,a),gi.applyMatrix4(t.matrixWorld),this.expandByPoint(gi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Zo.copy(n.boundingBox)),Zo.applyMatrix4(t.matrixWorld),this.union(Zo)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,gi),gi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ma),Ko.subVectors(this.max,ma),Sr.subVectors(t.a,ma),Er.subVectors(t.b,ma),Tr.subVectors(t.c,ma),ms.subVectors(Er,Sr),gs.subVectors(Tr,Er),Fs.subVectors(Sr,Tr);let e=[0,-ms.z,ms.y,0,-gs.z,gs.y,0,-Fs.z,Fs.y,ms.z,0,-ms.x,gs.z,0,-gs.x,Fs.z,0,-Fs.x,-ms.y,ms.x,0,-gs.y,gs.x,0,-Fs.y,Fs.x,0];return!Oh(e,Sr,Er,Tr,Ko)||(e=[1,0,0,0,1,0,0,0,1],!Oh(e,Sr,Er,Tr,Ko))?!1:(Jo.crossVectors(ms,gs),e=[Jo.x,Jo.y,Jo.z],Oh(e,Sr,Er,Tr,Ko))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,gi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(gi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Zi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Zi=[new I,new I,new I,new I,new I,new I,new I,new I],gi=new I,Zo=new xi,Sr=new I,Er=new I,Tr=new I,ms=new I,gs=new I,Fs=new I,ma=new I,Ko=new I,Jo=new I,Bs=new I;function Oh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Bs.fromArray(i,r);let o=s.x*Math.abs(Bs.x)+s.y*Math.abs(Bs.y)+s.z*Math.abs(Bs.z),c=t.dot(Bs),l=e.dot(Bs),u=n.dot(Bs);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var $i=W0();function W0(){let i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,u=0;for(;(l&8388608)===0;)l<<=1,u-=8388608;l&=-8388609,u+=947912704,r[c]=l|u}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function X0(i){Math.abs(i)>65504&&Qt("DataUtils.toHalfFloat(): Value out of range."),i=ge(i,-65504,65504),$i.floatView[0]=i;let t=$i.uint32View[0],e=t>>23&511;return $i.baseTable[e]+((t&8388607)>>$i.shiftTable[e])}function q0(i){let t=i>>10;return $i.uint32View[0]=$i.mantissaTable[$i.offsetTable[t]+(i&1023)]+$i.exponentTable[t],$i.floatView[0]}var Oa=class{static toHalfFloat(t){return X0(t)}static fromHalfFloat(t){return q0(t)}},rn=new I,$o=new dt,Y0=0,je=class extends _i{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Y0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Pu,this.updateRanges=[],this.gpuType=Qn,this.version=0,this._normalizationScale=t!==void 0?Vl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$o.fromBufferAttribute(this,e),$o.applyMatrix3(t),this.setXY(e,$o.x,$o.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyMatrix3(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyMatrix4(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyNormalMatrix(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.transformDirection(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Uu(t,this.array)}};var Fa=class extends je{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ba=class extends je{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Zt=class extends je{constructor(t,e,n){super(new Float32Array(t),e,n)}},Z0=new xi,ga=new I,Fh=new I,Zn=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Z0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ga.subVectors(t,this.center);let e=ga.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ga,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Fh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ga.copy(t.center).add(Fh)),this.expandByPoint(ga.copy(t.center).sub(Fh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},K0=0,si=new qt,Bh=new sn,wr=new I,qn=new xi,_a=new xi,pn=new I,Re=class i extends _i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:K0++}),this.uuid=Di(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(_0(t)?Ba:Fa)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new re().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return si.makeRotationFromQuaternion(t),this.applyMatrix4(si),this}rotateX(t){return si.makeRotationX(t),this.applyMatrix4(si),this}rotateY(t){return si.makeRotationY(t),this.applyMatrix4(si),this}rotateZ(t){return si.makeRotationZ(t),this.applyMatrix4(si),this}translate(t,e,n){return si.makeTranslation(t,e,n),this.applyMatrix4(si),this}scale(t,e,n){return si.makeScale(t,e,n),this.applyMatrix4(si),this}lookAt(t){return Bh.lookAt(t),Bh.updateMatrix(),this.applyMatrix4(Bh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wr).negate(),this.translate(wr.x,wr.y,wr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Zt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];qn.setFromBufferAttribute(r),this.morphTargetsRelative?(pn.addVectors(this.boundingBox.min,qn.min),this.boundingBox.expandByPoint(pn),pn.addVectors(this.boundingBox.max,qn.max),this.boundingBox.expandByPoint(pn)):(this.boundingBox.expandByPoint(qn.min),this.boundingBox.expandByPoint(qn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ie('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Zn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(qn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];_a.setFromBufferAttribute(o),this.morphTargetsRelative?(pn.addVectors(qn.min,_a.min),qn.expandByPoint(pn),pn.addVectors(qn.max,_a.max),qn.expandByPoint(pn)):(qn.expandByPoint(_a.min),qn.expandByPoint(_a.max))}qn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)pn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(pn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)pn.fromBufferAttribute(o,l),c&&(wr.fromBufferAttribute(t,l),pn.add(wr)),s=Math.max(s,n.distanceToSquared(pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ie('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ie("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new je(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let U=0;U<n.count;U++)o[U]=new I,c[U]=new I;let u=new I,d=new I,h=new I,f=new dt,p=new dt,y=new dt,m=new I,_=new I;function x(U,P,N){l[U]=l[P]=l[N]=1,u.fromBufferAttribute(n,U),d.fromBufferAttribute(n,P),h.fromBufferAttribute(n,N),f.fromBufferAttribute(r,U),p.fromBufferAttribute(r,P),y.fromBufferAttribute(r,N),d.sub(u),h.sub(u),p.sub(f),y.sub(f);let F=1/(p.x*y.y-y.x*p.y);isFinite(F)&&(m.copy(d).multiplyScalar(y.y).addScaledVector(h,-p.y).multiplyScalar(F),_.copy(h).multiplyScalar(p.x).addScaledVector(d,-y.x).multiplyScalar(F),o[U].add(m),o[P].add(m),o[N].add(m),c[U].add(_),c[P].add(_),c[N].add(_))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let U=0,P=S.length;U<P;++U){let N=S[U],F=N.start,B=N.count;for(let L=F,W=F+B;L<W;L+=3)x(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let M=new I,w=new I,A=new I,v=new I;function T(U){A.fromBufferAttribute(s,U),v.copy(A);let P=o[U];M.copy(P),M.sub(A.multiplyScalar(A.dot(P))).normalize(),w.crossVectors(v,P);let F=w.dot(c[U])<0?-1:1;a.setXYZW(U,M.x,M.y,M.z,F)}for(let U=0,P=n.count;U<P;++U)l[U]&&T(U);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);let s=new I,r=new I,a=new I,o=new I,c=new I,l=new I,u=new I,d=new I;if(t)for(let h=0,f=t.count;h<f;h+=3){let p=t.getX(h+0),y=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,m),o.add(u),c.add(u),l.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let h=0,f=e.count;h<f;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)pn.fromBufferAttribute(t,e),pn.normalize(),t.setXYZ(e,pn.x,pn.y,pn.z)}toNonIndexed(){function t(o,c){let l=o.array,u=o.itemSize,d=o.normalized,h=new l.constructor(c.length*u),f=0,p=0;for(let y=0,m=c.length;y<m;y++){o.isInterleavedBufferAttribute?f=c[y]*o.data.stride+o.offset:f=c[y]*u;for(let _=0;_<u;_++)h[p++]=l[f++]}return new je(h,u,d)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,d=l.length;u<d;u++){let h=l[u],f=t(h,n);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let d=0,h=l.length;d<h;d++){let f=l[d];u.push(f.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],d=r[l];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,u=a.length;l<u;l++){let d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nc=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Pu,this.updateRanges=[],this.version=0,this.uuid=Di()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=id(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=id(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function id(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Di()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Ln=new I,za=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?Vl(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.applyMatrix4(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.applyNormalMatrix(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.transformDirection(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Na("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new je(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Na("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Uu(t,this.data.array)}},zh=new I,J0=new I,$0=new re,En=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=zh.subVectors(n,e).cross(J0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(zh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||$0.getNormalMatrix(t),s=this.coplanarPoint(zh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},j0=0,yi=class extends _i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:j0++}),this.uuid=Di(),this.name="",this.type="Material",this.blending=As,this.side=ws,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fu,this.blendDst=du,this.blendEquation=js,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Lt(0,0,0),this.blendAlpha=0,this.depthFunc=Or,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=op,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Mc,this.stencilZFail=Mc,this.stencilZPass=Mc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Lt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new En().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new dt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new dt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},xs=class extends yi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Lt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ar,xa=new I,Rr=new I,Cr=new I,Pr=new dt,ya=new dt,xp=new qt,jo=new I,va=new I,Qo=new I,sd=new dt,kh=new dt,rd=new dt,Gs=class extends sn{constructor(t=new xs){if(super(),this.isSprite=!0,this.type="Sprite",Ar===void 0){Ar=new Re;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Nc(e,5);Ar.setIndex([0,1,2,0,2,3]),Ar.setAttribute("position",new za(n,3,0,!1)),Ar.setAttribute("uv",new za(n,2,3,!1))}this.geometry=Ar,this.material=t,this.center=new dt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&ie('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Rr.setFromMatrixScale(this.matrixWorld),xp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Cr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Rr.multiplyScalar(-Cr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;tc(jo.set(-.5,-.5,0),Cr,a,Rr,s,r),tc(va.set(.5,-.5,0),Cr,a,Rr,s,r),tc(Qo.set(.5,.5,0),Cr,a,Rr,s,r),sd.set(0,0),kh.set(1,0),rd.set(1,1);let o=t.ray.intersectTriangle(jo,va,Qo,!1,xa);if(o===null&&(tc(va.set(-.5,.5,0),Cr,a,Rr,s,r),kh.set(0,1),o=t.ray.intersectTriangle(jo,Qo,va,!1,xa),o===null))return;let c=t.ray.origin.distanceTo(xa);c<t.near||c>t.far||e.push({distance:c,point:xa.clone(),uv:Ji.getInterpolation(xa,jo,va,Qo,sd,kh,rd,new dt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e}};function tc(i,t,e,n,s,r){Pr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ya.x=r*Pr.x-s*Pr.y,ya.y=s*Pr.x+r*Pr.y):ya.copy(Pr),i.copy(t),i.x+=ya.x,i.y+=ya.y,i.applyMatrix4(xp)}var Ki=new I,Hh=new I,ec=new I,nc=new I,es=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ki)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ki.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ki.copy(this.origin).addScaledVector(this.direction,e),Ki.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Hh.copy(t).add(e).multiplyScalar(.5),ec.copy(e).sub(t).normalize(),nc.copy(this.origin).sub(Hh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ec),o=nc.dot(this.direction),c=-nc.dot(ec),l=nc.lengthSq(),u=Math.abs(1-a*a),d,h,f,p;if(u>0)if(d=a*c-o,h=a*o-c,p=r*u,d>=0)if(h>=-p)if(h<=p){let y=1/u;d*=y,h*=y,f=d*(d+a*h+2*o)+h*(a*d+h+2*c)+l}else h=r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;else h=-r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;else h<=-p?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+h*(h+2*c)+l):h<=p?(d=0,h=Math.min(Math.max(-r,-c),r),f=h*(h+2*c)+l):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+h*(h+2*c)+l);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Hh).addScaledVector(ec,h),f}intersectSphere(t,e){if(t.radius<0)return null;Ki.subVectors(t.center,this.origin);let n=Ki.dot(this.direction),s=Ki.dot(Ki)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return l>=0?(n=(t.min.x-h.x)*l,s=(t.max.x-h.x)*l):(n=(t.max.x-h.x)*l,s=(t.min.x-h.x)*l),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-h.z)*d,c=(t.max.z-h.z)*d):(o=(t.max.z-h.z)*d,c=(t.min.z-h.z)*d),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ki)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,d=t.x-a.x,h=t.y-a.y,f=t.z-a.z,p=e.x-a.x,y=e.y-a.y,m=e.z-a.z,_=n.x-a.x,x=n.y-a.y,S=n.z-a.z,M=Math.abs(c),w=Math.abs(l),A=Math.abs(u),v,T,U,P,N,F,B,L,W,k,G,K;if(M>=w&&M>=A?(U=c,F=d,W=p,K=_,c>=0?(v=l,T=u,P=h,N=f,B=y,L=m,k=x,G=S):(v=u,T=l,P=f,N=h,B=m,L=y,k=S,G=x)):w>=A?(U=l,F=h,W=y,K=x,l>=0?(v=u,T=c,P=f,N=d,B=m,L=p,k=S,G=_):(v=c,T=u,P=d,N=f,B=p,L=m,k=_,G=S)):(U=u,F=f,W=m,K=S,u>=0?(v=c,T=l,P=d,N=h,B=p,L=y,k=_,G=x):(v=l,T=c,P=h,N=d,B=y,L=p,k=x,G=_)),U===0)return null;let X=v/U,nt=T/U,ot=1/U,Nt=P-X*F,Ft=N-nt*F,q=B-X*W,Mt=L-nt*W,Bt=k-X*K,Gt=G-nt*K,It=Bt*Mt-Gt*q,Kt=Nt*Gt-Ft*Bt,Ue=q*Ft-Mt*Nt;if(s){if(It<0||Kt<0||Ue<0)return null}else if((It<0||Kt<0||Ue<0)&&(It>0||Kt>0||Ue>0))return null;let Jt=It+Kt+Ue;if(Jt===0)return null;let pe=ot*(It*F+Kt*W+Ue*K);return(Jt>0?pe<0:pe>0)?null:this.at(pe/Jt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tn=class extends yi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=il,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},ad=new qt,zs=new es,ic=new Zn,od=new I,sc=new I,rc=new I,ac=new I,Gh=new I,oc=new I,cd=new I,cc=new I,ye=class extends sn{constructor(t=new Re,e=new Tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){oc.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],d=r[c];u!==0&&(Gh.fromBufferAttribute(d,t),a?oc.addScaledVector(Gh,u):oc.addScaledVector(Gh.sub(e),u))}e.add(oc)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ic.copy(n.boundingSphere),ic.applyMatrix4(r),zs.copy(t.ray).recast(t.near),!(ic.containsPoint(zs.origin)===!1&&(zs.intersectSphere(ic,od)===null||zs.origin.distanceToSquared(od)>(t.far-t.near)**2))&&(ad.copy(r).invert(),zs.copy(t.ray).applyMatrix4(ad),!(n.boundingBox!==null&&zs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,zs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=h.length;p<y;p++){let m=h[p],_=a[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,w=S;M<w;M+=3){let A=o.getX(M),v=o.getX(M+1),T=o.getX(M+2);s=lc(this,_,t,n,l,u,d,A,v,T),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=p,_=y;m<_;m+=3){let x=o.getX(m),S=o.getX(m+1),M=o.getX(m+2);s=lc(this,a,t,n,l,u,d,x,S,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,y=h.length;p<y;p++){let m=h[p],_=a[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,w=S;M<w;M+=3){let A=M,v=M+1,T=M+2;s=lc(this,_,t,n,l,u,d,A,v,T),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(c.count,f.start+f.count);for(let m=p,_=y;m<_;m+=3){let x=m,S=m+1,M=m+2;s=lc(this,a,t,n,l,u,d,x,S,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Q0(i,t,e,n,s,r,a,o){let c;if(t.side===ln?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===ws,o),c===null)return null;cc.copy(o),cc.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(cc);return l<e.near||l>e.far?null:{distance:l,point:cc.clone(),object:i}}function lc(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,sc),i.getVertexPosition(c,rc),i.getVertexPosition(l,ac);let u=Q0(i,t,e,n,sc,rc,ac,cd);if(u){let d=new I;Ji.getBarycoord(cd,sc,rc,ac,d),s&&(u.uv=Ji.getInterpolatedAttribute(s,o,c,l,d,new dt)),r&&(u.uv1=Ji.getInterpolatedAttribute(r,o,c,l,d,new dt)),a&&(u.normal=Ji.getInterpolatedAttribute(a,o,c,l,d,new I),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:c,c:l,normal:new I,materialIndex:0};Ji.getNormal(sc,rc,ac,h.normal),u.face=h,u.barycoord=d}return u}var Ma=new Le,ld=new Le,hd=new Le,tg=new Le,ud=new qt,hc=new I,Vh=new Zn,fd=new qt,Wh=new es,ka=class extends ye{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Kh,this.bindMatrix=new qt,this.bindMatrixInverse=new qt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new xi),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,hc),this.boundingBox.expandByPoint(hc)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Zn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,hc),this.boundingSphere.expandByPoint(hc)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Vh.copy(this.boundingSphere),Vh.applyMatrix4(s),t.ray.intersectsSphere(Vh)!==!1&&(fd.copy(s).invert(),Wh.copy(t.ray).applyMatrix4(fd),!(this.boundingBox!==null&&Wh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Wh)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Le,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Kh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ip?this.bindMatrixInverse.copy(this.bindMatrix).invert():Qt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,s=this.geometry;ld.fromBufferAttribute(s.attributes.skinIndex,t),hd.fromBufferAttribute(s.attributes.skinWeight,t),e.isVector4?(Ma.copy(e),e.set(0,0,0,0)):(Ma.set(e.x,e.y,e.z,1),e.set(0,0,0)),Ma.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=hd.getComponent(r);if(a!==0){let o=ld.getComponent(r);ud.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(tg.copy(Ma).applyMatrix4(ud),a)}}return e.isVector4&&(e.w=Ma.w),e.applyMatrix4(this.bindMatrixInverse)}},Wr=class extends sn{constructor(){super(),this.isBone=!0,this.type="Bone"}},ai=class extends Nn{constructor(t=null,e=1,n=1,s,r,a,o,c,l=_n,u=_n,d,h){super(null,a,o,c,l,u,s,r,d,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},dd=new qt,eg=new qt,Ha=class i{constructor(t=[],e=[]){this.uuid=Di(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Qt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new qt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new qt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:eg;dd.multiplyMatrices(o,e[r]),dd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new ai(e,t,t,li,Qn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){let r=t.bones[n],a=e[r];a===void 0&&(Qt("Skeleton: No bone found with UUID:",r),a=new Wr),this.bones.push(a),this.boneInverses.push(new qt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let a=e[s];t.bones.push(a.uuid);let o=n[s];t.boneInverses.push(o.toArray())}return t}},Ga=class extends je{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ir=new qt,pd=new qt,uc=[],md=new xi,ng=new qt,ba=new ye,Sa=new Zn,ys=class extends ye{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ga(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,ng)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new xi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ir),md.copy(t.boundingBox).applyMatrix4(Ir),this.boundingBox.union(md)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Zn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ir),Sa.copy(t.boundingSphere).applyMatrix4(Ir),this.boundingSphere.union(Sa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ba.geometry=this.geometry,ba.material=this.material,ba.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Sa.copy(this.boundingSphere),Sa.applyMatrix4(n),t.ray.intersectsSphere(Sa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ir),pd.multiplyMatrices(n,Ir),ba.matrixWorld=pd,ba.raycast(t,uc);for(let a=0,o=uc.length;a<o;a++){let c=uc[a];c.instanceId=r,c.object=this,e.push(c)}uc.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ga(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ai(new Float32Array(s*this.count),s,this.count,ea,Qn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*t;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ks=new Zn,ig=new dt(.5,.5),fc=new I,Ri=class{constructor(t=new En,e=new En,n=new En,s=new En,r=new En,a=new En){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ri,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],d=r[5],h=r[6],f=r[7],p=r[8],y=r[9],m=r[10],_=r[11],x=r[12],S=r[13],M=r[14],w=r[15];if(s[0].setComponents(l-a,f-u,_-p,w-x).normalize(),s[1].setComponents(l+a,f+u,_+p,w+x).normalize(),s[2].setComponents(l+o,f+d,_+y,w+S).normalize(),s[3].setComponents(l-o,f-d,_-y,w-S).normalize(),n)s[4].setComponents(c,h,m,M).normalize(),s[5].setComponents(l-c,f-h,_-m,w-M).normalize();else if(s[4].setComponents(l-c,f-h,_-m,w-M).normalize(),e===ri)s[5].setComponents(l+c,f+h,_+m,w+M).normalize();else if(e===Br)s[5].setComponents(c,h,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ks.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ks.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ks)}intersectsSprite(t){ks.center.set(0,0,0);let e=ig.distanceTo(t.center);return ks.radius=.7071067811865476+e,ks.applyMatrix4(t.matrixWorld),this.intersectsSphere(ks)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(fc.x=s.normal.x>0?t.max.x:t.min.x,fc.y=s.normal.y>0?t.max.y:t.min.y,fc.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(fc)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},gd=new qt,Uc=class i{constructor(){this.coordinateSystem=ri,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];gd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ri),n[s].setFromProjectionMatrix(gd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ri),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Xr=class extends yi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},_d=new qt,tu=new es,dc=new Zn,pc=new I,Vs=class extends sn{constructor(t=new Re,e=new Xr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),dc.copy(n.boundingSphere),dc.applyMatrix4(s),dc.radius+=r,t.ray.intersectsSphere(dc)===!1)return;_d.copy(s).invert(),tu.copy(t.ray).applyMatrix4(_d);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){let h=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let p=h,y=f;p<y;p++){let m=l.getX(p);pc.fromBufferAttribute(d,m),xd(pc,m,c,s,t,e,this)}}else{let h=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=h,y=f;p<y;p++)pc.fromBufferAttribute(d,p),xd(pc,p,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function xd(i,t,e,n,s,r,a){let o=tu.distanceSqToPoint(i);if(o<e){let c=new I;tu.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Va=class extends Nn{constructor(t=[],e=tr,n,s,r,a,o,c,l,u){super(t,e,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ci=class extends Nn{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ns=class extends Nn{constructor(t,e,n=bi,s,r,a,o=_n,c=_n,l,u=Qi,d=1){if(u!==Qi&&u!==is)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:d};super(h,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Hr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Wa=class extends ns{constructor(t,e=bi,n=tr,s,r,a=_n,o=_n,c,l=Qi){let u={width:t,height:t,depth:1},d=[u,u,u,u,u,u];super(t,t,e,n,s,r,a,o,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Xa=class extends Nn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},zn=class i extends Re{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],d=[],h=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Zt(l,3)),this.setAttribute("normal",new Zt(u,3)),this.setAttribute("uv",new Zt(d,2));function p(y,m,_,x,S,M,w,A,v,T,U){let P=M/v,N=w/T,F=M/2,B=w/2,L=A/2,W=v+1,k=T+1,G=0,K=0,X=new I;for(let nt=0;nt<k;nt++){let ot=nt*N-B;for(let Nt=0;Nt<W;Nt++){let Ft=Nt*P-F;X[y]=Ft*x,X[m]=ot*S,X[_]=L,l.push(X.x,X.y,X.z),X[y]=0,X[m]=0,X[_]=A>0?1:-1,u.push(X.x,X.y,X.z),d.push(Nt/v),d.push(1-nt/T),G+=1}}for(let nt=0;nt<T;nt++)for(let ot=0;ot<v;ot++){let Nt=h+ot+W*nt,Ft=h+ot+W*(nt+1),q=h+(ot+1)+W*(nt+1),Mt=h+(ot+1)+W*nt;c.push(Nt,Ft,Mt),c.push(Ft,q,Mt),K+=6}o.addGroup(f,K,U),f+=K,h+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},qa=class i extends Re{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],u=e/2,d=Math.PI/2*t,h=e,f=2*d+h,p=n*2+r,y=s+1,m=new I,_=new I;for(let x=0;x<=p;x++){let S=0,M=0,w=0,A=0;if(x<=n){let U=x/n,P=U*Math.PI/2;M=-u-t*Math.cos(P),w=t*Math.sin(P),A=-t*Math.cos(P),S=U*d}else if(x<=n+r){let U=(x-n)/r;M=-u+U*e,w=t,A=0,S=d+U*h}else{let U=(x-n-r)/n,P=U*Math.PI/2;M=u+t*Math.sin(P),w=t*Math.cos(P),A=t*Math.sin(P),S=d+h+U*d}let v=Math.max(0,Math.min(1,S/f)),T=0;x===0?T=.5/s:x===p&&(T=-.5/s);for(let U=0;U<=s;U++){let P=U/s,N=P*Math.PI*2,F=Math.sin(N),B=Math.cos(N);_.x=-w*B,_.y=M,_.z=w*F,o.push(_.x,_.y,_.z),m.set(-w*B,A,w*F),m.normalize(),c.push(m.x,m.y,m.z),l.push(P+T,v)}if(x>0){let U=(x-1)*y;for(let P=0;P<s;P++){let N=U+P,F=U+P+1,B=x*y+P,L=x*y+P+1;a.push(N,F,B),a.push(F,L,B)}}}this.setIndex(a),this.setAttribute("position",new Zt(o,3)),this.setAttribute("normal",new Zt(c,3)),this.setAttribute("uv",new Zt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Ya=class i extends Re{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],c=[],l=new I,u=new dt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,h=3;d<=e;d++,h+=3){let f=n+d/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),u.x=(a[h]/t+1)/2,u.y=(a[h+1]/t+1)/2,c.push(u.x,u.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Zt(a,3)),this.setAttribute("normal",new Zt(o,3)),this.setAttribute("uv",new Zt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Pn=class i extends Re{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],d=[],h=[],f=[],p=0,y=[],m=n/2,_=0;x(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(u),this.setAttribute("position",new Zt(d,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(f,2));function x(){let M=new I,w=new I,A=0,v=(e-t)/n;for(let T=0;T<=r;T++){let U=[],P=T/r,N=P*(e-t)+t;for(let F=0;F<=s;F++){let B=F/s,L=B*c+o,W=Math.sin(L),k=Math.cos(L);w.x=N*W,w.y=-P*n+m,w.z=N*k,d.push(w.x,w.y,w.z),M.set(W,v,k).normalize(),h.push(M.x,M.y,M.z),f.push(B,1-P),U.push(p++)}y.push(U)}for(let T=0;T<s;T++)for(let U=0;U<r;U++){let P=y[U][T],N=y[U+1][T],F=y[U+1][T+1],B=y[U][T+1];(t>0||U!==0)&&(u.push(P,N,B),A+=3),(e>0||U!==r-1)&&(u.push(N,F,B),A+=3)}l.addGroup(_,A,0),_+=A}function S(M){let w=p,A=new dt,v=new I,T=0,U=M===!0?t:e,P=M===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,m*P,0),h.push(0,P,0),f.push(.5,.5),p++;let N=p;for(let F=0;F<=s;F++){let L=F/s*c+o,W=Math.cos(L),k=Math.sin(L);v.x=U*k,v.y=m*P,v.z=U*W,d.push(v.x,v.y,v.z),h.push(0,P,0),A.x=W*.5+.5,A.y=k*.5*P+.5,f.push(A.x,A.y),p++}for(let F=0;F<s;F++){let B=w+F,L=N+F;M===!0?u.push(L,L+1,B):u.push(L+1,L,B),T+=3}l.addGroup(_,T,M===!0?1:2),_+=T}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},vs=class i extends Pn{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Oc=class i extends Re{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),l(n),u(),this.setAttribute("position",new Zt(r,3)),this.setAttribute("normal",new Zt(r.slice(),3)),this.setAttribute("uv",new Zt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){let S=new I,M=new I,w=new I;for(let A=0;A<e.length;A+=3)f(e[A+0],S),f(e[A+1],M),f(e[A+2],w),c(S,M,w,x)}function c(x,S,M,w){let A=w+1,v=[];for(let T=0;T<=A;T++){v[T]=[];let U=x.clone().lerp(M,T/A),P=S.clone().lerp(M,T/A),N=A-T;for(let F=0;F<=N;F++)F===0&&T===A?v[T][F]=U:v[T][F]=U.clone().lerp(P,F/N)}for(let T=0;T<A;T++)for(let U=0;U<2*(A-T)-1;U++){let P=Math.floor(U/2);U%2===0?(h(v[T][P+1]),h(v[T+1][P]),h(v[T][P])):(h(v[T][P+1]),h(v[T+1][P+1]),h(v[T+1][P]))}}function l(x){let S=new I;for(let M=0;M<r.length;M+=3)S.x=r[M+0],S.y=r[M+1],S.z=r[M+2],S.normalize().multiplyScalar(x),r[M+0]=S.x,r[M+1]=S.y,r[M+2]=S.z}function u(){let x=new I;for(let S=0;S<r.length;S+=3){x.x=r[S+0],x.y=r[S+1],x.z=r[S+2];let M=m(x)/2/Math.PI+.5,w=_(x)/Math.PI+.5;a.push(M,1-w)}p(),d()}function d(){for(let x=0;x<a.length;x+=6){let S=a[x+0],M=a[x+2],w=a[x+4],A=Math.max(S,M,w),v=Math.min(S,M,w);A>.9&&v<.1&&(S<.2&&(a[x+0]+=1),M<.2&&(a[x+2]+=1),w<.2&&(a[x+4]+=1))}}function h(x){r.push(x.x,x.y,x.z)}function f(x,S){let M=x*3;S.x=t[M+0],S.y=t[M+1],S.z=t[M+2]}function p(){let x=new I,S=new I,M=new I,w=new I,A=new dt,v=new dt,T=new dt;for(let U=0,P=0;U<r.length;U+=9,P+=6){x.set(r[U+0],r[U+1],r[U+2]),S.set(r[U+3],r[U+4],r[U+5]),M.set(r[U+6],r[U+7],r[U+8]),A.set(a[P+0],a[P+1]),v.set(a[P+2],a[P+3]),T.set(a[P+4],a[P+5]),w.copy(x).add(S).add(M).divideScalar(3);let N=m(w);y(A,P+0,x,N),y(v,P+2,S,N),y(T,P+4,M,N)}}function y(x,S,M,w){w<0&&x.x===1&&(a[S]=x.x-1),M.x===0&&M.z===0&&(a[S]=w/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function _(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Kn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let u=n[s],h=n[s+1]-u,f=(a-u)/h;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new dt:new I);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new I,s=[],r=[],a=[],o=new I,c=new qt;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new I)}r[0]=new I,a[0]=new I;let l=Number.MAX_VALUE,u=Math.abs(s[0].x),d=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=l&&(l=u,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),h<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ge(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(ge(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},qr=class extends Kn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new dt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=c-this.aX,f=l-this.aY;c=h*u-f*d+this.aX,l=h*d+f*u+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Fc=class extends qr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Fu(){let i=0,t=0,e=0,n=0;function s(r,a,o,c){i=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,u,d){let h=(a-r)/l-(o-r)/(l+u)+(o-a)/u,f=(o-a)/u-(c-a)/(u+d)+(c-o)/d;h*=u,f*=u,s(a,o,h,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var yd=new I,vd=new I,Xh=new Fu,qh=new Fu,Yh=new Fu,Yr=class extends Kn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new I){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,u;this.closed||o>0?l=s[(o-1)%r]:(vd.subVectors(s[0],s[1]).add(s[0]),l=vd);let d=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?u=s[(o+2)%r]:(yd.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=yd),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(d),f),y=Math.pow(d.distanceToSquared(h),f),m=Math.pow(h.distanceToSquared(u),f);y<1e-4&&(y=1),p<1e-4&&(p=y),m<1e-4&&(m=y),Xh.initNonuniformCatmullRom(l.x,d.x,h.x,u.x,p,y,m),qh.initNonuniformCatmullRom(l.y,d.y,h.y,u.y,p,y,m),Yh.initNonuniformCatmullRom(l.z,d.z,h.z,u.z,p,y,m)}else this.curveType==="catmullrom"&&(Xh.initCatmullRom(l.x,d.x,h.x,u.x,this.tension),qh.initCatmullRom(l.y,d.y,h.y,u.y,this.tension),Yh.initCatmullRom(l.z,d.z,h.z,u.z,this.tension));return n.set(Xh.calc(c),qh.calc(c),Yh.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new I().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Md(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,c=i*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*i+e}function sg(i,t){let e=1-i;return e*e*t}function rg(i,t){return 2*(1-i)*i*t}function ag(i,t){return i*i*t}function Ra(i,t,e,n){return sg(i,t)+rg(i,e)+ag(i,n)}function og(i,t){let e=1-i;return e*e*e*t}function cg(i,t){let e=1-i;return 3*e*e*i*t}function lg(i,t){return 3*(1-i)*i*i*t}function hg(i,t){return i*i*i*t}function Ca(i,t,e,n,s){return og(i,t)+cg(i,e)+lg(i,n)+hg(i,s)}var Za=class extends Kn{constructor(t=new dt,e=new dt,n=new dt,s=new dt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new dt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ca(t,s.x,r.x,a.x,o.x),Ca(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Bc=class extends Kn{constructor(t=new I,e=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new I){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ca(t,s.x,r.x,a.x,o.x),Ca(t,s.y,r.y,a.y,o.y),Ca(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ka=class extends Kn{constructor(t=new dt,e=new dt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new dt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new dt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zc=class extends Kn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ja=class extends Kn{constructor(t=new dt,e=new dt,n=new dt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new dt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ra(t,s.x,r.x,a.x),Ra(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ws=class extends Kn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ra(t,s.x,r.x,a.x),Ra(t,s.y,r.y,a.y),Ra(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},$a=class extends Kn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new dt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],u=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(Md(o,c.x,l.x,u.x,d.x),Md(o,c.y,l.y,u.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new dt().fromArray(s))}return this}},kc=Object.freeze({__proto__:null,ArcCurve:Fc,CatmullRomCurve3:Yr,CubicBezierCurve:Za,CubicBezierCurve3:Bc,EllipseCurve:qr,LineCurve:Ka,LineCurve3:zc,QuadraticBezierCurve:Ja,QuadraticBezierCurve3:Ws,SplineCurve:$a}),Hc=class extends Kn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new kc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){let u=c[l];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new kc[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},ja=class extends Hc{constructor(t){super(),this.type="Path",this.currentPoint=new dt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Ka(this.currentPoint.clone(),new dt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Ja(this.currentPoint.clone(),new dt(t,e),new dt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new Za(this.currentPoint.clone(),new dt(t,e),new dt(n,s),new dt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new $a(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,n,s,r,a,o,c),this}absellipse(t,e,n,s,r,a,o,c){let l=new qr(t,e,n,s,r,a,o,c);if(this.curves.length>0){let d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},tn=class extends ja{constructor(t){super(t),this.uuid=Di(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ja().fromJSON(s))}return this}};function ug(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=yp(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=gg(i,t,r,e)),i.length>80*e){o=i[0],c=i[1];let u=o,d=c;for(let h=e;h<s;h+=e){let f=i[h],p=i[h+1];f<o&&(o=f),p<c&&(c=p),f>u&&(u=f),p>d&&(d=p)}l=Math.max(u-o,d-c),l=l!==0?32767/l:0}return Qa(r,a,e,o,c,l,0),a}function yp(i,t,e,n,s){let r;if(s===Ag(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=bd(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=bd(a/n|0,i[a],i[a+1],r);return r&&Zr(r,r.next)&&(eo(r),r=r.next),r}function Xs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Zr(e,e.next)||$e(e.prev,e,e.next)===0)){if(eo(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Qa(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Mg(i,n,s,r);let o=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?dg(i,n,s,r):fg(i)){t.push(c.i,i.i,l.i),eo(i),i=l.next,o=l.next;continue}if(i=l,i===o){a?a===1?(i=pg(Xs(i),t),Qa(i,t,e,n,s,r,2)):a===2&&mg(i,t,e,n,s,r):Qa(Xs(i),t,e,n,s,r,1);break}}}function fg(i){let t=i.prev,e=i,n=i.next;if($e(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,c=e.y,l=n.y,u=Math.min(s,r,a),d=Math.min(o,c,l),h=Math.max(s,r,a),f=Math.max(o,c,l),p=n.next;for(;p!==t;){if(p.x>=u&&p.x<=h&&p.y>=d&&p.y<=f&&Ea(s,o,r,c,a,l,p.x,p.y)&&$e(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function dg(i,t,e,n){let s=i.prev,r=i,a=i.next;if($e(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,u=s.y,d=r.y,h=a.y,f=Math.min(o,c,l),p=Math.min(u,d,h),y=Math.max(o,c,l),m=Math.max(u,d,h),_=eu(f,p,t,e,n),x=eu(y,m,t,e,n),S=i.prevZ,M=i.nextZ;for(;S&&S.z>=_&&M&&M.z<=x;){if(S.x>=f&&S.x<=y&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&Ea(o,u,c,d,l,h,S.x,S.y)&&$e(S.prev,S,S.next)>=0||(S=S.prevZ,M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==a&&Ea(o,u,c,d,l,h,M.x,M.y)&&$e(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;S&&S.z>=_;){if(S.x>=f&&S.x<=y&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&Ea(o,u,c,d,l,h,S.x,S.y)&&$e(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;M&&M.z<=x;){if(M.x>=f&&M.x<=y&&M.y>=p&&M.y<=m&&M!==s&&M!==a&&Ea(o,u,c,d,l,h,M.x,M.y)&&$e(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function pg(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Zr(n,s)&&Mp(n,e,e.next,s)&&to(n,s)&&to(s,n)&&(t.push(n.i,e.i,s.i),eo(e),eo(e.next),e=i=s),e=e.next}while(e!==i);return Xs(e)}function mg(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Eg(a,o)){let c=bp(a,o);a=Xs(a,a.next),c=Xs(c,c.next),Qa(a,t,e,n,s,r,0),Qa(c,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function gg(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,c=r<a-1?t[r+1]*n:i.length,l=yp(i,o,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Sg(l))}s.sort(_g);for(let r=0;r<s.length;r++)e=xg(s[r],e);return e}function _g(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function xg(i,t){let e=yg(i,t);if(!e)return t;let n=bp(e,i);return Xs(n,n.next),Xs(e,e.next)}function yg(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Zr(i,e))return e;do{if(Zr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=n&&d>r&&(r=d,a=e.x<e.next.x?e:e.next,d===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,c=a.x,l=a.y,u=1/0;e=a;do{if(n>=e.x&&e.x>=c&&n!==e.x&&vp(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let d=Math.abs(s-e.y)/(n-e.x);to(e,i)&&(d<u||d===u&&(e.x>a.x||e.x===a.x&&vg(a,e)))&&(a=e,u=d)}e=e.next}while(e!==o);return a}function vg(i,t){return $e(i.prev,i,t.prev)<0&&$e(t.next,i,i.next)<0}function Mg(i,t,e,n){let s=i;do s.z===0&&(s.z=eu(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,bg(s)}function bg(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function eu(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Sg(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function vp(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Ea(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&vp(i,t,e,n,s,r,a,o)}function Eg(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Tg(i,t)&&(to(i,t)&&to(t,i)&&wg(i,t)&&($e(i.prev,i,t.prev)||$e(i,t.prev,t))||Zr(i,t)&&$e(i.prev,i,i.next)>0&&$e(t.prev,t,t.next)>0)}function $e(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Zr(i,t){return i.x===t.x&&i.y===t.y}function Mp(i,t,e,n){let s=gc($e(i,t,e)),r=gc($e(i,t,n)),a=gc($e(e,n,i)),o=gc($e(e,n,t));return!!(s!==r&&a!==o||s===0&&mc(i,e,t)||r===0&&mc(i,n,t)||a===0&&mc(e,i,n)||o===0&&mc(e,t,n))}function mc(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function gc(i){return i>0?1:i<0?-1:0}function Tg(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Mp(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function to(i,t){return $e(i.prev,i,i.next)<0?$e(i,t,i.next)>=0&&$e(i,i.prev,t)>=0:$e(i,t,i.prev)<0||$e(i,i.next,t)<0}function wg(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function bp(i,t){let e=nu(i.i,i.x,i.y),n=nu(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function bd(i,t,e,n){let s=nu(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function eo(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function nu(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ag(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var iu=class{static triangulate(t,e,n=2){return ug(t,e,n)}},Hs=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Sd(t),Ed(n,t);let a=t.length;e.forEach(Sd);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,Ed(n,e[c]);let o=iu.triangulate(n,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function Sd(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Ed(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Pi=class i extends Re{constructor(t=new tn([new dt(.5,.5),new dt(-.5,.5),new dt(-.5,-.5),new dt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,c=t.length;o<c;o++){let l=t[o];a(l)}this.setAttribute("position",new Zt(s,3)),this.setAttribute("uv",new Zt(r,2)),this.computeVertexNormals();function a(o){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,h=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,_=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:Rg,S,M=!1,w,A,v,T;if(_){S=_.getSpacedPoints(u),M=!0,h=!1;let ut=_.isCatmullRomCurve3?_.closed:!1;w=_.computeFrenetFrames(u,ut),A=new I,v=new I,T=new I}h||(m=0,f=0,p=0,y=0);let U=o.extractPoints(l),P=U.shape,N=U.holes;if(!Hs.isClockWise(P)){P=P.reverse();for(let ut=0,bt=N.length;ut<bt;ut++){let St=N[ut];Hs.isClockWise(St)&&(N[ut]=St.reverse())}}function B(ut){let St=10000000000000001e-36,Ot=ut[0];for(let Ct=1;Ct<=ut.length;Ct++){let se=Ct%ut.length,Xt=ut[se],de=Xt.x-Ot.x,Ee=Xt.y-Ot.y,Ce=de*de+Ee*Ee,V=Math.max(Math.abs(Xt.x),Math.abs(Xt.y),Math.abs(Ot.x),Math.abs(Ot.y)),Ke=St*V*V;if(Ce<=Ke){ut.splice(se,1),Ct--;continue}Ot=Xt}}B(P),N.forEach(B);let L=N.length,W=P;for(let ut=0;ut<L;ut++){let bt=N[ut];P=P.concat(bt)}function k(ut,bt,St){return bt||ie("ExtrudeGeometry: vec does not exist"),ut.clone().addScaledVector(bt,St)}let G=P.length;function K(ut,bt,St){let Ot,Ct,se,Xt=ut.x-bt.x,de=ut.y-bt.y,Ee=St.x-ut.x,Ce=St.y-ut.y,V=Xt*Xt+de*de,Ke=Xt*Ce-de*Ee;if(Math.abs(Ke)>Number.EPSILON){let ue=Math.sqrt(V),Pe=Math.sqrt(Ee*Ee+Ce*Ce),Et=bt.x-de/ue,qe=bt.y+Xt/ue,jt=St.x-Ce/Pe,ne=St.y+Ee/Pe,D=((jt-Et)*Ce-(ne-qe)*Ee)/(Xt*Ce-de*Ee);Ot=Et+Xt*D-ut.x,Ct=qe+de*D-ut.y;let E=Ot*Ot+Ct*Ct;if(E<=2)return new dt(Ot,Ct);se=Math.sqrt(E/2)}else{let ue=!1;Xt>Number.EPSILON?Ee>Number.EPSILON&&(ue=!0):Xt<-Number.EPSILON?Ee<-Number.EPSILON&&(ue=!0):Math.sign(de)===Math.sign(Ce)&&(ue=!0),ue?(Ot=-de,Ct=Xt,se=Math.sqrt(V)):(Ot=Xt,Ct=de,se=Math.sqrt(V/2))}return new dt(Ot/se,Ct/se)}let X=[];for(let ut=0,bt=W.length,St=bt-1,Ot=ut+1;ut<bt;ut++,St++,Ot++)St===bt&&(St=0),Ot===bt&&(Ot=0),X[ut]=K(W[ut],W[St],W[Ot]);let nt=[],ot,Nt=X.concat();for(let ut=0,bt=L;ut<bt;ut++){let St=N[ut];ot=[];for(let Ot=0,Ct=St.length,se=Ct-1,Xt=Ot+1;Ot<Ct;Ot++,se++,Xt++)se===Ct&&(se=0),Xt===Ct&&(Xt=0),ot[Ot]=K(St[Ot],St[se],St[Xt]);nt.push(ot),Nt=Nt.concat(ot)}let Ft;if(m===0)Ft=Hs.triangulateShape(W,N);else{let ut=[],bt=[];for(let St=0;St<m;St++){let Ot=St/m,Ct=f*Math.cos(Ot*Math.PI/2),se=p*Math.sin(Ot*Math.PI/2)+y;for(let Xt=0,de=W.length;Xt<de;Xt++){let Ee=k(W[Xt],X[Xt],se);Kt(Ee.x,Ee.y,-Ct),Ot===0&&ut.push(Ee)}for(let Xt=0,de=L;Xt<de;Xt++){let Ee=N[Xt];ot=nt[Xt];let Ce=[];for(let V=0,Ke=Ee.length;V<Ke;V++){let ue=k(Ee[V],ot[V],se);Kt(ue.x,ue.y,-Ct),Ot===0&&Ce.push(ue)}Ot===0&&bt.push(Ce)}}Ft=Hs.triangulateShape(ut,bt)}let q=Ft.length,Mt=p+y;for(let ut=0;ut<G;ut++){let bt=h?k(P[ut],Nt[ut],Mt):P[ut];M?(v.copy(w.normals[0]).multiplyScalar(bt.x),A.copy(w.binormals[0]).multiplyScalar(bt.y),T.copy(S[0]).add(v).add(A),Kt(T.x,T.y,T.z)):Kt(bt.x,bt.y,0)}for(let ut=1;ut<=u;ut++)for(let bt=0;bt<G;bt++){let St=h?k(P[bt],Nt[bt],Mt):P[bt];M?(v.copy(w.normals[ut]).multiplyScalar(St.x),A.copy(w.binormals[ut]).multiplyScalar(St.y),T.copy(S[ut]).add(v).add(A),Kt(T.x,T.y,T.z)):Kt(St.x,St.y,d/u*ut)}for(let ut=m-1;ut>=0;ut--){let bt=ut/m,St=f*Math.cos(bt*Math.PI/2),Ot=p*Math.sin(bt*Math.PI/2)+y;for(let Ct=0,se=W.length;Ct<se;Ct++){let Xt=k(W[Ct],X[Ct],Ot);Kt(Xt.x,Xt.y,d+St)}for(let Ct=0,se=N.length;Ct<se;Ct++){let Xt=N[Ct];ot=nt[Ct];for(let de=0,Ee=Xt.length;de<Ee;de++){let Ce=k(Xt[de],ot[de],Ot);M?Kt(Ce.x,Ce.y+S[u-1].y,S[u-1].x+St):Kt(Ce.x,Ce.y,d+St)}}}Bt(),Gt();function Bt(){let ut=s.length/3;if(h){let bt=0,St=G*bt;for(let Ot=0;Ot<q;Ot++){let Ct=Ft[Ot];Ue(Ct[2]+St,Ct[1]+St,Ct[0]+St)}bt=u+m*2,St=G*bt;for(let Ot=0;Ot<q;Ot++){let Ct=Ft[Ot];Ue(Ct[0]+St,Ct[1]+St,Ct[2]+St)}}else{for(let bt=0;bt<q;bt++){let St=Ft[bt];Ue(St[2],St[1],St[0])}for(let bt=0;bt<q;bt++){let St=Ft[bt];Ue(St[0]+G*u,St[1]+G*u,St[2]+G*u)}}n.addGroup(ut,s.length/3-ut,0)}function Gt(){let ut=s.length/3,bt=0;It(W,bt),bt+=W.length;for(let St=0,Ot=N.length;St<Ot;St++){let Ct=N[St];It(Ct,bt),bt+=Ct.length}n.addGroup(ut,s.length/3-ut,1)}function It(ut,bt){let St=ut.length;for(;--St>=0;){let Ot=St,Ct=St-1;Ct<0&&(Ct=ut.length-1);for(let se=0,Xt=u+m*2;se<Xt;se++){let de=G*se,Ee=G*(se+1),Ce=bt+Ot+de,V=bt+Ct+de,Ke=bt+Ct+Ee,ue=bt+Ot+Ee;Jt(Ce,V,Ke,ue)}}}function Kt(ut,bt,St){c.push(ut),c.push(bt),c.push(St)}function Ue(ut,bt,St){pe(ut),pe(bt),pe(St);let Ot=s.length/3,Ct=x.generateTopUV(n,s,Ot-3,Ot-2,Ot-1);Me(Ct[0]),Me(Ct[1]),Me(Ct[2])}function Jt(ut,bt,St,Ot){pe(ut),pe(bt),pe(Ot),pe(bt),pe(St),pe(Ot);let Ct=s.length/3,se=x.generateSideWallUV(n,s,Ct-6,Ct-3,Ct-2,Ct-1);Me(se[0]),Me(se[1]),Me(se[3]),Me(se[1]),Me(se[2]),Me(se[3])}function pe(ut){s.push(c[ut*3+0]),s.push(c[ut*3+1]),s.push(c[ut*3+2])}function Me(ut){r.push(ut.x),r.push(ut.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Cg(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new kc[s.type]().fromJSON(s)),new i(n,t.options)}},Rg={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],c=t[n*3+1],l=t[s*3],u=t[s*3+1];return[new dt(r,a),new dt(o,c),new dt(l,u)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[n*3],u=t[n*3+1],d=t[n*3+2],h=t[s*3],f=t[s*3+1],p=t[s*3+2],y=t[r*3],m=t[r*3+1],_=t[r*3+2];return Math.abs(o-u)<Math.abs(a-l)?[new dt(a,1-c),new dt(l,1-d),new dt(h,1-p),new dt(y,1-_)]:[new dt(o,1-c),new dt(u,1-d),new dt(f,1-p),new dt(m,1-_)]}};function Cg(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var no=class i extends Oc{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},io=class i extends Re{constructor(t=[new dt(0,-.5),new dt(.5,0),new dt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=ge(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],u=1/e,d=new I,h=new dt,f=new I,p=new I,y=new I,m=0,_=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:m=t[x+1].x-t[x].x,_=t[x+1].y-t[x].y,f.x=_*1,f.y=-m,f.z=_*0,y.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:y.normalize(),c.push(y.x,y.y,y.z);break;default:m=t[x+1].x-t[x].x,_=t[x+1].y-t[x].y,f.x=_*1,f.y=-m,f.z=_*0,p.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),c.push(f.x,f.y,f.z),y.copy(p)}for(let x=0;x<=e;x++){let S=n+x*u*s,M=Math.sin(S),w=Math.cos(S);for(let A=0;A<=t.length-1;A++){d.x=t[A].x*M,d.y=t[A].y,d.z=t[A].x*w,a.push(d.x,d.y,d.z),h.x=x/e,h.y=A/(t.length-1),o.push(h.x,h.y);let v=c[3*A+0]*M,T=c[3*A+1],U=c[3*A+0]*w;l.push(v,T,U)}}for(let x=0;x<e;x++)for(let S=0;S<t.length-1;S++){let M=S+x*t.length,w=M,A=M+t.length,v=M+t.length+1,T=M+1;r.push(w,A,T),r.push(v,T,A)}this.setIndex(r),this.setAttribute("position",new Zt(a,3)),this.setAttribute("uv",new Zt(o,2)),this.setAttribute("normal",new Zt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var oi=class i extends Re{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,d=t/o,h=e/c,f=[],p=[],y=[],m=[];for(let _=0;_<u;_++){let x=_*h-a;for(let S=0;S<l;S++){let M=S*d-r;p.push(M,-x,0),y.push(0,0,1),m.push(S/o),m.push(1-_/c)}}for(let _=0;_<c;_++)for(let x=0;x<o;x++){let S=x+l*_,M=x+l*(_+1),w=x+1+l*(_+1),A=x+1+l*_;f.push(S,M,A),f.push(M,w,A)}this.setIndex(f),this.setAttribute("position",new Zt(p,3)),this.setAttribute("normal",new Zt(y,3)),this.setAttribute("uv",new Zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},qs=class i extends Re{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],l=[],u=[],d=t,h=(e-t)/s,f=new I,p=new dt;for(let y=0;y<=s;y++){for(let m=0;m<=n;m++){let _=r+m/n*a;f.x=d*Math.cos(_),f.y=d*Math.sin(_),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,u.push(p.x,p.y)}d+=h}for(let y=0;y<s;y++){let m=y*(n+1);for(let _=0;_<n;_++){let x=_+m,S=x,M=x+n+1,w=x+n+2,A=x+1;o.push(S,M,A),o.push(M,w,A)}}this.setIndex(o),this.setAttribute("position",new Zt(c,3)),this.setAttribute("normal",new Zt(l,3)),this.setAttribute("uv",new Zt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Jn=class i extends Re{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,u=[],d=new I,h=new I,f=[],p=[],y=[],m=[];for(let _=0;_<=n;_++){let x=[],S=_/n,M=a+S*o,w=t*Math.cos(M),A=Math.sqrt(t*t-w*w),v=0;_===0&&a===0?v=.5/e:_===n&&c===Math.PI&&(v=-.5/e);for(let T=0;T<=e;T++){let U=T/e,P=s+U*r;d.x=-A*Math.cos(P),d.y=w,d.z=A*Math.sin(P),p.push(d.x,d.y,d.z),h.copy(d).normalize(),y.push(h.x,h.y,h.z),m.push(U+v,1-S),x.push(l++)}u.push(x)}for(let _=0;_<n;_++)for(let x=0;x<e;x++){let S=u[_][x+1],M=u[_][x],w=u[_+1][x],A=u[_+1][x+1];(_!==0||a>0)&&f.push(S,M,A),(_!==n-1||c<Math.PI)&&f.push(M,w,A)}this.setIndex(f),this.setAttribute("position",new Zt(p,3)),this.setAttribute("normal",new Zt(y,3)),this.setAttribute("uv",new Zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var so=class i extends Re{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],u=[],d=[],h=new I,f=new I,p=new I;for(let y=0;y<=n;y++){let m=a+y/n*o;for(let _=0;_<=s;_++){let x=_/s*r;f.x=(t+e*Math.cos(m))*Math.cos(x),f.y=(t+e*Math.cos(m))*Math.sin(x),f.z=e*Math.sin(m),l.push(f.x,f.y,f.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),p.subVectors(f,h).normalize(),u.push(p.x,p.y,p.z),d.push(_/s),d.push(y/n)}}for(let y=1;y<=n;y++)for(let m=1;m<=s;m++){let _=(s+1)*y+m-1,x=(s+1)*(y-1)+m-1,S=(s+1)*(y-1)+m,M=(s+1)*y+m;c.push(_,x,M),c.push(x,S,M)}this.setIndex(c),this.setAttribute("position",new Zt(l,3)),this.setAttribute("normal",new Zt(u,3)),this.setAttribute("uv",new Zt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var ro=class i extends Re{constructor(t=new Ws(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,c=new I,l=new dt,u=new I,d=[],h=[],f=[],p=[];y(),this.setIndex(p),this.setAttribute("position",new Zt(d,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(f,2));function y(){for(let S=0;S<e;S++)m(S);m(r===!1?e:0),x(),_()}function m(S){u=t.getPointAt(S/e,u);let M=a.normals[S],w=a.binormals[S];for(let A=0;A<=s;A++){let v=A/s*Math.PI*2,T=Math.sin(v),U=-Math.cos(v);c.x=U*M.x+T*w.x,c.y=U*M.y+T*w.y,c.z=U*M.z+T*w.z,c.normalize(),h.push(c.x,c.y,c.z),o.x=u.x+n*c.x,o.y=u.y+n*c.y,o.z=u.z+n*c.z,d.push(o.x,o.y,o.z)}}function _(){for(let S=1;S<=e;S++)for(let M=1;M<=s;M++){let w=(s+1)*(S-1)+(M-1),A=(s+1)*S+(M-1),v=(s+1)*S+M,T=(s+1)*(S-1)+M;p.push(w,A,T),p.push(A,v,T)}}function x(){for(let S=0;S<=e;S++)for(let M=0;M<=s;M++)l.x=S/e,l.y=M/s,f.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new kc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function nr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Td(s))s.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Td(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function In(i){let t={};for(let e=0;e<i.length;e++){let n=nr(i[e]);for(let s in n)t[s]=n[s]}return t}function Td(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pg(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Bu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ae.workingColorSpace}var Sp={clone:nr,merge:In},Ig=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Dg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,xn=class extends yi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ig,this.fragmentShader=Dg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=nr(t.uniforms),this.uniformsGroups=Pg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Lt().setHex(s.value);break;case"v2":this.uniforms[n].value=new dt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new I().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Le().fromArray(s.value);break;case"m3":this.uniforms[n].value=new re().fromArray(s.value);break;case"m4":this.uniforms[n].value=new qt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Gc=class extends xn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ms=class extends yi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Ys=class extends yi{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=il,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Vc=class extends yi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=rp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Wc=class extends yi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Dr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function _c(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var bs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Xc=class extends bs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$h,endingEnd:$h}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case jh:r=t,o=2*e-n;break;case Qh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case jh:a=t,c=2*n-e;break;case Qh:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,p=(n-e)/(s-e),y=p*p,m=y*p,_=-h*m+2*h*y-h*p,x=(1+h)*m+(-1.5-2*h)*y+(-.5+h)*p+1,S=(-1-f)*m+(1.5+f)*y+.5*p,M=f*m-f*y;for(let w=0;w!==o;++w)r[w]=_*a[u+w]+x*a[l+w]+S*a[c+w]+M*a[d+w];return r}},qc=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=(n-e)/(s-e),d=1-u;for(let h=0;h!==o;++h)r[h]=a[l+h]*d+a[c+h]*u;return r}},Yc=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Zc=class extends bs{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this.inTangents,d=this.outTangents;if(!u||!d){let p=(n-e)/(s-e),y=1-p;for(let m=0;m!==o;++m)r[m]=a[l+m]*y+a[c+m]*p;return r}let h=o*2,f=t-1;for(let p=0;p!==o;++p){let y=a[l+p],m=a[c+p],_=f*h+p*2,x=d[_],S=d[_+1],M=t*h+p*2,w=u[M],A=u[M+1],v=Ng(n,e,x,w,s);r[p]=Ep(v,y,S,A,m)}return r}};function Ep(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Lg(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Ng(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=Ep(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Lg(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var $n=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Dr(e,this.TimeBufferType),this.values=Dr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Dr(t.times,Array),values:Dr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),_c(t.settings)&&(n.settings={inTangents:Dr(t.settings.inTangents,Array),outTangents:Dr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Yc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new qc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Xc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Zc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Pa:e=this.InterpolantFactoryMethodDiscrete;break;case Pc:e=this.InterpolantFactoryMethodLinear;break;case vc:e=this.InterpolantFactoryMethodSmooth;break;case Jh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Qt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pa;case this.InterpolantFactoryMethodLinear:return Pc;case this.InterpolantFactoryMethodSmooth:return vc;case this.InterpolantFactoryMethodBezier:return Jh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;_c(this.settings)&&(wd(this.settings.inTangents,t),wd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;_c(this.settings)&&(Ad(this.settings.inTangents,t),Ad(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ie("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ie("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){ie("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){ie("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&x0(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){ie("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===vc,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],u=t[o+1];if(l!==u&&(o!==1||l!==t[0]))if(s)c=!0;else{let d=o*n,h=d-n,f=d+n;for(let p=0;p!==n;++p){let y=e[d+p];if(y!==e[h+p]||y!==e[f+p]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let d=o*n,h=a*n;for(let f=0;f!==n;++f)e[h+f]=e[d+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,_c(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function wd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Ad(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}$n.prototype.ValueTypeName="";$n.prototype.TimeBufferType=Float32Array;$n.prototype.ValueBufferType=Float32Array;$n.prototype.DefaultInterpolation=Pc;var Ss=class extends $n{constructor(t,e,n){super(t,e,n)}};Ss.prototype.ValueTypeName="bool";Ss.prototype.ValueBufferType=Array;Ss.prototype.DefaultInterpolation=Pa;Ss.prototype.InterpolantFactoryMethodLinear=void 0;Ss.prototype.InterpolantFactoryMethodSmooth=void 0;var Kc=class extends $n{constructor(t,e,n,s){super(t,e,n,s)}};Kc.prototype.ValueTypeName="color";var Jc=class extends $n{constructor(t,e,n,s){super(t,e,n,s)}};Jc.prototype.ValueTypeName="number";var $c=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let u=l+o;l!==u;l+=4)Qe.slerpFlat(r,0,a,l-o,a,l,c);return r}},ao=class extends $n{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new $c(this.times,this.values,this.getValueSize(),t)}};ao.prototype.ValueTypeName="quaternion";ao.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends $n{constructor(t,e,n){super(t,e,n)}};Es.prototype.ValueTypeName="string";Es.prototype.ValueBufferType=Array;Es.prototype.DefaultInterpolation=Pa;Es.prototype.InterpolantFactoryMethodLinear=void 0;Es.prototype.InterpolantFactoryMethodSmooth=void 0;var jc=class extends $n{constructor(t,e,n,s){super(t,e,n,s)}};jc.prototype.ValueTypeName="vector";var Qc=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,d){return l.push(u,d),this},this.removeHandler=function(u){let d=l.indexOf(u);return d!==-1&&l.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=l.length;d<h;d+=2){let f=l[d],p=l[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Tp=new Qc,tl=class{constructor(t){this.manager=t!==void 0?t:Tp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};tl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Kr=class extends sn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Lt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Zs=class extends Kr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Lt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Zh=new qt,Rd=new I,Cd=new I,oo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new dt(512,512),this.mapType=Hn,this.map=null,this.mapPass=null,this.matrix=new qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ri,this._frameExtents=new dt(1,1),this._viewportCount=1,this._viewports=[new Le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Rd.setFromMatrixPosition(t.matrixWorld),e.position.copy(Rd),Cd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Cd),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Zh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Zh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Br||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(Zh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},xc=new I,yc=new Qe,wi=new I,co=class extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qt,this.projectionMatrix=new qt,this.projectionMatrixInverse=new qt,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(xc,yc,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xc,yc,wi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(xc,yc,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xc,yc,wi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},_s=new I,Pd=new dt,Id=new dt,gn=class extends co{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=kr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(wa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return kr*2*Math.atan(Math.tan(wa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){_s.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(_s.x,_s.y).multiplyScalar(-t/_s.z),_s.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_s.x,_s.y).multiplyScalar(-t/_s.z)}getViewSize(t,e){return this.getViewBounds(t,Pd,Id),e.subVectors(Id,Pd)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(wa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var su=class extends oo{constructor(){super(new gn(90,1,.5,500)),this.isPointLightShadow=!0}},lo=class extends Kr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new su}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},ho=class extends co{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ru=class extends oo{constructor(){super(new ho(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ts=class extends Kr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.shadow=new ru}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Lr=-90,Nr=1,Jr=class extends sn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new gn(Lr,Nr,t,e);s.layers=this.layers,this.add(s);let r=new gn(Lr,Nr,t,e);r.layers=this.layers,this.add(r);let a=new gn(Lr,Nr,t,e);a.layers=this.layers,this.add(a);let o=new gn(Lr,Nr,t,e);o.layers=this.layers,this.add(o);let c=new gn(Lr,Nr,t,e);c.layers=this.layers,this.add(c);let l=new gn(Lr,Nr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===ri)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Br)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,d=t.getRenderTarget(),h=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(d,h,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},el=class extends gn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var zu="\\[\\]\\.:\\/",Ug=new RegExp("["+zu+"]","g"),ku="[^"+zu+"]",Og="[^"+zu.replace("\\.","")+"]",Fg=/((?:WC+[\/:])*)/.source.replace("WC",ku),Bg=/(WCOD+)?/.source.replace("WCOD",Og),zg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ku),kg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ku),Hg=new RegExp("^"+Fg+Bg+zg+kg+"$"),Gg=["material","materials","bones","map"],au=class{constructor(t,e,n){let s=n||Xe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Xe=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ug,"")}static parseTrackName(t){let e=Hg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Gg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ie("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ie("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ie("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){ie("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){ie("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;ie("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Xe.Composite=au;Xe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Xe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Xe.prototype.GetterByBindingType=[Xe.prototype._getValue_direct,Xe.prototype._getValue_array,Xe.prototype._getValue_arrayElement,Xe.prototype._getValue_toArray];Xe.prototype.SetterByBindingTypeAndVersioning=[[Xe.prototype._setValue_direct,Xe.prototype._setValue_direct_setNeedsUpdate,Xe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_array,Xe.prototype._setValue_array_setNeedsUpdate,Xe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_arrayElement,Xe.prototype._setValue_arrayElement_setNeedsUpdate,Xe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_fromArray,Xe.prototype._setValue_fromArray_setNeedsUpdate,Xe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var vM=new Float32Array(1);var Dd=new qt,Ks=class{constructor(t,e,n=0,s=1/0){this.ray=new es(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Gr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ie("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Dd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Dd),this}intersectObject(t,e=!0,n=[]){return ou(t,this,n,e),n.sort(Ld),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)ou(t[s],this,n,e);return n.sort(Ld),n}};function Ld(i,t){return i.distance-t.distance}function ou(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)ou(r[a],t,e,!0)}}var $r=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=ge(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ge(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var qu=class qu{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};qu.prototype.isMatrix2=!0;var cu=qu;var uo=class extends _i{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function Hu(i,t,e,n){let s=Vg(n);switch(e){case Tu:return i*t;case ea:return i*t/s.components*s.byteLength;case hl:return i*t/s.components*s.byteLength;case Rs:return i*t*2/s.components*s.byteLength;case ul:return i*t*2/s.components*s.byteLength;case wu:return i*t*3/s.components*s.byteLength;case li:return i*t*4/s.components*s.byteLength;case fl:return i*t*4/s.components*s.byteLength;case po:case mo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case go:case _o:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pl:case gl:return Math.max(i,16)*Math.max(t,8)/4;case dl:case ml:return Math.max(i,8)*Math.max(t,8)/2;case _l:case xl:case vl:case Ml:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case yl:case xo:case bl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Sl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case El:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Tl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case wl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Al:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Rl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Cl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Pl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Il:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Nl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ul:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ol:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Fl:case Bl:case zl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case kl:case Hl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case yo:case Gl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Vg(i){switch(i){case Hn:case Mu:return{byteLength:1,components:1};case ta:case bu:case ti:return{byteLength:2,components:1};case cl:case ll:return{byteLength:2,components:4};case bi:case ol:case Qn:return{byteLength:4,components:1};case Su:case Eu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Yp(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Xg(i){let t=new WeakMap;function e(o,c){let l=o.array,u=o.usage,d=l.byteLength,h=i.createBuffer();i.bindBuffer(c,h),i.bufferData(c,l,u),o.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,c,l){let u=c.array,d=c.updateRanges;if(i.bindBuffer(l,o),d.length===0)i.bufferSubData(l,0,u);else{d.sort((f,p)=>f.start-p.start);let h=0;for(let f=1;f<d.length;f++){let p=d[h],y=d[f];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++h,d[h]=y)}d.length=h+1;for(let f=0,p=d.length;f<p;f++){let y=d[f];i.bufferSubData(l,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var qg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Zg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Kg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,$g=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Qg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,t_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,e_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,n_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,i_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,s_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,r_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,a_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,o_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,c_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,l_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,h_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,u_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,f_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,d_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,p_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,m_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,g_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,__=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,x_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,y_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,v_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,M_="gl_FragColor = linearToOutputTexel( gl_FragColor );",b_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,S_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,E_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,T_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,w_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,A_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,R_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,C_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,P_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,I_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,D_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,L_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,N_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,U_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,O_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,F_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,B_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,z_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,k_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,H_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,G_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,V_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,W_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,X_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,q_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Y_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Z_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,K_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,J_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,j_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Q_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,tx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,ex=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ix=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,rx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ax=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ox=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,hx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ux=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,px=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,mx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,gx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,_x=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Mx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Sx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ex=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ax=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Rx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Cx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Px=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ix=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Lx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ux=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ox=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Fx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Bx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,kx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Hx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Gx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Vx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Wx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Xx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,qx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$x=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,jx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Qx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,t1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,e1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,n1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,i1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,s1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,r1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,a1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,h1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,f1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,d1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,p1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,g1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,x1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,v1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,M1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,S1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,E1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Se={alphahash_fragment:qg,alphahash_pars_fragment:Yg,alphamap_fragment:Zg,alphamap_pars_fragment:Kg,alphatest_fragment:Jg,alphatest_pars_fragment:$g,aomap_fragment:jg,aomap_pars_fragment:Qg,batching_pars_vertex:t_,batching_vertex:e_,begin_vertex:n_,beginnormal_vertex:i_,bsdfs:s_,iridescence_fragment:r_,bumpmap_pars_fragment:a_,clipping_planes_fragment:o_,clipping_planes_pars_fragment:c_,clipping_planes_pars_vertex:l_,clipping_planes_vertex:h_,color_fragment:u_,color_pars_fragment:f_,color_pars_vertex:d_,color_vertex:p_,common:m_,defaultnormal_vertex:g_,displacementmap_pars_vertex:__,displacementmap_vertex:x_,emissivemap_fragment:y_,emissivemap_pars_fragment:v_,colorspace_fragment:M_,colorspace_pars_fragment:b_,envmap_fragment:S_,envmap_common_pars_fragment:E_,envmap_pars_fragment:T_,envmap_pars_vertex:w_,envmap_physical_pars_fragment:F_,envmap_vertex:A_,fog_vertex:R_,fog_pars_vertex:C_,fog_fragment:P_,fog_pars_fragment:I_,gradientmap_pars_fragment:D_,lightmap_pars_fragment:L_,lights_lambert_fragment:N_,lights_lambert_pars_fragment:U_,lights_pars_begin:O_,lights_toon_fragment:B_,lights_toon_pars_fragment:z_,lights_phong_fragment:k_,lights_phong_pars_fragment:H_,lights_physical_fragment:G_,lights_physical_pars_fragment:V_,lights_fragment_begin:W_,lights_fragment_maps:X_,lights_fragment_end:q_,lightprobes_pars_fragment:Y_,logdepthbuf_fragment:Z_,logdepthbuf_pars_fragment:K_,logdepthbuf_pars_vertex:J_,logdepthbuf_vertex:$_,map_fragment:j_,map_pars_fragment:Q_,map_particle_fragment:tx,map_particle_pars_fragment:ex,metalnessmap_fragment:nx,metalnessmap_pars_fragment:ix,morphinstance_vertex:sx,morphcolor_vertex:rx,morphnormal_vertex:ax,morphtarget_pars_vertex:ox,morphtarget_vertex:cx,normal_fragment_begin:lx,normal_fragment_maps:hx,normal_pars_fragment:ux,normal_pars_vertex:fx,normal_vertex:dx,normalmap_pars_fragment:px,clearcoat_normal_fragment_begin:mx,clearcoat_normal_fragment_maps:gx,clearcoat_pars_fragment:_x,iridescence_pars_fragment:xx,opaque_fragment:yx,packing:vx,premultiplied_alpha_fragment:Mx,project_vertex:bx,dithering_fragment:Sx,dithering_pars_fragment:Ex,roughnessmap_fragment:Tx,roughnessmap_pars_fragment:wx,shadowmap_pars_fragment:Ax,shadowmap_pars_vertex:Rx,shadowmap_vertex:Cx,shadowmask_pars_fragment:Px,skinbase_vertex:Ix,skinning_pars_vertex:Dx,skinning_vertex:Lx,skinnormal_vertex:Nx,specularmap_fragment:Ux,specularmap_pars_fragment:Ox,tonemapping_fragment:Fx,tonemapping_pars_fragment:Bx,transmission_fragment:zx,transmission_pars_fragment:kx,uv_pars_fragment:Hx,uv_pars_vertex:Gx,uv_vertex:Vx,worldpos_vertex:Wx,background_vert:Xx,background_frag:qx,backgroundCube_vert:Yx,backgroundCube_frag:Zx,cube_vert:Kx,cube_frag:Jx,depth_vert:$x,depth_frag:jx,distance_vert:Qx,distance_frag:t1,equirect_vert:e1,equirect_frag:n1,linedashed_vert:i1,linedashed_frag:s1,meshbasic_vert:r1,meshbasic_frag:a1,meshlambert_vert:o1,meshlambert_frag:c1,meshmatcap_vert:l1,meshmatcap_frag:h1,meshnormal_vert:u1,meshnormal_frag:f1,meshphong_vert:d1,meshphong_frag:p1,meshphysical_vert:m1,meshphysical_frag:g1,meshtoon_vert:_1,meshtoon_frag:x1,points_vert:y1,points_frag:v1,shadow_vert:M1,shadow_frag:b1,sprite_vert:S1,sprite_frag:E1},Ut={common:{diffuse:{value:new Lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new re}},envmap:{envMap:{value:null},envMapRotation:{value:new re},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new re}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new re}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new re},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new re},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new re},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new re}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new re}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new re}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0},uvTransform:{value:new re}},sprite:{diffuse:{value:new Lt(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}}},Ni={basic:{uniforms:In([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.fog]),vertexShader:Se.meshbasic_vert,fragmentShader:Se.meshbasic_frag},lambert:{uniforms:In([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,Ut.lights,{emissive:{value:new Lt(0)},envMapIntensity:{value:1}}]),vertexShader:Se.meshlambert_vert,fragmentShader:Se.meshlambert_frag},phong:{uniforms:In([Ut.common,Ut.specularmap,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,Ut.lights,{emissive:{value:new Lt(0)},specular:{value:new Lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Se.meshphong_vert,fragmentShader:Se.meshphong_frag},standard:{uniforms:In([Ut.common,Ut.envmap,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.roughnessmap,Ut.metalnessmap,Ut.fog,Ut.lights,{emissive:{value:new Lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag},toon:{uniforms:In([Ut.common,Ut.aomap,Ut.lightmap,Ut.emissivemap,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.gradientmap,Ut.fog,Ut.lights,{emissive:{value:new Lt(0)}}]),vertexShader:Se.meshtoon_vert,fragmentShader:Se.meshtoon_frag},matcap:{uniforms:In([Ut.common,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,Ut.fog,{matcap:{value:null}}]),vertexShader:Se.meshmatcap_vert,fragmentShader:Se.meshmatcap_frag},points:{uniforms:In([Ut.points,Ut.fog]),vertexShader:Se.points_vert,fragmentShader:Se.points_frag},dashed:{uniforms:In([Ut.common,Ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Se.linedashed_vert,fragmentShader:Se.linedashed_frag},depth:{uniforms:In([Ut.common,Ut.displacementmap]),vertexShader:Se.depth_vert,fragmentShader:Se.depth_frag},normal:{uniforms:In([Ut.common,Ut.bumpmap,Ut.normalmap,Ut.displacementmap,{opacity:{value:1}}]),vertexShader:Se.meshnormal_vert,fragmentShader:Se.meshnormal_frag},sprite:{uniforms:In([Ut.sprite,Ut.fog]),vertexShader:Se.sprite_vert,fragmentShader:Se.sprite_frag},background:{uniforms:{uvTransform:{value:new re},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Se.background_vert,fragmentShader:Se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new re}},vertexShader:Se.backgroundCube_vert,fragmentShader:Se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Se.cube_vert,fragmentShader:Se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Se.equirect_vert,fragmentShader:Se.equirect_frag},distance:{uniforms:In([Ut.common,Ut.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Se.distance_vert,fragmentShader:Se.distance_frag},shadow:{uniforms:In([Ut.lights,Ut.fog,{color:{value:new Lt(0)},opacity:{value:1}}]),vertexShader:Se.shadow_vert,fragmentShader:Se.shadow_frag}};Ni.physical={uniforms:In([Ni.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new re},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new re},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new re},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new re},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new re},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new re},sheen:{value:0},sheenColor:{value:new Lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new re},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new re},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new re},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new re},attenuationDistance:{value:0},attenuationColor:{value:new Lt(0)},specularColor:{value:new Lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new re},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new re},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new re}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag};var Wl={r:0,b:0,g:0},T1=new qt,Zp=new re;Zp.set(-1,0,0,0,1,0,0,0,1);function w1(i,t,e,n,s,r){let a=new Lt(0),o=s===!0?0:1,c,l,u=null,d=0,h=null;function f(x){let S=x.isScene===!0?x.background:null;if(S&&S.isTexture){let M=x.backgroundBlurriness>0;S=t.get(S,M)}return S}function p(x){let S=!1,M=f(x);M===null?m(a,o):M&&M.isColor&&(m(M,1),S=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(x,S){let M=f(S);M&&M.isCubeTexture?(l===void 0&&(l=new ye(new zn(1,1,1),new xn({name:"BackgroundCubeMaterial",uniforms:nr(Ni.backgroundCube.uniforms),vertexShader:Ni.backgroundCube.vertexShader,fragmentShader:Ni.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(w,A,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(T1.makeRotationFromEuler(S.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Zp),l.material.toneMapped=Ae.getTransfer(M.colorSpace)!==Be,(u!==M||d!==M.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=M,d=M.version,h=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new ye(new oi(2,2),new xn({name:"BackgroundMaterial",uniforms:nr(Ni.background.uniforms),vertexShader:Ni.background.vertexShader,fragmentShader:Ni.background.fragmentShader,side:ws,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=Ae.getTransfer(M.colorSpace)!==Be,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||d!==M.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=M,d=M.version,h=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function m(x,S){x.getRGB(Wl,Bu(i)),e.buffers.color.setClear(Wl.r,Wl.g,Wl.b,S,r)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,S=1){a.set(x),o=S,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(x){o=x,m(a,o)},render:p,addToRenderList:y,dispose:_}}function A1(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,a=!1;function o(N,F,B,L,W){let k=!1,G=d(N,L,B,F);r!==G&&(r=G,l(r.object)),k=f(N,L,B,W),k&&p(N,L,B,W),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,M(N,F,B,L),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function c(){return i.createVertexArray()}function l(N){return i.bindVertexArray(N)}function u(N){return i.deleteVertexArray(N)}function d(N,F,B,L){let W=L.wireframe===!0,k=n[F.id];k===void 0&&(k={},n[F.id]=k);let G=N.isInstancedMesh===!0?N.id:0,K=k[G];K===void 0&&(K={},k[G]=K);let X=K[B.id];X===void 0&&(X={},K[B.id]=X);let nt=X[W];return nt===void 0&&(nt=h(c()),X[W]=nt),nt}function h(N){let F=[],B=[],L=[];for(let W=0;W<e;W++)F[W]=0,B[W]=0,L[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:B,attributeDivisors:L,object:N,attributes:{},index:null}}function f(N,F,B,L){let W=r.attributes,k=F.attributes,G=0,K=B.getAttributes();for(let X in K)if(K[X].location>=0){let ot=W[X],Nt=k[X];if(Nt===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(Nt=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(Nt=N.instanceColor)),ot===void 0||ot.attribute!==Nt||Nt&&ot.data!==Nt.data)return!0;G++}return r.attributesNum!==G||r.index!==L}function p(N,F,B,L){let W={},k=F.attributes,G=0,K=B.getAttributes();for(let X in K)if(K[X].location>=0){let ot=k[X];ot===void 0&&(X==="instanceMatrix"&&N.instanceMatrix&&(ot=N.instanceMatrix),X==="instanceColor"&&N.instanceColor&&(ot=N.instanceColor));let Nt={};Nt.attribute=ot,ot&&ot.data&&(Nt.data=ot.data),W[X]=Nt,G++}r.attributes=W,r.attributesNum=G,r.index=L}function y(){let N=r.newAttributes;for(let F=0,B=N.length;F<B;F++)N[F]=0}function m(N){_(N,0)}function _(N,F){let B=r.newAttributes,L=r.enabledAttributes,W=r.attributeDivisors;B[N]=1,L[N]===0&&(i.enableVertexAttribArray(N),L[N]=1),W[N]!==F&&(i.vertexAttribDivisor(N,F),W[N]=F)}function x(){let N=r.newAttributes,F=r.enabledAttributes;for(let B=0,L=F.length;B<L;B++)F[B]!==N[B]&&(i.disableVertexAttribArray(B),F[B]=0)}function S(N,F,B,L,W,k,G){G===!0?i.vertexAttribIPointer(N,F,B,W,k):i.vertexAttribPointer(N,F,B,L,W,k)}function M(N,F,B,L){y();let W=L.attributes,k=B.getAttributes(),G=F.defaultAttributeValues;for(let K in k){let X=k[K];if(X.location>=0){let nt=W[K];if(nt===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(nt=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(nt=N.instanceColor)),nt!==void 0){let ot=nt.normalized,Nt=nt.itemSize,Ft=t.get(nt);if(Ft===void 0)continue;let q=Ft.buffer,Mt=Ft.type,Bt=Ft.bytesPerElement,Gt=Mt===i.INT||Mt===i.UNSIGNED_INT||nt.gpuType===ol;if(nt.isInterleavedBufferAttribute){let It=nt.data,Kt=It.isInterleavedBuffer===!0?It.stride:It.itemSize,Ue=nt.offset;if(It.isInstancedInterleavedBuffer||It.isInstancedBufferAttribute){for(let Jt=0;Jt<X.locationSize;Jt++)_(X.location+Jt,It.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=It.meshPerAttribute*It.count)}else for(let Jt=0;Jt<X.locationSize;Jt++)m(X.location+Jt);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Jt=0;Jt<X.locationSize;Jt++)S(X.location+Jt,Nt/X.locationSize,Mt,ot,Kt*Bt,(Ue+Nt/X.locationSize*Jt)*Bt,Gt)}else{if(nt.isInstancedBufferAttribute){for(let It=0;It<X.locationSize;It++)_(X.location+It,nt.meshPerAttribute);N.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let It=0;It<X.locationSize;It++)m(X.location+It);i.bindBuffer(i.ARRAY_BUFFER,q);for(let It=0;It<X.locationSize;It++)S(X.location+It,Nt/X.locationSize,Mt,ot,Nt*Bt,Nt/X.locationSize*It*Bt,Gt)}}else if(G!==void 0){let ot=G[K];if(ot!==void 0)switch(ot.length){case 2:i.vertexAttrib2fv(X.location,ot);break;case 3:i.vertexAttrib3fv(X.location,ot);break;case 4:i.vertexAttrib4fv(X.location,ot);break;default:i.vertexAttrib1fv(X.location,ot)}}}}x()}function w(){U();for(let N in n){let F=n[N];for(let B in F){let L=F[B];for(let W in L){let k=L[W];for(let G in k)u(k[G].object),delete k[G];delete L[W]}}delete n[N]}}function A(N){if(n[N.id]===void 0)return;let F=n[N.id];for(let B in F){let L=F[B];for(let W in L){let k=L[W];for(let G in k)u(k[G].object),delete k[G];delete L[W]}}delete n[N.id]}function v(N){for(let F in n){let B=n[F];for(let L in B){let W=B[L];if(W[N.id]===void 0)continue;let k=W[N.id];for(let G in k)u(k[G].object),delete k[G];delete W[N.id]}}}function T(N){for(let F in n){let B=n[F],L=N.isInstancedMesh===!0?N.id:0,W=B[L];if(W!==void 0){for(let k in W){let G=W[k];for(let K in G)u(G[K].object),delete G[K];delete W[k]}delete B[L],Object.keys(B).length===0&&delete n[F]}}}function U(){P(),a=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:U,resetDefaultState:P,dispose:w,releaseStatesOfGeometry:A,releaseStatesOfObject:T,releaseStatesOfProgram:v,initAttributes:y,enableAttribute:m,disableUnusedAttributes:x}}function R1(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),e.update(l,n,u))}function o(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let h=0;for(let f=0;f<u;f++)h+=l[f];e.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function C1(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==li&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){let T=v===ti&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Hn&&v!==Qn&&!T&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(Qt("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Qt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),A=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:m,maxAttributes:_,maxVertexUniforms:x,maxVaryings:S,maxFragmentUniforms:M,maxSamples:w,samples:A}}function P1(i){let t=this,e=null,n=0,s=!1,r=!1,a=new En,o=new re,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||n!==0||s;return s=h,n=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){e=u(d,h,0)},this.setState=function(d,h,f){let p=d.clippingPlanes,y=d.clipIntersection,m=d.clipShadows,_=i.get(d);if(!s||p===null||p.length===0||r&&!m)r?u(null):l();else{let x=r?0:n,S=x*4,M=_.clippingState||null;c.value=M,M=u(p,h,S,f);for(let w=0;w!==S;++w)M[w]=e[w];_.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(d,h,f,p){let y=d!==null?d.length:0,m=null;if(y!==0){if(m=c.value,p!==!0||m===null){let _=f+y*4,x=h.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<_)&&(m=new Float32Array(_));for(let S=0,M=f;S!==y;++S,M+=4)a.copy(d[S]).applyMatrix4(x,o),a.normal.toArray(m,M),m[M+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}var So=class extends Yn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Va(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new zn(5,5,5),r=new xn({name:"CubemapFromEquirect",uniforms:nr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ln,blending:$s});r.uniforms.tEquirect.value=e;let a=new ye(s,r),o=e.minFilter;return e.minFilter===Mi&&(e.minFilter=cn),new Jr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},wp=256,I1=3,D1=20,Kp=256,Jp=16,L1=3,N1=new I,U1=new Lt,Cs=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Jr(1,10,null),this._boxMesh=new ye(new zn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=N1}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,h=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,y=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(t.background=c.getClearColor(U1));let m=new Jr(n,s,u);return m.position.copy(o),m.update(c,t),c.autoClear=d,c.autoClearColor=h,c.autoClearDepth=f,c.autoClearStencil=p,t.background=y,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Cp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(wp,Lu(t))}_fromTexture(t,e){t.mapping===tr||t.mapping===Qr?this._setSize(t.image.length===0?wp:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Ap(t,!1,!1),n=Math.log2(t)-I1;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ap(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===tr||t.mapping===Qr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Cp()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Rp()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=O1(),this._integrationMaterial=F1());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Jp);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-L1)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(Kp*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=B1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}};function Ap(i,t,e){return new So(i,{minFilter:Mi,generateMipmaps:t,type:ti,colorSpace:Ia,depthBuffer:e})}function Eo(i,t,e){return new xn({name:i,uniforms:t,vertexShader:Se.cube_vert,fragmentShader:e,side:ln,blending:$s,depthTest:!1,depthWrite:!1})}function O1(){return Eo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Kp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function F1(){return Eo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Jp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function B1(){return Eo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${D1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Rp(){return Eo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Cp(){return Eo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function z1(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,f=!1){return h==null?null:f?a(h):r(h)}function r(h){if(h&&h.isTexture){let f=h.mapping;if(f===sl||f===rl)if(t.has(h)){let p=t.get(h).texture;return o(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let y=new So(p.height);return y.fromEquirectangularTexture(i,h),t.set(h,y),h.addEventListener("dispose",l),o(y.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let f=h.mapping,p=f===sl||f===rl,y=f===tr||f===Qr;if(p||y){let m=e.get(h),_=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==_)return n===null&&(n=new Cs(i)),m=p?n.fromEquirectangular(h,m):n.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let x=h.image;return p&&x&&x.height>0||y&&x&&c(x)?(n===null&&(n=new Cs(i)),m=p?n.fromEquirectangular(h):n.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function o(h,f){return f===sl?h.mapping=tr:f===rl&&(h.mapping=Qr),h}function c(h){let f=0,p=6;for(let y=0;y<p;y++)h[y]!==void 0&&f++;return f===p}function l(h){let f=h.target;f.removeEventListener("dispose",l);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function k1(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ta("WebGLRenderer: "+n+" extension not supported."),s}}}function H1(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let y=r.get(p);y&&(t.remove(y),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function u(p){let y=p.attributes;for(let m in y)t.update(y[m],i.ARRAY_BUFFER)}function d(p){let y=p.index,m=p.attributes.position,_=0;if(m===void 0)return;let x=y!==null?y.array.length:m.array.length/3-1,S=m.count>=65535?Ba:Fa,M=new S(Math.ceil(x/3)*6,1),w=M.array;if(y!==null){let v=y.array;_=y.version;for(let T=0,U=0;T<x;T+=3){let P=v[T+0],N=v[T+1],F=v[T+2];w[U++]=P,w[U++]=N,w[U++]=N,w[U++]=F,w[U++]=F,w[U++]=P}}else{_=m.version;for(let v=0,T=0;v<x;v+=3){let U=v+0,P=v+1,N=v+2;w[T++]=U,w[T++]=P,w[T++]=P,w[T++]=N,w[T++]=N,w[T++]=U}}M.version=_;let A=r.get(p);A&&t.remove(A),r.set(p,M)}function h(p){let y=r.get(p);if(y){let m=p.index;m!==null&&y.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in s){let y=s[p].deref();y!==void 0&&c(y)}}return{get:l,update:u,getWireframeAttribute:h,dispose:f}}function G1(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,h){i.drawElements(n,h,r,d*a),e.update(h,n,1)}function l(d,h,f){f!==0&&(i.drawElementsInstanced(n,h,r,d*a,f),e.update(h,n,f))}function u(d,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,f);let y=0;for(let m=0;m<f;m++)y+=h[m];e.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function V1(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:ie("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function W1(i,t,e){let n=new WeakMap,s=new Le;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,h=n.get(o);if(h===void 0||h.count!==d){let U=function(){v.dispose(),n.delete(o),o.removeEventListener("dispose",U)};h!==void 0&&h.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),y===!0&&(S=3);let M=o.attributes.position.count*S,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let A=new Float32Array(M*w*4*d),v=new Ua(A,M,w,d);v.type=Qn,v.needsUpdate=!0;let T=S*4;for(let P=0;P<d;P++){let N=m[P],F=_[P],B=x[P],L=M*w*4*P;for(let W=0;W<N.count;W++){let k=W*T;f===!0&&(s.fromBufferAttribute(N,W),A[L+k+0]=s.x,A[L+k+1]=s.y,A[L+k+2]=s.z,A[L+k+3]=0),p===!0&&(s.fromBufferAttribute(F,W),A[L+k+4]=s.x,A[L+k+5]=s.y,A[L+k+6]=s.z,A[L+k+7]=0),y===!0&&(s.fromBufferAttribute(B,W),A[L+k+8]=s.x,A[L+k+9]=s.y,A[L+k+10]=s.z,A[L+k+11]=B.itemSize===4?s.w:1)}}h={count:d,texture:v,size:new dt(M,w)},n.set(o,h),o.addEventListener("dispose",U)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<l.length;y++)f+=l[y];let p=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function X1(i,t,e,n,s){let r=new WeakMap;function a(l){let u=s.render.frame,d=l.geometry,h=t.get(l,d);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var q1={[pu]:"LINEAR_TONE_MAPPING",[mu]:"REINHARD_TONE_MAPPING",[gu]:"CINEON_TONE_MAPPING",[_u]:"ACES_FILMIC_TONE_MAPPING",[yu]:"AGX_TONE_MAPPING",[Qs]:"NEUTRAL_TONE_MAPPING",[xu]:"CUSTOM_TONE_MAPPING"};function Y1(i,t,e,n,s,r){let a=new Yn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,u=new Re;u.setAttribute("position",new Zt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Zt([0,2,0,0,2,0],2));let d=new Gc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new ye(u,d),f=new ho(-1,1,1,-1,0,1),p=null,y=null,m=!1,_,x=null,S=[],M=!1;this.setSize=function(w,A){a.setSize(w,A),o!==null&&o.setSize(w,A),c!==null&&c.setSize(w,A);for(let v=0;v<S.length;v++){let T=S[v];T.setSize&&T.setSize(w,A)}},this.setEffects=function(w){S=w,M=S.length>0&&S[0].isRenderPass===!0;let A=a.width,v=a.height;S.length>0&&o===null&&(o=new Yn(A,v,{type:ti,depthBuffer:!1,stencilBuffer:!1}),c=new Yn(A,v,{type:ti,depthBuffer:!1,stencilBuffer:!1}));let T=s===!0&&S.some(U=>U.needsDepthTexture===!0);T!==(a.depthTexture!==null)&&(T===!0&&l===null&&(l=new ns(A,v),r===!0&&(l.format=is,l.type=er)),a.dispose(),a.depthTexture=T?l:null,a.resolveDepthBuffer=T,a.storeMultisampledDepthBuffer=T);for(let U=0;U<S.length;U++){let P=S[U];P.setSize&&P.setSize(A,v),T&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(w,A){if(m||w.toneMapping===Ii&&S.length===0)return!1;if(x=A,A!==null){let v=A.width,T=A.height;(a.width!==v||a.height!==T)&&this.setSize(v,T)}return M===!1&&w.setRenderTarget(a),_=w.toneMapping,w.toneMapping=Ii,!0},this.hasRenderPass=function(){return M},this.end=function(w,A){w.toneMapping=_,m=!0;let v=a,T=o;for(let U=0;U<S.length;U++){let P=S[U];P.enabled!==!1&&(P.render(w,T,v,A),P.needsSwap!==!1&&(v=T,T=T===o?c:o))}if(p!==w.outputColorSpace||y!==w.toneMapping){p=w.outputColorSpace,y=w.toneMapping,d.defines={},Ae.getTransfer(p)===Be&&(d.defines.SRGB_TRANSFER="");let U=q1[y];U&&(d.defines[U]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=v.texture,w.setRenderTarget(x),w.render(h,f),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var $p=new Nn,jp=new ns(1,1),Qp=new Wa(1),tm=new Ua,em=new Lc,nm=new Va,Pp=[],Ip=[],Dp=new Float32Array(16),Lp=new Float32Array(9),Np=new Float32Array(4);function sa(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Pp[s];if(r===void 0&&(r=new Float32Array(s),Pp[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function hn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function un(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ql(i,t){let e=Ip[t];e===void 0&&(e=new Int32Array(t),Ip[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Z1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function K1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2fv(this.addr,t),un(e,t)}}function J1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(hn(e,t))return;i.uniform3fv(this.addr,t),un(e,t)}}function $1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4fv(this.addr,t),un(e,t)}}function j1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;Np.set(n),i.uniformMatrix2fv(this.addr,!1,Np),un(e,n)}}function Q1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;Lp.set(n),i.uniformMatrix3fv(this.addr,!1,Lp),un(e,n)}}function ty(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;Dp.set(n),i.uniformMatrix4fv(this.addr,!1,Dp),un(e,n)}}function ey(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ny(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2iv(this.addr,t),un(e,t)}}function iy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(hn(e,t))return;i.uniform3iv(this.addr,t),un(e,t)}}function sy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4iv(this.addr,t),un(e,t)}}function ry(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function ay(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2uiv(this.addr,t),un(e,t)}}function oy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(hn(e,t))return;i.uniform3uiv(this.addr,t),un(e,t)}}function cy(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4uiv(this.addr,t),un(e,t)}}function Yl(i){return i.version===0&&(i.compareFunction=Cu,i.needsUpdate=!0),i}function ly(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Yl(jp):r=$p,e.setTexture2D(t||r,s)}function hy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||em,s)}function uy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Yl(Qp):r=nm,e.setTextureCube(t||r,s)}function fy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||tm,s)}function dy(i){switch(i){case 5126:return Z1;case 35664:return K1;case 35665:return J1;case 35666:return $1;case 35674:return j1;case 35675:return Q1;case 35676:return ty;case 5124:case 35670:return ey;case 35667:case 35671:return ny;case 35668:case 35672:return iy;case 35669:case 35673:return sy;case 5125:return ry;case 36294:return ay;case 36295:return oy;case 36296:return cy;case 35678:case 36198:case 36298:case 36306:case 35682:return ly;case 35679:case 36299:case 36307:return hy;case 35680:case 36300:case 36308:case 36293:return uy;case 36289:case 36303:case 36311:case 36292:return fy}}function py(i,t){i.uniform1fv(this.addr,t)}function my(i,t){let e=sa(t,this.size,2);i.uniform2fv(this.addr,e)}function gy(i,t){let e=sa(t,this.size,3);i.uniform3fv(this.addr,e)}function _y(i,t){let e=sa(t,this.size,4);i.uniform4fv(this.addr,e)}function xy(i,t){let e=sa(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function yy(i,t){let e=sa(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function vy(i,t){let e=sa(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function My(i,t){i.uniform1iv(this.addr,t)}function by(i,t){i.uniform2iv(this.addr,t)}function Sy(i,t){i.uniform3iv(this.addr,t)}function Ey(i,t){i.uniform4iv(this.addr,t)}function Ty(i,t){i.uniform1uiv(this.addr,t)}function wy(i,t){i.uniform2uiv(this.addr,t)}function Ay(i,t){i.uniform3uiv(this.addr,t)}function Ry(i,t){i.uniform4uiv(this.addr,t)}function Cy(i,t,e){let n=this.cache,s=t.length,r=ql(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Yl(jp):a=$p;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Py(i,t,e){let n=this.cache,s=t.length,r=ql(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||em,r[a])}function Iy(i,t,e){let n=this.cache,s=t.length,r=ql(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Yl(Qp):a=nm;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Dy(i,t,e){let n=this.cache,s=t.length,r=ql(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||tm,r[a])}function Ly(i){switch(i){case 5126:return py;case 35664:return my;case 35665:return gy;case 35666:return _y;case 35674:return xy;case 35675:return yy;case 35676:return vy;case 5124:case 35670:return My;case 35667:case 35671:return by;case 35668:case 35672:return Sy;case 35669:case 35673:return Ey;case 5125:return Ty;case 36294:return wy;case 36295:return Ay;case 36296:return Ry;case 35678:case 36198:case 36298:case 36306:case 35682:return Cy;case 35679:case 36299:case 36307:return Py;case 35680:case 36300:case 36308:case 36293:return Iy;case 36289:case 36303:case 36311:case 36292:return Dy}}var Ku=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=dy(e.type)}},Ju=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ly(e.type)}},$u=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Yu=/(\w+)(\])?(\[|\.)?/g;function Up(i,t){i.seq.push(t),i.map[t.id]=t}function Ny(i,t,e){let n=i.name,s=n.length;for(Yu.lastIndex=0;;){let r=Yu.exec(n),a=Yu.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Up(e,l===void 0?new Ku(o,i,t):new Ju(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new $u(o),Up(e,d)),e=d}}}var na=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);Ny(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Op(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Uy=37297,Oy=0;function Fy(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Fp=new re;function By(i){Ae._getMatrix(Fp,Ae.workingColorSpace,i);let t=`mat3( ${Fp.elements.map(e=>e.toFixed(4))} )`;switch(Ae.getTransfer(i)){case Da:return[t,"LinearTransferOETF"];case Be:return[t,"sRGBTransferOETF"];default:return Qt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Bp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Fy(i.getShaderSource(t),o)}else return r}function zy(i,t){let e=By(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ky={[pu]:"Linear",[mu]:"Reinhard",[gu]:"Cineon",[_u]:"ACESFilmic",[yu]:"AgX",[Qs]:"Neutral",[xu]:"Custom"};function Hy(i,t){let e=ky[t];return e===void 0?(Qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Xl=new I;function Gy(){Ae.getLuminanceCoefficients(Xl);let i=Xl.x.toFixed(4),t=Xl.y.toFixed(4),e=Xl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Vy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bo).join(`
`)}function Wy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Xy(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function bo(i){return i!==""}function zp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function kp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var qy=/^[ \t]*#include +<([\w\d./]+)>/gm;function ju(i){return i.replace(qy,Yy)}function Yy(i,t){let e=Se[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ju(e)}var Zy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hp(i){return i.replace(Zy,Ky)}function Ky(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gp(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Jy={[Js]:"SHADOWMAP_TYPE_PCF",[jr]:"SHADOWMAP_TYPE_VSM"};function $y(i){return Jy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var jy={[Qr]:"ENVMAP_MODE_REFRACTION"};function Qy(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":jy[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var tv={[il]:"ENVMAP_BLENDING_MULTIPLY",[ep]:"ENVMAP_BLENDING_MIX",[np]:"ENVMAP_BLENDING_ADD"};function ev(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":tv[i.combine]||"ENVMAP_BLENDING_NONE"}function nv(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=$y(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Qy(e),d=ev(e),h=Vy(e),f=Wy(r),p=s.createProgram(),y,m,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(bo).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(bo).join(`
`),m.length>0&&(m+=`
`)):(y=[Gp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bo).join(`
`),m=[Gp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ii?"#define TONE_MAPPING":"",e.toneMapping!==Ii?Se.tonemapping_pars_fragment:"",e.toneMapping!==Ii?Hy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Se.colorspace_pars_fragment,zy("linearToOutputTexel",e.outputColorSpace),Gy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(bo).join(`
`)),a=ju(a),a=zp(a,e),a=kp(a,e),o=ju(o),o=zp(o,e),o=kp(o,e),a=Hp(a),o=Hp(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,y=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",e.glslVersion===Iu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Iu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=_+y+a,S=_+m+o,M=Op(s,s.VERTEX_SHADER,x),w=Op(s,s.FRAGMENT_SHADER,S);s.attachShader(p,M),s.attachShader(p,w),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function A(P){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",F=s.getShaderInfoLog(M)||"",B=s.getShaderInfoLog(w)||"",L=N.trim(),W=F.trim(),k=B.trim(),G=!0,K=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,w);else{let X=Bp(s,M,"vertex"),nt=Bp(s,w,"fragment");ie("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+L+`
`+X+`
`+nt)}else L!==""?Qt("WebGLProgram: Program Info Log:",L):(W===""||k==="")&&(K=!1);K&&(P.diagnostics={runnable:G,programLog:L,vertexShader:{log:W,prefix:y},fragmentShader:{log:k,prefix:m}})}s.deleteShader(M),s.deleteShader(w),v=new na(s,p),T=Xy(s,p)}let v;this.getUniforms=function(){return v===void 0&&A(this),v};let T;this.getAttributes=function(){return T===void 0&&A(this),T};let U=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(p,Uy)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Oy++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=w,this}var iv=0,Qu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new tf(t),e.set(t,n)),n}},tf=class{constructor(t){this.id=iv++,this.code=t,this.usedTimes=0}};function sv(i){return i===Rs||i===xo||i===yo}function rv(i,t,e,n,s,r){let a=new Gr,o=new Qu,c=new Set,l=[],u=new Map,d=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,T,U,P,N,F){let B=P.fog,L=N.geometry,W=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?P.environment:null,k=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,G=t.get(v.envMap||W,k),K=h[v.type],X=n.precision;v.precision!==null&&(X=n.getMaxPrecision(v.precision),X!==v.precision&&Qt("WebGLProgram.getParameters:",v.precision,"not supported, using",X,"instead."));let nt=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ot=nt!==void 0?nt.length:0,Nt=0;L.morphAttributes.position!==void 0&&(Nt=1),L.morphAttributes.normal!==void 0&&(Nt=2),L.morphAttributes.color!==void 0&&(Nt=3);let Ft,q,Mt,Bt;if(K){let Pt=Ni[K];Ft=Pt.vertexShader,q=Pt.fragmentShader}else{Ft=v.vertexShader,q=v.fragmentShader;let Pt=o.getVertexShaderStage(v),Ie=o.getFragmentShaderStage(v);o.update(v,Pt,Ie),Mt=Pt.id,Bt=Ie.id}let Gt=i.getRenderTarget(),It=i.state.buffers.depth.getReversed(),Kt=N.isInstancedMesh===!0,Ue=N.isBatchedMesh===!0,Jt=!!v.map,pe=!!v.matcap,Me=!!G,ut=Me&&G.isPMREMTexture===!0,bt=!!v.aoMap,St=!!v.lightMap,Ot=!!v.bumpMap&&v.wireframe===!1,Ct=!!v.normalMap,se=!!v.displacementMap,Xt=!!v.emissiveMap,de=!!v.metalnessMap,Ee=!!v.roughnessMap,Ce=v.anisotropy>0,V=v.clearcoat>0,Ke=v.diffuseRoughness>0,ue=v.dispersion>0,Pe=v.retroreflectivity>0,Et=v.iridescence>0,qe=v.sheen>0,jt=v.transmission>0,ne=Ce&&!!v.anisotropyMap,D=V&&!!v.clearcoatMap,E=V&&!!v.clearcoatNormalMap,$=V&&!!v.clearcoatRoughnessMap,gt=Ke&&!!v.diffuseRoughnessMap,at=Et&&!!v.iridescenceMap,xt=Et&&!!v.iridescenceThicknessMap,pt=qe&&!!v.sheenColorMap,rt=qe&&!!v.sheenRoughnessMap,st=!!v.specularMap,Tt=!!v.specularColorMap,z=!!v.specularIntensityMap,ct=jt&&!!v.transmissionMap,it=jt&&!!v.thicknessMap,At=!!v.gradientMap,yt=!!v.alphaMap,wt=v.alphaTest>0,Yt=!!v.alphaHash,le=!!v.extensions,mt=Ii;v.toneMapped&&(Gt===null||Gt.isXRRenderTarget===!0)&&(mt=i.toneMapping);let $t=ut?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,oe={shaderID:K,shaderType:v.type,shaderName:v.name,vertexShader:Ft,fragmentShader:q,defines:v.defines,customVertexShaderID:Mt,customFragmentShaderID:Bt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:X,batching:Ue,batchingColor:Ue&&N._colorsTexture!==null,instancing:Kt,instancingColor:Kt&&N.instanceColor!==null,instancingMorph:Kt&&N.morphTexture!==null,outputColorSpace:Gt===null?i.outputColorSpace:Gt.isXRRenderTarget===!0?Gt.texture.colorSpace:Ae.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Jt,matcap:pe,envMap:Me,envMapMode:Me&&G.mapping,envMapPMREM:ut,envMapMaxLod:ut?$t.length-1:null,envMapSize:ut?$t[0].width:null,aoMap:bt,lightMap:St,bumpMap:Ot,normalMap:Ct,displacementMap:se,emissiveMap:Xt,normalMapObjectSpace:Ct&&v.normalMapType===ap,normalMapTangentSpace:Ct&&v.normalMapType===vo,packedNormalMap:Ct&&v.normalMapType===vo&&sv(v.normalMap.format),metalnessMap:de,roughnessMap:Ee,anisotropy:Ce,anisotropyMap:ne,clearcoat:V,clearcoatMap:D,clearcoatNormalMap:E,clearcoatRoughnessMap:$,diffuseRoughness:Ke,diffuseRoughnessMap:gt,dispersion:ue,retroreflection:Pe,iridescence:Et,iridescenceMap:at,iridescenceThicknessMap:xt,sheen:qe,sheenColorMap:pt,sheenRoughnessMap:rt,specularMap:st,specularColorMap:Tt,specularIntensityMap:z,transmission:jt,transmissionMap:ct,thicknessMap:it,gradientMap:At,opaque:v.transparent===!1&&v.blending===As&&v.alphaToCoverage===!1,alphaMap:yt,alphaTest:wt,alphaHash:Yt,combine:v.combine,mapUv:Jt&&f(v.map.channel),aoMapUv:bt&&f(v.aoMap.channel),lightMapUv:St&&f(v.lightMap.channel),bumpMapUv:Ot&&f(v.bumpMap.channel),normalMapUv:Ct&&f(v.normalMap.channel),displacementMapUv:se&&f(v.displacementMap.channel),emissiveMapUv:Xt&&f(v.emissiveMap.channel),metalnessMapUv:de&&f(v.metalnessMap.channel),roughnessMapUv:Ee&&f(v.roughnessMap.channel),anisotropyMapUv:ne&&f(v.anisotropyMap.channel),clearcoatMapUv:D&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:E&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:$&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:gt&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:at&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:xt&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:rt&&f(v.sheenRoughnessMap.channel),specularMapUv:st&&f(v.specularMap.channel),specularColorMapUv:Tt&&f(v.specularColorMap.channel),specularIntensityMapUv:z&&f(v.specularIntensityMap.channel),transmissionMapUv:ct&&f(v.transmissionMap.channel),thicknessMapUv:it&&f(v.thicknessMap.channel),alphaMapUv:yt&&f(v.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Ct||Ce),vertexNormals:!!L.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!L.attributes.uv&&(Jt||yt),fog:!!B,useFog:v.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||L.attributes.normal===void 0&&Ct===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:It,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:Nt,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:F.filter(Pt=>Pt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:mt,decodeVideoTexture:Jt&&v.map.isVideoTexture===!0&&Ae.getTransfer(v.map.colorSpace)===Be,decodeVideoTextureEmissive:Xt&&v.emissiveMap.isVideoTexture===!0&&Ae.getTransfer(v.emissiveMap.colorSpace)===Be,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===kn,flipSided:v.side===ln,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:le&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(le&&v.extensions.multiDraw===!0||Ue)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return oe.vertexUv1s=c.has(1),oe.vertexUv2s=c.has(2),oe.vertexUv3s=c.has(3),c.clear(),oe}function y(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let U in v.defines)T.push(U),T.push(v.defines[U]);return v.isRawShaderMaterial===!1&&(m(T,v),_(T,v),T.push(i.outputColorSpace)),T.push(v.customProgramCacheKey),T.join()}function m(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapPMREM),v.push(T.envMapMaxLod),v.push(T.envMapSize),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.diffuseRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.numSunLights),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numSunLightShadows),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbes),v.push(T.numLightProbeGrids),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function _(v,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.diffuseRoughness&&a.enable(25),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function x(v){let T=h[v.type],U;if(T){let P=Ni[T];U=Sp.clone(P.uniforms)}else U=v.uniforms;return U}function S(v,T){let U=u.get(T);return U!==void 0?++U.usedTimes:(U=new nv(i,T,v,s),l.push(U),u.set(T,U)),U}function M(v){if(--v.usedTimes===0){let T=l.indexOf(v);l[T]=l[l.length-1],l.pop(),u.delete(v.cacheKey),v.destroy()}}function w(v){o.remove(v)}function A(){o.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:x,acquireProgram:S,releaseProgram:M,releaseShaderCache:w,programs:l,dispose:A}}function av(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function ov(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Vp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Wp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function o(h,f,p,y,m,_){let x=i[t];return x===void 0?(x={id:h.id,object:h,geometry:f,material:p,materialVariant:a(h),groupOrder:y,renderOrder:h.renderOrder,z:m,group:_},i[t]=x):(x.id=h.id,x.object=h,x.geometry=f,x.material=p,x.materialVariant=a(h),x.groupOrder=y,x.renderOrder=h.renderOrder,x.z=m,x.group=_),t++,x}function c(h,f,p,y,m,_,x){x.reversedDepth===!0&&(m=-m);let S=o(h,f,p,y,m,_);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):e.push(S)}function l(h,f,p,y,m,_){let x=o(h,f,p,y,m,_);p.transmission>0?n.unshift(x):p.transparent===!0?s.unshift(x):e.unshift(x)}function u(h,f){e.length>1&&e.sort(h||ov),n.length>1&&n.sort(f||Vp),s.length>1&&s.sort(f||Vp)}function d(){for(let h=t,f=i.length;h<f;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:d,sort:u}}function cv(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Wp,i.set(n,[a])):s>=r.length?(a=new Wp,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function lv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new I,color:new Lt};break;case"SpotLight":e={position:new I,direction:new I,color:new Lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new Lt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new Lt,groundColor:new Lt};break;case"RectAreaLight":e={color:new Lt,position:new I,halfWidth:new I,halfHeight:new I};break}return i[t.id]=e,e}}}function hv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var uv=0;function fv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function dv(i){let t=new lv,e=hv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new I);let s=new I,r=new qt,a=new qt;function o(l){let u=0,d=0,h=0;for(let F=0;F<9;F++)n.probe[F].set(0,0,0);let f=0,p=0,y=0,m=0,_=0,x=0,S=0,M=0,w=0,A=0,v=0,T=0,U=0,P=0;l.sort(fv);for(let F=0,B=l.length;F<B;F++){let L=l[F],W=L.color,k=L.intensity,G=L.distance,K=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Rs?K=L.shadow.map.texture:K=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)u+=W.r*k,d+=W.g*k,h+=W.b*k;else if(L.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(L.sh.coefficients[X],k);P++}else if(L.isSunLight){let X=t.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let nt=L.shadow,ot=e.get(L);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize.copy(nt.mapSize).multiply(nt.getFrameExtents()),n.sunShadow[p]=ot,n.sunShadowMap[p]=K;let Nt=nt.getViewportCount();for(let Ft=0;Ft<Nt;Ft++)n.sunShadowMatrix[y+Ft]=nt.getMatrix(Ft),n.sunShadowCascade[y+Ft]=nt._cascadeData[Ft];y+=Nt,p++}n.sun[f]=X,f++}else if(L.isDirectionalLight){let X=t.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let nt=L.shadow,ot=e.get(L);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,n.directionalShadow[m]=ot,n.directionalShadowMap[m]=K,n.directionalShadowMatrix[m]=L.shadow.matrix,w++}n.directional[m]=X,m++}else if(L.isSpotLight){let X=t.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy(W).multiplyScalar(k),X.distance=G,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,n.spot[x]=X;let nt=L.shadow;if(L.map&&(n.spotLightMap[T]=L.map,T++,nt.updateMatrices(L),L.castShadow&&U++),n.spotLightMatrix[x]=nt.matrix,L.castShadow){let ot=e.get(L);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,n.spotShadow[x]=ot,n.spotShadowMap[x]=K,v++}x++}else if(L.isRectAreaLight){let X=t.get(L);X.color.copy(W).multiplyScalar(k),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),n.rectArea[S]=X,S++}else if(L.isPointLight){let X=t.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),X.distance=L.distance,X.decay=L.decay,L.castShadow){let nt=L.shadow,ot=e.get(L);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,ot.shadowCameraNear=nt.camera.near,ot.shadowCameraFar=nt.camera.far,n.pointShadow[_]=ot,n.pointShadowMap[_]=K,n.pointShadowMatrix[_]=L.shadow.matrix,A++}n.point[_]=X,_++}else if(L.isHemisphereLight){let X=t.get(L);X.skyColor.copy(L.color).multiplyScalar(k),X.groundColor.copy(L.groundColor).multiplyScalar(k),n.hemi[M]=X,M++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ut.LTC_FLOAT_1,n.rectAreaLTC2=Ut.LTC_FLOAT_2):(n.rectAreaLTC1=Ut.LTC_HALF_1,n.rectAreaLTC2=Ut.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=h;let N=n.hash;(N.sunLength!==f||N.directionalLength!==m||N.pointLength!==_||N.spotLength!==x||N.rectAreaLength!==S||N.hemiLength!==M||N.numSunShadows!==p||N.numDirectionalShadows!==w||N.numPointShadows!==A||N.numSpotShadows!==v||N.numSpotMaps!==T||N.numLightProbes!==P)&&(n.sun.length=f,n.directional.length=m,n.spot.length=x,n.rectArea.length=S,n.point.length=_,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=A,n.pointShadowMap.length=A,n.pointShadowMatrix.length=A,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+T-U,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=U,n.numLightProbes=P,N.sunLength=f,N.directionalLength=m,N.pointLength=_,N.spotLength=x,N.rectAreaLength=S,N.hemiLength=M,N.numSunShadows=p,N.numDirectionalShadows=w,N.numPointShadows=A,N.numSpotShadows=v,N.numSpotMaps=T,N.numLightProbes=P,n.version=uv++)}function c(l,u){let d=0,h=0,f=0,p=0,y=0,m=0,_=u.matrixWorldInverse;for(let x=0,S=l.length;x<S;x++){let M=l[x];if(M.isSunLight){let w=n.sun[d];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(_),d++}else if(M.isDirectionalLight){let w=n.directional[h];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(_),h++}else if(M.isSpotLight){let w=n.spot[p];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(_),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(_),p++}else if(M.isRectAreaLight){let w=n.rectArea[y];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(_),a.identity(),r.copy(M.matrixWorld),r.premultiply(_),a.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),y++}else if(M.isPointLight){let w=n.point[f];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(_),f++}else if(M.isHemisphereLight){let w=n.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(_),m++}}}return{setup:o,setupView:c,state:n}}function Xp(i){let t=new dv(i),e=[],n=[],s=[];function r(d){u.camera=d,e.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):e.push(d)}function o(d){n.push(d)}function c(){t.setup(e),s.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function l(d){t.setupView(e,d)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function pv(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Xp(i),t.set(s,[o])):r>=a.length?(o=new Xp(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var mv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,_v=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],xv=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],qp=new qt,Mo=new I,Zu=new I;function yv(i,t,e){let n=new Ri,s=new dt,r=new dt,a=new Le,o=new Vc,c=new Wc,l={},u=e.maxTextureSize,d={[ws]:ln,[ln]:ws,[kn]:kn},h=new xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:mv,fragmentShader:gv}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let p=new Re;p.setAttribute("position",new je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ye(p,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Js;let _=this.type;this.render=function(A,v,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Od&&(Qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Js);let U=i.getRenderTarget(),P=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),F=i.state;F.setBlending($s),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let B=_!==this.type;B&&v.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(W=>W.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,W=A.length;L<W;L++){let k=A[L],G=k.shadow;if(G===void 0){Qt("WebGLShadowMap:",k,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let K=G.getFrameExtents();s.multiply(K),r.copy(G.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/K.x),s.x=r.x*K.x,G.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/K.y),s.y=r.y*K.y,G.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=X,G.map===null||B===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===jr){if(k.isPointLight){Qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Yn(s.x,s.y,{format:Rs,type:ti,minFilter:cn,magFilter:cn,generateMipmaps:!1}),G.map.texture.name=k.name+".shadowMap",G.map.depthTexture=new ns(s.x,s.y,Qn),G.map.depthTexture.name=k.name+".shadowMapDepth",G.map.depthTexture.format=Qi,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=_n,G.map.depthTexture.magFilter=_n}else k.isPointLight?(G.map=new So(s.x),G.map.depthTexture=new Wa(s.x,bi)):(G.map=new Yn(s.x,s.y),G.map.depthTexture=new ns(s.x,s.y,bi)),G.map.depthTexture.name=k.name+".shadowMap",G.map.depthTexture.format=Qi,this.type===Js?(G.map.depthTexture.compareFunction=X?Ru:Au,G.map.depthTexture.minFilter=cn,G.map.depthTexture.magFilter=cn):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=_n,G.map.depthTexture.magFilter=_n);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let nt=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();k.isPointLight!==!0&&G.updateMatrices(k,T);let ot=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:T.layers;for(let Nt=0;Nt<nt;Nt++){let Ft=G.getCamera(Nt);if(k.isPointLight){let q=G.camera,Mt=G.matrix,Bt=k.distance||q.far;Bt!==q.far&&(q.far=Bt,q.updateProjectionMatrix()),Mo.setFromMatrixPosition(k.matrixWorld),q.position.copy(Mo),Zu.copy(q.position),Zu.add(_v[Nt]),q.up.copy(xv[Nt]),q.lookAt(Zu),q.updateMatrixWorld(),Mt.makeTranslation(-Mo.x,-Mo.y,-Mo.z),qp.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),G._frustum.setFromProjectionMatrix(qp,q.coordinateSystem,q.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,Nt),i.clear();else{Nt===0&&(i.setRenderTarget(G.map),i.clear());let q=G.getViewport(Nt);a.set(r.x*q.x,r.y*q.y,r.x*q.z,r.y*q.w),F.viewport(a)}n=G.getFrustum(Nt),M(v,T,Ft,k,ot,this.type)}G.isPointLightShadow!==!0&&this.type===jr&&x(G,T),G.needsUpdate=!1}_=this.type,m.needsUpdate=!1,i.setRenderTarget(U,P,N)};function x(A,v){let T=t.update(y);h.defines.VSM_SAMPLES!==A.blurSamples&&(h.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null?A.mapPass=new Yn(s.x,s.y,{format:Rs,type:ti}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),h.uniforms.shadow_pass.value=A.map.depthTexture,h.uniforms.resolution.value.set(A.map.width,A.map.height),h.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(v,null,T,h,y,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(v,null,T,f,y,null)}function S(A,v,T,U){let P=null,N=T.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(N!==void 0)P=N;else if(P=T.isPointLight===!0?c:o,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let F=P.uuid,B=v.uuid,L=l[F];L===void 0&&(L={},l[F]=L);let W=L[B];W===void 0&&(W=P.clone(),L[B]=W,v.addEventListener("dispose",w)),P=W}if(P.visible=v.visible,P.wireframe=v.wireframe,U===jr?P.side=v.shadowSide!==null?v.shadowSide:v.side:P.side=v.shadowSide!==null?v.shadowSide:d[v.side],P.alphaMap=v.alphaMap,P.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,P.map=v.map,P.clipShadows=v.clipShadows,P.clippingPlanes=v.clippingPlanes,P.clipIntersection=v.clipIntersection,P.displacementMap=v.displacementMap,P.displacementScale=v.displacementScale,P.displacementBias=v.displacementBias,P.wireframeLinewidth=v.wireframeLinewidth,P.linewidth=v.linewidth,T.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let F=i.properties.get(P);F.light=T}return P}function M(A,v,T,U,P,N){if(A.visible===!1)return;if(A.layers.test(P)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&N===jr)&&(!A.frustumCulled||A.intersectsFrustum(n))){A.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,A.matrixWorld);let L=t.update(A),W=A.material;if(Array.isArray(W)){let k=L.groups;for(let G=0,K=k.length;G<K;G++){let X=k[G],nt=W[X.materialIndex];if(nt&&nt.visible){let ot=S(A,nt,U,N);A.onBeforeShadow(i,A,v,T,L,ot,X),i.renderBufferDirect(T,null,L,ot,A,X),A.onAfterShadow(i,A,v,T,L,ot,X)}}}else if(W.visible){let k=S(A,W,U,N);A.onBeforeShadow(i,A,v,T,L,k,null),i.renderBufferDirect(T,null,L,k,A,null),A.onAfterShadow(i,A,v,T,L,k,null)}}let B=A.children;for(let L=0,W=B.length;L<W;L++)M(B[L],v,T,U,P,N)}function w(A){A.target.removeEventListener("dispose",w);for(let T in l){let U=l[T],P=A.target.uuid;P in U&&(U[P].dispose(),delete U[P])}}}function vv(i,t){function e(){let z=!1,ct=new Le,it=null,At=new Le(0,0,0,0);return{setMask:function(yt){it!==yt&&!z&&(i.colorMask(yt,yt,yt,yt),it=yt)},setLocked:function(yt){z=yt},setClear:function(yt,wt,Yt,le,mt){mt===!0&&(yt*=le,wt*=le,Yt*=le),ct.set(yt,wt,Yt,le),At.equals(ct)===!1&&(i.clearColor(yt,wt,Yt,le),At.copy(ct))},reset:function(){z=!1,it=null,At.set(-1,0,0,0)}}}function n(){let z=!1,ct=!1,it=null,At=null,yt=null;return{setReversed:function(wt){if(ct!==wt){let Yt=t.get("EXT_clip_control");wt?Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.ZERO_TO_ONE_EXT):Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.NEGATIVE_ONE_TO_ONE_EXT),ct=wt;let le=yt;yt=null,this.setClear(le)}},getReversed:function(){return ct},setTest:function(wt){wt?It(i.DEPTH_TEST):Kt(i.DEPTH_TEST)},setMask:function(wt){it!==wt&&!z&&(i.depthMask(wt),it=wt)},setFunc:function(wt){if(ct&&(wt=gp[wt]),At!==wt){switch(wt){case bc:i.depthFunc(i.NEVER);break;case Sc:i.depthFunc(i.ALWAYS);break;case Ec:i.depthFunc(i.LESS);break;case Or:i.depthFunc(i.LEQUAL);break;case Tc:i.depthFunc(i.EQUAL);break;case wc:i.depthFunc(i.GEQUAL);break;case Ac:i.depthFunc(i.GREATER);break;case Rc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}At=wt}},setLocked:function(wt){z=wt},setClear:function(wt){yt!==wt&&(yt=wt,ct&&(wt=1-wt),i.clearDepth(wt))},reset:function(){z=!1,it=null,At=null,yt=null,ct=!1}}}function s(){let z=!1,ct=null,it=null,At=null,yt=null,wt=null,Yt=null,le=null,mt=null;return{setTest:function($t){z||($t?It(i.STENCIL_TEST):Kt(i.STENCIL_TEST))},setMask:function($t){ct!==$t&&!z&&(i.stencilMask($t),ct=$t)},setFunc:function($t,oe,Pt){(it!==$t||At!==oe||yt!==Pt)&&(i.stencilFunc($t,oe,Pt),it=$t,At=oe,yt=Pt)},setOp:function($t,oe,Pt){(wt!==$t||Yt!==oe||le!==Pt)&&(i.stencilOp($t,oe,Pt),wt=$t,Yt=oe,le=Pt)},setLocked:function($t){z=$t},setClear:function($t){mt!==$t&&(i.clearStencil($t),mt=$t)},reset:function(){z=!1,ct=null,it=null,At=null,yt=null,wt=null,Yt=null,le=null,mt=null}}}let r=new e,a=new n,o=new s,c={},l=new WeakMap,u={},d={},h={},f=new WeakMap,p=[],y=null,m=!1,_=null,x=null,S=null,M=null,w=null,A=null,v=null,T=new Lt(0,0,0),U=0,P=!1,N=null,F=null,B=null,L=null,W=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,K=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(X)[1]),G=K>=1):X.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),G=K>=2);let nt=null,ot={},Nt=i.getParameter(i.SCISSOR_BOX),Ft=i.getParameter(i.VIEWPORT),q=new Le().fromArray(Nt),Mt=new Le().fromArray(Ft);function Bt(z,ct,it,At){let yt=new Uint8Array(4),wt=i.createTexture();i.bindTexture(z,wt),i.texParameteri(z,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(z,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Yt=0;Yt<it;Yt++)z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY?i.texImage3D(ct,0,i.RGBA,1,1,At,0,i.RGBA,i.UNSIGNED_BYTE,yt):i.texImage2D(ct+Yt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,yt);return wt}let Gt={};Gt[i.TEXTURE_2D]=Bt(i.TEXTURE_2D,i.TEXTURE_2D,1),Gt[i.TEXTURE_CUBE_MAP]=Bt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Gt[i.TEXTURE_2D_ARRAY]=Bt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Gt[i.TEXTURE_3D]=Bt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),It(i.DEPTH_TEST),a.setFunc(Or),Ot(!1),Ct(lu),It(i.CULL_FACE),bt($s);function It(z){u[z]!==!0&&(i.enable(z),u[z]=!0)}function Kt(z){u[z]!==!1&&(i.disable(z),u[z]=!1)}function Ue(z,ct){return h[z]!==ct?(i.bindFramebuffer(z,ct),h[z]=ct,z===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ct),z===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ct),!0):!1}function Jt(z,ct){let it=p,At=!1;if(z){it=f.get(ct),it===void 0&&(it=[],f.set(ct,it));let yt=z.textures;if(it.length!==yt.length||it[0]!==i.COLOR_ATTACHMENT0){for(let wt=0,Yt=yt.length;wt<Yt;wt++)it[wt]=i.COLOR_ATTACHMENT0+wt;it.length=yt.length,At=!0}}else it[0]!==i.BACK&&(it[0]=i.BACK,At=!0);At&&i.drawBuffers(it)}function pe(z){return y!==z?(i.useProgram(z),y=z,!0):!1}let Me={[js]:i.FUNC_ADD,[Bd]:i.FUNC_SUBTRACT,[zd]:i.FUNC_REVERSE_SUBTRACT};Me[kd]=i.MIN,Me[Hd]=i.MAX;let ut={[Gd]:i.ZERO,[Vd]:i.ONE,[Wd]:i.SRC_COLOR,[fu]:i.SRC_ALPHA,[Jd]:i.SRC_ALPHA_SATURATE,[Zd]:i.DST_COLOR,[qd]:i.DST_ALPHA,[Xd]:i.ONE_MINUS_SRC_COLOR,[du]:i.ONE_MINUS_SRC_ALPHA,[Kd]:i.ONE_MINUS_DST_COLOR,[Yd]:i.ONE_MINUS_DST_ALPHA,[$d]:i.CONSTANT_COLOR,[jd]:i.ONE_MINUS_CONSTANT_COLOR,[Qd]:i.CONSTANT_ALPHA,[tp]:i.ONE_MINUS_CONSTANT_ALPHA};function bt(z,ct,it,At,yt,wt,Yt,le,mt,$t){if(z===$s){m===!0&&(Kt(i.BLEND),m=!1);return}if(m===!1&&(It(i.BLEND),m=!0),z!==Fd){if(z!==_||$t!==P){if((x!==js||w!==js)&&(i.blendEquation(i.FUNC_ADD),x=js,w=js),$t)switch(z){case As:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jn:i.blendFunc(i.ONE,i.ONE);break;case hu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case uu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ie("WebGLState: Invalid blending: ",z);break}else switch(z){case As:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case hu:ie("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case uu:ie("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ie("WebGLState: Invalid blending: ",z);break}S=null,M=null,A=null,v=null,T.set(0,0,0),U=0,_=z,P=$t}return}yt=yt||ct,wt=wt||it,Yt=Yt||At,(ct!==x||yt!==w)&&(i.blendEquationSeparate(Me[ct],Me[yt]),x=ct,w=yt),(it!==S||At!==M||wt!==A||Yt!==v)&&(i.blendFuncSeparate(ut[it],ut[At],ut[wt],ut[Yt]),S=it,M=At,A=wt,v=Yt),(le.equals(T)===!1||mt!==U)&&(i.blendColor(le.r,le.g,le.b,mt),T.copy(le),U=mt),_=z,P=!1}function St(z,ct){z.side===kn?Kt(i.CULL_FACE):It(i.CULL_FACE);let it=z.side===ln;ct&&(it=!it),Ot(it),z.blending===As&&z.transparent===!1?bt($s):bt(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);let At=z.stencilWrite;o.setTest(At),At&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Xt(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?It(i.SAMPLE_ALPHA_TO_COVERAGE):Kt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ot(z){N!==z&&(z?i.frontFace(i.CW):i.frontFace(i.CCW),N=z)}function Ct(z){z!==Nd?(It(i.CULL_FACE),z!==F&&(z===lu?i.cullFace(i.BACK):z===Ud?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Kt(i.CULL_FACE),F=z}function se(z){z!==B&&(G&&i.lineWidth(z),B=z)}function Xt(z,ct,it){z?(It(i.POLYGON_OFFSET_FILL),(L!==ct||W!==it)&&(L=ct,W=it,a.getReversed()&&(ct=-ct,it=-it),i.polygonOffset(ct,it))):Kt(i.POLYGON_OFFSET_FILL)}function de(z){z?It(i.SCISSOR_TEST):Kt(i.SCISSOR_TEST)}function Ee(z){z===void 0&&(z=i.TEXTURE0+k-1),nt!==z&&(i.activeTexture(z),nt=z)}function Ce(z,ct,it){it===void 0&&(nt===null?it=i.TEXTURE0+k-1:it=nt);let At=ot[it];At===void 0&&(At={type:void 0,texture:void 0},ot[it]=At),(At.type!==z||At.texture!==ct)&&(nt!==it&&(i.activeTexture(it),nt=it),i.bindTexture(z,ct||Gt[z]),At.type=z,At.texture=ct)}function V(){let z=ot[nt];z!==void 0&&z.type!==void 0&&(i.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Ke(){try{i.compressedTexImage2D(...arguments)}catch(z){ie("WebGLState:",z)}}function ue(){try{i.compressedTexImage3D(...arguments)}catch(z){ie("WebGLState:",z)}}function Pe(){try{i.texSubImage2D(...arguments)}catch(z){ie("WebGLState:",z)}}function Et(){try{i.texSubImage3D(...arguments)}catch(z){ie("WebGLState:",z)}}function qe(){try{i.compressedTexSubImage2D(...arguments)}catch(z){ie("WebGLState:",z)}}function jt(){try{i.compressedTexSubImage3D(...arguments)}catch(z){ie("WebGLState:",z)}}function ne(){try{i.texStorage2D(...arguments)}catch(z){ie("WebGLState:",z)}}function D(){try{i.texStorage3D(...arguments)}catch(z){ie("WebGLState:",z)}}function E(){try{i.texImage2D(...arguments)}catch(z){ie("WebGLState:",z)}}function $(){try{i.texImage3D(...arguments)}catch(z){ie("WebGLState:",z)}}function gt(z){return d[z]!==void 0?d[z]:i.getParameter(z)}function at(z,ct){d[z]!==ct&&(i.pixelStorei(z,ct),d[z]=ct)}function xt(z){q.equals(z)===!1&&(i.scissor(z.x,z.y,z.z,z.w),q.copy(z))}function pt(z){Mt.equals(z)===!1&&(i.viewport(z.x,z.y,z.z,z.w),Mt.copy(z))}function rt(z,ct){let it=l.get(ct);it===void 0&&(it=new WeakMap,l.set(ct,it));let At=it.get(z);At===void 0&&(At=i.getUniformBlockIndex(ct,z.name),i.uniformBlockBinding(ct,At,At),it.set(z,At))}function st(z,ct,it){let yt=l.get(ct).get(z);c[yt]!==it&&(i.bindBufferBase(i.UNIFORM_BUFFER,yt,it),c[yt]=it)}function Tt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},d={},nt=null,ot={},h={},c={},f=new WeakMap,p=[],y=null,m=!1,_=null,x=null,S=null,M=null,w=null,A=null,v=null,T=new Lt(0,0,0),U=0,P=!1,N=null,F=null,B=null,L=null,W=null,q.set(0,0,i.canvas.width,i.canvas.height),Mt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:It,disable:Kt,bindFramebuffer:Ue,drawBuffers:Jt,useProgram:pe,setBlending:bt,setMaterial:St,setFlipSided:Ot,setCullFace:Ct,setLineWidth:se,setPolygonOffset:Xt,setScissorTest:de,activeTexture:Ee,bindTexture:Ce,unbindTexture:V,compressedTexImage2D:Ke,compressedTexImage3D:ue,texImage2D:E,texImage3D:$,pixelStorei:at,getParameter:gt,updateUBOMapping:rt,uniformBlockBinding:st,texStorage2D:ne,texStorage3D:D,texSubImage2D:Pe,texSubImage3D:Et,compressedTexSubImage2D:qe,compressedTexSubImage3D:jt,scissor:xt,viewport:pt,reset:Tt}}function Mv(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new dt,u=new WeakMap,d=new Set,h,f=new WeakMap,p=new Set,y=new FinalizationRegistry(D=>p.delete(D)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(D,E){return m?new OffscreenCanvas(D,E):La("canvas")}function x(D,E,$){let gt=1,at=ne(D);if((at.width>$||at.height>$)&&(gt=$/Math.max(at.width,at.height)),gt<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let xt=Math.floor(gt*at.width),pt=Math.floor(gt*at.height);h===void 0&&(h=_(xt,pt));let rt=E?_(xt,pt):h;return rt.width=xt,rt.height=pt,rt.getContext("2d").drawImage(D,0,0,xt,pt),Qt("WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+xt+"x"+pt+")."),rt}else return"data"in D&&Qt("WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),D;return D}function S(D){return D.generateMipmaps}function M(D){i.generateMipmap(D)}function w(D){return D.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?i.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function A(D,E,$,gt,at,xt=!1){if(D!==null){if(i[D]!==void 0)return i[D];Qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let pt;gt&&(pt=t.get("EXT_texture_norm16"),pt||Qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let rt=E;if(E===i.RED&&($===i.FLOAT&&(rt=i.R32F),$===i.HALF_FLOAT&&(rt=i.R16F),$===i.UNSIGNED_BYTE&&(rt=i.R8),$===i.UNSIGNED_SHORT&&pt&&(rt=pt.R16_EXT),$===i.SHORT&&pt&&(rt=pt.R16_SNORM_EXT)),E===i.RED_INTEGER&&($===i.UNSIGNED_BYTE&&(rt=i.R8UI),$===i.UNSIGNED_SHORT&&(rt=i.R16UI),$===i.UNSIGNED_INT&&(rt=i.R32UI),$===i.BYTE&&(rt=i.R8I),$===i.SHORT&&(rt=i.R16I),$===i.INT&&(rt=i.R32I)),E===i.RG&&($===i.FLOAT&&(rt=i.RG32F),$===i.HALF_FLOAT&&(rt=i.RG16F),$===i.UNSIGNED_BYTE&&(rt=i.RG8),$===i.UNSIGNED_SHORT&&pt&&(rt=pt.RG16_EXT),$===i.SHORT&&pt&&(rt=pt.RG16_SNORM_EXT)),E===i.RG_INTEGER&&($===i.UNSIGNED_BYTE&&(rt=i.RG8UI),$===i.UNSIGNED_SHORT&&(rt=i.RG16UI),$===i.UNSIGNED_INT&&(rt=i.RG32UI),$===i.BYTE&&(rt=i.RG8I),$===i.SHORT&&(rt=i.RG16I),$===i.INT&&(rt=i.RG32I)),E===i.RGB_INTEGER&&($===i.UNSIGNED_BYTE&&(rt=i.RGB8UI),$===i.UNSIGNED_SHORT&&(rt=i.RGB16UI),$===i.UNSIGNED_INT&&(rt=i.RGB32UI),$===i.BYTE&&(rt=i.RGB8I),$===i.SHORT&&(rt=i.RGB16I),$===i.INT&&(rt=i.RGB32I)),E===i.RGBA_INTEGER&&($===i.UNSIGNED_BYTE&&(rt=i.RGBA8UI),$===i.UNSIGNED_SHORT&&(rt=i.RGBA16UI),$===i.UNSIGNED_INT&&(rt=i.RGBA32UI),$===i.BYTE&&(rt=i.RGBA8I),$===i.SHORT&&(rt=i.RGBA16I),$===i.INT&&(rt=i.RGBA32I)),E===i.RGB&&($===i.UNSIGNED_SHORT&&pt&&(rt=pt.RGB16_EXT),$===i.SHORT&&pt&&(rt=pt.RGB16_SNORM_EXT),$===i.UNSIGNED_INT_5_9_9_9_REV&&(rt=i.RGB9_E5),$===i.UNSIGNED_INT_10F_11F_11F_REV&&(rt=i.R11F_G11F_B10F)),E===i.RGBA){let st=xt?Da:Ae.getTransfer(at);$===i.FLOAT&&(rt=i.RGBA32F),$===i.HALF_FLOAT&&(rt=i.RGBA16F),$===i.UNSIGNED_BYTE&&(rt=st===Be?i.SRGB8_ALPHA8:i.RGBA8),$===i.UNSIGNED_SHORT&&pt&&(rt=pt.RGBA16_EXT),$===i.SHORT&&pt&&(rt=pt.RGBA16_SNORM_EXT),$===i.UNSIGNED_SHORT_4_4_4_4&&(rt=i.RGBA4),$===i.UNSIGNED_SHORT_5_5_5_1&&(rt=i.RGB5_A1)}return(rt===i.R16F||rt===i.R32F||rt===i.RG16F||rt===i.RG32F||rt===i.RGBA16F||rt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function v(D,E){let $;return D?E===null||E===bi||E===er?$=i.DEPTH24_STENCIL8:E===Qn?$=i.DEPTH32F_STENCIL8:E===ta&&($=i.DEPTH24_STENCIL8,Qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===bi||E===er?$=i.DEPTH_COMPONENT24:E===Qn?$=i.DEPTH_COMPONENT32F:E===ta&&($=i.DEPTH_COMPONENT16),$}function T(D,E){return S(D)===!0||D.isFramebufferTexture&&D.minFilter!==_n&&D.minFilter!==cn?Math.log2(Math.max(E.width,E.height))+1:D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?E.mipmaps.length:1}function U(D){let E=new WeakRef(D);n.get(D).__ref=E,p.add(E),y.register(D,E,E)}function P(D){let E=n.get(D).__ref;E!==void 0&&(p.delete(E),y.unregister(E))}function N(D){B(D.target)}function F(D){L(D.target)}function B(D){D.removeEventListener("dispose",N),P(D),k(D),D.isVideoTexture&&u.delete(D),D.isHTMLTexture&&d.delete(D)}function L(D){D.removeEventListener("dispose",F),P(D),K(D)}function W(){for(let D of p){let E=D.deref();E!==void 0&&(E.isRenderTarget===!0?L(E):B(E))}p.clear(),d.clear()}function k(D){let E=n.get(D);if(E.__webglInit===void 0)return;let $=D.source,gt=f.get($);if(gt){let at=gt[E.__cacheKey];at.usedTimes--,at.usedTimes===0&&G(D),Object.keys(gt).length===0&&f.delete($)}n.remove(D)}function G(D){let E=n.get(D);i.deleteTexture(E.__webglTexture);let $=D.source,gt=f.get($);delete gt[E.__cacheKey],a.memory.textures--}function K(D){let E=n.get(D);E.__depthDisposeCallback&&E.__depthDisposeCallback();let $=D.depthTexture;if($&&$.renderTarget===D&&B($),D.isWebGLCubeRenderTarget)for(let at=0;at<6;at++){if(Array.isArray(E.__webglFramebuffer[at]))for(let xt=0;xt<E.__webglFramebuffer[at].length;xt++)i.deleteFramebuffer(E.__webglFramebuffer[at][xt]);else i.deleteFramebuffer(E.__webglFramebuffer[at]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[at])}else{if(Array.isArray(E.__webglFramebuffer))for(let at=0;at<E.__webglFramebuffer.length;at++)i.deleteFramebuffer(E.__webglFramebuffer[at]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let at=0;at<E.__webglColorRenderbuffer.length;at++)E.__webglColorRenderbuffer[at]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[at]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let gt=D.textures;for(let at=0,xt=gt.length;at<xt;at++){let pt=n.get(gt[at]);pt.__webglTexture&&(i.deleteTexture(pt.__webglTexture),a.memory.textures--),n.remove(gt[at])}n.remove(D)}let X=0;function nt(){X=0}function ot(){return X}function Nt(D){X=D}function Ft(){let D=X;return D>=s.maxTextures&&Qt("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,D}function q(D){let E=[];return E.push(D.wrapS),E.push(D.wrapT),E.push(D.wrapR||0),E.push(D.magFilter),E.push(D.minFilter),E.push(D.anisotropy),E.push(D.internalFormat),E.push(D.format),E.push(D.type),E.push(D.generateMipmaps),E.push(D.mipmapsAutoUpdate),E.push(D.premultiplyAlpha),E.push(D.flipY),E.push(D.unpackAlignment),E.push(D.colorSpace),E.join()}function Mt(D,E){let $=n.get(D);if(D.isVideoTexture&&qe(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&$.__version!==D.version){let gt=D.image;if(gt===null)Qt("WebGLRenderer: Texture marked for update but no image data found.");else if(gt.complete===!1)Qt("WebGLRenderer: Texture marked for update but image is incomplete");else{St($,D,E);return}}else D.isExternalTexture&&($.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,$.__webglTexture,i.TEXTURE0+E)}function Bt(D,E){let $=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&$.__version!==D.version){St($,D,E);return}else D.isExternalTexture&&($.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,$.__webglTexture,i.TEXTURE0+E)}function Gt(D,E){let $=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&$.__version!==D.version){St($,D,E);return}e.bindTexture(i.TEXTURE_3D,$.__webglTexture,i.TEXTURE0+E)}function It(D,E){let $=n.get(D);if(D.version>0&&$.__version!==D.version){Ot($,D,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture,i.TEXTURE0+E)}let Kt={[Fr]:i.REPEAT,[Ai]:i.CLAMP_TO_EDGE,[Cc]:i.MIRRORED_REPEAT},Ue={[_n]:i.NEAREST,[sp]:i.NEAREST_MIPMAP_NEAREST,[fo]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[al]:i.LINEAR_MIPMAP_NEAREST,[Mi]:i.LINEAR_MIPMAP_LINEAR},Jt={[cp]:i.NEVER,[Cu]:i.ALWAYS,[lp]:i.LESS,[Au]:i.LEQUAL,[hp]:i.EQUAL,[Ru]:i.GEQUAL,[up]:i.GREATER,[fp]:i.NOTEQUAL};function pe(D,E){if(E.type===Qn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===cn||E.magFilter===al||E.magFilter===fo||E.magFilter===Mi||E.minFilter===cn||E.minFilter===al||E.minFilter===fo||E.minFilter===Mi)&&Qt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(D,i.TEXTURE_WRAP_S,Kt[E.wrapS]),i.texParameteri(D,i.TEXTURE_WRAP_T,Kt[E.wrapT]),(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)&&i.texParameteri(D,i.TEXTURE_WRAP_R,Kt[E.wrapR]),i.texParameteri(D,i.TEXTURE_MAG_FILTER,Ue[E.magFilter]),i.texParameteri(D,i.TEXTURE_MIN_FILTER,Ue[E.minFilter]),E.compareFunction&&(i.texParameteri(D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(D,i.TEXTURE_COMPARE_FUNC,Jt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===_n||E.minFilter!==fo&&E.minFilter!==Mi||E.type===Qn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let $=t.get("EXT_texture_filter_anisotropic");i.texParameterf(D,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function Me(D,E){let $=!1;D.__webglInit===void 0&&(D.__webglInit=!0,E.addEventListener("dispose",N),U(E));let gt=E.source,at=f.get(gt);at===void 0&&(at={},f.set(gt,at));let xt=q(E);if(xt!==D.__cacheKey){at[xt]===void 0&&(at[xt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,$=!0),at[xt].usedTimes++;let pt=at[D.__cacheKey];pt!==void 0&&(at[D.__cacheKey].usedTimes--,pt.usedTimes===0&&G(E)),D.__cacheKey=xt,D.__webglTexture=at[xt].texture}return $}function ut(D,E,$){return Math.floor(Math.floor(D/$)/E)}function bt(D,E,$,gt){let xt=D.updateRanges;if(xt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,$,gt,E.data);else{xt.sort((z,ct)=>z.start-ct.start);let pt=0;for(let z=1;z<xt.length;z++){let ct=xt[pt],it=xt[z],At=ct.start+ct.count,yt=ut(it.start,E.width,4),wt=ut(ct.start,E.width,4);it.start<=At+1&&yt===wt&&ut(it.start+it.count-1,E.width,4)===yt?ct.count=Math.max(ct.count,it.start+it.count-ct.start):(++pt,xt[pt]=it)}xt.length=pt+1;let rt=e.getParameter(i.UNPACK_ROW_LENGTH),st=e.getParameter(i.UNPACK_SKIP_PIXELS),Tt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let z=0,ct=xt.length;z<ct;z++){let it=xt[z],At=Math.floor(it.start/4),yt=Math.ceil(it.count/4),wt=At%E.width,Yt=Math.floor(At/E.width),le=yt,mt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,wt),e.pixelStorei(i.UNPACK_SKIP_ROWS,Yt),e.texSubImage2D(i.TEXTURE_2D,0,wt,Yt,le,mt,$,gt,E.data)}D.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,rt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,st),e.pixelStorei(i.UNPACK_SKIP_ROWS,Tt)}}function St(D,E,$){let gt=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(gt=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(gt=i.TEXTURE_3D);let at=Me(D,E),xt=E.source;e.bindTexture(gt,D.__webglTexture,i.TEXTURE0+$);let pt=n.get(xt);if(xt.version!==pt.__version||at===!0){if(e.activeTexture(i.TEXTURE0+$),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let mt=Ae.getPrimaries(Ae.workingColorSpace),$t=E.colorSpace===ss?null:Ae.getPrimaries(E.colorSpace),oe=E.colorSpace===ss||mt===$t?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe)}e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let st=x(E.image,!1,s.maxTextureSize);st=jt(E,st);let Tt=r.convert(E.format,E.colorSpace),z=r.convert(E.type),ct=A(E.internalFormat,Tt,z,E.normalized,E.colorSpace,E.isVideoTexture);pe(gt,E);let it,At=E.mipmaps,yt=E.isVideoTexture!==!0,wt=pt.__version===void 0||at===!0,Yt=xt.dataReady,le=T(E,st);if(E.isDepthTexture)ct=v(E.format===is,E.type),wt&&(yt?e.texStorage2D(i.TEXTURE_2D,1,ct,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,ct,st.width,st.height,0,Tt,z,null));else if(E.isDataTexture)if(At.length>0){yt&&wt&&e.texStorage2D(i.TEXTURE_2D,le,ct,At[0].width,At[0].height);for(let mt=0,$t=At.length;mt<$t;mt++)it=At[mt],yt?Yt&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,it.width,it.height,Tt,z,it.data):e.texImage2D(i.TEXTURE_2D,mt,ct,it.width,it.height,0,Tt,z,it.data);E.generateMipmaps=!1}else yt?(wt&&e.texStorage2D(i.TEXTURE_2D,le,ct,st.width,st.height),Yt&&bt(E,st,Tt,z)):e.texImage2D(i.TEXTURE_2D,0,ct,st.width,st.height,0,Tt,z,st.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){yt&&wt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,le,ct,At[0].width,At[0].height,st.depth);for(let mt=0,$t=At.length;mt<$t;mt++)if(it=At[mt],E.format!==li)if(Tt!==null)if(yt){if(Yt)if(E.layerUpdates.size>0){let oe=Hu(it.width,it.height,E.format,E.type);for(let Pt of E.layerUpdates){let Ie=it.data.subarray(Pt*oe/it.data.BYTES_PER_ELEMENT,(Pt+1)*oe/it.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,Pt,it.width,it.height,1,Tt,Ie)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,0,it.width,it.height,st.depth,Tt,it.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,mt,ct,it.width,it.height,st.depth,0,it.data,0,0);else Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else yt?Yt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,0,it.width,it.height,st.depth,Tt,z,it.data):e.texImage3D(i.TEXTURE_2D_ARRAY,mt,ct,it.width,it.height,st.depth,0,Tt,z,it.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{yt&&wt&&e.texStorage2D(i.TEXTURE_2D,le,ct,At[0].width,At[0].height);for(let mt=0,$t=At.length;mt<$t;mt++)it=At[mt],E.format!==li?Tt!==null?yt?Yt&&e.compressedTexSubImage2D(i.TEXTURE_2D,mt,0,0,it.width,it.height,Tt,it.data):e.compressedTexImage2D(i.TEXTURE_2D,mt,ct,it.width,it.height,0,it.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):yt?Yt&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,it.width,it.height,Tt,z,it.data):e.texImage2D(i.TEXTURE_2D,mt,ct,it.width,it.height,0,Tt,z,it.data)}else if(E.isDataArrayTexture)if(yt){if(wt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,le,ct,st.width,st.height,st.depth),Yt)if(E.layerUpdates.size>0){let mt=Hu(st.width,st.height,E.format,E.type);for(let $t of E.layerUpdates){let oe=st.data.subarray($t*mt/st.data.BYTES_PER_ELEMENT,($t+1)*mt/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,$t,st.width,st.height,1,Tt,z,oe)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,Tt,z,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ct,st.width,st.height,st.depth,0,Tt,z,st.data);else if(E.isData3DTexture)yt?(wt&&e.texStorage3D(i.TEXTURE_3D,le,ct,st.width,st.height,st.depth),Yt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,Tt,z,st.data)):e.texImage3D(i.TEXTURE_3D,0,ct,st.width,st.height,st.depth,0,Tt,z,st.data);else if(E.isFramebufferTexture){if(wt)if(yt)e.texStorage2D(i.TEXTURE_2D,le,ct,st.width,st.height);else{let mt=st.width,$t=st.height;for(let oe=0;oe<le;oe++)e.texImage2D(i.TEXTURE_2D,oe,ct,mt,$t,0,Tt,z,null),mt>>=1,$t>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in i){let mt=i.canvas;if(mt.hasAttribute("layoutsubtree")||mt.setAttribute("layoutsubtree","true"),st.parentNode!==mt){mt.appendChild(st),d.add(E),mt.onpaint=$t=>{let oe=$t.changedElements;for(let Pt of d)oe.includes(Pt.image)&&(Pt.needsUpdate=!0)},mt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,st);else{let oe=i.RGBA,Pt=i.RGBA,Ie=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,oe,Pt,Ie,st)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(At.length>0){if(yt&&wt){let mt=ne(At[0]);e.texStorage2D(i.TEXTURE_2D,le,ct,mt.width,mt.height)}for(let mt=0,$t=At.length;mt<$t;mt++)it=At[mt],yt?Yt&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,Tt,z,it):e.texImage2D(i.TEXTURE_2D,mt,ct,Tt,z,it);E.generateMipmaps=!1}else if(yt){if(wt){let mt=ne(st);e.texStorage2D(i.TEXTURE_2D,le,ct,mt.width,mt.height)}Yt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Tt,z,st)}else e.texImage2D(i.TEXTURE_2D,0,ct,Tt,z,st);S(E)&&E.mipmapsAutoUpdate===!0&&M(gt),pt.__version=xt.version,E.onUpdate&&E.onUpdate(E)}D.__version=E.version}function Ot(D,E,$){if(E.image.length!==6)return;let gt=Me(D,E),at=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+$);let xt=n.get(at);if(at.version!==xt.__version||gt===!0){e.activeTexture(i.TEXTURE0+$);let pt=Ae.getPrimaries(Ae.workingColorSpace),rt=E.colorSpace===ss?null:Ae.getPrimaries(E.colorSpace),st=E.colorSpace===ss||pt===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let Tt=E.isCompressedTexture||E.image[0].isCompressedTexture,z=E.image[0]&&E.image[0].isDataTexture,ct=[];for(let Pt=0;Pt<6;Pt++)!Tt&&!z?ct[Pt]=x(E.image[Pt],!0,s.maxCubemapSize):ct[Pt]=z?E.image[Pt].image:E.image[Pt],ct[Pt]=jt(E,ct[Pt]);let it=ct[0],At=r.convert(E.format,E.colorSpace),yt=r.convert(E.type),wt=A(E.internalFormat,At,yt,E.normalized,E.colorSpace),Yt=E.isVideoTexture!==!0,le=xt.__version===void 0||gt===!0,mt=at.dataReady,$t=T(E,it);pe(i.TEXTURE_CUBE_MAP,E);let oe;if(E.isDepthTexture){if(wt=v(E.format===is,E.type),le)if(Yt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,wt,it.width,it.height);else for(let Pt=0;Pt<6;Pt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,wt,it.width,it.height,0,At,yt,null)}else if(Tt){Yt&&le&&e.texStorage2D(i.TEXTURE_CUBE_MAP,$t,wt,it.width,it.height);for(let Pt=0;Pt<6;Pt++){oe=ct[Pt].mipmaps;for(let Ie=0;Ie<oe.length;Ie++){let We=oe[Ie];E.format!==li?At!==null?Yt?mt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie,0,0,We.width,We.height,At,We.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie,wt,We.width,We.height,0,We.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Yt?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie,0,0,We.width,We.height,At,yt,We.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie,wt,We.width,We.height,0,At,yt,We.data)}}}else{if(oe=E.mipmaps,Yt&&le){oe.length>0&&$t++;let Pt=ne(ct[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,$t,wt,Pt.width,Pt.height)}for(let Pt=0;Pt<6;Pt++)if(z){Yt?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,ct[Pt].width,ct[Pt].height,At,yt,ct[Pt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,wt,ct[Pt].width,ct[Pt].height,0,At,yt,ct[Pt].data);for(let Ie=0;Ie<oe.length;Ie++){let ui=oe[Ie].image[Pt].image;Yt?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie+1,0,0,ui.width,ui.height,At,yt,ui.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie+1,wt,ui.width,ui.height,0,At,yt,ui.data)}}else{Yt?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,At,yt,ct[Pt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,wt,At,yt,ct[Pt]);for(let Ie=0;Ie<oe.length;Ie++){let We=oe[Ie];Yt?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie+1,0,0,At,yt,We.image[Pt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,Ie+1,wt,At,yt,We.image[Pt])}}}S(E)&&E.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),xt.__version=at.version,E.onUpdate&&E.onUpdate(E)}D.__version=E.version}function Ct(D,E,$,gt,at,xt){let pt=r.convert($.format,$.colorSpace),rt=r.convert($.type),st=A($.internalFormat,pt,rt,$.normalized,$.colorSpace),Tt=n.get(E),z=n.get($);if(z.__renderTarget=E,!Tt.__hasExternalTextures){let ct=Math.max(1,E.width>>xt),it=Math.max(1,E.height>>xt);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,xt,st,ct,it,E.depth,0,pt,rt,null):e.texImage2D(at,xt,st,ct,it,0,pt,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,D),Et(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,at,z.__webglTexture,0,Pe(E)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,gt,at,z.__webglTexture,xt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function se(D,E,$){if(i.bindRenderbuffer(i.RENDERBUFFER,D),E.depthBuffer){let gt=E.depthTexture,at=gt&&gt.isDepthTexture?gt.type:null,xt=v(E.stencilBuffer,at),pt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Et(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(E),xt,E.width,E.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(E),xt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,xt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,D)}else{let gt=E.textures;for(let at=0;at<gt.length;at++){let xt=gt[at],pt=r.convert(xt.format,xt.colorSpace),rt=r.convert(xt.type),st=A(xt.internalFormat,pt,rt,xt.normalized,xt.colorSpace);Et(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(E),st,E.width,E.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(E),st,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,st,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Xt(D,E,$){let gt=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,D),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let at=n.get(E.depthTexture);at.__renderTarget=E;let xt=gt?E.depthTexture.image[0]:E.depthTexture.image;(!at.__webglTexture||xt.width!==E.width||xt.height!==E.height)&&(xt.width=E.width,xt.height=E.height,E.depthTexture.needsUpdate=!0),gt?It(E.depthTexture,0):Mt(E.depthTexture,0);let pt=at.__webglTexture,rt=Pe(E),st=gt?i.TEXTURE_CUBE_MAP_POSITIVE_X+$:i.TEXTURE_2D,Tt=E.depthTexture.format===is?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===Qi)Et(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Tt,st,pt,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Tt,st,pt,0);else if(E.depthTexture.format===is)Et(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Tt,st,pt,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Tt,st,pt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function de(D){let E=n.get(D),$=D.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==D.depthTexture){let gt=D.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),gt){let at=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,gt.removeEventListener("dispose",at)};gt.addEventListener("dispose",at),E.__depthDisposeCallback=at}E.__boundDepthTexture=gt}if(D.depthTexture&&!E.__autoAllocateDepthBuffer)if($)for(let gt=0;gt<6;gt++)Xt(E.__webglFramebuffer[gt],D,gt);else D.texture.mipmaps.length>0?Xt(E.__webglFramebuffer[0],D,0):Xt(E.__webglFramebuffer,D,0);else if($){E.__webglDepthbuffer=[];for(let gt=0;gt<6;gt++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[gt]),E.__webglDepthbuffer[gt]===void 0)E.__webglDepthbuffer[gt]=i.createRenderbuffer(),se(E.__webglDepthbuffer[gt],D,!1);else{let at=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=E.__webglDepthbuffer[gt];i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,xt)}}else if(D.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),se(E.__webglDepthbuffer,D,!1);else{let at=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,xt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ee(D,E,$){let gt=n.get(D);E!==void 0&&Ct(gt.__webglFramebuffer,D,D.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),$!==void 0&&de(D)}function Ce(D){let E=D.texture,$=n.get(D),gt=n.get(E);D.addEventListener("dispose",F),U(D);let at=D.textures,xt=D.isWebGLCubeRenderTarget===!0,pt=at.length>1;if(pt||(gt.__webglTexture===void 0&&(gt.__webglTexture=i.createTexture()),gt.__version=E.version,a.memory.textures++),xt){$.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(E.mipmaps.length>0){$.__webglFramebuffer[rt]=[];for(let st=0;st<E.mipmaps.length;st++)$.__webglFramebuffer[rt][st]=i.createFramebuffer()}else $.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(E.mipmaps.length>0){$.__webglFramebuffer=[];for(let rt=0;rt<E.mipmaps.length;rt++)$.__webglFramebuffer[rt]=i.createFramebuffer()}else $.__webglFramebuffer=i.createFramebuffer();if(pt)for(let rt=0,st=at.length;rt<st;rt++){let Tt=n.get(at[rt]);Tt.__webglTexture===void 0&&(Tt.__webglTexture=i.createTexture(),a.memory.textures++)}if(D.samples>0&&Et(D)===!1){$.__webglMultisampledFramebuffer=i.createFramebuffer(),$.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let rt=0;rt<at.length;rt++){let st=at[rt];$.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,$.__webglColorRenderbuffer[rt]);let Tt=r.convert(st.format,st.colorSpace),z=r.convert(st.type),ct=A(st.internalFormat,Tt,z,st.normalized,st.colorSpace,D.isXRRenderTarget===!0),it=Pe(D);i.renderbufferStorageMultisample(i.RENDERBUFFER,it,ct,D.width,D.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,$.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),D.depthBuffer&&($.__webglDepthRenderbuffer=i.createRenderbuffer(),se($.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xt){e.bindTexture(i.TEXTURE_CUBE_MAP,gt.__webglTexture),pe(i.TEXTURE_CUBE_MAP,E);for(let rt=0;rt<6;rt++)if(E.mipmaps.length>0)for(let st=0;st<E.mipmaps.length;st++)Ct($.__webglFramebuffer[rt][st],D,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,st);else Ct($.__webglFramebuffer[rt],D,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);S(E)?M(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(pt){for(let rt=0,st=at.length;rt<st;rt++){let Tt=at[rt],z=n.get(Tt),ct=i.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(ct=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ct,z.__webglTexture),pe(ct,Tt),Ct($.__webglFramebuffer,D,Tt,i.COLOR_ATTACHMENT0+rt,ct,0),S(Tt)&&M(ct)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(rt=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,gt.__webglTexture),pe(rt,E),E.mipmaps.length>0)for(let st=0;st<E.mipmaps.length;st++)Ct($.__webglFramebuffer[st],D,E,i.COLOR_ATTACHMENT0,rt,st);else Ct($.__webglFramebuffer,D,E,i.COLOR_ATTACHMENT0,rt,0);S(E)?M(rt):E.mipmaps.length>0&&i.texParameteri(rt,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}D.depthBuffer&&de(D)}function V(D){let E=D.textures;for(let $=0,gt=E.length;$<gt;$++){let at=E[$];if(S(at)&&at.mipmapsAutoUpdate===!0){let xt=w(D),pt=n.get(at).__webglTexture;e.bindTexture(xt,pt),M(xt),e.unbindTexture()}}}let Ke=[];function ue(D){if(D.samples>0){if(Et(D)===!1){let E=D.textures,$=D.width,gt=D.height,at=i.COLOR_BUFFER_BIT,xt=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=n.get(D),rt=E.length>1;if(rt)for(let Tt=0;Tt<E.length;Tt++)e.bindFramebuffer(i.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,pt.__webglMultisampledFramebuffer),D.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,pt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let Tt=0;Tt<E.length;Tt++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,pt.__webglColorRenderbuffer[Tt]);let z=n.get(E[Tt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,z,0)}i.blitFramebuffer(0,0,$,gt,0,0,$,gt,at,i.NEAREST),c===!0&&(Ke.length=0,Ke.push(i.COLOR_ATTACHMENT0+Tt),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&Ke.push(xt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ke))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let Tt=0;Tt<E.length;Tt++){e.bindFramebuffer(i.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,pt.__webglColorRenderbuffer[Tt]);let z=n.get(E[Tt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,z,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,pt.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&c){let E=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function Pe(D){return Math.min(s.maxSamples,D.samples)}function Et(D){let E=n.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function qe(D){let E=a.render.frame;u.get(D)!==E&&(u.set(D,E),D.update())}function jt(D,E){let $=D.colorSpace,gt=D.format,at=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||$!==Ia&&$!==ss&&(Ae.getTransfer($)===Be?(gt!==li||at!==Hn)&&Qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ie("WebGLTextures: Unsupported texture color space:",$)),E}function ne(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(l.width=D.naturalWidth||D.width,l.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(l.width=D.displayWidth,l.height=D.displayHeight):(l.width=D.width,l.height=D.height),l}this.allocateTextureUnit=Ft,this.resetTextureUnits=nt,this.getTextureUnits=ot,this.setTextureUnits=Nt,this.setTexture2D=Mt,this.setTexture2DArray=Bt,this.setTexture3D=Gt,this.setTextureCube=It,this.rebindTextures=Ee,this.setupRenderTarget=Ce,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=ue,this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=Ct,this.useMultisampledRTT=Et,this.dispose=W}function bv(i,t){function e(n,s=ss){let r,a=Ae.getTransfer(s);if(n===Hn)return i.UNSIGNED_BYTE;if(n===cl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ll)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Su)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Eu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Mu)return i.BYTE;if(n===bu)return i.SHORT;if(n===ta)return i.UNSIGNED_SHORT;if(n===ol)return i.INT;if(n===bi)return i.UNSIGNED_INT;if(n===Qn)return i.FLOAT;if(n===ti)return i.HALF_FLOAT;if(n===Tu)return i.ALPHA;if(n===wu)return i.RGB;if(n===li)return i.RGBA;if(n===Qi)return i.DEPTH_COMPONENT;if(n===is)return i.DEPTH_STENCIL;if(n===ea)return i.RED;if(n===hl)return i.RED_INTEGER;if(n===Rs)return i.RG;if(n===ul)return i.RG_INTEGER;if(n===fl)return i.RGBA_INTEGER;if(n===po||n===mo||n===go||n===_o)if(a===Be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===po)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===po)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_o)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===dl||n===pl||n===ml||n===gl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===dl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===pl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ml)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===gl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===_l||n===xl||n===yl||n===vl||n===Ml||n===xo||n===bl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===_l||n===xl)return a===Be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===yl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===vl)return r.COMPRESSED_R11_EAC;if(n===Ml)return r.COMPRESSED_SIGNED_R11_EAC;if(n===xo)return r.COMPRESSED_RG11_EAC;if(n===bl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Sl||n===El||n===Tl||n===wl||n===Al||n===Rl||n===Cl||n===Pl||n===Il||n===Dl||n===Ll||n===Nl||n===Ul||n===Ol)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Sl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===El)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Tl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Al)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Rl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Cl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Pl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Il)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Dl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ll)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Nl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ul)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ol)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fl||n===Bl||n===zl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Fl)return a===Be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Bl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===zl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kl||n===Hl||n===yo||n===Gl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===kl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Hl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Gl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===er?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Sv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ev=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ef=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Xa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new xn({vertexShader:Sv,fragmentShader:Ev,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ye(new oi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},nf=class extends _i{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,d=null,h=null,f=null,p=null,y=typeof XRWebGLBinding<"u",m=new ef,_={},x=e.getContextAttributes(),S=null,M=null,w=[],A=[],v=new dt,T=null,U=null,P=new gn;P.viewport=new Le;let N=new gn;N.viewport=new Le;let F=[P,N],B=new el,L=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Mt=w[q];return Mt===void 0&&(Mt=new Vr,w[q]=Mt),Mt.getTargetRaySpace()},this.getControllerGrip=function(q){let Mt=w[q];return Mt===void 0&&(Mt=new Vr,w[q]=Mt),Mt.getGripSpace()},this.getHand=function(q){let Mt=w[q];return Mt===void 0&&(Mt=new Vr,w[q]=Mt),Mt.getHandSpace()};function k(q){let Mt=A.indexOf(q.inputSource);if(Mt===-1)return;let Bt=w[Mt];Bt!==void 0&&(Bt.update(q.inputSource,q.frame,l||a),Bt.dispatchEvent({type:q.type,data:q.inputSource}))}function G(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",K);for(let q=0;q<w.length;q++){let Mt=A[q];Mt!==null&&(A[q]=null,w[q].disconnect(Mt))}L=null,W=null,m.reset();for(let q in _)delete _[q];if(t.setRenderTarget(S),f=null,h=null,d=null,s=null,M=null,Ft.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(v.width,v.height,!1),U!==null){let q=U.camera;q.fov=U.fov,q.zoom=U.zoom,q.updateProjectionMatrix(),U=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&Qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&y&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",G),s.addEventListener("inputsourceschange",K),x.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(v),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Bt=null,Gt=null,It=null;x.depth&&(It=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Bt=x.stencil?is:Qi,Gt=x.stencil?er:bi);let Kt={colorFormat:e.RGBA8,depthFormat:It,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Kt),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),M=new Yn(h.textureWidth,h.textureHeight,{format:li,type:Hn,depthTexture:new ns(h.textureWidth,h.textureHeight,Gt,void 0,void 0,void 0,void 0,void 0,void 0,Bt),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Bt={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Bt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Yn(f.framebufferWidth,f.framebufferHeight,{format:li,type:Hn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ft.setContext(s),Ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(q){for(let Mt=0;Mt<q.removed.length;Mt++){let Bt=q.removed[Mt],Gt=A.indexOf(Bt);Gt>=0&&(A[Gt]=null,w[Gt].disconnect(Bt))}for(let Mt=0;Mt<q.added.length;Mt++){let Bt=q.added[Mt],Gt=A.indexOf(Bt);if(Gt===-1){for(let Kt=0;Kt<w.length;Kt++)if(Kt>=A.length){A.push(Bt),Gt=Kt;break}else if(A[Kt]===null){A[Kt]=Bt,Gt=Kt;break}if(Gt===-1)break}let It=w[Gt];It&&It.connect(Bt)}}function X(q,Mt){Mt===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Mt.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let Mt=q.near,Bt=q.far;m.texture!==null&&(m.depthNear>0&&(Mt=m.depthNear),m.depthFar>0&&(Bt=m.depthFar)),B.near=N.near=P.near=Mt,B.far=N.far=P.far=Bt,(L!==B.near||W!==B.far)&&(s.updateRenderState({depthNear:B.near,depthFar:B.far}),L=B.near,W=B.far),B.layers.mask=q.layers.mask|6,P.layers.mask=B.layers.mask&-5,N.layers.mask=B.layers.mask&-3;let Gt=q.parent,It=B.cameras;X(B,Gt);for(let Kt=0;Kt<It.length;Kt++)X(It[Kt],Gt);B.projectionMatrix.copy(P.projectionMatrix),B.projectionMatrixInverse.copy(P.projectionMatrixInverse),U===null&&q.isPerspectiveCamera&&(U={camera:q,fov:q.fov,zoom:q.zoom}),nt(q,B,Gt)};function nt(q,Mt,Bt){Bt===null?q.matrix.copy(Mt.matrixWorld):(q.matrix.copy(Bt.matrixWorld),q.matrix.invert(),q.matrix.multiply(Mt.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Mt.projectionMatrix),q.projectionMatrixInverse.copy(Mt.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=kr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(h===null&&f===null))return c},this.setFoveation=function(q){c=q,h!==null&&(h.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(B)},this.getCameraTexture=function(q){return _[q]};let ot=null;function Nt(q,Mt){if(u=Mt.getViewerPose(l||a),p=Mt,u!==null){let Bt=u.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Gt=!1;Bt.length!==B.cameras.length&&(B.cameras.length=0,Gt=!0);for(let Jt=0;Jt<Bt.length;Jt++){let pe=Bt[Jt],Me=null;if(f!==null)Me=f.getViewport(pe);else{let bt=d.getViewSubImage(h,pe);Me=bt.viewport,Jt===0&&(t.setRenderTargetTextures(M,bt.colorTexture,bt.depthStencilTexture),t.setRenderTarget(M))}let ut=F[Jt];ut===void 0&&(ut=new gn,ut.layers.enable(Jt),ut.viewport=new Le,F[Jt]=ut),ut.matrix.fromArray(pe.transform.matrix),ut.matrix.decompose(ut.position,ut.quaternion,ut.scale),ut.projectionMatrix.fromArray(pe.projectionMatrix),ut.projectionMatrixInverse.copy(ut.projectionMatrix).invert(),ut.viewport.set(Me.x,Me.y,Me.width,Me.height),Jt===0&&(B.matrix.copy(ut.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Gt===!0&&B.cameras.push(ut)}let It=s.enabledFeatures;if(It&&It.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){d=n.getBinding();let Jt=d.getDepthInformation(Bt[0]);Jt&&Jt.isValid&&Jt.texture&&m.init(Jt,s.renderState)}if(It&&It.includes("camera-access")&&y){t.state.unbindTexture(),d=n.getBinding();for(let Jt=0;Jt<Bt.length;Jt++){let pe=Bt[Jt].camera;if(pe){let Me=_[pe];Me||(Me=new Xa,_[pe]=Me);let ut=d.getCameraImage(pe);Me.sourceTexture=ut}}}}for(let Bt=0;Bt<w.length;Bt++){let Gt=A[Bt],It=w[Bt];Gt!==null&&It!==void 0&&It.update(Gt,Mt,l||a)}ot&&ot(q,Mt),Mt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Mt}),p=null}let Ft=new Yp;Ft.setAnimationLoop(Nt),this.setAnimationLoop=function(q){ot=q},this.dispose=function(){}}},Tv=new qt,im=new re;im.set(-1,0,0,0,1,0,0,0,1);function wv(i,t){function e(m,_){m.matrixAutoUpdate===!0&&m.updateMatrix(),_.value.copy(m.matrix)}function n(m,_){_.color.getRGB(m.fogColor.value,Bu(i)),_.isFog?(m.fogNear.value=_.near,m.fogFar.value=_.far):_.isFogExp2&&(m.fogDensity.value=_.density)}function s(m,_,x,S,M){_.isNodeMaterial?_.uniformsNeedUpdate=!1:_.isMeshBasicMaterial?r(m,_):_.isMeshLambertMaterial?(r(m,_),_.envMap&&(m.envMapIntensity.value=_.envMapIntensity)):_.isMeshToonMaterial?(r(m,_),d(m,_)):_.isMeshPhongMaterial?(r(m,_),u(m,_),_.envMap&&(m.envMapIntensity.value=_.envMapIntensity)):_.isMeshStandardMaterial?(r(m,_),h(m,_),_.isMeshPhysicalMaterial&&f(m,_,M)):_.isMeshMatcapMaterial?(r(m,_),p(m,_)):_.isMeshDepthMaterial?r(m,_):_.isMeshDistanceMaterial?(r(m,_),y(m,_)):_.isMeshNormalMaterial?r(m,_):_.isLineBasicMaterial?(a(m,_),_.isLineDashedMaterial&&o(m,_)):_.isPointsMaterial?c(m,_,x,S):_.isSpriteMaterial?l(m,_):_.isShadowMaterial?(m.color.value.copy(_.color),m.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function r(m,_){m.opacity.value=_.opacity,_.color&&m.diffuse.value.copy(_.color),_.emissive&&m.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(m.map.value=_.map,e(_.map,m.mapTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,e(_.alphaMap,m.alphaMapTransform)),_.bumpMap&&(m.bumpMap.value=_.bumpMap,e(_.bumpMap,m.bumpMapTransform),m.bumpScale.value=_.bumpScale,_.side===ln&&(m.bumpScale.value*=-1)),_.normalMap&&(m.normalMap.value=_.normalMap,e(_.normalMap,m.normalMapTransform),m.normalScale.value.copy(_.normalScale),_.side===ln&&m.normalScale.value.negate()),_.displacementMap&&(m.displacementMap.value=_.displacementMap,e(_.displacementMap,m.displacementMapTransform),m.displacementScale.value=_.displacementScale,m.displacementBias.value=_.displacementBias),_.emissiveMap&&(m.emissiveMap.value=_.emissiveMap,e(_.emissiveMap,m.emissiveMapTransform)),_.specularMap&&(m.specularMap.value=_.specularMap,e(_.specularMap,m.specularMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest);let x=t.get(_),S=x.envMap,M=x.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Tv.makeRotationFromEuler(M)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(im),m.reflectivity.value=_.reflectivity,m.ior.value=_.ior,m.refractionRatio.value=_.refractionRatio),_.lightMap&&(m.lightMap.value=_.lightMap,m.lightMapIntensity.value=_.lightMapIntensity,e(_.lightMap,m.lightMapTransform)),_.aoMap&&(m.aoMap.value=_.aoMap,m.aoMapIntensity.value=_.aoMapIntensity,e(_.aoMap,m.aoMapTransform))}function a(m,_){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,_.map&&(m.map.value=_.map,e(_.map,m.mapTransform))}function o(m,_){m.dashSize.value=_.dashSize,m.totalSize.value=_.dashSize+_.gapSize,m.scale.value=_.scale}function c(m,_,x,S){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,m.size.value=_.size*x,m.scale.value=S*.5,_.map&&(m.map.value=_.map,e(_.map,m.uvTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,e(_.alphaMap,m.alphaMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest)}function l(m,_){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,m.rotation.value=_.rotation,_.map&&(m.map.value=_.map,e(_.map,m.mapTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,e(_.alphaMap,m.alphaMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest)}function u(m,_){m.specular.value.copy(_.specular),m.shininess.value=Math.max(_.shininess,1e-4)}function d(m,_){_.gradientMap&&(m.gradientMap.value=_.gradientMap)}function h(m,_){m.metalness.value=_.metalness,_.metalnessMap&&(m.metalnessMap.value=_.metalnessMap,e(_.metalnessMap,m.metalnessMapTransform)),m.roughness.value=_.roughness,_.roughnessMap&&(m.roughnessMap.value=_.roughnessMap,e(_.roughnessMap,m.roughnessMapTransform)),_.envMap&&(m.envMapIntensity.value=_.envMapIntensity)}function f(m,_,x){m.ior.value=_.ior,_.diffuseRoughness>0&&(m.diffuseRoughness.value=_.diffuseRoughness,_.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=_.diffuseRoughnessMap,e(_.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),_.sheen>0&&(m.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),m.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(m.sheenColorMap.value=_.sheenColorMap,e(_.sheenColorMap,m.sheenColorMapTransform)),_.sheenRoughnessMap&&(m.sheenRoughnessMap.value=_.sheenRoughnessMap,e(_.sheenRoughnessMap,m.sheenRoughnessMapTransform))),_.clearcoat>0&&(m.clearcoat.value=_.clearcoat,m.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(m.clearcoatMap.value=_.clearcoatMap,e(_.clearcoatMap,m.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,e(_.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(m.clearcoatNormalMap.value=_.clearcoatNormalMap,e(_.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===ln&&m.clearcoatNormalScale.value.negate())),_.dispersion>0&&(m.dispersion.value=_.dispersion),_.retroreflectivity>0&&(m.retroreflectivity.value=_.retroreflectivity),_.iridescence>0&&(m.iridescence.value=_.iridescence,m.iridescenceIOR.value=_.iridescenceIOR,m.iridescenceThicknessMinimum.value=_.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=_.iridescenceThicknessMaximum,_.iridescenceMap&&(m.iridescenceMap.value=_.iridescenceMap,e(_.iridescenceMap,m.iridescenceMapTransform)),_.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=_.iridescenceThicknessMap,e(_.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),_.transmission>0&&(m.transmission.value=_.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),_.transmissionMap&&(m.transmissionMap.value=_.transmissionMap,e(_.transmissionMap,m.transmissionMapTransform)),m.thickness.value=_.thickness,_.thicknessMap&&(m.thicknessMap.value=_.thicknessMap,e(_.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=_.attenuationDistance,m.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(m.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(m.anisotropyMap.value=_.anisotropyMap,e(_.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=_.specularIntensity,m.specularColor.value.copy(_.specularColor),_.specularColorMap&&(m.specularColorMap.value=_.specularColorMap,e(_.specularColorMap,m.specularColorMapTransform)),_.specularIntensityMap&&(m.specularIntensityMap.value=_.specularIntensityMap,e(_.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,_){_.matcap&&(m.matcap.value=_.matcap)}function y(m,_){let x=t.get(_).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Av(i,t,e,n){let s={},r={};function a(x,S){let M=S.program;n.uniformBlockBinding(x,M,s[x.id])}function o(x,S){let M=s[x.id];M===void 0&&(p(x),M=c(x),s[x.id]=M,x.addEventListener("dispose",m));let w=S.program;n.updateUBOMapping(x,w);let A=t.render.frame;r[x.id]!==A&&(l(x),r[x.id]=A)}function c(x){let S=i.createBuffer(),M=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,M,w),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function l(x){let S=s[x.id],M=x.uniforms,w=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let A=0,v=M.length;A<v;A++){let T=M[A];if(Array.isArray(T))for(let U=0,P=T.length;U<P;U++)u(T[U],A,U,w);else u(T,A,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(x,S,M,w){if(h(x,S,M,w)===!0){let A=x.__offset,v=x.value;if(Array.isArray(v)){let T=0;for(let U=0;U<v.length;U++){let P=v[U],N=y(P,!0);d(P,x.__data,T),T+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,A,x.__data)}}function d(x,S,M){typeof x=="number"||typeof x=="boolean"?S[M]=x:x.isMatrix3?(S[M]=x.elements[0],S[M+1]=x.elements[1],S[M+2]=x.elements[2],S[M+3]=0,S[M+4]=x.elements[3],S[M+5]=x.elements[4],S[M+6]=x.elements[5],S[M+7]=0,S[M+8]=x.elements[6],S[M+9]=x.elements[7],S[M+10]=x.elements[8],S[M+11]=0):ArrayBuffer.isView(x)?S.set(x.subarray(0,S.length-M),M):x.toArray(S,M)}function h(x,S,M,w){let A=x.value,v=S+"_"+M;if(Array.isArray(A)){w[v]===void 0&&(w[v]=[]);let T=w[v],U=!1;for(let P=0;P<A.length;P++)f(A[P],T,P)===!0&&(U=!0);return U}return f(A,w,v)}function f(x,S,M){if(S[M]===void 0)return typeof x=="number"||typeof x=="boolean"?S[M]=x:ArrayBuffer.isView(x)?S[M]=x.slice():S[M]=x.clone(),!0;{let w=S[M];if(typeof x=="number"||typeof x=="boolean"){if(w!==x)return S[M]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(w.equals(x)===!1)return w.copy(x),!0}}return!1}function p(x){let S=x.uniforms,M=0,w=16;for(let v=0,T=S.length;v<T;v++){let U=Array.isArray(S[v])?S[v]:[S[v]];for(let P=0,N=U.length;P<N;P++){let F=U[P],B=Array.isArray(F.value)?F.value:[F.value],L=Array.isArray(S[v])||Array.isArray(F.value),W=M;for(let G=0,K=B.length;G<K;G++){let X=B[G],nt=y(X,L),ot=M%w,Nt=ot%nt.boundary,Ft=ot+Nt;M+=Nt,Ft!==0&&w-Ft<nt.storage&&(M+=w-Ft),G===0&&(W=M),M+=nt.storage}let k=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new k((M-W)/Float32Array.BYTES_PER_ELEMENT),F.__offset=W}}let A=M%w;return A>0&&(M+=w-A),x.__size=M,x.__cache={},this}function y(x,S){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=16,M.storage=48):x.isMatrix4?(M.boundary=16,M.storage=64):x.isTexture?Qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Qt("WebGLRenderer: Unsupported uniform value type.",x),S===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(x){let S=x.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function _(){for(let x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:a,update:o,dispose:_}}var Rv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Li=null;function Cv(){return Li===null&&(Li=new ai(Rv,16,16,Rs,ti),Li.name="DFG_LUT",Li.minFilter=cn,Li.magFilter=cn,Li.wrapS=Ai,Li.wrapT=Ai,Li.generateMipmaps=!1,Li.needsUpdate=!0),Li}var ia=class{constructor(t={}){let{canvas:e=dp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=Hn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let y=f,m=new Set([fl,ul,hl]),_=new Set([Hn,bi,ta,er,cl,ll]),x=new Uint32Array(4),S=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},w=null,A=null,v=[],T=[],U=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,N=!1,F=null,B=null,L=null,W=null;this._outputColorSpace=mn;let k=0,G=0,K=null,X=-1,nt=null,ot=new Le,Nt=new Le,Ft=null,q=new Lt(0),Mt=0,Bt=e.width,Gt=e.height,It=1,Kt=null,Ue=null,Jt=new Le(0,0,Bt,Gt),pe=new Le(0,0,Bt,Gt),Me=!1,ut=new Ri,bt=new Uc,St=!1,Ot=!1,Ct=new qt,se=new I,Xt=new Le,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ee=!1;function Ce(){return K===null?It:1}let V=n;function Ke(C,H){return e.getContext(C,H)}let ue,Pe,Et,qe,jt,ne,D,E,$,gt,at,xt,pt,rt,st,Tt,z,ct,it,At,yt,wt,Yt;try{let C={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",$t,!1),e.addEventListener("webglcontextrestored",oe,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),V===null){let H="webgl2";if(V=Ke(H,C),V===null)throw Ke(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}le()}catch(C){throw e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",oe,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),ie("WebGLRenderer: "+C.message),C}function le(){ue=new k1(V),ue.init(),yt=new bv(V,ue),Pe=new C1(V,ue,t,yt),Et=new vv(V,ue),Pe.reversedDepthBuffer&&h&&Et.buffers.depth.setReversed(!0),B=V.createFramebuffer(),L=V.createFramebuffer(),W=V.createFramebuffer(),qe=new V1(V),jt=new av,ne=new Mv(V,ue,Et,jt,Pe,yt,qe),D=new z1(P),E=new Xg(V),wt=new A1(V,E),$=new H1(V,E,qe,wt),gt=new X1(V,$,E,wt,qe),ct=new W1(V,Pe,ne),st=new P1(jt),at=new rv(P,D,ue,Pe,wt,st),xt=new wv(P,jt),pt=new cv,rt=new pv(ue),z=new w1(P,D,Et,gt,p,c),Tt=new yv(P,gt,Pe),Yt=new Av(V,qe,Pe,Et),it=new R1(V,ue,qe),At=new G1(V,ue,qe),qe.programs=at.programs,P.capabilities=Pe,P.extensions=ue,P.properties=jt,P.renderLists=pt,P.shadowMap=Tt,P.state=Et,P.info=qe}y!==Hn&&(U=new Y1(y,e.width,e.height,o,s,r));let mt=new nf(P,V);this.xr=mt,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let C=ue.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=ue.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return It},this.setPixelRatio=function(C){C!==void 0&&(It=C,this.setSize(Bt,Gt,!1))},this.getSize=function(C){return C.set(Bt,Gt)},this.setSize=function(C,H,et=!0){if(mt.isPresenting){Qt("WebGLRenderer: Can't change size while VR device is presenting.");return}Bt=C,Gt=H,e.width=Math.floor(C*It),e.height=Math.floor(H*It),et===!0&&(e.style.width=C+"px",e.style.height=H+"px"),U!==null&&U.setSize(e.width,e.height),this.setViewport(0,0,C,H)},this.getDrawingBufferSize=function(C){return C.set(Bt*It,Gt*It).floor()},this.setDrawingBufferSize=function(C,H,et){Bt=C,Gt=H,It=et,e.width=Math.floor(C*et),e.height=Math.floor(H*et),this.setViewport(0,0,C,H)},this.setEffects=function(C){if(y===Hn){ie("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let H=0;H<C.length;H++)if(C[H].isOutputPass===!0){Qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(ot)},this.getViewport=function(C){return C.copy(Jt)},this.setViewport=function(C,H,et,Z){C.isVector4?Jt.set(C.x,C.y,C.z,C.w):Jt.set(C,H,et,Z),Et.viewport(ot.copy(Jt).multiplyScalar(Ce()).round())},this.getScissor=function(C){return C.copy(pe)},this.setScissor=function(C,H,et,Z){C.isVector4?pe.set(C.x,C.y,C.z,C.w):pe.set(C,H,et,Z),Et.scissor(Nt.copy(pe).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return Me},this.setScissorTest=function(C){Et.setScissorTest(Me=C)},this.setOpaqueSort=function(C){Kt=C},this.setTransparentSort=function(C){Ue=C},this.getClearColor=function(C){return C.copy(z.getClearColor())},this.setClearColor=function(){z.setClearColor(...arguments)},this.getClearAlpha=function(){return z.getClearAlpha()},this.setClearAlpha=function(){z.setClearAlpha(...arguments)},this.clear=function(C=!0,H=!0,et=!0){let Z=0;if(C){let J=!1;if(K!==null){let vt=K.texture.format;J=m.has(vt)}if(J){let vt=K.texture.type,zt=_.has(vt),_t=z.getClearColor(),Rt=z.getClearAlpha(),Vt=_t.r,ae=_t.g,Te=_t.b;zt?(x[0]=Vt,x[1]=ae,x[2]=Te,x[3]=Rt,V.clearBufferuiv(V.COLOR,0,x)):(S[0]=Vt,S[1]=ae,S[2]=Te,S[3]=Rt,V.clearBufferiv(V.COLOR,0,S))}else Z|=V.COLOR_BUFFER_BIT}H&&(Z|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),et&&(Z|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z!==0&&V.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),F=C},this.dispose=function(){e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",oe,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),z.dispose(),pt.dispose(),rt.dispose(),ne.dispose(),jt.dispose(),D.dispose(),gt.dispose(),$.dispose(),wt.dispose(),Yt.dispose(),at.dispose(),mt.dispose(),mt.removeEventListener("sessionstart",lr),mt.removeEventListener("sessionend",os),fi.stop()};function $t(C){C.preventDefault(),Na("WebGLRenderer: Context Lost."),N=!0}function oe(){Na("WebGLRenderer: Context Restored."),N=!1;let C=qe.autoReset,H=Tt.enabled,et=Tt.autoUpdate,Z=Tt.needsUpdate,J=Tt.type;le(),qe.autoReset=C,Tt.enabled=H,Tt.autoUpdate=et,Tt.needsUpdate=Z,Tt.type=J}function Pt(C){ie("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Ie(C){let H=C.target;H.removeEventListener("dispose",Ie),We(H)}function We(C){ui(C),jt.remove(C)}function ui(C){let H=jt.get(C).programs;H!==void 0&&(H.forEach(function(et){at.releaseProgram(et)}),C.isShaderMaterial&&at.releaseShaderCache(C))}this.renderBufferDirect=function(C,H,et,Z,J,vt){H===null&&(H=de);let zt=J.isMesh&&J.matrixWorld.determinantAffine()<0,_t=bn(C,H,et,Z,J);Et.setMaterial(Z,zt);let Rt=et.index,Vt=1;if(Z.wireframe===!0){if(Rt=$.getWireframeAttribute(et),Rt===void 0)return;Vt=2}let ae=et.drawRange,Te=et.attributes.position,kt=ae.start*Vt,fe=(ae.start+ae.count)*Vt;vt!==null&&(kt=Math.max(kt,vt.start*Vt),fe=Math.min(fe,(vt.start+vt.count)*Vt)),Rt!==null?(kt=Math.max(kt,0),fe=Math.min(fe,Rt.count)):Te!=null&&(kt=Math.max(kt,0),fe=Math.min(fe,Te.count));let De=fe-kt;if(De<0||De===1/0)return;wt.setup(J,Z,_t,et,Rt);let me,ce=it;if(Rt!==null&&(me=E.get(Rt),ce=At,ce.setIndex(me)),J.isMesh)Z.wireframe===!0?(Et.setLineWidth(Z.wireframeLinewidth*Ce()),ce.setMode(V.LINES)):ce.setMode(V.TRIANGLES);else if(J.isLine){let Je=Z.linewidth;Je===void 0&&(Je=1),Et.setLineWidth(Je*Ce()),J.isLineSegments?ce.setMode(V.LINES):J.isLineLoop?ce.setMode(V.LINE_LOOP):ce.setMode(V.LINE_STRIP)}else J.isPoints?ce.setMode(V.POINTS):J.isSprite&&ce.setMode(V.TRIANGLES);if(J.isBatchedMesh)if(ue.get("WEBGL_multi_draw"))ce.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let Je=J._multiDrawStarts,Dt=J._multiDrawCounts,dn=J._multiDrawCount,we=Rt?E.get(Rt).bytesPerElement:1,Ei=jt.get(Z).currentProgram.getUniforms();for(let en=0;en<dn;en++)Ei.setValue(V,"_gl_DrawID",en),ce.render(Je[en]/we,Dt[en])}else if(J.isInstancedMesh)ce.renderInstances(kt,De,J.count);else if(et.isInstancedBufferGeometry){let Je=et._maxInstanceCount!==void 0?et._maxInstanceCount:1/0,Dt=Math.min(et.instanceCount,Je);ce.renderInstances(kt,De,Dt)}else ce.render(kt,De)};function as(C,H,et,Z){F!==null&&C.isNodeMaterial&&F.setObject(Z,C),St===!0&&st.setState(C,et,!1),C.transparent===!0&&C.side===kn&&C.forceSinglePass===!1?(C.side=ln,C.needsUpdate=!0,xe(C,H,Z),C.side=ws,C.needsUpdate=!0,xe(C,H,Z),C.side=kn):xe(C,H,Z)}this.compile=function(C,H,et=null){et===null&&(et=C),F!==null&&F.renderStart(C,H,et),A=rt.get(et),A.init(H),T.push(A),et.traverseVisible(function(J){J.isLight&&J.layers.test(H.layers)&&(A.pushLight(J),J.castShadow&&A.pushShadow(J))}),C!==et&&C.traverseVisible(function(J){J.isLight&&J.layers.test(H.layers)&&(A.pushLight(J),J.castShadow&&A.pushShadow(J))}),A.setupLights(),F!==null&&F.updateLights(A.state.lightsArray),Ot=this.localClippingEnabled,St=st.init(this.clippingPlanes,Ot),St===!0&&st.setGlobalState(this.clippingPlanes,H),F!==null&&Tt.render(A.state.shadowsArray,et,H);let Z=new Set;return C.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let vt=J.material;if(vt)if(Array.isArray(vt))for(let zt=0;zt<vt.length;zt++){let _t=vt[zt];as(_t,et,H,J),Z.add(_t)}else as(vt,et,H,J),Z.add(vt)}),A=T.pop(),F!==null&&F.renderEnd(),Z},this.compileAsync=function(C,H,et=null){let Z=this.compile(C,H,et);return new Promise(J=>{function vt(){if(Z.forEach(function(zt){let Rt=jt.get(zt).currentProgram;(Rt===void 0||Rt.isReady())&&Z.delete(zt)}),Z.size===0){J(C);return}setTimeout(vt,10)}ue.get("KHR_parallel_shader_compile")!==null?vt():setTimeout(vt,10)})};let Mn=null;function Ls(C){Mn&&Mn(C)}function lr(){fi.stop()}function os(){fi.start()}let fi=new Yp;fi.setAnimationLoop(Ls),typeof self<"u"&&fi.setContext(self),this.setAnimationLoop=function(C){Mn=C,mt.setAnimationLoop(C),C===null?fi.stop():fi.start()},mt.addEventListener("sessionstart",lr),mt.addEventListener("sessionend",os),this.render=function(C,H){if(H!==void 0&&H.isCamera!==!0){ie("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;F!==null&&F.renderStart(C,H);let et=mt.enabled===!0&&mt.isPresenting===!0,Z=U!==null&&(K===null||et)&&U.begin(P,K);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(H),H=mt.getCamera()),C.isScene===!0&&C.onBeforeRender(P,C,H,K),A=rt.get(C,T.length),A.init(H),A.state.textureUnits=ne.getTextureUnits(),T.push(A),Ct.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?bt.setFromArrayCamera(H):ut.setFromProjectionMatrix(Ct,ri,H.reversedDepth),Ot=this.localClippingEnabled,St=st.init(this.clippingPlanes,Ot),w=pt.get(C,v.length),w.init(),v.push(w),this.info.render.frame++,mt.enabled===!0&&mt.isPresenting===!0){let zt=P.xr.getDepthSensingMesh();zt!==null&&zi(zt,H,-1/0,P.sortObjects)}zi(C,H,0,P.sortObjects),w.finish(),F!==null&&F.updateLights(A.state.lightsArray),P.sortObjects===!0&&w.sort(Kt,Ue),Ee=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1,Ee&&z.addToRenderList(w,C),this.info.autoReset===!0&&this.info.reset(),St===!0&&st.beginShadows();let J=A.state.shadowsArray;if(Tt.render(J,C,H),St===!0&&st.endShadows(),(Z&&U.hasRenderPass())===!1){let zt=w.opaque,_t=w.transmissive;if(A.setupLights(),H.isArrayCamera){let Rt=H.cameras;if(_t.length>0)for(let Vt=0,ae=Rt.length;Vt<ae;Vt++){let Te=Rt[Vt];Ns(zt,_t,C,Te)}Ee&&z.render(C);for(let Vt=0,ae=Rt.length;Vt<ae;Vt++){let Te=Rt[Vt];hr(w,C,Te,Te.viewport)}}else _t.length>0&&Ns(zt,_t,C,H),Ee&&z.render(C),hr(w,C,H)}K!==null&&G===0&&(ne.updateMultisampleRenderTarget(K),ne.updateRenderTargetMipmap(K)),Z&&U.end(P),C.isScene===!0&&C.onAfterRender(P,C,H),wt.resetDefaultState(),X=-1,nt=null,T.pop(),T.length>0?(A=T[T.length-1],ne.setTextureUnits(A.state.textureUnits),St===!0&&st.setGlobalState(P.clippingPlanes,A.state.camera)):A=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,F!==null&&F.renderEnd()};function zi(C,H,et,Z){if(C.visible===!1)return;if(C.layers.test(H.layers)){if(C.isGroup)et=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(H);else if(C.isLight)A.pushLight(C),C.castShadow&&A.pushShadow(C);else if(C.isSprite){let zt=H.isArrayCamera?bt:ut;if(!C.frustumCulled||C.intersectsFrustum(zt)){Z&&Xt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(Ct);let _t=gt.update(C),Rt=C.material;Rt.visible&&w.push(C,_t,Rt,et,Xt.z,null,H)}}else if(C.isMesh||C.isLine||C.isPoints){let zt=H.isArrayCamera?bt:ut;if(!C.frustumCulled||C.intersectsFrustum(zt)){let _t=gt.update(C),Rt=C.material;if(Z&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Xt.copy(C.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),Xt.copy(_t.boundingSphere.center)),Xt.applyMatrix4(C.matrixWorld).applyMatrix4(Ct)),Array.isArray(Rt)){let Vt=_t.groups;for(let ae=0,Te=Vt.length;ae<Te;ae++){let kt=Vt[ae],fe=Rt[kt.materialIndex];fe&&fe.visible&&w.push(C,_t,fe,et,Xt.z,kt,H)}}else Rt.visible&&w.push(C,_t,Rt,et,Xt.z,null,H)}}}let vt=C.children;for(let zt=0,_t=vt.length;zt<_t;zt++)zi(vt[zt],H,et,Z)}function hr(C,H,et,Z){let{opaque:J,transmissive:vt,transparent:zt}=C;A.setupLightsView(et),St===!0&&st.setGlobalState(P.clippingPlanes,et),Z&&Et.viewport(ot.copy(Z)),J.length>0&&ki(J,H,et),vt.length>0&&ki(vt,H,et),zt.length>0&&ki(zt,H,et),Et.buffers.depth.setTest(!0),Et.buffers.depth.setMask(!0),Et.buffers.color.setMask(!0),Et.setPolygonOffset(!1)}function Ns(C,H,et,Z){if((et.isScene===!0?et.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[Z.id]===void 0){let kt=ue.has("EXT_color_buffer_half_float")||ue.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[Z.id]=new Yn(1,1,{generateMipmaps:!0,type:kt?ti:Hn,minFilter:Mi,samples:Math.max(4,Pe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ae.workingColorSpace})}let vt=A.state.transmissionRenderTarget[Z.id],zt=Z.viewport||ot;vt.setSize(zt.z*P.transmissionResolutionScale,zt.w*P.transmissionResolutionScale);let _t=P.getRenderTarget(),Rt=P.getActiveCubeFace(),Vt=P.getActiveMipmapLevel();P.setRenderTarget(vt),P.getClearColor(q),Mt=P.getClearAlpha(),Mt<1&&P.setClearColor(16777215,.5),P.clear(),Ee&&z.render(et);let ae=P.toneMapping;P.toneMapping=Ii;let Te=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),A.setupLightsView(Z),St===!0&&st.setGlobalState(P.clippingPlanes,Z),ki(C,et,Z),ne.updateMultisampleRenderTarget(vt),ne.updateRenderTargetMipmap(vt),ue.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let fe=0,De=H.length;fe<De;fe++){let me=H[fe],{object:ce,geometry:Je,material:Dt,group:dn}=me;if(Dt.side===kn&&ce.layers.test(Z.layers)){let we=Dt.side;Dt.side=ln,Dt.needsUpdate=!0,ca(ce,et,Z,Je,Dt,dn),Dt.side=we,Dt.needsUpdate=!0,kt=!0}}kt===!0&&(ne.updateMultisampleRenderTarget(vt),ne.updateRenderTargetMipmap(vt))}P.setRenderTarget(_t,Rt,Vt),P.setClearColor(q,Mt),Te!==void 0&&(Z.viewport=Te),P.toneMapping=ae}function ki(C,H,et){let Z=H.isScene===!0?H.overrideMaterial:null;for(let J=0,vt=C.length;J<vt;J++){let zt=C[J],{object:_t,geometry:Rt,group:Vt}=zt,ae=zt.material;ae.allowOverride===!0&&Z!==null&&(ae=Z),_t.layers.test(et.layers)&&ca(_t,H,et,Rt,ae,Vt)}}function ca(C,H,et,Z,J,vt){F!==null&&J.isNodeMaterial&&F.setObject(C,J),C.onBeforeRender(P,H,et,Z,J,vt),C.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),J.onBeforeRender(P,H,et,Z,C,vt),J.transparent===!0&&J.side===kn&&J.forceSinglePass===!1?(J.side=ln,J.needsUpdate=!0,P.renderBufferDirect(et,H,Z,J,C,vt),J.side=ws,J.needsUpdate=!0,P.renderBufferDirect(et,H,Z,J,C,vt),J.side=kn):P.renderBufferDirect(et,H,Z,J,C,vt),C.onAfterRender(P,H,et,Z,J,vt)}function Io(C){let H=0;for(let et of C)et.texture!==null&&H++;return H}function xe(C,H,et){H.isScene!==!0&&(H=de);let Z=jt.get(C),J=A.state.lights,vt=A.state.shadowsArray,zt=J.state.version,_t=at.getParameters(C,J.state,vt,H,et,A.state.lightProbeGridArray),Rt=at.getProgramCacheKey(_t),Vt=Z.programs;Z.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?H.environment:null,Z.fog=H.fog;let ae=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;Z.envMap=D.get(C.envMap||Z.environment,ae),Z.envMapRotation=Z.environment!==null&&C.envMap===null?H.environmentRotation:C.envMapRotation,Vt===void 0&&(C.addEventListener("dispose",Ie),Vt=new Map,Z.programs=Vt,Z.programVariants=new Map);let Te=Vt.get(Rt);if(Te!==void 0){if(Z.currentProgram===Te&&Z.lightsStateVersion===zt)return Oe(C,_t),Te}else _t.uniforms=at.getUniforms(C),F!==null&&C.isNodeMaterial&&F.build(C,et,_t),C.onBeforeCompile(_t,P),Te=at.acquireProgram(_t,Rt),Vt.set(Rt,Te),Z.uniforms=_t.uniforms;let kt=Z.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(kt.clippingPlanes=st.uniform),Oe(C,_t),Z.needsLights=Do(C),Z.lightsStateVersion=zt,Z.needsLights&&(kt.ambientLightColor.value=J.state.ambient,kt.lightProbe.value=J.state.probe,kt.sunLights.value=J.state.sun,kt.sunLightShadows.value=J.state.sunShadow,kt.directionalLights.value=J.state.directional,kt.directionalLightShadows.value=J.state.directionalShadow,kt.spotLights.value=J.state.spot,kt.spotLightShadows.value=J.state.spotShadow,kt.rectAreaLights.value=J.state.rectArea,kt.ltc_1.value=J.state.rectAreaLTC1,kt.ltc_2.value=J.state.rectAreaLTC2,kt.pointLights.value=J.state.point,kt.pointLightShadows.value=J.state.pointShadow,kt.hemisphereLights.value=J.state.hemi,kt.sunShadowMatrix.value=J.state.sunShadowMatrix,kt.sunShadowCascade.value=J.state.sunShadowCascade,kt.directionalShadowMatrix.value=J.state.directionalShadowMatrix,kt.spotLightMatrix.value=J.state.spotLightMatrix,kt.spotLightMap.value=J.state.spotLightMap,kt.pointShadowMatrix.value=J.state.pointShadowMatrix),Z.numLightProbeGrids=Io(A.state.lightProbeGridArray),Z.currentProgram=Te,Z.uniformsList=null,Te}function ze(C,H,et,Z,J){let vt=jt.get(C),zt=vt.currentProgram.id+","+Z+","+J,_t=vt.programVariants.get(zt);return _t===void 0?(_t=xe(C,H,et),vt.programVariants.set(zt,_t)):(vt.currentProgram=_t,vt.uniformsList=null,vt.outputColorSpace=Z,vt.toneMapping=J),_t}function Hi(C){if(C.uniformsList===null){let H=C.currentProgram.getUniforms();C.uniformsList=na.seqWithValue(H.seq,C.uniforms)}return C.uniformsList}function Oe(C,H){let et=jt.get(C);et.outputColorSpace=H.outputColorSpace,et.batching=H.batching,et.batchingColor=H.batchingColor,et.instancing=H.instancing,et.instancingColor=H.instancingColor,et.instancingMorph=H.instancingMorph,et.skinning=H.skinning,et.morphTargets=H.morphTargets,et.morphNormals=H.morphNormals,et.morphColors=H.morphColors,et.morphTargetsCount=H.morphTargetsCount,et.numClippingPlanes=H.numClippingPlanes,et.numIntersection=H.numClipIntersection,et.vertexAlphas=H.vertexAlphas,et.vertexTangents=H.vertexTangents,et.toneMapping=H.toneMapping}function bn(C,H,et,Z,J){H.isScene!==!0&&(H=de),ne.resetTextureUnits();let vt=H.fog,zt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial?H.environment:null,_t=K===null?P.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ae.workingColorSpace,Rt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial&&!Z.envMap||Z.isMeshPhongMaterial&&!Z.envMap,Vt=D.get(Z.envMap||zt,Rt),ae=Z.vertexColors===!0&&!!et.attributes.color&&et.attributes.color.itemSize===4,Te=!!et.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),kt=!!et.morphAttributes.position,fe=!!et.morphAttributes.normal,De=!!et.morphAttributes.color,me=Ii;Z.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(me=P.toneMapping);let ce=et.morphAttributes.position||et.morphAttributes.normal||et.morphAttributes.color,Je=ce!==void 0?ce.length:0,Dt=jt.get(Z),dn=A.state.lights;if(St===!0&&(Ot===!0||C!==nt)){let Ve=C===nt&&Z.id===X;st.setState(Z,C,Ve)}let we=!1,Ei=!1;Z.version===Dt.__version?Dt.needsLights&&Dt.lightsStateVersion!==dn.state.version||J.isBatchedMesh&&Dt.batching===!1||!J.isBatchedMesh&&Dt.batching===!0||J.isBatchedMesh&&Dt.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&Dt.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&Dt.instancing===!1||!J.isInstancedMesh&&Dt.instancing===!0||J.isSkinnedMesh&&Dt.skinning===!1||!J.isSkinnedMesh&&Dt.skinning===!0||J.isInstancedMesh&&Dt.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&Dt.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&Dt.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&Dt.instancingMorph===!1&&J.morphTexture!==null||Dt.envMap!==Vt||Z.fog===!0&&Dt.fog!==vt||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==st.numPlanes||Dt.numIntersection!==st.numIntersection)||Dt.vertexAlphas!==ae||Dt.vertexTangents!==Te||Dt.morphTargets!==kt||Dt.morphNormals!==fe||Dt.morphColors!==De||Dt.morphTargetsCount!==Je||Dt.numLightProbeGrids!==Io(A.state.lightProbeGridArray)?we=!0:(Dt.outputColorSpace!==_t||Dt.toneMapping!==me)&&(Ei=!0):(we=!0,Dt.__version=Z.version);let en=Dt.currentProgram;(we===!0||Ei===!0)&&(en=Ei===!0?ze(Z,H,J,_t,me):xe(Z,H,J),F&&Z.isNodeMaterial&&F.onUpdateProgram(Z,en,Dt));let Us=!1,Ti=!1,Dn=!1,Wt=en.getUniforms(),nn=Dt.uniforms;if(Et.useProgram(en.program)&&(Us=!0,Ti=!0,Dn=!0),Z.id!==X&&(X=Z.id,Ti=!0),Us||nt!==C){Et.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),Wt.setValue(V,"projectionMatrix",C.projectionMatrix),Wt.setValue(V,"viewMatrix",C.matrixWorldInverse);let ke=Wt.map.cameraPosition;ke!==void 0&&ke.setValue(V,se.setFromMatrixPosition(C.matrixWorld)),Pe.logarithmicDepthBuffer&&Wt.setValue(V,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&Wt.setValue(V,"isOrthographic",C.isOrthographicCamera===!0),nt!==C&&(nt=C,Ti=!0,Dn=!0)}if(Dt.needsLights&&(dn.state.sunShadowMap.length>0&&Wt.setValue(V,"sunShadowMap",dn.state.sunShadowMap,ne),dn.state.directionalShadowMap.length>0&&Wt.setValue(V,"directionalShadowMap",dn.state.directionalShadowMap,ne),dn.state.spotShadowMap.length>0&&Wt.setValue(V,"spotShadowMap",dn.state.spotShadowMap,ne),dn.state.pointShadowMap.length>0&&Wt.setValue(V,"pointShadowMap",dn.state.pointShadowMap,ne)),J.isSkinnedMesh){Wt.setOptional(V,J,"bindMatrix"),Wt.setOptional(V,J,"bindMatrixInverse");let Ve=J.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),Wt.setValue(V,"boneTexture",Ve.boneTexture,ne))}J.isBatchedMesh&&(Wt.setOptional(V,J,"batchingTexture"),Wt.setValue(V,"batchingTexture",J._matricesTexture,ne),Wt.setOptional(V,J,"batchingIdTexture"),Wt.setValue(V,"batchingIdTexture",J._indirectTexture,ne),Wt.setOptional(V,J,"batchingColorTexture"),J._colorsTexture!==null&&Wt.setValue(V,"batchingColorTexture",J._colorsTexture,ne));let Un=et.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&ct.update(J,et,en),(Ti||Dt.receiveShadow!==J.receiveShadow)&&(Dt.receiveShadow=J.receiveShadow,Wt.setValue(V,"receiveShadow",J.receiveShadow)),(Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial)&&Z.envMap===null&&H.environment!==null&&(nn.envMapIntensity.value=H.environmentIntensity),nn.dfgLUT!==void 0&&(nn.dfgLUT.value=Cv()),Ti){if(Wt.setValue(V,"toneMappingExposure",P.toneMappingExposure),Dt.needsLights&&ur(nn,Dn),vt&&Z.fog===!0&&xt.refreshFogUniforms(nn,vt),xt.refreshMaterialUniforms(nn,Z,It,Gt,A.state.transmissionRenderTarget[C.id]),Dt.needsLights&&Dt.numLightProbeGrids>0){let Ve=M,ke=0;for(let On of A.state.lightProbeGridArray)On.texture!==null&&(Ve.textures[ke]=On.texture,Ve.min[ke]=On.boundingBox.min,Ve.max[ke]=On.boundingBox.max,Ve.resolution[ke]=On.resolution,ke++);for(let On in Ve)Ve[On].length=ke;nn.probesSH.value=Ve.textures,nn.probesMin.value=Ve.min,nn.probesMax.value=Ve.max,nn.probesResolution.value=Ve.resolution}na.upload(V,Hi(Dt),nn,ne)}if(Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(na.upload(V,Hi(Dt),nn,ne),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&Wt.setValue(V,"center",J.center),Wt.setValue(V,"modelViewMatrix",J.modelViewMatrix),Wt.setValue(V,"normalMatrix",J.normalMatrix),Wt.setValue(V,"modelMatrix",J.matrixWorld),Z.uniformsGroups!==void 0){let Ve=Z.uniformsGroups;for(let ke=0,On=Ve.length;ke<On;ke++){let Lo=Ve[ke];Yt.update(Lo,en),Yt.bind(Lo,en)}}return en}function ur(C,H){C.ambientLightColor.needsUpdate=H,C.lightProbe.needsUpdate=H,C.sunLights.needsUpdate=H,C.sunLightShadows.needsUpdate=H,C.directionalLights.needsUpdate=H,C.directionalLightShadows.needsUpdate=H,C.pointLights.needsUpdate=H,C.pointLightShadows.needsUpdate=H,C.spotLights.needsUpdate=H,C.spotLightShadows.needsUpdate=H,C.rectAreaLights.needsUpdate=H,C.hemisphereLights.needsUpdate=H}function Do(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(C,H,et){let Z=jt.get(C);Z.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),jt.get(C.texture).__webglTexture=H,jt.get(C.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:et,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,H){let et=jt.get(C);et.__webglFramebuffer=H,et.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(C,H=0,et=0){K=C,k=H,G=et;let Z=null,J=!1,vt=!1;if(C){let _t=jt.get(C);if(_t.__useDefaultFramebuffer!==void 0){Et.bindFramebuffer(V.FRAMEBUFFER,_t.__webglFramebuffer),ot.copy(C.viewport),Nt.copy(C.scissor),Ft=C.scissorTest,Et.viewport(ot),Et.scissor(Nt),Et.setScissorTest(Ft),X=-1;return}else if(_t.__webglFramebuffer===void 0)ne.setupRenderTarget(C);else if(_t.__hasExternalTextures)ne.rebindTextures(C,jt.get(C.texture).__webglTexture,jt.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let ae=C.depthTexture;if(_t.__boundDepthTexture!==ae){if(ae!==null&&jt.has(ae)&&(C.width!==ae.image.width||C.height!==ae.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ne.setupDepthRenderbuffer(C)}}let Rt=C.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(vt=!0);let Vt=jt.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Vt[H])?Z=Vt[H][et]:Z=Vt[H],J=!0):C.samples>0&&ne.useMultisampledRTT(C)===!1?Z=jt.get(C).__webglMultisampledFramebuffer:Array.isArray(Vt)?Z=Vt[et]:Z=Vt,ot.copy(C.viewport),Nt.copy(C.scissor),Ft=C.scissorTest}else ot.copy(Jt).multiplyScalar(It).floor(),Nt.copy(pe).multiplyScalar(It).floor(),Ft=Me;if(et!==0&&(Z=B),Et.bindFramebuffer(V.FRAMEBUFFER,Z)&&Et.drawBuffers(C,Z),Et.viewport(ot),Et.scissor(Nt),Et.setScissorTest(Ft),J){let _t=jt.get(C.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+H,_t.__webglTexture,et)}else if(vt){let _t=H;for(let Rt=0;Rt<C.textures.length;Rt++){let Vt=jt.get(C.textures[Rt]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+Rt,Vt.__webglTexture,et,_t)}}else if(C!==null&&et!==0){let _t=jt.get(C.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,_t.__webglTexture,et)}X=-1};function cs(C){let H=jt.get(C);return(H.__readFormat!==C.format||H.__readType!==C.type)&&(H.__readFormat=C.format,H.__readType=C.type,H.__formatReadable=Pe.textureFormatReadable(C.format),H.__typeReadable=Pe.textureTypeReadable(C.type)),H}this.readRenderTargetPixels=function(C,H,et,Z,J,vt,zt,_t=0){if(!(C&&C.isWebGLRenderTarget)){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=jt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&zt!==void 0&&(Rt=Rt[zt],Array.isArray(Rt)&&(Rt=Rt[0])),Rt){Et.bindFramebuffer(V.FRAMEBUFFER,Rt);try{let Vt=C.textures[_t],ae=Vt.format,Te=Vt.type;C.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+_t);let kt=cs(Vt);if(kt.__formatReadable===!1){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(kt.__typeReadable===!1){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=C.width-Z&&et>=0&&et<=C.height-J&&V.readPixels(H,et,Z,J,yt.convert(ae),yt.convert(Te),vt)}finally{let Vt=K!==null?jt.get(K).__webglFramebuffer:null;Et.bindFramebuffer(V.FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(C,H,et,Z,J,vt,zt,_t=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=jt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&zt!==void 0&&(Rt=Rt[zt],Array.isArray(Rt)&&(Rt=Rt[0])),Rt)if(H>=0&&H<=C.width-Z&&et>=0&&et<=C.height-J){Et.bindFramebuffer(V.FRAMEBUFFER,Rt);let Vt=C.textures[_t],ae=Vt.format,Te=Vt.type;C.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+_t);let kt=cs(Vt);if(kt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(kt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let fe=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,fe),V.bufferData(V.PIXEL_PACK_BUFFER,vt.byteLength,V.STREAM_READ),V.readPixels(H,et,Z,J,yt.convert(ae),yt.convert(Te),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let De=K!==null?jt.get(K).__webglFramebuffer:null;Et.bindFramebuffer(V.FRAMEBUFFER,De);let me=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await mp(V,me,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,fe),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,vt),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(fe),V.deleteSync(me),vt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,H=null,et=0){let Z=Math.pow(2,-et),J=Math.floor(C.image.width*Z),vt=Math.floor(C.image.height*Z),zt=H!==null?H.x:0,_t=H!==null?H.y:0;ne.setTexture2D(C,0),V.copyTexSubImage2D(V.TEXTURE_2D,et,0,0,zt,_t,J,vt),Et.unbindTexture()},this.copyTextureToTexture=function(C,H,et=null,Z=null,J=0,vt=0){let zt,_t,Rt,Vt,ae,Te,kt,fe,De,me=C.isCompressedTexture?C.mipmaps[vt]:C.image;if(et!==null)zt=et.max.x-et.min.x,_t=et.max.y-et.min.y,Rt=et.isBox3?et.max.z-et.min.z:1,Vt=et.min.x,ae=et.min.y,Te=et.isBox3?et.min.z:0;else{let Wt=Math.pow(2,-J);zt=Math.floor(me.width*Wt),_t=Math.floor(me.height*Wt),C.isDataArrayTexture?Rt=me.depth:C.isData3DTexture?Rt=Math.floor(me.depth*Wt):Rt=1,Vt=0,ae=0,Te=0}Z!==null?(kt=Z.x,fe=Z.y,De=Z.z):(kt=0,fe=0,De=0);let ce=yt.convert(H.format),Je=yt.convert(H.type),Dt;H.isData3DTexture?(ne.setTexture3D(H,0),Dt=V.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(ne.setTexture2DArray(H,0),Dt=V.TEXTURE_2D_ARRAY):(ne.setTexture2D(H,0),Dt=V.TEXTURE_2D),Et.activeTexture(V.TEXTURE0),Et.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,H.flipY),Et.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),Et.pixelStorei(V.UNPACK_ALIGNMENT,H.unpackAlignment);let dn=Et.getParameter(V.UNPACK_ROW_LENGTH),we=Et.getParameter(V.UNPACK_IMAGE_HEIGHT),Ei=Et.getParameter(V.UNPACK_SKIP_PIXELS),en=Et.getParameter(V.UNPACK_SKIP_ROWS),Us=Et.getParameter(V.UNPACK_SKIP_IMAGES);Et.pixelStorei(V.UNPACK_ROW_LENGTH,me.width),Et.pixelStorei(V.UNPACK_IMAGE_HEIGHT,me.height),Et.pixelStorei(V.UNPACK_SKIP_PIXELS,Vt),Et.pixelStorei(V.UNPACK_SKIP_ROWS,ae),Et.pixelStorei(V.UNPACK_SKIP_IMAGES,Te);let Ti=C.isDataArrayTexture||C.isData3DTexture,Dn=H.isDataArrayTexture||H.isData3DTexture;if(C.isDepthTexture){let Wt=jt.get(C),nn=jt.get(H),Un=jt.get(Wt.__renderTarget),Ve=jt.get(nn.__renderTarget);Et.bindFramebuffer(V.READ_FRAMEBUFFER,Un.__webglFramebuffer),Et.bindFramebuffer(V.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer);for(let ke=0;ke<Rt;ke++)Ti&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,jt.get(C).__webglTexture,J,Te+ke),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,jt.get(H).__webglTexture,vt,De+ke)),V.blitFramebuffer(Vt,ae,Vt+zt,ae+_t,kt,fe,kt+zt,fe+_t,V.DEPTH_BUFFER_BIT,V.NEAREST);Et.bindFramebuffer(V.READ_FRAMEBUFFER,null),Et.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(J!==0||C.isRenderTargetTexture||jt.has(C)){let Wt=jt.get(C),nn=jt.get(H);Et.bindFramebuffer(V.READ_FRAMEBUFFER,L),Et.bindFramebuffer(V.DRAW_FRAMEBUFFER,W);for(let Un=0;Un<Rt;Un++)Ti?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Wt.__webglTexture,J,Te+Un):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Wt.__webglTexture,J),Dn?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,nn.__webglTexture,vt,De+Un):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,nn.__webglTexture,vt),J!==0?V.blitFramebuffer(Vt,ae,Vt+zt,ae+_t,kt,fe,kt+zt,fe+_t,V.COLOR_BUFFER_BIT,V.NEAREST):Dn?V.copyTexSubImage3D(Dt,vt,kt,fe,De+Un,Vt,ae,zt,_t):V.copyTexSubImage2D(Dt,vt,kt,fe,Vt,ae,zt,_t);Et.bindFramebuffer(V.READ_FRAMEBUFFER,null),Et.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else Dn?C.isDataTexture||C.isData3DTexture?V.texSubImage3D(Dt,vt,kt,fe,De,zt,_t,Rt,ce,Je,me.data):H.isCompressedArrayTexture?V.compressedTexSubImage3D(Dt,vt,kt,fe,De,zt,_t,Rt,ce,me.data):V.texSubImage3D(Dt,vt,kt,fe,De,zt,_t,Rt,ce,Je,me):C.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,vt,kt,fe,zt,_t,ce,Je,me.data):C.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,vt,kt,fe,me.width,me.height,ce,me.data):V.texSubImage2D(V.TEXTURE_2D,vt,kt,fe,zt,_t,ce,Je,me);Et.pixelStorei(V.UNPACK_ROW_LENGTH,dn),Et.pixelStorei(V.UNPACK_IMAGE_HEIGHT,we),Et.pixelStorei(V.UNPACK_SKIP_PIXELS,Ei),Et.pixelStorei(V.UNPACK_SKIP_ROWS,en),Et.pixelStorei(V.UNPACK_SKIP_IMAGES,Us),vt===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&V.generateMipmap(Dt),Et.unbindTexture()},this.initRenderTarget=function(C){jt.get(C).__webglFramebuffer===void 0&&ne.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?ne.setTextureCube(C,0):C.isData3DTexture?ne.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?ne.setTexture2DArray(C,0):ne.setTexture2D(C,0),Et.unbindTexture()},this.resetState=function(){k=0,G=0,K=null,Et.reset(),wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ae._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ae._getUnpackColorSpace()}};var sm={type:"change"},rf={type:"start"},am={type:"end"},Zl=new es,rm=new En,Pv=Math.cos(70*Ou.DEG2RAD),fn=new I,Gn=2*Math.PI,Fe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},sf=1e-6,Kl=class extends uo{constructor(t,e=null){super(t,e),this.state=Fe.NONE,this.target=new I,this.cursor=new I,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ci.ROTATE,MIDDLE:ci.DOLLY,RIGHT:ci.PAN},this.touches={ONE:vi.ROTATE,TWO:vi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new I,this._lastQuaternion=new Qe,this._lastTargetPosition=new I,this._quat=new Qe().setFromUnitVectors(t.up,new I(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new $r,this._sphericalDelta=new $r,this._scale=1,this._panOffset=new I,this._rotateStart=new dt,this._rotateEnd=new dt,this._rotateDelta=new dt,this._panStart=new dt,this._panEnd=new dt,this._panDelta=new dt,this._dollyStart=new dt,this._dollyEnd=new dt,this._dollyDelta=new dt,this._dollyDirection=new I,this._mouse=new dt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Dv.bind(this),this._onPointerDown=Iv.bind(this),this._onPointerUp=Lv.bind(this),this._onContextMenu=kv.bind(this),this._onMouseWheel=Ov.bind(this),this._onKeyDown=Fv.bind(this),this._onTouchStart=Bv.bind(this),this._onTouchMove=zv.bind(this),this._onMouseDown=Nv.bind(this),this._onMouseMove=Uv.bind(this),this._interceptControlDown=Hv.bind(this),this._interceptControlUp=Gv.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Fe.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(sm),this.update(),this.state=Fe.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;fn.copy(e).sub(this.target),fn.applyQuaternion(this._quat),this._spherical.setFromVector3(fn),this.autoRotate&&this.state===Fe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Gn:n>Math.PI&&(n-=Gn),s<-Math.PI?s+=Gn:s>Math.PI&&(s-=Gn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(fn.setFromSpherical(this._spherical),fn.applyQuaternion(this._quatInverse),e.copy(this.target).add(fn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=fn.length();a=this._clampDistance(o*this._scale);let c=o-a;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let o=new I(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new I(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=fn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Zl.origin.copy(this.object.position),Zl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Zl.direction))<Pv?this.object.lookAt(this.target):(rm.setFromNormalAndCoplanarPoint(this.object.up,this.target),Zl.intersectPlane(rm,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>sf||8*(1-this._lastQuaternion.dot(this.object.quaternion))>sf||this._lastTargetPosition.distanceToSquared(this.target)>sf?(this.dispatchEvent(sm),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Gn/60*this.autoRotateSpeed*t:Gn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){fn.setFromMatrixColumn(e,0),fn.multiplyScalar(-t),this._panOffset.add(fn)}_panUp(t,e){this.screenSpacePanning===!0?fn.setFromMatrixColumn(e,1):(fn.setFromMatrixColumn(e,0),fn.crossVectors(this.object.up,fn)),fn.multiplyScalar(t),this._panOffset.add(fn)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;fn.copy(s).sub(this.target);let r=fn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Gn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Gn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Gn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Gn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Gn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Gn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Gn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Gn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new dt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Iv(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Dv(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Lv(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(am),this.state=Fe.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Nv(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ci.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Fe.DOLLY;break;case ci.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Fe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Fe.ROTATE}break;case ci.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Fe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Fe.PAN}break;default:this.state=Fe.NONE}this.state!==Fe.NONE&&this.dispatchEvent(rf)}function Uv(i){switch(this.state){case Fe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Fe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Fe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Ov(i){this.enabled===!1||this.enableZoom===!1||this.state!==Fe.NONE||(i.preventDefault(),this.dispatchEvent(rf),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(am))}function Fv(i){this.enabled!==!1&&this._handleKeyDown(i)}function Bv(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case vi.ROTATE:if(this.enableRotate===!1){this.state=Fe.NONE;break}this._handleTouchStartRotate(i),this.state=Fe.TOUCH_ROTATE;break;case vi.PAN:if(this.enablePan===!1){this.state=Fe.NONE;break}this._handleTouchStartPan(i),this.state=Fe.TOUCH_PAN;break;default:this.state=Fe.NONE}break;case 2:switch(this.touches.TWO){case vi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Fe.TOUCH_DOLLY_PAN;break;case vi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Fe.TOUCH_DOLLY_ROTATE;break;default:this.state=Fe.NONE}break;default:this.state=Fe.NONE}this.state!==Fe.NONE&&this.dispatchEvent(rf)}function zv(i){switch(this._trackPointer(i),this.state){case Fe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Fe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Fe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Fe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Fe.NONE}}function kv(i){this.enabled!==!1&&i.preventDefault()}function Hv(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Gv(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var af=new En,Jl=new Ks,ra=new dt,of=new I,$l=class extends Kl{constructor(t,e){super(t,e),this.screenSpacePanning=!1,this.mouseButtons={LEFT:ci.PAN,MIDDLE:ci.DOLLY,RIGHT:ci.ROTATE},this.touches={ONE:vi.PAN,TWO:vi.DOLLY_ROTATE},this._panWorldStart=new I}_handleMouseDownPan(t){if(super._handleMouseDownPan(t),this._panOffset.set(0,0,0),this.screenSpacePanning===!0)return;af.setFromNormalAndCoplanarPoint(this.object.up,this.target);let n=this.domElement.getBoundingClientRect();ra.x=(t.clientX-n.left)/n.width*2-1,ra.y=-((t.clientY-n.top)/n.height)*2+1,Jl.setFromCamera(ra,this.object),Jl.ray.intersectPlane(af,this._panWorldStart)}_handleMouseMovePan(t){if(this.screenSpacePanning===!0){super._handleMouseMovePan(t);return}let n=this.domElement.getBoundingClientRect();ra.x=(t.clientX-n.left)/n.width*2-1,ra.y=-((t.clientY-n.top)/n.height)*2+1,Jl.setFromCamera(ra,this.object),Jl.ray.intersectPlane(af,of)&&(of.sub(this._panWorldStart),this._panOffset.copy(of).negate(),this.update())}};var oa=class extends ts{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new zn;t.deleteAttribute("uv");let e=new Ms({side:ln}),n=new Ms,s=new lo(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new ye(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new ys(t,n,6),o=new sn;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new ye(t,aa(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new ye(t,aa(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new ye(t,aa(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new ye(t,aa(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let h=new ye(t,aa(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let f=new ye(t,aa(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function aa(i){return new Ys({color:0,emissive:16777215,emissiveIntensity:i})}var To=new I;function hi(i,t,e,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),c=Math.PI/4;To.copy(t),To[n]=0,To.normalize();let l=.5*a/(a+o),u=1-To.angleTo(i)/c;return Math.sign(To[e])===1?u*l:o/(a+o)+l+l*(1-u)}var jl=class i extends zn{constructor(t=1,e=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let c=new I,l=new I,u=new I(t,e,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,h=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,y=new I,m=.5/a;for(let _=0,x=0;_<d.length;_+=3,x+=2)switch(c.fromArray(d,_),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),d[_+0]=u.x*Math.sign(c.x)+l.x*r,d[_+1]=u.y*Math.sign(c.y)+l.y*r,d[_+2]=u.z*Math.sign(c.z)+l.z*r,h[_+0]=l.x,h[_+1]=l.y,h[_+2]=l.z,Math.floor(_/p)){case 0:y.set(1,0,0),f[x+0]=hi(y,l,"z","y",r,n),f[x+1]=1-hi(y,l,"y","z",r,e);break;case 1:y.set(-1,0,0),f[x+0]=1-hi(y,l,"z","y",r,n),f[x+1]=1-hi(y,l,"y","z",r,e);break;case 2:y.set(0,1,0),f[x+0]=1-hi(y,l,"x","z",r,t),f[x+1]=hi(y,l,"z","x",r,n);break;case 3:y.set(0,-1,0),f[x+0]=1-hi(y,l,"x","z",r,t),f[x+1]=1-hi(y,l,"z","x",r,n);break;case 4:y.set(0,0,1),f[x+0]=1-hi(y,l,"x","y",r,t),f[x+1]=1-hi(y,l,"y","x",r,e);break;case 5:y.set(0,0,-1),f[x+0]=hi(y,l,"x","y",r,t),f[x+1]=1-hi(y,l,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};var Ql=new Lt,yn=new I,th=new re;function _e(i,t,e){return new Lt(i).lerp(new Lt(t),e).getStyle()}function ei(i){let t=(i||7)%2147483647;return t<=0&&(t+=2147483646),()=>(t=t*16807%2147483647,(t-1)/2147483646)}function Ps(i){let t=2166136261;for(let e of String(i))t^=e.charCodeAt(0),t=Math.imul(t,16777619);return(t>>>0)%2147483646+1}function Ge(i=0,t=0,e=0,n=0,s=0,r=0,a=1,o,c){return new qt().compose(new I(i,t,e),new Qe().setFromEuler(new Cn(n,s,r,"YXZ")),new I(a,o??a,c??a))}var He={ct:1},Oi=(i,t)=>i<=8&&!t?He.ct<.5?Math.min(i,5):i:Math.max(t||5,i>=44?Math.round(i*Math.max(.72,He.ct)):Math.round(i*He.ct)),vn=class{constructor(t){this.pos=[],this.nor=[],this.col=[],this.aux=[],this.idx=[],this.xuong=[],this.nang=[],this.n=0,this.goc=t||new qt}them(t,e,n,s={}){let r=t,a=r.attributes.position,o=r.attributes.normal,c=e?this.goc.clone().multiply(e):this.goc;th.getNormalMatrix(c),Ql.set(n);let l=Ql.r,u=Ql.g,d=Ql.b,h=null,f=0,p=1;s.mau2&&(h=new Lt(s.mau2),r.computeBoundingBox(),f=r.boundingBox.min.y,p=r.boundingBox.max.y||1);let y=c.determinant()<0;for(let x=0;x<a.count;x++){yn.fromBufferAttribute(a,x);let S=yn.y;if(yn.applyMatrix4(c),this.pos.push(yn.x,yn.y,yn.z),yn.fromBufferAttribute(o,x).applyMatrix3(th).normalize(),this.nor.push(yn.x,yn.y,yn.z),h){let M=Math.min(1,Math.max(0,(S-f)/(p-f)));this.col.push(l+(h.r-l)*M,u+(h.g-u)*M,d+(h.b-d)*M)}else this.col.push(l,u,d);if(this.aux.push(s.s||0,s.b==null?.72:s.b),s.x!=null)if(s.w){let M=s.w(a.getX(x),a.getY(x),a.getZ(x));this.xuong.push(s.x,s.x2,0,0),this.nang.push(1-M,M,0,0)}else this.xuong.push(s.x,0,0,0),this.nang.push(1,0,0,0)}let m=r.index,_=this.n;if(m)for(let x=0;x<m.count;x+=3){let S=m.getX(x),M=m.getX(x+1),w=m.getX(x+2);y?this.idx.push(S+_,w+_,M+_):this.idx.push(S+_,M+_,w+_)}else for(let x=0;x<a.count;x+=3)y?this.idx.push(x+_,x+2+_,x+1+_):this.idx.push(x+_,x+1+_,x+2+_);return this.n+=a.count,this}hinh(){return om(this,null,this.idx)}hinhO(t){let e=new Map,n=this.idx,s=this.pos;for(let a=0;a<n.length;a+=3){let o=n[a]*3,c=n[a+1]*3,l=n[a+2]*3,u=Math.floor((s[o]+s[c]+s[l])/3/t)*1e3+Math.floor((s[o+2]+s[c+2]+s[l+2])/3/t),d=e.get(u);d||e.set(u,d=[]),d.push(n[a],n[a+1],n[a+2])}let r=new Int32Array(this.n);return[...e.values()].map(a=>{r.fill(-1);let o=[],c=new Array(a.length);for(let l=0;l<a.length;l++){let u=a[l];r[u]<0&&(r[u]=o.length,o.push(u)),c[l]=r[u]}return om(this,o,c)})}gop(t,e){th.getNormalMatrix(e);let n=this.n;for(let s=0;s<t.n;s++)yn.fromArray(t.pos,s*3).applyMatrix4(e),this.pos.push(yn.x,yn.y,yn.z),yn.fromArray(t.nor,s*3).applyMatrix3(th).normalize(),this.nor.push(yn.x,yn.y,yn.z),this.col.push(t.col[s*3],t.col[s*3+1],t.col[s*3+2]),this.aux.push(t.aux[s*2],t.aux[s*2+1]);for(let s=0;s<t.idx.length;s++)this.idx.push(t.idx[s]+n);return this.n+=t.n,this}hop(t,e,n,s,r,a,o,c={}){let l=Math.min(c.r==null?.05:c.r,t/2-.001,e/2-.001,n/2-.001),u=l>(He.ct>.7?.012:.021)?new jl(t,e,n,c.seg||(l>.09&&He.ct>.7?3:1),l):new zn(t,e,n);return this.them(u,Ge(r,a,o,c.rx||0,c.ry||0,c.rz||0),s,c)}tru(t,e,n,s,r,a,o,c={}){return this.them(new Pn(t,e,n,Oi(c.seg||18)),Ge(r,a,o,c.rx||0,c.ry||0,c.rz||0),s,c)}cau(t,e,n,s,r,a={}){return this.them(new Jn(1,Oi(a.seg||16,6),Oi(a.seg2||Math.round((a.seg||16)*.72),4)),Ge(n,s,r,a.rx||0,a.ry||0,a.rz||0,t*(a.sx||1),t*(a.sy||1),t*(a.sz||1)),e,a)}nang_(t,e,n,s,r,a,o={}){return this.them(new qa(t,e,Oi(o.cap||5,2),Oi(o.seg||12,5)),Ge(s,r,a,o.rx||0,o.ry||0,o.rz||0),n,o)}xuyen(t,e,n,s,r,a,o={}){return this.them(new so(t,e,Oi(o.seg2||8,4),Oi(o.seg||28,8),o.cung||Math.PI*2),Ge(s,r,a,o.rx||0,o.ry||0,o.rz||0,o.sx||1,o.sy||1,o.sz||1),n,o)}non(t,e,n,s,r,a,o={}){return this.them(new vs(t,e,Oi(o.seg||18)),Ge(s,r,a,o.rx||0,o.ry||0,o.rz||0),n,o)}tien(t,e,n,s,r,a={}){return this.them(new io(t.map(o=>new dt(o[0],o[1])),Oi(a.seg||24,8)),Ge(n,s,r,a.rx||0,a.ry||0,a.rz||0,a.sx||1,a.sy||1,a.sz||1),e,a)}tam(t,e,n,s,r,a,o,c,l={}){return this.them(Vv(t,e,n,s,l.vat==null?.06:l.vat),Ge(a,o,c,0,l.ry||0,0),r,l)}ep(t,e,n,s,r,a,o={}){let c=new Pi(t,{depth:e,bevelEnabled:o.vat!==0,bevelThickness:o.vat||.04,bevelSize:o.vat||.04,bevelSegments:o.bs||(He.ct>.7?2:1),curveSegments:He.ct<.5?2:Oi(o.seg||16,5)});return c.translate(0,0,-e/2),c.computeVertexNormals(),this.them(c,Ge(s,r,a,o.rx||0,o.ry||0,o.rz||0,o.sc||1),n,o)}};function om(i,t,e){let n=t?t.length:i.n,s=new Re,r=new Float32Array(n*3),a=new Int8Array(n*4),o=new Uint16Array(n*4),c=new Uint8Array(n*4),l=i.xuong.length,u=l?new Uint8Array(n*4):null,d=l?new Uint8Array(n*4):null;for(let h=0;h<n;h++){let f=t?t[h]:h,p=f*3,y=h*3,m=h*4;if(r[y]=i.pos[p],r[y+1]=i.pos[p+1],r[y+2]=i.pos[p+2],a[m]=i.nor[p]*127,a[m+1]=i.nor[p+1]*127,a[m+2]=i.nor[p+2]*127,o[m]=i.col[p]*65535,o[m+1]=i.col[p+1]*65535,o[m+2]=i.col[p+2]*65535,o[m+3]=65535,c[m]=Math.min(255,i.aux[f*2]/4*255+.5),c[m+1]=Math.min(255,i.aux[f*2+1]*255+.5),l){let _=f*4,x=Math.round(i.nang[_+1]*255);u[m]=i.xuong[_],u[m+1]=i.xuong[_+1],d[m]=255-x,d[m+1]=x}}return s.setAttribute("position",new je(r,3)),s.setAttribute("normal",new je(a,4,!0)),s.setAttribute("color",new je(o,4,!0)),s.setAttribute("aux",new je(c,4,!0)),l&&(s.setAttribute("skinIndex",new je(u,4)),s.setAttribute("skinWeight",new je(d,4,!0))),s.setIndex(new je(n>65535?new Uint32Array(e):new Uint16Array(e),1)),s.computeBoundingSphere(),s}function lf(i,t,e){let n=new tn,s=-i/2,r=-t/2;return e=Math.min(e,i/2,t/2),n.moveTo(s+e,r),n.lineTo(s+i-e,r),n.absarc(s+i-e,r+e,e,-Math.PI/2,0),n.lineTo(s+i,r+t-e),n.absarc(s+i-e,r+t-e,e,0,Math.PI/2),n.lineTo(s+e,r+t),n.absarc(s+e,r+t-e,e,Math.PI/2,Math.PI),n.lineTo(s,r+e),n.absarc(s+e,r+e,e,Math.PI,Math.PI*1.5),n}var cf={};function Vv(i,t,e,n,s){let r=He.ct>.7?1:0,a=[i,t,e,n,s,r].map(c=>c.toFixed(2)).join("|");if(cf[a])return cf[a];let o=new Pi(lf(i-s*2,t-s*2,Math.max(.02,n-s)),{depth:Math.max(.005,e-s*2),bevelEnabled:s>0,bevelThickness:s,bevelSize:s,bevelSegments:r?2:1,curveSegments:r?7:5});return o.translate(0,0,s),o.rotateX(-Math.PI/2),cf[a]=o}var an={uDem:{value:0},uDen:{value:null},uDenO:{value:new Le(0,0,1,1)},uVien:{value:new Lt("#bfe0ff")},uVienDo:{value:.35},uGio:{value:0},uAm:{value:1}},Wv=`
attribute vec4 aux; varying vec2 vAux; varying vec3 vWP;`,Xv=`
varying vec2 vAux; varying vec3 vWP; uniform float uDem, uVienDo, uAm; uniform sampler2D uDen; uniform vec4 uDenO; uniform vec3 uVien;`;function cm(i,t={}){return i.onBeforeCompile=e=>{Object.assign(e.uniforms,an,t.uni||{}),e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>"+Wv+(t.dinhKhai||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
vAux=vec2(aux.x*4.,aux.y);
`+(t.dinh||"")).replace("#include <project_vertex>",`#include <project_vertex>
        { vec4 wp_=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wp_=instanceMatrix*wp_;
        #endif
        vWP=(modelMatrix*wp_).xyz; }`),e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>"+Xv+(t.manhKhai||"")).replace("#include <roughnessmap_fragment>","float roughnessFactor=roughness*vAux.y;").replace("#include <emissivemap_fragment>",`
        vec4 den_=texture2D(uDen,(vWP.xz-uDenO.xy)*uDenO.zw);
        float cao_=smoothstep(7.,.2,vWP.y);
        vec3 huong_=vec3(0.);
        float mat_=clamp(normal.y*.5+.62,0.,1.);
        totalEmissiveRadiance+=diffuseColor.rgb*den_.rgb*uDem*cao_*mat_*1.55;
        totalEmissiveRadiance+=diffuseColor.rgb*min(vAux.x*mix(.55,1.5,uDem),1.05/max(.05,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))));   /* ch\u1EB7n tr\xEAn \u0111\u1EC3 v\xE0ng kh\xF4ng ch\xE1y th\xE0nh v\xE0ng chanh */
        diffuseColor.rgb*=mix(1.,den_.a,smoothstep(1.4,0.,vWP.y)*uAm);
        { float nv_=1.-saturate(dot(normalize(vViewPosition),normal)); totalEmissiveRadiance+=uVien*diffuseColor.rgb*pow(nv_,3.)*uVienDo; }
        ${t.manh||""}`)},i.customProgramCacheKey=()=>"tisa"+(t.khoa||""),i}function lm(i={}){return cm(new Ms(Object.assign({vertexColors:!0,roughness:1,metalness:0},i)))}function wo(i={}){return cm(new Ys(Object.assign({vertexColors:!0},i)),{khoa:"mo"})}var Ne=Math.PI,hf={};function hm(i,t){let e=He.ct>.9?40:He.ct>.7?30:He.ct>.4?20:14,n=i+"|"+t+"|"+e;if(hf[n])return hf[n];let s=new Jn(1,e,Math.round(e*.68)),r=s.attributes.position,a=(l,u)=>Math.sign(l)*Math.pow(Math.abs(l),u);for(let l=0;l<r.count;l++){let u=r.getX(l),d=r.getY(l),h=r.getZ(l),f=Math.hypot(u,h)||1e-6,p=Math.pow(f,t),y=a(u/f,i),m=a(h/f,i);r.setXYZ(l,y*p,a(d,t),m*p)}s.computeVertexNormals();let o=s.attributes.normal,c=e+1;for(let l=0;l<r.count/c;l++){let u=l*c,d=u+c-1,h=new I(o.getX(u)+o.getX(d),o.getY(u)+o.getY(d),o.getZ(u)+o.getZ(d)).normalize();o.setXYZ(u,h.x,h.y,h.z),o.setXYZ(d,h.x,h.y,h.z)}return hf[n]=s}function um(i,t,e,n,s,r){let a=He.ct>.9?56:He.ct>.7?40:He.ct>.4?28:18,o=He.ct>.9?9:He.ct>.7?6:He.ct>.4?4:2,c=[],l=[];for(let h=0;h<=o+1;h++){let f=Math.min(1,h/o);for(let p=0;p<a;p++){let y=p/a*Ne*2,m=Math.cos(y),_=Math.sin(y),x=Math.sign(m)*Math.pow(Math.abs(m),r)*i*f,S=Math.sign(_)*Math.pow(Math.abs(_),r)*t*f+e,M=h>o?-.03:s*(1-Math.pow(f,9)*.45);c.push(x*(h>o?1.012:1),S,n(x,S)+M)}}for(let h=0;h<=o;h++)for(let f=0;f<a;f++){let p=h*a+f,y=h*a+(f+1)%a,m=p+a,_=y+a;l.push(p,m,y,y,m,_)}let u=new Re;u.setAttribute("position",new Zt(c,3)),u.setIndex(l),u.computeVertexNormals();let d=u.attributes.normal;for(let h=0;h<a;h++)d.setXYZ(h,0,0,1);return u}var fm=["#ff9a2e","#ffd23f","#2f3b75","#ffffff","#ff6f91","#35d0c0","#ffb14a","#5a4fcf"],dm=["#19dff0","#19dff0","#19dff0","#3df08c","#ffc933","#ff7ad9"],uf={tam:{than:"#8457d6",nhan:"#ff9a2e",ang:"sao",tai:"taiNghe",do:"bangViec",co:"khan",dau:0},my:{nhan:"#ffd23f",ang:"bong",tai:"dia",do:"kinhLup",dau:1},linh:{nhan:"#ffffff",ang:"la",tai:"dia",do:"but",dau:0,co:"no"},hoa:{than:"#e8607a",nhan:"#ffd23f",ang:"coVe",tai:"bong",do:"mau",dau:1},dung:{than:"#23a6c4",nhan:"#ff5c7a",ang:"doi",tai:"dia",do:"phim",dau:2},trang:{nhan:"#ff8f5a",ang:"song",tai:"taiNghe",do:"dienThoai",dau:0},dai:{nhan:"#2f3b75",ang:"set",tai:"canh",do:"loa",dau:2},bao:{nhan:"#ffd23f",ang:"bong",tai:"dia",do:"bieuDo",dau:2},thao:{nhan:"#ff9a2e",ang:"tim",tai:"taiNghe",do:"boDam",dau:0},ngoc:{than:"#4cc9c0",nhan:"#ff6f91",ang:"hoa",tai:"taiNghe",do:"qua",dau:1,co:"no"},minh:{nhan:"#2f3b75",ang:"muTotNghiep",tai:"dia",do:"sach",dau:0},phuc:{nhan:"#2f6b4f",ang:"xu",tai:"dia",do:"mayTinh",dau:2,co:"caVat"},liem:{nhan:"#ffffff",ang:"coi",tai:"canh",do:"khien",dau:2},hien:{nhan:"#ffd23f",ang:"bong",tai:"bong",do:"tui",dau:1},kien:{nhan:"#ff9a2e",ang:"chongChong",tai:"oc",do:"co_le",dau:2},"thu-ky":{than:"#ff7fb0",nhan:"#ffffff",ang:"tim",tai:"taiNghe",do:"bangViec",dau:1,co:"no"}},pm=[[/video|phim|flow|đạo diễn|dựng/i,"phim"],[/ảnh|camera/i,"mayAnh"],[/thiết kế|thương hiệu|họa/i,"mau"],[/live|trực/i,"boDam"],[/seo|thám|nghiên cứu|thị trường/i,"kinhLup"],[/quảng cáo|ads/i,"loa"],[/kế toán|tài chính/i,"mayTinh"],[/báo cáo|số liệu/i,"bieuDo"],[/hội nhóm|share|đăng|facebook|tiktok|youtube|kênh/i,"dienThoai"],[/kỹ thuật|đấu nối|web|quy trình|công nghệ/i,"co_le"],[/duyệt|kiểm/i,"khien"],[/giảng|huấn|hồ sơ|khóa|học/i,"sach"],[/chốt|bán|sản phẩm|mỹ phẩm/i,"tui"],[/content|viết|kịch bản|biên tập|truyện/i,"but"],[/chăm|tư vấn|khách/i,"qua"]],mm=["bong","doi","la","sao","set","song","tim","hoa","chongChong","xu","coVe"],qv=["dia","dia","bong","canh","oc","taiNghe"];function ir(i,t,e,n){let s=Ps(i.id),r=ei(s),a=uf[i.id]||{},o=new Lt(t),c={};o.getHSL(c);let l=e||0,u=l?(l%2?1:-1)*Math.ceil(l/2)*Math.min(.085,.5/Math.max(4,n||4)):0,d=a.than||new Lt().setHSL((c.h+u+1)%1,Math.min(.78,Math.max(.42,c.s*1.02)),Math.min(.68,Math.max(.44,c.l+[0,.06,-.06,.1,-.02][l%5]))).getStyle(),h=String(i.name||"")+" "+String(i.title||""),f=pm.find(y=>y[0].test(String(i.name||"")))||pm.find(y=>y[0].test(h)),p=y=>y[Math.floor(r()*y.length)];return{robot:1,than:d,nhan:a.nhan||fm[(s+l)%fm.length],matMau:dm[a.than||uf[i.id]?0:s%dm.length],ang:a.ang||mm[(l+s)%mm.length],tai:a.tai||p(qv),dau:a.dau!=null?a.dau:s%3,doNghe:a.do||(f?f[1]:p(["bangViec","but","dienThoai"])),coAo:a.co||[null,null,"khan","no",null,"caVat"][s%6],kieuMat:uf[i.id]?0:s%4}}function _m(i,t,e,n){let s=t.than,r=_e(s,"#ffffff",.16),a=_e(s,"#1c1836",.34),o=t.nhan,c=_e(o,"#1c1836",.22),l="#c9cede",u="#3a3d52",d=n.hong,h=d+n.co+n.dau,f={x:e.dau,b:.34},p={x:e.than,b:.36},y=(k,G,K,X,nt,ot,Nt,Ft,q)=>i.them(k,Ge(G,K,X,q.rx||0,q.ry||0,q.rz||0,nt,ot,Nt),Ft,q),m=[[.42,.325,.355,.82,.86],[.4,.355,.365,.95,.95],[.425,.315,.345,.66,.72]][t.dau||0],[_,x,S,M,w]=m,A=(k,G)=>{let K=Math.pow(Math.min(1,Math.abs(G)/x),1/w),X=Math.sqrt(Math.max(0,1-K*K)),nt=Math.pow(X,w),ot=Math.min(1,Math.pow(Math.min(1,Math.abs(k)/(_*nt+1e-6)),1/M));return S*Math.pow(Math.sqrt(1-ot*ot),M)*nt};if(y(hm(M,w),0,h,0,_,x,S,s,f),i.them(um(_*.8,x*.76,-.012,A,.02,.55),Ge(0,h,0),a,{...f,b:.4}),i.them(um(_*.72,x*.665,-.012,A,.031,.5),Ge(0,h,0),"#0b0d18",{...f,b:.09}),t.dau===2)for(let k of[-1,1])i.cau(.016,a,k*_*.72,h+x*.82,S*.3,{...f,seg:7});let v=A(.125,.012)+.04,T=A(0,.1)+.036,U={x:e.mat,s:1.05,b:.3},P=t.matMau;for(let k of[-1,1]){let G=k*.125;t.kieuMat===1?i.cau(.055,P,G,h+.012,v-.012,{...U,sz:.3,seg:14}):t.kieuMat===2?i.hop(.08,.115,.02,P,G,h+.012,v-.004,{...U,r:.035}):t.kieuMat===3?i.xuyen(.047,.017,P,G,h-.008,v-.004,{...U,cung:Ne,seg:14,seg2:6}):i.cau(.046,P,G,h+.012,v-.012,{...U,sx:.9,sy:1.42,sz:.34,seg:16})}i.xuyen(.042,.0095,P,0,h-.088,T,{x:e.cuoi,s:1.05,cung:Ne*.8,rz:Ne+Ne*.1,seg:12,seg2:5}),i.cau(.046,P,0,h-.108,T-.006,{x:e.mieng,s:.95,sx:1.2,sy:.95,sz:.3,seg:14});let N=_*.985;for(let k of[-1,1]){let G=t.tai,K=-.01,X={...f,rz:Ne/2};G==="taiNghe"?(i.tru(.125,.125,.07,o,k*(N+.02),h-.015,K,X),i.tru(.09,.1,.05,c,k*(N+.065),h-.015,K,{...f,rz:k*-Ne/2})):G==="canh"?(i.tru(.09,.1,.06,l,k*N,h,K,X),i.hop(.035,.2,.13,o,k*(N+.05),h+.07,K-.03,{...f,rz:k*-.35,rx:-.3,r:.016})):G==="bong"?(i.cau(.1,o,k*(N+.005),h,K,{...f,sx:.65,seg:16}),i.xuyen(.082,.015,l,k*(N-.01),h,K,{...f,ry:Ne/2})):G==="oc"?(i.tru(.1,.1,.055,l,k*(N+.005),h,K,{...X,seg:6,b:.3}),i.tru(.055,.055,.1,u,k*(N+.02),h,K,X)):(i.tru(.115,.12,.05,l,k*(N-.005),h,K,{...X,b:.28}),i.tru(.075,.075,.07,_e(l,"#6f7590",.35),k*(N+.012),h,K,{...X,b:.28}))}t.tai==="taiNghe"&&(i.xuyen(_+.045,.026,"#2a3566",0,h,-.01,{...f,cung:Ne,sy:(x+.06)/(_+.045),seg:36}),i.nang_(.013,.19,"#2a3566",-N+.075,h-.155,.19,{...f,rx:-1.15,ry:.45,seg:6}),i.nang_(.03,.05,o,-N+.17,h-.19,.3,{...f,rz:Ne/2,ry:-.4,seg:10}));let F=h+x*.97,B=k=>(i.tru(.045,.06,.04,l,0,F+.005,-.01,f),i.tru(.013,.016,k,l,0,F+k/2,-.01,{...f,seg:8}),F+k),L=t.ang;if(L!=="muTotNghiep"&&L!=="doi"&&L!=="coi"){let k=B(.15),G={...f,s:.22,b:.3};if(L==="sao")i.ep(Yv(.1,.046),.05,"#ffd23f",0,k+.06,-.01,{...G,vat:.014});else if(L==="la")i.cau(.06,"#7ed957",.055,k+.02,-.01,{...G,sx:1.4,sy:.5,sz:.75,rz:.5}),i.cau(.05,"#5fc24a",-.045,k+.005,-.01,{...G,sx:1.4,sy:.5,sz:.75,rz:-.5});else if(L==="set")i.ep(Zv(.11),.035,"#ffd23f",0,k+.06,-.01,{...G,s:.6,vat:.01});else if(L==="song"){i.cau(.038,o,0,k,-.01,G);for(let K=1;K<3;K++)for(let X of[0,Ne])i.xuyen(.045+K*.034,.009,o,0,k,-.01,{...G,cung:1.3,rz:X-.65,seg:8,seg2:5,s:.5})}else if(L==="tim"){for(let K of[-1,1])i.cau(.045,"#ff5d86",K*.032,k+.055,-.01,{...G,sy:1.1});i.cau(.05,"#ff5d86",0,k+.02,-.01,{...G,sy:1.05,rz:.78})}else if(L==="hoa"){for(let K=0;K<5;K++)i.cau(.036,K%2?"#ffffff":"#ffc2d9",Math.sin(K*1.257)*.05,k+.03+Math.cos(K*1.257)*.05,-.01,{...G,sz:.6,seg:9});i.cau(.032,"#ffd23f",0,k+.03,.012,G)}else if(L==="chongChong"){i.cau(.034,o,0,k,-.01,G);for(let K of[-1,1])i.cau(.1,"#ffd23f",K*.1,k+.02,-.01,{...G,sy:.1,sz:.34,rx:K*.3})}else L==="xu"?(i.tru(.075,.075,.025,"#ffd23f",0,k+.05,-.01,{...G,rx:Ne/2,b:.2}),i.hop(.018,.07,.034,"#d99a1c",0,k+.05,-.01,{...G,r:.006})):L==="coVe"?(i.tru(.022,.026,.05,l,0,k,-.01,{...f,seg:10}),i.non(.045,.13,o,0,k+.085,-.01,{...G,seg:14})):i.cau(.058,o,0,k+.03,-.01,G)}else if(L==="doi")for(let k of[-1,1])i.tru(.012,.014,.17,l,k*.16,F+.035,-.01,{...f,rz:k*-.42,seg:8}),i.cau(.047,o,k*.2,F+.13,-.01,{...f,s:.22});else L==="coi"?(i.tru(.075,.085,.05,u,0,F+.015,-.01,f),i.cau(.068,"#ff4d4d",0,F+.06,-.01,{...f,s:1.1,sy:1.05})):(i.tien([[.2,0],[.215,.1],[0,.12]],"#2a2f52",0,F-.06,-.02,{...f,b:.8}),i.hop(.56,.035,.56,"#2a2f52",0,F+.075,-.02,{...f,ry:Ne/4,r:.012,b:.8}),i.cau(.024,"#ffd23f",0,F+.1,-.02,f),i.nang_(.009,.16,"#ffd23f",.27,F+0,.1,{...f,seg:5}),i.cau(.032,"#ffd23f",.27,F-.09,.1,{...f,sy:1.5}));i.tru(.07,.08,.1,u,0,d+n.co-.005,0,{...p,b:.5}),i.xuyen(.082,.018,l,0,d+n.co-.035,0,{...p,rx:Ne/2,b:.3}),i.tien([[0,-.075],[.085,-.07],[.15,-.03],[.19,.06],[.208,.17],[.206,.26],[.175,.345],[.11,.395],[0,.405]],s,0,d,0,{...p,sz:.86,seg:30}),i.ep(gm(.225,.205,.05),.03,r,0,d+.175,.158,{...p,rx:-.04,vat:.012}),i.ep(gm(.24,.22,.055),.02,a,0,d+.175,.152,{...p,rx:-.04,vat:.006}),i.cau(.02,o,-.075,d+.24,.188,{...p,s:.9,seg:9}),i.hop(.085,.016,.012,o,.038,d+.24,.188,{...p,r:.006,s:.25});for(let k=0;k<3;k++)i.hop(.022,.03+k*.022,.012,k===2?o:"#ffffff",-.04+k*.04,d+.115+k*.011,.189,{...p,r:.006,s:.3});if(i.tien([[.155,-.055],[.182,-.02],[.18,0],[.15,-.03]],u,0,d-.005,0,{...p,sz:.86}),t.coAo==="khan")i.xuyen(.115,.042,o,0,d+n.co-.045,0,{...p,rx:Ne/2-.1,b:.85,sy:.95}),i.hop(.075,.19,.035,c,.075,d+.27,.185,{...p,rz:.16,rx:-.16,r:.015,b:.85});else if(t.coAo==="no"){for(let k of[-1,1])i.cau(.055,o,k*.052,d+.345,.168,{...p,sx:1.05,sy:.8,sz:.55,rz:k*.3,b:.7});i.cau(.026,c,0,d+.345,.192,p)}else t.coAo==="caVat"&&(i.hop(.05,.042,.035,o,0,d+.345,.165,{...p,r:.012,b:.7}),i.hop(.062,.12,.022,c,0,d+.272,.186,{...p,r:.01,rx:-.1,b:.7}));let W=d+n.vaiY-.015;for(let k of[-1,1]){let G=k<0?e.vaiT:e.vaiP,K=k*n.vaiX,X={x:G,b:.36},nt={x:G+1,b:.36},ot={x:G+2,b:.4};i.cau(.092,o,K*.98,W+.012,0,{...X,sx:1.05,sy:.98,seg:18}),i.tru(.047,.052,.15,s,K,W-.115,0,{...X,seg:14}),i.cau(.05,u,K,W+.015-n.bap,0,{x:G+1,b:.5,seg:12}),i.tien([[.044,0],[.07,-.03],[.066,-.13],[.05,-.155],[0,-.155]].reverse(),s,K,W+0-n.bap-.01,0,{...nt,seg:18}),i.xuyen(.052,.012,o,K,W-n.bap-.16,0,{...nt,rx:Ne/2});let Nt=W-n.bap-n.cang2-.01;i.cau(.057,r,K,Nt,.004,{...ot,sx:.8,sy:1,sz:1.02,seg:14});for(let Gt=0;Gt<3;Gt++)i.nang_(.0195,.034,r,K+k*.002,Nt-.058,.036-Gt*.036,{...ot,rx:(1-Gt)*-.16,seg:8,cap:3});i.nang_(.0195,.026,r,K-k*.032,Nt-.012,.05,{...ot,rx:-.6,rz:k*.3,seg:8,cap:3});let Ft=k<0?e.dungT:e.dungP,q=k*.1,Mt={x:Ft,b:.36},Bt={x:Ft+1,b:.36};i.cau(.07,u,q,d-.03,0,{x:Ft,b:.5,seg:12}),i.tru(.062,.066,.17,s,q,d-.125,0,{...Mt,seg:16}),i.cau(.062,u,q,d-n.dui,0,{x:Ft+1,b:.5,seg:12}),i.tien([[0,-.205],[.108,-.205],[.112,-.175],[.09,-.09],[.062,-.015],[0,0]],s,q,d-n.dui,.002,{...Bt,seg:22}),i.xuyen(.1,.013,o,q,d-n.dui-.185,.002,{...Bt,rx:Ne/2}),i.them(hm(.85,.8),Ge(q,.062,.035,0,0,0,.108,.092,.158),o,{x:Ft+1,b:.4}),i.hop(.205,.038,.305,"#77799a",q,.019,.035,{x:Ft+1,r:.017,b:.8}),i.hop(.1,.02,.02,"#ffffff",q,.075,.186,{x:Ft+1,r:.008,rx:-.5})}if(t.mu==="nonRom"&&(i.tru(.6,.62,.03,"#efd08a",0,h+x*.72,-.01,{...f,seg:30,b:.9}),i.tien([[.35,0],[.34,.12],[.28,.24],[.1,.28],[0,.285]],"#efd08a",0,h+x*.72,-.02,{...f,b:.9}),i.tien([[.36,0],[.356,.07],[.33,.075]],"#ff6f91",0,h+x*.73,-.02,f)),t.mu==="kinhMat")for(let k of[-1,1])i.hop(.2,.13,.03,"#1a1b28",k*.13,h+.015,v+.012,{...f,r:.05,b:.08})}var gm=(i,t,e)=>{let n=new tn,s=-i/2,r=-t/2;return n.moveTo(s+e,r),n.lineTo(s+i-e,r),n.absarc(s+i-e,r+e,e,-Ne/2,0),n.lineTo(s+i,r+t-e),n.absarc(s+i-e,r+t-e,e,0,Ne/2),n.lineTo(s+e,r+t),n.absarc(s+e,r+t-e,e,Ne/2,Ne),n.lineTo(s,r+e),n.absarc(s+e,r+e,e,Ne,Ne*1.5),n},Yv=(i,t)=>{let e=new tn;for(let n=0;n<10;n++){let s=n/10*Ne*2+Ne/2,r=n%2?t:i;n?e.lineTo(Math.cos(s)*r,Math.sin(s)*r):e.moveTo(Math.cos(s)*r,Math.sin(s)*r)}return e.closePath(),e},Zv=i=>{let t=new tn;return[[.25,1],[-.5,-.1],[-.02,-.1],[-.25,-1],[.55,.18],[.06,.18]].forEach((e,n)=>n?t.lineTo(e[0]*i,e[1]*i):t.moveTo(e[0]*i,e[1]*i)),t.closePath(),t};function xm(i,t,e,n,s){let r=n.vaiX+.015,a=n.hong+n.vaiY-n.bap-n.cang2-.03,o=.09,c={x:e.tayP,b:.4},l="#ffffff",u="#26315f",d="#ff9a2e",h=f=>({...c,...f});switch(t){case"bangViec":i.hop(.27,.35,.03,u,r,a+.05,o+.06,h({r:.025,rx:-.25})),i.hop(.23,.29,.012,l,r,a+.04,o+.08,h({r:.008,rx:-.25,s:.15})),i.hop(.12,.045,.035,d,r,a+.21,o+.03,h({r:.015,rx:-.25}));for(let f=0;f<3;f++)i.hop(.03,.03,.008,d,r-.075,a+.12-f*.08,o+.07+f*.02,h({rx:-.25,r:.004})),i.hop(.12,.014,.008,u,r+.025,a+.12-f*.08,o+.07+f*.02,h({rx:-.25,r:.003}));break;case"kinhLup":i.xuyen(.125,.024,u,r,a+.3,o,h({b:.3})),i.tru(.115,.115,.012,"#cdefff",r,a+.3,o,h({rx:Ne/2,b:.1,s:.3})),i.nang_(.028,.17,d,r,a+.07,o,h({}));break;case"but":i.tru(.042,.042,.34,d,r,a+.1,o,h({rz:.3,seg:6})),i.non(.042,.09,"#ffe2bd",r+.064,a-.105,o,h({rz:.3+Ne,seg:6})),i.tru(.044,.044,.05,"#ff8fab",r-.06,a+.285,o,h({rz:.3})),i.tru(.045,.045,.025,"#c9cede",r-.049,a+.25,o,h({rz:.3}));break;case"mau":i.tru(.02,.024,.26,"#c98f5a",r,a+.12,o,h({})),i.tru(.03,.03,.05,"#c9cede",r,a+.27,o,h({})),i.non(.036,.12,d,r,a+.35,o,h({})),i.tru(.15,.15,.025,"#fff3de",r-.47,a+.1,o+.1,{x:e.tayT,rx:1.2,b:.6,seg:24}),[["#ef5d60",-.06,.04],["#4fb0e8",.05,.06],["#6cc067",-.02,-.07],["#f6c445",.08,-.03]].forEach(f=>i.cau(.028,f[0],r-.47+f[1],a+.11+f[2]*.9,o+.13-f[2]*.3,{x:e.tayT,sz:.6,seg:9}));break;case"phim":i.hop(.36,.25,.035,u,r-.02,a+.04,o+.07,h({r:.015})),i.hop(.36,.05,.04,"#1c2445",r-.02,a+.19,o+.07,h({r:.01})),i.hop(.36,.05,.04,"#1c2445",r-.035,a+.275,o+.07,h({r:.01,rz:.28}));for(let f=0;f<4;f++)i.hop(.045,.052,.044,l,r-.15+f*.09,a+.19,o+.07,h({r:.004,rz:-.4})),i.hop(.045,.052,.044,l,r-.165+f*.088,a+.24+f*.0255,o+.07,h({r:.004,rz:.65}));break;case"mayAnh":i.hop(.32,.2,.13,"#343a55",r,a+.08,o+.05,h({r:.04})),i.tru(.08,.085,.1,"#1c2036",r,a+.08,o+.14,h({rx:Ne/2})),i.tru(.055,.055,.02,"#8fd6ff",r,a+.08,o+.195,h({rx:Ne/2,b:.1,s:.4})),i.hop(.1,.05,.08,d,r-.06,a+.2,o+.05,h({r:.015}));break;case"loa":i.tien([[.045,0],[.06,.03],[.15,.26],[.165,.27],[.15,.285],[.04,.04],[0,.03]],l,r,a+.05,o+.02,h({rx:1.15,b:.5,seg:22})),i.tru(.055,.055,.12,d,r,a+.035,o-.03,h({rx:1.15})),i.nang_(.018,.08,u,r,a-.02,o,h({}));break;case"bieuDo":i.hop(.36,.27,.03,u,r,a+.1,o+.06,h({r:.025,rx:-.1})),i.hop(.31,.22,.01,l,r,a+.1,o+.08,h({r:.01,rx:-.1,s:.2}));for(let f=0;f<4;f++)i.hop(.045,.05+f*.035,.01,f===3?d:"#5b8def",r-.1+f*.065,a+.035+f*.0175,o+.09,h({r:.004,rx:-.1,s:.4}));break;case"mayTinh":i.hop(.21,.29,.045,u,r,a+.1,o+.05,h({r:.03})),i.hop(.16,.06,.02,"#bfe9ff",r,a+.19,o+.072,h({r:.008,s:.5}));for(let f=0;f<9;f++)i.hop(.042,.036,.02,f===8?d:l,r-.055+f%3*.055,a+.115-Math.floor(f/3)*.05,o+.074,h({r:.008}));break;case"dienThoai":i.hop(.17,.31,.028,"#1c2036",r,a+.1,o+.04,h({r:.025})),i.hop(.145,.26,.01,"#eaf6ff",r,a+.1,o+.056,h({r:.012,s:.5}));for(let f of[-1,1])i.cau(.03,"#ff5d73",r+f*.02,a+.135,o+.062,h({sz:.4,s:.5,seg:10}));i.cau(.034,"#ff5d73",r,a+.11,o+.062,h({sz:.4,s:.5,seg:10}));break;case"boDam":i.nang_(.026,.16,"#343a55",r,a+.08,o,h({})),i.cau(.058,"#c9cede",r,a+.22,o,h({b:.3})),i.xuyen(.05,.012,d,r,a+.175,o,h({rx:Ne/2}));break;case"qua":i.hop(.21,.19,.21,"#ff6f91",r,a+.06,o+.07,h({r:.02})),i.hop(.045,.2,.22,l,r,a+.06,o+.07,h({r:.008})),i.hop(.22,.2,.045,l,r,a+.06,o+.07,h({r:.008}));for(let f of[-1,1])i.xuyen(.035,.014,l,r+f*.035,a+.185,o+.07,h({rz:f*.5}));break;case"sach":for(let f=0;f<2;f++)i.hop(.27,.05,.2,["#5b8def",d][f],r,a+.02+f*.062,o+.06,h({r:.012,ry:f*.2})),i.hop(.255,.034,.205,l,r+.01,a+.02+f*.062,o+.062,h({r:.004,ry:f*.2}));break;case"khien":i.ep(Kv(.17),.035,"#4fb36b",r,a+.1,o+.07,h({vat:.012})),i.nang_(.018,.05,l,r-.04,a+.075,o+.105,h({rz:.78,seg:6})),i.nang_(.018,.11,l,r+.03,a+.1,o+.105,h({rz:-.66,seg:6}));break;case"tui":i.hop(.25,.24,.12,d,r,a-.06,o+.05,h({r:.015})),i.xuyen(.055,.012,u,r,a+.06,o+.05,h({cung:Ne})),i.cau(.04,l,r,a-.05,o+.112,h({sz:.2,s:.3}));break;case"co_le":i.hop(.05,.25,.025,"#c9cede",r,a+.1,o,h({r:.012,b:.25})),i.xuyen(.062,.026,"#c9cede",r,a+.29,o,h({b:.25,cung:Ne*1.5,rz:Ne*.75})),i.xuyen(.035,.02,d,r,a-.04,o,h({b:.3}));break}}var Kv=i=>{let t=new tn;return t.moveTo(0,i*1.05),t.quadraticCurveTo(i*.5,i*.86,i*.92,i*.8),t.quadraticCurveTo(i,-i*.45,0,-i*1.1),t.quadraticCurveTo(-i,-i*.45,-i*.92,i*.8),t.quadraticCurveTo(-i*.5,i*.86,0,i*1.05),t};var Y={hong:0,than:1,dau:2,vaiT:3,khuyuT:4,tayT:5,vaiP:6,khuyuP:7,tayP:8,dungT:9,goiT:10,dungP:11,goiP:12,mat:13,mieng:14,cuoi:15,may:16},Ht={hong:.56,dui:.25,cang:.25,vaiY:.345,vaiX:.235,bap:.2,cang2:.19,co:.43,dau:.335},Ao=(()=>{let i=Ht.hong,t=i+Ht.vaiY;return[[0,i,0],[0,i,0],[0,i+Ht.co,0],[-Ht.vaiX,t,0],[-Ht.vaiX,t-Ht.bap,0],[-Ht.vaiX,t-Ht.bap-Ht.cang2,0],[Ht.vaiX,t,0],[Ht.vaiX,t-Ht.bap,0],[Ht.vaiX,t-Ht.bap-Ht.cang2,0],[-.1,i-.02,0],[-.1,i-Ht.dui,0],[.1,i-.02,0],[.1,i-Ht.dui,0],[0,i+Ht.co+Ht.dau,0],[0,i+Ht.co+.17,.33],[0,i+Ht.co+.17,.33],[0,i+Ht.co+Ht.dau+.1,0]]})(),Jv=Ao.map((i,t)=>t===Y.mieng||t===Y.cuoi?[0,Ht.hong+Ht.co+Ht.dau-.108,.38]:i),$v=[-1,0,1,1,3,4,1,6,7,0,9,0,11,2,2,2,2];var he=Math.PI,ff={};function jv(){let i=He.ct>.7?1:0;if(ff[i])return ff[i];let t=new Jn(.36,i?40:20,i?30:14),e=t.attributes.position;for(let r=0;r<e.count;r++){let a=e.getX(r),o=e.getY(r),c=e.getZ(r),l=o/.36,u=Math.exp(-Math.pow((l+.38)/.34,2)),d=Math.max(0,-l-.45);a*=1.04+u*.055-d*.1,c*=.96+u*.05+(c>0?d*.06:-d*.1),o*=l<0?.985:.97,e.setXYZ(r,a,o,c)}t.computeVertexNormals();let n=t.attributes.normal,s=(i?40:20)+1;for(let r=0;r<e.count/s;r++){let a=r*s,o=a+s-1,c=new I(n.getX(a)+n.getX(o),n.getY(a)+n.getY(o),n.getZ(a)+n.getZ(o)).normalize();n.setXYZ(a,c.x,c.y,c.z),n.setXYZ(o,c.x,c.y,c.z)}return ff[i]=t}function Qv(i,t){let e=Ao[Y.dau][1]+Ht.dau,n={x:Y.dau};i.them(jv(),new qt().makeTranslation(0,e,0),t.da,{...n,b:.58});for(let s of[-1,1]){i.cau(.075,t.da,s*.365,e-.04,-.01,{...n,b:.6,sx:.55,sy:1,sz:.8,seg:12}),i.cau(.04,_e(t.da,"#d9735e",.35),s*.39,e-.04,.012,{...n,sx:.4,seg:8});let r={x:Y.mat};i.cau(.052,"#231a1c",s*.135,e-.012,.33,{...r,b:.12,sx:.82,sy:1.28,sz:.42,seg:16}),i.cau(.017,"#ffffff",s*.135+.016,e+.018,.354,{...r,b:.2,s:.7,sz:.5,seg:8,seg2:6}),i.cau(.009,"#ffffff",s*.135-.014,e-.034,.354,{...r,s:.5,sz:.5,seg:6,seg2:5}),t.nam||i.nang_(.007,.03,"#231a1c",s*.186,e+.036,.312,{...r,rz:s*-1,seg:6,cap:2}),i.cau(.06,_e(t.da,"#ff6f61",.42),s*.215,e-.105,.268,{...n,b:.8,sx:1,sy:.62,sz:.34,ry:s*.62,seg:12}),i.nang_(t.nam?.0135:.009,.062,t.mauToc,s*.138,e+.1,.333,{x:Y.may,rz:he/2-s*.16,ry:s*.3,seg:7,cap:3})}i.cau(.03,_e(t.da,"#d9735e",.2),0,e-.075,.35,{...n,b:.6,sy:.8,seg:10}),i.xuyen(.052,.0105,"#8f3a34",0,e-.118,.322,{x:Y.cuoi,cung:he*.84,rz:he+he*.08,rx:.1,seg:14,seg2:6}),i.cau(.052,"#6b1f22",0,e-.15,.312,{x:Y.mieng,b:.5,sx:1.05,sy:.95,sz:.5,seg:14}),i.cau(.03,"#f08a80",0,e-.172,.326,{x:Y.mieng,sx:1,sy:.5,sz:.42,seg:10}),i.hop(.058,.014,.012,"#ffffff",0,e-.118,.334,{x:Y.mieng,r:.005})}function tM(i,t){let e=Ao[Y.dau][1]+Ht.dau,n=t.mauToc,s=_e(n,"#8a5a3c",.1),r={x:Y.dau,b:.62},a=t.toc;((u,d)=>{let h=new Jn(u,Math.round(26*Math.max(.5,He.ct)),Math.round(16*Math.max(.5,He.ct)),0,he*2,0,he*.54);i.them(h,new qt().compose(new I(0,e+.022,-.028),new Qe().setFromEuler(new Cn(d,0,0)),new I(1.04,1,1)),n,r)})(.39,-.46),i.cau(.372,n,0,e-.02,-.07,{...r,sy:.92,sz:.88,seg:22});let c=(u,d)=>u.forEach(([h,f,p,y,m])=>i.nang_(d||.062,.12,h%2?n:s,h,e+f,p,{...r,rz:y,rx:-.35,sx:1,seg:10,cap:4})),l=(u,d,h,f,p,y,m)=>i.nang_(p,f,n,u,e+d,h,{...r,rx:y||0,rz:m||0,seg:12,cap:5});if(a==="re"||a==="ngan"){a==="re"?(i.cau(.2,n,-.1,e+.27,.17,{...r,sx:1.25,sy:.55,sz:.85,rz:.3}),i.cau(.17,s,.13,e+.275,.15,{...r,sx:1.05,sy:.5,sz:.85,rz:-.42}),i.cau(.13,n,0,e+.36,.03,{...r,sx:1.6,sy:.5,sz:1.2})):t.pk&&t.pk.includes("muLuoi")||(i.cau(.22,n,0,e+.262,.13,{...r,sx:1.42,sy:.5,sz:.92}),i.cau(.16,s,0,e+.34,.02,{...r,sx:1.6,sy:.42,sz:1.3}));for(let u of[-1,1])i.hop(.05,.16,.12,n,u*.357,e+.03,.05,{...r,r:.02})}else if(a==="dung"){for(let u=0;u<7;u++){let d=-1.05+u*.35;i.non(.085,.2,u%2?n:s,Math.sin(d)*.27,e+.31-Math.abs(d)*.05,.14-Math.abs(d)*.05,{...r,rz:-d*.55,rx:.5,seg:9})}i.cau(.24,n,0,e+.26,.02,{...r,sx:1.3,sy:.55,sz:1.15})}else if(a==="roi"){let u=ei(Ps(n+a));for(let d=0;d<13;d++){let h=d/13*he*2,f=.22+u()*.05;i.cau(.1+u()*.035,d%3?n:s,Math.sin(h)*f,e+.25+u()*.07-(Math.cos(h)>.3?.01:.03),Math.cos(h)*f*.95+.03,{...r,sy:.8,seg:12})}i.cau(.2,n,0,e+.31,0,{...r,sx:1.2,sy:.55})}else if(a==="xoan"){let u=ei(Ps(n));for(let d=0;d<20;d++){let h=d/20*he*2;if(Math.cos(h)>.62){i.cau(.092,d%2?n:s,Math.sin(h)*.28,e+.22,Math.cos(h)*.29,{...r,seg:12});continue}i.cau(.115+u()*.03,d%2?n:s,Math.sin(h)*.35,e+.08-u()*.26,Math.cos(h)*.32-.05,{...r,seg:12}),i.cau(.115,n,Math.sin(h)*.28,e+.25,Math.cos(h)*.26-.04,{...r,seg:12})}}else{if(a==="dai"||a==="bui"?1:0)i.cau(.19,n,-.135,e+.215,.225,{...r,sx:1.12,sy:.72,sz:.55,rz:.62,ry:-.3}),i.cau(.19,s,.135,e+.215,.225,{...r,sx:1.12,sy:.72,sz:.55,rz:-.62,ry:.3});else for(let h=0;h<5;h++){let f=-.2+h*.1;i.cau(.085,h%2?s:n,f,e+.185-Math.abs(f)*.12,.3-Math.abs(f)*.32,{...r,sx:.85,sy:1.25,sz:.55,rz:-f*.8,seg:12})}let d=a==="dai"?.34:a==="bob"?.17:.07;for(let h of[-1,1])l(h*.345,.02-d/2,.06,d,a==="dai"?.072:.07,.04,h*-.05),(a==="dai"||a==="bob")&&l(h*.315,-.02-d/2,-.1,d+.06,.1,0,h*-.03);if(a==="dai"&&(i.cau(.3,n,0,e-.27,-.17,{...r,sx:1.02,sy:1.12,sz:.5}),i.cau(.2,s,0,e-.5,-.18,{...r,sx:1.2,sy:.8,sz:.5})),a==="bob"&&i.cau(.33,n,0,e-.16,-.1,{...r,sx:1.06,sy:.74,sz:.8}),a==="duoi"&&(i.cau(.075,t.nhan,0,e+.17,-.4,{...r,sz:.8}),i.cau(.13,n,0,e+.13,-.5,{...r}),i.nang_(.11,.26,s,0,e-.07,-.53,{...r,rx:.2}),i.non(.1,.2,n,0,e-.3,-.5,{...r,rx:he+.2})),a==="bui"&&(i.cau(.165,n,0,e+.4,-.12,{...r,seg:18}),i.xuyen(.1,.035,t.nhan,0,e+.315,-.1,{...r,rx:he/2-.25})),a==="haiBui")for(let h of[-1,1])i.cau(.135,n,h*.27,e+.31,-.06,{...r,seg:16}),i.xuyen(.085,.025,t.nhan,h*.225,e+.245,-.05,{...r,rz:h*-.75,rx:he/2})}}function eM(i,t){let e=Ao[Y.dau][1]+Ht.dau,n={x:Y.dau,b:.4},s=r=>t.pk&&t.pk.includes(r);if(s("kinhTron")){for(let r of[-1,1])i.xuyen(.082,.011,"#2b2430",r*.135,e-.012,.365,{...n,ry:r*.16,seg:22});i.nang_(.009,.05,"#2b2430",0,e+.005,.378,{...n,rz:he/2,seg:6,cap:2})}if(s("kinhVuong")){for(let r of[-1,1])for(let[a,o,c,l]of[[.17,.016,0,.058],[.17,.012,0,-.055],[.013,.12,.08,0],[.013,.12,-.08,0]])i.hop(a,o,.014,"#23242e",r*.135+c,e-.012+l,.362-Math.abs(c)*.1,{...n,r:.005,ry:r*.12});i.nang_(.009,.04,"#23242e",0,e+.01,.374,{...n,rz:he/2,seg:6,cap:2})}if(s("kinhMat")){for(let r of[-1,1])i.hop(.16,.1,.03,"#15161c",r*.125,e-.005,.355,{...n,r:.035,b:.1,ry:r*.14});i.nang_(.011,.06,"#15161c",0,e+.015,.37,{...n,rz:he/2,seg:6,cap:2})}if(s("kinhBoi")){for(let r of[-1,1])i.cau(.075,"#38b6e8",r*.125,e-.005,.335,{...n,sz:.5,b:.1});i.xuyen(.378,.016,"#1d4ed8",0,e,0,{...n,rx:he/2})}if(s("taiNghe")&&(i.xuyen(.405,.017,"#f4f5f9",0,e+.02,-.01,{...n,cung:he}),i.tru(.066,.066,.05,"#f4f5f9",-.405,e-.035,0,{...n,rz:he/2}),i.cau(.05,t.nhan,-.432,e-.035,0,{...n,sx:.4}),i.nang_(.01,.17,"#f4f5f9",-.35,e-.14,.16,{...n,rx:-1.12,ry:.5,seg:6}),i.cau(.027,"#30323d",-.27,e-.176,.262,n)),s("taiNgheTo")){i.xuyen(.415,.028,"#2c2d38",0,e+.02,-.01,{...n,cung:he});for(let r of[-1,1])i.tru(.105,.105,.075,"#2c2d38",r*.4,e-.03,0,{...n,rz:he/2}),i.tru(.07,.07,.02,t.nhan,r*.444,e-.03,0,{...n,rz:he/2,s:.35})}if(s("noi")&&(i.cau(.27,"#c8453b",-.05,e+.36,-.04,{...n,sx:1.42,sy:.42,sz:1.3,rz:.14,b:.9}),i.nang_(.014,.04,"#c8453b",-.07,e+.485,-.04,{...n,seg:6})),s("muLuoi")&&(i.them(new Jn(.405,24,12,0,he*2,0,he*.46),new qt().makeRotationX(-.12).setPosition(0,e+.045,-.01),t.nhan,n),i.them(new Pn(.25,.25,.025,24,1,!1,-he/2,he),new qt().makeRotationX(.14).setPosition(0,e+.1,.29),_e(t.nhan,"#000000",.18),n),i.cau(.03,"#ffffff",0,e+.45,-.04,n)),s("nonRom")&&(i.tru(.62,.64,.03,"#efd08a",0,e+.15,-.01,{...n,seg:30,rx:-.06}),i.tien([[.36,0],[.355,.12],[.3,.24],[.12,.29],[0,.295]],"#efd08a",0,e+.15,-.02,n),i.tien([[.368,0],[.366,.07],[.35,.075]],"#c2553d",0,e+.16,-.02,n)),s("nonThuyen")&&(i.tien([[.34,0],[.35,.08],[.43,.16],[.42,.21],[0,.235]],"#ffffff",0,e+.17,-.02,n),i.tien([[.36,0],[.365,.07],[.34,.075]],"#1b2136",0,e+.165,-.02,n),i.them(new Pn(.2,.2,.02,20,1,!1,-he/2,he),new qt().makeRotationX(.25).setPosition(0,e+.16,.27),"#1b2136",{...n,b:.2}),i.cau(.035,"#e9b949",0,e+.25,.4,{...n,sz:.5,b:.3})),s("nonTaiBeo")&&i.tien([[.5,-.06],[.38,.06],[.35,.2],[.28,.25],[0,.255]],"#7f8f4a",0,e+.13,-.02,n),s("bangDau")&&i.tien([[.375,0],[.385,.035],[.375,.07]],"#ff6b35",0,e+.1,-.01,{...n,sx:1.04}),s("butTai")&&i.tru(.014,.014,.22,"#f5b83d",.37,e+.06,.03,{...n,rx:1.35,rz:.1,seg:6}),s("vuong")){i.tien([[.2,0],[.24,.13],[.22,.13],[.18,0]],"#f0c24a",0,e+.345,-.03,{...n,b:.25,s:.15});for(let r=0;r<5;r++){let a=r/5*he*2;i.non(.055,.11,"#f0c24a",Math.sin(a)*.22,e+.51,Math.cos(a)*.22-.03,{...n,b:.25,s:.15,seg:6}),i.cau(.022,r%2?"#e5483f":"#38b6e8",Math.sin(a)*.23,e+.57,Math.cos(a)*.23-.03,{...n,b:.1})}}}function nM(i,t){let e=Ht.hong,n={x:Y.than},s=t.kieu,r=t.ao,a=_e(r,"#000000",.16),o=[[0,-.075],[.1,-.075],[.175,-.045],[.2,.03],[.198,.13],[.205,.23],[.2,.31],[.165,.375],[.1,.41],[0,.42]];if(i.tien((t.aoTran,o),t.aoTran?t.da:r,0,e,0,{...n,sz:.84,seg:26,b:.82}),i.tru(.075,.085,.09,t.da,0,e+Ht.co,.005,{...n,seg:14,b:.6}),t.vay&&i.tien([[0,.08],[.16,.08],[.205,.02],[.265,-.16],[.255,-.175],[0,-.12]],t.vay,0,e,0,{x:Y.hong,sz:.88,seg:26}),s==="vest"){i.ep(df([[-.075,.39],[.075,.39],[0,.14]]),.03,t.trong,0,e,.148,{...n,rx:-.04,vat:.01});for(let c of[-1,1])i.ep(df([[0,0],[.075,.03],[.05,-.1],[-.03,-.24]]),.022,a,c*.058,e+.36,.172,{...n,rx:-.06,ry:c*.2,rz:0,vat:.008,sc:1});i.cau(.013,"#f0c24a",0,e+.1,.172,n),i.cau(.013,"#f0c24a",0,e+.03,.172,n),i.tien([[.09,0],[.108,.02],[.1,.06],[.085,.06]],t.trong,0,e+.385,0,{...n,sz:.9})}else if(s==="somi"){for(let c of[-1,1])i.hop(.095,.05,.026,"#ffffff",c*.05,e+.392,.105,{...n,rz:c*-.55,ry:c*.3,r:.01});for(let c=0;c<3;c++)i.cau(.011,"#ffffff",0,e+.3-c*.085,.17+(c===1?.003:0),n);i.hop(.07,.012,.012,a,.09,e+.27,.158,{...n,r:.004,ry:.4})}else if(s==="hoodie"){i.xuyen(.125,.052,a,0,e+.39,-.02,{...n,rx:he/2-.22,sy:1,seg:22}),i.hop(.2,.1,.03,a,0,e+.07,.158,{...n,r:.03});for(let c of[-1,1])i.nang_(.008,.1,"#ffffff",c*.045,e+.29,.172,{...n,seg:6})}else if(s==="len")i.xuyen(.1,.032,a,0,e+.4,0,{...n,rx:he/2,seg:22}),i.tien([[.178,-.07],[.206,-.05],[.208,0],[.2,.01]],a,0,e,0,{...n,sz:.85});else if(s==="polo"){for(let c of[-1,1])i.hop(.1,.052,.028,r,c*.052,e+.39,.108,{...n,rz:c*-.5,ry:c*.3,r:.01}),i.hop(.1,.008,.03,"#e5483f",c*.056,e+.371,.117,{...n,rz:c*-.5,ry:c*.3,r:.002}),i.hop(.1,.008,.03,"#ffffff",c*.057,e+.379,.1155,{...n,rz:c*-.5,ry:c*.3,r:.002});i.hop(.036,.13,.012,a,0,e+.315,.164,{...n,r:.005,rx:-.12});for(let c=0;c<2;c++)i.cau(.009,"#c9cede",0,e+.345-c*.05,.171+c*.005,n);i.xuyen(.022,.006,"#ffffff",.09,e+.28,.163,{...n,ry:.45,seg:14}),i.hop(.05,.007,.008,"#ffffff",.09,e+.238,.167,{...n,ry:.45,r:.002})}else if(s==="thun")i.xuyen(.095,.02,a,0,e+.405,0,{...n,rx:he/2}),i.cau(.045,"#ffffff",.085,e+.27,.155,{...n,sz:.3,ry:.4});else if(s==="yem"){i.hop(.2,.19,.04,"#4a6fa5",0,e+.2,.15,{...n,r:.03}),i.tien([[0,-.085],[.12,-.085],[.185,-.05],[.212,.03],[.21,.1],[.2,.1]],"#4a6fa5",0,e,0,{...n,sz:.85});for(let c of[-1,1])i.nang_(.018,.13,"#4a6fa5",c*.085,e+.33,.125,{...n,rx:-.5,seg:6}),i.cau(.014,"#f0c24a",c*.08,e+.275,.172,n)}if(t.pk&&t.pk.includes("caVat")&&(i.hop(.045,.04,.03,t.nhan,0,e+.372,.135,{...n,r:.01}),i.ep(df([[-.02,0],[.02,0],[.036,-.19],[0,-.23],[-.036,-.19]]),.014,t.nhan,0,e+.36,.172,{...n,vat:.006})),t.pk&&t.pk.includes("ghimVang")&&i.cau(.024,"#f0c24a",-.1,e+.3,.165,{...n,sz:.5,b:.2,s:.3}),t.the!==!1&&s!=="boi"){for(let c of[-1,1])i.nang_(.006,.2,t.nhan,c*.055,e+.29,.168,{...n,rz:c*.3,rx:-.07,seg:5,cap:2});i.hop(.075,.095,.012,"#ffffff",0,e+.155,.183,{...n,r:.008}),i.hop(.055,.022,.006,t.nhan,0,e+.18,.19,{...n,r:.002})}}function df(i){let t=new tn;return i.forEach((e,n)=>n?t.lineTo(e[0],e[1]):t.moveTo(e[0],e[1])),t.closePath(),t}function iM(i,t){let e=Ht.hong,n=e+Ht.vaiY,s=t.tay||(t.kieu==="thun"||t.kieu==="yem"||t.kieu==="polo"?"ngan":"dai");for(let r of[-1,1]){let a=r<0?Y.vaiT:Y.vaiP,o=r*Ht.vaiX,c=Ht.bap+Ht.cang2,l=s!=="khong"&&!t.aoTran,u=l?t.ao:t.da,d=l&&s==="dai"?t.ao:t.da;i.cau(.078,u,o*.93,n-.008,0,{x:Y.than,seg:14,b:.82}),i.nang_(l?.067:.056,Ht.bap,u,o,n-Ht.bap/2,0,{x:a,x2:a+1,w:(m,_)=>ym(-_,Ht.bap/2-.05,Ht.bap/2+.06),b:.82,cap:6,seg:14}),i.nang_(d===t.ao?.06:.05,Ht.cang2-.03,d,o,n-Ht.bap-Ht.cang2/2+.015,0,{x:a+1,b:.8,cap:6,seg:14}),l&&t.kieu==="polo"&&(i.xuyen(.064,.0085,"#e5483f",o,n-Ht.bap+.02,0,{x:a,rx:he/2}),i.xuyen(.064,.0085,"#ffffff",o,n-Ht.bap+.006,0,{x:a,rx:he/2}),i.xuyen(.063,.0085,"#3457b8",o,n-Ht.bap-.008,0,{x:a,rx:he/2})),l&&s==="dai"&&i.tru(.062,.064,.035,t.kieu==="vest"?t.trong:_e(t.ao,"#000000",.14),o,n-c+.035,0,{x:a+1,seg:14}),i.cau(.062,t.da,o,n-c-.03,.005,{x:a+2,sx:.85,sy:1.08,b:.58,seg:14}),i.cau(.026,t.da,o-r*.045,n-c-.015,.03,{x:a+2,sy:1.4,b:.58,seg:8});let h=r<0?Y.dungT:Y.dungP,f=r*.1,p=t.quanNgan?0:1,y=t.quan||t.da;i.nang_(.092,Ht.dui-.05,y,f,e-Ht.dui/2-.015,0,{x:h,x2:h+1,w:(m,_)=>ym(-_,.04,.17),b:.85,cap:6,seg:14}),i.nang_(p&&t.quan?.085:.06,Ht.cang-.1,p&&t.quan?y:t.da,f,e-Ht.dui-Ht.cang/2+.03,0,{x:h+1,b:.85,cap:5,seg:14}),t.giay?(i.cau(.085,t.giay,f,.06,.035,{x:h+1,sx:.9,sy:.68,sz:1.42,b:.6,seg:16}),i.hop(.145,.032,.235,_e(t.giay,"#000000",.3),f,.017,.035,{x:h+1,r:.015})):i.cau(.07,t.da,f,.045,.04,{x:h+1,sx:.85,sy:.6,sz:1.5,b:.6,seg:12})}i.cau(.185,t.quan||t.da,0,e-.015,0,{x:Y.hong,sx:1.02,sy:.66,sz:.86,b:.85})}function ym(i,t,e){let n=Math.min(1,Math.max(0,(i-t)/(e-t)));return n*n*(3-2*n)}function sM(i,t){let e=Ht.hong+Ht.vaiY-Ht.bap-Ht.cang2-.04,n=Ht.vaiX,s={x:Y.tayP},r={x:Y.tayT},a=o=>t&&t.includes(o);if(a("bang")&&(i.hop(.3,.012,.22,"#30323d",-n+.06,e-.01,.11,{...r,r:.006}),i.hop(.27,.008,.19,"#bfe3ff",-n+.06,e-.001,.11,{...r,r:.003,s:.7})),a("hoSo")&&(i.hop(.24,.02,.3,"#f0c24a",n-.03,e-.02,.12,{...s,r:.008}),i.hop(.2,.01,.25,"#ffffff",n-.03,e-.004,.13,{...s,r:.004,s:.25})),a("ly")&&(i.tien([[0,0],[.04,0],[.052,.11],[.044,.11],[.036,.02]],"#ffffff",n,e-.03,.07,s),i.tru(.044,.044,.01,"#6b3f24",n,e+.062,.07,s)),a("dua")&&(i.cau(.1,"#7fae3f",n,e+.02,.1,s),i.tru(.05,.05,.02,"#fff8e6",n,e+.1,.1,s),i.tru(.007,.007,.16,"#e5483f",n+.02,e+.17,.1,{...s,rz:-.25,seg:6})),a("co")&&i.tru(.011,.02,1.5,"#b9803f",n,e,.6,{...s,rx:he/2,seg:8}),a("vot")&&(i.tru(.018,.018,.12,"#b9803f",n,e-.08,.02,{...s,seg:8}),i.tru(.1,.1,.018,"#e5483f",n,e-.2,.02,{...s,rx:he/2})),a("ta"))for(let[o,c]of[[-1,r],[1,s]]){i.tru(.014,.014,.26,"#aeb4c2",o*n,e,.02,{...c,rz:he/2,seg:8});for(let l of[-1,1])i.tru(.062,.062,.07,"#30323d",o*n+l*.11,e,.02,{...c,rz:he/2,seg:14})}a("can")&&(i.tru(.008,.02,1.9,"#8a5a34",n,e+.5,.8,{...s,rx:1.02,seg:7}),i.tru(.035,.035,.05,"#30323d",n,e-.02,.14,{...s,rz:he/2,seg:10})),a("mai")&&(i.tru(.014,.014,1.6,"#dfe3ec",n,e-.3,.03,{...s,seg:8}),i.hop(.17,.42,.025,"#30323d",n,e-1.2,.03,{...s,r:.012}))}function vm(i,t){let e=He.ct;He.ct=t||1;let n=new vn;return i.robot?(_m(n,i,Y,Ht),i.cam&&i.cam.includes("do")&&xm(n,i.doNghe,Y,Ht,i.nhan)):(nM(n,i),iM(n,i),Qv(n,i),i.troc||tM(n,i),eM(n,i)),sM(n,i.cam),He.ct=e,n.hinh()}var Mm=null;function pf(){return Mm||(Mm=lm({roughness:1}))}var rs=class{constructor(t,e){this.o=t,this.ct=e||1;let n=t.robot?Jv:Ao;this.xuong=n.map(()=>new Wr),n.forEach((s,r)=>{let a=$v[r],o=a<0?[0,0,0]:n[a];this.xuong[r].position.set(s[0]-o[0],s[1]-o[1],s[2]-o[2]),a>=0&&this.xuong[a].add(this.xuong[r])}),this.goc=new Rn,this.goc.rotation.order="YXZ",this.luoi=new ka(vm(t,this.ct),pf()),this.goc.add(this.xuong[0]),this.goc.add(this.luoi),this.goc.updateMatrixWorld(!0),this.luoi.bind(new Ha(this.xuong)),this.luoi.frustumCulled=!1,this.luoi.castShadow=!1,this.luoi.receiveShadow=!0,this.pha=Math.random()*6.28,this.chop=1+Math.random()*4,this.dangChop=0,this.mo=0,this.moMuon=0,this.dau=new I(0,0,0),this.tu="dung",this.ghe=.42,this.nghieng=0,this.nhin=null,this.kyLuat=0,this.x=0,this.y=0,this.z=0,this.h=0,this.duong=[],this.toc=3,this.cho=0,this._gat=0}doi(t){Object.assign(this.o,t),this.luoi.geometry.dispose(),this.luoi.geometry=vm(this.o,this.ct)}net(t){t!==this.ct&&(this.ct=t,this.doi({}))}camDo(t){(t||[]).join()!==(this.o.cam||[]).join()&&this.doi({cam:t||[]})}dat(t,e,n,s){this.x=t,this.y=e,this.z=n,s!=null&&(this.h=s),this.goc.position.set(t,e,n),this.goc.rotation.set(0,this.h,0)}dinhDau(t){return this.xuong[Y.dau].getWorldPosition(t)}capNhat(t,e){let n=this.xuong,s=this.tu,r=(p,y,m,_)=>n[p].rotation.set(y||0,m||0,_||0),a=he,o=this.pha;for(let p=0;p<13;p++)r(p,0,0,0);n[0].position.set(0,Ht.hong,0),r(Y.vaiT,0,0,-.13),r(Y.vaiP,0,0,.13),r(Y.khuyuT,-.12),r(Y.khuyuP,-.12);let c=p=>{n[0].position.y=p+.1;for(let y of[Y.dungT,Y.dungP])r(y,-1.5,0,y===Y.dungT?-.07:.07);r(Y.goiT,1.45),r(Y.goiP,1.45)},l=Math.sin(t*1.7+o);n[1].scale.set(1+l*.006,1+l*.012,1+l*.01);let u=this.moMuon>.02;switch(s){case"di":case"chay":{let p=s==="chay";this.buoc=(this.buoc||0)+e*(p?12.5:8.6);let y=Math.sin(this.buoc),m=p?.95:.62;r(Y.dungT,-y*m),r(Y.dungP,y*m),r(Y.goiT,Math.max(0,y)*(p?1.4:.75)),r(Y.goiP,Math.max(0,-y)*(p?1.4:.75));let _=(this.o.cam||[]).length?.25:1;r(Y.vaiT,y*m*.8*(this.o.cam&&this.o.cam.includes("bang")?.1:1)-(this.o.cam&&this.o.cam.includes("bang")?.75:0),0,-.16),r(Y.vaiP,-y*m*.8*_-(_<1?.5:0),0,.16),r(Y.khuyuT,p?-1.5:-.45),r(Y.khuyuP,p?-1.5:-.45),n[0].position.y=Ht.hong+Math.abs(Math.cos(this.buoc))*(p?.07:.035)-.02,r(Y.than,p?.16:.05,Math.sin(this.buoc)*.06,0),r(Y.dau,-.03,0,Math.sin(this.buoc)*.035);break}case"go":{c(this.ghe);let p=t*11+o;r(Y.than,.1+Math.sin(t*.8+o)*.02),r(Y.vaiT,-.72+Math.sin(p)*.06,.28,-.1),r(Y.vaiP,-.72+Math.sin(p+1.9)*.06,-.28,.1),r(Y.khuyuT,-.85),r(Y.khuyuP,-.85),r(Y.dau,.1+Math.sin(t*1.3+o)*.03,Math.sin(t*.6+o)*.12,Math.sin(t*.9+o)*.025);break}case"nghi":{c(this.ghe),r(Y.vaiT,-.5,.3,-.06),r(Y.vaiP,-.5,-.3,.06),r(Y.khuyuT,-.95),r(Y.khuyuP,-.95),r(Y.than,.03+Math.sin(t*.7+o)*.02,Math.sin(t*.31+o)*.06),r(Y.dau,.03+Math.sin(t*.53+o)*.04,Math.sin(t*.37+o*2)*.34,Math.sin(t*.29+o)*.05);break}case"hop":{c(this.ghe);let p=this.nangNoi||0;r(Y.than,.04-p*.03,Math.sin(t*.4+o)*.03);let y=Math.sin(t*2.3+o),m=Math.sin(t*1.7+o*2);r(Y.vaiT,-.62-p*(.25+.22*m),.25,-.1-p*.12),r(Y.khuyuT,-.95-p*.35*(m*.5+.5)),r(Y.vaiP,-.62-p*(.4+.3*y),-.25,.1+p*.18),r(Y.khuyuP,-.95-p*.5*(y*.5+.5)),r(Y.dau,.02+p*Math.sin(t*3.1)*.05,Math.sin(t*.4+o)*.06*(1-p),p*Math.sin(t*1.9+o)*.05);break}case"ngoi":c(this.ghe),r(Y.vaiT,-.55,.1,-.05),r(Y.vaiP,-.55,-.1,.05),r(Y.khuyuT,-.55),r(Y.khuyuP,-.55),r(Y.dau,0,Math.sin(t*.5+o)*.2);break;case"massage":c(this.ghe),r(Y.than,-.38),r(Y.dau,-.12,0,Math.sin(t*.6)*.08),n[0].position.x=Math.sin(t*38)*.005,r(Y.vaiT,-.45,0,-.12),r(Y.vaiP,-.45,0,.12),r(Y.khuyuT,-.4),r(Y.khuyuP,-.4);break;case"cau":c(this.ghe),r(Y.than,.06),r(Y.vaiT,-.95,.3,0),r(Y.vaiP,-.95+Math.sin(t*.9)*.05,-.1,0),r(Y.khuyuT,-.6),r(Y.khuyuP,-.45);break;case"uong":{c(this.ghe);let p=(Math.sin(t*.9+o)+1)/2;r(Y.vaiP,-.65-p*.55,-.25,0),r(Y.khuyuP,-1.1-p*.95),r(Y.vaiT,-.6,.2,0),r(Y.khuyuT,-.7),r(Y.dau,-.08*p,Math.sin(t*.5)*.15);break}case"ke":{c(this.ghe),r(Y.vaiT,-.6,.2,0),r(Y.khuyuT,-.7),r(Y.vaiP,-.75+Math.sin(t*2.4)*.28,-.1,.2),r(Y.khuyuP,-1.15),r(Y.dau,0,Math.sin(t*.7)*.2,Math.sin(t*1.1)*.06);break}case"nam":this.goc.rotation.x=this.nghieng||-1.5,r(Y.vaiT,-.2,0,-.35),r(Y.vaiP,(this.o.cam||[]).includes("dua")?-1.1:-.2,0,.35),r(Y.khuyuP,(this.o.cam||[]).includes("dua")?-1.3:-.2),r(Y.dungT,this.nghieng>-1.3?-.3:0,0,-.06),r(Y.dungP,this.nghieng>-1.3?-.3:0,0,.06);break;case"co":r(Y.than,.72),r(Y.dau,-.4),r(Y.dungT,-.3),r(Y.dungP,.2),r(Y.vaiT,-1.5,.2,-.3),r(Y.vaiP,-1.25+Math.max(0,Math.sin(t*1.6))*.4),r(Y.khuyuP,-.3);break;case"bong":{let p=Math.sin(t*4.2+o);n[0].position.set(p*.1,Ht.hong-.05,0),r(Y.dungT,-.35),r(Y.dungP,-.35),r(Y.goiT,.5),r(Y.goiP,.5),r(Y.than,.22,p*.4),r(Y.vaiP,-.85,0,.4+p*.5),r(Y.khuyuP,-.9),r(Y.vaiT,-.5),r(Y.khuyuT,-.9);break}case"nangTa":{let p=Math.max(0,Math.sin(t*2.4)),y=Math.max(0,-Math.sin(t*2.4));r(Y.khuyuT,-.2-p*2),r(Y.khuyuP,-.2-y*2),r(Y.dau,0,0,(p-y)*.06);break}case"coVu":{let p=Math.sin(t*7+o),y=(this.o.cam||[]).includes("bang");n[0].position.y=Ht.hong+Math.abs(p)*.03,r(Y.vaiP,-2.2+p*.3,0,.3),r(Y.khuyuP,-.5),y?(r(Y.vaiT,-.75,.2,0),r(Y.khuyuT,-.95)):(r(Y.vaiT,-2.2-p*.3,0,-.3),r(Y.khuyuT,-.5));break}case"day":{let p=Math.sin(t*1.6);r(Y.vaiT,-1.25-p*.25),r(Y.vaiP,-1.25-p*.25),r(Y.than,.12+p*.07);break}case"cheo":{let p=Math.sin(t*2.2+o);r(Y.dungT,-.2),r(Y.dungP,-.2),r(Y.goiT,.3),r(Y.goiP,.3),r(Y.than,.16+Math.max(0,p)*.2,p*.28),r(Y.vaiP,-1-p*.5),r(Y.khuyuP,-.4),r(Y.vaiT,-1.4-p*.4,.5,0),r(Y.khuyuT,-.5);break}case"boi":{this.goc.rotation.x=1.42;let p=t*3.4;r(Y.vaiT,-(p%(a*2))),r(Y.vaiP,-((p+a)%(a*2))),r(Y.dungT,Math.sin(t*9)*.3),r(Y.dungP,-Math.sin(t*9)*.3),r(Y.dau,-1.1);break}case"phao":r(Y.vaiT,-.2,0,-1.2),r(Y.vaiP,-.2,0,1.2),r(Y.dungT,Math.sin(t*2)*.35),r(Y.dungP,Math.sin(t*2+3)*.35);break;case"noi":{let p=this.nangNoi||0,y=Math.sin(t*2.3+o),m=Math.sin(t*1.7+o*2),_=(this.o.cam||[]).length;r(Y.than,.02,Math.sin(t*.6+o)*.05),r(Y.vaiP,_?-.5:-.3-p*(.55+.3*y),0,.16+p*.14),r(Y.khuyuP,_?-.7:-.45-p*(.7+.4*y)),r(Y.vaiT,-.3-p*(.4+.25*m),0,-.16-p*.12),r(Y.khuyuT,-.45-p*(.6+.4*m)),r(Y.dau,p*Math.sin(t*3.1)*.05,Math.sin(t*.4+o)*.07*(1-p),Math.sin(t*1.3+o)*.045),n[0].position.y=Ht.hong+l*.005;break}case"chao":{r(Y.vaiP,-2.5,0,.35+Math.sin(t*8)*.25),r(Y.khuyuP,-.35+Math.sin(t*8)*.2),r(Y.dau,0,0,.08),n[0].position.y=Ht.hong+Math.abs(Math.sin(t*4))*.02;break}case"nhan":r(Y.vaiT,-1,.2,0),r(Y.vaiP,-1,-.2,0),r(Y.khuyuT,-.6),r(Y.khuyuP,-.6),r(Y.dau,.1+Math.sin(t*5)*.07);break;default:n[0].position.y=Ht.hong+l*.004,r(Y.dau,Math.sin(t*.5+o)*.03,Math.sin(t*.4+o)*.16),(this.o.cam||[]).includes("bang")&&(r(Y.vaiT,-.75,.2,0),r(Y.khuyuT,-.95))}if(this.nhin){let p=this.nhin.x-this.x,y=this.nhin.z-this.z,m=Math.atan2(p,y)-this.h;m=(m+a*3)%(a*2)-a,m=Math.max(-.85,Math.min(.85,m)),this._gat+=(m-this._gat)*Math.min(1,e*5)}else this._gat*=Math.max(0,1-e*4);Math.abs(this._gat)>.003&&(n[Y.dau].rotation.y=n[Y.dau].rotation.y*.3+this._gat*.8,n[Y.than].rotation.y+=this._gat*.16),this.gatDau>0&&(this.gatDau-=e,n[Y.dau].rotation.x+=Math.max(0,Math.sin(this.gatDau*9))*.16),this.chop-=e,this.chop<0&&(this.dangChop=.15,this.chop=2.2+Math.random()*4.2);let d=1;this.dangChop>0&&(this.dangChop-=e,d=Math.abs(this.dangChop-.075)/.075),s==="massage"&&(d=.08),n[Y.mat].scale.y=Math.max(.08,d),this.mo+=(this.moMuon-this.mo)*Math.min(1,e*22);let h=Math.max(0,Math.min(1,this.mo)),f=u||h>.04;f?(n[Y.mieng].scale.set(.85+h*.35,.28+h*1.15,1),n[Y.cuoi].scale.setScalar(1e-4)):(n[Y.mieng].scale.setScalar(1e-4),n[Y.cuoi].scale.setScalar(1)),this.o.robot||(n[Y.may].position.y=Ht.dau+.1+(f?h*.022:0)),this.nangNoi=(this.nangNoi||0)+((u?1:0)-(this.nangNoi||0))*Math.min(1,e*4)}buocDi(t,e){if(this.cho>0)return this.cho-=t,this.duong.length>0;if(!this.duong.length)return!1;let n=this.toc*t;for(;n>0&&this.duong.length;){let s=this.duong[0],r=s[0]-this.x,a=s[1]-this.z,o=Math.hypot(r,a);if(o<=n)this.x=s[0],this.z=s[1],n-=o,this.duong.shift();else{this.x+=r/o*n,this.z+=a/o*n,n=0;let l=(Math.atan2(r,a)-this.h+he*3)%(he*2)-he;this.h+=l*Math.min(1,t*10)}}return this.y+=(e(this.x,this.z)-this.y)*Math.min(1,t*12),this.goc.position.set(this.x,this.y,this.z),this.goc.rotation.set(0,this.h,0),this.duong.length>0}xoayVe(t,e){let n=(t-this.h+he*3)%(he*2)-he;return this.h+=n*Math.min(1,e*7),this.goc.rotation.set(0,this.h,0),Math.abs(n)<.03}};function bm(i){return{nam:!i,da:"#f2c6a2",mauToc:"#1d1a1e",toc:i?"dai":"re",trong:"#ffffff",nhan:"#ff9a2e",the:!1,pk:[],vay:null,aoTran:!1,quanNgan:!1,tay:null,kieu:"polo",ao:"#17191f",quan:"#2c3142",giay:"#ffffff",cam:[]}}async function Sm(i,t){t=t||208;let e={},n;try{n=new ia({antialias:!0,alpha:!0,preserveDrawingBuffer:!0,powerPreference:"low-power"})}catch{return e}let s=an.uDen.value,r=an.uDem.value;try{n.setPixelRatio(1),n.setSize(t,t),n.toneMapping=Qs,n.toneMappingExposure=.9,n.setClearColor(0,0);let a=new ts,o=new Cs(n);a.environment=o.fromScene(new oa,.04).texture,a.environmentIntensity=.5;let c=new Ts("#fff1dc",2.5);c.position.set(3,5,6),a.add(c);let l=new Ts("#a9c8ff",1.6);l.position.set(-4,3,-3),a.add(l),a.add(new Zs("#dcebff","#ecd6b4",.8));let u=new ai(new Uint8Array([0,0,0,255]),1,1);u.needsUpdate=!0;let d=new gn(24,1,.1,50);d.position.set(.46,1.3,2.62),d.lookAt(0,1.2,0);let h=i.AGENTS.map(f=>{let p=i.AGENTS.filter(y=>y.room===f.room);return[f.id,()=>Object.assign(ir(f,i.mauPhong(f.room),p.indexOf(f),p.length),{cam:[]})]});h.push(["thu-ky",()=>Object.assign(ir({id:"thu-ky"},"#E8559A",0,1),{cam:[]})]),i.chu&&h.push(["chu",()=>bm(i.nu)]);for(let f=0;f<h.length;f++){let[p,y]=h[f],m=new rs(y(),.8);m.dat(0,0,0,.06),m.tu="dung",m.chop=9,m.pha=1,a.add(m.goc),m.capNhat(1,.016),p==="chu"&&(d.position.set(.4,1.66,2.3),d.lookAt(0,1.52,0)),an.uDen.value=u,an.uDem.value=0,n.render(a,d),an.uDen.value=s||u,an.uDem.value=r;let _=await new Promise(x=>n.domElement.toBlob(x,"image/png"));_&&(e[p]=URL.createObjectURL(_)),a.remove(m.goc),m.luoi.geometry.dispose(),m.luoi.skeleton.dispose(),await new Promise(x=>setTimeout(x,8))}a.environment.dispose(),o.dispose()}catch(a){console.warn("[van phong] chua chup duoc chan dung",a)}finally{try{n.dispose(),n.forceContextLoss()}catch{}}return e}var eh=class{constructor(t){this.o=.5,this.nx=Math.ceil(t.x*2/this.o),this.nz=Math.ceil((t.z1-t.z0)/this.o),this.x0=-t.x,this.z0=t.z0,this.g=new Uint8Array(this.nx*this.nz).fill(10)}i(t,e){let n=Math.floor((t-this.x0)/this.o),s=Math.floor((e-this.z0)/this.o);return n<0||s<0||n>=this.nx||s>=this.nz?-1:s*this.nx+n}ve(t){for(let e=0;e<this.nz;e++)for(let n=0;n<this.nx;n++){let s=t(this.x0+(n+.5)*this.o,this.z0+(e+.5)*this.o,this.g[e*this.nx+n]);s!=null&&(this.g[e*this.nx+n]=s)}}hop(t,e,n,s,r){this.ve((a,o)=>a>t&&a<n&&o>e&&o<s?r:null)}tim(t,e,n,s){let r=this.gan(t,e),a=this.gan(n,s);if(r<0||a<0)return[[n,s]];let o=this.nx,c=o*this.nz,l=new Float32Array(c).fill(1e9),u=new Int32Array(c).fill(-1),d=new Uint8Array(c),h=a%o,f=a/o|0,p=[],y=(M,w)=>{let A=p.length;for(p.push([w,M]);A;){let v=A-1>>1;if(p[v][0]<=p[A][0])break;[p[v],p[A]]=[p[A],p[v]],A=v}},m=()=>{let M=p[0],w=p.pop();if(p.length){p[0]=w;let A=0;for(;;){let v=2*A+1;if(v>=p.length||(v+1<p.length&&p[v+1][0]<p[v][0]&&v++,p[A][0]<=p[v][0]))break;[p[v],p[A]]=[p[A],p[v]],A=v}}return M[1]},_=M=>{let w=Math.abs(M%o-h),A=Math.abs((M/o|0)-f);return(Math.max(w,A)+.41*Math.min(w,A))*4};l[r]=0,y(r,_(r));let x=0;for(;p.length&&x++<4e4;){let M=m();if(M===a)break;if(d[M])continue;d[M]=1;let w=M%o,A=M/o|0;for(let v=-1;v<2;v++)for(let T=-1;T<2;T++){if(!T&&!v)continue;let U=w+T,P=A+v;if(U<0||P<0||U>=o||P>=this.nz)continue;let N=P*o+U,F=this.g[N];if(F>=200||d[N]||T&&v&&(this.g[A*o+U]>=200||this.g[P*o+w]>=200))continue;let B=l[M]+F*(T&&v?1.41:1);B<l[N]&&(l[N]=B,u[N]=M,y(N,B+_(N)))}}if(u[a]<0&&a!==r)return[[n,s]];let S=[];for(let M=a;M>=0;M=u[M])S.push([this.x0+(M%o+.5)*this.o,this.z0+((M/o|0)+.5)*this.o]);return S.reverse(),S[S.length-1]=[n,s],S.shift(),this.muot([[t,e]].concat(S))}gan(t,e){let n=this.i(t,e);if(n>=0&&this.g[n]<200)return n;for(let s=1;s<8;s++)for(let r=0;r<16;r++){let a=this.i(t+Math.cos(r/16*6.283)*s*this.o,e+Math.sin(r/16*6.283)*s*this.o);if(a>=0&&this.g[a]<200)return a}return-1}thoang(t,e){let n=Math.hypot(e[0]-t[0],e[1]-t[1]),s=Math.ceil(n/.25),r=0;for(let a=0;a<=s;a++){let o=this.i(t[0]+(e[0]-t[0])*a/s,t[1]+(e[1]-t[1])*a/s);if(o<0||this.g[o]>=200)return 0;r=Math.max(r,this.g[o])}return r}muot(t){let e=[t[0]],n=0;for(;n<t.length-1;){let r=Math.min(t.length-1,n+24);for(;r>n+1;){let a=this.thoang(t[n],t[r]);if(a&&a<=5)break;r--}e.push(t[r]),n=r}let s=[];for(let r=1;r<e.length;r++)if(r<e.length-1){let a=e[r-1],o=e[r],c=e[r+1],l=Math.hypot(a[0]-o[0],a[1]-o[1]),u=Math.hypot(c[0]-o[0],c[1]-o[1]),d=Math.min(.6,l*.4)/(l||1),h=Math.min(.6,u*.4)/(u||1);s.push([o[0]+(a[0]-o[0])*d,o[1]+(a[1]-o[1])*d],[o[0]+(c[0]-o[0])*h,o[1]+(c[1]-o[1])*h])}else s.push(e[r]);return s}};var Si=Math.PI,Is=(i,t,e)=>Math.max(t,Math.min(e,i)),Em=i=>(i=Is(i,0,1),i*i*(3-2*i)),ni=-.46,ih=class{constructor(t,e,n){this.a=t,this.b=e;let s=260,r=[];this.P=r;let a=(l,u,d)=>{let h=Math.abs(Math.cos(d)),f=Math.abs(Math.sin(d));return Math.pow(Math.pow(h/l,2.7)+Math.pow(f/u,2.7),-1/2.7)};for(let l=0;l<s;l++){let u=l/s*Si*2,d=Math.exp(-Math.pow(Math.atan2(Math.sin(u-Si/2),Math.cos(u-Si/2))/.82,2)),h=a(t+8.2,e+7.6,u)*(1+.022*Math.sin(3*u+1.2)+.018*Math.sin(5*u+2.1)+.01*Math.sin(9*u));h+=d*n,r.push([Math.cos(u)*h,Math.sin(u)*h,3.4+d*8.6])}this.X=Math.max(...r.map(l=>Math.abs(l[0])))+4,this.Z0=Math.min(...r.map(l=>l[1]))-4,this.Z1=Math.max(...r.map(l=>l[1]))+4;let o=26,c=1;this.lx0=-this.X-o,this.lz0=this.Z0-o,this.nx=Math.ceil((this.X+o)*2/c),this.nz=Math.ceil((this.Z1-this.Z0+o*2)/c),this.D=new Float32Array(this.nx*this.nz),this.C=new Float32Array(this.nx*this.nz);for(let l=0;l<this.nz;l++)for(let u=0;u<this.nx;u++){let d=this.lx0+u+.5,h=this.lz0+l+.5,f=1e9,p=!1,y=3.4;for(let m=0,_=s-1;m<s;_=m++){let x=r[m],S=r[_],M=S[0]-x[0],w=S[1]-x[1],A=d-x[0],v=h-x[1],T=Is((A*M+v*w)/(M*M+w*w),0,1),U=Math.hypot(A-M*T,v-w*T);U<f&&(f=U,y=x[2]),x[1]>h!=S[1]>h&&d<(S[0]-x[0])*(h-x[1])/(S[1]-x[1])+x[0]&&(p=!p)}this.D[l*this.nx+u]=p?f:-f,this.C[l*this.nx+u]=y}}_m(t,e,n){let s=Is(e-this.lx0-.5,0,this.nx-1.001),r=Is(n-this.lz0-.5,0,this.nz-1.001),a=s|0,o=r|0,c=s-a,l=r-o,u=o*this.nx+a;return(t[u]*(1-c)+t[u+1]*c)*(1-l)+(t[u+this.nx]*(1-c)+t[u+this.nx+1]*c)*l}bo(t,e){return this._m(this.D,t,e)}cat(t,e){return this._m(this.C,t,e)}cao(t,e){let n=this.bo(t,e),s=this.cat(t,e);if(n<=0)return Math.max(-3.4,ni+n*.24);let r=s*1.12;return n>=r?0:ni*(1-Math.sin(n/r*Si/2))}anhKhoangCach(){let t=new Uint16Array(this.D.length);for(let n=0;n<t.length;n++)t[n]=Oa.toHalfFloat(this.D[n]);let e=new ai(t,this.nx,this.nz,ea,ti);return e.magFilter=e.minFilter=cn,e.needsUpdate=!0,e}};function Tm(i,t,e,n){let s=t.X*2,r=t.Z1-t.Z0,a=n?1024:2048,o=a/s,c=Math.round(r*o),l=document.createElement("canvas");l.width=a,l.height=c;let u=l.getContext("2d"),d=ei(41),h=F=>(F+t.X)*o,f=F=>(F-t.Z0)*o;u.fillStyle="#f0ddb4",u.fillRect(0,0,a,c);for(let F=0;F<26e3*(a/2048);F++){u.fillStyle=d()<.5?"rgba(205,172,118,.22)":"rgba(255,250,235,.3)";let B=1+d()*1.6;u.fillRect(d()*a,d()*c,B,B)}u.strokeStyle="rgba(208,176,124,.18)",u.lineWidth=2.2;for(let F=0;F<90;F++){let B=d()*a,L=d()*c;u.beginPath(),u.moveTo(B,L),u.quadraticCurveTo(B+40,L-8-d()*8,B+84,L+d()*6),u.stroke()}let p=F=>{u.beginPath(),t.P.forEach((B,L)=>{let W=Math.hypot(B[0],B[1]),k=(W-B[2]-F+Math.sin(L*.7)*.35+Math.sin(L*.23)*.5)/W;L?u.lineTo(h(B[0]*k),f(B[1]*k)):u.moveTo(h(B[0]*k),f(B[1]*k))}),u.closePath()};p(-.35),u.fillStyle="rgba(178,190,110,.55)",u.fill(),p(0);let y=u.createRadialGradient(h(0),f(0),0,h(0),f(0),h(t.a+6)-h(0));y.addColorStop(0,"#a4cf74"),y.addColorStop(.6,"#8fc265"),y.addColorStop(1,"#7fb45a"),u.fillStyle=y,u.fill(),u.save(),p(.1),u.clip();for(let F=0;F<130;F++){let B=d()*a,L=d()*c,W=(18+d()*52)*(a/2048),k=u.createRadialGradient(B,L,0,B,L,W),G=d()<.5;k.addColorStop(0,G?"rgba(190,224,130,.34)":"rgba(96,156,78,.26)"),k.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=k,u.fillRect(B-W,L-W,W*2,W*2)}for(let F=0;F<24e3*(a/2048);F++)u.fillStyle=d()<.5?"rgba(74,136,62,.24)":"rgba(214,240,150,.26)",u.fillRect(d()*a,d()*c,1.4,2+d()*2.6);u.restore(),e(u,h,f,o,d);let m=new Ci(l);m.colorSpace=mn,m.anisotropy=n?2:4,m.flipY=!1;let _=Math.round((s+16)/.9),x=Math.round((r+16)/.9),S=[],M=[],w=[],A=[],v=[],T=t.X+8,U=t.Z0-8;for(let F=0;F<=x;F++)for(let B=0;B<=_;B++){let L=-T+B/_*T*2,W=U+F/x*(r+16);S.push(L,t.cao(L,W),W),M.push((L+t.X)/s,(W-t.Z0)/r),A.push(0,1);let k=t.bo(L,W),G=1-.3*Em((1.5-k)/1.7);v.push(G,G,G*(k<1.4?.97:1))}for(let F=0;F<x;F++)for(let B=0;B<_;B++){let L=F*(_+1)+B,W=L+1,k=L+_+1,G=k+1;w.push(L,k,W,W,k,G)}let P=new Re;P.setAttribute("position",new Zt(S,3)),P.setAttribute("uv",new Zt(M,2)),P.setAttribute("aux",new Zt(A,2)),P.setAttribute("color",new Zt(v,3)),P.setIndex(w),P.computeVertexNormals();let N=new ye(P,wo({map:m}));return N.receiveShadow=!0,N.matrixAutoUpdate=!1,i.add(N),N}function rM(){let t=new Uint8Array(262144),e=ei(91),n=x=>{let S=new Float32Array(x*x);for(let M=0;M<S.length;M++)S[M]=e();return(M,w)=>{M*=x,w*=x;let A=Math.floor(M),v=Math.floor(w),T=M-A,U=w-v;T=T*T*(3-2*T),U=U*U*(3-2*U);let P=A%x,N=(A+1)%x,F=v%x*x,B=(v+1)%x*x;return(S[F+P]*(1-T)+S[F+N]*T)*(1-U)+(S[B+P]*(1-T)+S[B+N]*T)*U}},s=n(5),r=n(11),a=n(23),o=n(9),c=n(21),l=n(45),u=new Float32Array(256*256),d=new Float32Array(256*256),h=9,f=new Float32Array(h*h),p=new Float32Array(h*h);for(let x=0;x<h*h;x++)f[x]=.12+e()*.76,p[x]=.12+e()*.76;let y=9,m=-9;for(let x=0;x<256;x++)for(let S=0;S<256;S++){let M=S/256,w=x/256,A=x*256+S,v=s(M,w)*.6+r(M,w)*.28+a(M,w)*.12;d[A]=v,v<y&&(y=v),v>m&&(m=v),u[A]=o(M,w)*.5+c(M,w)*.32+l(M,w)*.18}for(let x=0;x<256;x++)for(let S=0;S<256;S++){let M=x*256+S,w=S/256*h+(d[M]-.5)*.9,A=x/256*h+(u[M]-.5)*.9,v=Math.floor(w),T=Math.floor(A),U=9,P=9;for(let L=-1;L<2;L++)for(let W=-1;W<2;W++){let k=v+W,G=T+L,K=(G%h+h)%h*h+(k%h+h)%h,X=k+f[K]-w,nt=G+p[K]-A,ot=X*X+nt*nt;ot<U?(P=U,U=ot):ot<P&&(P=ot)}let N=1-Math.min(1,(Math.sqrt(P)-Math.sqrt(U))/.34),F=u[x*256+(S+1)%256]-u[x*256+(S+256-1)%256],B=u[(x+1)%256*256+S]-u[(x+256-1)%256*256+S];t[M*4]=N*255,t[M*4+1]=(d[M]-y)/(m-y)*255,t[M*4+2]=Is(128+F*900,0,255),t[M*4+3]=Is(128+B*900,0,255)}let _=new ai(t,256,256);return _.wrapS=_.wrapT=Fr,_.magFilter=cn,_.minFilter=Mi,_.generateMipmaps=!0,_.anisotropy=2,_.needsUpdate=!0,_}function wm(i,t){let e={uT:{value:0},uN:{value:rM()},uK:{value:t.anhKhoangCach()},uO:{value:new Le(t.lx0,t.lz0,1/t.nx,1/t.nz)},uNong:{value:new Lt},uSau:{value:new Lt},uChan:{value:new Lt},uTroi:{value:new Lt},uNang:{value:new Lt},uHuong:{value:new I(0,1,0)},uChoi:{value:1},uDem:an.uDem},n=new xn({uniforms:e,vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:`
varying vec3 w; uniform float uT,uChoi,uDem; uniform sampler2D uK,uN; uniform vec4 uO; uniform vec3 uNong,uSau,uChan,uTroi,uNang,uHuong;
void main(){
  vec2 p=w.xz, k=(p-uO.xy)*uO.zw, bien=abs(k-.5); float d=max(bien.x,bien.y)>.5?26.:-texture2D(uK,k).r;
  vec4 A=texture2D(uN,p*.0135+vec2(uT*.0035,uT*.002)), B=texture2D(uN,p*.047+vec2(uT*.016,-uT*.011)), C=texture2D(uN,p*.039+vec2(-uT*.009,uT*.013)+A.g*.05);
  float e=A.g, song=B.g, dd=max(d,0.), sau=1.-exp(-dd*(.105+.03*(e-.5)));
  vec3 c=mix(uNong,uSau,sau); c=mix(c,mix(uNong,uSau,.8)*1.18,smoothstep(.45,.9,e)*.35*sau);
  /* l\u01B0\u1EDBi n\u1EAFng \u0111\xE1y bi\u1EC3n: hai l\u1EDBp tr\xF4i ng\u01B0\u1EE3c nhau, l\u1EA5y ch\u1ED7 giao */
  float luoi=min(B.r,C.r); luoi=luoi*luoi*luoi; c+=uNong*luoi*(1.5*exp(-dd*.17)*mix(1.,.35,uDem)+.2*(1.-.5*uDem));
  /* b\u1ECDt s\xF3ng: vi\u1EC1n s\xE1t b\u1EDD v\xE0 ba v\xF2ng lan ra */
  float mep=.06+.2*sin(uT*.75+e*7.)+song*.42, bot=smoothstep(mep+.3,mep-.05,d), vong=0.;
  if(d<11.)for(int i=0;i<3;i++){float f=fract(uT*.055+float(i)/3.),r=7.4*(1.-f)+.4;vong+=smoothstep(.2+.16*f,0.,abs(d-r-(e-.5)*2.6-song*.8))*smoothstep(0.,.25,f)*(1.-smoothstep(.82,1.,f))*smoothstep(.36,.62,song+f*.28);}
  float tr=clamp(bot*.95+vong*.62,0.,1.);
  /* m\u1EB7t n\u01B0\u1EDBc nghi\xEAng, \xE1nh tr\u1EDDi, tia l\u1EA5p l\xE1nh */
  vec2 ng=(B.ba+C.ba+texture2D(uN,p*.17+vec2(uT*.03,uT*.024)).ba-1.5)*.34; vec3 N=normalize(vec3(ng.x,1.,ng.y)),toi=cameraPosition-w; float xa=length(toi); vec3 Vv=toi/xa;
  float fr=1.-max(dot(N,Vv),0.); fr*=fr; fr*=fr; c=mix(c,uTroi,min(fr*.75,.6));
  float g=max(dot(reflect(-Vv,N),uHuong),0.), xg=smoothstep(170.,40.,xa); c+=uNang*(pow(g,mix(90.,240.,xg))*mix(.35,1.3,xg)+pow(g,14.)*.14)*uChoi;
  c=mix(c,mix(vec3(.95,.99,1.),vec3(.42,.55,.75),uDem),tr*.94);
  c=mix(c,uChan,smoothstep(150.,520.,xa));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}),s=new ye(new oi(1600,1600),n);return s.rotation.x=-Si/2,s.position.y=ni,s.matrixAutoUpdate=!1,s.updateMatrix(),s.renderOrder=1,i.add(s),{u:e,luoi:s}}function Am(i){let t={uTren:{value:new Lt},uChan:{value:new Lt},uNang:{value:new Lt},uHuong:{value:new I(0,1,0)},uTrang:{value:new I(0,1,0)},uCoNang:{value:1},uCoTrang:{value:0},uT:{value:0},uDem:an.uDem},e=new xn({side:ln,depthWrite:!1,uniforms:t,vertexShader:"varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*900.,1.);gl_Position=p.xyww;}",fragmentShader:`
varying vec3 d; uniform vec3 uTren,uChan,uNang,uHuong,uTrang; uniform float uCoNang,uCoTrang,uT,uDem;
float h3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);return fract((p.x+p.y)*p.z);}
void main(){vec3 v=normalize(d);float k=pow(clamp(v.y,0.,1.),.55);vec3 c=mix(uChan,uTren,k);
 float s=max(dot(v,normalize(uHuong)),0.);c+=uNang*(pow(s,8.)*.22+pow(s,80.)*.5+smoothstep(.9985,.9992,s)*4.)*uCoNang;
 float t=max(dot(v,normalize(uTrang)),0.);c+=vec3(.95,.97,1.)*(smoothstep(.9982,.9988,t)*1.6+pow(t,60.)*.22)*uCoTrang;
 vec3 q=floor(v*150.);float r=h3(q);float g=length(fract(v*150.)-.5);c+=vec3(1.,.96,.88)*step(.9945,r)*smoothstep(.42,.05,g)*(.55+.45*sin(uT*2.+r*900.))*uDem*smoothstep(.02,.3,v.y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}),n=new ye(new Jn(1,32,20),e);n.frustumCulled=!1,n.renderOrder=2,i.add(n);let s=new Rn,r=ei(77),a=wo(),o=[];for(let c=0;c<9;c++){let l=new vn,u=5+Math.floor(r()*4);for(let f=0;f<u;f++){let p=f/(u-1)-.5,y=1.5+(1-Math.abs(p)*1.7)*1.9+r()*.7;l.cau(y,"#ffffff",p*11,y*.42,(r()-.5)*2.6,{sy:.74,seg:12,b:1})}let d=new ye(l.hinh(),a),h=c/9*Si*2+r()*.5;d.scale.setScalar(.8+r()*.8),o.push({l:d,a:h,R:66+r()*40,y:8+r()*8,v:.0035+r()*.004}),s.add(d)}return i.add(s),{u:t,luoi:n,may:s,ds:o,vl:a}}var nh=[[0,"#0a1233","#1d2c5c","#1a5a72","#0a2140","#ffe0b0",0,.42,1,1,"\u0110\xEAm"],[4.6,"#0d1638","#26356a","#1a5a72","#0a2140","#ffe0b0",0,.42,1,1,"\u0110\xEAm"],[5.6,"#3c528f","#f7b08a","#58a7a8","#24557e","#ffb98a",1.1,.62,.55,.98,"B\xECnh minh"],[6.7,"#5f9ddb","#ffdcb8","#62d2c6","#2089b0","#ffd9a8",2.3,.82,.1,.94,"S\xE1ng s\u1EDBm"],[8.5,"#4c9ff0","#cdeaf8","#6fe3d2","#1b8fc4","#fff0d6",3,.95,0,.92,"Bu\u1ED5i s\xE1ng"],[12,"#3f97ee","#d2eefa","#76e8d6","#178cc6","#fff8ea",3.15,1,0,.9,"Bu\u1ED5i tr\u01B0a"],[15.2,"#4c9ff0","#cfeaf6","#6fe3d2","#1b8bbf","#fff0d2",3,.95,0,.92,"Bu\u1ED5i chi\u1EC1u"],[16.7,"#5a83c8","#ffd09a","#69cdbf","#2478a6","#ffcb86",2.6,.82,.1,.94,"Chi\u1EC1u t\xE0"],[17.7,"#4a4f9c","#ff9d72","#5d98a4","#2b4c7c","#ff9c62",1.7,.62,.5,.98,"Ho\xE0ng h\xF4n"],[18.5,"#252c68","#c86f7e","#33697f","#173258","#ff9068",.4,.5,.86,1,"Ch\u1EA1ng v\u1EA1ng"],[19.4,"#0f183f","#2c3a72","#1d6078","#0c2648","#ffe0b0",0,.44,1,1,"Bu\u1ED5i t\u1ED1i"],[24,"#0a1233","#1d2c5c","#1a5a72","#0a2140","#ffe0b0",0,.42,1,1,"\u0110\xEAm"]];function Rm(i){let t=0;for(;t<nh.length-2&&nh[t+1][0]<=i;)t++;let e=nh[t],n=nh[t+1],s=Em((i-e[0])/(n[0]-e[0]||1)),r=f=>new Lt(e[f]).lerp(new Lt(n[f]),s),a=f=>e[f]+(n[f]-e[f])*s,o=(i-6)/12*Si,c=Math.sin(o),l=new I(Math.cos(o)*.95,Math.max(.32,c*1.15),.62).normalize(),u=new I(Math.cos(o),Math.max(-.2,c)*1.05,-1.9).normalize(),d=o+Si,h=new I(Math.cos(d)*.8,Math.max(-.2,Math.sin(d))*.85+.12,-1.9).normalize();return{tren:r(1),chan:r(2),nong:r(3),sau:r(4),mauNang:r(5),nang:a(6),diu:a(7),dem:a(8),phoi:a(9),ten:s<.5?e[10]:n[10],huong:l,matTroi:u,coNang:Is((c+.08)*6,0,1),trang:h,coTrang:a(8)*Is((Math.sin(d)+.15)*4,0,1)}}function Cm(i,t,e){let s=i.X*2,r=i.Z1-i.Z0,a=()=>{let y=document.createElement("canvas");y.width=y.height=512;let m=y.getContext("2d",{willReadFrequently:!0});return[y,m]},o=y=>(y+i.X)/s*512,c=y=>(y-i.Z0)/r*512,[,l]=a(),[,u]=a();l.fillStyle="#000",l.fillRect(0,0,512,512),l.globalCompositeOperation="lighter",t(l,o,c,512/s,512/r),u.fillStyle="#fff",u.fillRect(0,0,512,512),e(u,o,c,512/s,512/r);let d=l.getImageData(0,0,512,512).data,h=u.getImageData(0,0,512,512).data,f=new Uint8Array(512*512*4);for(let y=0;y<512*512;y++){let m=y%512===0||y%512===511||y<512||y>=261632;f[y*4]=m?0:d[y*4],f[y*4+1]=m?0:d[y*4+1],f[y*4+2]=m?0:d[y*4+2],f[y*4+3]=m?255:h[y*4]}let p=new ai(f,512,512);return p.magFilter=p.minFilter=cn,p.needsUpdate=!0,an.uDen.value=p,an.uDenO.value.set(-i.X,i.Z0,1/s,1/r),p}function Pm(i,t,e){let n=[],s=[],r=[],a=new Lt;t.forEach(d=>{n.push(d[0],d[1],d[2]),a.set(d[3]),s.push(a.r,a.g,a.b),r.push(d[4])});let o=new Re;o.setAttribute("position",new Zt(n,3)),o.setAttribute("mau",new Zt(s,3)),o.setAttribute("co",new Zt(r,1));let c={uA:{value:e},uH:{value:800},uDem:an.uDem},l=new xn({uniforms:c,transparent:!0,depthWrite:!1,blending:jn,vertexShader:"attribute vec3 mau;attribute float co;uniform float uH,uDem;varying vec3 v;void main(){v=mau;vec4 q=modelViewMatrix*vec4(position,1.);q.z+=.5;gl_Position=projectionMatrix*q;gl_PointSize=uDem<.05?0.:min(220.,co*uH*projectionMatrix[1][1]/gl_Position.w);}",fragmentShader:`varying vec3 v;uniform sampler2D uA;uniform float uDem;void main(){gl_FragColor=vec4(v,texture2D(uA,gl_PointCoord).a*uDem*.62);
#include <colorspace_fragment>
}`}),u=new Vs(o,l);return u.frustumCulled=!1,u.renderOrder=8,i.add(u),{l:u,u:c}}function sh(i,t,e,n,s,r,a){let c=.5+a()*.5,l=t,u=e,d=n;for(let h=0;h<7;h++){let f=(h+1)/7,p=t+Math.sin(r)*c*f*f*1.7,y=n+Math.cos(r)*c*f*f*1.7,m=e+s*f,_=new I(p-l,m-u,y-d),x=_.length(),S=new Qe().setFromUnitVectors(new I(0,1,0),_.normalize());i.them(new Pn(.13-f*.045,.17-f*.045,x*1.06,9),new qt().compose(new I((l+p)/2,(u+m)/2,(d+y)/2),S,new I(1,1,1)),h%2?"#b98a5c":"#a97a4e",{b:.95}),l=p,u=m,d=y}for(let h=0;h<9;h++){let f=h/9*Si*2+a()*.3,p=aM(1.55+a()*.35,.5+a()*.25);i.them(p,Ge(l,u+.02,d,0,f,0),h%2?"#5fae58":"#4b9a52",{b:.75,mau2:void 0})}for(let h=0;h<3;h++)i.cau(.115,"#8a5a34",l+Math.cos(h*2.1)*.16,u-.1,d+Math.sin(h*2.1)*.16,{seg:9})}function aM(i,t){let n=[],s=[];for(let o=0;o<=7;o++){let c=o/7,l=i*c,u=Math.sin(c*Si*.62)*.42-c*c*t*1.7,d=Math.sin(Math.min(1,c*1.15+.1)*Si)*.3+.02;if(n.push(-d,u-d*.35,l,0,u,l,d,u-d*.35,l),o<7){let h=o*3;s.push(h,h+3,h+1,h+1,h+3,h+4,h+1,h+4,h+2,h+2,h+4,h+5),s.push(h+1,h+3,h,h+4,h+3,h+1,h+2,h+4,h+1,h+5,h+4,h+2)}}let r=new Re;r.setAttribute("position",new Zt(n,3)),r.setIndex(s),r.computeVertexNormals();let a=r.attributes.normal;for(let o=0;o<a.count;o++)a.setXYZ(o,(o%3-1)*.4,.9,.1);return r}function Im(i,t,e,n,s,r,a){let o=a||["#7cc06a","#69b063","#8fcb6c","#5fa764"][Math.floor(r()*4)];i.tru(.1*s,.15*s,.8*s,"#a8754a",t,e+.4*s,n,{seg:9}),i.cau(.62*s,o,t,e+1.25*s,n,{sy:.92,b:.95,seg:26}),i.cau(.42*s,_e(o,"#eaf7b0",.22),t+.3*s,e+1.55*s,n+.16*s,{b:.95,seg:20}),i.cau(.4*s,_e(o,"#20503c",.16),t-.36*s,e+1.08*s,n+.1*s,{b:.95,seg:18})}function Dm(i,t,e,n,s,r){let a=r()<.5?"#4f9a68":"#5ca874";i.tru(.09*s,.12*s,.5*s,"#9a6a42",t,e+.25*s,n,{seg:8});for(let o=0;o<3;o++)i.non((.72-o*.17)*s,.82*s,_e(a,"#d8f0a8",o*.1),t,e+(.8+o*.48)*s,n,{seg:14,b:.95})}function rh(i,t,e,n,s,r){let a=["#79bd66","#66ad5f","#8dca70"][Math.floor(r()*3)];if(i.cau(.32*s,a,t,e+.16*s,n,{sy:.8,seg:12,b:.95}),i.cau(.22*s,_e(a,"#e8f7ae",.2),t+.24*s,e+.12*s,n+.1*s,{seg:10,b:.95}),r()<.55)for(let o=0;o<4;o++)i.cau(.05*s,["#ff8fab","#ffd166","#ffffff","#c79bff"][Math.floor(r()*4)],t+(r()-.5)*.5*s,e+(.24+r()*.14)*s,n+.14*s+r()*.12,{seg:7})}function mf(i,t,e,n,s,r){i.them(new no(.5*s,1),Ge(t,e+.12*s,n,r()*3,r()*3,r()*3,1,.72,.9),["#b9b3ab","#a9a49f","#c8c1b6"][Math.floor(r()*3)],{b:1})}var te=Math.PI,ve=.24,Vn="#fbf5ea",Ro="#dfae78",sr="#c98f5a",ar="#ffffff",rr="#343848",gf=["cong-nghe","huan-luyen","nghien-cuu","sang-tao","kiem-duyet","kenh","quang-cao","tu-van","hoc-vu","bep","so-lieu","tai-chinh"];function oM(i){let t=i<=3?Math.max(2,i):i<=8?Math.ceil(i/2):i<=12?4:5,e=Math.max(1,Math.ceil(i/t));return{cot:t,hang:e,w:Math.max(6.7,t*2.15+1.2),d:2.8+e*1.95}}function Nm(i,t){let e=i.filter(x=>x.id!=="dieu-hanh").map(x=>({id:x.id,mau:x.color,sau:x.sau||"",x:!!x.x}));e.push({id:"bep",mau:"#F0A24A"});let n=gf.slice();e.forEach(x=>{if(n.indexOf(x.id)<0){let S=x.sau?n.indexOf(x.sau):-1;n.splice(S>=0?S+1:n.length,0,x.id)}}),e.sort((x,S)=>n.indexOf(x.id)-n.indexOf(S.id)),e.forEach(x=>{let S=oM(x.id==="bep"?0:t[x.id]||1);Object.assign(x,S),x.id==="bep"&&(x.w=8.6,x.d=6.4)});let s=1.55,r=2.7,a=(x,S,M)=>{let w=Math.cos(M),A=Math.sin(M),v=Math.pow(Math.pow(Math.abs(w)/x,r)+Math.pow(Math.abs(A)/S,r),-1/r);return[w*v,A*v]},o=(x,S,M)=>Math.abs(x.cx-S.cx)<(x.w+S.w)/2+M&&Math.abs(x.cz-S.cz)<(x.d+S.d)/2+M,c=17,l=null,u=(x,S)=>{let M=x/s,w=-te*.84,A=e.map(T=>Object.assign({},T));for(let T=0;T<A.length;T++){let U=A[T];if(T){let P=0;do w+=.012,[U.cx,U.cz]=a(x,M,w),P++;while(o(U,A[T-1],S)&&P<900)}else[U.cx,U.cz]=a(x,M,w)}return w<-te*.84+te*2&&!o(A[A.length-1],A[0],S)&&A.every((T,U)=>A.every((P,N)=>U>=N||!o(P,T,S*.6)))?A:null};for(;c<60;c+=.5)if(!(c/s<12.6)&&u(c,1.7)){let x=1.7,S=6;for(let M=0;M<10;M++){let w=(x+S)/2;u(c,w)?x=w:S=w}l=u(c,x);break}let d=Math.max(...l.map(x=>Math.abs(x.cx)+x.w/2)),h=Math.max(...l.map(x=>x.cz+x.d/2)),f=Math.max(...l.map(x=>-x.cz+x.d/2)),p={};l.forEach(x=>p[x.id]=x);let y=Math.min(...l.filter(x=>Math.abs(x.cz)<7).map(x=>Math.abs(x.cx)-x.w/2).concat([c-5])),m=Math.min(11.6,Math.max(10.3,y-6));p["dieu-hanh"]={id:"dieu-hanh",cx:0,cz:0,w:9.4,d:9.4,tron:4.7,mau:"#E0B53E",cot:1,hang:1},p.ceo={id:"ceo",cx:-m,cz:0,w:9.6,d:7.4,mau:"#C9A227"},p.hop={id:"hop",cx:m,cz:0,w:9.6,d:7.8,mau:"#5B8DEF"};let _=h+4.9;return p.bida={id:"bida",cx:-14,cz:_,w:8.2,d:5.8,mau:"#2f9e6b",khu:1},p["sinh-hoat"]={id:"sinh-hoat",cx:-3.6,cz:_+.5,w:9.4,d:6.2,mau:"#17A8A0",khu:1},p.vuon={id:"vuon",cx:11,cz:_+.4,w:10,d:6.4,mau:"#6fbf5f",khu:1},{K:p,a:d,b:Math.max(h,f),zn:_,vong:{A:c,B:c/s,dg:a}}}function Um(i,t,e){let{cx:n,cz:s,w:r,d:a,mau:o}=t,c=n,l=s,u=_e(o,"#fff6ea",.58),d=_e(o,"#ffffff",.74),h=t.id==="hop"?"#e7ecf6":t.id==="cong-nghe"?"#e3e8ee":"#ecd2ab";i.tam(r+.9,a+.9,.16,.75,"#efe7da",c,0,l,{b:.95}),i.tam(r+.3,a+.3,ve-.02,.6,Vn,c,0,l,{b:.85}),i.tam(r,a,.05,.5,h,c,ve-.05,l,{b:.7,vat:.015});for(let m=1;m<a/.62;m++)i.hop(r-.5,.004,.016,_e(h,"#8a5a34",.2),c,ve+.002,l-a/2+m*.62,{r:0});e.tam(r+.52,a+.52,.05,.66,o,c,.13,l,{vat:.01}),i.tam(2.2,.7,.1,.16,"#e6dccb",c,0,l+a/2+.62,{b:.95});let f=2.5,p=l-a/2+.12;i.hop(r-.1,f,.2,d,c,ve+f/2,p,{r:.09,b:.92}),i.hop(r-.14,.7,.06,u,c,ve+.36,p+.12,{r:.03,b:.92}),i.hop(r-.1,.05,.1,Vn,c,ve+.74,p+.13,{r:.02});for(let m of[-1,1]){let _=a*.56;i.hop(.18,1.15,_,d,c+m*(r/2-.12),ve+.575,p+_/2-.05,{r:.08,b:.92}),i.hop(.24,.07,_+.04,Vn,c+m*(r/2-.12),ve+1.17,p+_/2-.05,{r:.03})}i.tam(r+.5,1.5,.16,.5,o,c,ve+f+.02,p+.42,{b:.75}),i.tam(r+.2,1.2,.08,.4,Vn,c,ve+f+.17,p+.42,{b:.85}),i.hop(r-.6,.035,.06,"#ffe2a8",c,ve+f-.01,p+.95,{s:1.5,r:.01});let y=Math.min(1.5,r*.17);for(let m of[-1,1]){let _=c+m*(r/2-y*.5-.85);i.hop(y+.16,1.06,.06,Vn,_,ve+1.52,p+.1,{r:.06}),i.hop(y,.9,.05,"#bfe6ff",_,ve+1.52,p+.125,{r:.04,b:.25,s:.28}),i.hop(.04,.9,.06,Vn,_,ve+1.52,p+.13,{r:.01}),i.hop(y,.04,.06,Vn,_,ve+1.52,p+.13,{r:.01})}return{ts:p,H:f}}function Ds(i,t,e,n,s,r){i.tien([[0,0],[.17,0],[.23,.3],[.25,.32],[.21,.33],[0,.3]],r?"#e7805f":"#f7f0e4",t,e,n,{sx:s,sy:s,sz:s,seg:14,b:.8});for(let a=0;a<6;a++){let o=a/6*te*2;i.cau(.17*s,a%2?"#67b06a":"#4f9d62",t+Math.sin(o)*.13*s,e+(.52+a%3*.1)*s,n+Math.cos(o)*.13*s,{sx:.62,sy:1.5,rz:-Math.sin(o)*.5,rx:Math.cos(o)*.5,seg:9,b:.9})}}function Co(i,t,e,n,s,r){let a=new qt().makeRotationY(r||0).setPosition(t,e,n),o=new vn(a);o.goc=i.goc.clone().multiply(a),(l=>l(o))(l=>{l.tam(.56,.52,.1,.16,s,0,.37,.02,{b:.9}),l.hop(.54,.52,.11,s,0,.74,-.25,{r:.05,b:.9,rx:-.08}),l.tru(.03,.03,.3,"#8b90a0",0,.22,0,{seg:8});for(let u=0;u<5;u++){let d=u/5*te*2;l.hop(.05,.035,.27,"#565b6b",Math.sin(d)*.13,.07,Math.cos(d)*.13,{ry:d,r:.015}),l.cau(.035,rr,Math.sin(d)*.25,.035,Math.cos(d)*.25,{seg:7})}}),Po(i,o)}function Po(i,t){let e=i.n;for(let n of["pos","nor","col","aux"]){let s=i[n],r=t[n];for(let a=0;a<r.length;a++)s.push(r[a])}for(let n=0;n<t.idx.length;n++)i.idx.push(t.idx[n]+e);i.n+=t.n}function Om(i,t,e,n,s,r,a){let o=ve;i.tam(1.5,.66,.07,.12,"#fffaf0",e,o+.56,n,{b:.6}),i.hop(1.42,.32,.05,_e(s,"#ffffff",.35),e,o+.4,n+.27,{r:.03,b:.85});for(let l of[-1,1])i.hop(.06,.56,.5,Ro,e+l*.68,o+.28,n,{r:.025});i.hop(.5,.022,.33,"#d5d9e4",e,o+.642,n-.08,{r:.01,b:.4}),i.hop(.5,.33,.022,"#c6ccda",e,o+.8,n+.12,{r:.012,rx:.2,b:.4}),i.cau(.035,ar,e,o+.82,n+.142,{sz:.3,s:1.1}),t.hop(.45,.28,.008,_e(s,"#dff2ff",.55),e,o+.8,n+.104,{rx:.2,r:.004});let c=r%5;if(c===0)i.tien([[0,0],[.045,0],[.05,.1],[.042,.1],[.038,.015]],s,e+.52,o+.632,n-.05,{seg:12});else if(c===1)for(let l=0;l<3;l++)i.hop(.24,.04,.17,["#e5715b","#f0c24a","#5fa7d8"][l],e-.54,o+.655+l*.042,n+.02,{ry:l*.16,r:.01});else c===2?Ds(i,e+.55,o+.63,n+.05,.42,1):c===3?(i.tru(.07,.08,.03,rr,e-.55,o+.645,n,{seg:12}),i.nang_(.013,.3,rr,e-.55,o+.8,n,{seg:6}),i.non(.09,.11,s,e-.5,o+.97,n,{rz:.4,seg:12,s:.2})):(i.hop(.15,.2,.03,Vn,e-.54,o+.73,n,{r:.012,rx:-.1}),i.hop(.11,.15,.01,s,e-.54,o+.735,n+.018,{r:.004,rx:-.1}))}function Fm(i){let t=[],e=i.cx-(i.cot-1)*2.15/2,n=i.cz-i.d/2+2.02;for(let s=0;s<i.hang;s++)for(let r=0;r<i.cot;r++)t.push([e+r*2.15+(s%2&&i.hang>1,0),n+s*1.95]);return t}function Bm(i,t,e,n,s,r,a){let o=new qt().compose(new I(e,n,s),new Qe().setFromEuler(new Cn(-.12,0,0)),new I(a,a,a)),c=new vn(i.goc.clone().multiply(o)),l=ar,u="#f3c451",d=_e(r,"#1a2038",.3),h=f=>{let p=new tn;return f.forEach((y,m)=>m?p.lineTo(y[0],y[1]):p.moveTo(y[0],y[1])),p.closePath(),p};switch(t){case"nghien-cuu":c.xuyen(.42,.095,r,-.1,.75,0,{b:.5}),c.tru(.4,.4,.05,"#d9f1ff",-.1,.75,0,{rx:te/2,b:.15,s:.35}),c.nang_(.095,.42,sr,.4,.24,0,{rz:.78,b:.7}),c.nang_(.035,.16,l,-.22,.88,.05,{rz:.8,s:.4});break;case"sang-tao":c.tru(.62,.62,.14,"#fff3de",0,.62,0,{rx:te/2,seg:30,sx:1}),c.tru(.13,.13,.16,d,.22,.42,0,{rx:te/2}),[["#ef5d60",-.32,.8],["#f6c445",-.02,.98],["#4fb0e8",.3,.84],["#6cc067",-.34,.46]].forEach(f=>c.cau(.12,f[0],f[1],f[2],.09,{sz:.6,b:.4})),c.nang_(.05,.7,sr,.52,.92,.16,{rz:-.6}),c.non(.09,.24,r,.26,.56,.16,{rz:2.54});break;case"kenh":c.hop(.72,1.18,.16,rr,0,.68,0,{r:.1,b:.4}),c.hop(.62,1,.06,l,0,.68,.07,{r:.06,s:.25}),c.ep(cM(.24),.1,"#ff5d73",0,.72,.15,{vat:.03}),c.hop(.4,.05,.03,r,0,.32,.11,{r:.02}),c.cau(.17,"#ff5d73",.46,1.22,.08,{b:.4});break;case"quang-cao":c.tien([[.1,0],[.2,.06],[.5,.62],[.55,.66],[.48,.68],[.15,.12],[0,.1]],r,-.12,.6,0,{rz:-te/2+.22,seg:26,b:.55}),c.tru(.17,.17,.34,l,-.3,.56,0,{rz:te/2+.22}),c.nang_(.06,.22,d,-.24,.28,0,{rz:-.2});for(let f=0;f<3;f++)c.nang_(.032,.16,u,.82,.66+(f-1)*.3,0,{rz:te/2+(f-1)*.45,s:.8});break;case"so-lieu":[[.34,"#8fc4ff"],[.58,r],[.86,d],[1.14,"#f3c451"]].forEach((f,p)=>c.hop(.24,f[0],.24,f[1],-.48+p*.32,f[0]/2+.06,0,{r:.05,b:.55})),c.hop(1.5,.08,.4,l,0,.03,0,{r:.04});break;case"tu-van":c.ep(ah(1,.66),.2,r,-.12,.86,0,{vat:.05}),c.ep(ah(.76,.5,1),.2,l,.36,.44,.16,{vat:.04});for(let f=0;f<3;f++)c.cau(.06,l,-.36+f*.24,.88,.16,{b:.4,s:.3});for(let f=0;f<3;f++)c.cau(.042,r,.2+f*.16,.45,.31,{b:.4});break;case"kiem-duyet":c.ep(Lm(.54),.18,r,0,.7,0,{vat:.05}),c.ep(Lm(.4),.12,_e(r,"#ffffff",.25),0,.71,.09,{vat:.03}),c.nang_(.062,.16,l,-.13,.62,.2,{rz:.78,s:.4}),c.nang_(.062,.36,l,.1,.71,.2,{rz:-.66,s:.4});break;case"huan-luyen":c.hop(1.12,.09,1.12,d,0,.92,0,{ry:te/4,r:.035,rx:0}),c.tien([[.34,0],[.36,.28],[0,.3]],r,0,.62,0,{}),c.nang_(.022,.4,u,.58,.74,.3,{s:.2}),c.cau(.08,u,.58,.5,.3,{sy:1.4,s:.2}),c.cau(.06,u,0,.99,0,{});break;case"tai-chinh":[[-.34,3],[0,5],[.36,2]].forEach(f=>{for(let p=0;p<f[1];p++)c.tru(.24,.24,.13,p%2?"#f6cf63":u,f[0],.12+p*.15,f[0]===0?-.08:.1,{b:.35,seg:22})}),c.tru(.34,.34,.1,u,.36,.98,.02,{rx:te/2,b:.35,seg:26,s:.1}),c.tru(.25,.25,.12,"#ffe39a",.36,.98,.02,{rx:te/2,b:.4,seg:26,s:.2});break;case"cong-nghe":{for(let f=0;f<8;f++){let p=f/8*te*2;c.hop(.2,.22,.2,r,Math.sin(p)*.5,.7+Math.cos(p)*.5,0,{rz:-p,r:.04,b:.5})}c.xuyen(.34,.15,r,0,.7,0,{b:.5,seg:30}),c.cau(.16,"#7fe0ff",0,.7,0,{s:1.1,b:.2}),c.xuyen(.16,.06,l,.56,.2,.16,{b:.5});break}case"hoc-vu":{for(let f of[-1,1]){c.hop(.66,.09,.84,l,f*.34,.46,.1,{rz:f*.2,rx:.75,r:.03}),c.hop(.72,.06,.9,r,f*.35,.4,.08,{rz:f*.2,rx:.75,r:.03});for(let p=0;p<3;p++)c.hop(.42,.012,.05,_e(r,"#ffffff",.4),f*.34,.56+p*.12,.3-p*.13,{rz:f*.2,rx:.75,r:0})}c.nang_(.05,.3,u,.02,1.02,-.1,{}),c.cau(.1,u,.02,1.28,-.1,{s:.4});break}case"bep":c.tien([[0,0],[.3,0],[.4,.1],[.46,.62],[.42,.64],[.36,.5],[0,.5]],l,-.06,.1,0,{seg:28,b:.4}),c.tru(.38,.38,.02,"#7a4a2a",-.06,.66,0,{seg:24,b:.3}),c.xuyen(.18,.055,l,.44,.42,0,{}),c.tru(.6,.56,.06,r,-.06,.06,0,{seg:28});for(let f=0;f<2;f++)c.nang_(.035,.2,"#fff6e6",-.18+f*.24,1,0,{rz:f?-.25:.25,s:.4});break;case"ceo":c.tien([[.42,0],[.5,.34],[.46,.34],[.36,.02]],u,0,.36,0,{b:.3,seg:26,s:.1});for(let f=0;f<5;f++){let p=f/5*te*2;c.non(.14,.32,u,Math.sin(p)*.46,.82,Math.cos(p)*.46,{b:.3,seg:8,s:.1}),c.cau(.065,["#ff6b6b","#5bc0ff"][f%2],Math.sin(p)*.47,1,Math.cos(p)*.47,{b:.2,s:.4})}break;case"hop":c.ep(ah(.9,.62),.18,r,-.2,.82,0,{vat:.05}),c.ep(ah(.7,.48,1),.18,u,.4,.44,.16,{vat:.04});for(let f=0;f<3;f++)c.hop(.5-f*.1,.05,.03,l,-.22-f*.05,.96-f*.14,.14,{r:.015,s:.3});break;default:{let f=Ps(t)%3;if(f===0){c.non(.22,.4,l,0,1.2,0,{b:.5}),c.nang_(.22,.42,l,0,.74,0,{b:.5}),c.cau(.1,"#7fd0ff",0,.88,.19,{sz:.5,b:.2});for(let p=0;p<3;p++)c.hop(.05,.3,.22,r,Math.sin(p*2.09)*.26,.42,Math.cos(p*2.09)*.26,{ry:p*2.09,r:.02});c.non(.13,.34,"#ff9b45",0,.24,0,{rx:te,s:1})}else f===1?c.ep(_f(.56,.28),.18,r,0,.72,0,{vat:.06}):(c.hop(.6,.6,.3,r,0,.6,0,{r:.1}),c.cau(.16,r,0,1,0,{sz:.9}),c.cau(.16,r,.42,.6,0,{sz:.9}),c.cau(.13,l,-.28,.6,.06,{sz:1.1}))}}c.tam(1.5,.5,.1,.16,Vn,0,-.06,0,{b:.85}),Po(i,c)}var cM=i=>{let t=new tn;return t.moveTo(0,-i),t.bezierCurveTo(-i*1.5,-i*.1,-i*.9,i*1.05,0,i*.4),t.bezierCurveTo(i*.9,i*1.05,i*1.5,-i*.1,0,-i),t},Lm=i=>{let t=new tn;return t.moveTo(0,i*1.05),t.quadraticCurveTo(i*.5,i*.86,i*.92,i*.8),t.quadraticCurveTo(i*1,-i*.45,0,-i*1.1),t.quadraticCurveTo(-i*1,-i*.45,-i*.92,i*.8),t.quadraticCurveTo(-i*.5,i*.86,0,i*1.05),t},ah=(i,t,e)=>{let n=lf(i,t,t*.38),s=e?1:-1,r=new tn,a=t*.38,o=i/2,c=t/2;return r.moveTo(-o+a,c),r.lineTo(o-a,c),r.absarc(o-a,c-a,a,te/2,0,!0),r.lineTo(o,-c+a),r.absarc(o-a,-c+a,a,0,-te/2,!0),r.lineTo(s*i*.32+.1,-c),r.lineTo(s*i*.34,-c-t*.3),r.lineTo(s*i*.2-.04,-c),r.lineTo(-o+a,-c),r.absarc(-o+a,-c+a,a,-te/2,-te,!0),r.lineTo(-o,c-a),r.absarc(-o+a,c-a,a,te,te/2,!0),r},_f=(i,t)=>{let e=new tn;for(let n=0;n<10;n++){let s=n/10*te*2+te/2,r=n%2?t:i;n?e.lineTo(Math.cos(s)*r,Math.sin(s)*r):e.moveTo(Math.cos(s)*r,Math.sin(s)*r)}return e.closePath(),e};function zm(i,t,e,n){let{cx:s,w:r,mau:a}=e,o=ve,c=ei(Ps(e.id)),l=n+.42,u=s-r/2+.75,d=s+r/2-.75,h=x=>{i.hop(1.15,1.5,.34,Ro,x,o+.75,l-.08,{r:.04});for(let S=0;S<3;S++){i.hop(1.03,.4,.04,"#b67d48",x,o+.3+S*.46,l+.02,{r:.01});let M=-.46;for(;M<.4;){let w=.06+c()*.06,A=.24+c()*.12;i.hop(w,A,.2,["#ef7d6a","#f3c451","#6fb4e8","#8bcf8a","#b690e0","#ffffff"][Math.floor(c()*6)],x+M+w/2,o+.11+A/2+S*.46,l+.04,{r:.012}),M+=w+.012+(c()<.16?.1:0)}}},f=(x,S,M,w)=>{i.hop(S+.1,M+.1,.07,Vn,x,o+1.5,n+.15,{r:.03}),t.hop(S,M,.03,_e(a,"#12182c",.72),x,o+1.5,n+.2,{r:.015}),w(x,o+1.5,n+.225,S,M)},p=(x,S,M,w,A)=>{for(let v=0;v<6;v++){let T=A*(.2+.11*v+c()*.12);i.hop(w*.09,T,.015,v%2?"#ffffff":_e(a,"#ffffff",.35),x-w*.36+v*w*.14,S-A*.4+T/2,M,{r:.008,s:1.1})}},y=(x,S,M,w,A)=>{for(let v=0;v<4;v++)i.hop(w*(.4+c()*.36),.05,.012,v?"#cfe3ff":"#ffffff",x-w*.12+c()*.06,S+A*.28-v*A*.19,M,{r:.006,s:.9})},m=e.id,_=s;if(m==="so-lieu"||m==="tai-chinh"||m==="quang-cao"?f(_,Math.min(2.6,r*.32),1.02,p):m==="sang-tao"||m==="kenh"?f(_,Math.min(2.6,r*.3),1.02,(x,S,M,w,A)=>{i.ep(lM(.26),.02,"#ffffff",x+.03,S,M,{vat:.01,s:1.2})}):f(_,Math.min(2.6,r*.3),1.02,y),["nghien-cuu","hoc-vu","huan-luyen","tai-chinh"].includes(m))h(u+.3);else if(m==="sang-tao")i.hop(.05,1.4,.05,sr,u+.1,o+.7,l+.1,{rz:.16}),i.hop(.05,1.4,.05,sr,u+.6,o+.7,l+.1,{rz:-.16}),i.hop(.8,.62,.05,ar,u+.35,o+.98,l+.15,{r:.01,rx:-.1}),i.cau(.12,"#ef5d60",u+.25,o+1,l+.19,{sz:.2}),i.cau(.1,"#4fb0e8",u+.45,o+.92,l+.19,{sz:.2});else if(m==="cong-nghe")for(let x=0;x<2;x++){i.hop(.62,1.62,.5,"#3c4254",u+.05+x*.72,o+.81,l,{r:.05,b:.45});for(let S=0;S<6;S++)i.hop(.5,.04,.02,"#596079",u+.05+x*.72,o+.3+S*.23,l+.26,{r:.005}),i.cau(.025,["#6df7a1","#7fd0ff","#ffd166"][(x+S)%3],u+.24+x*.72,o+.37+S*.23,l+.265,{s:2.4,seg:7})}else Ds(i,u,o,l,1.35,1);Ds(i,d,o,l,1.35,0),e.d>6.2&&Ds(i,s-r/2+.5,o,e.cz+e.d/2-.55,.9,0)}var lM=i=>{let t=new tn;return t.moveTo(-i*.6,i*.8),t.lineTo(i*.95,0),t.lineTo(-i*.6,-i*.8),t.closePath(),t};function km(i,t,e,n){let{cx:s,cz:r}=n,a="#f0c24a";i.tru(5.15,5.3,.14,"#efe7da",s,.07,r,{seg:60}),i.tru(4.75,4.9,.3,Vn,s,.12,r,{seg:60}),e.tru(4.98,4.98,.06,a,s,.165,r,{seg:64}),i.tru(4.5,4.5,.02,"#f0dcb8",s,ve+.035,r,{seg:60}),i.xuyen(3.5,.05,a,s,ve+.045,r,{rx:te/2,seg:60,s:.6,seg2:6,b:.4}),i.xuyen(2.1,.03,"#ffffff",s,ve+.045,r,{rx:te/2,seg:50,seg2:6});for(let l=0;l<12;l++){let u=l/12*te*2;i.hop(.07,.02,.6,a,s+Math.sin(u)*2.85,ve+.045,r+Math.cos(u)*2.85,{ry:u,r:.008,s:.5})}let o=ve+.02,c=(l,u,d,h,f,p,y)=>{let m=new tn;m.absarc(0,0,u,-te/2-d,-te/2+d,!1),m.absarc(0,0,l,-te/2+d,-te/2-d,!0),m.closePath();let _=new Pi(m,{depth:h,bevelEnabled:!0,bevelThickness:.025,bevelSize:.025,bevelSegments:2,curveSegments:40});_.rotateX(-te/2),i.them(_,Ge(s,o+f,r-.7),p,y||{})};c(1.72,2.44,.95,.05,.66,"#fffaf0",{b:.45}),c(2.12,2.3,.93,.58,.04,"#2f3f78",{b:.6}),c(2.29,2.33,.93,.045,.5,a,{s:1}),c(2.29,2.33,.93,.03,.12,a,{s:.5}),i.ep(_f(.2,.09),.06,a,s,o+.34,r+1.66,{vat:.02,s:.7}),i.hop(.52,.022,.34,"#d5d9e4",s,o+.73,r+.78,{r:.01}),i.hop(.52,.3,.022,"#c6ccda",s,o+.87,r+.98,{r:.01,rx:.25}),t.hop(.47,.26,.01,"#ffe6a6",s,o+.87,r+.964,{r:.004,rx:.25});for(let l of[-1,1])i.hop(.4,.025,.28,ar,s+l*.86,o+.735,r+.7,{ry:l*-.4,r:.008}),Ds(i,s+l*3.55,ve,r-1.9,1.5,l>0);for(let l of[-1,1])i.tru(.13,.18,3.1,Vn,s+l*2.7,ve+1.55,r-2.4,{}),i.tru(.24,.28,.2,a,s+l*2.7,ve+.1,r-2.4,{}),i.cau(.2,a,s+l*2.7,ve+3.2,r-2.4,{s:.9,b:.3});return i.nang_(.11,5.3,Vn,s,ve+3.1,r-2.4,{rz:te/2}),i.hop(3,.62,.14,"#2a3963",s,ve+2.6,r-2.4,{r:.08}),{y:o}}function Hm(i,t,e,n){let{cx:s,cz:r,mau:a}=e,o=ve,c=s,l=r+.35;i.tam(7.2,4.9,.03,2.3,_e(a,"#ffffff",.62),c,o,l,{vat:.01,b:1}),i.them(new Pn(1,1,.1,48),Ge(c,o+.68,l,0,0,0,2.15,1,1.12),"#fffaf1",{b:.45}),i.them(new Pn(1,1,.05,48),Ge(c,o+.61,l,0,0,0,2.17,1,1.14),a,{b:.5}),i.them(new Pn(.75,.9,.56,30),Ge(c,o+.3,l,0,0,0,1.2,1,.62),"#e9dfcf",{}),i.tien([[0,0],[.24,0],[.3,.05],[.12,.08],[0,.08]],a,c,o+.73,l,{s:.3});for(let d=0;d<4;d++)i.cau(.09,["#ff8fab","#ffd166","#ffffff","#8fd3a0"][d],c+Math.sin(d*1.57)*.1,o+.86,l+Math.cos(d*1.57)*.1,{seg:9});xf(e).forEach((d,h)=>{Co(i,d.x,o,d.z,h?_e(a,"#ffffff",.25):"#c9a227",d.h),h&&(i.hop(.3,.014,.21,ar,c+(d.x-c)*.68,o+.74,l+(d.z-l)*.62,{ry:d.h,r:.004}),i.tien([[0,0],[.035,0],[.04,.08],[.034,.08],[.03,.012]],_e(a,"#ffffff",.4),c+(d.x-c)*.68+.2,o+.735,l+(d.z-l)*.62,{seg:10}))}),i.hop(4.5,1.72,.1,rr,s,o+1.62,n+.14,{r:.05});for(let d of[-1,1])Ds(i,s+d*(e.w/2-.7),o,n+.6,1.6,d>0);return{bx:c,bz:l,man:{x:s,y:o+1.62,z:n+.2,w:4.32,h:1.56}}}function xf(i){let t=i.cx,e=i.cz+.35;return[0,te,te-.62,te+.62,te-1.18,te+1.18,te-1.72,te+1.72].map((s,r)=>{let a=r?1:1.04,o=t+Math.sin(s)*2.72*a,c=e+Math.cos(s)*1.78*a;return{x:o,z:c,h:Math.atan2(t-o,e-c)}})}function Gm(i,t,e,n){let{cx:s,cz:r}=e,a=ve,o="#f0c24a",c={};i.tam(3.6,2.6,.03,.5,"#8c2f39",s+.4,a,r-.3,{vat:.01,b:1}),i.tam(2.5,.95,.1,.16,"#7a4a2a",s+.4,a+.66,r-.1,{b:.35}),i.hop(2.2,.62,.08,"#8f5a34",s+.4,a+.34,r+.28,{r:.03,b:.45}),i.hop(.5,.1,.03,o,s+.4,a+.45,r+.33,{r:.02,s:.3});for(let p of[-1,1])i.hop(.12,.64,.8,"#8f5a34",s+.4+p*1.08,a+.32,r-.1,{r:.03,b:.45});Co(i,s+.4,a,r-1,"#33251f",0),c.ban=[s+.4,r-1],i.tien([[0,0],[.06,0],[.1,.08],[.07,.16],[0,.17]],ar,s-.3,a+.76,r-.05,{b:.3});let l=s-e.w/2+1.35;i.hop(.86,.14,1.9,rr,l,a+.1,r+1.1,{r:.05}),i.hop(.64,.02,1.7,"#20222c",l,a+.18,r+1.05,{r:.005});for(let p of[-1,1])i.nang_(.035,.95,"#c9cedb",l+p*.38,a+.66,r+1.92,{rx:-.12,seg:8});i.hop(.84,.28,.08,rr,l,a+1.18,r+1.98,{r:.04,rx:-.4}),t.hop(.5,.16,.02,"#7df0b2",l,a+1.19,r+1.93,{rx:-.4,r:.005}),c.chay=[l,r+1.05];let u=s+e.w/2-1.4;i.tam(2,1.5,.03,.2,"#3b3f4d",u,a,r+2.05,{vat:.01}),i.hop(.4,.1,1.05,"#c94b43",u+.35,a+.4,r+2.05,{r:.04});for(let p of[-1,1])i.hop(.05,.38,.3,"#8b90a0",u+.35,a+.19,r+2.05+p*.38,{r:.01});c.ta=[u-.5,r+2.1];let d=s+e.w/2-1.5,h=r-.7,f="#4a3027";i.hop(.86,.3,.84,f,d,a+.24,h,{r:.1}),i.hop(.7,.16,.66,"#63433a",d,a+.42,h+.04,{r:.07}),i.hop(.74,1.05,.24,f,d,a+.86,h-.5,{r:.11,rx:-.34});for(let p of[-1,1])i.hop(.19,.36,.9,f,d+p*.46,a+.5,h,{r:.08}),i.hop(.05,.04,.7,o,d+p*.46,a+.69,h,{r:.02,s:.4});return i.hop(.62,.14,.55,"#63433a",d,a+.25,h+.66,{r:.06,rx:.5}),c.massage=[d,h+.02],c.xemMassage=[d-1.1,h+.7],Ds(i,s-e.w/2+.7,a,n+.55,1.6,1),i.hop(1.7,1.1,.06,o,s+.4,a+1.5,n+.14,{r:.03,b:.3}),i.hop(1.56,.96,.04,"#22345f",s+.4,a+1.5,n+.17,{r:.02}),i.ep(_f(.3,.14),.04,o,s+.4,a+1.5,n+.21,{vat:.015,s:.6}),c}function Vm(i,t,e,n){let{cx:s,cz:r,mau:a}=e,o=ve;i.hop(3.9,.78,.62,ar,s-1.6,o+.39,n+.52,{r:.05}),i.hop(4,.07,.7,Ro,s-1.6,o+.8,n+.52,{r:.03}),i.hop(.62,.62,.46,"#39404f",s-2.8,o+1.14,n+.45,{r:.07,b:.35}),i.cau(.05,"#6df7a1",s-2.62,o+1.3,n+.69,{s:2}),i.tru(.12,.14,.3,"#e5715b",s-1.9,o+.99,n+.5,{}),i.hop(.95,1.8,.62,"#ffd9b8",s+2.6,o+.9,n+.5,{r:.1,b:.4}),i.hop(.05,.5,.05,"#8b90a0",s+2.25,o+1.1,n+.84,{r:.02});for(let l=0;l<4;l++)i.tien([[0,0],[.05,0],[.06,.1],[.05,.1]],["#ef7d6a","#f3c451","#6fb4e8","#8bcf8a"][l],s-1.3+l*.2,o+.84,n+.5,{seg:10});let c={ban:[]};for(let l of[-1,1]){let u=s+l*1.95,d=r+1.1;i.tru(.74,.74,.07,"#fffaf1",u,o+.62,d,{seg:30}),i.tru(.07,.09,.6,"#8b90a0",u,o+.3,d,{}),i.tru(.34,.38,.05,"#8b90a0",u,o+.03,d,{});for(let h of[-1,1])Co(i,u+h*1.12,o,d,_e(a,"#ffffff",h>0?.1:.4),h>0?-te/2:te/2);i.tien([[0,0],[.05,0],[.06,.1],[.05,.1]],"#ffffff",u+.2,o+.66,d+.1,{seg:10}),c.ban.push([u,d])}return c}function Wm(i,t,e){let{cx:n,cz:s,w:r,d:a,mau:o}=e;i.tam(r+.4,a+.4,.1,.6,"#cfa274",n,0,s,{b:.95}),i.tam(r,a,ve-.04,.5,"#e3ba87",n,0,s,{b:.85}),t.tam(r+.2,a+.2,.04,.55,o,n,.1,s,{vat:.01});for(let c=1;c<r/.5;c++)i.hop(.018,.004,a-.4,"#b98a5c",n-r/2+c*.5,ve-.036,s,{r:0})}var hM=(i,t,e,n)=>{i.tru(.045,.06,n,"#5a4a3f",t,n/2,e,{seg:8}),i.cau(.05,"#5a4a3f",t,n,e,{seg:8})};function Xm(i,t,e){t.forEach(n=>hM(i,n[0],n[1],e));for(let n=0;n<t.length-1;n++){let s=t[n],r=t[n+1],a=Math.max(5,Math.round(Math.hypot(r[0]-s[0],r[1]-s[1])/.8)),o=null;for(let c=0;c<=a;c++){let l=c/a,u=s[0]+(r[0]-s[0])*l,d=s[1]+(r[1]-s[1])*l,h=e-.05-Math.sin(l*te)*.55;if(o){let f=new I(u-o[0],h-o[1],d-o[2]),p=f.length();i.them(new Pn(.012,.012,p,5),new qt().compose(new I((u+o[0])/2,(h+o[1])/2,(d+o[2])/2),new Qe().setFromUnitVectors(new I(0,1,0),f.normalize()),new I(1,1,1)),"#4a3f38",{})}c&&c<a&&i.cau(.07,c%3?"#ffd98a":"#ffb870",u,h-.09,d,{s:2.6,seg:8,seg2:6}),o=[u,h,d]}}}function qm(i,t,e){Wm(i,t,e);let{cx:n,cz:s}=e,r=ve-.03,a={};i.hop(3,.2,1.66,"#8a5230",n,r+.72,s,{r:.07,b:.4}),i.hop(2.66,.06,1.32,"#2f9e6b",n,r+.81,s,{r:.01,b:1});for(let[o,c]of[[-1.25,-.6],[1.25,-.6],[-1.25,.6],[1.25,.6]])i.tru(.09,.12,.64,"#8a5230",n+o,r+.32,s+c,{});["#f3c451","#e5483f","#2E7DD8","#ffffff","#30323d","#ff8f3a","#8a6be0"].forEach((o,c)=>i.cau(.048,o,n+.3+c%3*.11,r+.885,s-.2+Math.floor(c/3)*.13,{b:.15,seg:9})),i.cau(.048,"#ffffff",n-.8,r+.885,s+.1,{b:.15,seg:9}),Xm(i,[[n-e.w/2+.4,s-e.d/2+.4],[n+e.w/2-.4,s-e.d/2+.4]],2.7),a.danh=[n-.7,s+1.35],a.xem=[n+1.5,s+1.75];for(let o of[-1,1])i.tru(.24,.2,.07,"#e7805f",n+3.3,r+.56,s+o*.8,{}),i.tru(.035,.035,.54,"#8b90a0",n+3.3,r+.27,s+o*.8,{});return a}function Ym(i,t,e){Wm(i,t,e);let{cx:n,cz:s,mau:r}=e,a=ve-.03,o={},c=n+2.2;i.hop(2.74,.07,1.5,"#2f6fbf",c,a+.74,s,{r:.02,b:.7}),i.hop(2.74,.075,.03,"#ffffff",c,a+.742,s,{r:0}),i.hop(.03,.19,1.66,"#ffffff",c,a+.86,s,{r:.01,s:.1});for(let[d,h]of[[-1.1,-.55],[1.1,-.55],[-1.1,.55],[1.1,.55]])i.hop(.07,.7,.07,"#e8ecf4",c+d,a+.35,s+h,{r:.02});o.trai=[c-1.95,s],o.phai=[c+1.95,s];let l=n-2.9,u=(d,h,f,p)=>{let y=new vn(i.goc.clone().multiply(new qt().makeRotationY(f).setPosition(d,a,h)));y.hop(p,.36,.8,_e(r,"#ffffff",.1),0,.24,0,{r:.12,b:.95}),y.hop(p,.62,.26,_e(r,"#ffffff",.1),0,.58,-.34,{r:.12,b:.95});for(let m of[-1,1])y.hop(.24,.5,.82,_e(r,"#16324a",.1),m*(p/2-.06),.36,0,{r:.1,b:.95});y.hop(.36,.34,.14,"#ffd166",-p*.25,.6,-.14,{r:.06,rx:-.3,rz:.15}),Po(i,y)};return u(l,s-1.6,0,2.3),u(l-1.3,s+.3,te/2,1.7),i.tru(.6,.6,.07,"#fffaf0",l+.35,a+.36,s+.1,{seg:28}),i.tru(.08,.3,.34,sr,l+.35,a+.18,s+.1,{}),Ds(i,n-e.w/2+.5,a,s-e.d/2+.5,1.2,1),Xm(i,[[n-e.w/2+.3,s-e.d/2+.25],[n+e.w/2-.3,s-e.d/2+.25]],2.8),o}function Zm(i,t,e){let{cx:n,cz:s}=e,r={},a=n-2.6,o=s-.2;i.tru(2.35,2.5,.2,Vn,a,.1,o,{seg:40}),t.tru(2.42,2.42,.05,e.mau,a,.14,o,{seg:40});for(let y=0;y<6;y++){let m=y/6*te*2+.5;i.tru(.08,.1,2.2,"#fffaf0",a+Math.sin(m)*1.95,1.3,o+Math.cos(m)*1.95,{})}i.non(2.8,1.25,"#e7805f",a,2.98,o,{seg:6,b:.9,ry:.5}),i.cau(.16,"#f0c24a",a,3.66,o,{s:.6}),i.cau(.18,"#ffe2a8",a,2.2,o,{s:2}),i.tru(.62,.62,.07,Ro,a,.78,o,{seg:26}),i.tru(.09,.2,.6,sr,a,.46,o,{});for(let y=0;y<4;y++)i.tru(.24,.2,.34,["#8fcb6c","#ffd166"][y%2],a+Math.sin(y*1.57)*1.15,.37,o+Math.cos(y*1.57)*1.15,{});let c=n+2.4,l=s+.9;for(let y of[-1,1])i.tru(.1,.14,2,"#a8754a",c+y*1.75,1,l,{});let u=[],d=[],h=14;for(let y=0;y<=h;y++)for(let m=0;m<=6;m++){let _=y/h*2-1,x=m/6*2-1,S=Math.pow(1-_*_,.5);if(u.push(c+_*1.62,.62+_*_*.78+x*x*.24*S,l+x*.42*(.12+S*.88)),y<h&&m<6){let M=y*7+m;d.push(M,M+1,M+7,M+1,M+8,M+7,M+1,M,M+7,M+8,M+1,M+7)}}let f=new Re;f.setAttribute("position",new Zt(u,3)),f.setIndex(d),f.computeVertexNormals();let p=f.attributes.normal;for(let y=0;y<p.count;y++)p.setXYZ(y,0,.92,.38);return i.them(f,null,"#ff9f6b",{b:.95}),r.vong=[c,l],r.day=[c+.1,l+1.2],r}function Km(i,t,e,n,s,r){let a=new vn(i.goc.clone().multiply(new qt().makeRotationY(r||0).setPosition(t,n,e)));a.tru(.045,.045,2.5,"#f3e6d0",0,1.2,-.2,{seg:9,rx:-.08});let o=10;for(let c=0;c<o;c++){let l=new vs(1.55,.55,1,1,!0,c/o*te*2,te*2/o);a.them(l,Ge(0,2.42,-.3,-.08),c%2?"#ffffff":s,{b:.9});let u=new vs(1.53,.53,1,1,!0,c/o*te*2,te*2/o);u.scale(-1,1,1),a.them(u,Ge(0,2.41,-.3,-.08),c%2?"#f0e6da":_e(s,"#000000",.12),{})}a.cau(.07,s,0,2.72,-.32,{});for(let c of[-1,1]){a.hop(.72,.08,1.36,"#ffffff",c*.72,.3,.35,{r:.03}),a.hop(.72,.08,.84,"#ffffff",c*.72,.52,-.62,{r:.03,rx:.55}),a.hop(.6,.05,1.3,_e(s,"#ffffff",.4),c*.72,.355,.35,{r:.02}),a.hop(.6,.05,.78,_e(s,"#ffffff",.4),c*.72,.575,-.61,{r:.02,rx:.55});for(let l of[-.2,.9])a.hop(.6,.26,.05,"#e6d5b8",c*.72,.13,l,{r:.01})}a.tru(.24,.24,.05,Ro,0,.42,.4,{}),a.tru(.04,.05,.4,sr,0,.2,.4,{}),a.cau(.08,"#7fae3f",0,.52,.4,{}),Po(i,a)}function yf(i,t,e,n,s,r,a){let o=Math.hypot(n-t,s-e),c=Math.atan2(n-t,s-e),l=new vn(i.goc.clone().multiply(new qt().makeRotationY(c).setPosition(t,0,e))),u=Math.round(o/.42);for(let d=0;d<u;d++)l.hop(r,.08,.37,d%3?"#c99a68":"#bb8a58",0,a,(d+.5)*.42,{r:.02,ry:(d%5-2)*.008,b:.95});for(let d=0;d<=u;d+=5)for(let h of[-1,1])l.tru(.09,.09,1.9,"#9a6a42",h*(r/2-.05),a-.7,d*.42,{seg:9}),d%10===0&&l.cau(.1,"#ffd98a",h*(r/2-.05),a+.4,d*.42,{s:2.2,seg:9});Po(i,l)}function Jm(i,t,e,n){for(let r=0;r<7;r++)i.cau(1.1+r%3*.4,["#b9b3ab","#a59f98","#c8c1b6"][r%3],t+Math.sin(r*2.4)*1.7,e-.2,n+Math.cos(r*2.4)*1.5,{sy:.62,seg:9,b:1});let s=5.6;for(let r=0;r<5;r++){let a=r/5,o=1-a*.34,c=1-(a+.2)*.34;i.tru(c,o,s/5,r%2?"#e8604f":"#ffffff",t,e+.5+s/5*(r+.5),n,{seg:24})}return i.tru(.95,.95,.14,"#3a4056",t,e+s+.55,n,{seg:24}),i.tru(.46,.46,.8,"#fff2c4",t,e+s+1,n,{s:2.4}),i.non(.76,.7,"#e8604f",t,e+s+1.75,n,{seg:24}),i.cau(.1,"#f0c24a",t,e+s+2.14,n,{}),e+s+1}function $m(i){let t=new tn;t.moveTo(-1.15,-3.2),t.quadraticCurveTo(-1.3,.6,0,4.1),t.quadraticCurveTo(1.3,.6,1.15,-3.2),t.quadraticCurveTo(0,-3.55,-1.15,-3.2);let e=new Pi(t,{depth:.8,bevelEnabled:!0,bevelThickness:.12,bevelSize:.12,bevelSegments:3,curveSegments:22});e.rotateX(te/2),i.them(e,Ge(0,.62,0),"#ffffff",{b:.3});let n=e.clone();i.them(n,Ge(0,.12,0,0,0,0,1.015,.35,1.01),"#22345f",{b:.3});let s=new Pi(t,{depth:.05,bevelEnabled:!1,curveSegments:22});s.rotateX(te/2),i.them(s,Ge(0,.8,0,0,0,0,.92,1,.94),"#dcae78",{b:.8}),i.hop(1.75,.85,2.5,"#ffffff",0,1.16,-1.35,{r:.25,b:.3}),i.hop(1.79,.36,2.2,"#26324d",0,1.26,-1.25,{r:.16,b:.12}),i.hop(1.5,.1,1.9,"#ffffff",0,1.66,-1.5,{r:.05}),i.tru(.03,.03,1.1,"#c9cedb",0,2.2,-2.1,{seg:7}),i.hop(.42,.26,.02,"#ff6b35",.22,2.6,-2.1,{r:.004});for(let r of[-1,1])i.hop(.58,.1,1.35,"#ffb27a",r*.42,.87,1.15,{r:.04})}var fM="varying float t;varying vec2 vU;void main(){vU=uv;t=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",dM=`varying float t;varying vec2 vU;uniform float uP,uD,uM;uniform vec3 uC;void main(){float d=uP-t;float a=d>0.?exp(-d*uD):smoothstep(-.018,0.,d);a*=smoothstep(0.,.03,t);a*=1.-smoothstep(1.,1.32,uP);float loi=exp(-max(d,0.)*uD*3.2);vec3 c=mix(uC,vec3(1.),loi*.72);if(a<.004)discard;gl_FragColor=vec4(c*(1.+loi*.9),a*uM);
#include <colorspace_fragment>
}`,vf=null;function or(){if(vf)return vf;let i=document.createElement("canvas");i.width=i.height=128;let t=i.getContext("2d"),e=t.createRadialGradient(64,64,0,64,64,64);return e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.22,"rgba(255,255,255,.6)"),e.addColorStop(.55,"rgba(255,255,255,.14)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,128,128),vf=new Ci(i)}var oh=class{constructor(t){this.s=t,this.ds=[],this.vong=[],this.the=new zn(.78,.54,.07),this.gVong=new qs(.86,1,56),this.gVong.rotateX(-Math.PI/2),this.gDia=new Ya(1,40),this.gDia.rotateX(-Math.PI/2)}tia(t,e,n,s={}){return new Promise(r=>{let a=t.distanceTo(e),o=t.clone().lerp(e,.5);o.y=Math.max(t.y,e.y)+Math.min(9,1.6+a*.3)*(s.cao||1);let c=new Ws(t.clone(),o,e.clone()),l=s.nhe,u=new Rn,d=new Lt(n),h=[],f=(S,M,w,A)=>{let v=new xn({vertexShader:fM,fragmentShader:dM,uniforms:{uP:{value:0},uD:{value:M},uM:{value:w},uC:{value:d}},transparent:!0,depthWrite:!1,blending:A?jn:As}),T=new ye(new ro(c,l?36:64,S,l?5:8,!1),v);return T.frustumCulled=!1,T.renderOrder=6,u.add(T),h.push(v),T},p=s.to||1;l?f(.07*p,5,.85,!1):(f(.12*p,2.5,1,!1),f(.42*p,3.4,.45,!0));let y=null,m,_=null,x=new xs({map:or(),color:d,transparent:!0,depthWrite:!1,blending:jn,opacity:l?.7:1});if(m=new Gs(x),m.scale.setScalar((l?1.1:3.2)*p),m.renderOrder=7,u.add(m),h.push(x),!l){let S=new Tn({color:"#ffffff",toneMapped:!1}),M=new Tn({color:d,toneMapped:!1});y=new Rn,y.add(new ye(this.the,S));let w=new ye(this.the,M);w.scale.set(1.12,.3,1.3),w.position.y=.22,y.add(w),u.add(y),h.push(S,M);let A=34,v=new Float32Array(A*3),T=new Re;T.setAttribute("position",new je(v,3));let U=new Xr({map:or(),color:d.clone().lerp(new Lt("#ffffff"),.35),size:.5,transparent:!0,depthWrite:!1,blending:jn});_=new Vs(T,U),_.frustumCulled=!1,_.r=Array.from({length:A},()=>[Math.random(),Math.random()-.5,Math.random()-.5,Math.random()-.5]),u.add(_),h.push(U)}this.s.add(u),this.ds.push({G:u,M:h,cu:c,the:y,hao:m,hat:_,t:0,dai:s.lau||(l?1.5:Math.min(2.1,.9+a*.034)),mau:d,b:e,nhe:l,bao:!1,xong:r,khi:s.toi})})}no(t,e,n,s,r){let a=new Lt(s);for(let l=0;l<2;l++){let u=new Tn({color:a,transparent:!0,depthWrite:!1,toneMapped:!1,side:kn}),d=new ye(this.gVong,u);d.position.set(t,e+.05+l*.01,n),d.renderOrder=5,this.s.add(d),this.vong.push({l:d,v:u,t:-l*.22,to:r||4.6,dai:1.15})}let o=new Tn({color:a,transparent:!0,depthWrite:!1,toneMapped:!1,blending:jn}),c=new ye(this.gDia,o);c.position.set(t,e+.04,n),this.s.add(c),this.vong.push({l:c,v:o,t:0,to:(r||4.6)*.7,dai:.8,dia:1})}capNhat(t,e){for(let n=this.ds.length-1;n>=0;n--){let s=this.ds[n];s.t+=t/s.dai;let r=s.t<1?s.t<.5?2*s.t*s.t:1-Math.pow(-2*s.t+2,2)/2:1+(s.t-1)*.8;for(let o of s.M)o.uniforms&&(o.uniforms.uP.value=r);let a=Math.min(1,r);if(s.cu.getPoint(a,s.hao.position),s.the){s.the.position.copy(s.hao.position),s.the.rotation.y=e*4,s.the.rotation.z=Math.sin(e*6)*.2;let o=s.t<1?Math.min(1,s.t*8):Math.max(0,1-(s.t-1)*6);s.the.scale.setScalar(Math.max(.001,o))}if(s.hat){let o=s.hat.geometry.attributes.position,c=new I;s.hat.r.forEach((l,u)=>{s.cu.getPoint(Math.max(0,Math.min(1,r-l[0]*.26)),c);let d=.16+l[0]*.9;o.setXYZ(u,c.x+l[1]*d,c.y+l[2]*d-l[0]*.25,c.z+l[3]*d)}),o.needsUpdate=!0,s.hat.material.opacity=s.t<1?.9:Math.max(0,.9-(s.t-1)*4)}s.t>=1&&(s.hao.material.opacity=Math.max(0,1-(s.t-1)*4),s.bao||(s.bao=!0,s.khi&&s.khi(),s.xong())),s.t>1.4&&(this.s.remove(s.G),s.G.traverse(o=>{o.geometry&&o.geometry!==this.the&&!o.isSprite&&o.geometry.dispose()}),s.M.forEach(o=>o.dispose()),this.ds.splice(n,1))}for(let n=this.vong.length-1;n>=0;n--){let s=this.vong[n];s.t+=t/s.dai;let r=Math.max(0,s.t),a=1-Math.pow(1-Math.min(1,r),3);s.l.scale.setScalar(Math.max(.01,s.to*a)),s.v.opacity=(s.dia?.4:.95)*(1-Math.min(1,r))*(s.t<0?0:1),s.t>=1&&(this.s.remove(s.l),s.v.dispose(),this.vong.splice(n,1))}}ban(){return this.ds.length+this.vong.length}};var cr=Math.PI,ch=class{constructor(t){this.W=t;let e=t.nu;this.nen={nam:!e,da:"#f2c6a2",mauToc:"#1d1a1e",toc:e?"dai":"re",trong:"#ffffff",nhan:"#ff9a2e",the:!1},this.sep=new rs(Object.assign({},this.nen,this.do_("nha")),1),this.sep.id="chu";let n=ir({id:"thu-ky",name:"Em Th\u01B0 K\xFD"},"#ff7fb0",0,1);this.ky=new rs(n,1),this.ky.id="thu-ky",t.scene.add(this.sep.goc,this.ky.goc),[this.sep,this.ky].forEach(r=>{r.luoi.userData.ai=r.id}),this.tt="nghi",this.t=0,this.o=120,this.hang=[],this.cur=null,this.hen=[],this.kc={},this.giu=!1,this.lap();let s=this.tiep();this.nhay(s),this.t=Math.random()*30}do_(t){let e={pk:[],vay:null,aoTran:!1,quanNgan:!1,tay:null,kieu:"thun",giay:"#ffffff",quan:"#2b2f3d"},n={nha:{kieu:"polo",ao:"#17191f",quan:"#2c3142",giay:"#ffffff"},tap:{ao:"#ff7a3c",tay:"khong",quan:"#23252e",quanNgan:!0,pk:["bangDau"]},ta:{ao:"#2a3f86",tay:"khong",quan:"#565b6b",quanNgan:!0,pk:["bangDau"]},choang:{ao:"#fbf6ec",kieu:"len",quan:"#fbf6ec",giay:"#e2d6c4"},bida:{ao:"#ffffff",kieu:"somi",quan:"#22242c",giay:"#22242c"},bong:{ao:"#e5483f",quan:"#ffffff",quanNgan:!0},vuon:{ao:"#f1e4c4",quan:"#c2a877",quanNgan:!0,giay:"#8a5a34",pk:["nonRom"]},bien:{ao:"#1fb5a8",quan:"#ff7a3c",quanNgan:!0,giay:null,pk:["nonRom","kinhMat"]},cau:{ao:"#c9b283",tay:"dai",quan:"#46557a",giay:"#6b4a34",pk:["nonTaiBeo"]},caPhe:{kieu:"polo",ao:"#17191f",quan:"#2c3142"},thuyen:{ao:"#ffffff",quan:"#22345f",quanNgan:!0,pk:["nonThuyen","kinhMat"]},sup:{ao:"#2459d6",tay:"dai",quan:"#23252e",quanNgan:!0,giay:null,pk:["muLuoi"]},boi:{aoTran:!0,kieu:"boi",quan:"#2459d6",quanNgan:!0,giay:null,pk:["kinhBoi"]}};return Object.assign(e,n[t]||n.nha)}lap(){let t=this.W.D,e=t.ceo,n=ve,s=[{k:"chay-bo",label:"Ch\u1EA1y b\u1ED9 trong ph\xF2ng gym",room:"ceo",out:"tap",a:{p:e.chay,y:n+.19,h:0,tu:"chay"},b:{p:[e.chay[0]+1.25,e.chay[1]+.7],h:-1.4,tu:"coVu",cam:["bang"]},say:["Ch\u1EA1y b\u1ED9 30 ph\xFAt, vi\u1EC7c \u0111\u1EC3 \u0111\u1ED9i AI lo.","Anh ch\u1EA1y \u0111i, T\xE2m v\u1EEBa chia vi\u1EC7c xong r\u1ED3i \u1EA1."]},{k:"tap-ta",label:"T\u1EADp t\u1EA1",room:"ceo",out:"ta",a:{p:e.ta,h:0,tu:"nangTa",cam:["ta"]},b:{p:[e.ta[0]-1.35,e.ta[1]-.2],h:1.2,tu:"coVu",cam:["bang"]},say:["T\u1EADp tay ch\xFAt, b\xE1o c\xE1o \u0111\u1EC3 B\u1EA3o lo.","B\u1EA3o B\xE1o C\xE1o n\u1ED9p s\u1ED1 li\u1EC7u r\u1ED3i anh \u01A1i."]},{k:"massage",label:"Ng\u1ED3i gh\u1EBF massage",room:"ceo",out:"choang",a:{p:e.massage,h:0,tu:"massage",ghe:.5},b:{p:e.xemMassage,h:.9,tu:"dung",cam:["bang"]},say:["Gh\u1EBF massage n\xE0y \u0111\xE1ng ti\u1EC1n th\u1EADt.","Anh th\u01B0 gi\xE3n \u0111i, c\xF3 g\xEC em b\xE1o \u1EA1."]},{k:"bida",label:"\u0110\xE1nh bida",room:"bida",out:"bida",a:{p:t.bida.danh,h:cr,tu:"co",cam:["co"]},b:{p:t.bida.xem,h:-2.4,tu:"coVu"},say:["M\u1ED9t v\xE1n bida cho t\u1EC9nh t\xE1o.","Anh \u0111\xE1nh hay qu\xE1! \u0110\u1ED9i AI v\u1EABn \u0111ang ch\u1EA1y vi\u1EC7c \u1EA1."]},{k:"bong-ban",label:"\u0110\xE1nh b\xF3ng b\xE0n",room:"sinh-hoat",out:"bong",a:{p:t.sh.trai,h:cr/2,tu:"bong",cam:["vot"]},b:{p:t.sh.phai,h:-cr/2,tu:"bong",cam:["vot"]},say:["\u0110\xE1nh b\xF3ng b\xE0n v\u1EDBi Em Th\u01B0 K\xFD n\xE0o.","Anh \u0111\u1EE1 \u0111\u01B0\u1EE3c tr\xE1i n\xE0y kh\xF4ng!"]},{k:"vong",label:"N\u1EB1m v\xF5ng trong v\u01B0\u1EDDn",room:"vuon",out:"vuon",mu:"nonRom",a:{p:[t.vuon.vong[0]+.62,t.vuon.vong[1]],y:.6,h:cr/2,tu:"nam",ng:-1.42},b:{p:t.vuon.day,h:cr,tu:"day"},say:["N\u1EB1m v\xF5ng nghe gi\xF3 bi\u1EC3n.","\u0110\u1EC3 em \u0111\u01B0a v\xF5ng cho anh \u1EA1."]},{k:"tam-nang",label:"T\u1EAFm n\u1EAFng \u1EDF b\xE3i bi\u1EC3n",room:"beach",out:"bien",mu:"kinhMat",a:{p:t.nang[0],y:t.nang[0][2],h:t.nang[0][3],tu:"nam",ng:-1.12},b:{p:t.nang[1],y:t.nang[1][2],h:t.nang[1][3],tu:"nam",ng:-1.12,cam:["dua"]},say:["T\u1EAFm n\u1EAFng ch\xFAt, AI l\xE0m thay r\u1ED3i.","N\u01B0\u1EDBc d\u1EEBa c\u1EE7a anh \u0111\xE2y \u1EA1."]},{k:"cau-ca",label:"C\xE2u c\xE1 ngo\xE0i c\u1EA7u g\u1ED7",room:"fish",out:"cau",mu:"nonRom",a:{p:t.cau[0],h:t.cau[2],tu:"cau",ghe:.12,cam:["can"]},b:{p:t.cau[1],h:t.cau[2],tu:"cau",ghe:.12,cam:["can"]},say:["C\xE2u c\xE1 th\u01B0 gi\xE3n, ch\u1EDD \u0111\u1ED9i b\xE1o c\xE1o.","C\xE1 c\u1EAFn c\xE2u r\u1ED3i anh \u01A1i!"]},{k:"ca-phe",label:"U\u1ED1ng c\xE0 ph\xEA \u1EDF b\u1EBFp",room:"bep",out:"caPhe",a:{p:[t.bep.ban[0][0]-1.12,t.bep.ban[0][1]],h:cr/2,tu:"uong",cam:["ly"]},b:{p:[t.bep.ban[0][0]+1.12,t.bep.ban[0][1]],h:-cr/2,tu:"ke",cam:["ly"]},say:["Ly c\xE0 ph\xEA s\u1EEFa \u0111\xE1 cho t\u1EC9nh t\xE1o.","Em pha th\xEAm ly n\u1EEFa nha anh."]},{k:"du-thuyen",label:"\u0110i du thuy\u1EC1n quanh \u0111\u1EA3o",room:"beach",out:"thuyen",mu:"kinhMat",db:"thuyen",len:t.ben,a:{tu:"nam",ng:-1.05,l:[-.42,.95,1.75]},b:{tu:"nam",ng:-1.05,l:[.42,.95,1.75],cam:["dua"]},say:["L\xEAn du thuy\u1EC1n d\u1EA1o m\u1ED9t v\xF2ng \u0111\u1EA3o.","Gi\xF3 bi\u1EC3n m\xE1t qu\xE1 anh \u01A1i!"]},{k:"sup",label:"Ch\xE8o SUP tr\xEAn bi\u1EC3n",room:"beach",out:"sup",db:"sup",len:t.supDau,a:{tu:"cheo",cam:["mai"]},b:{tu:"cheo",cam:["mai"]},say:["Ch\xE8o SUP t\u1EADp th\u0103ng b\u1EB1ng.","Anh ch\xE8o nhanh qu\xE1, \u0111\u1EE3i em v\u1EDBi!"]},{k:"boi",label:"B\u01A1i bi\u1EC3n",room:"beach",out:"boi",mu:"kinhMat",db:"boi",len:t.boiDau,a:{tu:"boi"},b:{tu:"phao"},say:["B\u01A1i v\xE0i v\xF2ng cho kh\u1ECFe.","Em c\xF3 phao r\u1ED3i, anh b\u01A1i tr\u01B0\u1EDBc \u0111i \u1EA1."]}];this.ds={},s.forEach(r=>this.ds[r.k]=r)}tiep(){this.hang.length||(this.hang=Object.keys(this.ds).sort(()=>Math.random()-.5));let t=this.hang.shift();return this.cur&&t===this.cur.k&&(this.hang.push(t),t=this.hang.shift()),t}noi(t,e,n){this.W.noi(t?"thu-ky":"chu",e,n||7e3);try{window.__storySpeak&&window.__storySpeak(e,t?"s":"b")}catch{}}thoiKe(){this.hen.forEach(clearTimeout),this.hen=[]}ke(t){if(this.thoiKe(),!t)return;let e=600;t.l.forEach(n=>{let s=2400+n[1].length*55;this.hen.push(setTimeout(()=>this.noi(n[0]==="b"?0:1,n[1],s+400),e)),e+=s})}chuyen(t){let e=(this.W.STORIES||[]).filter(s=>s.acts.indexOf(t)>=0);if(!e.length)return null;let n=(this.kc[t]||0)%e.length;return this.kc[t]=n+1,e[n]}tamSu(){if(this.tt==="choi"&&this.cur){let t=this.chuyen(this.cur.k);if(t)return this.ke(t)}this.noi(1,["Anh c\u1EE9 ch\u01A1i, \u0111\u1ED9i AI lo vi\u1EC7c r\u1ED3i \u1EA1.","T\xE2m v\u1EEBa gom b\xE0n giao, chi\u1EC1u em t\u1ED5ng h\u1EE3p cho anh.","C\xF3 vi\u1EC7c ch\u1EDD duy\u1EC7t em s\u1EBD nh\u1EAFc anh \u1EA1."][Math.floor(Math.random()*3)])}roi(t){if(t.cuoi_){let e=new I;t.goc.getWorldPosition(e),this.W.scene.attach(t.goc),t.x=e.x,t.z=e.z,t.y=this.W.caoDat(e.x,e.z),t.cuoi_=null}t.goc.rotation.set(0,t.h,0)}dich(t,e){let n=e?t.b:t.a;return t.db?[t.len[0]+e*.9,t.len[1]]:n.p}mac(t){this.sep.doi(Object.assign({},this.nen,this.do_(t?t.out:"nha"),{cam:[]})),this.ky.doi({mu:t?t.mu:null,cam:[]})}di(t){let e=this.ds[t];if(e){if(this.thoiKe(),this.roi(this.sep),this.roi(this.ky),this.cur&&this.cur.db==="sup"&&this.W.supNghi(),this.cur&&this.cur.db==="boi"&&(this.W.phao.visible=!1),this.kt=e,this.tt="di",this.t=0,this.mac(e),this.ky.camDo(["bang"]),[this.sep,this.ky].forEach((n,s)=>{let r=this.dich(e,s);n.duong=this.W.luoi.tim(n.x,n.z,r[0],r[1]),n.tu="di",n.toc=3.4,n.cho=s*.8}),this.W.itDong)return this.toi();this.now={k:e.k,label:"\u0110ang \u0111i t\u1EDBi: "+e.label,room:e.room,walking:!0},this.W.bao(this.now)}}toi(){let t=this.cur=this.kt||this.cur;this.kt=null,this.tt="choi",this.t=0,[this.sep,this.ky].forEach((n,s)=>{let r=s?t.b:t.a;n.tu=r.tu,n.ghe=r.ghe||.42,n.nghieng=r.ng||0,n.duong=[],n.camDo(r.cam||[]),t.db==="thuyen"?(this.W.thuyen.add(n.goc),n.goc.position.set(...r.l),n.goc.rotation.set(0,0,0),n.cuoi_=1):t.db==="sup"?(this.W.sup[s].add(n.goc),n.goc.position.set(0,.06,0),n.goc.rotation.set(0,0,0),n.cuoi_=1):t.db!=="boi"&&n.dat(r.p[0],r.y!=null?r.y:this.W.caoDat(r.p[0],r.p[1]),r.p[1],r.h||0)}),t.db==="boi"&&(this.W.phao.visible=!0);let e=this.chuyen(t.k);this.im||(e?this.ke(e):(this.noi(0,t.say[0]),this.hen.push(setTimeout(()=>this.noi(1,t.say[1]),2600)))),this.now={k:t.k,label:t.label,room:t.room,walking:!1},this.W.bao(this.now)}nhay(t){this.ds[t]&&(this.thoiKe(),this.roi(this.sep),this.roi(this.ky),this.kt=this.ds[t],this.mac(this.kt),this.im=!0,this.toi(),this.im=!1)}hop(t){this.giu=!0,this.thoiKe(),this.roi(this.sep),this.roi(this.ky),this.cur&&this.cur.db==="sup"&&this.W.supNghi(),this.W.phao.visible=!1,this.mac(null);let e=this.sep;e.dat(t.x,ve,t.z,t.h),e.tu="hop",e.ghe=.42,e.duong=[];let n=this.ky;n.dat(t.x-3.3,ve,t.z-1.1,1.9),n.tu="dung",n.camDo(["bang"]),this.tt="hop",this.now={k:"hop",label:"H\u1ECDp v\u1EDBi \u0111\u1ED9i",room:"hop",walking:!1},this.W.bao(this.now)}thoiHop(){this.giu=!1,this.tt="choi",this.cur=this.cur||this.ds["ca-phe"],this.sep.nhin=this.ky.nhin=null,this.di(this.tiep())}capNhat(t,e){let n=this.sep,s=this.ky,r=this.W;if(this.tt==="di"){let a=n.buocDi(e,r.caoDat),o=s.buocDi(e,r.caoDat);a||(n.tu="dung"),o||(s.tu="dung"),!a&&!o&&this.toi()}else if(this.tt==="choi"){this.t+=e;let a=Math.min(1,this.t/(this.o-8)),o=this.cur;if(o.db==="thuyen")r.datThuyen(a);else if(o.db==="sup")[0,1].forEach(c=>{let l=r.vongNuoc(a*2,r.D.supDau,5.5,3.4,c?-.35:0);r.sup[c].position.set(l.x,ni+.06+Math.sin(t*1.3+c)*.03,l.z),r.sup[c].rotation.set(Math.sin(t*1.1+c)*.03,l.h,Math.sin(t*.9+c)*.05)});else if(o.db==="boi"){let c=r.vongNuoc(a*2,r.D.boiDau,4.6,2.9,0),l=r.vongNuoc(a*2,r.D.boiDau,4.6,2.9,-.5);n.dat(c.x,ni-.1,c.z,c.h),s.dat(l.x,ni-.62+Math.sin(t*1.5)*.04,l.z,l.h),r.phao.position.set(l.x,ni+.06+Math.sin(t*1.5)*.04,l.z)}this.t>=this.o&&this.di(this.tiep())}n.capNhat(t,e),s.capNhat(t,e)}};var on=Math.PI,Fi=(i,t,e)=>Math.max(t,Math.min(e,i)),Bi=ve,pM=1.16,mM=[66e4,135e4,23e5],gM=[1.25,1.5,2],jm=[1024,1536,2048],Qm="vp-3d-muc",Mf=null;function _M(){if(Mf)return Mf;let i="";try{let r=document.createElement("canvas"),a=r.getContext("webgl2")||r.getContext("webgl"),o=a.getExtension("WEBGL_debug_renderer_info");i=String(a.getParameter(o?o.UNMASKED_RENDERER_WEBGL:a.RENDERER));let c=a.getExtension("WEBGL_lose_context");c&&c.loseContext()}catch{}let t=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(i),e=navigator.hardwareConcurrency||4,n=navigator.deviceMemory||8,s=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);return Mf={ten:i,mem:t,muc:t||n<4||e<=2?0:s||n<=4||e<=4||/intel|mali|adreno|powervr|radeon\(tm\) graphics|vega \d/i.test(i)?1:2}}var xM=()=>{try{let i=JSON.parse(localStorage.getItem(Qm)||"null");if(i&&Date.now()-i.t<(i.roi?30:4)*864e5)return i}catch{}return null},bf=i=>{try{localStorage.setItem(Qm,JSON.stringify(Object.assign({t:Date.now()},i)))}catch{}};function yM(i){let{stage:t,labels:e,AGENTS:n,ROOMS:s,OWNER:r,STORIES:a,it:o,ten:c}=i,l=!o,u={ready:!1},d=_M(),h=i.muc==null?xM():null,f=i.muc!=null?i.muc:Math.min(d.muc,h?h.m:2),p=h?h.tl:1,y=!!(h&&h.roi),m=!1,_=[],x=new ia({antialias:!d.mem&&!(y&&!f),powerPreference:"high-performance",stencil:!1});x.shadowMap.enabled=!0,x.shadowMap.type=Js,x.shadowMap.autoUpdate=!1,x.info.autoReset=!1,x.toneMapping=Qs;let S=x.domElement;S.className="vp3d",t.insertBefore(S,t.firstChild);let M=new ts,w=new gn(32,1.5,.6,1700),A=()=>{let g=new Cs(x),b=new oa;M.environment=g.fromScene(b,.04).texture,b.dispose(),g.dispose()};A();let v=new Ts("#fff",3),T=new Zs("#dff1ff","#e8cfa4",1);v.castShadow=!0,v.shadow.mapSize.set(jm[f],jm[f]),v.shadow.bias=-6e-4,v.shadow.normalBias=.05,v.shadow.radius=3,M.add(v,v.target,T);let U={};n.forEach(g=>U[g.room]=(U[g.room]||0)+1);let P=Nm(s,U),N=P.K,F=ei(2024),B=new ih(P.a,P.b,Math.max(4,P.zn+3.8+10.5-P.b-7.6)),L=Object.values(N),W=g=>{let b=P.zn;for(;B.bo(g,b)>0&&b<200;)b+=.25;return b},k=(g,b,R=0)=>L.find(O=>O.tron?Math.hypot(g-O.cx,b-O.cz)<O.tron+R:Math.abs(g-O.cx)<O.w/2+R&&Math.abs(b-O.cz)<O.d/2+R),G={},K=new eh({x:B.X+6,z0:B.Z0-4,z1:B.Z1+16}),X={x:-12.5,z0:W(-12.5)-1.6};X.z1=X.z0+7;let nt={x:12,z0:W(12)-1.6};nt.z1=nt.z0+9.5;let ot=W(0),Nt=.1,Ft=(g,b)=>{let R=k(g,b,.1);if(R)return R.tron?Bi+.035:R.khu?Bi-.04:Bi;for(let O of[X,nt])if(Math.abs(g-O.x)<1.1&&b>O.z0&&b<O.z1+.3)return Math.max(B.cao(g,b),Nt+.04);return B.cao(g,b)};K.ve((g,b)=>{let R=B.bo(g,b);for(let O of[X,nt])if(Math.abs(g-O.x)<.85&&b>O.z0&&b<O.z1)return 5;return R<.9?255:R<B.cat(g,b)?8:10}),He.ct=.68;let q=new vn,Mt=new vn,Bt={},Gt={},It={},Kt={};n.forEach(g=>It[g.id]=g.room);let Ue=null;L.forEach(g=>{let b=Bt[g.id]=new vn,R=n.filter(lt=>lt.room===g.id);if(Kt[g.id]=4.9,g.id==="dieu-hanh"){km(q,Mt,b,g),R.forEach((lt,ft)=>Gt[lt.id]=ft===0?{x:g.cx,z:g.cz+.02,h:0,tu:"dung"}:{x:g.cx+(ft%2?1:-1)*(1.7+Math.floor((ft-1)/2)*1.1),z:g.cz-.7,h:0,tu:"dung"}),Kt[g.id]=3.9;return}if(g.khu){G[{bida:"bida","sinh-hoat":"sh",vuon:"vuon"}[g.id]]=g.id==="bida"?qm(q,b,g):g.id==="sinh-hoat"?Ym(q,b,g):Zm(q,b,g),Kt[g.id]=g.id==="vuon"?4.4:3.4;return}let{ts:O,H:tt}=Um(q,g,b);if(Bm(q,g.id,g.cx,Bi+tt+.32,O+.45,g.mau,1.25),g.id==="hop"){Ue=Hm(q,Mt,g,O);return}if(g.id==="ceo"){G.ceo=Gm(q,Mt,g,O);return}if(g.id==="bep"){G.bep=Vm(q,Mt,g,O);return}zm(q,Mt,g,O);let j=Fm(g);R.forEach((lt,ft)=>{let ht=j[ft]||j[j.length-1];Co(q,ht[0],Bi,ht[1],_e(g.mau,"#ffffff",.2),0),Om(q,Mt,ht[0],ht[1]+.72,g.mau,ft,g),Gt[lt.id]={x:ht[0],z:ht[1],h:0,tu:"nghi"}})}),L.forEach(g=>{if(g.tron){K.ve((lt,ft)=>Math.hypot(lt-g.cx,ft-g.cz)<g.tron?5:null),K.hop(g.cx-2.1,g.cz+.3,g.cx+2.1,g.cz+1.5,255);return}let b=g.cx-g.w/2,R=g.cx+g.w/2,O=g.cz-g.d/2,tt=g.cz+g.d/2;if(K.hop(b,O,R,tt,6),g.khu)return;K.hop(b-.3,O-.3,R+.3,O+.5,255);let j=g.d*.56;K.hop(b-.3,O,b+.35,O+j,255),K.hop(R-.35,O,R+.3,O+j,255)}),Object.keys(Gt).forEach(g=>{let b=Gt[g];b.tu==="nghi"&&K.hop(b.x-.75,b.z+.4,b.x+.75,b.z+1.05,120)}),Ue&&K.ve((g,b)=>Math.pow((g-Ue.bx)/2.3,2)+Math.pow((b-Ue.bz)/1.3,2)<1?255:null),K.hop(N.bida.cx-1.6,N.bida.cz-.9,N.bida.cx+1.6,N.bida.cz+.9,255),K.hop(N["sinh-hoat"].cx+.7,N["sinh-hoat"].cz-.8,N["sinh-hoat"].cx+3.7,N["sinh-hoat"].cz+.8,255);let Jt={},pe=g=>[g.cx,g.cz+(g.d||0)/2+.7],Me=g=>{for(let b=1;b<g.length;b++){let R=g[b-1],O=g[b],tt=Math.ceil(Math.hypot(O[0]-R[0],O[1]-R[1])/.3);for(let j=0;j<=tt;j++){let lt=R[0]+(O[0]-R[0])*j/tt,ft=R[1]+(O[1]-R[1])*j/tt;for(let[ht,Q]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let ee=K.i(lt+ht,ft+Q);ee>=0&&K.g[ee]>=7&&K.g[ee]<200&&(K.g[ee]=4)}}}};L.filter(g=>!g.tron).sort((g,b)=>Math.hypot(g.cx,g.cz*1.4)-Math.hypot(b.cx,b.cz*1.4)).forEach(g=>{let b=pe(g),R=Math.atan2(b[0],b[1]),O=[[Math.sin(R)*4.9,Math.cos(R)*4.9]].concat(K.tim(Math.sin(R)*4.9,Math.cos(R)*4.9,b[0],b[1]));Jt[g.id]=O,Me(O)}),[[X.x,X.z0+.6],[nt.x,nt.z0+.6],[2,ot-6]].forEach((g,b)=>{let R=pe(N[b===0?"bida":b===1?"vuon":"sinh-hoat"]),O=[R].concat(K.tim(R[0],R[1],g[0],g[1]));Jt["_"+b]=O,Me(O)});let ut=Object.values(Jt),bt=(g,b)=>{let R=9;for(let O of ut)for(let tt=1;tt<O.length;tt++){let j=O[tt-1],lt=O[tt],ft=lt[0]-j[0],ht=lt[1]-j[1],Q=Fi(((g-j[0])*ft+(b-j[1])*ht)/(ft*ft+ht*ht||1),0,1);R=Math.min(R,Math.hypot(g-j[0]-ft*Q,b-j[1]-ht*Q))}return R};Tm(M,B,(g,b,R,O,tt)=>{let j=(lt,ft)=>{g.lineWidth=lt*O,g.strokeStyle=ft,g.lineJoin=g.lineCap="round",ut.forEach(ht=>{g.beginPath(),ht.forEach((Q,ee)=>ee?g.lineTo(b(Q[0]),R(Q[1])):g.moveTo(b(Q[0]),R(Q[1]))),g.stroke()})};j(2.2,"rgba(92,132,66,.28)"),j(1.85,"#d9c39a"),j(1.6,"#f2e4c6"),g.save();for(let lt of ut)for(let ft=1;ft<lt.length;ft++){let ht=lt[ft-1],Q=lt[ft],ee=Math.hypot(Q[0]-ht[0],Q[1]-ht[1]),be=Math.floor(ee/.42);for(let Ye=0;Ye<be;Ye++){let Ze=(Ye+tt()*.6)/be,Wn=(tt()-.5)*1.25;g.fillStyle=tt()<.5?"rgba(214,190,146,.55)":"rgba(255,250,236,.65)",g.beginPath(),g.ellipse(b(ht[0]+(Q[0]-ht[0])*Ze-(Q[1]-ht[1])/ee*Wn),R(ht[1]+(Q[1]-ht[1])*Ze+(Q[0]-ht[0])/ee*Wn),(.13+tt()*.12)*O,(.09+tt()*.08)*O,tt()*3,0,7),g.fill()}}g.restore()},f<2),yf(q,X.x,X.z0,X.x,X.z1,1.9,Nt),yf(q,nt.x,nt.z0,nt.x,nt.z1,1.9,Nt);let St=[[-3.6,"#ff7a5c"],[1.2,"#5b8def"],[6,"#ffc24a"]];St.forEach((g,b)=>{let R=W(g[0])-5.4-(b===1?.5:0);Km(q,g[0],R,B.cao(g[0],R),g[1],(b-1)*.12)});{let g=W(1.2)-5.9,b=B.cao(1.2,g);G.nang=[[1.2-.72,g+1.02,b+.4,0],[1.2+.72,g+1.02,b+.4,0]]}G.cau=[[X.x-.45,X.z1-.1],[X.x+.5,X.z1-.1],0],G.ben=[nt.x+.3,nt.z1-1.6],G.supDau=[3.4,W(3.4)-1.1],G.boiDau=[-4.6,W(-4.6)-1.1];let Ot=[B.X+14,B.Z0+6],Ct=Jm(q,Ot[0],ni,Ot[1]);[[-B.X-20,8,1.2],[B.X+24,26,.8],[-B.X-9,B.Z0-14,1]].forEach((g,b)=>{let R=new vn;for(let tt=0;tt<4;tt++)R.cau(3.2-tt*.4,tt?"#8cc36a":"#f0ddb4",Math.sin(tt*2.2)*1.7*(tt?1:0),tt?.1:-.5,Math.cos(tt*2.2)*1.4*(tt?1:0),{sy:tt?.42:.36,sx:tt?.8:1.6,sz:tt?.8:1.3});sh(R,.4,.9,0,3.6,b*2,F),sh(R,-1.4,.7,.8,3,b*2+2,F);let O=new qt().makeScale(g[2],g[2],g[2]).setPosition(g[0],ni-.1,g[1]);q.gop(R,O)});let se=[],Xt=(g,b,R)=>se.some(O=>Math.hypot(O[0]-g,O[1]-b)<R)?!1:(se.push([g,b]),!0);for(let g=0;g<900&&se.length<92;g++){let b=(F()*2-1)*B.X,R=B.Z0+F()*(B.Z1-B.Z0),O=B.bo(b,R),tt=B.cat(b,R);if(O<tt+.5||k(b,R,1.7)||bt(b,R)<1.7)continue;let j=L.some(ht=>!ht.tron&&Math.abs(b-ht.cx)<ht.w/2+1&&R>ht.cz&&R-ht.cz<ht.d/2+5.5),lt=.9+F()*.7;if(j){Xt(b,R,1.5)&&rh(q,b,0,R,1.1+F()*.7,F);continue}if(!Xt(b,R,2.3))continue;let ft=F();R<-P.b*.55&&ft<.55?Dm(q,b,0,R,lt*1.5,F):ft<.9?Im(q,b,0,R,lt*1.35,F,F()<.14?"#ffb3c9":F()<.1?"#ffc56b":null):rh(q,b,0,R,1.6,F),K.hop(b-.5,R-.5,b+.5,R+.5,255)}for(let g=0;g<900;g++){let b=(F()*2-1)*B.X,R=B.Z0+F()*(B.Z1-B.Z0),O=B.bo(b,R),tt=B.cat(b,R);if(se.length>250)break;if(!(O<1||k(b,R,.9)||bt(b,R)<1.1)){if(O>tt+.4)g%2&&Xt(b,R,1.2)&&rh(q,b,0,R,.7+F()*.7,F);else if(O>tt*.35&&O<tt-.3&&(tt<5||Math.abs(b)>12)&&Math.abs(b-X.x)>2.4&&Math.abs(b-nt.x)>2.4&&Xt(b,R,F()<.5?3.4:5))if(F()<.62){let j=Math.atan2(b,R);sh(q,b,B.cao(b,R)-.05,R,3.6+F()*1.6,j+(F()-.5),F),K.hop(b-.5,R-.5,b+.5,R+.5,255)}else mf(q,b,B.cao(b,R),R,1+F()*1.4,F)}}for(let g=0;g<26;g++){let b=F()*on*2,R=B.P[Math.floor(b/(on*2)*B.P.length)%B.P.length];R[1]>P.zn||mf(q,R[0]*1.01,ni-.1,R[1]*1.01,1.2+F()*1.8,F)}let de=[];ut.forEach(g=>{let b=2;for(let R=1;R<g.length;R++){let O=g[R-1],tt=g[R],j=Math.hypot(tt[0]-O[0],tt[1]-O[1]);for(let lt=b;lt<j;lt+=5.5){let ft=O[0]+(tt[0]-O[0])*lt/j-(tt[1]-O[1])/j*1.12,ht=O[1]+(tt[1]-O[1])*lt/j+(tt[0]-O[0])/j*1.12;k(ft,ht,.5)||bt(ft,ht)<.98||de.some(Q=>Math.hypot(Q[0]-ft,Q[1]-ht)<4)||B.bo(ft,ht)<1.5||de.push([ft,ht])}b=Math.max(1,5.5-(j-b)%5.5)}}),de.forEach(([g,b])=>{let R=Ft(g,b);q.tru(.05,.075,.95,"#4a5068",g,R+.47,b,{seg:8}),q.cau(.15,"#ffe0a0",g,R+1.04,b,{s:2.2,seg:12}),q.tru(.02,.19,.09,"#4a5068",g,R+1.19,b,{seg:10})});let Ee=wo(),Ce=q.hinhO(15).map(g=>{let b=new ye(g,Ee);return b.castShadow=b.receiveShadow=!0,b.matrixAutoUpdate=!1,M.add(b),b});{let g=document.createElement("canvas");g.width=1024,g.height=180;let b=g.getContext("2d");b.fillStyle="#26315f",b.fillRect(0,0,1024,180),b.fillStyle="#ffcf5a",b.textAlign="center",b.textBaseline="middle";let R=92,O=String(i.tenDoi||"\u0110\u1ED8I QU\xC2N AI").toUpperCase();do b.font="800 "+R+'px "Be Vietnam Pro",system-ui,sans-serif',R-=4;while(b.measureText(O).width>940&&R>30);b.fillText(O,512,96);let tt=new Ci(g);tt.colorSpace=mn;let j=new ye(new oi(2.8,.492),new Tn({map:tt,toneMapped:!1})),lt=N["dieu-hanh"];j.position.set(lt.cx,Bi+2.6,lt.cz-2.4+.075),M.add(j)}let V=new Tn({vertexColors:!0,toneMapped:!1}),Ke=new ye(Mt.hinh(),V);Ke.frustumCulled=!1,M.add(Ke);let ue={};Object.keys(Bt).forEach(g=>{let b=Bt[g];if(!b.n)return;let R=new Tn({vertexColors:!0,toneMapped:!1}),O=new ye(b.hinh(),R);R.onBeforeCompile=tt=>{tt.fragmentShader=tt.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{float q=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));if(q>1.)diffuseColor.rgb=mix(diffuseColor.rgb/q,vec3(1.),clamp((q-1.)*.3,0.,.6));}`)},R.customProgramCacheKey=()=>"vien",O.matrixAutoUpdate=!1,M.add(O),ue[g]={v:R,sang:0}}),Cm(B,(g,b,R,O,tt)=>{let j=(lt,ft,ht,Q,ee)=>{let be=g.createRadialGradient(b(lt),R(ft),0,b(lt),R(ft),ht*O);be.addColorStop(0,`rgba(${Q},${ee})`),be.addColorStop(.45,`rgba(${Q},${ee*.42})`),be.addColorStop(1,`rgba(${Q},0)`),g.save(),g.translate(b(lt),R(ft)),g.scale(1,tt/O),g.translate(-b(lt),-R(ft)),g.fillStyle=be,g.fillRect(b(lt)-ht*O,R(ft)-ht*O,ht*2*O,ht*2*O),g.restore()};L.forEach(lt=>{let ft=Math.max(1,Math.round(lt.w/5));for(let ht=0;ht<ft;ht++)j(lt.cx+(ht+.5)/ft*lt.w-lt.w/2,lt.cz+.4,Math.max(5.2,lt.d*.92),"255,206,140",lt.tron?.62:.72/Math.sqrt(ft))}),de.forEach(lt=>j(lt[0],lt[1],3.6,"255,190,110",.5)),St.forEach(lt=>j(lt[0],W(lt[0])-5,5,"255,190,120",.3))},(g,b,R,O,tt)=>{g.filter="blur(5px)",g.fillStyle="rgba(70,64,96,.62)",L.forEach(j=>{j.id!=="vuon"&&(j.tron?(g.beginPath(),g.ellipse(b(j.cx),R(j.cz),(j.tron+.5)*O,(j.tron+.5)*tt,0,0,7),g.fill()):g.fillRect(b(j.cx-j.w/2-.5),R(j.cz-j.d/2-.4),(j.w+1)*O,(j.d+1)*tt))}),g.fillStyle="rgba(80,80,110,.35)",se.forEach(j=>{g.beginPath(),g.ellipse(b(j[0]),R(j[1]),.85*O,.85*tt,0,0,7),g.fill()}),g.filter="none",g.fillStyle="#fff",L.forEach(j=>{j.id!=="vuon"&&(j.tron?(g.beginPath(),g.ellipse(b(j.cx),R(j.cz),j.tron*O,j.tron*tt,0,0,7),g.fill()):g.fillRect(b(j.cx-j.w/2-.1),R(j.cz-j.d/2),(j.w+.2)*O,j.d*tt))})});let Pe=new Float32Array(32),Et={},qe=(()=>{let g=[],b=[],R=[],O=[],tt=[],j=0;Object.keys(Jt).filter(Q=>Q[0]!=="_").forEach((Q,ee)=>{Et[Q]=ee;let be=Jt[Q],Ye=new Lt(N[Q].mau).lerp(new Lt("#ffffff"),.15),Ze=0,Wn=[];for(let Bn=1;Bn<be.length;Bn++){let Sn=be[Bn-1],Wi=be[Bn],fs=Math.max(1,Math.ceil(Math.hypot(Wi[0]-Sn[0],Wi[1]-Sn[1])/.7));for(let Os=Bn===1?0:1;Os<=fs;Os++)Wn.push([Sn[0]+(Wi[0]-Sn[0])*Os/fs,Sn[1]+(Wi[1]-Sn[1])*Os/fs])}Wn.forEach((Bn,Sn)=>{let Wi=Wn[Math.max(0,Sn-1)],fs=Wn[Math.min(Wn.length-1,Sn+1)],Os=Math.hypot(fs[0]-Wi[0],fs[1]-Wi[1])||1,m0=-(fs[1]-Wi[1])/Os,g0=(fs[0]-Wi[0])/Os;Sn&&(Ze+=Math.hypot(Bn[0]-Wn[Sn-1][0],Bn[1]-Wn[Sn-1][1]));let Vf=(ee%5-2)*.2;for(let bh of[-1,1])g.push(Bn[0]+m0*(Vf+bh*.11),.045+ee*.0012,Bn[1]+g0*(Vf+bh*.11)),b.push(Ze,bh),R.push(ee),O.push(Ye.r,Ye.g,Ye.b);Sn&&tt.push(j-2,j-1,j,j-1,j+1,j),j+=2})});let lt=new Re;lt.setAttribute("position",new Zt(g,3)),lt.setAttribute("uv",new Zt(b,2)),lt.setAttribute("ph",new Zt(R,1)),lt.setAttribute("color",new Zt(O,3)),lt.setIndex(tt);let ft={uA:{value:Pe},uT:{value:0},uDem:an.uDem},ht=new ye(lt,new xn({uniforms:ft,transparent:!0,depthWrite:!1,side:kn,vertexShader:"attribute float ph;attribute vec3 color;uniform float uA[32];varying vec2 v;varying vec3 c;varying float a;void main(){v=uv;c=color;a=uA[int(ph+.5)];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v;varying vec3 c;varying float a;uniform float uT,uDem;void main(){float e=smoothstep(1.,.55,abs(v.y));float d=fract(v.x*.18-uT*(.22+.5*a));float x=pow(d,5.)*(.35+a);float o=e*(.13+.17*uDem+.3*a+x*.85);vec3 k=mix(c,vec3(1.),pow(d,14.)*.75*(.4+a));gl_FragColor=vec4(k*(1.+.5*a),min(1.,o));
#include <colorspace_fragment>
}`}));return ht.renderOrder=2,ht.frustumCulled=!1,M.add(ht),{u:ft}})();He.ct=.8;let jt=.3,ne=f?.72:.5,D=f?1:.72,E={},$={};n.forEach(g=>{let b=N[g.room],R=n.filter(ft=>ft.room===g.room),O=R.indexOf(g),tt=ir(g,b.mau,O,R.length);tt.cam=g.id==="tam"?["bang"]:[];let j=new rs(tt,jt);j.luoi.castShadow=!1,j.goc.scale.setScalar(pM),j.id=g.id,j.mau=tt.than,j.phong=g.room,j.tt="idle";let lt=Gt[g.id];j.dat(lt.x,Ft(lt.x,lt.z),lt.z,lt.h),j.tu=lt.tu,j.ve=lt,E[g.id]=j,M.add(j.goc)});let gt=pf(),at=new oh(M),xt=new I,pt=new I,rt=g=>{let b=new vn;g(b);let R=new ye(b.hinh(),Ee),O=new Rn;return R.receiveShadow=!0,O.add(R),M.add(O),O},st=rt(g=>$m(g));st.scale.setScalar(1.15);let Tt=["#ff9f6b","#5bc0c9"].map((g,b)=>rt(O=>{O.cau(1,"#fffaf0",0,-.02,0,{sx:.42,sy:.07,sz:1.75,seg:22}),O.cau(1,g,0,0,0,{sx:.3,sy:.07,sz:1.5,seg:20})})),z=rt(g=>{for(let b=0;b<8;b++)g.xuyen(.46,.15,b%2?"#ffffff":"#ff7fb0",0,0,0,{rx:on/2,cung:on/4+.01,rz:b*on/4,seg:8,seg2:10,b:.4})});z.visible=!1;let ct=()=>Tt.forEach((g,b)=>{let R=5.6+b*1.1,O=W(R)-1.6;g.position.set(R,B.cao(R,O)+.1,O),g.rotation.set(0,.2-b*.25,0)});ct();let it=(()=>{let g=[];for(let b=0;b<=26;b++){let R=B.P[Math.round((.25+b/26)*B.P.length)%B.P.length],O=Math.hypot(R[0],R[1]),tt=(O+8.5)/O;g.push(new I(R[0]*tt,0,R[1]*tt))}return new Yr(g,!1,"centripetal")})(),At=new I(nt.x+2.7,0,nt.z1-2.2),yt=g=>{let b=Fi(g,0,1),R=Fi(Math.min(b/.06,(1-b)/.06),0,1),O=R*R*(3-2*R),tt=it.getPointAt(b),j=it.getTangentAt(b);st.position.lerpVectors(At,tt,O);let lt=Math.atan2(j.x,j.z),ft=on*0,ht=(lt-ft+on*3)%(on*2)-on;st.rotation.y=ft+ht*O};yt(0);let wt=(g,b,R,O,tt)=>{let j=(g+tt/(on*2))*on*2;return{x:b[0]+Math.sin(j)*R,z:b[1]+2.2+O-Math.cos(j)*O,h:Math.atan2(Math.cos(j)*R,Math.sin(j)*O)}},Yt=wm(M,B),le=Am(M),mt=null,$t=null,oe=document.createElement("div");oe.className="stage-time v3",t.appendChild(oe);let Pt=()=>{let g=new Date;return g.getHours()+g.getMinutes()/60},Ie=new I(1e9,0,0),We=0,ui=(g,b,R)=>{if(g=Math.round(g/3)*3,b=Math.round(b/3)*3,Math.abs(R-We)<We*.22&&Math.hypot(g-Ie.x,b-Ie.z)<1)return!1;We=R,Ie.set(g,0,b),v.target.position.set(g,0,b),v.position.copy(v.target.position).addScaledVector($t.sangTu,90);let O=v.shadow.camera;return O.left=O.bottom=-R,O.right=O.top=R,O.near=1,O.far=190,O.updateProjectionMatrix(),v.target.updateMatrixWorld(),x.shadowMap.needsUpdate=!0,!0};function as(g){let b=$t=Rm(g),R=Yt.u,O=le.u;R.uNong.value.copy(b.nong),R.uSau.value.copy(b.sau),R.uChan.value.copy(b.chan),R.uTroi.value.copy(b.tren).lerp(b.chan,.5),R.uNang.value.copy(b.mauNang).lerp(new Lt("#9fc4ff"),b.dem),b.sangTu=b.nang>.05?b.huong:new I(-.35,.85,.55).normalize(),R.uHuong.value.copy(b.dem>.6?b.trang:b.matTroi),R.uChoi.value=1-b.dem*.72,O.uTren.value.copy(b.tren),O.uChan.value.copy(b.chan),O.uNang.value.copy(b.mauNang),O.uHuong.value.copy(b.matTroi),O.uTrang.value.copy(b.trang),O.uCoNang.value=b.coNang,O.uCoTrang.value=b.coTrang,an.uDem.value=b.dem,v.color.copy(b.nang>.05?b.mauNang:new Lt("#a9bcff")),v.intensity=Math.max(b.nang,.85*b.dem),T.intensity=b.diu*(1.15-b.dem*.3),T.color.copy(b.tren).lerp(new Lt("#ffffff"),.62),T.groundColor.set(b.dem>.5?"#46507e":"#ecd6b0"),M.environmentIntensity=.36*(1-b.dem*.5),an.uVien.value.copy(b.chan).lerp(new Lt("#ffffff"),.4),an.uVienDo.value=.3+b.dem*.4,x.toneMappingExposure=b.phoi*.96,le.vl.color.copy(new Lt("#ffffff").lerp(b.chan,.35+b.dem*.3)).multiplyScalar(1-b.dem*.5),V.color.setScalar(1.05+b.dem*.35),We=0,x.shadowMap.needsUpdate=!0;let tt=Math.floor(g)%24,j=Math.floor((g-Math.floor(g))*60),lt=ft=>(ft<10?"0":"")+ft;oe.innerHTML='<span class="st-ico">'+(b.dem>.5?"\u263E":"\u2600")+"</span>"+lt(tt)+":"+lt(j)+" \xB7 "+b.ten+(mt!=null?" (xem th\u1EED)":"")}let Mn=0,Ls=0,lr=0,os=!0,fi=0,zi=0,hr=0;function Ns(){let g=t.clientWidth,b=t.clientHeight;if(!g||!b)return;let R=Math.max(.45,Math.min(window.devicePixelRatio||1,gM[f],Math.sqrt((d.mem?56e4:mM[f])*p/(g*b))));os=!1,!(g===Mn&&b===Ls&&Math.abs(R-lr)<.01)&&(Mn=g,Ls=b,lr=R,x.setDrawingBufferSize(g,b,R),w.aspect=g/b,w.updateProjectionMatrix(),Io.u.uH.value=b*R/2)}let ki=12,ca=g=>{if(d.mem&&g>150){if(p<=.3)return!1;p=Math.max(.3,p*.55)}else{if(d.mem&&p<.8)return ki<=5?!1:(ki*=.75,!0);if(g>100&&(f>0||p>.5))f>0?(f--,p=Math.min(p,.7)):p=.5;else if(p>.5)p*=.78;else if(f>0)f--,p=.9;else return!1}return os=!0,fi=0,bf({m:f,tl:p,roi:y}),!0},Io=(()=>{let g=de.map(([b,R])=>[b,Ft(b,R)+1.04,R,"#ffb860",2.3]);return g.push([Ot[0],Ct,Ot[1],"#ffe0a0",9]),L.forEach(b=>{if(b.tron){for(let O of[-1,1])g.push([b.cx+O*2.7,Bi+3.2,b.cz-2.4,"#ffc860",2.6]);return}if(b.khu)return;let R=Math.max(2,Math.round(b.w/2.6));for(let O=0;O<R;O++)g.push([b.cx-b.w/2+(O+.5)/R*b.w,Bi+2.42,b.cz-b.d/2+1.1,"#ffcf90",2.1])}),g.push([N.vuon.cx-2.6,2.2,N.vuon.cz-.2,"#ffcf90",3.4]),Pm(M,g,or())})(),xe=new $l(w,S);xe.enableDamping=!0,xe.dampingFactor=.09,xe.maxPolarAngle=1.36,xe.minPolarAngle=.25,xe.minDistance=4,xe.maxDistance=190,xe.screenSpacePanning=!1,xe.zoomToCursor=!0,xe.rotateSpeed=.6;let ze=null,Hi=!1,Oe="",bn="",ur=()=>{},Do=()=>{let g=w.aspect||1.5,b=Math.tan(w.fov*on/360),R=Math.min(...L.map(ft=>ft.cz-(ft.d||0)/2)),O=P.zn+8.5,tt=.84,j=(R+O)/2,lt=Math.max((P.a+2.2)/(b*g),((O-R)/2*Math.sin(tt)+3.4)/b)+(O-R)*.5*Math.cos(tt);return{p:new I(0,Math.sin(tt)*lt,j+Math.cos(tt)*lt),q:new I(0,0,j+1.2)}},cs=(g,b,R,O)=>{if(o){w.position.copy(g),xe.target.copy(b),xe.update(),O&&O();return}ze={p0:w.position.clone(),q0:xe.target.clone(),p:g,q:b,t:0,d:R||1.25,xong:O}},C=(g,b,R,O,tt)=>{let j=w.aspect,lt=Math.tan(w.fov*on/360),ft=tt||.62,ht=Math.max(g*.62/(lt*j),(b*.5*Math.sin(ft)+1.9)/lt)+b*.3;return{p:new I(R,1+Math.sin(ft)*ht,O+Math.cos(ft)*ht),q:new I(R,.9,O)}};function H(g){let b=w.position;Object.values(E).forEach(R=>{let O=me.includes(R.id)||De===R.id,tt=Math.hypot(b.x-R.x,b.y-R.y-1,b.z-R.z)*(R.ct===D?.88:1)*(R.ct>=ne?.9:1);R.muonCt=O||tt<9.5?D:tt<24||R.id==="tam"||g&&R.phong===g&&tt<40?ne:jt})}function et(g,b){if(Oe)return;bn=g||"",H(bn);let R;if(!g)R=Do();else if(g==="beach")R=C(26,14,2,ot-1,.55);else if(g==="fish")R=C(11,9,X.x,X.z1-2,.5);else{let O=N[g];if(!O)return;R=C(O.w+1.4,O.d+1.2,O.cx,O.cz,.66)}cs(R.p,R.q),b||ur(bn)}let Z=()=>{let g=document.getElementById("btn-rotate");g&&g.setAttribute("aria-pressed",String(Hi))},J=(g,b)=>{let R=document.getElementById(g);R&&R.addEventListener("click",()=>{m||b()})};J("btn-reset-cam",()=>et("")),J("btn-rotate",()=>{Hi=!Hi,Z()});let vt=!1;try{vt=localStorage.getItem("vp-names")==="0"}catch{}let zt=()=>{t.classList.toggle("names-off",vt);let g=document.getElementById("btn-names");if(g){g.setAttribute("aria-pressed",String(vt));let b=g.querySelector(".nm-label");b&&(b.textContent=vt?"Hi\u1EC7n t\xEAn":"\u1EA8n t\xEAn")}};zt(),J("btn-names",()=>{vt=!vt;try{localStorage.setItem("vp-names",vt?"0":"1")}catch{}zt()}),e.innerHTML="",e.classList.remove("has-focus");let _t={},Rt={},Vt=(g,b)=>{let R=document.createElement("div");return R.className=g,R.innerHTML=b||"",e.appendChild(R),R},ae=g=>String(g).replace(/[&<>"]/g,b=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[b]),Te={ceo:i.tenCeo||"Gi\xE1m \u0111\u1ED1c",hop:"Ph\xF2ng h\u1ECDp",bep:"B\u1EBFp \u0103n",bida:"Bida","sinh-hoat":"Sinh ho\u1EA1t",vuon:"V\u01B0\u1EDDn th\u01B0 gi\xE3n"};L.forEach(g=>{let b=s.find(O=>O.id===g.id),R=Vt("v3-phong"+(b||g.id==="ceo"||g.id==="hop"?"":" la-khu"),"<i></i><b>"+ae(b?String(b.short||b.name).replace(/^Phòng\s+/i,""):Te[g.id]||g.id)+"</b>"+(b&&U[g.id]?"<span>"+U[g.id]+"</span>":""));R.style.setProperty("--rc",g.mau),R.addEventListener("click",()=>et(g.id)),_t[g.id]={e:R,x:g.id==="vuon"?g.cx-2.6:g.cx,y:Kt[g.id]-(g.khu?.4:0),z:g.id==="vuon"?g.cz-.6:g.khu?g.cz-g.d/2:g.cz-(g.tron?2.4:g.d/2-.4),khu:!!g.khu||g.id==="bep"}});let kt=(g,b,R,O)=>{let tt=Vt("v3-ten"+(O||""),"<i></i><b>"+ae(b)+"</b><em></em>"),j=Vt("v3-noi","");tt.style.setProperty("--rc",R),j.style.setProperty("--rc",R),j.hidden=!0,tt.addEventListener("click",()=>Ef(g.id)),Rt[g.id]={n:g,e:tt,b:j,em:tt.querySelector("em"),het:0,luc:0,w:0}};n.forEach(g=>kt(E[g.id],c(g),E[g.id].mau));let fe="",De="",me=[],ce="",Je=0,Dt=(g,b)=>{g.__v!==b&&(g.__v=b,g.style.visibility=b)},dn=(g,b,R)=>{b=Math.round(b*2)/2,R=Math.round(R*2)/2,(g.__x!==b||g.__y!==R)&&(g.__x=b,g.__y=R,g.style.transform="translate("+b+"px,"+R+"px)")},we=[],Ei=(g,b,R,O)=>we.some(tt=>g<tt[2]&&R>tt[0]&&b<tt[3]&&O>tt[1]),en=(g,b,R)=>(xt.set(g,b,R).project(w),xt.z<1&&Math.abs(xt.x)<1.08&&Math.abs(xt.y)<1.08?[(xt.x*.5+.5)*Mn,(-xt.y*.5+.5)*Ls]:null),Us=(g,b,R,O,tt)=>{g.w||(g.w=b.offsetWidth,g.h=b.offsetHeight);let j=R[0]-g.w/2,lt=R[1]-g.h;if(O){let ft=0;for(;Ei(j,lt,j+g.w,lt+g.h)&&ft++<(tt||0);)lt-=g.h*.55;if(ft>(tt||0)||Ei(j,lt,j+g.w,lt+g.h))return Dt(b,"hidden"),!1}return we.push([j-3,lt-2,j+g.w+3,lt+g.h+2]),Dt(b,"visible"),dn(b,j,lt),!0};function Ti(g){we.length=0;let b=w.position.distanceTo(xe.target),R=b<46,O=Oe,tt=Object.values(Rt),j=tt.filter(ht=>!ht.b.hidden).sort((ht,Q)=>Q.luc-ht.luc),lt=new Set(j.slice(0,O?1:R?6:3));tt.forEach(ht=>{ht.het&&g>ht.het&&(ht.b.hidden=!0,ht.het=0)}),O?Object.values(_t).forEach(ht=>Dt(ht.e,"hidden")):Object.keys(_t).forEach(ht=>{let Q=_t[ht];if(bn&&!(bn===ht)&&R){Dt(Q.e,"hidden");return}if(Q.khu&&!R&&Mn<760){Dt(Q.e,"hidden");return}let be=en(Q.x,Q.y,Q.z);if(!be){Dt(Q.e,"hidden");return}Us(Q,Q.e,be,!0,2)});let ft=ht=>ht.n.id===ce?9:ht.n.id===fe?8:lt.has(ht)&&!ht.b.hidden?7:ht.n.tt!=="idle"?5:ht.n.id==="tam"||ht.n.id==="chu"?4:1;tt.sort((ht,Q)=>ft(Q)-ft(ht)).forEach(ht=>{let Q=ht.n,ee=!1;if(O==="hop"?ee=me.includes(Q.id)||Q.id==="chu":O==="gap"?ee=Q.id===De:ee=Q.id===fe||Q.tt!=="idle"||Q.id==="tam"||Q.id==="chu"||R&&(bn?Q.phong===bn:b<30),!ee||vt&&!O){Dt(ht.e,"hidden"),Dt(ht.b,"hidden");return}Q.dinhDau(pt);let be=en(pt.x,pt.y+(Q.id==="chu"?.82:.98),pt.z);if(!be){Dt(ht.e,"hidden"),Dt(ht.b,"hidden");return}let Ye=Us(ht,ht.e,be,!O||!0,O||Q.id===fe?6:3);if(lt.has(ht)&&!ht.b.hidden&&!O){ht.bw||(ht.bw=ht.b.offsetWidth,ht.bh=ht.b.offsetHeight);let Ze=ht.bw,Wn=ht.bh,Bn=Fi(be[0]-Ze/2,8,Mn-Ze-8),Sn=Math.max(6,be[1]-ht.h-Wn-9);Dt(ht.b,"visible"),dn(ht.b,Bn,Sn),we.push([Bn,Sn,Bn+Ze,Sn+Wn])}else Dt(ht.b,"hidden")})}let Dn=(g,b,R)=>{let O=Rt[g];if(O){if(!b){O.b.hidden=!0;return}O.b.textContent=b,O.b.hidden=!1,O.bw=0,O.luc=performance.now(),O.het=R?O.luc+R:0}},Wt=new ch({scene:M,D:G,luoi:K,caoDat:Ft,thuyen:st,sup:Tt,supNghi:ct,phao:z,datThuyen:yt,vongNuoc:wt,itDong:o,nu:i.nu,STORIES:a,noi:(g,b,R)=>Dn(g,b,R),bao:g=>{if(window.__boss=window.__boss||{},window.__boss.now=g,typeof window.__bossChanged=="function")try{window.__bossChanged()}catch{}}});window.__boss={now:Wt.now,trip:g=>Wt.di(g),jump:g=>Wt.nhay(g)},Wt.sep.goc.scale.setScalar(1.1),Wt.ky.goc.scale.setScalar(1.02),Wt.sep.mau="#e0a92e",Wt.sep.tt=Wt.ky.tt="idle",kt(Wt.sep,r.short,"#e0a92e"," la-chu"),kt(Wt.ky,"Em Th\u01B0 K\xFD","#ff7fb0"," la-chu"),Wt.now&&(Dn("chu",""),Dn("thu-ky",""));let nn={dang:"la-dang",xong:"la-xong",duyet:"la-duyet"},Un={};function Ve(g,b,R){let O=g==="chu"?Wt.sep:E[g];if(!O)return;O.tt=b||"idle",Un[g]=O.tt;let tt=Rt[g];Object.values(nn).forEach(lt=>tt.e.classList.remove(lt)),nn[b]&&tt.e.classList.add(nn[b]),R?Dn(g,R,b==="dang"?9e3:12e3):Dn(g,""),O.ve&&!O.viecDi&&!me.includes(g)&&De!==g&&(O.tu=O.ve.tu==="dung"?"dung":O.tt==="dang"?"go":"nghi");let j=O.phong;if(j&&_t[j]){let lt=n.filter(ft=>ft.room===j).map(ft=>Un[ft.id]);_t[j].e.classList.toggle("la-dang",lt.includes("dang")),_t[j].e.classList.toggle("la-duyet",!lt.includes("dang")&&lt.includes("duyet")),_t[j].ban=lt.includes("dang")}}let ke=new ys(new qs(.44,.58,30).rotateX(-on/2),new Tn({transparent:!0,depthWrite:!1,toneMapped:!1,opacity:.95}),64);ke.frustumCulled=!1,ke.renderOrder=3,M.add(ke);let On=new qt,Lo=new Lt,ls=new ys(new oi(1.5,1.5).rotateX(-on/2),new Tn({map:or(),color:"#1a1f3d",transparent:!0,depthWrite:!1,toneMapped:!1,opacity:.62}),n.length+2);ls.frustumCulled=!1,ls.renderOrder=3,M.add(ls);let lh=()=>Fi(w.position.distanceTo(xe.target)/48,.7,2),hh=(g,b)=>{let R=g==="chu"?Wt.sep:g==="thu-ky"?Wt.ky:E[g];return R?(R.dinhDau(b),b.y+=.5,R):null},uh=g=>{ue[g]&&(ue[g].sang=1),Et[g]!=null&&(Pe[Et[g]]=Math.max(Pe[Et[g]],1.2))};function Sf(g,b,R,O){let tt=new I,j=new I,lt=hh(g,tt),ft=hh(b,j);if(!lt||!ft||!di)return new Promise(Q=>setTimeout(Q,60));O&&O.im||(g==="tam"&&b!=="chu"?No(b,"nhan"):b==="tam"&&g!=="chu"&&No(g,"nop")),uh(lt.phong);let ht=R||ft.mau||"#ffc24a";return new Promise(Q=>{let ee=!1,be=()=>{ee||(ee=!0,Q())};at.tia(tt,j,ht,{to:lh(),toi:()=>{uh(ft.phong),at.no(ft.x,ft.y,ft.z,ht,ft.phong&&N[ft.phong]?3.4:2.6),(ft.gatDau==null||ft.gatDau<=0)&&(ft.gatDau=1),be()}}),setTimeout(be,2600)})}let Fn=[],la=E.tam;function No(g,b){let R=E[g];if(!R||g==="tam"||R.viecDi||Fn.length>=5||Oe||o||me.includes(g))return;let O=Fn.length,tt=(O-2)*.52,j=Math.sin(tt)*3.15,lt=.3+Math.cos(tt)*2.75;R.viecDi={k:b,buoc:0,x:j,z:lt,t:0},Fn.push(R),R.camDo(b==="nop"?["hoSo"]:[]),R.duong=K.tim(R.x,R.z,j,lt),R.toc=5.2,R.cho=.2,R.tu="di"}function t0(g){for(let b=Fn.length-1;b>=0;b--){let R=Fn[b],O=R.viecDi;O.buoc===0?R.buocDi(g,Ft)||(O.buoc=1,O.t=0,R.tu="nhan",O.k==="nop"&&at.no(la.x,la.y,la.z,R.mau,2.4)):O.buoc===1?(O.t+=g,R.xoayVe(Math.atan2(la.x-R.x,la.z-R.z),g),O.t>1.6&&(O.buoc=2,R.camDo(O.k==="nhan"?["hoSo"]:[]),R.duong=K.tim(R.x,R.z,R.ve.x,R.ve.z),R.tu="di")):R.buocDi(g,Ft)||(fr(R),Fn.splice(b,1))}}let fr=g=>{let b=g.ve;g.viecDi=null,g.duong=[],g.nhin=null,g.moMuon=0,g.camDo(g.id==="tam"?["bang"]:[]),g.dat(b.x,Ft(b.x,b.z),b.z,b.h),g.tu=b.tu==="dung"?"dung":g.tt==="dang"?"go":"nghi"};window.__staffVisit=No,window.__staffReset=()=>{Fn.splice(0).forEach(fr)},window.__staffSys={visit:No,count:()=>Fn.length},window.__staffNhin=g=>E[g]&&E[g].viecDi;let e0=g=>Object.keys(E).forEach(b=>{let R=Rt[b],O=g[b]?String(g[b]):"";R.em.textContent!==O&&(R.em.textContent=O,R.w=0)});function Ef(g){if(g==="thu-ky"){window.__secTalk&&window.__secTalk();return}i.chon&&i.chon(g)}let Tf=(g,b)=>{let R=g.goc.rotation.y||0,O=g.tu==="dung"||g.tu==="noi",tt=O?4.7:4.9,j=g.y+(O?1.32:1.06),lt=O?.2:.42,ft=new I(g.x+Math.sin(R+.16)*tt*Math.cos(lt),j+.25+Math.sin(lt)*tt,g.z+Math.cos(R+.16)*tt*Math.cos(lt)),ht=new I(g.x,j,g.z),Q=new I(Math.cos(R),0,-Math.sin(R)).multiplyScalar(b??(Mn>760?1.05:0));return ft.add(Q),ht.add(Q),{p:ft,q:ht}};function n0(g){if(Oe==="hop")return;let b=E[g];if(!b)return;De&&De!==g&&fh(!0),b.viecDi&&(Fn.splice(Fn.indexOf(b),1),fr(b)),De=g,Oe="gap",b.tu=b.ve.tu==="dung"?"noi":"hop",H(bn),t.classList.add("dang-gap");let R=Tf(b);cs(R.p,R.q,1.3),b.gatDau=1.2,Mn&&at.no(b.x,b.y,b.z,b.mau,1.7)}function fh(g){let b=E[De];De="",Oe="",ce="",t.classList.remove("dang-gap"),b&&fr(b),g||yh(0),g||et(b&&b.phong!=="dieu-hanh"?b.phong:"",!0)}let Uo=xf(N.hop),hs=[N.hop.cx-1.2,N.hop.cz+N.hop.d/2+.9],Oo=document.createElement("canvas");Oo.width=1152,Oo.height=416;let Fo=new Ci(Oo);if(Fo.colorSpace=mn,Fo.anisotropy=4,Ue){let g=Ue.man,b=new ye(new oi(g.w,g.h),new Tn({map:Fo,toneMapped:!1}));b.position.set(g.x,g.y,g.z),M.add(b)}function ha(g){let b=Oo.getContext("2d"),R=1152,O=416,tt=b.createLinearGradient(0,0,R,O);tt.addColorStop(0,"#2a1c6b"),tt.addColorStop(1,"#5a34c9"),b.fillStyle=tt,b.fillRect(0,0,R,O),b.globalAlpha=.16,b.fillStyle="#fff";for(let[ft,ht,Q]of[[1040,60,170],[90,400,130]])b.beginPath(),b.arc(ft,ht,Q,0,7),b.fill();b.globalAlpha=1;let j='"Be Vietnam Pro",system-ui,sans-serif',lt=(ft,ht)=>{for(ft=String(ft);ft.length>4&&b.measureText(ft).width>ht;)ft=ft.slice(0,-2)+"\u2026";return ft};b.fillStyle="#ffb14a",b.font="700 30px "+j,b.fillText(g?g.tren||"\u0110ANG H\u1ECCP":"PH\xD2NG H\u1ECCP",56,74),b.fillStyle="#fff",b.font="800 58px "+j,b.fillText(lt(g&&g.tieuDe||(g?"Trao \u0111\u1ED5i c\xF9ng \u0111\u1ED9i":"S\u1EB5n s\xE0ng cho cu\u1ED9c h\u1ECDp m\u1EDBi"),1040),56,146),b.font="500 34px "+j,(g?(g.dong||[]).slice(-4):["B\u1EA5m v\xE0o m\u1ED9t b\u1EA1n \u0111\u1EC3 n\xF3i chuy\u1EC7n","ho\u1EB7c b\u1EA5m n\xFAt Ph\xF2ng h\u1ECDp \u0111\u1EC3 g\u1ECDi c\u1EA3 \u0111\u1ED9i"]).forEach((ft,ht)=>{b.fillStyle="#ffb14a",b.beginPath(),b.arc(68,206+ht*54,9,0,7),b.fill(),b.fillStyle="rgba(255,255,255,.94)",b.fillText(lt(ft,990),96,218+ht*54)}),Fo.needsUpdate=!0}ha();let wf=()=>{let g=N.hop,b=Mn<760,R=Math.max(0,me.length-3)*.85;return{p:new I(g.cx+.15,5.1+R*.42,g.cz+(b?11.6:8.9)+R),q:new I(g.cx+(b?0:.2),1.12,g.cz-.1)}};function Af(g,b){let R=E[g];if(!R||me.includes(g))return!1;let O=me.map(lt=>E[lt].soGhe),tt=g==="tam"?1:2;if(g!=="tam")for(;O.includes(tt);)tt++;if(tt>=Uo.length)return!1;R.viecDi&&Fn.includes(R)&&(Fn.splice(Fn.indexOf(R),1),R.viecDi=null);let j=Uo[tt];if(R.soGhe=tt,me.push(g),R.camDo([]),Dn(g,""),b||o)R.dat(j.x,Bi,j.z,j.h),R.tu="hop",R.duong=[],R.toi=!0;else{hh(g,pt);let lt=pt.clone(),ft=new I(hs[0],1.4,hs[1]);at.tia(lt,ft,R.mau,{to:lh(),lau:.8,cao:.7}),at.no(hs[0],.05,hs[1],R.mau,1.6),R.dat(hs[0]+(Math.random()-.5),Ft(hs[0],hs[1]),hs[1]+.4,on),R.duong=K.tim(R.x,R.z,j.x,j.z),R.toc=3.6,R.tu="di",R.toi=!1}return H("hop"),!0}function i0(g,b){De&&fh(!0),window.__staffReset(),Oe="hop",bn="hop",t.classList.add("dang-hop"),Wt.hop(Uo[0]),(g||["tam"]).forEach((O,tt)=>Af(O,b&&b.nhanh));let R=wf();cs(R.p,R.q,1.5),ha(b&&b.bang||{tieuDe:"Trao \u0111\u1ED5i c\xF9ng \u0111\u1ED9i"})}function s0(g){let b=me.indexOf(g);if(b<0)return;me.splice(b,1);let R=E[g];if(o){fr(R);return}R.viecDi={buoc:2},R.moMuon=0,R.tu="di",R.toc=5,R.duong=K.tim(R.x,R.z,R.ve.x,R.ve.z),Fn.push(R),H("hop")}function r0(){Oe==="hop"&&(me.slice().forEach(g=>{me.splice(me.indexOf(g),1),fr(E[g])}),Oe="",ce="",t.classList.remove("dang-hop"),ha(),yh(0),Wt.thoiHop(),et(""),ur(""))}function a0(g,b){let R=ce!==(g||"");ce=g||"",Je=b||0,R&&Object.values(Rt).forEach(O=>O.e.classList.toggle("la-noi",O.n.id===ce))}let us=new ye(new oi(2.1,2.1).rotateX(-on/2),new Tn({map:or(),transparent:!0,depthWrite:!1,blending:jn,toneMapped:!1}));us.renderOrder=4,us.visible=!1,M.add(us);let dr=new Gs(new xs({map:or(),transparent:!0,depthWrite:!1,blending:jn,opacity:0}));dr.scale.setScalar(2.3),M.add(dr);let pr=null,Rf=g=>{let b=S.getBoundingClientRect(),R=g.clientX-b.left,O=g.clientY-b.top,tt=null,j=1e9;return Object.values(Rt).forEach(({n:lt})=>{lt.dinhDau(pt);let ft=en(pt.x,pt.y+.1,pt.z);if(!ft)return;let ht=en(pt.x,pt.y-.9,pt.z);if(!ht)return;let Q=Math.max(9,Math.abs(ht[1]-ft[1])),ee=R-(ft[0]+ht[0])/2,be=O-(ft[1]*.62+ht[1]*.38),Ye=Math.hypot(ee/.62,be/.95);Ye<Math.max(11,Q)&&Ye<j&&(j=Ye,tt={id:lt.id,cao:Q})}),{g:tt,mx:R,my:O}},o0=g=>{let b=S.getBoundingClientRect(),R=new Ks;return R.setFromCamera(new dt((g.clientX-b.left)/b.width*2-1,-(g.clientY-b.top)/b.height*2+1),w),R.ray.intersectPlane(new En(new I(0,1,0),-.6),xt.clone())};S.addEventListener("pointerdown",g=>{pr=g.button===0?[g.clientX,g.clientY]:null,ze&&!Oe&&(ze=null),Hi=!1,Z()});let Cf=0;S.addEventListener("pointermove",g=>{let b=performance.now();if(b-Cf<45||g.buttons)return;Cf=b;let{g:R}=Rf(g),O=R?R.id:"";O!==fe&&(fe=O,S.style.cursor=O?"pointer":"")}),S.addEventListener("pointerleave",()=>fe=""),S.addEventListener("pointerup",g=>{if(!pr||Math.hypot(g.clientX-pr[0],g.clientY-pr[1])>6){pr=null;return}pr=null;let{g:b}=Rf(g);if(Oe==="hop"){b&&i.chonHop&&i.chonHop(b.id);return}let R=o0(g),O=R&&k(R.x,R.z,.3);if(b&&(b.cao>17||b.id==="tam"||!O||O.id===bn||O.khu)){Ef(b.id);return}Oe||O&&O.id!==bn&&et(O.id)}),S.addEventListener("wheel",()=>{ze&&!Oe&&(ze=null),hr=performance.now()+900},{passive:!0}),S.addEventListener("pointermove",g=>{g.buttons&&(hr=performance.now()+900)},{passive:!0});let c0=g=>{for(;g&&g!==t;g=g.parentElement){let b=getComputedStyle(g);if(/auto|scroll/.test(b.overflowY)&&g.scrollHeight>g.clientHeight+2||/auto|scroll/.test(b.overflowX)&&g.scrollWidth>g.clientWidth+2)return!0}return!1},Pf=(g,b,R,O,tt)=>S.dispatchEvent(new WheelEvent("wheel",{deltaY:b,deltaMode:g.deltaMode||0,clientX:R,clientY:O,ctrlKey:!!tt,bubbles:!1,cancelable:!0})),If=g=>{if(!(m||!S.offsetParent)){if(g.target===S){g.ctrlKey&&g.preventDefault();return}!g.ctrlKey&&c0(g.target)||Oe&&!g.ctrlKey||(g.preventDefault(),Oe||Pf(g,g.deltaY,g.clientX,g.clientY,g.ctrlKey))}},dh=1,l0=g=>{if(!(m||!S.offsetParent)){if(g.preventDefault(),g.type==="gesturestart")dh=g.scale||1;else if(g.type==="gesturechange"&&!Oe){let b=(g.scale||1)/dh;Math.abs(b-1)>.004&&(dh=g.scale,Pf(g,-Math.log(b)/.0513*100,g.clientX,g.clientY))}}};t.addEventListener("wheel",If,{passive:!1}),["gesturestart","gesturechange","gestureend"].forEach(g=>t.addEventListener(g,l0,{passive:!1}));let di=!1,ph=0,Bo=0,mr=0,ii=0,zo=0,Gi=[],Df=0,mh=0,ko=0,Ho=0,gh=!0,_h=new I,Go=[new I,new I],Lf=new Ri,h0=new qt,Nf=new Zn(new I,1.5);function Uf(g){if(!di)return;ph=requestAnimationFrame(Uf);let b=Bo?g-Bo:16;if(Bo=g,f0(b,g),!di)return;let R=g<hr||ze||Hi||g-zi<260||at.ds.some(j=>!j.nhe)||Oe&&f>1,O=d.mem?1e3/(R?ki*1.5:ki):1e3/(R?60:f?30:24);if(mr&&g-mr<O-3.2)return;let tt=Math.min(.06,mr?(g-mr)/1e3:.016);mr=g,os&&g-fi>150&&(fi=g,Ns(),Ho=Math.max(Ho,g+300)),ii+=tt,zo++,Bf(tt,g)}let Of=0,xh=0,Ff="vp-3d-cham",u0=(()=>{try{return!!localStorage.getItem(Ff)}catch{return!0}})();function f0(g,b){if(i.muc!=null)return;let R=g>5e3||g>600&&Of<200;if(Of=g,R||b<Ho){Gi.length=0;return}if(Gi.push(g),Gi.length<48&&(Gi.length<5||Gi.reduce((j,lt)=>j+lt,0)<2400))return;let O=Math.max(4,Math.round(Gi.length*.92)),tt=Gi.sort((j,lt)=>j-lt).slice(0,O).reduce((j,lt)=>j+lt,0)/O;if(Gi=[],tt>(d.mem?45:22.5)){if(mh=0,b-Df>700){if(Df=b,ko&&(ko=9),ca(tt)||tt<250||u0||Oe)xh=0;else if(++xh>1){try{localStorage.setItem(Ff,"1")}catch{}Wo("cham")}}}else xh=0,tt<18&&p<1&&ko<2&&!y&&++mh>28&&(mh=0,ko++,p=Math.min(1,p/.78),os=!0,bf({m:f,tl:p,roi:y}))}let gr=0,Vi=0,yh=g=>{gr=Math.max(0,g||0)},d0=g=>{Math.abs(gr-Vi)<.5&&Vi===gr&&!Vi||(Vi=Math.abs(gr-Vi)<.5?gr:Vi+(gr-Vi)*Math.min(1,g*5),Vi?w.setViewOffset(Mn,Ls,Vi/2,0,Mn,Ls):w.clearViewOffset())};function Bf(g,b){if(d0(g),ze){ze.t=Math.min(1,ze.t+g/ze.d);let Q=ze.t<.5?4*ze.t**3:1-Math.pow(-2*ze.t+2,3)/2;w.position.lerpVectors(ze.p0,ze.p,Q),xe.target.lerpVectors(ze.q0,ze.q,Q);let ee=Math.min(9,ze.p0.distanceTo(ze.p)*.1)*Math.sin(Q*on);if(w.position.y+=ee,w.lookAt(xe.target),ze.t>=1){let be=ze.xong;ze=null,xe.update(),be&&be()}}else if(Oe){xe.enabled=!1;let Q=Oe==="hop"?wf():Tf(E[De]);if(Oe==="hop"&&ce&&E[ce]){let be=E[ce];_h.set(be.x,1.2,be.z),Q.q.lerp(_h,.22),Q.p.lerp(_h,.1)}l&&(Q.p.x+=Math.sin(ii*.22)*.14,Q.p.y+=Math.sin(ii*.17)*.07);let ee=1-Math.exp(-g*2.6);w.position.lerp(Q.p,ee),xe.target.lerp(Q.q,ee),w.lookAt(xe.target)}else{if(xe.enabled=!0,Hi){let Ye=w.position.clone().sub(xe.target);Ye.applyAxisAngle(new I(0,1,0),g*.09),w.position.copy(xe.target).add(Ye)}xe.update();let Q=xe.target,ee=Fi(Q.x,-B.X,B.X),be=Fi(Q.z,B.Z0,B.Z1+6);if(ee!==Q.x||be!==Q.z||Q.y!==Fi(Q.y,0,3)){let Ye=Fi(Q.y,0,3);w.position.x+=ee-Q.x,w.position.z+=be-Q.z,w.position.y+=Ye-Q.y,Q.set(ee,Ye,be)}}let R=w.position.distanceTo(xe.target),O=Go[0].distanceTo(w.position)+Go[1].distanceTo(xe.target)>R*6e-4;O&&(zi=b,Go[0].copy(w.position),Go[1].copy(xe.target)),w.updateMatrixWorld(),Lf.setFromProjectionMatrix(h0.multiplyMatrices(w.projectionMatrix,w.matrixWorldInverse)),Yt.u.uT.value=le.u.uT.value=qe.u.uT.value=l?ii:0,le.ds.forEach(Q=>{Q.a+=Q.v*g*(l?1:0);let ee=on*1.06+Q.a%(on*.88);Q.l.position.set(Math.cos(ee)*Q.R*1.45,Q.y,Math.sin(ee)*Q.R*.8-22)});let tt={v:0},j=0,lt=0;Object.values(E).forEach(Q=>{Q.muonCt&&Q.muonCt!==Q.ct&&j<1&&b-zi>90&&(j++,Q.net(Q.muonCt));let ee=me.includes(Q.id);if(ee&&!Q.toi&&!Q.buocDi(g,Ft)){let Ze=Uo[Q.soGhe];Q.toi=!0,Q.dat(Ze.x,Bi,Ze.z,Ze.h),Q.tu="hop",Q.gatDau=1}if(Oe==="hop"&&ee){let Ze=ce==="chu"||!ce?Wt.sep:E[ce];Q.nhin=Ze&&Ze!==Q?{x:Ze.x,z:Ze.z}:{x:w.position.x,z:w.position.z}}else De===Q.id?Q.nhin={x:w.position.x,z:w.position.z}:Q.id===fe?Q.nhin={x:w.position.x,z:w.position.z}:Q.nhin=null;Q.moMuon=Q.id===ce?Je:0,Nf.center.set(Q.x,Q.y+.8,Q.z);let be=Lf.intersectsSphere(Nf),Ye=Q.viecDi||ee||be&&(R<60||(zo+Q.pha*10|0)%2===0);if(Oe==="gap"){let Ze=E[De];Q.goc.visible=Q===Ze||Q.goc.position.distanceTo(w.position)>Ze.goc.position.distanceTo(w.position)-.5}else Q.goc.visible=be;if(Q.goc.visible&&lt<ls.instanceMatrix.count&&ls.setMatrixAt(lt++,On.makeScale(1,1,1).setPosition(Q.x,Q.y+.022,Q.z)),Ye&&Q.capNhat(ii,g),Q.tt!=="idle"&&!Q.viecDi&&!ee&&tt.v<64){let Ze=Q.tt==="dang"?1+Math.sin(ii*5+Q.pha)*.12:1;On.makeScale(Ze*1.25,1,Ze*1.25).setPosition(Q.x,Q.y+.03,Q.z),ke.setMatrixAt(tt.v,On),ke.setColorAt(tt.v,Lo.set(Q.tt==="xong"?"#2fd17a":Q.tt==="duyet"?"#ffc233":Q.mau)),tt.v++}}),ke.count=tt.v,ke.instanceMatrix.needsUpdate=!0,ke.instanceColor&&(ke.instanceColor.needsUpdate=!0),[Wt.sep,Wt.ky].forEach(Q=>{!Q.cuoi_&&Q.y>-.2&&Q.tu!=="nam"&&ls.setMatrixAt(lt++,On.makeScale(1,1,1).setPosition(Q.x,Q.y+.022,Q.z))}),ls.count=lt,ls.instanceMatrix.needsUpdate=!0,t0(g),Wt.sep.nhin=Oe==="hop"&&ce&&E[ce]?E[ce]:null,Wt.ky.nhin=Wt.sep.nhin,Wt.sep.moMuon=ce==="chu"?Je:0,Wt.capNhat(ii,g),st.position.y=ni+.05+Math.sin(ii*1.1)*.05,st.rotation.z=Math.sin(ii*.9)*.025,st.rotation.x=Math.sin(ii*.7)*.015,at.capNhat(g,ii);let ft=E[ce];if(us.visible=!!ft,ft){us.position.set(ft.x,ft.y+.06,ft.z),us.material.color.set(ft.mau);let Q=.55+Je*.6;us.material.opacity=Q,us.scale.setScalar(1+Je*.25),ft.dinhDau(pt),dr.position.set(pt.x,pt.y+.3,pt.z-.5),dr.material.color.set(ft.mau)}dr.material.opacity+=((ft?.3+Je*.35:0)-dr.material.opacity)*.15;let ht=.78+an.uDem.value*.5;Object.keys(ue).forEach(Q=>{let ee=ue[Q],be=_t[Q]&&_t[Q].ban;ee.sang=Math.max(0,ee.sang-g*.7),ee.v.color.setScalar(ht+ee.sang*2.2+(be?.5+Math.sin(ii*3)*.3:0));let Ye=Et[Q];Ye!=null&&(Pe[Ye]+=((be?.75:0)-Pe[Ye])*Math.min(1,g*.9))}),(!We||b-zi>160)&&(R<40?ui(xe.target.x,xe.target.z,Fi(R*.85,9,34)):ui(0,(P.zn-P.b)/2,Math.max(B.X,(B.Z1-B.Z0)/2)+2)),x.info.reset(),x.render(M,w),zo%12===0&&b-zi>200&&H(bn),(O||zo%2||Oe)&&Ti(b||0)}let p0=()=>Object.keys(_t).filter(g=>_t[g].ban);_[0]=setInterval(()=>{if(!di||Oe==="hop"||o)return;let g=p0();if(!g.length)return;let b=N[g[Math.floor(Math.random()*g.length)]],R=gf,O=g.length>1&&Math.random()<.6?N[g.filter(j=>N[j]!==b)[Math.floor(Math.random()*(g.length-1))]]:N["dieu-hanh"];if(!O||!b||O===b)return;let tt=Math.random()<.5?[b,O]:[O,b];at.tia(new I(tt[0].cx,3.4,tt[0].cz),new I(tt[1].cx,3.4,tt[1].cz),tt[0].mau,{nhe:!0,to:lh(),toi:()=>uh(tt[1].id)})},2600);let ua=!1,vh=[],Vo=0;function fa(){if(!(di||!gh||ua||m)){if(clearTimeout(Mh),Ns(),!u.daMo&&Mn){u.daMo=!0;let g=Do();w.position.copy(g.p).multiplyScalar(o?1:1.24),xe.target.copy(g.q),o||cs(g.p,g.q,1.9)}di=!0,Bo=mr=0,Gi.length=0,Ho=performance.now()+1600,mt==null&&as(Pt()),ph=requestAnimationFrame(Uf)}}let Mh=0;function da(){di=!1,cancelAnimationFrame(ph),clearTimeout(Mh),Mh=setTimeout(()=>{!di&&!ua&&!m&&(Mn=0,x.setDrawingBufferSize(8,8,1))},2e4)}let zf=[],kf=()=>{document.hidden?da():i.dangXem()&&fa()};Ns(),as(Pt()),_[1]=setInterval(()=>{mt==null&&di&&as(Pt())},6e4);try{let g=new ResizeObserver(()=>{os=!0,!di&&!ua&&i.dangXem()&&!document.hidden&&fa()}),b=new IntersectionObserver(R=>{gh=R[0].isIntersecting,gh&&i.dangXem()&&!document.hidden?fa():Oe||da()});g.observe(t),b.observe(t),zf.push(g,b)}catch{}document.addEventListener("visibilitychange",kf),document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{Object.values(Rt).concat(Object.values(_t)).forEach(g=>g.w=0),ha()});let Wo=g=>{m||(Hf(),i.hong&&i.hong(g==="cham"?g:""))};S.addEventListener("webglcontextlost",g=>{if(g.preventDefault(),m)return;ua=!0,da();let b=Date.now();vh=vh.filter(R=>b-R<12e4).concat(b),y=!0,f>0&&f--,p=Math.min(p,.8),bf({m:f,tl:p,roi:y}),i.bao&&i.bao("M\xE1y v\u1EEBa thi\u1EBFu b\u1ED9 nh\u1EDB h\xECnh, em \u0111ang d\u1EF1ng l\u1EA1i nh\u1EB9 h\u01A1n\u2026"),clearTimeout(Vo),Vo=setTimeout(Wo,6e3)}),S.addEventListener("webglcontextrestored",()=>{if(!m){if(clearTimeout(Vo),vh.length>=3)return Wo();ua=!1;try{A(),Mn=0,We=0,Ns(),as(mt??Pt())}catch{return Wo()}i.bao&&i.bao(""),i.dangXem()&&!document.hidden&&fa()}});function Hf(){if(!m){da(),m=!0,u.ready=!1,_.forEach(clearInterval),clearTimeout(Vo),Wt.thoiKe(),zf.forEach(g=>g.disconnect()),document.removeEventListener("visibilitychange",kf),t.removeEventListener("wheel",If),xe.dispose(),M.traverse(g=>{g.geometry&&g.geometry.dispose(),g.skeleton&&g.skeleton.dispose();let b=g.material;b&&b!==gt&&(b.map&&b.map.dispose(),b.dispose())});try{x.dispose(),x.forceContextLoss()}catch{}S.remove(),oe.remove(),e.innerHTML="",t.classList.remove("dang-gap","dang-hop")}}let Gf=g=>{if(Oe)return;let b=g==="chu"?Wt.sep:g==="thu-ky"?Wt.ky:E[g];if(!b)return;b.dinhDau(pt);let R=pt.clone();R.y=Math.max(.4,R.y-.4),bn=g==="chu"?Wt.now?Wt.now.room:"ceo":b.phong||"",H(bn),cs(new I(R.x+1.2,R.y+5.4,R.z+9),R),ur(bn)};return Object.assign(u,{ready:!0,focusRoom:et,onRoom:g=>{ur=g||(()=>{})},setStatus:Ve,sendPacket:Sf,reset:()=>Object.keys(E).forEach(g=>Ve(g,"idle","")),syncCounts:e0,focus:Gf,fly:Gf,resume:fa,pause:da,dong:Hf,bubble:(g,b)=>Dn(g,b,b?7e3:0),setHour:g=>{mt=g??null,as(g??Pt())},gap:n0,thoiGap:fh,moHop:i0,leHop:yh,vaoGhe:Af,raHop:s0,thoiHop:r0,dangNoi:a0,bangHop:ha,che:()=>Oe,trongHop:()=>me.slice(),mauNguoi:g=>E[g]?E[g].mau:"",giao:(g,b,R)=>Sf(g,b,R,{im:!0})}),window.__setHour=u.setHour,window.__o3d={scene:M,renderer:x,cam:w,dk:xe,K:N,nguoi:E,vui:Wt,D:G,dao:B,luoi:K,muc:()=>f,tl:()=>p,net:()=>lr,haMuc:ca,ve:Bf,chay:()=>di,finishFly:()=>{if(ze){w.position.copy(ze.p),xe.target.copy(ze.q),xe.update();let g=ze.xong;ze=null,g&&g()}}},u}window.TISA_VP3D={build:yM,chanDung:Sm,ban:1};})();
