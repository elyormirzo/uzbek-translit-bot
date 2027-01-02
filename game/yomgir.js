// Yomg'ir: ho'l yer va ko'lmaklar, tomchilar, old oyna, soyabon
import * as T from './vendor/three.module.min.js'
import { Build, LEN } from './real.js'
export const hol = { value: 0 }, osmon = { value: new T.Color() }, vaqt = { value: 0 }
const cheg = { x: { value: 0 }, w: { value: 1.3 }, z0: { value: -7 }, z1: { value: 7 }, h: { value: 3.3 } } // transport ichiga yomg'ir kirmasin
// Yerga yotgan sirt ho'llansa to'qlashadi va yaltiraydi; kol - ko'lmak miqdori. Bo'lak 40 m da takrorlanadi, shovqin ham shunga mos
export function ivitish(m, kol = 1, dog = 0) { // dog: 1 - yamoq va moy dog'lari, 2 - qurigan o't va chang
  const eski = m.onBeforeCompile, uKol = { value: kol }
  m.onBeforeCompile = s => {
    eski(s); Object.assign(s.uniforms, { uHol: hol, uVaqt: vaqt, uKol, uOsmon: osmon })
    s.vertexShader = 'varying vec3 vYer;varying float vTek;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;vTek=smoothstep(.75,.95,normal.y);')
    s.fragmentShader = `varying vec3 vYer;varying float vTek;uniform float uHol,uVaqt,uKol;uniform vec3 uOsmon;
float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float hn(vec2 q,float n){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float a=mod(i.y,n),b=mod(i.y+1.,n);return mix(mix(hs(vec2(i.x,a)),hs(vec2(i.x+1.,a)),f.x),mix(hs(vec2(i.x,b)),hs(vec2(i.x+1.,b)),f.x),f.y);}
vec2 halqa(vec2 p){vec2 i=floor(p),o=vec2(0.);float t=uVaqt*1.3+hs(i)*7.,e=fract(t);vec2 c=vec2(.3)+.4*vec2(hs(i+floor(t)),hs(i+floor(t)*1.7+3.)),d=fract(p)-c;float l=length(d);return d/max(l,.001)*sin((l-e*.42)*46.)*smoothstep(.1,0.,abs(l-e*.42))*(1.-e)*(1.-e);}
` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
${dog ? `{float a=hn(vYer.xz*.4+vec2(3.,0.),16.),b=hn(vYer.xz*1.5,60.);${dog > 1 ? 'float d=smoothstep(.5,.78,a*.7+b*.3)*vTek;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.27,.175)*(.75+.5*b),d*.75);' : `diffuseColor.rgb*=mix(1.,.8+.3*a+.12*b,vTek*${dog.toFixed(1)});`}}` : ''}
float hoq=uHol*vTek,kolmak=0.;if(hoq>0.){float q=hn(vYer.xz*.4,${LEN * .4}.)*.62+hn(vYer.xz*.8+vec2(7.,0.),${LEN * .8}.)*.28+hn(vYer.xz*2.4,${LEN * 2.4}.)*.1;kolmak=smoothstep(.53,.6,q)*uKol*hoq;diffuseColor.rgb*=mix(1.,mix(.74,.56,min(1.,uKol*3.))-.12*kolmak,hoq);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(mix(.82,.36,min(1.,uKol*3.)),.05,kolmak),hoq);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(hoq>0.){vec3 tk=normalize(nonPerturbedNormal);normal=normalize(mix(normal,tk,hoq*(.45+.55*kolmak)));float uz=1.-smoothstep(10.,34.,vViewPosition.z);if(uz>0.){vec2 g=halqa(vYer.xz*2.1)+halqa(vYer.xz*3.3+11.);normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*(.05+.22*kolmak)*uz*hoq);}}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(hoq>0.){float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=uOsmon*(kolmak*(.045+.3*fr*fr*fr)+hoq*min(1.,uKol)*.05*fr*fr*fr);}')
  }
  return m
}
// Tomchilar kamera atrofidagi qutida aylanib turadi, yerga nisbatan qimirlamaydi
export function tomchilar(n) {
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set(a, i * 6); p.set(a, i * 6 + 3); e[i * 2 + 1] = 1 }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uch', new T.BufferAttribute(e, 1))
  const u = { uVaqt: vaqt, uYol: { value: 0 }, uTez: { value: 0 }, uTub: { value: 0 }, kam: { value: new T.Vector3() }, rang: { value: new T.Color('#cfd8de') }, kuch: { value: .34 }, bX: cheg.x, bW: cheg.w, bA: cheg.z0, bB: cheg.z1, bH: cheg.h }
  const m = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute float uch;uniform float uVaqt,uYol,uTez,uTub,bX,bW,bA,bB,bH;uniform vec3 kam;varying float al;const vec3 Q=vec3(26.,13.,36.);
void main(){vec3 a=position*Q,w;w.x=kam.x-13.+mod(a.x-kam.x,26.);w.y=kam.y-6.+mod(a.y-uVaqt*(10.5+fract(position.x*37.)*2.5)-kam.y,13.);w.z=kam.z-31.+mod(a.z+uYol-kam.z,36.);
float ich=step(abs(w.x-bX),bW)*step(bA,w.z)*step(w.z,bB)*step(w.y,bH);float l=distance(w,kam);al=(1.-uch*.75)*smoothstep(.9,2.6,l)*(1.-smoothstep(17.,30.,l));w+=uch*vec3(.035,.42,-.42*uTez/11.);
if(ich>.5||w.y<uTub)gl_Position=vec4(2.,2.,2.,1.);else gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'uniform vec3 rang;uniform float kuch;varying float al;void main(){gl_FragColor=vec4(rang,al*kuch);\n#include <colorspace_fragment>\n}' }))
  m.frustumCulled = false; m.renderOrder = 6; m.userData.u = u; return m
}
export const DAVR = 2.3 // tozalagich bir borib kelishi, soniya
export const surish = t => .5 - .5 * Math.cos(t / DAVR * Math.PI * 2)
// Old oynadagi tomchilar. uy: [chap, o'ng] tozalagichlarning burilish nuqtasi (oyna tekisligida, metr)
export function oynaTomchi(w, h, uchlar, uzun, burch) {
  const u = { uVaqt: vaqt, P: { value: uchlar.map(q => new T.Vector2(...q)) }, R: { value: uzun }, A: { value: burch.map(q => new T.Vector2(...q)) } }
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float uVaqt,R;uniform vec2 P[2],A[2];const float D=${DAVR.toFixed(1)};
float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*45758.5);}
float yosh(vec2 c){float y=D*2.2;for(int i=0;i<2;i++){vec2 d=c-P[i];float r=length(d),a=(atan(d.x,d.y)-A[i].x)/(A[i].y-A[i].x);if(r<R&&r>.1&&a>0.&&a<1.){float t=acos(1.-2.*a)/6.28318*D;y=min(y,min(mod(uVaqt-t,D),mod(uVaqt-D+t,D)));}}return y;}
vec3 qat(float n,float s){vec2 q=p*n,i=floor(q);vec2 c=.28+.44*vec2(h(i+s),h(i+s+5.3));float y=yosh((i+c)/n),b=.25+.75*h(i+s+floor((uVaqt+h(i)*9.)/6.)),r=step(.42,h(i+s+2.7))*(.08+.17*h(i+s+9.))*smoothstep(b*D*1.1,b*D*1.1+.12,y);vec2 d=fract(q)-c;d.y*=.82;float l=length(d);return l<r?vec3(d/r,1.-smoothstep(r*.75,r,l)):vec3(0.);}
void main(){vec3 a=qat(24.,0.);if(a.z<=0.)a=qat(46.,3.);if(a.z<=0.)discard;float y=dot(a.xy,vec2(-.25,-.9)),k=dot(a.xy,a.xy);vec3 c=mix(vec3(.2,.23,.25),vec3(.86,.9,.92),smoothstep(-.2,.95,y));gl_FragColor=vec4(c,a.z*(.1+.45*k));
#include <colorspace_fragment>
}` }))
  m.renderOrder = 7; return m
}
export function chegara(x, w, z0, z1, h) { cheg.x.value = x; cheg.w.value = w; cheg.z0.value = z0; cheg.z1.value = z1; cheg.h.value = h }
// Soyabon: sakkiz taxtali gumbaz, dasta. Boshi (0,0,0) - qo'l ushlagan joy
const SR = [['#17191d'], ['#1d2c4d'], ['#8d1f2b'], ['#e0b33a', '#f3efe4'], ['#2c6e63'], ['#c4567a', '#f3efe4']], sk = {}
export function soyabon(n) {
  n %= SR.length; const k = sk[n] ||= (() => {
    const k = new Build(), C = SR[n], g = (q, y0) => { const p = [], ix = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 5; j++) { const a = i / 24 * Math.PI * 2, t = j / 5, r = q * Math.sin(t * 1.35) / Math.sin(1.35), b = 1 - .06 * t * (1 - Math.cos(a * 8)) * .5; p.push(Math.cos(a) * r * b, y0 + .26 * Math.cos(t * 1.35) - .03 * t * (1 - Math.cos(a * 8)) * -.5, Math.sin(a) * r * b) } return p }
    const P = g(.54, .72); for (let i = 0; i < 24; i++) { const v = []; for (let j = 0; j < 5; j++) { const f = q => P.slice(q * 3, q * 3 + 3), a = i * 6 + j, b = a + 6; v.push(...f(a), ...f(b), ...f(a + 1), ...f(b), ...f(b + 1), ...f(a + 1)) } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(v, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(new Array(v.length / 3 * 2).fill(0), 2)); q.computeVertexNormals(); if (q.attributes.normal.getY(0) < 0) { const o = q.attributes.position.array; for (let z = 0; z < o.length; z += 9) for (let c = 0; c < 3; c++) [o[z + c], o[z + 3 + c]] = [o[z + 3 + c], o[z + c]]; q.computeVertexNormals() } k.add('cloth', q, 0, 0, 0, C[(i / 3 | 0) % C.length]) }
    k.cyl('metal', 0, .47, 0, .008, .008, 1.06, '#c3c7ca', { seg: 6 }); k.cyl('matte', 0, 1.02, 0, .004, .01, .06, '#c3c7ca', { seg: 6 }); k.cyl('matte', 0, -.02, 0, .017, .017, .15, '#2a1d14', { seg: 8 }); return k
  })(); return k.make()
}
