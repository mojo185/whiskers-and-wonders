// Tekent de wereld. 'bloom' (0..1) bepaalt hoeveel kleur is teruggekeerd.
import { LEVEL } from './level.js';
import { drawAnimal } from './characters.js';

export const VIEW_H = 540;
let bloom = 0, bx = null;
const cache = new Map();
// kleur mengen met grijs (werkt ook waar canvas-filters ontbreken, zoals Safari)
function col(hex) {
  const k = hex + Math.round(bloom * 40);
  let v = cache.get(k);
  if (!v) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const grey = r * 0.3 + g * 0.59 + b * 0.11, keep = 0.22 + 0.78 * Math.round(bloom * 40) / 40;
    const m = (ch) => Math.round(grey + (ch - grey) * keep);
    cache.set(k, v = `rgb(${m(r)},${m(g)},${m(b)})`);
  }
  return v;
}
const ell = (x, y, rx, ry, color, rot = 0) => { bx.fillStyle = color; bx.beginPath(); bx.ellipse(x, y, rx, ry, rot, 0, 7); bx.fill(); };
const rect = (x, y, w, h, color, r = 0) => { bx.fillStyle = color; bx.beginPath(); r ? bx.roundRect(x, y, w, h, r) : bx.rect(x, y, w, h); bx.fill(); };
const rnd = (i) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

export function symbol(c, kind, x, y, s, color = '#fff') {
  c.save(); c.translate(x, y); c.fillStyle = color; c.beginPath();
  if (kind === 'star') for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else if (kind === 'leaf') { c.moveTo(-s, s * 0.7); c.quadraticCurveTo(-s * 0.8, -s, s, -s * 0.8); c.quadraticCurveTo(s * 0.8, s, -s, s * 0.7); }
  else { c.moveTo(0, -s); c.bezierCurveTo(s * 0.3, -s * 0.3, s * 0.8, 0, s * 0.8, s * 0.4); c.arc(0, s * 0.4, s * 0.8, 0, Math.PI); c.bezierCurveTo(-s * 0.8, 0, -s * 0.3, -s * 0.3, 0, -s); }
  c.fill(); c.restore();
}

function sky(w) {
  const g = bx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, col('#5fb8e8')); g.addColorStop(1, col('#ffe7b8'));
  rect(0, -900, w, VIEW_H + 900, g);
  ell(w * 0.78, 90, 46, 46, col('#fff0a0'));
}
function parallax(cam, w, factor, spacing, draw) {
  const off = cam * factor;
  for (let i = Math.floor(off / spacing) - 1; i * spacing - off < w + spacing; i++) draw(i * spacing - off + rnd(i) * spacing * 0.5, i);
}
function background(cam, w, t, low) {
  parallax(cam, w, 0.15, 260, (x, i) => ell(x, 430, 220, 150 + rnd(i + 3) * 80, col('#8fc9a8')));
  if (!low) parallax(cam, w, 0.35, 170, (x, i) => {
    const h = 140 + rnd(i + 9) * 100;
    rect(x - 8, 450 - h, 16, h, col('#5d8a72'));
    ell(x, 440 - h, 56, 66, col('#5f9e7a'));
  });
  parallax(cam, w, 0.62, 230, (x, i) => {
    const h = 110 + rnd(i + 21) * 90, sway = Math.sin(t * 0.8 + i) * 3;
    rect(x - 12, 460 - h, 24, h, col('#7a5238'), 8);
    for (const [dx, dy, r] of [[-34, 10, 38], [34, 6, 40], [0, -24, 50]]) ell(x + dx + sway, 460 - h + dy, r, r * 0.85, col('#3f8f5a'));
    if (bloom > 0.5) for (let k = 0; k < 6; k++) ell(x + sway + (rnd(i * 9 + k) - 0.5) * 100, 460 - h + (rnd(i * 7 + k) - 0.6) * 60, 4, 4, col(k % 2 ? '#ff9ac0' : '#fff2a8'));
  });
}
function ground(s) {
  rect(s.x, s.y, s.w, s.h, col('#8a5a3b'), 14);
  rect(s.x, s.y, s.w, 18, col('#4fae4f'), 9);
  for (let x = s.x + 12, i = 0; x < s.x + s.w - 8; x += 38, i++) {
    ell(x, s.y + 40 + rnd(x) * 60, 5, 3, col('#74472e'));
    bx.strokeStyle = col('#3d9440'); bx.lineWidth = 3; bx.beginPath(); bx.moveTo(x, s.y + 2); bx.lineTo(x - 4, s.y - 8); bx.moveTo(x, s.y + 2); bx.lineTo(x + 4, s.y - 10); bx.stroke();
    if (bloom > rnd(i + s.x) * 0.9 + 0.08) { ell(x + 14, s.y - 8, 5, 5, col(['#ff7aa8', '#ffd23c', '#b98cff'][i % 3])); ell(x + 14, s.y - 8, 2, 2, '#fff'); }
  }
}
function ledge(p) {
  if (p.kind === 'shroom') { rect(p.x + p.w / 2 - 14, p.y + 10, 28, 430 - p.y - 10, col('#efe0c8'), 10); rect(p.x, p.y, p.w, 24, col('#d9564a'), 12); for (let i = 1; i < 4; i++) ell(p.x + p.w * i / 4, p.y + 11, 7, 5, '#fff6ea'); }
  else if (p.kind === 'stone') { rect(p.x, p.y, p.w, 45, col('#9aa3a8'), 16); rect(p.x + 8, p.y, p.w - 16, 7, col('#6fb35a'), 4); }
  else { rect(p.x, p.y, p.w, 16, col('#8b5a34'), 8); for (let x = p.x + 16; x < p.x + p.w; x += 34) ell(x, p.y + 18, 15, 8, col('#4a9e55'), 0.4); }
}
function water(x, w, t) {
  rect(x, 466, w, 140, col('#3d9bd1'));
  for (let i = x + 20; i < x + w - 20; i += 46) ell(i + Math.sin(t * 2 + i) * 8, 472, 14, 3, col('#bfe8ff'));
}
function house(x) {
  rect(x - 45, 360, 90, 70, col('#f0d9ae'), 8);
  bx.fillStyle = col('#c85a4a'); bx.beginPath(); bx.moveTo(x - 62, 366); bx.lineTo(x, 300); bx.lineTo(x + 62, 366); bx.fill();
  rect(x - 14, 388, 28, 42, col('#8b5a34'), 12);
  ell(x + 29, 388, 10, 10, col(bloom > 0.5 ? '#ffe27a' : '#8796a0'));
}
export function drawNpc(c, id, x, y, t) {
  const prev = bx; bx = c;
  const b = Math.sin(t * 2 + x) * 1.5;
  if (id === 'owl') {
    rect(x - 22, y - 26, 44, 26, '#8b5a34', 8);
    ell(x, y - 52 + b, 24, 30, '#9b6b47'); ell(x, y - 44 + b, 15, 19, '#e9cfa8');
    for (const d of [-10, 10]) { ell(x + d, y - 66 + b, 11, 11, '#fff'); ell(x + d, y - 66 + b, 4.5, (t % 4) < 0.15 ? 1 : 4.5, '#22160f'); }
    bx.fillStyle = '#f0a020'; bx.beginPath(); bx.moveTo(x - 5, y - 58 + b); bx.lineTo(x + 5, y - 58 + b); bx.lineTo(x, y - 49 + b); bx.fill();
  } else {
    for (let i = 0; i < 11; i++) { const a = Math.PI * (0.95 + i * 0.11); ell(x + Math.cos(a) * 22, y - 22 + Math.sin(a) * 22 + b, 11, 4, '#6b4a34', a); }
    ell(x, y - 21 + b, 24, 20, '#8a6248'); ell(x - 10, y - 18 + b, 16, 15, '#ecd0ac');
    ell(x - 16, y - 24 + b, 3, 4, '#22160f'); ell(x - 26, y - 16 + b, 4, 4, '#22160f');
    for (const d of [-12, 10]) ell(x + d, y - 3, 7, 4, '#5a3a28');
  }
  bx = prev;
}
function heartTree(x, y, t) {
  const grow = bloom;
  rect(x - 38, y - 210, 76, 210, col('#8b5a34'), 26);
  bx.strokeStyle = col('#8b5a34'); bx.lineWidth = 22; bx.lineCap = 'round';
  for (const [dx, dy] of [[-110, -250], [105, -265], [0, -310]]) { bx.beginPath(); bx.moveTo(x, y - 180); bx.quadraticCurveTo(x + dx * 0.4, y + dy + 40, x + dx, y + dy); bx.stroke(); }
  if (grow > 0.02) for (const [dx, dy, r] of [[-115, -260, 70], [110, -275, 75], [0, -325, 95], [-55, -290, 70], [60, -305, 70]]) ell(x + dx, y + dy + Math.sin(t + dx) * 3, r * grow, r * 0.8 * grow, col('#4fb45c'));
  if (grow > 0.6) for (let i = 0; i < 30; i++) ell(x + (rnd(i) - 0.5) * 300, y - 290 + (rnd(i + 50) - 0.5) * 120, 7, 7, col(i % 3 ? '#ff8fb8' : '#fff2a8'));
  // hart en gezicht
  bx.fillStyle = col(grow > 0.3 ? '#ff5d7d' : '#6d5a50');
  bx.beginPath(); bx.moveTo(x, y - 70); bx.bezierCurveTo(x - 45, y - 105, x - 15, y - 140, x, y - 112); bx.bezierCurveTo(x + 15, y - 140, x + 45, y - 105, x, y - 70); bx.fill();
  bx.strokeStyle = '#3b2418'; bx.lineWidth = 4;
  for (const d of [-16, 16]) { bx.beginPath(); grow > 0.3 ? bx.arc(x + d, y - 158, 7, 0, 7) : bx.arc(x + d, y - 162, 8, 0.2, Math.PI - 0.2); bx.stroke(); }
}
function sparkShape(x, y, t, size = 9, color = '#ffe27a') {
  ell(x, y, size * 1.9, size * 1.9, 'rgba(255,240,160,.28)');
  symbol(bx, 'star', x, y, size + Math.sin(t * 4 + x) * 1.2, color);
}

export function render(c, state, w, settings) {
  bx = c;
  const { cam, camY, t, s, player, fx } = state;
  bloom = state.bloom;
  const low = settings.lowQuality;
  sky(w); background(cam, w, t, low);
  c.save(); c.translate(-Math.round(cam), -Math.round(camY));
  water(1500, 190, t); water(2500, 400, t);
  LEVEL.houses.forEach(house);
  heartTree(LEVEL.tree.x, LEVEL.tree.y, t);
  // boomholte van het geheim
  rect(668, 60, 40, 370, col('#6e4a30'), 14); ell(770, 100, 120, 70, col('#3b7a4a'));
  LEVEL.solids.forEach(ground);
  LEVEL.ledges.forEach(ledge);
  // brug
  const br = LEVEL.bridge, grown = state.bridgeGrow;
  for (let i = 0; i < 10; i++) if (grown > i / 10) rect(br.x + i * 40, br.y, 39, 14, col('#b8803f'), 5);
  if (grown > 0) { c.strokeStyle = col('#3f9a4a'); c.lineWidth = 5; c.beginPath(); c.moveTo(br.x, br.y - 4); c.quadraticCurveTo(br.x + br.w * grown / 2, br.y + 46 * grown, br.x + br.w * grown, br.y + 2); c.stroke(); }
  // bord met de volgorde
  const sg = LEVEL.sign;
  rect(sg.x - 5, sg.y - 70, 10, 70, col('#7a5238'));
  rect(sg.x - 62, sg.y - 118, 124, 50, '#f3ddb0', 10);
  LEVEL.order.forEach((k, i) => { symbol(c, k, sg.x - 38 + i * 38, sg.y - 93, 12, LEVEL.mushrooms.find((m) => m.symbol === k).color); if (i < 2) rect(sg.x - 22 + i * 38, sg.y - 94, 6, 3, '#7a5238'); });
  // toverpaddenstoelen
  LEVEL.mushrooms.forEach((m, i) => {
    const lit = s.bridge || state.seq.includes(m.symbol), squash = Math.max(0, state.bounce[i]) * 8;
    if (state.hint === m.symbol) ell(m.x, m.y - 40, 42 + Math.sin(t * 6) * 5, 42 + Math.sin(t * 6) * 5, 'rgba(255,255,200,.55)');
    rect(m.x - 11, m.y - 30 + squash, 22, 30 - squash, '#efe0c8', 7);
    c.fillStyle = m.color; c.beginPath(); c.ellipse(m.x, m.y - 28 + squash, 34, 32 - squash, 0, Math.PI, 0); c.fill();
    symbol(c, m.symbol, m.x, m.y - 43 + squash, 11);
    if (lit) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(m.x, m.y - 28, 39, 37, 0, Math.PI, 0); c.stroke(); }
  });
  LEVEL.npcs.forEach((n) => drawNpc(c, n.id, n.x, n.y, t));
  if (s.restored) { drawNpc(c, 'owl', LEVEL.tree.x - 130, 430, t); drawNpc(c, 'hog', LEVEL.tree.x + 110, 430 - Math.abs(Math.sin(t * 4)) * 14, t); }
  LEVEL.sparks.forEach(([x, y], i) => { if (!s.sparks.includes(i)) sparkShape(x, y + Math.sin(t * 2 + i) * 4, t); });
  if (!s.seed && !s.restored) { const { x, y } = LEVEL.seed; ell(x, y, 30, 30, 'rgba(190,255,170,.4)'); ell(x, y, 11, 15, '#d8ff8a'); ell(x + 7, y - 17, 10, 5, '#5bd06a', -0.6); }
  if (!s.crownFound) { const { x, y } = LEVEL.crown; for (let i = 0; i < 5; i++) ell(x - 14 + i * 7, y + 12 - Math.sin(i / 4 * Math.PI) * 8, 6, 6, ['#ff7aa8', '#ffd23c', '#b98cff'][i % 3]); }
  drawAnimal(c, s.animal, player.x, player.y, t, { run: player.ground ? Math.min(1, Math.abs(player.vx) / 260) : 0, air: !player.ground, vy: player.vy, face: player.face, crown: s.crownOn, squash: player.squash });
  // bladeren die de geheime plek verbergen
  if (state.cover > 0.02) { c.globalAlpha = state.cover; for (let i = 0; i < 26; i++) ell(690 + rnd(i) * 170, 75 + rnd(i + 30) * 85, 34, 26, col(i % 2 ? '#3f8f5a' : '#4aa066')); c.globalAlpha = 1; }
  fx.forEach((p) => { c.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); ell(p.x, p.y, p.r, p.r, p.color); });
  c.globalAlpha = 1;
  if (state.target) {
    const { x, y } = state.target, by = y - 100 + Math.sin(t * 5) * 4;
    rect(x - 22, by - 22, 44, 44, '#fff', 14);
    c.fillStyle = '#2f6e52'; c.font = 'bold 24px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(state.glyph, x, by + 1);
  }
  c.restore();
}
