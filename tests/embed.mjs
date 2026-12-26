import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, browser } = await open('', 980, 560)
try {
  p.setDefaultTimeout(90000)
  const f = p.frameLocator('iframe')
  await f.locator('#nav button').first().click()
  await f.locator('#hud:not([hidden])').waitFor()
  await p.keyboard.press('e')
  await f.locator('#talk:not([hidden])').waitFor()
  console.log(await f.locator('#talk').innerText())
  assert.match(await f.locator('#talk').innerText(), /بدر/)
} finally {
  await browser.close()
}
