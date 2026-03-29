// ============================================================
// Service Worker — Calendrier Administratif IA
// Permet : mode hors-ligne, cache intelligent, notifications
// ============================================================

const CACHE_NAME = 'caladmin-v1.2';
const OFFLINE_URL = '/calendrier-admin/offline.html';

// Fichiers à mettre en cache immédiatement
const PRECACHE_URLS = [
  '/calendrier-admin/',
  '/calendrier-admin/index.html',
  '/calendrier-admin/offline.html',
  '/calendrier-admin/manifest.json',
  // Ajouter ici vos fichiers CSS et JS
  // '/calendrier-admin/style.css',
  // '/calendrier-admin/app.js',
];

// ---- INSTALLATION ----
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pré-cache des ressources');
      return cache.addAll(PRECACHE_URLS);
    })
  );
  self.skipWaiting();
});

// ---- ACTIVATION (nettoyage des anciens caches) ----
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Suppression ancien cache:', name);
            return caches.delete(name);
          })
      );
    })
  );
  self.clients.claim();
});

// ---- FETCH (stratégie : réseau d'abord, puis cache) ----
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes non-GET
  if (event.request.method !== 'GET') return;

  // Ignorer les requêtes vers des APIs externes
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Mettre en cache la réponse fraîche
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Réseau indisponible → servir depuis le cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // Si la page n'est pas en cache, afficher la page hors-ligne
          if (event.request.mode === 'navigate') {
            return caches.match(OFFLINE_URL);
          }
          return new Response('Hors ligne', {
            status: 503,
            statusText: 'Service Unavailable',
          });
        });
      })
  );
});

// ---- NOTIFICATIONS (alarmes programmées) ----
self.addEventListener('push', (event) => {
  let data = { title: 'Calendrier Admin', body: 'Nouvelle notification' };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body || 'Vous avez une échéance à venir',
    icon: '/calendrier-admin/icons/icon-192.png',
    badge: '/calendrier-admin/icons/icon-72.png',
    vibrate: [200, 100, 200],
    tag: data.tag || 'caladmin-notif',
    renotify: true,
    data: {
      url: data.url || '/calendrier-admin/',
    },
    actions: [
      { action: 'voir', title: 'Voir le calendrier' },
      { action: 'fermer', title: 'Fermer' },
    ],
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// ---- CLIC SUR NOTIFICATION ----
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'fermer') return;

  const urlToOpen = event.notification.data?.url || '/calendrier-admin/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Si l'app est déjà ouverte, la focus
      for (const client of clientList) {
        if (client.url.includes('/calendrier-admin/') && 'focus' in client) {
          return client.focus();
        }
      }
      // Sinon ouvrir un nouvel onglet
      return clients.openWindow(urlToOpen);
    })
  );
});

// ---- ALARMES LOCALES (via setTimeout simulé) ----
// Le vrai système d'alarmes utilise l'API Notification côté client
// Ce listener gère les messages du thread principal
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_ALARM') {
    const { title, body, delay, tag } = event.data;
    setTimeout(() => {
      self.registration.showNotification(title, {
        body: body,
        icon: '/calendrier-admin/icons/icon-192.png',
        badge: '/calendrier-admin/icons/icon-72.png',
        vibrate: [200, 100, 200],
        tag: tag || 'alarm-' + Date.now(),
        data: { url: '/calendrier-admin/' },
      });
    }, delay);
  }
});
