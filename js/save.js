// Lokale, versieerbare opslag. Eerst een reservekopie, dan pas het echte vak.
const VERSION = 7;
const key = (i) => `ww.slot.${i}`;
const memory = {};

function get(k) { try { return localStorage.getItem(k) ?? memory[k] ?? null; } catch { return memory[k] ?? null; } }
function set(k, v) {
  memory[k] = v;
  try { localStorage.setItem(k, v); return true; }
  catch (e) { console.warn('[save] schrijven mislukt', e); return false; }
}

const newValley = () => ({ checkpoint: 0, sparks: [], lapje: false, gears: [0, 0, 0], gate: false, kevers: [], tracks: false, blik: false, key: false, restored: false });
const newSea = () => ({ checkpoint: 0, sparks: [], schild: false, babies: [], gate: false, wheels: [0, 0], lamps: [0, 0, 0], puffs: [], inkt: false, pearl: false, restored: false });
const newPeak = () => ({ checkpoint: 0, sparks: [], mo: false, kuikens: [], pop: false, deur1: false, deur2: false, gondel: false, yeti: false, ster: false, restored: false });
const newSky = () => ({ checkpoint: 0, sparks: [], wol: false, regen: false, zon: false, sterren: [0, 0, 0, 0, 0], gezien: false, kleuren: [0, 0, 0, 0], nevel: false, restored: false });
export function newSave(animal) {
  return { version: VERSION, animal, checkpoint: 0, talkedOwl: false, bridge: false, seed: false,
    restored: false, wings: false, shadeFriend: false, mirrors: false, mill: false, plush: 0, trail: false, trailOn: false, cloud: false, crownFound: false, crownOn: false, sparks: [], area: 'bos', glide: false, hat: false, hatOn: false,
    vallei: newValley(), licht: false, bril: false, brilOn: false, zee: newSea(), klim: false, oor: false, oorOn: false, berg: newPeak(), cape: false, capeOn: false, wolk: newSky() };
}
function migrate(d) {
  if (!d || typeof d !== 'object' || !d.animal) return null;
  const s = { ...newSave(d.animal), ...d, version: VERSION, vallei: { ...newValley(), ...d.vallei }, zee: { ...newSea(), ...d.zee }, berg: { ...newPeak(), ...d.berg }, wolk: { ...newSky(), ...d.wolk } };
  // versie 1 kende de oefenmuur niet: wie er al voorbij was, krijgt de vleugels mee
  if ((d.version || 1) < 2 && (d.checkpoint === 5 || d.restored)) s.wings = true;
  // versie 2 kende de puzzels en de Mopperwolk niet: wie er voorbij was, vindt ze opgelost
  if ((d.version || 1) < 3) { if (d.checkpoint === 5 || d.seed || d.restored) s.mirrors = s.mill = true; if (d.restored) s.cloud = true; }
  return s;
}
function parse(text) { try { return migrate(JSON.parse(text)); } catch { return null; } }

export function load(i) { return parse(get(key(i))) || parse(get(key(i) + '.bak')); }
export function write(i, data) {
  const old = get(key(i));
  if (old && parse(old)) set(key(i) + '.bak', old);
  return set(key(i), JSON.stringify(data));
}
export function erase(i) {
  for (const k of [key(i), key(i) + '.bak']) { delete memory[k]; try { localStorage.removeItem(k); } catch {} }
}
const DEFAULTS = { music: 5, sfx: 7, stem: 'fantasie', size: 1, alpha: 0.75, lowQuality: false, fps: false };
export function loadSettings() { try { return { ...DEFAULTS, ...JSON.parse(get('ww.settings') || '{}') }; } catch { return { ...DEFAULTS }; } }
export function saveSettings(s) { set('ww.settings', JSON.stringify(s)); }
