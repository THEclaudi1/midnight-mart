// Positive forward points along -Z. Normalize diagonals but retain analog speed.
export function walk(x, forward, yaw, distance, move) {
  const scale = distance / Math.max(1, Math.hypot(x, forward))
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  move((c * x - s * forward) * scale, (-s * x - c * forward) * scale)
}

export function bindPointers({ surface, pad, stick, enabled, look, press }) {
  const events = new AbortController()
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  let pan, thumb
  function center() {
    thumb = null
    stick.x = stick.y = 0
    pad.firstElementChild.style.transform = ''
  }
  function reset() {
    pan = null
    center()
  }
  function tilt(e) {
    const b = pad.getBoundingClientRect()
    if (!b.width || !b.height) return center()
    const x = (2 * (e.clientX - b.left)) / b.width - 1
    const y = (2 * (e.clientY - b.top)) / b.height - 1
    const k = Math.max(1, Math.hypot(x, y))
    stick.x = x / k
    stick.y = y / k
    pad.firstElementChild.style.transform = 'translate(' + stick.x * 75 + '%,' + stick.y * 75 + '%)'
  }
  on(surface, 'pointerdown', (e) => {
    if (!enabled() || pan || press()) return
    pan = { id: e.pointerId, x: e.clientX, y: e.clientY }
    surface.setPointerCapture(e.pointerId)
  })
  on(surface, 'pointermove', (e) => {
    if (!enabled()) return
    if (document.pointerLockElement === surface) return look(e.movementX, e.movementY)
    if (pan?.id !== e.pointerId) return
    look(e.clientX - pan.x, e.clientY - pan.y)
    pan.x = e.clientX
    pan.y = e.clientY
  })
  on(pad, 'pointerdown', (e) => {
    if (!enabled() || thumb != null) return
    thumb = e.pointerId
    pad.setPointerCapture(thumb)
    tilt(e)
  })
  on(pad, 'pointermove', (e) => {
    if (thumb === e.pointerId && enabled()) tilt(e)
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    on(pad, type, (e) => {
      if (thumb === e.pointerId) center()
    })
    on(surface, type, (e) => {
      if (pan?.id === e.pointerId) pan = null
    })
  }
  on(window, 'blur', reset)
  on(window, 'resize', reset)
  return {
    reset,
    dispose() {
      reset()
      events.abort()
    },
  }
}

// Secondary touches don't produce a compatibility click. Handle those on release.
export function action(button, run) {
  const active = new Set()
  button.onpointerdown = (e) => {
    if (e.pointerType === 'touch' && !e.isPrimary) active.add(e.pointerId)
  }
  button.onpointercancel = (e) => active.delete(e.pointerId)
  button.onpointerup = (e) => {
    if (active.delete(e.pointerId) && button.contains(document.elementFromPoint(e.clientX, e.clientY))) run()
  }
  button.onclick = run
}
