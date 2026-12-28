// De Onderwaterwereld: level als data, daaronder de spelregels. Hier zwem je vrij rond, zonder luchtmeter.
import { input, consume } from './input.js';
import { sfx } from './audio.js';
import { createCore } from './kern.js';

export const ZEE = {
  area: 'zee', width: 5700, depth: 1240, demoY: 560, sub: [170, 330],
  checkpoints: [[300, 330], [1380, 420], [1700, 420], [2560, 940], [2620, 460], [3080, 150], [3420, 300], [4420, 420], [5180, 800]],
  solids: [
    { x: -200, y: 640, w: 1760, h: 900 }, { x: 430, y: 500, w: 120, h: 140 }, { x: 820, y: 420, w: 140, h: 220 }, { x: 1190, y: 530, w: 140, h: 110 },
    { x: 1560, y: 760, w: 250, h: 60 }, { x: 1560, y: 1170, w: 4400, h: 400 },
    { x: 2300, y: -700, w: 130, h: 1440 }, { x: 3190, y: 260, w: 140, h: 920 },
    { x: 3330, y: -700, w: 1010, h: 790 }, { x: 3330, y: 1000, w: 1010, h: 180 }, { x: 3610, y: 80, w: 110, h: 560 }, { x: 3960, y: 420, w: 110, h: 590 },
    { x: 5560, y: -700, w: 400, h: 1900 },
  ],
  sparks: [[260, 520], [490, 440], [700, 560], [890, 350], [1260, 160], [1660, 300], [1950, 1080], [2140, 620], [2360, 960], [2560, 160], [2820, 700], [3260, 170], [3500, 560], [3840, 860], [4160, 240], [4560, 1080], [5080, 300], [5480, 700]],
  turtle: { x: 460, y: 330 }, mother: { x: 1440, y: 400 },
  babies: [[95, 585], [690, 610], [1030, 600], [1090, 150], [600, 130]], gate: 1560,
  wheels: [{ x: 2110, y: 330 }, { x: 2560, y: 1120 }],
  // stroming: eerst tegen je in, na het stroomwiel met je mee
  currents: [{ x: 2190, y: 750, w: 290, h: 420, dx: 1, dy: 0 }, { x: 2900, y: 40, w: 285, h: 1120, dx: 0, dy: -1 }],
  light: { x: 2700, y: 380 }, veil: { x: 3225, y: -700, w: 30, h: 960 },
  dark: [3300, 4400], lamps: [[3480, 930], [3840, 200], [4190, 930]], gate2: 4345,
  wreck: { x: 1690, y: 1168 }, puffs: [{ x: 1080, y: 330 }, { x: 2800, y: 960 }],
  inkt: { x: 4900, y: 700, from: 4480 }, clam: { x: 5380, y: 1168 }, whale: [4800, 620],
};
const Z = ZEE;
const TALK = {
  schild: [['Hallo, kleine zwemmer! Hier kun je gewoon ademen in je bubbel.', '🫧 😊'], ['De Maanparel is dof geworden. Nu is de hele zee haar kleur kwijt.', '🌙 ⚪ ➜ 🌊'], ['Help eerst Mama Vis. Haar vijf kleintjes zijn verdwaald!', '🐟 ➡️ 🐠']],
  schild2: [['De Maanparel ligt diep in de zee, voorbij de donkere grot.', '⬇️ 🌙']],
  schild3: [['Kijk toch eens hoe de zee straalt! Dank je wel.', '🌊 🌈 💛']],
  mama: [['Mijn vijf visjes zijn verstopt! Zwem naar ze toe, dan volgen ze jou.', '🐠 ➜ 🐟🐟🐟'], ['Breng ze bij mij, dan open ik het zeewier.', '🐟 ➜ 🐠 ➜ 🌿']],
  mama2: [['Allemaal weer thuis! Je bent een schat.', '🐟🐟🐟🐟🐟 💛']],
  licht: [['Een lichtkwalletje! Het zwemt met je mee in het donker.', '🪼 ✨'], ['Maak in de grot de drie lampplanten wakker.', '👆 ➜ 💡💡💡']],
  wiel: [['De stroming is te sterk! Draai aan het stroomwiel.', '🌀 ⬅️ ➜ ➡️']],
  inkt: [['Blub! Ik ben Inktje. Ik pas op de Maanparel. Niemand mag erbij!', '🐙 🌙'], ['Kijk uit voor mijn inktbellen! Als ik de hik krijg, kan ik niets meer.', '⚫ ➜ 😵']],
  inkt2: [['Hihihi! Dat kietelt! Ik was gewoon bang alleen in het donker.', '🐙 😄'], ['Hier is de Maanparel. Leg haar samen met mij in de schelp!', '🌙 ➜ 🐚']],
  inkt3: [['Nu is het nooit meer donker. En ik ben niet meer alleen!', '🐙 💛']],
};

export function createZee(save, hooks) {
  const q = save.zee;
  const core = createCore({ save, hooks, level: { ...Z, checkpoints: Z.checkpoints.map((c) => c[0]) }, prog: q });
  const { state, p, persist, burst, near } = core, [sx, sy] = Z.checkpoints[q.checkpoint] || Z.checkpoints[0];
  Object.assign(p, { x: sx, y: sy, ground: false, tilt: 0, rise: 0 });
  Object.assign(state, {
    swim: true, level: Z, bloom: q.restored ? 1 : 0, wavePt: { x: Z.clam.x, y: Z.clam.y - 90 },
    babies: Z.babies.map(([x, y], i) => ({ x, y, hx: x, hy: y, mode: q.babies.includes(i) ? 'home' : 'lost', i })), chain: [],
    gate: q.gate ? 0 : 1, veil: save.licht ? 0 : 1, gate2: q.lamps.every(Boolean) ? 0 : 1, flow: q.wheels.map((v) => (v ? 1 : -1)), spin: [0, 0], lampGlow: q.lamps.map((v) => (v ? 1 : 0)), dark: 0,
    puffs: Z.puffs.map((k, i) => ({ ...k, hx: k.x, hy: k.y, size: 0, mode: q.puffs.includes(i) ? 'friend' : 'calm', time: 0, laugh: 0, dir: -1 })),
    inkt: { x: Z.inkt.x, y: Z.inkt.y, mode: q.inkt ? 'friend' : 'sleep', time: 0, hits: 0, bumps: 0, laugh: 0, shots: 0 }, bells: [], bubT: 0, kick: 0,
    glow: () => 140 + q.sparks.length * 9 + (q.gate ? 25 : 0) + (save.licht ? 60 : 0) + (q.inkt ? 100 : state.inkt.hits * 35),
  });
  if (q.babies.length) state.babies.forEach((b) => { if (b.mode === 'home') { b.x = Z.mother.x - 40; b.y = Z.mother.y; } });

  let key = '', walls = [];
  function solids() {
    const k = `${q.gate}${save.licht}${q.lamps}`; if (k === key) return; key = k; walls = [...Z.solids];
    if (!q.gate) walls.push({ x: Z.gate - 14, y: -700, w: 28, h: 1345 }); if (!save.licht) walls.push(Z.veil); if (!q.lamps.every(Boolean)) walls.push({ x: Z.gate2 - 14, y: 60, w: 28, h: 960 });
    state.steps = walls;
  }
  // zwemmen: stick of pijltjes in alle richtingen, springknop is een slag omhoog
  const RX = 17, RT = 46;
  const hits = (s) => p.x + RX > s.x && p.x - RX < s.x + s.w && p.y > s.y && p.y - RT < s.y + s.h;
  function swim(dt) {
    p.stun = Math.max(0, p.stun - dt); p.safe = Math.max(0, p.safe - dt); state.kick = Math.max(0, state.kick - dt * 2.4);
    if (consume('jump')) { p.vy = Math.min(p.vy, -285); state.kick = 1; sfx('bubbel', 0, 0.6); bubbles(4); }
    let tx = input.x * 240, ty = input.y * 220, rate = 6.5; if (input.jumpHeld && !input.y) ty = -190; if (!tx && !ty) rate = 3; if (p.stun > 0) { tx = p.vx; ty = p.vy; rate = 1; }
    state.inFlow = null;
    Z.currents.forEach((c, i) => { if (p.x > c.x && p.x < c.x + c.w && p.y > c.y && p.y < c.y + c.h) { const v = 400 * state.flow[i]; state.inFlow = i; if (q.wheels[i] && (input.x * c.dx < -0.3 || input.y * c.dy < -0.3)) { tx *= 0.7; ty *= 0.7; return; } /* tegen een vriendelijke stroom in mag altijd: nooit vastzitten */ if (c.dx) { tx = tx * 0.35 + v * c.dx; rate = 5; } if (c.dy) { ty = ty * 0.35 + v * c.dy; rate = 5; } } });
    p.vx += (tx - p.vx) * Math.min(1, dt * rate); p.vy += (ty - p.vy) * Math.min(1, dt * rate);
    if (input.x) p.face = Math.sign(input.x);
    solids();
    p.x = Math.max(24, Math.min(Z.width - 24, p.x + p.vx * dt)); for (const s of walls) if (hits(s)) { p.x = p.vx > 0 ? s.x - RX : s.x + s.w + RX; p.vx = 0; }
    p.y = Math.max(100, Math.min(Z.depth, p.y + p.vy * dt)); for (const s of walls) if (hits(s)) { p.y = p.vy > 0 ? s.y : s.y + s.h + RT; p.vy = 0; }
    p.tilt += (Math.min(1, Math.abs(p.vx) / 240) - p.tilt) * Math.min(1, dt * 7); p.rise += (Math.max(-1, Math.min(1, p.vy / 220)) - p.rise) * Math.min(1, dt * 7);
    if ((state.bubT += dt * (0.7 + p.tilt)) > 0.55) { state.bubT = 0; bubbles(1); }
    Z.checkpoints.forEach(([x, y], i) => { if (i !== q.checkpoint && Math.abs(p.x - x) < 70 && Math.abs(p.y - y) < 200) { q.checkpoint = i; persist(); } });
  }
  function bubbles(n) { for (let i = 0; i < n; i++) state.fx.push({ x: p.x + p.face * 14 + (Math.random() - 0.5) * 14, y: p.y - 46, vx: (Math.random() - 0.5) * 22, vy: -46 - Math.random() * 40, r: 2.4 + Math.random() * 4, life: 1.5, color: '#ffffff', bubble: true, still: true }); }
  const bump = (fx, fy) => { const a = Math.atan2(p.y - 24 - fy, p.x - fx); p.vx = Math.cos(a) * 300; p.vy = Math.sin(a) * 260; p.stun = 0.3; p.safe = 1.3; sfx('boing'); };

  // --- de vijf visjes ---
  function updateBabies(dt) {
    let ax = p.x - p.face * 34, ay = p.y - 26;
    for (const b of state.babies) if (b.mode === 'lost' && Math.hypot(b.x - p.x, b.y - (p.y - 24)) < 62) { b.mode = 'follow'; state.chain.push(b); sfx('giggle'); burst(b.x, b.y, '#ffd8a0', 10); }
    for (const b of state.chain) {
      const d = Math.hypot(ax - b.x, ay - b.y), k = Math.min(1, dt * (d > 220 ? 9 : 4.2)); if (d > 24) { b.x += (ax - b.x) * k; b.y += (ay - b.y) * k; } b.dir = ax < b.x ? -1 : 1; ax = b.x; ay = b.y;
      if (Math.hypot(b.x - Z.mother.x, b.y - Z.mother.y) < 150) b.mode = 'home';
    }
    if (state.chain.some((b) => b.mode === 'home')) {
      for (const b of state.chain) if (b.mode === 'home') { q.babies.push(b.i); burst(b.x, b.y, '#ff9cb4', 12); } state.chain = state.chain.filter((b) => b.mode !== 'home'); persist(); sfx('spark');
      if (q.babies.length === 5) { q.gate = true; persist(); sfx('good'); state.cheer = 1.5; hooks.talk('mama', 'Mama Vis', TALK.mama2); } else hooks.toast(`🐟 ${q.babies.length} van 5 visjes thuis!`);
    }
    state.babies.forEach((b) => { if (b.mode === 'home') { const a = state.t * 0.9 + b.i * 1.26, tx = Z.mother.x - 14 + Math.cos(a) * 82, ty = Z.mother.y + Math.sin(a) * 46; b.dir = -Math.sin(a) > 0 ? 1 : -1; b.x += (tx - b.x) * Math.min(1, dt * 3); b.y += (ty - b.y) * Math.min(1, dt * 3); } });
  }
  function turnWheel(i) { if (q.wheels[i]) return; q.wheels[i] = 1; persist(); sfx('turn'); sfx('good'); state.cheer = 1; burst(Z.wheels[i].x, Z.wheels[i].y, '#8fe0ff', 26); hooks.toast('🌀 De stroming draait om!'); }
  function wake(i) { if (q.lamps[i]) return; q.lamps[i] = 1; persist(); sfx('note', [523, 659, 784][q.lamps.filter(Boolean).length - 1]); burst(...Z.lamps[i], '#ffe27a', 30); if (q.lamps.every(Boolean)) { sfx('good'); state.cheer = 1.4; hooks.toast('💡 De grot is wakker!'); } }
  // --- bolvissen ---
  function tickle(b, i) { if (b.mode !== 'tired') return; b.mode = 'friend'; b.laugh = 1.2; q.puffs.push(i); persist(); sfx('giggle'); burst(b.x, b.y, '#ffe27a', 22); state.cheer = 0.9; }
  function updatePuff(b, dt) {
    b.time += dt; b.laugh = Math.max(0, b.laugh - dt); const go = (m) => { b.mode = m; b.time = 0; }, d = Math.hypot(p.x - b.x, p.y - 24 - b.y), big = b.mode === 'warn' ? 0.35 : b.mode === 'puff' ? 1 : 0;
    b.size += (big - b.size) * Math.min(1, dt * 7); b.x = b.hx + Math.sin(state.t * 0.5 + b.hy) * 70; b.y = b.hy + Math.sin(state.t * 1.1 + b.hx) * 22; if (d < 320) b.dir = p.x < b.x ? -1 : 1;
    if (b.mode === 'calm' && d < 160) go('warn'); else if (b.mode === 'warn' && b.time > 0.8) { go('puff'); sfx('plop'); } else if (b.mode === 'puff' && b.time > 1.8) go('tired'); else if (b.mode === 'tired' && b.time > 4) go('calm');
    if (b.mode === 'puff' && p.safe <= 0 && d < 66) bump(b.x, b.y);
  }
  // --- Inktje de octopus ---
  function hitInkt() {
    const k = state.inkt; if (k.mode !== 'tired') return; k.hits++; k.laugh = 1.3; k.time = 0; sfx('giggle'); burst(k.x, k.y, '#ff9ac8', 30);
    if (k.hits < 3) { k.mode = 'aim'; k.shots = 0; return; }
    k.mode = 'friend'; state.bells = []; q.inkt = q.pearl = true; persist(); sfx('win'); state.cheer = 2; hooks.talk('inkt', 'Inktje', TALK.inkt2);
  }
  function updateInkt(dt) {
    const k = state.inkt, go = (m) => { k.mode = m; k.time = 0; }; k.time += dt; k.laugh = Math.max(0, k.laugh - dt);
    if (k.mode === 'friend') { k.x += (Z.clam.x - 210 - k.x) * Math.min(1, dt * 0.8); k.y += (Z.clam.y - 150 + Math.sin(state.t) * 10 - k.y) * Math.min(1, dt * 0.8); return; }
    k.y = Z.inkt.y + Math.sin(state.t * 0.9) * 26; const here = p.x > Z.inkt.from - 60;
    if (k.mode === 'sleep') { if (p.x > Z.inkt.from) { if (!state.metInkt) { state.metInkt = true; p.vx = p.vy = 0; hooks.talk('inkt', 'Inktje', TALK.inkt); } go('aim'); k.shots = 0; } return; }
    if (!here) { state.bells = []; go('sleep'); return; }
    if (k.mode === 'aim') { if (k.time > 1.1) { const n = k.hits === 2 ? [-0.5, 0, 0.5] : [0], a = Math.atan2(p.y - 24 - k.y, p.x - k.x), v = k.bumps >= 4 ? 105 : 155; for (const o of n) state.bells.push({ x: k.x + Math.cos(a + o) * 60, y: k.y + Math.sin(a + o) * 60, vx: Math.cos(a + o) * v, vy: Math.sin(a + o) * v, life: 5 }); sfx('plop'); k.shots++; k.time = 0.35; if (k.shots >= 2 + Math.min(1, k.hits)) go('tired'); } }
    else if (k.mode === 'tired' && k.time > 6.5) { go('aim'); k.shots = 0; }
    for (const b of state.bells) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (p.safe <= 0 && Math.hypot(b.x - p.x, b.y - p.y + 24) < 42) { bump(b.x, b.y); k.bumps++; burst(b.x, b.y, '#8c78c8', 14); b.life = 0; } }
    state.bells = state.bells.filter((b) => b.life > 0);
  }
  function talk(id) {
    if (id === 'schild') { const first = !q.schild; q.schild = true; persist(); return hooks.talk('schild', 'Sil Schildpad', q.restored ? TALK.schild3 : first ? TALK.schild : TALK.schild2); }
    if (id === 'mama') return hooks.talk('mama', 'Mama Vis', q.gate ? TALK.mama2 : TALK.mama);
    hooks.talk('inkt', 'Inktje', TALK.inkt3);
  }
  function restore() { if (q.restored || !q.pearl) return; q.restored = true; persist(); sfx('win'); state.cheer = 5; burst(Z.clam.x, Z.clam.y - 110, '#fff2d8', 60); hooks.restored(); }
  // doelen staan op zwemhoogte: y + 24 is waar je voeten dan zijn
  const at = (x, y, glyph, go, far = 80, fary = 90) => ({ x, y: y + 24, glyph, go, far, fary });
  function targets() {
    const k = state.inkt;
    return [
      at(...Z.sub, '🚢', () => hooks.travel('vallei'), 90), at(Z.turtle.x, Z.turtle.y, '💬', () => talk('schild')), at(Z.mother.x, Z.mother.y, '💬', () => talk('mama'), 90),
      ...Z.wheels.map((w, i) => i).filter((i) => !q.wheels[i]).map((i) => at(Z.wheels[i].x, Z.wheels[i].y, '🌀', () => turnWheel(i))),
      ...(save.licht ? Z.lamps.map((l, i) => i).filter((i) => !q.lamps[i]).map((i) => at(...Z.lamps[i], '💡', () => wake(i), 85, 100)) : []),
      ...state.puffs.map((b, i) => [b, i]).filter(([b]) => b.mode === 'tired').map(([b, i]) => at(b.x, b.y, '😆', () => tickle(b, i), 90, 90)),
      ...(k.mode === 'tired' && k.time > 0.4 ? [at(k.x, k.y, '😆', hitInkt, 140, 150)] : k.mode === 'friend' ? [at(k.x, k.y, '💬', () => talk('inkt'), 90, 110)] : []),
      ...(q.restored ? [at(...Z.whale, '🐋', () => hooks.travel('berg'), 170, 120)] : []),
      ...(q.pearl && !q.restored ? [at(Z.clam.x, Z.clam.y - 90, '🌙', restore, 110, 130)] : []),
    ];
  }
  solids();
  state.update = (dt, viewW) => {
    state.t += dt; swim(dt); core.collectSparks(); updateBabies(dt);
    if (!save.licht && Math.hypot(p.x - Z.light.x, p.y - 24 - Z.light.y) < 60) { save.licht = true; persist(); sfx('good'); state.cheer = 1.6; burst(Z.light.x, Z.light.y, '#ffe8a0', 40); p.vx = p.vy = 0; hooks.talk('schild', 'Sil Schildpad', TALK.licht); }
    if (!save.bril && near(Z.wreck.x, Z.wreck.y - 40)) { save.bril = save.brilOn = true; persist(); sfx('good'); state.cheer = 1.4; burst(p.x, p.y - 60, '#8fe0ff', 26); hooks.toast('🤿 Geheim gevonden: een duikbril!'); }
    if (state.inFlow === 0 && !q.wheels[0] && !state.saidWheel) { state.saidWheel = true; hooks.talk('schild', 'Sil Schildpad', TALK.wiel); }
    state.puffs.forEach((b) => { if (Math.abs(p.x - b.hx) < 900) updatePuff(b, dt); }); if (p.x > 4200) updateInkt(dt);
    q.wheels.forEach((v, i) => { state.flow[i] += ((v ? 1 : -1) - state.flow[i]) * Math.min(1, dt * 2.2); state.spin[i] += dt * state.flow[i] * 3; }); q.lamps.forEach((v, i) => { state.lampGlow[i] += ((v ? 1 : 0) - state.lampGlow[i]) * Math.min(1, dt * 3); });
    if (q.gate) state.gate = Math.max(0, state.gate - dt * 0.6); if (save.licht) state.veil = Math.max(0, state.veil - dt * 0.6); if (q.lamps.every(Boolean)) state.gate2 = Math.max(0, state.gate2 - dt * 0.6);
    const cave = p.x > Z.dark[0] && p.x < Z.dark[1], want = q.restored ? 0 : cave ? 0.92 - q.lamps.filter(Boolean).length * 0.2 : p.x >= Z.dark[1] && !q.inkt ? 0.4 : 0; state.dark += (want - state.dark) * Math.min(1, dt * 2);
    if (q.restored) state.bloom = Math.min(1, state.bloom + dt * 0.22);
    core.aim(targets()); core.common(dt, viewW);
  };
  state.follow = (viewW, k = 1) => {
    const tx = Math.max(0, Math.min(Z.width - viewW, p.x + p.face * 50 - viewW / 2)), ty = Math.max(0, Math.min(Z.depth - 540 + 60, p.y - 300));
    state.cam += (tx - state.cam) * k; state.camY += (ty - state.camY) * k;
  };
  state.sound = () => { const m = state.inkt.mode, boss = m !== 'friend' && m !== 'sleep'; return { theme: boss ? 'wolk' : q.restored ? 'zeefeest' : 'zee', wind: 0, vogels: 0, water: 0.5 }; };
  state.bag = () => (q.pearl && !q.restored ? '🌙' : state.chain.length ? '🐟'.repeat(state.chain.length) : '');
  return state;
}
