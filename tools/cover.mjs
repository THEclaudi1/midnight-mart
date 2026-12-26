import { open } from '../tests/browser.mjs'
const { browser, p } = await open('', 1920, 1080)
try {
  await p.evaluate(async () => {
    await document.fonts.ready
    document.querySelector('#nav').hidden = true
  })
  await p.addStyleTag({
    content: `
 #menu #bar,footer,#embers{display:none}
 #menu #hero{left:5%;top:49%}
 #logo{margin:0}
 #backdrop{animation:none;background-position:50% 50%;transform:none}
 #hero #sub{filter:drop-shadow(2px 2px 1px #13051f)}
 #menu:after{display:none}
 @media(max-aspect-ratio:1.4/1){
 #menu{--u:1.17vw}
 #menu #hero{left:4.5%;top:38%}
 #backdrop{background-position:62% 50%}
 .grain{background:linear-gradient(90deg,#090616af,transparent 57%)}
 }`,
  })
  for (let [w, h] of [
    [1920, 1080],
    [1260, 1000],
    [630, 500],
  ]) {
    await p.setViewportSize({ width: w, height: h })
    for (let lang of ['AR', 'EN']) {
      await p.evaluate(async (lang) => {
        if (document.documentElement.lang !== lang.toLowerCase()) document.querySelector('#lang').click()
        await document.fonts.ready
      }, lang)
      await p.waitForTimeout(300)
      await p.screenshot({ path: 'marketing/Covers/Midnight-Mart-' + lang + '-' + w + 'x' + h + '.png' })
    }
  }
} finally {
  await browser.close()
}
