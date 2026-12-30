// Olov, tutun, zarba halqasi, kuyik dog'lari va zanjir izlari
import * as T from '../game/vendor/three.module.min.js'
const HP = Math.PI / 2
// yon: 0 - tutun (quyosh tomoni yorug'), 1 - olov, 2 - chaqnash, 3 - uchqun
export const zarraMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uS: { value: 1 } },
  vertexShader: 'attribute vec4 rang;attribute float kat;attribute vec3 ox;varying vec4 vR;varying vec3 vO;uniform float uS;void main(){vR=rang;vO=ox;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=kat*uS/-p.z*(ox.z<2.?1.25:1.);}',
  fragmentShader: `varying vec4 vR;varying vec3 vO;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;
if(vO.z>1.5){float a=vO.z>2.5?smoothstep(1.,.2,d):pow(1.-d,2.6);gl_FragColor=vec4(vR.rgb*vR.a*a*(vO.z>2.5?7.:2.2),0.);return;}
float s=vO.y,c=cos(s+vO.x*.8),o=sin(s+vO.x*.8);vec2 r=mat2(c,-o,o,c)*q;float f=n(r*1.7+s)*.5+n(r*3.7+s*2.-vO.x*1.5)*.32+n(r*8.+s)*.18;float a=smoothstep(.0,.42,(1.-d)*1.15+(f-.62)*1.25);
if(vO.z>.5){float k=clamp((1.-vO.x)*1.25*(f*1.1+.35)-d*.35,0.,1.);vec3 z=mix(vec3(.17,.14,.12)*(.5+f),mix(vec3(1.5,.22,.02),vec3(5.,2.5,.7),smoothstep(.4,.85,k)),smoothstep(.12,.42,k));a*=smoothstep(1.,.45,vO.x)*(1.-vO.x*.35);gl_FragColor=vec4(z*a,a*.85);return;}
float y=clamp(.55+dot(vec2(-q.x,-q.y),vec2(.5,.45))+(f-.5)*.9,.12,1.35);a*=vR.a;gl_FragColor=vec4(vR.rgb*y*mix(vec3(.8,.9,1.1),vec3(1.25,1.12,.92),y)*a,a);}` })
const rasm = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); f(g, n); return new T.CanvasTexture(c) }
export class Izlar {
  constructor(S, tumanla, tel) {
    const k = rasm(128, (g, n) => { for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, r = Math.random() ** 1.5 * 44, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, R = 6 + Math.random() * 14, G = g.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, 'rgba(14,11,9,.34)'); G.addColorStop(1, 'rgba(14,11,9,0)'); g.fillStyle = G; g.fillRect(0, 0, n, n) } g.strokeStyle = 'rgba(14,11,9,.3)'; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(64 + Math.cos(a) * 20, 64 + Math.sin(a) * 20); g.lineTo(64 + Math.cos(a) * (40 + Math.random() * 22), 64 + Math.sin(a) * (40 + Math.random() * 22)); g.stroke() } })
    const z = rasm(64, (g, n) => { g.fillStyle = 'rgba(24,19,13,.5)'; for (let y = 0; y < 64; y += 16) { g.fillRect(5, y + 2, 54, 7); g.fillStyle = 'rgba(24,19,13,.28)'; g.fillRect(9, y + 9, 46, 5); g.fillStyle = 'rgba(24,19,13,.5)' } })
    const y = (map, n, o, r) => { const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-HP), new T.MeshBasicMaterial({ map, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -r, polygonOffsetUnits: -r }), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 1; tumanla(m); S.add(m); return { m, n, i: 0 } }
    this.K = y(k, 90, .95, 3); this.Z = y(z, tel ? 500 : 1400, .5, 2); this.O = new T.Object3D(); this.H = []; this.S = S
    this.hg = new T.RingGeometry(.9, 1, 48).rotateX(-HP)
  }
  qoy(P, x, z, h, a, b) { const O = this.O; O.position.set(x, .06, z); O.rotation.set(0, h, 0); O.scale.set(a, 1, b); O.updateMatrix(); P.m.setMatrixAt(P.i, O.matrix); P.i = (P.i + 1) % P.n; P.m.count = Math.min(P.n, Math.max(P.m.count, P.i || P.n)); P.m.instanceMatrix.needsUpdate = true }
  kuyik(x, z, r) { this.qoy(this.K, x, z, Math.random() * 6, r * 2.4, r * 2.4) }
  iz(x, z, h, yon, en) { for (const s of [-1, 1]) this.qoy(this.Z, x + Math.cos(h) * yon * s, z - Math.sin(h) * yon * s, h, en, 1.75) }
  halqa(x, z, r) { let h = this.H.find(h => !h.visible); if (!h) { if (this.H.length > 14) return; h = new T.Mesh(this.hg, new T.MeshBasicMaterial({ color: '#ffe2b8', transparent: true, depthWrite: false })); h.renderOrder = 3; this.H.push(h); this.S.add(h) } h.position.set(x, .5, z); h.visible = true; h.userData = { t: 0, r } }
  yur(dt) { for (const h of this.H) if (h.visible) { const t = h.userData.t += dt * 3.2; h.scale.setScalar(h.userData.r * (.2 + Math.sqrt(t) * .9)); h.material.opacity = .22 * (1 - t) ** 2; if (t >= 1) h.visible = false } }
  toza() { for (const P of [this.K, this.Z]) { P.i = 0; P.m.count = 0 } for (const h of this.H) h.visible = false }
}
