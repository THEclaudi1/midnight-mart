import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, browser } = await open('', 740, 416)
const errors = []
p.on('requestfailed', (r) => console.log('Request failed', r.url(), r.failure()))
p.on('pageerror', (e) => errors.push(String(e)))
p.setDefaultTimeout(90000)
try {
  await p.waitForFunction(() => !!navigator.serviceWorker?.controller)
  const size = await p.evaluate(
    async () => (await (await caches.open((await caches.keys())[0])).keys()).length,
  )
  console.log('Cached', size)
  assert.ok(size > 12)
  await p.context().setOffline(true)
  await p.reload()
  await p.click('#lang')
  await p.click('#nav button')
  await p.waitForSelector('#hud:not([hidden])')
  await p.keyboard.press('e')
  await p.waitForSelector('.answers button')
  console.log('Offline Badr dialogue', await p.innerText('#talk'))
  await p.keyboard.press('e')
  await p.keyboard.press('e')
  await p.waitForFunction(() => document.getElementById('task').innerText.includes('Collect'))
  await p.keyboard.down('d')
  await p.waitForTimeout(550)
  await p.keyboard.up('d')
  await p.mouse.move(350, 180)
  await p.mouse.down()
  await p.mouse.move(410, 180, { steps: 3 })
  await p.mouse.up()
  await p.keyboard.press('p')
  await p.click('#modal button:nth-of-type(3)')
  let s = await p.evaluate(() => JSON.parse(localStorage.getItem('mart.save')))
  console.log('Saved task', s.story.at, 'Player', s.xyz)
  assert.ok(s.story.at === 1 && s.xyz[0] > -4.04 && Math.abs(s.yaw - 0.32) > 0.05)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
