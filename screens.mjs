// Opens the built site in a real phone-sized browser: every page loads, nothing scrolls sideways, and it works offline.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, existsSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'

const { chromium } = createRequire(`${process.argv[2] ?? '.'}/`)('playwright')
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname
  const file = [`dist${path}`, `dist${path}/index.html`].find(f => /\.\w+$/.test(f) && existsSync(f))
  res.writeHead(file ? 200 : 404, { 'Content-Type': TYPES[file?.split('.').pop()] ?? 'text/plain' })
  res.end(file ? readFileSync(file) : '')
}).listen(0)
const origin = `http://localhost:${server.address().port}`
mkdirSync('screens', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errors = []
const open = async () => {
  const tab = await context.newPage()
  tab.on('pageerror', e => errors.push(`${tab.url()}: ${e.message}`))
  tab.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  return tab
}
const page = await open()
const shot = async (name, full = true, tab = page) => {
  const wide = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  assert(wide <= 0, `${name} scrolls sideways by ${wide}px`)
  await tab.screenshot({ path: `screens/${name}.png`, fullPage: full })
}

const paths = readdirSync('dist', { recursive: true }).filter(f => f.endsWith('index.html')).map(f => `/${f.replace(/\/?index\.html$/, '')}`)
const queue = [...paths]
const visit = async tab => {
  for (let path; (path = queue.shift());) {
    await tab.goto(origin + path, { waitUntil: 'networkidle' })
    await shot(path === '/' ? 'home' : path.slice(1).replaceAll('/', '-'), true, tab)
  }
}
await Promise.all([page, await open(), await open(), await open()].map(visit))
const person = { plan: { start: '2026-12-14', answers: { sex: 'male', goal: 'muscle', age: 30, height: 180, weight: 80, days: 4, kit: ['barbell', 'bench', 'dumbbells', 'machines', 'bar'] } }, workouts: [{ date: '2026-12-15', name: 'Upper', sets: [{ ex: 'Bench Press', kg: 80, reps: 5 }, { ex: 'Squat', kg: 120, reps: 5 }] }] }
await page.evaluate(log => localStorage.setItem('gym-log', JSON.stringify(log)), person)
for (const tab of ['home', 'food', 'train', 'ranks', 'bodygraph', 'profile', 'data']) {
  await page.goto(`${origin}/gym#${tab}`, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await shot(`app-${tab}`, false)
}
await page.setViewportSize({ width: 1280, height: 900 })
for (const path of ['', 'tools', 'exercises/chest']) {
  await page.goto(`${origin}/${path}`, { waitUntil: 'networkidle' })
  await shot(`wide-${path.replace('/', '-') || 'home'}`)
}

// The site only registers this on https, so the test does it by hand.
await page.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready })
await page.reload({ waitUntil: 'networkidle' })
await context.setOffline(true)
server.closeAllConnections(); server.close()
for (const path of ['/gym', '/plan', '/research/strength-standards']) {
  await page.goto(origin + path)
  assert(await page.locator('main').innerText(), `${path} opens offline`)
}
assert.deepEqual(errors, [])
console.log(`${paths.length} pages and the offline copy work`)
await browser.close()
