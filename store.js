// Keeps the training log on this device only.
import { clean } from './gym.js'

const KEY = 'gym-log'

export const load = () => {
  const raw = localStorage.getItem(KEY)
  try {
    return clean(JSON.parse(raw ?? '{}'))
  } catch {
    // Unreadable data is kept aside instead of being overwritten.
    localStorage.setItem(`${KEY}-unreadable`, raw)
    return clean({})
  }
}
export const save = state => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
export const wipe = () => {
  localStorage.removeItem(KEY)
  localStorage.removeItem(`${KEY}-unreadable`)
}
export const onOtherTab = fn => addEventListener('storage', e => { if (e.key === KEY || e.key === null) fn() })
