// Service worker сайта: позволяет установить сайт как приложение и ускоряет повторные открытия.
// Страница — «сначала сеть» (всегда свежая версия, без сети — последняя сохранённая),
// файлы сборки (assets/*, с хешем в имени) и картинки сайта — из кеша.
// Запросы к Supabase (данные, авторизация, фото) не кешируются.
const VERSION = 'v2';
// Корень сайта (на GitHub Pages — /<repo>/), определяется по адресу самого service worker
const ROOT = new URL('./', self.location).pathname;
const STATIC_CACHE = `static-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGE_CACHE).then((c) => c.addAll([ROOT])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase, шрифты и пр. — напрямую

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(PAGE_CACHE).then((c) => c.put(ROOT, copy));
          return res;
        })
        .catch(() => caches.match(ROOT))
    );
    return;
  }

  if (url.pathname.startsWith(ROOT + 'assets/') || /\.(png|svg|webp|jpg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
      )
    );
  }
});
