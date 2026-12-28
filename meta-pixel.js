(() => {
  const id = document.currentScript.dataset.pixelId
  if (!/^\d+$/.test(id)) return

  const key = 'magribache.meta.v1'
  const banner = document.getElementById('cookie-choice')
  const settings = document.getElementById('cookie-settings')
  const form = document.getElementById('devis-form')
  let active = false
  let initialized = false

  function enable() {
    if (active) return
    active = true
    if (initialized) {
      window.fbq('consent', 'grant')
      return
    }
    if (!window.fbq) {
      function fbq() {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments)
        else fbq.queue.push(arguments)
      }
      fbq.queue = []
      fbq.push = fbq
      fbq.loaded = true
      fbq.version = '2.0'
      window.fbq = window._fbq = fbq
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://connect.facebook.net/en_US/fbevents.js'
      document.head.append(script)
    }
    window.fbq('set', 'autoConfig', false, id)
    window.fbq('init', id)
    window.fbq('trackSingle', id, 'PageView')
    initialized = true
  }

  function apply(choice) {
    banner.hidden = choice === 'yes' || choice === 'no'
    if (choice === 'yes') enable()
    else if (active) {
      active = false
      window.fbq('consent', 'revoke')
    }
  }

  settings.hidden = false
  settings.addEventListener('click', () => {
    banner.hidden = false
    banner.querySelector('button').focus()
  })
  banner.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const choice = button.dataset.choice
      try { localStorage.setItem(key, choice) } catch {}
      apply(choice)
    })
  })
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue)
  })
  form.addEventListener('devis:confirmed', () => {
    if (active && initialized) window.fbq('trackSingle', id, 'Lead')
  })
  let saved
  try { saved = localStorage.getItem(key) } catch {}
  apply(saved)
})()
