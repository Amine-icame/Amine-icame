// A small path-free ray tracer for coloured acrylic: rounded boxes and spheres, solved analytically.
// No library, no noise: every pass uses the same light offset for all pixels, so the films stay clean and compress well.
const MAX = 28;
const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes, uJit, uShift; uniform vec3 uEye, uRt, uUp, uFw, uSun, uSky, uFloor, uInk; uniform float uF, uNight, uSheen, uDome; uniform int uN;
uniform vec4 uA[${MAX}], uB[${MAX}], uQ[${MAX}], uC[${MAX}], uD[${MAX}]; // centre+kind, half+radius, quaternion, colour+density, decal/glow/opaque/scatter
uniform sampler2D uDecal, uBg;
out vec4 o;
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec3 irot(vec4 q, vec3 v){ return rot(vec4(-q.xyz, q.w), v); }
float sph(vec3 ro, vec3 rd, float r){ float b=dot(ro,rd), c=dot(ro,ro)-r*r, h=b*b-c; return h<0.?-1.:-b-sqrt(h); }
// Rounded box intersection after Inigo Quilez (MIT).
float rbox(vec3 ro, vec3 rd, vec3 size, float rad){
  vec3 m=1./rd, n=m*ro, k=abs(m)*(size+rad), t1=-n-k, t2=-n+k; float tN=max(max(t1.x,t1.y),t1.z), tF=min(min(t2.x,t2.y),t2.z);
  if(tN>tF||tF<0.) return -1.;
  vec3 pos=ro+tN*rd, s=sign(pos); ro*=s; rd*=s; pos*=s; pos-=size; pos=max(pos.xyz,pos.yzx);
  if(min(min(pos.x,pos.y),pos.z)<0.) return tN;
  vec3 oc=ro-size, dd=rd*rd, oo=oc*oc, od=oc*rd; float ra2=rad*rad, t=1e20;
  { float b=od.x+od.y+od.z, c=oo.x+oo.y+oo.z-ra2, h=b*b-c; if(h>0.) t=-b-sqrt(h); }
  { float a=dd.y+dd.z, b=od.y+od.z, c=oo.y+oo.z-ra2, h=b*b-a*c; if(h>0.){ h=(-b-sqrt(h))/a; if(h>0.&&h<t&&abs(ro.x+rd.x*h)<size.x) t=h; } }
  { float a=dd.z+dd.x, b=od.z+od.x, c=oo.z+oo.x-ra2, h=b*b-a*c; if(h>0.){ h=(-b-sqrt(h))/a; if(h>0.&&h<t&&abs(ro.y+rd.y*h)<size.y) t=h; } }
  { float a=dd.x+dd.y, b=od.x+od.y, c=oo.x+oo.y-ra2, h=b*b-a*c; if(h>0.){ h=(-b-sqrt(h))/a; if(h>0.&&h<t&&abs(ro.z+rd.z*h)<size.z) t=h; } }
  return t>1e19?-1.:t;
}
vec2 span(int i, vec3 ro, vec3 rd){
  vec3 a=irot(uQ[i],ro-uA[i].xyz), d=irot(uQ[i],rd); d+=vec3(equal(d,vec3(0)))*1e-5; const float T=80.; float n,f;
  if(uA[i].w>.5){ n=sph(a,d,uB[i].w); f=sph(a+d*T,-d,uB[i].w); } else { vec3 s=uB[i].xyz-uB[i].w; n=rbox(a,d,s,uB[i].w); f=rbox(a+d*T,-d,s,uB[i].w); }
  return (n<=0.||f<0.)?vec2(-1):vec2(n,T-f);
}
vec3 nrm(int i, vec3 p){ if(uA[i].w>.5) return normalize(p); vec3 s=uB[i].xyz-uB[i].w; return sign(p)*normalize(max(abs(p)-s,0.)+1e-6); }
vec3 shade(vec3 p, vec3 l, int self){ // coloured light left after crossing every plate towards l
  vec3 T=vec3(1);
  for(int i=0;i<uN;i++){ if(i==self) continue; vec2 h=span(i,p,l); if(h.x<0.) continue;
    if(uD[i].z>.5) T*=mix(vec3(0),vec3(1),clamp(uD[i].y,0.,1.)); else T*=pow(uC[i].rgb,vec3(uC[i].a*(h.y-h.x)))*.9; }
  return T;
}
float box(vec2 p, vec2 c, vec2 h, float s){ vec2 d=smoothstep(h+s,h-s,abs(p-c)); return d.x*d.y; }
float env(vec3 d){
  float e=mix(.55,.05,uNight)+.25*max(d.y,0.)*(1.-uNight); vec2 p=d.xz/max(d.y+.35,.05);
  e+=box(p,vec2(-.9+uSheen,.2),vec2(.34,1.5),.1)*mix(1.6,.55,uNight); e+=box(p,vec2(.75+uSheen,-.4),vec2(.1,1.6),.05)*mix(1.2,.6,uNight);
  return e;
}
void main(){
  vec2 px=gl_FragCoord.xy+uJit, uv=(px-.5*uRes)/uRes.y*2.-uShift; vec3 ro=uEye, rd=normalize(uv.x*uRt+uv.y*uUp+uF*uFw);
  vec3 T=vec3(1), L=vec3(0); vec2 off=vec2(0); float t=1e-3, tG=rd.y<0.?-ro.y/rd.y:1e9;
  for(int k=0;k<14;k++){
    int id=-1; float best=tG; vec2 hs=vec2(0);
    for(int i=0;i<uN;i++){ vec2 h=span(i,ro,rd); if(h.x>t&&h.x<best){ best=h.x; id=i; hs=h; } }
    if(id<0) break; t=best+1e-4;
    vec3 P=ro+rd*hs.x, p=irot(uQ[id],P-uA[id].xyz), nl=nrm(id,p), n=rot(uQ[id],nl), c=uC[id].rgb; float glow=uD[id].y;
    float F=.04+.96*pow(1.-clamp(-dot(n,rd),0.,1.),5.); vec3 rf=reflect(rd,n);
    vec3 lit=.62*shade(P+n*2e-3,uSun,id)*max(dot(n,uSun),.18)*1.35+.42*shade(P+n*2e-3,uSky,id); lit*=mix(1.,.55,uNight);
    if(uD[id].z>.5){ L+=T*((1.-F)*c*(lit*(1.-glow)+glow*1.25)+F*env(rf)); T=vec3(0); break; }
    L+=T*F*env(rf)*.95;
    // printed ink: top face, or front face for standing plates
    if(uD[id].x>=0.){
      vec3 h=uB[id].xyz; bool stand=h.y>h.z; vec2 q=stand?vec2(p.x/h.x,-p.y/h.y):vec2(p.x/h.x,p.z/h.z); float face=stand?nl.z:nl.y;
      if(face>.6){ q=q*.5+.5; float cell=uD[id].x; vec2 a=(vec2(mod(cell,4.),floor(cell/4.))+clamp(q,.004,.996))/vec2(4.,2.); vec4 k4=texture(uDecal,a);
        k4.rgb=pow(k4.rgb,vec3(2.2)); L+=T*k4.rgb*k4.a*(mix(lit,vec3(1),.35)+glow*.6); T*=1.-k4.a; }
    }
    float d=hs.y-hs.x; vec3 q2=irot(uQ[id],ro+rd*hs.y-uA[id].xyz), n2=nrm(id,q2);
    float side=uA[id].w>.5?.35:max(1.-abs(nl.y),.8*(1.-abs(n2.y))); if(uB[id].y>uB[id].z) side=max(1.-abs(nl.z),.8*(1.-abs(n2.z)));
    float sc=uD[id].w*mix(1.,1.7,uNight)*(1.-exp(-d*3.)); // light caught inside the plastic, strongest at the edges
    L+=T*c*(sc*lit+side*mix(.42,.8,uNight)*mix(lit,vec3(1),.5)+glow*(.55+side*.8));
    T*=pow(c,vec3(uC[id].a*d))*(1.-F)*(1.-sc*.75)*(1.-side*.35);
    vec3 b=rot(uQ[id],nl-n2*.4); off+=vec2(dot(b,uRt),dot(b,uUp))*.012*(side+.12);
    if(max(T.x,max(T.y,T.z))<.01) break;
  }
  if(max(T.x,max(T.y,T.z))>.01){
    vec3 g=uFloor; if(tG<1e8){ vec3 P=ro+rd*tG+vec3(0,1e-3,0); vec3 s=shade(P,uSun,-1), k=shade(P,uSky,-1); g*=.6*s+.4*k; 
      for(int i=0;i<uN;i++) if(uD[i].y>.01){ vec3 e=uA[i].xyz-P; float r2=dot(e,e); g+=uC[i].rgb*uD[i].y*mix(.05,.16,uNight)*max(e.y,0.)/(r2*sqrt(r2)+.15)*uB[i].x; } }
    vec4 ink=texture(uBg,(px/uRes+off)*vec2(1,-1)+vec2(0,1)); g=mix(g,pow(ink.rgb,vec3(2.2)),ink.a); L+=T*g;
  }
  o=vec4(L,1);
}`;
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const POST = `#version 300 es
precision highp float; uniform sampler2D uAcc, uTop; uniform float uK; uniform vec3 uFloor; out vec4 o;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec3 c=texelFetch(uAcc,p,0).rgb*uK;  vec2 e=min(gl_FragCoord.xy,vec2(textureSize(uAcc,0))-gl_FragCoord.xy); c=mix(uFloor,c,smoothstep(0.,60.,min(e.x,e.y))); c=pow(clamp(c,0.,1.),vec3(1./2.2)); // melt into the page
 vec4 t=texelFetch(uTop,ivec2(p.x,textureSize(uTop,0).y-1-p.y),0); o=vec4(mix(c,t.rgb,t.a),1); }`;

const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Studio {
  constructor(w, h) {
    this.w = w; this.h = h;
    const c = this.canvas = document.createElement("canvas"); c.width = w; c.height = h;
    const g = this.gl = c.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!g.getExtension("EXT_color_buffer_float")) throw new Error("float buffers unavailable");
    const prog = fs => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return p; };
    this.p = prog(FRAG); this.post = prog(POST); this.u = {}; g.bindVertexArray(g.createVertexArray());
    const tex = (W, H, f = g.RGBA8) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, f, W, H); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
    this.acc = tex(w, h, g.RGBA16F); this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.acc, 0);
    const layer = (W, H) => { const cv = Object.assign(document.createElement("canvas"), { width: W, height: H }); return { cv, x: cv.getContext("2d"), t: tex(W, H) }; };
    this.decal = layer(4096, 2048); this.bg = layer(w, h); this.top = layer(w, h);
  }
  loc(p, n) { return this.gl.getUniformLocation(p, n); }
  /** Screen position (pixels) of a world point, for labels. */
  project(cam, P) {
    const fw = norm(sub(cam.at, cam.eye)), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw), d = sub(P, cam.eye), z = dot(d, fw);
    const x = dot(d, rt) / z * cam.f + cam.shift[0], y = dot(d, up) / z * cam.f + cam.shift[1];
    return [this.w / 2 + x * this.h / 2, this.h / 2 - y * this.h / 2];
  }
  render(s, spp = 32) {
    const g = this.gl, p = this.p, cam = s.cam;
    for (const [k, l] of [...(s.decalKey && s.decalKey === this.decalKey ? [] : [["decal", this.decal]]), ["bg", this.bg], ["top", this.top]]) { l.x.setTransform(1, 0, 0, 1, 0, 0); l.x.clearRect(0, 0, l.cv.width, l.cv.height); s[k]?.(l.x); g.bindTexture(g.TEXTURE_2D, l.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, l.cv); }
    this.decalKey = s.decalKey;
    g.useProgram(p); g.viewport(0, 0, this.w, this.h); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const U = (n, ...v) => g[`uniform${v.length}f`](this.loc(p, n), ...v);
    const fw = norm(sub(cam.at, cam.eye)), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw);
    U("uRes", this.w, this.h); U("uShift", ...cam.shift); U("uEye", ...cam.eye); U("uRt", ...rt); U("uUp", ...up); U("uFw", ...fw); U("uF", cam.f);
    U("uFloor", ...lin(s.floor)); U("uNight", s.night ?? 0); U("uSheen", s.sheen ?? 0);
    const A = [], B = [], Q = [], C = [], D = [];
    for (const o of s.prims) { const r = o.r ?? 0.05; A.push(...o.p, o.ball ? 1 : 0); B.push(...(o.ball ? [r, r, r] : o.h), r); Q.push(...(o.q ?? [0, 0, 0, 1])); C.push(...lin(o.c), o.d ?? 3); D.push(o.decal ?? -1, o.glow ?? 0, o.solid ? 1 : 0, o.scatter ?? s.scatter ?? 0.3); }
    if (s.prims.length > MAX) throw new Error("too many prims");
    g.uniform1i(this.loc(p, "uN"), s.prims.length); for (const [n, a] of [["uA", A], ["uB", B], ["uQ", Q], ["uC", C], ["uD", D]]) g.uniform4fv(this.loc(p, n), new Float32Array(a));
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.decal.t); g.uniform1i(this.loc(p, "uDecal"), 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.bg.t); g.uniform1i(this.loc(p, "uBg"), 1);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    for (let i = 1; i <= spp; i++) {
      U("uJit", halton(i, 2) - 0.5, halton(i, 3) - 0.5);
      const a = 6.2832 * halton(i, 5), r = Math.sqrt(halton(i, 7)) * 0.16; U("uSun", ...norm([-0.55 + r * Math.cos(a), 1, 0.38 + r * Math.sin(a)]));
      const b = 6.2832 * halton(i, 3), q = Math.sqrt(halton(i, 2)) * 0.9; U("uSky", ...norm([q * Math.cos(b), Math.sqrt(1 - q * q), q * Math.sin(b)]));
      g.drawArrays(g.TRIANGLES, 0, 3); if (i % 8 === 0) g.finish();
    }
    g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(this.post);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.acc); g.uniform1i(this.loc(this.post, "uAcc"), 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.top.t); g.uniform1i(this.loc(this.post, "uTop"), 1);
    g.uniform3f(this.loc(this.post, "uFloor"), ...lin(s.floor)); g.uniform1f(this.loc(this.post, "uK"), 1 / spp); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
  }
}
