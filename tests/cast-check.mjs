import { chromium } from 'playwright'
const br = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const p = await br.newPage({ viewport: { width: 1500, height: 650 } })
p.on('console', (m) => console.log(m.text()))
p.on('pageerror', console.error)
await p.goto('http://localhost:3000/cast.html')
await p.waitForFunction(() => !!window.test)
for (let [name, zoom, angle, state] of [
  ['line', 0, 0, {}],
  ['faces', 1, 0, {}],
  ['side', 1, 0.6, { talking: true }],
  ['walk', 0, 0.99, { speed: 1 }],
  ['reach', 0, 0.55, { action: 'pick' }],
]) {
  await p.evaluate(([z, a, s]) => test(z, a, s), [zoom, angle, state])
  await p.screenshot({ path: 'scratch/' + name + '.png' })
}
await br.close()
