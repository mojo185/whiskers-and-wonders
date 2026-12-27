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
export function speak(text) {
  const s = window.speechSynthesis;
  if (!s) return;
  s.cancel();
  if (!settings.voice || !settings.sfx) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'nl-NL'; u.rate = 0.92; u.pitch = 1.15; u.volume = settings.sfx / 10;
  const v = s.getVoices().find((x) => x.lang.startsWith('nl'));
  if (v) u.voice = v;
  s.speak(u);
}
