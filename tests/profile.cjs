const {chromium}=require('playwright'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.on('pageerror',e=>console.error(e))
 await p.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href)
 await p.waitForFunction(()=>!!scene)
 console.log(await p.evaluate(async()=>{
  const speeds=[]
  const r=async()=>{
   const start=performance.now()
   for(let j=0;j<12;j++){
    scene.update(.014,[],{})
    scene.draw([])
    await new Promise(requestAnimationFrame)
   }
   speeds.push((performance.now()-start)/12)
  }
  await r()
  let f=scene.bodies[0]
  for(let w of [222,214,210]){
    f.damageBy(w,{x:144,y:201},.6,scene)
    await r()
  }
  return speeds
 }))
 }finally{await b.close()}
})()
