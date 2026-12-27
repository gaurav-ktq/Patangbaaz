const CACHE = 'patangbaaz-v3';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.json',
  ...['ui', 'art', 'game', 'data', 'save', 'audio'].map(n => `src/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Network first so updates show up; cache is the offline fallback.
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
