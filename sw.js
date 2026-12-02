const CACHE_NAME = 'namaste-site-v36';
const APP_FILES = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.webmanifest',
  './assets/app-icon.svg',
  './assets/app-icon-192.png',
  './assets/app-icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/food/butter-chicken.jpg',
  './assets/food/chicken-biryani.png',
  './assets/food/tandoori-chicken.jpg',
  './assets/food/karaage-chilli.jpg',
  './assets/food/samosa.jpg',
  './assets/food/tomato-cheese-salad.jpg',
  './assets/food/edamame.jpg',
  './assets/food/spring-rolls.jpg',
  './assets/food/plain-naan.jpg',
  './assets/food/cheese-naan.jpg',
  './assets/food/garlic-naan.jpg',
  './assets/food/green-salad.jpg',
  './assets/food/chana-salad.jpg',
  './assets/food/chicken-salad.jpg',
  './assets/food/caesar-salad.jpg',
  './assets/food/namaste-salad.jpg',
  './assets/food/chicken-curry.jpg',
  './assets/food/keema-curry.jpg',
  './assets/food/kadai-paneer.jpg',
  './assets/food/horenso-prawn.jpg',
  './assets/food/mixed-vegetable-curry.jpg',
  './assets/namaste-logo-cropped.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
