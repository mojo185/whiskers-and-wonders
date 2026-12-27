// Tekent de Onderwaterwereld: diepte in lagen, stromingen, donkere grot en licht.
import { ZEE as Z } from './zee.js';
import { drawNpc } from './characters.js';
const TINT = [[1, 0.62, 0.8], [0.6, 0.85, 1], [1, 0.86, 0.55]], VIS = [0, 1, 2];
export function zeeBack(e) {
  const { G, A, t, cam, camY, w, top, low, H, put, strip, each, rnd, bloom, wind } = e, d = camY / (Z.depth - 480), Y = (f) => -camY * f;
  const v0 = d * 0.62 + Math.min(0, top) / 1400, v1 = v0 + 0.38; G.quad(A.zlucht.t, [0, top, w, top, w, 540, 0, 540], [0, Math.max(0, v0), 1, v1], 1, 1, 1, 1, 0, 0, 1);
  put(A.sun, w * 0.6, -50 + Y(0.35), { k: 2, a: 0.6 * Math.max(0, 1 - d), solid: 0.3 });
  // een walvis in de verte
  { const span = w + 1300, x = ((t * 17 - cam * 0.05) % span + span) % span - 620; put(A.walvis, x, 250 + Math.sin(t * 0.32) * 26 + Y(0.12), { k: 0.8 + bloom * 0.15, fog: 0.5, rot: Math.sin(t * 0.32 + 1) * 0.04 }); }
  strip(A.zbergen, cam * 0.08, 0, w, 640 + Y(0.2), { fog: 0.36 });
  each(cam, w, 0.18, 210, (x, i) => put(A['zwier' + (i & 1)], x, 700 + Y(0.24), { k: 0.8 + rnd(i) * 0.3, fog: 0.55, blur: 0.5, sway: wind(i, 16) }));
  G.farDone();
  if (!low) for (let i = 0; i < 7; i++) { const x = ((i * 210 - cam * 0.22 + Math.sin(t * 0.2 + i) * 30) % (w + 400) + w + 400) % (w + 400) - 160; put(A.straal, x, Math.min(0, top) - 30 + Y(0.4), { rot: 0.24 + Math.sin(t * 0.3 + i) * 0.03, kx: 0.8 + rnd(i) * 0.9, k: 1.1, a: (0.2 + 0.09 * Math.sin(t * 0.7 + i * 2)) * (1 - d * 0.6), solid: 0, tint: [0.92, 1, 0.94] }); }
  // scholen visjes
  for (let s = 0; s < 4; s++) { const span = w + 700, dir = s % 2 ? -1 : 1, x0 = ((dir * t * (26 + s * 9) + s * 420 - cam * 0.35) % span + span) % span - 300, y0 = 120 + s * 170 + Y(0.35) + Math.sin(t * 0.5 + s) * 26; for (let i = 0; i < 8; i++) put(A['visje' + VIS[s % 3]], x0 + (i % 4) * 34 + Math.sin(t * 2 + i) * 6, y0 + (i >> 2) * 24 + Math.sin(t * 1.6 + i * 1.3) * 8, { k: 0.62, flip: dir, fog: 0.26, kx: 0.62 * (0.92 + 0.08 * Math.sin(t * 9 + i)) }); }
  each(cam, w, 0.45, 390, (x, i) => put(A['zwier' + (i + 1 & 1)], x, 760 + Y(0.5), { k: 1.05 + rnd(i) * 0.3, fog: 0.22, sway: wind(i, 24) }));
  each(cam, w, 0.5, 470, (x, i) => { const p = 1 + Math.sin(t * 2 + i) * 0.08; put(A['kwal' + ((i % 3) + 3) % 3], x + Math.sin(t * 0.4 + i) * 30, 150 + rnd(i + 2) * 700 + Y(0.55) + Math.sin(t * 0.7 + i * 2) * 26, { kx: 0.7 * p, ky: 0.7 / p, fog: 0.14, a: 0.9 }); });
  void H;
}
export function zeeWorld(e) {
  const { G, A, state, s, t, cam, camY, w, H, player, put, light, figure, rnd, wind, alive, gold, bloom, smooth, WHITE } = e, q = s.zee, y0 = camY + 540 - H - 40, y1 = camY + 580, x0 = cam - 40, x1 = cam + w + 40;
  const vis = (x, y, r = 160) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r, lit = (x, y) => 0.55 + 0.45 * alive(x, y);
  // planten en koraal achter de rotsen
  for (const b of Z.solids) { if (b.y < -100 || b.w < 100) continue; const n = Math.floor(b.w / 74); for (let i = 0; i < n; i++) { const k = b.x + i, x = b.x + 40 + i * 74 + (rnd(k) - 0.5) * 34, r = rnd(k + 5); if (!vis(x, b.y - 60, 200) || x < 20) continue; if (r < 0.2 && b.w > 400) put(A['zwier' + (i & 1)], x, b.y + 16, { k: 0.42 + rnd(k + 1) * 0.3, sway: wind(k, 16) }); else if (r < 0.66) put(A['koraal' + Math.floor(rnd(k + 9) * 5)], x, b.y + 12, { k: 0.5 + rnd(k + 2) * 0.42, flip: r > 0.4 ? 1 : -1, sway: wind(k, 1.5) }); } }
  // stromingen
  Z.currents.forEach((c, i) => { if (!vis(c.x + c.w / 2, c.y + c.h / 2, 700)) return; const v = state.flow[i], L = c.dx ? c.w : c.h, n = c.dx ? 16 : 18; for (let j = 0; j < n; j++) { const u = (((t * 0.62 * v + j / n * 3.7) % 1) + 1) % 1, z = (j * 0.618) % 1, x = c.dx ? c.x + u * L : c.x + 16 + z * (c.w - 32), y = c.dx ? c.y + 16 + z * (c.h - 32) : v * c.dy > 0 ? c.y + u * L : c.y + u * L, yy = c.dy ? c.y + (((c.dy * t * 0.62 * v + j / n * 3.7) % 1) + 1) % 1 * L : y, a = Math.sin((c.dx ? u : (yy - c.y) / L) * Math.PI); if (vis(x, yy, 60)) { put(A.beam, x, yy, { kx: 1.3, ky: 0.13, rot: c.dx ? 0 : Math.PI / 2, a: 0.75 * a, tint: v > 0 ? [0.8, 1, 0.9] : [1, 0.86, 0.94], solid: 0.4 }); if (j % 3 === 0) put(A.bel, x, yy, { k: 0.26, a }); } } });
  // rotsen
  for (const b of Z.solids) {
    const a = Math.max(b.x, x0), z = Math.min(b.x + b.w, x1), u = Math.max(b.y, y0), v = Math.min(b.y + b.h, y1); if (z <= a || v <= u) continue;
    for (let yy = Math.floor(u / 256) * 256; yy < v; yy += 256) { const p = Math.max(yy, u), r = Math.min(yy + 256, v); G.quad(A.zrots.t, [a, p, z, p, z, r, a, r], [a / 512, (p - yy) / 256, z / 512, (r - yy) / 256], 1, 1, 1, 1, 0, 0, 1); }
    for (const [ex, f] of [[b.x, 1], [b.x + b.w, -1]]) if (ex > x0 - 60 && ex < x1 + 60 && ex > 0 && ex < Z.width + 300) for (let yy = Math.max(b.y + 22, Math.floor(u / 62) * 62); yy < v + 30 && yy < b.y + b.h - 10; yy += 62) { const k = ex + yy; put(rnd(k) > 0.72 ? A['knobbel' + Math.floor(rnd(k + 3) * 5)] : A.ruw, ex + f * 9, yy, { k: 0.56 + rnd(k + 1) * 0.24, rot: rnd(k) * 6 }); }
    if (b.y + b.h < y1 + 40 && b.y + b.h > y0) for (let x = Math.max(b.x + 30, Math.floor(a / 66) * 66); x < z && x < b.x + b.w - 10; x += 66) put(A.ruw, x, b.y + b.h - 6, { k: 0.62 + rnd(x) * 0.2, rot: rnd(x) * 6 });
    if (b.y > y0 - 60 && b.y > -100) { const S = A.zzand, k = Math.min(1, b.w / 120); G.quad(S.t, [a, b.y - S.ay * k, z, b.y - S.ay * k, z, b.y + (S.h - S.ay) * k, a, b.y + (S.h - S.ay) * k], [a / 512, 0, z / 512, 1], 1, 1, 1, 1, 0, 0, 1); }
  }
  // zeegras, schelpen en bloeiende anemonen waar kleur is
  for (const b of Z.solids) { if (b.y < -100 || b.y < y0 - 90 || b.y > y1) continue; for (let i = Math.max(0, Math.floor((x0 - b.x) / 44)); i * 44 < b.w - 30 && b.x + i * 44 < x1; i++) { const k = b.x * 1.7 + i, x = b.x + 24 + i * 44 + rnd(k) * 16, r = rnd(k + 21); if (x < 10) continue; if (r < 0.44) put(A.gras3, x, b.y + 4, { k: 0.5 + rnd(k + 2) * 0.4, sway: wind(k, 9) }); else if (r > 0.9) put(A.schelp, x, b.y + 5, { k: 0.7 }); else if (r > 0.7) { const g = alive(x, b.y); if (g > 0.05) put(A['flower' + Math.floor(rnd(k + 4) * 4)], x, b.y + 5, { k: 0.8 * g, sway: wind(k, 5) }); } } }
  // duikboot
  if (vis(...Z.sub, 200)) { G.setKeep(1); put(A.duikboot, Z.sub[0], Z.sub[1] + Math.sin(t * 1.3) * 6, { k: 0.95, rot: Math.sin(t * 0.9) * 0.03 }); light(Z.sub[0] + 90, Z.sub[1], 70, gold, 0.3); G.setKeep(0); }
  // poorten van zeewier
  G.setKeep(0.6); if (state.gate > 0.01) put(A.gordijn, Z.gate, 650 - (1 - state.gate) * 700, { sway: wind(1, 8) }); if (state.veil > 0.01) put(A.gordijn, Z.veil.x + 15, 275 - (1 - state.veil) * 600, { sway: wind(2, 8), tint: [0.7, 0.62, 0.95] }); if (state.gate2 > 0.01) for (const o of [0, 1]) put(A.gordijn, Z.gate2 + o * 8 - 4, 1010 - o * 340 - (1 - state.gate2) * 1100, { sway: wind(3 + o, 8) });
  G.setKeep(1);
  // stroomwielen
  Z.wheels.forEach((v, i) => { if (!vis(v.x, v.y)) return; const on = q.wheels[i]; if (i) put(A.radvoet, v.x, v.y + 62, { k: 0.95 }); light(v.x, v.y, 96 + Math.sin(t * 3) * 8, on ? [0.6, 1, 0.8] : gold, on ? 0.35 : 0.65); put(A.stroomrad, v.x, v.y, { rot: state.spin[i], k: 0.95 }); });
  // lampplanten
  Z.lamps.forEach(([x, y], i) => { if (!vis(x, y, 260)) return; const g = state.lampGlow[i], by = y + 66; put(A.lampplant, x, by, { sway: wind(i, 3) }); if (g > 0.02) light(x, y - 38, 190 + Math.sin(t * 2 + i) * 10, [1, 0.88, 0.5], g * 0.8, 0.1); else light(x, y - 38, 58 + Math.sin(t * 3 + i) * 8, [0.8, 0.75, 1], 0.4); put(A.lampbol0, x, y - 36 + Math.sin(t * 1.5 + i) * 2); if (g > 0.02) put(A.lampbol1, x, y - 36 + Math.sin(t * 1.5 + i) * 2, { a: g }); });
  // wrak met schatkist
  if (vis(Z.wreck.x, Z.wreck.y, 260)) { G.setKeep(0.5); put(A.wrak, Z.wreck.x + 50, Z.wreck.y + 8, { k: 0.86 }); G.setKeep(1); if (!s.bril) light(Z.wreck.x, Z.wreck.y - 26, 70 + Math.sin(t * 3) * 8, gold, 0.8); put(A.kistje, Z.wreck.x, Z.wreck.y + 4, { k: 0.9 }); if (!s.bril) put(A.flare, Z.wreck.x, Z.wreck.y - 32, { k: 1.2, rot: t * 0.4, tint: [1, 0.95, 0.7], a: 0.9, solid: 0 }); }
  // lichtkwalletje
  if (!s.licht) { const { x, y } = Z.light, p = 1 + Math.sin(t * 2.4) * 0.08; light(x, y, 130 + Math.sin(t * 3) * 10, [1, 0.88, 0.55], 0.8, 0.2); put(A.kwal2, x, y + Math.sin(t * 1.3) * 8, { kx: p, ky: 1 / p }); }
  // oester en Maanparel
  if (vis(Z.clam.x, Z.clam.y - 80, 340)) { const { x, y } = Z.clam, o = q.restored ? 1 : 0; if (bloom > 0) light(x, y - 90, 340, [1, 0.92, 1], bloom * 0.5); put(A.oesterdeksel, x, y - 52, { ky: 0.55 + 0.45 * Math.max(o * smooth(0, 0.2, bloom), q.pearl ? 0.7 : 0.35) }); if (q.restored) { light(x, y - 78, 120 + Math.sin(t * 2) * 10, [1, 0.96, 1], 0.9); put(A.parel, x, y - 78, { k: 1.05 }); } put(A.oester, x, y + 8); if (q.pearl && !q.restored) light(x, y - 60, 90 + Math.sin(t * 4) * 14, gold, 0.8); }
  // bewoners
  if (vis(Z.turtle.x, Z.turtle.y)) figure('schild', Z.turtle.x, Z.turtle.y + 46, (c, x, y) => drawNpc(c, 'schild', x, y, t)); if (vis(Z.mother.x, Z.mother.y)) figure('mama', Z.mother.x, Z.mother.y + 50, (c, x, y) => drawNpc(c, 'mama', x, y, t), 1.25);
  if (q.restored && bloom > 0.35) figure('schild2', Z.clam.x - 330, Z.clam.y - 230 + Math.sin(t) * 14, (c, x, y) => drawNpc(c, 'schild', x, y, t));
  for (const b of state.babies) if (vis(b.x, b.y)) { if (b.mode === 'lost') light(b.x, b.y, 50 + Math.sin(t * 3 + b.i) * 6, [1, 0.75, 0.55], 0.55); put(A.baby, b.x, b.y + Math.sin(t * 3 + b.i) * 4, { flip: b.dir || 1, kx: 0.9 * (0.94 + 0.06 * Math.sin(t * 12 + b.i)), ky: 0.9 }); if (b.mode === 'lost' && Math.sin(t * 1.4 + b.i * 2) > 0.3) put(A.bel, b.x + 16, b.y - 22 - ((t * 24 + b.i * 9) % 40), { k: 0.2 }); }
  state.puffs.forEach((b, i) => { if (vis(b.x, b.y)) { if (b.mode === 'warn' || b.mode === 'puff') light(b.x, b.y, 80 + b.size * 40, [1, 0.45, 0.6], 0.5); figure('bolvis' + i, b.x, b.y + 48, (c, x, y) => drawNpc(c, 'bolvis', x, y, t, { size: b.size, friend: b.mode === 'friend', mode: b.mode, dir: b.dir, laugh: b.laugh }), 1.1); } });
  const k = state.inkt; if (vis(k.x, k.y, 240)) {
    light(k.x, k.y, 200, k.mode === 'friend' ? [1, 0.7, 0.85] : k.mode === 'tired' ? gold : [0.7, 0.5, 1], 0.4);
    if (k.mode === 'aim' && k.time > 0.35) { const u = Math.min(1, (k.time - 0.35) / 0.75), a = Math.atan2(player.y - 24 - k.y, player.x - k.x); for (const o of k.hits === 2 ? [-0.5, 0, 0.5] : [0]) for (let j = 1; j < 6; j++) put(A.inktbel, k.x + Math.cos(a + o) * (70 + j * 34), k.y + Math.sin(a + o) * (70 + j * 34), { k: 0.34 - j * 0.03, tint: [1, 0.75, 0.85], a: u * (1 - j * 0.12) }); }
    figure('inktje', k.x, k.y + 96, (c, x, y) => drawNpc(c, 'inkt', x, y, t, { mode: k.mode, laugh: k.laugh, dir: player.x < k.x ? -1 : 1 }), 2); if (k.mode === 'tired') for (let i = 0; i < 3; i++) { const a = t * 2.8 + i * 2.09; put(A.spark, k.x + Math.cos(a) * 60, k.y - 104 + Math.sin(a) * 9, { k: 0.6 }); }
    if (!q.inkt) put(A.parel, k.x + 4, k.y + 74, { k: 0.62, tint: [0.72, 0.7, 0.84] });
  }
  for (const b of state.bells) put(A.inktbel, b.x, b.y, { k: 0.95 + Math.sin(t * 9 + b.x) * 0.05, a: Math.min(1, b.life * 2) });
  if (q.restored && bloom > 0.3 && vis(...Z.whale, 320)) { light(...Z.whale, 190, [0.8, 0.95, 1], 0.4); put(A.walvis, Z.whale[0], Z.whale[1] + Math.sin(t * 0.9) * 10, { k: 0.78, rot: Math.sin(t * 0.7) * 0.03 }); }
  e.sparks();
  if (s.licht) { const x = player.x - player.face * 40 + Math.cos(t * 1.4) * 6, y = player.y - 72 + Math.sin(t * 1.9) * 7, p = 1 + Math.sin(t * 3) * 0.1; light(x, y, 70, [1, 0.88, 0.55], 0.6); put(A.kwal2, x, y, { kx: 0.4 * p, ky: 0.4 / p }); }
  if (q.pearl && !q.restored) { const x = player.x + player.face * 34, y = player.y - 30 + Math.sin(t * 2) * 4; light(x, y, 56, [1, 0.95, 1], 0.8); put(A.parel, x, y, { k: 0.45 }); }
  void lit; void WHITE;
}
export function zeeFront(e) {
  const { A, t, cam, camY, w, put, rnd, bloom } = e;
  for (let i = 0; i < 22; i++) { const x = cam + ((rnd(i) * 1100 + Math.sin(t * 0.5 + i) * 20 - cam * 0.2) % (w + 60) + w + 60) % (w + 60) - 30, y = camY + 560 - ((rnd(i + 7) * 640 + t * (22 + rnd(i) * 26)) % 640); put(A.bel, x, y, { k: 0.12 + rnd(i + 3) * 0.2, a: 0.7 }); }
  if (bloom > 0.3) for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, x = cam + (((d * t * (40 + i * 6) + i * 210) % (w + 200)) + w + 200) % (w + 200) - 100; put(A['visje' + i % 3], x, camY + 90 + i * 48 + Math.sin(t * 1.3 + i) * 18, { flip: d, k: 0.95, a: Math.min(1, (bloom - 0.3) * 2) }); }
}
// lichtkringen in het donker: held, lampplanten en de octopus
export function zeeLights(e, U, V, k) {
  const { state, s, player, cam, camY } = e, o = new Float32Array(20), set = (i, x, y, r, a) => o.set([U(x - cam), V(y - camY), r * k, a], i * 4);
  set(0, player.x, player.y - 26, s.licht ? 300 : 130, 1); Z.lamps.forEach(([x, y], i) => set(i + 1, x, y - 36, 330, state.lampGlow[i] || 0.001)); set(4, state.inkt.x, state.inkt.y, 340, 0.9); return o;
}
