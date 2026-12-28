// Eén invoerlaag voor toetsenbord, controller en touchscreen.
export const input = { x: 0, y: 0, jumpHeld: false, device: matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys' };
const pressed = new Set();
const keys = new Set();
const touch = { x: 0, y: 0, jump: false };
let prevPad = {}, listeners = [];

export const consume = (a) => pressed.delete(a);
export const clearPressed = () => pressed.clear();
export const onDevice = (fn) => listeners.push(fn);
function setDevice(d) { if (input.device !== d) { input.device = d; listeners.forEach((f) => f(d)); } }
function press(a) { pressed.add(a); }

const MAP = {
  Space: ['jump', 'confirm'], Enter: ['confirm', 'use'], KeyE: ['use'], KeyX: ['use'], Escape: ['pause', 'back'], KeyP: ['pause'], Backspace: ['back'],
  ArrowUp: ['up', 'jump'], KeyW: ['up', 'jump'], ArrowDown: ['down'], KeyS: ['down'], ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'],
};
addEventListener('keydown', (e) => {
  const m = MAP[e.code];
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.add('Shift');
  if (!m) return;
  e.preventDefault(); setDevice('keys'); keys.add(e.code);
  if (!e.repeat) m.forEach(press);
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code.startsWith('Shift')) keys.delete('Shift'); });
addEventListener('blur', () => { keys.clear(); touch.x = touch.y = 0; touch.jump = false; });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') setDevice('touch'); }, true);
addEventListener('gamepaddisconnected', () => { prevPad = {}; listeners.forEach((f) => f('lost')); });

function readPad() {
  const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
  const out = { x: 0, y: 0, jump: false };
  const now = {};
  for (const p of pads) {
    const b = (i) => !!p.buttons[i]?.pressed; input.square = /054c|dualshock|dualsense|playstation/i.test(p.id);
    let ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (Math.abs(ax) < 0.25) ax = 0;
    if (b(14)) ax = -1; if (b(15)) ax = 1;
    if (ax) out.x = ax;
    const vy = b(12) ? -1 : b(13) ? 1 : Math.abs(ay) < 0.25 ? 0 : ay; if (vy) out.y = vy;
    if (b(0)) out.jump = true;
    Object.assign(now, {
      a: now.a || b(0), b: now.b || b(1), x: now.x || b(2), y: now.y || b(3), start: now.start || b(9),
      up: now.up || b(12) || ay < -0.6, down: now.down || b(13) || ay > 0.6,
      left: now.left || ax < -0.6, right: now.right || ax > 0.6,
    });
  }
  const edges = { a: ['jump', 'confirm'], b: ['back'], x: ['use'], y: ['use'], start: ['pause'], up: ['up'], down: ['down'], left: ['left'], right: ['right'] };
  for (const k in edges) if (now[k] && !prevPad[k]) { setDevice('pad'); edges[k].forEach(press); }
  if (out.x) setDevice('pad');
  prevPad = now;
  return out;
}

export function pollInput() {
  const pad = readPad();
  let x = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
  if (keys.has('Shift')) x *= 0.45;
  input.x = x || pad.x || touch.x;
  const y = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0); input.y = y || pad.y || touch.y;
  input.jumpHeld = keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') || pad.jump || touch.jump;
}

export function setupTouch() {
  const zone = document.getElementById('stickZone'), base = document.getElementById('stickBase'), knob = document.getElementById('stickKnob');
  // de stick komt naar de duim toe: waar je ook neerzet, een klein duwtje is genoeg
  let id = null, ox = 0, oy = 0;
  const place = () => { const r = base.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width / 2 }; };
  const down = (e) => {
    base.style.transform = ''; const p = place(), far = Math.hypot(e.clientX - p.x, e.clientY - p.y) > p.R * 1.25;
    ox = far ? e.clientX : p.x; oy = far ? e.clientY : p.y; base.style.transform = far ? `translate(${ox - p.x}px,${oy - p.y}px)` : '';
  };
  const move = (e) => {
    const R = base.offsetWidth / 2; let dx = e.clientX - ox, dy = e.clientY - oy;
    if (Math.abs(dx) > R) { const over = dx - Math.sign(dx) * R; ox += over; dx -= over; const m = /translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(base.style.transform); base.style.transform = `translate(${(m ? +m[1] : 0) + over}px,${m ? +m[2] : 0}px)`; }
    dy = Math.max(-R, Math.min(R, dy)); knob.style.transform = `translate(${dx * 0.6}px,${dy * 0.6}px)`;
    const a = Math.abs(dx) / R; touch.x = a < 0.12 ? 0 : Math.sign(dx) * Math.min(1, 0.35 + a * 1.6);
    const v = Math.abs(dy) / R; touch.y = v < 0.2 ? 0 : Math.sign(dy) * Math.min(1, 0.3 + v * 1.4);
  };
  const end = (e) => { if (e.pointerId !== id) return; id = null; touch.x = touch.y = 0; knob.style.transform = base.style.transform = ''; };
  zone.addEventListener('pointerdown', (e) => { id = e.pointerId; zone.setPointerCapture?.(id); down(e); move(e); });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  const button = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('down'); down(); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { el.classList.remove('down'); up?.(); });
  };
  button(document.getElementById('btnJump'), () => { touch.jump = true; press('jump'); }, () => { touch.jump = false; });
  button(document.getElementById('act'), () => press('use')); // de doe-ballon bij het ding zelf
  document.getElementById('pauseBtn').addEventListener('click', (e) => { e.currentTarget.blur(); press('pause'); });
}
