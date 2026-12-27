export function symbol(c, kind, x, y, s, color = '#fff') {
  c.save(); c.translate(x, y); c.fillStyle = color; c.beginPath();
  if (kind === 'star') for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.48 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else if (kind === 'leaf') { c.moveTo(-s, s * 0.7); c.quadraticCurveTo(-s * 0.8, -s, s, -s * 0.8); c.quadraticCurveTo(s * 0.8, s, -s, s * 0.7); }
  else { c.moveTo(0, -s); c.bezierCurveTo(s * 0.3, -s * 0.3, s * 0.8, 0, s * 0.8, s * 0.4); c.arc(0, s * 0.4, s * 0.8, 0, Math.PI); c.bezierCurveTo(-s * 0.8, 0, -s * 0.3, -s * 0.3, 0, -s); }
  c.fill(); c.restore();
}
