// Tikt op doe-ballonnen in alle gebieden, op telefoon- en tabletformaat. Gebruik: node tests/ballon.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const { chromium } = createRequire(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const server = http.createServer(async (q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); try { const d = await readFile(f); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = []; let failed = 0; const check = (ok, what) => { console.log(ok ? 'OK  ' : 'FOUT', what); if (!ok) failed++; };
const ctx = await browser.newContext({ viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => { if (!localStorage.getItem('ww.settings')) localStorage.setItem('ww.settings', JSON.stringify({ lowQuality: true })); if (!localStorage.getItem('ww.slot.0')) localStorage.setItem('ww.slot.0', JSON.stringify({ version: 7, animal: 'cat', area: 'bos', restored: false, cloud: true, wings: true, glide: true, licht: true, klim: true, sparks: [], vallei: { }, zee: { gate: true, babies: [0, 1, 2, 3, 4] }, berg: { }, wolk: { } })); });
const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/GL Driver/.test(m.text()) && errors.push(m.text()));
const url = `http://localhost:${server.address().port}/`, wait = (ms) => p.waitForTimeout(ms), draw = (on) => p.evaluate((v) => { window.__ww.draw = v; }, on);
await p.goto(url); await p.waitForFunction(() => window.__ww?.ready); await wait(800); await draw(false);

const go = (a) => p.evaluate((a) => window.__ww.travel(a), a), ready = async (a) => { await p.waitForFunction((a) => window.__ww.world?.area === a, a, { timeout: 40000 }); await wait(500); };
const close = async () => { for (let i = 0; i < 40 && await p.evaluate(() => !!window.__ww.dialog); i++) { await wait(380); await p.locator('#line').tap({ timeout: 800 }).catch(() => {}); } };
const box = (id) => p.evaluate((id) => { const r = document.querySelector(id).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, id), hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
const put = async (x, y) => { await p.evaluate(([x, y]) => Object.assign(window.__ww.world.player, { x, y, vx: 0, vy: 0, ground: true, climb: null }), [x, y]); await wait(700); };
async function tapAt(name, x, y, glyph, done, shot) {
  await close(); await put(x, y); await close(); await wait(250);
  const on = await p.evaluate(() => document.querySelector('#act').classList.contains('on')), icon = await p.locator('#actIcon').textContent(), b = await box('#act'), W = p.viewportSize(), s = await box('#stickBase'), j = await box('#btnJump');
  const inView = b.l >= 0 && b.t >= 0 && b.r <= W.width && b.b <= W.height, free = !hit(b, s) && !hit(b, j) && !hit(b, await box('#pauseBtn'));
  if (shot) await p.screenshot({ path: `${process.env.SHOTS || '/tmp'}/${shot}.png` });
  await p.touchscreen.tap((b.l + b.r) / 2, (b.t + b.b) / 2); await wait(300); const ok = await p.evaluate(done);
  check(on && icon === glyph && inView && free && ok, `${name}: ${icon} ${Math.round(b.r - b.l)} px${on ? '' : ' NIET ZICHTBAAR'}${inView ? '' : ' BUITEN BEELD'}${free ? '' : ' OVERLAPT'}${ok ? '' : ' DEED NIETS'}`);
}
const talking = () => !!window.__ww.dialog;
for (const [w, h] of [[740, 360], [1024, 768]]) {
  await p.setViewportSize({ width: w, height: h }); await p.goto(url); await p.waitForFunction(() => window.__ww?.ready); await p.evaluate(() => { const k = 'ww.slot.0', d = JSON.parse(localStorage.getItem(k)); d.zee = { ...d.zee, wheels: [0, 0] }; localStorage.setItem(k, JSON.stringify(d)); }); await wait(900); await p.getByText('Verder spelen').tap(); await ready('bos'); const T = `${w}x${h} `;
  await tapAt(T + 'Oma Uil', 500, 430, '💬', talking, `ballon-uil-${w}`);
  await close(); await put(700, 430); check(!(await p.evaluate(() => document.querySelector('#act').classList.contains('on'))), T + 'niets in de buurt: geen ballon');
  await go('vallei'); await ready('vallei'); await tapAt(T + 'trein bij de rand', 120, 430, '🚂', () => !window.__ww.world || window.__ww.world.area === 'bos'); await ready('bos'); await go('vallei'); await ready('vallei');
  const gear = await p.evaluate(async () => (await import('./js/vallei.js')).VALLEY.gears.pick[0][0]); await tapAt(T + 'tandwiel', gear, 430, '⚙️', () => window.__ww.world.carry !== null, `ballon-tandwiel-${w}`);
  await go('zee'); await ready('zee'); await tapAt(T + 'Sil', 440, 350, '💬', talking, `ballon-sil-${w}`); await tapAt(T + 'stroomwiel', 2110, 354, '🌀', () => window.__ww.world.s.zee.wheels[0] === 1 || window.__ww.world.s.zee.wheels[0] === true);
  await go('berg'); await ready('berg'); await tapAt(T + 'sneeuwbal', 540, 430, '⚪', () => window.__ww.world.ball); await tapAt(T + 'gooien', 520, 430, '🎯', () => !window.__ww.world.ball, `ballon-gooien-${w}`); await tapAt(T + 'kristal', 3050, -170, '🔄', () => window.__ww.world.kristal[0] !== 2, `ballon-kristal-${w}`);
  await go('wolk'); await ready('wolk'); await tapAt(T + 'Wolletje', 360, 430, '💬', talking); await tapAt(T + 'regenwolkje', 2320, 230, '🌧️', () => window.__ww.world.carry === 'regen', `ballon-regen-${w}`);
  await close(); await go('bos'); await ready('bos');
}
// lopen met de ene duim en tegelijk op de ballon tikken met de andere
await p.setViewportSize({ width: 740, height: 360 }); await put(430, 430); const cdp = await ctx.newCDPSession(p), s = await box('#stickBase'), T0 = { x: s.r - 6, y: (s.t + s.b) / 2, id: 1 };
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [T0] }); for (let i = 0; i < 100 && !(await p.evaluate(() => document.querySelector('#act').classList.contains('on'))); i++) await wait(10); const b = await box('#act'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [T0, { x: (b.l + b.r) / 2, y: (b.t + b.b) / 2, id: 2 }] }); await wait(250); check(await p.evaluate(talking), 'tikken met de ene duim terwijl de andere loopt'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await close();
await put(500, 430); await p.keyboard.press('ShiftLeft'); await p.keyboard.press('KeyP'); await wait(150); check(!(await p.evaluate(() => document.querySelector('#act').classList.contains('on'))), 'ballon weg tijdens de pauze'); await p.keyboard.press('Escape'); await wait(300); check((await p.locator('#actKey').textContent()) === 'E', 'toetsenbord: ballon toont E'); await p.locator('#act').click({ force: true }); await wait(200); check(await p.evaluate(talking), 'computer: klikken met de muis werkt ook');
check(errors.length === 0, `geen fouten in de console ${errors.join(' | ').slice(0, 300)}`);
await browser.close(); server.close(); console.log(failed ? `${failed} test(s) mislukt` : 'Alle tests geslaagd'); process.exit(failed ? 1 : 0);
