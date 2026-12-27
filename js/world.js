// Het Fluisterbos: interacties, puzzels en voortgang van het eerste gebied.
import { LEVEL, TALK } from './level.js';
import { sfx } from './audio.js';
import { createCore, HALF } from './kern.js';

export function createWorld(save, hooks) {
  const core = createCore({ save, hooks, level: LEVEL, prog: save, ground: () => solids() });
  const { state, p, persist, burst, near, bump, bounce } = core;
  Object.assign(state, {
    bloom: save.restored ? 1 : 0, bridgeGrow: save.bridge ? 1 : 0, cover: 1, seq: [], bounce: [0, 0, 0], hint: null, mistakes: 0, puzzleTime: 0, wallTime: 0, bumps: 0,
    shade: { x: LEVEL.shade.x, y: 430, dir: -1, mode: 'hop', time: 0, tickles: 0, laugh: 0, friend: save.shadeFriend },
  });
  Object.assign(state, {
    mirrors: save.mirrors ? [...LEVEL.light.goal] : [...LEVEL.light.start], angles: null, beam: [], gate: save.mirrors ? 0 : 1, lightTime: 0, lightHint: -1,
    acorn: { x: save.mill ? LEVEL.mill.bowl : LEVEL.mill.acorn, spin: 0, v: 0 }, mill: save.mill ? 1 : 0, wheel: 0, elevator: { ...LEVEL.mill.lift, y: LEVEL.mill.lift.low, kind: 'lift', moves: true, t: 0 },
    cave: 0, trailT: 0, cloud: { x: LEVEL.tree.x - (save.cloud ? 330 : 0), y: LEVEL.cloud.up, mode: save.cloud ? 'happy' : 'sleep', time: 0, hits: 0, bumps: 0, left: 0, aim: [], drops: [], laugh: 0 },
  });
  state.angles = state.mirrors.map((m) => (m ? 1 : -1));

  let landKey = '';
  function solids() {
    const k = `${save.bridge && state.bridgeGrow >= 1}${save.mirrors}`;
    if (k !== landKey) {
      landKey = k; const land = [...LEVEL.solids]; if (save.bridge && state.bridgeGrow >= 1) land.push({ ...LEVEL.bridge, h: 14 });
      if (!save.mirrors) land.push({ x: LEVEL.light.gate - 14, y: -600, w: 28, h: 1030 });
      core.setGround(land, [...LEVEL.ledges, state.elevator]);
    }
  }

  // schaduwbolletje: huppelen -> aankondigen -> rollen -> duizelig (dan kun je kietelen)
  const go = (mode) => { state.shade.mode = mode; state.shade.time = 0; };
  function tickle() {
    const b = state.shade; if (b.friend || b.laugh > 0) return;
    b.tickles++; b.laugh = 0.9; sfx('giggle'); burst(b.x, 395, '#c9a4ff', 14); go('hop');
    if (b.tickles >= 3) {
      b.friend = save.shadeFriend = true; persist(); sfx('good'); state.cheer = 1.6; burst(b.x, 390, '#ffe27a', 40);
      hooks.toast('💛 Het schaduwbolletje is nu je vriend!');
    }
  }
  function updateShade(dt) {
    const b = state.shade, A = LEVEL.shade; b.time += dt; b.laugh = Math.max(0, b.laugh - dt); b.y = 430;
    const near = p.x > A.from - 130 && p.x < A.to + 130, stepTo = (v) => { b.x += b.dir * v * dt; if (b.x < A.from) { b.x = A.from; b.dir = 1; } if (b.x > A.to) { b.x = A.to; b.dir = -1; } };
    if (b.friend) { b.y -= Math.abs(Math.sin(state.t * 3.4)) * 16; if (Math.abs(p.x - b.x) < 300) b.dir = p.x < b.x ? -1 : 1; return; }
    if (b.laugh > 0) return;
    if (b.mode === 'hop') { stepTo(70); b.y -= Math.abs(Math.sin(b.time * 5)) * 20; if (near && b.time > 2.2) { go('warn'); b.dir = p.x < b.x ? -1 : 1; } }
    else if (b.mode === 'warn') { if (b.time > 0.95) go('roll'); }
    else if (b.mode === 'roll') { stepTo(state.bumps >= 4 ? 150 : 235); if (b.time > 1.05) go('dizzy'); }
    else if (b.time > 3) go('hop');
    const dx = p.x - b.x; if (Math.abs(dx) > 40 || p.y < b.y - 48) return;
    if (p.vy > 0 && p.y < b.y - 14) { bounce(); tickle(); }
    else if (b.mode !== 'dizzy' && p.safe <= 0) { // even opzij gestuiterd, je raakt niets kwijt
      bump(b.x); state.bumps++; burst(p.x, p.y - 30, '#c9a4ff', 8);
      if (b.mode === 'roll') go('dizzy');
    }
  }

  // --- lichtpuzzel ---
  function traceLight() {
    const Q = LEVEL.light, pts = [[...Q.from]]; let [x, y] = Q.from, dx = 1, dy = 0, done = false;
    for (let n = 0; n < 6; n++) {
      let best = null, bi = -1;
      Q.mirrors.forEach((m, i) => { const ax = m.x - x, ay = m.y - y, along = ax * dx + ay * dy; if (along > 4 && Math.abs(ax * dy - ay * dx) < 6 && (!best || along < best)) { best = along; bi = i; } });
      if (bi < 0) { const far = dx ? 420 : dy > 0 ? 430 - y : 420, stop = dx > 0 ? Math.min(far, Q.gate - 14 - x) : far; pts.push([x + dx * stop, y + dy * stop]); done = dy > 0 && Math.abs(x - Q.flower[0]) < 8; break; }
      x = Q.mirrors[bi].x; y = Q.mirrors[bi].y; pts.push([x, y]); [dx, dy] = state.mirrors[bi] ? [dy, dx] : [-dy, -dx];
    }
    state.beam = pts; return done;
  }
  traceLight();
  function turnMirror(i) {
    if (save.mirrors) return; state.mirrors[i] ^= 1; sfx('turn'); burst(LEVEL.light.mirrors[i].x, LEVEL.light.mirrors[i].y, '#fff2a8', 8); state.lightTime = 0;
    if (traceLight()) { save.mirrors = true; persist(); sfx('good'); state.cheer = 1.4; burst(LEVEL.light.flower[0], 380, '#ffd0ec', 40); burst(LEVEL.light.gate, 330, '#b4e86a', 40); hooks.toast('🌸 De lichtbloem gaat open!'); }
  }
  // --- eikel, waterrad en lift ---
  function updateMill(dt) {
    const M = LEVEL.mill, a = state.acorn, R = 27;
    if (!save.mill) {
      const gap = a.x - p.x, reach = R + HALF - 3;
      if (p.y > 395 && Math.abs(gap) < reach && p.vx * gap >= 0 && (p.vx || a.v)) { // duwen: samen vooruit, op wandeltempo
        const d = Math.sign(gap) || p.face; p.vx = Math.max(-165, Math.min(165, p.vx)); a.x += Math.max(-260 * dt, Math.min(260 * dt, p.x + d * reach - a.x)); a.v = p.vx;
      }
      a.x += a.v * dt; a.spin += a.v * dt / R; a.v *= Math.exp(-3.2 * dt);
      if (a.x < M.from) { a.x = M.from; a.v = Math.abs(a.v) * 0.5; }
      if (Math.abs(a.x - M.bowl) < 9) { a.x = M.bowl; a.v = 0; save.mill = true; persist(); sfx('good'); state.cheer = 1.4; burst(M.bowl, 420, '#ffe27a', 26); hooks.toast('💧 Het waterrad draait!'); }
      if (!save.mill && a.x > M.bowl) a.x = M.bowl;
    }
    if (save.mill) state.mill = Math.min(1, state.mill + dt * 0.8);
    state.wheel += dt * 1.5 * state.mill;
    const L = state.elevator; if (state.mill >= 1) { L.t += dt; const u = (L.t % 9) / 9, s = (v) => v * v * (3 - 2 * v); L.y = L.low + (L.high - L.low) * (u < 0.2 ? 0 : u < 0.45 ? s((u - 0.2) / 0.25) : u < 0.72 ? 1 : s(1 - (u - 0.72) / 0.28)); }
  }
  // --- finale: de Mopperwolk ---
  function hitCloud() {
    const c = state.cloud; if (c.mode !== 'tired') return; c.hits++; c.laugh = 1.2; c.time = 0; sfx('giggle'); burst(c.x, c.y, '#ffffff', 26); burst(c.x, c.y, ['#ff9ac8', '#ffe27a', '#8fe0ff'][c.hits % 3], 20);
    if (c.hits < 3) { c.mode = 'rise'; return; }
    c.mode = 'happy'; save.cloud = true; persist(); sfx('win'); state.cheer = 2; for (let i = 0; i < 6; i++) burst(c.x + (i - 3) * 40, 240, ['#ff9ac8', '#ffe27a', '#8fe0ff'][i % 3], 10);
    hooks.talk('cloud', 'Mopperwolk', TALK.cloudEnd);
  }
  function updateCloud(dt) {
    if (save.restored) return;
    const c = state.cloud, C = LEVEL.cloud, to = (x, y, k) => { c.x += (x - c.x) * Math.min(1, dt * k); c.y += (y - c.y) * Math.min(1, dt * k); }, go2 = (m) => { c.mode = m; c.time = 0; };
    c.time += dt; c.laugh = Math.max(0, c.laugh - dt); const here = p.x > C.from - 60 && p.x < C.to + 80, px = Math.max(C.from, Math.min(C.to, p.x));
    if (c.mode === 'happy') { to(LEVEL.tree.x - 330 + Math.sin(state.t * 0.5) * 30, 190 + Math.sin(state.t * 1.3) * 12, 1.2); return; }
    if (c.mode === 'sleep') { to(LEVEL.tree.x, C.up, 1); if (p.x > C.from + 40 && p.ground) { go2('rise'); state.seenCloud || hooks.talk('cloud', 'Mopperwolk', TALK.cloudStart); state.seenCloud = true; p.vx = 0; } return; }
    if (!here) { c.drops = []; c.aim = []; go2('sleep'); return; }
    if (c.mode === 'rise') { to(px, C.up, 2); if (c.time > 1.4) { c.left = 2 + (c.hits > 0 ? 1 : 0); go2('aim'); c.aim = null; } }
    else if (c.mode === 'aim') {
      if (!c.aim) c.aim = (c.hits === 2 ? [-125, 0, 125] : [0]).map((d) => Math.max(C.from - 40, Math.min(C.to + 40, px + d)));
      to(c.aim[c.aim.length >> 1], C.up, 5); if (c.time > (c.bumps >= 4 ? 1.7 : 1.15)) { for (const x of c.aim) c.drops.push({ x, y: c.y + 40, vy: 60 }); sfx('plop'); go2('drop'); }
    } else if (c.mode === 'drop') { if (!c.drops.length && c.time > 0.5) { c.aim = null; go2(--c.left > 0 ? 'aim' : 'tired'); } }
    else if (c.mode === 'tired') {
      to(c.x, 330, 2.4); if (c.time > 7) go2('rise');
      if (c.time > 0.7 && p.vy > 60 && Math.abs(p.x - c.x) < 78 && p.y > c.y - 48 && p.y < c.y + 30) { bounce(560); hitCloud(); }
    }
    for (const d of c.drops) {
      d.vy = Math.min(330, d.vy + 420 * dt); d.y += d.vy * dt;
      if (p.safe <= 0 && Math.abs(d.x - p.x) < 34 && d.y > p.y - 62 && d.y < p.y + 6) { bump(d.x, 230, -240); c.bumps++; burst(d.x, d.y, '#aab4d8', 14); d.y = 999; }
      if (d.y > 424 && d.y < 900) { burst(d.x, 422, '#c8d0f0', 9); d.y = 999; }
    }
    c.drops = c.drops.filter((d) => d.y < 900);
  }

  function talk(id) {
    if (id === 'cloud') { sfx('giggle'); return hooks.talk('cloud', 'Mopperwolk', TALK.cloudDone); }
    if (id === 'mouse') {
      if (save.plush === 1) { save.plush = 2; persist(); sfx('good'); state.cheer = 1.6; burst(2412, 380, '#ffe27a', 30); return hooks.talk('mouse', 'Moe Muis', TALK.mouseThanks); }
      return hooks.talk('mouse', 'Moe Muis', save.plush ? TALK.mouseDone : TALK.mouse);
    }
    if (id === 'shade') { sfx('giggle'); return hooks.talk('shade', 'Bolletje', TALK.shade); }
    if (id === 'owl') {
      if (save.restored) return hooks.talk('owl', 'Oma Uil', TALK.owlDone);
      const first = !save.talkedOwl; save.talkedOwl = true; persist();
      return hooks.talk('owl', 'Oma Uil', first ? TALK.owlStart : TALK.owlAgain);
    }
    hooks.talk('hog', 'Stekel', save.bridge ? TALK.hogDone : TALK.hog);
  }
  function pushMushroom(i) {
    const m = LEVEL.mushrooms[i];
    state.bounce[i] = 1; sfx('note', m.note); burst(m.x, m.y - 50, m.color, 6);
    if (save.bridge) return;
    if (m.symbol !== LEVEL.order[state.seq.length]) {
      state.seq = []; state.mistakes++; setTimeout(() => sfx('soft'), 300);
      return;
    }
    state.seq.push(m.symbol);
    if (state.seq.length === LEVEL.order.length) {
      save.bridge = true; state.hint = null; persist(); sfx('good'); state.cheer = 1.3; hooks.toast('🌉 De brug groeit!');
    }
  }
  function useTree() {
    if (save.restored || !save.cloud) return;
    if (!save.seed) return hooks.talk('owl', 'Oma Uil', TALK.treeSleep);
    save.restored = true; save.seed = false; persist(); sfx('win'); state.cheer = 5;
    burst(LEVEL.tree.x, 300, '#fff2a8', 60); hooks.restored();
  }
  const TRAIN = { x: LEVEL.train, y: 430, glyph: '🚂', far: 90, go: () => hooks.travel('vallei') };
  function targets() {
    return [
      ...LEVEL.npcs.map((n) => ({ x: n.x, y: n.y, glyph: '💬', go: () => talk(n.id) })),
      ...LEVEL.mushrooms.map((m, i) => ({ x: m.x, y: m.y, glyph: '♪', go: () => pushMushroom(i) })),
      ...(state.shade.friend ? [{ x: state.shade.x, y: 430, glyph: '💬', go: () => talk('shade') }] : state.shade.mode === 'dizzy' ? [{ x: state.shade.x, y: 430, far: 70, glyph: '✋', go: tickle }] : []),
      ...(save.mirrors ? [] : LEVEL.light.mirrors.map((m, i) => ({ x: m.x, y: m.feet, glyph: '↻', go: () => turnMirror(i) }))),
      ...(state.cloud.mode === 'tired' && state.cloud.time > 0.6 ? [{ x: state.cloud.x, y: 430, far: 95, glyph: '✋', go: hitCloud }] : []),
      ...(save.restored || !save.cloud ? [] : [{ x: LEVEL.tree.x, y: 430, glyph: save.seed ? '🌱' : '?', go: useTree }]),
      ...(save.restored ? [TRAIN] : []),
    ];
  }

  function collect() {
    core.collectSparks();
    if (!save.seed && !save.restored && near(LEVEL.seed.x, LEVEL.seed.y)) {
      save.seed = true; persist(); sfx('good'); state.cheer = 1.3; burst(LEVEL.seed.x, LEVEL.seed.y, '#d8ff8a', 24); hooks.toast('🌱 Het lichtzaadje! Breng het naar de Hartboom ➜');
    }
    if (!save.wings && Math.abs(p.x - LEVEL.windflower.x) < 34) {
      save.wings = true; persist(); sfx('good'); state.cheer = 1.6; burst(LEVEL.windflower.x, 360, '#ffb0e0', 40); p.vx = 0;
      hooks.talk('owl', 'Oma Uil', TALK.wind);
    }
    if (!save.plush && near(LEVEL.plush.x, LEVEL.plush.y)) { save.plush = 1; persist(); sfx('good'); state.cheer = 1.2; burst(LEVEL.plush.x, LEVEL.plush.y, '#ffd0a0', 24); hooks.toast('🧸 De verloren knuffel! Breng hem naar Moe Muis'); }
    if (!save.trail && Math.abs(LEVEL.cave.x - p.x) < 30 && p.y > 350) { save.trail = save.trailOn = true; persist(); sfx('good'); state.cheer = 1.6; burst(LEVEL.cave.x, 390, '#8fe0ff', 40); hooks.toast('✨ Geheim gevonden: een sterrenspoor!'); }
    if (!save.crownFound && near(LEVEL.crown.x, LEVEL.crown.y)) {
      save.crownFound = save.crownOn = true; persist(); sfx('good'); state.cheer = 1.3; burst(p.x, p.y - 60, '#ff7aa8', 24); hooks.toast('🌸 Geheim gevonden: een bloemenkrans!');
    }
  }

  solids();
  state.update = (dt, viewW) => {
    state.t += dt;
    core.move(dt); collect();
    if (Math.abs(p.x - LEVEL.shade.x) < 1100) updateShade(dt);
    if (p.x > 5000 && p.x < 6700) updateMill(dt); else if (save.mill) state.mill = 1;
    if (p.x > 6600) updateCloud(dt);
    state.angles.forEach((v, i) => { state.angles[i] += ((state.mirrors[i] ? 1 : -1) - v) * Math.min(1, dt * 12); });
    if (save.mirrors) state.gate = Math.max(0, state.gate - dt * 0.8);
    if (!save.mirrors && p.x > 4480 && p.x < 5030) state.lightTime += dt;
    state.lightHint = !save.mirrors && state.lightTime > 25 ? state.mirrors.findIndex((m, i) => m !== LEVEL.light.goal[i]) : -1;
    state.cave += ((p.x > 5905 && p.x < 6125 && p.y > 200 ? 1 : 0) - state.cave) * Math.min(1, dt * 5);
    // blijft iemand voor de oefenmuur staan, dan toont een ballonnetje de dubbele sprong
    const atWall = save.wings && p.x > 3200 && p.x < 3360 && p.y > 300; state.wallTime = atWall ? state.wallTime + dt : 0;
    state.tip = state.wallTime > 4 ? { x: p.x, y: p.y, glyph: '⤒⤒' } : null;
    core.aim(targets());
    // hint als het lang niet lukt
    if (!save.bridge && p.x > 2000 && p.x < 2500) state.puzzleTime += dt;
    state.hint = !save.bridge && (state.mistakes >= 3 || state.puzzleTime > 45) ? LEVEL.order[state.seq.length] : null;
    for (let i = 0; i < 3; i++) state.bounce[i] = Math.max(0, state.bounce[i] - dt * 3);
    if (save.bridge) state.bridgeGrow = Math.min(1, state.bridgeGrow + dt * 0.8);
    if (save.restored) state.bloom = Math.min(1, state.bloom + dt * 0.22);
    const inSecret = p.x > 680 && p.x < 920 && p.y < 200;
    state.cover += ((inSecret ? 0 : 1) - state.cover) * Math.min(1, dt * 5);
    core.common(dt, viewW);
  };
  state.partners = () => (state.shade.friend ? [...LEVEL.npcs, state.shade] : LEVEL.npcs);
  // welke muziek en natuur horen bij deze plek?
  const waters = [[1400, 1760], [2500, 2900], [3560, 3890]];
  state.sound = () => {
    const c = state.cloud, boss = !save.cloud && c.mode !== 'sleep' && c.mode !== 'happy', village = p.x > 1770 && p.x < 2520;
    let d = 9999; for (const [a, b] of waters) d = Math.min(d, p.x < a ? a - p.x : p.x > b ? p.x - b : 0); d = Math.min(d, Math.abs(p.x - LEVEL.mill.gutter[0]) * 0.8);
    return { theme: boss ? 'wolk' : village ? 'dorp' : save.restored ? 'blij' : 'bos', wind: save.restored ? 0.5 : 0.9, vogels: boss ? 0.15 : save.restored ? 1 : 0.5, water: Math.round(Math.max(0, 1 - d / 520) ** 1.6 * 20) / 20 };
  };
  state.bag = () => save.seed && '🌱';
  return state;
}
