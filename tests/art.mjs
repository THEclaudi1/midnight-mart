import { open } from './browser.mjs'
let { p, browser, shot } = await open('scene.html')
await p.waitForFunction(() => window.done, null, { timeout: 90000 })
for (let [i, pos] of [
  [-4, 1.68, 4.5, -2.45, 1, -1],
  [0.5, 1.62, 5.53, 0.2, 1.31, -2],
  [3.7, 1.55, 2, 3.4, 1, -3],
  [-1.44, 1.6, -4.9, -3.32, 1, 5.6],
].entries()) {
  await p.evaluate((pos) => draw(...pos), pos)
  await shot('scene' + i)
}
await browser.close()
