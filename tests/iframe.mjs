import { webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
const browser = await webkit.launch()
const p = await browser.newPage({
  ...devices['iPad (gen 7)'],
  deviceScaleFactor: 1,
  viewport: { width: 1116, height: 478 },
})
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(120000)
try {
  // Simulate Safari retaining portrait screen dimensions inside a wide host.
  await p.addInitScript(() => {
    Object.defineProperties(screen, {
      width: { value: 768 },
      height: { value: 1024 },
      orientation: { value: undefined },
    })
    for (const key of ['requestFullscreen', 'webkitRequestFullscreen'])
      Object.defineProperty(Element.prototype, key, { value: undefined })
  })
  await p.route('http://embed.test/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<style>*{margin:0;border:0}iframe{width:100vw;height:100vh}</style><iframe allow="fullscreen \'none\'"></iframe>',
    }),
  )
  await p.goto('http://embed.test/')
  const url = process.env.URL || 'http://127.0.0.1:4173/'
  await p.locator('iframe').evaluate((el, url) => {
    el.src = url
  }, url)
  const frame = p.frameLocator('iframe')
  await frame.locator('#nav button').first().tap()
  await frame.locator('#hud:not([inert]) #use').tap()
  const answers = frame.locator('.answers button')
  await answers.first().waitFor()
  const text = await frame.locator('#talk').innerText()
  const size = (width, height) =>
    p.locator('iframe').evaluate(
      (el, [w, h]) => {
        el.style.width = w + 'px'
        el.style.height = h + 'px'
      },
      [width, height],
    )
  await size(360, 460)
  const manual = frame.locator('#continue-anyway')
  await manual.waitFor()
  await size(800, 360)
  await manual.waitFor({ state: 'hidden' })
  assert.equal(await frame.locator('#talk').innerText(), text)
  await size(360, 460)
  await manual.tap()
  await answers.first().tap()
  await answers.first().tap()
  await frame.locator('#hud:not([inert]) #use').waitFor()
  await frame.locator('#task').filter({hasText:'كرتون'}).waitFor()
  assert.match(await frame.locator('#task').innerText(), /كرتون/)
  assert.deepEqual(errors, [])
  console.log('WebKit wide frame, automatic rotation, dialogue and manual override passed')
} finally {
  await browser.close()
}
