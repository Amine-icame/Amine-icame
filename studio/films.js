// The films. Each one is a pure function of time (t from 0 to 1) that loops without a seam.
import { CODE } from "/studio/code.js";
import { CW, FONT, typeset } from "/studio/engine.js";

const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const seg = (t, a, b) => ease((t - a) / (b - a)), hold = (t, a, b, f = 0.03) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
/** Ink for the drawing: how bright, and how much of the accent colour. */
const ink = (v, hot = 0) => `rgb(${Math.round(clamp(v) * 255)},${Math.round(clamp(v) * clamp(hot) * 255)},0)`;
const type = (x, size, align = "center") => { x.font = `700 ${size}px ${FONT}`; x.textAlign = align; x.textBaseline = "alphabetic"; };

/* ---------------------------------------------------------------- The name */
const NAME = x => { x.fillStyle = ink(1); type(x, 280); x.letterSpacing = "-4px"; x.fillText("Amine", 598, 268); x.fillText("Içame", 598, 502); x.letterSpacing = "0px"; };
const PHRASE = `@PreAuthorize("hasAuthority('ROLE_ADMIN')")`;
let laid;
function heroText(st) { // start the code at the line that brings the phrase closest to the middle of the first word
  if (laid) return laid; const L = [...CODE.ebank, ...CODE.breaker]; let best = 1e9;
  for (let from = 0; from < L.length; from++) { const text = typeset(L, st.cols, st.rows, from); text.forEach((r, row) => { const col = r.indexOf(PHRASE); if (col < 0) return; const [a, b] = st.at(col + PHRASE.length / 2, row), d = Math.hypot(a, b - 100); if (d < best) { best = d; laid = { text, row, x0: st.at(col, row)[0] - 1, x1: st.at(col + PHRASE.length - 1, row)[0] + 1, y: b }; } }); }
  return laid;
}
const hero = theme => ({ w: 1200, h: 600, frames: 145, frame(t, st) {
  const F = heroText(st), dive = seg(t, 0.17, 0.33) * (1 - seg(t, 0.52, 0.66)), Z = 5.2, zoom = Math.exp(Math.log(Z) * dive);
  const x = mix(F.x0 + 14 * CW, F.x1 - 13 * CW, seg(t, 0.28, 0.54)), k = (1 - 1 / zoom) / (1 - 1 / Z);
  return { theme, text: F.text, draw: NAME, zoom, at: [x * k, F.y * k], focus: [F.row, F.x0, F.x1, seg(t, 0.29, 0.35) * (1 - seg(t, 0.5, 0.56))],
    open: t < 0.82 ? 1 - seg(t, 0.68, 0.82) : seg(t, 0.83, 0.985), swirl: mix(-0.9, 0.9, (t - 0.68) / 0.3), sweep: mix(-900, 900, clamp((t - 0.05) / 0.12)) };
} });

/* ---------------------------------------------------------------- Projects, each written in its own code */
const W = 1200, H = 440;
const strip = (key, seconds, scene) => theme => { let text; return { w: W, h: H, frames: Math.round(seconds * 13), frame(t, st) { text ??= typeset(CODE[key], st.cols, st.rows, 3); return { theme, text, ...scene(t) }; } }; };
const label = (x, P, s, a, b, v, hot = 0, align = "center") => { if (v < 0.02) return; x.globalAlpha = v; x.fillStyle = hot ? P.accent : P.ink; x.font = `600 34px ${FONT}`; x.textAlign = align; x.textBaseline = "middle"; const w = x.measureText(s).width; const l = align === "center" ? a - w / 2 : a; x.save(); x.globalAlpha = v * 0.94; x.fillStyle = P.page; x.fillRect(l - 14, b - 26, w + 28, 50); x.restore(); x.fillText(s, a, b + 1); x.globalAlpha = 1; };
const dot = (x, a, b, r, v, hot) => { x.fillStyle = ink(v, hot); x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };

// E-Bank: the debit and the credit are written together, or neither is.
function transfer(t) {
  const u = (t + 0.94) % 1, fail = u < 0.5;
  const debit = fail ? hold(u, 0.08, 0.42) : seg(u, 0.56, 0.6) * (1 - seg(u, 0.96, 1)), credit = fail ? 0 : seg(u, 0.76, 0.8) * (1 - seg(u, 0.96, 1));
  const go = fail ? 0.5 * (seg(u, 0.14, 0.24) - seg(u, 0.29, 0.4)) : seg(u, 0.62, 0.76), ball = fail ? hold(u, 0.12, 0.42) : hold(u, 0.6, 0.79), hot = fail ? seg(u, 0.24, 0.27) : 0;
  return { draw(x) { x.lineWidth = 12; for (const [a, v, s] of [[36, debit, "−500"], [734, credit, "+500"]]) { x.strokeStyle = ink(0.75); x.beginPath(); x.roundRect(a, 66, 430, 308, 26); x.stroke(); x.fillStyle = ink(v, hot * v); type(x, 190); x.letterSpacing = "-3px"; x.fillText(s, a + 213, 290); x.letterSpacing = "0px"; } x.fillStyle = ink(0.4); x.fillRect(472, 215, 256, 10); dot(x, mix(500, 700, go), 220, 36, ball, hot); },
    over(x, P) { label(x, P, "account A", 251, 66, 1); label(x, P, "account B", 949, 66, 1); label(x, P, "rolled back", 600, 320, fail ? hold(u, 0.25, 0.48) : 0, 1); label(x, P, "committed", 600, 320, fail ? 0 : seg(u, 0.77, 0.81) * (1 - seg(u, 0.96, 1))); } };
}

// Circuit breaker: when the product service fails, the switch opens and a fallback answer goes back.
function breaker(t) {
  const u = (t + 0.08) % 1, bad = 1 - seg(u, 0.36, 0.41) + seg(u, 0.8, 0.84), open = 1 - seg(u, 0.4, 0.47) + seg(u, 0.86, 0.93), X0 = 470, X1 = 730, Y = 236;
  const balls = []; for (const s of [0.02, 0.19]) { const k = (u - s) / 0.16; if (k > 0 && k < 1) balls.push([k < 0.5 ? mix(300, X0, ease(k * 2)) : mix(X0, 300, ease(k * 2 - 1)), k > 0.5 ? 1 : 0, clamp(Math.min(k, 1 - k) * 9)]); }
  for (const s of [0.49, 0.58, 0.67]) { const k = (u - s) / 0.14; if (k > 0 && k < 1) balls.push([mix(300, 900, k), 0, clamp(Math.min(k, 1 - k) * 9)]); }
  return { draw(x) { const box = (a, v, hot) => { x.fillStyle = ink(v, hot); x.beginPath(); x.roundRect(a, Y - 92, 230, 184, 26); x.fill(); }; box(60, 0.95, 0); box(910, 0.95, bad);
      x.lineWidth = 16; x.lineCap = "round"; x.strokeStyle = ink(0.8); x.beginPath(); x.moveTo(296, Y); x.lineTo(X0, Y); x.moveTo(X1, Y); x.lineTo(904, Y); x.stroke(); const a = -0.62 * open; x.strokeStyle = ink(1, open); x.lineWidth = 20; x.beginPath(); x.moveTo(X0, Y); x.lineTo(X0 + Math.cos(a) * (X1 - X0), Y + Math.sin(a) * (X1 - X0)); x.stroke(); dot(x, X0, Y, 18, 1, open); dot(x, X1, Y, 18, 0.9, 0); for (const [p, h, v] of balls) dot(x, p, Y, 34 * v, 1, h); },
    over(x, P) { label(x, P, "orders", 175, Y - 128, 1); label(x, P, "products", 1025, Y - 128, 1); label(x, P, "circuit open, fallback answer", 600, 384, clamp(open * 2 - 1), 1); label(x, P, "circuit closed", 600, 384, clamp(1 - open * 2)); } };
}

// Delivery platform: one request, followed through every service, as a tracing tool shows it.
const SPANS = [["gateway", 0, 1], ["identity", 0.04, 0.2], ["customer", 0.22, 0.38], ["product", 0.4, 0.54], ["order", 0.56, 0.78], ["delivery", 0.8, 0.96]];
function trace(t) {
  const u = (t + 0.84) % 1, now = clamp((u - 0.06) / 0.62), out = 1 - seg(u, 0.93, 1), X = k => 290 + k * 850;
  return { draw(x) { SPANS.forEach(([, a, b], i) => { const y = 34 + i * 64; x.fillStyle = ink(0.16); x.fillRect(X(0), y, 850, 44); const e = Math.min(b, now); if (e <= a) return; const live = now < b && u > 0.06; x.fillStyle = ink(out); x.fillRect(X(a), y, (e - a) * 850, 44); if (live) { x.fillStyle = ink(out, 1); x.fillRect(Math.max(X(a), X(e) - 40), y, Math.min(40, (e - a) * 850), 44); } }); },
    over(x, P) { SPANS.forEach(([n, a], i) => label(x, P, n, 60, 57 + i * 64, now >= a ? mix(0.45, 1, out) : 0.45, 0, "left")); } };
}

// AI-Rad Expert: the scan reads the lungs, then shows where the model looked. A drawing, not a real X-ray.
function lung(x) { x.beginPath(); x.moveTo(26, -150); x.bezierCurveTo(60, -215, 128, -190, 160, -70); x.bezierCurveTo(186, 40, 190, 150, 160, 172); x.bezierCurveTo(110, 170, 62, 132, 44, 96); x.bezierCurveTo(34, 40, 18, -70, 26, -150); x.closePath(); }
function xray(t) {
  const u = (t + 0.7) % 1, scan = mix(20, 430, seg(u, 0.05, 0.45)), on = hold(u, 0.03, 0.49), heat = seg(u, 0.42, 0.54) * (1 - seg(u, 0.93, 0.99)), breath = 1 + 0.025 * Math.sin(t * Math.PI * 4);
  return { draw(x) { for (const s of [-1, 1]) { x.save(); x.translate(880, 226); x.scale(s * breath, breath); x.fillStyle = ink(0.86); lung(x); x.fill(); x.strokeStyle = ink(0.28); x.lineWidth = 9; lung(x); x.clip(); for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(20, -120 + i * 62); x.quadraticCurveTo(120, -160 + i * 62, 210, -70 + i * 62); x.stroke(); } x.restore(); }
      x.fillStyle = ink(0.8); x.beginPath(); x.roundRect(871, 14, 18, 84, 9); x.fill();
      if (heat > 0.01) { const g = x.createRadialGradient(985, 300, 0, 985, 300, 96 * heat); g.addColorStop(0, ink(1, 1)); g.addColorStop(0.55, ink(1, 1)); g.addColorStop(1, "rgba(255,255,0,0)"); x.fillStyle = g; x.beginPath(); x.arc(985, 300, 96, 0, 7); x.fill(); }
      if (on > 0.01) { x.fillStyle = `rgba(255,255,0,${on})`; x.fillRect(660, scan - 7, 440, 14); }
      x.fillStyle = ink(1); type(x, 250, "left"); x.letterSpacing = "-6px"; x.fillText("99%", 56, 290); x.letterSpacing = "0px"; },
    over(x, P) { label(x, P, "recall on pneumonia", 74, 356, 1, 0, "left"); } };
}

const SCENES = { hero, ebank: strip("ebank", 8, transfer), breaker: strip("breaker", 8, breaker), delivery: strip("delivery", 7, trace), xray: strip("xray", 7, xray) };
export const FILMS = Object.fromEntries(Object.entries(SCENES).flatMap(([k, f]) => ["light", "dark"].map(th => [`${k}-${th}`, f(th)])));
// The profile picture: an A made of code.
FILMS.avatar = { w: 600, h: 600, frames: 1, frame(_, st) { return { theme: "dark", text: typeset(CODE.ebank, st.cols, st.rows, 40), draw(x) { x.fillStyle = ink(1); type(x, 560); x.fillText("A", 300, 492); } }; } };
