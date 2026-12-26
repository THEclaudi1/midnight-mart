import * as T from 'three'
import { createActor } from './cast'
import { names } from './story'
import { group, plane, bake, box, paint, ink } from './ink'
function payment(tender) {
  const card = new T.Group(),
    cash = tender > 0,
    w = cash ? 0.153 : 0.098,
    h = cash ? 0.077 : 0.061
  box(card, 0, 0.018, 0, w, h, 0.003, ink)
  const tex = paint(256, 128, (c) => {
    c.fillStyle = cash ? '#a2ce9f' : '#16697d'
    c.fillRect(0, 0, 256, 128)
    c.strokeStyle = cash ? '#245958' : '#85eee1'
    c.lineWidth = 3
    c.strokeRect(8, 8, 240, 112)
    c.fillStyle = cash ? '#18434e' : '#ffe075'
    c.font = '800 52px Cairo'
    c.fillText(cash ? String(tender) : '◆', 21, 88)
    c.font = '800 32px Cairo'
    c.fillText(cash ? 'ريال' : '•• ٤١٦', 144, 86)
  })
  plane(card, 0, 0.018, 0.002, w * 0.97, h * 0.94, tex)
  bake(card)
  card.rotation.x = -0.32
  return card
}
const clampLook = (x) => Math.max(-0.7, Math.min(0.7, x)),
  pi = Math.PI,
  wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v))
export function people(scene, w, api) {
  const actors = new Map(),
    payments = new Map()
  function actor(i) {
    if (!actors.has(i)) {
      const a = createActor(Math.min(i, 6))
      scene.add(a.root)
      actors.set(i, a)
    }
    return actors.get(i)
  }
  let npc,
    watcher,
    evidence,
    speaker = '',
    gesture = 0,
    mood = 'normal',
    departing = []
  const exit = [
    [-3.98, 1.98],
    [0.02, 1.98],
    [0.04, 5.8],
    [0.04, 8.2],
    [-5.34, 10.6],
    [-6.52, 13.2],
  ]
  function clear() {
    for (let a of actors.values()) {
      a.root.visible = false
      a.hand.clear()
    }
    departing = []
    npc = watcher = evidence = null
    speaker = ''
    gesture = 0
    mood = 'normal'
  }
  function outside(on) {
    if (!on) {
      if (watcher) watcher.root.visible = false
      watcher = null
      return
    }
    watcher = actor(2)
    watcher.root.visible = true
    watcher.root.position.copy(w.points.window.v)
    watcher.root.position.y = 0
    watcher.root.rotation.y = -2.85
  }
  function ghost(which) {
    if (evidence) evidence.root.visible = false
    evidence = null
    if (!which) return
    evidence = actor(7)
    const [x, z, r] = [null, [-4.24, 4.38, -0.98], [2.8, 1.25, 0.68], [0.42, 7.31, -1.61]][which]
    evidence.root.position.set(x, 0, z)
    evidence.root.rotation.y = r
    evidence.root.visible = false
  }
  function spawn(i, items, ready) {
    const a = actor(i)
    a.root.visible = true
    a.hand.clear()
    mood = i === 5 ? 'scared' : 'normal'
    let path = [],
      lane = null
    const walk = (x, z) => path.push({ x, z })
    if (!ready) {
      walk(0.88, 7.12)
      walk(0.88, 2.06)
      for (let id of items) {
        let [x, , z] = w.aisles.spots[id],
          dir = id === 'chips' || id === 'dates' || id === 'soap' ? -1 : 1
        x -= dir * 0.67
        if (x !== lane) {
          if (lane !== null) {
            const last = path.at(-1),
              cross = last.z + z < -3.42 ? -4.75 : 1.95
            walk(lane, cross)
            walk(x, cross)
          } else walk(x, 1.95)
          lane = x
        }
        walk(x, z)
        path.push({ inspect: id, r: (dir * pi) / 2, z, duration: 2.25 + 0.6 * (i % 3) })
      }
      walk(lane, 1.87)
      walk(-4, 1.87)
      walk(-4, 2.37)
    }
    a.root.position.set(ready ? -4 : i === 2 ? 2.42 : 1.35, 0, ready ? 2.37 : i === 2 ? 7.67 : 11.6)
    a.root.rotation.y = ready ? 0 : pi
    npc = { a, i, path, speed: 0, waiting: ready }
  }
  function pay(tender) {
    if (!npc) return
    gesture = 2.45
    npc.a.hand.clear()
    if (!payments.has(tender)) payments.set(tender, payment(tender))
    npc.a.hand.add(payments.get(tender))
  }
  function leave() {
    if (npc) npc.a.hand.clear()
    if (!npc) return
    npc.path = exit.map(([x, z]) => ({ x, z }))
    npc.waiting = false
    npc.leaving = true
    departing.push(npc)
    npc = null
  }
  function step(n, dt, cam, ts) {
    const { a, i, path } = n,
      p = a.root.position
    let node = path[0],
      angle = 0,
      action = 'idle',
      speed = 0,
      talking = speaker === api.t(...names[i]),
      look = 0
    if (!node) {
      if (n.leaving) {
        a.root.visible = false
        return false
      }
      if (!n.waiting) {
        n.waiting = true
        a.hand.clear()
        api.arrived()
      }
      angle = 0
      action = gesture > 0 ? 'pay' : 'wait'
      look = T.MathUtils.clamp(Math.atan2(cam.x - p.x, Math.max(0.25, cam.z - p.z)), -0.6, 0.6)
    } else if (node.inspect) {
      angle = node.r
      look = 0.26 * Math.sin((node.t || 0) * 2.8)
      node.t = (node.t || 0) + dt
      const u = node.t / node.duration
      action = u > 0.44 && u < 0.85 ? 'pick' : u < 0.44 ? 'watch' : 'carry'
      if (u > 0.62 && !node.got) {
        node.got = true
        n.holding = node.inspect
        a.hand.clear()
        let item = w.aisles.product(node.inspect)
        item.position.y = node.inspect === 'cola' ? -0.07 : -0.1
        a.hand.add(item)
        api.fx('pickup', p)
      }
      if (u >= 1) path.shift()
    } else {
      let x = node.x - p.x,
        z = node.z - p.z,
        d = Math.hypot(x, z)
      angle = d < 0.005 ? a.root.rotation.y : Math.atan2(x, z)
      let k = wrap(angle - a.root.rotation.y)
      speed = Math.min(
        d / dt,
        [1.24, 1.1, 1.02, 1.16, 0.93, 1.35, 0.89][i] * Math.max(0.035, Math.cos(k)),
        n.speed + dt * 3.2,
        Math.sqrt(5.9 * d),
      )
      if (d > 0.0001) {
        p.x += (x * speed * dt) / d
        p.z += (z * speed * dt) / d
      }
      if (d < 0.012) path.shift()
      action = a.hand.children.length ? 'carry' : 'idle'
      n.distance = (n.distance || 0) + speed * dt
      if (n.distance > 0.68) {
        api.fx('step', p)
        n.distance = 0
      }
    }
    if (n.waiting && n.i === 6) look = 0
    if (speed > 0 && Math.abs(wrap(angle - a.root.rotation.y)) > 0.32)
      look = clampLook(wrap(angle - a.root.rotation.y) * 0.6)
    n.speed = speed
    a.root.rotation.y += wrap(angle - a.root.rotation.y) * Math.min(1, dt * 7)
    a.update(dt, { speed, action, talking, look, mood: n.leaving ? 'normal' : mood })
    return true
  }
  return {
    clear,
    spawn,
    leave,
    outside,
    ghost,
    snapshot() {
      if (!npc || npc.waiting) return null
      let { i, path, a, speed } = npc
      return { i, path, xyz: a.root.position.toArray(), rot: a.root.rotation.y, speed, holding: npc.holding }
    },
    restore(state) {
      if (!state || state.i !== npc?.i || npc.waiting) return
      npc.path = state.path
      npc.speed = state.speed
      npc.a.root.position.fromArray(state.xyz)
      npc.a.root.rotation.y = state.rot
      if (state.holding) {
        npc.holding = state.holding
        let item = w.aisles.product(npc.holding)
        item.position.y = -0.1
        npc.a.hand.add(item)
      }
    },
    get pos() {
      return npc?.a.root.position || departing[0]?.a.root.position
    },
    get current() {
      return npc
    },
    set mood(s) {
      mood = s
    },
    set speaker(s) {
      speaker = s
    },
    pay,
    camera(on) {
      if (evidence) evidence.root.visible = on
    },
    tick(dt, cam, ts) {
      if (gesture > 0 && (gesture -= dt) <= 0) npc?.a.hand.clear()
      departing = departing.filter((n) => step(n, dt, cam, ts))
      if (npc) step(npc, dt, cam, ts)
      watcher?.update(dt, { action: 'watch', mood: 'scared', talking: speaker === api.t(...names[2]) })
      evidence?.update(dt, { action: 'watch', speed: 0 })
    },
  }
}
