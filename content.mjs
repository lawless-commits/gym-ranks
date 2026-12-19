// All wording lives here. Change BRAND to rename the app everywhere.
import { GROUPS, LIBRARY } from './gym.js'

export const BRAND = 'Iron Ladder'

const B = BRAND
const ALL = [...LIBRARY.values()]
const count = group => ALL.filter(l => (GROUPS[group] ?? ['cardio']).includes(l.muscle)).length

export const nav = [
  ['My Gym', '/gym'],
  ['My Plan', '/plan'],
  ['Exercises', '/exercises'],
  ['Calculators', '/tools'],
  ['Rank standards', '/research/strength-standards'],
]

export const landing = {
  title: `${B} | Gym log, strength ranks and training plans`,
  description: 'Find your strength rank, get a training and meal plan, and log your workouts.',
  h1: ['Every lift has a rank.', 'What’s yours?'],
  lead: 'See how strong each muscle is, follow a training and meal plan made for you, and watch your ranks climb with every workout.',
  promise: 'No account needed. Your log stays on your phone.',
  check: {
    h2: 'Check your rank now',
    button: 'Show my rank',
    lifts: ['Bench Press', 'Squat', 'Deadlift', 'Overhead Press', 'Pull-up', 'Push-up'],
  },
  steps: {
    h2: 'From first question to first rank in minutes.',
    cards: [
      ['Answer a few questions', 'Your goal, body, equipment and schedule. It takes about two minutes.'],
      ['Get your plan', 'A weekly split, daily calories and macros, and meals that add up to them.'],
      ['Train and rank up', 'Log your sets. The weights, the charts and your ranks move with you.'],
    ],
  },
  body: {
    h2: 'Every muscle earns its own rank.',
    p: 'Strong chest, lagging calves? Most people are a mix. Each muscle is ranked by its own standard and takes that rank’s colour, so you can see what to train next. Tap a muscle, then a rank, to see what it takes.',
    // An example of someone whose muscles are at different ranks.
    sample: { chest: 'Platinum', back: 'Gold', traps: 'Gold', 'lower back': 'Silver', shoulders: 'Gold', biceps: 'Silver', triceps: 'Gold', forearms: 'Bronze', core: 'Silver', obliques: 'Bronze', quads: 'Diamond', hamstrings: 'Platinum', glutes: 'Diamond', calves: 'Wood' },
  },
  features: {
    h2: 'Everything you need to keep going.',
    cards: [
      ['dumbbell', 'A plan that adapts', 'Weights go up when you’re ready, and every fourth week is an easy one.', '/gym#train', 'Start training'],
      ['apple', 'Food diary', 'Log meals from your plan, search common foods, or add your own.', '/gym#food', 'Log a meal'],
      ['star', 'Charts and records', 'Your estimated max, weekly volume and personal bests for every exercise.', '/gym#progress', 'See progress'],
      ['flame', 'Streaks and quests', 'Small daily goals and a weekly streak that rest days don’t break.', '/gym#quests', 'See today’s quests'],
      ['cards', 'Health log', 'Follow your weight, body fat and 15 other measurements over time.', '/gym#body', 'Add a measurement'],
      ['link', 'Bring your history', 'Import a CSV file from another workout app and keep your old records.', '/gym#data', 'Import workouts'],
    ],
  },
  tools: 'Quick calculators, no plan needed',
  faq: [
    ['How do strength ranks work?', 'Your best set gives an estimated one rep max. That is compared with a very strong lift for someone of your gender and bodyweight, and scored from 1 to 1000. The score places you in one of nine ranks, each with three steps. The scale is this site’s own estimate, not an official standard.'],
    ['How do I put it on my phone?', 'On an iPhone, open this site in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome, open the menu, then tap Install app or Add to Home screen. After that it opens like any other app and works without signal. Do this before you start logging, because an iPhone keeps the installed app’s log apart from Safari’s.'],
    ['Can the whole family use it?', 'Yes. Everyone opens it on their own phone and gets their own plan, log and ranks. Nobody can see anyone else’s. Two people sharing one phone would share one log. The plan is for adults aged 18 and over.'],
    ['Where is my data kept?', 'Only in this browser, on this device. Nothing is sent anywhere. Clearing your browser’s data deletes it, so download a backup from your profile now and then.'],
    ['Can I bring workouts from another app?', 'Yes. Export a CSV file from the other app and import it from your profile in My Gym. Workouts you already have are skipped.'],
    ['Is the meal plan right for me?', 'It’s an estimate for healthy adults, and you can leave out foods you don’t eat. Check labels if you have an allergy, and ask a doctor or dietitian first if you are pregnant, take medication or have a health condition.'],
  ],
  end: ['Ready for your first rank?', 'Build your plan, log one set, and see where you stand.'],
}

export const gym = {
  path: '/gym', crumb: 'My Gym',
  title: `My Gym | ${B}`,
  description: 'Log workouts, see your ranks, and track food and measurements.',
  h1: 'My Gym',
  lead: 'Log your workouts, watch your ranks climb, and keep track of food and measurements. Everything stays on this device.',
  nav: [['home', 'Home'], ['food', 'Food'], ['train', 'Train'], ['ranks', 'Ranks'], ['profile', 'Profile']],
}

export const standards = 'Pick your gender and bodyweight to see the one rep max that each rank asks for, muscle by muscle.'
export const KIT_NAMES = { barbell: 'Barbell', dumbbells: 'Dumbbells', machines: 'Machine or cable', kettlebell: 'Kettlebell', bands: 'Resistance band', bar: 'Pull-up or dip bar', '': 'No equipment' }

// Short form guides for the most popular lifts.
export const FORM = {
  'bench-press': ['Lie with your eyes under the bar and your feet flat on the floor.', 'Pull your shoulder blades back and down, and keep them there.', 'Lower the bar to your mid chest with your elbows at about 45 degrees.', 'Press up until your arms are straight, with the bar over your shoulders.', 'Use a spotter or safety bars when the weight is heavy.'],
  squat: ['Rest the bar on your upper back and stand with your feet about shoulder width apart.', 'Take a breath and brace your middle as if someone is about to poke you.', 'Sit down between your hips, with your knees following your toes.', 'Go as low as you can without your lower back rounding.', 'Drive up through the whole foot, with your hips and chest rising together.'],
  deadlift: ['Stand with the bar over the middle of your feet.', 'Bend down, grip the bar just outside your legs, and bring your shins to it.', 'Lift your chest until your back is flat, then pull the slack out of the bar.', 'Push the floor away and keep the bar close to your legs.', 'Stand tall at the top, then lower it with your hips going back first.'],
  'pull-ups': ['Hang from the bar with your hands just wider than your shoulders.', 'Pull your shoulder blades down before you bend your arms.', 'Drive your elbows towards your ribs until your chin clears the bar.', 'Lower yourself slowly until your arms are straight again.', 'Loop a band under your feet if you can’t do five yet.'],
  'romanian-deadlift': ['Stand tall with the bar at your thighs and your knees slightly bent.', 'Push your hips straight back and let the bar slide down your legs.', 'Stop when your hamstrings feel tight, usually just below the knee.', 'Keep your back flat and your neck in line with it.', 'Squeeze your glutes to bring your hips forward again.'],
  'lat-pulldown': ['Set the pad so that your legs are held firmly in place.', 'Grip the bar just wider than your shoulders and lean back slightly.', 'Pull the bar to your upper chest, leading with your elbows.', 'Pause for a moment without swinging your body.', 'Let the bar rise slowly until your arms are straight.'],
}

export const planner = {
  path: '/plan', crumb: 'My Plan',
  title: `My Plan | ${B}`,
  description: 'Answer a few questions to get your calories, macros, a day of meals and a training split.',
  h1: 'Build my plan',
  lead: 'Answer a few quick questions and get your daily calories and macros, a day of meals to match, and a training split. Your answers stay on this device.',
  // A ruler is [name, label, unit, lowest, highest, step, start, the other unit it can show].
  steps: [
    { q: 'How experienced are you with working out?', name: 'experience', options: [['never', 'I’ve never worked out'], ['beginner', 'Beginner', 'Tried it before'], ['intermediate', 'Intermediate', 'Regular training'], ['advanced', 'Advanced', 'Years of experience']] },
    { q: 'Let’s get some basic info. I am…', name: 'sex', options: [['male', 'Male'], ['female', 'Female'], ['unsaid', 'Prefer not to say', 'Uses the average']] },
    { q: 'How tall are you?', rulers: [['height', 'Height', 'cm', 130, 220, 1, 170, 'ft/in']], must: true },
    { q: 'What’s your current weight?', hint: 'Your weight is needed to work out your ranks and calories. It stays on this device.', rulers: [['weight', 'Weight', 'kg', 35, 250, 0.5, 75, 'lb']], must: true },
    { q: 'How old are you?', hint: 'For adults aged 18 and over.', rulers: [['age', 'Age', 'years', 18, 90, 1, 25]], must: true },
    { q: 'What is your top fitness goal?', name: 'goal', options: [['lose', 'Lose weight and get lean'], ['muscle', 'Build muscle mass'], ['strength', 'Become stronger'], ['healthy', 'Stay fit and consistent']] },
    { q: 'Good for you! What’s your target weight, and by when?', step: 'target', rulers: [['target', 'Target weight', 'kg', 35, 300, 0.5, 70, 'lb'], ['weeks', 'Weeks', 'weeks', 4, 40, 1, 16]], pace: true },
    { q: 'What type of training do you do?', name: 'type', options: [['muscle', 'Bodybuilding', 'More reps'], ['strength', 'Strength', 'Heavy weights'], ['bodyweight', 'Bodyweight', 'Calisthenics'], ['cardio', 'Cardio', 'Plus some lifting'], ['mixed', 'A mix', 'Cardio finish']] },
    { q: 'Where do you train?', name: 'place', options: [['gym', 'At a gym'], ['home', 'At home'], ['outdoors', 'Outdoors']] },
    { q: 'Is this your equipment? You can change it later.', hint: 'Leave it all empty if you have none.', name: 'kit', many: true, options: [['dumbbells', 'Dumbbells'], ['kettlebell', 'Kettlebell'], ['barbell', 'Barbell and rack'], ['bench', 'Bench'], ['machines', 'Machines and cables'], ['bar', 'Pull-up bar'], ['bands', 'Resistance bands']] },
    { q: 'How long is your typical workout?', name: 'length', options: [['15', '15 minutes', 'Light and brief'], ['30', '30 minutes', 'Casual'], ['45', '45 minutes', 'Standard'], ['60', '60 minutes', 'Serious'], ['90', '90+ minutes', 'Intense']] },
    { q: 'How many times a week do you work out?', name: 'days', options: [['2', '2 days a week', 'Solid'], ['3', '3 days a week', 'Good'], ['4', '4 days a week', 'Great'], ['5', '5 days a week', 'Incredible'], ['6', '6 days a week', 'All in']] },
    { q: 'How do you eat?', name: 'diet', options: [['everything', 'I eat everything'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan']], extra: { q: 'Anything to leave out?', name: 'avoid', many: true, options: [['dairy', 'Dairy'], ['eggs', 'Eggs'], ['nuts', 'Nuts and peanuts'], ['gluten', 'Gluten'], ['fish', 'Fish'], ['soy', 'Soy']] } },
    { q: 'Let’s get your first rank! What’s your best lift?', step: 'rank', hint: 'Use a set you have really done. You can skip this.', name: 'lift', options: [['Push-up', 'Push-up'], ['Pull-up', 'Pull-up'], ['Bench Press', 'Bench Press'], ['Squat', 'Squat'], ['Deadlift', 'Deadlift']], rulers: [['lifted', 'Weight lifted', 'kg', 2.5, 400, 2.5, 40, 'lb'], ['reps', 'Reps', 'reps', 1, 60, 1, 5]] },
  ],
}

export const exercises = {
  path: '/exercises', crumb: 'Exercises',
  title: `Exercises | ${B}`,
  description: 'Browse exercises by muscle group, with form guides.',
  h1: 'Exercise Library',
  lead: `See which muscle each lift works and what kit it needs, then log any of the ${ALL.length} exercises in My Gym.`,
  groups: [
    ['chest', 'Chest Exercises', 'Push-ups, presses, and fly movements that train every part of the chest.', count('Chest')],
    ['back', 'Back Exercises', 'Rows, pulls, and hip hinges for a wide back and a stronger pull.', count('Back')],
    ['shoulders', 'Shoulder Exercises', 'Overhead presses, side raises, and work for the often missed rear delts.', count('Shoulders')],
    ['arms', 'Arm Exercises', 'Biceps curls plus triceps pushdowns and extensions.', count('Arms')],
    ['legs', 'Leg Exercises', 'Lunges, squats, hinges, and machine work for the whole lower body.', count('Legs')],
    ['core', 'Core Exercises', 'Raises, crunches, and bracing drills that build a strong, steady middle.', count('Core')],
    ['cardio', 'Cardio Exercises', 'Cardio and conditioning that helps you recover faster between sets.', count('Cardio')],
  ],
  popular: [
    ['bench-press', 'Bench Press', 'Chest'], ['squat', 'Squat', 'Legs'], ['deadlift', 'Deadlift', 'Legs'],
    ['pull-ups', 'Pull Ups', 'Back'], ['romanian-deadlift', 'Romanian Deadlift', 'Legs'], ['lat-pulldown', 'Lat Pulldown', 'Back'],
  ],
  cta: ['Ready to train?', 'Log a set in My Gym and see where it ranks.'],
}

export const tools = {
  path: '/tools', crumb: 'Calculators',
  title: `Calculators | ${B}`,
  description: 'Calculators for strength and nutrition.',
  h1: 'Calculators',
  lead: 'Quick answers to the sums every lifter runs into.',
  cards: [
    ['one-rep-max-calculator', 'One Rep Max Calculator', 'Enter the weight and reps of a tough recent set. See your likely max for one rep, with a table of percentages to plan from.'],
    ['tdee-calculator', 'TDEE Calculator', 'Find out roughly how many calories you burn in a day, with training counted. Add your details to get a target for holding, losing, or gaining weight.'],
    ['protein-calculator', 'Protein Intake Calculator', 'If you track just one macro, make it protein. Enter your weight and your goal to see how many grams to eat daily.'],
    ['macro-calculator', 'Macro Calculator', 'Turn a calorie target into real food goals. See how much protein, fat, and carbs to eat on a cut, at maintenance, or on a bulk.'],
    ['body-fat-calculator', 'Body Fat Calculator', 'Grab a tape measure and take a few quick readings. Add them here to get a fair estimate of your body fat.'],
    ['plate-calculator', 'Barbell Plate Calculator', 'Skip plate math between sets. Pick a bar and a target weight to see just what to load on each side.'],
  ],
  cta: ['Let My Gym do the sums.', 'It works out your max and your rank from every set you log.'],
}

export const footer = {
  columns: [
    ['APP', [['My Gym', '/gym'], ['My Plan', '/plan'], ['Rank standards', '/research/strength-standards']]],
    ['CALCULATORS', tools.cards.map(([slug, name]) => [name, `/tools/${slug}`])],
    ['EXERCISES', exercises.groups.map(([slug, name]) => [name, `/exercises/${slug}`])],
  ],
  legal: 'For our own use. The training and food tips are general information, not medical advice.',
}
