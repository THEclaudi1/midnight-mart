// Keep assets scoped to a single installation, even on a shared origin.
import { relative, sep } from 'node:path'
import { readdir, writeFile } from 'node:fs/promises'
const names = await readdir('dist', { recursive: true, withFileTypes: true })
const paths = names
  .filter((n) => n.isFile() && n.name !== 'offline.js')
  .map((n) => './' + relative('dist', n.parentPath + '/' + n.name).split(sep).join('/'))
paths.push('./', './lab/')
await writeFile(
  'dist/offline.js',
  `
const files=${JSON.stringify(paths)}
const prefix='midnight-mart:'+self.registration.scope+':'
const id=prefix+'${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(id).then(c=>c.match(e.request,{ignoreSearch:true,ignoreVary:true})).then(r=>r||fetch(e.request)))
})
`,
)
