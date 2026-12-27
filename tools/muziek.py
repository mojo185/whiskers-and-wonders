"""Componeert en rendert alle muziek en geluiden van het spel. Gebruik: python3 tools/muziek.py [namen van stukken]
Alles is eigen werk: noten staan hieronder, instrumenten worden wiskundig nagebootst."""
import json, os, re, subprocess, sys, wave
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
rng = np.random.default_rng(7)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', n)
    return NAMES[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def band(x, lo=None, hi=None, order=2):
    if lo and hi: s = butter(order, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(order, lo, 'high', fs=SR, output='sos')
    else: s = butter(order, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
T = lambda d: np.arange(int(d * SR)) / SR
def fade(x, a=0.003, r=0.03):
    x = x.copy(); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr) ** 1.5; return x
cache = {}
def memo(fn):
    def w(*a):
        k = (fn.__name__,) + a
        if k not in cache: cache[k] = fn(*a)
        return cache[k]
    return w

# ---------- instrumenten ----------
def pluck(f, dur, damp, bright, body):
    P = int(round(SR / f - 0.5)); n = int(dur * SR * 1.02) + 10; r = np.random.default_rng(int(f * 10))
    ex = np.zeros(n); burst = band(r.standard_normal(P + 400), hi=min(bright, SR * 0.45))[400:]; burst -= burst.mean()
    pos = max(1, int(P * 0.27)); burst = burst - np.roll(burst, pos) * 0.75; ex[:P] = burst / (np.abs(burst).max() + 1e-9)
    a = np.zeros(P + 2); a[0] = 1; g = damp ** (1 / f * 100); a[P] = -g * 0.5; a[P + 1] = -g * 0.5
    y = lfilter([1], a, ex); ratio = f / (SR / (P + 0.5)); y = np.interp(np.arange(int(dur * SR)) * ratio, np.arange(n), y)
    y = y * 0.8 + band(y, 90, body) * 0.7; return fade(y / (np.abs(y).max() + 1e-9), 0.002, min(0.25, dur * 0.3))
@memo
def harp(f, d): return pluck(f, 2.6, 0.985, 3800, 700)
@memo
def guitar(f, d): return pluck(f, max(0.35, min(1.8, d * 1.3)), 0.975, 2900, 420)
@memo
def pizz(f, d): return pluck(f, 0.5, 0.86, 2200, 500)
@memo
def bass(f, d):
    y = pluck(f, max(0.5, min(1.6, d)), 0.97, 900, 260); t = T(len(y) / SR)[:len(y)]; s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6); return fade(y * 0.6 + s * 0.8, 0.006, 0.12)
def bells(f, dur, parts):
    t = T(dur); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in parts if f * r < 15000); return fade(y, 0.002, 0.2)
@memo
def celesta(f, d): return bells(f, 2.2, [(1, 1, 2.6), (2, .16, 4), (4, .22, 9), (6.7, .04, 18)])
@memo
def glock(f, d): return bells(f, 1.6, [(1, 1, 3.4), (2.76, .22, 7), (5.4, .08, 14)])
@memo
def kalimba(f, d): return bells(f, 1.5, [(1, 1, 3.2), (2, .12, 6), (5.9, .13, 22), (3, .05, 9)]) + 0
def tone(f, d, harm, att, rel, vib, breath, seed):
    r = np.random.default_rng(seed); n = int((d + rel) * SR); t = np.arange(n) / SR
    v = vib * np.clip((t - 0.22) / 0.4, 0, 1) * np.sin(2 * np.pi * (4.9 + r.random() * .4) * t); ph = 2 * np.pi * np.cumsum(f * (1 + v) * (1 - 0.012 * np.exp(-t * 28))) / SR
    y = sum(a * np.sin(ph * (k + 1) + r.random() * .3) for k, a in enumerate(harm) if f * (k + 1) < 9000 and a)
    e = np.minimum(1, t / att) ** 1.4 * (0.86 + 0.14 * np.sin(np.pi * np.minimum(1, t / max(d, .1)))) ; k = t > d; e[k] *= np.exp(-(t[k] - d) / (rel * 0.28))
    if breath: y = y + band(r.standard_normal(n), max(200, f * 0.9), min(9000, f * 3.2)) * breath * (0.6 + np.exp(-t * 14))
    return fade(y * e, 0.002, 0.03)
@memo
def flute(f, d): return tone(f, d, [1, .24, .09, .03, .012], .07, .26, .0045, .07, int(f))
@memo
def clarinet(f, d): return tone(f, d * .92, [1, .05, .42, .05, .2, .03, .09, .02, .04], .035, .12, .002, .012, int(f)) * .8
@memo
def bassoon(f, d): return tone(f, d * .62, [.55, 1, .8, .42, .3, .17, .11, .07], .022, .1, .0015, .012, int(f)) * .5
@memo
def strings(f, d):
    r = np.random.default_rng(int(f * 3)); rel = 1.3; n = int((d + rel) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-7, -3, 1, 4, 8):
        ph = 2 * np.pi * f * 2 ** (det / 1200) * t + r.random() * 6.28 + .02 * np.sin(2 * np.pi * (4.6 + det * .05) * t)
        for k in range(1, 9):
            if f * k < 5200: y += np.sin(ph * k + r.random() * 6.28) / k ** 1.75
    e = np.minimum(1, t / min(.9, d * .5)) ** 1.3; k = t > d; e[k] *= np.cos((t[k] - d) / rel * np.pi / 2) ** 2; return y * e * .22
def shaker(v=1, long=.05):
    n = int(.11 * SR); t = np.arange(n) / SR; return band(rng.standard_normal(n), 5200, 11500) * np.minimum(1, t / .012) * np.exp(-t / long * 1.6) * v
def tok(f=920):
    t = T(.12); return np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + .3 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t * 90)

# ---------- mengtafel ----------
def room(sec=2.6, dark=4200):
    n = int(sec * SR); t = np.arange(n) / SR; ir = []
    for s in (11, 12):
        r = np.random.default_rng(s); x = r.standard_normal(n) * np.exp(-t * 6.9 / sec); x = band(x, hi=dark); x[:int(.018 * SR)] = 0
        for d, g in ((.021, .5), (.033, .4), (.047, .32)): x[int((d + s * .0007) * SR)] += g * 3
        ir.append(x / np.sqrt((x ** 2).sum()))
    return ir
IR = room()
class Mix:
    def __init__(s, sec, tail=5): s.L = int(round(sec * SR)); s.n = s.L + int(tail * SR); s.dry = np.zeros((2, s.n)); s.wet = np.zeros((2, s.n))
    def add(s, y, at, vol=1, pan=0, rev=.25):
        i = max(0, int(at * SR)); y = y[:max(0, s.n - i)]; a = (pan + 1) * np.pi / 4
        for c, g in enumerate((np.cos(a), np.sin(a))): s.dry[c, i:i + len(y)] += y * vol * g * 1.2; s.wet[c, i:i + len(y)] += y * vol * g * rev
    def out(s, loop=True):
        o = s.dry + np.stack([fftconvolve(s.wet[c], IR[c])[:s.n] for c in (0, 1)])
        if loop: # uitklank naadloos over het begin leggen
            r = o[:, :s.L].copy(); t = o[:, s.L:]; r[:, :t.shape[1]] += t; return r
        return o

QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'maj9': (0, 4, 7, 11, 14), 'm9': (0, 3, 7, 10, 14), 'm6': (0, 3, 7, 9), '7sus': (0, 5, 7, 10), '6': (0, 4, 7, 9), 'dim7': (0, 3, 6, 9)}
def chord(name, low=50):
    m = re.fullmatch(r'([A-G][#b]?)(.*)', name); root = midi(m[1] + '3'); iv = QUAL[m[2]]
    v = [];
    for i in iv:
        p = root + i
        while p >= low + 12: p -= 12
        while p < low: p += 12
        v.append(p)
    return root, sorted(set(v))
def melody(txt):
    t = 0
    for tok_ in txt.replace('|', ' ').split():
        n, d = tok_.split(':'); d = float(d)
        if n != '-': yield t, midi(n), d
        t += d
def bars(txt, n=4): # per maat een lijst (akkoord, tellen)
    return [[(c, n / len(b.split())) for c in b.split()] for b in txt.split('|')]
hum = lambda s=.007: rng.normal(0, s)
vel = lambda s=.07: 1 + rng.normal(0, s)

BOS_AKK = 'Dmaj9|Bm7|Gmaj7|A7sus|Dmaj9|F#m7|Gmaj7|Gm6|Dmaj9|Bm7|Em9|A7sus|Gmaj7|F#m7 Bm7|Em7 A7|Dmaj9'
BOS_MEL = '''A4:1 D5:1 F#5:2|E5:1 D5:1 B4:2|D5:1 E5:.5 F#5:.5 D5:2|E5:3 -:1|A4:1 D5:1 F#5:1 A5:1|A5:1.5 F#5:.5 E5:2|D5:1 B4:1 D5:2|E5:2 D5:2|
-:4|-:4|G5:1.5 F#5:.5 E5:1 B4:1|A4:2 E5:2|F#5:1 E5:.5 D5:.5 B4:2|A4:1 C#5:1 D5:2|E5:1 G5:1 F#5:1 E5:1|D5:3 -:1'''
BOS_ECHO = '-:4|-:3 F#6:.5 B5:.5|-:4|-:2 A5:.5 B5:.5 D6:1|-:4|-:2 C#6:1 A5:1|-:4|-:2 Bb5:1 G5:1|A5:.5 D6:.5 F#6:1 -:2|E6:.5 D6:.5 B5:1 -:2|-:4|-:2 A5:.5 E6:.5 D6:1|-:4|-:4|-:4|-:1 A5:.5 D6:.5 F#6:2'

def bos():
    bpm = 76; b = 60 / bpm; m = Mix(16 * 4 * b); t = 0
    for i, bar in enumerate(bars(BOS_AKK)):
        for c, n in bar:
            root, v = chord(c, 50); r = root - 12 if root >= 50 else root
            for p in v[:4]: m.add(strings(hz(p), n * b), t * b, .16, (p % 5 - 2) * .22, .5)
            m.add(bass(hz(r if r >= 38 else r + 12), n * b), t * b + hum(), .34, 0, .12)
            up = v + [x + 12 for x in v]; pat = [0, 2, 4, 3, 5, 4, 3, 2]
            for k in range(int(n * 2)):
                if i % 4 == 3 and k > 5: continue
                m.add(harp(hz(up[pat[k % 8] % len(up)] + 0), 1), (t + k / 2) * b + hum(.01), .2 * vel() * (1.15 if k == 0 else .9), -.32 + (k % 4) * .1, .38)
            t += n
    for at, p, d in melody(BOS_MEL): m.add(flute(hz(p), d * b * .96), at * b + hum(.012), .3 * vel(.04), .12, .55)
    for at, p, d in melody(BOS_ECHO): m.add(celesta(hz(p), 1), at * b + hum(.01), .17 * vel(), .42, .6)
    return m.out()

def blij(): # zelfde melodie, wakker en dansend
    bpm = 108; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(BOS_AKK.replace('maj9', '6').replace('A7sus|Gmaj7|F', 'A7|Gmaj7|F'))):
        for c, n in bar:
            root, v = chord(c, 52); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for p in v[:4]: m.add(strings(hz(p + 12), n * b), t * b, .075, (p % 5 - 2) * .25, .5)
            for k in range(int(n)):
                m.add(bass(hz(lo if k % 2 == 0 else lo + 7), .8 * b), (t + k) * b + hum(), .32 if k % 2 == 0 else .24, 0, .08)
                for j, p in enumerate(v): m.add(guitar(hz(p), .5), (t + k + .5) * b + j * .009 + hum(.004), .115 * vel(), -.38, .2)
                if k % 2 == 1:
                    for j, p in enumerate(v): m.add(guitar(hz(p), .35), (t + k + .75) * b + (3 - j) * .007, .07 * vel(), -.38, .2)
            t += n
        for k in range(8): m.add(shaker(1 if k % 2 else .55), (i * 4 + k / 2) * b + hum(.004), .1, .5, .1)
        for k in (1, 3): m.add(tok(780), (i * 4 + k) * b + hum(.004), .06, -.55, .25)
    full = BOS_MEL.replace('-:4|-:4|', 'A4:.5 B4:.5 D5:1 F#5:1.5 A5:.5|B5:1 A5:.5 F#5:.5 D5:2|')
    for at, p, d in melody(full): m.add(flute(hz(p + 0), d * b * .9), at * b + hum(.008), .29 * vel(.04), .08, .4); m.add(glock(hz(p + 12), 1), at * b + hum(.006), .055 * vel(), .4, .45)
    for at, p, d in melody(BOS_ECHO): m.add(pizz(hz(p - 12), 1), at * b + hum(.006), .24, .45, .3); m.add(celesta(hz(p), 1), at * b, .1, .45, .45)
    return m.out()

DORP_AKK = 'G|G|C|G|Em|A7|D|D7|G|G|C|Cm|G|Em|Am7 D7|G'
DORP_MEL = '''D5:.5 B4:.5 D5:.5 G5:.5 F#5:.5 D5:.5 B4:1|A4:.5 B4:.5 D5:1 B4:1 -:1|E5:.5 C5:.5 E5:.5 G5:.5 A5:1 G5:1|D5:1.5 B4:.5 G4:1 -:1|
G5:.5 F#5:.5 E5:.5 B4:.5 E5:1 G5:1|A5:.5 G5:.5 E5:.5 C#5:.5 E5:2|F#5:.5 E5:.5 D5:.5 A4:.5 D5:1 F#5:1|A5:1 F#5:.5 D5:.5 C5:1 -:1|
D5:.5 B4:.5 D5:.5 G5:.5 F#5:.5 D5:.5 B4:1|A4:.5 B4:.5 D5:1 B4:1 -:1|E5:.5 C5:.5 E5:.5 G5:.5 A5:1 G5:1|Eb5:.5 C5:.5 Eb5:.5 G5:.5 G5:2|
D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1|E5:.5 G5:.5 B4:1 E5:1 -:1|C5:.5 E5:.5 A5:1 F#5:.5 A5:.5 D5:1|G5:1 D5:.5 B4:.5 G4:1 -:1'''
DORP_TEGEN = '-:4|-:3 D6:.5 B5:.5|-:4|-:3 B5:.5 D6:.5|-:4|-:2 C#6:.5 E6:.5 A5:1|-:4|-:3 A5:.5 C6:.5|-:4|-:3 G6:.5 D6:.5|-:4|-:2 Eb6:.5 C6:.5 G5:1|-:4|-:3 B5:.5 E6:.5|-:4|-:2 -:.5 D6:.5 G6:1'
def swing(x): f = x % 1; return x - f + (f * 1.16 if f < .5 else .58 + (f - .5) * .84)
def dorp():
    bpm = 112; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(DORP_AKK)):
        for c, n in bar:
            root, v = chord(c, 55); lo = root - 12 if root >= 52 else root
            for k in range(int(n)):
                if k % 2 == 0: m.add(pizz(hz(lo if k % 4 == 0 else lo - 5 if lo - 5 >= 38 else lo + 7), 1), (t + k) * b + hum(), .52, -.05, .16); m.add(bass(hz(lo if k % 4 == 0 else lo - 5 if lo - 5 >= 38 else lo + 7), .4), (t + k) * b, .17, 0, .06)
                else:
                    for j, p in enumerate(v[:3]): m.add(guitar(hz(p), .28), (t + k) * b + j * .008 + hum(.004), .15 * vel(), -.4, .2)
            t += n
        for k in range(8): m.add(shaker(.9 if k % 2 == 0 else .45, .035), swing(i * 4 + k / 2) * b, .06, .45, .1)
        m.add(tok(1040), (i * 4 + 3) * b, .05, .3, .25)
    for at, p, d in melody(DORP_MEL): m.add(clarinet(hz(p), (swing(at + d) - swing(at)) * b), swing(at) * b + hum(.006), .25 * vel(.05), .1, .3)
    for at, p, d in melody(DORP_TEGEN): m.add(glock(hz(p), 1), swing(at) * b + hum(.005), .1 * vel(), .5, .4)
    return m.out()

WOLK_AKK = 'Dm|Dm|A7|Dm|Gm|Dm|E7|A7|Dm|Bb|A7|Dm|Gm|Dm|C#dim7 A7|Dm'
WOLK_LAAG = '''D3:.5 -:.5 F3:.5 -:.5 A3:.5 G#3:.5 A3:1|F3:.5 E3:.5 D3:1 A2:1 -:1|C#3:.5 -:.5 E3:.5 -:.5 G3:.5 F#3:.5 G3:1|F3:.5 E3:.5 D3:1 -:2|
G3:.5 -:.5 Bb3:.5 -:.5 D4:.5 C#4:.5 D4:1|A3:.5 G3:.5 F3:1 D3:1 -:1|E3:.5 G#3:.5 B3:.5 D4:.5 B3:1 G#3:1|A3:1 E3:1 C#3:1 -:1'''
WOLK_HOOG = '''-:32 A4:.5 D5:.5 F5:.5 E5:.5 D5:1 A4:1|Bb4:.5 D5:.5 F5:1 D5:2|C#5:.5 E5:.5 G5:.5 F5:.5 E5:1 C#5:1|D5:1 A4:.5 F4:.5 D4:1 -:1|
G4:.5 Bb4:.5 D5:1 Bb4:.5 G4:.5 D5:1|F4:.5 A4:.5 D5:1 A4:1 F4:1|E4:.5 G4:.5 Bb4:.5 C#5:.5 E5:1 C#5:1|D5:1 -:1 D4:1 -:1'''
def wolk(): # sluipend en ondeugend, niet eng
    bpm = 120; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(WOLK_AKK)):
        for c, n in bar:
            root, v = chord(c, 55); lo = root - 12 if root >= 50 else root
            for k in range(int(n)):
                if i >= 8 or k % 2 == 0: m.add(pizz(hz(lo if k % 2 == 0 else lo + 7), 1), (t + k) * b + hum(.005), .42, -.15, .2)
                for j, p in enumerate(v[:3]): m.add(pizz(hz(p), 1), (t + k + .5) * b + j * .006, .13 * vel(), .3, .25)
            t += n
        for k in (0, 1.5, 3): m.add(tok(560 if k else 430), (i * 4 + k) * b, .09, -.4, .3)
        for k in range(4): m.add(shaker(.5, .03), (i * 4 + k + .5) * b, .06, .5, .1)
    for at, p, d in melody(WOLK_LAAG): m.add(bassoon(hz(p), d * b), at * b + hum(.006), .4 * vel(.05), -.1, .25)
    for at, p, d in melody(WOLK_HOOG): m.add(clarinet(hz(p), d * b * .75), at * b + hum(.006), .23 * vel(.05), .15, .3); m.add(glock(hz(p + 12), 1), at * b, .045, .45, .4)
    for at, p, d in melody(WOLK_LAAG): m.add(bassoon(hz(p), d * b), (at + 32) * b + hum(.006), .17, -.3, .25)
    return m.out()

# --- Speelgoedvallei: een wals voor de speeldoos ---
WALS_AKK = 'F|F|C7|C7|Gm|C7|F|F|F|F7|Bb|Bb|Gm|C7|F|F|Dm|Dm|A7|A7|Bb|Bb|F|F|Gm|Gm|C7|C7|Bb|C7|F|F'
WALS_MEL = '''C5:1 F5:1 A5:1|C6:1.5 A5:.5 F5:1|G5:1 E5:1 C5:1|Bb5:2 G5:1|Bb5:1 A5:.5 G5:.5 D5:1|E5:1 G5:1 C5:1|A5:1 G5:.5 F5:.5 C5:1|F5:2 -:1|
C5:1 F5:1 A5:1|C6:1.5 D6:.5 Eb6:1|D6:1 Bb5:1 F5:1|D5:1 F5:1 Bb5:1|Bb5:1 A5:.5 G5:.5 D5:1|E5:1 F5:.5 G5:.5 C5:1|F5:1 A5:1 C6:1|F5:2 -:1|
A5:1 F5:1 D5:1|F5:1.5 E5:.5 D5:1|E5:1 C#5:1 A4:1|G5:2 E5:1|F5:1 D5:1 Bb4:1|D5:1.5 C5:.5 Bb4:1|A4:1 C5:1 F5:1|A5:2 -:1|
Bb5:1 G5:1 D5:1|G5:1.5 F5:.5 D5:1|E5:1 G5:1 Bb5:1|C6:2 -:1|D6:1 Bb5:1 F5:1|E5:1 F5:.5 G5:.5 A5:1|F5:1 C5:1 A4:1|F5:2 -:1'''
def speelgoed(): # stilgevallen stad: speeldoosje, zachte strijkers, een tikkende klok
    bpm = 104; b = 60 / bpm; m = Mix(32 * 3 * b); t = 0
    for i, bar in enumerate(bars(WALS_AKK, 3)):
        c, n = bar[0]; root, v = chord(c, 53); lo = root - 12 if root >= 50 else root
        if i % 2 == 0:
            for p in v[:3]: m.add(strings(hz(p), 6 * b if bars(WALS_AKK, 3)[min(31, i + 1)][0][0] == c else 3 * b), t * b, .13, (p % 5 - 2) * .22, .5)
        m.add(kalimba(hz(lo + 12), 1), t * b + hum(), .22, -.2, .35)
        for k in (1, 2):
            for p in v[1:3]: m.add(kalimba(hz(p + 12), 1), (t + k) * b + hum(.008), .085 * vel(), .25, .4)
        m.add(tok(1500), t * b, .035, .6, .3); m.add(tok(1200), (t + 1.5) * b, .025, .6, .3); t += 3
    for at, p, d in melody(WALS_MEL): m.add(celesta(hz(p), 1), at * b + hum(.012), .3 * vel(), .08, .55); m.add(celesta(hz(p + 12), 1), at * b + hum(.012), .05, .3, .6)
    return m.out()
def feest(): # dezelfde wals, nu met het hele orkest
    bpm = 160; b = 60 / bpm; m = Mix(32 * 3 * b, 4); t = 0
    for i, bar in enumerate(bars(WALS_AKK, 3)):
        c, n = bar[0]; root, v = chord(c, 55); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
        bs = lo if i % 2 == 0 else (lo + 7 if lo + 7 < 54 else lo - 5); m.add(bass(hz(bs), b), t * b + hum(.004), .34, 0, .08); m.add(pizz(hz(bs + 12), 1), t * b, .2, -.1, .2)
        for k in (1, 2):
            for j, p in enumerate(v[:3]): m.add(guitar(hz(p), .3), (t + k) * b + j * .006 + hum(.003), .14 * vel(), -.38, .2)
            m.add(shaker(.8, .035), (t + k) * b, .08, .5, .1)
        m.add(tok(760), t * b, .05, -.5, .25)
        for p in v[:3]: m.add(strings(hz(p + 12), 3 * b), t * b, .05, (p % 5 - 2) * .25, .5)
        t += 3
    for at, p, d in melody(WALS_MEL):
        m.add((flute if at >= 48 else clarinet)(hz(p), d * b * .9), at * b + hum(.006), .28 * vel(.04), .06, .35); m.add(glock(hz(p + 12), 1), at * b + hum(.004), .075 * vel(), .42, .45)
        if at < 48: m.add(celesta(hz(p), 1), at * b, .12, -.3, .4)
    return m.out()
MARS_AKK = 'Gm|D7|Gm|D7|Cm|Gm|A7|D7|Gm|D7|Gm|G7|Cm|Gm|D7|Gm'
MARS_MEL = '''G5:1 D5:.5 D5:.5 Bb4:1 D5:1|F#5:1 D5:.5 D5:.5 A4:1 -:1|G5:.5 A5:.5 Bb5:1 A5:.5 G5:.5 D5:1|F#5:.5 E5:.5 F#5:1 D5:1 -:1|
Eb5:1 C5:.5 C5:.5 G4:1 C5:1|D5:1 Bb4:.5 Bb4:.5 G4:1 -:1|E5:.5 C#5:.5 E5:1 G5:.5 E5:.5 C#5:1|D5:1 F#5:1 A5:1 -:1|
G5:1 D5:.5 D5:.5 Bb4:1 D5:1|F#5:1 D5:.5 D5:.5 A4:1 -:1|G5:.5 A5:.5 Bb5:1 A5:.5 G5:.5 D5:1|B4:.5 D5:.5 F5:1 D5:1 B4:1|
Eb5:.5 G5:.5 C6:1 G5:1 Eb5:1|D5:.5 G5:.5 Bb5:1 G5:1 D5:1|F#5:.5 A5:.5 C6:1 A5:1 F#5:1|G5:1 D5:1 G4:1 -:1'''
def snare(v=1):
    n = int(.13 * SR); t = np.arange(n) / SR; return (band(rng.standard_normal(n), 1400, 7500) * np.exp(-t * 34) + .4 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 48)) * np.minimum(1, t / .002) * v
def blikmars(): # opwindmars: stoer en grappig
    bpm = 116; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(MARS_AKK)):
        c, n = bar[0]; root, v = chord(c, 55); lo = root - 12 if root >= 50 else root
        for k in range(4):
            if k % 2 == 0: m.add(bassoon(hz(lo if k == 0 else (lo - 5 if lo - 5 >= 38 else lo + 7)), .7 * b), (t + k) * b, .42, -.12, .2)
            else:
                for j, p in enumerate(v[:3]): m.add(pizz(hz(p), 1), (t + k) * b + j * .004, .2 * vel(), .28, .25)
            m.add(snare(.9 if k % 2 else .55), (t + k) * b, .1, .1, .15)
        for k in (2.5, 2.75, 3.5): m.add(snare(.4), (t + k) * b, .1, .1, .15)
        for k in range(8): m.add(tok(1500 if k % 2 else 1150), (t + k / 2) * b, .04, -.55, .15)
        t += 4
    for at, p, d in melody(MARS_MEL): m.add(clarinet(hz(p), d * b * .72), at * b + hum(.004), .24 * vel(.05), .12, .28); m.add(flute(hz(p + 12), d * b * .7), at * b + hum(.004), .1, .3, .35)
    return m.out()

# --- Onderwaterwereld ---
ZEE_AKK = 'Cmaj9|Am7|Fmaj7|G6|Em7|Am7|Dm9|G7sus|Cmaj9|Em7|Fmaj7|Fm6|Em7|Am7|Dm7 G7|C6'
ZEE_MEL = '''E5:2 G5:1 D5:1|C5:3 -:1|A4:1 C5:1 E5:2|D5:3 -:1|B4:1 D5:1 G5:2|E5:3 -:1|F5:1 E5:1 D5:1 A4:1|D5:2 C5:2|
E5:2 G5:1 C6:1|B5:2 G5:2|A5:1 G5:1 E5:2|F5:1 D5:1 Ab4:2|G4:1 B4:1 E5:2|C5:2 E5:2|D5:1 F5:1 B4:2|C5:3 -:1'''
ZEE_ECHO = '-:4|-:2 G5:.5 C6:.5 E6:1|-:4|-:3 B5:.5 E6:.5|-:4|-:2 E6:.5 C6:.5 A5:1|-:4|-:2 G5:1 D6:1|-:4|-:2 -:1 D6:.5 B5:.5|-:4|-:2 D6:1 C6:1|-:4|-:2 E6:.5 G6:.5 C6:1|-:4|-:1 G5:.5 C6:.5 E6:1 G6:1'
def lied(f0, f1, d): # verre walviszang
    t = T(d); f = f0 * (f1 / f0) ** (0.5 - 0.5 * np.cos(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f * (1 + .008 * np.sin(2 * np.pi * 4 * t))) / SR
    return (np.sin(ph) + .22 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 1.3
def zee():
    bpm = 72; b = 60 / bpm; m = Mix(16 * 4 * b); t = 0
    for i, bar in enumerate(bars(ZEE_AKK)):
        for c, n in bar:
            root, v = chord(c, 52); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for p in v[:4]: m.add(strings(hz(p), n * b), t * b, .17, (p % 5 - 2) * .24, .6)
            m.add(bass(hz(lo), n * b), t * b + hum(), .26, 0, .15); up = v + [x + 12 for x in v]
            for k in range(int(n * 3)): m.add(kalimba(hz(up[[0, 2, 4, 5, 3, 1][k % 6] % len(up)] + 12), 1), (t + k / 3) * b + hum(.012), .085 * vel(.15), .5 * np.sin(k * 1.1 + i), .6)
            t += n
    for at, p, d in melody(ZEE_MEL): m.add(flute(hz(p), d * b * .97), at * b + hum(.014), .25 * vel(.04), -.06, .65)
    for at, p, d in melody(ZEE_ECHO): m.add(celesta(hz(p), 1), at * b + hum(.01), .15 * vel(), .4, .7)
    for at, a, z in ((13, 220, 165), (29, 196, 294), (45, 247, 185), (60, 165, 220)): m.add(lied(a, z, 3.4), at * b, .1, -.6, 1.1)
    return m.out()
def zeefeest(): # eilandfeestje: zelfde melodie, dansend
    bpm = 116; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(ZEE_AKK)):
        for c, n in bar:
            root, v = chord(c, 55); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for k in ((0, 1.5, 3) if n == 4 else (0, 1.5)): m.add(bass(hz(lo if k != 1.5 else (lo + 7 if lo + 7 < 53 else lo - 5)), b), (t + k) * b + hum(.004), .34, 0, .08)
            for k in ((.5, 1, 2, 2.5, 3.5) if n == 4 else (.5, 1)):
                for j, p in enumerate(v[:4]): m.add(guitar(hz(p), .3), (t + k) * b + j * .008, .11 * vel(), -.4, .2)
            for p in v[:3]: m.add(strings(hz(p + 12), n * b), t * b, .05, (p % 5 - 2) * .25, .5)
            t += n
        for k in range(8): m.add(shaker(1 if k % 2 else .55, .035), (i * 4 + k / 2) * b, .09, .5, .1)
        for k in (0, .75, 1.5, 2.5, 3): m.add(tok(980 if k % 1 else 720), (i * 4 + k) * b, .05, -.5, .2)
    for at, p, d in melody(ZEE_MEL):
        n = max(1, int(d)); 
        for k in range(n): m.add(kalimba(hz(p), 1), (at + k) * b + hum(.005), (.34 if k == 0 else .16) * vel(), .1, .3)
        m.add(flute(hz(p), d * b * .9), at * b + hum(.006), .2 * vel(.04), -.1, .35)
    for at, p, d in melody(ZEE_ECHO): m.add(glock(hz(p), 1), at * b + hum(.004), .12 * vel(), .45, .4)
    return m.out()

# --- Kristalbergen ---
BERG_AKK = 'Amaj9|F#m7|Dmaj7|E7sus|Amaj7|C#m7|Dmaj7|E6|F#m7|C#m7|Dmaj7|Amaj7|Bm7|E7sus|Dmaj7 E7|A6'
BERG_MEL = '''E5:1.5 A5:.5 C#6:2|B5:1 A5:1 F#5:2|A5:1 F#5:1 D5:1 E5:1|B4:3 -:1|E5:1.5 A5:.5 C#6:2|E6:1 B5:1 G#5:2|A5:1 F#5:1 C#6:2|B5:3 -:1|
C#6:1.5 B5:.5 A5:2|G#5:1 B5:1 E5:2|F#5:1 A5:1 D6:2|C#6:3 -:1|D6:1 C#6:1 B5:1 F#5:1|A5:2 E5:2|F#5:1 A5:1 G#5:1 B5:1|A5:3 -:1'''
BERG_ECHO = '-:4|-:3 C#6:.5 E6:.5|-:4|-:1 E5:.5 A5:.5 B5:1 E6:1|-:4|-:3 G#6:.5 E6:.5|-:4|-:1 E5:.5 G#5:.5 B5:1 E6:1|-:4|-:3 E6:.5 G#6:.5|-:4|-:1 E5:.5 A5:.5 C#6:1 E6:1|-:4|-:2 B5:1 D6:1|-:4|-:1 E5:.5 A5:.5 C#6:1 A6:1'
def berg(): # stil en wijds: harp, celesta en fluisterende strijkers
    bpm = 70; b = 60 / bpm; m = Mix(16 * 4 * b); t = 0
    for i, bar in enumerate(bars(BERG_AKK)):
        for c, n in bar:
            root, v = chord(c, 52); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for p in v[:4]: m.add(strings(hz(p + (12 if p < 57 else 0)), n * b), t * b, .13, (p % 5 - 2) * .25, .75)
            m.add(bass(hz(lo), n * b), t * b + hum(), .26, 0, .15); up = v + [x + 12 for x in v] + [x + 24 for x in v[:2]]
            for k in range(int(n * 2)): m.add(harp(hz(up[[0, 2, 4, 6, 7, 5, 3, 1][k % 8] % len(up)]), 1), (t + k / 2) * b + hum(.012), .15 * vel(.1), .45 * np.sin(k * 1.3), .55)
            t += n
    for at, p, d in melody(BERG_MEL): m.add(celesta(hz(p), 1), at * b + hum(.012), .27 * vel(), .05, .7); m.add(flute(hz(p), d * b * .95), at * b + hum(.012), .12, -.1, .75)
    for at, p, d in melody(BERG_ECHO): m.add(glock(hz(p), 1), at * b + hum(.01), .07 * vel(), .5, .8)
    return m.out()
def bergfeest(): # sleetocht: belletjes en dansende gitaar
    bpm = 126; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(BERG_AKK)):
        for c, n in bar:
            root, v = chord(c, 55); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for k in range(int(n)):
                m.add(bass(hz(lo if k % 2 == 0 else (lo + 7 if lo + 7 < 54 else lo - 5)), .8 * b), (t + k) * b + hum(.004), .32, 0, .08)
                for j, p in enumerate(v[:4]): m.add(guitar(hz(p), .3), (t + k + .5) * b + j * .007, .12 * vel(), -.4, .2)
            for p in v[:3]: m.add(strings(hz(p + 12), n * b), t * b, .055, (p % 5 - 2) * .25, .5)
            t += n
        for k in range(8): m.add(glock(hz(midi('A6') if k % 2 else midi('E7')), 1), (i * 4 + k / 2) * b, .012, .55, .2); m.add(shaker(1 if k % 2 == 0 else .5, .03), (i * 4 + k / 2) * b, .1, .5, .12)
        for k in (1, 3): m.add(tok(840), (i * 4 + k) * b, .055, -.5, .2)
    for at, p, d in melody(BERG_MEL): m.add(flute(hz(p), d * b * .9), at * b + hum(.006), .26 * vel(.04), .06, .4); m.add(kalimba(hz(p), 1), at * b, .16, -.2, .3)
    for at, p, d in melody(BERG_ECHO): m.add(celesta(hz(p), 1), at * b + hum(.004), .13 * vel(), .42, .45)
    return m.out()

# --- Wolkenrijk ---
WOLKEN_AKK = 'Gmaj9|D6|Em9|Cmaj7|Gmaj7|Bm7|Cmaj7|D7sus|Em7|Bm7|Cmaj7|G6|Am7|D7sus|Cmaj7 D6|G6'.replace('Em9', 'Em7')
WOLKEN_MEL = '''D5:1 G5:1 B5:2|A5:1 F#5:1 D5:2|G5:1.5 F#5:.5 E5:2|G5:1 E5:1 C5:2|D5:1 G5:1 B5:1 D6:1|D6:1.5 B5:.5 F#5:2|E5:1 G5:1 C6:2|A5:3 -:1|
B5:1.5 G5:.5 E5:2|F#5:1 B5:1 D6:2|C6:1 B5:1 G5:2|D5:3 -:1|E5:1 A5:1 C6:1 E6:1|D6:2 A5:2|C6:1 B5:1 A5:1 F#5:1|G5:3 -:1'''
WOLKEN_ECHO = '-:4|-:3 D6:.5 F#6:.5|-:4|-:2 G5:.5 C6:.5 E6:1|-:4|-:3 F#6:.5 D6:.5|-:4|-:1 D5:.5 A5:.5 D6:1 G6:1|-:4|-:4|-:3 E6:.5 G6:.5|-:1 D5:.5 G5:.5 B5:1 D6:1|-:4|-:2 C6:1 G6:1|-:4|-:1 D5:.5 G5:.5 B5:1 G6:1'
def wolken(): # zwevend: harpgolven, fluit en veel lucht
    bpm = 84; b = 60 / bpm; m = Mix(16 * 4 * b); t = 0
    for i, bar in enumerate(bars(WOLKEN_AKK)):
        for c, n in bar:
            root, v = chord(c, 52); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for p in v[:4]: m.add(strings(hz(p), n * b), t * b, .17, (p % 5 - 2) * .25, .65)
            m.add(bass(hz(lo), n * b), t * b + hum(), .27, 0, .13); up = v + [x + 12 for x in v] + [x + 24 for x in v[:2]]
            for k in range(int(n * 4)): m.add(harp(hz(up[min(k % 8, 8 - k % 8 + 1) % len(up)]), 1), (t + k / 4) * b + hum(.008), .085 * vel(.12) * (1.3 if k % 8 == 0 else 1), .5 * np.sin(k * .8), .5)
            t += n
    for at, p, d in melody(WOLKEN_MEL): m.add(flute(hz(p), d * b * .96), at * b + hum(.012), .27 * vel(.04), .08, .55)
    for at, p, d in melody(WOLKEN_ECHO): m.add(celesta(hz(p), 1), at * b + hum(.01), .13 * vel(), .45, .65)
    return m.out()
NEVEL_AKK = 'Bm|G|Em|F#7|Bm|D|Em|F#7|G|D|Em|Bm|G|Em|F#7|Bm'
NEVEL_MEL = '''F#5:1 B4:1 D5:2|D5:1 B4:1 G4:2|G5:1 E5:1 B4:2|C#5:2 A#4:1 F#4:1|F#5:1 B4:1 D5:1 F#5:1|A5:1.5 F#5:.5 D5:2|E5:1 G5:1 B5:1 G5:1|F#5:3 -:1|
B5:1 G5:1 D5:2|A5:1 F#5:1 D5:2|G5:1 E5:1 B4:2|D5:1 C#5:1 B4:2|D5:1 G5:1 B5:2|G5:1 E5:1 G5:2|F#5:1 E5:1 C#5:1 A#4:1|B4:3 -:1'''
def nevel(): # spannend maar verlegen: hij is vooral bang
    bpm = 108; b = 60 / bpm; m = Mix(16 * 4 * b, 4); t = 0
    for i, bar in enumerate(bars(NEVEL_AKK)):
        c, n = bar[0]; root, v = chord(c, 54); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
        for p in v[:3]: m.add(strings(hz(p), 4 * b), t * b, .13, (p % 5 - 2) * .25, .5)
        for k in range(8): m.add(pizz(hz([lo, v[0], v[1], v[2], lo + 12, v[2], v[1], v[0]][k]), 1), (t + k / 2) * b + hum(.004), (.36 if k % 4 == 0 else .19) * vel(), -.2 + (k % 3) * .2, .25)
        for k in (1, 3): m.add(tok(520), (t + k) * b, .06, -.4, .3)
        for k in range(4): m.add(shaker(.5, .03), (t + k + .5) * b, .07, .5, .12)
        t += 4
    for at, p, d in melody(NEVEL_MEL): m.add(clarinet(hz(p), d * b * .85), at * b + hum(.006), .24 * vel(.04), .1, .4); m.add(celesta(hz(p + 12), 1), at * b + hum(.006), .06, .4, .5)
    return m.out()
def finale(): # het lied van het bos, nu met iedereen samen
    bpm = 100; b = 60 / bpm; m = Mix(16 * 4 * b); t = 0; akk = BOS_AKK.replace('A7sus|Gmaj7|F', 'A7|Gmaj7|F')
    for i, bar in enumerate(bars(akk)):
        for c, n in bar:
            root, v = chord(c, 52); lo = root - 12 if root >= 50 else root; lo = lo if lo >= 38 else lo + 12
            for p in v[:4]: m.add(strings(hz(p), n * b), t * b, .13, (p % 5 - 2) * .28, .6); m.add(strings(hz(p + 12), n * b), t * b, .09, (p % 3 - 1) * .3, .6)
            for k in range(int(n)):
                m.add(bass(hz(lo if k % 2 == 0 else (lo + 7 if lo + 7 < 54 else lo - 5)), .9 * b), (t + k) * b + hum(.004), .32, 0, .1)
                for j, p in enumerate(v[:4]): m.add(guitar(hz(p), .4), (t + k + .5) * b + j * .008, .1 * vel(), -.4, .25)
            up = v + [x + 12 for x in v]
            for k in range(int(n * 4)): m.add(harp(hz(up[[0, 2, 4, 6, 7, 5, 3, 1][k % 8] % len(up)] + 12), 1), (t + k / 4) * b + hum(.006), .05 * vel(), .45, .4)
            t += n
        for k in range(8): m.add(shaker(1 if k % 2 else .5, .035), (i * 4 + k / 2) * b, .08, .5, .12)
        for k in (0, 2.5): m.add(tok(420), (i * 4 + k) * b, .07, -.3, .25)
        if i % 8 == 0: m.add(glock(hz(midi('D7')), 1), i * 4 * b, .1, .5, .8)
    full = BOS_MEL.replace('-:4|-:4|', 'A4:.5 B4:.5 D5:1 F#5:1.5 A5:.5|B5:1 A5:.5 F#5:.5 D5:2|')
    for at, p, d in melody(full): m.add(flute(hz(p), d * b * .95), at * b + hum(.006), .24 * vel(.04), .1, .45); m.add(clarinet(hz(p - 12), d * b * .95), at * b + hum(.006), .13, -.2, .4); m.add(glock(hz(p + 12), 1), at * b + hum(.004), .07 * vel(), .4, .5)
    for at, p, d in melody(BOS_ECHO): m.add(celesta(hz(p), 1), at * b + hum(.006), .15 * vel(), -.4, .55)
    return m.out()

# ---------- natuur ----------
def loopnoise(sec, lo, hi, seed): # ruis die precies rond is
    n = int(sec * SR); r = np.random.default_rng(seed); X = np.fft.rfft(r.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (f / hi) ** 4) * (f / lo) ** 2 / (1 + (f / lo) ** 2); y = np.fft.irfft(X, n); return y / np.abs(y).max()
def wind():
    s = 24; t = T(s); w = 2 * np.pi / s; o = []
    for c in (0, 1): o.append(loopnoise(s, 90, 420, 20 + c) * (.55 + .3 * np.sin(w * 2 * t + c) + .15 * np.sin(w * 5 * t + 2)) + loopnoise(s, 1800, 5200, 30 + c) * .1 * (.5 + .5 * np.sin(w * 3 * t + 1 + c)) ** 2)
    return np.stack(o)
def chirp(kind, r):
    base = {0: 3100, 1: 2300, 2: 4100}[kind] * (1 + r.normal(0, .04)); out = []
    for k in range({0: 3, 1: 2, 2: 6}[kind]):
        d = {0: .11, 1: .24, 2: .055}[kind]; t = T(d); sw = {0: 1 + .22 * np.sin(np.pi * t / d), 1: 1.18 - .26 * t / d, 2: 1 + .16 * (t / d)}[kind]
        y = np.sin(2 * np.pi * np.cumsum(base * sw * (1 + (.12 if k % 2 else 0))) / SR) * np.sin(np.pi * t / d) ** 1.5; out += [y, np.zeros(int({0: .05, 1: .1, 2: .035}[kind] * SR))]
    return np.concatenate(out)
def vogels():
    m = Mix(26, 4); r = np.random.default_rng(5); t = .5
    while t < 25: k = int(r.integers(0, 3)); far = r.uniform(.25, 1); m.add(band(chirp(k, r), hi=2600 + 5000 * far), t, .12 * far, r.uniform(-.9, .9), 1.1 - far * .6); t += r.uniform(.5, 2.4)
    return m.out()
def water():
    s = 9; n = int(s * SR); r = np.random.default_rng(3); y = np.stack([loopnoise(s, 350, 1700, 40 + c) * .5 for c in (0, 1)])
    for _ in range(170): # borrelende druppels
        f = r.uniform(420, 1700); d = r.uniform(.03, .09); t = T(d); b = np.sin(2 * np.pi * (f * t + f * 2.2 * t * t)) * np.exp(-t * 45) * r.uniform(.05, .28); i = int(r.integers(0, n)); idx = (i + np.arange(len(b))) % n; p = r.random(); y[0, idx] += b * p; y[1, idx] += b * (1 - p)
    return y

# ---------- effecten ----------
def fx():
    def wrap(sec, parts, rev=.3):
        m = Mix(sec, 0.01)
        for y, at, v in parts: m.add(y, at, v, 0, rev)
        y = m.out(False).mean(0)[:int(sec * SR)]; return fade(y, .001, min(.15, sec * .3))
    def glide(f0, f1, d, k=1.0): t = T(d); f = f0 * (f1 / f0) ** ((t / d) ** k); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d * 1.6), .008, d * .4)
    def rustle(d, lo, hi, seed): r = np.random.default_rng(seed); t = T(d); return band(r.standard_normal(len(t)), lo, hi) * np.minimum(1, t / .008) * np.exp(-t / d * 4)
    n = lambda s: hz(midi(s)); S = {}
    for i in range(3): S[f'stap{i}'] = wrap(.14, [(rustle(.1, 700 + i * 180, 3400, 50 + i), 0, .3), (glide(130 - i * 8, 85, .05), 0, .25)], .05)
    S['jump'] = wrap(.4, [(glide(290, 560, .17, .7), 0, .34), (rustle(.09, 900, 4000, 61), 0, .1), (kalimba(n('D5'), 1), .03, .1)], .2)
    S['land'] = wrap(.25, [(glide(150, 70, .09), 0, .5), (rustle(.13, 600, 2800, 62), 0, .3)], .08)
    S['flutter'] = wrap(.9, [(rustle(.07, 500, 2600, 70 + i), i * .055, .26) for i in range(6)] + [(celesta(n(p), 1), .03 + i * .05, .15) for i, p in enumerate(('A5', 'D6', 'F#6', 'A6'))], .5)
    S['spark'] = wrap(1.3, [(celesta(n('A5'), 1), 0, .32), (celesta(n('D6'), 1), .07, .34), (celesta(n('F#6'), 1), .14, .2)], .5)
    S['note'] = wrap(1.4, [(kalimba(n('C5'), 1), 0, .6), (harp(n('C4'), 1), 0, .12)], .4)
    S['soft'] = wrap(.9, [(kalimba(n('F4'), 1), 0, .4), (kalimba(n('D4'), 1), .15, .4)], .4)
    S['splash'] = wrap(1, [(rustle(.5, 500, 5200, 80), 0, .5)] + [(glide(500 + i * 130, 900 + i * 210, .06), .12 + i * .07, .25) for i in range(6)], .3)
    S['good'] = wrap(2.4, [(harp(n(p), 1), i * .07, .34) for i, p in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'))] + [(celesta(n('D6'), 1), .45, .3), (celesta(n('F#6'), 1), .55, .2)], .5)
    S['win'] = wrap(5, [(harp(n(p), 1), i * .09, .3) for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'))] + [(strings(n(p), 2.6), .3, .3) for p in ('D4', 'F#4', 'A4', 'D5')] + [(flute(n(p), d), .75 + at, .3) for p, at, d in (('A4', 0, .28), ('D5', .3, .28), ('F#5', .6, .5), ('A5', 1.15, 1.4))] + [(glock(n(p), 1), 1.9 + i * .12, .13) for i, p in enumerate(('D6', 'F#6', 'A6', 'D7'))], .5)
    S['ui'] = wrap(.35, [(kalimba(n('A5'), 1), 0, .3)], .15)
    S['giggle'] = wrap(.8, [(glide(620 * k, 820 * k, .07), i * .085, .34) for i, k in enumerate((1, 1.19, 1.06, 1.33, 1.12))], .25)
    S['boing'] = wrap(.6, [(np.sin(2 * np.pi * np.cumsum(210 * (1 + .5 * T(.4) / .4) * (1 + .12 * np.sin(2 * np.pi * 15 * T(.4)))) / SR) * np.exp(-T(.4) * 8), 0, .55), (kalimba(n('D4'), 1), 0, .2)], .2)
    S['turn'] = wrap(1.1, [(glock(n('E6'), 1), 0, .2), (glock(n('B6'), 1), .05, .18)], .5)
    S['plop'] = wrap(.35, [(glide(480, 210, .12), 0, .45)], .25)
    S['vlieg'] = wrap(.55, [(rustle(.05, 700, 3600, 90 + i), i * .062, .2 - i * .018) for i in range(7)], .15)
    S['tik'] = wrap(.4, [(tok(1300), 0, .4), (tok(900), .07, .4), (glock(n('A5'), 1), .07, .12)], .15)
    S['toet'] = wrap(1.1, [(flute(n(p), d), at, .26) for at, d in ((0, .16), (.24, .5)) for p in ('A4', 'C5', 'F5')], .35)
    S['bubbel'] = wrap(.5, [(glide(340 + i * 90, 620 + i * 150, .07), i * .06, .28 - i * .03) for i in range(5)], .2)
    S['knikker'] = wrap(.9, [(glock(n(p), 1), i * .055 + (i % 3) * .012, .2 - i * .012) for i, p in enumerate(('C6', 'G6', 'E6', 'A5', 'D6', 'B5', 'F6', 'C6', 'G5'))], .15)
    return S

# ---------- wegschrijven ----------
def write_wav(path, x, sr=SR):
    x = np.atleast_2d(x); d = (np.clip(x.T, -1, 1) * 32767 + rng.uniform(-.5, .5, x.T.shape)).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(sr); w.writeframes(d.tobytes())
def main():
    only = sys.argv[1:]; old = open(os.path.join(OUT, '..', 'js', 'audiodata.js')).read() if only else ''
    meta = {'loops': json.loads(re.search(r'LOOPS = (.*?);', old)[1]) if only else {}, 'fx': {}}; tmp = '/tmp/ww-muziek'; os.makedirs(tmp, exist_ok=True); PRE = .5
    for name, fn, lufs, rate in (('bos', bos, -19, '112k'), ('blij', blij, -18, '112k'), ('dorp', dorp, -18.5, '112k'), ('wolk', wolk, -18.5, '112k'), ('speelgoed', speelgoed, -19, '112k'), ('feest', feest, -18, '112k'), ('blik', blikmars, -18.5, '112k'), ('zee', zee, -19, '112k'), ('zeefeest', zeefeest, -18, '112k'), ('berg', berg, -19, '112k'), ('bergfeest', bergfeest, -18, '112k'), ('wolken', wolken, -19, '112k'), ('nevel', nevel, -18.5, '112k'), ('finale', finale, -18, '112k'), ('wind', wind, -30, '64k'), ('vogels', vogels, -30, '64k'), ('water', water, -26, '64k')):
        if only and name not in only: continue
        y = fn(); y = np.stack([band(np.tile(c, 2), 32)[len(c):] for c in y]); wav = f'{tmp}/{name}.wav'; y /= np.abs(y).max() / .7; write_wav(wav, y)
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
        y *= 10 ** ((lufs - I) / 20); pk = np.abs(y).max()
        if pk > .89: y = np.tanh(y / .89 * 1.0) * .89
        L = y.shape[1]; p = int(PRE * SR); f = np.concatenate([y[:, -p:], y, y[:, :p]], 1); write_wav(wav, f)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', rate, f'{OUT}/{name}.mp3'], check=True)
        meta['loops'][name] = round(L / SR, 6); print(name, f'{L / SR:.1f}s', f'{I:.1f}->{lufs} LUFS', f'piek {pk:.2f}', f'{os.path.getsize(f"{OUT}/{name}.mp3") // 1024} kB', flush=True)
    if only: meta['fx'] = json.loads(re.search(r'FX = (.*?);', old)[1])
    s = {} if only else fx(); out = []; at = 0; R = 24000
    for k, y in s.items():
        z = np.interp(np.arange(int(len(y) * R / SR)) * SR / R, np.arange(len(y)), band(y, hi=10800)); z *= .85 / max(.85, np.abs(z).max()); meta['fx'][k] = [round(at / R, 4), round(len(z) / R, 4)]; z = np.concatenate([z, np.zeros(R // 50)]); out.append(z); at += len(z)
    if s: write_wav(f'{OUT}/effecten.wav', np.concatenate(out), R); print('effecten', f'{at / R:.1f}s', os.path.getsize(f'{OUT}/effecten.wav') // 1024, 'kB')
    open(os.path.join(OUT, '..', 'js', 'audiodata.js'), 'w').write('// Gemaakt door tools/muziek.py\nexport const LOOPS = ' + json.dumps(meta['loops']) + ';\nexport const FX = ' + json.dumps(meta['fx']) + ';\n')
if __name__ == '__main__': main()
