/* Service worker sederhana agar aplikasi tetap terbuka saat offline (aktif hanya di GitHub Pages). */
var CACHE = 'skd-v5';
var FILES = ['./', 'index.html', 'css/app.css', 'js/data-soal.js', 'js/data-soal-tambahan.js', 'js/data-materi.js', 'js/data-formasi.js', 'js/data-sscasn.js', 'js/data-persaingan.js', 'js/data-fd.js', 'js/fx.js', 'js/app.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); })); });
self.addEventListener('fetch', function (e) { e.respondWith(fetch(e.request).catch(function () { return caches.match(e.request); })); });
