// Speelt het gebied uit in een echte browser. Gebruik: node tests/play.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer(async (q, r) => {
  const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;
const shots = process.env.SHOTS || '/tmp/ww-shots';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
const closeDialog = async () => { while ((await st(p)).dialog) await key('Enter'); };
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
let s = await st(p); check(s.y === 345, `op eerste paddenstoel (y=${s.y})`);
await hop('ArrowRight', 420); s = await st(p); check(s.y === 265, `op tweede paddenstoel (y=${s.y})`);
await hop('ArrowLeft', 430); s = await st(p); check(s.y === 185, `op tak (y=${s.y})`);
await hop('ArrowLeft', 560); await walk(750); s = await st(p); check(s.crownFound, `geheim gevonden (x=${Math.round(s.x)} y=${s.y})`);
await shot('4-geheim');
await walk(1400);
await walk(1780, [1488]);
await p.waitForTimeout(700); s = await st(p); check(s.x > 1690 && s.y === 430, `vijver over via de steen (x=${Math.round(s.x)} y=${Math.round(s.y)})`);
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
// zaadje
await walk(3300, [3270]);
await walk(3400); await walk(3440);
await hop('ArrowRight', 300); s = await st(p); check(s.y === 300, `eerste tak (y=${s.y})`);
await hop('ArrowLeft', 520); s = await st(p); check(s.seed, `lichtzaadje gepakt (x=${Math.round(s.x)} y=${s.y})`);
await walk(4050);
await key('KeyE'); check((await st(p)).restored, 'Hartboom hersteld');
await p.waitForTimeout(4800); await shot('6-hersteld');
await p.waitForTimeout(900); check(await p.locator('#menu').isVisible(), 'eindscherm verschijnt');
await shot('7-einde');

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
while ((await st(g)).dialog) await btn(0);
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
while ((await st(m)).dialog) { await m.locator('#dialog').tap(); await m.waitForTimeout(150); }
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

const tab = await open({ viewport: { width: 1024, height: 768 }, hasTouch: true });
await tab.getByText('Nieuw spel').tap(); await tab.getByText('Leeg').first().tap(); await tab.getByText('Vosje').tap();
await tab.locator('#dialog').tap(); await tab.waitForTimeout(300);
await tab.screenshot({ path: `${shots}/10-tablet.png` });

// ---- offline ----
const off = await open({ viewport: { width: 1280, height: 720 } });
await off.evaluate(() => navigator.serviceWorker.ready); await off.waitForTimeout(800);
await off.context().setOffline(true); await off.reload(); await off.waitForFunction(() => window.__ww?.ready); await off.waitForTimeout(800);
check(await off.getByText('Nieuw spel').isVisible(), 'werkt zonder internet');

check(errors.length === 0, `geen fouten in de console ${errors.join(' | ')}`);
await browser.close(); server.close();
console.log(failed ? `${failed} test(s) mislukt` : 'Alle tests geslaagd');
process.exit(failed ? 1 : 0);
