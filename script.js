const setOpen = (button, open) => button.setAttribute('aria-expanded', open)
const menu = document.querySelector('.menu-button')

document.addEventListener('click', ({ target }) => {
  const button = target.closest('[aria-expanded]')
  if (button) {
    const open = button.getAttribute('aria-expanded') === 'false'
    if (button !== menu) document.querySelectorAll('.faq [aria-expanded=true]').forEach(b => setOpen(b, false))
    setOpen(button, open)
  } else if (target.closest('.mobile-menu a')) setOpen(menu, false)
})

document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setOpen(menu, false)
    menu.focus()
  }
})

// Saves the app on the phone for use without signal. Only on a published (https) site, so a local preview always shows the latest build.
if (navigator.serviceWorker && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js')
