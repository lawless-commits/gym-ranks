// The body display: a front and a back figure whose muscles are filled by a colour function. Drawn as the left half and mirrored.
const BODY = 'M100 48L88 48L88 62C88 72 82 76 72 78C52 79 41 86 39 104C37 116 33 128 30 140C26 152 24 160 22 172C18 186 14 196 12 204C6 210 2 216 4 219C5 222 8 220 10 219C8 228 14 234 20 228C26 222 25 210 24 204C32 190 40 178 45 164C50 150 54 138 56 126C58 146 62 160 63 172C60 186 52 198 50 214C46 240 50 268 56 290C48 312 44 330 50 350C54 370 58 390 58 404C50 416 34 424 28 434C26 442 36 445 48 444C62 444 72 438 76 424C74 410 74 396 76 384C82 362 84 340 78 316C78 304 80 294 82 284C90 262 96 238 98 216L100 212Z'
const SHOULDER = 'M66 81C48 80 40 90 39 108C39 115 42 118 46 116C50 104 58 95 71 88Z'
const UPPER_ARM = 'M50 118C42 120 34 132 32 148C32 158 38 162 44 158C52 148 56 134 54 122Z'
const FOREARM = 'M30 156C24 168 18 186 15 200L24 203C34 190 42 176 45 163C40 166 34 164 30 156Z'

const FRONT = [
  ['traps', 'M87 68C82 76 74 79 64 81L94 85L98 74Z'],
  ['shoulders', SHOULDER],
  ['chest', 'M98 88L76 88C64 92 54 102 52 112C62 122 82 124 98 114Z'],
  ['biceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['obliques', 'M56 121C62 127 72 128 82 125L80 186C85 198 92 206 96 212L90 212C76 200 66 188 64 172C60 156 58 140 56 121Z'],
  ['core', 'M98 120C92 125 87 126 84 129L82 180C84 194 92 206 98 212Z'],
  ['quads', 'M56 196C48 214 48 250 56 284C62 290 68 288 70 280C72 290 80 288 82 278C90 256 94 236 95 216C80 214 66 206 56 196Z'],
  ['calves', 'M55 302C46 318 46 336 52 354C56 370 60 384 62 392C66 372 68 340 66 314C64 304 58 300 55 302ZM71 310C73 330 71 360 69 384C76 366 82 340 77 316Z'],
]
const BACK = [
  ['traps', 'M98 66L90 66C86 74 76 79 64 81C76 88 86 96 90 112L98 140Z'],
  ['shoulders', SHOULDER],
  ['back', 'M87 106C76 106 64 108 55 118C57 134 62 148 66 158C78 160 92 156 97 146L89 114Z'],
  ['triceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['lower back', 'M98 150C92 160 78 164 67 162C66 170 66 176 64 182C78 184 92 196 98 210Z'],
  ['glutes', 'M62 186C52 196 48 212 52 226C62 238 88 238 98 218C94 202 82 188 62 186Z'],
  ['hamstrings', 'M53 234C50 254 54 274 60 292C66 296 72 292 74 284C78 294 82 288 84 280C90 262 94 248 95 230C84 240 66 242 53 234Z'],
  ['calves', 'M56 302C46 320 46 336 54 354C60 362 66 360 67 350C70 362 78 358 80 348C84 330 82 314 78 302C70 308 62 308 56 302Z'],
]
// Thin lines that split the big areas: the abs, quads, hamstrings and upper back.
const LINES = { front: 'M83 142L98 139M83 158L98 156M82 175L98 174M70 280C66 258 66 236 73 214M64 98C76 100 88 100 98 100', back: 'M74 284C70 266 70 250 74 240M70 112C76 126 84 136 94 142M67 350C64 334 64 320 67 308' }

// `colourOf` gets a muscle name and returns its colour. The figure is 200 by 448.
export const figure = (side, colourOf, skin = '#c4c3cc', line = skin) => {
  const half = `<path d="${BODY}" fill="${skin}"/>${(side === 'front' ? FRONT : BACK).map(([muscle, d]) => `<path d="${d}" fill="${colourOf(muscle)}" data-muscle="${muscle}"/>`).join('')}<path d="${LINES[side]}" fill="none" stroke="${line}" stroke-width="1.5" opacity=".7"/>`
  return `<path d="M100 4C84 4 78 15 79 29C75 28 75 38 80 39C82 50 91 59 100 59C109 59 118 50 120 39C125 38 125 28 121 29C122 15 116 4 100 4Z" fill="${skin}"/><g>${half}</g><g transform="matrix(-1 0 0 1 200 0)">${half}</g>`
}

export const UNRANKED = '#a9a6c4'
// Two ranks get their own shade on the body: silver would look unranked, and wood would look bronze.
const SHADES = { Silver: '#82929a', Wood: '#8a5730' }
export const onBody = ([name, , colour]) => SHADES[name] ?? colour

// Each group's picture is a close-up of the same figure: side, then the part of it to show.
const CLOSE_UPS = { Arms: ['front', '0 100 70 130'], Legs: ['front', '30 190 140 230'], Core: ['front', '50 110 100 110'], Chest: ['front', '40 70 120 70'], Back: ['back', '35 60 130 160'], Shoulders: ['front', '30 55 140 80'] }
export const groupIcon = (group, muscles) => {
  const [side, box] = CLOSE_UPS[group]
  return `<svg class="group-icon" viewBox="0 0 44 48" aria-hidden="true"><path d="M22 1l20 11.500v23L22 47 2 35.500v-23z" fill="#b3cbe9"/><svg x="8" y="10" width="28" height="28" viewBox="${box}">${figure(side, m => muscles.includes(m) ? '#4d7fbd' : '#8fb0d8', '#8fb0d8', '#b3cbe9')}</svg></svg>`
}
