// Vosje, katje en konijntje: zelfde mogelijkheden, andere vorm.
export const ANIMALS = {
  fox:    { name: 'Vosje',     body: '#e8762c', light: '#fff1dc', dark: '#5a2d18', ears: 'point', tail: 'bushy' },
  cat:    { name: 'Katje',     body: '#8d8aa8', light: '#f4f1fa', dark: '#3f3a55', ears: 'small', tail: 'long' },
  rabbit: { name: 'Konijntje', body: '#d9b48f', light: '#fff6ea', dark: '#6b4a34', ears: 'long',  tail: 'puff' },
};
const ell = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); };

// (x,y) = voeten; t = tijd; pose: {run, air, vy, face, crown, squash}
export function drawAnimal(c, key, x, y, t, pose = {}) {
  const a = ANIMALS[key] || ANIMALS.fox;
  const { run = 0, air = false, vy = 0, face = 1, crown = false, squash = 0 } = pose;
  const swing = air ? 0.7 : Math.sin(t * 14) * run;
  const bob = air ? 0 : run > 0.05 ? Math.abs(Math.sin(t * 14)) * 3 : Math.sin(t * 2.5) * 1.2;
  const stretch = air ? Math.max(-0.08, Math.min(0.14, -vy / 4000)) : -squash;
  c.save(); c.translate(x, y); c.scale(face * (1 - stretch * 0.6), 1 + stretch);
  // staart
  const wag = Math.sin(t * 4) * 3;
  if (a.tail === 'bushy') { ell(c, -24, -22 + wag, 17, 10, a.body, -0.5); ell(c, -35, -29 + wag, 7, 6, a.light); }
  else if (a.tail === 'long') { c.strokeStyle = a.body; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-15, -18); c.quadraticCurveTo(-38, -18, -32 + wag, -48); c.stroke(); }
  else ell(c, -20, -20, 9, 9, a.light);
  // poten
  for (const [px, s] of [[-9, 1], [9, -1]]) ell(c, px + swing * s * 8, -5 - (air ? 4 : Math.max(0, swing * s) * 4), 7, 6, a.dark);
  // lijf en kop
  ell(c, 0, -21 - bob, 18, 16, a.body);
  ell(c, 4, -18 - bob, 10, 11, a.light);
  const hy = -44 - bob;
  for (const [ex, tilt] of [[-9, -0.25], [11, 0.25]]) {
    if (a.ears === 'long') {
      const flop = tilt + (run > 0.05 || air ? -0.45 : Math.sin(t * 1.7) * 0.05);
      c.save(); c.translate(ex, hy - 12); c.rotate(flop); ell(c, 0, -14, 6, 18, a.body); ell(c, 0, -14, 3, 13, '#f4a9a0'); c.restore();
    } else {
      const h = a.ears === 'point' ? 24 : 18;
      c.fillStyle = a.body; c.beginPath(); c.moveTo(ex - 10, hy - 8); c.lineTo(ex + tilt * 14, hy - 8 - h); c.lineTo(ex + 9, hy - 10); c.fill();
      c.fillStyle = a.ears === 'point' ? a.dark : '#f4a9a0'; c.beginPath(); c.moveTo(ex - 4, hy - 13); c.lineTo(ex + tilt * 11, hy - 3 - h); c.lineTo(ex + 4, hy - 14); c.fill();
    }
  }
  ell(c, 2, hy, 19, 16, a.body);
  ell(c, 9, hy + 6, 12, 8, a.light);
  const blink = (t % 3.4) < 0.12 ? 0.6 : 4;
  for (const ex of [-1, 13]) { ell(c, ex, hy - 3, 3.2, blink, '#22160f'); ell(c, ex + 1, hy - 4.4, 1.1, blink / 3.5, '#fff'); }
  ell(c, 16, hy + 3, 3.2, 2.4, key === 'fox' ? '#22160f' : '#d9707a');
  if (key === 'cat') { c.strokeStyle = a.dark; c.lineWidth = 1; for (const d of [-3, 3]) { c.beginPath(); c.moveTo(14, hy + 7); c.lineTo(31, hy + 7 + d); c.stroke(); } }
  if (crown) for (let i = 0; i < 5; i++) {
    const fx = -13 + i * 7.5, fy = hy - 14 - Math.sin((i + 0.5) / 5 * Math.PI) * 4;
    ell(c, fx, fy, 4.5, 4.5, ['#ff7aa8', '#ffd23c', '#b98cff'][i % 3]); ell(c, fx, fy, 1.6, 1.6, '#fff');
  }
  c.restore();
}
