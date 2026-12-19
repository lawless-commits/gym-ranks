// The front page: the live rank check, and the example body whose muscles each have their own rank.
import { figure, onBody, UNRANKED } from './body.js'
import { LIBRARY, MAIN_LIFT, milestone, rankLabel, rankOf, RANKS, rating, scoreOf, standards } from './gym.js'
import { load } from './store.js'

const form = document.querySelector('.rank-check')
const answer = document.querySelector('.rank-answer')
const lifted = form.elements.kg.closest('label')

const fit = () => {
  const body = LIBRARY.get(form.elements.lift.value).unit === 'body'
  lifted.hidden = body
  form.elements.kg.disabled = body
}
form.addEventListener('change', fit)
form.addEventListener('submit', event => {
  event.preventDefault()
  if (!form.reportValidity()) return
  const data = new FormData(form)
  const name = data.get('lift')
  const info = LIBRARY.get(name)
  const person = { sex: data.get('sex'), weight: Number(data.get('weight')) }
  const set = { kg: Number(data.get('kg') ?? 0), reps: Number(data.get('reps')) }
  const score = rating(scoreOf(info, set, person.weight), info, person)
  const rank = rankOf(score)
  const goal = milestone(name, set, person)
  const colour = m => m === info.muscle ? onBody(rank) : UNRANKED
  answer.style.setProperty('--rank', rank[2])
  answer.innerHTML = `<div><img src="/art/rank-${rank[0].toLowerCase()}.svg" width="120" height="120" alt=""><p class="strong">${name}</p><p class="rank-title">${rankLabel(score)}</p><p>${goal ? `${goal.change} to ${goal.label}` : 'That’s the top rank'}</p></div>
    <svg viewBox="0 0 200 448" aria-hidden="true">${figure(info.muscle === 'back' || info.muscle === 'hamstrings' ? 'back' : 'front', colour)}</svg>`
  answer.hidden = false
})
fit()

const demo = document.querySelector('.body-demo')
const muscle = demo.querySelector('select')
const picked = () => muscle.selectedOptions[0]
const showMuscle = () => {
  const { rank } = picked().dataset
  const i = RANKS.findIndex(([name]) => name === rank)
  const lift = MAIN_LIFT[muscle.value]
  const [him, her] = [{ sex: 'male', weight: 80 }, { sex: 'female', weight: 65 }].map(p => standards(lift, p)[i].text)
  demo.querySelector(`[type=radio][value=${rank}]`).checked = true
  for (const path of demo.querySelectorAll('.body-map [data-muscle]')) {
    const on = path.dataset.muscle === muscle.value
    if (on) path.setAttribute('fill', onBody(RANKS[i]))
    path.classList.toggle('picked', on)
  }
  demo.querySelector('.demo-standard').innerHTML = `<b style="color:${RANKS[i][2]}">${rank} ${picked().textContent.toLowerCase()}</b> ${i ? `takes a one rep max of <b>${him}</b> on the ${lift} for an 80 kg man, or <b>${her}</b> for a 65 kg woman${/Dumbbell/.test(lift) ? ', in each hand' : ''}.` : `is where everyone starts: log any ${lift} set to get it.`}`
}
demo.addEventListener('change', ({ target }) => {
  if (target.type === 'radio') picked().dataset.rank = target.value
  showMuscle()
})
demo.querySelector('.body-map').addEventListener('click', ({ target }) => {
  if (!target.dataset.muscle) return
  muscle.value = target.dataset.muscle
  showMuscle()
})
showMuscle()

// Someone who already has a log goes straight back to it.
const { plan, workouts } = load()
if (plan || workouts.length) {
  const start = document.querySelector('.landing [data-start]')
  start.textContent = 'Back to My Gym'
  start.href = '/gym'
}
