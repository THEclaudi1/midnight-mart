import { open } from './browser.mjs'
const { browser, p } = await open('exterior.html')
try {
  await p.waitForFunction(() => !!window.test, null, { timeout: 120000 })
  for (let [i, cam] of [
    [-5.8, 3.16, 6.65, 0.8, 1, 9.4],
    [-5.25, 1.08, 15.11, 0, 2.44, 6],
    [1.58, 1.63, 6.8, -0.5, 2.65, 24],
  ].entries()) {
    await p.evaluate((cam) => test(cam), cam)
    await p.screenshot({ path: 'captures/exterior-' + i + '.jpg', quality: 96, timeout: 60000 })
  }
} finally {
  await browser.close()
}
