import { open } from './browser.mjs'
let { p, browser, shot } = await open('', 1056, 594)
try {
  await p.click('#nav button')
  await p.waitForFunction(() => !document.querySelector('#hud').hidden, null, { timeout: 50000 })
  await p.waitForTimeout(750)
  await shot('start')
  console.log(await p.evaluate(() => [window.sim?.data().hot, document.body.innerText]))
  await p.keyboard.press('e')
  await p.waitForTimeout(500)
  await shot('badr')
} finally {
  await browser.close()
}
