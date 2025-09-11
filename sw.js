// Service Worker for Quantum Color Forge
const CACHE_NAME = 'quantum-color-forge-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/pages/projects.html',
  '/pages/generator.html',
  '/pages/export.html',
  '/pages/settings.html',
  '/assets/css/main.css',
  '/assets/js/main.js',
  '/assets/js/color-state.js',
  '/assets/js/ui-renderer.js',
  '/assets/js/color-utils.js',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&family=Cairo:wght@300;400;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('Service Worker: Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activation complete');
      return self.clients.claim();
    })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http requests
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          console.log('Service Worker: Serving from cache', event.request.url);
          return response;
        }

        console.log('Service Worker: Fetching from network', event.request.url);
        return fetch(event.request).then((response) => {
          // Don't cache if not a valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
      .catch(() => {
        // Return offline page for navigation requests
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

// Background sync for saving palettes when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-palette') {
    console.log('Service Worker: Background sync for palette');
    event.waitUntil(syncPalettes());
  }
});

// Push notifications for palette sharing
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'تم مشاركة لوحة ألوان جديدة معك',
    icon: '/assets/images/icon-192x192.png',
    badge: '/assets/images/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'استكشاف',
        icon: '/assets/images/action-explore.png'
      },
      {
        action: 'close',
        title: 'إغلاق',
        icon: '/assets/images/action-close.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Quantum Color Forge', options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification click received');
  
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Helper function to sync palettes
async function syncPalettes() {
  try {
    // Get pending palettes from IndexedDB
    const db = await openDB();
    const transaction = db.transaction(['pendingPalettes'], 'readonly');
    const store = transaction.objectStore('pendingPalettes');
    const pendingPalettes = await store.getAll();

    // Sync each palette
    for (const palette of pendingPalettes) {
      try {
        await fetch('/api/palettes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(palette)
        });

        // Remove from pending after successful sync
        const deleteTransaction = db.transaction(['pendingPalettes'], 'readwrite');
        const deleteStore = deleteTransaction.objectStore('pendingPalettes');
        await deleteStore.delete(palette.id);
      } catch (error) {
        console.error('Failed to sync palette:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Helper function to open IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('QuantumColorForgeDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

