import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as art from './art.mjs'
import * as c from './content.mjs'
import { figure, onBody } from './body.js'
import { GROUPS, LIBRARY, MUSCLES, RANKS } from './gym.js'
import { CALCULATORS } from './tools.js'

const WEIGHTS = [400, 600, 700, 800, 900]

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const each = (list, fn) => list.map(fn).join('')
const logo = `<a class="logo" href="/">${art.mark}<span>${esc(c.BRAND)}</span></a>`
const links = each(c.nav, ([text, href]) => `<a href="${href}">${text}</a>`)

const header = `<header class="header"><div class="container"><nav class="nav" aria-label="Main">${logo}<div class="nav-right"><div class="nav-links">${links}</div><button class="menu-button" type="button" aria-expanded="false" aria-controls="menu" aria-label="Toggle menu"><svg viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path data-open d="M1 4h20M1 11h20M1 18h20"/><path data-close d="M4 4l14 14M18 4L4 18"/></svg></button></div></nav></div><div class="mobile-menu" id="menu">${links}</div></header>`

const cta = ([title, text]) => `<section class="section"><div class="container"><div class="cta"><div><h2 class="display">${esc(title)}</h2><p class="lead">${esc(text)}</p><div class="landing-buttons"><a class="button" href="/gym">Open My Gym</a></div></div>${art.mascotFire}</div></div></section>`

const f = c.footer
const footer = `<footer class="footer"><div class="container"><h2 class="sr-only">Footer</h2><div class="footer-top">${logo}<div class="footer-columns">${each(f.columns, ([title, items]) => `<div><h3>${title}</h3><ul>${each(items, ([text, href]) => `<li><a href="${href}">${esc(text)}</a></li>`)}</ul></div>`)}</div></div><p class="legal">${esc(f.legal)}</p></div></footer>`

const layout = ({ title, description, module, app }, main) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1a1524">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/icon-180.png">
<meta name="apple-mobile-web-app-title" content="${esc(c.BRAND)}">
<meta name="mobile-web-app-capable" content="yes">
<link rel="stylesheet" href="/style.css">
<script src="/script.js" defer></script>${module ? `\n<script src="${module}" type="module"></script>` : ''}
</head>
<body${app ? ` class="${app}"` : ''}>
${header}
<main>${main}</main>
${app ? '' : footer}
</body>
</html>
`

const faq = list => `<div class="faq">${each(list, ([q, a], i) => `<div class="card"><button type="button" aria-expanded="false" aria-controls="answer-${i}"><span class="strong">${esc(q)}</span>${art.chevron}</button><div class="answer" id="answer-${i}"><p class="body">${esc(a)}</p></div></div>`)}</div>`
const page = (p, body, { narrow } = {}) => layout(p, `
<section class="page"><div class="container${narrow ? ' narrow' : ''}"><nav aria-label="Breadcrumb"><ol class="crumbs small"><li><a href="/">Home</a></li><li aria-hidden="true">/</li><li aria-current="page">${esc(p.crumb)}</li></ol></nav><h1 class="title">${esc(p.h1)}</h1><p class="body${narrow ? '' : ' capped'}">${esc(p.lead)}</p>${body}</div></section>
${cta(p.cta)}`)
const cards = (base, list, { three, more } = {}) => `<div class="grid page-cards${three ? ' three' : ''}">${each(list, ([slug, title, text, count]) => `<a class="card" href="${base}/${slug}"><p class="strong">${esc(title)}</p><p class="small">${esc(text)}</p>${more ? `<p class="more-link">${more(count)} ${art.arrow}</p>` : ''}</a>`)}</div>`

const choices = ({ name, many, options }) => `<div class="grid choices">${each(options, ([value, label, hint]) => `<label class="choice"><input type="${many ? 'checkbox' : 'radio'}" name="${name}" value="${value}"${many ? '' : ' required'}><span><b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span></label>`)}</div>`
const numbers = list => `<div class="grid measures">${each(list, ([name, label, unit, min, max, step]) => Array.isArray(unit) ? `<label><span class="small">${label}</span><select name="${name}">${each(unit, ([value, text]) => `<option value="${value}">${text}</option>`)}</select></label>` : `<label><span class="small">${label} (${unit})</span><input type="number" name="${name}" min="${min}" max="${max}" step="${step}" inputmode="${step < 1 ? 'decimal' : 'numeric'}" required></label>`)}</div>`
const ruler = ([name, label, unit, min, max, step, start, other], must) => `<div class="ruler" data-unit="${unit}"${must ? ' data-must' : ''}>${other ? `<div class="units">${each([['metric', unit], ['other', other]], ([v, t], i) => `<label><input type="radio" name="unit-${name}" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`)}</div>` : `<p class="small">${label}</p>`}<output for="${name}"></output><div class="ruler-row"><button type="button" data-nudge="-1" aria-label="${label}: less">−</button><input type="range" id="${name}" name="${name}" min="${min}" max="${max}" step="${step}" value="${start}" aria-label="${label}"><button type="button" data-nudge="1" aria-label="${label}: more">+</button></div></div>`
const plannerForm = steps => `<noscript><p class="body">The planner needs JavaScript. Please switch it on and reload the page.</p></noscript><form class="planner" method="post" novalidate hidden><div class="planner-progress"><button class="planner-back" type="button" data-back aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M10 6l-6 6 6 6"/></svg></button><progress max="${steps.length}" value="1" aria-label="Progress"></progress></div><p class="sr-only planner-count" aria-live="polite"></p>${each(steps, (s, i) => `<fieldset aria-labelledby="ask-${i}"${s.step ? ` data-step="${s.step}"` : ''}><div class="ask">${art.mascotNotes}<p class="bubble" id="ask-${i}" tabindex="-1">${esc(s.q)}</p></div>${s.options ? choices(s) : ''}${each(s.rulers ?? [], r => ruler(r, s.must))}${s.pace ? '<p class="pace card" aria-live="polite"></p>' : ''}${s.hint ? `<p class="small planner-hint">${esc(s.hint)}</p>` : ''}${s.extra ? `<div role="group" aria-label="${esc(s.extra.q)}"><p class="strong planner-extra">${esc(s.extra.q)}</p>${choices(s.extra)}</div>` : ''}</fieldset>`)}<div class="planner-next"><button class="button" type="submit" data-next>Next</button><button class="button quiet" type="button" data-skip>Skip for now</button></div></form><div class="plan-result" hidden></div>`

const gymPage = ({ nav }) => `<noscript><p class="body">My Gym needs JavaScript. Please switch it on and reload the page.</p></noscript><div class="gym" hidden><p class="gym-message body" role="status"></p><div class="gym-view"></div><div class="gym-timer" role="group" aria-label="Rest timer" hidden><span>Rest <b></b></span><button class="button quiet" type="button" data-rest="more">+30 s</button><button class="button" type="button" data-rest="skip">Skip</button></div><nav class="gym-nav" aria-label="My Gym">${each(nav, ([id, name]) => `<a href="#${id}">${art.navIcons[id]}<span>${name}</span></a>`)}</nav><datalist id="lifts"></datalist><datalist id="foods"></datalist></div>`
// My Gym and My Plan are laid out like a phone app: no page title or download panel around them.
const appPage = (p, body) => layout(p, `<section class="page app"><div class="container narrow"><h1 class="sr-only">${esc(p.h1)}</h1>${body}</div></section>`)
const calculator = (path, { fields }) => `<form class="calculator card" data-calculator="${path}" method="post">${numbers(fields)}<div class="planner-buttons"><button class="button" type="submit">Work it out</button></div></form><div class="calculator-result" aria-live="polite"></div>`
const table = (head, rows) => `<div class="table-scroll"><table><thead><tr>${each(head, t => `<th scope="col">${t}</th>`)}</tr></thead><tbody>${each(rows, ([name, ...cells]) => `<tr><th scope="row">${esc(name)}</th>${each(cells, t => `<td>${esc(t)}</td>`)}</tr>`)}</tbody></table></div>`
const gymLink = `<div class="planner-buttons"><a class="button" href="/gym">Log it in My Gym</a></div>`

const l = c.landing
const start = `<div class="landing-buttons"><a class="button" href="/plan" data-start>Build my free plan</a><a class="button quiet" href="/gym">Open My Gym</a></div>`
const rankCheck = `<form class="rank-check card" method="post"><h2 class="strong">${l.check.h2}</h2>${numbers([['lift', 'Exercise', l.check.lifts.map(n => [n, n])], ['kg', 'Weight lifted', 'kg', 1, 600, 0.5], ['reps', 'Reps', 'in one set', 1, 60, 1], ['sex', 'Gender', [['male', 'Male'], ['female', 'Female'], ['unsaid', 'Prefer not to say']]], ['weight', 'Bodyweight', 'kg', 35, 250, 0.1]])}<button class="button" type="submit">${l.check.button}</button><div class="rank-answer" aria-live="polite" hidden></div></form>`
const landing = layout({ ...l, module: '/home.js' }, `<div class="landing">
<div class="hero"><div class="container landing-top"><div><h1>${l.h1[0]} <span>${l.h1[1]}</span></h1><p class="body">${esc(l.lead)}</p>${start}<p class="small">${l.promise}</p></div>${rankCheck}</div></div>
<section class="section"><div class="container"><h2 class="display">${l.steps.h2}</h2><ol class="grid landing-steps">${each(l.steps.cards, ([title, text], i) => `<li class="card"><b>${i + 1}</b><h3 class="strong">${title}</h3><p class="body">${esc(text)}</p></li>`)}</ol></div></section>
<section class="section"><div class="container body-demo"><div><h2 class="display">${l.body.h2}</h2><p class="body">${esc(l.body.p)}</p><div class="demo-controls"><label class="demo-muscle"><span class="small">Muscle</span><select name="muscle">${each(MUSCLES, m => `<option value="${m}" data-rank="${l.body.sample[m]}">${m[0].toUpperCase()}${m.slice(1)}</option>`)}</select></label><fieldset><legend class="sr-only">Rank of this muscle</legend>${each(RANKS, r => `<label style="color:${r[2]}"><input type="radio" name="demo" value="${r[0]}">${art.rankBadge(r[0])}<span>${r[0]}</span></label>`)}</fieldset><p class="demo-standard card" aria-live="polite"></p></div><a class="ranks-link" href="/research/strength-standards">See every standard for your weight ${art.arrow}</a></div><div class="body-map">${each(['front', 'back'], side => `<svg viewBox="0 0 200 448" aria-hidden="true">${figure(side, m => onBody(RANKS.find(r => r[0] === l.body.sample[m])))}</svg>`)}</div></div></section>
<section class="section"><div class="container"><h2 class="display">${l.features.h2}</h2><div class="grid landing-features">${each(l.features.cards, ([icon, title, text, href, label]) => `<a class="card" href="${href}">${art.icons[icon]}<h3 class="strong">${title}</h3><p class="body">${esc(text)}</p><span class="more-link">${label} ${art.arrow}</span></a>`)}</div><h3 class="strong landing-tools">${l.tools}</h3><ul class="landing-chips">${each(c.tools.cards, ([slug, name]) => `<li><a href="${c.tools.path}/${slug}">${name}</a></li>`)}</ul></div></section>
<section class="section"><div class="container narrow"><h2 class="title centre">Good to know</h2>${faq(l.faq)}</div></section>
<section class="section"><div class="container"><div class="cta"><div><h2 class="display">${l.end[0]}</h2><p class="lead">${esc(l.end[1])}</p>${start.replace(' data-start', '')}</div>${art.mascotFire}</div></div></section></div>`)

const { gym, planner, exercises: ex, tools } = c
const pages = {
  '/': landing,
  [gym.path]: appPage({ ...gym, module: '/gym-app.js', app: 'app-page gym-page' }, gymPage(gym)),
  [planner.path]: appPage({ ...planner, module: '/plan-form.js', app: 'app-page' }, plannerForm(planner.steps)),
  [ex.path]: page(ex, `<h2>Browse by muscle group</h2>${cards(ex.path, ex.groups, { three: true, more: n => `${n} exercises in the app` })}<h2>Most popular</h2><div class="grid page-cards three">${each(ex.popular, ([slug, name, group]) => `<a class="card exercise" href="${ex.path}/${slug}"><div class="exercise-art">${art.exerciseArt(slug)}</div><div class="exercise-text"><p class="strong">${name}</p><p class="small">${group}</p></div></a>`)}</div>`),
  [tools.path]: page(tools, cards(tools.path, tools.cards, { three: true })),
}

const internalLinks = html => [...html.matchAll(/href="(\/[^"#.]*)(?:#([^"]+))?"/g)].map(([, path, hash]) => ({ path, hash }))
const named = [...f.columns.flatMap(([, items]) => items), ...ex.popular.map(([slug, name]) => [name, `${ex.path}/${slug}`])]
const nameOf = path => named.find(([, href]) => href === path)?.[0]
const own = (path, lead, body, module) => { pages[path] = page({ title: `${nameOf(path)} | ${c.BRAND}`, description: lead, crumb: nameOf(path), h1: nameOf(path), lead, cta: ex.cta, module }, body, { narrow: true }) }
for (const [path, calc] of Object.entries(CALCULATORS)) own(path, tools.cards.find(([slug]) => path.endsWith(slug))?.[2] ?? c.standards, calculator(path, calc), '/tool-form.js')
for (const [slug, title, text] of ex.groups) {
  const lifts = [...LIBRARY].filter(([, l]) => (Object.entries(GROUPS).find(([group]) => title.startsWith(group.replace(/s$/, '')))?.[1] ?? [slug]).includes(l.muscle))
  own(`${ex.path}/${slug}`, text, table(['Exercise', 'Main muscle', 'Equipment'], lifts.map(([name, l]) => [name, l.muscle === 'cardio' ? 'heart and lungs' : l.muscle, c.KIT_NAMES[l.kit]])) + gymLink)
}
for (const [slug, steps] of Object.entries(c.FORM)) own(`${ex.path}/${slug}`, 'How to do it, step by step. Start light, and add weight only when every rep looks the same.', `<div class="card exercise form-guide"><div class="exercise-art">${art.exerciseArt(slug)}</div><ol class="steps body">${each(steps, s => `<li>${s}</li>`)}</ol></div>${gymLink}`)
for (const { path, hash } of Object.values(pages).flatMap(internalLinks)) assert(pages[path], `Missing page ${path}`), assert(!hash || path === gym.path || pages[path].includes(`id="${hash}"`), `Missing target ${path}#${hash}`)

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/fonts', { recursive: true })
for (const [path, html] of Object.entries(pages)) {
  mkdirSync(`dist${path}`, { recursive: true })
  writeFileSync(`dist${path}/index.html`, html)
}
const fontDir = 'node_modules/@fontsource/figtree'
for (const w of WEIGHTS) cpSync(`${fontDir}/files/figtree-latin-${w}-normal.woff2`, `dist/fonts/figtree-${w}.woff2`)
cpSync(`${fontDir}/LICENSE`, 'dist/fonts/LICENSE')
writeFileSync('dist/style.css', each(WEIGHTS, w => `@font-face { font-family: Figtree; font-weight: ${w}; font-display: swap; src: url(/fonts/figtree-${w}.woff2) format("woff2"); }\n`) + readFileSync('style.css', 'utf8'))
mkdirSync('dist/art', { recursive: true })
for (const [name, body] of Object.entries(art.files)) writeFileSync(`dist/art/${name}`, body)
writeFileSync('dist/icon.svg', art.mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" color="#59b9f9"').replace('var(--mark-bg)', '#0f0a18'))
for (const file of ['script.js', 'home.js', 'plan.js', 'plan-form.js', 'gym.js', 'body.js', 'gym-app.js', 'store.js', 'tools.js', 'tool-form.js']) cpSync(file, `dist/${file}`)
cpSync('icons', 'dist/icons', { recursive: true })
writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n')
writeFileSync('dist/manifest.webmanifest', JSON.stringify({
  id: gym.path, name: c.BRAND, short_name: c.BRAND, description: c.landing.description, start_url: gym.path, scope: '/', display: 'standalone', orientation: 'portrait', background_color: '#0f0a18', theme_color: '#0f0a18',
  icons: [192, 512].flatMap(size => ['any', 'maskable'].map(purpose => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose }))),
  shortcuts: [['Start a workout', 'train'], ['Log food', 'food'], ['My bodygraph', 'bodygraph']].map(([name, hash]) => ({ name, url: `${gym.path}#${hash}` })),
}))

// What the phone keeps for use without signal. The version follows the content, so a new build replaces the old copy.
const offline = ['/', gym.path, planner.path, ...Object.keys(CALCULATORS), '/style.css', '/icon.svg', '/manifest.webmanifest', '/icons/icon-192.png', ...['script.js', 'home.js', 'plan.js', 'plan-form.js', 'gym.js', 'body.js', 'gym-app.js', 'store.js', 'tools.js', 'tool-form.js'].map(f => `/${f}`), ...WEIGHTS.map(w => `/fonts/figtree-${w}.woff2`), ...Object.keys(art.files).filter(f => !f.startsWith('exercise')).map(f => `/art/${f}`)]
const hash = createHash('sha256')
for (const file of offline) hash.update(readFileSync(pages[file] ? `dist${file}/index.html` : `dist${file}`))
writeFileSync('dist/sw.js', readFileSync('sw.js', 'utf8').replace('__VERSION__', `gym-${hash.digest('hex').slice(0, 12)}`).replace('__FILES__', JSON.stringify(offline)))
console.log(`Built ${Object.keys(pages).length} pages into dist`)
