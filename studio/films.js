// The films. Each one is a pure function of time (t from 0 to 1) that loops without a seam.
const FONT = "Bahnschrift, 'DIN Alternate', sans-serif";
const C = { blue: "#2457ff", orange: "#ff6a13", pink: "#ff2f7d", yellow: "#ffc21a", green: "#00b56a", red: "#f0202d", ice: "#cfe4ff" };
const PAPER = { light: { floor: "#ffffff", ink: "#0b1020", soft: "#59636e", night: 0 }, dark: { floor: "#0d1117", ink: "#f0f6fc", soft: "#9198a1", night: 1 } };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const back = x => { x = clamp(x); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
const bump = (x, w) => Math.exp(-((x / w) ** 2));
const yaw = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const tint = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
const cell = (x, i, draw) => { x.save(); x.beginPath(); x.rect((i % 4) * 1024, Math.floor(i / 4) * 1024, 1024, 1024); x.clip(); x.translate((i % 4) * 1024 + 512, Math.floor(i / 4) * 1024 + 512); draw(x); x.restore(); };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

/* ---------------------------------------------------------------- The stack */
const LAYERS = [ // bottom to top
  { c: C.blue, name: "PostgreSQL" }, { c: C.green, name: "Spring Boot" }, { c: C.yellow, name: "JWT" }, { c: C.orange, name: "REST API" }, { c: C.pink, name: "React" },
];
function heroDecals(x) {
  const W = "#ffffff"; x.fillStyle = x.strokeStyle = W; x.lineCap = x.lineJoin = "round"; x.textAlign = "center"; x.textBaseline = "middle";
  cell(x, 0, x => { x.lineWidth = 26; for (let i = 0; i < 4; i++) { rr(x, -330, -330 + i * 172, 660, 128, 30); x.stroke(); x.beginPath(); x.arc(-250, -266 + i * 172, 20, 0, 7); x.fill(); } });
  cell(x, 2, x => { x.lineWidth = 60; x.beginPath(); x.arc(0, -90, 170, Math.PI, 0); x.lineTo(170, 0); x.moveTo(-170, -90); x.lineTo(-170, 0); x.stroke(); rr(x, -270, -10, 540, 400, 70); x.fill(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(0, 150, 56, 0, 7); x.fill(); rr(x, -24, 150, 48, 130, 24); x.fill(); });
  cell(x, 3, x => { x.font = `700 620px ${FONT}`; x.fillText("{ }", 0, 20); });
}
function hero(theme) {
  const P = PAPER[theme], cam = { eye: [8.6, 8.4, 10.6], at: [0, 2.15, 0], f: 4.15, shift: [0.52, 0] };
  return { w: 1200, h: 640, frames: 128, frame(t, st) {
    const sway = Math.sin(t * 2 * Math.PI) * 0.07, prims = [], glow = [], ys = [];
    const ballY = t < 0.32 ? mix(6.3, 0.5, seg(t, 0.03, 0.31)) : mix(0.5, 6.3, seg(t, 0.35, 0.63)), ballOn = t > 0.03 && t < 0.63;
    LAYERS.forEach((l, i) => {
      const shut = seg(t, 0.655 + (4 - i) * 0.012, 0.76 + (4 - i) * 0.012), open = t > 0.82 ? back((t - 0.83 - (4 - i) * 0.018) / 0.1) : 0, k = clamp(1 - shut, 0, 1) + open;
      const y = mix(0.2 + i * 0.34, 0.24 + i * 1.12, k), g = ballOn ? bump(ballY - y, 0.5) : 0; ys.push(y); glow.push(g);
      const twist = sway;
      prims.push({ p: [0, y, 0], h: [1.75, 0.13, 1.75], r: 0.12, c: l.c, d: 1.5, glow: g * 0.85, decal: i === 1 || i === 4 ? -1 : i, q: yaw(twist), scatter: 0.36 });
      const on = (px, pz, h, o) => { const c = Math.cos(twist), s = Math.sin(twist); prims.push({ p: [px * c + pz * s, y + 0.13 + h[1], -px * s + pz * c], h, q: yaw(twist), ...o }); };
      if (i === 1) for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) on(a, b, [0.42, 0.1, 0.42], { r: 0.09, c: "#0c8f58", d: 1.2, glow: g * 0.9, scatter: 0.5 });
      if (i === 4) { on(-0.85, 0, [0.5, 0.09, 1.35], { r: 0.08, c: "#ffffff", solid: 1, glow: g * 0.2 }); on(0.65, -0.78, [0.75, 0.09, 0.57], { r: 0.08, c: C.yellow, solid: 1, glow: g * 0.2 }); on(0.65, 0.62, [0.75, 0.09, 0.72], { r: 0.08, c: C.blue, solid: 1, glow: g * 0.2 }); }
    });
    if (ballOn) prims.push({ ball: 1, p: [0, ballY, 0], r: 0.25 * seg(t, 0.03, 0.06) * (1 - seg(t, 0.6, 0.63)) + 0.001, c: "#ffffff", solid: 1, glow: 1 });
    return { cam, floor: P.floor, night: P.night, sheen: sway * 2, prims, decal: heroDecals, decalKey: "hero",
      bg(x) { x.fillStyle = P.ink; x.textBaseline = "alphabetic"; x.font = `700 184px ${FONT}`; x.letterSpacing = "-6px"; x.fillText("Amine", 56, 280); x.fillText("Içame", 56, 446); x.letterSpacing = "0px"; x.fillStyle = P.soft; x.font = `400 34px ${FONT}`; x.fillText("Full stack engineer", 64, 522); x.fillText("Java/Spring and React", 64, 564); },
      top(x) { x.textBaseline = "middle"; LAYERS.forEach((l, i) => { const [a, b] = st.project(cam, [1.75, ys[i], -1.75]), v = clamp((Math.min(...ys.map((y, j) => j ? y - ys[j - 1] : 9)) - 0.5) / 0.4); if (v <= 0) return; const g = glow[i]; x.globalAlpha = v; x.strokeStyle = x.fillStyle = P.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(a + 8, b); x.lineTo(a + 34, b); x.stroke(); x.font = `${g > 0.35 ? 700 : 400} 28px ${FONT}`; x.fillText(l.name, a + 44, b + 2); }); x.globalAlpha = 1; } };
  } };
}

/* ---------------------------------------------------------------- Project scenes */
// `start` picks the first image: it is what people see when they turn animations off.
const card = (frames, start, scene, camera = {}) => theme => ({ w: 840, h: 540, frames, frame(t, st) { const P = PAPER[theme]; return { cam: { eye: [8, 8.2, 10.5], at: [0, 0.6, 0], f: 3.9, shift: [0, 0], ...camera }, floor: P.floor, night: P.night, decalKey: scene.name, ...scene((t + start) % 1, P, st) }; } });

// Isoveille: a 5 x 5 risk matrix. Corrective actions bring the red columns down, then new risks appear.
function matrix(t) {
  const prims = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const risk = (i + 1) * (5 - j) / 25, d = (i + (4 - j)) / 8 * 0.18, down = seg(t, 0.1 + d, 0.32 + d) - seg(t, 0.62 + (0.18 - d), 0.8 + (0.18 - d));
    const v = mix(risk, risk * 0.18 + 0.03, down), h = 0.14 + v * 1.55, col = v < 0.3 ? tint(C.green, C.yellow, v / 0.3) : tint(C.yellow, C.red, (v - 0.3) / 0.35);
    prims.push({ p: [(i - 2) * 1.02, h, (j - 2) * 1.02], h: [0.43, h, 0.43], r: 0.09, c: col, d: 1.1, scatter: 0.42, glow: v > 0.55 ? 0.12 : 0 });
  }
  return { prims };
}

// Teal: an AI answer arriving token by token on a screen.
const TOKENS = (() => { const out = [], rows = [[1.1, 0.7, 1.5, 0.6], [0.6, 1.4, 0.9, 0.9], [1.5, 0.8, 0.5, 1.0], [0.9, 1.2, 0.8]]; rows.forEach((r, j) => { let x = -2.68; r.forEach(v => { const w = v * 1.24; out.push({ x: x + w / 2, z: -0.72 + j * 0.8, w }); x += w + 0.17; }); }); return out; })();
function chat(t) {
  const prims = [{ p: [0, 0.14, 0.1], h: [2.95, 0.13, 2.45], r: 0.12, c: C.blue, d: 1.0, scatter: 0.4 }, { p: [1.25, 0.42, -1.72], h: [1.4, 0.13, 0.38], r: 0.12, c: "#ffffff", solid: 1 }];
  TOKENS.forEach((k, i) => { const a = 0.05 + i * 0.042, u = back((t - a) / 0.09) * (1 - seg(t, 0.86 + i * 0.004, 0.92 + i * 0.004)); if (t < a || u < 0.02) return;
    const fresh = bump(t - a - 0.04, 0.07); prims.push({ p: [k.x, 0.4 + (1 - seg(t, a, a + 0.08)) * 1.5, k.z], h: [k.w / 2 * u, 0.15 * u, 0.29 * u], r: 0.1 * u, c: tint(C.orange, C.yellow, (i % 4) / 3), d: 1, scatter: 0.55, glow: fresh * 0.9 }); });
  return { prims };
}

// E-Bank: a transfer. Both slabs move together, or not at all.
function transfer(t) {
  const prims = [], half = t < 0.5, u = (t % 0.5) * 2, A = -2.1, B = 2.1, X = k => mix(A, B, k), k = seg(u, 0.18, 0.78);
  prims.push({ p: [A, 0.13, 0], h: [1.25, 0.12, 1.25], r: 0.11, c: C.blue, d: 1.3 }, { p: [B, 0.13, 0], h: [1.25, 0.12, 1.25], r: 0.11, c: C.pink, d: 1.3 });
  const n = 3; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) prims.push({ p: [s ? B : A, 0.41 + i * 0.3, 0], h: [0.8, 0.13, 0.8], r: 0.12, c: C.yellow, d: 0.9, scatter: 0.5 });
  const y = 0.41 + n * 0.3 + Math.sin(Math.PI * k) * 1.35, x = half ? X(k) : X(1 - k), at = bump(x, 0.7);
  for (let i = 0; i < 2; i++) prims.push({ p: [x, y + i * 0.3, 0], h: [0.8, 0.13, 0.8], r: 0.12, c: tint(C.yellow, C.green, at * 1.2), d: 0.9, scatter: 0.5, glow: at * 0.7 });
  const gate = { c: C.green, d: 1.2, scatter: 0.45, glow: at * 0.6, r: 0.09 };
  prims.push({ ...gate, p: [0, 1.75, -1.25], h: [0.1, 1.75, 0.16] }, { ...gate, p: [0, 1.75, 1.25], h: [0.1, 1.75, 0.16] }, { ...gate, p: [0, 3.6, 0], h: [0.1, 0.16, 1.41] });
  return { prims };
}

// E-commerce: requests alternate between two instances. When they fail, the circuit opens and a fallback answers.
function breaker(t) {
  const prims = [], bad = seg(t, 0.46, 0.5) - seg(t, 0.86, 0.92), shut = seg(t, 0.52, 0.57) - seg(t, 0.84, 0.9), GX = 0.55;
  const box = (x, z, c, g, h = 0.5) => prims.push({ p: [x, h + 0.02, z], h: [0.72, h, 0.72], r: 0.16, c, d: 0.9, scatter: 0.4, glow: g });
  const balls = []; for (let i = 0; i < 4; i++) { const u = (t - 0.02 - i * 0.115) / 0.2; if (u > 0 && u < 1) balls.push({ u, z: i % 2 ? 1.5 : -1.5, ok: 1 }); }
  for (let i = 0; i < 2; i++) { const u = (t - 0.55 - i * 0.14) / 0.2; if (u > 0 && u < 1) balls.push({ u, z: 0, ok: 0 }); }
  const hit = [0, 0]; let src = 0;
  balls.forEach(b => { let x, z = 0, y = 0.55, c = "#ffffff"; if (b.ok) { x = mix(-2.2, 3, b.u); z = b.z * ease((x - 0.4) / 1.7); hit[b.z > 0 ? 1 : 0] += bump(b.u - 0.95, 0.12); } else { const d = b.u < 0.5; x = d ? mix(-2.2, GX - 0.4, ease(b.u * 2)) : mix(GX - 0.4, -2.2, ease(b.u * 2 - 1)); c = d ? "#ffffff" : C.orange; if (!d) src += bump(b.u - 0.95, 0.12); }
    const s = clamp(Math.min(b.u, 1 - b.u) * 12); prims.push({ ball: 1, p: [x, y + 0.1, z], r: 0.24 * s + 0.001, c, solid: 1, glow: 0.8 }); });
  box(-2.6, 0, C.blue, src * 0.7, 0.62); for (const k of [0, 1]) box(2.7, k ? 1.5 : -1.5, tint(C.green, C.red, bad), hit[k] * 0.7 + bad * 0.25);
  prims.push({ p: [GX, mix(3.0, 0.92, shut), 0], h: [0.11, 0.9, 1.5], r: 0.1, c: tint(C.orange, C.red, shut), d: 1.6, scatter: 0.4, glow: shut * 0.35 });
  for (const s of [-1, 1]) prims.push({ p: [GX, 1.95, s * 1.72], h: [0.15, 1.95, 0.13], r: 0.12, c: C.orange, d: 1.2, scatter: 0.4 });
  return { prims };
}

// Delivery platform: one trace crossing the services, each with its own database.
function trace(t) {
  const prims = [], pos = [[-2.6, 1.0], [-1.3, 1.0], [0, 1.0], [1.3, 1.0], [2.6, 1.0]], infra = [[-1.7, -1.5], [0, -1.5], [1.7, -1.5]], path = [infra[1], pos[0], pos[1], pos[2], pos[3], pos[4], infra[1]], legs = path.length - 1, u = clamp((t - 0.04) / 0.86) * legs, i = Math.min(legs - 1, Math.floor(u)), f = ease(u - i);
  const since = k => { const at = 0.04 + 0.86 * k / legs, d = t - at; return d < 0 ? bump(d, 0.02) : Math.exp(-d * 7); };
  infra.forEach(([x, z], k) => prims.push({ p: [x, 0.55, z], h: [0.6, 0.53, 0.45], r: 0.13, c: k === 1 ? C.pink : C.blue, d: 1, scatter: 0.4, glow: k === 1 ? Math.max(since(0), since(6)) * 0.9 : 0 }));
  pos.forEach(([x, z], k) => { const g = since(k + 1); prims.push({ p: [x, 0.13, z], h: [0.5, 0.11, 0.5], r: 0.1, c: C.yellow, d: 1, scatter: 0.5, glow: g * 0.5 }, { p: [x, 0.72, z], h: [0.5, 0.44, 0.5], r: 0.13, c: tint(C.green, "#7dffb8", g * 0.6), d: 1, scatter: 0.4, glow: g * 0.9 }); });
  const a = path[i], b = path[i + 1], s = seg(t, 0.01, 0.05) * (1 - seg(t, 0.9, 0.95)); if (s > 0.02) prims.push({ ball: 1, p: [mix(a[0], b[0], f), 1.42 + Math.sin(Math.PI * f) * 0.85, mix(a[1], b[1], f)], r: 0.23 * s, c: "#ffffff", solid: 1, glow: 1 });
  return { prims };
}

// AI-Rad Expert: a light sheet reads the slices and leaves a heat mark where the model looked. A drawing, not a real X-ray.
function lungs(x) { x.strokeStyle = x.fillStyle = "#ffffff"; x.lineCap = "round"; cell(x, 0, x => { for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.globalAlpha = 0.85; x.beginPath(); x.moveTo(70, -250); x.bezierCurveTo(130, -420, 300, -330, 350, -60); x.bezierCurveTo(390, 160, 390, 330, 330, 345); x.bezierCurveTo(230, 330, 120, 250, 90, 170); x.bezierCurveTo(80, 40, 60, -120, 70, -250); x.fill(); x.globalCompositeOperation = "destination-out"; x.globalAlpha = 0.55; x.lineWidth = 20; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(60, -190 + i * 110); x.quadraticCurveTo(250, -260 + i * 110, 420, -100 + i * 110); x.stroke(); } x.restore(); } x.globalAlpha = 1; x.lineWidth = 40; x.beginPath(); x.moveTo(0, -430); x.lineTo(0, -210); x.stroke(); }); }
function xray(t) {
  const prims = [], z = i => -2.4 + i * 1.2, sweep = mix(-3.3, 3.3, seg(t, 0.06, 0.6)), on = seg(t, 0.03, 0.08) * (1 - seg(t, 0.58, 0.63)), heat = seg(t, 0.45, 0.62) * (1 - seg(t, 0.9, 0.98));
  for (let i = 0; i < 5; i++) prims.push({ p: [0, 1.62, z(i)], h: [1.75, 1.6, 0.07], r: 0.06, c: [C.blue, "#2f7bff", "#36a3ff", "#4cc3ff", "#8fe0ff"][i], d: 1.6, scatter: 0.2, decal: i === 4 ? 0 : -1, glow: on * bump(z(i) - sweep, 0.4) * 0.45 });
  if (on > 0.02) prims.push({ p: [0, 1.75, sweep], h: [2.05, 1.75 * on, 0.035], r: 0.03, c: C.orange, d: 2, scatter: 0.3, glow: 0.7 * on });
  if (heat > 0.02) prims.push({ ball: 1, p: [0.8, 1.25, z(4) + 0.12], r: 0.36 * back(heat), c: C.red, d: 1.4, scatter: 0.5, glow: 0.55 + 0.25 * Math.sin(t * 40) * heat });
  return { prims, decal: lungs };
}

const SCENES = { hero, isoveille: card(72, 0, matrix), chat: card(84, 0.76, chat, { eye: [6.4, 9.6, 10.5], at: [0, 0.3, 0.1], f: 4.3 }), ebank: card(84, 0.24, transfer, { at: [0, 1.3, 0] }), breaker: card(84, 0.24, breaker, { at: [0, 1.1, 0] }), delivery: card(84, 0.45, trace, { eye: [6.5, 9, 10.5], at: [0, 0.6, 0] }), xray: card(72, 0.56, xray, { eye: [8.5, 5.6, 10], at: [0, 1.45, 0], f: 3.6 }) };
export const FILMS = Object.fromEntries(Object.entries(SCENES).flatMap(([k, f]) => ["light", "dark"].map(th => [`${k}-${th}`, f(th)])));
// The profile picture: the stack, slightly open, on a solid ground so it holds inside a circle.
FILMS.avatar = { w: 640, h: 640, frames: 1, frame() { const prims = []; LAYERS.forEach((l, i) => prims.push({ p: [0, 0.2 + i * 0.52, 0], h: [1.6, 0.16, 1.6], r: 0.14, c: l.c, d: 1.4, scatter: 0.36 })); return { cam: { eye: [8.6, 8.4, 10.6], at: [0, 1.05, 0], f: 4.6, shift: [0, 0] }, floor: "#ffffff", night: 0, prims }; } };
