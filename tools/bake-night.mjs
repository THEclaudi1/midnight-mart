// For art changes only. Start the dev server first (npm run dev).
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  await page.goto((process.env.URL || 'http://localhost:3000/') + 'tools/paint-night.html', {
    timeout: 120000,
  })
  const files = await page.evaluate(() => window.files)
  for (const [key, contents] of Object.entries(files)) {
    const path = 'public/art/' + key + '.webp'
    const data = Buffer.from(contents.split(',')[1], 'base64')
    await writeFile(path, data)
    console.log(path, data.length)
  }
} finally {
  await browser.close()
}
