// Pardoz: sahna avval HDR rasmga chiziladi, keyin burchak soyasi (AO), porlash (bloom), rang va vinyetka qo'shiladi
import * as T from '../game/vendor/three.module.min.js'
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const kv = new T.Mesh(new T.PlaneGeometry(2, 2)), kk = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); kv.frustumCulled = false
const mat = (fs, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false })
const rt = (s, o = {}) => new T.WebGLRenderTarget(4, 4, { type: s ? T.UnsignedByteType : T.HalfFloatType, depthBuffer: false, ...o })
export class Pardoz {
  constructor(R, tel) {
    this.R = R; this.ao = !tel; this.nur = true; this.sah = rt(0, { depthBuffer: true, samples: tel ? 2 : 4 }); if (!tel) { this.sah.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType) }
    this.b = [rt(0), rt(0), rt(0), rt(0)]; this.b2 = [rt(0), rt(0), rt(0)]; this.a = [rt(1), rt(1)]
    this.mA = mat(`varying vec2 u;uniform sampler2D tD;uniform mat4 pI;uniform vec2 px;uniform float fy;
vec3 P(vec2 q){vec4 p=pI*vec4(vec3(q,texture2D(tD,q).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(u),a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float f=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,w=f+float(i)*2.4,r=mix(.4,5.,t*t);vec2 o=vec2(cos(w),sin(w))*r*fy/-p.z;o.x*=px.x/px.y;vec3 v=P(u+o)-p;float l=length(v);s+=max(0.,dot(v/max(l,.001),n)-.12)*smoothstep(7.,1.,l);}
gl_FragColor=vec4(clamp(1.-s/12.*2.5,0.,1.));}`, { tD: null, pI: new T.Matrix4(), px: new T.Vector2(), fy: 1 })
    this.mL = mat('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture2D(t,u+(vec2(x,y)+.5)*px).r;gl_FragColor=vec4(s/16.);}', { t: null, px: new T.Vector2() })
    this.mP = mat('varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(texture2D(t,u+(vec2(x,y)*2.-1.)*px).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(k>.5?c*smoothstep(1.1,2.6,l):c,1.);}', { t: null, px: new T.Vector2(), k: 0 })
    this.mY = mat('varying vec2 u;uniform sampler2D t,t2;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));c+=texture2D(t,u+d*px*1.5).rgb*2.+texture2D(t,u+vec2(d.x-d.y,d.x+d.y)*px).rgb;}gl_FragColor=vec4(c/16.+texture2D(t2,u).rgb,1.);}', { t: null, t2: null, px: new T.Vector2() })
    this.mF = mat(`varying vec2 u;uniform sampler2D t,tB,tA;uniform float ao,nur,vaqt;uniform vec2 px;
void main(){vec3 c=texture2D(t,u).rgb;vec3 k=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(vec3(0.),c+clamp(c-k,-.12,.12)*.55);
if(ao>.5){float a=texture2D(tA,u).r;c*=mix(vec3(.30,.33,.42),vec3(1.),a);}c+=texture2D(tB,u).rgb*nur;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
c=gl_FragColor.rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.34);c+=mix(vec3(-.012,.004,.02),vec3(.022,.008,-.02),smoothstep(.15,.75,l));
vec2 v=u-.5;c*=1.-dot(v,v)*.55;c+=(fract(sin(dot(gl_FragCoord.xy+vaqt,vec2(12.98,78.23)))*43758.5)-.5)*.016;gl_FragColor=vec4(c,1.);}`, { t: null, tB: null, tA: null, ao: 0, nur: .55, vaqt: 0, px: new T.Vector2() }); this.mF.toneMapped = true
  }
  olcham() { const s = this.R.getDrawingBufferSize(new T.Vector2()), w = s.x, h = s.y; if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.sah.setSize(w, h); this.b.forEach((b, i) => b.setSize(Math.max(2, w >> i + 2), Math.max(2, h >> i + 2))); this.b2.forEach((b, i) => b.setSize(this.b[i].width, this.b[i].height)); this.a.forEach(a => a.setSize(w >> 1, h >> 1)) }
  o(m, r) { kv.material = m; this.R.setRenderTarget(r); this.R.render(kv, kk) }
  chiz(S, K) { const R = this.R, { mA, mL, mP, mY, mF, b, b2, a, sah } = this; this.olcham(); const as = R.shadowMap.autoUpdate; R.setRenderTarget(sah); R.render(S, K); S.info = { ...R.info.render }; R.shadowMap.autoUpdate = false
    if (this.ao) { mA.uniforms.tD.value = sah.depthTexture; mA.uniforms.pI.value.copy(K.projectionMatrixInverse); mA.uniforms.px.value.set(2 / this.w, 2 / this.h); mA.uniforms.fy.value = .5 / Math.tan(K.fov * Math.PI / 360); this.o(mA, a[0]); mL.uniforms.t.value = a[0].texture; mL.uniforms.px.value.set(2 / this.w, 2 / this.h); this.o(mL, a[1]) }
    let t = sah; b.forEach((r, i) => { mP.uniforms.t.value = t.texture; mP.uniforms.px.value.set((i ? .5 : 1) / t.width, (i ? .5 : 1) / t.height); mP.uniforms.k.value = i ? 0 : 1; this.o(mP, r); t = r }); for (let i = 2; i >= 0; i--) { mY.uniforms.t.value = t.texture; mY.uniforms.t2.value = b[i].texture; mY.uniforms.px.value.set(1 / t.width, 1 / t.height); this.o(mY, b2[i]); t = b2[i] }
    const f = mF.uniforms; f.t.value = sah.texture; f.tB.value = t.texture; f.tA.value = a[1].texture; f.ao.value = this.ao ? 1 : 0; f.vaqt.value = performance.now() % 977; f.px.value.set(1 / this.w, 1 / this.h); this.o(mF, null); R.shadowMap.autoUpdate = as }
}
