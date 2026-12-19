// The My Gym page: draws each tab from the saved log and handles every button and form on it.
import { addDays, bests, clamp, clean, dayKey, daysBetween, esc, experience, exportCsv, foodTotals, GROUPS, history, importCsv, LIBRARY, lift, MAIN_LIFT, MEASURES, milestone, mondayOf, MUSCLES, nextTier, nextWeight, quests, rankLabel, rankOf, RANKS, rating, ratings, readScheme, scoreOf, standards, volume, weekStreak, weekTotals, withoutDoubles } from './gym.js'
import { figure, groupIcon, onBody, UNRANKED } from './body.js'
import { eating, FOODS, targets, training } from './plan.js'
import { load, onOtherTab, save as store, wipe } from './store.js'

const root = document.querySelector('.gym')
const view = root.querySelector('.gym-view')
const message = root.querySelector('.gym-message')
const timer = root.querySelector('.gym-timer')
const links = [...root.querySelectorAll('.gym-nav a')]

let state = load()
const ui = { food: dayKey(), lift: '', measure: 'Bodyweight', summary: null, mealDay: 0, month: dayKey().slice(0, 7), calc: null }

// Per 100 g, on top of the foods the meal planner uses: protein, carbs, fat.
const MORE_FOODS = [['Milk, semi-skimmed', 3.5, 4.8, 1.7], ['Cheddar cheese', 25, 1, 33], ['Butter', 1, 0, 81], ['White bread', 9, 49, 3], ['Cooked noodles', 4.5, 25, 2], ['Cornflakes', 8, 84, 1], ['Muesli', 10, 66, 6], ['Maize porridge (pap)', 2, 20, 0.5], ['Apple', 0.3, 14, 0.2], ['Orange', 0.9, 12, 0.1], ['Grapes', 0.7, 18, 0.2], ['Mango', 0.8, 15, 0.4], ['Tomato', 0.9, 3.9, 0.2], ['Carrot', 0.9, 10, 0.2], ['Broccoli', 2.8, 7, 0.4], ['Baked beans', 5, 15, 0.5], ['Pork chop, cooked', 27, 0, 14], ['Steak, cooked', 27, 0, 12], ['Chicken thigh, cooked', 25, 0, 11], ['White fish, cooked', 22, 0, 1], ['Prawns, cooked', 24, 0, 0.5], ['Biltong', 55, 2, 5], ['Ham', 18, 2, 5], ['Pizza', 11, 33, 10], ['Chips', 3.4, 41, 15], ['Burger in a bun', 13, 24, 12], ['Crisps', 6, 53, 34], ['Milk chocolate', 8, 59, 30], ['Biscuits', 6, 65, 22], ['Ice cream', 3.5, 24, 11], ['Honey', 0.3, 82, 0], ['Sugar', 0, 100, 0], ['Cola', 0, 10.6, 0], ['Orange juice', 0.7, 10, 0.2], ['Hummus', 8, 14, 10], ['Mayonnaise', 1, 1, 75]]
const foodList = () => [...state.foods.map(f => [f.name, f.p, f.c, f.f]), ...Object.values(FOODS), ...MORE_FOODS]

// ---- Small helpers ----
const num = (n, digits = 0) => n.toLocaleString('en', { maximumFractionDigits: digits })
const nice = (key, options = { day: 'numeric', month: 'short' }) => new Date(`${key}T12:00`).toLocaleDateString('en-GB', options)
const say = text => { message.textContent = text }
const save = () => { if (!store(state)) say('This device is out of storage, so the last change was not saved. Download a backup from your profile.') }
const person = () => {
  const base = state.profile ?? (state.plan && { sex: state.plan.answers.sex, weight: state.plan.answers.weight })
  const weighed = state.body.filter(b => b.kind === 'Bodyweight').sort((a, b) => a.date.localeCompare(b.date)).at(-1)
  return base ? { ...base, weight: weighed?.value || base.weight } : null
}
const goal = () => state.plan && targets({ ...state.plan.answers, weight: person().weight, from: state.plan.answers.weight })
const unitText = { kg: 'kg', body: 'kg', reps: 'reps', sec: 'sec', min: 'min' }
const isWeight = unit => unit === 'kg' || unit === 'body'
const setText = ({ ex, kg, reps }) => ({ kg: `${num(kg, 2)} kg × ${reps}`, body: kg ? `+${num(kg, 2)} kg × ${reps}` : `${reps} reps`, reps: `${reps} reps`, sec: `${reps} sec`, min: `${num(reps, 1)} min` })[lift(ex, state.custom).unit]
const bestText = (name, score) => { const { unit } = lift(name, state.custom); return `${num(score, 1)} ${unitText[unit]}` }
const card = (html, extra = '') => `<div class="card ${extra}">${html}</div>`
const list = rows => `<ul class="plan-list">${rows.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul>`
const button = (label, action, value = '', quiet = false) => `<button class="button${quiet ? ' quiet' : ''}" type="button" data-do="${action}" data-value="${esc(value)}">${label}</button>`
const remove = (label, action, value) => `<button class="remove" type="button" data-do="${action}" data-value="${esc(value)}" aria-label="${esc(label)}">✕</button>`
const input = (name, label, extra) => `<label><span class="small">${label}</span><input name="${name}" ${extra}></label>`
const bar = (value, most, label) => `<progress value="${Math.min(value, most)}" max="${most || 1}" aria-label="${esc(label)}"></progress>`
const rankPill = r => `<b class="rank-name" style="--rank:${rankOf(r)[2]}">${rankLabel(r)}</b>`
const badge = (r, size = 88) => `<img src="/art/rank-${rankOf(r)[0].toLowerCase()}.svg" width="${size}" height="${size}" alt="">`
const link = (label, hash, quiet = false) => `<a class="button${quiet ? ' quiet' : ''}" href="#${hash}">${label}</a>`
const ring = (value, most, label) => `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}"><circle cx="50" cy="50" r="42"/><circle class="ring-on" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${Math.min(100, most ? value / most * 100 : 0)} 100"/><text x="50" y="57">${Math.round(most ? value / most * 100 : 0)}%</text></svg>`
const empty = text => `<p class="body">${text}</p>`

const chart = (points, unit) => {
  if (points.length < 2) return empty(points.length ? `First entry: ${num(points[0].value, 1)} ${unit} on ${nice(points[0].date)}. Add another day to see a line.` : 'Nothing logged yet.')
  const values = points.map(p => p.value)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const span = Math.max(1, daysBetween(points[0].date, points.at(-1).date))
  const at = p => `${(daysBetween(points[0].date, p.date) / span * 100).toFixed(2)} ${(95 - (high === low ? 0.5 : (p.value - low) / (high - low)) * 90).toFixed(2)}`
  const path = points.map(at).join('L')
  return `<div class="chart" role="img" aria-label="From ${num(values[0], 1)} to ${num(values.at(-1), 1)} ${unit}, lowest ${num(low, 1)}, highest ${num(high, 1)}">
    <span class="small">${num(high, 1)} ${unit}</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="M${path}L100 100L0 100Z"/><path class="line" d="M${path}"/></svg><span class="small">${num(low, 1)} ${unit}</span>
    <span class="chart-dates small"><span>${nice(points[0].date)}</span><span>${nice(points.at(-1).date)}</span></span></div>`
}

// Front and back; each muscle takes the colour of its rank, and grey means no ranked lift yet.
const bodyMap = muscles => {
  const colour = m => muscles.has(m) ? onBody(rankOf(muscles.get(m))) : UNRANKED
  const side = (name, label) => `<figure><svg viewBox="0 0 200 448" aria-hidden="true">${figure(name, colour)}</svg><figcaption class="small">${label}</figcaption></figure>`
  return `<div class="body-map">${side('front', 'Front')}${side('back', 'Back')}</div>
    <ul class="legend small">${[['Not ranked', UNRANKED], ...RANKS.map(r => [r[0], onBody(r)])].map(([name, c]) => `<li style="--rank:${c}">${name}</li>`).join('')}</ul>`
}
const title = name => name[0].toUpperCase() + name.slice(1)
const toNext = r => {
  const [, from] = rankOf(r)
  const next = nextTier(r)
  return `${bar(r - from, (RANKS.find(([, start]) => start > r)?.[1] ?? 1000) - from, 'Progress to the next rank')}<small>${next ? `${next.from - r} to go until ${next.label}` : 'Top rank'}</small>`
}
// A group shows how many of its muscles are ranked, and takes on its average rank once they all are.
// The standard for every rank of one muscle, for this person, on their best lift for it or else its main one.
const standardList = (m, lifts, me) => {
  const best = lifts.find(l => l.muscle === m)
  const name = best?.name ?? MAIN_LIFT[m]
  const unit = LIBRARY.get(name).unit
  return `<details class="standards"><summary>What each rank takes</summary><p class="small">${name}, ${unit === 'kg' ? `one rep max${/Dumbbell/.test(name) ? ' in each hand' : ''}` : 'reps in one set'}, at ${num(me.weight, 1)} kg bodyweight</p>
    <ol>${standards(name, me).map(s => `<li${best && best.rating >= s.from ? ' class="reached"' : ''} style="--rank:${s.colour}"><b class="rank-name">${s.rank}</b><span>${s.text}${best && best.rating >= s.from ? '<span class="sr-only">, reached</span>' : ''}</span></li>`).join('')}</ol></details>`
}
const muscleGroups = (muscles, lifts, me) => `<div class="muscle-groups">${Object.entries(GROUPS).map(([group, list]) => {
  const ranked = list.filter(m => muscles.has(m))
  const full = ranked.length === list.length && rankOf(ranked.reduce((sum, m) => sum + muscles.get(m), 0) / list.length)
  return `<details class="muscle-group"${full ? ` data-full style="--rank:${full[2]}"` : ''}><summary>${groupIcon(group, list)}<span><b>${group}</b><small>${full ? `<b class="rank-name">${full[0].toUpperCase()}</b>` : `${ranked.length}/${list.length} Complete`}</small></span><svg class="chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.500l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
    <ul>${list.map(m => `<li><div class="split"><span>${title(m)}</span><span>${muscles.has(m) ? `${rankPill(muscles.get(m))} ${muscles.get(m)}` : 'Not ranked yet'}</span></div>${muscles.has(m) ? toNext(muscles.get(m)) : `<small>Log ${[...LIBRARY].filter(([, l]) => l.muscle === m && l.top).slice(0, 2).map(([n]) => n).join(' or ')} to rank it</small>`}${standardList(m, lifts, me)}</li>`).join('')}</ul></details>`
}).join('')}</div>`

// ---- Train ----
const week = () => Math.max(0, Math.floor(daysBetween(state.plan.start, dayKey()) / 7))
const easyWeek = () => week() % 4 === 3
const plannedDone = () => state.workouts.filter(w => w.planned && w.date >= state.plan.start).length

const buildSession = ({ session, lifts }) => ({
  name: session, planned: true,
  items: lifts.map(([ex, scheme]) => {
    const { sets, low, high } = readScheme(scheme, lift(ex).unit)
    const kg = nextWeight(ex, high, state.workouts, easyWeek())
    return { ex, scheme, sets: Array.from({ length: Math.max(1, sets - (easyWeek() ? 1 : 0)) }, () => ({ kg, reps: low, done: false })) }
  }),
})
const lastTime = ex => {
  const w = state.workouts.filter(x => x.sets.some(s => s.ex === ex)).sort((a, b) => b.date.localeCompare(a.date))[0]
  return w ? `Last time, ${nice(w.date)}: ${w.sets.filter(s => s.ex === ex).map(setText).join(', ')}` : 'First time logging this'
}

const setRow = (item, i, s, j) => {
  const { unit } = lift(item.ex, state.custom)
  const field = (key, label, step) => `<label><span class="small">${label}</span><input id="${key}-${i}-${j}" type="number" inputmode="decimal" min="0" max="1000" step="${step}" value="${s[key] || (key === 'kg' ? 0 : '')}" data-set="${key}" data-at="${i}-${j}"></label>`
  return `<li class="set-row"><span class="small">Set ${j + 1}</span>${isWeight(unit) ? field('kg', unit === 'body' ? 'Added kg' : 'kg', 'any') : ''}${field('reps', isWeight(unit) || unit === 'reps' ? 'Reps' : unit === 'sec' ? 'Seconds' : 'Minutes', unit === 'min' ? 'any' : 1)}
    <label class="set-done"><span class="small">Done</span><input id="done-${i}-${j}" type="checkbox" data-set="done" data-at="${i}-${j}"${s.done ? ' checked' : ''}></label>${remove(`Remove set ${j + 1} of ${item.ex}`, 'drop-set', `${i}-${j}`)}</li>`
}

const current = () => {
  const { name, items } = state.current
  return `<h2 tabindex="-1">${esc(name)}</h2>
    <div class="grid">${items.map((item, i) => card(`<div class="split"><h3 class="strong">${esc(item.ex)}</h3>${remove(`Remove ${item.ex}`, 'drop-lift', i)}</div><p class="small">${item.scheme ? `Aim for ${esc(item.scheme)}. ` : ''}${esc(lastTime(item.ex))}.</p>
      <ul class="sets">${item.sets.map((s, j) => setRow(item, i, s, j)).join('')}</ul>${button('Add set', 'add-set', i, true)}`)).join('') || card(empty('Add your first exercise below.'))}</div>
    <form class="card inline-form" data-form="add-lift">${input('ex', 'Add an exercise', 'list="lifts" maxlength="60" required autocomplete="off" placeholder="Start typing, or use your own name"')}
      <label><span class="small">If it’s your own, you log</span><select name="unit"><option value="kg">Weight and reps</option><option value="reps">Reps only</option><option value="sec">Seconds</option><option value="min">Minutes</option></select></label>
      <button class="button" type="submit">Add</button></form>
    <div class="planner-buttons">${button('Discard workout', 'discard', '', true)}${button('Finish workout', 'finish')}</div>`
}

const summary = () => {
  const s = ui.summary
  return `${card(`<p class="small">Workout saved</p><h2 tabindex="-1">${esc(s.name)}</h2>${list([['Sets', s.sets], ['Weight moved', `${num(s.volume)} kg`], ['Weeks in a row', s.streak]])}
    ${s.records.length ? `<h3 class="strong plan-note">New records</h3>${list(s.records.map(([n, v]) => [esc(n), v]))}` : ''}${s.ups.length ? `<h3 class="strong plan-note">Rank ups</h3>${list(s.ups.map(([n, r]) => [esc(n), rankPill(r)]))}` : ''}
    <div class="planner-buttons">${navigator.share ? button('Share', 'share', '', true) : ''}${button('Done', 'close-summary')}</div>`)}`
}

const train = () => {
  if (state.current) return current()
  if (ui.summary) return summary()
  if (!state.plan) return `<h2>Start training</h2><div class="grid plan-grid">${card(`<h3 class="strong">Get a plan first</h3><p class="body">Answer a few questions to get a split, a calorie target and meals. They show up here.</p><div class="planner-buttons"><a class="button" href="/plan">Build my plan</a></div>`)}${card(`<h3 class="strong">Or just train</h3><p class="body">Start with a blank workout and add exercises as you go.</p><div class="planner-buttons">${button('Start blank workout', 'start-blank', '', true)}</div>`)}</div>`
  const { name, sessions } = training(state.plan.answers)
  const next = plannedDone() % sessions.length
  return `<h2>Week ${week() + 1}: ${name}</h2>
    <p class="body">${easyWeek() ? 'This is an easy week: one set less and lighter weights, so you recover before the next build.' : 'Weights go up by themselves once you hit the top of the rep range on every set. Every fourth week is an easy one.'}</p>
    <div class="grid plan-grid">${sessions.map((s, i) => card(`<p class="small">${i === next ? '<b class="accent">Up next</b>' : s.day}</p><h3 class="strong">${s.session}</h3>${list(s.lifts)}<div class="planner-buttons">${button('Start', 'start', i, i !== next)}</div>`)).join('')}</div>
    <div class="planner-buttons">${button('Start blank workout', 'start-blank', '', true)}<a class="button quiet" href="/plan">Change my plan</a></div>`
}

// ---- Ranks ----
const profileForm = why => `<form class="card inline-form" data-form="profile"><p class="body">${why}</p>
  <label><span class="small">Gender</span><select name="sex">${[['male', 'Male'], ['female', 'Female'], ['unsaid', 'Prefer not to say']].map(([v, l]) => `<option value="${v}"${person()?.sex === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  ${input('weight', 'Bodyweight (kg)', `type="number" inputmode="decimal" min="35" max="250" step="0.1" required value="${person()?.weight ?? ''}"`)}<button class="button" type="submit">Save</button></form>`

const ranked = (heading, show) => () => {
  const me = person()
  return me ? show(ratings(state.workouts, me), me) : `<h2>${heading}</h2>${profileForm('Ranks compare your lifts with your size, so add these first.')}`
}
const PLACEMENTS = 10
const ranks = ranked('Your rank', ({ lifts, muscles, overall }) => {
  const next = nextTier(overall || 1)
  const left = PLACEMENTS - lifts.length
  return `<div class="rank-banner" style="--rank:${rankOf(overall || 1)[2]}">${lifts.length ? badge(overall, 150) : ''}<h2 class="rank-title" tabindex="-1">${lifts.length ? rankLabel(overall) : 'Not ranked yet'}</h2><p>${lifts.length ? `${left > 0 ? 'Predicted rank, r' : 'R'}ated ${overall} out of 1000 from ${muscles.size} of ${MUSCLES.length} muscles` : 'Log a bench press, squat, row or pull-up to get your first rank'}</p></div>
    ${left > 0 ? card(`<h3 class="strong">Placements</h3><p class="body">Rank ${left} more ${left === 1 ? 'exercise' : 'exercises'} to get your full rank.</p><ol class="dots" aria-hidden="true">${Array.from({ length: PLACEMENTS }, (_, i) => `<li${lifts[i] ? ` style="--rank:${rankOf(lifts[i].rating)[2]}"` : ''}></li>`).join('')}</ol>${link('Rank exercises', 'train')}`, 'placements') : card(`${bar(overall, next?.from ?? 1000, 'Progress to the next step')}<p class="small plan-note">${next ? `${next.from - overall} to go until ${next.label}` : 'You’re at the very top.'}</p>`)}
    ${lifts.length ? `<h2>Rank standings</h2>${card(list(lifts.map(l => [`${esc(l.name)}<br><small>Best estimated max ${bestText(l.name, l.best)}</small>`, `${rankPill(l.rating)}<br><small>${l.rating}</small>`])))}` : ''}
    <p class="small plan-note">The scale is this site’s own estimate, adjusted for bodyweight and gender. It isn’t an official standard.</p>`
})
// Muscles rarely keep pace with each other, so this names the strongest and the one to catch up.
const balance = muscles => {
  const order = [...muscles].sort((a, b) => b[1] - a[1])
  const open = MUSCLES.filter(m => !muscles.has(m))
  const [top, low] = [order[0], order.at(-1)]
  return order.length ? `<div class="grid plan-grid balance">${card(`<p class="small">Strongest</p><p class="strong">${title(top[0])}</p>${rankPill(top[1])}`)}${card(order.length > 1 && rankLabel(top[1]) !== rankLabel(low[1]) ? `<p class="small">Train next</p><p class="strong">${title(low[0])}</p>${rankPill(low[1])}` : open.length ? `<p class="small">Rank next</p><p class="strong">${title(open[0])}</p><small>Not ranked yet</small>` : '<p class="small">Balance</p><p class="strong">All even</p><small>Every muscle is at the same step</small>')}</div>` : ''
}
const bodygraph = ranked('Ranked bodygraph', ({ muscles, lifts }, me) => `<h2>Ranked bodygraph</h2>${card(bodyMap(muscles))}${balance(muscles)}<p class="small plan-note">Each muscle has its own rank and its own standard, so it’s normal for them to differ. Do different exercises to fill in the grey ones.</p><h2>Muscle rankings</h2>${muscleGroups(muscles, lifts, me)}`)
const gallery = ranked('Gallery', ({ lifts }) => `<h2>Gallery</h2>${lifts.length ? `<div class="gallery">${lifts.map(l => `<div class="rank-card" style="--rank:${rankOf(l.rating)[2]}"><b>${rankLabel(l.rating)}</b>${badge(l.rating, 120)}<h3 class="strong">${esc(l.name)}</h3><span>${bestText(l.name, l.best)} max</span></div>`).join('')}</div>` : card(empty('Each exercise you rank gets its own card here.'))}`)
const calculator = ranked('Rank calculator', (_, me) => {
  const names = [...LIBRARY].filter(([, l]) => l.top).map(([n]) => n).sort()
  const c = ui.calc
  const goalStep = c && milestone(c.name, c.set, me)
  return `<h2>Rank calculator</h2><form class="card inline-form" data-form="calc"><label><span class="small">Exercise</span><select name="name">${names.map(n => `<option${n === (c?.name ?? 'Bench Press') ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    ${input('kg', 'Weight (kg), or added weight for bodyweight moves', `type="number" inputmode="decimal" min="0" max="1000" step="any" required value="${c?.set.kg ?? ''}"`)}${input('reps', 'Reps', `type="number" inputmode="numeric" min="1" max="100" required value="${c?.set.reps ?? ''}"`)}<button class="button" type="submit">Get my rank</button></form>
    ${c ? `<div class="rank-banner" style="--rank:${rankOf(c.rating)[2]}">${badge(c.rating, 150)}<p class="strong">${c.name}</p><h2 class="rank-title" tabindex="-1">${rankLabel(c.rating)}</h2><p>${goalStep ? `${goalStep.change} to ${goalStep.label}` : 'That’s the top rank'}</p></div>` : ''}
    <p class="small plan-note">Worked out for your bodyweight of ${num(me.weight, 1)} kg. Nothing here is saved to your log.</p>`
})

// ---- Progress ----
const progress = () => {
  if (!state.workouts.length) return `<h2>Your progress</h2>${card(empty('Finish a workout, or import your old ones from your profile, and your charts show up here.'))}`
  const me = person()
  const best = bests(state.workouts, me, state.custom)
  const names = [...best.keys()].sort()
  if (!best.has(ui.lift)) ui.lift = state.workouts.at(-1).sets[0].ex
  const { unit } = lift(ui.lift, state.custom)
  const totals = weekTotals(state.workouts, me, state.custom)
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(mondayOf(dayKey()), (i - 7) * 7))
  const most = Math.max(1, ...weeks.map(w => totals.get(w) ?? 0))
  const shown = [...state.workouts].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  return `<h2>Progress by exercise</h2>${card(`<label><span class="small">Exercise</span><select id="lift" data-change="lift">${names.map(n => `<option${n === ui.lift ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <p class="small plan-note">${isWeight(unit) ? 'Estimated one rep max' : `Best ${unitText[unit]}`}</p>${chart(history(state.workouts, ui.lift, me, state.custom), unitText[unit])}`)}
    <h2>Weight moved each week</h2>${card(`<ul class="bars">${weeks.map(w => `<li><span class="small">${nice(w)}</span>${bar(totals.get(w) ?? 0, most, `Week of ${nice(w)}`)}<span class="small">${num(totals.get(w) ?? 0)} kg</span></li>`).join('')}</ul>`)}
    <h2>Personal records</h2>${card(list([...best].sort((a, b) => a[0].localeCompare(b[0])).map(([n, v]) => [esc(n), bestText(n, v)])))}
    <h2>Workout history</h2><div class="grid">${shown.slice(0, 30).map(w => card(`<div class="split"><div><p class="small">${nice(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p><h3 class="strong">${esc(w.name)}</h3></div>${remove(`Delete ${w.name} on ${nice(w.date)}`, 'drop-workout', w.id)}</div>${list([...new Set(w.sets.map(s => s.ex))].map(ex => [esc(ex), w.sets.filter(s => s.ex === ex).map(setText).join('<br>')]))}`)).join('')}</div>
    ${shown.length > 30 ? `<p class="small plan-note">Showing the latest 30 of ${shown.length} workouts. All of them count in your charts and ranks.</p>` : ''}`
}

// ---- Food ----
const food = () => {
  const want = goal()
  const total = foodTotals(state.food, ui.food)
  const line = (name, value, most, unit) => `<li><span class="small">${name}</span>${bar(value, most ?? value, name)}<span class="small">${num(value)}${most ? ` of ${num(most)}` : ''} ${unit}</span></li>`
  const entries = state.food.map((f, i) => ({ ...f, i })).filter(f => f.date === ui.food)
  const meals = want && eating(state.plan.answers, want, ui.mealDay).meals
  return `<h2>Food diary</h2>${card(`<div class="day-switch">${button('<span aria-hidden="true">←</span><span class="sr-only">Day before</span>', 'food-day', -1, true)}<b>${ui.food === dayKey() ? 'Today' : nice(ui.food, { weekday: 'short', day: 'numeric', month: 'short' })}</b>${button('<span aria-hidden="true">→</span><span class="sr-only">Day after</span>', 'food-day', 1, true)}</div>
      <ul class="bars">${line('Calories', total.kcal, want?.kcal, 'kcal')}${line('Protein', total.p, want?.protein, 'g')}${line('Carbs', total.c, want?.carbs, 'g')}${line('Fat', total.f, want?.fat, 'g')}</ul>
      ${want ? '' : '<p class="small plan-note"><a class="accent" href="/plan">Build a plan</a> to see your own targets here.</p>'}`)}
    <form class="card inline-form" data-form="food">${input('name', 'Food', 'list="foods" maxlength="60" required autocomplete="off" placeholder="Search foods"')}${input('grams', 'Grams', 'type="number" inputmode="decimal" min="1" max="5000" step="any" required')}<button class="button" type="submit">Add</button></form>
    ${entries.length ? card(`<ul class="plan-list">${entries.map(f => `<li><span>${esc(f.name)}<br><small>${num(f.grams)} g, ${num(f.p)} g protein</small></span><span>${num(f.p * 4 + f.c * 4 + f.f * 9)} kcal ${remove(`Remove ${f.name}`, 'drop-food', f.i)}</span></li>`).join('')}</ul>`) : ''}
    ${meals ? `<h2>From your meal plan</h2><div class="grid plan-grid">${meals.map((m, i) => card(`<p class="small">${m.meal}</p><h3 class="strong">${m.dish}</h3>${list(m.foods.map(([n, g]) => [n, `${num(g)} g`]))}<div class="planner-buttons">${button('Log this meal', 'log-meal', i, true)}</div>`)).join('')}</div><div class="planner-buttons">${button('Show other meals', 'other-meals', '', true)}</div>` : ''}
    <h2>Add your own food</h2><form class="card inline-form" data-form="own-food"><p class="body">Copy the figures per 100 g from the label, or work them out for a recipe.</p>${input('name', 'Name', 'maxlength="60" required autocomplete="off"')}${[['p', 'Protein'], ['c', 'Carbs'], ['f', 'Fat']].map(([n, l]) => input(n, `${l} (g per 100 g)`, 'type="number" inputmode="decimal" min="0" max="100" step="any" required')).join('')}<button class="button" type="submit">Save food</button></form>`
}

// ---- Body ----
const body = () => {
  const [kind, unit] = MEASURES.find(([m]) => m === ui.measure)
  const entries = state.body.map((b, i) => ({ ...b, i })).filter(b => b.kind === kind).sort((a, b) => a.date.localeCompare(b.date))
  return `<h2>Health log</h2>${card(`<label><span class="small">Measurement</span><select id="measure" data-change="measure">${MEASURES.map(([m]) => `<option${m === kind ? ' selected' : ''}>${m}</option>`).join('')}</select></label>${chart(entries, unit)}`)}
    <form class="card inline-form" data-form="measure">${input('value', `${kind} (${unit})`, `type="number" inputmode="decimal" min="0" max="${unit === '%' ? 80 : unit === 'a day' ? 200000 : 400}" step="any" required`)}${input('date', 'Date', `type="date" required max="${dayKey()}" value="${dayKey()}"`)}<button class="button" type="submit">Save</button></form>
    ${entries.length ? card(`<ul class="plan-list">${[...entries].reverse().slice(0, 30).map(b => `<li><span>${nice(b.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><span>${num(b.value, 1)} ${unit} ${remove(`Remove ${kind} on ${nice(b.date)}`, 'drop-measure', b.i)}</span></li>`).join('')}</ul>`) : ''}`
}

// ---- Quests ----
const questsTab = () => {
  const { xp, level, next } = experience(state)
  const streak = weekStreak(state.workouts, dayKey())
  const thisWeek = mondayOf(dayKey())
  const board = [...weekTotals(state.workouts, person(), state.custom)].filter(([, kg]) => kg).sort((a, b) => b[1] - a[1])
  const place = board.findIndex(([w]) => w === thisWeek)
  return `<h2>Streak and level</h2><div class="grid plan-grid">${card(`<p class="figure">${streak}</p><p class="small">${streak === 1 ? 'week' : 'weeks'} in a row with a workout</p>`)}${card(`<p class="figure">Level ${level}</p>${bar(xp, next, 'Progress to the next level')}<p class="small">${num(xp)} of ${num(next)} points. Workouts give 100, food days 25 and measurement days 10.</p>`)}</div>
    <h2>Today’s quests</h2>${card(`<ul class="bars">${quests(state, dayKey(), goal()?.protein).map(q => `<li><span class="${q.done >= q.goal ? 'accent' : ''}">${q.done >= q.goal ? '✓ ' : ''}${q.name}</span>${bar(q.done, q.goal, q.name)}<span class="small">${q.done} of ${q.goal}</span></li>`).join('')}</ul>`)}
    <h2>Beat your own best week</h2>${card(board.length ? `${list(board.slice(0, 5).map(([w, kg], i) => [`${i + 1}. ${w === thisWeek ? '<b class="accent">This week</b>' : `Week of ${nice(w, { day: 'numeric', month: 'short', year: 'numeric' })}`}`, `${num(kg)} kg`]))}${place > 4 ? `<p class="small plan-note">This week is number ${place + 1} so far.</p>` : ''}` : empty('Your weeks line up here by total weight moved.'))}`
}

// ---- Home ----
const started = () => [state.plan, state.workouts.length, state.food.length, state.body.length].filter(Boolean).length
const home = () => {
  const want = goal()
  const eaten = foodTotals(state.food, dayKey())
  const me = person()
  const a = state.plan?.answers
  const { muscles } = me ? ratings(state.workouts, me) : { muscles: new Map() }
  const mini = side => `<svg viewBox="0 0 200 448" aria-hidden="true">${figure(side, m => muscles.has(m) ? onBody(rankOf(muscles.get(m))) : UNRANKED)}</svg>`
  const recent = [...state.workouts].sort((x, y) => x.date.localeCompare(y.date) || x.id - y.id).slice(-14)
  const moved = recent.map(w => volume(w, me, state.custom))
  const part = a?.target && clamp((me.weight - a.weight) / (a.target - a.weight), 0, 1)
  return `<a class="body-banner" href="#bodygraph">${mini('front')}${mini('back')}<span>See your body’s rank</span></a>
    ${started() < 4 ? `<h2>Getting started</h2><div class="card welcome"><h3 class="strong">Welcome quest</h3><p>${!state.plan ? 'Make your plan' : !state.workouts.length ? 'Finish your first workout' : !state.food.length ? 'Log your first food' : 'Record your first measurement'} to keep going.</p><div class="split"><b>${started() * 25}%</b><a class="button" href="${!state.plan ? '/plan' : !state.workouts.length ? '#train' : !state.food.length ? '#food' : '#body'}">Continue</a></div></div>` : ''}
    <h2>Rank your workout</h2><a class="start-banner" href="#train"><b>${state.current ? `Back to ${esc(state.current.name)}` : a ? `Next up: ${training(a).sessions[plannedDone() % training(a).sessions.length].session}` : 'Choose exercises'}</b><span>${state.current ? 'Continue' : 'Start'} ▸</span></a>
    <h2>Daily calories</h2>${card(want ? `<div class="calories"><p><b>${num(Math.max(0, want.kcal - eaten.kcal))}</b><small>Remaining</small></p>${ring(eaten.kcal, want.kcal, `${num(eaten.kcal)} of ${num(want.kcal)} kcal eaten`)}<p><b>${num(want.kcal)}</b><small>Target</small></p></div>${link('+ Add meal', 'food')}` : `${empty('Make a plan to get a daily target.')}<a class="button" href="/plan">Build my plan</a>`, 'stack')}
    ${a?.target ? `<h2>${a.goal === 'lose' ? 'Weight loss goal' : 'Weight gain goal'}</h2>${card(`<div class="calories"><p><b>${num(me.weight, 1)} kg</b><small>Now</small></p>${ring(part, 1, `${Math.round(part * 100)}% of the way`)}<p><b>${num(a.target, 1)} kg</b><small>${Math.max(0, a.weeks * 7 - daysBetween(state.plan.start, dayKey()))} days left</small></p></div>${link('Log my weight', 'body', true)}`, 'stack')}` : ''}
    <h2>Last 14 workouts</h2>${card(recent.length ? `<p class="small">Weight moved</p><p class="figure">${num(moved.reduce((x, y) => x + y, 0))} kg</p><div class="columns" aria-hidden="true">${moved.map(kg => `<i style="height:${Math.max(4, kg / Math.max(1, ...moved) * 100)}%"></i>`).join('')}</div>` : empty('Your workouts line up here.'))}
    ${installCard(true)}
    <h2>Discover</h2><div class="grid discover">${[['calculator', 'star', 'Rank calculator', 'Rank any set'], ['quests', 'flame', 'Streaks & quests', 'Keep it going'], ['progress', 'dumbbell', 'Analytics', 'Charts and records'], ['body', 'apple', 'Health log', '17 measurements']].map(([to, icon, name, text]) => `<a class="card" href="#${to}"><img src="/art/icon-${icon}.svg" width="40" height="40" alt=""><b>${name}</b><small>${text}</small></a>`).join('')}</div>`
}

// ---- Profile ----
const profile = () => {
  const { level } = experience(state)
  const trained = new Set(state.workouts.map(w => w.date))
  const first = `${ui.month}-01`
  const days = new Date(Number(ui.month.slice(0, 4)), Number(ui.month.slice(5)), 0).getDate()
  const blanks = daysBetween(mondayOf(first), first)
  const week = new Set(state.workouts.filter(w => daysBetween(w.date, dayKey()) < 7 && w.date <= dayKey()).flatMap(w => w.sets.map(s => lift(s.ex, state.custom).muscle)))
  const worked = side => `<svg viewBox="0 0 200 448" aria-hidden="true">${figure(side, m => week.has(m) ? '#59b9f9' : UNRANKED)}</svg>`
  const names = MUSCLES.filter(m => week.has(m))
  return `<h2>Your profile</h2><div class="grid macros">${[[level, 'Level'], [state.workouts.length, 'Workouts'], [weekStreak(state.workouts, dayKey()), 'Week streak'], [state.workouts.reduce((n, w) => n + w.sets.length, 0), 'Sets']].map(([n, l]) => card(`<p class="figure">${num(n)}</p><p class="small">${l}</p>`)).join('')}</div>
    <h2>Training calendar</h2>${card(`<div class="day-switch">${button('<span aria-hidden="true">←</span><span class="sr-only">Month before</span>', 'month', -1, true)}<b>${nice(first, { month: 'long', year: 'numeric' })}</b>${button('<span aria-hidden="true">→</span><span class="sr-only">Month after</span>', 'month', 1, true)}</div>
      <ol class="calendar">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<li class="small" aria-hidden="true">${d}</li>`).join('')}${'<li aria-hidden="true"></li>'.repeat(blanks)}${Array.from({ length: days }, (_, i) => { const key = addDays(first, i); return `<li class="day${trained.has(key) ? ' trained' : ''}${key === dayKey() ? ' today' : ''}">${i + 1}${trained.has(key) ? '<span class="sr-only"> trained</span>' : ''}</li>` }).join('')}</ol>`)}
    <h2>Last 7 days</h2>${card(`<div class="body-map">${['front', 'back'].map(side => `<figure>${worked(side)}</figure>`).join('')}</div><p class="small centre plan-note">${names.length ? `Muscles trained: ${names.join(', ')}` : 'No muscles trained yet this week'}</p>`)}`
}

// ---- On the phone ----
const isInstalled = () => Boolean(globalThis.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone)
let installer
addEventListener('beforeinstallprompt', event => { event.preventDefault(); installer = event; if (tab() === 'home') draw() })
addEventListener('appinstalled', () => { installer = null; draw() })
const INSTALL_HIDDEN = 'gym-install-hidden'
const installCard = canHide => isInstalled() || (canHide && localStorage.getItem(INSTALL_HIDDEN)) ? '' : card(`<div class="split"><h3 class="strong">Put it on your home screen</h3>${canHide ? remove('Hide this tip', 'hide-install', '') : ''}</div>
  <p class="body">It opens full screen like an app, works without signal, and your phone is less likely to clear your log.</p>${installer ? `<div class="planner-buttons">${button('Install', 'install')}</div>` : `<p class="plan-note">${/iPhone|iPad/.test(navigator.userAgent) ? 'In Safari, tap the Share button, then <b>Add to Home Screen</b>.' : 'Open your browser’s menu, then tap <b>Add to Home screen</b> or <b>Install app</b>.'}</p>`}`, 'install')

// The screen stays on during a workout. Phones drop this when you switch apps, so it's asked for again on return.
let awake
const stayAwake = async () => {
  if (state.current && document.visibilityState === 'visible') awake ??= await navigator.wakeLock?.request('screen').then(lock => { lock.addEventListener('release', () => { awake = null }); return lock }).catch(() => null)
  else if (!state.current) { awake?.release(); awake = null }
}
document.addEventListener('visibilitychange', stayAwake)

// iPhones can't vibrate from a web page, so the end of a rest also beeps. Sound has to be switched on by a tap.
let sound
const readySound = () => { sound ??= globalThis.AudioContext && new AudioContext(); sound?.resume() }
const beep = () => {
  if (!sound) return
  for (const at of [0, 0.25]) {
    const tone = sound.createOscillator()
    const level = sound.createGain()
    level.gain.value = 0.2
    tone.frequency.value = 880
    tone.connect(level).connect(sound.destination)
    tone.start(sound.currentTime + at)
    tone.stop(sound.currentTime + at + 0.15)
  }
}

// ---- Data ----
const data = () => `<h2>On your phone</h2>${isInstalled() ? card('<p class="body">Installed. It works without signal, and your log stays on this phone.</p>') : installCard()}<h2>About you</h2>${profileForm('Used for your ranks. A newer bodyweight in the Health tab replaces this one.')}
  <h2>Bring in old workouts</h2><form class="card inline-form" data-form="import"><p class="body">Export a CSV file from your old workout app, then pick it here. Workouts you already have are skipped.</p>
    ${input('file', 'CSV file', 'type="file" accept=".csv,text/csv" required')}<label><span class="small">Weights without a unit are in</span><select name="unit"><option value="kg">Kilograms</option><option value="lb">Pounds</option></select></label><button class="button" type="submit">Import</button></form>
  <h2>Save a copy</h2>${card(`<p class="body">Everything is kept in this browser on this device only. Clearing the browser’s data deletes it, so download a backup now and then.</p><div class="planner-buttons">${button('Workouts as CSV', 'export', '', true)}${button('Download backup', 'backup')}</div>`)}
  <form class="card inline-form" data-form="restore"><p class="body">Restoring a backup replaces everything that is here now.</p>${input('file', 'Backup file', 'type="file" accept=".json,application/json" required')}<button class="button quiet" type="submit">Restore</button></form>
  <h2>Delete everything</h2>${card(`<p class="body">Removes your plan, workouts, food and measurements from this device for good.</p><div class="planner-buttons">${button('Delete all my data', 'wipe', '', true)}</div>`)}`

// ---- Drawing ----
const VIEWS = { home, food, train, ranks, bodygraph, gallery, calculator, progress, profile, body, quests: questsTab, data }
// The bottom bar opens a section; a section with more than one screen shows them as tabs on top.
const SECTIONS = {
  home: [], food: [], train: [],
  ranks: [['ranks', 'Your rank'], ['bodygraph', 'Bodygraph'], ['gallery', 'Gallery'], ['calculator', 'Calculator'], ['progress', 'Analytics']],
  profile: [['profile', 'Profile'], ['body', 'Health'], ['quests', 'Quests'], ['data', 'Settings & data']],
}
const tab = () => Object.hasOwn(VIEWS, location.hash.slice(1)) ? location.hash.slice(1) : 'home'
const top = () => {
  const { xp, level, next } = experience(state)
  const streak = weekStreak(state.workouts, dayKey())
  return `<div class="gym-top"><div><b>Lv. ${level}</b>${bar(xp - (level - 1) ** 2 * 100, next - (level - 1) ** 2 * 100, 'Progress to the next level')}</div><span><img src="/art/icon-flame.svg" width="24" height="24" alt="Week streak">${streak}</span><span><img src="/art/icon-star.svg" width="24" height="24" alt="Points">${num(xp)}</span></div>`
}
const draw = focus => {
  const id = document.activeElement?.id
  const [section, screens] = Object.entries(SECTIONS).find(([name, list]) => name === tab() || list.some(([screen]) => screen === tab()))
  for (const l of links) l.hash === `#${section}` ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current')
  view.innerHTML = `${top()}${screens.length ? `<nav class="gym-tabs" aria-label="${title(section)}">${screens.map(([screen, name]) => `<a href="#${screen}"${screen === tab() ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>` : ''}${VIEWS[tab()]()}`
  const now = view.querySelector('.gym-tabs [aria-current]')
  if (now) now.parentElement.scrollLeft = now.offsetLeft - now.parentElement.offsetLeft - 16
  root.querySelector('#foods').innerHTML = tab() === 'food' ? foodList().map(([n]) => `<option value="${esc(n)}">`).join('') : ''
  root.querySelector('#lifts').innerHTML = state.current ? [...LIBRARY.keys(), ...state.custom.map(([n]) => n)].map(n => `<option value="${esc(n)}">`).join('') : ''
  if (focus) view.querySelector(focus)?.focus()
  else if (id) document.getElementById(id)?.focus()
}
const change = (text = '', focus) => { save(); say(text); draw(focus); stayAwake() }

// ---- Rest timer ----
let restEnds = 0
const tick = () => {
  const left = Math.ceil((restEnds - Date.now()) / 1000)
  timer.hidden = left <= 0
  if (left > 0) timer.querySelector('b').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  else if (restEnds) { restEnds = 0; navigator.vibrate?.([300, 100, 300]); beep(); say('Rest is over. Time for the next set.') }
}
setInterval(tick, 500)
timer.addEventListener('click', ({ target }) => {
  if (target.dataset.rest === 'more') restEnds += 30000
  if (target.dataset.rest === 'skip') restEnds = 0
  tick()
})

// ---- Buttons ----
const finish = () => {
  const { name, planned, items } = state.current
  const sets = items.flatMap(i => i.sets.filter(s => s.done && s.reps > 0).map(({ kg, reps }) => ({ ex: i.ex, kg, reps })))
  if (!sets.length) return say('Tick Done on at least one set first, or discard the workout.')
  const me = person()
  const before = bests(state.workouts, me, state.custom)
  const rated = me && new Map(ratings(state.workouts, me).lifts.map(l => [l.name, l.rating]))
  const workout = { id: Math.max(0, ...state.workouts.map(w => w.id)) + 1, date: dayKey(), name, planned, bw: me?.weight ?? 0, sets }
  state.workouts.push(workout)
  state.current = null
  restEnds = 0
  ui.summary = {
    name, sets: sets.length, volume: volume(workout, me, state.custom), streak: weekStreak(state.workouts, dayKey()),
    records: [...bests([workout], me, state.custom)].filter(([n, v]) => before.has(n) && v > before.get(n)).map(([n, v]) => [n, bestText(n, v)]),
    ups: me ? ratings(state.workouts, me).lifts.filter(l => rated.get(l.name) !== l.rating && (!rated.has(l.name) || rankLabel(rated.get(l.name)) !== rankLabel(l.rating))).map(l => [l.name, l.rating]) : [],
  }
  change('', 'h2')
}
const download = (name, text, type) => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
const addFood = (name, grams, [, p, c, f], date = ui.food) => state.food.push({ date, name, grams, p: p * grams / 100, c: c * grams / 100, f: f * grams / 100 })
const at = value => value.split('-').map(Number)

const ACTIONS = {
  start: i => { state.current = buildSession(training(state.plan.answers).sessions[i]); ui.summary = null; change('', 'h2') },
  'start-blank': () => { state.current = { name: 'Workout', planned: false, items: [] }; ui.summary = null; change('', 'h2') },
  'add-set': i => { const { sets } = state.current.items[i]; sets.push({ ...(sets.at(-1) ?? { kg: 0, reps: 0 }), done: false }); change() },
  'drop-set': v => { const [i, j] = at(v); state.current.items[i].sets.splice(j, 1); change() },
  'drop-lift': i => { if (!state.current.items[i].sets.some(s => s.done) || confirm('Remove this exercise and the sets you ticked?')) { state.current.items.splice(i, 1); change() } },
  discard: () => { if (confirm('Discard this workout? Its sets won’t be saved.')) { state.current = null; restEnds = 0; change('Workout discarded.') } },
  finish,
  'close-summary': () => { ui.summary = null; draw() },
  share: () => navigator.share({ text: `${ui.summary.name}: ${ui.summary.sets} sets, ${num(ui.summary.volume)} kg moved.` }).catch(() => {}),
  'drop-workout': id => { if (confirm('Delete this workout for good?')) { state.workouts = state.workouts.filter(w => w.id !== Number(id)); change('Workout deleted.') } },
  'food-day': n => { ui.food = addDays(ui.food, Number(n)); draw() },
  'drop-food': i => { state.food.splice(i, 1); change('Food removed.') },
  'log-meal': i => { const meal = eating(state.plan.answers, goal(), ui.mealDay).meals[i]; for (const [name, grams] of meal.foods) addFood(name, grams, foodList().find(([n]) => n === name)); change(`${meal.dish} added.`) },
  install: async () => { await installer.prompt(); installer = null; draw() },
  'hide-install': () => { localStorage.setItem(INSTALL_HIDDEN, 'yes'); draw() },
  month: n => { const [y, m] = at(ui.month); const d = new Date(y, m - 1 + Number(n), 1); ui.month = dayKey(d).slice(0, 7); draw() },
  'other-meals': () => { ui.mealDay++; draw() },
  'drop-measure': i => { state.body.splice(i, 1); change('Measurement removed.') },
  export: () => download('workouts.csv', exportCsv(state.workouts, state.custom), 'text/csv'),
  backup: () => download(`gym-backup-${dayKey()}.json`, JSON.stringify(state), 'application/json'),
  wipe: () => { if (confirm('Delete everything on this device? This can’t be undone.')) { wipe(); state = load(); ui.summary = null; restEnds = 0; say('Everything was deleted.'); draw() } },
}
view.addEventListener('click', ({ target }) => {
  const b = target.closest('[data-do]')
  if (b) ACTIONS[b.dataset.do](b.dataset.value)
})

// ---- Forms ----
// One entry per measurement per day; a new one replaces it.
const logMeasure = entry => { state.body = [...state.body.filter(b => b.date !== entry.date || b.kind !== entry.kind), entry] }
const FORMS = {
  'add-lift': f => {
    const typed = f.get('ex').trim()
    if (!typed) return say('Type the name of an exercise.')
    const ex = [...LIBRARY.keys(), ...state.custom.map(([n]) => n)].find(n => n.toLowerCase() === typed.toLowerCase()) ?? typed
    if (!LIBRARY.has(ex) && !state.custom.some(([n]) => n === ex)) state.custom.push([ex, f.get('unit')])
    const { unit } = lift(ex, state.custom)
    state.current.items.push({ ex, scheme: '', sets: Array.from({ length: unit === 'min' ? 1 : 3 }, () => ({ kg: nextWeight(ex, 0, state.workouts), reps: 0, done: false })) })
    change(`${ex} added.`)
  },
  profile: f => { state.profile = { sex: f.get('sex'), weight: Number(f.get('weight')) }; logMeasure({ date: dayKey(), kind: 'Bodyweight', value: state.profile.weight }); change('Saved.') },
  food: f => {
    const found = foodList().find(([n]) => n.toLowerCase() === f.get('name').trim().toLowerCase())
    if (!found) return say('That food isn’t in the list. Pick one from the suggestions, or add your own below.')
    addFood(found[0], Number(f.get('grams')), found)
    change(`${found[0]} added.`)
  },
  'own-food': f => {
    const own = { name: f.get('name').trim(), ...Object.fromEntries(['p', 'c', 'f'].map(k => [k, Number(f.get(k))])) }
    if (!own.name) return say('Give the food a name.')
    if (own.p + own.c + own.f > 100) return say('Protein, carbs and fat can’t add up to more than 100 g per 100 g.')
    state.foods = [...state.foods.filter(x => x.name.toLowerCase() !== own.name.toLowerCase()), own]
    change(`${own.name} saved. You can now add it to your diary.`)
  },
  calc: f => {
    const name = f.get('name')
    const set = { kg: Number(f.get('kg')), reps: Number(f.get('reps')) }
    const me = person()
    ui.calc = { name, set, rating: rating(scoreOf(LIBRARY.get(name), set, me.weight), LIBRARY.get(name), me) }
    draw('.rank-title')
  },
  measure: f => {
    logMeasure({ date: f.get('date'), kind: ui.measure, value: Number(f.get('value')) })
    change('Measurement saved.')
  },
  import: async f => {
    const { workouts, custom, skipped } = importCsv(await f.get('file').text(), f.get('unit') === 'lb')
    const fresh = withoutDoubles(workouts, state.workouts)
    // The same cleaning as saved data, because the file comes from outside.
    state = clean({ ...state, workouts: [...state.workouts, ...fresh], custom: [...state.custom, ...custom.filter(([n]) => !state.custom.some(([m]) => m === n))] })
    change(`${fresh.length} ${fresh.length === 1 ? 'workout' : 'workouts'} imported${workouts.length > fresh.length ? `, ${workouts.length - fresh.length} you already had` : ''}${skipped ? `, ${skipped} empty or unreadable rows skipped` : ''}.`)
  },
  restore: async f => {
    const read = JSON.parse(await f.get('file').text())
    if (!Array.isArray(read?.workouts)) throw new Error('This isn’t a backup file from this page.')
    if (confirm('Replace everything here with this backup?')) { state = clean(read); ui.summary = null; change('Backup restored.') }
  },
}
view.addEventListener('submit', async event => {
  event.preventDefault()
  try {
    await FORMS[event.target.dataset.form](new FormData(event.target))
  } catch (error) {
    say(error instanceof SyntaxError ? 'This file can’t be read. Please pick another one.' : error.message)
  }
})
view.addEventListener('change', ({ target }) => {
  if (target.dataset.change) { ui[target.dataset.change] = target.value; draw() }
  if (!target.dataset.set) return
  const [i, j] = at(target.dataset.at)
  const { set } = target.dataset
  state.current.items[i].sets[j][set] = set === 'done' ? target.checked : Math.min(1000, Math.max(0, Number(target.value) || 0))
  save()
  if (set === 'done' && target.checked) { readySound(); restEnds = Date.now() + (/× 4–6/.test(state.current.items[i].scheme) ? 180000 : 90000); tick() }
})

addEventListener('hashchange', () => { say(''); draw(); scrollTo(0, 0) })
onOtherTab(() => { state = load(); draw() })
// Tapping a number selects it, so typing replaces it.
view.addEventListener('focusin', ({ target }) => { if (target.type === 'number') target.select() })
// Asks the browser not to clear the log when space runs low.
if (state.plan || state.workouts.length) navigator.storage?.persist?.()
root.hidden = false
draw()
stayAwake()
