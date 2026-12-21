const bag=$('bag'),points=new Map()
let mirror=null,wheelEnd=0,wheelSpan=0
const axis={x:1,y:0,start:0,strain:0}
function local(e){
  const r=bag.getBoundingClientRect()
  return {x:clamp((e.clientX-r.left)*360/r.width,0,360),y:clamp((e.clientY-r.top)*410/r.height,0,410)}
}
function add(id,x,y){
  const dot=document.createElement('b')
  $('dots').append(dot)
  points.set(id,{dot,x,y,vx:0,vy:0,startX:x,startY:y,time:performance.now()})
  place(points.get(id))
}
function place(p){
  p.dot.style.left=p.x+'px';p.dot.style.top=p.y+'px'
}
function setAxis(reset){
  if(points.size!==2){axis.strain=0;return 0}
  const [a,b]=points.values(),dx=b.x-a.x,dy=b.y-a.y
  const d=norm(dx,dy)||.001
  if(reset)axis.start=d
  axis.x=dx/d;axis.y=dy/d;axis.strain=clamp((d-axis.start)*.0022,-.34,.31)
  return d
}
function move(entries){
  if(!scene)return
  const before=setAxis(false)
  let distance=0
  const now=performance.now()
  for(const [id,x,y] of entries){
    const p=points.get(id)
    if(!p)continue
    const dt=clamp((now-p.time)/1000,.008,.055)
    const dx=x-p.x,dy=y-p.y
    p.vx=clamp(dx/dt,-920,920);p.vy=clamp(dy/dt,-920,920)
    distance+=norm(dx,dy)
    p.x=x;p.y=y;p.time=now;place(p)
  }
  const delta=setAxis(false)-before,hands=[...points.values()]
  const pt=hands.length===2?{x:(hands[0].x+hands[1].x)/2,y:(hands[0].y+hands[1].y)/2}:hands[0]
  const work=hands.length===2?.42*distance+1.06*Math.abs(delta):distance
  if(work>0)scene.actuate(work,delta,pt,hands)
  $('film').style.transform='translate('+clamp((pt.x-180)*.008,-1,1)+'px,'+clamp((pt.y-205)*.008,-1,1)+'px)'
  invalidate()
}
function remove(id){
  const p=points.get(id)
  if(!p)return
  points.delete(id)
  p.dot.animate([{opacity:1},{opacity:0,transform:'scale(.77)'}],{duration:140,fill:'forwards'}).onfinish=()=>p.dot.remove()
}
function release(){
  clearTimeout(wheelEnd);wheelSpan=0;mirror=null
  for(const id of points.keys())remove(id)
  $('film').style.transform=''
  invalidate()
}
bag.addEventListener('contextmenu',e=>e.preventDefault())
bag.addEventListener('pointerdown',e=>{
  e.preventDefault()
  if(wheelSpan)release()
  if(!scene||points.size>=2||e.button===1)return
  sound.unlock()
  bag.setPointerCapture(e.pointerId)
  const {x,y}=local(e)
  add(e.pointerId,x,y)
  if(e.pointerType==='mouse'&&(e.shiftKey||e.button===2)){
    mirror=scene.closest(x,y)
    add('mirror',2*mirror.x-x,2*mirror.y-y)
  }
  setAxis(true)
  scene.actuate(6,0,{x,y},[...points.values()])
  invalidate()
})
bag.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return
  const {x,y}=local(e),moves=[[e.pointerId,x,y]]
  if(mirror)moves.push(['mirror',2*mirror.x-x,2*mirror.y-y])
  move(moves)
})
function up(e){
  if(!points.has(e.pointerId))return
  remove(e.pointerId)
  if(mirror)remove('mirror')
  if(!points.size){
    release()
    if(scene&&scene.item.sticky)sound.play('rub',.045,.73)
  }
  for(const p of points.values()){p.startX=p.x;p.startY=p.y}
  invalidate()
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])bag.addEventListener(event,up)
bag.addEventListener('wheel',e=>{
  e.preventDefault()
  if(!scene||(!wheelSpan&&points.size))return
  sound.unlock()
  const {x,y}=local(e),body=scene.closest(x,y)
  if(body.distance(x,y)>body.size*.58)return
  const limit=body.multi?60:120
  const step=clamp(e.deltaY*(e.deltaMode?8:.25),-42,42)
  if(!wheelSpan||(step>0&&wheelSpan<23)||(step<0&&wheelSpan>limit-4)||body.x!==(points.get('l').x+points.get('r').x)/2){
    release();wheelSpan=step>0?limit:22
    add('l',body.x-wheelSpan,body.y);add('r',body.x+wheelSpan,body.y);setAxis(true)
  }
  wheelSpan=clamp(wheelSpan-step,18,limit)
  move([['l',body.x-wheelSpan,body.y],['r',body.x+wheelSpan,body.y]])
  clearTimeout(wheelEnd);wheelEnd=setTimeout(release,265)
},{passive:false})
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})

