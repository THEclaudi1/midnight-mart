import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, browser, shot } = await open('', 844, 390, true)
try {
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.setDefaultTimeout(90000)
  await p.waitForTimeout(650)
  await shot('phone-title')
  await p.tap('#nav button')
  await p.waitForSelector('#hud:not([hidden])')
  await p.waitForTimeout(480)
  await shot('phone-start')
  assert.match(await p.innerText('#prompt'), /الصندوق/)
  await p.tap('#use')
  for (let i = 0; i < 2; i++) await p.tap('.answers button')
  await p.waitForSelector('#hud:not([hidden])')
  await p.waitForFunction(() => document.querySelector('#task').textContent.includes('كرتون'))
  assert.match(await p.innerText('#task'), /كرتون/)
  let state = () => p.evaluate(() => JSON.parse(localStorage.getItem('mart.save')))
  let a = await state()
  await p.tap('#low')
  await p.waitForTimeout(470)
  let stick = await p.locator('#stick').boundingBox()
  const cdp = await p.context().newCDPSession(p)
  async function swipe(x, y, u, v) {
    for (const [type, i] of [
      ['touchStart', 0],
      ['touchMove', 0.5],
      ['touchMove', 1],
      ['touchEnd', 1],
    ]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: x + u * i, y: y + v * i }],
      })
      await p.waitForTimeout(type === 'touchMove' ? 375 : 65)
    }
  }
  await swipe(stick.x + stick.width / 2, stick.y + stick.height / 2, 41, 0)
  await swipe(505, 210, 133, -54)
  await p.tap('#pause')
  await p.tap('#modal button:nth-of-type(3)')
  let b = await state()
  console.log('touch movement', a.xyz, b.xyz, a.yaw, b.yaw, b.customer?.i)
  assert.ok(b.xyz[0] > a.xyz[0] + 0.03 && b.xyz[1] < 1.3 && Math.abs(a.yaw - b.yaw) > 0.1)
  assert.equal(b.customer.i, 0)
  await p.tap('#nav button:nth-child(2)')
  await p.waitForSelector('#hud:not([hidden])')
  await p.waitForFunction(() => document.querySelector('#task').textContent.includes('كرتون'))
  assert.match(await p.innerText('#task'), /كرتون/)
  await p.tap('#pause')
  await p.tap('#modal button:nth-of-type(2)')
  await p.selectOption('#modal select', '1')
  await p.waitForTimeout(250)
  await shot('phone-settings')
  await p.tap('#modal .paint')
  await p.tap('#modal button')
  await p.waitForFunction(() => document.querySelector('#task').textContent.includes('Collect'))
  console.log('save, restore and language change passed')
  // Headless Chromium cannot resize an OS fullscreen window.
  await p.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen() })
  await p.waitForFunction(() => !document.fullscreenElement)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(800)
  await p.waitForSelector("#continue-anyway")
  await shot('phone-portrait')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
