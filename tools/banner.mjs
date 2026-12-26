import { open } from '../tests/browser.mjs'
const { browser, p } = await open('', 1440, 496)
try {
  await p.evaluate(() => document.fonts.ready)
  await p.click('#lang')
  await p.addStyleTag({
    content: `
    #menu #hero{left:6%;width:40%;top:48%}
    #nav,#bar,footer,#embers{display:none}
    #menu{--u:11px}
    #logo{margin:0}
    #backdrop{animation:none;background-position:center 51%}
  `,
  })
  await p.waitForTimeout(600)
  await p.screenshot({ path: 'docs/images/banner.jpg', quality: 94 })
} finally {
  await browser.close()
}
