// Each bit of filling retains its position after release. Rasterize a shared height
// field so blobs merge, with rounded edges, a colored meniscus and wet highlights.
class Filling {
  constructor(item){
    this.item=item;this.drops=[]
    this.dark=color(item.low);this.light=color(item.high)
    this.w=218;this.h=228
    this.ctx=surface(this.w,this.h)
    this.field=new Float32Array(this.w*this.h)
    this.grain=Float32Array.from(this.field,()=>rand(-.027,.027))
    this.gloss=Float32Array.from({length:1025},(_,i)=>140*(i/1024)**84+36*(i/1024)**13)
    this.pixels=this.ctx.createImageData(this.w,this.h)
    this.dirty=true
  }
  add(x,y,r,vx,vy,ratio=1){
    this.drops.push({x,y,r,rx:r*ratio,ry:r/ratio,vx,vy,anchorX:x,anchorY:y})
    this.dirty=true
  }
  flow(dt,fingers){
    let moving=false
    for(const p of this.drops){
      let vx=p.vx,vy=p.vy
      for(const f of fingers){
        const dx=p.x-f.x,dy=p.y-f.y,d=dx*dx+dy*dy
        const force=Math.exp(-d/4200)
        if(force<.012)continue
        const influence=force*(1-Math.exp(-dt*15))
        vx+=(f.vx*.55-vx)*influence
        vy+=(f.vy*.55-vy)*influence
        if((Math.abs(f.vx)+Math.abs(f.vy))>15){
          vx+=dx*influence*.53;vy+=dy*influence*.53
        }
      }
      const margin=p.r*.68
      p.x=clamp(p.x+vx*dt,39+margin,321-margin)
      p.y=clamp(p.y+vy*dt,55+margin,355-margin)
      p.vx=vx*Math.exp(-dt*8);p.vy=vy*Math.exp(-dt*8)
      if(Math.abs(vx)+Math.abs(vy)>.7){
        moving=true
        const len=norm(p.x-p.anchorX,p.y-p.anchorY)
        if(len>117){
          p.anchorX=mix(p.anchorX,p.x,dt*.22)
          p.anchorY=mix(p.anchorY,p.y,dt*.22)
        }
      }
    }
    if(moving)this.dirty=true
    return moving
  }
  redraw(){
    const {w,h,field:z,pixels,light, dark}=this
    z.fill(0)
    const sx=w/300,sy=h/314
    for(const p of this.drops)for(let trail=0;trail<=1;trail++){
      const cx=((trail?p.anchorX:p.x)-30)*sx,cy=((trail?p.anchorY:p.y)-48)*sy
      const rx=p.rx*sx*(trail?1.26:1),ry=p.ry*sy*(trail?1.08:1)
      const xl=Math.max(0,Math.floor(cx-rx)),xr=Math.min(w,Math.ceil(cx+rx))
      for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(h,cy+ry);y++){
        const v=1-((y-cy)/ry)**2
        for(let x=xl;x<xr;x++){
          const t=v-((x-cx)/rx)**2
          if(t>0)z[x+y*w]+=t*t*(trail?.43:1)
        }
      }
    }
    const data=pixels.data
    for(let i=0;i<z.length;i++){
      const v=z[i],k=i*4
      if(v<.102){data[k+3]=0;continue}
      const factor=6.1/(.43+v)
      const nx=(z[i+1]-z[i-1])*factor||0,ny=(z[i+w]-z[i-w])*factor||0
      const len=1/Math.sqrt(1+nx*nx+ny*ny)
      const spec=clamp((.365*nx+.43*ny+.826)*len)
      const shine=this.gloss[spec*1024|0]+37*clamp(1-v*4)
      const shade=clamp(.41+(.22*nx+.28*ny)*len+.33*v/(v+.55)+.15*len+.062*Math.sin(v*2)+this.grain[i])
      for(let j=0;j<3;j++)data[k+j]=mix(dark[j],light[j],shade)+shine
      data[k+3]=clamp((v-.102)*14)*255
    }
    this.ctx.putImageData(pixels,0,0)
    this.dirty=false
  }
  draw(c){
    if(!this.drops.length)return
    if(this.dirty)this.redraw()
    c.drawImage(this.ctx.canvas,30,48,300,314)
  }
}
// A strand is pinned at both ends until it snaps, then retracts toward each end.
class Threads {
  constructor(){this.ends=null;this.span=0;this.broken=false;this.fade=0}
  update(dt,hands,pull,active){
    if(hands.length===2&&active){
      const [a,b]=hands,d=norm(a.x-b.x,a.y-b.y)
      if(pull<-3||d<59)this.broken=false
      if(!this.broken&&(pull>0||this.fade===1)&&d>28){
        this.ends=[{x:a.x,y:a.y},{x:b.x,y:b.y}]
        this.span=d;this.fade=1
        if(d>244){this.broken=true;sound.play('pop',.23)}
      }
    }else this.broken=false
    if(hands.length!==2||this.broken||pull<0)this.fade=Math.max(0,this.fade-dt*5)
    return this.fade>0&&this.fade<1
  }
  draw(c,item){
    if(!this.ends||!this.fade)return
    const [a,b]=this.ends,dx=b.x-a.x,dy=b.y-a.y
    const w=clamp(185/this.span, .6,3.5),t=this.fade
    c.save();c.lineCap='round'
    for(let i=-2;i<=2;i++){
      for(let j=0;j<2;j++){
        c.strokeStyle=j?'rgba(255,255,255,.65)':'#'+item.high
        c.lineWidth=(j?.85:3.1)*w*t*(1-.19*Math.abs(i))
        const point=u=>[a.x+dx*u+i*dy*.039,a.y+dy*u-i*dx*.039+(16+i*6)*4*u*(1-u)-j]
        c.beginPath()
        for(let side=0;side<2;side++){
          c.moveTo(...point(side))
          for(let k=1;k<=9;k++)c.lineTo(...point(side+(side?-1:1)*t*.5*k/9))
        }
        c.stroke()
      }
    }
    c.restore()
  }
}



