import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Second target for sending the experience as one self-contained HTML file.
const {output} = await build({
  publicDir:false,
  logLevel:'error',
  build:{
    write:false,
    assetsInlineLimit: 10_000_000,
    modulePreload:false,
    cssCodeSplit:false,
    rolldownOptions:{output:{codeSplitting:false}},
  },
})
const js = output.filter(file=>file.type==='chunk')
if(js.length!==1) throw Error('Expected a single JavaScript bundle')
let styles = output.find(file=>file.fileName.endsWith('.css')).source
// Fonts preloaded in the page head may be emitted separately by Vite.
for (const asset of output.filter(file=>file.fileName.endsWith('.woff2'))) {
  const name = asset.fileName.split('/').pop()
  styles = styles.replaceAll('./'+name,'data:font/woff2;base64,'+Buffer.from(asset.source).toString('base64'))
}
const icon = await readFile('public/fruit.svg')
const notices = await readFile('public/licenses.txt','utf8')
const html = output.find(file=>file.fileName==='index.html').source
  .replace(/<link rel="icon"[^>]+>/,()=>'<link rel="icon" href="data:image/svg+xml;base64,'+icon.toString('base64')+'">')
  .replace(/<link rel="preload"[^>]+>/g,'')
  .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+styles+'</style>')
  .replace(/<script type="module"[^>]+><\/script>/,()=>'<script type="module">'+js[0].code.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</body>',()=>'<aside hidden>'+notices.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</aside></body>')
await mkdir('release',{recursive:true})
await writeFile('release/Frulli.html',html)
console.log('release/Frulli.html',Buffer.byteLength(html),'bytes')
