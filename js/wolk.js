// Het Wolkenrijk: het laatste gebied en de finale. Alles wat je leerde komt samen.
import { sfx } from './audio.js';
import { createCore } from './kern.js';
import { createClimb } from './klim.js';

export const WOLK = {
  area: 'wolk', width: 9100, demoY: -900, balloon: 120,
  solids: [ // zwevende eilanden
    { x: -100, y: 430, w: 1000, h: 130 }, { x: 1180, y: 210, w: 420, h: 130 }, { x: 2230, y: 230, w: 520, h: 130 }, { x: 2700, y: -330, w: 600, h: 130 }, { x: 4560, y: -380, w: 420, h: 130 },
    { x: 5040, y: -60, w: 190, h: 130 }, { x: 6780, y: -440, w: 420, h: 130 }, { x: 7400, y: -440, w: 900, h: 150 }, { x: 8560, y: -440, w: 640, h: 150 }, { x: 8760, y: -820, w: 260, h: 380, rock: 1 },
  ],
  ledges: [{ x: 2400, y: 70, w: 120 }, { x: 3630, y: -310, w: 120 }, { x: 4000, y: -370, w: 120 }, { x: 7410, y: -585, w: 120 }, { x: 7430, y: -745, w: 120 }, { x: 7720, y: -820, w: 140 }, { x: 8070, y: -740, w: 150 }],
  spring: [{ x: 975, y: 440, w: 185 }], // springwolk
  fop: [{ x: 1670, y: 200, w: 120 }, { x: 1860, y: 180, w: 120 }, { x: 2050, y: 200, w: 120 }, { x: 7240, y: -455, w: 120 }], // lost op als je erop staat
  wind: [{ x: 3420, w: 170, top: -540, bot: 200 }, { x: 3790, w: 170, top: -580, bot: 200 }, { x: 4170, w: 190, top: -620, bot: 200 }, { x: 5240, w: 130, top: -640, bot: 120 }, { x: 8340, w: 180, top: -800, bot: 60 }],
  gust: { x: 3320, y: -900, w: 1200, h: 1100, v: 110 },
  stars: [[5080, -450], [5250, -560], [5430, -470], [5600, -580], [5775, -480]], whale: { a: 5890, b: 6560, y: -430, w: 200 },
  vine: { x: 2700, y0: -330, y1: 230, dir: 1 }, rock: { x: 8760, y0: -820, y1: -440, dir: 1 }, bubble: { x: 7590, w: 110, a: -452, b: -812 },
  rain: [2320, 230], sun: [2460, 70], pot: [2630, 230],
  checkpoints: [[220, 430], [1330, 210], [2290, 230], [2790, -330], [4640, -380], [6860, -440], [7470, -440]],
  sparks: [[480, 370], [700, 370], [1060, 250], [1430, 150], [1730, 130], [1920, 110], [2110, 130], [2460, -10], [2680, -40], [3000, -390], [3505, -430], [3690, -370], [3875, -470], [4060, -430], [4265, -520], [4760, -440], [5305, -250], [5430, -540], [6990, -500], [7300, -520], [8430, -650], [8960, -880]],
  wol: { x: 380, y: 430 }, cape: { x: 5130, y: -60 }, bron: { x: 8210, y: -440 },
  friends: [{ id: 'cloud', name: 'Mopperwolk', x: 7490, y: -745 }, { id: 'blik', name: 'Kapitein Blik', x: 8145, y: -740 }, { id: 'inkt', name: 'Inktje', x: 7790, y: -820 }, { id: 'yeti', name: 'Yoep', x: 8900, y: -820 }],
  nevel: { x: 7860, y: -440, from: 7450 }, peeks: [[1540, 170], [3230, -370], [4930, -430]],
};
export const KLEUR = ['#8cb4ff', '#ffd85c', '#ff8cb8', '#8ce89c'];
const W = WOLK;
const TALK = {
  wol: [['Mèèèh, welkom in het Wolkenrijk! Hier weven wij de regenboog.', '🐑 ☁️ 🌈'], ['Van de regenboog krijgt de hele wereld haar kleur. Maar alle draden zijn weg!', '🌈 ❓ ➜ 🌳🎠🌊🏔️'], ['Kleine Nevel heeft ze meegenomen. Hij woont bij de Regenboogbron.', '🌫️ ➡️']],
  wol2: [['Volg de wind, helemaal naar rechts. Daar is Nevel.', '💨 ➡️ 🌫️']],
  wol3: [['Kijk, een regenboog over de hele wereld! Dat heb jij gedaan.', '🌈 🌍 💛']],
  plant: [['Dit zaadje wil heel graag groeien. Het heeft water en zon nodig.', '🌱 ➜ 🌧️ ➕ ☀️']],
  rank: [['Kijk, een klimplant! Met je wantjes kun je omhoog.', '🌿 🧤 ⬆️']],
  ster: [['Spring op alle sterren. Dan wordt er iets groots wakker!', '⭐⭐⭐⭐⭐ ➜ 🐋']],
  nevel: [['N-niet dichterbij! Al deze kleuren zijn van mij. Ik pas er heel goed op!', '🌫️ 🎨 🙅']],
  help: [['Hé, kleintje! Wij zijn er ook! Al je vrienden zijn gekomen.', '☁️ 🤖 🐙 🏔️ 💛'], ['Haal bij ieder van ons een kleur, en geef die aan Nevel!', '🎨 ➜ 🌫️ ➜ 😊']],
  give: [[['Hier is mijn blauw. Zo blauw als een vrolijke lucht!', '☁️ ➜ 💙']], [['Tiktak! Mijn geel, van glimmend goud en zon!', '🤖 ➜ 💛']], [['Blub! Mijn roze. Dat krijg ik als ik moet lachen!', '🐙 ➜ 💗']], [['Hoehoe! Mijn groen. Van het gras onder de sneeuw!', '🏔️ ➜ 💚']]],
  friend: [['Geef de kleur maar aan Nevel. Hij heeft hem nodig!', '🎨 ➜ 🌫️']],
  end: [['Oh... geven jullie mij jullie kleuren? Zomaar?', '🥺 💙💛💗💚'], ['Ik was zo bang dat de kleuren op zouden raken. Daarom stopte ik ze weg.', '🌫️ 🎨 ➜ 📦'], ['Maar als je kleuren deelt, worden het er juist méér! Kom, we wekken de Regenboogbron.', '🎨 ➜ 🎨🎨🎨 🌈']],
  nevel3: [['Ik ben nu de bewaker van de regenboog. Iedereen mag komen kijken!', '🌈 😊']], party: [['Wat een feest! Zonder jou was dit nooit gelukt.', '🎉 💛']],
};

export function createWolk(save, hooks) {
  const q = save.wolk, core = createCore({ save, hooks, level: { ...W, checkpoints: W.checkpoints.map((c) => c[0]) }, prog: q, fall: ['flutter', '#ffffff'] });
  const { state, p, persist, burst, near, bump, bounce } = core, [sx, sy] = W.checkpoints[q.checkpoint] || W.checkpoints[0], grown = () => q.regen && q.zon, awake = () => q.sterren.every(Boolean);
  Object.assign(p, { x: sx, y: sy }); state.safeX = sx; state.safeY = sy;
  Object.assign(state, {
    level: W, hoog: true, bloom: q.restored ? 1 : 0, wavePt: { x: W.bron.x, y: W.bron.y - 80 }, carry: null, plant: grown() ? 1 : q.regen || q.zon ? 0.3 : 0,
    fop: W.fop.map((f) => ({ ...f, hy: f.y, time: 0, mode: 'er', kind: 'fop' })), spring: W.spring.map((s) => ({ ...s, kind: 'spring', push: 0 })), starPads: W.stars.map(([x, y], i) => ({ x: x - 46, y, w: 92, kind: 'ster', i })), starGlow: q.sterren.map(Number),
    whale: { x: W.whale.a, y: 9999, w: W.whale.w, moves: true, kind: 'walvis', dx: 0 }, wT: 0, wIn: awake() ? 1 : 0, bubble: { x: W.bubble.x, y: W.bubble.a, w: W.bubble.w, moves: true, kind: 'bel' },
    kleur: null, mist: [], peek: W.peeks.map(() => 1),
    nevel: { x: W.nevel.x, y: W.nevel.y, mode: q.nevel ? 'friend' : 'sleep', time: 0, laugh: 0, bumps: 0, waves: 0, size: 1, dir: -1 },
    count: () => q.kleuren.filter(Boolean).length, glow: () => 140 + q.sparks.length * 8 + (grown() ? 20 : 0) + (awake() ? 40 : 0) + state.count() * 45,
  });
  core.setGround(W.solids, [...W.ledges, ...state.spring, ...state.fop, ...state.starPads, state.whale, state.bubble]);
  const climb = createClimb({ state, p, burst, color: '#c8f0a8', walls: () => (grown() && state.plant > 0.9 ? [W.vine, W.rock] : [W.rock]) });

  // --- zaadje, regen en zon ---
  function take(k) { state.carry = k; sfx('soft'); burst(p.x, p.y - 60, k === 'zon' ? '#ffe27a' : '#a8d4ff', 10); }
  function water() {
    if (!state.carry) return hooks.talk('wol', 'Wolletje', TALK.plant);
    q[state.carry] = true; persist(); sfx(state.carry === 'zon' ? 'spark' : 'bubbel'); burst(W.pot[0], W.pot[1] - 50, state.carry === 'zon' ? '#ffe27a' : '#a8d4ff', 26); state.carry = null;
    if (grown()) { sfx('good'); state.cheer = 1.4; hooks.talk('wol', 'Wolletje', TALK.rank); } else hooks.toast(q.regen ? '🌱 Nu nog wat zon!' : '🌱 Nu nog wat water!');
  }
  // --- wolken die meedoen ---
  function updateClouds(dt) {
    for (const s of state.spring) { s.push = Math.max(0, s.push - dt * 3); if (p.ground && p.on === s) { bounce(1080); s.push = 1; burst(p.x, s.y, '#ffffff', 10); } }
    for (const f of state.fop) {
      f.time += dt; if (f.mode === 'er' && p.ground && p.on === f) { f.mode = 'weg'; f.time = 0; sfx('soft', 0, 0.5); }
      else if (f.mode === 'weg' && f.time > 1.3) { f.mode = 'leeg'; f.time = 0; f.y = 9999; sfx('plop', 0, 0.5); burst(f.x + f.w / 2, f.hy, '#ffffff', 12); } else if (f.mode === 'leeg' && f.time > 1.8) { f.mode = 'er'; f.time = 0; f.y = f.hy; }
    }
    if (p.glide > 0.4 && p.x > W.gust.x && p.x < W.gust.x + W.gust.w && p.y < W.gust.y + W.gust.h) p.x += W.gust.v * dt;
  }
  // --- sterrenbeeld ---
  function updateStars(dt) {
    if (p.ground && p.on?.kind === 'ster' && !q.sterren[p.on.i]) { q.sterren[p.on.i] = 1; persist(); sfx('note', [523, 587, 659, 784, 880][state.count5 = q.sterren.filter(Boolean).length - 1]); burst(p.x, p.y, '#ffe27a', 24); if (awake()) { sfx('win'); state.cheer = 2; state.wT = 0; hooks.toast('🐋 De Sterrenwalvis is wakker!'); } }
    q.sterren.forEach((v, i) => { state.starGlow[i] += ((v ? 1 : 0) - state.starGlow[i]) * Math.min(1, dt * 4); });
    const w = state.whale; if (!awake()) return; state.wIn = Math.min(1, state.wIn + dt * 0.7); if (state.wIn < 1) return;
    state.wT = (state.wT + dt) % 17; const u = state.wT, e = (v) => v * v * (3 - 2 * v), k = u < 3.5 ? 0 : u < 8.5 ? e((u - 3.5) / 5) : u < 12 ? 1 : 1 - e((u - 12) / 5), x = W.whale.a + (W.whale.b - W.whale.a) * k; w.dx = x - w.x; w.x = x; w.y = W.whale.y + Math.sin(state.t * 0.9) * 7; w.face = u > 11 ? -1 : 1;
  }
  // --- Nevel: hij is niet gemeen, hij is bang ---
  function gift() {
    const n = state.nevel; if (state.kleur === null) return; q.kleuren[state.kleur] = 1; burst(n.x, n.y - 150, KLEUR[state.kleur], 40); state.kleur = null; persist(); sfx('good'); sfx('giggle'); n.laugh = 1.6; n.mode = 'drift'; n.time = 0; n.waves = 0; state.mist = []; state.cheer = 1;
    if (state.count() < 4) return hooks.toast(`🎨 ${state.count()} van 4 kleuren!`);
    n.mode = 'friend'; q.nevel = true; persist(); state.cheer = 2; hooks.talk('nevel', 'Nevel', TALK.end);
  }
  function updateNevel(dt) {
    const n = state.nevel, go = (m) => { n.mode = m; n.time = 0; }, A = W.solids[7], easy = n.bumps >= 4; n.time += dt; n.laugh = Math.max(0, n.laugh - dt); n.size += (1 - state.count() * 0.13 - n.size) * Math.min(1, dt * 2); if (Math.abs(p.x - n.x) > 20) n.dir = p.x < n.x ? -1 : 1;
    if (n.mode === 'friend') { n.x += (W.bron.x - 150 - n.x) * Math.min(1, dt * 0.9); return; }
    if (n.mode === 'sleep') { if (p.x > W.nevel.from && p.y > -700 && p.ground) { go('drift'); if (!q.gezien) { q.gezien = true; persist(); p.vx = 0; hooks.talk('nevel', 'Nevel', TALK.nevel, () => hooks.talk('cloud', 'Mopperwolk', TALK.help)); } } return; }
    n.x = W.nevel.x + Math.sin(state.t * 0.4) * 150;
    if (n.mode === 'drift' && n.time > (easy ? 5 : 3.4)) go('aim'); // haalt diep adem en niest dan een mistbal
    else if (n.mode === 'aim' && n.time > (easy ? 1.5 : 1.1)) { const v = easy ? 170 : 225; for (const d of state.count() >= 2 ? [-1, 1] : [n.dir]) state.mist.push({ x: n.x + d * 50, y: A.y, vx: d * v, life: 6 }); sfx('flutter', 0, 0.7); go(++n.waves < 1 + (state.count() >= 3 && !easy ? 1 : 0) ? 'aim' : 'drift'); if (n.mode === 'drift') n.waves = 0; }
    for (const m of state.mist) { m.x += m.vx * dt; m.life -= dt; if (m.x < A.x + 20 || m.x > A.x + A.w - 20) m.life = 0; if (m.life > 0 && p.safe <= 0 && Math.abs(m.x - p.x) < 36 && p.y > A.y - 46 && p.y < A.y + 10) { bump(m.x, 230, -280); n.bumps++; m.life = 0; } if (m.life <= 0) burst(m.x, m.y - 24, '#d8d4ec', 12); }
    state.mist = state.mist.filter((m) => m.life > 0);
  }
  function friend(i) {
    const f = W.friends[i]; if (q.restored) return hooks.talk(f.id, f.name, TALK.party); if (q.kleuren[i] || state.kleur !== null) return hooks.talk(f.id, f.name, TALK.friend);
    state.kleur = i; sfx('spark'); burst(f.x, f.y - 60, KLEUR[i], 30); hooks.talk(f.id, f.name, TALK.give[i]);
  }
  function restore() { if (q.restored || !q.nevel) return; q.restored = true; persist(); sfx('win'); state.cheer = 7; for (const k of KLEUR) burst(W.bron.x, W.bron.y - 110, k, 26); hooks.restored(); }
  function talk() { const first = !q.wol; q.wol = true; persist(); hooks.talk('wol', 'Wolletje', q.restored ? TALK.wol3 : first ? TALK.wol : TALK.wol2); }
  function targets() {
    const n = state.nevel, a = (o, glyph, go, far = 60, fary = 40) => ({ x: o[0] ?? o.x, y: o[1] ?? o.y, glyph, go, far, fary });
    return [
      a([W.balloon, 430], '🎈', () => hooks.travel('berg'), 90), a(W.wol, '💬', talk),
      ...(!q.regen && state.carry !== 'regen' ? [a(W.rain, '🌧️', () => take('regen'))] : []), ...(!q.zon && state.carry !== 'zon' ? [a(W.sun, '☀️', () => take('zon'))] : []), ...(grown() ? [] : [a(W.pot, '🌱', water, 56)]),
      ...(q.gezien ? W.friends.map((f, i) => a(f, q.restored || q.kleuren[i] || state.kleur !== null ? '💬' : '🎨', () => friend(i), 70)) : []),
      ...(state.kleur !== null ? [a([n.x, n.y], '🎨', gift, 130, 60)] : n.mode === 'friend' ? [a([n.x, n.y], '💬', () => hooks.talk('nevel', 'Nevel', q.restored ? TALK.nevel3 : TALK.end.slice(2)))] : []),
      ...(q.nevel && !q.restored ? [a(W.bron, '🌈', restore, 80)] : []),
    ];
  }
  state.update = (dt, viewW) => {
    state.t += dt; state.bubble.y = (W.bubble.a + W.bubble.b) / 2 + Math.cos(state.t * 0.62) * (W.bubble.a - W.bubble.b) / 2; state.fallY = Math.min(540, state.safeY + 420); updateStars(dt);
    p.updraft = W.wind.some((f) => p.x > f.x && p.x < f.x + f.w && p.y > f.top && p.y < f.bot);
    if (p.climb) climb.step(dt); else { core.move(dt); updateClouds(dt); climb.grab(); }
    W.checkpoints.forEach(([x, y], i) => { if (i !== q.checkpoint && p.ground && Math.abs(p.x - x) < 50 && Math.abs(p.y - y) < 8) { q.checkpoint = i; persist(); } });
    core.collectSparks(); if (grown()) state.plant = Math.min(1, state.plant + dt * 0.45); else if (q.regen || q.zon) state.plant = Math.min(0.3, state.plant + dt * 0.3);
    if (!state.saidPlant && !grown() && p.x > 2280 && p.x < 2420 && p.ground) { state.saidPlant = true; p.vx = 0; hooks.talk('wol', 'Wolletje', TALK.plant); }
    if (!state.saidStar && !awake() && p.x > 4840 && p.y < -300 && p.ground) { state.saidStar = true; p.vx = 0; hooks.talk('wol', 'Wolletje', TALK.ster); }
    if (!save.cape && near(W.cape.x, W.cape.y - 36)) { save.cape = save.capeOn = true; persist(); sfx('good'); state.cheer = 1.5; burst(p.x, p.y - 50, '#ff9ac8', 30); hooks.toast('🌈 Geheim gevonden: een regenboogcape!'); }
    W.peeks.forEach(([x], i) => { if (p.x > x - 330 && state.peek[i] > 0) { if (state.peek[i] === 1) sfx('giggle', 0, 0.35); state.peek[i] = Math.max(0, state.peek[i] - dt * 0.9); } });
    if (p.x > 7200) updateNevel(dt); if (q.restored) state.bloom = Math.min(1, state.bloom + dt * 0.18);
    core.aim(targets()); core.common(dt, viewW);
  };
  state.follow = (viewW, k = 1) => { const tx = Math.max(0, Math.min(W.width - viewW, p.x + p.face * 60 - viewW / 2)), ty = Math.min(0, p.y - 345); state.cam += (tx - state.cam) * k; state.camY += (ty - state.camY) * k; };
  state.wide = () => p.y === -440 && !q.nevel; // Nevel is groot: verder weg blijven tijdens het gesprek
  state.partners = () => (p.y === 430 ? [W.wol] : p.y === -440 && state.nevel.mode === 'friend' ? [state.nevel] : []);
  state.sound = () => { const m = state.nevel.mode; return { theme: q.restored ? 'finale' : m !== 'friend' && m !== 'sleep' ? 'nevel' : 'wolken', wind: 0.8, vogels: q.restored ? 0.5 : 0, water: 0 }; };
  state.bag = () => (state.kleur !== null ? ['💙', '💛', '💗', '💚'][state.kleur] : state.carry ? { regen: '🌧️', zon: '☀️' }[state.carry] : '');
  return state;
}
