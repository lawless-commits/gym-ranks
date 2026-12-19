// Original artwork, drawn as SVG: small icons go inline, pictures become files in dist/art.

const svg = (w, h, body, cls = '') => `<svg${cls && ` class="${cls}"`} viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`

export const files = {}
const picture = (name, w, h, body, { cls = '', alt = '' } = {}) => {
  files[`${name}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
  return `<img${cls && ` class="${cls}"`} src="/art/${name}.svg" width="${w}" height="${h}" alt="${alt}">`
}

export const mark = svg(24, 24, '<path d="M9 0h10l5 6.5-5 6.5H9L5 6.5z" fill="currentColor"/><path d="M5 10h9l4.500 7-4.500 7H5L0 17z" fill="currentColor" stroke="var(--mark-bg)" stroke-width="1.6"/>', 'mark')

const STAR = 'M12 .4l3.4 7.6 7.8 1.1-5.7 5.8 1.4 8.3L12 19.2l-6.9 4 1.4-8.3L.8 9.1 8.6 8z'
export const chevron = svg(20, 20, '<path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', 'chevron')

export const arrow = svg(14, 12, '<path d="M1 6h11M7.5 1.500L12 6l-4.500 4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', 'arrow')

const RANKS = {
  Wood: ['#8a4a12', '#e08a2b'], Bronze: ['#a86238', '#e8a878'], Silver: ['#8f9ea3', '#e6eef0'],
  Gold: ['#b98a08', '#ffe04d'], Platinum: ['#2f9e95', '#8cf5e0'], Diamond: ['#5560b8', '#aab2ff'],
  Champion: ['#9a44b8', '#f0a0ff'], Titan: ['#6e1414', '#e03a3a'], Olympian: ['#0b7fc0', '#7fe3ff'],
}
export const rankBadge = name => {
  const [dark, light] = RANKS[name]
  const feathers = Math.ceil(Object.keys(RANKS).indexOf(name) / 2)
  const wing = Array.from({ length: feathers }, (_, i) => `<path d="M30 ${38 + i * 6}L${16 - (feathers - i) * 3} ${29 + i * 7}l4 8L30 ${45 + i * 5}z" fill="${light}" stroke="${dark}"/>`).join('')
  return picture(`rank-${name.toLowerCase()}`, 88, 88, `${wing}<g transform="matrix(-1 0 0 1 88 0)">${wing}</g><path d="M44 21l20 11.500v23L44 67 24 55.500v-23z" fill="${dark}"/><path d="M44 25l16.500 9.500v19L44 63l-16.500-9.500v-19z" fill="${light}" opacity=".75"/><path d="M44 32l9 12-9 12-9-12z" fill="${light}" stroke="${dark}" stroke-width="2"/><path d="M44 32v24l-9-12z" fill="#fff" opacity=".4"/>`, { alt: `${name} rank icon` })
}

export const mascotFire = picture('mascot-fire', 240, 256, '<path d="M42 221c0 24 36 35 80 35s80-11 80-35z" fill="#f1862b"/><path d="M114 0c32 12 40 26 37 40 10-5 24-2 28-14 0 24 36 34 36 74 8 2 12-2 16-10 16 44 10 98-24 128-20 20-50 26-87 26s-66-8-86-28C2 186-4 144 4 104c6 10 12 16 20 18-20-40 26-58 20-96 18 4 30 12 32 26C86 32 108 26 114 0z" fill="#f9d047"/><path d="M58 152c0-46 28-74 62-74s62 28 62 74v56c0 14-12 22-26 22H84c-14 0-26-8-26-22z" fill="#f1862b"/><path d="M62 128c4-32 28-50 58-50s54 18 58 50z" fill="#ff6a0a"/><path d="M66 124h108c2 22-10 32-26 32-12 0-20-6-28-16-8 10-16 16-28 16-16 0-28-10-26-32z" fill="#5c2a08"/><path d="M78 148l18-20M130 148l18-20" stroke="#b5713a" stroke-width="6"/><path d="M100 176q20 18 40 0" fill="none" stroke="#8a3a08" stroke-width="5" stroke-linecap="round"/><path d="M58 170q-22 6-18 30M182 170q22 6 18 30" fill="none" stroke="#f1862b" stroke-width="18" stroke-linecap="round"/><path d="M80 232h28M132 232h28" stroke="#ffe29a" stroke-width="14" stroke-linecap="round"/>', { cls: 'mascot-fire', alt: 'Mascot in a flame' })
export const mascotNotes = picture('mascot-notes', 112, 112, '<path d="M22 50C22 24 36 12 56 12s34 12 34 38v38c0 8-6 14-14 14H36c-8 0-14-6-14-14z" fill="#59b9f9"/><path d="M24 38c3-9 8-15 14-19h36c6 4 11 10 14 19-20-5-44-5-64 0z" fill="#28d13c"/><circle cx="44" cy="50" r="9" fill="#fff"/><circle cx="68" cy="50" r="9" fill="#fff"/><circle cx="46" cy="51" r="4.5" fill="#0f0a18"/><circle cx="66" cy="51" r="4.5" fill="#0f0a18"/><path d="M48 66q8 7 16 0" fill="none" stroke="#1f6fa8" stroke-width="3" stroke-linecap="round"/><rect x="16" y="62" width="24" height="30" rx="3" fill="#c96a1b"/><path d="M21 71h14M21 78h14M21 85h9" stroke="#ffe29a" stroke-width="2.5"/><path d="M72 90l14-22 6 4-14 22-7 3z" fill="#ffc21a"/><path d="M36 106h14M62 106h14" stroke="#59b9f9" stroke-width="11" stroke-linecap="round"/>', { cls: 'mascot-notes', alt: 'Mascot with a notepad' })

export const icons = {
  star: picture('icon-star', 80, 80, `<path transform="rotate(8 40 40) translate(4 4) scale(3)" d="${STAR}" fill="#ffc400" stroke="#ffc400" stroke-linejoin="round"/><path d="M18 34l14-3 5-11" fill="none" stroke="#ffe680" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  flame: picture('icon-flame', 80, 80, '<path d="M40 4c6 12 12 16 13 28 3-4 4-8 3-13 10 10 15 20 15 31 0 16-13 26-31 26S9 66 9 50c0-12 6-22 14-30-1 8 1 13 4 16 0-14 5-22 13-32z" fill="#ff6d00"/><path d="M40 34c10 10 17 16 17 26 0 9-7 15-17 15s-17-6-17-15c0-10 7-16 17-26z" fill="#ffb31a"/>'),
  apple: picture('icon-apple', 80, 80, '<path d="M38 22C20 12 5 24 5 42c0 18 14 34 25 34 4 0 6-2 10-2s6 2 10 2c11 0 25-16 25-34 0-18-17-30-37-20z" fill="#f44336"/><path d="M40 22c16-8 31 3 31 20 0 15-11 30-21 30-4 0-6-2-10-2z" fill="#fff3e0"/><ellipse cx="50" cy="46" rx="4" ry="6" fill="#5d4037"/><path d="M38 20C26 20 16 14 14 6c12-3 22 2 24 14z" fill="#4caf50"/><path d="M39 22c0-8 2-13 6-18" fill="none" stroke="#6d4c41" stroke-width="4"/>'),
  link: picture('icon-link', 80, 80, '<rect x="4" y="4" width="72" height="72" rx="14" fill="#ff5000"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 34h34M48 25l9 9-9 9"/><path d="M58 50H24M32 41l-9 9 9 9" opacity=".7"/></g>'),
  cards: picture('icon-cards', 160, 96, [[32, -14, '#b0496b', '#ff8a3d'], [128, 14, '#f46d6d', '#ffb0a0'], [80, 0, '#ffc53d', '#59b9f9']].map(([x, r, a, b]) => `<g transform="translate(${x} 48) rotate(${r})"><rect x="-27" y="-29" width="54" height="58" rx="5" fill="${a}"/><circle cy="8" r="13" fill="${b}"/><path d="M-12-18h24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>`).join(''), { cls: 'wide' }),
  dumbbell: picture('icon-dumbbell', 80, 80, '<g transform="rotate(-45 40 40)"><rect x="26" y="35" width="28" height="10" fill="#b8cbe8"/><g fill="#2f8be0"><rect x="2" y="24" width="12" height="32" rx="5"/><rect x="66" y="24" width="12" height="32" rx="5"/></g><g fill="#1f6fc8"><rect x="14" y="16" width="14" height="48" rx="6"/><rect x="52" y="16" width="14" height="48" rx="6"/></g></g>'),
}

// Figures are joints [x, y] in a 120 px square: head, shoulder, elbow, hand, hip, knee, foot.
const stand = [[60, 14], [60, 28], [63, 46], [62, 64], [60, 64], [58, 88], [56, 114]]
const POSES = {
  'bench-press': [[[24, 64], [38, 68], [30, 56], [44, 50], [76, 70], [98, 70], [100, 106]], [[24, 64], [38, 68], [41, 48], [44, 26], [76, 70], [98, 70], [100, 106]]],
  squat: [[[60, 14], [60, 28], [48, 40], [54, 27], [60, 64], [58, 88], [56, 114]], [[70, 42], [64, 56], [52, 68], [58, 55], [44, 86], [74, 86], [62, 114]]],
  deadlift: [[[82, 44], [70, 56], [72, 78], [74, 98], [42, 74], [68, 86], [58, 114]], stand],
  'pull-ups': [[[68, 36], [60, 46], [61, 28], [60, 8], [58, 76], [58, 94], [48, 112]], [[70, 14], [60, 26], [48, 22], [60, 8], [58, 56], [58, 76], [48, 94]]],
  'romanian-deadlift': [stand, [[88, 44], [74, 50], [74, 68], [72, 88], [40, 58], [52, 86], [50, 114]]],
  'lat-pulldown': [[[54, 34], [52, 48], [66, 34], [68, 14], [48, 82], [76, 80], [76, 110]], [[54, 34], [52, 48], [44, 64], [66, 48], [48, 82], [76, 80], [76, 110]]],
}
const line = (pts, color, w) => `<path d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const prop = (slug, hand) => {
  if (slug === 'bench-press') return line([[16, 80], [86, 80]], '#6b6b76', 7) + line([[28, 82], [28, 110]], '#6b6b76', 5) + line([[76, 82], [76, 110]], '#6b6b76', 5)
  if (slug === 'lat-pulldown') return line([[34, 94], [62, 94]], '#6b6b76', 7) + line([[96, 4], [96, 114]], '#8a8a96', 4) + line([[96, 4], [hand[0], 4], hand], '#8a8a96', 2)
  return ''
}
const bar = (slug, [x, y]) => {
  if (slug === 'pull-ups') return line([[36, 8], [84, 8]], '#8a8a96', 4)
  if (slug === 'lat-pulldown') return line([[x - 14, y], [x + 14, y]], '#d0d0d8', 4)
  return `<circle cx="${x}" cy="${y}" r="13" fill="#3a3a44" stroke="#59b9f9" stroke-width="3"/><circle cx="${x}" cy="${y}" r="3" fill="#d0d0d8"/>`
}
export const exerciseArt = slug => {
  const figure = ([head, shoulder, elbow, hand, hip, knee, foot]) =>
    prop(slug, hand) +
    line([hip, knee, foot], '#f2b28c', 8) + line([foot, [foot[0] + 9, foot[1]]], '#3b70c4', 7) +
    line([hip, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2]], '#15131c', 13) + line([shoulder, hip], '#3b70c4', 15) +
    bar(slug, hand) + line([shoulder, elbow, hand], '#f2b28c', 6) + `<circle cx="${head[0]}" cy="${head[1]}" r="9" fill="#f2b28c"/>`
  const [a, b] = POSES[slug]
  return picture(`exercise-${slug}`, 304, 120, `<g transform="translate(20)">${figure(a)}</g><g transform="translate(164)">${figure(b)}</g>`, { alt: `${slug.replaceAll('-', ' ')} demonstration` })
}

const navIcon = (colour, d) => svg(28, 28, `<path d="${d}" fill="${colour}"/>`)
export const navIcons = {
  home: navIcon('#59b9f9', 'M14 3L3 13h3v11h6v-7h4v7h6V13h3z'),
  food: navIcon('#4caf50', 'M14 9c-5-4-11-1-11 6 0 6 4 10 7 10 2 0 3-1 4-1s2 1 4 1c3 0 7-4 7-10 0-7-6-10-11-6zM14 8c0-3 2-5 5-6 0 3-2 5-5 6z'),
  train: svg(44, 48, '<path d="M22 1l20 11.5v23L22 47 2 35.5v-23z" fill="#59b9f9"/><path d="M22 15v18M13 24h18" stroke="#0f0a18" stroke-width="4" stroke-linecap="round"/>'),
  ranks: navIcon('#f59e2e', 'M14 2l10.500 6v12L14 26 3.500 20V8zM14 8l-1.800 3.800-4.200.5 3 2.900-.8 4.200L14 17.400l3.800 2-.8-4.200 3-2.900-4.200-.5z'),
  profile: navIcon('#b465d0', 'M14 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM3 25c0-5 5-8 11-8s11 3 11 8z'),
}
