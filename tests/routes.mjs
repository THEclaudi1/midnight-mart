import { open } from '../tests/browser.mjs'
import { baskets } from '../src/story.js'
const { p, browser } = await open('tests/routes.html')
await p.waitForFunction(() => !!window.check)
for (let dt of [1 / 30, 0.08])
  console.log(JSON.stringify(await p.evaluate(([b, dt]) => check(b, dt), [baskets, dt])))
await browser.close()
