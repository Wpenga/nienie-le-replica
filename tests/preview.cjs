const {chromium}=require('playwright')
const path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('index.html')).href
;(async()=>{
 const browser=await chromium.launch({args:['--allow-file-access-from-files']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.on('pageerror',err=>console.error(err))
 page.on('console',msg=>console.log(msg.text().slice(0,200)))
 await page.goto(url)
 await page.waitForTimeout(350)
 const shoot=async(name)=>page.screenshot({path:'preview/'+name+'.png'})
 await shoot('start')
 const rect=await page.locator('#bag').boundingBox()
 console.log(rect)
 const y=rect.y+194,x=rect.x+180
 await page.mouse.move(x-78,y)
 await page.mouse.down()
 for(let i=0;i<5;i++){
    await page.mouse.move(x+(i%2?-78:78),y+12*i,{steps:12})
    await page.waitForTimeout(120)
    console.log(await page.evaluate(()=>[scene.bodies[0].damage,scene.fluid.drops.length,scene.debris.bits.length,frame]))
    if(i===1||i===2)await shoot('step'+i)
 }
 await page.mouse.up()
 await page.waitForTimeout(1200)
 await shoot('end')
 await page.click('#open')
 await shoot('atlas')
 await page.click('#back')
 await page.click('#again')
 await page.setViewportSize({width:1366,height:800})
 await page.waitForTimeout(500)
 await shoot('desktop')
 }finally{await browser.close()}
})()
