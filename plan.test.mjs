import assert from 'node:assert/strict'
import { eating, targets, training } from './plan.js'

const subsets = list => list.reduce((all, x) => [...all, ...all.map(s => [...s, x])], [[]])
const AVOID = ['dairy', 'eggs', 'nuts', 'gluten', 'fish', 'soy']
const KIT = ['barbell', 'bench', 'dumbbells', 'machines', 'bar', 'bands', 'kettlebell']

// Mifflin-St Jeor by hand: 10*80 + 6.25*180 - 5*30 + 5 = 1780, times 1.465 = 2608
const man = { sex: 'male', age: 30, height: 180, weight: 80, days: 4 }
assert.equal(targets({ ...man, goal: 'healthy' }).kcal, 2610)
assert.equal(targets({ ...man, goal: 'lose' }).kcal, 2090)
assert.equal(targets({ ...man, goal: 'lose' }).protein, 160)
assert.equal(targets({ ...man, weight: 60, goal: 'lose' }).tooLightToCut, true)
assert.equal(targets({ sex: 'female', age: 85, height: 145, weight: 45, days: 2, goal: 'lose' }).kcal, 1200)

// Many sets of foods to avoid leave the same dishes, so each different menu is checked once per person.
const menus = new Map()
for (const diet of ['everything', 'vegetarian', 'vegan']) for (const avoid of subsets(AVOID)) for (let day = 0; day < 5; day++) {
  menus.set(eating({ diet, avoid }, targets({ ...man, goal: 'healthy' }), day).meals.map(m => m.dish).join(), [{ diet, avoid }, day])
}
let worst = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
for (const [sex, age, height, weight, days] of [['male', 30, 180, 80, 4], ['male', 22, 200, 130, 6], ['female', 60, 155, 50, 2], ['female', 28, 168, 95, 3], ['unsaid', 40, 172, 70, 5]]) {
  for (const goal of ['lose', 'muscle', 'strength', 'healthy']) {
    const want = targets({ sex, age, height, weight, days, goal })
    assert(want.carbs > 50, 'carbs stay sensible')
    for (const [eater, day] of menus.values()) {
      const { meals, total } = eating(eater, want, day)
      assert.equal(meals.length, want.kcal > 2800 ? 5 : 4)
      for (const [food, grams] of meals.flatMap(m => m.foods)) assert(grams <= (food.includes('powder') ? 80 : 800),`${grams} g of ${food}`)
      for (const k in worst) {
        worst[k] = Math.max(worst[k], Math.abs(total[k] / want[k] - 1))
      }
    }
  }
}
console.log('Largest miss against the target:', Object.entries(worst).map(([k, v]) => `${k} ${(v * 100).toFixed(1)}%`).join(', '))
assert(worst.kcal < 0.07 && worst.protein < 0.2 && worst.carbs < 0.1 && worst.fat < 0.2)

// A target weight and date set the pace, within safe limits
const cut = (target, weeks, more) => targets({ ...man, goal: 'lose', target, weeks, ...more })
assert.equal(cut(76, 16).kcal, 2330) // 4 kg over 16 weeks is 275 kcal a day below 2608
assert.equal(cut(60, 4).capped, true)
assert.equal(cut(60, 4).kcal, 1960, 'never more than 25% below')
assert.equal(cut(76, 16, { weight: 78, from: 80 }).capped, false)
assert.equal(cut(76, 16, { weight: 76, from: 80 }).kcal, targets({ ...man, weight: 76, goal: 'healthy' }).kcal, 'goal reached, hold')
const short = training({ type: 'muscle', goal: 'muscle', days: 4, kit: ['dumbbells'], length: 30, experience: 'beginner' })
assert(short.sessions.every(s => s.lifts.length === 3 && s.lifts.every(l => l[1].startsWith('2 ×'))))
assert(training({ type: 'muscle', goal: 'muscle', days: 4, kit: [], length: 90 }).sessions[0].lifts[0][1].startsWith('4 ×'))

const text = plan => JSON.stringify(plan.meals).toLowerCase()
const want = targets({ ...man, goal: 'muscle' })
for (let day = 0; day < 5; day++) {
  assert(!/chicken|beef|salmon|tuna|egg|yoghurt|cottage|whey/.test(text(eating({ diet: 'vegan', avoid: [] }, want, day))))
  assert(!/oats|pasta|bread|peanut|almond|tofu/.test(text(eating({ diet: 'everything', avoid: ['gluten', 'nuts', 'soy'] }, want, day))))
}

for (const kit of subsets(KIT)) for (const type of ['muscle', 'strength', 'bodyweight', 'cardio', 'mixed']) for (const days of [2, 3, 4, 5, 6]) {
  const { sessions } = training({ type, goal: 'muscle', days, kit })
  assert.equal(sessions.length, days)
  for (const { day, session, lifts } of sessions) {
    assert(day)
    assert(lifts.length >= (/Cardio/.test(session) ? 1 : 3), `${type} ${days} ${session}`)
    assert.equal(new Set(lifts.map(l => l[0])).size, lifts.length, 'no exercise twice in a session')
  }
}
assert(!JSON.stringify(training({ type: 'muscle', goal: 'muscle', days: 6, kit: [] })).match(/Barbell|Dumbbell|Machine|Cable|Band |Pull-up|Chin-up/))
console.log('All plan checks passed')
