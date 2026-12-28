// Bouwt elk beeld op uit lagen: lucht, bergen, bossen, wereld, water, voorgrond en licht.
import { LEVEL } from './level.js';
import { drawAnimal, drawNpc, FIG } from './characters.js';
import { sfx } from './audio.js';
import { createGL } from './gl.js';
import { loadArt, glyphSprite } from './art.js';
import { valleyBack, valleyWorld, valleyFront } from './render-vallei.js';
import { zeeBack, zeeWorld, zeeFront, zeeLights } from './render-zee.js';
import { bergBack, bergWorld, bergFront, bergLights } from './render-berg.js';
import { wolkBack, wolkWorld, wolkFront } from './render-wolk.js';
const AREA = { wolk: [wolkBack, wolkWorld, wolkFront, null, 0.8], vallei: [valleyBack, valleyWorld, valleyFront], zee: [zeeBack, zeeWorld, zeeFront, zeeLights, 0.8], berg: [bergBack, bergWorld, bergFront, bergLights, 0.75] };

export const VIEW_H = 540;
const TOUCH = matchMedia('(pointer:coarse)').matches;
const SUN = [0.71, 96], FIXED = new URLSearchParams(location.search).has('vast');
const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const rgbCache = {}; const rgb = (h) => (rgbCache[h] ||= (() => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; })());
let still = 0;
let G, A, canvas, figs = {}, glyphs = {}, cssW = 1, cssH = 1, dpr = 1, q = 1, fast = 0, prev = 0, ready = false;

let areaNow = 'bos';
export const artArea = () => areaNow;
// wisselen van gebied: eerst de oude beelden weg, dan pas de nieuwe laden
export async function switchArea(area, onProgress) {
  if (area === areaNow) return; ready = false; const old = new Set(Object.values(A).map((s) => s.t)); old.forEach((t) => G.drop(t)); for (const k in figs) if (figs[k].t) G.drop(figs[k].t);
  figs = {}; areaNow = area; A = await loadArt(G, onProgress, area); ready = true; size();
}
export async function initRender(cv, onProgress) {
  canvas = cv; G = createGL(cv);
  if (!G) throw new Error('webgl2');
  A = await loadArt(G, onProgress, areaNow); figs = {}; glyphs = {}; ready = true; size();
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; }, { once: true });
  cv.addEventListener('webglcontextrestored', () => initRender(cv), { once: true });
}
export function setSize(w, h, d) { cssW = w; cssH = h; dpr = d; size(); }
// het scherm blijft scherp; alleen de wereld erachter krijgt een beweeglijke resolutie
function size() { if (!G) return; const s = Math.min(dpr, (TOUCH ? 900 : 1200) / cssH, (TOUCH ? 1700 : 2200) / cssW), w = Math.max(2, Math.round(cssW * s)), h = Math.max(2, Math.round(cssH * s)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } G.resize(Math.round(w * q), Math.round(h * q)); }
export const stats = () => ({ fps, scale: q, ...(G?.stats() || {}) });
// zwakker toestel: vanzelf iets minder pixels in plaats van haperen
let sum = 0, cnt = 0, calm = false, fps = 60;
function adapt(now) {
  const d = now - prev; prev = now; if (FIXED || d > 250) return;
  sum += d; if (++cnt < 40) return;
  const avg = sum / cnt; fps = Math.round(1000 / avg); sum = cnt = 0;
  if (avg > 18.6) { fast = 0; if (q > 0.5) { q = Math.max(0.5, q - (avg > 26 ? 0.2 : 0.1)); size(); } else calm = true; }
  else if (++fast > 40 && q < 1 && !calm) { q = Math.min(1, q + 0.1); fast = 0; size(); }
}

// s: sprite, o: { w,h schaal, rot, flip, sway, tint, a, fog, blur, solid }
function put(s, x, y, o = {}) {
  const { k = 1, kx = k, ky = k, rot = 0, flip = 1, sway = 0, tint, a = 1, fog = 0, blur = 0, solid = 1 } = o;
  const l = -s.ax * kx * flip, t = -s.ay * ky, r = l + s.w * kx * flip, b = t + s.h * ky, v = VERT, reach = Math.max(Math.abs(l), Math.abs(r)) + Math.abs(sway) + (rot ? Math.max(-t, b) : 0);
  if (x + reach < vx0 - 4 || x - reach > vx1 + 4) return;
  const cs = rot ? Math.cos(rot) : 1, sn = rot ? Math.sin(rot) : 0, ls = l + sway, rs = r + sway;
  v[0] = x + ls * cs - t * sn; v[1] = y + ls * sn + t * cs; v[2] = x + rs * cs - t * sn; v[3] = y + rs * sn + t * cs;
  v[4] = x + r * cs - b * sn; v[5] = y + r * sn + b * cs; v[6] = x + l * cs - b * sn; v[7] = y + l * sn + b * cs;
  const c = tint || WHITE; G.quad(s.t, v, s.uv || FULL, c[0], c[1], c[2], a, fog * 0.86, blur, solid);
}
const land = LEVEL.solids.filter((g) => !g.block && !g.hidden).sort((a, b) => a.x - b.x), PONDS = land.slice(1).map((g, i) => [land[i].x + land[i].w, g.x]);
const VERT = new Float32Array(8), WHITE = [1, 1, 1], FULL = [0, 0, 1, 1]; let vx0 = 0, vx1 = 0;
const light = (x, y, r, c, a = 1, solid = 0) => put(A.glow, x, y, { k: r / 64, tint: c, a, solid });
function strip(s, off, x0, x1, y, o = {}) { const k = o.k || 1, w = s.w * k, u0 = (x0 + off) / w, t = y - s.ay * k; G.quad(s.t, [x0, t, x1, t, x1, t + s.h * k, x0, t + s.h * k], [u0, 0, u0 + (x1 - x0) / w, 1], ...(o.tint || WHITE), o.a ?? 1, o.fog || 0, o.blur || 0, 1); }
function each(cam, w, f, gap, fn) { const off = cam * f; for (let i = Math.floor((off - 300) / gap); i * gap - off < w + 300; i++) fn(i * gap - off + (rnd(i) - 0.5) * gap * 0.5, i); }
function figure(id, x, y, paint, k = 1.14) { let f = figs[id]; if (!f) { const cv = document.createElement('canvas'); cv.width = FIG.BW; cv.height = FIG.BH; f = figs[id] = { cv, c: cv.getContext('2d'), t: null, w: FIG.BW / FIG.S, h: FIG.BH / FIG.S, ax: FIG.OX, ay: FIG.OY }; f.c.scale(FIG.S, FIG.S); } if (x < vx0 - 90 || x > vx1 + 90) return; // bijfiguren hoeven maar elk derde beeld opnieuw getekend te worden
  f.n = (f.n ?? id.length) + 1; if (!f.t || id === 'hero' || (id === 'shadeling' && f.n % 2) || f.n % 3 === 0) { f.c.clearRect(0, 0, 200, 200); paint(f.c, FIG.OX, FIG.OY); if (f.t) G.update(f.t, f.cv); else f.t = G.texture(f.cv, { mip: false }); } put(f, x, y, { k }); }

const DECO = [['tent', 300, 1, 1], ['arrow', 640, 1, 1], ['birdhouse', 1160, 1, 1], ['log', 1255, 0.9, 1], ['picnic', 3010, 1, 1], ['arrow', 3290, 0.9, 1], ['birdhouse', 4010, 1, -1], ['log', 4440, 0.9, -1], ['arrow', 5075, 0.95, 1], ['birdhouse', 5190, 0.9, 1], ['picnic', 6480, 1, -1], ['log', 6600, 1, 1], ['arrow', 7050, 1, 1], ['tent', 7760, 0.9, -1]];
// vogels scharrelen rond, vliegen op als je dichtbij komt en keren later terug
const FLOCK = [230, 420, 575, 1110, 1230, 2990, 3035, 3300, 4300, 4460, 5120, 5165, 6420, 6520, 6565, 7090, 7700, 7830].map((x, i) => ({ x, k: i % 3, up: -99, d: 1 }));
function birds(p, t) {
  for (const b of FLOCK) {
    if (b.x < vx0 - 500 || b.x > vx1 + 500) { b.up = -99; continue; }
    if (b.up > t) b.up = -99;
    const u = t - b.up; if (u > 9 && Math.abs(p.x - b.x) < 95 && p.y > 330 && Math.abs(p.vx) > 30) { b.up = t; b.d = p.x < b.x ? 1 : -1; sfx('vlieg', 0, 0.8); continue; }
    if (u < 2.6) { const e = u * u * 60 + u * 60; put(A[`bird${b.k}${Math.floor(t * 11 + b.x) % 2 + 1}`], b.x + b.d * u * 170, 428 - e, { flip: b.d }); continue; }
    if (u < 7.4) continue;
    if (u < 9) { const v = (9 - u) / 1.6; put(A[`bird${b.k}${Math.floor(t * 9 + b.x) % 2 + 1}`], b.x - b.d * v * 260, 428 - v * v * 260, { flip: b.d }); continue; }
    const h = Math.max(0, Math.sin(t * 2.3 + b.x)) > 0.86 ? Math.abs(Math.sin(t * 14)) * 7 : 0, peck = Math.sin(t * 1.1 + b.x * 0.7) > 0.7 ? 0.5 * Math.abs(Math.sin(t * 8)) : 0, fl = Math.sin(t * 0.4 + b.x) > 0 ? 1 : -1;
    put(A[`bird${b.k}0`], b.x, 429 - h, { flip: fl, rot: peck * fl });
  }
}
// waar op het scherm (in css-pixels) ligt een punt uit de wereld?
export function toScreen(state, w, x, y) {
  const z = state.zoom || 1, f = cssW / w, fxp = Math.max(0, Math.min(w, state.player.x - state.cam)), sy = (y - state.camY - 450) * z + 450 - (state.lift || 0);
  return [((x - state.cam - fxp) * z + fxp) * f, cssH - (VIEW_H - sy) * f];
}
export function render(state, w, settings) {
  if (!ready || window.__ww.draw === false) return; adapt(performance.now());
  const { cam, camY, t, s, player, fx, bloom } = state, low = settings.lowQuality || calm, H = cssH / (cssW / w), top = VIEW_H - H;
  const z = state.zoom || 1, fxp = Math.max(0, Math.min(w, player.x - cam)), fy = 450, lift = (state.lift || 0), toX = (x) => (x - fxp) * z + fxp, toY = (y) => (y - fy) * z + fy - lift, U = (x) => toX(x) / w, V = (y) => (VIEW_H - toY(y)) / H;
  const base = [2 * z / w, -2 * z / H, 2 * (fxp - fxp * z) / w - 1, 2 * (VIEW_H - fy + fy * z + lift) / H - 1];
  G.begin(base, [0.8, 0.91, 0.93]); vx0 = 0; vx1 = w;
  // kleurgolf vanuit de Hartboom
  const own = AREA[state.area], sea = state.area === 'zee', valley = state.area !== 'bos', tr = valley ? state.wavePt : LEVEL.tree, full = bloom >= 1 ? 1 : 0, waveW = bloom > 0 && !full ? Math.pow(bloom, 1.5) * 2300 : 0;
  const heroR = valley ? state.glow() : 105 + s.sparks.length * 9 + (s.bridge ? 25 : 0) + (s.seed ? 40 : 0) + (s.cloud ? 120 : state.cloud.hits * 45);
  const alive = (x, y) => (full ? 1 : Math.max(waveW ? smooth(-40, 140, waveW - Math.hypot(x - tr.x, y - (valley ? tr.y : 330))) : 0, smooth(heroR + 40, heroR * 0.45, Math.hypot(x - player.x, y - player.y))));
  const gold = [1, 0.86, 0.5], wind = (i, k = 1) => (Math.sin(t * 0.9 + i * 1.7) + Math.sin(t * 2.1 + i) * 0.35) * k;

  const sx = w * SUN[0], Y = (f) => -camY * f, sy = SUN[1] + Y(0.03), seen = (a, b) => b > vx0 && a < vx1;
  const e = { G, A, state, s, t, cam, camY, w, H, top, low, bloom, player, wind, Y, sx, sy, seen, alive, gold, full, put, light, strip, each, figure, smooth, rnd, rgb, WHITE, FULL, sparks };
  function sparks() {
    state.level.sparks.forEach(([x, y0], i) => { if (state.prog.sparks.includes(i) || x < vx0 - 60 || x > vx1 + 60) return; const y = y0 + Math.sin(t * 2 + i) * 4; light(x, y, 46 + Math.sin(t * 3 + i) * 5, [1, 0.8, 0.34], 0.62, 0.3); put(A.flare, x, y, { k: 0.62 + 0.12 * Math.sin(t * 4 + i), rot: t * 0.5 + i, tint: [1, 0.94, 0.7], a: 0.8, solid: 0 }); put(A.spark, x, y, { kx: Math.cos(t * 1.8 + i) * 0.35 + 0.65, k: 1 }); for (let j = 0; j < 3; j++) { const a = t * 1.6 + j * 2.09 + i; light(x + Math.cos(a) * 19, y + Math.sin(a) * 8, 5, [1, 0.95, 0.7], 0.9); } });
  }
  // --- lucht en verte ---
  if (own) own[0](e); else {
  let sk = A.sky; G.quad(sk.t, [0, top, w, top, w, VIEW_H, 0, VIEW_H], FULL, 1, 1, 1, 1, 0, 0, 1);
  put(A.sun, sx, sy, { k: 1.3, a: 0.62, solid: 0.4 }); put(A.sun, sx, sy, { k: 0.5, a: 0.9, solid: 0.7 });
  for (let i = 0; i < 6; i++) { const span = w + 500, x = ((i * 330 + t * (3 + i % 3) - cam * 0.03) % span + span) % span - 250; put(A['cloud' + i % 2], x, 60 + rnd(i) * 150 + Y(0.05) + Math.min(0, top) * 0.3, { k: 0.7 + rnd(i + 5) * 0.7, a: 0.85 }); }
  strip(A.mountains, cam * 0.06, 0, w, 470 + Y(0.08), { k: 0.95 });
  each(cam, w, 0.1, 620, (x, i) => put(A['isle' + ((i % 2) + 2) % 2], x + 120, 175 + rnd(i + 4) * 60 + Math.sin(t * 0.45 + i) * 7 + Y(0.1), { k: 0.72 + rnd(i) * 0.25, fog: 0.26 }));
  if (!low) each(cam - t * 10, w, 0.12, 420, (x, i) => put(A.mist, x, 400 + Y(0.12), { kx: 1.7, ky: 1.2, a: 0.6, tint: [1, 0.96, 0.86] }));
  const T3 = ['treeB', 'treeA', 'treeB', 'treeC'];
  each(cam, w, 0.2, 175, (x, i) => put(A[T3[((i % 4) + 4) % 4]], x, 476 + Y(0.2), { k: 0.5 + rnd(i + 2) * 0.22, fog: 0.72, blur: 0.8 }));
  each(cam - t * 14, w, 0.24, 380, (x) => put(A.mist, x, 440 + Y(0.24), { kx: 1.6, ky: 1.5, a: 0.75, tint: [0.92, 1, 0.94] }));
  each(cam, w, 0.36, 340, (x, i) => put(A[T3[(((i * 3) % 4) + 4) % 4]], x, 486 + Y(0.36), { k: 0.74 + rnd(i + 8) * 0.26, fog: 0.46, blur: 0.4, sway: wind(i, 3), flip: rnd(i + 1) > 0.5 ? 1 : -1 }));
  G.farDone(); // alles hierboven is mistig en ver: halve resolutie volstaat
  // schuine zonnebundels tussen de bomen
  if (!low) for (let i = 0; i < 7; i++) { const x = ((i * 190 - cam * 0.3) % (w + 300) + w + 300) % (w + 300) - 60, a = (0.1 + 0.07 * Math.sin(t * 0.5 + i * 2)) * (0.6 + bloom * 0.6); put(A.glow, x - 70, 230, { kx: 0.55 + rnd(i) * 0.5, ky: 5.4, rot: 0.42, tint: [1, 0.9, 0.62], a, solid: 0 }); }
  each(cam - t * 20, w, 0.45, 430, (x) => put(A.mist, x, 452 + Y(0.45), { kx: 1.7, ky: 1.3, a: 0.6, tint: [0.86, 1, 0.92] }));
  each(cam, w, 0.6, 520, (x, i) => { const g = rnd(i + 31) > 0.55; put(g ? A.giant : A[i % 2 ? 'treeA' : 'treeC'], x, 480 + Y(0.6), { k: g ? 0.86 : 0.95 + rnd(i) * 0.2, fog: 0.2, sway: g ? 0 : wind(i, 5), flip: rnd(i + 6) > 0.5 ? 1 : -1 }); });
  each(cam, w, 0.7, 215, (x, i) => put(A[['bushA', 'bushC', 'bushB', 'bushA'][((i % 4) + 4) % 4]], x, 452 + Y(0.7), { k: 0.9 + rnd(i + 3) * 0.5, fog: 0.13, sway: wind(i, 3) }));
  strip(A.bank, cam * 0.82, 0, w, 446 + Y(0.82), { fog: 0.05 });
  if (!low) for (let i = 0; i < 46; i++) { const d = 0.3 + rnd(i) * 0.6, span = w + 80, x = ((rnd(i + 9) * span * 3 + Math.sin(t * 0.5 + i) * 30 - cam * d) % span + span) % span - 40, y = 190 + rnd(i + 17) * 260 + Math.sin(t * 0.8 + i * 2) * 18, p = Math.pow(Math.max(0, Math.sin(t * (0.7 + rnd(i + 2)) + i * 3)), 2); light(x, y, 5 + d * 7, i % 3 ? [1, 0.92, 0.5] : [0.55, 1, 0.9], p * 0.9, 0.35); }

  }
  // --- de wereld zelf ---
  const wv = [base[0], base[1], base[2] - cam * base[0], base[3] - camY * base[1]]; G.setView(wv); vx0 = cam; vx1 = cam + w;
  if (own) own[1](e); else {
  if (vx1 > 1700 && vx0 < 2560) { // dorpsleven: schoorstenen, hekjes en was aan de lijn
    LEVEL.houses.forEach((x, i) => put(A.chimney, x + 40, i === 1 ? 276 : 262, { rot: 0.06 }));
    for (const x of [1888, 2068, 2310]) put(A.fence, x, 434);
  }
  LEVEL.houses.forEach((x, i) => { put(A['house' + i % 3], x, 432, { k: i === 1 ? 0.86 : 1, flip: i % 2 ? -1 : 1 }); for (let j = 0; j < 4; j++) { const u = (t * 0.16 + j / 4 + i * 0.3) % 1; put(A.glow, x + 34 + Math.sin(u * 5 + i) * 9, 236 - u * 80, { k: 0.12 + u * 0.34, tint: [0.95, 0.95, 1], a: 0.3 * (1 - u), solid: 0.6 }); } G.setKeep(1); const hk = i === 1 ? 0.86 : 1, hf = i % 2 ? -1 : 1; for (const [wx, wy, r] of [[24, -52, 26], [-24, -78, 21], [9, -140, 25]]) light(x + wx * hk * hf, 432 + wy * hk, r + Math.sin(t * 3 + wx) * 1.2, [1, 0.74, 0.3], 0.8, 0.75); G.setKeep(0); });
  if (vx1 > 1700 && vx0 < 2560) {
    const a = 1826, b = 1938, y = 326; for (const x of [a, b]) put(A.pole, x, 434); for (let i = 0; i < 10; i++) { const u = (i + 0.5) / 10; put(A.glow, a + (b - a) * u, y + 4 + Math.sin(u * Math.PI) * 7, { kx: 0.13, ky: 0.022, tint: [0.98, 0.94, 0.9], rot: Math.cos(u * Math.PI) * 0.2 }); }
    [0, 1, 2].forEach((k) => { const u = 0.2 + k * 0.3; put(A['cloth' + [0, 3, 1][k]], a + (b - a) * u, y + 5 + Math.sin(u * Math.PI) * 7, { k: 0.86, rot: Math.sin(t * 1.6 + k) * 0.09 + 0.04, sway: 0 }); });
  }
  G.setKeep(1); for (const x of [1330, 1790, 2215, 2470, 2935, 3270, 3945, 4470, 5110, 6260, 7110]) { put(A.lantern, x, 432, { flip: x === 2470 || x === 1330 ? 1 : -1 }); light(x + (x === 2470 || x === 1330 ? 17 : -17), 352, 58 + Math.sin(t * 7 + x) * 2.5, [1, 0.72, 0.32], 0.5, 0.25); } G.setKeep(0);
  // aankleding langs het pad
  G.setKeep(0.4); for (const [n, x, k, fl] of DECO) if (x > vx0 - 120 && x < vx1 + 120) put(A[n], x, 433, { k, flip: fl }); G.setKeep(0);
  // Hartboom
  const pulse = 1 + Math.max(0, Math.sin(t * (s.restored ? 2.6 : 1.3))) * 0.07;
  if (bloom > 0) light(tr.x, 200, 330, [1, 0.62, 0.72], Math.min(1, bloom * 2) * 0.3);
  const crownAt = [[-158, -282, 0], [160, -286, 1], [-206, -250, 2], [208, -254, 0], [-72, -330, 1], [80, -336, 0], [0, -372, 2], [-128, -246, 2], [132, -248, 1], [0, -302, 0]];
  put(A.heartTrunk, tr.x, 432); crownAt.forEach(([dx, dy, k], i) => blossom(dx, dy, k, i));
  function blossom(dx, dy, k, i) { const g = smooth(0.05 + i * 0.035, 0.3 + i * 0.035, bloom); if (g > 0.01) put(A['bloom' + k], tr.x + dx, tr.y + dy, { k: g * (0.98 + 0.06 * Math.sin(g * 9)) * (0.92 + (i % 3) * 0.08), sway: wind(i, 4), flip: i % 2 ? -1 : 1 }); }
  put(A['face' + (bloom > 0.06 ? 1 : 0)], tr.x, tr.y - 186); G.setKeep(1);
  light(tr.x, tr.y - 98, 96 * pulse, [1, 0.35, 0.45], s.restored ? 0.9 : 0.34, 0.12); put(A.heart, tr.x, tr.y - 98, { k: pulse * 0.92, tint: s.restored ? WHITE : [0.62, 0.55, 0.7] }); G.setKeep(0);
  // boomholte
  put(A.giant, 664, 436, { k: 0.8, kx: 0.62 }); put(A.hollow, 778, 104, { sway: wind(1, 2) }); light(770, 118, 120, gold, 0.28 * (1 - state.cover));
  // grond
  for (const g of LEVEL.solids) if (!g.block && !g.hidden) { const a = Math.max(vx0 - 2, g.x), b = Math.min(vx1 + 2, g.x + g.w); if (b > a) strip(A.ground, 0, a, b, g.y, {}); for (const [x, f] of [[g.x, -1], [g.x + g.w, 1]]) if (x > 0 && x < LEVEL.width) put(A.cliff, x, g.y, { flip: f }); }
  G.setKeep(0.8); for (const g of LEVEL.solids) if (g.block) put(A[g.block], g.x, g.y);
  for (const p of LEVEL.ledges) { const mx = p.x + p.w / 2, on = Math.abs(player.x - mx) < p.w / 2 && player.y === p.y ? 1 : 0; if (p.kind === 'shroom') put(A.shroomLedge, mx, p.y, { ky: Math.min(1, (430 - p.y + 26) / 270), kx: p.w / 112 }); else if (p.kind === 'stone') put(A.stone, mx, p.y, { kx: p.w / 90 }); else put(A['branch' + p.w], p.x, p.y, { rot: on * 0.006 }); }
  G.setKeep(0);
  // gras en bloemen: bloemen gaan open waar kleur is
  for (const g of LEVEL.solids) { const gap = 23, big = !g.block && !g.hidden; for (let i = Math.max(1, Math.floor((vx0 - g.x) / gap) - 1); i * gap < g.w - 14 && g.x + i * gap < vx1 + 30; i++) { const n = i + g.x, x = g.x + i * gap + rnd(n) * 14, push = Math.max(0, 1 - Math.abs(x - player.x) / 34) * (Math.abs(player.y - g.y) < 20 ? 1 : 0) * Math.sign(x - player.x || 1) * 12, r = rnd(n + 40);
    if (r < 0.42) put(A.grass, x, g.y + 5, { k: 0.55 + rnd(n + 3) * 0.55, sway: wind(n * 0.3, 3) + push }); else if (big && r > 0.93) put(A.glowbell, x, g.y + 4, { k: 0.75 + rnd(n) * 0.3, sway: wind(n, 3) + push });
    if (r > 0.36 && r < 0.93) { const k = alive(x, g.y) * (0.5 + rnd(n + 7) * 0.45); if (k > 0.03) put(A['flower' + Math.floor(rnd(n + 11) * 4)], x + 5, g.y + 4, { k, sway: wind(n, 2.5) + push }); } } }
  // brug
  const br = LEVEL.bridge, gr = state.bridgeGrow; G.setKeep(1); if (gr > 0) { const n = 10; for (let i = 0; i < n; i++) { const u = smooth(i / n, i / n + 0.16, gr); if (u > 0) { put(A.plank, br.x + i * 40 + 20 * (1 - u), br.y, { k: u, rot: (1 - u) * 0.8 }); if (u < 1) light(br.x + i * 40 + 20, br.y, 60, gold, 1 - u); } } for (const e of [br.x - 6, br.x + br.w * gr]) put(A.bushA, e, br.y + 8, { k: 0.24 }); for (let i = 0; i < 9; i++) if (gr > i / 9) put(A['flower' + i % 4], br.x + 22 + i * 44, br.y + 5, { k: 0.45, sway: wind(i, 1.5) }); }
  // --- dingen die altijd kleur houden ---
  G.setKeep(1);
  // lampjesslinger in het dorp, na het helpen van Moe Muis
  if (s.plush === 2 && seen(1760, 2450)) for (let i = 0; i <= 26; i++) { const u = i / 26 * 3, k = u % 1, x = 1770 + i * 25.5, y = 268 + Math.sin(k * Math.PI) * 34 + Math.sin(t * 1.4 + i) * 1.5, c = [[1, 0.8, 0.35], [1, 0.5, 0.7], [0.5, 0.9, 1], [0.7, 1, 0.5]][i % 4]; light(x, y, 26 + Math.sin(t * 3 + i * 2) * 4, c, 1, 0.45); put(A.glow, x, y, { k: 0.14, tint: [1, 1, 0.92] }); }
  // lichtpuzzel
  const Q = LEVEL.light; if (seen(4440, 5140)) {
    put(A.lamp, 4508, 432); light(4508, 380, 80 + Math.sin(t * 2) * 6, [0.6, 0.9, 1], 0.5);
    const open = s.mirrors ? smooth(1, 0.4, state.gate) : 0; if (state.gate > 0.02) { G.setKeep(0.5); put(A.gate, Q.gate, 434 - (1 - state.gate) * 420, { a: Math.min(1, state.gate * 2), sway: wind(2, 3) }); G.setKeep(1); }
    put(A.windflower, Q.flower[0], 434, { k: 0.42 + 0.5 * open, tint: open ? WHITE : [0.75, 0.7, 0.95], sway: wind(5, 3) }); if (open) light(Q.flower[0], 360, 110, [1, 0.65, 0.9], 0.5 * open);
    for (let i = 1; i < state.beam.length; i++) { const [x0, y0] = state.beam[i - 1], [x1, y1] = state.beam[i], l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; for (const [w2, al] of [[0.3, 0.55], [0.1, 1]]) put(A.beam, mx, my, { kx: l / 64, ky: w2 * (1 + Math.sin(t * 7) * 0.06), rot: a, tint: w2 > 0.2 ? [0.55, 0.85, 1] : WHITE, a: al, solid: 0.1 }); for (let j = 0; j < l / 60; j++) { const u = ((t * 1.6 + j) * 60 % l) / l; light(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 9, WHITE, 0.8); } light(x1, y1, 34, [0.7, 0.92, 1], 0.7); }
    Q.mirrors.forEach((m, i) => { put(A.stand, m.x, m.feet + 2, { ky: 0.85 }); const h = state.lightHint === i; light(m.x, m.y, h ? 62 + Math.sin(t * 6) * 14 : 44, h ? gold : [0.8, 0.85, 1], h ? 0.9 : 0.35); put(A.mirror, m.x, m.y, { rot: -state.angles[i] * Math.PI / 4, k: 0.86 }); });
  }
  // waterrad en lift
  const M = LEVEL.mill; if (seen(5180, 6160)) {
    const tl = -0.2 + 0.4 * smooth(0, 0.6, state.mill), [gx, gy] = M.gutter, sd = tl > 0 ? 1 : -1, ex = gx + sd * 100, ey = gy + 100 * Math.abs(Math.sin(tl)), to = sd > 0 ? M.wheel[1] - 48 : 428;
    const pour = (x, y0, y1) => { put(A.fall, x, y0, { ky: (y1 - y0) / 200, a: 0.9, solid: 0.8 }); for (let j = 0; j < 7; j++) { const u = (t * 1.5 + j / 7) % 1; light(x + Math.sin(j * 9) * 8, y0 + (y1 - y0) * u, 9, [0.85, 0.97, 1], 0.7); } light(x, y1, 34 + Math.sin(t * 9) * 5, [0.8, 0.95, 1], 0.7, 0.3); };
    G.setKeep(0.7); pour(gx - 30, -120, gy - 6); if (Math.abs(tl) > 0.03) pour(ex, ey, to);
    put(A.glow, M.bowl, 290, { kx: 0.03, ky: 2.1, tint: [0.45, 0.3, 0.22] }); put(A.gutter, gx, gy, { rot: tl }); put(A.wheel, M.wheel[0], M.wheel[1], { rot: state.wheel }); put(A.stand, M.wheel[0], 432, { ky: 1.7, kx: 1.2 });
    G.setKeep(1); put(A.bowl, M.bowl, 428); if (!s.mill) light(M.bowl, 424, 52 + Math.sin(t * 3) * 8, gold, 0.6);
    put(A.acorn, state.acorn.x, 430 - 27 + (s.mill ? 12 : 0), { rot: state.acorn.spin });
    // rots met verborgen grot
    G.setKeep(0.5); if (state.cave > 0.02) put(A.caveroom, 5850, 130); if (state.cave < 0.98) put(A.rockwall, 5850, 130, { a: 1 - state.cave * 0.94 }); G.setKeep(0.8); put(A.cliffTop, 5850, 130); G.setKeep(1);
    if (!s.trail) { light(LEVEL.cave.x, 392, 70 + Math.sin(t * 3) * 8, [0.6, 0.9, 1], 0.7 * state.cave); put(A.flare, LEVEL.cave.x, 392, { k: 1.5, rot: t * 0.4, tint: [0.8, 0.95, 1], a: state.cave, solid: 0 }); put(A.spark, LEVEL.cave.x, 392 + Math.sin(t * 2) * 4, { k: 1.3, a: state.cave }); light(6112, 400, 26 + Math.sin(t * 4) * 8, [0.6, 0.9, 1], 0.8 * (1 - state.cave)); }
    const lf = state.elevator; put(A.lift, lf.x + lf.w / 2, lf.y); if (state.mill > 0) light(lf.x + lf.w / 2, lf.y + 14, 70, [1, 0.65, 0.88], 0.35);
  }
  if (!s.plush) { const { x, y } = LEVEL.plush; light(x, y, 50 + Math.sin(t * 3) * 6, [1, 0.8, 0.5], 0.6); put(A.plush, x, y + 4, { rot: Math.sin(t * 1.5) * 0.1 }); }
  const sg = LEVEL.sign; put(A.signpost, sg.x, sg.y + 2); LEVEL.order.forEach((k, i) => { put(A['sym_' + k], sg.x - 40 + i * 40, sg.y - 94, { k: 0.95 }); if (i < 2) put(A.glow, sg.x - 20 + i * 40, sg.y - 94, { k: 0.07, tint: [0.45, 0.25, 0.2] }); });
  LEVEL.mushrooms.forEach((m, i) => { const lit = s.bridge || state.seq.includes(m.symbol), b = Math.max(0, state.bounce[i]), sq = Math.sin(b * 9) * b * 0.2, col = rgb(m.color), h = state.hint === m.symbol; light(m.x, m.y - 46, (lit ? 88 : 60) + (h ? 28 + Math.sin(t * 6) * 12 : Math.sin(t * 2 + i) * 4) + b * 40, col, lit || h ? 0.5 : 0.2, 0.15); put(A['note_' + m.symbol], m.x, m.y + 2, { kx: 1 + sq, ky: 1 - sq }); if (b > 0) put(A.flare, m.x, m.y - 50, { k: 1 + (1 - b) * 2, a: b, tint: col, solid: 0 }); });
  { const span = 330, u = (t * 16) % (span * 2), x = 1985 + (u < span ? u : span * 2 - u); figure('snail', x, 431, (c, a, b) => drawNpc(c, 'snail', a, b, t, { dir: u < span ? 1 : -1 }), 0.95); }
  LEVEL.npcs.forEach((n) => figure(n.id, n.x, n.y + 1, (c, x, y) => drawNpc(c, n.id, x, y, t)));
  if (s.restored && bloom > 0.35) { figure('owl2', tr.x - 172, 431, (c, x, y) => drawNpc(c, 'owl', x, y, t)); figure('hog2', tr.x + 158, 431 - Math.abs(Math.sin(t * 4)) * 15, (c, x, y) => drawNpc(c, 'hog', x, y, t)); }
  sparks();
  if (!s.seed && !s.restored) { const { x } = LEVEL.seed, y = LEVEL.seed.y + Math.sin(t * 2) * 4; light(x, y, 100 + Math.sin(t * 3) * 10, [0.62, 1, 0.4], 0.75, 0.2); put(A.flare, x, y, { k: 1.4, rot: t * 0.3, tint: [0.85, 1, 0.6], a: 0.8, solid: 0 }); put(A.seed, x, y); }
  if (!s.crownFound) { light(LEVEL.crown.x, LEVEL.crown.y, 60, [1, 0.6, 0.8], 0.5); put(A.crown, LEVEL.crown.x, LEVEL.crown.y + 14 + Math.sin(t * 2) * 3, { k: 0.95 }); }
  // windbloem met de vleugels
  const wf = LEVEL.windflower; put(A.windflower, wf.x, wf.y + 2, { sway: wind(3, 4), k: 1.05 });
  if (!s.wings) { const y = 330 + Math.sin(t * 2) * 6; light(wf.x, y, 120 + Math.sin(t * 3) * 10, [1, 0.6, 0.9], 0.6, 0.2); put(A.flare, wf.x, y, { k: 1.5, rot: t * 0.3, tint: [1, 0.8, 0.95], a: 0.8, solid: 0 }); const fl = 0.35 + 0.65 * Math.abs(Math.sin(t * 5)); for (const e of [-1, 1]) put(A.wing, wf.x, y, { k: 1.5, kx: 1.5 * fl, flip: e, rot: e * -0.1 }); }
  // schaduwbolletje
  const sh = state.shade, dizzy = sh.mode === 'dizzy' && !sh.friend; if (sh.x > vx0 - 90 && sh.x < vx1 + 90) {
    G.setKeep(0); put(A.glow, sh.x, 433, { kx: 0.5, ky: 0.09, tint: [0.03, 0.03, 0.12], a: 0.6 }); G.setKeep(1);
    light(sh.x, sh.y - 26, 78, sh.friend ? [1, 0.82, 0.35] : sh.mode === 'warn' ? [1, 0.45, 0.6] : [0.62, 0.4, 1], sh.friend ? 0.6 : 0.42, 0.15);
    figure('shadeling', sh.x, sh.y + 1, (c, x, y) => drawNpc(c, 'shade', x, y, t, { mode: sh.mode, dir: sh.dir, laugh: sh.laugh, friend: sh.friend, spin: sh.time * 14 }), 1.2);
    if (dizzy) for (let i = 0; i < 3; i++) { const a = t * 3.4 + i * 2.09; put(A.spark, sh.x + Math.cos(a) * 26, 374 + Math.sin(a) * 6, { k: 0.5 }); }
  }
  // Mopperwolk
  const cl = state.cloud; if (!s.restored && seen(cl.x - 160, cl.x + 160) || s.cloud && seen(cl.x - 160, cl.x + 160)) {
    const glad = cl.mode === 'happy', tired = cl.mode === 'tired', by = cl.y + Math.sin(t * 1.8) * 5;
    if (cl.mode === 'aim' && cl.aim) for (const x of cl.aim) { const u = Math.min(1, cl.time); const pl = 0.7 + 0.3 * Math.sin(t * 14); put(A.beam, x, (by + 430) / 2, { kx: (430 - by) / 64, ky: 0.95, rot: Math.PI / 2, tint: [1, 0.45, 0.6], a: 0.75 * u, solid: 0.6 }); put(A.warn, x, 424, { k: (0.5 + 0.5 * u) * (0.94 + pl * 0.08) }); }
    for (const d of cl.drops) { put(A.warn, d.x, 424); put(A.puff, d.x, d.y, { kx: 0.95, ky: 1.1, rot: Math.sin(t * 9) * 0.08 }); }
    light(cl.x, by, 170, glad ? [1, 0.9, 1] : tired ? [1, 0.85, 0.5] : [0.5, 0.55, 0.95], glad ? 0.5 : 0.4);
    figure('cloudling', cl.x, by + 100, (c, x, y) => drawNpc(c, 'cloud', x, y, t, { mood: glad ? 'happy' : tired ? 'tired' : 'grumpy', laugh: cl.laugh }), 2.1);
    if (tired) for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * 2.09; put(A.spark, cl.x + Math.cos(a) * 62, by - 68 + Math.sin(a) * 9, { k: 0.6 }); }
  }
  if (s.plush === 1) put(A.plush, player.x - player.face * 26, player.y - 40, { k: 0.62, rot: Math.sin(t * 3) * 0.1 });
  if (seen(LEVEL.train - 200, LEVEL.train + 200)) { G.setKeep(s.restored ? 1 : 0.3); put(A.station, LEVEL.train - 6, 434); put(A.loc, LEVEL.train + 4, 434 + (s.restored ? Math.sin(t * 9) * 0.8 : 0), { k: 0.9 }); if (s.restored) for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i / 4) % 1; put(A.glow, LEVEL.train + 44 + u * 14, 340 - u * 60, { k: 0.1 + u * 0.3, a: 0.5 * (1 - u), solid: 0.7 }); } G.setKeep(1); }
  birds(player, t);
  }
  G.setKeep(1);
  // held
  const hy = player.y - 34; if (!low) light(player.x, hy, 96, [1, 0.8, 0.5], 0.07);
  G.setKeep(0); const gy = state.steps.reduce((m, g) => (player.x > g.x && player.x < g.x + g.w && g.y >= player.y - 2 ? Math.min(m, g.y) : m), 999); if (gy < 900 && !sea) put(A.glow, player.x, gy + 3, { kx: 0.44 - Math.min(0.24, (gy - player.y) / 500), ky: 0.09, tint: [0.03, 0.03, 0.12], a: 0.62 }); G.setKeep(1);
  if (s.seed && !valley) { const a = t * 1.5, x = player.x - player.face * 30 + Math.cos(a) * 5, y = player.y - 74 + Math.sin(a * 1.4) * 5; light(x, y, 46, [0.62, 1, 0.4], 0.7); put(A.seed, x, y, { k: 0.55 }); }
  if (player.glide > 0.02) { const u = player.glide; put(A.parasol, player.x + player.face * 6, player.y - 66, { k: 0.5 + 0.5 * u, kx: 0.3 + 0.7 * u, rot: Math.sin(t * 2.4) * 0.07 + player.vx * 0.0004, flip: player.face }); }
  if (player.wing > 0) { const u = Math.min(1, player.wing * 4), fl = 0.4 + 0.6 * Math.abs(Math.sin(t * 24)), bx = player.x - player.face * 7, by = player.y - 40; light(bx, by, 130, [1, 0.6, 0.9], u * 0.6, 0.2); for (const [e, k] of [[-1, 4.6], [1, 4]]) put(A.wing, bx, by, { k: k * u, kx: k * u * fl, flip: e * player.face, rot: e * player.face * -0.35, a: u }); }
  if (Math.abs(player.vx) > 8 || (!player.ground && !sea) || Math.abs(player.vy) > 30 || still > t) still = t;
  figure('hero', player.x, player.y + 1 + player.off - (state.slide === 1 ? 7 : 0), (c, x, y) => drawAnimal(c, s.animal, x, y, t, { climb: player.climb ? (Math.abs(player.vy) > 20 ? 2 : 1) : 0, sled: state.slide === 1, oor: s.oorOn, cape: s.capeOn, run: player.ground && !sea && state.slide !== 1 ? Math.min(1, Math.abs(player.vx) / 260) : 0, air: !player.ground && !sea && !player.climb, vy: sea ? 0 : player.vy, face: player.face, crown: s.crownOn, hat: s.hatOn, glide: player.glide > 0.3, bril: s.brilOn, swim: sea ? { tilt: player.tilt, rise: player.rise, kick: state.kick } : null, squash: player.squash, happy: state.cheer > 0, idle: t - still }));
  G.setKeep(0);
  if (own) own[2](e);
  else if (state.cover > 0.02) for (let i = 0; i < 9; i++) put(A['cover' + i % 2], 680 + i * 24 + rnd(i) * 10, 78 + rnd(i + 30) * 62, { a: state.cover, k: 0.9 + rnd(i) * 0.3, sway: wind(i, 3), flip: i % 2 ? 1 : -1 });
  G.setKeep(1);
  for (const p of fx) { const a = Math.max(0, Math.min(1, p.life * 2)), c = rgb(p.color); if (p.bubble) put(A.bel, p.x, p.y, { k: p.r / 15, a }); else if (p.soft) put(A.glow, p.x, p.y, { k: p.r / 30, tint: c, a: a * 0.35, solid: 0.8 }); else { light(p.x, p.y, p.r * 3.6, c, a, 0.3); put(A.flare, p.x, p.y, { k: p.r * 0.09, tint: WHITE, a: a * 0.9, solid: 0 }); } }
  G.setKeep(0);
  // vlinders en vallende bloesem in het levende bos
  if (!valley) {
  if (bloom > 0.3) for (let i = 0; i < 26; i++) { const x = ((rnd(i) * 900 + t * (12 + rnd(i + 3) * 18)) % 900) + cam + w / 2 - 450, y = ((rnd(i + 6) * 460 + t * (22 + rnd(i) * 20)) % 460) - 20; if (Math.abs(x - tr.x) < 900) put(A.petal, x + Math.sin(t + i) * 16, y, { rot: t * (0.8 + rnd(i)) + i, kx: Math.sin(t * 2 + i), k: 0.7, a: Math.min(1, (bloom - 0.3) * 2) }); }
  for (let i = 0; i < 29; i++) { const bx = 260 + i * 262 + Math.sin(t * 0.4 + i * 2) * 60, by = 350 + Math.sin(t * 0.9 + i) * 34, k = alive(bx, by); if (k > 0.05) { const f = 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + i)); for (const e of [-1, 1]) put(A.wing, bx, by, { kx: f * k * 0.62, k: k * 0.62, flip: e, rot: 0.25 }); } }

  // --- water, daarna pas de voorgrond ---
  const ponds = PONDS.filter(([a, b]) => b > cam && a < cam + w), wl = 466 - camY;
  if (ponds.length && V(wl) > 0) { G.water({ line: V(wl), bottom: Math.max(-0.02, V(546)), t, wx: cam, px: w, spans: ponds.map(([a, b]) => [U(a - 3 - cam), U(b + 3 - cam)]) }); for (const g of ponds) for (const [x, f] of [[g[0], 1], [g[1], -1]]) put(A.cliff, x, 430, { flip: f }); }
  }
  if (state.target) { G.setKeep(1); light(state.target.x, state.target.y - 46, 78 + Math.sin(t * 5) * 6, gold, 0.32); G.setKeep(0); } // de ballon zelf is een echte knop (main.js)
  const tg = state.tip; if (tg) { G.setKeep(1); const { x, y } = tg, by = y - 122 + Math.sin(t * 5) * 4; light(x, by, 48, gold, 0.4); put(A.bubble, x, by); const gs = (glyphs[tg.glyph] ||= glyphSprite(G, tg.glyph)); put(gs, x, by, { k: 0.8 }); G.setKeep(0); }

  // --- voorgrond, onscherp ---
  G.setView(base); vx0 = 0; vx1 = w;
  if (!low) { each(cam, w, 1.55, 250, (x, i) => light(x, 380 + rnd(i) * 150 + Math.sin(t + i) * 20, 15 + rnd(i + 2) * 17, i % 2 ? [1, 0.85, 0.5] : [0.6, 1, 0.85], 0.13 + 0.1 * Math.sin(t * 1.3 + i), 0.2)); }

  const hs = [U(player.x - cam), V(hy - camY)], ws = [U(tr.x - cam), V((valley ? tr.y : 330) - camY)], asp = w / H;
  G.finish({ rich: own ? own[4] ?? 1 : 0, dark: state.dark || 0, lights: own?.[3] ? own[3](e, U, V, z / H) : null, fx: !low, sun: [U(sx), V(sy)], hero: hs, wave: ws, heroR: player.x < -100 ? 0 : heroR * z / H, waveR: waveW * z / H, full, t, asp });
}
