// Menu's: werken met vinger, muis, toetsenbord en controller.
import { consume, input } from './input.js';
import { sfx } from './audio.js';
import { ANIMALS, drawAnimal } from './characters.js';

const menu = document.getElementById('menu'), panel = document.getElementById('panel');
let onBack = null;
export const menuOpen = () => !menu.hidden;
export function closeMenu() { menu.hidden = true; panel.innerHTML = ''; onBack = null; }

// items: {label, go, html?, cls?}
export function showMenu({ title, html = '', items, row = false, back = null, focus = 0, home = false }) {
  onBack = back; menu.classList.toggle('home', home);
  panel.innerHTML = (title ? `<h1>${title}</h1>` : '') + html;
  const box = document.createElement('div');
  box.className = row ? 'row' : 'col';
  items.forEach((it) => {
    const b = document.createElement('button');
    b.innerHTML = it.html || it.label;
    if (it.cls) b.className = it.cls;
    b.onclick = () => { sfx('ui'); it.go(); };
    box.append(b);
  });
  panel.append(box);
  menu.hidden = false;
  panel.querySelectorAll('canvas[data-animal]').forEach((cv) => {
    const c = cv.getContext('2d'); c.scale(cv.width / 100, cv.height / 100);
    drawAnimal(c, cv.dataset.animal, 53, 94, 1, { crown: cv.dataset.crown === '1' });
  });
  const buttons = panel.querySelectorAll('button');
  buttons[Math.min(focus, buttons.length - 1)]?.focus({ preventScroll: true });
}
export const animalCard = (k) => `<canvas data-animal="${k}" width="240" height="240"></canvas><span>${ANIMALS[k].name}</span>`;

export function updateMenu() {
  const buttons = [...panel.querySelectorAll('button')];
  const i = buttons.indexOf(document.activeElement);
  const step = (d) => { buttons[(i + d + buttons.length) % buttons.length]?.focus(); sfx('ui'); };
  if (consume('down') || consume('right')) step(i < 0 ? 0 : 1);
  if (consume('up') || consume('left')) step(-1);
  // toetsenbord drukt de knop met focus zelf niet in omdat we de toets opvangen
  if (consume('confirm') && (input.device !== 'touch')) buttons[Math.max(0, i)]?.click();
  if (consume('back')) onBack?.();
}
