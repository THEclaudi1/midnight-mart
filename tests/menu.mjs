import {open} from './browser.mjs'
let {p,browser,shot}=await open('',1440,900)
await p.waitForTimeout(700);console.log(await p.title());await shot('menu');await p.click('#lang');await shot('menu-en');await p.click('#nav button:nth-child(3)');await p.waitForTimeout(550);await shot('settings')
await browser.close()
