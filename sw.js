// Block Havoc service worker: lets the game open fast, work offline, and show notifications.
// Online stuff (Firebase sign-in, friends, leaderboards) always goes to the internet.
const CACHE = 'block-havoc-v6';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

// Notifications (Firebase Cloud Messaging). If this can't load, the game still works.
try {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
                'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: "AIzaSyAdF8eiKEr4AihA4hY9j11BzMLg2dm1LDo",
    authDomain: "block-havoc-4486c.firebaseapp.com",
    projectId: "block-havoc-4486c",
    storageBucket: "block-havoc-4486c.firebasestorage.app",
    messagingSenderId: "903252412850",
    appId: "1:903252412850:web:b1554f18583bcb69fd7cab"
  });
  firebase.messaging();
} catch (e) {}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  }));
});

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // never touch Firebase / Google
  // Network first, so players always get the newest version; fall back to the saved copy offline.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
