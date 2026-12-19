// Keeps the app working without signal. Fresh files win when the network answers in time; otherwise the saved copy is used.
const VERSION = '__VERSION__'
const FILES = __FILES__
const WAIT = 2500

// "/gym", "/gym/" and "/gym/index.html" are the same page, whichever way a server writes it.
const key = url => {
  const { origin, pathname } = new URL(url, location.origin)
  return origin + (pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/')
}
// A page reached through a redirect can't be reused for opening a page, so only its content is kept.
const plain = async response => new Response(await response.blob(), { headers: { 'Content-Type': response.headers.get('Content-Type') ?? '' } })

const store = async () => {
  const cache = await caches.open(VERSION)
  await Promise.all(FILES.map(async file => {
    const response = await fetch(file, { cache: 'reload' })
    if (!response.ok) throw new Error(`Could not save ${file}`)
    await cache.put(key(file), await plain(response))
  }))
}
const tidy = async () => {
  for (const name of await caches.keys()) if (name.startsWith('gym-') && name !== VERSION) await caches.delete(name)
}
const answer = async request => {
  const cache = await caches.open(VERSION)
  const saved = await cache.match(key(request.url))
  const network = fetch(request)
  if (!saved) return network.catch(async () => (request.mode === 'navigate' && await cache.match(key('/gym'))) || Response.error())
  const fresh = network.then(r => r.ok || r.type === 'opaqueredirect' ? r : saved, () => saved)
  return Promise.race([fresh, new Promise(done => setTimeout(done, WAIT, saved))])
}

addEventListener('install', event => event.waitUntil(store().then(() => skipWaiting())))
addEventListener('activate', event => event.waitUntil(tidy().then(() => clients.claim())))
addEventListener('fetch', event => {
  if (event.request.method === 'GET' && new URL(event.request.url).origin === location.origin) event.respondWith(answer(event.request))
})
