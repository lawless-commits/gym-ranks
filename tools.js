// The calculators: the fields each one asks for, and how it works out the answer.
import { MAIN_LIFT, MUSCLES, oneRepMax, RANKS, standards } from './gym.js'
import { targets } from './plan.js'

const kg = n => `${Math.round(n * 2) / 2} kg`
const g = n => `${Math.round(n)} g`
const kcal = n => `${Math.round(n).toLocaleString('en')} kcal`
const SEX = ['sex', 'Gender', [['male', 'Male'], ['female', 'Female'], ['unsaid', 'Prefer not to say']]]
const WEIGHT = ['weight', 'Bodyweight', 'kg', 35, 250, 0.1]
const HEIGHT = ['height', 'Height', 'cm', 130, 220, 0.5]
const SPLIT = { cut: [35, 40, 25], hold: [30, 40, 30], bulk: [25, 50, 25] }
const PER_KG = { hold: [1.2, 1.6], muscle: [1.6, 2.2], lose: [1.8, 2.4] }
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]

// A field is [name, label, unit, lowest, highest, step] or [name, label, choices].
export const CALCULATORS = {
  '/tools/one-rep-max-calculator': {
    fields: [['lifted', 'Weight lifted', 'kg', 1, 600, 0.5], ['reps', 'Reps', 'in one set', 1, 12, 1]],
    work: ({ lifted, reps }) => {
      const max = oneRepMax(lifted, reps)
      return { rows: [['Estimated one rep max', kg(max)], ...[95, 90, 85, 80, 75, 70, 65, 60].map(p => [`${p}%`, kg(max * p / 100)])], note: 'This uses Epley’s formula, which is most accurate for sets of 10 reps or fewer.' }
    },
  },
  '/tools/tdee-calculator': {
    fields: [SEX, ['age', 'Age', 'years', 18, 90, 1], HEIGHT, WEIGHT, ['days', 'Training days', 'a week', 2, 6, 1]],
    work: values => {
      const at = goal => targets({ ...values, goal })
      const cut = at('lose')
      return { rows: [['You burn about', kcal(at('healthy').maintenance)], ['To lose weight', cut.tooLightToCut ? 'Not advised' : kcal(cut.kcal)], ['To hold your weight', kcal(at('healthy').kcal)], ['To gain muscle', kcal(at('muscle').kcal)]], note: cut.tooLightToCut ? 'Your weight is already at the low end for your height, so there is no weight loss target.' : 'These are daily estimates for healthy adults. Adjust by 100 to 200 kcal if the scale doesn’t follow after two weeks.' }
    },
  },
  '/tools/protein-calculator': {
    fields: [WEIGHT, ['goal', 'Goal', [['muscle', 'Build muscle'], ['lose', 'Lose fat'], ['hold', 'Stay healthy']]]],
    work: ({ weight, goal }) => {
      const [low, high] = PER_KG[goal].map(n => n * weight)
      return { rows: [['Protein a day', `${Math.round(low)}–${g(high)}`], ['Over 4 meals', `${Math.round(low / 4)}–${g(high / 4)} each`]], note: 'If you carry a lot of body fat, use your goal weight instead. Ask your doctor first if you have kidney disease.' }
    },
  },
  '/tools/macro-calculator': {
    fields: [['calories', 'Daily calories', 'kcal', 1200, 6000, 10], ['goal', 'Goal', [['cut', 'Cut'], ['hold', 'Maintenance'], ['bulk', 'Bulk']]]],
    work: ({ calories, goal }) => {
      const [p, c, f] = SPLIT[goal]
      return { rows: [['Protein', `${g(calories * p / 400)} (${p}%)`], ['Carbs', `${g(calories * c / 400)} (${c}%)`], ['Fat', `${g(calories * f / 900)} (${f}%)`]], note: 'Protein and carbs have 4 kcal per gram, and fat has 9.' }
    },
  },
  '/tools/body-fat-calculator': {
    fields: [['sex', 'Formula', [['male', 'Male'], ['female', 'Female']]], HEIGHT, ['neck', 'Neck', 'cm', 20, 70, 0.5], ['waist', 'Waist', 'cm', 45, 200, 0.5], ['hips', 'Hips', 'cm', 60, 200, 0.5]],
    work: ({ sex, height, neck, waist, hips }) => {
      const girth = sex === 'male' ? waist - neck : waist + hips - neck
      const fat = girth > 0 ? sex === 'male' ? 495 / (1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height)) - 450 : 495 / (1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(height)) - 450 : NaN
      return fat > 2 && fat < 70 ? { rows: [['Estimated body fat', `${fat.toFixed(1)}%`]], note: 'This is the US Navy tape method, which is usually within 3 to 4 points. The male formula doesn’t use the hip figure.' } : { error: 'Those measurements don’t give a sensible result. Please check them and try again.' }
    },
  },
  '/tools/plate-calculator': {
    fields: [['total', 'Target weight', 'kg', 10, 500, 0.5], ['bar', 'Bar', [['20', '20 kg'], ['15', '15 kg'], ['10', '10 kg']]]],
    work: ({ total, bar }) => {
      let side = (total - bar) / 2
      if (side < 0) return { error: 'The target is lighter than the bar. Pick a lighter bar or a heavier target.' }
      const rows = PLATES.flatMap(plate => {
        const n = Math.floor(side / plate + 1e-9)
        side -= n * plate
        return n ? [[`${plate} kg plates`, `${n} on each side`]] : []
      })
      return { rows: rows.length ? rows : [['Plates needed', 'None, just the bar']], note: side > 0.01 ? `These plates make ${total - side * 2} kg, the closest you can load without going over.` : 'This loads your target exactly.' }
    },
  },
  '/research/strength-standards': {
    fields: [SEX, WEIGHT],
    work: person => ({
      rows: MUSCLES.map(m => [`${m[0].toUpperCase()}${m.slice(1)}: ${MAIN_LIFT[m]}`, ...standards(MAIN_LIFT[m], person).slice(1).map(s => s.total)]),
      head: ['One rep max in kg', ...RANKS.slice(1).map(([name]) => name)],
      note: 'Each muscle has its own standard, so yours can sit at different ranks. Anything below the Bronze figure is Wood, and dumbbell figures are for one hand. These levels are this site’s own estimates, not official standards.',
    }),
  },
}
