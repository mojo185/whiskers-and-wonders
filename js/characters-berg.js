// Bewoners van de Kristalbergen; (0,0) = voeten.
import { pen } from './characters.js';
const TAU = Math.PI * 2, E = (...a) => pen.E(...a), LG = (...a) => pen.LG(...a), RG = (...a) => pen.RG(...a), eye = (...a) => pen.eye(...a);
const smile = (c, x, y, r, col, w = 1.6) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0.25, Math.PI - 0.25); c.stroke(); };
const blink = (t, o) => (((t + o) % 4.1) < 0.14 ? 0.1 : 1);
function mo(c, t) { // marmot met muts
  const b = Math.sin(t * 2.1) * 0.9, w = Math.max(0, Math.sin(t * 0.8)) ** 4;
  E(c, -20, -9, 13, 6, LG(c, -32, 0, -8, 0, '#8c5c50', '#bc8c6c'), -0.5); for (const x of [-9, 10]) E(c, x + 2, -3, 9, 4.4, '#8c5c50');
  E(c, 0, -24 + b * 0.3, 21, 24, RG(c, 7, -36, 40, '#e8bc90', '#c89470', '#96645c')); E(c, 3, -20, 13, 17, '#fbe4c4');
  c.save(); c.translate(17, -32 + b * 0.4); c.rotate(-0.5 - w * (1.5 + Math.sin(t * 9) * 0.25)); E(c, 0, 9, 4.6, 11, '#b07c60'); c.restore(); E(c, -14, -24, 4.8, 10, '#a87460', 0.5);
  c.translate(1, -57 + b); for (const x of [-15, 15]) { E(c, x, -8, 5, 5, '#a06c5c'); E(c, x, -8, 2.8, 2.8, '#f4b8a8'); }
  E(c, 0, 0, 20, 17, RG(c, 6, -8, 30, '#f0c89c', '#d09c74', '#a06c5c')); E(c, 5, 6, 11, 8, '#fff0d8'); eye(c, -4, -2, 4.4, 5.6, ['#b88850', '#5c3420'], blink(t, 0.3), 0.5); eye(c, 11, -2, 3.8, 5.4, ['#b88850', '#5c3420'], blink(t, 0.3), 0.5);
  E(c, 6, 3.4, 3, 2.2, '#6a3a3c'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(3.4, 8, 5.6, 5, 1.4); c.fill(); smile(c, 6, 5.4, 4, '#6a3a3c', 1.3); E(c, -8, 5, 3.8, 2.4, 'rgba(255,110,110,.5)');
  c.fillStyle = LG(c, -18, 0, 18, -20, '#c84c6c', '#f48ca0'); c.beginPath(); c.moveTo(-19, -7); c.bezierCurveTo(-19, -32, 19, -32, 19, -7); c.fill(); c.fillStyle = '#fff4e8'; c.beginPath(); c.roundRect(-21, -12, 42, 8, 4); c.fill(); E(c, -1, -28, 6.4, 6.4, RG(c, 1, -30, 8, '#fff', '#dcd4f0'));
  c.translate(-1, 57 - b); E(c, 1, -42, 15, 5, '#4c8cc0'); E(c, 1, -43.4, 14.6, 4, '#8cc4ec'); c.fillStyle = '#6ca8d8'; c.beginPath(); c.roundRect(-10, -42, 7, 18, 3); c.fill();
}
function pip(c, t) { // pinguïn
  const b = Math.sin(t * 2) * 0.8, f = Math.sin(t * 3) * 0.14; c.rotate(Math.sin(t * 1.5) * 0.03);
  for (const x of [-8, 9]) E(c, x + 2, -2.6, 9, 4, '#f4a04c'); E(c, 0, -30, 23, 29, RG(c, 8, -46, 50, '#9cb0ec', '#6478c4', '#40488c')); E(c, 4, -26, 16, 23, LG(c, 0, -50, 0, -4, '#ffffff', '#e4e8fc'));
  for (const s of [-1, 1]) { c.save(); c.translate(s * 20, -40); c.rotate(-s * (0.28 + f)); E(c, 0, 13, 5.4, 15, s < 0 ? '#4c569c' : '#5868b4'); c.restore(); }
  c.translate(1, -62 + b); E(c, 0, 0, 19, 17, RG(c, 6, -8, 30, '#a4b8f0', '#6478c4', '#444c94')); E(c, -1, 3, 9, 9.4, '#fff'); E(c, 11, 3, 7.4, 9, '#fff'); eye(c, -1, 0, 4, 5.2, ['#8cb8d8', '#34508c'], blink(t, 1.4), 0.5); eye(c, 11.4, 0, 3.4, 5, ['#8cb8d8', '#34508c'], blink(t, 1.4), 0.5);
  c.fillStyle = LG(c, 0, 2, 0, 10, '#ffc468', '#f08c3c'); c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(7, 0.5, 16, 6); c.quadraticCurveTo(8, 12, 2, 4); c.fill(); E(c, -7, 7, 3.6, 2.2, 'rgba(255,110,130,.5)');
  E(c, 0, 16, 15, 5, '#d8587c'); E(c, 0, 14.8, 14.6, 4, '#f894ac'); c.fillStyle = '#ec7c98'; c.beginPath(); c.roundRect(6, 15, 7, 17, 3); c.fill(); c.strokeStyle = '#f0f4ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -16); c.quadraticCurveTo(-1, -24, 4, -23); c.stroke();
}
function kuiken(c, t, { slide = false }) {
  if (slide) { c.translate(0, -12); c.rotate(1.25); c.translate(0, 14); } else c.translate(0, -Math.abs(Math.sin(t * 5)) * 4); const f = Math.sin(t * 11) * 0.4;
  for (const x of [-5, 5]) E(c, x + 1, -1.6, 5, 2.6, '#f4a04c'); E(c, 0, -14, 13.5, 14, RG(c, 4, -20, 24, '#e8ecff', '#b8c0e4', '#8488bc')); E(c, 2, -11, 8.6, 9.6, '#fff'); for (const s of [-1, 1]) E(c, s * 13, -16, 3.4, 7, '#9ca4d4', s * (-0.5 - f));
  E(c, 1, -30, 12.6, 11.6, RG(c, 4, -36, 20, '#c0c8ec', '#8890c8', '#5c64a4')); E(c, 0, -28, 6.2, 6.6, '#fff'); E(c, 8, -28, 5, 6.2, '#fff'); E(c, 0.6, -29, 2.6, 3.4, '#34304c'); E(c, 8, -29, 2.3, 3.2, '#34304c'); E(c, 1.4, -30.4, 0.9, 1, '#fff'); E(c, 8.7, -30.4, 0.8, 0.9, '#fff');
  c.fillStyle = '#f8a850'; c.beginPath(); c.moveTo(2, -26); c.lineTo(10, -24.6); c.lineTo(3, -22.6); c.fill(); c.strokeStyle = '#8890c8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -41); c.quadraticCurveTo(1, -46, 5, -45); c.stroke();
}
function yeti(c, t, { mode = 'friend', laugh = 0, dir = -1, aim = 0 }) {
  const glad = laugh > 0 || mode === 'friend', b = laugh > 0 ? Math.abs(Math.sin(t * 13)) * 4 : Math.sin(t * 2) * 1, up = mode === 'aim' ? 1 : laugh > 0 ? 0.8 : 0; c.translate(0, -b); c.scale(dir, 1); if (laugh > 0) c.rotate(Math.sin(t * 12) * 0.05);
  const fur = ['#ffffff', '#dfe6fc', '#a8b0e0'], tuft = (x, y, r, n, a0, a1) => { c.fillStyle = fur[1]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); c.beginPath(); c.moveTo(x + Math.cos(a - 0.16) * r * 0.9, y + Math.sin(a - 0.16) * r * 0.9); c.lineTo(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16); c.lineTo(x + Math.cos(a + 0.16) * r * 0.9, y + Math.sin(a + 0.16) * r * 0.9); c.fill(); } };
  for (const x of [-14, 14]) { E(c, x + 3, -5 + b * 0.8, 13, 7, fur[2]); for (const d of [-5, 0, 5]) E(c, x + 7 + d, -2.6 + b * 0.8, 3, 2.4, '#8890d0'); }
  c.save(); c.translate(-25, -46); c.rotate(0.5 + up * 0.45 + Math.sin(t * 2) * 0.06); E(c, 0, 16, 9.6, 20, fur[2]); E(c, 0, 34, 8.6, 8, '#98a0dc'); c.restore();
  tuft(0, -36, 31, 17, 0.5, Math.PI * 2 - 0.4); E(c, 0, -36, 30.5, 32, RG(c, 10, -54, 62, ...fur)); E(c, 4, -28, 17, 19, 'rgba(200,212,250,.6)'); for (const [x, y] of [[-2, -30], [8, -24], [0, -18]]) { c.strokeStyle = '#a8b0e0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x, y + 4); c.lineTo(x + 4, y); c.stroke(); }
  c.save(); c.translate(25, -46); c.rotate(-0.4 - up * 2.38 - (mode === 'aim' ? Math.sin(t * 16) * 0.05 : 0)); E(c, 0, 16, 9.6, 20, LG(c, -8, 0, 9, 0, fur[1], fur[0])); E(c, 0, 34, 8.6, 8, '#b0b8ec'); if (mode === 'aim') { E(c, 0, 43, 9.6, 9.6, RG(c, 3, 40, 14, '#fff', '#c8dcfc')); } c.restore();
  for (const s of [-1, 1]) { c.fillStyle = LG(c, 0, -92, 0, -74, '#f4c4d8', '#b090d0'); c.beginPath(); c.moveTo(s * 13 + 2, -76); c.quadraticCurveTo(s * 24 + 2, -82, s * 21 + 2, -94); c.quadraticCurveTo(s * 11, -90, s * 5 + 2, -80); c.fill(); }
  tuft(2, -62, 23, 13, Math.PI * 0.85, Math.PI * 2.15); E(c, 2, -62, 22.6, 20, RG(c, 9, -72, 38, ...fur)); E(c, 6, -58, 15.5, 13.5, RG(c, 9, -63, 22, '#ffe4e8', '#f8bccc'));
  const op = glad && laugh > 0 ? 0.1 : mode === 'sleep' ? 0.1 : blink(t, 2); eye(c, 0, -62, 4.6, 5.8, ['#a0dcf4', '#4878c0'], op, 0.6); eye(c, 13, -62, 4.2, 5.6, ['#a0dcf4', '#4878c0'], op, 0.6); E(c, 7, -56, 3, 2, '#c8688c'); E(c, -4, -54, 3.6, 2.2, 'rgba(255,90,130,.45)'); E(c, 17, -54, 3, 2.2, 'rgba(255,90,130,.45)');
  if (mode === 'sleep') E(c, 7, -50.6, 2.4, 2.4, '#8c3c5c'); else { c.fillStyle = '#8c3c5c'; c.beginPath(); c.moveTo(0, -53); c.quadraticCurveTo(7, -51, 14, -53); c.quadraticCurveTo(13, laugh > 0 ? -42 : -46, 7, laugh > 0 ? -42 : -46); c.quadraticCurveTo(1, laugh > 0 ? -42 : -46, 0, -53); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(3, -52.2); c.lineTo(5, -48.6); c.lineTo(7, -51.8); c.fill(); }
}
export const PEAK = { mo, pip, kuiken, yeti };
