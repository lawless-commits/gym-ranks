import { CALCULATORS } from './tools.js'

const form = document.querySelector('.calculator')
const output = document.querySelector('.calculator-result')
const { work, fields } = CALCULATORS[form.dataset.calculator]

form.addEventListener('submit', event => {
  event.preventDefault()
  if (!form.reportValidity()) return
  const data = new FormData(form)
  const { rows, head, note, error } = work(Object.fromEntries(fields.map(([name]) => [name, Number.isNaN(Number(data.get(name))) ? data.get(name) : Number(data.get(name))])))
  output.innerHTML = error ? `<p class="body">${error}</p>`
    : `<div class="table-scroll" tabindex="0" role="region" aria-label="Results"><table>${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small plan-note">${note}</p>`
})
