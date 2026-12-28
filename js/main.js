import * as store from './save.js';
import { input, pollInput, consume, clearPressed, onDevice, setupTouch } from './input.js';
import { initAudio, unlockAudio, applyVolume, pauseAudio, setTheme, setNature, duck, speak, hush, sfx } from './audio.js';
import { createWorld } from './world.js';
import { createValley } from './vallei.js';
import { createZee } from './zee.js';
import { createBerg } from './berg.js';
import { createWolk } from './wolk.js';
import { render, initRender, switchArea, artArea, setSize, stats, VIEW_H, toScreen } from './render.js';
import { showMenu, closeMenu, menuOpen, updateMenu, animalCard } from './ui.js';
import { ANIMALS, drawNpc } from './characters.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const settings = store.loadSettings();
let dialogLift = 0, world = null, slot = 0, viewW = 960, scale = 1, dialog = null, toastTimer = 0, last = 0, demoT = 0;
initAudio(settings);

// een wereld op de achtergrond van het hoofdmenu
const QUIET = { save() {}, talk() {}, toast() {}, restored() {}, travel() {} };
const full = () => { const d = store.newSave('fox'); return { ...d, restored: true, bridge: true, cloud: true, mirrors: true, mill: true, wings: true, glide: true, vallei: { ...d.vallei, restored: true, gate: true, gears: [1, 1, 1], tracks: true, blik: true }, licht: true, zee: { ...d.zee, restored: true, gate: true, wheels: [1, 1], lamps: [1, 1, 1], inkt: true, pearl: true, babies: [0, 1, 2, 3, 4] }, klim: true, berg: { ...d.berg, restored: true, deur1: true, deur2: true, yeti: true, ster: true, gondel: true, kuikens: [0, 1, 2] }, wolk: { ...d.wolk, restored: true, regen: true, zon: true, sterren: [1, 1, 1, 1, 1], gezien: true, kleuren: [1, 1, 1, 1], nevel: true } }; };
const build = (data, hooks) => ({ vallei: createValley, zee: createZee, berg: createBerg, wolk: createWolk }[data.area] || createWorld)(data, hooks);
const demos = {};
const demoWorld = () => (demos[artArea()] ||= (() => { const d = build({ ...full(), area: artArea() }, QUIET); if (d.cloud) d.cloud.x = -900; return d; })()); // wolk niet achter de titel

const remeasure = () => { measured = false; };
let measured = false;
function resize() {
  const w = innerWidth, h = innerHeight;
  // minstens 800 breed tonen; op 4:3-tablets is er meer lucht te zien
  scale = Math.min(h / VIEW_H, w / 800);
  viewW = w / scale; remeasure();
  setSize(w, h, Math.min(window.devicePixelRatio || 1, settings.lowQuality ? 1 : 2));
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
let hudKey = '', fpsAt = 0;
function refreshHud() {
  if (settings.fps && performance.now() - fpsAt > 500) { fpsAt = performance.now(); const i = stats(); $('fps').textContent = `${i.fps} b/s · ${i.w}×${i.h}`; }
  const key = `${!!world}${menuOpen()}${!!dialog}${input.device}${settings.size}${settings.alpha}${settings.fps}${world?.prog.sparks.length}${world?.bag()}`;
  if (key === hudKey) return; hudKey = key; $('fps').hidden = !settings.fps;
  const playing = !!world && !menuOpen() && !dialog;
  $('hud').hidden = !playing;
  $('touch').hidden = !(playing && input.device === 'touch');
  $('touch').style.setProperty('--s', settings.size);
  $('touch').style.setProperty('--a', settings.alpha);
  if (world) { $('sparks').textContent = `${world.prog.sparks.length}/${world.level.sparks.length}`; const b = world.bag(); $('bag').hidden = !b; if (b) $('bag').textContent = b; }
}

// ---------- gesprekken ----------
function showLine() {
  dialog.shown = performance.now(); $('dialog').classList.add('wait'); setTimeout(() => $('dialog').classList.remove('wait'), dialog.i === 0 ? 900 : 350);
  const [text, pictos] = dialog.lines[dialog.i];
  $('line').textContent = text; $('pictos').textContent = pictos;
  $('next').textContent = input.device === 'pad' ? 'A' : input.device === 'keys' ? '⏎' : '▶';
  dialogLift = Math.max(0, $('dialog').offsetHeight / scale + 18 - 96);
  speak(text, dialog.id);
}
function talk(id, name, lines, then) {
  dialog = { id, lines, i: 0, then };
  $('who').textContent = name; $('dialog').hidden = false;
  const p = $('portrait').getContext('2d'); p.clearRect(0, 0, 120, 120);
  p.save(); p.scale(1.32, 1.32); drawNpc(p, id, id === 'hog' ? 50 : id === 'schild' ? 17 : id === 'mama' ? 50 : id === 'wol' ? 30 : 45, id === 'owl' ? 104 : id === 'lapje' || id === 'blik' ? 82 : ['schild', 'mama', 'inkt'].includes(id) ? 90 : id === 'nevel' ? 92 : id === 'wol' ? 88 : ['mo', 'pip', 'yeti'].includes(id) ? 100 : 72, 1, id === 'nevel' && world.count ? { n: world.count(), mode: world.s.wolk.nevel ? 'friend' : 'drift', dir: 1 } : undefined); p.restore();
  world.player.vx = 0; showLine();
}
// de tik of knop die het gesprek opende mag niet meteen doorklikken
const ready = () => dialog && performance.now() - dialog.shown > (dialog.i === 0 ? 900 : 350);
function advance() {
  if (!ready()) return;
  if (++dialog.i < dialog.lines.length) return showLine();
  const next = dialog.then; dialog = null; $('dialog').hidden = true; hush(); clearPressed(); next?.();
}
let tapAt = 0;
$('dialog').addEventListener('pointerdown', () => { tapAt = performance.now(); });
$('dialog').addEventListener('click', (e) => {
  if (!dialog || tapAt < dialog.shown) return; // vinger stond er al voor het venster verscheen
  if (e.target.id === 'portrait') return speak(dialog.lines[dialog.i][0], dialog.id); // tik op het gezicht: nog eens luisteren
  advance();
});

// ---------- spel starten en menu's ----------
let busy = false;
async function ensureArt(area) {
  if (artArea() === area) return;
  busy = true; const l = $('loading'); l.hidden = false; l.classList.remove('done'); $('bar').style.width = '0'; $('loadText').textContent = { vallei: '🧸 Op weg naar de Speelgoedvallei...', wolk: '🎈 Omhoog, naar het Wolkenrijk...', berg: '🐋 Op de rug van de walvis naar de Kristalbergen...', zee: '🫧 Blub blub, naar de Onderwaterwereld...', bos: '🌳 Op weg naar het Fluisterbos...' }[area];
  await new Promise((r) => setTimeout(r, 60)); await switchArea(area, (u) => { $('bar').style.width = `${u * 100}%`; });
  l.classList.add('done'); setTimeout(() => { if (!busy) l.hidden = true; }, 850); busy = false;
}
// met de trein naar een ander gebied
async function travel(area) {
  if (busy || !world) return; sfx('toet'); world.s.area = area; persist(); const data = world.s, i = slot; world = null; closeMenu();
  await ensureArt(area); start(i, data);
}
async function start(i, data, then) {
  slot = i; dialog = null; $('dialog').hidden = true; closeMenu();
  if (artArea() !== data.area) await ensureArt(data.area);
  world = build(data, {
    save: () => persist(), talk, toast, travel,
    restored: () => setTimeout(celebrate, 5200),
  });
  then?.();
  world.follow(viewW);
  persist(); clearPressed();
}
function celebrate() {
  if (!world?.bloom) return;
  const s = world.s, a = world.area, E = {
    bos: ['🌳 Het bos leeft weer!', 'Je hebt de Hartboom wakker gemaakt.', +s.crownFound + +s.trail, 2, 'vallei'],
    vallei: ['🎠 De speeldoos speelt weer!', 'Al het speelgoed danst. Dat heb jij gedaan!', +s.hat, 1, 'zee'],
    zee: ['🌊 De zee straalt weer!', 'De Maanparel geeft licht aan alle vissen.', +s.bril, 1, 'berg'],
    berg: ['🌌 Het noorderlicht danst weer!', 'De Noordster straalt boven alle bergen.', +s.oor, 1, 'wolk'],
    wolk: ['🌈 De hele wereld heeft weer kleur!', 'Van het bos tot in de wolken: jij hebt iedereen geholpen. Dank je wel, kleine held!', +s.cape, 1, null] }[a];
  showMenu({
    title: E[0], html: `<p>${E[1]}</p><p>✦ ${world.prog.sparks.length} van ${world.level.sparks.length} lichtjes · 🎁 ${E[2]} van ${E[3]} ${E[3] > 1 ? 'geheimen' : 'geheim'}</p>`,
    items: [...(E[4] ? [{ label: PLACES[E[4]], go: () => travel(E[4]) }] : []), { label: '▶ Verder ontdekken', go: resume }, { label: '🏠 Hoofdmenu', go: mainMenu }],
    back: resume, focus: E[4] ? 1 : 0,
  });
}
const PLACES = { bos: '🌳 Naar het Fluisterbos', vallei: '🧸 Naar de Speelgoedvallei', zee: '🌊 Naar de Onderwaterwereld', berg: '🏔️ Naar de Kristalbergen', wolk: '🌈 Naar het Wolkenrijk' };
const open = (s) => ['bos', ...(s.restored ? ['vallei'] : []), ...(s.vallei.restored ? ['zee'] : []), ...(s.zee.restored ? ['berg'] : []), ...(s.berg.restored ? ['wolk'] : [])];
function travelMenu() {
  showMenu({ title: '🗺️ Waarheen?', items: [...open(world.s).filter((x) => x !== world.area).map((x) => ({ label: PLACES[x], go: () => travel(x) })), { label: '↩ Terug', go: () => pauseMenu() }], back: () => pauseMenu() });
}
const resume = () => { closeMenu(); clearPressed(); };
const latestSlot = () => { const i = settings.last ?? 0; return store.load(i) ? i : [0, 1, 2].find((n) => store.load(n)); };

function mainMenu(focus = 0) {
  persist(); world = null; dialog = null; $('dialog').hidden = true; hush();
  const cont = latestSlot();
  const items = [];
  if (cont !== undefined) items.push({ label: '▶ Verder spelen', go: () => play(cont) });
  items.push(
    { label: '✨ Nieuw spel', go: () => slotMenu('new') },
    { label: '💾 Spel kiezen', go: () => slotMenu('load') },
    { label: '⚙️ Instellingen', go: () => settingsMenu(() => mainMenu()) },
    { label: '🎮 Bediening', go: () => controlsMenu(() => mainMenu()) },
  );
  showMenu({ title: '<span class="logo">Whiskers <i>&amp;</i> Wonders</span>', items, focus, home: true });
}
function play(i) { settings.last = i; store.saveSettings(settings); start(i, store.load(i)); }
function slotMenu(mode) {
  const items = [0, 1, 2].map((i) => {
    const d = store.load(i);
    const html = d ? `<canvas data-animal="${d.animal}" data-crown="${d.crownOn ? 1 : 0}" width="240" height="240"></canvas><span>${ANIMALS[d.animal].name} ${d.restored ? '🌳' : ''}${d.vallei.restored ? '🎠' : ''}${d.zee.restored ? '🌊' : ''}${d.berg.restored ? '🌌' : ''}${d.wolk.restored ? '🌈' : ''}<br>✦ ${d.sparks.length + d.vallei.sparks.length + d.zee.sparks.length + d.berg.sparks.length + d.wolk.sparks.length}</span>`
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
    store.erase(i); settings.last = i; store.saveSettings(settings); start(i, store.newSave(k), () => talk('owl', 'Oma Uil', [['Word wakker, kleintje! Kom eens bij mij.', '➡️ 💬']]));
  } }));
  items.push({ label: '↩ Terug', go: () => slotMenu('new') });
  showMenu({ title: 'Wie wil je zijn?', items, row: true, back: () => slotMenu('new') });
}
function pauseMenu(focus = 0) {
  persist(); hush();
  const items = [
    { label: '▶ Verder spelen', go: resume },
    { label: '💾 Opslaan', go: () => { persist(true); } },
    { label: '⚙️ Instellingen', go: () => settingsMenu(() => pauseMenu(2)) },
    { label: '🎮 Bediening', go: () => controlsMenu(() => pauseMenu()) },
  ];
  if (world.s.crownFound) items.push({ label: world.s.crownOn ? '🌸 Krans afzetten' : '🌸 Krans opzetten', go: () => { world.s.crownOn = !world.s.crownOn; persist(); pauseMenu(4); } });
  if (world.s.trail) items.push({ label: world.s.trailOn ? '✨ Sterrenspoor uit' : '✨ Sterrenspoor aan', go: () => { world.s.trailOn = !world.s.trailOn; persist(); pauseMenu(world.s.crownFound ? 5 : 4); } });
  if (world.s.hat) items.push({ label: world.s.hatOn ? '🥳 Feestmuts afzetten' : '🥳 Feestmuts opzetten', go: () => { world.s.hatOn = !world.s.hatOn; persist(); pauseMenu(items.findIndex((x) => x.label.includes('🥳'))); } });
  if (world.s.bril) items.push({ label: world.s.brilOn ? '🤿 Duikbril afzetten' : '🤿 Duikbril opzetten', go: () => { world.s.brilOn = !world.s.brilOn; persist(); pauseMenu(items.findIndex((x) => x.label.includes('🤿'))); } });
  if (world.s.oor) items.push({ label: world.s.oorOn ? '🎧 Oorwarmers afzetten' : '🎧 Oorwarmers opzetten', go: () => { world.s.oorOn = !world.s.oorOn; persist(); pauseMenu(items.findIndex((x) => x.label.includes('🎧'))); } });
  if (world.s.cape) items.push({ label: world.s.capeOn ? '🌈 Regenboogcape af' : '🌈 Regenboogcape om', go: () => { world.s.capeOn = !world.s.capeOn; persist(); pauseMenu(items.findIndex((x) => x.label.includes('🌈'))); } });
  if (world.s.restored) items.push({ label: '🗺️ Reizen', go: travelMenu });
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
    { label: `🗣 Stemmen: ${{ fantasie: 'fantasietaal', toestel: 'voorlezen (toestel)', uit: 'uit' }[settings.stem]}`, go: () => { change('stem', ['fantasie', 'toestel', 'uit'], 2)(); speak('Hallo, lief vosje!'); } },
    { label: `👆 Knoppen: ${{ 0.8: 'klein', 1: 'gewoon', 1.25: 'groot' }[settings.size]}`, go: change('size', [0.8, 1, 1.25], 3) },
    { label: `👻 Knoppen zichtbaar: ${{ 0.4: 'weinig', 0.75: 'gewoon', 1: 'veel' }[settings.alpha]}`, go: change('alpha', [0.4, 0.75, 1], 4) },
    { label: `🐢 Zuinige beelden: ${settings.lowQuality ? 'aan' : 'uit'}`, go: change('lowQuality', [false, true], 5) },
  ];
  items.push({ label: `📊 Snelheid tonen: ${settings.fps ? 'aan' : 'uit'}`, go: change('fps', [false, true], 6) });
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
      <tr><td>Vlindersprong</td><td>⤒ ⤒</td><td>A A</td><td>2× spatie</td></tr>
      <tr><td>Zweven</td><td>⤒ vasthouden</td><td>A vasthouden</td><td>spatie vasthouden</td></tr>
      <tr><td>Zwemmen</td><td>stick alle kanten op</td><td>stick alle kanten op</td><td>pijltjes</td></tr>
      <tr><td>Klimmen</td><td>duw tegen de muur</td><td>duw tegen de muur</td><td>pijltje naar de muur</td></tr>
      <tr><td>Doe iets</td><td>tik op de ballon 👆</td><td>X / □</td><td>E of Enter</td></tr>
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
// Vaste rekenstap van 1/120 s, met een vloeiende tussenstand voor het beeld:
// voelt op elk scherm (60, 90, 120 Hz) hetzelfde.
const STEP = 1 / 120, before = { x: 0, y: 0, cam: 0, camY: 0 }; let acc = 0, menuTick = 0, soundT = 1;
function simulate(dt) {
  acc = Math.min(0.1, acc + dt); let steps = 0;
  while (acc >= STEP) {
    const p = world.player; before.x = p.x; before.y = p.y; before.cam = world.cam; before.camY = world.camY;
    if (dialog) world.idle(STEP, viewW, dialogLift); else world.update(STEP, viewW);
    acc -= STEP; steps++; if (menuOpen() || !world) break;
  }
  return steps;
}
function drawWorld() {
  const p = world.player, k = 1 - acc / STEP, jump = Math.abs(p.x - before.x) + Math.abs(p.y - before.y) > 30;
  if (jump) return render(world, viewW, settings);
  const now = [p.x, p.y, world.cam, world.camY];
  p.x -= (p.x - before.x) * k; p.y -= (p.y - before.y) * k; world.cam -= (world.cam - before.cam) * k; world.camY -= (world.camY - before.camY) * k;
  render(world, viewW, settings);
  [p.x, p.y, world.cam, world.camY] = now;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  pollInput();
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').hidden = true;
  let used = true;
  if (menuOpen()) { updateMenu(); acc = 0; }
  else if (world) {
    if (consume('pause')) pauseMenu();
    else {
      if (dialog) { const a = consume('confirm'), b = consume('use'); if (a || b) advance(); consume('jump'); }
      if (world) used = simulate(dt) > 0;
    }
  }
  if (used) clearPressed(); // een knopdruk geldt voor precies één rekenstap-ronde
  if ((soundT += dt) > 0.25) { // vier keer per seconde is genoeg
    soundT = 0; const m = world?.sound(); setTheme(m ? m.theme : { vallei: 'feest', zee: 'zeefeest', berg: 'bergfeest', wolk: 'finale' }[artArea()] || 'blij'); setNature(m ? { wind: m.wind, vogels: m.vogels, water: m.water } : { wind: 0.4, vogels: 0.7, water: 0 });
    duck(!!dialog || (!!world && menuOpen()));
  }
  refreshHud(); placeAct();
  if (menuOpen() && (menuTick = (menuTick + dt * 30) % 1000) && Math.floor(menuTick) === Math.floor(menuTick - dt * 30)) { if (!world) demoT += dt; return; } // menu's: 30 beelden per seconde spaart batterij
  if (world) return drawWorld();
  if (busy) return;
  const demo = demoWorld(); demoT += dt; demo.t = demoT; demo.cam = demo.level.width - viewW - 150 + Math.sin(demoT * 0.12) * 140; demo.camY = demo.level.demoY || 0; demo.player.x = -400;
  render(demo, viewW, settings);
}
// --- de doe-ballon: een grote knop bij het ding waar je iets mee kunt ---
const act = $('act'); let actGlyph = '', actOn = false, actKey = '', actP = 0, actS = '', stickR, jumpR;
function placeAct() {
  const g = !dialog && !menuOpen() && world?.target; if (!g) { if (actOn) { actOn = false; act.classList.remove('on', 'down'); } return; }
  if (!measured || actS !== settings.size + input.device) { measured = true; actS = settings.size + input.device; actP = Math.round(Math.max(80, Math.min(124, innerHeight * 0.22)) * settings.size); act.style.setProperty('--p', `${actP}px`); stickR = $('stickBase').getBoundingClientRect(); jumpR = $('btnJump').getBoundingClientRect(); }
  if (g.glyph !== actGlyph) $('actIcon').textContent = actGlyph = g.glyph;
  const k = input.device === 'touch' ? '👆' : input.device === 'pad' ? (input.square ? '□' : 'X') : 'E'; if (k !== actKey) { $('actKey').textContent = actKey = k; $('actKey').className = k === '👆' ? 'tap' : ''; }
  const h = actP / 2 + 10; let [x, y] = toScreen(world, viewW, g.x, g.y - 100); y -= h;
  x = Math.max(h, Math.min(innerWidth - h, x)); y = Math.max(x > innerWidth - 90 - h || x < 130 + h ? h + 66 : h, y);
  if (input.device === 'touch') for (const r of [stickR, jumpR]) if (r.width && x + h > r.left && x - h < r.right && y + h > r.top) y = r.top - h; // nooit onder een duim
  act.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (!actOn) { actOn = true; act.classList.add('on'); }
}
async function boot() {
  resize(); setupTouch();
  try { await initRender(canvas, (u) => { $('bar').style.width = `${u * 100}%`; }); }
  catch (e) { console.warn('[beeld]', e); $('loadText').textContent = 'Dit toestel kan de beelden niet tonen. Werk de browser bij of probeer een ander toestel.'; return; }
  $('loading').classList.add('done'); setTimeout(() => { $('loading').hidden = true; }, 900);
  resize(); mainMenu(); requestAnimationFrame(frame); window.__ww.ready = true;
}
// hulpmiddelen voor de automatische tests; 'view' zet een stilstaand beeld klaar
window.__ww = { ready: false, get world() { return world; }, get dialog() { return dialog; }, store,
  travel, ensureArt,
  view(v, animal) {
    closeMenu(); dialog = null; $('dialog').hidden = true;
    const nv = store.newSave(animal), w = build({ ...nv, area: artArea(), bridge: !!v.bridge, seed: !!v.seed, restored: !!v.restored, wings: !!v.wings, shadeFriend: !!v.friend, ...v.save, vallei: { ...nv.vallei, ...v.vallei }, zee: { ...nv.zee, ...v.zee }, berg: { ...nv.berg, ...v.berg }, wolk: { ...nv.wolk, ...v.wolk } }, QUIET); if (v.also) Object.assign(w, v.also);
    Object.assign(w.player, { x: v.x, y: v.y || 430 }); w.bridgeGrow = v.bridgeGrow ?? w.bridgeGrow; w.t = 2; if (v.y) w.cover = 0; w.follow(viewW); if (w.swim) w.dark = v.dark || 0; if (v.set) { Object.assign(w.cloud, v.set); w.update = () => {}; } if (v.freeze) { w.cave = v.cave || 0; w.update = () => {}; } if (v.mode) { w.shade.mode = v.mode; w.update = () => {}; } if (v.wing) { w.player.ground = false; w.player.vy = -200; w.player.wing = 0.3; w.update = () => {}; } if (v.bloom) { w.bloom = v.bloom; if (v.bloom < 1) w.update = () => {}; }
    world = w;
  } };

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('[sw]', e));
boot();
