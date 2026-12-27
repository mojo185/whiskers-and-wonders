// Alle muziek en geluiden worden hier gemaakt, er zijn geen geluidsbestanden.
let ctx, musicGain, sfxGain, timer, step = 0, nextAt = 0, settings, happy = false;

export function initAudio(s) { settings = s; }
export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    musicGain = ctx.createGain(); sfxGain = ctx.createGain();
    musicGain.connect(ctx.destination); sfxGain.connect(ctx.destination);
    applyVolume();
    timer = setInterval(schedule, 100);
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
}
export function applyVolume() {
  if (!ctx) return;
  musicGain.gain.value = settings.music / 10 * 0.35;
  sfxGain.gain.value = settings.sfx / 10 * 0.6;
}
export function pauseAudio(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); if (p) window.speechSynthesis?.cancel(); }
export function setHappy(h) { happy = h; }

function tone(freq, at, dur, type, vol, out, slide) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, at);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.05);
}
const MELODY = [392,0,440,0,523,0,440,0,392,330,0,0,294,0,330,0, 392,0,440,0,523,587,0,523,440,0,392,0,330,0,0,0];
const BASS = [131,110,147,98];
function schedule() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.3) {
    const n = MELODY[step % MELODY.length];
    if (n) tone(happy ? n * 1.5 : n, nextAt, happy ? 0.5 : 0.9, 'triangle', 0.25, musicGain);
    if (step % 8 === 0) tone(BASS[(step / 8) % 4], nextAt, 1.8, 'sine', 0.5, musicGain);
    if (happy && step % 4 === 2) tone(BASS[Math.floor(step / 8) % 4] * 4, nextAt, 0.3, 'sine', 0.15, musicGain);
    nextAt += happy ? 0.24 : 0.34; step++;
  }
}
export function sfx(name, freq) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const notes = (list, gap, dur, type = 'triangle') => list.forEach((f, i) => tone(f, t + i * gap, dur, type, 0.4, sfxGain));
  if (name === 'jump') tone(280, t, 0.16, 'sine', 0.35, sfxGain, 560);
  else if (name === 'flutter') { tone(420, t, 0.2, 'sine', 0.32, sfxGain, 900); tone(840, t + 0.06, 0.16, 'triangle', 0.14, sfxGain, 1400); }
  else if (name === 'giggle') notes([700, 880, 740, 990], 0.08, 0.1, 'sine');
  else if (name === 'turn') notes([660, 990], 0.05, 0.14, 'sine');
  else if (name === 'plop') tone(420, t, 0.12, 'sine', 0.25, sfxGain, 240);
  else if (name === 'boing') tone(180, t, 0.26, 'sine', 0.4, sfxGain, 520);
  else if (name === 'land') tone(130, t, 0.08, 'sine', 0.3, sfxGain, 70);
  else if (name === 'spark') notes([988, 1319], 0.07, 0.18, 'sine');
  else if (name === 'note') notes([freq], 0, 0.5);
  else if (name === 'soft') notes([330, 262], 0.14, 0.25, 'sine');
  else if (name === 'splash') tone(600, t, 0.3, 'sine', 0.3, sfxGain, 120);
  else if (name === 'good') notes([523, 659, 784, 1047], 0.12, 0.4);
  else if (name === 'win') notes([523, 659, 784, 659, 784, 1047, 1319], 0.18, 0.7);
  else if (name === 'ui') notes([660], 0, 0.08, 'sine');
}
// Fantasiestemmetjes: zachte lettergrepen op de klinkers van de zin, elk figuur een eigen klank.
const VOWEL = { a: [760, 1250], e: [520, 1750], i: [360, 2100], o: [460, 880], u: [380, 1250] };
export const VOICES = {
  owl:   { f: 262, speed: 0.15,  size: 1.0,  vib: 5,  tune: [0, 2, 4, 2, 5, 4, 2, 0], warm: 1500 },   // warme oma
  hog:   { f: 349, speed: 0.115, size: 1.16, vib: 3,  tune: [0, 4, 2, 5, 4, 7, 5, 2], warm: 2100 },   // vrolijk en vlug
  shade: { f: 494, speed: 0.095, size: 1.34, vib: 10, tune: [0, 5, 7, 4, 9, 7, 5, 4], warm: 2600 },   // giebelig
  mouse: { f: 415, speed: 0.11,  size: 1.24, vib: 6,  tune: [0, 2, 5, 4, 7, 5, 4, 2], warm: 2200 },   // lief piepstemmetje
  cloud: { f: 196, speed: 0.17,  size: 0.9,  vib: 7,  tune: [0, 3, 2, 5, 3, 2, 0, 2], warm: 1200 },   // brommerig maar zacht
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
  if (!ctx || ctx.state !== 'running') return;
  talkGain = ctx.createGain(); talkGain.gain.value = 0.9; talkGain.connect(sfxGain); babble(ctx, talkGain, text, id, ctx.currentTime + 0.05);
}
function deviceVoice(text) {
  const s = window.speechSynthesis; if (!s) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = 'nl-NL'; u.rate = 0.95; u.volume = settings.sfx / 10;
  const v = s.getVoices().find((x) => x.lang.startsWith('nl')); if (v) u.voice = v; s.speak(u);
}
