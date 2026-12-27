// Muziek en geluid. De bestanden komen uit tools/muziek.py; hier worden ze alleen gemengd.
import { LOOPS, FX } from './audiodata.js';
const PRE = 0.5; // aanloop in elk bestand, zodat de herhaling naadloos is
let ctx, musicGain, duckGain, sfxGain, natureGain, settings, fxBuffer = null, wanted = 'bos', playing = null, quiet = false;
const buffers = new Map(), loading = new Map(), nature = {}, level = { wind: 0, vogels: 0, water: 0 };

export function initAudio(s) { settings = s; }
export const audioState = () => ({ state: ctx?.state, playing: playing?.name, wanted, loaded: [...buffers.keys()], fx: !!fxBuffer, level: { ...level } });
export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC({ latencyHint: 'interactive' });
    const g = (to) => { const n = ctx.createGain(); n.connect(to); return n; };
    musicGain = g(ctx.destination); duckGain = g(musicGain); sfxGain = g(ctx.destination); natureGain = g(sfxGain);
    applyVolume();
    load('effecten', 'wav').then((b) => { fxBuffer = b; }).catch(warn);
    playMusic(); for (const n of ['wind', 'vogels', 'water']) startNature(n);
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume();
}
const warn = (e) => console.warn('[geluid]', e);
export function applyVolume() {
  if (!ctx) return;
  musicGain.gain.value = (settings.music / 10) ** 1.4 * 1.5;
  sfxGain.gain.value = (settings.sfx / 10) ** 1.4 * 1.1;
}
export function pauseAudio(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); if (p) window.speechSynthesis?.cancel(); }

function load(name, ext = 'mp3') {
  if (buffers.has(name)) return Promise.resolve(buffers.get(name));
  if (!loading.has(name)) loading.set(name, fetch(`audio/${name}.${ext}`).then((x) => { if (!x.ok) throw new Error(`${name}: ${x.status}`); return x.arrayBuffer(); }).then((d) => new Promise((ok, no) => ctx.decodeAudioData(d, ok, no))).then((b) => { buffers.set(name, b); return b; }).finally(() => loading.delete(name)));
  return loading.get(name);
}
function loop(name, buffer, out) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + LOOPS[name];
  g.gain.value = 0; s.connect(g).connect(out); s.start(0, PRE); return { name, s, g };
}
// vloeiend overgaan naar een ander thema; alleen het klinkende thema blijft in het geheugen
function playMusic() {
  if (!ctx || playing?.name === wanted) return;
  const name = wanted;
  load(name).then((b) => {
    if (name !== wanted || playing?.name === name) return;
    const old = playing, now = ctx.currentTime; playing = loop(name, b, duckGain); playing.g.gain.setTargetAtTime(1, now, old ? 0.6 : 1.1);
    if (old) { old.g.gain.cancelScheduledValues(now); old.g.gain.setTargetAtTime(0, now, 0.5); old.s.stop(now + 3); }
    for (const k of Object.keys(LOOPS)) if (k !== name && !nature[k]) buffers.delete(k);
  }).catch(warn);
}
export function setTheme(name) { if (name !== wanted) { wanted = name; playMusic(); } }
export function duck(on) { if (ctx && on !== quiet) { quiet = on; duckGain.gain.setTargetAtTime(on ? 0.45 : 1, ctx.currentTime, 0.25); } }
function startNature(name) { load(name).then((b) => { nature[name] = loop(name, b, natureGain); nature[name].g.gain.setTargetAtTime(level[name], ctx.currentTime, 0.8); }).catch(warn); }
export function setNature(v) {
  for (const k in v) { if (Math.abs(v[k] - level[k]) < 0.03 && (v[k] !== 0 || level[k] === 0)) continue; level[k] = v[k]; if (ctx && nature[k]) nature[k].g.gain.setTargetAtTime(v[k], ctx.currentTime, 0.35); }
}
export function sfx(name, freq, vol = 1) {
  if (!fxBuffer || ctx.state !== 'running' || !settings.sfx) return;
  const [at, len] = FX[name] || []; if (at === undefined) return;
  const s = ctx.createBufferSource(); s.buffer = fxBuffer; s.playbackRate.value = freq ? freq / 523.25 : name.startsWith('stap') || name === 'spark' ? 0.95 + Math.random() * 0.1 : 1;
  if (vol === 1) s.connect(sfxGain); else { const g = ctx.createGain(); g.gain.value = vol; s.connect(g).connect(sfxGain); }
  s.start(0, at, len);
}
// Fantasiestemmetjes: zachte lettergrepen op de klinkers van de zin, elk figuur een eigen klank.
const VOWEL = { a: [760, 1250], e: [520, 1750], i: [360, 2100], o: [460, 880], u: [380, 1250] };
export const VOICES = {
  owl:   { f: 262, speed: 0.15,  size: 1.0,  vib: 5,  tune: [0, 2, 4, 2, 5, 4, 2, 0], warm: 1500 },   // warme oma
  hog:   { f: 349, speed: 0.115, size: 1.16, vib: 3,  tune: [0, 4, 2, 5, 4, 7, 5, 2], warm: 2100 },   // vrolijk en vlug
  shade: { f: 494, speed: 0.095, size: 1.34, vib: 10, tune: [0, 5, 7, 4, 9, 7, 5, 4], warm: 2600 },   // giebelig
  mouse: { f: 415, speed: 0.11,  size: 1.24, vib: 6,  tune: [0, 2, 5, 4, 7, 5, 4, 2], warm: 2200 },   // lief piepstemmetje
  cloud: { f: 196, speed: 0.17,  size: 0.9,  vib: 7,  tune: [0, 3, 2, 5, 3, 2, 0, 2], warm: 1200 },   // brommerig maar zacht
  lapje: { f: 233, speed: 0.14, size: 1.02, vib: 5, tune: [0, 4, 2, 5, 4, 7, 4, 2], warm: 1600 },   // knuffelige beer
  popjes: { f: 392, speed: 0.105, size: 1.22, vib: 4, tune: [0, 4, 7, 4, 5, 9, 7, 4], warm: 2300 },   // drie stemmetjes
  blik: { f: 175, speed: 0.12, size: 0.95, vib: 1, tune: [0, 0, 7, 0, 5, 5, 7, 0], warm: 1800 },   // tiktak
  schild: { f: 208, speed: 0.17, size: 0.98, vib: 4, tune: [0, 2, 4, 2, 0, 5, 4, 0], warm: 1400 },   // rustige schildpad
  mama: { f: 330, speed: 0.13, size: 1.12, vib: 6, tune: [0, 4, 5, 7, 5, 4, 2, 0], warm: 2000 },
  wol: { f: 311, speed: 0.14, size: 1.1, vib: 12, tune: [0, 2, 4, 5, 4, 2, 5, 0], warm: 1800 },
  nevel: { f: 415, speed: 0.15, size: 1.26, vib: 8, tune: [0, 3, 5, 3, 7, 5, 3, 0], warm: 2000 },   // klein en verlegen
  mo: { f: 277, speed: 0.12, size: 1.08, vib: 4, tune: [0, 4, 2, 5, 7, 4, 2, 0], warm: 1700 },
  pip: { f: 370, speed: 0.13, size: 1.16, vib: 5, tune: [0, 2, 5, 4, 7, 5, 2, 0], warm: 2100 },
  yeti: { f: 185, speed: 0.15, size: 0.9, vib: 6, tune: [0, 5, 4, 7, 5, 9, 4, 0], warm: 1300 },   // grote zachte brombeer
  inkt: { f: 294, speed: 0.12, size: 1.1, vib: 9, tune: [0, 5, 3, 7, 5, 3, 0, 2], warm: 1900 },   // verlegen octopus
};
export function syllables(text) { return text.toLowerCase().split(/\s+/).filter(Boolean).flatMap((w) => { const v = (w.match(/[aeiouy]+/g) || ['e']).map((x) => (x[0] === 'y' ? 'i' : x[0])); return [...v.map((x, i) => ({ v: x, first: i === 0 })), { rest: /[.!?,]/.test(w) ? 2.2 : 0.35 }]; }); }
export function babble(ac, out, text, id, t0, vol = 1) {
  const V = VOICES[id] || VOICES.owl, list = syllables(text), n = list.filter((s) => s.v).length; let t = t0, k = 0;
  for (const s of list) {
    if (s.rest) { t += V.speed * s.rest; continue; }
    const last = k === n - 1, up = last && /\?/.test(text), dur = V.speed * (last ? 2.1 : 1.25), f = V.f * Math.pow(2, (last ? (up ? 7 : 0) : V.tune[k % V.tune.length]) / 12), F = VOWEL[s.v];
    const g = ac.createGain(), soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = V.warm; soft.Q.value = 0.3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * (s.first ? 0.5 : 0.4), t + 0.028); g.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.2);
    const a = ac.createOscillator(), b = ac.createOscillator(), lfo = ac.createOscillator(), dep = ac.createGain();
    a.type = 'sine'; b.type = 'triangle'; lfo.frequency.value = 5.5; dep.gain.value = V.vib; lfo.connect(dep); dep.connect(a.frequency); dep.connect(b.frequency);
    for (const o of [a, b]) { o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.045); o.frequency.linearRampToValueAtTime(f * (up ? 1.12 : 0.97), t + dur); }
    const ga = ac.createGain(); ga.gain.value = 0.42; a.connect(ga); ga.connect(g);
    F.forEach((hz, i) => { const p = ac.createBiquadFilter(), gp = ac.createGain(); p.type = 'bandpass'; p.frequency.value = hz * V.size; p.Q.value = 3; gp.gain.value = i ? 0.7 : 1.1; b.connect(p); p.connect(gp); gp.connect(g); });
    g.connect(soft); soft.connect(out);
    for (const o of [a, b, lfo]) { o.start(t); o.stop(t + dur * 1.9); }
    t += dur * 0.92; k++;
  }
  return t;
}
let talkGain = null;
export function hush() { window.speechSynthesis?.cancel(); if (talkGain) { const g = talkGain; talkGain = null; g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => g.disconnect(), 250); } }
export function speak(text, id = 'owl') {
  hush();
  if (settings.stem === 'uit' || !settings.sfx) return;
  if (settings.stem === 'toestel') return deviceVoice(text);
  if (!ctx) return;
  if (ctx.state !== 'running') { ctx.resume().then(() => { if (!talkGain && ctx.state === 'running') speak(text, id); }).catch(() => {}); return; }
  talkGain = ctx.createGain(); talkGain.gain.value = 0.55; talkGain.connect(sfxGain); babble(ctx, talkGain, text, id, ctx.currentTime + 0.05);
}
function deviceVoice(text) {
  const s = window.speechSynthesis; if (!s) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = 'nl-NL'; u.rate = 0.95; u.volume = settings.sfx / 10;
  const v = s.getVoices().find((x) => x.lang.startsWith('nl')); if (v) u.voice = v; s.speak(u);
}
