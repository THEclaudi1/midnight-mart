import assert from 'node:assert/strict'
import { open } from './browser.mjs'
import { readFile } from 'node:fs/promises'
const { browser, p } = await open('lab/', 390, 844, true)
try {
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.waitForSelector('.answers button')
  assert.equal(await p.locator('.stage').count(), 2)
  await p.locator('section[lang]').last().locator('textarea').last().fill('Only one')
  assert(await p.isDisabled('#export'))
  await p.tap('#reset')
  const [file] = await Promise.all([p.waitForEvent('download'), p.tap('#export')])
  const data = JSON.parse(await readFile(await file.path(), 'utf8'))
  assert.deepEqual(data.speaker, ['بدر', 'Badr'])
  assert.equal(data.choices.length, 2)
  await p.tap('#bell')
  await p.tap('#interact')
  assert.match(await p.innerText('#target'), /closer/)
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  console.log('Lab preview, validation, JSON, sound trigger and interaction passed')
} finally {
  await browser.close()
}
