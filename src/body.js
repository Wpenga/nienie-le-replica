class Food {
  constructor(item,img,x,y,size){
    this.item=item;this.img=img;this.x=x;this.y=y;this.size=size
    this.multi=item.id===17;this.soft=item.brittle<=.28
    Object.assign(this,fracture(this.multi?5:8))
    this.damage=0;this.hit=null;this.soundAt=.058;this.dropAt=this.soft?.28:.49
    this.bend([],0,0,0)
  }
  distance(x,y){return norm((x-this.x)/(this.item.id===0?.79:1),y-this.y)}
  hitTest(fingers){
    const reach=this.size*.49+12
    if(fingers.length===2){
      const [p,q]=fingers
      if(this.distance((p.x+q.x)/2,(p.y+q.y)/2)<reach)return true
    }
    return fingers.some(f=>this.distance(f.x,f.y)<reach)
  }
  damageBy(work,pos,strength,scene){
    if(this.damage>=1||work<=0)return
    const {item}=this,prev=this.damage
    const d=this.damage=clamp(prev+work/(this.multi?233:780-181*item.brittle))
    if(!this.hit&&d>=(this.soft?.24:.3)){
      const scale=Math.min(1,this.size*.28/Math.max(1,this.distance(pos.x,pos.y)))
      this.hit={x:mix(this.x,pos.x,scale),y:mix(this.y,pos.y,scale)}
      for(const cell of this.cells){
        const r=norm(cell.o.u-this.hit.x,cell.o.v-this.hit.y)/this.size
        cell.crack=.28+r*.35+cell.delay*.1
        cell.breakAt=Math.min(.964,.554+r*.34+cell.delay*.153)
      }
    }
    const big=[.3,.6,.85].some(t=>prev<t&&d>=t)
    if(big||d>=this.soundAt){
      if(big||d>.29||this.soft)sound.crack(item,big,strength)
      else sound.play('rub',.062,1.28)
      this.soundAt=d+rand(.032,.069)
    }
    if(big){
      const x=clamp(pos.x,this.x-this.size*.26,this.x+this.size*.26)
      const y=clamp(pos.y,this.y-this.size*.26,this.y+this.size*.26)
      if(!this.soft)scene.debris.scatter(x,y,this.multi?3:7,false)
      if(item.juicy)scene.debris.scatter(x,y,9,true)
    }
    while(this.dropAt<=d){
      const depth=clamp((this.dropAt-.38)/.56),k=this.multi?.505:1
      const a=rand(0,Math.PI*2),dist=rand(.44,1)
      const x=mix(this.hit.x,this.x,depth)+Math.cos(a)*dist*83*depth*k
      const y=mix(this.hit.y,this.y,depth)+Math.sin(a)*dist*66*depth*k+depth*k*41
      scene.fluid.add(x,y,rand(30,56)*k,rand(-118,118),rand(-80,194),rand(.98,1.37))
      this.dropAt+=this.multi?.035:.022
    }
    if(prev<.9&&d>=.9)scene.collect()
  }
  bend(hands,dt,pull,axis){
    const d=this.damage,s=this.size,soft=this.soft
    const melt=clamp((d-(soft?.22:.48))/(soft?.77:.52))
    const active=hands.length>0
    let moving=false
    for(const n of this.nodes){
      const rx=(n.x-.5)*s,ry=(n.y-.5)*s
      const baseX=this.x+rx*(1+.071*melt),baseY=this.y+ry*(1-.52*melt)+melt*s*.14
      let tx=0,ty=0
      for(const f of hands){
        const dx=baseX+n.px-f.x,dy=baseY+n.py-f.y
        const force=Math.exp(-(dx*dx+dy*dy)/(s*s*.079))
        const pressure=force*(this.multi?.48:1)
        const ax=clamp((f.x-f.startX)*.66+f.vx*.014,-44,44)
        const ay=clamp((f.y-f.startY)*.66+f.vy*.014,-44,44)
        tx+=pressure*(ax+dx*.29);ty+=pressure*(ay+dy*.29)
        if(d>.27){
          const plastic=pressure*(soft?.38:.24)*dt
          n.px=clamp(n.px+plastic*f.vx,-s*.135,s*.135)
          n.py=clamp(n.py+plastic*f.vy,-s*.135,s*.135)
        }
      }
      if(hands.length===2){
        const {x,y,strain}=axis
        const dot=rx*x+ry*y
        tx+=strain*(1.54*dot*x-.54*rx)
        ty+=strain*(1.54*dot*y-.54*ry)
      }
      const gain=soft?1.12:.86
      // Damped elastic deflection over irreversible shear and collapse.
      const stiffness=active?490:335,friction=active?32:22
      n.vx+=((tx*gain-n.dx)*stiffness-friction*n.vx)*dt
      n.vy+=((ty*gain-n.dy)*stiffness-friction*n.vy)*dt
      n.dx+=dt*n.vx;n.dy+=dt*n.vy
      n.u=baseX+n.dx+n.px;n.v=baseY+n.dy+n.py
      if(Math.abs(n.vx)+Math.abs(n.vy)>.6||(!active&&Math.abs(n.dx)+Math.abs(n.dy)>.08))moving=true
    }
    return moving
  }
  update(dt,hands,pull,axis,scene){
    if(this.damage>=.965&&(this.soft||this.cells.every(cell=>cell.gone)))return false
    const moving=this.bend(hands,dt,pull,axis)
    if(!this.soft&&this.hit)for(const cell of this.cells){
      if(!cell.gone&&this.damage>=cell.breakAt){
        cell.gone=true;scene.debris.piece(this,cell)
      }
    }
    return moving
  }
  draw(c){
    const d=this.damage
    if(d>=.965)return
    if(!d&&!this.nodes.some(n=>Math.abs(n.dx)+Math.abs(n.dy)>.05)){
      c.drawImage(this.img,this.x-this.size/2,this.y-this.size/2,this.size,this.size);return
    }
    for(const cell of this.cells){
      if(cell.gone)continue
      const {o,edges}=cell
      for(let j=0;j<edges.length;j++)triangle(c,this.img,o,edges[j],edges[(j+1)%edges.length])
    }
    if(!this.hit)return
    c.save()
    if(this.soft){
      c.globalCompositeOperation='destination-out'
      const r=this.size*(d-.23)*1.02
      const m=c.createRadialGradient(this.hit.x,this.hit.y,0,this.hit.x,this.hit.y,r)
      m.addColorStop(0,'white');m.addColorStop(.73,'white');m.addColorStop(1,'transparent')
      c.fillStyle=m;c.fillRect(0,0,360,410)
      c.fillStyle='rgba(0,0,0,'+clamp((d-.61)/.34)+')';c.fillRect(0,0,360,410)
    }else{
      c.globalCompositeOperation='source-atop';c.lineJoin='round'
      for(const cell of this.cells){
        if(cell.gone||d<cell.crack)continue
        const alpha=clamp((d-cell.crack)*12)
        pathFor(c,cell)
        c.strokeStyle='rgba(255,249,220,'+(.78*alpha)+')';c.lineWidth=1.4+alpha*1.9;c.stroke()
        c.strokeStyle='rgba(42,23,10,'+(.88*alpha)+')';c.lineWidth=.35+alpha*1.64;c.stroke()
      }
    }
    c.restore()
  }
}


