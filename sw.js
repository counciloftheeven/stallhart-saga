/* ═══════════════════════════════════════════════════════════════
   STALLHART DESTANI — Progressive Web App Service Worker (sw.js)
   ---------------------------------------------------------------
   Çevrimdışı okuma, kritik wiki sayfaları, varlık önbelleği
   ve kesintisiz roman deneyimi.
   ═══════════════════════════════════════════════════════════════ */
'use strict';

const CACHE_NAME = 'stallhart-v28';
const MAX_CACHE_ENTRIES = 140;

// Önbellek üst sınırı koruması (Cache Eviction / FIFO)
async function limitCacheSize(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      const toDelete = keys.length - maxItems;
      for (let i = 0; i < toDelete; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch (e) {
    console.warn('[PWA SW] Cache trim error:', e);
  }
}

// Büyük harita görselleri (önbelleğe alınmaz, doğrudan ağdan çekilir)
function isLargeImage(pathname) {
  const p = pathname.toLowerCase();
  return p.includes('siyasi_harita') || p.includes('/maps/') || p.includes('harita00');
}

// Çekirdek varlıklar ve kritik wiki sayfaları
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/oku.html',
  '/bolumler.html',
  '/karakterler.html',
  '/karakter-sablon.html',
  '/haneler.html',
  '/hane-detay.html',
  '/krallik-detay.html',
  '/tanrilar.html',
  '/tanri-detay.html',
  '/lore.html',
  '/eyalet-detay.html',
  '/kurumlar.html',
  '/hukumdarlar.html',
  '/inanc.html',
  '/halklar.html',
  '/lisan.html',
  '/canavar-detay.html',
  '/olay-detay.html',
  '/harita.html',
  '/sozler.html',
  '/hiyerarsi.html',
  '/soy-agaci.html',
  '/forum.html',
  '/forum-kategori.html',
  '/forum-konu.html',
  '/hakkinda.html',
  '/iletisim.html',
  '/gizlilik-politikasi.html',
  '/404.html',
  '/assets/css/styles.css',
  '/assets/css/styles.css?v=4.3',
  '/assets/css/wiki-article.css',
  '/assets/css/wiki-article.css?v=1.3',
  '/assets/css/kurultay.css',
  '/assets/css/kurultay.css?v=3.2',
  '/assets/css/community.css',
  '/assets/css/community.css?v=3.2',
  '/assets/css/harita.css',
  '/assets/css/harita.css?v=3.8',
  '/assets/css/familytree.css',
  '/assets/css/familytree.css?v=3.3',
  '/assets/js/router.js',
  '/assets/js/router.js?v=3.2',
  '/assets/js/config.js',
  '/assets/js/config.js?v=3.2',
  '/assets/js/patches.js',
  '/assets/js/patches.js?v=3.2',
  '/assets/js/wiki.js',
  '/assets/js/wiki.js?v=3.5',
  '/assets/js/wiki-article.js',
  '/assets/js/wiki-article.js?v=1.3',
  '/assets/js/sw-rich.js',
  '/assets/js/sw-rich.js?v=1.0',
  '/assets/js/icons.js',
  '/assets/js/icons.js?v=2.0',
  '/assets/js/community.js',
  '/assets/js/community.js?v=3.2',
  '/assets/js/community-divan.js',
  '/assets/js/community-suggest.js',
  '/assets/js/kurultay.js',
  '/assets/js/kurultay.js?v=3.2',
  '/assets/js/kurultay-seed.js',
  '/assets/js/kurultay-seed.js?v=3.2',
  '/assets/js/familytree.js',
  '/assets/js/familytree.js?v=3.3',
  '/assets/js/harita.js',
  '/assets/js/harita.js?v=3.8',
  '/assets/js/travel-calc.js',
  '/assets/js/travel-calc.js?v=1.1',
  '/data/book.json',
  '/data/chapters.json',
  '/data/characters.json',
  '/data/houses.json',
  '/data/kingdoms.json',
  '/data/geography.json',
  '/data/lore.json',
  '/data/quotes.json',
  '/data/hierarchy.json',
  '/data/language.json',
  '/data/creatures.json',
  '/data/familytree.json',
  '/assets/images/SIYASI_HARITA00.webp',
  '/data/rulers.json',
  '/assets/images/logo-stallhart.png',
  '/assets/images/logo-stallhart-240w.webp',
  '/manifest.json',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/favicon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.all(
        PRECACHE_ASSETS.map(url =>
          cache.add(url).catch(err => {
            console.warn('[PWA SW] Precache optional warning for ' + url + ':', err);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Supabase ve harici API isteklerini doğrudan ağa bırak
  // (api.github.com: Sayfa Editörü'nün okuma istekleri ASLA önbelleğe alınmamalı)
  if (url.origin.includes('supabase.co') || url.hostname === 'api.github.com') {
    return;
  }

  // Kitap ve Evren Verileri (/data/*.json): Cache First + Arka Planda Güncelle (Tam Çevrimdışı Okuma)
  if (url.pathname.startsWith('/data/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        const fetchPromise = fetch(req).then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return networkResponse;
        }).catch(() => null);

        return cached || fetchPromise || caches.match('/data/chapters.json');
      })
    );
    return;
  }

  // HTML Sayfaları: Network First, Çevrimdışında Önbellekten Sun
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then(response => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => {
          return caches.match(req, { ignoreSearch: true }).then(cached => {
            if (cached) return cached;
            return caches.match('/index.html') || caches.match('/oku.html');
          });
        })
    );
    return;
  }

  // Büyük harita görsellerini önbelleğe alma — doğrudan ağdan sun (hafıza taşmasını önler)
  if (isLargeImage(url.pathname)) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Betik ve Stil Varlıkları (.js, .css): Network-First, Çevrimdışında Önbellekten Sun
  if (/\.(?:js|css)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then(async cache => {
              await cache.put(req, responseToCache);
              limitCacheSize(CACHE_NAME, MAX_CACHE_ENTRIES);
            });
          }
          return networkResponse;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Diğer Statik Varlıklar (Görseller, Fontlar): Stale-While-Revalidate
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cachedResponse => {
      const fetchPromise = fetch(req).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(async cache => {
            await cache.put(req, responseToCache);
            limitCacheSize(CACHE_NAME, MAX_CACHE_ENTRIES);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
