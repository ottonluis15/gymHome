'use strict'

const prefix = 'gymhome-shell-'
const cacheName = prefix + 'v2-catalogo-pt-1'
const shell = [
  './', './index.html', './theme.css', './catalog-data.js', './exercise-names.js', './catalog.js', './xlsx.js', './seed.js', './profile.js', './library.js', './session.js', './help.js', './app.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png'
]
const shellURLs = new Set(shell.map(path => new URL(path, self.registration.scope).href))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(shell.map(path => new Request(path, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  if (request.mode !== 'navigate' && !shellURLs.has(request.url)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const key = request.mode === 'navigate' ? './index.html' : request
    return (await cache.match(key)) || fetch(request)
  })())
})
