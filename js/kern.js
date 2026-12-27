// Gedeelde kern van elk gebied: beweging, deeltjes, camera en verzamelen.
import { input, consume } from './input.js';
import { sfx } from './audio.js';
export const HALF = 14, HEIGHT = 50;
const SPEED = 275, GRAVITY = 1600, JUMP = 705, JUMP2 = 630, COYOTE = 0.18, BUFFER = 0.18, EDGE = 22, STEP = 20, GLIDE = 92;

// level: { area, width, checkpoints, sparks }, prog: { checkpoint, sparks } in het opgeslagen spel
export function createCore({ save, hooks, level, prog, ground, fall = ['splash', '#bfe8ff'] }) {
  const state = {
    s: save, area: level.area, level, prog, t: 0, cam: 0, camY: 0, bloom: 0, fx: [], target: null, tip: null, glyph: '', zoom: 1, lift: 0, cheer: 0, step: 0, trailT: 0, steps: [], land: [],
    player: { x: level.checkpoints[prog.checkpoint] ?? level.checkpoints[0], y: 430, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, squash: 0, air2: false, wing: 0, stun: 0, safe: 0, off: 0, on: null, glide: 0, updraft: false },
  };
  const p = state.player, persist = () => hooks.save();
  const add = (f) => { if (state.fx.length < 260) state.fx.push(f); };
  function burst(x, y, color, n = 10) { for (let i = 0; i < n; i++) add({ x, y, vx: (Math.random() - 0.5) * 180, vy: -Math.random() * 180, r: 3 + Math.random() * 3, life: 0.6 + Math.random() * 0.6, color }); }
  function dust(n, spread = 40) { for (let i = 0; i < n; i++) add({ x: p.x + (Math.random() - 0.5) * 16, y: p.y - 3, vx: (Math.random() - 0.5) * spread * 2, vy: -Math.random() * 34, r: 6 + Math.random() * 7, life: 0.45, color: '#ffeccc', soft: true }); }
  const setGround = (land, extra) => { state.land = land; state.steps = [...land, ...extra]; };
  // vriendelijk opzij stuiteren: je raakt nooit iets kwijt
  function bump(fromX, vx = 300, vy = -300) { const side = Math.sign(p.x - fromX) || 1; p.vx = side * vx; p.vy = vy; p.ground = false; p.stun = 0.26; p.safe = 1.25; sfx('boing'); }
  function bounce(v = 520) { p.vy = -v; p.ground = false; p.air2 = false; p.safe = 0.6; sfx('boing'); }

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
    else if (save.wings && p.buffer > 0 && !p.air2 && !p.ground && !(p.vy > 0 && state.steps.some((s) => p.x + HALF > s.x && p.x - HALF < s.x + s.w && s.y >= p.y && s.y - p.y < 24))) {
      p.vy = -JUMP2; p.buffer = 0; p.air2 = true; p.wing = 0.5; sfx('flutter'); burst(p.x, p.y - 8, '#ffd0ec', 9);
    }
    // kort tikken geeft een iets lagere sprong, nooit een mini-sprongetje
    const g = p.vy < 0 && !input.jumpHeld ? GRAVITY * 1.22 : GRAVITY;
    p.vy = Math.min(900, p.vy + g * dt);
    // zweven: springknop vasthouden tijdens het vallen; warme lucht tilt je op
    const gliding = save.glide && input.jumpHeld && !p.ground && (p.vy > 0 || p.updraft) && p.stun <= 0;
    if (gliding) { if (p.updraft) p.vy = Math.max(-265, Math.min(p.vy, 60) - (GRAVITY + 900) * dt); else p.vy = Math.min(p.vy, GLIDE); if (!p.glide) sfx('vlieg', 0, 0.6); }
    p.glide = gliding ? Math.min(1, p.glide + dt * 7) : Math.max(0, p.glide - dt * 8);
    ground?.();
    p.x = Math.max(20, Math.min(level.width - 20, p.x + p.vx * dt));
    for (const s of state.land) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && p.y > s.y + STEP && p.y - HEIGHT < s.y + s.h) { p.x = p.x < s.x + s.w / 2 ? s.x - HALF : s.x + s.w + HALF; p.vx = 0; }
    if (p.on?.moves) { p.y = p.on.y; p.x += p.on.dx || 0; } // meebewegen met lift of wagentje
    const before = p.y, wasAir = !p.ground, falling = p.vy;
    p.y += p.vy * dt; p.ground = false;
    // ruime landing: een teen op de rand of net te laag telt ook
    if (p.vy >= 0) {
      let hit = null;
      for (const s of state.steps) if (p.x + EDGE > s.x && p.x - EDGE < s.x + s.w && before <= s.y + STEP && p.y >= s.y && (!hit || s.y < hit.y)) hit = s;
      if (hit) { if (p.y - hit.y > 3 && before > hit.y) p.off = Math.min(STEP, before - hit.y); p.y = hit.y; p.vy = 0; p.ground = true; p.on = hit; if (hit.h > 100) { state.safeX = Math.max(hit.x + 40, Math.min(hit.x + hit.w - 40, p.x)); state.safeY = hit.y; } }
    }
    else for (const s of state.land) if (p.x + HALF > s.x && p.x - HALF < s.x + s.w && before - HEIGHT >= s.y + s.h - 8 && p.y - HEIGHT < s.y + s.h) { p.y = s.y + s.h + HEIGHT; p.vy = 0; } // hoofd tegen het plafond
    if (!p.ground) p.on = null;
    p.off = Math.max(0, p.off - dt * 160);
    if (p.ground) p.air2 = false;
    if (p.ground && wasAir && falling > 250) { p.squash = 0.18; dust(7, 60); sfx('land'); }
    p.squash = Math.max(0, p.squash - dt);
    if (p.y > (state.fallY ?? 540)) { // gevallen: meteen terug op de kant waar je sprong, niets kwijt
      sfx(fall[0]); burst(p.x, 465, fall[1], 16);
      p.x = state.safeX ?? level.checkpoints[prog.checkpoint]; p.y = state.safeY ?? 430; p.off = 0; p.vx = p.vy = 0; p.ground = true;
    }
    if (p.ground && p.y === 430) level.checkpoints.forEach((cx, i) => { if (i !== prog.checkpoint && Math.abs(p.x - cx) < 40) { prog.checkpoint = i; persist(); } });
  }
  const near = (x, y) => Math.abs(x - p.x) < 50 && Math.abs(y - (p.y - 28)) < 50;
  function collectSparks() { level.sparks.forEach(([x, y], i) => { if (!prog.sparks.includes(i) && near(x, y)) { prog.sparks.push(i); sfx('spark'); burst(x, y, '#ffe27a'); persist(); } }); }
  // kiest het dichtstbijzijnde ding waar je iets mee kunt doen
  function aim(list) {
    let best = null; for (const o of list) { const d = Math.abs(o.x - p.x); if (d < (o.far || 48) && Math.abs(o.y - p.y) < (o.fary || 40) && (!best || d < Math.abs(best.x - p.x))) best = o; }
    state.target = best; state.glyph = best?.glyph || ''; if (consume('use')) best?.go();
  }
  function common(dt, viewW) {
    state.cheer = Math.max(0, state.cheer - dt); state.zoom += (1 - state.zoom) * Math.min(1, dt * 4); state.lift += (0 - state.lift) * Math.min(1, dt * 4);
    if (p.ground && Math.abs(p.vx) > 180 && (state.step += dt) > 0.165) { state.step = 0; dust(1, 20); if ((state.foot = !state.foot)) sfx(`stap${Math.floor(Math.random() * 3)}`, 0, 0.5); }
    if (save.trailOn && Math.abs(p.vx) + Math.abs(p.vy) > 150 && (state.trailT += dt) > 0.07) { state.trailT = 0; add({ x: p.x - p.face * 12, y: p.y - 12 - Math.random() * 34, vx: 0, vy: -6, r: 2 + Math.random() * 2, life: 0.8, color: ['#8fe0ff', '#ffe27a', '#ff9ac8'][Math.floor(Math.random() * 3)], still: true }); }
    for (let i = state.fx.length - 1; i >= 0; i--) { const f = state.fx[i]; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.still) f.vy += (f.soft ? -10 : 240) * dt; if ((f.life -= dt) <= 0) { state.fx[i] = state.fx[state.fx.length - 1]; state.fx.pop(); } }
    state.follow(viewW, Math.min(1, dt * 6));
  }
  // tijdens een gesprek: netjes naast elkaar staan en de camera komt dichterbij
  state.partners = () => [];
  state.idle = (dt, viewW, lift = 0) => {
    state.t += dt; state.target = state.tip = null; const near = state.wide?.() ? 1.02 : 1.32; if (state.swim || state.hoog) lift = Math.max(0, (state.player.y - (state.camY || 0) - 450) * near + 200); // in zee: diertje altijd boven het tekstvak, nooit uit beeld
    state.lift += (lift - state.lift) * Math.min(1, dt * 4); state.zoom += (near - state.zoom) * Math.min(1, dt * 3);
    const n = state.partners().find((o) => Math.abs(o.x - p.x) < 75);
    if (n && p.ground) { const side = p.x <= n.x ? -1 : 1, d = n.x + side * 66 - p.x; p.vx = Math.abs(d) > 3 ? Math.sign(d) * 110 : 0; p.x += Math.abs(d) > 3 ? p.vx * dt : 0; p.face = p.vx ? Math.sign(p.vx) : -side; } else p.vx = 0;
    state.follow(viewW, Math.min(1, dt * 4));
  };
  state.follow = (viewW, k = 1) => {
    const tx = Math.max(0, Math.min(level.width - viewW, p.x + p.face * 60 - viewW / 2)), ty = Math.min(0, p.y - 260);
    state.cam += (tx - state.cam) * k; state.camY += (ty - state.camY) * k;
  };
  return { state, p, persist, burst, dust, setGround, move, near, collectSparks, aim, common, bump, bounce };
}
