// Speelt het gebied uit in een echte browser. Gebruik: node tests/play.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const server = http.createServer(async (q, r) => {
  const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;
const shots = process.env.SHOTS || '/tmp/ww-shots';
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
let failed = 0;
const check = (ok, what) => { console.log(ok ? 'OK  ' : 'FOUT', what); if (!ok) failed++; };

async function open(opts) {
  const ctx = await browser.newContext(opts);
  if (!opts.mooi) await ctx.addInitScript(() => { if (!localStorage.getItem('ww.settings')) localStorage.setItem('ww.settings', JSON.stringify({ lowQuality: true })); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/GL Driver/.test(m.text()) && errors.push(m.text()));
  await page.goto(url); await page.waitForFunction(() => window.__ww?.ready); await page.waitForTimeout(1000);
  return page;
}
const st = (p) => p.evaluate(() => { const w = window.__ww.world; return w && { x: w.player.x, y: w.player.y, ground: w.player.ground, ...w.s, dialog: !!window.__ww.dialog }; });

// ---- toetsenbord: van begin tot einde ----
const p = await open({ viewport: { width: 640, height: 360 } });
await p.screenshot({ path: `${shots}/1-menu.png` });
const key = async (k) => { await p.keyboard.press(k); await p.waitForTimeout(90); };
// zonder videokaart is tekenen te traag voor getimede sprongen: alleen tekenen voor een schermafbeelding
const draw = (on) => p.evaluate((v) => { window.__ww.draw = v; }, on);
const shot = async (n) => { await draw(true); await p.waitForTimeout(500); await p.screenshot({ path: `${shots}/${n}.png` }); await draw(false); await p.waitForTimeout(100); };
await draw(false);
await key('Enter');                       // nieuw spel
await key('Enter');                       // vak 1
await shot('2-kies');
await key('ArrowRight'); await key('Enter'); // katje
check((await st(p))?.animal === 'cat', 'nieuw spel met katje, alleen met toetsenbord');
const closeDialog = async () => { for (let i = 0; i < 60 && (await st(p)).dialog; i++) { await key('Enter'); await p.waitForTimeout(120); } };
await closeDialog();

// lopen naar x; springt op de opgegeven punten
async function walk(to, jumps = []) {
  let s = await st(p);
  const dir = to > s.x ? 'ArrowRight' : 'ArrowLeft', sign = to > s.x ? 1 : -1;
  await p.keyboard.down(dir);
  const todo = [...jumps];
  for (let i = 0; i < 900; i++) {
    s = await st(p);
    if ((to - s.x) * sign <= 8) break;
    if (todo.length && (s.x - todo[0]) * sign >= 0 && s.ground) { todo.shift(); await p.keyboard.down('Space'); await p.waitForTimeout(350); await p.keyboard.up('Space'); }
    await p.waitForTimeout(16);
  }
  await p.keyboard.up(dir); await p.waitForTimeout(250);
}
// gericht springen: houd richting vast tot de landing
async function hop(dir, ms) {
  await p.keyboard.down('Space'); await p.waitForTimeout(60);
  if (dir) await p.keyboard.down(dir);
  await p.waitForTimeout(ms);
  if (dir) await p.keyboard.up(dir);
  await p.waitForTimeout(500); await p.keyboard.up('Space'); await p.waitForTimeout(200);
}
await walk(500); await key('KeyE'); check((await st(p)).dialog, 'praten met Oma Uil'); 
await shot('3-uil'); await closeDialog();
await walk(930, [690]);

// geheim: paddenstoelen omhoog
await walk(930); await hop('ArrowRight', 260);
let s = await st(p); check(s.y === 350, `op eerste paddenstoel (y=${s.y})`);
await hop('ArrowRight', 420); s = await st(p); check(s.y === 270, `op tweede paddenstoel (y=${s.y})`);
await hop('ArrowLeft', 430); s = await st(p); check(s.y === 190, `op tak (y=${s.y})`);
await hop('ArrowLeft', 560); await walk(750); s = await st(p); check(s.crownFound, `geheim gevonden (x=${Math.round(s.x)} y=${s.y})`);
await shot('4-geheim');
await walk(1300);
await walk(1800, [1385, 1610]);
await p.waitForTimeout(700); s = await st(p); check(s.x > 1760 && s.y === 430, `vijver over via de steen (x=${Math.round(s.x)} y=${Math.round(s.y)})`);
await walk(1850); await key('KeyE'); await closeDialog();
// puzzel: eerst fout, dan goed
const mush = { star: 2160, leaf: 2260, drop: 2360 };
await walk(mush.star); await key('KeyE');
check(!(await st(p)).bridge, 'foute paddenstoel bouwt geen brug');
for (const k of ['drop', 'star', 'leaf']) { await walk(mush[k]); await key('KeyE'); }
check((await st(p)).bridge, 'juiste volgorde laat de brug groeien');
await p.waitForTimeout(1600); await shot('5-brug');
await walk(2960);
s = await st(p); check(s.x > 2900 && s.y === 430, 'over de brug');
// opslaan en hervatten
await p.reload(); await p.waitForFunction(() => window.__ww?.ready); await p.waitForTimeout(500); await draw(false); await key('Enter');
s = await st(p); check(s.bridge && s.crownFound && s.animal === 'cat' && s.x >= 2900, `hervat na herladen (x=${Math.round(s.x)})`);
// vlindersprong
async function dbl(dir, ms) { await p.keyboard.down(dir); await p.keyboard.down('Space'); await p.waitForTimeout(330); await p.keyboard.up('Space'); await p.waitForTimeout(40); await p.keyboard.down('Space'); await p.waitForTimeout(ms); await p.keyboard.up(dir); await p.waitForTimeout(500); await p.keyboard.up('Space'); await p.waitForTimeout(300); }
await walk(3090); s = await st(p); check(!s.wings, 'nog geen vleugels voor de windbloem');
await p.keyboard.down('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(150);
s = await st(p); check(s.wings && s.dialog, 'windbloem geeft vleugels met uitleg'); await closeDialog();
await walk(3335); await hop('ArrowRight', 400); s = await st(p); check(s.y === 430 && s.x < 3360, `gewone sprong komt niet over de muur (x=${Math.round(s.x)})`);
await dbl('ArrowRight', 380); s = await st(p); check(s.y === 235, `dubbele sprong komt op de muur (y=${s.y})`);
await walk(3525); await p.waitForTimeout(400); await walk(3535); await dbl('ArrowRight', 900); s = await st(p); check(s.x > 3860 && s.y === 430, `over de brede vijver (x=${Math.round(s.x)})`);
// schaduwbolletje
const sh = () => p.evaluate(() => { const b = window.__ww.world.shade; return { x: b.x, mode: b.mode, tickles: b.tickles, friend: b.friend, bumps: window.__ww.world.bumps }; });
const before = (await st(p)).sparks.length; let modes = new Set();
await walk(4060);
for (let i = 0; i < 400 && !(await sh()).friend; i++) {
  const b = await sh(); modes.add(b.mode);
  if (b.mode === 'dizzy') { const me = await st(p); if (Math.abs(me.x - b.x) > 60) await walk(b.x - Math.sign(b.x - me.x) * 45); await key('KeyE'); }
  await p.waitForTimeout(60);
}
const bol = await sh(); s = await st(p);
check(['hop', 'warn', 'roll', 'dizzy'].every((m) => modes.has(m)), `bolletje doorloopt zijn patroon (${[...modes].join(', ')})`);
check(bol.friend && s.shadeFriend, `bolletje is een vriend na ${bol.tickles}x kietelen (${bol.bumps} botsingen)`);
check(s.sparks.length >= before, 'niets kwijtgeraakt door botsingen');
// erop springen telt ook
await p.evaluate(() => { const w = window.__ww.world; w.shade.friend = false; w.shade.tickles = 0; w.shade.laugh = 0; w.shade.mode = 'dizzy'; w.shade.time = 0; w.player.x = w.shade.x; w.player.y = 300; w.player.vx = 0; w.player.vy = 0; w.player.ground = false; });
// wachten op het resultaat, niet op de klok: een hapering van de testcomputer telt niet als fout
for (let i = 0; i < 40 && (await sh()).tickles < 1; i++) await p.waitForTimeout(60);
check((await sh()).tickles >= 1, 'op het bolletje springen kietelt ook');
await p.evaluate(() => { window.__ww.world.shade.friend = true; });
// lichtpuzzel
await walk(4560); await walk(5100); s = await st(p); check(s.x < 5030, `bloemenpoort houdt tegen (x=${Math.round(s.x)})`);
await walk(4680); await key('KeyE'); 
const onLedge = async (from, dir, want) => { for (let i = 0; i < 4 && (await st(p)).y !== 300; i++) { await walk(from); await hop(dir, 300); } await walk(want); return (await st(p)).y === 300; };
check(await onLedge(4580, 'ArrowRight', 4680), 'op de tak bij spiegel 2'); await key('KeyE');
await p.keyboard.down('ArrowRight'); await p.waitForTimeout(120); await hop('ArrowRight', 420); await p.keyboard.up('ArrowRight'); if ((await st(p)).y !== 300) await onLedge(4800, 'ArrowRight', 4905); await walk(4905); await key('KeyE');
s = await st(p); check(s.mirrors, 'licht bereikt de bloem en de poort gaat open'); await p.waitForTimeout(400);
await walk(4985); await p.waitForTimeout(500); await walk(5200); s = await st(p); check(s.x > 5150, 'door de poort');
// eikel, waterrad en lift
await walk(5440); await p.waitForTimeout(300); for (let i = 0; i < 5 && !(await st(p)).mill; i++) await walk((await st(p)).x + 50);
s = await st(p); check(s.mill, `eikel in de kuil, het rad draait (x=${Math.round(s.x)})`);
if (s.x < 5560) await walk(5620, [s.x]); await walk(5787); let top = 999;
for (let i = 0; i < 260 && top > 135; i++) { await p.waitForTimeout(60); top = Math.min(top, (await st(p)).y); }
check(top <= 135, `lift brengt je omhoog (y=${Math.round(top)})`);
await walk(6000); s = await st(p); check(s.y === 130, 'boven op de rots');
await walk(6330); await p.waitForTimeout(500); await walk(5990); s = await st(p); check(s.trail && s.trailOn, 'geheime grot met sterrenspoor');
// zaadje
await walk(6800, [6770]);
await walk(6900); await walk(6940);
await hop('ArrowRight', 300); s = await st(p); check(s.y === 300, `eerste tak (y=${s.y})`);
await hop('ArrowLeft', 520); s = await st(p); check(s.seed, `lichtzaadje gepakt (x=${Math.round(s.x)} y=${s.y})`);
// finale
await walk(7260); await p.waitForTimeout(200); check((await st(p)).dialog, 'de Mopperwolk stelt zich voor'); await closeDialog();
const cl = () => p.evaluate(() => { const c = window.__ww.world.cloud; return { x: c.x, mode: c.mode, hits: c.hits, time: c.time, aim: c.aim, bumps: c.bumps }; });
let cm = new Set(), kept = (await st(p)).sparks.length;
for (let i = 0; i < 700 && !(await st(p)).cloud; i++) {
  const c = await cl(), me = await st(p); cm.add(c.mode);
  if (c.mode === 'aim' && c.aim && c.time < 0.3) { const near = c.aim.reduce((a, b) => (Math.abs(b - me.x) < Math.abs(a - me.x) ? b : a)); if (Math.abs(near - me.x) < 60) await walk(near + (me.x > 7500 ? -62 : 62)); }
  if (c.mode === 'tired' && c.time > 0.8) { if (Math.abs(me.x - c.x) > 80) await walk(c.x + (me.x > c.x ? 60 : -60)); await key('KeyE'); }
  await p.waitForTimeout(50);
}
s = await st(p); const ce = await cl(); check(s.cloud, `Mopperwolk is blij na ${ce.hits}x, ${ce.bumps} botsingen (${[...cm].join(', ')})`); check(s.sparks.length >= kept && s.seed, 'niets kwijtgeraakt in de finale');
await closeDialog();
await walk(7550);
await key('KeyE'); check((await st(p)).restored, 'Hartboom hersteld');
await p.waitForTimeout(4800); await shot('6-hersteld');
await p.waitForTimeout(900); check(await p.locator('#menu').isVisible(), 'eindscherm verschijnt');
await shot('7-einde');

// hoge tak in het begingebied: alleen met vleugels
await key('Enter'); await p.waitForTimeout(200);
for (const wings of [false, true]) {
  await p.evaluate((w) => { const o = window.__ww.world; o.s.wings = w; Object.assign(o.player, { x: 1225, y: 270, vx: 0, vy: 0, ground: true, air2: false }); }, wings);
  await p.waitForTimeout(150); await dbl('ArrowRight', 330); s = await st(p);
  check(wings ? s.y === 72 : s.y !== 72, `hoge tak ${wings ? 'met' : 'zonder'} vleugels (x=${Math.round(s.x)} y=${s.y})`);
}
// dorpsverzoek: knuffel terugbrengen
await p.evaluate(() => { window.__ww.world.s.plush = 0; });
await p.evaluate(() => { const w = window.__ww.world; w.player.x = 2412; w.player.y = 430; w.player.vx = 0; w.player.on = null; }); await p.waitForTimeout(200); await key('KeyE'); check((await st(p)).dialog, 'Moe Muis vraagt hulp'); await closeDialog();
await p.evaluate(() => { const w = window.__ww.world; w.player.x = 1400; w.player.y = 72; w.player.on = null; }); await p.waitForTimeout(400); s = await st(p); check(s.plush === 1, `knuffel gevonden op de hoge tak (x=${Math.round(s.x)} y=${Math.round(s.y)} gesprek=${s.dialog} menu=${await p.locator('#menu').isVisible()})`);
await p.evaluate(() => { const w = window.__ww.world; w.player.x = 2412; w.player.y = 430; w.player.on = null; }); await p.waitForTimeout(200); await key('KeyE'); await closeDialog(); check((await st(p)).plush === 2, 'knuffel teruggebracht, lampjes aan');
// opgeslagen spellen van de vorige versie
const oud = await p.evaluate(async () => { const m = await import('./js/save.js'); const put = (o) => { localStorage.setItem('ww.slot.2', JSON.stringify({ version: 1, animal: 'fox', sparks: [0, 11], ...o })); return m.load(2); }; const a = put({ checkpoint: 5 }), b = put({ checkpoint: 2 }); m.erase(2); const c = m.load(2) || null; void c; return a.mirrors && a.mill && !b.mirrors && a.wings === true && b.wings === false && a.sparks.length === 2; });
check(oud, 'oude opgeslagen spellen worden goed omgezet');
// muziek: juiste thema per plek, herhaling klopt, alles geladen
const mus = await p.evaluate(async () => {
  const a = await import('./js/audio.js'), { LOOPS, FX } = await import('./js/audiodata.js'), w = window.__ww.world, seen = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  a.unlockAudio(); w.s.restored = false; w.s.cloud = true;
  for (const [n, x] of [['bos', 700], ['dorp', 2100], ['bos', 3000]]) { w.player.x = x; w.player.y = 430; w.player.on = null; for (let i = 0; i < 40 && a.audioState().playing !== n; i++) await wait(100); seen[n + x] = a.audioState().playing === n; }
  w.s.restored = true; for (let i = 0; i < 40 && a.audioState().playing !== 'blij'; i++) await wait(100); seen.blij = a.audioState().playing === 'blij';
  w.player.x = 2700; await wait(500); seen.water = a.audioState().level.water > 0.9; seen.fx = a.audioState().fx; seen.geheugen = a.audioState().loaded.filter((n) => ['bos', 'blij', 'dorp', 'wolk'].includes(n)).length <= 2;
  const ac = new OfflineAudioContext(1, 100, 44100); for (const n in LOOPS) { const b = await ac.decodeAudioData(await (await fetch(`audio/${n}.mp3`)).arrayBuffer()); if (b.duration < 0.5 + LOOPS[n] + 0.2) seen['kort ' + n] = false; }
  const fb = await ac.decodeAudioData(await (await fetch('audio/effecten.wav')).arrayBuffer()); seen.effecten = Object.values(FX).every(([s, l]) => s + l <= fb.duration + 0.01);
  return { ...seen, status: a.audioState().state };
});
check(Object.values(mus).every(Boolean) && mus.status === 'running', `muziek en natuur ${JSON.stringify(mus)}`);
// stemmen: hoorbaar, zacht genoeg en geen vervorming
const stem = await p.evaluate(async () => { const { babble } = await import('./js/audio.js'); const o = {}; for (const id of ['owl', 'hog', 'shade', 'mouse', 'cloud']) { const ac = new OfflineAudioContext(1, 44100 * 6, 44100), end = babble(ac, ac.destination, 'De brug is weg... De toverpaddenstoelen kunnen hem laten groeien.', id, 0.05), d = (await ac.startRendering()).getChannelData(0); let pk = 0, e = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); e += v * v; } o[id] = { sec: +end.toFixed(1), piek: +pk.toFixed(2), rms: +Math.sqrt(e / (end * 44100)).toFixed(3) }; } return o; });
check(Object.values(stem).every((v) => v.piek < 1 && v.piek > 0.1 && v.rms > 0.03), `stemmen ${JSON.stringify(stem)}`);
const stepOk = await p.evaluate(async () => {
  const { footAt } = await import('./js/characters.js');
  for (let q = 0.1; q < 6.2; q += 0.1) { const [x0, y] = footAt(q, 1), [x1] = footAt(q + 0.01, 1); if (y < -0.5 && x1 <= x0) return false; if (y === 0 && q > 3.2 && x1 >= x0) return false; }
  return true;
});
check(stepOk, 'pootjes: opgetild naar voren, op de grond naar achteren');

// ---- controller (nagebootst) ----
const g = await (async () => {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript(() => {
    localStorage.setItem('ww.settings', JSON.stringify({ lowQuality: true }));
    window.__pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [window.__pad];
  });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url); await page.waitForFunction(() => window.__ww?.ready); await page.waitForTimeout(1000); return page;
})();
const btn = async (i) => { await g.evaluate((i) => { window.__pad.buttons[i] = { pressed: true }; }, i); await g.waitForTimeout(100); await g.evaluate((i) => { window.__pad.buttons[i] = { pressed: false }; }, i); await g.waitForTimeout(100); };
await btn(0); await btn(0); await btn(0);
check(!!(await st(g)), 'controller: nieuw spel starten');
for (let i = 0; i < 40 && (await st(g)).dialog; i++) { await btn(0); await g.waitForTimeout(100); }
const x0 = (await st(g)).x;
await g.evaluate(() => { window.__pad.axes[0] = 1; }); await g.waitForTimeout(500); await g.evaluate(() => { window.__pad.axes[0] = 0; });
check((await st(g)).x > x0 + 60, 'controller: lopen');
await g.evaluate(() => { window.__pad.buttons[0] = { pressed: true }; }); await g.waitForTimeout(200);
check((await st(g)).y < 400, 'controller: springen');
await g.evaluate(() => { window.__pad.buttons[0] = { pressed: false }; }); await g.waitForTimeout(700);
await btn(9); check(await g.locator('#menu').isVisible(), 'controller: pauze');
await btn(1); check(!(await g.locator('#menu').isVisible()), 'controller: terug');

// ---- touch op een kleine telefoon ----
const m = await open({ viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await m.screenshot({ path: `${shots}/8-telefoon-menu.png` });
await m.getByText('Nieuw spel').tap(); await m.getByText('Leeg').first().tap(); await m.getByText('Konijntje').tap();
await m.waitForTimeout(200);
for (let i = 0; i < 40 && (await st(m)).dialog; i++) { await m.locator('#line').tap(); await m.waitForTimeout(200); }
await m.waitForTimeout(200);
check(await m.locator('#btnJump').isVisible(), 'touch: knoppen zichtbaar');
const box = await m.locator('#stickBase').boundingBox();
const cdp = await m.context().newCDPSession(m);
const t0 = (await st(m)).x;
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width * 0.95, y: box.y + box.height / 2 }] });
await m.waitForTimeout(600); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
check((await st(m)).x > t0 + 80, 'touch: lopen met de stick');
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await m.locator('#btnJump').boundingBox().then((b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 }))] });
await m.waitForTimeout(200); check((await st(m)).y < 400, 'touch: springen');
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await m.waitForTimeout(600); await m.screenshot({ path: `${shots}/9-telefoon-spel.png` });

// gesprek openen met de doe-ballon: de eerste zin moet blijven staan
await m.evaluate(() => { const w = window.__ww.world; w.player.x = 500; w.player.y = 430; w.player.vx = 0; w.s.talkedOwl = false; }); await m.waitForTimeout(200);
const ub = await m.locator('#act').boundingBox(), up = { x: ub.x + ub.width / 2, y: ub.y + ub.height / 2 };
const line0 = 'Ah, je bent wakker'; await m.touchscreen.tap(up.x, up.y); await m.waitForTimeout(350);
check((await m.locator('#line').textContent()).startsWith(line0), 'touch: eerste zin blijft staan na de doe-ballon');
await m.touchscreen.tap(up.x, up.y); await m.waitForTimeout(100); check((await m.locator('#line').textContent()).startsWith(line0), 'touch: ongeduldig tikken slaat de eerste zin niet over');
await m.waitForTimeout(900); await m.locator('#line').tap(); await m.waitForTimeout(150); check(!(await m.locator('#line').textContent()).startsWith(line0), 'touch: daarna gaat tikken gewoon verder');

const tab = await open({ viewport: { width: 1024, height: 768 }, hasTouch: true });
await tab.getByText('Nieuw spel').tap(); await tab.getByText('Leeg').first().tap(); await tab.getByText('Vosje').tap();
await tab.waitForTimeout(1000); await tab.locator('#line').tap(); await tab.waitForTimeout(300);
await tab.screenshot({ path: `${shots}/10-tablet.png` });

// ---- offline ----
const off = await open({ viewport: { width: 1280, height: 720 } });
await off.evaluate(() => navigator.serviceWorker.ready); await off.waitForTimeout(2500);
await off.context().setOffline(true); await off.reload(); await off.waitForFunction(() => window.__ww?.ready); await off.waitForTimeout(800);
check(await off.getByText('Nieuw spel').isVisible(), 'werkt zonder internet');
check(await off.evaluate(async () => (await fetch('audio/dorp.mp3')).ok && (await fetch('audio/effecten.wav')).ok), 'muziek werkt zonder internet');

check(errors.length === 0, `geen fouten in de console ${errors.join(' | ')}`);
await browser.close(); server.close();
console.log(failed ? `${failed} test(s) mislukt` : 'Alle tests geslaagd');
process.exit(failed ? 1 : 0);
