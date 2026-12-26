import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
export async function open(route = '', width = 1280, height = 720, touch = false) {
  await mkdir('captures', { recursive: true })
  let browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: [
      '--disable-gpu-compositing',
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--disable-dev-shm-usage',
    ],
  })
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
  p.on('console', (m) => console.log(m.text().slice(0, 1500)))
  p.on('pageerror', (e) => console.log('ERROR', e.stack))
  await p.goto((process.env.URL || 'http://localhost:3000/') + route)
  return {
    browser,
    p,
    shot: async (name) => p.screenshot({ path: 'captures/' + name + '.jpg', quality: 94, timeout: 60000 }),
  }
}
