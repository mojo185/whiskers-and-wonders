// Tekent de Speelgoedvallei: achtergrond, wereld en voorgrond.
import { VALLEY as V } from './vallei.js';
import { drawNpc } from './characters.js';
const TINT = [[1, 0.6, 0.72], [0.5, 0.76, 1], [1, 0.84, 0.45]];
export function valleyBack(e) {
  const { G, A, t, cam, w, H, top, low, Y, sx, sy, put, strip, each, light, rnd, FULL, bloom, wind } = e, live = 0.25 + bloom * 0.75;
  G.quad(A.vsky.t, [0, top, w, top, w, 540, 0, 540], FULL, 1, 1, 1, 1, 0, 0, 1);
  put(A.sun, sx, sy + 30, { k: 1.2, a: 0.4, solid: 0.4 }); put(A.sun, sx, sy + 30, { k: 0.4, a: 0.8, solid: 0.7 });
  for (let i = 0; i < 5; i++) { const span = w + 500, x = ((i * 390 + t * (3 + i % 3) - cam * 0.03) % span + span) % span - 250; put(A['cloud' + i % 2], x, 90 + rnd(i) * 120 + Y(0.05), { k: 0.6 + rnd(i + 5) * 0.5, a: 0.85 }); }
  strip(A.vhills, cam * 0.07, 0, w, 480 + Y(0.08), { fog: 0.42 });
  each(cam, w, 0.1, 460, (x, i) => put(A['ballon' + ((i % 3) + 3) % 3], x, 150 + rnd(i) * 90 + Math.sin(t * 0.5 + i) * 10 + Y(0.1), { k: 0.55 + rnd(i + 3) * 0.3, fog: 0.22, rot: Math.sin(t * 0.6 + i) * 0.04 }));
  strip(A.vcity, cam * 0.17, 0, w, 470 + Y(0.17), { k: 0.86, fog: 0.42 });
  each(cam, w, 0.22, 1150, (x, i) => { const y = 300 + Y(0.22), r = t * 0.22 * live + i; put(A.ferrisleg, x, y, { fog: 0.3, k: 0.95 }); put(A.ferris, x, y, { rot: r, fog: 0.24, k: 0.95 }); for (let j = 0; j < 8; j++) { const q = r + j * Math.PI / 4; put(A['cabin' + j % 5], x + Math.cos(q) * 91, y + Math.sin(q) * 91, { fog: 0.2, k: 0.8 }); } });
  G.farDone();
  if (!low) for (let i = 0; i < 5; i++) { const x = ((i * 260 - cam * 0.3) % (w + 300) + w + 300) % (w + 300) - 60; put(A.glow, x - 70, 230, { kx: 0.6, ky: 5.4, rot: 0.42, tint: [1, 0.9, 0.66], a: 0.12 + 0.05 * Math.sin(t * 0.5 + i * 2), solid: 0 }); }
  each(cam, w, 0.4, 330, (x, i) => put(A[i % 2 ? 'hangster' : 'hangmaan'], x, Math.min(0, top) - 40 - rnd(i) * 130 + Y(0.4), { rot: Math.sin(t * 0.7 + i) * 0.05, k: 0.8, fog: 0.16 }));
  each(cam, w, 0.55, 430, (x, i) => put(A[['potlood', 'lapboom', 'kleurpot', 'lapboom'][((i % 4) + 4) % 4]], x, 470 + Y(0.55), { k: 1.1 + rnd(i) * 0.25, fog: 0.22, sway: i % 2 ? wind(i, 4) : 0, rot: i % 2 ? 0 : (rnd(i + 2) - 0.5) * 0.16 }));
  each(cam, w, 0.72, 360, (x, i) => put(A[['tol', 'lapboom', 'ringen'][((i % 3) + 3) % 3]], x, 462 + Y(0.72), { k: 1, fog: 0.1, sway: i % 3 === 1 ? wind(i, 3) : 0 }));
  each(cam - t * 16, w, 0.5, 430, (x) => put(A.mist, x, 452 + Y(0.45), { kx: 1.7, ky: 1.2, a: 0.5, tint: [1, 0.94, 0.96] }));
  void H; void light;
}
export function valleyWorld(e) {
  const { G, A, state, s, t, cam, w, player, put, strip, light, seen, figure, smooth, wind, bloom, WHITE, gold } = e, q = s.vallei, x0 = cam, x1 = cam + w;
  // vlaggetjes boven het pad
  for (const [a, b] of [[180, 1180], [4170, 4300], [5130, 5560]]) if (seen(a, b)) strip(A.vlaggen, -a, Math.max(a, x0), Math.min(b, x1), 170 + Math.sin(t) * 2, {});
  for (const x of [180, 1180, 5130, 5560]) put(A.potlood, x, 434, { k: 1, tint: [1, 0.96, 0.96] });
  // station
  G.setKeep(1); if (seen(-100, 340)) { put(A.station, V.train - 6, 434); put(A.loc, V.train + 4, 434 + Math.sin(t * 9) * 0.8, { k: 0.9, flip: -1 }); } G.setKeep(0);
  // speeldoos met draaimolen
  const B = V.box; if (seen(B.x - 260, B.x + 260)) {
    const r = t * 0.9 * smooth(0.02, 0.4, bloom); if (bloom > 0) light(B.x, 240, 330, [1, 0.8, 0.6], Math.min(1, bloom * 2) * 0.35);
    G.setKeep(0.3); put(A.draaimolen, B.x, 316); for (let i = 0; i < 5; i++) { const a = r + i * Math.PI * 2 / 5, d = Math.sin(a); if (d < 0) put(A['paard' + i], B.x + Math.cos(a) * 132, 258 + Math.sin(r * 3 + i * 2) * 11, { k: 0.86 + d * 0.12, flip: -1, fog: 0.12 }); }
    put(A.speeldoos, B.x, 434); for (let i = 0; i < 5; i++) { const a = r + i * Math.PI * 2 / 5, d = Math.sin(a); if (d >= 0) put(A['paard' + i], B.x + Math.cos(a) * 132, 266 + Math.sin(r * 3 + i * 2) * 11, { k: 0.9 + d * 0.14 }); }
    G.setKeep(1); if (q.blik && !q.restored) light(B.x, 384, 60 + Math.sin(t * 4) * 12, gold, 0.8); if (q.restored) put(A.sleutel, B.x, 384, { k: 0.8, rot: t * 1.6 });
    if (bloom > 0.1) for (let i = 0; i < 14; i++) light(B.x - 170 + i * 26, 190 + Math.abs(i - 6.5) * 1.5, 13 + Math.sin(t * 5 + i * 2) * 4, TINT[i % 3], bloom, 0.4);
    G.setKeep(0);
  }
  if (seen(V.sub - 220, V.sub + 220)) { G.setKeep(q.restored ? 1 : 0.25); put(A.duikboot, V.sub + 6, 330 + Math.sin(t * 1.6) * 5, { k: 0.86, rot: Math.sin(t * 1.1) * 0.03 }); put(A.badkuip, V.sub, 434); if (q.restored) for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1; put(A.bel, V.sub - 110 + i * 36 + Math.sin(t + i) * 8, 330 - u * 150, { k: 0.3 + (i % 3) * 0.16, a: 1 - u }); } G.setKeep(0); }
  // tandwielbord
  const g = V.gears; if (seen(2080, 2900)) {
    put(A.bord, 2598, 434); G.setKeep(1);
    g.axle.forEach(([x, k], i) => { const sh = Math.sin(state.shake[i] * 40) * state.shake[i] * 10, near = state.carry !== null && Math.abs(player.x - x) < 56; if (state.gears[i]) put(A['gear' + k], x, g.y, { rot: state.spin * (i % 2 ? -1 : 1) * 60 / g.r[k] * 0.9 + i * 0.2 }); else { if (near || state.miss >= 3) light(x, g.y, g.r[k] * 1.7 + Math.sin(t * 5) * 5, state.miss >= 3 && state.carry !== null && g.pick[state.carry][1] === k ? gold : [1, 1, 1], 0.5); put(A['axle' + k], x + sh, g.y); } });
    g.pick.forEach(([x, k], i) => { if (state.carry === i || state.gears[g.axle.findIndex((a) => a[1] === k)]) return; light(x, 430 - g.r[k], g.r[k] * 1.6, TINT[k], 0.4 + 0.12 * Math.sin(t * 3 + i)); put(A['gear' + k], x, 430 - g.r[k] * 0.96, { rot: 0.2 }); });
  }
  G.setKeep(0.8); if (state.gate > 0.01) put(A.poort0, g.gate, 434 - (1 - state.gate) * 440); if (state.gate2 > 0.01) put(A.poort1, V.tracks.gate, 434 - (1 - state.gate2) * 440);
  // blokken, planken
  for (const b of V.solids) if (b.cube !== undefined) put(A['blok' + b.cube], b.x, b.y);
  G.setKeep(1); if (!s.glide || seen(2900, 3120)) { put(A.voet, V.parasol.x, 433); if (!s.glide) { const y = 352 + Math.sin(t * 2) * 6; light(V.parasol.x, y - 30, 110, [1, 0.7, 0.8], 0.6, 0.2); put(A.flare, V.parasol.x, y - 30, { k: 1.4, rot: t * 0.3, tint: [1, 0.9, 0.9], a: 0.7, solid: 0 }); put(A.parasol, V.parasol.x, y, { rot: Math.sin(t) * 0.1 }); } }
  // ventilatoren
  for (const f of V.fans) if (seen(f.x - 60, f.x + f.w + 60)) { const cx = f.x + f.w / 2; for (let i = 0; i < 9; i++) { const u = (t * 0.55 + i / 9) % 1, x = cx + Math.sin(i * 2.4) * 66; put(A.beam, x, 440 - u * (440 - f.top), { kx: 1.1, ky: 0.13, rot: Math.PI / 2, a: 0.7 * Math.sin(u * Math.PI), solid: 0.3, tint: [0.86, 0.97, 1] }); } put(A.fan, cx, 474); put(A.fanblad, cx, 465, { kx: 0.9 * Math.cos(t * 17), k: 1 }); }
  for (const l of V.ledges) put(A.plank, l.x + l.w / 2, l.y, { kx: l.w / 150 });
  if (!s.hat) { const y = V.hat.y + 6 + Math.sin(t * 2) * 4; light(V.hat.x, y, 56, [1, 0.6, 0.75], 0.6); put(A.spark, V.hat.x, y, { k: 1.2 }); put(A.flare, V.hat.x, y, { k: 1.1, rot: t * 0.4, a: 0.8, solid: 0 }); }
  // spoor met wissels
  const T = V.tracks; if (seen(4200, 5100)) {
    const seg = (a, b, on) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); G.setKeep(on ? 1 : 0.35); put(A.rail, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { kx: l / 64, rot: Math.atan2(b[1] - a[1], b[0] - a[0]), a: on ? 1 : 0.5 }); };
    const [a, b, c] = state.tracks, up = !a, J = T.j;
    seg(T.start, J[0], true); seg(J[0], J[1], up); seg(J[0], J[2], !up); seg(J[1], T.ends[0], up && !b); seg(J[1], T.ends[1], up && b); seg(J[2], T.ends[2], !up && !c); seg(J[2], T.ends[3], !up && c);
    G.setKeep(1); T.ends.forEach(([x, y], i) => { if (i === T.goal) { put(A.halte, x + 26, y); light(x + 26, y - 10, 60 + Math.sin(t * 3) * 6, gold, 0.6); if (!q.key) put(A.sleutel, x + 26, y - 12 + Math.sin(t * 2) * 2, { k: 0.62 }); } else put(A.kussen, x + 26, y + 4, { k: 0.85 }); });
    J.forEach(([x, y], i) => { if (state.lamp === i) light(x, y, 60 + Math.sin(t * 7) * 14, gold, 0.9); put(A['sein' + i], x, y); });
    T.levers.forEach((x, i) => { put(A.steel, x, 420, { rot: state.tracks[i] ? 0.55 : -0.55 }); put(A['hendel' + i], x, 432); put(A['sein' + i], x, 372, { k: 0.8 }); });
    put(A.startknop, T.go, 433); const [tx, ty, ta = 0] = state.trainAt; put(A.treintje, tx, ty + 2, { rot: ta, k: 0.86 });
  }
  // figuren
  figure('lapje', 330, 431, (c, x, y) => drawNpc(c, 'lapje', x, y, t)); figure('popjes', 2010, 431, (c, x, y) => drawNpc(c, 'popjes', x, y, t));
  if (q.restored && bloom > 0.35) { figure('lapje2', B.x - 160, 431 - Math.abs(Math.sin(t * 4)) * 14, (c, x, y) => drawNpc(c, 'lapje', x, y, t)); figure('popjes2', B.x + 215, 431 - Math.abs(Math.sin(t * 4 + 1)) * 10, (c, x, y) => drawNpc(c, 'popjes', x, y, t)); }
  state.kevers.forEach((k, i) => { light(k.x, 408, 52, k.mode === 'friend' ? [1, 0.85, 0.45] : [0.6, 0.7, 1], 0.35); figure('kever' + i, k.x, 431, (c, x, y) => drawNpc(c, 'kever', x, y, t, { dir: k.dir, friend: k.mode === 'friend', laugh: k.laugh }), 1.05); });
  const b = state.blik; if (seen(b.x - 120, b.x + 120)) {
    if (b.mode === 'warn') { const to = b.dir > 0 ? V.blik.to + 40 : V.blik.from - 40, l = Math.abs(to - b.x), n = Math.max(1, Math.floor(l / 70)); for (let i = 1; i <= n; i++) put(A.warn, b.x + b.dir * i * 70, 425, { k: 0.62 * (0.92 + 0.1 * Math.sin(t * 13 - i)), a: Math.min(1, b.time * 3) }); }
    put(A.glow, b.x, 433, { kx: 0.8, ky: 0.12, tint: [0.1, 0.06, 0.2], a: 0.6 }); light(b.x, 360, 120, b.mode === 'friend' ? [1, 0.85, 0.5] : b.mode === 'warn' || b.mode === 'dash' ? [1, 0.45, 0.5] : [0.6, 0.7, 1], 0.35);
    figure('blikman', b.x, 432 - (b.mode === 'march' ? Math.abs(Math.sin(t * 9)) * 4 : 0), (c, x, y) => drawNpc(c, 'blik', x, y, t, { dir: b.dir, mode: b.mode, laugh: b.laugh }), 1.6);
    if (b.mode === 'dizzy') for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.09; put(A.spark, b.x + Math.cos(a) * 40, 268 + Math.sin(a) * 8, { k: 0.6 }); }
  }
  e.sparks();
  if (state.carry !== null) { const k = g.pick[state.carry][1]; put(A['gear' + k], player.x, player.y - 92 - g.r[k] * 0.3 + Math.sin(t * 5) * 2, { k: 0.62, rot: Math.sin(t * 2) * 0.1 }); }
  if (q.key && !q.restored) { const a = t * 1.5, x = player.x - player.face * 30, y = player.y - 76 + Math.sin(a) * 5; light(x, y, 40, gold, 0.6); put(A.sleutel, x, y, { k: 0.45, rot: Math.sin(a) * 0.2 }); }
  void WHITE; void wind;
  // grond en wagentjes
  G.setKeep(0); for (const l of V.solids) if (l.cube === undefined) { const a = Math.max(x0 - 2, l.x), z = Math.min(x1 + 2, l.x + l.w); if (z > a) strip(A.vground, 0, a, z, l.y, {}); for (const [x, f] of [[l.x, 1], [l.x + l.w, -1]]) if (x > 0 && x < V.width) put(A.vrand, x, l.y, { flip: f }); }
  G.setKeep(0.9); for (const wg of state.wagons) put(A.wagon, wg.x + wg.w / 2, wg.y);
}
export function valleyFront(e) {
  const { G, A, t, cam, w, strip, put, seen, bloom, rnd, state } = e, B = V.box;
  // knikkerzee, voor de vallende speler langs
  G.setKeep(0.35); for (const [a, b] of [[1200, 1940], [3300, 4150]]) if (seen(a, b)) { const x0 = Math.max(a + 6, cam), x1 = Math.min(b - 6, cam + w); if (x1 > x0) { strip(A.knikkers, 40, x0, x1, 486 + Math.sin(t * 1.2) * 2, { tint: [0.86, 0.84, 0.94] }); strip(A.knikkers, 0, x0, x1, 500 + Math.sin(t * 1.5 + 1) * 2.4, {}); } } G.setKeep(0);
  // confetti in de levende vallei
  if (bloom > 0.3) for (let i = 0; i < 30; i++) { const x = ((rnd(i) * 900 + t * (10 + rnd(i + 3) * 16)) % 900) + cam + w / 2 - 450, y = ((rnd(i + 6) * 460 + t * (26 + rnd(i) * 22)) % 460) - 10; if (Math.abs(x - B.x) < 1000) put(A.petal, x + Math.sin(t + i) * 14, y, { rot: t * (1 + rnd(i)) + i, kx: Math.sin(t * 3 + i), k: 0.66, tint: [[1, 0.7, 0.8], [0.6, 0.85, 1], [1, 0.9, 0.5]][i % 3], a: Math.min(1, (bloom - 0.3) * 2) }); }
  void state;
}
