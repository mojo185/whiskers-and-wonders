// Bewoners van het Wolkenrijk; (0,0) = voeten.
import { pen } from './characters.js';
const TAU = Math.PI * 2, E = (...a) => pen.E(...a), LG = (...a) => pen.LG(...a), RG = (...a) => pen.RG(...a), eye = (...a) => pen.eye(...a);
const RB = ['#ff8ca0', '#ffb870', '#ffe27a', '#98e4a0', '#8cbcff', '#c4a0f4'];
function wol(c, t) { // wolkenschaap met bolletje regenbooggaren
  const b = Math.sin(t * 2) * 1; for (const [x, k] of [[-16, 0], [-6, 1], [10, 0], [19, 1]]) { c.fillStyle = k ? '#8c7ca8' : '#74648c'; c.beginPath(); c.roundRect(x - 3, -15, 7, 15, 3); c.fill(); }
  c.translate(0, b); const f = [[-22, -26, 14], [-10, -38, 16], [8, -40, 16], [22, -28, 14], [12, -18, 14], [-10, -17, 15], [0, -28, 19]]; for (const [x, y, r] of f) E(c, x, y + 2, r, r * 0.94, '#c4c8f0'); for (const [x, y, r] of f) E(c, x + 1, y - 1, r * 0.92, r * 0.84, RG(c, x + 4, y - r * 0.5, r * 1.6, '#ffffff', '#f2f0ff', '#d8d8f8')); E(c, -32, -30, 7, 6, '#f0eeff');
  c.translate(25, -47); c.rotate(Math.sin(t * 1.1) * 0.06); for (const s of [-1, 1]) E(c, s * 15 + 1, 0, 9, 4.6, s < 0 ? '#a48cb8' : '#bca4cc', s * 0.45); E(c, 1, 3, 13.5, 16, RG(c, 5, -4, 24, '#fbe8ec', '#dcc0d4', '#a890b8')); for (const [x, y, r] of [[-8, -12, 8], [2, -16, 9], [11, -11, 7.5]]) E(c, x, y, r, r * 0.86, RG(c, x + 2, y - 3, r * 1.4, '#fff', '#e4e2fc'));
  const op = ((t + 1) % 3.9) < 0.14 ? 0.1 : 1; eye(c, -3.4, 0, 3.8, 5, ['#d8a860', '#74482c'], op, 0.5); eye(c, 8, 0, 3.4, 4.8, ['#d8a860', '#74482c'], op, 0.5); E(c, 3, 9, 3.2, 2, '#c8708c'); c.strokeStyle = '#8c5474'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.arc(3, 11, 3.6, 0.3, 2.8); c.stroke(); E(c, -6, 8, 3.2, 2, 'rgba(255,110,140,.5)');
  c.translate(-25, 47); c.lineWidth = 3; RB.forEach((k, i) => { c.strokeStyle = k; c.beginPath(); c.ellipse(-30, -7, 9.5 - i * 1.3, 9 - i * 1.2, i * 0.6, 0, TAU); c.stroke(); });
}
// Nevel: een verlegen mistwezentje dat stap voor stap kleur krijgt
function nevel(c, t, { mode = 'friend', laugh = 0, dir = -1, n = 0 }) {
  const glad = laugh > 0 || mode === 'friend', aim = mode === 'aim' && !glad, puff = aim ? 1.08 + Math.sin(t * 20) * 0.015 : 1; c.translate(0, -48 + Math.sin(t * 1.6) * 3); c.scale(dir * puff, puff);
  const P = [['#f4f2ff', '#c8c4e0', '#8c88b4'], ['#dcecff', '#a4c4fc', '#7090d8'], ['#fff6cc', '#ffdc78', '#e0a050'], ['#ffe0ec', '#ff9cc0', '#d0649c'], ['#e4ffe0', '#98e8a8', '#58b088']], on = n >= 4 || mode === 'friend';
  const blobs = [[-26, 8, 17, 1], [26, 8, 17, 2], [-15, -16, 20, 3], [16, -16, 20, 4], [0, 14, 22, 0], [0, -4, 27, 0]]; for (const [x, y, r, k] of blobs) { const p = k && k <= n || on && k ? P[k] : P[0], w = Math.sin(t * 2.2 + x) * 1.4; E(c, x + w, y + 3, r, r * 0.95, p[2]); } for (const [x, y, r, k] of blobs) { const p = k && k <= n || on && k ? P[k] : P[0], w = Math.sin(t * 2.2 + x) * 1.4; E(c, x + w + 1, y, r * 0.93, r * 0.86, RG(c, x + r * 0.3, y - r * 0.4, r * 1.7, p[0], p[1], p[2])); }
  for (let i = 0; i < 4; i++) E(c, -18 + i * 12, 31 + Math.sin(t * 3 + i) * 3, 7 - i % 2 * 2, 5, on ? P[i + 1][1] : '#c8c4e0');
  E(c, 5, -2, 19, 16, 'rgba(255,255,255,.4)'); const op = glad && laugh > 0 ? 0.1 : aim ? 0.35 : mode === 'sleep' ? 0.1 : ((t + 1.7) % 3.3) < 0.14 ? 0.1 : 1; eye(c, -3, -5, 6.4, 8.4, ['#c4b0f4', '#5c4c9c'], op, 0.6); eye(c, 15, -5, 5.8, 8, ['#c4b0f4', '#5c4c9c'], op, 0.6);
  if (!glad && !aim) { c.strokeStyle = '#6c6498'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, -15); c.lineTo(-3, -18); c.moveTo(21, -15); c.lineTo(14, -18); c.stroke(); } for (const x of [-12, 23]) E(c, x, 5, 4.6, 2.8, 'rgba(255,110,150,.45)');
  c.fillStyle = c.strokeStyle = '#6c4474'; c.lineWidth = 1.9; c.beginPath(); if (glad) { c.arc(6, 5, 6, 0.1, Math.PI - 0.1); c.fill(); } else if (aim) { c.ellipse(6, 9, 5.4, 6, 0, 0, TAU); c.fill(); } else { c.arc(6, 13, 4.4, Math.PI + 0.5, TAU - 0.5); c.stroke(); }
}
export const SKY = { wol, nevel };
