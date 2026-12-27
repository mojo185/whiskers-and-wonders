// Alle figuren: vectorpoppetjes met botten, vacht, sjaal en gezichtsuitdrukking.
import { SEA } from './characters-zee.js';
import { PEAK } from './characters-berg.js';
import { SKY } from './characters-wolk.js';
export const ANIMALS = {
  fox:    { name: 'Vosje',     hi: '#ffb05a', body: '#f07a2a', lo: '#b5431d', light: '#fff4e0', lightLo: '#f2cda2', sock: '#5a2a22', inner: '#5a2a22', iris: ['#ffcf4a', '#c96a12'], scarf: ['#38c6b4', '#167a86'], nose: '#2a1517' },
  cat:    { name: 'Katje',     hi: '#c3c4ea', body: '#8f8fc4', lo: '#54508c', light: '#fbf7ff', lightLo: '#cfc6ea', sock: '#fbf7ff', inner: '#f3a4b8', iris: ['#7ff0c8', '#1b8f86'], scarf: ['#ff7f9e', '#b83268'], nose: '#e8748c' },
  rabbit: { name: 'Konijntje', hi: '#fff0da', body: '#eccba4', lo: '#b98660', light: '#fffaf2', lightLo: '#ecd5bd', sock: '#fffaf2', inner: '#f6a9a4', iris: ['#b99bff', '#5a3aa8'], scarf: ['#ffd15a', '#d98420'], nose: '#e58484' },
};
const mixHex = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, '0')).join(''); };
// zachtere tussentinten: vlakker, als in een prentenboek
for (const a of Object.values(ANIMALS)) { a.body = mixHex(a.body, '#ffe6d6', 0.16); a.hi = mixHex(a.hi, a.body, 0.55); a.lo = mixHex(a.lo, a.body, 0.5); a.lightLo = mixHex(a.lightLo, a.light, 0.45); a.sock = mixHex(a.sock, a.body, 0.18); a.scarf = [mixHex(a.scarf[0], '#ffffff', 0.12), mixHex(a.scarf[1], a.scarf[0], 0.45)]; }
const TAU = Math.PI * 2, S = 2.5, BW = 312, BH = 312, OX = 62, OY = 112;
const mk = () => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; };
let buf, rim;
const E = (c, x, y, rx, ry, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU); c.fill(); };
const LG = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const RG = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3]); c.stroke(); };

// licht en randlicht over het hele figuur, daarna op het doel zetten
function stage(c, x, y, paint) {
  buf ||= mk(); rim ||= mk();
  const b = buf.getContext('2d'), r = rim.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, BW, BH);
  b.setTransform(S, 0, 0, S, OX * S, OY * S);
  paint(b);
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = LG(b, 26, -86, -22, 0, 'rgba(255,246,226,.16)', 'rgba(255,230,214,0)', 'rgba(120,84,150,.16)'); b.fillRect(-OX, -OY, 130, 130);
  r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, BW, BH); r.drawImage(buf, 0, 0);
  r.globalCompositeOperation = 'destination-out'; r.drawImage(buf, -3.5, 3.9);
  r.globalCompositeOperation = 'source-in'; r.fillStyle = '#fff0b8'; r.fillRect(0, 0, BW, BH);
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = 0.2; b.drawImage(rim, 0, 0);
  b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  c.drawImage(buf, x - OX, y - OY, BW / S, BH / S);
}

function eye(c, x, y, rx, ry, iris, open, look = 0) {
  if (open < 0.25) { c.strokeStyle = '#2a1520'; c.lineWidth = 1.9; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 1.5, rx * 0.95, 0.25, Math.PI - 0.25); c.stroke(); return; }
  // eenvoudig prentenboekoog: donkere ovaal, een glimlicht en een zachte gloed onderin
    const X = x + look * 0.7, a = rx * 0.82, b = ry * 0.86 * open; E(c, X, y, a, b, '#3a2734'); c.save(); c.beginPath(); c.ellipse(X, y, a, b, 0, 0, TAU); c.clip(); E(c, X, y + ry * 0.62, a * 0.9, ry * 0.42, mixHex(iris[1], '#3a2734', 0.25)); c.restore(); E(c, X + a * 0.3, y - b * 0.42, a * 0.34, b * 0.27, '#fff');
}

function tail(c, k, a, t, run, vy) {
  const n = 18, len = k === 'fox' ? 2.75 : 2.7; let x = -8, y = -13, ang = Math.PI + (run > 0.1 ? 0.12 : 0.35) - Math.max(-0.6, Math.min(0.6, vy / 900));
  if (k === 'rabbit') { E(c, -14, -13, 8, 7.6, RG(c, -13, -16, 10, '#fff', a.light, a.lightLo)); for (let i = 0; i < 7; i++) E(c, -14 + Math.cos(i * 0.9) * 6.4, -13 + Math.sin(i * 0.9) * 6, 2.6, 2.4, i > 3 ? '#fff' : a.lightLo); return; }
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    ang += (k === 'fox' ? 0.062 : 0.115) * (run > 0.1 ? 0.45 : 1) + Math.sin(t * (run > 0.1 ? 9 : 2.4) - i * 0.4) * 0.035;
    x += Math.cos(ang) * len; y += Math.sin(ang) * len;
    pts.push([x, y, k === 'fox' ? 3.6 + 9.5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.03)), 0.9) * (u > 0.85 ? 1 - (u - 0.85) * 3.2 : 1) : 4.4 - u * 0.7, u, ang]);
  }
  for (const [px, py, r] of pts) E(c, px, py, r + 0.5, r + 0.5, a.lo);
  for (const [px, py, r, u] of pts) E(c, px + 0.6, py - r * 0.12, r * 0.93, r * 0.9, k === 'fox' ? (u > 0.66 ? a.light : a.body) : (Math.floor(u * 9) % 2 ? a.lo : a.body));
  if (k === 'fox') {
    for (const [px, py, r, u] of pts) if (u > 0.1) E(c, px + r * 0.25, py - r * 0.4, r * 0.45, r * 0.36, u > 0.66 ? '#fff' : a.hi);
    const m = pts[11]; // gekartelde overgang naar de witte punt
    for (let j = -2; j <= 2; j++) { const q = m[4] + Math.PI / 2, bx = m[0] + Math.cos(q) * j * 4, by = m[1] + Math.sin(q) * j * 4; E(c, bx + Math.cos(m[4]) * 2, by + Math.sin(m[4]) * 2, j % 2 ? 5.4 : 3.6, 3.1, a.body, m[4]); }
  }
}

function ear(c, k, a, x, y, rot, far) {
  c.save(); c.translate(x, y); c.rotate(rot); if (far) c.scale(0.86, 0.96);
  if (k === 'rabbit') {
    const bend = far ? 3 : -2, shape = (w, h) => { c.beginPath(); c.moveTo(-w * 0.55, 2); c.bezierCurveTo(-w * 1.35, -h * 0.45, -w + bend, -h, bend, -h); c.bezierCurveTo(w + bend, -h, w * 1.35, -h * 0.4, w * 0.55, 2); c.fill(); };
    c.fillStyle = LG(c, -6, 0, 6, -34, a.lo, a.body, a.hi); shape(6.6, 37); c.fillStyle = LG(c, 0, 0, 0, -30, '#d97f80', a.inner); c.translate(0.3, -3); shape(3.7, 28);
  } else {
    const h = k === 'fox' ? 25 : 19, w = k === 'fox' ? 10 : 9.5;
    c.fillStyle = LG(c, -w, 0, w, -h, a.lo, a.body, a.hi); c.beginPath(); c.moveTo(-w, 3); c.quadraticCurveTo(-w * 0.9, -h * 0.6, 1, -h); c.quadraticCurveTo(w * 1.05, -h * 0.5, w, 4); c.fill();
    if (k === 'fox') { c.fillStyle = a.sock; c.beginPath(); c.moveTo(-5.4, -h * 0.62); c.quadraticCurveTo(-2, -h * 0.9, 1, -h); c.quadraticCurveTo(5, -h * 0.82, 7, -h * 0.56); c.quadraticCurveTo(1, -h * 0.7, -5.4, -h * 0.62); c.fill(); }
    c.fillStyle = LG(c, 0, 0, 0, -h, k === 'fox' ? '#ffd9b4' : '#d9708c', a.inner); c.beginPath(); c.moveTo(-w * 0.55, 2); c.quadraticCurveTo(-w * 0.5, -h * 0.45, 1, -h * 0.74); c.quadraticCurveTo(w * 0.62, -h * 0.35, w * 0.6, 3); c.fill();
    c.strokeStyle = a.light; c.lineWidth = 1.3; c.lineCap = 'round'; for (const d of [-3, 0, 3]) { c.beginPath(); c.moveTo(d, 3); c.quadraticCurveTo(d + 1, -3, d * 0.6 + 1.5, -8); c.stroke(); }
  }
  c.restore();
}

// stap van één pootje: opgetild naar voren, op de grond naar achteren
export const footAt = (q, run) => [-Math.cos(q) * 14 * run, -Math.max(0, Math.sin(q)) * 9 * run];
// rustmomenten: 1 rondkijken, 2 uitrekken, 3 huppelwiebel
function gesture(idle) { if (idle < 2.2) return [0, 0]; const u = (idle - 2.2) % 11; return u < 3 ? [1, u / 3] : u > 4.2 && u < 6.4 ? [2, (u - 4.2) / 2.2] : u > 7.8 && u < 9.2 ? [3, (u - 7.8) / 1.4] : [0, 0]; }
function paintAnimal(c, k, t, o) {
  const [ge, gu] = gesture(o.idle || 0), gs = Math.sin(gu * Math.PI);
  const a = ANIMALS[k], { run, air, vy, face, crown, squash, happy } = o;
  const ph = t * 19, up = air && vy < 0, breath = Math.sin(t * 2.3);
  const bob = air ? 0 : run > 0.05 ? Math.abs(Math.sin(ph)) * 3.2 * run : breath * 0.7;
  const st = air ? Math.max(-0.07, Math.min(0.13, -vy / 4600)) : -squash;
  if (ge === 2) c.scale(1 - gs * 0.07, 1 + gs * 0.13); if (ge === 3) { c.translate(0, -Math.abs(Math.sin(gu * Math.PI * 3)) * 5); c.rotate(Math.sin(gu * Math.PI * 6) * 0.07); }
  c.scale(face * (1 - st * 1.2), 1 + st * 1.5); const swim = o.swim;
  if (swim) { c.translate(0, -30 + Math.sin(t * 1.8) * 2); c.rotate(swim.tilt * 0.82 + swim.rise * (0.18 + swim.tilt * 0.4)); c.translate(0, 30); }
  c.rotate(air ? Math.max(-0.12, Math.min(0.16, vy / 4000)) : run * 0.09);
  const feet = [0, 1].map((i) => {
    if (swim) { const m = 0.35 + swim.tilt * 0.65 + swim.kick; return [(i ? 5 : -5) + Math.sin(t * 10 + i * Math.PI) * 6 * m, -1 + Math.cos(t * 10 + i * Math.PI) * 2]; }
    if (o.sled) return [(i ? 15 : 8), -7 - i];
    if (o.climb) { const m = Math.sin(t * 9 + i * Math.PI) * (o.climb > 1 ? 1 : 0); return [(i ? 9 : 4), -3 - (i ? 4 : 0) + m * 5]; }
    if (air) return up ? [[-8, -2], [7, -8]][i] : [[-9, -5], [9, -3]][i];
    const [sx, sy] = footAt(ph + i * Math.PI, run); return [(i ? 6 : -6) * (1 - run * 0.6) + sx, sy];
  });
  const leg = (i, col) => { const [fx, fy] = feet[i], hx = i ? 5 : -5; line(c, [hx, -12 - bob, hx + (fx - hx) * 0.2 + 3, -7 + fy * 0.7, fx, fy - 4], 8.5, col); E(c, fx + 2.6, fy - 3.4, 7.6, 4.3, a.lo); E(c, fx + 2.6, fy - 3.9, 7.1, 3.9, k === 'fox' ? a.sock : LG(c, 0, fy - 8, 0, fy, a.sock, a.lightLo)); };
  const arm = (i, col) => {
    const sx = i ? 8 : -8, sy = -25 - bob, sw = -Math.cos(ph + (i ? 0 : Math.PI)) * run;
    if (swim) { const m = Math.sin(t * (4 + swim.tilt * 3) + (i ? 0 : 0.5)), ax = sx + (i ? 13 : -13) - m * 3, ay = sy + 2 - m * 8 - swim.kick * 8; line(c, [sx, sy, (sx + ax) / 2, (sy + ay) / 2 + 1, ax, ay], 6.4, col); E(c, ax, ay, 4.1, 3.8, a.sock); return; }
    if (o.climb) { const m = Math.sin(t * 9 + i * Math.PI) * (o.climb > 1 ? 1 : 0), ax = sx + (i ? 7 : 15), ay = sy - 13 + m * 9; line(c, [sx, sy, (sx + ax) / 2 + 2, (sy + ay) / 2, ax, ay], 6.4, col); E(c, ax, ay, 5.4, 5, '#ee7490'); return; }
    const up2 = o.glide && i ? 1 : ge === 2 ? gs : 0;
    const hx = up2 > 0.02 ? sx + (i ? 9 : -9) * up2 : air ? sx + (up ? (i ? 9 : -7) : (i ? 11 : -11)) : happy ? sx + (i ? 9 : -9) : sx + sw * 10 + (i ? 2 : -1), hy = up2 > 0.02 ? sy + 11 - 24 * up2 : air ? sy + (up ? -5 : -8) : happy ? sy - 10 + Math.sin(t * 9 + i) * 2 : sy + 11 - Math.abs(sw) * 4;
    line(c, [sx, sy, (sx + hx) / 2 + (i ? 3 : -3), (sy + hy) / 2 + 2, hx, hy], 6.4, col); E(c, hx, hy, 4.1, 3.8, a.sock);
  };
  if (o.cape) ['#ff8ca0', '#ffb870', '#ffe27a', '#98e4a0', '#8cbcff', '#c4a0f4'].forEach((k2, i) => { const f = (d) => { const lift = run * 1 + (air ? 0.8 : 0), w = Math.sin(t * (3 + lift * 6) + d) * (2 + lift * 3); return [-9 - lift * 25 - d * 2.6 + w * 0.4, -5 - lift * 13 + d * (1 - lift) * 0.5 + w * lift]; }; c.fillStyle = k2; c.beginPath(); c.moveTo(4 - i * 2.4, -33 - bob); c.lineTo(1.6 - i * 2.4, -33 - bob); const A2 = f(i + 1), B2 = f(i); c.quadraticCurveTo(-8 - i * 2.6, -22 - bob, A2[0], A2[1]); c.lineTo(B2[0] + 0.6, B2[1]); c.quadraticCurveTo(-5 - i * 2.6, -22 - bob, 4 - i * 2.4, -33 - bob); c.fill(); });
  tail(c, k, a, t, run, air ? vy : 0);
  arm(1, a.lo); leg(1, a.lo);
  // lijfje
  c.save(); c.translate(0, -bob);
  E(c, 0, -18, 14, 15.5, RG(c, 5, -27, 26, a.hi, a.body, a.lo)); E(c, 5, -15.5, 8.8, 11.5, LG(c, 0, -28, 0, -4, a.light, a.lightLo));
  c.restore();
  leg(0, a.body);
  // sjaal met wapperende punten
  const wind = run * 1.1 + (air ? 0.7 : 0);
  for (const [j, len] of [[1, 17], [0, 22]]) {
    c.fillStyle = LG(c, -8, 0, -34, 0, a.scarf[j], a.scarf[1]); c.beginPath(); const y0 = -30 - bob + j * 2; c.moveTo(-6, y0 - 3);
    const p = (u, d) => [-6 - u * len * (0.35 + wind * 0.75), y0 + u * len * (0.85 - wind * 0.75) + Math.sin(t * (4 + wind * 9) - u * 4 + j) * (1 + wind * 3) * u + d];
    for (let u = 0.2; u <= 1.01; u += 0.2) c.lineTo(...p(u, -3 - u)); for (let u = 1; u >= 0; u -= 0.2) c.lineTo(...p(u, 3 + u)); c.fill();
  }
  c.save(); c.translate(0, -bob); E(c, 1.5, -30, 13.4, 5.6, a.scarf[1]); E(c, 2, -31.2, 13, 4.7, LG(c, -12, 0, 14, 0, a.scarf[1], a.scarf[0]));
  E(c, 9, -27.6, 3.4, 3.4, '#c98a1c'); E(c, 9.5, -28.2, 2.4, 2.4, '#ffe27a'); c.restore();
  arm(0, a.body);
  // hoofd
  c.save(); c.translate(3, -47 - bob * 1.15 + (air ? vy / 500 : 0)); c.rotate((ge === 1 ? Math.sin(gu * TAU) * 0.13 : 0) + (run > 0.05 ? -0.05 : Math.sin(t * 0.9) * 0.03) + (air ? -vy / 9000 : 0));
  const flop = air ? Math.max(-0.5, Math.min(0.4, -vy / 1100)) : -run * 0.32, tw = Math.sin(t * 0.83) > 0.97 ? Math.sin(t * 38) * 0.14 : 0;
  ear(c, k, a, 11, -13, 0.3 + flop * 0.8, true); ear(c, k, a, -9, -13, -0.26 + flop + tw, false);
  const head = () => {
    c.beginPath(); c.moveTo(0, -18.5); c.bezierCurveTo(15, -19, 22.5, -9, 21.5, 1); c.lineTo(24, 6.5); c.lineTo(19.5, 7); c.lineTo(20, 11); c.quadraticCurveTo(12, 17, 3, 16.6);
    c.quadraticCurveTo(-9, 17, -17, 11.5); c.lineTo(-20.5, 14); c.lineTo(-20, 8.6); c.lineTo(-25, 8.5); c.quadraticCurveTo(-22, 4, -21.8, 0); c.bezierCurveTo(-22, -11, -14, -18.5, 0, -18.5); c.closePath();
  };
  head(); c.fillStyle = RG(c, 6, -13, 36, a.hi, a.body, a.lo); c.fill();
  c.save(); head(); c.clip();
  if (k === 'fox') { c.fillStyle = LG(c, 0, -2, 0, 17, a.light, a.lightLo); c.beginPath(); c.moveTo(7, 1.5); c.quadraticCurveTo(-1, 5.5, -9, 4.5); c.quadraticCurveTo(-18, 3.5, -27, 9); c.lineTo(-20, 22); c.lineTo(26, 22); c.lineTo(26, 5); c.quadraticCurveTo(19, 2.5, 14.5, 4); c.quadraticCurveTo(10, 3, 7, 1.5); c.fill(); }
  else { E(c, 8, 9.5, 14, 9.5, LG(c, 0, 0, 0, 18, a.light, a.lightLo)); if (k === 'rabbit') E(c, 8.5, -14, 5, 10, a.light); }
  if (k === 'cat') { c.fillStyle = a.lo; for (const [x, w] of [[-1, 2], [6, 2.4], [13, 2]]) { c.beginPath(); c.moveTo(x - w, -21); c.quadraticCurveTo(x, -14, x + 0.6, -9.5); c.quadraticCurveTo(x + w, -14, x + w, -21); c.fill(); } for (const y of [1, 5.5]) { c.beginPath(); c.moveTo(-26, y - 2); c.quadraticCurveTo(-18, y - 1.5, -13, y + 1); c.quadraticCurveTo(-19, y + 1, -26, y + 1.4); c.fill(); } }
  E(c, -7.5, 8.4, 5.6, 3.3, RG(c, -7.5, 8.4, 5.6, 'rgba(255,96,110,.6)', 'rgba(255,96,110,0)')); E(c, 18.5, 8.4, 4, 3, RG(c, 18.5, 8.4, 4.4, 'rgba(255,96,110,.55)', 'rgba(255,96,110,0)'));
  c.restore();
  c.fillStyle = a.hi; for (const [x, r] of [[-4, -0.5], [0, -0.1], [4, 0.35]]) { c.save(); c.translate(x, -17); c.rotate(r + flop * 0.5); c.beginPath(); c.moveTo(-2.6, 1.5); c.quadraticCurveTo(-1.5, -4, 0.8, -7.5); c.quadraticCurveTo(2.4, -3, 2.6, 1.5); c.fill(); c.restore(); }
  const b = (t + 0.4) % 3.7, open = happy || (ge === 2 && gs > 0.35) ? 0.1 : b < 0.13 ? 0.1 : 1, look = ge === 1 ? Math.sin(gu * TAU) * 2.4 : Math.sin(t * 0.45) > 0.75 && run < 0.05 ? -0.8 : 0.5;
  eye(c, -1.8, -0.6, 5.5, 7.1, a.iris, open, look); eye(c, 14, -0.6, 4.5, 6.8, a.iris, open, look);
  c.lineCap = 'round'; c.strokeStyle = k === 'rabbit' ? a.lo : k === 'fox' ? a.sock : a.lo; c.lineWidth = 1.7; const lift = air ? -2 : 0;
  c.beginPath(); c.moveTo(-6.5, -9.8 + lift); c.quadraticCurveTo(-3, -12.2 + lift, 0.6, -10.6 + lift); c.moveTo(12, -10.4 + lift); c.quadraticCurveTo(14.5, -11.8 + lift, 17, -9.8 + lift); c.stroke();
  E(c, 8.3, 6, k === 'fox' ? 3 : 2.5, k === 'fox' ? 2.2 : 1.8, a.nose); E(c, 9, 5.2, 0.9, 0.6, 'rgba(255,255,255,.75)');
  if (air || happy || (ge === 2 && gs > 0.35)) { c.fillStyle = '#6b1e2c'; c.beginPath(); c.moveTo(4, 9.4); c.quadraticCurveTo(8.3, 10.8, 12.6, 9.4); c.quadraticCurveTo(12, 15.2, 8.3, 15.2); c.quadraticCurveTo(4.6, 15.2, 4, 9.4); c.fill(); E(c, 8.3, 13.6, 2.5, 1.5, '#ff8c96'); }
  else { c.strokeStyle = '#5a2830'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(8.3, 8); c.lineTo(8.3, 9.4); c.moveTo(4.2, 9.6); c.quadraticCurveTo(6, 12, 8.3, 9.6); c.quadraticCurveTo(10.6, 12, 12.4, 9.6); c.stroke(); }
  if (k !== 'fox') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.7; for (const s of [-1, 1]) for (const d of [-2, 1.5]) { c.beginPath(); c.moveTo(8.3 + s * 7, 8 + d * 0.5); c.quadraticCurveTo(8.3 + s * 14, 7 + d, 8.3 + s * 20, 8 + d * 2.4); c.stroke(); } }
  if (o.oor) { c.strokeStyle = '#8cc4ec'; c.lineWidth = 4; c.beginPath(); c.moveTo(-17, -3); c.bezierCurveTo(-16, -27, 18, -27, 19, -5); c.stroke(); for (const [x, y, s] of [[-17, 0, 8.4], [20, -1, 6.4]]) { for (let i = 0; i < 9; i++) E(c, x + Math.cos(i * 0.7) * s * 0.55, y + Math.sin(i * 0.7) * s * 0.6, s * 0.55, s * 0.55, i % 2 ? '#fff' : '#ffd8e4'); E(c, x + 0.6, y - 0.8, s * 0.6, s * 0.66, '#ffb8cc'); } }
  if (o.bril) { c.strokeStyle = '#f49ab0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -10); c.quadraticCurveTo(4, -15, 21, -10); c.stroke(); for (const [x, w] of [[-2, 7], [13, 6]]) { E(c, x, -12, w + 1.6, 6.6, '#f49ab0'); E(c, x, -12, w, 5, LG(c, x - w, -8, x + w, -16, '#5aa0dc', '#d8f6ff')); } }
  if (swim) { E(c, 1, -2, 28, 27, RG(c, 8, -12, 38, 'rgba(255,255,255,.05)', 'rgba(210,244,255,.12)', 'rgba(170,225,255,.42)')); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.arc(1, -2, 27.4, 0, TAU); c.stroke(); E(c, 13, -17, 6, 3.4, 'rgba(255,255,255,.8)', 0.7); }
  if (o.hat) { c.save(); c.translate(-1, -17); c.rotate(-0.16); c.fillStyle = LG(c, -10, 0, 10, 0, '#e8608c', '#ffa0b8'); c.beginPath(); c.moveTo(-11, 0); c.lineTo(0, -29); c.lineTo(11, 0); c.quadraticCurveTo(0, 5, -11, 0); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = 2.6; for (const [y, w] of [[-5, 9], [-14, 5.6]]) { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 4, w, y); c.stroke(); } for (let i = 0; i < 7; i++) E(c, Math.cos(i * 0.9) * 4, -30 + Math.sin(i * 0.9) * 4, 3, 3, ['#fff6c8', '#8fd0f0'][i % 2]); c.restore(); }
  if (crown) for (let i = 0; i < 7; i++) {
    const q = Math.PI * (1.12 + i * 0.127), x = 1 + Math.cos(q) * 18.5, y = -4 + Math.sin(q) * 15; E(c, x + 2, y + 1.6, 3.6, 1.8, '#4fae54', q);
    const col = ['#ff86b4', '#ffd64a', '#c39bff'][i % 3]; for (let j = 0; j < 5; j++) E(c, x + Math.cos(j * 1.257) * 2.3, y + Math.sin(j * 1.257) * 2.3, 2, 2, col); E(c, x, y, 1.4, 1.4, '#fff6c8');
  }
  c.restore();
}
// (x,y) = voeten
export function drawAnimal(c, key, x, y, t, pose = {}) {
  const k = ANIMALS[key] ? key : 'fox';
  stage(c, x, y, (b) => paintAnimal(b, k, t, { run: 0, air: false, vy: 0, face: 1, crown: false, squash: 0, happy: false, ...pose }));
}

function owl(c, t) {
  const b = Math.sin(t * 1.9) * 1.1, tilt = Math.sin(t * 0.7) * 0.07;
  // boomstronk
  c.fillStyle = LG(c, -26, 0, 26, 0, '#4a2c22', '#8a5a3a', '#a8744a'); c.beginPath(); c.moveTo(-21, -21); c.lineTo(21, -21); c.quadraticCurveTo(21, -7, 29, 0); c.lineTo(-29, 0); c.quadraticCurveTo(-21, -7, -21, -21); c.fill();
  c.strokeStyle = 'rgba(50,24,20,.5)'; c.lineWidth = 1.3; for (const x of [-13, -4, 6, 14]) { c.beginPath(); c.moveTo(x, -17); c.quadraticCurveTo(x + 2, -8, x * 1.2, -1); c.stroke(); }
  E(c, 0, -21, 21, 5.4, '#d9ab72'); E(c, 0, -21, 14, 3.4, '#c08f58'); E(c, 0, -21, 7, 1.7, '#d9ab72'); for (const x of [-20, -12, 17]) E(c, x, -18 + (x > 0 ? 3 : 0), 7, 3.6, '#5fae4c');
  c.translate(0, b * 0.5);
  for (const x of [-7, 7]) for (const d of [-2.6, 0, 2.6]) E(c, x + d, -21, 1.8, 3, '#f0a53a');
  E(c, 0, -44, 23, 25, RG(c, 8, -60, 48, '#d8a878', '#94603f', '#4f2f33'));
  E(c, 2, -39, 15.5, 19, LG(c, 0, -56, 0, -20, '#fff0d4', '#e3bd8c'));
  c.strokeStyle = 'rgba(150,92,52,.6)'; c.lineWidth = 1.5; for (let r = 0; r < 4; r++) for (let i = -2 + (r % 2) * 0.5; i <= 2; i++) { c.beginPath(); c.arc(2 + i * 6, -47 + r * 6, 2.8, 0.2, Math.PI - 0.2); c.stroke(); }
  for (const s of [-1, 1]) { c.save(); c.translate(s * 20, -50); c.rotate(s * (-0.12 + Math.sin(t * 1.9) * 0.03)); c.scale(s, 1); for (let i = 0; i < 4; i++) E(c, -i * 1.4, 4 + i * 6.5, 7.4 - i, 9, ['#a06a48', '#8a583c', '#704534', '#5a3630'][i], 0.25); c.restore(); }
  // omslagdoek
  c.fillStyle = LG(c, -24, 0, 24, 0, '#5a3a9a', '#9a6ad8', '#c08cf0'); c.beginPath(); c.moveTo(-23, -61); c.quadraticCurveTo(0, -49, 24, -61); c.quadraticCurveTo(27, -47, 18, -43); c.quadraticCurveTo(4, -40, 1, -31); c.quadraticCurveTo(-4, -40, -18, -43); c.quadraticCurveTo(-27, -48, -23, -61); c.fill();
  for (let i = -2; i <= 2; i++) E(c, i * 7, -47.5 + Math.abs(i) * -1.5, 1.3, 1.3, '#ffe7a0'); E(c, 1, -46, 3.4, 3.4, '#ffd45a');
  c.save(); c.translate(0, -70); c.rotate(tilt);
  c.fillStyle = '#7a4c38'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -13); c.quadraticCurveTo(s * 18, -17, s * 24, -28); c.quadraticCurveTo(s * 25, -12, s * 19, -4); c.fill(); }
  E(c, 0, 0, 23.5, 18.5, RG(c, 7, -12, 36, '#d6a272', '#99633f', '#5c3834'));
  for (const s of [-1, 1]) { E(c, s * 9.6, 0.5, 11.6, 12, LG(c, 0, -12, 0, 13, '#fff6e2', '#e8c69a')); }
  const open = (t % 4.3) < 0.15 ? 0.1 : 1; for (const s of [-1, 1]) eye(c, s * 9, 0.4, 6.1, 6.6, ['#ffd860', '#d07a14'], open, 0.4);
  c.lineWidth = 1.7; c.strokeStyle = '#e8b53c'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9.4, 0.6, 9.2, 0, TAU); c.stroke(); } c.beginPath(); c.arc(0, -0.4, 1.8, Math.PI, 0); c.stroke();
  c.fillStyle = LG(c, 0, 3, 0, 14, '#ffc24a', '#d97a1c'); c.beginPath(); c.moveTo(-4, 4); c.quadraticCurveTo(0, 1.5, 4, 4); c.quadraticCurveTo(2.6, 11, 0, 13.5); c.quadraticCurveTo(-2.6, 11, -4, 4); c.fill();
  c.strokeStyle = '#f7ead2'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -11.5); c.quadraticCurveTo(s * 11, -17, s * 17, -12); c.stroke(); }
  c.restore();
}
function hog(c, t) {
  const b = Math.sin(t * 2.5) * 0.9;
  c.translate(0, b * 0.5);
  for (const x of [-9, 8]) { E(c, x - 2, -3.6 - b * 0.5, 7, 4.2, '#5a3428'); E(c, x - 2, -4.4 - b * 0.5, 6.2, 3.4, '#8a5640'); }
  // stekels in lagen
  for (let l = 0; l < 4; l++) for (let i = 0; i < 17; i++) {
    const q = Math.PI * (1.0 + i * 0.066) + (l % 2) * 0.1, R = 31 - l * 5.5, x = 5 + Math.cos(q) * R * 0.92, y = -21 + Math.sin(q) * R * 0.98 + (i > 12 ? (i - 12) * 1.6 : 0), dir = q + 0.22 + Math.sin(t * 2 + i) * 0.02;
    c.save(); c.translate(x, y); c.rotate(dir); c.fillStyle = LG(c, -10, 0, 10, 0, ['#3a2030', '#4c2a34', '#6a3e3a', '#8a5a46'][l], ['#8a5c4c', '#a87558', '#c99468', '#e6b884'][l]); c.beginPath(); c.moveTo(-9, -3.6); c.lineTo(10.5, 0); c.lineTo(-9, 3.6); c.fill(); c.restore();
  }
  E(c, 2, -18, 20, 15.5, '#6a3e3a'); E(c, -3, -16, 17, 13.5, RG(c, -8, -24, 28, '#ffe8c8', '#ecc398', '#b9825e'));
  c.fillStyle = RG(c, -14, -29, 26, '#fff0d6', '#efc99c', '#c08c66'); c.beginPath(); c.moveTo(0, -39); c.bezierCurveTo(-13, -42, -21, -33, -23, -26); c.quadraticCurveTo(-31, -24.5, -33, -21.6); c.quadraticCurveTo(-31, -17, -22, -16.4); c.bezierCurveTo(-12, -13, 2, -15, 5, -26); c.quadraticCurveTo(5, -36, 0, -39); c.fill();
  E(c, 2, -37, 5.4, 5.6, '#c08c66'); E(c, 1.6, -36.6, 3.4, 3.6, '#f0a8a0');
  E(c, -33, -22.4, 3.7, 3.1, '#2a151c'); E(c, -34, -23.5, 1.1, 0.8, '#fff');
  E(c, -10, -20.5, 4.8, 3, RG(c, -10, -20.5, 4.8, 'rgba(255,96,110,.6)', 'rgba(255,96,110,0)'));
  const open = ((t + 1.7) % 3.9) < 0.14 ? 0.1 : 1; eye(c, -10.5, -28.6, 4.3, 5.6, ['#8ad0ff', '#2a5aa8'], open, -0.5); eye(c, -21.4, -28.4, 3.2, 5, ['#8ad0ff', '#2a5aa8'], open, -0.5);
  c.strokeStyle = '#5a2830'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-28, -19); c.quadraticCurveTo(-23, -15.6, -18, -19); c.stroke();
  line(c, [-7, -16, -14, -12, -15, -9], 5, '#ecc398');
  // eikeldopje en rood dasje
  c.save(); c.translate(-7, -41); c.rotate(-0.2 + Math.sin(t * 1.3) * 0.03); E(c, 0, 0, 14, 6.4, '#6b4226'); c.fillStyle = LG(c, -13, -10, 12, 0, '#9a6636', '#d09a56'); c.beginPath(); c.ellipse(0, 0, 14, 11, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(80,44,20,.55)'; c.lineWidth = 1; for (let i = -9; i <= 9; i += 4.5) { c.beginPath(); c.moveTo(i, -1); c.lineTo(i * 0.5, -9.5); c.stroke(); } line(c, [0, -10, 1, -14, 4, -16], 2.6, '#6b4226'); c.restore();
}
function shade(c, t, o) {
  const { mode = 'hop', dir = 1, laugh = 0, friend = true, spin = 0 } = o, happy = friend || laugh > 0;
  const p = friend ? ['#fffbd0', '#ffd257', '#e8883a'] : ['#b792f0', '#6a48b8', '#2c1c66'], n = 26;
  const warn = mode === 'warn' && !happy, dizzy = mode === 'dizzy' && !happy, roll = mode === 'roll' && !happy;
  const k = warn ? 1.1 + Math.sin(t * 40) * 0.035 : dizzy ? 0.94 : 1 + Math.sin(t * 5) * 0.025;
  c.scale(dir, 1);
  if (!roll) for (const x of [-9, 9]) E(c, x + 1, -3, 7, 4, p[2]);
  c.translate(0, dizzy ? -20 : -24); c.scale(k * (laugh > 0 ? 1.1 + Math.sin(t * 30) * 0.05 : 1), k * (dizzy ? 0.86 : laugh > 0 ? 0.9 : 1));
  c.save(); if (roll) c.rotate(spin);
  // pluizige rand
  for (let i = 0; i < n; i++) { const q = i / n * TAU, r = 19 + Math.sin(i * 2.4) * 1.5 + Math.sin(t * 6 + i) * 0.7; c.save(); c.rotate(q); c.fillStyle = i % 2 ? p[1] : p[2]; c.beginPath(); c.moveTo(r - 4, -5); c.quadraticCurveTo(r + 4, -3, r + 7, 2.5); c.quadraticCurveTo(r + 1, 4, r - 4, 5); c.fill(); c.restore(); }
  E(c, 0, 0, 21, 20.5, RG(c, 6, -9, 32, ...p));
  for (const [x, h] of [[-5, 11], [0, 16], [5, 10]]) { c.fillStyle = p[1]; c.beginPath(); c.moveTo(x - 3.4, -18); c.quadraticCurveTo(x - 3, -18 - h * 0.7, x + 3 + Math.sin(t * 3) * 1.5, -18 - h); c.quadraticCurveTo(x + 4.4, -21, x + 3.4, -17); c.fill(); }
  if (roll) { c.strokeStyle = '#25121d'; c.lineWidth = 2; c.lineCap = 'round'; for (const s of [-3, 11]) { c.beginPath(); c.moveTo(s - 4, -5); c.lineTo(s + 3, -2); c.lineTo(s - 4, 1); c.stroke(); } c.restore(); return; }
  c.restore();
  if (dizzy) { c.strokeStyle = '#fff'; c.lineWidth = 1.8; for (const s of [-4, 11]) { E(c, s, -2, 6, 6.4, '#25121d'); c.beginPath(); for (let a = 0; a < 11; a += 0.4) c.lineTo(s + Math.cos(a + t * 5) * a * 0.42, -2 + Math.sin(a + t * 5) * a * 0.42); c.stroke(); } }
  else { const ir = friend ? ['#8fe0ff', '#2a6ab0'] : ['#ffe45a', '#e8902a']; eye(c, -4, -2, 5.8, 6.8, ir, happy ? 0.1 : 1, 0.8); eye(c, 11, -2, 5, 6.4, ir, happy ? 0.1 : 1, 0.8); }
  if (!happy && !dizzy) { c.strokeStyle = p[2]; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -12); c.lineTo(-1, -9); c.moveTo(16, -11); c.lineTo(8, -9); c.stroke(); }
  for (const x of [-10, 16]) E(c, x, 5, 3.6, 2.2, 'rgba(255,110,150,.6)');
  c.fillStyle = '#5a1838'; c.strokeStyle = '#25121d'; c.lineWidth = 1.5; c.beginPath();
  if (happy) { c.moveTo(-2, 5); c.quadraticCurveTo(4, 7, 10, 5); c.quadraticCurveTo(9, 14, 4, 14); c.quadraticCurveTo(-1, 14, -2, 5); c.fill(); E(c, 4, 11.8, 3, 1.8, '#ff8c96'); }
  else if (dizzy) { c.ellipse(4, 9, 3, 2.4, 0, 0, TAU); c.fill(); }
  else { c.moveTo(-3, 7); c.quadraticCurveTo(5, 13, 12, 5); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(6, 9.4); c.lineTo(8, 13); c.lineTo(9.6, 8); c.fill(); }
}
function mouse(c, t, o) {
  const b = Math.sin(t * 2.4) * 0.8; c.scale(-1, 1);
  c.strokeStyle = '#e0a0a4'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -6); c.bezierCurveTo(-30, -2, -34, -20, -24 + Math.sin(t * 2) * 3, -30); c.stroke();
  for (const x of [-6, 7]) E(c, x + 1, -3, 7, 3.8, '#e8a8a8');
  c.fillStyle = LG(c, -16, 0, 18, 0, '#3f7a8c', '#6cc0c0', '#b4ecd8'); c.beginPath(); c.moveTo(-9, -30); c.quadraticCurveTo(-20, -12, -17, -4); c.quadraticCurveTo(0, 1, 18, -4); c.quadraticCurveTo(20, -14, 9, -30); c.fill();
  c.fillStyle = '#fff6e6'; c.beginPath(); c.moveTo(1, -26); c.quadraticCurveTo(-6, -10, -3, -4.5); c.quadraticCurveTo(6, -3, 14, -5); c.quadraticCurveTo(14, -16, 8, -27); c.fill(); petals2(c, 6, -13, '#ff9ac0');
  for (const s of [-1, 1]) line(c, [s * 10, -25, s * 15, -19, s * 8 + 3, -16], 5, '#b8a4a8');
  c.translate(2, -40 - b * 0.4); for (const [x, k] of [[-14, 1], [13, 0.86]]) { E(c, x, -13, 12 * k, 12.6 * k, '#9c878e'); E(c, x + 0.8, -12.4, 8.4 * k, 9 * k, '#f6b0b4'); }
  E(c, 0, 0, 17, 14.6, RG(c, 5, -8, 27, '#e8d8d8', '#c0aab0', '#86707c')); E(c, 8, 5, 10, 7, '#f8ece6'); E(c, 16.5, 2.6, 2.7, 2.2, '#e8708a');
  const open = ((t + 0.9) % 4.1) < 0.14 ? 0.1 : 1; eye(c, -1, -1, 4.6, 5.8, ['#c8a070', '#6a3f28'], open, 0.6); eye(c, 11, -1.2, 3.6, 5.4, ['#c8a070', '#6a3f28'], open, 0.6);
  E(c, -6, 6, 4, 2.6, 'rgba(255,96,110,.5)'); c.strokeStyle = '#5a2830'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(7, 7.6); c.quadraticCurveTo(11, 11, 15, 7); c.stroke();
  // hoofddoekje
  c.fillStyle = LG(c, -16, -16, 14, -10, '#c8406a', '#ff8fa4'); c.beginPath(); c.moveTo(-15.5, -6); c.quadraticCurveTo(-10, -18, 2, -17); c.quadraticCurveTo(12, -17, 15, -8); c.quadraticCurveTo(0, -14, -15.5, -6); c.fill(); for (const [x, y] of [[-7, -12], [1, -14.6], [8, -13]]) E(c, x, y, 1.1, 1.1, '#fff');
}
const petals2 = (c, x, y, col) => { for (let i = 0; i < 5; i++) E(c, x + Math.cos(i * 1.257) * 2, y + Math.sin(i * 1.257) * 2, 1.7, 1.7, col); E(c, x, y, 1.1, 1.1, '#ffe27a'); };
// Postslak: wandelt met brieven door het dorp
function snail(c, t, { dir = 1 }) {
  c.scale(dir, 1); const s = Math.sin(t * 3) * 1.6;
  c.fillStyle = LG(c, 0, -14, 0, 0, '#f7dcb8', '#dcae94'); c.beginPath(); c.moveTo(-31 - s, 0); c.quadraticCurveTo(-20, -11, 0, -10); c.quadraticCurveTo(13, -11, 15, -24); c.quadraticCurveTo(18, -33, 27, -30); c.quadraticCurveTo(35, -26, 31, -14); c.quadraticCurveTo(29, -1, 23 + s, 0); c.closePath(); c.fill();
  for (const [x, a] of [[21, -0.14], [28, 0.18]]) { c.strokeStyle = '#eec6a4'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -28); c.lineTo(x + a * 40, -42 + Math.sin(t * 2 + x)); c.stroke(); E(c, x + a * 40, -43 + Math.sin(t * 2 + x), 4, 4.4, '#fffaf0'); E(c, x + a * 40 + 1, -43 + Math.sin(t * 2 + x), 2, 2.6, '#3a2734'); }
  E(c, 28, -19, 3, 2, 'rgba(255,120,130,.5)'); c.strokeStyle = '#7a4a44'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(27, -14.5); c.quadraticCurveTo(30, -12.5, 32, -15.5); c.stroke();
  c.save(); c.translate(-6, -24); c.rotate(Math.sin(t * 3) * 0.04); E(c, 0, 0, 18, 17, LG(c, -14, 14, 12, -14, '#c880a0', '#f4b0b8', '#ffd8c8')); c.strokeStyle = '#d88aa4'; c.lineWidth = 2.8; c.beginPath(); for (let a = 0; a < 13; a += 0.3) c.lineTo(Math.cos(a) * a * 1.12, Math.sin(a) * a * 1.08); c.stroke(); c.restore();
  // postpet en tas
  c.fillStyle = '#7fa8dc'; c.beginPath(); c.ellipse(24, -30, 9, 6, -0.1, Math.PI, 0); c.fill(); E(c, 30, -30, 7, 1.8, '#5f88c0'); c.fillStyle = '#e8b870'; c.beginPath(); c.roundRect(-14, -14, 17, 12, 3); c.fill(); c.fillStyle = '#fffaf0'; c.save(); c.translate(-4, -16); c.rotate(-0.2); c.fillRect(-6, -5, 11, 8); E(c, 0, -1, 1.6, 1.4, '#f08aa0'); c.restore();
}
// Mopperwolk: 'mood' grumpy, tired of happy; getekend rond (0,-45)
function cloud(c, t, { mood = 'happy', laugh = 0 }) {
  const glad = mood === 'happy' || laugh > 0, p = mood === 'happy' ? ['#ffffff', '#f4ecff', '#c8b8f0'] : ['#c8d0ea', '#8c98c4', '#4c5488'];
  c.translate(0, -45); const s = 1 + Math.sin(t * 2.2) * 0.02; c.scale(s * (mood === 'tired' && !glad ? 1.05 : 1), s * (mood === 'tired' && !glad ? 0.88 : 1));
  const blobs = [[-34, 8, 17], [34, 8, 17], [-20, -8, 21], [20, -9, 21], [0, -17, 25], [-12, 13, 20], [14, 13, 20], [0, 6, 25]];
  for (const [x, y, r] of blobs) E(c, x + Math.sin(t * 1.7 + x) * 0.8, y + 2.5, r + 1.5, r, p[2]);
  for (const [x, y, r] of blobs) E(c, x + Math.sin(t * 1.7 + x) * 0.8, y, r, r * 0.95, RG(c, x + r * 0.3, y - r * 0.5, r * 1.6, ...p));
  const ir = mood === 'happy' ? ['#ffc8f0', '#a04ab8'] : ['#a8d8ff', '#3a5ca8'], open = glad ? 0.1 : mood === 'tired' ? 0.45 : ((t + 0.3) % 4) < 0.14 ? 0.1 : 1;
  eye(c, -11, 0, 6.6, 7.6, ir, open, 0.2); eye(c, 11, 0, 6.6, 7.6, ir, open, 0.2);
  for (const x of [-20, 20]) E(c, x, 10, 5, 3, 'rgba(255,120,150,.55)');
  c.lineCap = 'round'; c.strokeStyle = '#3a3560'; c.lineWidth = 3;
  if (mood === 'grumpy' && !glad) { c.beginPath(); c.moveTo(-20, -13); c.lineTo(-5, -8); c.moveTo(20, -13); c.lineTo(5, -8); c.stroke(); }
  c.lineWidth = 2; c.beginPath(); if (glad) { c.fillStyle = '#6b1e3c'; c.moveTo(-7, 10); c.quadraticCurveTo(0, 12, 7, 10); c.quadraticCurveTo(6, 19, 0, 19); c.quadraticCurveTo(-6, 19, -7, 10); c.fill(); } else if (mood === 'tired') { c.ellipse(0, 13, 3.4, 3, 0, 0, TAU); c.stroke(); } else { c.moveTo(-7, 15); c.quadraticCurveTo(0, 9, 7, 15); c.stroke(); }
}
// ---- bewoners van de Speelgoedvallei ----
const naad = (c, f, col = 'rgba(255,255,255,.75)', w = 1.3) => { c.save(); c.setLineDash([3, 2.6]); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(); c.stroke(); c.restore(); };
function lapje(c, t) { // beer van lapjes stof
  const b = Math.sin(t * 2) * 0.8, B = ['#fbdcb8', '#e8b088', '#b87c68'];
  for (const x of [-11, 11]) { E(c, x, -5, 9.5, 6.5, B[2]); E(c, x + 1, -6, 7.4, 4.8, '#f7c8d0'); }
  E(c, -17, -28 + b, 6.5, 11, B[1], 0.5); E(c, 17, -28 + b, 6.5, 11, '#a4c8ec', -0.5);
  E(c, 0, -23, 18.5, 20, RG(c, 6, -34, 34, ...B)); E(c, 3, -20, 11, 13, '#fff0d8'); c.fillStyle = '#f4a4b4'; c.save(); c.translate(-9, -16); c.rotate(-0.2); c.beginPath(); c.roundRect(-7, -6, 13, 12, 3); c.fill(); naad(c, () => c.roundRect(-5.6, -4.6, 10.2, 9.2, 2)); c.restore();
  for (const y of [-29, -21]) { E(c, 4, y, 2.4, 2.4, '#7a9ed8'); E(c, 4, y, 0.8, 0.8, '#fff'); }
  c.translate(1, -52 - b * 0.5); c.rotate(Math.sin(t * 0.8) * 0.04);
  for (const [x, col] of [[-15, B[1]], [16, '#f9d48c']]) { E(c, x, -13, 8.4, 8.4, col); E(c, x, -12.4, 4.6, 4.6, '#f7c8d0'); }
  E(c, 0, 0, 21.5, 18.5, RG(c, 6, -9, 34, ...B)); c.save(); c.beginPath(); c.ellipse(0, 0, 21.5, 18.5, 0, 0, TAU); c.clip(); c.fillStyle = '#bcd8f0'; c.beginPath(); c.moveTo(-24, -22); c.lineTo(-3, -22); c.lineTo(-6, 1); c.lineTo(-24, 5); c.fill(); naad(c, () => { c.moveTo(-3, -20); c.lineTo(-6, 1); c.lineTo(-24, 5); }, 'rgba(110,80,110,.6)'); c.restore();
  E(c, 4, 7, 10.5, 7.8, '#fff0d8'); E(c, 5, 3, 3.6, 2.7, '#6a4050'); eye(c, -5, -2.4, 4.6, 5.6, ['#c89060', '#6a3f28'], ((t + 1) % 4.2) < 0.14 ? 0.1 : 1, 0.4); E(c, 13, -2.4, 5, 5, '#3a2734'); E(c, 13, -2.4, 3.4, 3.4, '#5a4458'); for (const [x, y] of [[11.9, -3.5], [14.1, -3.5], [11.9, -1.3], [14.1, -1.3]]) E(c, x, y, 0.6, 0.6, '#fff'); // knoopoog
  c.strokeStyle = '#6a4050'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(5, 6); c.lineTo(5, 8.4); c.moveTo(0, 8.6); c.quadraticCurveTo(2.6, 11.6, 5, 8.6); c.quadraticCurveTo(7.4, 11.6, 10, 8.6); c.stroke();
}
function popjes(c, t) { // drie nestelpopjes op een rij
  [[-21, 0.72, ['#ffd0da', '#ee8aa0', '#b8506e'], 0], [2, 1, ['#d4e8fb', '#86b4e8', '#5078bc'], 1], [24, 0.54, ['#fff0c0', '#f4c860', '#c88a3c'], 2]].forEach(([x, k, p, i]) => {
    c.save(); c.translate(x, 0); c.rotate(Math.sin(t * 2.2 + i * 2) * 0.05); c.scale(k, k);
    c.fillStyle = LG(c, -20, 0, 20, -60, p[2], p[1], p[0]); c.beginPath(); c.moveTo(-15, 0); c.bezierCurveTo(-31, -16, -22, -40, -15, -47); c.bezierCurveTo(-24, -72, 24, -72, 15, -47); c.bezierCurveTo(22, -40, 31, -16, 15, 0); c.closePath(); c.fill();
    E(c, 1.5, -51, 12.6, 12, '#ffeedd'); c.fillStyle = ['#7a4a3c', '#e0a050', '#5a4058'][i]; c.beginPath(); c.moveTo(-11, -53); c.quadraticCurveTo(-7, -65, 2, -62); c.quadraticCurveTo(12, -65, 14, -53); c.quadraticCurveTo(7, -59, 2, -57.6); c.quadraticCurveTo(-5, -59, -11, -53); c.fill();
    const op = ((t + i * 1.3) % 3.8) < 0.14 ? 0.1 : 1; eye(c, -3, -50, 2.9, 3.6, ['#8ab0d8', '#3a5a90'], op, 0.3); eye(c, 7, -50, 2.7, 3.5, ['#8ab0d8', '#3a5a90'], op, 0.3); E(c, -6, -45, 2.6, 1.6, 'rgba(255,110,120,.5)'); E(c, 9.6, -45, 2.4, 1.6, 'rgba(255,110,120,.5)'); c.strokeStyle = '#a04058'; c.lineWidth = 1.3; c.beginPath(); c.arc(2, -46.4, 2.6, 0.3, 2.8); c.stroke();
    E(c, 1, -20, 11, 13, 'rgba(255,250,236,.85)'); petals2(c, 1, -22, ['#ee8aa0', '#86b4e8', '#f4a040'][i]); c.strokeStyle = '#6cae74'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(1, -18); c.lineTo(1, -10); c.stroke(); c.restore();
  });
}
function opwindkey(c, x, y, a) { c.save(); c.translate(x, y); c.fillStyle = '#d89a3c'; c.fillRect(-1.6, 0, 3.2, 9); c.scale(Math.cos(a) * 0.9 + 0.1, 1); for (const s of [-1, 1]) { E(c, s * 5.4, -4, 5.4, 5.4, '#f4c860'); E(c, s * 5.4, -4, 2.3, 2.3, '#b87a30'); } c.restore(); }
function kever(c, t, { dir = 1, friend = false, laugh = 0 }) {
  c.scale(dir, 1); const p = friend ? ['#fff0b8', '#f9c860', '#d88a40'] : ['#ffc4bc', '#ec7070', '#a83c5c'], w = friend ? Math.abs(Math.sin(t * 7)) * 2.4 : Math.abs(Math.sin(t * 11)) * 1.6;
  opwindkey(c, -4, -44 - w, friend ? t * 2 : t * 7);
  for (const x of [-15, -2, 11]) { const s = friend ? 0 : Math.sin(t * 15 + x) * 3; E(c, x + s, -4, 5, 4, '#5a4470'); }
  c.translate(0, -w); const sq = laugh > 0 ? 0.88 : 1; c.scale(1, sq);
  c.fillStyle = RG(c, 6, -30, 34, ...p); c.beginPath(); c.moveTo(-26, -7); c.bezierCurveTo(-27, -36, 21, -44, 23, -7); c.closePath(); c.fill(); c.strokeStyle = p[2]; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-4, -34); c.quadraticCurveTo(-8, -20, -6, -7); c.stroke(); for (const [x, y, r] of [[-16, -17, 4.2], [5, -23, 4.6], [-10, -28, 3]]) E(c, x, y, r, r, 'rgba(255,250,236,.85)');
  E(c, 23, -16, 12.5, 11.5, RG(c, 27, -21, 18, '#8a78b0', '#6a5890', '#483c70')); eye(c, 21, -18, 4, 5, ['#ffe48c', '#c88a30'], friend || laugh > 0 ? 0.1 : 1, 0.6); eye(c, 30, -18, 3.4, 4.6, ['#ffe48c', '#c88a30'], friend || laugh > 0 ? 0.1 : 1, 0.6);
  c.strokeStyle = '#ffd8dc'; c.lineWidth = 1.5; c.beginPath(); c.arc(26, -11.6, 3.2, 0.3, 2.8); c.stroke(); for (const a of [-0.3, 0.35]) { c.strokeStyle = '#6a5890'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(25, -26); c.quadraticCurveTo(26 + a * 12, -36, 28 + a * 24, -39 + Math.sin(t * 5 + a * 9)); c.stroke(); E(c, 28 + a * 24, -40 + Math.sin(t * 5 + a * 9), 2.6, 2.6, '#f9c860'); }
}
function blik(c, t, { dir = -1, mode = 'friend', laugh = 0 }) { // opwindrobot
  c.scale(dir, 1); const glad = mode === 'friend' || laugh > 0, hot = mode === 'warn' || mode === 'dash', diz = mode === 'dizzy' && !glad, run = mode === 'dash' ? 1 : mode === 'march' ? 0.6 : 0, ph = t * (mode === 'dash' ? 22 : 9);
  if (mode === 'warn') c.translate(Math.sin(t * 50) * 1.2, 0); if (mode === 'dash') c.rotate(0.12); if (diz) c.rotate(Math.sin(t * 4) * 0.06);
  opwindkey(c, -19, -34, diz ? t * 1.4 : hot ? t * 16 : t * 5);
  for (const i of [0, 1]) { const s = Math.cos(ph + i * Math.PI) * 6 * run, u = -Math.max(0, Math.sin(ph + i * Math.PI)) * 5 * run; c.fillStyle = '#7a6ca8'; c.fillRect((i ? 4 : -10) + s, -14 + u, 7, 11); c.fillStyle = LG(c, 0, -8, 0, 0, '#ffb0a8', '#d85c70'); c.beginPath(); c.roundRect((i ? 0 : -14) + s, -7 + u, 16, 7, 3); c.fill(); }
  const B = hot ? ['#ffe0dc', '#f49a9c', '#c05c7c'] : ['#e4f2fc', '#a0c4e8', '#6284bc'];
  for (const s of [-1, 1]) { const a = glad ? -8 + Math.sin(t * 6) * 3 : run ? Math.sin(ph + s) * 6 : 0; line(c, [s * 15, -33, s * 23, -28, s * 23, -20 + a], 5, B[2]); E(c, s * 23, -19 + a, 4.6, 4.6, '#f9c860'); }
  c.fillStyle = LG(c, -16, -10, 16, -42, ...[...B].reverse()); c.beginPath(); c.roundRect(-16, -42, 32, 31, 7); c.fill(); c.fillStyle = 'rgba(255,250,236,.8)'; c.beginPath(); c.roundRect(-9, -36, 19, 15, 4); c.fill(); for (const [x, k] of [[-4.5, '#ee7a8c'], [0.5, '#f9c860'], [5.5, '#7cc48c']]) E(c, x, -31, 1.9, 1.9 + Math.max(0, Math.sin(t * 6 + x)) * 0.5, k); c.strokeStyle = '#8c78b0'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-6, -25); c.lineTo(7, -25); c.stroke(); for (const [x, y] of [[-13, -39], [13, -39], [-13, -14], [13, -14]]) E(c, x, y, 1.3, 1.3, '#fff');
  c.translate(1, -44); c.rotate(diz ? Math.sin(t * 5) * 0.16 : Math.sin(t * 1.4) * 0.03); c.fillStyle = '#8c78b0'; c.fillRect(-5, -3, 10, 6); c.fillStyle = LG(c, -18, 0, 18, -26, ...[...B].reverse()); c.beginPath(); c.roundRect(-18, -27, 36, 26, 9); c.fill(); c.fillStyle = '#fff2dc'; c.beginPath(); c.roundRect(-13, -22, 29, 17, 6); c.fill();
  c.fillStyle = LG(c, 0, -40, 0, -26, '#ffd070', '#e08c40'); c.beginPath(); c.moveTo(-15, -26); c.lineTo(-11, -34); c.lineTo(13, -34); c.lineTo(17, -26); c.fill(); c.fillRect(-18, -28, 38, 3.6); petals2(c, 1, -31, '#ee7a8c'); // kapiteinspet
  if (diz) { c.strokeStyle = '#3a2734'; c.lineWidth = 1.5; for (const s of [-5, 8]) { c.beginPath(); for (let a = 0; a < 10; a += 0.4) c.lineTo(s + Math.cos(a + t * 5) * a * 0.4, -14 + Math.sin(a + t * 5) * a * 0.4); c.stroke(); } } else { eye(c, -5, -14, 3.9, 4.9, hot ? ['#ffb0a0', '#c84040'] : ['#a8d8ff', '#3a6ab0'], glad ? 0.1 : 1, 0.5); eye(c, 8, -14, 3.9, 4.9, hot ? ['#ffb0a0', '#c84040'] : ['#a8d8ff', '#3a6ab0'], glad ? 0.1 : 1, 0.5); }
  c.strokeStyle = '#8a4058'; c.lineWidth = 1.5; c.beginPath(); if (glad) c.arc(1.5, -10, 3.6, 0.2, 2.9); else if (hot || diz) c.ellipse(1.5, -7.6, 2.6, 1.8, 0, 0, TAU); else { c.moveTo(-3, -7.6); c.lineTo(6, -7.6); } c.stroke();
}
export function drawNpc(c, id, x, y, t, o = {}) {
  const V = { lapje, popjes, kever, blik, ...SEA, ...PEAK, ...SKY }[id]; if (V) return stage(c, x, y, (b) => V(b, t, o)); stage(c, x, y, (b) => (id === 'owl' ? owl(b, t) : id === 'shade' ? shade(b, t, o) : id === 'mouse' ? mouse(b, t, o) : id === 'cloud' ? cloud(b, t, o) : id === 'snail' ? snail(b, t, o) : hog(b, t))); }
export const pen = { E, LG, RG, eye, TAU };
export const FIG = { S, BW, BH, OX, OY };
