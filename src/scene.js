function label(item){
  const c=surface(498,124)
  c.scale(3,3);c.translate(83,20)
  const w=item.id===0?148:Math.max(93,34+item.en.length*8.3)
  const foil=c.createLinearGradient(-w/2,-11,w/2,15)
  for(const [t,col] of [[0,'#895420'],[.21,'#bf9445'],[.4,'#edd28a'],[.6,'#9c702c'],[.84,'#d8b366'],[1,'#86511a']])foil.addColorStop(t,col)
  c.beginPath();c.roundRect(-w/2,-16,w,32,16)
  c.shadowColor='#38160966';c.shadowBlur=7;c.shadowOffsetY=5
  c.fillStyle='#fff6dc';c.fill();c.shadowColor='transparent'
  c.strokeStyle=foil;c.lineWidth=1.5;c.stroke()
  c.beginPath();c.roundRect(-w/2+2.6,-13.4,w-5.2,26.8,14)
  c.lineWidth=.57;c.stroke()
  c.fillStyle='#835422';c.textBaseline='middle';c.textAlign='center'
  if(item.id===0){
    c.save();c.translate(-54,-1);c.fillStyle='#ae792a'
    c.beginPath();c.moveTo(-9,-.3);c.quadraticCurveTo(-5,2,-1,0)
    c.bezierCurveTo(1,-1,-2,-8,4,-8);c.arc(4,-4,4,-Math.PI/2,0)
    c.lineTo(11,-3);c.lineTo(8,-1);c.bezierCurveTo(8,9,-8,10,-9,-.3);c.fill()
    c.beginPath();c.arc(5,-5,.9,0,7);c.fillStyle='#fff6dc';c.fill()
    c.restore()
    c.font='bold 12px SimSun, serif';c.fillText('咸鸭蛋',-21,.8)
    c.fillText('·',4,1);c.font='bold 12px Georgia,serif';c.fillText(item.en,38,.8,54)
  }else{
    c.font='bold 13px Georgia,serif';c.fillText(item.en,0,.7,w-20)
  }
  return c.canvas
}
class Scene {
  constructor(item,img){
    this.item=item
    const spots=item.id===17?[[118,146],[240,166],[171,273]]:[[180,204]]
    this.bodies=spots.map(([x,y])=>new Food(item,img,x,y,item.size))
    this.fluid=new Filling(item);this.debris=new Debris(item);this.threads=new Threads()
    this.tag=label(item)
    this.pull=0
  }
  closest(x,y){
    return this.bodies.reduce((p,q)=>p.distance(x,y)<q.distance(x,y)?p:q)
  }
  collect(){
    if(this.bodies.every(b=>b.damage>=.9)&&!saved.done.includes(this.item.id)){
      saved.done.push(this.item.id);persist()
    }
  }
  actuate(work,delta,pt,hands){
    this.pull+=delta
    const strength=clamp(work/13)
    if(work>.4)sound.rub(this.item,strength,delta>0)
    const body=this.closest(pt.x,pt.y)
    if(body.hitTest(hands))body.damageBy(work,pt,strength,this)
  }
  update(dt,hands,axis){
    let moving=false
    const pair=hands.length===2
    const focus=pair?this.closest((hands[0].x+hands[1].x)/2,(hands[0].y+hands[1].y)/2):null
    for(const b of this.bodies){
      const near=pair?focus===b:hands.length===1&&this.closest(hands[0].x,hands[0].y)===b
      if(b.update(dt,near?hands:[],this.pull,axis,this))moving=true
    }
    if(this.debris.update(dt,hands))moving=true
    if(this.fluid.flow(dt,hands))moving=true
    if(this.threads.update(dt,hands,this.pull,this.item.sticky&&this.bodies[0].damage>.29))moving=true
    this.pull=0
    return moving
  }
  draw(hands){
    const c=screenCtx,s=shellCtx
    c.clearRect(0,0,360,410);s.clearRect(0,0,360,410)
    c.save();c.beginPath();c.roundRect(31,49,298,312,26);c.clip()
    for(const b of this.bodies)b.draw(s)
    this.fluid.draw(c)
    c.drawImage(s.canvas,0,0,360,410)
    this.debris.draw(c)
    this.threads.draw(c,this.item)
    // Downsample the silhouette before casting the two soft contact shadows.
    const u=shadowCtx
    const now=performance.now()
    if(!this.shadowAt||now-this.shadowAt>=45||!hands.length){
    this.shadowAt=now
    u.clearRect(0,0,180,205);u.drawImage(c.canvas,0,0,180,205)
    u.globalCompositeOperation='source-in';u.fillStyle='#42260e';u.fillRect(0,0,180,205)
    u.globalCompositeOperation='source-over'
    
    softShadow.clearRect(0,0,180,205)
    softShadow.filter='blur(2px)';softShadow.drawImage(u.canvas,0,0)
    wideShadow.clearRect(0,0,180,205)
    wideShadow.filter='blur(6px)';wideShadow.drawImage(u.canvas,0,0)
    }
    c.globalCompositeOperation='destination-over'
    c.globalAlpha=.35;c.drawImage(softShadow.canvas,4,10,360,410)
    c.globalAlpha=.28;c.drawImage(wideShadow.canvas,9,15,360,410)
    c.filter='none';c.globalCompositeOperation='source-over'
    const progress=Math.max(...this.bodies.map(b=>b.damage))
    c.globalAlpha=clamp(1-(progress-.1)*4.2)
    const oy=this.item.id===17?316:265
    if(c.globalAlpha>0)c.drawImage(this.tag,97,oy-20,166,41.33)
    c.globalAlpha=1
    for(const f of hands){
      const g=c.createRadialGradient(f.x+3,f.y+3,8,f.x,f.y,47)
      g.addColorStop(0,'#3e170629');g.addColorStop(.61,'#40190016')
      g.addColorStop(.73,'#ffffff32');g.addColorStop(1,'#ffffff00')
      c.fillStyle=g;c.fillRect(f.x-48,f.y-48,96,96)
    }
    c.restore()
  }
}
const screenCtx=$('toy').getContext('2d'),shellCtx=surface(540,615),shadowCtx=surface(180,205),softShadow=surface(180,205),wideShadow=surface(180,205)
const density=clamp(devicePixelRatio,1.5,2)
screenCtx.canvas.width=360*density;screenCtx.canvas.height=410*density
screenCtx.scale(density,density);shellCtx.scale(1.5,1.5)
let scene=null,frame=0,lastTime=0
function invalidate(){
  if(!frame&&scene&&!$('play').hidden)frame=requestAnimationFrame(render)
}
function render(t){
  frame=0
  if(!scene||$('play').hidden)return
  let elapsed=clamp((t-lastTime)/1000,.004,.048)
  lastTime=t
  const hands=[...points.values()]
  let moving=false
  while(elapsed>0){
    const dt=Math.min(elapsed,.012)
    if(scene.update(dt,hands,axis))moving=true
    for(const f of hands){
      f.vx*=Math.exp(-dt*22);f.vy*=Math.exp(-dt*22)
      if(Math.abs(f.vx)+Math.abs(f.vy)>2)moving=true
    }
    elapsed-=dt
  }
  scene.draw(hands)
  if(moving)invalidate()
}
