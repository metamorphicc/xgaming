// Apply the saved palette before the browser paints the first page.
;(() => {
  const key = 'xgaming.theme'
  const system = matchMedia('(prefers-color-scheme: dark)')
  let preference
  try {
    preference = localStorage.getItem(key)
  } catch {}
  function apply() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches)
    const theme = dark ? 'dark' : 'light'
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    root.style.backgroundColor = dark ? '#101713' : '#ffffff'
    document.querySelector('meta[name="theme-color"]').content = root.style.backgroundColor
    window.dispatchEvent(new Event('xgaming:theme'))
  }
  window.addEventListener('xgaming:toggle-theme', () => {
    preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(key, preference)
    } catch {}
    apply()
  })
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      preference = event.newValue
      apply()
    }
  })
  system.addEventListener('change', apply)
  apply()
})()
