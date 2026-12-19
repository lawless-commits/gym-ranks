// Runs the built offline helper against a pretend browser.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import vm from 'node:vm'

const origin = 'https://example.com'
const listeners = {}
const stores = new Map([['gym-old', new Map()], ['other', new Map()]])
let online = true
let status = 200
const fetched = []
const context = {
  URL, Response, setTimeout: (fn, ms, ...args) => setTimeout(fn, ms / 100, ...args), location: { origin },
  addEventListener: (name, fn) => { listeners[name] = fn },
  skipWaiting: () => {}, clients: { claim: () => {} },
  fetch: async request => {
    const url = request.url ?? origin + request
    fetched.push(url)
    if (online === 'slow') await new Promise(done => setTimeout(done, 500))
    if (!online) throw new TypeError('offline')
    return new Response(`fresh ${new URL(url).pathname}`, { status, headers: { 'Content-Type': 'text/html' } })
  },
  caches: {
    open: async name => {
      if (!stores.has(name)) stores.set(name, new Map())
      const store = stores.get(name)
      return { put: async (k, r) => { store.set(k, r) }, match: async k => store.get(k)?.clone() }
    },
    keys: async () => [...stores.keys()], delete: async name => stores.delete(name),
  },
}
const source = readFileSync('dist/sw.js', 'utf8')
assert(!source.includes('__'), 'the build fills in the version and files')
vm.runInNewContext(source, context)
const run = async name => { let wait; listeners[name]({ waitUntil: p => { wait = p } }); await wait }
const get = async (path, more) => {
  let reply
  listeners.fetch({ request: { url: path.startsWith('http') ? path : origin + path, method: 'GET', mode: 'navigate', ...more }, respondWith: p => { reply = p } })
  return reply && (await reply).text()
}

await run('install')
for (const url of fetched) {
  const path = `dist${new URL(url).pathname}`
  assert(existsSync(path), `${path} exists`)
}
await run('activate')
assert.deepEqual([...stores.keys()].sort().map(n => n.slice(0, 4)), ['gym-', 'othe'], 'only this app’s older copies are cleared')
assert(!stores.has('gym-old'))

status = 200
assert.equal(await get('/gym?x=1'), 'fresh /gym')
status = 503
assert.equal(await get('/gym'), 'fresh /gym', 'a broken answer falls back to the saved page')
online = false
for (const path of ['/gym', '/gym/', '/gym/index.html']) assert.equal(await get(path), 'fresh /gym')
assert.equal(await get('/style.css', { mode: 'no-cors' }), 'fresh /style.css')
assert.equal(await get('/exercises'), 'fresh /gym', 'a page that isn’t saved opens My Gym instead')
online = 'slow'
assert.equal(await get('/plan'), 'fresh /plan', 'bad signal doesn’t keep anyone waiting')
assert.equal(await get('https://elsewhere.com/a'), undefined, 'other sites are left alone')
assert.equal(await get('/gym', { method: 'POST' }), undefined)
console.log('Offline checks passed')
process.exit(0)
