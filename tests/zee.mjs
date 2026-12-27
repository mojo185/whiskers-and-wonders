// Speelt de Onderwaterwereld uit in een echte browser. Gebruik: node tests/zee.mjs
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
await ctx.addInitScript(() => { if (!localStorage.getItem('ww.settings')) localStorage.setItem('ww.settings', JSON.stringify({ lowQuality: true })); if (!localStorage.getItem('ww.slot.0')) localStorage.setItem('ww.slot.0', JSON.stringify({ version: 4, animal: 'cat', area: 'vallei', checkpoint: 5, restored: true, cloud: true, wings: true, glide: true, bridge: true, mirrors: true, mill: true, sparks: [1, 2], vallei: { checkpoint: 7, sparks: [3], gate: true, gears: [1, 1, 1], tracks: true, key: true, blik: true, restored: true, kevers: [] } })); });
const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/GL Driver/.test(m.text()) && errors.push(m.text()));
const url = `http://localhost:${server.address().port}/`, wait = (ms) => p.waitForTimeout(ms), draw = (on) => p.evaluate((v) => { window.__ww.draw = v; }, on);
await p.goto(url); await p.waitForFunction(() => window.__ww?.ready); await wait(800); await draw(false);
const st = () => p.evaluate(() => { const w = window.__ww.world; return w && { area: w.area, x: w.player.x, y: w.player.y, licht: w.s.licht, bril: w.s.bril, ...w.s.zee, dialog: !!window.__ww.dialog, chain: w.chain?.length, forest: w.s.sparks.length, valley: w.s.vallei.sparks.length, dark: w.dark }; });
const key = async (k) => { await p.keyboard.press(k); await wait(90); };
const closeDialog = async () => { for (let i = 0; i < 60 && (await st())?.dialog; i++) { await key('Enter'); await wait(120); } };
// zwem naar een punt; praat onderweg gewoon door
async function swim(x, y, tol = 26, tries = 420) {
  const down = new Set(), hold = async (k, on) => { if (on && !down.has(k)) { down.add(k); await p.keyboard.down(k); } else if (!on && down.has(k)) { down.delete(k); await p.keyboard.up(k); } };
  let s; for (let i = 0; i < tries; i++) { s = await st(); if (s.dialog) { for (const k of [...down]) await hold(k, false); await closeDialog(); continue; } const dx = x - s.x, dy = y - s.y; if (Math.abs(dx) < tol && Math.abs(dy) < tol) break; await hold('ArrowRight', dx > tol * 0.6); await hold('ArrowLeft', dx < -tol * 0.6); await hold('ArrowDown', dy > tol * 0.6); await hold('ArrowUp', dy < -tol * 0.6); await wait(24); }
  for (const k of [...down]) await hold(k, false); await wait(160); return st();
}
const ready = async (a) => { await p.waitForFunction((a) => window.__ww.world?.area === a, a, { timeout: 40000 }); await wait(500); await draw(false); };
let s;
await key('Enter'); await ready('vallei'); await p.evaluate(() => { Object.assign(window.__ww.world.player, { x: 6880, y: 430, vx: 0, on: null }); }); await wait(300); await key('KeyE'); await ready('zee');
s = await st(); check(s.area === 'zee' && s.babies.length === 0, 'met de duikboot naar de Onderwaterwereld, oud spel omgezet');
await p.keyboard.down('Space'); await wait(700); await p.keyboard.up('Space'); let u = await st(); check(u.y < s.y - 60, `springknop zwemt omhoog (${Math.round(s.y - u.y)})`); const y0 = u.y; await wait(900); u = await st(); check(Math.abs(u.y - y0) < 60, 'loslaten: je blijft rustig zweven');
await swim(440, 350); await key('KeyE'); s = await st(); check(s.dialog && s.schild, 'praten met Sil Schildpad'); await closeDialog();
// visjes
await swim(880, 300); await swim(1500, 300); await swim(1700, 300, 26, 90); s = await st(); check(s.x > 1490 && s.x < 1550, `zeewierpoort houdt tegen (x=${Math.round(s.x)})`);
await swim(1000, 300); await swim(1090, 180); await swim(1090, 420); await swim(1040, 590); s = await st(); check(s.chain === 2, `twee visjes volgen (${s.chain})`); await swim(1080, 420); await swim(1430, 420); await wait(1500); s = await st(); check(s.babies.length === 2, 'twee visjes thuis');
await swim(1000, 330); await swim(690, 330); await swim(690, 600); await swim(690, 420); await swim(600, 160); await swim(360, 330); await swim(110, 600); await swim(360, 420); await swim(700, 330); await swim(1080, 330); await swim(1430, 420); await wait(2200); await closeDialog(); s = await st(); check(s.gate && s.babies.length === 5, `alle vijf thuis, het zeewier gaat open (${s.babies.length})`);
// stroming
await wait(800); await swim(1720, 400); await swim(2050, 500); await swim(2110, 960); await p.keyboard.down('ArrowRight'); await wait(1500); await p.keyboard.up('ArrowRight'); await closeDialog(); s = await st(); check(s.x < 2330, `stroming duwt terug (x=${Math.round(s.x)})`);
// elk lichtje en elk doel is bereikbaar (vlakvulling over het hele gebied, alle poorten open)
const mis = await p.evaluate(async () => { const { ZEE: Z } = await import('./js/zee.js'), S = 10, W = Z.width / S, H = Z.depth / S, free = (x, y) => x > 24 && x < Z.width - 24 && y > 100 && y <= Z.depth && !Z.solids.some((s) => x + 17 > s.x && x - 17 < s.x + s.w && y > s.y && y - 46 < s.y + s.h); const seen = new Uint8Array(W * (H + 1)), q = [[33, 33]]; seen[33 * W + 33] = 1; while (q.length) { const [a, b] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + i, y = b + j, k = y * W + x; if (x < 0 || y < 0 || x >= W || y > H || seen[k] || !free(x * S, y * S)) continue; seen[k] = 1; q.push([x, y]); } } const near = (x, y) => { for (let b = 0; b <= H; b++) for (let a = 0; a < W; a++) if (seen[b * W + a] && Math.hypot(a * S - x, b * S - 24 - y) < 34) return true; return false; }; return [...Z.sparks, ...Z.babies, ...Z.lamps, ...Z.wheels.map((w) => [w.x, w.y])].filter(([x, y]) => !near(x, y)); });
check(mis.length === 0, `alle lichtjes en doelen bereikbaar ${JSON.stringify(mis)}`);
// geheim in het wrak
await swim(1980, 1000); await swim(1700, 1130, 30); await wait(300); s = await st(); check(s.bril, 'geheim: duikbril in het wrak');
await swim(1980, 1000); await swim(2060, 400); await swim(2110, 370); await key('KeyE'); s = await st(); check(s.wheels[0], 'eerste stroomwiel gedraaid'); await wait(1500);
await swim(2110, 960); await swim(2730, 960, 60); s = await st(); check(s.x > 2600, `met de stroom mee door de tunnel (x=${Math.round(s.x)})`);
await swim(2110, 960, 40, 260); s = await st(); check(s.x < 2170, `je kunt ook terug door de tunnel (x=${Math.round(s.x)})`); await swim(2730, 960, 60); await swim(2760, 600); await swim(2700, 420, 40); await wait(200); await closeDialog(); s = await st(); check(s.licht, 'lichtkwalletje gevonden');
await swim(2760, 1000); await swim(2570, 1140, 40); await key('KeyE'); s = await st(); check(s.wheels[1], 'tweede stroomwiel gedraaid'); await wait(1200);
await swim(2760, 1100); await swim(3040, 1000, 60, 60); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 120; i++) { await wait(40); s = await st(); if (s.x > 3260) break; } await p.keyboard.up('ArrowRight'); check(s.x > 3240 && s.y < 260, `de stroom tilt je over de muur (x=${Math.round(s.x)} y=${Math.round(s.y)})`);
// donkere grot
await swim(3480, 220); await wait(700); s = await st(); check(s.dark > 0.5, `het is donker in de grot (${s.dark?.toFixed(2)})`); await swim(3480, 960); await key('KeyE'); s = await st(); check(s.lamps[0], 'eerste lampplant wakker');
await swim(3760, 860); await swim(3840, 260); await key('KeyE'); await swim(3860, 340); await swim(4130, 330); await swim(4190, 960); await key('KeyE'); s = await st(); check(s.lamps.every(Boolean), `alle lampplanten wakker (${s.lamps})`); await wait(900);
await p.reload(); await p.waitForFunction(() => window.__ww?.ready); await wait(900); await draw(false); await key('Enter'); await ready('zee'); s = await st(); check(s.licht && s.lamps.every(Boolean) && s.wheels[1] && s.bril, `hervatten in de zee (x=${Math.round(s.x)} y=${Math.round(s.y)})`);
// Inktje
await p.evaluate(() => Object.assign(window.__ww.world.player, { x: 4400, y: 640, vx: 0, vy: 0 })); await swim(4520, 640, 26, 80); await closeDialog();
const ik = () => p.evaluate(() => { const k = window.__ww.world.inkt; return { x: k.x, y: k.y, mode: k.mode, hits: k.hits, time: k.time, bumps: k.bumps }; }), modes = new Set();
for (let i = 0; i < 500 && !(await st()).inkt; i++) { const k = await ik(); modes.add(k.mode); if (k.mode === 'sleep') await swim(4600, 640, 26, 60); if (k.mode === 'tired' && k.time > 0.5) { await swim(k.x - 90, k.y + 24, 40, 60); await key('KeyE'); } await wait(50); }
const ke = await ik(); s = await st(); check(s.inkt && s.pearl, `Inktje is een vriend na ${ke.hits}x, ${ke.bumps} botsingen (${[...modes].join(', ')})`); await closeDialog();
await swim(5380, 1090, 40); await key('KeyE'); s = await st(); check(s.restored, 'de Maanparel straalt weer'); await wait(5600); check(await p.locator('#menu').isVisible() && (await p.locator('#panel').innerText()).includes('zee'), 'eindscherm van de zee');
await key('Enter'); await wait(200); check((await p.evaluate(async () => (await import('./js/audio.js')).audioState().playing)) === 'zeefeest', 'feestmuziek in de zee');
// reismenu
await key('Escape'); await wait(200); await p.getByText('Reizen').click(); await wait(200); const pl = await p.locator('#panel').innerText(); check(pl.includes('Fluisterbos') && pl.includes('Speelgoedvallei'), 'reismenu toont de andere gebieden'); await p.getByText('Fluisterbos').click(); await ready('bos'); s = await st(); check(s.forest === 2 && s.valley >= 1 && s.restored, 'terug in het bos, alles bewaard');
check(errors.length === 0, `geen fouten in de console ${errors.join(' | ').slice(0, 400)}`);
await browser.close(); server.close(); console.log(failed ? `${failed} test(s) mislukt` : 'Alle tests geslaagd'); process.exit(failed ? 1 : 0);
