// Voronoi fracture geometry in unit texture coordinates. Neighbouring cells
// share vertices so the intact shell can bend without opening any seams.
function fracture(count){
  const seeds=[],nodes=[],cells=[],keys=new Map()
  function vertex(x,y){
    const id=Math.round(x*1e5)+','+Math.round(y*1e5)
    if(!keys.has(id)){
      const v={x,y,u:0,v:0,px:0,py:0,dx:0,dy:0,vx:0,vy:0}
      keys.set(id,v);nodes.push(v)
    }
    return keys.get(id)
  }
  for(let y=0;y<count;y++)for(let x=0;x<count;x++)
    seeds.push(vertex((x+rand(.1,.9))/count,(y+rand(.1,.9))/count))
  for(const o of seeds){
    let poly=[[0,0],[1,0],[1,1],[0,1]]
    for(const k of seeds){
      if(o===k)continue
      const a=k.x-o.x,b=k.y-o.y
      if(a*a+b*b>12/(count*count))continue
      const mid=((o.x+k.x)*a+(o.y+k.y)*b)/2
      const side=p=>p[0]*a+p[1]*b-mid
      const cut=[]
      let p=poly.at(-1),dp=side(p)
      for(const q of poly){
        const dq=side(q)
        if((dp<=0)!==(dq<=0)){
          const t=dp/(dp-dq)
          cut.push([mix(p[0],q[0],t),mix(p[1],q[1],t)])
        }
        if(dq<=0)cut.push(q)
        p=q;dp=dq
      }
      poly=cut
    }
    const edges=poly.map(p=>vertex(...p))
    cells.push({o,edges,delay:Math.random(),gone:false})
  }
  return {nodes,cells}
}
// Map a fan triangle from the original texture to the bent surface.
function triangle(c,texture,p,q,r){
  const a=q.x-p.x,b=q.y-p.y,d=r.x-p.x,e=r.y-p.y
  const det=a*e-b*d
  if(Math.abs(det)<1e-7)return
  const ux=q.u-p.u,uy=q.v-p.v,vx=r.u-p.u,vy=r.v-p.v
  const A=(ux*e-vx*b)/det,B=(uy*e-vy*b)/det,C=(vx*a-ux*d)/det,D=(vy*a-uy*d)/det
  const cx=(p.u+q.u+r.u)/3,cy=(p.v+q.v+r.v)/3
  c.save();c.beginPath()
  // Extend the clip a fraction of a pixel to cancel antialiasing on shared edges.
  for(const n of [p,q,r]){
    const dx=n.u-cx,dy=n.v-cy,f=1+1/Math.max(1,norm(dx,dy))
    c.lineTo(cx+dx*f,cy+dy*f)
  }
  c.closePath();c.clip()
  c.transform(A,B,C,D,p.u-A*p.x-C*p.y,p.v-B*p.x-D*p.y)
  const x=Math.max(0,Math.min(p.x,q.x,r.x)-.015),y=Math.max(0,Math.min(p.y,q.y,r.y)-.015)
  const w=Math.min(1,Math.max(p.x,q.x,r.x)+.015)-x,h=Math.min(1,Math.max(p.y,q.y,r.y)+.015)-y
  const m=texture.naturalWidth
  c.drawImage(texture,x*m,y*m,w*m,h*m,x,y,w,h)
  c.restore()
}
function pathFor(c,cell){
  c.beginPath()
  for(const p of cell.edges)c.lineTo(p.u,p.v)
  c.closePath()
}
class Debris {
  constructor(item){this.item=item;this.bits=[]}
  piece(body,cell){
    const o=cell.o,scale=body.size
    const r=1+Math.ceil(Math.max(...cell.edges.map(v=>norm(o.x-v.x,o.y-v.y)))*scale)
    const tex=surface(4*r)
    tex.scale(2,2);tex.translate(r,r)
    tex.beginPath()
    for(const p of cell.edges)tex.lineTo((p.x-o.x)*scale,(p.y-o.y)*scale)
    tex.closePath();tex.clip()
    tex.drawImage(body.img,-o.x*scale,-o.y*scale,scale,scale)
    tex.globalCompositeOperation='source-atop'
    tex.strokeStyle='#46210899';tex.lineWidth=2.7;tex.stroke()
    tex.translate(0,1);tex.strokeStyle='#fff7d9e0';tex.lineWidth=1.4;tex.stroke()
    const dir=Math.atan2(o.v-body.hit.y,o.u-body.hit.x)+rand(-.65,.65)
    const x=o.u,y=o.v
    this.bits.push({img:tex.canvas,r,x,y,vx:Math.cos(dir)*rand(39,190),vy:Math.sin(dir)*85-65,
      angle:0,spin:rand(-7,7),scale:1,end:rand(.4,.81),squash:rand(.58,.92),floor:clamp(y+rand(27,121),165,342)})
  }
  scatter(x,y,amount,juice){
    const item=this.item
    for(let i=0;i<amount&&this.bits.length<145;i++){
      const r=rand(2.5,juice?7:9),c=surface(Math.ceil(r*4))
      c.scale(2,2);c.translate(r,r)
      if(juice){
        const grad=c.createRadialGradient(-r*.32,-r*.39,0,0,0,r)
        grad.addColorStop(0,'white');grad.addColorStop(.29,'#'+item.high);grad.addColorStop(1,'#'+item.low)
        c.fillStyle=grad;c.beginPath();c.arc(0,0,r,0,7);c.fill()
      }else{
        c.beginPath();c.moveTo(-r*.8,-r*.65);c.lineTo(r*.6,-r*.5);c.lineTo(r*.87,r*.25)
        c.lineTo(-r*.39,r*.73);c.closePath()
        c.fillStyle='#'+item.shell;c.fill()
        c.strokeStyle='#65432399';c.lineWidth=.65;c.stroke()
        c.strokeStyle='#fff8';c.beginPath();c.moveTo(-r*.8,-r*.65);c.lineTo(r*.6,-r*.5);c.stroke()
      }
      this.bits.push({img:c.canvas,r,x,y,vx:rand(-230,230),vy:rand(-242,10),spin:rand(-10,10),
        angle:rand(-3,3),scale:1,end:1,squash:1,floor:rand(138,347)})
    }
  }
  update(dt,hands){
    let moving=false
    for(const p of this.bits){
      for(const f of hands){
        const dx=p.x-f.x,dy=p.y-f.y,weight=Math.exp(-(dx*dx+dy*dy)/1200)
        if(weight<.013||Math.abs(f.vx)+Math.abs(f.vy)<6)continue
        p.vx+=weight*(f.vx*.36+dx*1.6-p.vx)*dt*10
        p.vy+=weight*(f.vy*.36+dy*1.6-p.vy)*dt*10
        p.spin+=weight*(dx*f.vy-dy*f.vx)*dt*.013
        p.floor=clamp(mix(p.floor,p.y+f.vy*dt*.54,weight*.38),72,345)
      }
      const e=p.r*p.end*.59
      const floor=clamp(p.floor,59+e,358-e)
      p.scale=mix(p.scale,p.end,1-Math.exp(-dt*6))
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt
      p.vx*=Math.exp(-dt*3);p.spin*=Math.exp(-dt*3)
      if(p.y>=floor){
        p.y=floor;p.vy=p.vy>40?-p.vy*.21:Math.min(p.vy,0)
        p.vx*=Math.exp(-dt*9);p.spin*=Math.exp(-dt*8)
      }else p.vy+=dt*510
      if(p.x<33+e||p.x>327-e){p.x=clamp(p.x,33+e,327-e);p.vx*=-.38}
      if(p.y<52+e){p.y=52+e;p.vy=Math.abs(p.vy)*.33}
      if(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.spin)>.9||p.scale-p.end>.005)moving=true
    }
    return moving
  }
  draw(c){
    for(const p of this.bits){
      c.save();c.translate(p.x,p.y);c.rotate(p.angle)
      const r=p.r*p.scale
      c.scale(1,mix(p.squash,1,clamp((p.scale-p.end)*2)))
      c.globalAlpha=.20;c.drawImage(p.img,-r+1,-r+2,r*2,r*2)
      c.globalAlpha=1;c.drawImage(p.img,-r,-r,r*2,r*2);c.restore()
    }
  }
}



