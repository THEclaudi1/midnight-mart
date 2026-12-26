import { open } from '../tests/browser.mjs'
import { writeFile } from 'node:fs/promises'
const { browser, p } = await open('tools/store.html')
try {
  await p.waitForFunction(() => window.bake)
  for (let name of ['goods', 'printwork', 'tiles']) {
    let text = await p.evaluate((n) => bake(n), name)
    await writeFile('public/art/' + name + '.webp', Buffer.from(text.split(',')[1], 'base64'))
    console.log(name, text.length)
  }
} finally {
  await browser.close()
}
