// Offline spelen. Online wordt eerst de nieuwste versie opgehaald, anders de bewaarde.
const CACHE = 'ww-v14';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['main', 'input', 'save', 'audio', 'world', 'render', 'level', 'characters', 'ui', 'gl', 'art', 'symbols', 'audiodata', 'kern', 'vallei', 'art-vallei', 'render-vallei', 'zee', 'art-zee', 'render-zee', 'characters-zee', 'berg', 'art-berg', 'render-berg', 'characters-berg', 'klim', 'wolk', 'art-wolk', 'render-wolk', 'characters-wolk'].map((f) => `js/${f}.js`),
  'audio/effecten.wav', ...['bos', 'blij', 'dorp', 'wolk', 'speelgoed', 'feest', 'blik', 'zee', 'zeefeest', 'berg', 'bergfeest', 'wolken', 'nevel', 'finale', 'wind', 'vogels', 'water'].map((f) => `audio/${f}.mp3`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // geluid verandert zelden: meteen uit de bewaarde bestanden, spaart data
  if (e.request.url.includes('/audio/')) { e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))); return; }
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
