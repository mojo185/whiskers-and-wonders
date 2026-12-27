// De Kristalbergen: level als data, daaronder de spelregels (glijden, klimmen, licht, sneeuwballen).
import { sfx } from './audio.js';
import { input, consume } from './input.js';
import { createCore, HALF } from './kern.js';

export const BERG = {
  area: 'berg', width: 8600, demoY: -1090, whale: 120,
  solids: [
    { x: -100, y: 430, w: 1400, h: 400 }, { x: 760, y: 350, w: 150, h: 300 }, { x: 910, y: 270, w: 150, h: 300 }, { x: 1060, y: 190, w: 240, h: 400 },
    { x: 1960, y: 430, w: 700, h: 400 }, { x: 2600, y: -170, w: 1960, h: 1000 },
    { x: 2850, y: -900, w: 550, h: 430, roof: 1 }, { x: 3400, y: -1100, w: 800, h: 380, roof: 1 }, { x: 4186, y: -1100, w: 134, h: 640, roof: 1 }, { x: 3760, y: -260, w: 80, h: 90 },
    { x: 6100, y: 430, w: 860, h: 400 }, { x: 6340, y: -330, w: 160, h: 330 }, { x: 6900, y: -430, w: 1100, h: 1300 }, { x: 7960, y: -690, w: 900, h: 1500 },
  ],
  ledges: [
    { x: 1090, y: 50, w: 120 }, { x: 3560, y: -500, w: 160 }, { x: 3790, y: -390, w: 130 }, { x: 3940, y: -500, w: 160 }, { x: 3440, y: -610, w: 110 },
    { x: 6560, y: 300, w: 130 }, { x: 6560, y: 50, w: 140 }, { x: 6620, y: -370, w: 150 }, { x: 6140, y: -300, w: 130 },
  ],
  ramps: [[1300, 190, 1840, 400], [4560, -170, 5300, 130], [5420, 140, 6100, 430]],
  // klimwanden; dir = aan welke kant van jou de muur staat
  walls: [{ x: 2600, y0: -170, y1: 430, dir: 1 }, { x: 6500, y0: -330, y1: 0, dir: -1 }, { x: 7960, y0: -690, y1: -430, dir: 1 }],
  mover: { x: 6710, w: 90, a: 300, b: 60 }, gondel: { x: 6806, w: 88, a: 430, b: -430 },
  checkpoints: [[220, 430], [1180, 190], [2010, 430], [2700, -170], [3480, -170], [4400, -170], [6180, 430], [7000, -430], [8060, -690]],
  sparks: [[480, 370], [835, 290], [985, 210], [1450, 195], [1650, 270], [1900, 330], [2300, 370], [2555, 180], [2555, -40], [2740, -230], [3640, -630], [3855, -450], [4420, -230], [4760, -150], [5000, -50], [5360, 60], [5600, 160], [5850, 265], [6420, 370], [7450, -500], [8100, -750]],
  mo: { x: 360, y: 430 }, pip: { x: 2090, y: 430 }, wanten: { x: 2380, y: 430 },
  pop: { x: 650, y: 430 }, piles: [[540, 430], [7090, -430], [7290, -430]],
  kuikens: [[1150, 50], [3490, -610], [6200, -300]],
  // licht valt uit het plafond; elk kristal schiet het weg in de richting van zijn punt (0 → 1 ↓ 2 ← 3 ↑)
  sun: [3050, -468], kristal: [[3050, -230], [3640, -230], [3640, -560], [4020, -560], [4020, -230]], start: [2, 1, 2, 3, 2], goal: [0, 3, 0, 1, 0],
  deur: [{ x: 3372, y: -470, w: 28, h: 300 }, { x: 4186, y: -460, w: 28, h: 290 }], cave: [2850, 4186],
  yeti: { x: 7650, from: 7030, a: 7480, b: 7820, y: -430 }, top: { x: 8260, y: -690 },
};
const B = BERG, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const TALK = {
  mo: [['Brrr, welkom! Ik ben Mo. Hier dansten vroeger lichtjes in de lucht.', '🏔️ 🌈'], ['De Noordster is weg van de bergtop. Nu is het noorderlicht gedoofd.', '⭐ ❓ ➜ 🌑'], ['Klim naar de top! Van de ijsbaan glijd je vanzelf.', '⬆️ 🛷 💨']],
  mo2: [['De Noordster hoort helemaal bovenaan. Jij kunt het!', '➡️ ⬆️ ⭐']],
  mo3: [['Kijk omhoog! De lucht danst weer. Dank je wel!', '🌌 💛']],
  pip: [['Mijn drie kuikens zijn stiekem gaan klimmen!', '🐧 🐥🐥🐥'], ['Vind jij ze? Ze zitten graag op hoge plekjes.', '👀 ⬆️']],
  pip2: [['Alle kuikens zijn thuis! Lekker warm bij elkaar.', '🐧 🐥🐥🐥 💛']],
  oor: [['Je hebt al mijn kuikens gevonden! Deze zijn voor jou: warme oorwarmers.', '🐥🐥🐥 ➜ 🎧 💛']],
  wanten: [['Klimwantjes! Loop tegen een muur met kristallen en je klimt omhoog.', '🧤 ➜ 🧗'], ['Laat je los? Dan blijf je gewoon hangen.', '✋ 😊']],
  licht: [['Draai aan het kristal. Het licht schiet weg waar de punt heen wijst.', '✋ 🔄 ➜ ✨'], ['Met licht smelt je de ijsdeur!', '✨ ➜ 🧊 💧']],
  yeti: [['Hoehoe! Ik ben Yoep! Eindelijk iemand om mee te spelen!', '👋 😄'], ['Sneeuwballengevecht! Pak een sneeuwbal en gooi hem naar mij!', '✋ ⚪ ➜ 😆']],
  yeti2: [['Hahaha! Dat was het leukste gevecht ooit!', '⚪ 😆 💛'], ['O jee, is dit de Noordster? Ik dacht dat het een sneeuwbal was! Zet haar maar terug op de top.', '⚪ ❓ ➜ ⭐ ⬆️']],
  yeti3: [['Kom je morgen weer spelen? Ik maak vast nieuwe sneeuwballen!', '⚪⚪⚪ 💛']],
};

export function createBerg(save, hooks) {
  const q = save.berg, core = createCore({ save, hooks, level: { ...B, checkpoints: B.checkpoints.map((c) => c[0]) }, prog: q, fall: ['splash', '#d8f0ff'] });
  const { state, p, persist, burst, near, bump } = core, [sx, sy] = B.checkpoints[q.checkpoint] || B.checkpoints[0];
  Object.assign(p, { x: sx, y: sy, climb: null }); state.safeX = sx; state.safeY = sy;
  Object.assign(state, {
    level: B, hoog: true, bloom: q.restored ? 1 : 0, wavePt: { x: B.top.x, y: B.top.y - 90 }, dark: 0, slide: 0, slope: 0, rush: 0, climbT: 0,
    kristal: q.deur2 ? [...B.goal] : q.deur1 ? [0, ...B.start.slice(1)] : [...B.start], turnT: B.start.map(() => 0), beam: [], melt: [q.deur1 ? 0 : 1, q.deur2 ? 0 : 1], heat: [0, 0], hint: -1, think: 0,
    mover: { x: B.mover.x, y: B.mover.a, w: B.mover.w, moves: true, kind: 'kristal' }, gondel: { x: B.gondel.x, y: B.gondel.b, w: B.gondel.w, moves: true, kind: 'gondel' }, gT: 0,
    kuikens: B.kuikens.map(([x, y], i) => ({ x, y, i, mode: q.kuikens.includes(i) ? 'home' : 'lost', t: 0 })),
    ball: false, balls: [], popHat: q.pop ? 0 : 1, popT: 0,
    yeti: { x: B.yeti.x, y: B.yeti.y, dir: -1, mode: q.yeti ? 'friend' : 'sleep', time: 0, hits: 0, bumps: 0, laugh: 0, shots: 0, aim: null },
    glow: () => 135 + q.sparks.length * 8 + (save.klim ? 20 : 0) + (q.deur2 ? 45 : 0) + (q.yeti ? 100 : state.yeti.hits * 35),
  });

  let key = '', walls = [];
  function solids() {
    const k = `${q.deur1}${q.deur2}`; if (k === key) return; key = k; walls = [...B.solids]; if (!q.deur1) walls.push(B.deur[0]); if (!q.deur2) walls.push(B.deur[1]);
    core.setGround(walls, [...B.ledges, state.mover, state.gondel]); trace();
  }
  // --- licht: volg de straal van kristal naar kristal ---
  function trace() {
    const seg = []; let [x, y] = B.sun, d = 1, from = -1; state.lit = [];
    for (let n = 0; n < 9; n++) {
      const [dx, dy] = DIR[d]; let i = 0, hit = -1, stop = false, door = -1, cx = x, cy = y;
      for (; i < 260 && !stop; i++) {
        cx += dx * 5; cy += dy * 5; hit = B.kristal.findIndex(([a, b], j) => j !== from && Math.abs(a - cx) < 4 && Math.abs(b - cy) < 4); if (hit >= 0) break;
        for (const s of walls) if (cx > s.x && cx < s.x + s.w && cy > s.y && cy < s.y + s.h) { stop = true; door = B.deur.indexOf(s); break; }
      }
      seg.push([x, y, cx, cy]); if (door >= 0) state.lit[door] = true; if (hit < 0 || state.lit[`k${hit}`]) break;
      state.lit[`k${hit}`] = true; [x, y] = B.kristal[hit]; from = hit; d = state.kristal[hit];
    }
    state.beam = seg;
  }
  const locked = (i) => (i === 0 ? q.deur1 : !q.deur1 || q.deur2);
  function turn(i) { if (locked(i)) return; state.kristal[i] = (state.kristal[i] + 1) % 4; state.turnT[i] = 1; state.think += 3; state.hint = -1; sfx('note', [523, 587, 659, 784][state.kristal[i]]); burst(...B.kristal[i], '#bfe8ff', 6); trace(); }
  function updateLight(dt) {
    state.turnT.forEach((v, i) => { state.turnT[i] = Math.max(0, v - dt * 5); });
    for (const i of [0, 1]) {
      const k = `deur${i + 1}`; if (q[k]) { state.melt[i] = Math.max(0, state.melt[i] - dt * 0.8); continue; }
      state.heat[i] = state.lit[i] ? state.heat[i] + dt : 0; if (state.heat[i] > 0.7) { q[k] = true; persist(); sfx('good'); state.cheer = 1.4; burst(B.deur[i].x, -230, '#d8f4ff', 40); hooks.toast('💧 De ijsdeur smelt!'); state.think = 0; state.hint = -1; }
    }
    if (p.x > B.cave[0] && p.x < B.cave[1] && !q.deur2) { state.think += dt; if (state.think > 45) state.hint = B.goal.findIndex((g, i) => !locked(i) && state.kristal[i] !== g); }
  }

  // --- klimmen: tegen de muur duwen is omhoog, loslaten is blijven hangen ---
  const wallAt = () => B.walls.find((w) => Math.abs(p.x - (w.x - w.dir * HALF)) < 9 && p.y > w.y0 + 4 && p.y - 30 < w.y1);
  function climb(dt) {
    const w = p.climb, up = input.x * w.dir > 0.3 || input.y < -0.3, away = input.x * w.dir < -0.5;
    if (consume('jump')) { if (away) { p.climb = null; p.vx = -w.dir * 260; p.vy = -480; sfx('jump'); return; } p.vy = -430; sfx('jump', 0, 0.6); }
    else if (away && !up) { p.climb = null; p.vx = -w.dir * 120; p.vy = 0; return; }
    const want = up ? -185 : input.y > 0.3 ? 210 : 0; p.vy += (want - p.vy) * Math.min(1, dt * 9); p.vx = 0; p.x = w.x - w.dir * HALF; p.face = w.dir; p.ground = false; p.air2 = false; p.on = null; p.glide = 0; p.y += p.vy * dt;
    state.climbT += Math.abs(p.vy) * dt; if (state.climbT > 34) { state.climbT = 0; sfx(`stap${Math.floor(Math.random() * 3)}`, 0, 0.6); burst(w.x, p.y - 30, '#ffffff', 2); }
    if (p.y <= w.y0) { p.climb = null; p.y = w.y0; p.x = w.x + w.dir * 24; p.vy = 0; p.ground = true; sfx('land', 0, 0.6); } else if (p.y > w.y1 + 6) { p.climb = null; p.vy = 0; }
  }
  // --- glijden: vanzelf naar beneden op de slee; teruglopen kan altijd ---
  function slide(dt) {
    const r = B.ramps.find((a) => p.x > a[0] && p.x < a[2]), was = state.slide; state.slide = 0;
    if (r && !p.climb) {
      const s = (r[3] - r[1]) / (r[2] - r[0]), y = r[1] + (p.x - r[0]) * s;
      if (p.vy >= -1 && p.y >= y - (was ? 14 : 0) && p.y < y + 60) {
        const want = input.x < -0.3 ? -130 : input.x > 0.3 ? 470 : 350; if (!was) { state.v = p.vx; if (want > 0) sfx('vlieg'); }
        state.v += Math.max(-900 * dt, Math.min(900 * dt, want - state.v)); p.vx = state.v; p.y = y; p.vy = Math.max(0, s * p.vx); p.ground = true; p.on = null; p.air2 = false; p.off = 0; state.slope = s; state.slide = want > 0 ? 1 : 2; state.rush = want > 0 ? 0.55 : 0;
        if (state.slide === 1 && (state.snowT = (state.snowT || 0) + dt) > 0.03) { state.snowT = 0; state.fx.push({ x: p.x - 20, y: p.y - 2, vx: -40 - Math.random() * 80, vy: -50 - Math.random() * 90, r: 4 + Math.random() * 5, life: 0.5, color: '#ffffff', soft: true }); }
        return;
      }
    }
    if (state.rush > 0) { state.rush -= p.ground ? dt * 2 : dt * 0.4; if (input.x >= 0 && p.stun <= 0) p.vx = Math.max(p.vx, 400); }
  }
  // --- kuikens ---
  function updateKuikens(dt) {
    for (const k of state.kuikens) {
      if (k.mode === 'lost' && Math.abs(p.x - k.x) < 46 && Math.abs(p.y - k.y) < 60) { k.mode = 'away'; k.t = 0; q.kuikens.push(k.i); persist(); sfx('giggle'); burst(k.x, k.y - 20, '#ffe27a', 20); state.cheer = 1; hooks.toast(`🐥 ${q.kuikens.length} van 3 kuikens gevonden!`); }
      else if (k.mode === 'away') { k.t += dt; if (k.t > 2) k.mode = 'home'; }
    }
    if (q.kuikens.length === 3 && !save.oor && p.ground && state.kuikens.every((k) => k.mode === 'home')) { save.oor = save.oorOn = true; persist(); sfx('good'); state.cheer = 1.5; hooks.talk('pip', 'Pip Pinguïn', TALK.oor); }
  }
  // --- sneeuwballen ---
  const G = 900;
  const toss = (x, y, tx, ty, T, mine) => state.balls.push({ x, y, vx: (tx - x) / T, vy: (ty - y) / T - G * T / 2, mine, life: 3 });
  function grab() { state.ball = true; sfx('soft'); burst(p.x, p.y - 20, '#ffffff', 8); }
  function throwBall() {
    const y = state.yeti; let to = null; state.ball = false; sfx('flutter', 0, 0.6);
    if (Math.abs(p.y - y.y) < 200 && Math.abs(p.x - y.x) < 760) to = [y.x, y.y - 70]; else if (Math.abs(p.x - B.pop.x) < 420 && p.y > 200) to = [B.pop.x, B.pop.y - 74];
    if (to) p.face = to[0] < p.x ? -1 : 1; else to = [p.x + p.face * 320, p.y - 10]; toss(p.x + p.face * 14, p.y - 60, ...to, 0.35 + Math.abs(to[0] - p.x) / 1500, true);
  }
  const splat = (b) => { b.life = 0; burst(b.x, b.y, '#ffffff', 14); sfx('land', 0, 0.8); };
  function updateBalls(dt) {
    const y = state.yeti;
    for (const b of state.balls) {
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.mine) {
        if (y.mode === 'hide' && Math.abs(b.x - (y.x + y.dir * 58)) < 24 && b.y > y.y - 130) splat(b);
        else if (y.mode !== 'hide' && Math.abs(b.x - y.x) < 52 && b.y > y.y - 140 && b.y < y.y) { splat(b); hitYeti(); }
        else if (state.popT <= 0 && Math.abs(b.x - B.pop.x) < 30 && b.y > B.pop.y - 100 && p.y > 200) { splat(b); state.popT = 1.4; sfx('giggle'); if (!q.pop) { q.pop = true; persist(); state.cheer = 1; hooks.toast('⚪ Raak! Goed gegooid!'); } }
      } else if (p.safe <= 0 && Math.abs(b.x - p.x) < 28 && b.y > p.y - 62 && b.y < p.y + 6) { splat(b); bump(b.x - b.vx, 200, -220); y.bumps++; }
      if (b.life > 0 && (b.y > (b.x > 6900 ? -430 : 430) && b.vy > 0)) splat(b);
    }
    state.balls = state.balls.filter((b) => b.life > 0); state.popT = Math.max(0, state.popT - dt);
  }
  // --- Yoep de yeti: hij wil gewoon spelen ---
  function hitYeti() {
    const y = state.yeti; if (y.mode === 'friend' || y.mode === 'sleep' || y.laugh > 0) return; y.hits++; y.laugh = 1.3; y.time = 0; y.shots = 0; y.aim = null; sfx('giggle'); burst(y.x, y.y - 90, '#ffe27a', 26); state.cheer = 0.8;
    if (y.hits < 3) { y.mode = 'hide'; return; }
    y.mode = 'friend'; state.balls = []; state.ball = false; q.yeti = q.ster = true; persist(); sfx('win'); state.cheer = 2; hooks.talk('yeti', 'Yoep de Yeti', TALK.yeti2);
  }
  function updateYeti(dt) {
    const y = state.yeti, go = (m) => { y.mode = m; y.time = 0; }, easy = y.bumps >= 4; y.time += dt; y.laugh = Math.max(0, y.laugh - dt);
    if (Math.abs(p.y - y.y) > 330) { if (y.mode !== 'friend') { go('sleep'); y.aim = null; } return; }
    if (Math.abs(p.x - y.x) > 20) y.dir = p.x < y.x ? -1 : 1; if (y.mode === 'friend') return;
    if (y.mode === 'sleep') { if (p.x > B.yeti.from && p.ground) { if (!state.metYeti) { state.metYeti = true; p.vx = 0; hooks.talk('yeti', 'Yoep de Yeti', TALK.yeti); } go('peek'); } return; }
    if (y.mode === 'aim') { y.aim ??= p.x; if (y.time > (easy ? 1.6 : 1.05)) { const T = 0.55 + Math.abs(y.aim - y.x) / 1300; for (const o of y.hits === 2 ? [-90, 90] : [0]) toss(y.x + y.dir * 40, y.y - 118, y.aim + o, y.y - 6, T, false); sfx('flutter', 0, 0.5); y.shots++; y.time = 0; y.aim = null; if (y.shots >= 2) go('peek'); } }
    else if (y.mode === 'peek') { y.x = Math.max(B.yeti.a, Math.min(B.yeti.b, y.x + Math.sin(state.t * 0.9) * 70 * dt)); if (y.time > (easy ? 4.4 : 3.2)) go(y.shots ? 'hide' : 'aim'); }
    else if (y.mode === 'hide' && y.time > 2) { y.shots = 0; go('aim'); }
  }

  function talk(id) {
    if (id === 'mo') { const first = !q.mo; q.mo = true; persist(); return hooks.talk('mo', 'Mo Marmot', q.restored ? TALK.mo3 : first ? TALK.mo : TALK.mo2); }
    if (id === 'pip') return hooks.talk('pip', 'Pip Pinguïn', q.kuikens.length === 3 ? TALK.pip2 : TALK.pip);
    hooks.talk('yeti', 'Yoep de Yeti', TALK.yeti3);
  }
  function restore() { if (q.restored || !q.ster) return; q.restored = true; persist(); sfx('win'); state.cheer = 5; burst(B.top.x, B.top.y - 130, '#fff2a8', 60); hooks.restored(); }
  function targets() {
    if (state.ball) return [{ x: p.x, y: p.y, glyph: '⚪', go: throwBall }];
    return [
      { x: B.whale, y: 430, glyph: '🐋', far: 90, go: () => hooks.travel('zee') },
      { ...B.mo, glyph: '💬', go: () => talk('mo') }, { ...B.pip, glyph: '💬', go: () => talk('pip') },
      ...B.kristal.map(([x, y], i) => ({ x, y: y + 60, glyph: '🔄', far: 56, fary: 45, go: () => turn(i), i })).filter((o) => !locked(o.i)),
      ...B.piles.filter(([x]) => x < 6900 || !q.yeti || q.restored).map(([x, y]) => ({ x, y, glyph: '✋', far: 56, go: grab })),
      ...(q.yeti ? [{ x: state.yeti.x, y: state.yeti.y, glyph: '💬', far: 80, go: () => talk('yeti') }] : []),
      ...(q.ster && !q.restored ? [{ ...B.top, glyph: '⭐', far: 90, go: restore }] : []),
    ];
  }

  solids();
  state.update = (dt, viewW) => {
    state.t += dt; solids();
    state.mover.y = (B.mover.a + B.mover.b) / 2 + Math.cos(state.t * 0.85) * (B.mover.a - B.mover.b) / 2;
    if (q.gondel) { state.gT = (state.gT + dt) % 15; const u = state.gT, e = (v) => v * v * (3 - 2 * v), k = u < 2.5 ? 0 : u < 7.5 ? e((u - 2.5) / 5) : u < 10 ? 1 : 1 - e((u - 10) / 5); state.gondel.y = B.gondel.b + (B.gondel.a - B.gondel.b) * k; }
    else if (p.ground && p.x > 6900 && p.y === -430) { q.gondel = true; persist(); hooks.toast('🚡 De kabelbaan werkt weer!'); sfx('turn'); }
    if (p.climb) climb(dt); else {
      core.move(dt); slide(dt);
      if (save.klim && !state.slide && p.stun <= 0) { const w = wallAt(); if (w && (input.x * w.dir > 0.3 || (input.y < -0.3 && !p.ground))) { p.climb = w; p.vy = Math.min(0, p.vy * 0.4); sfx('tik', 0, 0.5); } }
    }
    B.checkpoints.forEach(([x, y], i) => { if (i !== q.checkpoint && p.ground && Math.abs(p.x - x) < 50 && Math.abs(p.y - y) < 8) { q.checkpoint = i; persist(); } });
    core.collectSparks(); updateLight(dt); updateKuikens(dt); updateBalls(dt); if (p.x > 6700) updateYeti(dt);
    if (!save.klim && Math.abs(p.x - B.wanten.x) < 40 && p.y > 350) { save.klim = true; persist(); sfx('good'); state.cheer = 1.6; burst(B.wanten.x, 380, '#ffb0c8', 40); p.vx = 0; hooks.talk('mo', 'Mo Marmot', TALK.wanten); }
    if (!q.deur1 && !state.saidLight && p.x > 2960 && p.y < -100 && p.ground) { state.saidLight = true; p.vx = 0; hooks.talk('mo', 'Mo Marmot', TALK.licht); }
    const cave = p.x > B.cave[0] - 40 && p.x < B.cave[1] + 20 && p.y < -100, want = !cave || q.restored ? 0 : q.deur2 ? 0.3 : 0.55; state.dark += (want - state.dark) * Math.min(1, dt * 2.5); state.inCave = cave;
    if (q.restored) state.bloom = Math.min(1, state.bloom + dt * 0.2);
    core.aim(targets()); core.common(dt, viewW);
  };
  state.follow = (viewW, k = 1) => {
    const tx = Math.max(0, Math.min(B.width - viewW, p.x + (state.slide === 1 ? 170 : p.face * 60) - viewW / 2)), ty = Math.min(0, p.y - 345 + (state.slide === 1 ? 70 : 0));
    state.cam += (tx - state.cam) * k; state.camY += (ty - state.camY) * k;
  };
  state.partners = () => (Math.abs(p.y - 430) < 5 ? [B.mo, B.pip] : q.yeti && p.y === -430 ? [state.yeti] : []);
  state.sound = () => { const m = state.yeti.mode, boss = m !== 'friend' && m !== 'sleep'; return { theme: boss ? 'dorp' : q.restored ? 'bergfeest' : 'berg', wind: state.inCave ? 0.1 : 0.7, vogels: 0, water: state.inCave ? 0.2 : 0 }; };
  state.bag = () => (q.ster && !q.restored ? '⭐' : '');
  return state;
}
