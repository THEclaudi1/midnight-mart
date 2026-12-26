import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const full = !!process.env.PICTURES,
  ending = +(process.env.ENDING || 0),
  ar = !!process.env.AR
let { p, browser, shot } = await open('', full ? 1440 : 896, full ? 810 : 504)
await p.exposeFunction('capture', async (id) => {
  if (!full) return
  await p.waitForTimeout(700)
  await shot((ar ? 'ar-' : 'en-') + id)
  console.log('Captured', id)
})
try {
  p.setDefaultTimeout(90000)
  let errors = []
  p.on('pageerror', (err) => errors.push(String(err)))
  await p.evaluate((ar) => {
    localStorage.clear()
    if (!ar) document.querySelector('#lang').click()
    document.querySelector('#nav button').click()
  }, ar)
  await p.waitForFunction(() => window.sim?.data().mode === 'play')
  console.log('Running shift')
  const check = await p.evaluate(
    async ({ ar, ending, full }) => {
      const seen = new Set()
      const capture = async (id) => {
        if (!full || seen.has(id) || (ar && id !== 'portrait-4')) return
        seen.add(id)
        sim.render()
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        await window.capture(id)
      }

      const { world, cam, cast } = sim
      const move = (x, z, id) => sim.place(x, z, world.points[id].v.toArray(), false)
      const results = []
      if (full) {
        sim.place(0.54, 5.43, [0.42, 1.32, -1.94])
        await capture('store')
        sim.place(-4.78, 14.81, [0.3, 2.85, 5.94])
        await capture('approach')
        sim.place(3.5, 2.21, [4.36, 1.29, -2])
        await capture('cold')
      }

      const use = () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }))
      }
      for (let i = 0; i < 4; i++) {
        let x = world.doors[i].x
        move(x, -4.9, 'd' + i)
        if (sim.data().hot !== 'd' + i || sim.data().pass(x, -6)) throw Error('door ' + i + ' not closed')
        use()
        for (let i = 0; i < 7; i++) sim.tick(0.09)
        if (!sim.data().pass(x, -6)) throw Error('door blocked ' + i)
      }
      let picks = {
        Recording: 2,
        Dairy: 0,
        'Breaker panel': 1,
        'Cash count': 1,
        التسجيل: 2,
        الألبان: 0,
        'لوحة الكهرباء': 1,
        الجرد: 1,
      }
      let positions = {
        box: [-1.73, -7.84],
        monitor: [-5.25, -8.22],
        breaker: [1.75, -8.11],
        mop: [5.12, -7.63],
        spill: [3.65, 2.12],
        window: [1.02, 7.13],
        clock: [-4.14, -4.48],
        fridge: [4.33, 0.56],
        light: [-0.98, 4.5],
        entrance: [1.52, 4.71],
      }
      let markers = [],
        checkpoint
      for (let i = 0; i < 320; i++) {
        let d = sim.data(),
          st = d.story.status(),
          id = st.target
        if (d.mode === 'ending') {
          return { markers, results, ending: document.querySelector('#modal h2').textContent }
        }
        if (d.mode === 'dialogue') {
          let a = document.querySelector('#talk strong').textContent,
            buttons = [...document.querySelectorAll('.answers button')],
            pick = 0
          if (buttons.length === 3) {
            if (a === 'Register' || a === 'الصندوق') {
              let s = d.flags.sale
              pick = buttons.findIndex((x) => parseInt(x.textContent) === s.tender - s.total)
            } else pick = picks[a] ?? 0
          }
          if (a === 'Hadi' || a === 'هادي') pick = ending
          if (full && cast.current?.waiting) {
            let i = cast.current.i
            for (let k = 0; k < 12; k++) sim.tick(0.09)
            if ([0, 3, 4, 6].includes(i)) await capture('portrait-' + i)
          }
          buttons[pick].click()
          continue
        }
        if (!id) {
          for (let k = 0; k < 1050 && !sim.data().story.status().target; k++) sim.tick(0.095)
          if (!d.story.status().target) throw Error('NPC timeout')
          markers.push(cast.current.i)
          continue
        }
        if (d.camera >= 0) {
          if (full) await capture('feed-' + d.camera)
          if (!st.objective.match(/[1-4]/) || !st.objective.includes('•')) {
            for (let k = 0; k < 30; k++) sim.tick(0.1)
            continue
          }
          const n = +st.objective.match(/[1-4]/)[0] - 1
          document.querySelectorAll('#cctv button')[n].click()
          results.push('cam' + n)
          continue
        }
        const v = world.points[id].v
        let [x, z] =
          positions[id] ||
          (world.aisles.spots[id]
            ? [v.x + (['chips', 'dates', 'soap'].includes(id) ? 1 : -1), v.z]
            : [v.x, 4.71])
        if (!d.pass(x, z)) throw Error('obstructed ' + id + ' ' + x + ',' + z)
        move(x, z, id)
        if (sim.data().hot !== id)
          throw Error('target ' + id + ' missed ' + sim.data().hot + ' ' + st.objective)
        if (id === 'scan' && !checkpoint) {
          checkpoint = JSON.parse(localStorage.getItem('mart.save'))
          sim.start(checkpoint)
          move(x, z, id)
        }
        if (full) {
          if (id === 'scan' && cast.current.i === 0) {
            sim.place(-4.12, 4.81, [-3.87, 1.24, 2.83])
            await capture('scanner')
            move(x, z, id)
          }
          if (id === 'breaker') await capture('breaker')
          if (id === 'mop') await capture('washroom')
          if (id === 'window') await capture('driver')
          if (id === 'light' && !d.flags.power) {
            sim.place(0.26, 5.37, [0.7, 1.25, -1.6])
            await capture('outage')
            move(x, z, id)
          }
        }
        results.push(id)
        use()
        sim.tick(0.08)
      }
      throw Error('unfinished ' + results.join(','))
    },
    { ar, ending, full },
  )
  console.log(check)
  assert.deepEqual(check.markers, [0, 1, 2, 3, 4, 5, 6])
  assert.equal(
    check.ending,
    (ar
      ? ['الرنّة الثالثة', 'تبديل المناوبة', 'مكالمة فائتة']
      : ['A Third Ring', 'Shift Swap', 'Missed Call'])[ending],
  )
  await p.waitForTimeout(400)
  await shot('ending')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
