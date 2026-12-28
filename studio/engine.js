// Draws a sheet of real source code, one instanced quad per character, and lets a drawing light it up.
// The drawing is a plain 2D canvas: red is brightness, green turns the ink to the accent colour.
export const CW = 6, CH = 10; // one character cell, in pixels
export const FONT = "Bahnschrift, 'DIN Alternate', sans-serif";
// The films are transparent: these inks read equally well on GitHub's white and dark pages, whatever the theme setting.
export const PAPER = {
  clear: { ink: "#6381c4", dim: "#6381c4", accent: "#f2541b", rest: 0.3, fill: 1, cut: 0.62 },
  dark: { page: "#0d1117", ink: "#f4f8ff", dim: "#6f8bb5", accent: "#ff6a33", rest: 0.19, fill: 0.42, cut: 0 },
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aCell; // x, y, glyph, row
layout(location=1) in vec4 aRnd;
uniform sampler2D uMask; uniform vec2 uRes, uAt, uHalf; uniform vec4 uFocus; uniform float uZoom, uOpen, uSwirl, uSweep, uRest, uLit;
out vec2 vUv; out vec2 vCell; flat out float vGlyph; flat out vec3 vTone; // brightness, accent, fill
void main(){
  vec2 q=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1), p=aCell.xy, c=p/uRes+.5, h=uHalf*.5/uRes; c.y=1.-c.y; vec2 m=vec2(0);
  for(int i=0;i<4;i++) m+=texture(uMask,c+h*vec2((i&1)*2-1,(i>>1)*2-1)).rg*.25;
  float near=smoothstep(1.6,4.2,uZoom), on=step(abs(aCell.w-uFocus.x),.5)*step(uFocus.y,p.x)*step(p.x,uFocus.z)*uFocus.w;
  // assembled: flat on the sheet. scattered: a deep cloud of characters around the camera
  float e=clamp(uOpen*1.7-aRnd.x*.7,0.,1.); e=e*e*e*(e*(6.*e-15.)+10.);
  float a=aRnd.y*6.2832+uSwirl*(1.-e), r=260.+980.*sqrt(aRnd.z); vec3 s=vec3(cos(a)*r,sin(a)*r*.55,-1100.+2200.*aRnd.w), w=mix(s,vec3(p,0),e);
  float d=1300./(1300.-w.z); vec2 o=mix(w.xy*d,(p-uAt)*uZoom,step(1.0001,uZoom)); float k=mix(d,uZoom,step(1.0001,uZoom));
  float sweep=exp(-pow((p.x-p.y*.4-uSweep)/90.,2.)), base=mix(uRest,.62,near);
  float lit=mix(base,1.,m.r)+sweep*(.25+.3*m.r)*(1.-near); lit=mix(lit,mix(.30,.5,m.r),near*uFocus.w*(1.-on)); lit=max(lit,on);
  vTone=vec3(mix(.32+.5*aRnd.y,lit*mix(1.,uLit,1.-max(m.r,near)),e)*smoothstep(0.,.25,1300.-w.z-120.),max(m.g*e,on),m.r*e*(1.-near));
  vGlyph=aCell.z; vUv=q; vCell=q; vec2 pos=(o+q*uHalf*k*vec2(1.18,1.2))/uRes*2.; gl_Position=(w.z>1000.||any(greaterThan(abs(o/uRes*2.),vec2(1.2))))?vec4(2):vec4(pos,0,1);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; in vec2 vCell; flat in float vGlyph; flat in vec3 vTone; uniform sampler2D uAtlas; uniform vec3 uInk,uDim,uAccent; uniform float uFill, uCut; out vec4 o;
void main(){
  vec2 c=vec2(mod(vGlyph,16.),floor(vGlyph/16.)); float g=texture(uAtlas,(c+vUv*vec2(.5,-.5)+.5)/vec2(16,6)).a;
  vec2 b=step(abs(vCell)*vec2(1.18,1.2),vec2(1)); float a=clamp(g*1.25,0.,1.)*clamp(vTone.x,0.,1.); a=uCut>0.?mix(a,b.x*b.y*(1.-uCut*g),clamp(vTone.z,0.,1.)):max(a,b.x*b.y*vTone.z*uFill); // clear films: solid shapes with the code cut out of them
  vec3 k=mix(mix(uDim,uInk,smoothstep(.35,.9,vTone.x)),uAccent,vTone.y); o=vec4(k*a,a);
}`;

/** Lays source lines out as running text, starting at line \`from\`. Returns one character code per cell. */
export function typeset(lines, cols, rows, from = 0) {
  const out = []; let i = from, row = "";
  while (out.length < rows) { for (const w of lines[i++ % lines.length].split(" ")) { if (row.length + w.length > cols) { out.push(row.padEnd(cols)); row = ""; } row += w + " "; } row += " "; }
  return out.map(r => r.slice(0, cols));
}

export class Sheet {
  constructor(w, h) {
    this.w = w; this.h = h; this.cols = Math.floor(w / CW); this.rows = Math.floor(h / CH);
    const mk = (W, H) => Object.assign(document.createElement("canvas"), { width: W, height: H });
    this.canvas = mk(w, h); this.x = this.canvas.getContext("2d"); this.glc = mk(w, h); this.mask = mk(w / 2, h / 2); this.mx = this.mask.getContext("2d");
    const g = this.gl = this.glc.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true });
    const p = this.p = g.createProgram();
    for (const [k, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
    g.linkProgram(p); g.useProgram(p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const at = mk(16 * 76, 6 * 128), a = at.getContext("2d"); a.fillStyle = "#fff"; a.font = "700 100px Consolas, monospace"; a.textAlign = "center"; a.textBaseline = "alphabetic";
    for (let i = 0; i < 95; i++) a.fillText(String.fromCharCode(32 + i), (i % 16) * 76 + 38, Math.floor(i / 16) * 128 + 94);
    const tex = (unit, src, mip) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
    tex(0, at, true); this.mt = tex(1, this.mask); this.buf = g.createBuffer(); this.u = {};
    g.uniform1i(this.loc("uAtlas"), 0); g.uniform1i(this.loc("uMask"), 1); g.uniform2f(this.loc("uRes"), w, h); g.uniform2f(this.loc("uHalf"), CW / 2, CH / 2);
  }
  loc(n) { return this.u[n] ??= this.gl.getUniformLocation(this.p, n); }
  /** Centre of a cell, in sheet coordinates (origin in the middle, y up). */
  at(col, row) { return [(col + 0.5) * CW - this.cols * CW / 2, this.rows * CH / 2 - (row + 0.5) * CH]; }
  write(text) {
    if (this.text === text) return; this.text = text;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, d = [];
    text.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const [x, y] = this.at(i, j); d.push(x, y, r.charCodeAt(i) - 32, j, rnd(), rnd(), rnd(), rnd()); } });
    const g = this.gl; this.n = d.length / 8; g.bindBuffer(g.ARRAY_BUFFER, this.buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW);
    for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1); }
  }
  render(s) {
    const g = this.gl, P = PAPER[s.theme], m = this.mx, x = this.x; this.write(s.text);
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.fillStyle = "#000"; m.fillRect(0, 0, this.mask.width, this.mask.height); m.setTransform(0.5, 0, 0, 0.5, 0, 0); s.draw?.(m);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.mt); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, this.mask);
    const u = (n, ...v) => g[`uniform${v.length}f`](this.loc(n), ...v);
    u("uZoom", s.zoom ?? 1); u("uAt", ...(s.at ?? [0, 0])); u("uOpen", s.open ?? 1); u("uSwirl", s.swirl ?? 0); u("uSweep", s.sweep ?? 1e5); u("uFocus", ...(s.focus ?? [-9, 0, 0, 0])); u("uRest", P.rest); u("uLit", s.quiet ?? 1); u("uFill", P.fill); u("uCut", P.cut);
    u("uInk", ...rgb(P.ink)); u("uDim", ...rgb(P.dim)); u("uAccent", ...rgb(P.accent));
    g.viewport(0, 0, this.w, this.h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.n);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, this.w, this.h); if (P.page) { x.fillStyle = P.page; x.fillRect(0, 0, this.w, this.h); } x.drawImage(this.glc, 0, 0); s.over?.(x, P);
  }
}
