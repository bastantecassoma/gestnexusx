// Service worker para GestNexus (desktop/PWA) - suporta offline (shell) e online.
const CACHE = 'gestnexus-shell-v1'
const OFFLINE_URL = '/offline.html'
const PRECACHE = [
  '/',
  '/offline.html',
  '/loading.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
]

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await Promise.all(PRECACHE.map(async (url) => {
      try { await cache.add(url) } catch (e) { /* ignore */ }
    }))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

function isApi(reqUrl) {
  return reqUrl.pathname.startsWith('/api') || reqUrl.pathname.startsWith('/_next/webpack-hmr') || reqUrl.pathname.startsWith('/ws') || reqUrl.pathname.startsWith('/_events') || reqUrl.pathname.startsWith('/_internal')
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // API / realtime: network only
  if (isApi(url)) return

  // Next static assets: cache-first
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.match(/\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|ttf|css|js)$/)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE)
      const cached = await cache.match(req)
      if (cached) return cached
      try {
        const res = await fetch(req)
        if (res && res.ok) cache.put(req, res.clone())
        return res
      } catch (e) {
        return cached || Response.error()
      }
    })())
    return
  }

  // Navigation/pages: network-first, fallback to cache, then offline page
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req)
        if (res && res.ok) {
          const cache = await caches.open(CACHE)
          cache.put(req, res.clone())
        }
        return res
      } catch (e) {
        const cache = await caches.open(CACHE)
        const cached = await cache.match(req) || await cache.match('/')
        return cached || await cache.match(OFFLINE_URL) || new Response('Offline', { status: 503 })
      }
    })())
    return
  }

  // Default: network-first
  event.respondWith((async () => {
    try {
      const res = await fetch(req)
      if (res && res.ok) {
        const cache = await caches.open(CACHE)
        cache.put(req, res.clone())
      }
      return res
    } catch (e) {
      const cache = await caches.open(CACHE)
      const cached = await cache.match(req)
      return cached || Response.error()
    }
  })())
})
