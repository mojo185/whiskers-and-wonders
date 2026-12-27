// Tekent de Kristalbergen: noorderlicht, bergen in lagen, ijsbanen, kristalgrot en lichtstralen.
import { BERG as B } from './berg.js';
import { drawNpc } from './characters.js';
const Q = new Float32Array(8), DECO = [['hut', 460, 0.95], ['iglo', 2230, 0.9], ['den0', 600, 0.8], ['den1', 720, 0.62], ['den1', 250, 0.72], ['den0', 1990, 0.66], ['den0', 2480, 0.78], ['den1', 4470, 0.7], ['den0', 6250, 0.8], ['den1', 6330, 0.62], ['den0', 6960, 0.7], ['den1', 7900, 0.72]], floor = (x) => (x > 7960 ? -690 : x > 6900 ? -430 : x > 4300 && x < 4560 ? -170 : 430);
// noorderlicht: een wapperend gordijn van smalle stroken
function curtain(e, seed, y0, h, a) { const { G, A, t, w, cam } = e, S = A.aurora, n = 84, f = (u) => y0 + Math.sin(u * 5 + t * 0.35 + seed - cam * 0.0006) * 46 + Math.sin(u * 13 - t * 0.6 + seed * 2) * 16; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, ya = f(u), yb = f(v), k = 0.6 + 0.4 * Math.sin(u * 17 + t * 0.9 + seed), hh = h * (0.8 + 0.3 * Math.sin(u * 9 + seed + t * 0.4)), c = 0.5 + 0.5 * Math.sin(u * 4 + seed + t * 0.12); Q[0] = u * w; Q[1] = ya - hh; Q[2] = v * w; Q[3] = yb - hh; Q[4] = v * w; Q[5] = yb; Q[6] = u * w; Q[7] = ya; G.quad(S.t, Q, [S.uv[0] + 0.004, S.uv[1], S.uv[0] + 0.005, S.uv[3]], 0.35 + c * 0.6, 1 - c * 0.42, 0.72 + c * 0.28, a * k, 0, 0, 0); } }
export function bergBack(e) {
  const { G, A, t, cam, w, top, low, put, strip, each, rnd, FULL, bloom, Y, light } = e;
  G.quad(A.bsky.t, [0, top, w, top, w, 540, 0, 540], FULL, 1, 1, 1, 1, 0, 0, 1);
  for (let i = 0; i < 46; i++) { const x = (rnd(i) * (w + 80) - cam * 0.012 + 9000) % (w + 80) - 40, y = Math.min(0, top) + rnd(i + 60) * 330 + Y(0.02); put(A.vlok, x, y, { k: 0.1 + rnd(i + 9) * 0.14, a: 0.55 + 0.45 * Math.sin(t * (1 + rnd(i)) + i) }); }
  const a = 0.05 + bloom * 0.62; curtain(e, 0, 190 + Y(0.03), 190, a); if (bloom > 0.02) { curtain(e, 2.4, 250 + Y(0.04), 230, a * 0.8); if (!low) curtain(e, 4.1, 130 + Y(0.02), 150, a * 0.6); }
  put(A.sun, w * 0.24, 330 + Y(0.05), { k: 0.8, a: 0.4, solid: 0.3, tint: [1, 0.86, 0.94] });
  strip(A.berg0, cam * 0.05, 0, w, 560 + Y(0.07), { fog: 0.3 }); each(cam - t * 9, w, 0.08, 480, (x) => put(A.mist, x, 430 + Y(0.08), { kx: 1.9, ky: 1.4, a: 0.7 }));
  strip(A.berg1, cam * 0.12, 0, w, 560 + Y(0.13), { fog: 0.16 }); each(cam - t * 14, w, 0.15, 430, (x) => put(A.mist, x, 460 + Y(0.16), { kx: 1.8, ky: 1.5, a: 0.7 }));
  strip(A.berg2, cam * 0.24, 0, w, 565 + Y(0.24), { fog: 0.06 }); G.farDone();
  each(cam, w, 0.45, 260, (x, i) => put(A['den' + (i & 1)], x, 520 + Y(0.45), { k: 0.85 + rnd(i) * 0.4, fog: 0.2, sway: e.wind(i, 3) }));
  each(cam, w, 0.6, 700, (x, i) => { const k = ((i % 5) + 5) % 5; put(A['cluster' + k], x, 510 + Y(0.6), { k: 1.5 + rnd(i) * 0.5, fog: 0.12 }); light(x, 430 + Y(0.6), 80, [0.8, 0.8, 1], 0.3 + 0.1 * Math.sin(t * 2 + i)); });
}
export function bergWorld(e) {
  const { G, A, state, s, t, cam, camY, w, H, player, put, light, figure, rnd, wind, alive, gold, bloom, strip } = e, q = s.berg, y0 = camY + 540 - H - 40, y1 = camY + 580, x0 = cam - 40, x1 = cam + w + 40, vis = (x, y, r = 160) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
  const fill = (S, x, y, X, Z) => { const a = Math.max(x, x0), z = Math.min(X, x1), u = Math.max(y, y0), v = Math.min(Z, y1); if (z <= a || v <= u) return; for (let yy = Math.floor(u / 256) * 256; yy < v; yy += 256) { const p = Math.max(yy, u), r = Math.min(yy + 256, v); G.quad(S.t, [a, p, z, p, z, r, a, r], [a / 512, (p - yy) / 256, z / 512, (r - yy) / 256], 1, 1, 1, 1, 0, 0, 1); } };
  // grotwand met slapende kristallen
  if (vis(3500, -500, 1000)) { fill(A.bwand, 2850, -480, 3400, -165); fill(A.bwand, 3395, -730, 4200, -165); G.setKeep(0.5); for (let i = 0; i < 15; i++) { const x = 2900 + i * 88, y = i > 5 && i % 3 === 0 ? -700 : i > 5 && i % 3 === 1 ? -330 : -168; if (vis(x, y)) { put(A['cluster' + i % 5], x, y, { k: 0.5 + rnd(i) * 0.4, rot: y === -700 ? Math.PI : 0 }); light(x, y - (y === -700 ? -26 : 26), 58, [0.75, 0.7, 1], 0.3 + 0.15 * Math.sin(t * 1.6 + i)); } } G.setKeep(0); }
  if (vis(B.whale, 400, 300)) { G.setKeep(1); put(A.walvis, B.whale - 10, 398 + Math.sin(t * 1.2) * 5, { k: 0.5, rot: -0.12 }); for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1; put(A.vlok, B.whale + 26 + (i - 2.5) * u * 14, 352 - Math.sin(u * Math.PI) * 58, { k: 0.5, a: 1 - u, tint: [0.8, 0.95, 1] }); } G.setKeep(0); }
  for (const [n, x, k] of DECO) if (vis(x, floor(x), 220)) { const y = floor(x) + 4; put(A[n], x, y, { k, sway: n[0] === 'd' ? wind(x, 3) : 0 }); if (n === 'hut') { G.setKeep(1); for (const d of [-50, 50]) light(x + d, y - 62, 30, [1, 0.76, 0.35], 0.8, 0.6); for (let j = 0; j < 4; j++) { const u = (t * 0.16 + j / 4) % 1; put(A.glow, x + 48 + Math.sin(u * 5) * 9, y - 176 - u * 70, { k: 0.12 + u * 0.3, a: 0.35 * (1 - u), solid: 0.6 }); } G.setKeep(0); } if (n === 'iglo') { G.setKeep(1); light(x + 68, y - 22, 46, [1, 0.76, 0.35], 0.7, 0.4); G.setKeep(0); } }
  G.setKeep(1); for (const x of [300, 1240, 2030, 2520, 4350, 6150, 6990, 8020]) { const y = x === 1240 ? 190 : floor(x); if (vis(x, y)) { put(A.lantern, x, y + 2); light(x + 17, y - 78, 58 + Math.sin(t * 7 + x) * 2.5, [1, 0.72, 0.32], 0.5, 0.25); } } G.setKeep(0);
  // kristallen langs het pad, ze lichten op waar kleur is
  for (const [x, k] of [[690, 1], [2170, 0], [2560, 2], [6480, 4], [6860, 1], [7180, 2], [7400, 0], [8140, 3], [8390, 4]]) { const y = floor(x); if (vis(x, y)) { put(A['cluster' + k], x, y + 4, { k: 0.62 }); const g = alive(x, y); if (g > 0.05) light(x, y - 24, 70, [0.9, 0.85, 1], g * 0.45); } }
  // ijsbanen: schuine rots met een glanzende laag ijs
  for (const [a, ya, b, yb] of B.ramps) { if (b < x0 || a > x1) continue; const s0 = (yb - ya) / (b - a), from = Math.max(a, Math.floor((x0 - a) / 64) * 64 + a); for (let x = from; x < b && x < x1; x += 64) { const z = Math.min(b, x + 64), u = ya + (x - a) * s0, v = ya + (z - a) * s0; for (let d = 0; d < 900 && u + d < y1; d += 256) if (v + d + 256 > y0) G.quad(A.brots.t, [x, u + d, z, v + d, z, v + d + 256, x, u + d + 256], [x / 512, 0, z / 512, 1], 1, 1, 1, 1, 0, 0, 1); const S = A.bijs; G.quad(S.t, [x, u - S.ay, z, v - S.ay, z, v - S.ay + S.h, x, u - S.ay + S.h], [x / 512, 0, z / 512, 1], 1, 1, 1, 1, 0, 0, 1); } if (b !== 6100) put(A.pegel1, b - 10, yb + 20, { k: 0.8 }); for (let i = 0; i < 5; i++) { const u = (t * 0.35 + i / 5) % 1, x = a + (b - a) * u; if (vis(x, ya + (x - a) * s0)) put(A.flare, x, ya + (x - a) * s0 + 6, { k: 0.6, a: Math.sin(u * Math.PI) * 0.8, solid: 0 }); } }
  // rotsen
  for (const b of B.solids) {
    if (b.x > x1 || b.x + b.w < x0 || b.y > y1 || b.y + b.h < y0) continue; fill(A.brots, b.x, b.y, b.x + b.w, b.y + b.h);
    for (const [ex, f] of [[b.x, 1], [b.x + b.w, -1]]) if (ex > x0 - 60 && ex < x1 + 60 && ex > 0 && ex < B.width + 100 && b.h > 200 && ![1300, 4560, 7960, 6960].includes(f < 0 ? ex : 0)) for (let yy = Math.max(b.y + 34, Math.floor(y0 / 62) * 62); yy < Math.min(y1, b.y + b.h - 14); yy += 62) put(A.bruw, ex + f * 13, yy, { k: 0.5 + rnd(ex + yy) * 0.12, rot: rnd(ex + yy) * 6 });
    if (b.roof || b.x === 6340) for (let x = Math.max(b.x + 34, Math.floor(x0 / 74) * 74); x < Math.min(x1, b.x + b.w - 24); x += 74) put(A['pegel' + (x / 74 & 1)], x, b.y + b.h - 2, { k: 0.4 + rnd(x) * 0.34 });
    const a = Math.max(b.x, x0), z = Math.min(b.x + b.w, x1); if (b.y > y0 - 60 && z > a) strip(b.y === 430 && b.x === 6100 ? A.bijs : A.bsneeuw, 0, a, z, b.y, {});
  }
  if (vis(1900, 480, 200)) for (const [y, o] of [[492, 0], [506, 90]]) strip(A.bijs, o + Math.sin(t + o) * 6, Math.max(1838, x0), Math.min(1962, x1), y, { tint: [0.6, 0.82, 1] });
  if (vis(5360, 480, 200)) for (let i = 0; i < 3; i++) put(A.mist, 5360 + Math.sin(t * 0.4 + i) * 20, 380 + i * 60, { k: 0.7, a: 0.9 }); if (vis(B.whale, 430)) put(A.wak, B.whale + 6, 436);
  // klimwanden: rijen kristalgrepen
  G.setKeep(0.75); B.walls.forEach((c, n) => { for (let y = c.y1 - 26, i = 0; y > c.y0 + 14; y -= 34, i++) { if (!vis(c.x, y, 40)) continue; const g = Math.max(0, 1 - Math.abs(player.y - 26 - y) / 60) * (Math.abs(player.x - c.x) < 40 ? 1 : 0); put(A['greep' + (i + n) % 5], c.x + c.dir * (6 + (i % 2) * 9), y, { k: 0.95 + g * 0.18 }); if (s.klim) light(c.x + c.dir * 8, y, 24 + g * 20, [1, 0.8, 0.95], 0.22 + g * 0.5); } }); G.setKeep(0.3);
  for (const l of B.ledges) if (vis(l.x + 60, l.y)) put(A.bplank, l.x + l.w / 2, l.y, { kx: l.w / 150 });
  G.setKeep(0.9); const mv = state.mover; if (vis(mv.x, mv.y)) { light(mv.x + 45, mv.y + 20, 80, [0.6, 1, 0.9], 0.4); put(A.zweef, mv.x + mv.w / 2, mv.y); } const gd = state.gondel; if (vis(gd.x, gd.y, 300)) { put(A.beam, gd.x + 44, (y0 + gd.y - 140) / 2, { kx: Math.max(0.1, (gd.y - 140 - y0) / 64), ky: 0.09, rot: Math.PI / 2, tint: [0.45, 0.45, 0.72] }); put(A.gondel, gd.x + gd.w / 2, gd.y); }
  // licht en kristallen
  G.setKeep(1); if (vis(3500, -350, 900)) {
    put(A.lichtgat, B.sun[0], B.sun[1] + 2); light(B.sun[0], B.sun[1] + 8, 80, gold, 0.7);
    for (const [a, b, c, d] of state.beam) { const l = Math.hypot(c - a, d - b), v = Math.abs(d - b) > 1; for (const [k, al, tn] of [[0.85, 0.35, [1, 0.8, 0.45]], [0.34, 0.95, [1, 0.97, 0.8]]]) put(A.beam, (a + c) / 2, (b + d) / 2, { kx: l / 64, ky: k * (1 + 0.08 * Math.sin(t * 6)), rot: v ? Math.PI / 2 : 0, tint: tn, a: al, solid: 0.15 }); for (let i = 0; i < l / 90; i++) { const u = (t * 0.7 + i / (l / 90)) % 1; put(A.flare, a + (c - a) * u, b + (d - b) * u, { k: 0.34, a: 0.9, solid: 0 }); } light(c, d, 34, gold, 0.8, 0.3); }
    B.kristal.forEach(([x, y], i) => { const on = state.lit[`k${i}`], h = state.hint === i; put(A.kvoet, x, y + 62, { k: 0.95 }); if (on) light(x, y, 76 + Math.sin(t * 5 + i) * 5, gold, 0.7, 0.2); if (h) light(x, y, 74 + Math.sin(t * 7) * 14, [1, 0.6, 0.8], 0.9); put(A.draaikristal, x, y, { k: 0.72 + state.turnT[i] * 0.1, rot: Math.PI / 2 * (state.kristal[i] + 1 - state.turnT[i]) }); });
    B.deur.forEach((d, i) => { const m = state.melt[i]; if (m <= 0.01) return; const hot = Math.min(1, state.heat[i] * 1.5); put(A.ijsdeur, d.x + d.w / 2, d.y + d.h + 4, { ky: d.h / 300 * m, kx: 1 + (1 - m) * 0.5, a: Math.min(1, m * 1.6), sway: hot * Math.sin(t * 40) * 2 }); if (hot) light(d.x, B.kristal[0][1], 60 + hot * 50, gold, hot); });
  }
  // sneeuwpop en sneeuwhopen
  if (vis(B.pop.x, 400)) { const u = state.popT, j = u > 0 ? Math.sin(u / 1.4 * Math.PI) : 0; put(A.poplijf, B.pop.x, 433); put(A.pophoofd, B.pop.x + 1, 350 - j * 44, { rot: j * Math.sin(t * 14) * 0.5 }); }
  for (const [x, y] of B.piles) if (vis(x, y)) { put(A.sneeuwhoop, x, y + 4); light(x, y - 24, 52, [0.9, 0.95, 1], 0.25 + 0.12 * Math.sin(t * 3)); }
  if (!s.klim) { const y = 384 + Math.sin(t * 2) * 6; light(B.wanten.x, y, 100, [1, 0.65, 0.78], 0.6, 0.2); put(A.flare, B.wanten.x, y, { k: 1.4, rot: t * 0.3, a: 0.8, solid: 0 }); put(A.wanten, B.wanten.x, y); }
  // bewoners
  if (vis(B.mo.x, 430)) figure('mo', B.mo.x, 431, (c, x, y) => drawNpc(c, 'mo', x, y, t)); if (vis(B.pip.x, 430)) { figure('pip', B.pip.x, 431, (c, x, y) => drawNpc(c, 'pip', x, y, t)); }
  state.kuikens.forEach((k, i) => { const home = k.mode === 'home'; if (home) { const x = B.pip.x + 46 + i * 27; if (vis(x, 430)) figure('kuiken' + i, x, 431, (c, a, b) => drawNpc(c, 'kuiken', a, b, t + i * 0.4), 0.8); return; } const dx = k.t * k.t * 190; if (!vis(k.x - dx, k.y)) return; light(k.x - dx, k.y - 22, 52, gold, 0.5); figure('kuiken' + i, k.x - dx, k.y + 1 - Math.sin(Math.min(1, k.t) * Math.PI) * 40 + Math.max(0, k.t - 1) ** 2 * 200, (c, a, b) => drawNpc(c, 'kuiken', a, b, t + i, { slide: k.t > 0.4 }), 1); });
  const y = state.yeti; if (vis(y.x, y.y, 260)) {
    const hide = y.mode === 'hide' ? Math.min(1, y.time * 5) : 0; if (y.mode === 'aim' && y.aim !== null) for (const o of y.hits === 2 ? [-90, 90] : [0]) put(A.warn, y.aim + o, y.y - 5, { k: (0.55 + 0.4 * Math.min(1, y.time)) * (0.95 + 0.06 * Math.sin(t * 14)) });
    light(y.x, y.y - 80, 160, y.mode === 'friend' ? [1, 0.85, 0.9] : [0.75, 0.85, 1], 0.35); figure('yeti', y.x, y.y + 2 + hide * 22, (c, a, b) => drawNpc(c, 'yeti', a, b, t, { mode: y.mode, laugh: y.laugh, dir: y.dir }), 1.6); if (hide) put(A.sneeuwmuur, y.x + y.dir * 58, y.y + 4, { ky: hide * 0.95 });
    if (!q.yeti && y.mode !== 'aim') put(A.noordster, y.x - y.dir * 62, y.y - 26, { k: 0.5, tint: [0.86, 0.88, 1], rot: Math.sin(t) * 0.1 });
  }
  for (const b of state.balls) put(A.sneeuwbal, b.x, b.y, { k: b.mine ? 0.9 : 1.05, rot: t * 8 }); if (state.ball) put(A.sneeuwbal, player.x + player.face * 4, player.y - 92 + Math.sin(t * 6) * 2);
  if (q.restored && bloom > 0.3 && vis(B.balloon, -850, 260)) put(A.luchtballon, B.balloon, -686 + Math.sin(t * 1.1) * 4, { k: 0.8, rot: Math.sin(t * 0.7) * 0.02 });
  // top met de Noordster
  if (vis(B.top.x, B.top.y - 80, 400)) { const { x, y: Y } = B.top; put(A.sokkel, x, Y + 4); if (q.restored) { if (bloom > 0) { light(x, Y - 140, 300, [1, 0.9, 0.6], bloom * 0.24); put(A.beam, x, Y - 480, { kx: 10, ky: 1.1 * bloom, rot: Math.PI / 2, tint: [0.8, 1, 0.9], a: 0.26 * bloom, solid: 0 }); } light(x, Y - 140, 96 + Math.sin(t * 2) * 8, gold, 0.55); put(A.noordster, x, Y - 140 + Math.sin(t * 1.4) * 6, { k: 1.1, rot: Math.sin(t * 0.8) * 0.1 }); } else if (q.ster) light(x, Y - 100, 70 + Math.sin(t * 4) * 12, gold, 0.8); }
  if (q.restored && bloom > 0.4) { figure('mo2', B.top.x - 150, B.top.y + 1 - Math.abs(Math.sin(t * 4)) * 14, (c, a, b) => drawNpc(c, 'mo', a, b, t)); figure('pip2', B.top.x + 165, B.top.y + 1 - Math.abs(Math.sin(t * 4 + 1)) * 12, (c, a, b) => drawNpc(c, 'pip', a, b, t)); }
  e.sparks();
  if (q.ster && !q.restored) { const x = player.x - player.face * 32, yy = player.y - 78 + Math.sin(t * 2) * 5; light(x, yy, 56, gold, 0.8); put(A.noordster, x, yy, { k: 0.42 }); }
  if (state.slide === 1) put(A.slee, player.x, player.y - 11, { rot: Math.atan(state.slope) }); G.setKeep(0);
}
export function bergFront(e) {
  const { A, state, t, cam, camY, w, put, rnd, low } = e; if (state.inCave) return;
  for (let i = 0, n = low ? 26 : 54; i < n; i++) { const d = 0.5 + rnd(i) * 0.9, x = cam + (((rnd(i + 40) * 1700 + Math.sin(t * 0.7 + i) * 26 - t * 22 * d - cam * d * 0.5) % (w + 60)) + w + 60) % (w + 60) - 30, y = camY - 40 + (((rnd(i + 80) * 640 + t * 46 * d - camY * d * 0.5) % 640) + 640) % 640; put(A.vlok, x, y, { k: 0.18 + d * 0.24, a: 0.85 }); }
}
// de grot is schemerig; licht en kristallen maken haar zacht helder
export function bergLights(e, U, V, k) {
  const { state, player, cam, camY } = e, o = new Float32Array(20), set = (i, x, y, r, a) => o.set([U(x - cam), V(y - camY), r * k, a], i * 4); set(0, player.x, player.y - 26, 250, 1);
  const near = state.beam.map(([, , x, y]) => [x, y]); near.unshift(B.sun); for (let i = 0; i < 4; i++) { const n = near[i]; set(i + 1, ...(n || [0, 0]), 210, n ? 0.9 : 0); } return o;
}
