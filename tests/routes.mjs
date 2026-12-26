import {open} from '../tests/browser.mjs'
import {readFile} from 'node:fs/promises'
let source=await readFile('src/story.js','utf8')
let baskets=JSON.parse(source.split('const baskets = ')[1].split('const tenders')[0].replaceAll("'",'"'))
const {p,browser}=await open('tests/routes.html')
await p.waitForFunction(()=>!!window.check)
for(let dt of [1/30,.08])console.log(JSON.stringify(await p.evaluate(([b,dt])=>check(b,dt),[baskets,dt])))
await browser.close()
