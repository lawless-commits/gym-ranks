// Clicks through the built pages. Needs jsdom: node pages.test.mjs <folder with jsdom installed>
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { JSDOM } = createRequire(`${process.argv[2] ?? '.'}/`)('jsdom')
// Each page gets its own window; the saved log is shared, as it is in a browser.
const open = async (path, script, hash = '') => {
  const { window } = new JSDOM(readFileSync(`dist${path}/index.html`, 'utf8'), { pretendToBeVisual: true, url: `https://example.com${path}${hash}` })
  globalThis.localStorage ??= window.localStorage
  for (const [name, value] of Object.entries({ document: window.document, FormData: window.FormData, location: window.location, addEventListener: window.addEventListener.bind(window), confirm: () => true, Event: window.Event })) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true })
  await import(`./dist/${script}`)
  return window
}
delete globalThis.localStorage
await open('/plan', 'plan-form.js')

const form = document.querySelector('.planner')
const result = document.querySelector('.plan-result')
const ask = () => [...form.querySelectorAll('fieldset')].find(f => !f.hidden).querySelector('.bubble').textContent
const nextButton = form.querySelector('[data-next]')
const next = () => form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
const slide = (name, value) => { const range = form.elements[name]; range.value = value; range.dispatchEvent(new Event('input', { bubbles: true })) }
const choose = (name, value) => {
  const input = form.querySelector(`[name="${name}"][value="${value}"]`)
  input.checked = true
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

assert(!form.hidden && nextButton.disabled)
next(); assert(/experienced/.test(ask()), 'an unanswered question blocks Next')
choose('experience', 'intermediate'); assert(!nextButton.disabled); next()
choose('sex', 'female'); next()
assert(nextButton.disabled, 'a ruler has to be moved first')
slide('height', '165'); choose('unit-height', 'other'); assert.equal(form.querySelector('output[for=height]').textContent, '5′5″'); next()
slide('weight', '70.5'); choose('unit-weight', 'other'); assert.equal(form.querySelector('output[for=weight]').textContent, '155.4lb'); next()
slide('age', '12'); assert.equal(form.elements.age.value, '18', 'adults only'); slide('age', '35'); next()
form.querySelector('[data-back]').click(); assert(/How old/.test(ask()), 'Back works'); next()
choose('goal', 'strength'); next(); assert(/type of training/.test(ask()), 'no target weight for strength')
form.querySelector('[data-back]').click(); choose('goal', 'lose'); next(); assert(/target weight/.test(ask()))
assert(Number(form.elements.target.min) >= 50, 'the target stays at a healthy weight')
slide('target', '55'); slide('weeks', '4'); assert(/faster than is healthy/.test(form.querySelector('.pace').textContent))
slide('target', '66'); slide('weeks', '16'); assert(/steady, realistic/.test(form.querySelector('.pace').textContent)); next()
choose('type', 'mixed'); next()
choose('place', 'gym'); next()
assert.equal(form.querySelectorAll('[name=kit]:checked').length, 5, 'a gym fills in its usual kit')
next(); choose('length', '60'); next(); choose('days', '4'); next()
choose('diet', 'vegetarian'); choose('avoid', 'nuts'); next()
assert(/first rank/.test(ask()))
choose('lift', 'Push-up'); assert(form.elements.lifted.closest('.ruler').hidden, 'no weight for push-ups')
choose('lift', 'Bench Press'); slide('lifted', '40'); slide('reps', '8'); next()
assert(form.hidden && /Bench Press/.test(result.textContent) && /(I|II|III)$/.test(result.querySelector('.rank-title').textContent))
result.querySelector('button').click(); assert(/next milestone/.test(result.textContent) && /(more rep|kg more)/.test(result.textContent))
result.querySelector('button').click()

assert(/daily target/.test(result.textContent))
assert(!/NaN|undefined|null/.test(result.innerHTML))
assert(!/chicken|beef|salmon|tuna|peanut|almond/i.test(result.querySelector('.plan-food').textContent))
const before = result.querySelector('.plan-food').textContent
result.querySelector('[data-day]').click()
assert.notEqual(result.querySelector('.plan-food').textContent, before, 'Show another day changes the meals')
if (process.env.SHOW) console.log(result.textContent.replace(/\s+/g, ' '))
result.querySelector('[data-edit]').click()
assert(!form.hidden && result.hidden && /experienced/.test(ask()), 'Change my answers goes back to the start')
// The rest of the test counts from an empty log
const log = JSON.parse(localStorage.getItem('gym-log'))
assert.deepEqual(log.workouts[0].sets, [{ ex: 'Bench Press', kg: 40, reps: 8 }])
localStorage.setItem('gym-log', JSON.stringify({ ...log, workouts: [] }))

// ---- My Gym ----
await open('/gym', 'gym-app.js')
const gym = document.querySelector('.gym')
const $ = selector => gym.querySelector(selector)
const text = () => $('.gym-view').textContent.replace(/\s+/g, ' ')
const saved = () => JSON.parse(localStorage.getItem('gym-log'))
const go = async tab => { location.hash = tab; await new Promise(done => setTimeout(done, 20)); assert(!/NaN|undefined|null|Infinity/.test($('.gym-view').innerHTML), tab) }
const press = (action, value) => $(`[data-do="${action}"]${value === undefined ? '' : `[data-value="${value}"]`}`).click()
const set = (id, value) => {
  const input = document.getElementById(id)
  if (input.type === 'checkbox') input.checked = value
  else input.value = value
  input.dispatchEvent(new Event('change', { bubbles: true }))
}
const send = async (name, values) => {
  const target = $(`[data-form="${name}"]`)
  for (const [k, v] of Object.entries(values)) target.elements[k].value = v
  target.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
  await new Promise(done => setTimeout(done, 5))
}
globalThis.scrollTo = () => {}
const SCREENS = ['food', 'ranks', 'bodygraph', 'gallery', 'calculator', 'progress', 'profile', 'body', 'quests', 'data', 'home', 'train']
assert(!gym.hidden && /Next up: Upper/.test(text()) && /Weight loss goal/.test(text()) && /25%/.test(text()), 'home shows the saved plan')
for (const tab of SCREENS) await go(tab)
assert(/Week 1: Upper/.test(text()))

press('start', 0)
assert.equal(saved().current.items[0].ex, 'Bench Press')
press('finish'); assert(/Tick Done/.test($('.gym-message').textContent), 'nothing ticked yet')
set('kg-0-0', '60'); set('reps-0-0', '8'); set('done-0-0', true)
assert(!$('.gym-timer').hidden, 'the rest timer starts')
press('add-set', 0)
assert.equal(document.getElementById('kg-0-0').value, '60', 'typed numbers survive a redraw')
await send('add-lift', { ex: '<img src=x onerror=alert(1)>', unit: 'reps' })
assert(!$('.gym-view img[src=x]'), 'a typed name is never run as code')
await send('add-lift', { ex: 'deadlift', unit: 'reps' })
const last = saved().current.items.length - 1
assert.equal(saved().current.items[last].ex, 'Deadlift')
set(`kg-${last}-0`, '100'); set(`reps-${last}-0`, '5'); set(`done-${last}-0`, true)
press('finish')
assert(/Workout saved/.test(text()) && /Rank ups/.test(text()))
assert.deepEqual(saved().workouts[0].sets, [{ ex: 'Bench Press', kg: 60, reps: 8 }, { ex: 'Deadlift', kg: 100, reps: 5 }])
press('close-summary'); assert(/Up next ?Lower/.test(text()), 'the plan moves on to the next session')
for (const tab of SCREENS) await go(tab)
await go('ranks'); assert(/Deadlift/.test(text()) && /2 of 14 muscles/.test(text()) && /Rank 8 more exercises/.test(text()))
await go('calculator'); await send('calc', { name: 'Squat', kg: '100', reps: '5' }); assert(/^Champion I+$/.test($('.rank-title').textContent) && /more/.test($('.rank-banner').textContent))
await go('profile'); assert($('.trained.today') && /chest/.test(text())); press('month', -1); assert(!$('.today'))
await go('bodygraph')
assert(/Strongest/.test(text()) && /What each rank takes/.test(text()) && $('.standards .reached'))
assert($('[data-muscle=chest]').getAttribute('fill') !== $('[data-muscle=quads]').getAttribute('fill'), 'ranked and unranked muscles differ')
assert(/1\/4 Complete/.test(text()) && /CHEST|Chest/.test(text()) && $('.muscle-group[data-full]'), 'groups show progress, then their rank')
await go('progress'); assert(/Estimated one rep max/.test(text()) && /60 kg × 8/.test(text()))

await go('food')
await send('food', { name: 'not a food', grams: '10' }); assert.equal(saved().food.length, 0)
await send('food', { name: 'banana', grams: '200' }); assert.equal(saved().food[0].c, 46)
await send('own-food', { name: 'My soup', p: '5', c: '10', f: '2' }); await send('food', { name: 'My soup', grams: '300' })
press('log-meal', 0); assert(saved().food.length > 3)
const foods = saved().food.length
press('drop-food', 0); assert.equal(saved().food.length, foods - 1)
press('food-day', -1); assert(!/My soup/.test(text()), 'each day has its own diary')

await go('body')
const today = $('[name=date]').value
await send('measure', { value: '72', date: '2026-01-01' }); await send('measure', { value: '70', date: today }); await send('measure', { value: '71', date: today })
assert.equal(saved().body.length, 2, 'one entry a day')
assert($('.chart svg'), 'two entries draw a line')
await go('quests'); assert(/1 week in a row/.test(text()) || /1week in a row/.test(text()))

await go('data')
const csv = 'title,start_time,exercise_title,weight_kg,reps\nOld,2026-01-05 10:00:00,Squat (Barbell),100,5\nOld,2026-01-05 10:00:00,"<b>Odd</b>",10,5'
const RealFormData = globalThis.FormData
const fileOf = content => { globalThis.FormData = class { get(k) { return k === 'file' ? { text: async () => content } : 'kg' } } }
fileOf(csv); await send('import', {}); assert(/1 workout imported/.test($('.gym-message').textContent)); await send('import', {}); assert(/0 workouts imported, 1 you already had/.test($('.gym-message').textContent))
fileOf('not a backup'); await send('restore', {}); assert(/can’t be read/.test($('.gym-message').textContent)); assert.equal(saved().workouts.length, 2)
const backup = localStorage.getItem('gym-log')
fileOf(backup)
await go('progress'); assert(!$('.gym-view li b') && /<b>Odd<\/b>/.test(text()), 'imported names are shown as plain text')
await go('data'); press('wipe'); assert.equal(localStorage.getItem('gym-log'), null)
await send('restore', {}); assert.equal(saved().workouts.length, 2, 'a backup brings everything back')
globalThis.FormData = RealFormData

// ---- The front page ----
await open('/', 'home.js')
assert.equal(document.querySelector('[data-start]').getAttribute('href'), '/gym', 'someone with a log goes back to it')
const check = document.querySelector('.rank-check')
const rank = values => { for (const [k, v] of Object.entries(values)) check.elements[k].value = v; check.dispatchEvent(new Event('change', { bubbles: true })); check.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); return document.querySelector('.rank-answer').textContent }
assert.match(rank({ lift: 'Bench Press', kg: '60', reps: '8', sex: 'male', weight: '80' }), /Bench Press.*Gold I.*2 more reps to Gold II/s)
assert(/Pull-up/.test(rank({ lift: 'Pull-up', reps: '5' })) && check.elements.kg.disabled, 'no weight needed for pull-ups')
const fills = m => document.querySelector(`.body-demo .body-map [data-muscle="${m}"]`).getAttribute('fill')
assert(new Set(['chest', 'quads', 'calves', 'biceps', 'forearms'].map(fills)).size >= 4, 'the example body is a mix of ranks')
const [chest, calves] = [fills('chest'), fills('calves')]
document.querySelector('.body-demo [data-muscle=calves]').dispatchEvent(new Event('click', { bubbles: true }))
const titan = document.querySelector('.body-demo [value=Titan]')
titan.checked = true; titan.dispatchEvent(new Event('change', { bubbles: true }))
assert(fills('calves') !== calves && fills('chest') === chest, 'only the picked muscle changes')
assert.match(document.querySelector('.demo-standard').textContent, /Titan calves takes a one rep max of 184 kg on the Standing Calf Raise/)

// ---- A calculator ----
await open('/tools/plate-calculator', 'tool-form.js')
const sums = document.querySelector('.calculator')
sums.elements.total.value = '100'
sums.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
assert(/25 kg plates/.test(document.querySelector('.calculator-result').textContent))
console.log('Page checks passed')
process.exit(0)
