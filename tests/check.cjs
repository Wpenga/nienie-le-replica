// Run with Node, Playwright and Chromium. All production assets run offline.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('index.html')).href
;(async()=>{
 const browser=await chromium.launch()
 const errors=[]
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 await p.waitForFunction(()=>!!scene)
 console.log('first render',Math.round(await p.evaluate(()=>performance.now())),'ms')
 const client=await p.context().newCDPSession(p)
 const touch=(type,touchPoints=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 const r=await p.locator('#bag').boundingBox()
 const pinch=(dx)=>[1,-1].map((dir,i)=>({id:i+1,x:r.x+180+dir*dx,y:r.y+202}))
 for(let i=0;i<3;i++){
   await touch('touchStart',pinch(106))
   for(const dx of [87,71,58,44,28])await touch('touchMove',pinch(dx))
   await touch('touchEnd')
 }
 await p.waitForTimeout(430)
 assert.equal(await p.evaluate(()=>saved.done.length),1)
 console.log('touch pinch, progress, audio state',await p.evaluate(()=>[scene.bodies[0].damage,sound.ac?.state,points.size]))
 await p.tap('#again')
 await p.waitForFunction(()=>scene&&scene.bodies[0].damage===0)
 assert.deepEqual(await p.evaluate(()=>[scene.debris.bits.length,scene.fluid.drops.length,saved.done.length]),[0,0,1])
 await p.tap('#vibe')
 await p.tap('#open')
 for(const [w,h] of [[320,568],[430,932],[390,844],[412,700],[1366,768]]){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(100)
   const rect=await p.locator('#cards').boundingBox()
   assert.ok(rect.x>=-1&&rect.y+rect.height<=h+1,JSON.stringify([w,h,rect]))
 }
 await p.setViewportSize({width:390,height:844})
 for(let id=1;id<24;id++){
   if(id>1)await p.tap('#open')
   const cat=Math.floor(id/6)
   await p.locator('nav button').nth(cat).tap()
   assert.equal(await p.locator('.card').count(),6)
   await p.locator('.card').nth(id%6).tap()
   await p.waitForFunction(id=>scene&&scene.item.id===id,id)
   const result=await p.evaluate(async id=>{
     // Send complete strokes through the same Pointer Events handlers, in a
     // few frames per item to keep a full collection regression test short.
     const rect=bag.getBoundingClientRect()
     const send=(type,x,y)=>{
       const e=new PointerEvent(type,{pointerId:1,pointerType:'mouse',clientX:rect.x+x*rect.width/360,clientY:rect.y+y*rect.height/410,buttons:1,bubbles:true})
       bag.dispatchEvent(e)
     }
     bag.setPointerCapture=()=>{}
     for(let j=0;j<scene.bodies.length;j++){
       const b=scene.bodies[j],w=id===17?42:78
       send('pointerdown',b.x-w,b.y)
       for(let i=0;i<6;i++)send('pointermove',b.x+(i%2?-w:w),b.y)
       send('pointerup',b.x-w,b.y)
       await new Promise(requestAnimationFrame)
       if(j<scene.bodies.length-1&&saved.done.includes(id))throw Error('premature collection')
     }
     return [saved.done.length,scene.bodies.every(b=>b.damage===1),scene.fluid.drops.length,points.size]
   },id)
   assert.equal(result[0],id+1,'#'+id)
   assert.ok(result[1]&&result[2]>0&&!result[3])
 }
 await p.reload()
 await p.waitForFunction(()=>!!scene)
 assert.deepEqual(await p.evaluate(()=>[scene.item.id,saved.vibration,saved.done.length]),[23,false,24])
 await p.tap('#next')
 await p.waitForFunction(()=>scene&&scene.item.id===0)
 await p.tap('#open')
 assert.equal(await p.locator('#total').innerText(),'24 / 24')
 assert.equal(await p.locator('.card svg').count(),6)
 await p.tap('#back')
 await p.mouse.move(195,351)
 await p.mouse.wheel(0,120)
 await p.waitForTimeout(390)
 assert.ok(await p.evaluate(()=>scene.bodies[0].damage>0&&!points.size))
 await p.mouse.down({button:'right'})
 assert.equal(await p.evaluate(()=>points.size),2)
 await p.mouse.up({button:'right'})
 await p.keyboard.down('Shift')
 await p.mouse.down()
 assert.equal(await p.evaluate(()=>points.size),2)
 await p.mouse.up()
 await p.keyboard.up('Shift')
 assert.deepEqual(errors,[])
 console.log('PASS: 24 items, touch, controls, atlas, vibration state, persistence, cycle, sizes')
 }finally{await browser.close()}
})()
