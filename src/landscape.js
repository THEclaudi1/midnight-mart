// The host can own fullscreen, so the game never reads or modifies its parent.
export function landscapeMode(touch, current, getGame, text) {
  const mobile =
    touch &&
    (matchMedia('(pointer:coarse)').matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      navigator.userAgentData?.mobile)
  if (!mobile) return { start() {}, stop() {}, sync() {} }

  const root = document.documentElement
  const surface = document.getElementById('game')
  const curtain = document.createElement('aside')
  curtain.id = 'rotate'
  curtain.hidden = true
  curtain.setAttribute('role', 'status')
  curtain.innerHTML =
    '<section><svg aria-hidden="true" viewBox="0 0 96 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="33" height="59" rx="5" opacity=".45"/><path d="M53 10q22 2 24 24m-9-7 9 8 7-10"/><rect x="25" y="43" width="64" height="38" rx="5" fill="#100b1b"/><path d="M80 59v6"/></svg><h2></h2><p></p><button type="button" id="continue-anyway" class="paint"></button></section>'
  document.body.append(curtain)
  const playAnyway = curtain.querySelector('button')
  const layers = ['menu', 'modal', 'hud', 'talk', 'game'].map((id) => document.getElementById(id))
  let active = false,
    blocked = false,
    held = false,
    dismissed = false,
    frame = 0,
    attempt = 0,
    requested = false
  const rotation = window.screen?.orientation

  // This runs independently of asset loading and play. Neither permission is required.
  async function tryLandscape() {
    const token = ++attempt
    const request = root.requestFullscreen || root.webkitRequestFullscreen
    if (!document.fullscreenElement && !document.webkitFullscreenElement && request) {
      try {
        await request.call(root)
      } catch {}
    }
    if (!active || dismissed || token !== attempt) return
    if (rotation?.lock) {
      requested = true
      try {
        await rotation.lock('landscape')
      } catch {}
    }
    schedule()
  }

  function sync() {
    if (!active) return
    // Safari can report portrait screen metrics even in a wide iframe. Only
    // the rendered game box matters. Fail open for zero-sized or square boxes.
    const { width, height } = surface.getBoundingClientRect()
    const prompt = !dismissed && width > 0 && height > 0 && width / height < 1
    if (prompt !== blocked) {
      blocked = prompt
      if (blocked) {
        curtain.dir = text('rtl', 'ltr')
        curtain.querySelector('h2').textContent = text('لفّ جهازك بالعرض', 'Turn your device sideways')
        curtain.querySelector('p').textContent = text(
          'تقدر تلعب بالعرض أو تكمّل بالوضع الحالي.',
          'Rotate for a wider view or keep playing as you are.',
        )
        playAnyway.textContent = text('متابعة على أي حال', 'Continue anyway')
      }
      curtain.hidden = !blocked
      for (const layer of layers) layer.inert = blocked
      if (blocked) playAnyway.focus({ preventScroll: true })
    }
    if (['play', 'dialogue'].includes(current()) && blocked !== held) {
      held = blocked
      getGame().orientationHold(held)
    }
  }
  playAnyway.onclick = () => {
    // Keep the choice through subsequent resizes, pause, and Continue in this tab.
    dismissed = true
    sync()
  }
  function schedule() {
    if (!active || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      sync()
    })
  }
  for (const event of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(event, schedule)
  for (const event of ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange'])
    document.addEventListener(event, schedule)
  window.visualViewport?.addEventListener('resize', schedule)
  rotation?.addEventListener?.('change', schedule)
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(surface)
  window.addEventListener(
    'keydown',
    (event) => {
      if (!blocked) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        playAnyway.click()
      }
      event.stopImmediatePropagation()
    },
    true,
  )
  return {
    get blocked() {
      return blocked
    },
    start() {
      active = true
      if (!dismissed) tryLandscape()
      sync()
    },
    sync,
    stop() {
      if (!active) return
      active = blocked = held = false
      attempt++
      curtain.hidden = true
      for (const layer of layers) layer.inert = false
      if (requested) {
        try {
          rotation.unlock()
        } catch {}
        requested = false
      }
    },
  }
}
