// Speelt de Speelgoedvallei uit in een echte browser. Gebruik: node tests/vallei.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const { chromium } = createRequire(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const server = http.createServer(async (q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); try { const d = await readFile(f); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = []; let failed = 0; const check = (ok, what) => { console.log(ok ? 'OK  ' : 'FOUT', what); if (!ok) failed++; };
const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
await ctx.addInitScript(() => { if (!localStorage.getItem('ww.settings')) localStorage.setItem('ww.settings', JSON.stringify({ lowQuality: true })); if (!localStorage.getItem('ww.slot.0')) localStorage.setItem('ww.slot.0', JSON.stringify({ version: 3, animal: 'rabbit', checkpoint: 5, restored: true, cloud: true, wings: true, bridge: true, mirrors: true, mill: true, sparks: [1, 2] })); });
const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/GL Driver/.test(m.text()) && errors.push(m.text()));
const url = `http://localhost:${server.address().port}/`, wait = (ms) => p.waitForTimeout(ms), draw = (on) => p.evaluate((v) => { window.__ww.draw = v; }, on);
await p.goto(url); await p.waitForFunction(() => window.__ww?.ready); await wait(800); await draw(false);
const st = () => p.evaluate(() => { const w = window.__ww.world; return w && { area: w.area, x: w.player.x, y: w.player.y, ground: w.player.ground, vy: w.player.vy, glide: w.s.glide, hat: w.s.hat, ...w.s.vallei, dialog: !!window.__ww.dialog, carry: w.carry, forest: w.s.sparks.length, bloom: w.bloom }; });
const key = async (k) => { await p.keyboard.press(k); await wait(90); };
const closeDialog = async () => { for (let i = 0; i < 60 && (await st())?.dialog; i++) { await key('Enter'); await wait(120); } };
async function walk(to, tol = 8) { let s = await st(); const dir = to > s.x ? 'ArrowRight' : 'ArrowLeft', sg = to > s.x ? 1 : -1; if (Math.abs(to - s.x) < tol) return; await p.keyboard.down(dir); for (let i = 0; i < 700; i++) { s = await st(); if ((to - s.x) * sg <= tol || s.dialog) break; await wait(16); } await p.keyboard.up(dir); await wait(200); }
const put = (x, y = 430) => p.evaluate(([x, y]) => { const q = window.__ww.world.player; Object.assign(q, { x, y, vx: 0, vy: 0, on: null, ground: y === 430 }); }, [x, y]);
let s;
await key('Enter'); await wait(200); s = await st(); check(s.area === 'bos' && s.forest === 2, 'oud opgeslagen spel opent in het bos');
await put(7800); await wait(250); await key('KeyE'); await p.waitForFunction(() => window.__ww.world?.area === 'vallei', null, { timeout: 40000 }); await wait(500); await draw(false);
s = await st(); check(s.area === 'vallei' && s.x === 220, 'met de trein naar de Speelgoedvallei');
await walk(330); await key('KeyE'); s = await st(); check(s.dialog && s.lapje, 'praten met Beer Lapje'); await closeDialog();
// blokken
await walk(478); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 8; i++) { await p.keyboard.down('Space'); await wait(260); await p.keyboard.up('Space'); await wait(330); if ((await st()).x > 780) break; } await p.keyboard.up('ArrowRight'); await wait(400);
s = await st(); check(s.x > 760, `over de blokkenpiramide (x=${Math.round(s.x)})`);
// opwindkever: erop springen
if (s.x < 800) await walk(790);
await p.evaluate(() => { const w = window.__ww.world, k = w.kevers[0]; Object.assign(w.player, { x: k.x, y: 300, vx: 0, vy: 10, ground: false, on: null }); }); await wait(600);
s = await st(); check(s.kevers.includes(0), 'opwindkever wordt een vriend');
await p.evaluate(() => { const w = window.__ww.world, k = w.kevers[0]; Object.assign(w.player, { x: k.x, y: 330, vx: 0, vy: 10, ground: false, on: null }); }); let hi = 999; for (let i = 0; i < 24; i++) { await wait(40); hi = Math.min(hi, (await st()).y); } check(hi < 230, `vriendelijke kever is een trampoline (hoogte ${Math.round(430 - hi)})`);
// wagentjes boven de knikkerzee
await put(1150); await wait(300);
const wg = () => p.evaluate(() => window.__ww.world.wagons.map((w) => ({ x: w.x, dx: w.dx })));
for (let i = 0; i < 400; i++) { const w = await wg(); if (w[0].x < 1208 && w[0].dx === 0) break; await wait(40); }
await walk(1265); s = await st(); check(s.y === 424, `op het eerste wagentje (y=${s.y})`);
for (let i = 0; i < 400; i++) { const w = await wg(); if (w[0].x > 1403) break; await wait(40); } s = await st(); check(s.y === 424 && s.x > 1430, `het wagentje neemt je mee (x=${Math.round(s.x)})`);
await walk(1640); s = await st(); check(s.y === 424, 'overstappen op het tweede wagentje');
for (let i = 0; i < 400; i++) { const w = await wg(); if (w[1].x > 1783) break; await wait(40); }
await walk(2000); s = await st(); check(s.x > 1960 && s.y === 430, 'aan de overkant');
// vallen kost niets
await put(1700, 470); await wait(500); s = await st(); check(s.y === 430 && s.x > 1900, `na een val meteen terug op de kant (x=${Math.round(s.x)})`);
// tandwielen
await walk(2230); await key('KeyE'); s = await st(); check(s.carry === 1, 'klein tandwiel gepakt'); await walk(2600); await key('KeyE'); s = await st(); check(s.carry === 1 && !s.gears[1], 'klein tandwiel past niet op de grote as');
await walk(2470); await key('KeyE'); s = await st(); check(s.gears[0] === 1 && s.carry === null, 'klein tandwiel past');
await walk(2130); await key('KeyE'); await walk(2600); await key('KeyE'); await walk(2330); await key('KeyE'); await walk(2725); await key('KeyE'); s = await st(); check(s.gate, `alle tandwielen draaien, de poort gaat open (${s.gears})`);
// zweven
await walk(3010); s = await st(); check(s.glide && s.dialog, 'zweefparasol gevonden met uitleg'); await closeDialog();
await walk(3282); await p.keyboard.down('ArrowRight'); await p.keyboard.down('Space'); let low = 0, top = 999; for (let i = 0; i < 260; i++) { await wait(30); s = await st(); low = Math.max(low, s.y); top = Math.min(top, s.y); if (s.x > 4190) break; } await p.keyboard.up('Space'); await p.keyboard.up('ArrowRight'); await wait(900);
s = await st(); check(s.x > 4160 && s.y === 430 && low < 470, `zwevend over de knikkerzee (x=${Math.round(s.x)}, hoogste punt ${Math.round(top)})`);
if (s.dialog) await closeDialog();
// geheim: met de warme lucht omhoog
await put(3480, 380); await p.keyboard.down('Space'); for (let i = 0; i < 200; i++) { await wait(30); if ((await st()).y < 5) break; } await p.keyboard.down('ArrowRight'); for (let i = 0; i < 120; i++) { await wait(30); s = await st(); if (s.x > 3725) break; } await p.keyboard.up('ArrowRight'); await p.keyboard.up('Space'); await wait(700); s = await st(); check(s.hat, `geheime plank met feestmuts (x=${Math.round(s.x)} y=${Math.round(s.y)})`);
// spoor
await put(4250); await wait(200); await walk(4330); await wait(200); await closeDialog(); await walk(4330); await key('KeyE'); await wait(4000); s = await st(); check(!s.tracks, 'verkeerd spoor: treintje komt gewoon terug'); await wait(2600);
await walk(4470); await key('KeyE'); await walk(4730); await key('KeyE'); await walk(4330); await key('KeyE'); await wait(4300); s = await st(); check(s.tracks && s.key, 'goede wissels: de gouden sleutel');
await p.reload(); await p.waitForFunction(() => window.__ww?.ready); await wait(900); await draw(false); await key('Enter'); await p.waitForFunction(() => window.__ww.world?.area === 'vallei', null, { timeout: 40000 }); await wait(400); await draw(false); s = await st(); check(s.key && s.gate && s.hat && s.area === 'vallei', `hervatten in de vallei (x=${Math.round(s.x)})`);
// Kapitein Blik
await put(5480); await wait(300); await walk(5640); await wait(200); s = await st(); check(s.dialog, 'Kapitein Blik stelt zich voor'); await closeDialog();
const bl = () => p.evaluate(() => { const b = window.__ww.world.blik; return { x: b.x, mode: b.mode, hits: b.hits, time: b.time, bumps: b.bumps, dir: b.dir }; }); const modes = new Set();
for (let i = 0; i < 900 && !(await st()).blik; i++) { const b = await bl(), me = await st(); modes.add(b.mode); if (b.mode === 'sleep' && (me.x < 5700 || me.x > 6200)) await walk(5850, 30); if (b.mode === 'dash' && Math.abs(b.x - me.x) < 190 && me.ground && (me.x - b.x) * b.dir > 0) { await p.keyboard.down('Space'); await wait(300); await p.keyboard.up('Space'); await p.keyboard.down('Space'); await wait(260); await p.keyboard.up('Space'); } if (b.mode === 'dizzy' && b.time > 0.4) { if (Math.abs(b.x - me.x) > 70) await walk(b.x - Math.sign(b.x - me.x) * 55); await key('KeyE'); } await wait(40); }
const be = await bl(); s = await st(); check(s.blik, `Kapitein Blik is ontspannen na ${be.hits}x, ${be.bumps} botsingen (${[...modes].join(', ')})`); await closeDialog();
check((await p.evaluate(async () => (await import('./js/audio.js')).audioState().playing)) !== undefined, 'muziek speelt in de vallei');
await walk(6440); await key('KeyE'); s = await st(); check(s.restored, 'de Grote Speeldoos draait weer'); await wait(5600); check(await p.locator('#menu').isVisible() && (await p.locator('#panel').innerText()).includes('speeldoos'), 'eindscherm van de vallei');
await key('Enter'); await wait(300); await put(120); await wait(100); await wait(250); await key('KeyE'); await p.waitForFunction(() => window.__ww.world?.area === 'bos', null, { timeout: 40000 }); s = await st(); check(s.area === 'bos' && s.restored && s.hat && s.forest >= 2, `terug naar het bos, alles bewaard (${s.forest} lichtjes)`);
check(errors.length === 0, `geen fouten in de console ${errors.join(' | ').slice(0, 400)}`);
await browser.close(); server.close(); console.log(failed ? `${failed} test(s) mislukt` : 'Alle tests geslaagd'); process.exit(failed ? 1 : 0);
