// De Speelgoedvallei: level als data, daaronder de spelregels van dit gebied.
import { sfx } from './audio.js';
import { createCore } from './kern.js';

export const VALLEY = {
  area: 'vallei', width: 7060, train: 120, sub: 6880,
  solids: [
    { x: -100, y: 430, w: 1300, h: 300 },
    { x: 520, y: 350, w: 80, h: 80, cube: 0 }, { x: 600, y: 270, w: 80, h: 160, cube: 1 }, { x: 680, y: 350, w: 80, h: 80, cube: 2 },
    { x: 1940, y: 430, w: 1360, h: 300 },
    { x: 4150, y: 430, w: 3010, h: 300 },
  ],
  ledges: [
    { x: 3665, y: 405, w: 150, kind: 'plank' }, { x: 3650, y: 50, w: 170, kind: 'plank' },
    { x: 5720, y: 292, w: 130, kind: 'plank' }, { x: 6040, y: 292, w: 130, kind: 'plank' },
  ],
  // wagentjes boven de knikkerzee; ze ontmoeten elkaar in het midden
  wagons: [{ a: 1205, b: 1405, y: 424, w: 150 }, { a: 1785, b: 1560, y: 424, w: 150 }],
  checkpoints: [220, 1140, 2000, 2860, 3230, 4210, 5120, 5480],
  sparks: [[400, 370], [640, 200], [1000, 370], [1340, 330], [1740, 330], [2050, 300], [2660, 220], [3080, 370], [3540, 210], [3950, 210], [4300, 370], [5300, 370], [5785, 235], [6560, 370]],
  npcs: [{ id: 'lapje', name: 'Beer Lapje', x: 330, y: 430 }, { id: 'popjes', name: 'De Popjes', x: 2010, y: 430 }],
  // tandwielen: 0 klein, 1 middel, 2 groot
  gears: { pick: [[2130, 2], [2230, 0], [2330, 1]], axle: [[2470, 0], [2600, 2], [2725, 1]], y: 318, r: [26, 40, 58], gate: 2820 },
  parasol: { x: 3010, y: 430 },
  fans: [{ x: 3400, w: 190, top: -40 }, { x: 3860, w: 190, top: 60 }],
  hat: { x: 3735, y: 16 },
  tracks: { start: [4330, 235], j: [[4470, 235], [4640, 160], [4640, 312]], ends: [[4860, 105], [4860, 200], [4860, 275], [4860, 362]], levers: [4470, 4600, 4730], go: 4330, start0: [0, 0, 1], goal: 2, gate: 5040 },
  kevers: [{ from: 820, to: 1080 }, { from: 5190, to: 5400 }],
  blik: { from: 5620, to: 6240, home: 5960 },
  box: { x: 6440, y: 430 },
};
const TALK = {
  lapje: [['Welkom in de Speelgoedvallei! Ooit draaide hier alles vrolijk rond.', '🧸 🎠'], ['De Grote Speeldoos is stilgevallen. Nu beweegt er bijna niets meer.', '🎵 ➜ 🤫'], ['Zoek de gouden sleutel en wind haar weer op!', '🔑 ➜ 🎠']],
  lapje2: [['De Grote Speeldoos staat helemaal achteraan. Jij kunt het!', '➡️ 🎠']],
  lapje3: [['Hoor je dat? Alles danst weer! Dank je wel, lieverd.', '🎵 🧸 💛']],
  popjes: [['De poort is stuk! De tandwielen zijn van de muur gevallen.', '⚙️ ⬇️'], ['Pak een tandwiel en zoek de plek die even groot is.', '👆 ⚙️ ➜ ⭕']],
  popjes2: [['Klik, klak, klaar! Alles past.', '⚙️ ⚙️ ⚙️']],
  parasol: [['Een zweefparasol! Houd springen ingedrukt, dan zweef je.', '⤒ ⏳ ➜ ☂️'], ['De ventilatoren blazen je omhoog!', '🌀 ⬆️']],
  tracks: [['Zet de wissels goed. Dan rijdt het treintje naar de sleutel!', '🔀 🚂 ➜ 🔑']],
  blik: [['Tiktak! Ik ben Kapitein Blik! Mijn veer staat veel te strak!', '🤖 🌀'], ['Ik kan niet stoppen! Spring opzij als ik ga rennen!', '💨 ⤒']],
  blik2: [['Pfff... wat een rust. Dank je, kleine vriend!', '🤖 💛'], ['Wind nu de Grote Speeldoos op met de sleutel!', '🔑 ➜ 🎠']],
  blik3: [['Tiktak, tiktak. Heerlijk rustig zo.', '🤖 💛']],
  noKey: [['De Grote Speeldoos heeft de gouden sleutel nodig.', '🔑 ❓']],
};

export function createValley(save, hooks) {
  const V = VALLEY, q = save.vallei;
  const core = createCore({ save, hooks, level: V, prog: q, ground: () => solids(), fall: ['knikker', '#ffd27a'] });
  const { state, p, persist, burst, near, bump, bounce } = core;
  Object.assign(state, {
    bloom: q.restored ? 1 : 0, wavePt: { x: V.box.x, y: 330 },
    wagons: V.wagons.map((w) => ({ x: w.a, y: w.y, w: w.w, kind: 'wagon', moves: true, dx: 0 })),
    carry: null, gears: [...q.gears], shake: [0, 0, 0], spin: 0, gate: q.gate ? 0 : 1, gate2: q.tracks ? 0 : 1, miss: 0,
    tracks: q.tracks ? [0, 0, 0] : [...V.tracks.start0], tries: 0, ride: null, trainAt: [...V.tracks.start], lamp: -1,
    kevers: V.kevers.map((k, i) => ({ ...k, x: (k.from + k.to) / 2, dir: 1, mode: q.kevers.includes(i) ? 'friend' : 'walk', time: 0, laugh: 0 })),
    blik: { x: q.blik ? V.blik.to - 50 : V.blik.home, y: 430, dir: -1, mode: q.blik ? 'friend' : 'sleep', time: 0, hits: 0, bumps: 0, laugh: 0, dashes: 0 },
    glow: () => 125 + q.sparks.length * 9 + (q.gate ? 25 : 0) + (q.key ? 40 : 0) + (q.blik ? 110 : state.blik.hits * 40),
  });
  if (q.tracks) state.trainAt = [...V.tracks.ends[V.tracks.goal]];

  let key = '';
  function solids() {
    const k = `${q.gate}${q.tracks}`; if (k === key) return; key = k;
    const land = [...V.solids]; if (!q.gate) land.push({ x: V.gears.gate - 16, y: -700, w: 32, h: 1130 }); if (!q.tracks) land.push({ x: V.tracks.gate - 16, y: -700, w: 32, h: 1130 });
    core.setGround(land, [...V.ledges, ...state.wagons]);
  }
  // heen en weer met rustpauzes; staan ze stil, dan kun je overstappen
  function moveWagons(dt) {
    const u = (state.t % 9) / 9, ease = (v) => v * v * (3 - 2 * v), k = u < 0.2 ? 0 : u < 0.5 ? ease((u - 0.2) / 0.3) : u < 0.7 ? 1 : ease(1 - (u - 0.7) / 0.3);
    state.wagons.forEach((w, i) => { const x = V.wagons[i].a + (V.wagons[i].b - V.wagons[i].a) * k; w.dx = x - w.x; w.x = x; }); void dt;
  }

  // --- tandwielen ---
  const lying = (i) => state.carry !== i && !state.gears[V.gears.axle.findIndex((a) => a[1] === V.gears.pick[i][1])];
  function takeGear(i) { if (state.carry !== null) sfx('plop'); state.carry = i; sfx('turn'); }
  function placeGear(a) {
    if (state.carry === null) { state.shake[a] = 0.5; return sfx('soft'); }
    const size = V.gears.pick[state.carry][1], [x, need] = V.gears.axle[a];
    if (size !== need) { state.shake[a] = 0.6; state.miss++; return sfx('soft'); } // past niet: gewoon nog eens proberen
    state.gears[a] = 1; q.gears = [...state.gears]; state.carry = null; persist(); sfx('tik'); burst(x, V.gears.y, '#ffe27a', 18);
    if (state.gears.every(Boolean)) { q.gate = true; persist(); sfx('good'); state.cheer = 1.4; hooks.toast('⚙️ De poort gaat open!'); }
  }
  // --- treinspoor ---
  const route = () => { const T = V.tracks, [a, b, c] = state.tracks, e = a ? 2 + (c ? 1 : 0) : b ? 1 : 0; return { pts: [T.start, T.j[0], a ? T.j[2] : T.j[1], T.ends[e]], end: e }; };
  function flip(i) { if (q.tracks || state.ride) return; state.tracks[i] ^= 1; sfx('tik'); state.lamp = -1; }
  function ride() { if (q.tracks || state.ride) return; const r = route(); state.ride = { ...r, u: 0, back: false }; sfx('toet', 0, 0.7); }
  function updateRide(dt) {
    const r = state.ride; if (!r) return;
    r.u += dt * (r.back ? 1.7 : 0.85) * (r.back ? -1 : 1); const u = Math.max(0, Math.min(2.999, r.u)), i = Math.floor(u), f = u - i, [x0, y0] = r.pts[i], [x1, y1] = r.pts[i + 1];
    state.trainAt = [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, Math.atan2(y1 - y0, x1 - x0)];
    if (!r.back && r.u >= 3) {
      if (r.end === V.tracks.goal) { state.ride = null; state.trainAt = [...V.tracks.ends[r.end], 0]; q.tracks = q.key = true; persist(); sfx('good'); state.cheer = 1.6; burst(...V.tracks.ends[r.end], '#ffe27a', 40); hooks.toast('🔑 De gouden sleutel!'); }
      else { r.back = true; state.tries++; sfx('boing'); burst(...V.tracks.ends[r.end], '#ffffff', 10); if (state.tries >= 2) state.lamp = !state.tracks[0] ? 0 : 2; }
    } else if (r.back && r.u <= 0) { state.ride = null; state.trainAt = [...V.tracks.start, 0]; }
  }
  // --- opwindkevers: een tik en ze worden een vrolijke trampoline ---
  function unwind(k, i) { if (k.mode === 'friend') return; k.mode = 'friend'; k.laugh = 1; q.kevers.push(i); persist(); sfx('giggle'); sfx('tik'); burst(k.x, 400, '#ffe27a', 22); state.cheer = 0.9; }
  function updateKever(k, i, dt) {
    k.time += dt; k.laugh = Math.max(0, k.laugh - dt); const dx = p.x - k.x;
    if (k.mode !== 'friend') { k.x += k.dir * 62 * dt; if (k.x < k.from) { k.x = k.from; k.dir = 1; } if (k.x > k.to) { k.x = k.to; k.dir = -1; } }
    if (Math.abs(dx) > 38 || p.y < 380) return;
    if (p.vy > 0 && p.y < 418) { bounce(k.mode === 'friend' ? 860 : 560); k.laugh = 0.7; unwind(k, i); }
    else if (k.mode !== 'friend' && p.safe <= 0) bump(k.x, 260, -260);
  }
  // --- Kapitein Blik ---
  function hitBlik() {
    const b = state.blik; if (b.mode !== 'dizzy') return; b.hits++; b.laugh = 1.2; b.time = 0; sfx('giggle'); sfx('tik'); burst(b.x, 330, '#ffe27a', 30);
    if (b.hits < 3) { b.mode = 'march'; b.dashes = 0; return; }
    b.mode = 'friend'; q.blik = true; persist(); sfx('win'); state.cheer = 2; hooks.talk('blik', 'Kapitein Blik', TALK.blik2);
  }
  function updateBlik(dt) {
    const b = state.blik, B = V.blik, go = (m) => { b.mode = m; b.time = 0; }; b.time += dt; b.laugh = Math.max(0, b.laugh - dt);
    if (b.mode === 'friend') { b.x += (B.to - 50 - b.x) * Math.min(1, dt); if (Math.abs(p.x - b.x) < 260) b.dir = p.x < b.x ? -1 : 1; return; }
    const here = p.x > B.from - 90 && p.x < B.to + 90;
    if (b.mode === 'sleep') { if (here && p.ground && p.x > B.from - 30) { if (!state.metBlik) { state.metBlik = true; p.vx = 0; hooks.talk('blik', 'Kapitein Blik', TALK.blik); } go('march'); } return; }
    if (!here) { if (b.mode !== 'sleep') go('sleep'); return; }
    const easy = b.bumps >= 3;
    if (b.mode === 'march') { b.dir = p.x < b.x ? -1 : 1; b.x += b.dir * 58 * dt; if (b.time > 1.9) go('warn'); }
    else if (b.mode === 'warn') { if (b.time > (easy ? 1.7 : 1.15)) { go('dash'); sfx('toet', 0, 0.5); } }
    else if (b.mode === 'dash') {
      b.x += b.dir * (easy ? 240 : 340) * dt;
      if (b.x < B.from || b.x > B.to) { b.x = Math.max(B.from, Math.min(B.to, b.x)); sfx('boing'); sfx('land'); burst(b.x + b.dir * 40, 380, '#ffffff', 16); if (b.hits === 2 && b.dashes === 0) { b.dashes = 1; b.dir *= -1; go('warn'); } else go('dizzy'); }
    } else if (b.mode === 'dizzy' && b.time > 6) go('march');
    const dx = p.x - b.x; if (Math.abs(dx) > 46 || p.y < b.y - 104 || b.laugh > 0) return;
    if (p.vy > 0 && p.y < b.y - 62) { bounce(600); if (b.mode === 'dizzy') hitBlik(); }
    else if (b.mode !== 'dizzy' && p.safe <= 0) { bump(b.x, 320, -320); b.bumps++; }
  }

  function talk(id) {
    if (id === 'lapje') { const first = !q.lapje; q.lapje = true; persist(); return hooks.talk('lapje', 'Beer Lapje', q.restored ? TALK.lapje3 : first ? TALK.lapje : TALK.lapje2); }
    if (id === 'popjes') return hooks.talk('popjes', 'De Popjes', q.gate ? TALK.popjes2 : TALK.popjes);
    hooks.talk('blik', 'Kapitein Blik', TALK.blik3);
  }
  function wind() {
    if (q.restored) return sfx('spark'); if (!q.key) return hooks.talk('lapje', 'Beer Lapje', TALK.noKey);
    q.restored = true; persist(); sfx('win'); state.cheer = 5; burst(V.box.x, 280, '#fff2a8', 60); hooks.restored();
  }
  function targets() {
    const G = V.gears, T = V.tracks, b = state.blik;
    return [
      { x: V.train, y: 430, glyph: '🚂', far: 80, go: () => hooks.travel('bos') },
      ...(q.restored ? [{ x: V.sub, y: 430, glyph: '🚢', far: 90, go: () => hooks.travel('zee') }] : []),
      ...V.npcs.map((n) => ({ x: n.x, y: 430, glyph: '💬', go: () => talk(n.id) })),
      ...(q.gate ? [] : [...G.pick.map(([x], i) => i).filter(lying).map((i) => ({ x: G.pick[i][0], y: 430, glyph: '⚙️', go: () => takeGear(i) })), ...G.axle.map(([x], i) => i).filter((i) => !state.gears[i]).map((i) => ({ x: G.axle[i][0], y: 430, glyph: state.carry === null ? '?' : '⚙️', far: 56, go: () => placeGear(i) }))]),
      ...(q.tracks || state.ride ? [] : [{ x: T.go, y: 430, glyph: '🚂', go: ride }, ...T.levers.map((x, i) => ({ x, y: 430, glyph: '🔀', go: () => flip(i) }))]),
      ...(b.mode === 'friend' ? [{ x: b.x, y: 430, glyph: '💬', far: 60, go: () => talk('blik') }] : b.mode === 'dizzy' && b.time > 0.3 ? [{ x: b.x, y: 430, glyph: '😆', far: 100, go: hitBlik }] : []),
      ...(q.blik && !q.restored ? [{ x: V.box.x, y: 430, glyph: '🔑', far: 80, go: wind }] : []),
    ];
  }

  solids();
  state.update = (dt, viewW) => {
    state.t += dt; moveWagons(dt);
    p.updraft = save.glide && V.fans.some((f) => p.x > f.x && p.x < f.x + f.w && p.y > f.top && p.y < 520);
    core.move(dt); core.collectSparks();
    if (!save.glide && Math.abs(p.x - V.parasol.x) < 36) { save.glide = true; persist(); sfx('good'); state.cheer = 1.6; burst(V.parasol.x, 350, '#ffb0c8', 40); p.vx = 0; hooks.talk('lapje', 'Beer Lapje', TALK.parasol); }
    if (!save.hat && near(V.hat.x, V.hat.y)) { save.hat = save.hatOn = true; persist(); sfx('good'); state.cheer = 1.4; burst(p.x, p.y - 60, '#ff9cb4', 26); hooks.toast('🥳 Geheim gevonden: een feestmuts!'); }
    if (!q.tracks && !state.saidTracks && p.x > 4270 && p.x < 4420 && p.ground) { state.saidTracks = true; p.vx = 0; hooks.talk('popjes', 'De Popjes', TALK.tracks); }
    state.kevers.forEach((k, i) => { if (Math.abs(p.x - k.x) < 900) updateKever(k, i, dt); });
    if (p.x > 5300) updateBlik(dt);
    updateRide(dt);
    state.shake.forEach((v, i) => { state.shake[i] = Math.max(0, v - dt); });
    if (q.gate) { state.gate = Math.max(0, state.gate - dt * 0.6); state.spin += dt; } if (q.tracks) state.gate2 = Math.max(0, state.gate2 - dt * 0.6);
    if (q.restored) state.bloom = Math.min(1, state.bloom + dt * 0.22);
    // staat iemand zonder te zweven bij de knikkerzee, dan toont een ballonnetje hoe het moet
    state.stuck = save.glide && p.x > 3180 && p.x < 3310 && p.ground ? (state.stuck || 0) + dt : 0; state.tip = state.stuck > 5 ? { x: p.x, y: p.y, glyph: '☂️' } : null;
    core.aim(targets()); core.common(dt, viewW);
  };
  state.partners = () => (state.blik.mode === 'friend' ? [...V.npcs, state.blik] : V.npcs);
  state.sound = () => { const b = state.blik, boss = b.mode !== 'friend' && b.mode !== 'sleep'; return { theme: boss ? 'blik' : q.restored ? 'feest' : 'speelgoed', wind: 0.35, vogels: q.restored ? 0.5 : 0.12, water: 0 }; };
  state.bag = () => (q.key && !q.restored ? '🔑' : '');
  return state;
}
