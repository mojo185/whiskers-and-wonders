// Klimmen, gedeeld door de Kristalbergen en het Wolkenrijk:
// tegen de muur duwen is omhoog, loslaten is blijven hangen, wegduwen is loslaten.
import { sfx } from './audio.js';
import { input, consume } from './input.js';
import { HALF } from './kern.js';
// walls: () => [{ x, y0 boven, y1 onder, dir: kant waar de muur staat }]
export function createClimb({ state, p, burst, walls, color = '#ffffff' }) {
  p.climb = null; let dist = 0;
  return {
    grab() {
      const w = walls().find((v) => Math.abs(p.x - (v.x - v.dir * HALF)) < 9 && p.y > v.y0 + 4 && p.y - 30 < v.y1);
      if (w && p.stun <= 0 && (input.x * w.dir > 0.3 || (input.y < -0.3 && !p.ground))) { p.climb = w; p.vy = Math.min(0, p.vy * 0.4); sfx('tik', 0, 0.5); }
    },
    step(dt) {
      const w = p.climb, up = input.x * w.dir > 0.3 || input.y < -0.3, away = input.x * w.dir < -0.5;
      if (consume('jump')) { if (away) { p.climb = null; p.vx = -w.dir * 260; p.vy = -480; sfx('jump'); return; } p.vy = -430; sfx('jump', 0, 0.6); }
      else if (away && !up) { p.climb = null; p.vx = -w.dir * 120; p.vy = 0; return; }
      const want = up ? -185 : input.y > 0.3 ? 210 : 0; p.vy += (want - p.vy) * Math.min(1, dt * 9); p.vx = 0; p.x = w.x - w.dir * HALF; p.face = w.dir; p.ground = false; p.air2 = false; p.on = null; p.glide = 0; p.y += p.vy * dt;
      dist += Math.abs(p.vy) * dt; if (dist > 34) { dist = 0; sfx(`stap${Math.floor(Math.random() * 3)}`, 0, 0.6); burst(w.x, p.y - 30, color, 2); }
      if (p.y <= w.y0) { p.climb = null; p.y = w.y0; p.x = w.x + w.dir * 24; p.vy = 0; p.ground = true; sfx('land', 0, 0.6); } else if (p.y > w.y1 + 6) { p.climb = null; p.vy = 0; }
    },
  };
}
