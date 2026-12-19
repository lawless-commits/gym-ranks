import { dayKey, LIBRARY, milestone, rankLabel, rankOf, rating, scoreOf } from './gym.js'
import { eating, targets, training } from './plan.js'
import { load, save } from './store.js'

const form = document.querySelector('.planner')
const result = document.querySelector('.plan-result')
const steps = [...form.querySelectorAll('fieldset')]
const next = form.querySelector('[data-next]')
const back = form.querySelector('[data-back]')
const skip = form.querySelector('[data-skip]')
const bar = form.querySelector('progress')
const count = form.querySelector('.planner-count')
let step = 0

const read = () => {
  const data = new FormData(form)
  const answers = {
    ...Object.fromEntries(['sex', 'goal', 'type', 'place', 'diet', 'experience'].map(k => [k, data.get(k)])),
    ...Object.fromEntries(['age', 'height', 'weight', 'days', 'length', 'target', 'weeks'].map(k => [k, Number(data.get(k))])),
    kit: data.getAll('kit'), avoid: data.getAll('avoid'),
  }
  return wantsTarget(answers) ? answers : { ...answers, target: 0, weeks: 0 }
}

// ---- Big numbers: the slider always holds metric, the switch only changes how it is shown ----
const SHOW = {
  cm: (v, other) => { const inches = Math.round(v / 2.54); return other ? `${Math.floor(inches / 12)}′${inches % 12}″` : `${v}<small>cm</small>` },
  kg: (v, other) => `${(other ? v * 2.20462 : v).toFixed(1)}<small>${other ? 'lb' : 'kg'}</small>`,
  years: v => `${v}`, reps: v => `${v}<small>${v === 1 ? 'rep' : 'reps'}</small>`, weeks: v => `${v}<small>weeks</small>`,
}
const paint = ruler => {
  const range = ruler.querySelector('[type=range]')
  const shown = SHOW[ruler.dataset.unit](Number(range.value), ruler.querySelector('[value=other]')?.checked)
  ruler.querySelector('output').innerHTML = shown
  range.setAttribute('aria-valuetext', shown.replace('<small>', ' ').replace('</small>', ''))
}

// ---- Target weight: only for losing fat or building muscle, and never below a healthy weight ----
const lowest = a => Math.max(35, Math.ceil(18.5 * (a.height / 100) ** 2))
const wantsTarget = a => a.goal === 'muscle' || (a.goal === 'lose' && a.weight - 1 > lowest(a))
const paceText = a => {
  const change = a.target - a.weight
  const end = new Date(Date.now() + a.weeks * 7 * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  const { capped } = targets(a)
  return `<b>Today → ${end}</b><span>${change < 0 ? 'Lose' : 'Gain'} ${Math.abs(change).toFixed(1)} kg, ${Math.abs(change / a.weight * 100).toFixed(1)}% of your bodyweight, at ${Math.abs(change / a.weeks).toFixed(2)} kg a week.</span>
    <span class="${capped ? 'pace-fast' : 'accent'}">${capped ? 'That is faster than is healthy, so your plan goes at the fastest safe pace instead. Pick more weeks to fit the date.' : 'That is a steady, realistic pace.'}</span>`
}
const setTarget = fieldset => {
  const a = read()
  const range = form.elements.target
  const [min, max, start] = a.goal === 'lose' ? [lowest(a), a.weight - 0.5, Math.max(lowest(a), Math.round(a.weight * 0.94))] : [a.weight + 0.5, Math.round(a.weight * 1.2), Math.round(a.weight * 1.04)]
  const before = Number(range.value)
  Object.assign(range, { min, max })
  range.value = fieldset.dataset.seen && before >= min && before <= max ? before : start
  fieldset.dataset.seen = 'yes'
  paint(range.closest('.ruler'))
}

const SKIPPED = { target: () => !wantsTarget(read()), rank: () => load().workouts.length > 0 }
const isSkipped = i => SKIPPED[steps[i].dataset.step]?.() ?? false
const answered = () => {
  const choices = [...steps[step].querySelectorAll('[type=radio][required]')]
  return choices.every(c => choices.some(o => o.name === c.name && o.checked)) && [...steps[step].querySelectorAll('.ruler[data-must]')].every(r => r.dataset.touched)
}
const refresh = () => {
  const { step: name } = steps[step].dataset
  next.disabled = !answered()
  if (name === 'target') steps[step].querySelector('.pace').innerHTML = paceText(read())
  if (name === 'rank') form.elements.lifted.closest('.ruler').hidden = LIBRARY.get(new FormData(form).get('lift') ?? 'Push-up').unit === 'body'
}
const show = (n, focus = true) => {
  step = n
  steps.forEach((s, i) => { s.hidden = i !== n })
  const { step: name } = steps[n].dataset
  if (name === 'target') setTarget(steps[n])
  skip.hidden = name !== 'rank'
  next.textContent = name === 'rank' ? 'Get my rank' : 'Next'
  bar.value = n + 1
  count.textContent = `Step ${n + 1} of ${steps.length}`
  refresh()
  if (focus) steps[n].querySelector('.bubble').focus()
}
const move = by => {
  let n = step + by
  while (steps[n] && isSkipped(n)) n += by
  if (steps[n]) show(n)
  else finish(false)
}

// ---- The result ----
const list = rows => `<ul class="plan-list">${rows.map(([name, amount]) => `<li><span>${name}</span><span>${amount}</span></li>`).join('')}</ul>`
const g = n => `${n.toLocaleString('en')} g`
const why = (goal, answers) => {
  if (goal.tooLightToCut) return 'Your weight is already at the low end for your height, so this plan holds your weight instead of cutting.'
  if (goal.kcal === 1200) return 'This is set at 1,200 kcal, the lowest this planner goes. Speak to a dietitian before eating less.'
  const gap = goal.kcal - goal.maintenance
  return `You burn roughly ${goal.maintenance.toLocaleString('en')} kcal a day. ${gap ? `This target is ${Math.abs(gap).toLocaleString('en')} kcal ${gap < 0 ? 'less, to lose fat' : 'more, to build'} at a steady pace.` : 'This target holds your weight.'}${goal.capped && answers.target ? ' Your date would need a faster pace than is healthy, so it may take longer.' : ''}`
}
const render = answers => {
  const goal = targets(answers)
  const split = training(answers)
  let day = 0
  const food = () => {
    const { meals, total } = eating(answers, goal, day)
    return `<div class="grid plan-grid">${meals.map(m => `<div class="card"><p class="small">${m.meal}</p><h3 class="strong">${m.dish}</h3>${list(m.foods.map(([f, n]) => [f, g(n)]))}</div>`).join('')}</div>
      <p class="small plan-total">This day adds up to about ${total.kcal.toLocaleString('en')} kcal: ${total.protein} g protein, ${total.carbs} g carbs and ${total.fat} g fat.</p>`
  }
  result.innerHTML = `<h2 tabindex="-1">Your daily target</h2>
    <div class="grid macros">${[['Calories', goal.kcal.toLocaleString('en')], ['Protein', g(goal.protein)], ['Carbs', g(goal.carbs)], ['Fat', g(goal.fat)]].map(([name, n]) => `<div class="card"><p class="figure">${n}</p><p class="small">${name}</p></div>`).join('')}</div>
    <p class="body plan-note">${why(goal, answers)}</p>
    <h2>Your split: ${split.name}</h2>
    <div class="grid plan-grid">${split.sessions.map(s => `<div class="card"><p class="small">${s.day}</p><h3 class="strong">${s.session}</h3>${list(s.lifts)}</div>`).join('')}</div>
    <p class="body plan-note">Sets × reps are shown next to each exercise. Pick a weight that leaves about two reps in the tank, and add a little once you reach the top of the range.</p>
    <h2>Your day of eating</h2>
    <div class="plan-food" aria-live="polite">${food()}</div>
    <div class="planner-buttons"><button class="button quiet" type="button" data-edit>Change my answers</button><button class="button quiet" type="button" data-day>Show another day</button><a class="button" href="/gym">Let’s go</a></div>
    <p class="small plan-note">These are estimates for healthy adults, not medical advice. Check every label if you have an allergy, and speak to a doctor or dietitian first if you are pregnant, take medication, or have a health condition or a history of an eating disorder.</p>`
  result.querySelector('[data-day]').addEventListener('click', () => { day++; result.querySelector('.plan-food').innerHTML = food() })
  result.querySelector('[data-edit]').addEventListener('click', () => { result.hidden = true; form.hidden = false; show(0) })
  form.hidden = true
  result.hidden = false
  result.querySelector('h2').focus()
}

// ---- First rank: the reveal, then what it takes to reach the next step ----
const badge = (r, size) => `<img src="/art/rank-${rankOf(r)[0].toLowerCase()}.svg" width="${size}" height="${size}" alt="">`
const reveal = (name, set, person, done) => {
  const info = LIBRARY.get(name)
  const now = rating(scoreOf(info, set, person.weight), info, person)
  const goal = milestone(name, set, person)
  const text = ({ kg, reps }) => info.unit === 'body' ? `${kg ? `+${kg} kg, ` : ''}${reps} reps` : `${kg} kg × ${reps}`
  const screen = (r, html, label, then) => {
    result.innerHTML = `<div class="reveal" style="--rank:${rankOf(r)[2]}">${html}<button class="button rank-button" type="button">${label}</button></div>`
    result.querySelector('button').addEventListener('click', then)
    result.querySelector('h2').focus()
  }
  form.hidden = true
  result.hidden = false
  screen(now, `<p class="strong">${name}</p><h2 class="rank-title" tabindex="-1">${rankLabel(now)}</h2><p class="body">Rated ${now} out of 1000</p><div class="rays">${badge(now, 220)}</div>`, 'Onwards', () => {
    if (!goal) return done()
    const steps = [[now, set], [goal.rating, goal.set]].map(([r, s]) => `<div>${badge(r, 88)}<b class="rank-name">${rankLabel(r)}</b><span>${text(s)}</span></div>`)
    screen(goal.rating, `<h2 class="milestone-title" tabindex="-1">Your next milestone</h2><p class="body">Here’s what you need to reach <b class="rank-name">${goal.label}</b></p>
      <div class="milestone"><p class="strong">${goal.change} to <span class="rank-name">${goal.label}</span></p><div class="milestone-steps">${steps.join('<span aria-hidden="true">→</span>')}</div><p class="card strong">${name}</p></div>`, 'Continue', done)
  })
}
const finish = ranked => {
  const answers = read()
  const person = { sex: answers.sex, weight: answers.weight }
  const state = { ...load(), plan: { answers, start: dayKey() }, profile: person }
  const data = new FormData(form)
  const name = data.get('lift')
  const set = { kg: ranked && LIBRARY.get(name).unit === 'kg' ? Number(data.get('lifted')) : 0, reps: Number(data.get('reps')) }
  if (ranked) state.workouts.push({ id: 1, date: dayKey(), name: 'First rank', planned: false, bw: person.weight, sets: [{ ex: name, ...set }] })
  const saved = save(state)
  const done = () => {
    render(answers)
    if (!saved) result.insertAdjacentHTML('afterbegin', '<p class="body">This device is out of storage, so your plan could not be saved.</p>')
  }
  if (ranked) reveal(name, set, person, done)
  else done()
}

// Where someone trains fills in the kit that place usually has; they can still change it.
const USUAL_KIT = { gym: ['barbell', 'bench', 'dumbbells', 'machines', 'bar'], home: [], outdoors: ['bar'] }
form.addEventListener('input', ({ target }) => {
  const ruler = target.closest('.ruler')
  if (ruler) {
    if (target.type === 'range') ruler.dataset.touched = 'yes'
    paint(ruler)
  }
  if (target.name === 'place') form.querySelectorAll('[name=kit]').forEach(box => { box.checked = USUAL_KIT[target.value].includes(box.value) })
  refresh()
})
form.addEventListener('click', ({ target }) => {
  const by = target.closest('[data-nudge]')?.dataset.nudge
  if (!by) return
  const range = target.closest('.ruler').querySelector('[type=range]')
  range.value = Number(range.value) + by * range.step
  range.dispatchEvent(new Event('input', { bubbles: true }))
})
form.addEventListener('submit', event => {
  event.preventDefault()
  if (!answered()) return
  if (steps[step].dataset.step === 'rank') finish(true)
  else move(1)
})
back.addEventListener('click', () => { if (step) move(-1); else location.href = '/gym' })
skip.addEventListener('click', () => finish(false))

// A plan made earlier opens straight away, with its answers filled in for changes.
const { plan } = load()
if (plan) {
  for (const box of form.querySelectorAll('input')) {
    const answer = plan.answers[box.name]
    if (answer === undefined) continue
    if (box.type !== 'range') box.checked = [answer].flat().map(String).includes(box.value)
    else if (answer) {
      box.value = answer
      box.closest('.ruler').dataset.touched = 'yes'
    }
  }
  if (plan.answers.target) form.querySelector('[data-step=target]').dataset.seen = 'yes'
}
form.querySelectorAll('.ruler').forEach(paint)
show(0, false)
if (plan) render(plan.answers)
else form.hidden = false
