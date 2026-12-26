import { inReach } from './interaction.js'
import { walk, bindPointers, action } from './input.js'
import * as T from 'three'
import { makeWorld } from './world'
import { createStory, goods, names } from './story'
import { people } from './people'
import { sound } from './audio'
const V = T.Vector3,
  clamp = T.MathUtils.clamp
const labels = {
  register: ['الصندوق', 'Register'],
  receipt: ['طابعة الفواتير', 'Receipt printer'],
  terminal: ['جهاز الشبكة', 'Card reader'],
  scan: ['مرّر المنتج', 'Scan item'],
  customer: ['تحدّث', 'Speak'],
  phone: ['تلفون', 'Telephone'],
  light: ['الإنارة', 'Lights'],
  monitor: ['الكاميرات', 'CCTV'],
  box: ['كراتين', 'Boxes'],
  breaker: ['لوحة الكهرباء', 'Breaker panel'],
  mop: ['المسّاحة', 'Mop'],
  spill: ['نظّف', 'Clean'],
  window: ['السائق', 'Driver'],
  entrance: ['قفل المدخل', 'Door lock'],
  clock: ['ساعة الحائط', 'Clock'],
  fridge: ['الثلاجة', 'Refrigerator'],
  ...goods,
}
export function game(ui) {
  const { $, o, mode, show, t, touch, toast, caption } = ui
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(o.fov, 1, 0.035, 148),
    renderer = new T.WebGLRenderer({ antialias: !touch, powerPreference: 'high-performance' })
  const surface = renderer.domElement
  $('game').append(surface)
  surface.style.cssText = 'width:100%;height:100%;display:block'
  let ratio = 1,
    ms = 0,
    frames = 0,
    normalFov = o.fov
  const gameBox = $('game')
  let viewW = gameBox.clientWidth || innerWidth || 1,
    viewH = gameBox.clientHeight || innerHeight || 1

  function resize() {
    const a = viewW / viewH
    cam.fov = normalFov = clamp(o.fov + (a < 1 ? 14 : 0), 45, 104)
    cam.aspect = a
    cam.updateProjectionMatrix()
    renderer.setSize(Math.round(viewW * ratio), Math.round(viewH * ratio), false)
  }
  function cap() {
    return Math.min(
      [0.7, 0.89, 1, 1.4, 2][o.preset],
      devicePixelRatio,
      Math.sqrt([400000, 640000, 1150000, 2100000, 4200000][o.preset] / (viewW * viewH)),
    )
  }
  const audio = sound(ui),
    fx = audio.fx
  const world = makeWorld(scene, ui.art, t),
    { aisles, points, solid, doors } = world
  let story,
    flags = {},
    speaking = false,
    suspended = false,
    talkYaw = 0,
    talkPitch = 0,
    elapsed = 0,
    anim = 0,
    slideItem = null,
    camera = -1,
    lastTarget
  const cast = people(scene, world, { t, fx, arrived: () => story.arrived() })
  const security = world.cams.map((v) => {
    let c = new T.PerspectiveCamera(74, 16 / 9, 0.16, 140)
    c.position.fromArray(v)
    c.lookAt(...v.slice(3))
    return c
  })
  const feedScene = new T.Scene(),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial())
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  feedScene.add(quad)
  let rt,
    feedTime = 0,
    closeAt = 0
  function settings() {
    ratio = cap()
    resize()
    audio.volume()
    world.show(flags.sale)
    let width = [384, 768, 1280][o.feed]
    if (rt?.width !== width) {
      rt?.dispose()
      rt = new T.WebGLRenderTarget(width, (width * 9) / 16, { colorSpace: T.SRGBColorSpace })
      quad.material.map = rt.texture
      world.screen.material.map = rt.texture
    }
  }
  settings()
  function measureGame() {
    const rect = gameBox.getBoundingClientRect()
    if (!(rect.width > 0 && rect.height > 0)) return
    if (rect.width === viewW && rect.height === viewH) return
    viewW = rect.width
    viewH = rect.height
    settings()
  }
  if (window.ResizeObserver) new ResizeObserver(measureGame).observe(gameBox)
  addEventListener('resize', measureGame)
  addEventListener('orientationchange', () => requestAnimationFrame(measureGame))
  window.visualViewport?.addEventListener('resize', measureGame)
  function feed(n) {
    camera = n
    feedTime = 0
    closeAt = 0
    keys.clear()
    pointers.reset()
    for (let k of ['cross', 'guide', 'prompt', 'pads', 'pause']) show(k, n < 0)
    show('cctv', n >= 0)
    if (n < 0) {
      lock()
      return
    }
    document.exitPointerLock?.()
    let bar = $('cctv')
    bar.replaceChildren()
    for (let j = 0; j < 5; j++) {
      let btn = document.createElement('button')
      btn.textContent = j === 4 ? t('خروج', 'Exit') : t('كاميرا ', 'CAM 0') + (j + 1)
      if (n === j) btn.className = 'on'
      btn.onclick = () => feed(j === 4 ? -1 : j)
      bar.append(btn)
    }
    fx('click')
    story.use('cam' + n)
  }
  function render(dt = 0) {
    if (camera < 0) {
      // Refresh the in-world CCTV display only while the office is in view.
      if (cam.position.z < -5.4 && cam.position.x < -3.2 && elapsed > feedTime) {
        drawCamera(1)
        feedTime = elapsed + 0.25
      }
      cull(cam)
      renderer.render(scene, cam)
    } else {
      if (elapsed >= feedTime) {
        drawCamera(camera)
        feedTime = elapsed + 1 / [12, 18, 30][o.feed]
      }
      let a = viewW / viewH / (16 / 9)
      quad.scale.set(Math.min(1, 1 / a), Math.min(1, a), 1)
      renderer.render(feedScene, flat)
    }
  }
  function drawCamera(i) {
    world.screen.visible = false
    cast.camera(true)
    renderer.setRenderTarget(rt)
    cull(security[i])
    renderer.render(scene, security[i])
    renderer.setRenderTarget(null)
    cast.camera(false)
    world.screen.visible = true
  }
  const bag = new T.Group()
  scene.add(bag)
  function sale(v) {
    const old = flags.sale
    if (v && old && v.scanned.length > old.scanned.length && bag.children[0]) {
      slideItem?.removeFromParent()
      slideItem = bag.children[0]
      scene.add(slideItem)
      anim = 0.66
    }
    flags.sale = v
    world.show(v)
    world.paper.visible = !!v?.paid
    bag.clear()
    v?.items.forEach((id, i) => {
      let m = aisles.product(id)
      m.position.set(-3.58 + i * 0.213, 1.015, 3.53 - 0.195 * (i % 2))
      m.rotation.y = i % 2 ? -0.25 : 0.14
      bag.add(m)
    })
  }
  function event(k, v) {
    if (k === 'camera') {
      if (v) feed(0)
      else closeAt = elapsed + 2.4
      return
    }
    if (k === 'sale') {
      sale(v)
      return
    }
    if (k === 'stock' || k === 'empty') aisles.set(v, k === 'stock')
    if (k === 'ghost') {
      cast.ghost(v)
      if (v) fx('hiss')
    }
    if (k === 'outside') cast.outside(v)
    if (k === 'pay') cast.pay(flags.sale?.tender || 0)
    if (k === 'mood') cast.mood = v
    flags[k] = v
  }
  const pos = cam.position,
    keys = new Set()
  let yaw = 0,
    pitch = -0.24,
    run = false,
    crouch = false,
    bob = 0,
    steps = 0,
    travel = 0,
    stick = { x: 0, y: 0 },
    hot = null,
    seek = false
  function save() {
    if (!story || mode() === 'ending') return
    ui.checkpoint({
      story: story.save(),
      xyz: pos.toArray(),
      yaw,
      pitch,
      open: doors.map((d) => d.open),
      customer: cast.snapshot(),
    })
  }
  function start(saved) {
    reset()
    flags = {}
    lastTarget = ''
    suspended = false
    cast.clear()
    sale(null)
    if (slideItem) slideItem.removeFromParent()
    slideItem = null
    for (let k in goods) aisles.set(k, true)
    for (let [i, d] of doors.entries()) {
      d.open = !!saved?.open[i]
      d.slide = d.open ? 1 : 0
    }
    yaw = saved?.yaw ?? 0.32
    pitch = saved?.pitch ?? -0.15
    pos.fromArray(saved?.xyz ?? [-4.04, 1.64, 4.89])
    cam.rotation.set(pitch, yaw, 0, 'YXZ')
    elapsed = 0
    saveAt = 10
    camera = -1
    feed(-1)
    story = createStory(
      { ...ui, fx, spawn: cast.spawn, leave: cast.leave, event, checkpoint: save },
      saved?.story,
    )
    story.tick(0)
    cast.restore(saved?.customer)
    world.tick(0.001, flags, pos, cast.pos, 0)
    updateUI()
    render()
  }
  function lock() {
    if (
      mode() !== 'play' ||
      camera >= 0 ||
      touch ||
      document.pointerLockElement ||
      !navigator.userActivation.isActive
    )
      return
    try {
      surface.requestPointerLock?.()?.catch(() => {})
    } catch {}
  }
  function reset() {
    keys.clear()
    stick.x = stick.y = 0
    crouch = run = false
    pointers.reset()
    speaking = false
    $('stick').firstChild.style.transform = ''
    $('run').classList.remove('on')
    $('low').classList.remove('on')
  }
  function suspend(b) {
    suspended = b
    audio.suspend(b)
    reset()
    if (!b && camera >= 0) feed(camera)
  }
  function speak(name) {
    cast.speaker = name
    speaking = names.some((pair) => pair.includes(name))
    keys.clear()
    pointers.reset()
    if (speaking) {
      let v = (flags.outside ? points.window : points.customer).v.clone().sub(pos)
      talkYaw = Math.atan2(-v.x, -v.z)
      talkPitch = Math.atan2(v.y - 0.035, Math.hypot(v.x, v.z))
    }
  }
  function pass(x, z, r = 0.24, ignore = false) {
    return !solid.some(
      (b) => (!ignore || !b.id) && Math.abs(x - b.x) < b.w + r && Math.abs(z - b.z) < b.d + r,
    )
  }
  function move(dx, dz) {
    const n = cast.pos
    const ok = (x, z) =>
      pass(x, z) &&
      (!n ||
        Math.hypot(n.x - x, n.z - z) > 0.49 ||
        Math.hypot(n.x - x, n.z - z) > Math.hypot(n.x - pos.x, n.z - pos.z))
    let count = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.078)
    for (let i = 0; i < count; i++) {
      if (ok(pos.x + dx / count, pos.z)) pos.x += dx / count
      if (ok(pos.x, pos.z + dz / count)) pos.z += dz / count
    }
  }
  const pressed = (...ks) => (ks.some((k) => keys.has(k)) ? 1 : 0)
  function player(dt) {
    let x = pressed('KeyD') - pressed('KeyA') + stick.x,
      z = pressed('KeyW') - pressed('KeyS') - stick.y,
      len = Math.hypot(x, z)
    yaw += dt * 1.86 * (pressed('ArrowLeft') - pressed('ArrowRight'))
    pitch = clamp(pitch + dt * 1.24 * (pressed('ArrowUp') - pressed('ArrowDown')), -1.36, 1.36)
    let low = crouch || pressed('KeyC', 'ControlLeft'),
      sprint = run || pressed('ShiftLeft', 'ShiftRight')
    const d = dt * (low ? 1.1 : sprint ? 4.14 : 2.13),
      a = pos.x,
      b = pos.z
    walk(x, z, yaw, d, move)
    let delta = Math.hypot(pos.x - a, pos.z - b)
    steps += delta
    travel += delta
    bob += delta * 8.7
    if (steps > (sprint ? 0.91 : 0.736)) {
      steps = 0
      fx(pos.z > 6 ? 'gravel' : 'step')
    }
    pos.y = T.MathUtils.damp(
      pos.y,
      (low ? 1.06 : 1.64) + (len && !o.reduced ? 0.033 * Math.sin(bob) : 0),
      15,
      dt,
    )
    cam.rotation.set(pitch, yaw, len && !o.reduced ? 0.005 * Math.sin(bob * 0.5) : 0, 'YXZ')
  }
  const interactions = Object.values(points)
  const dir = new V(),
    rel = new V()
  const viewVolume = new T.Frustum(),
    clip = new T.Matrix4()
  const windows = new T.Box3(new V(-7, 0, 5.68), new V(7, 3.59, 6.36))
  function cull(view) {
    view.updateMatrixWorld()
    viewVolume.setFromProjectionMatrix(clip.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse))
    world.forecourt.visible = view.position.z > 5.4 || viewVolume.intersectsBox(windows)
  }
  function accessible(id) {
    if (id === 'scan') return !!flags.sale?.items.length
    if (id === 'customer') return !!cast.current?.waiting
    if (id === 'window') return flags.outside && pos.z > 6
    if (id === 'spill') return flags.spill
    if (id === 'box' || id === 'monitor' || id === 'mop' || id === 'breaker') return pos.z < -6
    if (goods[id]) {
      let x = points[id].v.x
      return id === 'chips' || id === 'dates' || id === 'soap' ? pos.x > x : pos.x < x
    }
    return true
  }
  function guideTarget(id) {
    if (!id) return null
    let q = points[id],
      room = (x) => clamp(Math.floor((x + 7) / 3.5), 0, 3)
    if (pos.z < -6 && q && (q.v.z > -6 || room(q.v.x) !== room(pos.x)))
      return doors[room(pos.x)].open
        ? { id: 'passage', v: new V(doors[room(pos.x)].x, 1.54, -5.63) }
        : points['d' + room(pos.x)]
    if (q && q.v.z < -6 && pos.z >= -6) return doors[room(q.v.x)].open ? q : points['d' + room(q.v.x)]
    if ((id === 'window' && pos.z < 5.8) || (pos.z > 6.38 && id !== 'window'))
      return { id: 'passage', v: new V(0.5, 1.44, 6) }
    return q
  }
  function prompt(id) {
    if (/^d[0-3]$/.test(id))
      return doors[+id[1]].open ? t('أغلق الباب', 'Close door') : t('افتح الباب', 'Open door')
    if (id === 'register' && !story.status().target) return t('راجع دفتر المناوبة', 'Read the shift log')
    if (id === 'scan') return t('مرّر ', 'Scan ') + t(...goods[flags.sale.items[0]])
    if (id === 'entrance') return flags.locked ? t('افتح القفل', 'Unlock') : t('اقفل الباب', 'Lock')
    return t(...labels[id])
  }
  function updateUI() {
    const st = story.status(),
      { hour, minute, objective, target } = st
    if (lastTarget !== target) {
      for (let id of ['dates', 'milk']) aisles.untidy(id, id === target)
      lastTarget = target
    }
    let clock = String(hour || 12).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ' AM'
    if ($('time').textContent !== clock) {
      $('time').textContent = clock
      world.time(hour, minute)
    }
    if ($('task').textContent !== objective) $('task').textContent = objective
    document.body.classList.toggle('dark', !flags.power || !flags.light)
    document.body.classList.toggle('uneasy', hour >= 2 && hour !== 4)
    document.body.classList.toggle('last', hour === 5)
    document.body.classList.toggle('review', camera >= 0)
    if (camera >= 0) return
    cam.updateMatrixWorld()
    cam.getWorldDirection(dir)
    let obj = guideTarget(target || 'register'),
      min = 99
    hot = null
    for (let item of interactions) {
      const { id, v, r, range } = item
      rel.copy(v).sub(pos)
      let d = rel.length(),
        f = dir.dot(rel)
      if (f < 0 || d > range || !accessible(id)) continue
      if (v.z < -6 && Math.floor((v.x + 7) / 3.5) !== Math.floor((pos.x + 7) / 3.5)) continue
      if (
        /^d[0-3]$/.test(id) &&
        doors[+id[1]].open &&
        obj?.id !== 'd' + id[1] &&
        Math.abs(pos.x - v.x) < 0.59 &&
        Math.abs(pos.z + 6) < 0.96
      )
        continue
      let is = id === obj?.id
      if (!inReach(d, f, range, r + d * (touch ? 0.12 : 0.062) + (is ? 0.105 : 0))) continue
      const miss = Math.sqrt(Math.max(0, d * d - f * f))
      if (((pos.z < -6.1 && v.z > -5.9) || (pos.z > 6.05 && v.z < 5.5)) && !/^d[0-3]$/.test(id)) continue
      let score = miss / (r + 0.24) + d * 0.04 - (is ? 0.46 : 0)
      if (score < min) {
        min = score
        hot = id
      }
    }
    if (
      !hot &&
      obj?.id === 'register' &&
      target === 'register' &&
      pos.distanceTo(points.register.v) < 2.2 &&
      dir.dot(rel.copy(points.register.v).sub(pos).normalize()) > 0.93
    )
      hot = 'register'
    let text = hot ? '<kbd>' + (touch ? '✋' : 'E') + '</kbd>' + prompt(hot) : ''
    if ($('prompt').innerHTML !== text) $('prompt').innerHTML = text
    $('cross').classList.toggle('hot', !!hot)
    let g = $('guide')
    g.hidden = !o.help || !obj || obj.id === hot
    if (!g.hidden) {
      const v = rel.copy(obj.v).project(cam)
      let x = v.x,
        y = -v.y
      if (v.z > 1) {
        x = -Math.sign(x || 1) * 2
        y = 0.03
      }
      const edge = Math.abs(x) > 0.88 || Math.abs(y) > 0.76
      if (edge) {
        let k = Math.max(Math.abs(x) / 0.88, Math.abs(y) / 0.76)
        x /= k
        y /= k
      }
      g.style.left = 50 + x * 50 + '%'
      g.style.top = 50 + y * 50 + '%'
      g.classList.toggle('edge', edge)
      g.style.transform = 'translate(-50%,-50%) rotate(' + (edge ? Math.atan2(y, x) : 0) + 'rad)'
    }
  }
  function use() {
    if (mode() !== 'play' || camera >= 0) return
    updateUI()
    const id = hot
    if (!id) {
      fx('click')
      toast(story.status().objective)
      return
    }
    if (/^d[0-3]$/.test(id)) {
      let d = doors[+id[1]]
      if (d.open && Math.abs(pos.z + 6) < 0.39) {
        toast(t('ابتعد عن الباب', 'Step clear of the door'))
        return
      }
      d.open = !d.open
      fx('door')
      return
    }
    if (id === 'entrance' && pos.z > 5.64 && !flags.locked) {
      fx('error')
      toast(t('اقفله من داخل المحل', 'Lock from inside'))
      return
    }
    fx('click')
    if (!story.use(id)) {
      if (id === 'monitor') feed(0)
      else if (goods[id]) toast(prompt(id) + '　·　' + goods[id][2] + t(' ر.س', ' SAR'))
      else if (id === 'clock') toast($('time').textContent)
      else {
        const inspection = {
          breaker: flags.power
            ? t('القواطع سليمة', 'All circuits clear')
            : t('قاطع التبريد مفصول', 'Cooling circuit tripped'),
          fridge: flags.power
            ? t('درجة الحرارة ٤°م', 'Cooler temperature • 4 °C')
            : t('الشاشة طافية', 'No power to the display'),
          receipt: t('الطابعة بانتظار الفاتورة', 'Printer idle'),
          mop: t('المسّاحة في مكانها', 'Mop stored'),
          box: t('توصيلة بكرة • لا تفتحها', 'Tomorrow’s delivery • Leave sealed'),
          terminal: t('بانتظار عملية دفع', 'No card payment pending'),
          register: t('الصندوق جاهز', 'Till ready'),
          spill: t('أحتاج المسّاحة أول', 'I need the mop first'),
        }
        toast(inspection[id] || story.status().objective)
      }
    }
    if (mode() === 'play') updateUI()
  }
  function look(x, y) {
    let s = (o.sens / 55) * (touch ? 0.0048 : 0.0023)
    yaw -= x * s
    pitch = clamp(pitch - y * s, -1.36, 1.36)
  }
  addEventListener('keydown', (e) => {
    if (mode() !== 'play' || e.defaultPrevented) return
    if (camera >= 0) {
      if (e.code === 'KeyE') feed(-1)
      if (/^Digit[1-4]$/.test(e.code)) feed(+e.code[5] - 1)
      return
    }
    keys.add(e.code)
    if (e.code === 'KeyE' && !e.repeat) use()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  addEventListener('pagehide', () => {
    if (mode() === 'play') save()
  })
  const pointers = bindPointers({
    surface,
    pad: $('stick'),
    stick,
    look,
    enabled: () => mode() === 'play' && camera < 0,
    press() {
      audio.init()
      if (document.pointerLockElement === surface) {
        use()
        return true
      }
      if (!touch) lock()
    },
  })
  action($('use'), use)
  action($('run'), () => {
    $('run').classList.toggle('on', (run = !run))
  })
  action($('low'), () => {
    $('low').classList.toggle('on', (crouch = !crouch))
  })
  let previous = performance.now(),
    chimed = false,
    saveAt = 10
  function tick(dt) {
    elapsed += dt
    if (closeAt && elapsed > closeAt) feed(-1)
    if (mode() === 'play' && camera < 0) player(dt)
    if (speaking) {
      const k = 1 - Math.exp(-dt * 5)
      yaw += k * Math.atan2(Math.sin(talkYaw - yaw), Math.cos(talkYaw - yaw))
      pitch += (talkPitch - pitch) * k
      cam.rotation.set(pitch, yaw, 0, 'YXZ')
    }
    let goal = speaking ? Math.min(normalFov, cam.aspect < 1 ? 46 : 33) : normalFov
    if (Math.abs(cam.fov - goal) > 0.03) {
      cam.fov = T.MathUtils.damp(cam.fov, goal, 5, dt)
      cam.updateProjectionMatrix()
    }
    story.tick(dt)
    cast.tick(dt, pos, elapsed)
    let approaching = cast.pos
    world.tick(dt, flags, pos, approaching, elapsed)
    if (doors[4].slide > 0.18 && !chimed) {
      fx('chime', { x: 0.5, z: 6 })
      chimed = true
    }
    if (!doors[4].slide) chimed = false
    if (slideItem) {
      anim -= dt
      let a = 1 - Math.max(0, anim) / 0.66
      slideItem.position.set(
        -3.58 - 0.47 * Math.sin(a * 3),
        1.024 + 0.185 * Math.sin(a * Math.PI),
        3.48 + 0.34 * a,
      )
      slideItem.rotation.z = 0.48 * Math.sin(a * 3.14)
      world.laser.material.opacity = 1
      if (anim <= 0) {
        slideItem.removeFromParent()
        slideItem = null
      }
    }
    audio.tick(dt, pos, yaw, flags)
    if (mode() === 'play') {
      updateUI()
      if (elapsed > saveAt) {
        save()
        saveAt = elapsed + 10
      }
    }
  }
  function loop(now) {
    requestAnimationFrame(loop)
    const delta = (now - previous) / 1000
    previous = now
    if (suspended || !story || !['play', 'dialogue'].includes(mode())) return
    tick(clamp(delta, 0.001, 0.11))
    if (delta < 0.45) {
      ms += delta
      frames++
    } else {
      ms += 0.45
      frames++
    }
    if (ms > 2) {
      let fps = frames / ms,
        min = o.preset < 3 ? 26 : 43
      let k = fps < min ? 0.89 : fps > min * 1.27 ? 1.055 : 1
      let r = Math.min(cap(), Math.max(cap() * 0.65, ratio * k))
      if (Math.abs(r - ratio) > 0.012) {
        ratio = r
        resize()
      }
      ms = frames = 0
    }
    render(delta)
  }
  requestAnimationFrame(loop)
  function orientationHold(hold) {
    keys.clear()
    pointers.reset()
    audio.suspend(hold)
    if (!hold) {
      previous = performance.now()
      settings()
    }
  }
  return {
    orientationHold,
    start,
    settings,
    save,
    suspend,
    lock,
    speak,
    fx,
    ...(import.meta.env.DEV
      ? {
          scene,
          world,
          cast,
          cam,
          renderer,
          data: () => ({ story, flags, hot, camera, ratio, mode: mode(), pass }),
          tick,
          render,
          use,
          feed,
          place(x, z, target, draw = true) {
            pos.set(x, 1.64, z)
            cam.lookAt(...target)
            yaw = cam.rotation.y
            pitch = cam.rotation.x
            cam.updateMatrixWorld()
            updateUI()
            if (draw) render()
          },
        }
      : {}),
  }
}
