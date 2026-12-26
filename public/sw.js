/* global self, caches, fetch, URL, Response, Request */

const CACHE_NAME = 'sabisafe-shell-v16'
const SHELL_URLS = [
  '/',
  '/manifest.webmanifest?v=shield-16',
  '/icons/sabisafe.svg?v=shield-16',
  '/icons/sabisafe-192.png?v=shield-16',
  '/icons/sabisafe-512.png?v=shield-16',
  '/icons/sabisafe-maskable-512.png?v=shield-16',
  '/icons/sabisafe-180.png?v=shield-16',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const response = await fetch('/', { cache: 'reload' })
    const markup = await response.clone().text()
    const assets = [...markup.matchAll(/(?:src|href)="([^"#]+)"/g)]
      .map((match) => match[1])
      .filter((path) => path?.startsWith('/'))
    await cache.put('/', response)
    await cache.addAll([...new Set([...SHELL_URLS.slice(1), ...assets])].map((url) => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith('sabisafe-') && key !== CACHE_NAME).map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        const cache = await caches.open(CACHE_NAME)
        await cache.put('/', response.clone())
        return response
      } catch {
        return (await caches.match('/')) || Response.error()
      }
    })())
    return
  }

  // Manifest and icon fetches should see updated branding even on installed
  // copies; keep cached files only as the offline fallback.
  if (url.pathname === '/manifest.webmanifest' || url.pathname.startsWith('/icons/')) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-cache' })
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(request, response.clone())
          return response
        }
        return (await caches.match(request)) || response
      } catch {
        return (await caches.match(request)) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(request, response.clone())
    }
    return response
  })())
})
