// Tiny original Foley synthesizer. All grains are local, generated at first touch.
class Foley {
  constructor(){this.bank={};this.last=0;this.next=0}
  unlock(){
    try{
      if(!this.ac){
        const A=window.AudioContext||window.webkitAudioContext
        if(!A)return
        const a=this.ac=new A()
        const bus=this.bus=a.createDynamicsCompressor()
        bus.threshold.value=-11;bus.ratio.value=5;bus.attack.value=.002
        bus.connect(a.destination)
        for(let j=0;j<7;j++)this.create('snap'+j,.085,rand(990,2700),4,118)
        this.create('rustle',.29,5800,26,21)
        this.create('wet',.22,470,9,34)
        this.create('rub',.18,215,6,27)
        this.create('pop',.09,720,1,47)
      }
      if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})
    }catch{}
  }
  create(key,len,hz,count,decay){
    const rate=24000,b=this.ac.createBuffer(1,Math.ceil(rate*len),rate),p=b.getChannelData(0)
    const crisp=key.startsWith('snap'),dry=crisp||key==='rustle'
    for(let j=0;j<count;j++){
      const start=j?Math.floor(rand(0,len*rate*.71)):0
      const f=hz*rand(.48,1.55),amp=j?rand(.17,.62):.89
      let phase=0,last=0,slow=0
      for(let k=start;k<p.length;k++){
        const t=(k-start)/rate,life=Math.exp(-t*decay)
        const noise=rand(-1,1)
        slow+=.16*(noise-slow)
        phase+=6.283*f/rate*(dry?1:.5+1.6*Math.exp(-68*t)+.13*Math.sin(74*t))
        const v=dry?.68*(noise-last)+.55*Math.sin(phase)+.32*Math.sin(phase*2.48):
          .6*Math.sin(phase)+.15*Math.sin(phase*1.97)+.76*slow
        p[k]+=amp*life*v*clamp(t*(dry?8400:580))
        last=noise
      }
    }
    this.bank[key]=b
  }
  play(key,volume,rate=1,delay=0){
    if(!this.ac||!this.bank[key])return
    const s=this.ac.createBufferSource(), gain=this.ac.createGain()
    s.buffer=this.bank[key];s.playbackRate.value=rate*rand(.91,1.09)
    gain.gain.value=volume;s.connect(gain).connect(this.bus)
    s.start(this.ac.currentTime+delay)
  }
  rub(item,strength,pull){
    const t=performance.now()
    if(t<this.last+64)return
    this.last=t
    this.play('rub',.034+.066*strength,(pull?1.24:.76)+strength*.21)
    if(item.sticky&&pull)this.play('wet',.038,.78+strength*.44)
  }
  crack(item,major,strength){
    const t=performance.now(),b=item.brittle
    if(t<this.next&&!major)return
    this.next=t+31
    const volume=(major?.33:.105+strength*.062)*b
    const pitch=(.64+b*.54)*(1+item.id%5*.053)
    if(b>.18){
      this.play('snap'+Math.floor(rand(0,7)),volume,pitch)
      if(major){
        this.play('snap'+Math.floor(rand(0,7)),volume*.68,pitch*.79,.024)
        this.play('rustle',.083*b,pitch*.71,.009)
      }
    }
    if(major||b<.35)this.play('wet',major?.16:.059,item.juicy?1.49:.82)
    if(item.juicy&&major)this.play('wet',.11,1.98,.052)
    if(major||b>.46)buzz(major?36:12)
  }
}
const sound=new Foley()
function buzz(ms){
  if(saved.vibration&&navigator.vibrate)try{navigator.vibrate(ms)}catch{}
}

