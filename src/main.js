const key='crunchy-bag-v1'
const saved={id:0,done:[],vibration:true}
try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data){
    if(Number.isInteger(data.id)&&items[data.id])saved.id=data.id
    if(Array.isArray(data.done))saved.done=[...new Set(data.done.filter(i=>Number.isInteger(i)&&items[i]))]
    saved.vibration=data.vibration!==false
  }
}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function resize(){
  const safe=$('safe'),scale=Math.min(safe.clientWidth/390,safe.clientHeight/(safe.clientWidth>580?740:680),1.55)
  $('game').style.setProperty('--fit',scale)
  $('game').style.setProperty('--height',clamp(safe.clientHeight/scale,680,864)+'px')
}
resize()
new ResizeObserver(resize).observe($('safe'))
const images=new Map()
function foodImage(id){
  if(!images.has(id)){
    const img=new Image()
    img.src=art[pad(id+1)]
    images.set(id,img)
  }
  return images.get(id)
}
let hintIndex=0,timer,loading=0
function hint(){
  if(!scene)return
  const touch=matchMedia('(pointer:coarse)').matches
  const list=touch?['按住拖动，或用双指捏','试试双指向中间挤','双指合拢，再慢慢拉开','沿裂缝挤，把流心推开']:
    ['按住鼠标拖动，捏一捏','滚动滚轮，挤压或拉伸','按住 Shift 拖动，模拟双指','按住右键拖动，试试拉开']
  if(scene.item.sticky)list[3]=touch?'双指慢慢拉出'+(scene.item.id===14?'糖丝':'细丝'):'向上滚动滚轮，拉出细丝'
  if(scene.item.id===17)list[0]='三颗栗子，试试逐个捏开'
  if(scene.bodies.every(b=>b.damage>=.9))list[0]='按住拖动，把流心慢慢抹开'
  $('hint').textContent=list[hintIndex++%list.length]
}
async function select(id,initial=false){
  const token=++loading
  release();scene=null
  const item=items[id],img=foodImage(id)
  await img.decode()
  if(token!==loading)return
  saved.id=id;persist()
  $('atlas').hidden=true;$('play').hidden=false
  $('foodName').textContent=item.name
  $('number').textContent=pad(id+1)
  $('desc').textContent=item.desc
  scene=new Scene(item,img)
  scene.draw([])
  hintIndex=0;hint()
  clearInterval(timer);timer=setInterval(hint,4000)
  if(!initial&&!reduced)bag.animate([{opacity:.12,transform:'translateX(26px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'})
  foodImage((id+1)%24)
}
const tabs=cats.map((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>catalog(i)
  document.querySelector('nav').append(b);return b
})
function catalog(cat){
  tabs.forEach((tab,k)=>tab.setAttribute('aria-pressed',String(k===cat)))
  $('cards').replaceChildren()
  for(const item of items.filter(it=>it.cat===cat)){
    const b=document.createElement('button'),done=saved.done.includes(item.id)
    b.className='card'
    b.setAttribute('aria-label',item.name+(done?'，已捏过':''))
    const img=foodImage(item.id).cloneNode()
    img.alt='';img.draggable=false
    b.append(img,document.createTextNode(item.name))
    b.insertAdjacentHTML('beforeend','<small>'+pad(item.id+1)+'</small>'+(done?'<svg><use href="#tick"/></svg>':''))
    b.onclick=()=>select(item.id)
    $('cards').append(b)
  }
}
$('open').onclick=()=>{
  if(!scene)return
  release();clearInterval(timer)
  $('play').hidden=true;$('atlas').hidden=false
  $('total').textContent=saved.done.length+' / 24'
  catalog(scene.item.cat)
}
$('back').onclick=()=>{
  $('atlas').hidden=true;$('play').hidden=false
  timer=setInterval(hint,4000);invalidate()
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('atlas').hidden)$('back').click()
})
$('again').onclick=()=>select(saved.id)
$('next').onclick=()=>select((saved.id+1)%24)
function showVibe(){
  $('vibe').setAttribute('aria-pressed',String(saved.vibration))
  $('vibe').title=saved.vibration?'关闭震动':'开启震动'
}
$('vibe').onclick=()=>{
  saved.vibration=!saved.vibration;persist();showVibe()
  buzz(15)
}
showVibe()
$('film').src=art.film
select(saved.id,true)


