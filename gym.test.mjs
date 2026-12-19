import assert from 'node:assert/strict'
import { addDays, clean, experience, exportCsv, history, importCsv, LIBRARY, matchName, mondayOf, milestone, MUSCLES, nextTier, nextWeight, oneRepMax, parseCsv, quests, rankLabel, rankOf, rating, ratings, readScheme, scoreOf, standards, volume, weekStreak, withoutDoubles } from './gym.js'
import { training } from './plan.js'
import { CALCULATORS } from './tools.js'

const him = { sex: 'male', weight: 80 }
const log = (date, sets, id = 1) => ({ id, date, name: 'W', planned: false, bw: 80, sets: sets.map(([ex, kg, reps]) => ({ ex, kg, reps })) })

// Ratings and ranks
assert.equal(oneRepMax(100, 1), 100)
assert.equal(oneRepMax(90, 10), 120)
assert.deepEqual([1, 199, 200, 555, 900, 1000].map(r => rankOf(r)[0]), ['Wood', 'Wood', 'Bronze', 'Platinum', 'Olympian', 'Olympian'])
const one = ratings([log('2026-12-01', [['Bench Press', 90, 1], ['Squat', 120, 1], ['Plank', 0, 60]])], him)
assert.deepEqual(one.lifts.map(l => [l.name, l.rating]).sort(), [['Bench Press', 500], ['Squat', 500]])
assert.equal(one.overall, 500)
const her = ratings([log('2026-12-01', [['Bench Press', 90, 1]])], { sex: 'female', weight: 80 })
assert(her.overall > 800, 'the same lift rates higher for a woman')
assert.equal(ratings([], him).overall, 0)
assert(ratings([log('2026-12-01', [['Pull-up', 0, 10]])], him).overall > 600)

assert.deepEqual([400, 433, 434, 467, 499, 1000].map(rankLabel), ['Gold I', 'Gold I', 'Gold II', 'Gold III', 'Gold III', 'Olympian III'])
assert.equal(nextTier(1000), undefined)
const step = milestone('Bench Press', { kg: 60, reps: 8 }, him) // 76 kg max, rated 422, next step 434 is a 78.1 kg max
assert.deepEqual([step.label, step.change, step.set], ['Gold II', '2 more reps', { kg: 60, reps: 10 }])
assert.equal(milestone('Bench Press', { kg: 300, reps: 5 }, him), null)
assert.match(milestone('Squat', { kg: 100, reps: 12 }, him).change, /kg more/)

// Records, volume and progression
assert.equal(volume(log('2026-12-01', [['Squat', 100, 5], ['Push-up', 0, 10]]), him), 500 + 512)
assert.deepEqual(history([log('2026-12-08', [['Squat', 100, 1]]), log('2026-12-01', [['Squat', 90, 1], ['Squat', 95, 1]])], 'Squat', him).map(p => p.value), [95, 100])
assert.deepEqual(readScheme('3 × 8–12', 'kg'), { sets: 3, low: 8, high: 12 })
assert.deepEqual(readScheme('30–40 min, able to talk', 'min'), { sets: 1, low: 30, high: 0 })
const done = [log('2026-12-01', [['Squat', 100, 12], ['Squat', 100, 12]])]
assert.equal(nextWeight('Squat', 12, done), 105)
assert.equal(nextWeight('Squat', 13, done), 100)
assert.equal(nextWeight('Squat', 12, done, true), 90)
assert.equal(nextWeight('Bench Press', 12, done), 0)

// Weeks: 2026-12-19 is a Saturday
assert.equal(mondayOf('2026-12-19'), '2026-12-14')
assert.equal(mondayOf('2026-12-14'), '2026-12-14')
assert.equal(addDays('2026-12-31', 1), '2027-01-01')
const weeks = ['2026-12-01', '2026-12-08'].map(d => log(d, [['Squat', 1, 1]]))
assert.equal(weekStreak(weeks, '2026-12-19'), 2, 'this week not trained yet, streak still stands')
assert.equal(weekStreak(weeks, '2026-12-22'), 0, 'a whole week missed ends it')

// Every exercise in every plan is in the library, with the right kind of set
for (const type of ['muscle', 'bodyweight', 'cardio', 'mixed']) for (const kit of [[], ['barbell', 'bench'], ['dumbbells'], ['machines'], ['bands', 'bar'], ['kettlebell']]) for (const days of [2, 4, 6]) {
  for (const { lifts } of training({ type, goal: 'muscle', days, kit }).sessions) for (const [name, scheme] of lifts) {
    assert(LIBRARY.has(name), name)
    assert(readScheme(scheme, LIBRARY.get(name).unit).low > 0)
  }
}

// Importing
assert.deepEqual(parseCsv('a;b\n"x;1";"say ""hi"""\r\n'), [['a', 'b'], ['x;1', 'say "hi"']])
assert.equal(matchName('Bench Press (Barbell)'), 'Bench Press')
assert.equal(matchName('Bench Press (Dumbbell)'), 'Dumbbell Bench Press')
assert.equal(matchName('Bench Press (Smith Machine)'), 'Bench Press (Smith Machine)')
assert.equal(matchName('Bicep Curl (Dumbbell)'), 'Dumbbell Curl')
assert.equal(matchName('Lat Pulldown (Cable)'), 'Lat Pulldown')
assert.equal(matchName('Pull Up'), 'Pull-up')
const strong = 'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds\n2026-01-05 18:20:31,"Push, heavy",1h,Bench Press (Barbell),1,100.0,5.0,0,0\n2026-01-05 18:20:31,"Push, heavy",1h,Running,1,0,0,0,600\n2026-01-05 18:20:31,"Push, heavy",1h,Rest,1,0,0,0,0'
const first = importCsv(strong)
assert.deepEqual(first.workouts, [{ date: '2026-01-05', name: 'Push, heavy', sets: [{ ex: 'Bench Press', kg: 100, reps: 5 }, { ex: 'Running', kg: 0, reps: 10 }] }])
assert.equal(first.skipped, 1)
assert.equal(importCsv(strong, true).workouts[0].sets[0].kg, 45.36)
const hevy = '"title","start_time","end_time","exercise_title","set_index","set_type","weight_kg","reps","duration_seconds"\n"Legs","28 Dec 2025, 17:24","28 Dec 2025, 18:24","Squat (Barbell)","0","warmup","60","5",""\n"Legs","28 Dec 2025, 17:24","28 Dec 2025, 18:24","Squat (Barbell)","1","normal","140","5",""\n"Legs","28 Dec 2025, 17:24","28 Dec 2025, 18:24","Plank","0","normal","","","45"'
assert.deepEqual(importCsv(hevy).workouts, [{ date: '2025-12-28', name: 'Legs', sets: [{ ex: 'Squat', kg: 140, reps: 5 }, { ex: 'Plank', kg: 0, reps: 45 }] }])
assert.throws(() => importCsv('a,b\n1,2'), /can’t be read/)
const round = importCsv(exportCsv(first.workouts, first.custom))
assert.deepEqual(round.workouts, first.workouts, 'an exported file imports unchanged')
assert.equal(withoutDoubles(round.workouts, first.workouts).length, 0, 'importing twice adds nothing')

// Saved data that is broken, old or tampered with
assert.deepEqual(clean(null), clean({}))
for (const junk of [[], 'x', { workouts: 'no', plan: { answers: {} }, food: [null, 3, {}], current: [] }]) assert(clean(junk).workouts.length === 0)
const bad = clean({ workouts: [{ date: '2026-12-01', name: '<img>', sets: [{ ex: 'Squat', kg: 'abc', reps: 5 }, { ex: 'Squat', kg: 1e9, reps: -4 }] }, { date: 'never', sets: [] }], custom: [['Squat', 'min'], ['constructor', 'nope']] })
assert.deepEqual(bad.workouts.map(w => w.sets), [[{ ex: 'Squat', kg: 0, reps: 5 }]])
assert.deepEqual(bad.custom, [['constructor', 'kg']])
const kept = clean({ workouts: [log('2026-12-01', [['Squat', 100, 5]])], food: [{ date: '2026-12-01', name: 'Oats', grams: 50, p: 6, c: 34, f: 3 }], body: [{ date: '2026-12-01', kind: 'Waist', value: 80 }] })
assert.deepEqual(clean(JSON.parse(JSON.stringify(kept))), kept, 'good data comes back the same')
assert.deepEqual(quests(kept, '2026-12-01', 150).map(q => q.done), [1, 1, 1, 6])
assert.deepEqual(experience(kept), { xp: 135, level: 2, next: 400 })

// Calculators, checked by hand
const run = (path, values) => CALCULATORS[path].work(values)
assert.equal(run('/tools/one-rep-max-calculator', { lifted: 90, reps: 10 }).rows[0][1], '120 kg')
assert.equal(run('/tools/macro-calculator', { calories: 2000, goal: 'hold' }).rows[0][1], '150 g (30%)')
assert.equal(run('/tools/protein-calculator', { weight: 80, goal: 'muscle' }).rows[0][1], '128–176 g')
assert.deepEqual(run('/tools/plate-calculator', { total: 102.5, bar: 20 }).rows, [['25 kg plates', '1 on each side'], ['15 kg plates', '1 on each side'], ['1.25 kg plates', '1 on each side']])
assert(run('/tools/plate-calculator', { total: 15, bar: 20 }).error)
assert(run('/tools/body-fat-calculator', { sex: 'male', height: 180, neck: 50, waist: 45, hips: 90 }).error)
const fat = parseFloat(run('/tools/body-fat-calculator', { sex: 'male', height: 180, neck: 38, waist: 85, hips: 95 }).rows[0][1])
assert(fat > 14 && fat < 18, `body fat ${fat}`)
assert.equal(run('/tools/tdee-calculator', { sex: 'male', age: 30, height: 180, weight: 80, days: 4 }).rows[0][1], '2,610 kcal')
const table = run('/research/strength-standards', him).rows
assert.equal(table.length, MUSCLES.length, 'every muscle has a standard')
assert.equal(table.find(r => r[0].startsWith('Chest'))[1], 36)
for (const [name, info] of LIBRARY) {
  if (!info.top) continue
  const list = standards(name, him)
  for (const s of list.slice(1)) {
    const reps = Number(/(\d+) rep/.exec(s.text)?.[1] ?? 1)
    const set = info.unit === 'kg' ? { kg: s.total, reps: 1 } : s.text.startsWith('+') ? { kg: parseFloat(s.text.slice(1)), reps: 30 } : { kg: 0, reps }
    assert(rating(scoreOf(info, set, him.weight), info, him) >= s.from, `${name} ${s.rank}: ${s.text} reaches its rank`)
  }
}
console.log('Gym log and calculator checks passed')
