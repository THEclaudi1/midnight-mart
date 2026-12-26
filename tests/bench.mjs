import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const { browser, p } = await open('', 844, 390, true)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
try {
  const cdp = await p.context().newCDPSession(p)
  p.setDefaultTimeout(120000)
  const heap = async () => Math.round(((await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576) * 10) / 10
  const start = Date.now()
  await p.tap('#nav button')
  await p.waitForSelector('#hud:not([hidden])')
  const startup = Date.now() - start
  await p.waitForTimeout(2000)
  const before = await heap()
  const result = await p.evaluate(async () => {
    const frames = []
    const next = () => new Promise((resolve) => requestAnimationFrame(resolve))
    let prev = await next()
    for (let i = 0; i < 45; i++) {
      const time = await next()
      frames.push(time - prev)
      prev = time
    }
    frames.sort((a, b) => a - b)
    const canvas = document.querySelector('#game canvas')
    return {
      resolution: [canvas.width, canvas.height],
      medianMs: frames[22],
      p95Ms: frames[42],
      fps: 45000 / frames.reduce((a, b) => a + b),
    }
  })
  console.log(
    JSON.stringify({ browser: browser.version(), startup, ...result, heapMiB: [before, await heap()] }),
  )
  const point = async (selector, id) => {
    const b = await p.locator(selector).boundingBox()
    return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  const stick = await point('#stick', 1),
    hand = await point('#use', 2)
  const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', stick)
  await send('touchStart', stick, hand)
  await send('touchEnd')
  await p.waitForSelector('.answers button')
  assert.match(await p.innerText('#talk'), /بدر/)
  // Headless Chromium cannot resize an OS fullscreen window.
  await p.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen() })
  await p.waitForFunction(() => !document.fullscreenElement)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.tap('#continue-anyway')
  await p.waitForSelector('#rotate', { state: 'hidden' })
  await p.setViewportSize({ width: 844, height: 390 })
  for (let i = 0; i < 2; i++) await p.tap('.answers button')
  await p.waitForSelector('#hud:not([hidden])')
  const view = { id: 2, x: 450, y: 160 }
  await send('touchStart', stick)
  await send('touchStart', stick, view)
  await send('touchMove', { ...stick, x: stick.x + 30 }, { ...view, x: 530 })
  await p.waitForTimeout(800)
  await send('touchEnd')
  const saved = await p.evaluate(() => {
    window.dispatchEvent(new Event('pagehide'))
    return JSON.parse(localStorage.getItem('mart.save'))
  })
  assert(saved.xyz[0] > -4.04 && Math.abs(saved.yaw - 0.32) > 0.2)
  assert.deepEqual(errors, [])
  console.log('Concurrent stick + interact, rotation recovery and stick + camera passed')
} finally {
  await browser.close()
}
