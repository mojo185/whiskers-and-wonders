// Spelregels: beweging, interacties, puzzel en voortgang.
import { LEVEL, TALK } from './level.js';
import { input, consume } from './input.js';
import { sfx, setHappy } from './audio.js';

const SPEED = 275, GRAVITY = 1600, JUMP = 705, JUMP2 = 630, COYOTE = 0.18, BUFFER = 0.18, HALF = 14, EDGE = 22, STEP = 20, HEIGHT = 50;

export function createWorld(save, hooks) {
  const state = {
    s: save, t: 0, cam: 0, camY: 0, bloom: save.restored ? 1 : 0, bridgeGrow: save.bridge ? 1 : 0, cover: 1,
    seq: [], bounce: [0, 0, 0], hint: null, mistakes: 0, puzzleTime: 0, fx: [], target: null, glyph: '', zoom: 1, lift: 0, cheer: 0, step: 0,
    player: { x: LEVEL.checkpoints[save.checkpoint] ?? LEVEL.start.x, y: 430, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, squash: 0, air2: false, wing: 0, stun: 0, safe: 0, off: 0 },
    tip: null, wallTime: 0, bumps: 0,
    shade: { x: LEVEL.shade.x, y: 430, dir: -1, mode: 'hop', time: 0, tickles: 0, laugh: 0, friend: save.shadeFriend },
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
    p.stun = Math.max(0, p.stun - dt); p.safe = Math.max(0, p.safe - dt); p.wing = Math.max(0, p.wing - dt);
    const want = p.stun > 0 ? p.vx : input.x * SPEED;
    // snel op gang, nog sneller stoppen en omkeren
    const turn = want === 0 || want * p.vx < 0, accel = p.ground ? (turn ? 5200 : 3800) : (turn ? 3400 : 2800);
    p.vx += Math.max(-accel * dt, Math.min(accel * dt, want - p.vx));
    if (input.x) p.face = Math.sign(input.x);
    p.coyote = p.ground ? COYOTE : p.coyote - dt;
    p.buffer = consume('jump') ? BUFFER : p.buffer - dt;
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.buffer = 0; p.coyote = 0; p.ground = false; dust(4); sfx('jump'); }
    // vlindersprong: nog een keer springen in de lucht (vlak boven de grond wacht hij op de landing)
    else if (save.wings && p.buffer > 0 && !p.air2 && !p.ground && !(p.vy > 0 && [...solids(), ...LEVEL.ledges].some((s) => p.x + HALF > s.x && p.x - HALF < s.x + s.w && s.y >= p.y && s.y - p.y < 24))) {
      p.vy = -JUMP2; p.buffer = 0; p.air2 = true; p.wing = 0.5; sfx('flutter'); burst(p.x, p.y - 8, '#ffd0ec', 9);
    }
    // kort tikken geeft een iets lagere sprong, nooit een mini-sprongetje
    const g = p.vy < 0 && !input.jumpHeld ? GRAVITY * 1.22 : GRAVITY;
    p.vy = Math.min(900, p.vy + g * dt);
    const all = solids();
    p.x = Math.max(20, Math.min(LEVEL.width - 20, p.x + p.vx * dt));
    for (const s of all) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && p.y > s.y + STEP && p.y - HEIGHT < s.y + s.h) {
      p.x = p.x < s.x + s.w / 2 ? s.x - HALF : s.x + s.w + HALF; p.vx = 0;
    }
    const before = p.y, wasAir = !p.ground, fall = p.vy;
    p.y += p.vy * dt; p.ground = false;
    // ruime landing: een teen op de rand of net te laag telt ook
    if (p.vy >= 0) {
      let hit = null;
      for (const s of [...all, ...LEVEL.ledges]) if (p.x + EDGE > s.x && p.x - EDGE < s.x + s.w && before <= s.y + STEP && p.y >= s.y && (!hit || s.y < hit.y)) hit = s;
      if (hit) { if (p.y - hit.y > 3 && before > hit.y) p.off = Math.min(STEP, before - hit.y); p.y = hit.y; p.vy = 0; p.ground = true; if (!LEVEL.ledges.includes(hit)) state.safeX = Math.max(hit.x + 40, Math.min(hit.x + hit.w - 40, p.x)); }
    }
    p.off = Math.max(0, p.off - dt * 160);
    if (p.ground) p.air2 = false;
    if (p.ground && wasAir && fall > 250) { p.squash = 0.18; dust(7, 60); sfx('land'); }
    p.squash = Math.max(0, p.squash - dt);
    if (p.y > 540) { // in het water: meteen terug op de oever waar je sprong, niets kwijt
      sfx('splash'); burst(p.x, 465, '#bfe8ff', 16);
      p.x = state.safeX ?? LEVEL.checkpoints[save.checkpoint]; p.y = 430; p.off = 0; p.vx = p.vy = 0; p.ground = true;
    }
    // controlepunten alleen op vaste grond
    if (p.ground && p.y === 430) LEVEL.checkpoints.forEach((cx, i) => {
      if (i !== save.checkpoint && Math.abs(p.x - cx) < 40) { save.checkpoint = i; persist(); }
    });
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
    if (p.vy > 0 && p.y < b.y - 14) { p.vy = -520; p.ground = false; p.air2 = false; p.safe = 0.6; sfx('boing'); tickle(); }
    else if (b.mode !== 'dizzy' && p.safe <= 0) { // even opzij gestuiterd, je raakt niets kwijt
      const side = Math.sign(dx) || 1; p.vx = side * 300; p.vy = -300; p.ground = false; p.stun = 0.28; p.safe = 1.2; state.bumps++; sfx('boing'); burst(p.x, p.y - 30, '#c9a4ff', 8);
      if (b.mode === 'roll') go('dizzy');
    }
  }

  function talk(id) {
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
    if (save.restored) return;
    if (!save.seed) return hooks.talk('owl', 'Oma Uil', TALK.treeSleep);
    save.restored = true; save.seed = false; persist(); setHappy(true); sfx('win'); state.cheer = 5;
    burst(LEVEL.tree.x, 300, '#fff2a8', 60); hooks.restored();
  }
  function findTarget() {
    const list = [
      ...LEVEL.npcs.map((n) => ({ x: n.x, y: n.y, glyph: '💬', go: () => talk(n.id) })),
      ...LEVEL.mushrooms.map((m, i) => ({ x: m.x, y: m.y, glyph: '♪', go: () => pushMushroom(i) })),
      ...(state.shade.friend ? [{ x: state.shade.x, y: 430, glyph: '💬', go: () => talk('shade') }] : state.shade.mode === 'dizzy' ? [{ x: state.shade.x, y: 430, far: 70, glyph: '✋', go: tickle }] : []),
      ...(save.restored ? [] : [{ x: LEVEL.tree.x, y: 430, glyph: save.seed ? '🌱' : '?', go: useTree }]),
    ];
    return list.filter((o) => Math.abs(o.x - p.x) < (o.far || 48) && Math.abs(o.y - p.y) < 40).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] || null;
  }

  function collect() {
    const near = (x, y) => Math.abs(x - p.x) < 50 && Math.abs(y - (p.y - 28)) < 50;
    LEVEL.sparks.forEach(([x, y], i) => {
      if (!save.sparks.includes(i) && near(x, y)) { save.sparks.push(i); sfx('spark'); burst(x, y, '#ffe27a'); persist(); }
    });
    if (!save.seed && !save.restored && near(LEVEL.seed.x, LEVEL.seed.y)) {
      save.seed = true; persist(); sfx('good'); state.cheer = 1.3; burst(LEVEL.seed.x, LEVEL.seed.y, '#d8ff8a', 24); hooks.toast('🌱 Het lichtzaadje! Breng het naar de Hartboom ➜');
    }
    if (!save.wings && Math.abs(p.x - LEVEL.windflower.x) < 34) {
      save.wings = true; persist(); sfx('good'); state.cheer = 1.6; burst(LEVEL.windflower.x, 360, '#ffb0e0', 40); p.vx = 0;
      hooks.talk('owl', 'Oma Uil', TALK.wind);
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
    updateShade(dt);
    // blijft iemand voor de oefenmuur staan, dan toont een ballonnetje de dubbele sprong
    const atWall = save.wings && p.x > 3200 && p.x < 3360 && p.y > 300; state.wallTime = atWall ? state.wallTime + dt : 0;
    state.tip = state.wallTime > 4 ? { x: p.x, y: p.y, glyph: '⤒⤒' } : null;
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
    state.t += dt; state.target = state.tip = null; state.lift += (lift - state.lift) * Math.min(1, dt * 4); state.zoom += (1.32 - state.zoom) * Math.min(1, dt * 3);
    const n = [...LEVEL.npcs, ...(state.shade.friend ? [state.shade] : [])].find((o) => Math.abs(o.x - p.x) < 75);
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
