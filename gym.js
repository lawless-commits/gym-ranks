// The gym log's rules: exercises, strength ratings, records, streaks, quests and file import. No page code here.

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const clamp = (x, low, high) => Math.min(high, Math.max(low, x))

// Rating from 1 to 1000, then the colour each rank has on the site.
export const RANKS = [['Wood', 1, '#d88a3d'], ['Bronze', 200, '#d3834b'], ['Silver', 300, '#c2cfd2'], ['Gold', 400, '#d3a313'], ['Platinum', 500, '#5eded6'], ['Diamond', 600, '#6a79c7'], ['Champion', 700, '#b465d0'], ['Titan', 800, '#b92323'], ['Olympian', 900, '#0bc4ff']]
export const rankOf = rating => RANKS.findLast(([, from]) => rating >= from)

// Each rank has three steps, so Gold I comes before Gold II and Gold III.
const TIERS = RANKS.flatMap(([name, from], i) => [0, 1, 2].map(n => ({ label: `${name} ${'I'.repeat(n + 1)}`, from: Math.ceil(from + ((RANKS[i + 1]?.[1] ?? 1000) - from) * n / 3) })))
export const rankLabel = rating => TIERS.findLast(t => rating >= t.from).label
export const nextTier = rating => TIERS.find(t => t.from > rating)

export const GROUPS = { Arms: ['biceps', 'triceps', 'forearms'], Legs: ['quads', 'hamstrings', 'glutes', 'calves'], Core: ['core', 'obliques'], Chest: ['chest'], Back: ['back', 'traps', 'lower back'], Shoulders: ['shoulders'] }
export const MUSCLES = Object.values(GROUPS).flat()
const LOWER = ['quads', 'hamstrings', 'glutes', 'calves']

// muscle: [name, unit, kit, top one rep max in kg for an 80 kg man, share of bodyweight lifted]
// Units: kg = weight and reps, body = bodyweight plus any added kg, reps, sec, min.
// The top figures are this site's own round estimates of a very strong lift; without one, a lift is logged but not ranked.
const LIST = {
  chest: [['Bench Press', 'kg', 'barbell', 180], ['Incline Bench Press', 'kg', 'barbell', 150], ['Dumbbell Bench Press', 'kg', 'dumbbells', 75], ['Incline Dumbbell Press', 'kg', 'dumbbells', 65], ['Dumbbell Floor Press', 'kg', 'dumbbells', 72], ['Dumbbell Fly', 'kg', 'dumbbells', 40], ['Chest Press Machine', 'kg', 'machines', 180], ['Cable Fly', 'kg', 'machines', 45], ['Band Chest Press', 'reps', 'bands'], ['Push-up', 'body', '', 150, 0.64], ['Dip', 'body', 'bar', 165, 1]],
  back: [['Barbell Row', 'kg', 'barbell', 150], ['Dumbbell Row', 'kg', 'dumbbells', 80], ['Seated Cable Row', 'kg', 'machines', 150], ['Kettlebell Row', 'kg', 'kettlebell', 64], ['Band Row', 'reps', 'bands'], ['Prone Y-T-W Raise', 'reps', ''], ['Pull-up', 'body', 'bar', 150, 1], ['Lat Pulldown', 'kg', 'machines', 145], ['Band Pulldown', 'reps', 'bands'], ['Dumbbell Pullover', 'kg', 'dumbbells', 60], ['Superman Pull', 'reps', '']],
  traps: [['Barbell Shrug', 'kg', 'barbell', 240], ['Dumbbell Shrug', 'kg', 'dumbbells', 85]],
  'lower back': [['Good Morning', 'kg', 'barbell', 140], ['Back Extension Machine', 'kg', 'machines', 160]],
  shoulders: [['Overhead Press', 'kg', 'barbell', 110], ['Dumbbell Shoulder Press', 'kg', 'dumbbells', 52], ['Shoulder Press Machine', 'kg', 'machines', 125], ['Kettlebell Press', 'kg', 'kettlebell', 48], ['Band Overhead Press', 'reps', 'bands'], ['Pike Push-up', 'reps', ''], ['Dumbbell Lateral Raise', 'kg', 'dumbbells', 30], ['Cable Lateral Raise', 'kg', 'machines', 25], ['Band Lateral Raise', 'reps', 'bands'], ['Plank Shoulder Tap', 'reps', ''], ['Face Pull', 'kg', 'machines', 70], ['Dumbbell Reverse Fly', 'kg', 'dumbbells', 28], ['Band Pull-apart', 'reps', 'bands'], ['Reverse Snow Angel', 'reps', '']],
  biceps: [['Dumbbell Curl', 'kg', 'dumbbells', 36], ['Hammer Curl', 'kg', 'dumbbells', 40], ['Barbell Curl', 'kg', 'barbell', 80], ['Cable Curl', 'kg', 'machines', 85], ['Band Curl', 'reps', 'bands'], ['Chin-up', 'body', 'bar', 155, 1]],
  triceps: [['Triceps Pushdown', 'kg', 'machines', 85], ['Dumbbell Triceps Extension', 'kg', 'dumbbells', 50], ['Skull Crusher', 'kg', 'barbell', 80], ['Close-grip Bench Press', 'kg', 'barbell', 155], ['Band Pushdown', 'reps', 'bands'], ['Close-grip Push-up', 'body', '', 130, 0.64]],
  forearms: [['Wrist Curl', 'kg', 'barbell', 75], ['Reverse Curl', 'kg', 'barbell', 60], ['Dumbbell Wrist Curl', 'kg', 'dumbbells', 32]],
  quads: [['Squat', 'kg', 'barbell', 240], ['Front Squat', 'kg', 'barbell', 195], ['Leg Press', 'kg', 'machines', 480], ['Leg Extension', 'kg', 'machines', 170], ['Goblet Squat', 'kg', 'dumbbells', 75], ['Kettlebell Goblet Squat', 'kg', 'kettlebell', 64], ['Band Squat', 'reps', 'bands'], ['Bodyweight Squat', 'reps', ''], ['Dumbbell Lunge', 'kg', 'dumbbells', 55], ['Kettlebell Lunge', 'kg', 'kettlebell', 48], ['Bulgarian Split Squat', 'kg', 'dumbbells', 55], ['Reverse Lunge', 'reps', '']],
  hamstrings: [['Deadlift', 'kg', 'barbell', 280], ['Romanian Deadlift', 'kg', 'barbell', 220], ['Dumbbell Romanian Deadlift', 'kg', 'dumbbells', 80], ['Kettlebell Swing', 'kg', 'kettlebell'], ['Leg Curl Machine', 'kg', 'machines', 120], ['Band Good Morning', 'reps', 'bands']],
  glutes: [['Hip Thrust', 'kg', 'barbell', 290], ['Glute Bridge', 'reps', '']],
  calves: [['Standing Calf Raise', 'kg', 'machines', 230], ['Seated Calf Raise', 'kg', 'machines', 150]],
  core: [['Hanging Knee Raise', 'reps', 'bar'], ['Dead Bug', 'reps', ''], ['Crunch', 'reps', ''], ['Cable Crunch', 'kg', 'machines', 130], ['Plank', 'sec', '']],
  obliques: [['Cable Woodchopper', 'kg', 'machines', 60], ['Dumbbell Side Bend', 'kg', 'dumbbells', 65], ['Russian Twist', 'reps', ''], ['Side Plank', 'sec', '']],
  cardio: [['Run', 'min', ''], ['Walk', 'min', ''], ['Cycle', 'min', ''], ['Swim', 'min', ''], ['Rowing Machine', 'min', 'machines'], ['Stair Climber', 'min', 'machines'], ['Skipping', 'min', ''], ['Bike, row, run or skip', 'min', ''], ['Walk fast, jog, cycle or swim', 'min', ''], ['Easy warm-up', 'min', ''], ['Hard effort, then easy pace', 'min', ''], ['Easy cool-down', 'min', '']],
}
export const LIBRARY = new Map(Object.entries(LIST).flatMap(([muscle, list]) => list.map(([name, unit, kit, top, share = 1]) => [name, { muscle, unit, kit, top, share }])))
export const UNITS = ['kg', 'body', 'reps', 'sec', 'min']
export const lift = (name, custom = []) => LIBRARY.get(name) ?? { muscle: 'other', unit: custom.find(([n]) => n === name)?.[1] ?? 'kg', kit: '', share: 1 }

const FACTOR = { male: [1, 1], female: [0.57, 0.7], unsaid: [0.785, 0.85] }
// What "1000" means for this person: the top figure scaled by sex and by bodyweight to the power 2/3.
export const topLift = (info, { sex, weight }) => info.top * FACTOR[sex][LOWER.includes(info.muscle) ? 1 : 0] * (weight / 80) ** (2 / 3)
export const rating = (best, info, person) => clamp(Math.round(1000 * best / topLift(info, person)), 1, 1000)

// Epley's estimate of a one rep max. Past 12 reps it overshoots for weights, so reps count up to 12 (60 for bodyweight moves).
export const oneRepMax = (kg, reps, most = 12) => reps <= 1 ? kg * reps : kg * (1 + Math.min(reps, most) / 30)
export const loadOf = (info, set, bodyweight) => info.unit === 'body' ? info.share * bodyweight + set.kg : info.unit === 'kg' ? set.kg : 0
// One number to compare sets of the same exercise: estimated max for weights, otherwise reps, seconds or minutes.
export const scoreOf = (info, set, bodyweight) => info.unit === 'kg' ? oneRepMax(set.kg, set.reps) : info.unit === 'body' ? oneRepMax(loadOf(info, set, bodyweight), set.reps, 60) : set.reps

// The lift each muscle's standard is shown for, unless someone's best lift for that muscle is another one.
export const MAIN_LIFT = { chest: 'Bench Press', back: 'Barbell Row', traps: 'Barbell Shrug', 'lower back': 'Good Morning', shoulders: 'Overhead Press', biceps: 'Dumbbell Curl', triceps: 'Triceps Pushdown', forearms: 'Wrist Curl', core: 'Cable Crunch', obliques: 'Cable Woodchopper', quads: 'Squat', hamstrings: 'Deadlift', glutes: 'Hip Thrust', calves: 'Standing Calf Raise' }
// What one lift takes for every rank: a one rep max in kg, or reps (then added kg) for bodyweight moves.
export const standards = (name, person) => {
  const info = LIBRARY.get(name)
  return RANKS.map(([rank, from, colour], i) => {
    const total = Math.ceil(topLift(info, person) * from / 1000 * 2) / 2
    const own = info.share * person.weight
    const reps = Math.ceil((total / own - 1) * 30)
    const text = !i ? 'Any set' : info.unit === 'kg' ? `${total} kg` : total <= own ? '1 rep' : reps <= 30 ? `${Math.max(2, reps)} reps` : `+${Math.ceil((total / 2 - own) * 2) / 2} kg × 30`
    return { rank, from, colour, total, text }
  })
}

// The smallest change to this set that reaches the next step: a few more reps, or else more weight.
export const milestone = (name, set, person) => {
  const info = LIBRARY.get(name)
  const rate = s => rating(scoreOf(info, s, person.weight), info, person)
  const next = nextTier(rate(set))
  if (!next) return null
  const tries = [...[1, 2, 3, 4, 5].map(n => [{ ...set, reps: set.reps + n }, `${n} more ${n === 1 ? 'rep' : 'reps'}`]), ...Array.from({ length: 80 }, (_, i) => [{ ...set, kg: set.kg + (i + 1) * 2.5 }, `${(i + 1) * 2.5} kg more`])]
  const found = tries.find(([s]) => rate(s) >= next.from)
  return found ? { label: next.label, rating: next.from, set: found[0], change: found[1] } : null
}

const bodyweightOn = (workout, person) => workout.bw || person?.weight || 75
export const volume = (workout, person, custom) => Math.round(workout.sets.reduce((sum, s) => sum + loadOf(lift(s.ex, custom), s, bodyweightOn(workout, person)) * s.reps, 0))

// Best score so far for every exercise: { name: score }, as a Map.
export const bests = (workouts, person, custom) => {
  const best = new Map()
  for (const w of workouts) for (const s of w.sets) {
    const score = scoreOf(lift(s.ex, custom), s, bodyweightOn(w, person))
    if (score > (best.get(s.ex) ?? 0)) best.set(s.ex, score)
  }
  return best
}

export const ratings = (workouts, person) => {
  const lifts = [...bests(workouts, person)].flatMap(([name, best]) => {
    const info = LIBRARY.get(name)
    return info?.top ? [{ name, muscle: info.muscle, best, rating: rating(best, info, person) }] : []
  }).sort((a, b) => b.rating - a.rating)
  const muscles = new Map(MUSCLES.flatMap(m => lifts.some(l => l.muscle === m) ? [[m, lifts.find(l => l.muscle === m).rating]] : []))
  const overall = muscles.size ? Math.round([...muscles.values()].reduce((a, b) => a + b, 0) / muscles.size) : 0
  return { lifts, muscles, overall }
}

export const history = (workouts, name, person, custom) => workouts.flatMap(w => {
  const sets = w.sets.filter(s => s.ex === name)
  return sets.length ? [{ date: w.date, value: Math.max(...sets.map(s => scoreOf(lift(name, custom), s, bodyweightOn(w, person)))) }] : []
}).sort((a, b) => a.date.localeCompare(b.date))

// "3 × 8–12" gives 3 sets of 8 to 12.
export const readScheme = (scheme, unit) => {
  const m = unit !== 'min' && /^(\d+) × (\d+)(?:–(\d+))?/.exec(scheme)
  return m ? { sets: +m[1], low: +m[2], high: +(m[3] ?? m[2]) } : { sets: 1, low: +(/\d+/.exec(scheme)?.[0] ?? 0), high: 0 }
}
// Once every set reaches the top of the rep range, the weight goes up a step. Easy weeks drop 10%.
export const nextWeight = (name, high, workouts, easy) => {
  const sets = workouts.filter(w => w.sets.some(s => s.ex === name)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0]?.sets.filter(s => s.ex === name)
  if (!sets) return 0
  const { muscle, kit } = lift(name)
  const kg = Math.max(...sets.map(s => s.kg))
  if (easy) return Math.round(kg * 0.9 * 2) / 2
  const ready = high && kg && sets.every(s => s.kg === kg && s.reps >= high)
  return ready ? kg + (kit === 'dumbbells' ? 2 : LOWER.includes(muscle) ? 5 : 2.5) : kg
}

// Dates are local days written as YYYY-MM-DD.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (key, n) => new Date(Date.parse(`${key}T00:00Z`) + n * 864e5).toISOString().slice(0, 10)
export const mondayOf = key => addDays(key, -((new Date(`${key}T00:00Z`).getUTCDay() + 6) % 7))
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00Z`) - Date.parse(`${a}T00:00Z`)) / 864e5)

// Weeks in a row with a workout. The current week only counts once trained, but doesn't break the streak before that.
export const weekStreak = (workouts, today) => {
  const weeks = new Set(workouts.map(w => mondayOf(w.date)))
  let week = mondayOf(today)
  if (!weeks.has(week)) week = addDays(week, -7)
  let n = 0
  for (; weeks.has(week); week = addDays(week, -7)) n++
  return n
}
export const weekTotals = (workouts, person, custom) => {
  const weeks = new Map()
  for (const w of workouts) weeks.set(mondayOf(w.date), (weeks.get(mondayOf(w.date)) ?? 0) + volume(w, person, custom))
  return weeks
}

export const foodTotals = (food, date) => food.filter(f => f.date === date).reduce((t, f) => ({ kcal: t.kcal + f.p * 4 + f.c * 4 + f.f * 9, p: t.p + f.p, c: t.c + f.c, f: t.f + f.f }), { kcal: 0, p: 0, c: 0, f: 0 })
export const quests = (state, today, proteinGoal) => {
  const eaten = state.food.filter(f => f.date === today)
  const list = [
    ['Finish a workout', state.workouts.filter(w => w.date === today).length, 1],
    ['Log 3 foods', eaten.length, 3],
    ['Record a measurement', state.body.filter(b => b.date === today).length, 1],
  ]
  if (proteinGoal) list.push([`Eat ${proteinGoal} g of protein`, Math.round(foodTotals(eaten, today).p), proteinGoal])
  return list.map(([name, done, goal]) => ({ name, done: Math.min(done, goal), goal }))
}
export const experience = state => {
  const days = list => new Set(list.map(x => x.date)).size
  const xp = state.workouts.length * 100 + days(state.food) * 25 + days(state.body) * 10
  const level = 1 + Math.floor(Math.sqrt(xp / 100))
  return { xp, level, next: level ** 2 * 100 }
}

export const MEASURES = [['Bodyweight', 'kg'], ['Body fat', '%'], ['Neck', 'cm'], ['Shoulders', 'cm'], ['Chest', 'cm'], ['Waist', 'cm'], ['Hips', 'cm'], ['Left upper arm', 'cm'], ['Right upper arm', 'cm'], ['Left forearm', 'cm'], ['Right forearm', 'cm'], ['Left thigh', 'cm'], ['Right thigh', 'cm'], ['Left calf', 'cm'], ['Right calf', 'cm'], ['Resting heart rate', 'bpm'], ['Steps', 'a day']]

// ---- Files from other apps ----
export const parseCsv = text => {
  const first = text.slice(0, text.indexOf('\n') + 1 || undefined)
  const comma = first.split(';').length > first.split(',').length ? ';' : ','
  const rows = [['']]
  let quoted = false
  for (let i = text.charCodeAt(0) === 0xFEFF ? 1 : 0; i < text.length; i++) {
    const ch = text[i]
    const row = rows.at(-1)
    if (quoted) {
      if (ch !== '"') row[row.length - 1] += ch
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++ } else quoted = false
    } else if (ch === '"') quoted = true
    else if (ch === comma) row.push('')
    else if (ch === '\n') rows.push([''])
    else if (ch !== '\r') row[row.length - 1] += ch
  }
  return rows.filter(r => r.some(Boolean))
}

const plain = s => s.toLowerCase().replace(/-/g, ' ').replace(/\bbicep\b/g, '').replace(/\s+/g, ' ').replace(/s$/, '').trim()
const BY_PLAIN = new Map([...LIBRARY.keys()].map(n => [plain(n), n]))
const KIT_WORDS = { barbell: 'barbell', dumbbell: 'dumbbells', machine: 'machines', cable: 'machines', kettlebell: 'kettlebell', band: 'bands', bodyweight: 'bar' }
// "Bench Press (Dumbbell)" becomes "Dumbbell Bench Press"; a name this site doesn't know stays as it is.
export const matchName = raw => {
  const [, base, word] = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(raw) ?? [null, raw, '']
  const kit = KIT_WORDS[word.toLowerCase()]
  const bare = BY_PLAIN.get(plain(base))
  const same = bare && (!word || (kit && (LIBRARY.get(bare).kit === kit || LIBRARY.get(bare).unit === 'body'))) ? bare : undefined
  return BY_PLAIN.get(plain(raw)) ?? BY_PLAIN.get(plain(`${word} ${base}`)) ?? (kit === 'machines' ? BY_PLAIN.get(plain(`${base} machine`)) : undefined) ?? same ?? raw.trim().slice(0, 60)
}

const readDate = text => {
  const d = new Date(/^\d{4}-\d\d-\d\d /.test(text) ? text.replace(' ', 'T') : text.replace(',', ''))
  return Number.isNaN(d.getTime()) ? null : dayKey(d)
}
export const importCsv = (text, pounds) => {
  const [head = [], ...rows] = parseCsv(text)
  const column = (...names) => head.findIndex(h => names.includes(h.trim().toLowerCase().replace(/[ _]/g, '')))
  const at = {
    date: column('date', 'starttime'), name: column('workoutname', 'title'), ex: column('exercisename', 'exercisetitle'), reps: column('reps'), type: column('settype'),
    kg: column('weightkg', 'weight(kg)'), lb: column('weightlbs', 'weight(lbs)', 'weight(lb)'), weight: column('weight'), seconds: column('seconds', 'durationseconds'),
  }
  if (at.date < 0 || at.ex < 0 || (at.reps < 0 && at.seconds < 0)) throw new Error('This file has no date, exercise and reps columns, so it can’t be read as a workout file.')
  const number = (row, i) => i < 0 ? 0 : Math.max(0, Number(String(row[i] ?? '').replace(',', '.')) || 0)
  const groups = new Map()
  const custom = new Map()
  let skipped = 0
  for (const row of rows) {
    const date = readDate(row[at.date] ?? '')
    const raw = (row[at.ex] ?? '').trim()
    const reps = number(row, at.reps)
    const seconds = number(row, at.seconds)
    if (!date || !raw || !(reps || seconds)) { skipped++; continue }
    if (/warm/i.test(row[at.type] ?? '')) continue
    const ex = matchName(raw)
    if (!LIBRARY.has(ex) && !custom.has(ex)) custom.set(ex, reps ? 'kg' : 'min')
    const { unit } = lift(ex, [...custom])
    const kg = number(row, at.kg) || number(row, at.lb) * 0.45359237 || number(row, at.weight) * (pounds ? 0.45359237 : 1)
    const key = `${row[at.date]}|${row[at.name] ?? ''}`
    if (!groups.has(key)) groups.set(key, { date, name: (row[at.name] ?? '').trim() || 'Workout', sets: [] })
    groups.get(key).sets.push({ ex, kg: Math.round(kg * 100) / 100, reps: unit === 'min' ? Math.round(seconds / 6) / 10 || reps : unit === 'sec' ? seconds || reps : reps || seconds })
  }
  return { workouts: [...groups.values()], custom: [...custom], skipped }
}
export const exportCsv = (workouts, custom) => [['title', 'start_time', 'exercise_title', 'set_index', 'weight_kg', 'reps', 'duration_seconds'], ...workouts.flatMap(w => w.sets.map((s, i) => {
  const { unit } = lift(s.ex, custom)
  const timed = unit === 'min' ? s.reps * 60 : unit === 'sec' ? s.reps : ''
  return [w.name, `${w.date} 12:00:00`, s.ex, i, s.kg || '', timed === '' ? s.reps : '', timed]
}))].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
const same = (a, b) => a.date === b.date && a.name === b.name && a.sets.length === b.sets.length && a.sets.every((s, i) => s.ex === b.sets[i].ex && s.kg === b.sets[i].kg && s.reps === b.sets[i].reps)
export const withoutDoubles = (incoming, existing) => incoming.filter(w => !existing.some(e => same(e, w)))

// ---- Saved data: everything read back from the device or a backup file goes through here ----
const text = (v, most = 60) => typeof v === 'string' ? v.trim().slice(0, most) : ''
const num = (v, low, high, other = low) => v !== null && v !== '' && Number.isFinite(Number(v)) ? clamp(Number(v), low, high) : other
const list = (v, fn) => Array.isArray(v) ? v.flatMap(x => x && typeof x === 'object' ? fn(x) ?? [] : []) : []
const date = v => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null
const pick = (v, options, other) => options.includes(v) ? v : other
const some = (v, options) => options.filter(o => Array.isArray(v) && v.includes(o))

const cleanPlan = p => {
  if (!p?.answers || !date(p.start)) return null
  const a = p.answers
  return {
    start: p.start,
    answers: {
      sex: pick(a.sex, ['male', 'female', 'unsaid'], 'unsaid'), goal: pick(a.goal, ['lose', 'muscle', 'strength', 'healthy'], 'healthy'), type: pick(a.type, ['muscle', 'strength', 'bodyweight', 'cardio', 'mixed'], 'muscle'),
      place: pick(a.place, ['gym', 'home', 'outdoors'], 'gym'), diet: pick(a.diet, ['everything', 'vegetarian', 'vegan'], 'everything'),
      age: num(a.age, 18, 90, 30), height: num(a.height, 130, 220, 170), weight: num(a.weight, 35, 250, 75), days: Math.round(num(a.days, 2, 6, 3)),
      experience: pick(a.experience, ['never', 'beginner', 'intermediate', 'advanced'], 'intermediate'), length: pick(Number(a.length), [15, 30, 45, 60, 90], 60), target: num(a.target, 0, 300), weeks: num(a.weeks, 0, 52),
      kit: some(a.kit, ['barbell', 'bench', 'dumbbells', 'machines', 'bar', 'bands', 'kettlebell']), avoid: some(a.avoid, ['dairy', 'eggs', 'nuts', 'gluten', 'fish', 'soy']),
    },
  }
}
const cleanSet = s => ({ kg: num(s.kg, 0, 1000), reps: num(s.reps, 0, 1000) })
export const clean = d => {
  const custom = (Array.isArray(d?.custom) ? d.custom : []).flatMap(c => Array.isArray(c) && text(c[0]) && !LIBRARY.has(text(c[0])) ? [[text(c[0]), pick(c[1], UNITS, 'kg')]] : [])
  let id = 0
  return {
    plan: cleanPlan(d?.plan),
    profile: d?.profile ? { sex: pick(d.profile.sex, ['male', 'female', 'unsaid'], 'unsaid'), weight: num(d.profile.weight, 35, 250, 75) } : null,
    custom,
    workouts: list(d?.workouts, w => {
      const sets = list(w.sets, s => text(s.ex) && num(s.reps, 0, 1000) > 0 ? [{ ex: text(s.ex), ...cleanSet(s) }] : [])
      return date(w.date) && sets.length ? [{ id: ++id, date: w.date, name: text(w.name) || 'Workout', planned: w.planned === true, bw: num(w.bw, 0, 250), sets }] : []
    }),
    current: d?.current && typeof d.current === 'object' ? {
      name: text(d.current.name) || 'Workout', planned: d.current.planned === true,
      items: list(d.current.items, i => text(i.ex) ? [{ ex: text(i.ex), scheme: text(i.scheme), sets: list(i.sets, s => [{ ...cleanSet(s), done: s.done === true }]) }] : []),
    } : null,
    food: list(d?.food, f => date(f.date) && text(f.name) ? [{ date: f.date, name: text(f.name), grams: num(f.grams, 0, 5000), p: num(f.p, 0, 1000), c: num(f.c, 0, 1000), f: num(f.f, 0, 1000) }] : []),
    foods: list(d?.foods, f => text(f.name) ? [{ name: text(f.name), p: num(f.p, 0, 100), c: num(f.c, 0, 100), f: num(f.f, 0, 100) }] : []),
    body: list(d?.body, b => date(b.date) && MEASURES.some(([m]) => m === b.kind) ? [{ date: b.date, kind: b.kind, value: num(b.value, 0, 200000) }] : []),
  }
}
