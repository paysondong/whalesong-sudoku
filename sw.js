const release = 'whalesong-6ace33a4f0f26595'
const prefix = 'whalesong:' + self.registration.scope + ':'
const name = prefix + release
const url = (path) => new URL(path, self.registration.scope).href
const home = url('./'),
  files = ['./', 'app.webmanifest', 'icon192.png', 'icon512.png', 'apple.png'].map(url)
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const storage = await caches.open(name)
      await Promise.all(
        files.map(async (file) => {
          const resp = await fetch(file, { cache: 'reload', credentials: 'omit' })
          if (!resp.ok || resp.redirected) throw new Error('Invalid game resource')
          if (file === home && !(await resp.clone().text()).includes(release))
            throw new Error('Unexpected page')
          await storage.put(file, resp)
        }),
      )
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (let key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('message', (event) => {
  if (event.data === 'check' && event.ports[0])
    event.waitUntil(
      caches
        .open(name)
        .then((c) => c.match(home))
        .then((r) => event.ports[0].postMessage(r ? release : false)),
    )
})
self.addEventListener('fetch', (event) => {
  let u = new URL(event.request.url)
  if (event.request.method !== 'GET' || u.origin !== self.location.origin) return
  u.search = ''
  u.hash = ''
  const key = u.href === url('index.html') ? home : u.href
  if (!files.includes(key)) return
  event.respondWith(
    caches
      .open(name)
      .then((c) => c.match(key))
      .then((hit) => hit || fetch(event.request)),
  )
})
