// Bewoners van de Onderwaterwereld, zwevend getekend rond (0,-45).
import { pen } from './characters.js';
const TAU = Math.PI * 2, E = (...a) => pen.E(...a), LG = (...a) => pen.LG(...a), RG = (...a) => pen.RG(...a), eye = (...a) => pen.eye(...a); // pas opzoeken bij gebruik
const PI = Math.PI;
function schild(c, t) {
  c.translate(0, -44 + Math.sin(t * 1.6) * 2); const f = Math.sin(t * 2.2);
  for (const [x, y, a] of [[-24, 14, 0.7], [16, 17, -0.4]]) { c.save(); c.translate(x, y); c.rotate(a + f * 0.3); E(c, 0, 8, 7, 14, LG(c, 0, -6, 0, 22, '#a8dcb4', '#5ca88c')); c.restore(); }
  E(c, -40, 5, 6, 4, '#7cc4a0', 0.3); c.fillStyle = LG(c, -34, 16, 30, -28, '#8a5c74', '#c88c84', '#f4c8a0'); c.beginPath(); c.moveTo(-37, 11); c.bezierCurveTo(-36, -34, 27, -36, 30, 11); c.closePath(); c.fill(); c.fillStyle = '#ffe8c4'; c.beginPath(); c.roundRect(-39, 7, 72, 9, 5); c.fill();
  for (const [x, y, r, k] of [[-19, -7, 9, '#f9d070'], [3, -14, 10, '#f59aae'], [19, -1, 7, '#8dc0ec'], [-5, 2, 6, '#98d08c']]) { E(c, x, y, r, r * 0.86, k); E(c, x + 1, y - 1.4, r * 0.55, r * 0.44, 'rgba(255,255,255,.45)'); }
  c.translate(40, -3); c.rotate(Math.sin(t * 1.3) * 0.05); E(c, -9, 6, 11, 8, '#7cc4a0', -0.4); E(c, 0, -3, 15, 13.5, RG(c, 4, -9, 24, '#d4f4d0', '#98d4ac', '#5ca88c'));
  const op = ((t + 0.6) % 4.4) < 0.15 ? 0.1 : 1; eye(c, 1, -5, 4, 5, ['#c8a060', '#6a4a28'], op, 0.6); eye(c, 10, -5, 3.2, 4.6, ['#c8a060', '#6a4a28'], op, 0.6); E(c, -3, 2, 3.4, 2.2, 'rgba(255,120,130,.5)'); c.strokeStyle = '#3a6a5c'; c.lineWidth = 1.4; c.beginPath(); c.arc(7, 1, 4, 0.2, 2.5); c.stroke();
  c.strokeStyle = '#e8b53c'; c.lineWidth = 1.3; for (const x of [1, 10]) { c.beginPath(); c.arc(x, -5, 6, 0, TAU); c.stroke(); }
}
function mama(c, t) {
  c.translate(0, -44 + Math.sin(t * 1.9) * 2); c.scale(-1, 1); const w = Math.sin(t * 4) * 0.22;
  c.save(); c.translate(-30, 0); c.rotate(w); c.fillStyle = LG(c, -24, 0, 0, 0, '#ffb47c', '#f4806c'); c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(-16, -24, -28, -21); c.quadraticCurveTo(-19, 0, -28, 21); c.quadraticCurveTo(-16, 24, 2, 0); c.fill(); c.restore();
  c.fillStyle = '#f4906c'; c.beginPath(); c.moveTo(-14, -20); c.quadraticCurveTo(2, -42, 18, -22); c.fill(); E(c, 0, 0, 34, 25, RG(c, 10, -12, 46, '#ffe0b0', '#ffa878', '#dc6470')); c.save(); c.beginPath(); c.ellipse(0, 0, 34, 25, 0, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,250,236,.85)'; for (const x of [-14, 4]) { c.beginPath(); c.moveTo(x, -28); c.quadraticCurveTo(x + 9, 0, x, 28); c.lineTo(x - 8, 28); c.quadraticCurveTo(x + 1, 0, x - 8, -28); c.fill(); } c.restore();
  c.save(); c.translate(-1, 7); c.rotate(0.5 + w); E(c, -6, 4, 11, 6, '#f4806c'); c.restore(); eye(c, 17, -5, 5.6, 6.8, ['#8ad0e8', '#3a7ab0'], ((t + 2) % 4) < 0.14 ? 0.1 : 1, 0.7); c.strokeStyle = '#8a3a4c'; c.lineWidth = 1.4; for (const a of [-1.9, -1.5, -1.1]) { c.beginPath(); c.moveTo(17 + Math.cos(a) * 6, -5 + Math.sin(a) * 7); c.lineTo(17 + Math.cos(a) * 9.6, -5 + Math.sin(a) * 11); c.stroke(); } E(c, 12, 7, 4.6, 2.8, 'rgba(255,90,110,.45)'); E(c, 31, 5, 3.6, 3, '#dc5470');
}
function bolvis(c, t, { size = 0, friend = false, mode = 'calm', dir = -1, laugh = 0 }) {
  c.translate(0, -48 + Math.sin(t * 2) * 1.5); c.scale(dir, 1); const r = 19 + size * 21, p = friend ? ['#fff6cc', '#fbd468', '#e0983c'] : ['#f2e6ff', '#b8a4e8', '#7a64bc'], w = Math.sin(t * 6) * 0.3;
  c.save(); c.translate(-r, 0); c.rotate(w); c.fillStyle = p[2]; c.beginPath(); c.moveTo(3, 0); c.lineTo(-14, -11); c.quadraticCurveTo(-9, 0, -14, 11); c.fill(); c.restore();
  for (let i = 0; i < 16; i++) { const l = 4 + size * 8; c.save(); c.rotate(i / 16 * TAU); c.fillStyle = p[2]; c.beginPath(); c.moveTo(r - 2, -3.4); c.lineTo(r + l, 0); c.lineTo(r - 2, 3.4); c.fill(); c.restore(); }
  E(c, 0, 0, r, r * 0.94, RG(c, r * 0.3, -r * 0.4, r * 1.5, ...p)); E(c, r * 0.1, r * 0.42, r * 0.7, r * 0.46, 'rgba(255,252,240,.8)'); for (const [x, y] of [[-0.5, -0.4], [-0.15, -0.66], [-0.66, 0]]) E(c, x * r, y * r, 3, 2.4, p[2]);
  const glad = friend || laugh > 0, op = glad ? 0.1 : mode === 'tired' ? 0.45 : 1; eye(c, r * 0.24, -r * 0.16, 4.6 + size, 5.6 + size, ['#ffd860', '#c87a24'], op, 0.6); eye(c, r * 0.72, -r * 0.16, 3.8 + size, 5.2 + size, ['#ffd860', '#c87a24'], op, 0.6); E(c, r * 0.06, r * 0.16, 3.6, 2.2, 'rgba(255,100,130,.5)');
  c.strokeStyle = '#5a3a6c'; c.lineWidth = 1.7; c.beginPath(); if (glad) c.arc(r * 0.5, r * 0.12, 4.4, 0.2, 2.9); else c.ellipse(r * 0.52, r * 0.24, 2.6 + size * 2, 2 + size * 1.4, 0, 0, TAU); c.stroke(); c.save(); c.translate(-r * 0.1, r * 0.2); c.rotate(0.5 + w); E(c, -5, 3, 8, 4.6, p[2]); c.restore();
}
function inkt(c, t, { mode = 'friend', laugh = 0, dir = -1 }) {
  const glad = mode === 'friend' || laugh > 0, diz = mode === 'tired' && !glad, aim = mode === 'aim' && !glad, p = glad ? ['#ffe0ec', '#f79ac0', '#c45c9c'] : aim ? ['#f0d0f8', '#b07cd8', '#6c4ca4'] : ['#e4d4fa', '#a488dc', '#6450a4'];
  c.translate(0, -52 + (diz ? Math.sin(t * 9) * 1.6 : Math.sin(t * 1.7) * 2.4)); c.scale(-dir, 1);
  const B = (q, v) => (1 - q) ** 2 * v[0] + 2 * q * (1 - q) * v[1] + q * q * v[2];
  for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.5, s = Math.sin(t * 2.4 + i * 1.1), up = aim ? -10 * Math.abs(u) : 0, xs = [u * 17, u * 36, u * 50 + s * 4], ys = [10, 26 + up + s * 3, 40 - Math.abs(u) * 14 + up * 2.2 + s * 4]; c.strokeStyle = i % 2 ? p[1] : p[2]; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { c.lineWidth = 13 - k * 1.4; c.beginPath(); c.moveTo(B(k / 7, xs), B(k / 7, ys)); c.lineTo(B((k + 1) / 7, xs), B((k + 1) / 7, ys)); c.stroke(); } E(c, xs[2], ys[2], 2.4, 2.4, '#ffe8f2'); }
  c.fillStyle = RG(c, 9, -30, 58, ...p); c.beginPath(); c.moveTo(-27, 14); c.bezierCurveTo(-42, -10, -36, -48, 0, -50); c.bezierCurveTo(36, -48, 42, -10, 27, 14); c.quadraticCurveTo(0, 25, -27, 14); c.fill(); for (const [x, y, r] of [[-20, -30, 4.4], [-11, -39, 3], [23, -28, 3.4]]) E(c, x, y, r, r * 0.8, 'rgba(255,255,255,.35)');
  if (diz) { c.strokeStyle = '#3a2734'; c.lineWidth = 1.8; for (const s of [-10, 13]) { c.beginPath(); for (let a = 0; a < 11; a += 0.4) c.lineTo(s + Math.cos(a + t * 5) * a * 0.55, -6 + Math.sin(a + t * 5) * a * 0.55); c.stroke(); } }
  else { const ir = glad ? ['#ffd0e4', '#a04a88'] : ['#ffe48c', '#b8782c']; eye(c, -10, -6, 7.2, 9, ir, glad ? 0.1 : 1, 0.5); eye(c, 13, -6, 6.6, 8.6, ir, glad ? 0.1 : 1, 0.5); if (aim) { c.strokeStyle = p[2]; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-19, -18); c.lineTo(-6, -14); c.moveTo(21, -18); c.lineTo(9, -14); c.stroke(); } }
  for (const x of [-20, 22]) E(c, x, 4, 5, 3, 'rgba(255,90,130,.45)'); c.strokeStyle = '#6a2c58'; c.lineWidth = 2; c.beginPath(); if (glad) c.arc(1.5, 4, 6, 0.2, PI - 0.2); else if (aim) c.ellipse(1.5, 9, 5, 4.2, 0, 0, TAU); else c.ellipse(1.5, 8, 3, 2.4, 0, 0, TAU); c.stroke();
}
export const SEA = { schild, mama, bolvis, inkt };
