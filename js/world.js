// Spelregels: beweging, interacties, puzzel en voortgang.
import { LEVEL, TALK } from './level.js';
import { input, consume } from './input.js';
import { sfx, setHappy } from './audio.js';

const SPEED = 270, GRAVITY = 1700, JUMP = 660, COYOTE = 0.12, BUFFER = 0.13, HALF = 14, HEIGHT = 50;

export function createWorld(save, hooks) {
  const state = {
    s: save, t: 0, cam: 0, camY: 0, bloom: save.restored ? 1 : 0, bridgeGrow: save.bridge ? 1 : 0, cover: 1,
    seq: [], bounce: [0, 0, 0], hint: null, mistakes: 0, puzzleTime: 0, fx: [], target: null, glyph: '', zoom: 1, lift: 0, cheer: 0, step: 0,
    player: { x: LEVEL.checkpoints[save.checkpoint] ?? LEVEL.start.x, y: 430, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, squash: 0 },
  };
  setHappy(save.restored);
  const p = state.player;
  const persist = () => hooks.save();

  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) state.fx.push({ x, y, vx: (Math.random() - 0.5) * 180, vy: -Math.random() * 180, r: 3 + Math.random() * 3, life: 0.6 + Math.random() * 0.6, color });
  }
  function dust(n, spread = 40) {
    for (let i = 0; i < n; i++) state.fx.push({ x: p.x + (Math.random() - 0.5) * 16, y: p.y - 3, vx: (Math.random() - 0.5) * spread * 2, vy: -Math.random() * 34, r: 6 + Math.random() * 7, life: 0.45, color: '#ffeccc', soft: true });
  }
  function solids() {
    return save.bridge && state.bridgeGrow >= 1 ? [...LEVEL.solids, { ...LEVEL.bridge, h: 14 }] : LEVEL.solids;
  }

  function move(dt) {
    const want = input.x * SPEED;
    const accel = p.ground ? 2200 : 1500;
    p.vx += Math.max(-accel * dt, Math.min(accel * dt, want - p.vx));
    if (input.x) p.face = Math.sign(input.x);
    p.coyote = p.ground ? COYOTE : p.coyote - dt;
    p.buffer = consume('jump') ? BUFFER : p.buffer - dt;
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.buffer = 0; p.coyote = 0; p.ground = false; dust(4); sfx('jump'); }
    // los laten = lagere sprong
    const g = p.vy < 0 && !input.jumpHeld ? GRAVITY * 1.8 : GRAVITY;
    p.vy = Math.min(900, p.vy + g * dt);
    const all = solids();
    p.x = Math.max(20, Math.min(LEVEL.width - 20, p.x + p.vx * dt));
    for (const s of all) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && p.y > s.y + 8 && p.y - HEIGHT < s.y + s.h) {
      p.x = p.x < s.x + s.w / 2 ? s.x - HALF : s.x + s.w + HALF; p.vx = 0;
    }
    const before = p.y, wasAir = !p.ground, fall = p.vy;
    p.y += p.vy * dt; p.ground = false;
    if (p.vy >= 0) for (const s of [...all, ...LEVEL.ledges]) {
      if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && before <= s.y + 8 && p.y >= s.y) { p.y = s.y; p.vy = 0; p.ground = true; }
    }
    if (p.ground && wasAir && fall > 250) { p.squash = 0.18; dust(7, 60); sfx('land'); }
    p.squash = Math.max(0, p.squash - dt);
    if (p.y > 540) { // in het water: meteen terug, niets kwijt
      sfx('splash'); burst(p.x, 465, '#bfe8ff', 16);
      p.x = LEVEL.checkpoints[save.checkpoint]; p.y = 430; p.vx = p.vy = 0; p.ground = true;
    }
    // controlepunten alleen op vaste grond
    if (p.ground && p.y === 430) LEVEL.checkpoints.forEach((cx, i) => {
      if (i !== save.checkpoint && Math.abs(p.x - cx) < 40) { save.checkpoint = i; persist(); }
    });
  }

  function talk(id) {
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
    if (save.restored) return;
    if (!save.seed) return hooks.talk('owl', 'Oma Uil', TALK.treeSleep);
    save.restored = true; save.seed = false; persist(); setHappy(true); sfx('win'); state.cheer = 5;
    burst(LEVEL.tree.x, 300, '#fff2a8', 60); hooks.restored();
  }
  function findTarget() {
    const list = [
      ...LEVEL.npcs.map((n) => ({ x: n.x, y: n.y, glyph: '💬', go: () => talk(n.id) })),
      ...LEVEL.mushrooms.map((m, i) => ({ x: m.x, y: m.y, glyph: '♪', go: () => pushMushroom(i) })),
      ...(save.restored ? [] : [{ x: LEVEL.tree.x, y: 430, glyph: save.seed ? '🌱' : '?', go: useTree }]),
    ];
    return list.filter((o) => Math.abs(o.x - p.x) < 48 && Math.abs(o.y - p.y) < 40).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] || null;
  }

  function collect() {
    const near = (x, y) => Math.abs(x - p.x) < 50 && Math.abs(y - (p.y - 28)) < 50;
    LEVEL.sparks.forEach(([x, y], i) => {
      if (!save.sparks.includes(i) && near(x, y)) { save.sparks.push(i); sfx('spark'); burst(x, y, '#ffe27a'); persist(); }
    });
    if (!save.seed && !save.restored && near(LEVEL.seed.x, LEVEL.seed.y)) {
      save.seed = true; persist(); sfx('good'); state.cheer = 1.3; burst(LEVEL.seed.x, LEVEL.seed.y, '#d8ff8a', 24); hooks.toast('🌱 Het lichtzaadje! Breng het naar de Hartboom ➜');
    }
    if (!save.crownFound && near(LEVEL.crown.x, LEVEL.crown.y)) {
      save.crownFound = save.crownOn = true; persist(); sfx('good'); state.cheer = 1.3; burst(p.x, p.y - 60, '#ff7aa8', 24); hooks.toast('🌸 Geheim gevonden: een bloemenkrans!');
    }
  }

  state.update = (dt, viewW) => {
    state.t += dt;
    move(dt); collect();
    state.cheer = Math.max(0, state.cheer - dt); state.zoom += (1 - state.zoom) * Math.min(1, dt * 4); state.lift += (0 - state.lift) * Math.min(1, dt * 4);
    if (p.ground && Math.abs(p.vx) > 180 && (state.step += dt) > 0.13) { state.step = 0; dust(1, 20); }
    state.target = findTarget();
    state.glyph = state.target?.glyph || '';
    if (consume('use')) state.target?.go();
    // hint als het lang niet lukt
    if (!save.bridge && p.x > 2000 && p.x < 2500) state.puzzleTime += dt;
    state.hint = !save.bridge && (state.mistakes >= 3 || state.puzzleTime > 45) ? LEVEL.order[state.seq.length] : null;
    state.bounce = state.bounce.map((b) => Math.max(0, b - dt * 3));
    if (save.bridge) state.bridgeGrow = Math.min(1, state.bridgeGrow + dt * 0.8);
    if (save.restored) state.bloom = Math.min(1, state.bloom + dt * 0.22);
    const inSecret = p.x > 680 && p.x < 920 && p.y < 200;
    state.cover += ((inSecret ? 0 : 1) - state.cover) * Math.min(1, dt * 5);
    for (const f of state.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.soft ? -10 : 240) * dt; f.life -= dt; }
    state.fx = state.fx.filter((f) => f.life > 0);
    state.follow(viewW, Math.min(1, dt * 6));
  };
  // tijdens een gesprek: netjes naast elkaar staan en de camera komt dichterbij
  state.idle = (dt, viewW, lift = 0) => {
    state.t += dt; state.target = null; state.lift += (lift - state.lift) * Math.min(1, dt * 4); state.zoom += (1.32 - state.zoom) * Math.min(1, dt * 3);
    const n = LEVEL.npcs.find((o) => Math.abs(o.x - p.x) < 75);
    if (n && p.ground) { const side = p.x <= n.x ? -1 : 1, d = n.x + side * 66 - p.x; p.vx = Math.abs(d) > 3 ? Math.sign(d) * 110 : 0; p.x += Math.abs(d) > 3 ? p.vx * dt : 0; p.face = p.vx ? Math.sign(p.vx) : -side; } else p.vx = 0;
    state.follow(viewW, Math.min(1, dt * 4));
  };
  state.follow = (viewW, k = 1) => {
    const tx = Math.max(0, Math.min(LEVEL.width - viewW, p.x + p.face * 60 - viewW / 2));
    const ty = Math.min(0, p.y - 260);
    state.cam += (tx - state.cam) * k; state.camY += (ty - state.camY) * k;
  };
  return state;
}
