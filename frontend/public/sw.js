// NALUM service worker: makes the site installable, shows an offline page,
// and handles push notifications.
const CACHE_NAME = 'nalum-v2';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [OFFLINE_URL, '/android-chrome-192x192.png'];

const DEFAULT_ICON = '/android-chrome-192x192.png';
const DEFAULT_BADGE = '/icons/badge-96x96.png';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Page loads always go to the network, so a deploy shows up on the next open.
// Only when the network fails do we fall back to the offline page.
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(OFFLINE_URL).then((response) => response || Response.error())
    )
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }

  const options = {
    body: data.body || 'You have a new notification',
    icon: data.icon || DEFAULT_ICON,
    badge: data.badge || DEFAULT_BADGE,
    data: data.data || {},
    requireInteraction: false,
    vibrate: [200, 100, 200],
    tag: data.tag || 'default',
  };

  event.waitUntil(
    self.registration
      .showNotification(data.title || 'NSUT Alumni Network', options)
      .catch((error) => console.error('Failed to show notification:', error))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = new URL(event.notification.data?.url || '/', self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clientList) => {
      const exact = clientList.find((client) => client.url === urlToOpen);
      if (exact) return exact.focus();

      // Reuse an open NALUM window (the installed app) and move it to the page.
      const open = clientList.find((client) => new URL(client.url).origin === self.location.origin);
      if (open) {
        const focused = await open.focus();
        return 'navigate' in focused ? focused.navigate(urlToOpen) : focused;
      }

      return self.clients.openWindow ? self.clients.openWindow(urlToOpen) : undefined;
    })
  );
});
