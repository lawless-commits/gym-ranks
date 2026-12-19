// Works out calories, macros, a day of eating and a training split from the planner's answers.

// Per 100 g as eaten (powders, oats and nuts dry): protein, carbs, fat, then what the food contains.
export const FOODS = {
  oats: ['Oats', 13, 68, 7, 'gluten'], quinoa: ['Cooked quinoa', 4.4, 21, 1.9], rice: ['Cooked rice', 2.7, 28, 0.3],
  potato: ['Boiled potato', 2, 20, 0.1], sweetPotato: ['Baked sweet potato', 2, 21, 0.2],
  pasta: ['Cooked pasta', 5.8, 31, 0.9, 'gluten'], bread: ['Wholewheat bread', 12, 43, 3.5, 'gluten'],
  banana: ['Banana', 1.1, 23, 0.3], berries: ['Berries', 0.7, 12, 0.3],
  chicken: ['Cooked chicken breast', 31, 0, 3.6, 'meat'], beef: ['Cooked lean beef mince', 26, 0, 10, 'meat'],
  salmon: ['Cooked salmon', 22, 0, 13, 'fish'], tuna: ['Tuna in water', 25, 0, 1, 'fish'],
  eggs: ['Eggs', 13, 1, 10, 'eggs'], yoghurt: ['Low-fat Greek yoghurt', 10, 4, 2, 'dairy'], cottage: ['Low-fat cottage cheese', 12, 4, 2, 'dairy'],
  whey: ['Whey protein powder', 80, 8, 6, 'dairy'], pea: ['Pea protein powder', 80, 5, 6],
  tofu: ['Firm tofu', 15, 3, 8, 'soy'], lentils: ['Cooked lentils', 9, 20, 0.4], beans: ['Cooked black beans', 9, 24, 0.5], chickpeas: ['Cooked chickpeas', 9, 27, 2.6],
  peanutButter: ['Peanut butter', 25, 20, 50, 'nuts'], almonds: ['Almonds', 21, 22, 50, 'nuts'], seeds: ['Pumpkin seeds', 30, 11, 49],
  avocado: ['Avocado', 2, 9, 15], oil: ['Olive oil', 0, 0, 100], veg: ['Mixed vegetables', 2, 5, 0.3],
}

// Usual portions in grams for a 2200 kcal day. The last dish of each meal has no allergens or animal products, so one always fits.
const MEALS = {
  Breakfast: [
    ['Protein oats with banana', { oats: 60, banana: 100, whey: 25, peanutButter: 15 }],
    ['Eggs and cottage cheese on toast', { eggs: 100, cottage: 120, bread: 90, berries: 80 }],
    ['Banana and seed oats', { oats: 60, banana: 100, pea: 30, seeds: 15 }],
    ['Quinoa porridge with banana', { quinoa: 200, banana: 120, pea: 30, seeds: 15 }],
  ],
  Lunch: [
    ['Chicken rice bowl', { chicken: 130, rice: 220, veg: 150, oil: 8 }],
    ['Tuna pasta', { tuna: 120, pasta: 200, veg: 150, oil: 10 }],
    ['Loaded cottage cheese potato', { cottage: 200, potato: 250, veg: 150, seeds: 15 }],
    ['Tofu rice bowl', { tofu: 200, rice: 200, veg: 150 }],
    ['Lentil and quinoa salad', { lentils: 220, quinoa: 120, veg: 150, oil: 10 }],
  ],
  Snack: [
    ['Yoghurt with berries and almonds', { yoghurt: 200, berries: 100, almonds: 15 }],
    ['Protein shake, banana and seeds', { whey: 30, banana: 120, seeds: 12 }],
    ['Vegan protein shake, banana and seeds', { pea: 35, banana: 120, seeds: 15 }],
  ],
  Dinner: [
    ['Salmon with sweet potato', { salmon: 130, sweetPotato: 250, veg: 200 }],
    ['Beef mince with potatoes', { beef: 130, potato: 250, veg: 200, oil: 5 }],
    ['Tofu stir-fry with rice', { tofu: 200, rice: 200, veg: 200, oil: 5 }],
    ['Chickpea curry with rice', { chickpeas: 200, rice: 150, veg: 200, oil: 8 }],
    ['Black bean and sweet potato bowl', { beans: 200, sweetPotato: 200, veg: 150, avocado: 50 }],
  ],
}
const NOT_EATEN = { everything: [], vegetarian: ['meat', 'fish'], vegan: ['meat', 'fish', 'dairy', 'eggs'] }

const GOALS = { lose: { change: 0.8, protein: 2 }, muscle: { change: 1.1, protein: 1.8 }, strength: { change: 1.05, protein: 1.8 }, healthy: { change: 1, protein: 1.6 } }
// The Mifflin-St Jeor equation has no figure for "prefer not to say", so that uses the midpoint.
const SEX = { male: 5, female: -161, unsaid: -78 }

// 1 kg of bodyweight is roughly 7700 kcal. `from` is the weight the goal started at, so the pace stays the same on the way.
export function targets({ sex, age, height, weight, goal, days, target, weeks, from = weight }) {
  const bmi = weight / (height / 100) ** 2
  const resting = 10 * weight + 6.25 * height - 5 * age + SEX[sex]
  const maintenance = resting * (days <= 3 ? 1.375 : days <= 5 ? 1.465 : 1.55)
  const tooLightToCut = goal === 'lose' && bmi < 20
  const aims = target && weeks && ((goal === 'lose' && target < from) || (goal === 'muscle' && target > from))
  const wanted = aims ? (target - from) * 7700 / (weeks * 7) / maintenance : GOALS[goal].change - 1
  const reached = aims && (goal === 'lose' ? weight <= target : weight >= target)
  // However short the deadline, the plan never cuts more than 25% or adds more than 15%.
  const change = tooLightToCut || reached ? 0 : clamp(wanted, -0.25, 0.15)
  const kcal = Math.max(1200, Math.round(maintenance * (1 + change) / 10) * 10)
  // Protein follows the weight at BMI 27 at most, so it isn't overstated for heavier people.
  const protein = Math.round(GOALS[goal].protein * Math.min(weight, 27 * (height / 100) ** 2))
  const fat = Math.round(kcal * 0.3 / 9)
  return { kcal, protein, fat, carbs: Math.round((kcal - protein * 4 - fat * 9) / 4), maintenance: Math.round(maintenance / 10) * 10, tooLightToCut, capped: Math.abs(wanted - clamp(wanted, -0.25, 0.15)) > 0.001 }
}

const clamp = (x, low, high) => Math.min(high, Math.max(low, x))

export function eating({ diet, avoid }, goal, day = 0) {
  const banned = new Set([...NOT_EATEN[diet], ...avoid])
  const slots = Object.entries(MEALS)
  // Big eaters get a second snack instead of oversized portions.
  const extra = goal.kcal > 2800
  if (extra) slots.splice(1, 0, ['Morning snack', [...MEALS.Snack.slice(1), MEALS.Snack[0]]])
  const meals = slots.map(([meal, dishes]) => {
    const allowed = dishes.filter(([, foods]) => Object.keys(foods).every(f => !banned.has(FOODS[f][4])))
    return [meal, ...allowed[day % allowed.length]]
  })
  const want = [goal.protein, goal.carbs, goal.fat]
  const items = meals.flatMap(([meal, , foods]) => Object.entries(foods).map(([food, grams]) => ({ meal, food, base: grams * goal.kcal / (extra ? 2600 : 2200), times: 1 })))
  for (const item of items) item.share = want.map((w, m) => item.base * FOODS[item.food][m + 1] / 100 / w)
  // Least squares, one food at a time: hit the macros while staying close to usual portions.
  const off = want.map((_, m) => items.reduce((sum, i) => sum + i.share[m], -1))
  for (let round = 0; round < 400; round++) {
    for (const item of items) {
      if (item.food === 'veg') continue
      const pull = item.share.reduce((sum, s, m) => sum + s * (off[m] - s * item.times), 0)
      const size = item.share.reduce((sum, s) => sum + s * s, 0)
      const times = clamp((1 - 400 * pull) / (1 + 400 * size), 0.5, item.food === 'whey' || item.food === 'pea' ? 3 : 1.8)
      item.share.forEach((s, m) => { off[m] += s * (times - item.times) })
      item.times = times
    }
  }
  for (const item of items) item.grams = Math.max(5, Math.round(item.base * item.times / 5) * 5)
  const [protein, carbs, fat] = [1, 2, 3].map(m => Math.round(items.reduce((sum, i) => sum + i.grams * FOODS[i.food][m] / 100, 0)))
  return {
    meals: meals.map(([meal, dish]) => ({ meal, dish, foods: items.filter(i => i.meal === meal).map(i => [FOODS[i.food][0], i.grams]) })),
    total: { protein, carbs, fat, kcal: protein * 4 + carbs * 4 + fat * 9 },
  }
}

// Each movement lists its exercises best first, with the kit each one needs.
const MOVES = {
  squat: [['Squat', 'barbell'], ['Leg Press', 'machines'], ['Goblet Squat', 'dumbbells'], ['Kettlebell Goblet Squat', 'kettlebell'], ['Band Squat', 'bands'], ['Bodyweight Squat']],
  hinge: [['Romanian Deadlift', 'barbell'], ['Dumbbell Romanian Deadlift', 'dumbbells'], ['Kettlebell Swing', 'kettlebell'], ['Leg Curl Machine', 'machines'], ['Band Good Morning', 'bands'], ['Glute Bridge']],
  lunge: [['Dumbbell Lunge', 'dumbbells'], ['Kettlebell Lunge', 'kettlebell'], ['Reverse Lunge']],
  chest: [['Bench Press', 'barbell', 'bench'], ['Dumbbell Bench Press', 'dumbbells', 'bench'], ['Chest Press Machine', 'machines'], ['Dumbbell Floor Press', 'dumbbells'], ['Band Chest Press', 'bands'], ['Push-up']],
  press: [['Overhead Press', 'barbell'], ['Dumbbell Shoulder Press', 'dumbbells'], ['Shoulder Press Machine', 'machines'], ['Kettlebell Press', 'kettlebell'], ['Band Overhead Press', 'bands'], ['Pike Push-up']],
  row: [['Barbell Row', 'barbell'], ['Dumbbell Row', 'dumbbells'], ['Seated Cable Row', 'machines'], ['Kettlebell Row', 'kettlebell'], ['Band Row', 'bands'], ['Prone Y-T-W Raise']],
  pull: [['Pull-up', 'bar'], ['Lat Pulldown', 'machines'], ['Band Pulldown', 'bands'], ['Dumbbell Pullover', 'dumbbells', 'bench'], ['Superman Pull']],
  side: [['Dumbbell Lateral Raise', 'dumbbells'], ['Cable Lateral Raise', 'machines'], ['Band Lateral Raise', 'bands'], ['Plank Shoulder Tap']],
  rear: [['Face Pull', 'machines'], ['Dumbbell Reverse Fly', 'dumbbells'], ['Band Pull-apart', 'bands'], ['Reverse Snow Angel']],
  biceps: [['Dumbbell Curl', 'dumbbells'], ['Barbell Curl', 'barbell'], ['Cable Curl', 'machines'], ['Band Curl', 'bands'], ['Chin-up', 'bar']],
  triceps: [['Triceps Pushdown', 'machines'], ['Dumbbell Triceps Extension', 'dumbbells'], ['Band Pushdown', 'bands'], ['Close-grip Push-up']],
  core: [['Hanging Knee Raise', 'bar'], ['Dead Bug']],
}
const SESSIONS = {
  'Full Body A': ['squat', 'chest', 'row', 'core'], 'Full Body B': ['hinge', 'press', 'pull', 'lunge'],
  Upper: ['chest', 'row', 'press', 'pull', 'biceps', 'triceps'], Lower: ['squat', 'hinge', 'lunge', 'core'],
  Push: ['chest', 'press', 'side', 'triceps'], Pull: ['pull', 'row', 'rear', 'biceps'], Legs: ['squat', 'hinge', 'lunge', 'core'],
}
const CARDIO = {
  'Steady Cardio': [['Walk fast, jog, cycle or swim', '30–40 min, able to talk']],
  Intervals: [['Easy warm-up', '5 min'], ['Hard effort, then easy pace', '8 × 1 min on, 1 min off'], ['Easy cool-down', '5 min']],
}
const SPLITS = {
  2: ['Full Body', 'Full Body A', 'Full Body B'],
  3: ['Full Body', 'Full Body A', 'Full Body B', 'Full Body A'],
  4: ['Upper / Lower', 'Upper', 'Lower', 'Upper', 'Lower'],
  5: ['Upper / Lower + Push Pull Legs', 'Upper', 'Lower', 'Push', 'Pull', 'Legs'],
  6: ['Push Pull Legs', 'Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
}
const CARDIO_WEEK = ['Full Body A', 'Steady Cardio', 'Full Body B', 'Intervals', 'Full Body A', 'Steady Cardio']
const WEEKDAYS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Short workouts keep the main lifts first; newcomers do one set less, and 90 minute workouts one more.
const MOST_LIFTS = { 15: 2, 30: 3, 45: 4 }
export function training({ type, goal, days, kit, length, experience }) {
  const extra = (length === 90 ? 1 : 0) - (experience === 'never' || experience === 'beginner' ? 1 : 0)
  const usable = type === 'bodyweight' ? kit.filter(k => k === 'bar') : kit
  const heavy = type !== 'bodyweight' && (type === 'strength' || goal === 'strength')
  const [name, ...week] = type === 'cardio' ? ['Full Body + Cardio', ...CARDIO_WEEK.slice(0, days)] : SPLITS[days]
  return {
    name,
    sessions: week.map((session, i) => {
      const lifts = (SESSIONS[session] ?? []).flatMap((move, n) => {
        const pick = MOVES[move].find(([, ...needs]) => needs.every(k => usable.includes(k)))
        if (!pick) return []
        const [exercise, ...needs] = pick
        return [[exercise, move === 'core' ? '3 × 10–15' : heavy && n < 2 && needs.length ? '4 × 4–6' : needs.length ? '3 × 8–12' : '3 × 8–20']]
      })
      lifts.splice(MOST_LIFTS[length] ?? lifts.length)
      for (const l of lifts) l[1] = l[1].replace(/^\d+/, n => Number(n) + extra)
      if (type === 'mixed') lifts.push(['Bike, row, run or skip', '10 min, brisk'])
      return { day: DAY_NAMES[WEEKDAYS[days][i]], session, lifts: CARDIO[session] ?? lifts }
    }),
  }
}
