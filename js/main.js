import * as store from './save.js';
import { input, pollInput, consume, clearPressed, onDevice, setupTouch } from './input.js';
import { initAudio, unlockAudio, applyVolume, pauseAudio, setHappy, speak, sfx } from './audio.js';
import { createWorld } from './world.js';
import { render, drawNpc, VIEW_H } from './render.js';
import { showMenu, closeMenu, menuOpen, updateMenu, animalCard } from './ui.js';
import { ANIMALS } from './characters.js';
import { LEVEL } from './level.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const settings = store.loadSettings();
let world = null, slot = 0, viewW = 960, scale = 1, dialog = null, toastTimer = 0, last = 0, demoT = 0;
initAudio(settings);

// een wereld op de achtergrond van het hoofdmenu
const demo = createWorld({ ...store.newSave('fox'), restored: true, bridge: true }, { save() {}, talk() {}, toast() {}, restored() {} });
setHappy(false);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, settings.lowQuality ? 1 : 2);
  const w = innerWidth, h = innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  // minstens 800 breed tonen; op 4:3-tablets komt er wat lucht boven
  scale = Math.min(h / VIEW_H, w / 800);
  viewW = w / scale;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, dpr * (h - VIEW_H * scale));
}
addEventListener('resize', resize);

function toast(text) {
  $('toast').textContent = text; $('toast').hidden = false; toastTimer = 3.5;
}
function persist(show = false) {
  if (!world) return;
  const ok = store.write(slot, world.s);
  if (!ok) toast('⚠️ Opslaan lukt niet op dit toestel');
  else if (show) toast('💾 Opgeslagen');
}
function refreshHud() {
  const playing = !!world && !menuOpen() && !dialog;
  $('hud').hidden = !playing;
  $('touch').hidden = !(playing && input.device === 'touch');
  $('touch').style.setProperty('--s', settings.size);
  $('touch').style.setProperty('--a', settings.alpha);
  if (world) { $('sparks').textContent = `${world.s.sparks.length}/${LEVEL.sparks.length}`; $('bag').hidden = !world.s.seed; }
}

// ---------- gesprekken ----------
function showLine() {
  const [text, pictos] = dialog.lines[dialog.i];
  $('line').textContent = text; $('pictos').textContent = pictos;
  $('next').textContent = input.device === 'pad' ? 'A' : input.device === 'keys' ? '⏎' : '▶';
  speak(text);
}
function talk(id, name, lines) {
  dialog = { lines, i: 0 };
  $('who').textContent = name; $('dialog').hidden = false;
  const p = $('portrait').getContext('2d'); p.clearRect(0, 0, 120, 120);
  p.save(); p.scale(1.3, 1.3); drawNpc(p, id, 48, 90, 1); p.restore();
  world.player.vx = 0; showLine();
}
function advance() {
  if (!dialog) return;
  if (++dialog.i < dialog.lines.length) return showLine();
  dialog = null; $('dialog').hidden = true; window.speechSynthesis?.cancel(); clearPressed();
}
$('dialog').addEventListener('click', advance);

// ---------- spel starten en menu's ----------
function start(i, data) {
  slot = i; dialog = null; $('dialog').hidden = true; closeMenu();
  world = createWorld(data, {
    save: () => persist(), talk, toast,
    restored: () => setTimeout(celebrate, 5200),
  });
  world.follow(viewW);
  persist(); clearPressed();
}
function celebrate() {
  if (!world?.s.restored) return;
  showMenu({
    title: '🌳 Het bos leeft weer!',
    html: `<p>Je hebt de Hartboom wakker gemaakt.</p><p>✦ ${world.s.sparks.length} van ${LEVEL.sparks.length} lichtjes ${world.s.crownFound ? '· 🌸 geheim gevonden' : '· er is nog een geheim...'}</p>`,
    items: [{ label: '▶ Verder ontdekken', go: resume }, { label: '🏠 Hoofdmenu', go: mainMenu }],
    back: resume,
  });
}
const resume = () => { closeMenu(); clearPressed(); };
const latestSlot = () => { const i = settings.last ?? 0; return store.load(i) ? i : [0, 1, 2].find((n) => store.load(n)); };

function mainMenu(focus = 0) {
  persist(); world = null; dialog = null; $('dialog').hidden = true; setHappy(false); window.speechSynthesis?.cancel();
  const cont = latestSlot();
  const items = [];
  if (cont !== undefined) items.push({ label: '▶ Verder spelen', go: () => play(cont) });
  items.push(
    { label: '✨ Nieuw spel', go: () => slotMenu('new') },
    { label: '💾 Spel kiezen', go: () => slotMenu('load') },
    { label: '⚙️ Instellingen', go: () => settingsMenu(() => mainMenu()) },
    { label: '🎮 Bediening', go: () => controlsMenu(() => mainMenu()) },
  );
  showMenu({ title: 'Whiskers &amp; Wonders', items, focus });
}
function play(i) { settings.last = i; store.saveSettings(settings); start(i, store.load(i)); }
function slotMenu(mode) {
  const items = [0, 1, 2].map((i) => {
    const d = store.load(i);
    const html = d ? `<canvas data-animal="${d.animal}" data-crown="${d.crownOn ? 1 : 0}" width="240" height="240"></canvas><span>${ANIMALS[d.animal].name} ${d.restored ? '🌳' : ''}<br>✦ ${d.sparks.length}</span>`
      : `<span style="font-size:64px;line-height:120px">＋</span><span>Leeg</span>`;
    return { cls: 'card', html, go: () => {
      if (mode === 'load') return d ? play(i) : animalMenu(i);
      if (!d) return animalMenu(i);
      showMenu({ title: 'Dit spel wissen?', html: `<p>Vak ${i + 1} wordt opnieuw begonnen.</p>`, row: true,
        items: [{ label: '↩ Nee', go: () => slotMenu(mode) }, { label: '🗑 Ja, wissen', go: () => animalMenu(i) }], back: () => slotMenu(mode) });
    } };
  });
  items.push({ label: '↩ Terug', go: () => mainMenu() });
  showMenu({ title: mode === 'new' ? 'Kies een plekje' : 'Welk spel?', items, row: true, back: () => mainMenu() });
}
function animalMenu(i) {
  const items = Object.keys(ANIMALS).map((k) => ({ cls: 'card', html: animalCard(k), go: () => {
    store.erase(i); settings.last = i; store.saveSettings(settings); start(i, store.newSave(k));
    talk('owl', 'Oma Uil', [['Word wakker, kleintje! Kom eens bij mij.', '➡️ 💬']]);
  } }));
  items.push({ label: '↩ Terug', go: () => slotMenu('new') });
  showMenu({ title: 'Wie wil je zijn?', items, row: true, back: () => slotMenu('new') });
}
function pauseMenu(focus = 0) {
  persist(); window.speechSynthesis?.cancel();
  const items = [
    { label: '▶ Verder spelen', go: resume },
    { label: '💾 Opslaan', go: () => { persist(true); } },
    { label: '⚙️ Instellingen', go: () => settingsMenu(() => pauseMenu(2)) },
    { label: '🎮 Bediening', go: () => controlsMenu(() => pauseMenu()) },
  ];
  if (world.s.crownFound) items.push({ label: world.s.crownOn ? '🌸 Krans afzetten' : '🌸 Krans opzetten', go: () => { world.s.crownOn = !world.s.crownOn; persist(); pauseMenu(4); } });
  items.push({ label: '🏠 Hoofdmenu', go: () => mainMenu() });
  showMenu({ title: 'Pauze', items, back: resume, focus });
}
function settingsMenu(back, focus = 0) {
  const change = (key, values, i) => () => {
    settings[key] = values[(values.indexOf(settings[key]) + 1) % values.length];
    store.saveSettings(settings); applyVolume(); resize(); settingsMenu(back, i);
  };
  const vol = [0, 3, 5, 7, 10];
  const dots = (v) => '●'.repeat(vol.indexOf(v)) + '○'.repeat(4 - vol.indexOf(v));
  const items = [
    { label: `🎵 Muziek ${dots(settings.music)}`, go: change('music', vol, 0) },
    { label: `🔔 Geluiden ${dots(settings.sfx)}`, go: change('sfx', vol, 1) },
    { label: `🗣 Voorlezen: ${settings.voice ? 'aan' : 'uit'}`, go: change('voice', [true, false], 2) },
    { label: `👆 Knoppen: ${{ 0.8: 'klein', 1: 'gewoon', 1.25: 'groot' }[settings.size]}`, go: change('size', [0.8, 1, 1.25], 3) },
    { label: `👻 Knoppen zichtbaar: ${{ 0.4: 'weinig', 0.75: 'gewoon', 1: 'veel' }[settings.alpha]}`, go: change('alpha', [0.4, 0.75, 1], 4) },
    { label: `🐢 Zuinige beelden: ${settings.lowQuality ? 'aan' : 'uit'}`, go: change('lowQuality', [false, true], 5) },
  ];
  if (document.documentElement.requestFullscreen) items.push({ label: '⛶ Volledig scherm', go: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}) });
  items.push({ label: '↩ Terug', go: back });
  showMenu({ title: 'Instellingen', items, back, focus });
}
function controlsMenu(back) {
  showMenu({
    title: 'Bediening',
    html: `<table><tr><td></td><td>👆 Scherm</td><td>🎮 Controller</td><td>⌨️ Toetsen</td></tr>
      <tr><td>Lopen</td><td>ronde stick</td><td>linkerstick / pijltjes</td><td>← → of A D</td></tr>
      <tr><td>Springen</td><td>⤒</td><td>A / ✕</td><td>spatie</td></tr>
      <tr><td>Doe iets</td><td>✋</td><td>X / □</td><td>E of Enter</td></tr>
      <tr><td>Pauze</td><td>❚❚</td><td>Start</td><td>Esc</td></tr></table>`,
    items: [{ label: '↩ Terug', go: back }], back,
  });
}

// ---------- onderbrekingen ----------
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { persist(); pauseAudio(true); if (world && !menuOpen()) pauseMenu(); }
  else pauseAudio(false);
});
addEventListener('pagehide', () => persist());
onDevice((d) => { if (d === 'lost' && world && !menuOpen()) pauseMenu(); else if (dialog) showLine(); });
for (const e of ['pointerdown', 'keydown']) addEventListener(e, unlockAudio);

// ---------- hoofdlus ----------
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0); last = now;
  pollInput();
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').hidden = true;
  if (menuOpen()) { updateMenu(); clearPressed(); }
  else if (world) {
    if (consume('pause')) pauseMenu();
    else if (dialog) {
      const a = consume('confirm'), b = consume('use');
      if (a || b) advance();
      consume('jump'); world.t += dt;
    } else world.update(dt, viewW);
  }
  const view = world || demo;
  if (!world) { demoT += dt; demo.t = demoT; demo.cam = 1900 + Math.sin(demoT * 0.08) * 1500; demo.player.x = -200; }
  render(ctx, view, viewW, settings);
  refreshHud();
  clearPressed(); // een knopdruk geldt maar voor één beeld
  requestAnimationFrame(frame);
}

resize(); setupTouch(); mainMenu(); requestAnimationFrame(frame);
window.__ww = { get world() { return world; }, get dialog() { return dialog; }, store }; // voor de automatische tests

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('[sw]', e));
