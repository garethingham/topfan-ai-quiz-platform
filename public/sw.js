const CACHE_NAME = 'top-fan-ai-v1.0.0'
const STATIC_CACHE = 'top-fan-ai-static-v1.0.0'
const DYNAMIC_CACHE = 'top-fan-ai-dynamic-v1.0.0'

// Essential files to cache for offline functionality
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline',
  '/quiz/difficulty-select',
  '/leaderboard',
  '/_next/static/css/app/layout.css',
  '/_next/static/css/app/page.css'
]

// API endpoints that should be cached
const API_CACHE_PATTERNS = [
  '/api/artists/search',
  '/api/quiz/generate',
  '/api/leaderboard/rank'
]

// Install event - cache essential resources
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker installing...')

  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('📦 Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      }),
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker activating...')

  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('🗑️ Deleting old cache:', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      }),
      // Claim all clients immediately
      self.clients.claim()
    ])
  )
})

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return
  }

  // Skip chrome-extension and other protocol requests
  if (!url.protocol.startsWith('http')) {
    return
  }

  event.respondWith(handleRequest(request))
})

async function handleRequest(request) {
  const url = new URL(request.url)

  try {
    // Handle different types of requests with appropriate strategies

    // 1. Static assets - Cache First
    if (isStaticAsset(url.pathname)) {
      return await cacheFirst(request, STATIC_CACHE)
    }

    // 2. API calls - Network First with fallback
    if (isApiCall(url.pathname)) {
      return await networkFirstWithFallback(request)
    }

    // 3. Pages - Stale While Revalidate
    if (isPageRequest(request)) {
      return await staleWhileRevalidate(request)
    }

    // 4. Default - Network First
    return await networkFirst(request)

  } catch (error) {
    console.error('🚨 Fetch error:', error)
    return await handleOfflineFallback(request)
  }
}

// Cache First strategy for static assets
async function cacheFirst(request, cacheName = STATIC_CACHE) {
  const cachedResponse = await caches.match(request)
  if (cachedResponse) {
    return cachedResponse
  }

  const networkResponse = await fetch(request)
  if (networkResponse.ok) {
    const cache = await caches.open(cacheName)
    cache.put(request, networkResponse.clone())
  }

  return networkResponse
}

// Network First strategy with offline fallback
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request)

    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(DYNAMIC_CACHE)
      cache.put(request, networkResponse.clone())
    }

    return networkResponse
  } catch (error) {
    // Return cached version if available
    const cachedResponse = await caches.match(request)
    if (cachedResponse) {
      return cachedResponse
    }
    throw error
  }
}

// Network First with API-specific fallback
async function networkFirstWithFallback(request) {
  try {
    const networkResponse = await fetch(request)

    if (networkResponse.ok) {
      // Cache API responses for short term
      const cache = await caches.open(DYNAMIC_CACHE)
      cache.put(request, networkResponse.clone())
    }

    return networkResponse
  } catch (error) {
    // Check cache first
    const cachedResponse = await caches.match(request)
    if (cachedResponse) {
      return cachedResponse
    }

    // Return offline fallback for specific APIs
    return getApiOfflineFallback(request)
  }
}

// Stale While Revalidate for pages
async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE)
  const cachedResponse = await cache.match(request)

  // Fetch in background
  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    return networkResponse
  })

  // Return cached version immediately if available
  if (cachedResponse) {
    return cachedResponse
  }

  // Otherwise wait for network
  return await fetchPromise
}

// Handle offline fallbacks
async function handleOfflineFallback(request) {
  const url = new URL(request.url)

  // For pages, show offline page
  if (isPageRequest(request)) {
    const offlineResponse = await caches.match('/offline')
    if (offlineResponse) {
      return offlineResponse
    }
  }

  // For API calls, return appropriate offline data
  if (isApiCall(url.pathname)) {
    return getApiOfflineFallback(request)
  }

  // For other resources, try cache
  const cachedResponse = await caches.match(request)
  if (cachedResponse) {
    return cachedResponse
  }

  // Final fallback
  return new Response('Offline - Content not available', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain' }
  })
}

// Get offline fallback for API calls
function getApiOfflineFallback(request) {
  const url = new URL(request.url)

  // Artist search fallback
  if (url.pathname.includes('/api/artists/search')) {
    return new Response(JSON.stringify({
      artists: [
        { id: 'taylor-swift', name: 'Taylor Swift', image: null, genres: ['Pop'], popularity: 100 },
        { id: 'the-weeknd', name: 'The Weeknd', image: null, genres: ['R&B'], popularity: 98 },
        { id: 'drake', name: 'Drake', image: null, genres: ['Hip Hop'], popularity: 99 }
      ],
      source: 'offline-cache',
      message: 'Offline mode - showing cached artists'
    }), {
      headers: { 'Content-Type': 'application/json' }
    })
  }

  // Quiz generation fallback
  if (url.pathname.includes('/api/quiz/generate')) {
    return new Response(JSON.stringify({
      questions: [
        {
          id: 1,
          question: "What genre is this artist known for?",
          type: "multiple-choice",
          options: ["Pop", "Rock", "Hip-Hop", "Country"],
          correctAnswer: 0,
          difficulty: "easy",
          points: 10,
          category: "Genre"
        }
      ],
      source: 'offline-fallback',
      message: 'Offline mode - limited quiz functionality'
    }), {
      headers: { 'Content-Type': 'application/json' }
    })
  }

  // Leaderboard fallback
  if (url.pathname.includes('/api/leaderboard')) {
    return new Response(JSON.stringify({
      leaderboard: [],
      message: 'Offline mode - leaderboard unavailable'
    }), {
      headers: { 'Content-Type': 'application/json' }
    })
  }

  return new Response(JSON.stringify({
    error: 'Offline',
    message: 'This feature requires an internet connection'
  }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' }
  })
}

// Helper functions
function isStaticAsset(pathname) {
  return pathname.startsWith('/_next/static/') ||
         pathname.startsWith('/icons/') ||
         pathname.endsWith('.css') ||
         pathname.endsWith('.js') ||
         pathname.endsWith('.png') ||
         pathname.endsWith('.jpg') ||
         pathname.endsWith('.svg')
}

function isApiCall(pathname) {
  return pathname.startsWith('/api/')
}

function isPageRequest(request) {
  return request.headers.get('accept')?.includes('text/html')
}

// Background sync for score submissions
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync triggered:', event.tag)

  if (event.tag === 'score-submission') {
    event.waitUntil(syncScoreSubmissions())
  }
})

// Handle queued score submissions
async function syncScoreSubmissions() {
  try {
    // Get queued submissions from IndexedDB or local storage
    const queuedSubmissions = await getQueuedSubmissions()

    for (const submission of queuedSubmissions) {
      try {
        const response = await fetch('/api/leaderboard/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submission.data)
        })

        if (response.ok) {
          await removeQueuedSubmission(submission.id)
          console.log('✅ Score submitted successfully:', submission.id)
        }
      } catch (error) {
        console.error('❌ Failed to submit score:', error)
      }
    }
  } catch (error) {
    console.error('🚨 Background sync error:', error)
  }
}

// Placeholder functions for queue management
async function getQueuedSubmissions() {
  // Implementation would use IndexedDB
  return []
}

async function removeQueuedSubmission(id) {
  // Implementation would remove from IndexedDB
  console.log('Removed queued submission:', id)
}

// Handle push notifications (future feature)
self.addEventListener('push', (event) => {
  if (!event.data) return

  const data = event.data.json()
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    tag: data.tag || 'default',
    renotify: true,
    actions: [
      {
        action: 'open',
        title: 'Open App'
      },
      {
        action: 'close',
        title: 'Close'
      }
    ]
  }

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  )
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})

console.log('🚀 Top Fan AI Service Worker loaded successfully!')
