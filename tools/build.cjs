// Dependency-free offline bundle. Keep file:// canvas origin-clean by embedding images.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const source=file=>fs.readFileSync('src/'+file,'utf8').replace(/^\uFEFF/,'')
const art={}
for(const f of fs.readdirSync('assets').filter(f=>f.endsWith('.webp'))){
  art[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync('assets/'+f).toString('base64')
}
const css=source('style.css').replace('@maple',art.maple).replace('@light',art.light)
delete art.maple;delete art.light
const code=['items','sound','fluid','fracture','body','scene','input','main'].map(f=>source(f+'.js')).join('\n;\n')
const html=source('index.html').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>"'use strict';\nconst art="+JSON.stringify(art)+";\n"+code)
fs.writeFileSync('index.html',html)
console.log('index.html',Math.round(html.length/1024),'KiB')

