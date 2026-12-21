// 名称，风味，烫金签，浆体暗部/亮部，壳色，脆度，展示尺寸
const items = [
 ['流心咸鸭蛋','捏裂青壳，挤出咸蛋黄','Salted Egg','cf4906','ffad19','78a7a0',.96,278],
 ['海盐薄巧','捏碎海盐，拌入薄巧','Sea Salt','433128','90e0c3','9fcddd',1,289],
 ['黄油菠萝包','压碎酥皮，挤出黄油','Butter Bun','ef9c1d','ffed91','cb7e31',.84,280],
 ['爆浆荷包蛋','戳破蛋黄，流心四溢','Sunny Egg','ef6600','ffcd14','fff0c1',.73,285],
 ['开心果甜甜圈','捏碎果壳，挤出奶油','Pistachio','a6a857','fff3cb','a6bb66',.88,278],
 ['蛋黄酥','层层捏碎，蛋黄探头','Yolk Pastry','7e2c20','ffad1a','d88124',.92,277],
 ['牛乳棒','慢慢拉开，奶香拉丝','Milk Bar','ecd4ac','fffbed','f5e3ba',.03,284],
 ['纯牛奶砖','压扁奶砖，奶香四溢','Milk Block','dfbd94','fffdf6','f5e5c9',.09,273],
 ['红豆年糕','拉开年糕，红豆流心','Red Bean','60152a','ce7063','efcdc0',.15,287],
 ['椰奶小方','压散椰蓉，椰香扑鼻','Coconut','debf96','fffcf5','fcf2db',.2,280],
 ['牛奶团子','捏扁团子，奶馅溢出','Milk Mochi','e6c695','fffbea','fff3dc',.05,273],
 ['豆乳团子','拍散豆粉，豆乳流心','Soy Mochi','c37a3d','ffe8ae','d7934e',.16,273],
 ['爆汁蜜橘','捏爆橘皮，汁水飞溅','Mandarin','f25804','ffbd13','ec750a',.56,279],
 ['青苹果片','压脆果片，清香四溢','Green Apple','96ae31','efff9e','9ac04e',.72,286],
 ['爆浆烤红薯','扒开焦皮，挤出糖蜜','Sweet Potato','bd4900','ffbd18','682512',.6,307],
 ['芒果糯米饭','压开糯米，芒果爆浆','Mango Rice','eb7901','ffde64','fff2d3',.31,302],
 ['黄桃布丁','戳破布丁，黄桃探头','Peach Jelly','f66e19','ffcc58','ffa729',.25,281],
 ['糖炒栗子','逐颗捏裂，栗香扑鼻','Chestnut','ac5410','ffd665','733519',.9,142],
 ['芋泥麻薯','拉开麻薯，芋泥流心','Taro Mochi','8250a4','e5b2fa','c994ea',.19,273],
 ['抹茶红豆铜锣烧','压扁铜锣烧，馅料溢出','Matcha Bean','4f6221','bfda65','af6427',.55,286],
 ['焦糖海盐可颂','捏碎焦糖，奶油挤出','Caramel','b96223','ffe5ac','d17c2d',.91,297],
 ['黑芝麻汤圆','戳破汤圆，芝麻流沙','Black Sesame','20191b','726265','eee8e3',.24,269],
 ['草莓大福','捏开大福，草莓探头','Strawberry','d82745','ffb2a9','f8cbd0',.25,278],
 ['薄荷生巧','压开可可，拌入薄荷','Mint Cocoa','2c473b','72dfaf','522e23',.72,287]
].map(([name,desc,en,low,high,shell,brittle,size],id)=>({
 id,name,desc,en,low,high,shell,brittle,size,cat:Math.floor(id/6),
 juicy:[12,13,15,16,22].includes(id),sticky:(id>=6&&id<12)||[14,18,21,22].includes(id)
}))
const cats=['脆皮','奶糯','果香','混搭']
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const mix=(x,y,t)=>x+(y-x)*t
const rand=(a,b)=>mix(a,b,Math.random())
const norm=Math.hypot
const color=s=>s.match(/../g).map(n=>parseInt(n,16))
const $=id=>document.getElementById(id)
const pad=n=>String(n).padStart(2,'0')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function surface(w,h=w){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
