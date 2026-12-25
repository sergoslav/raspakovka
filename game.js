const zone=document.querySelector('#zone')
const mirror=document.querySelector('#mirror')
const hint=document.querySelector('#hint')
const needle=document.querySelector('#needle')
const statusText=document.querySelector('#status')
const depthText=document.querySelector('#depth')
const progressText=document.querySelector('#progress')
let instruction='Попади в жёлтую зону кликом или пробелом'
let sceneTime=0
const messages=[
  'Что внутри подарка?', 'Ещё один подарок!', 'Кажется, я его уже видел.',
  'Третий раз — уже цикл?', 'Подарок не найден. 404.', 'До дна осталось ∞ слоёв.',
  'Дед Мороз забыл break.', 'Стек полон. Мешок пуст.', 'А если ещё раз?'
]
let depth=0,center=.5,width=.32,phase=0,position=0
let opening=1,miss=1,last=performance.now()
let score=0,lettersSeen=false
function updateScore(next){
  const before=score
  score=Math.max(0,next)
  const {chars,active}=counter(score)
  progressText.title=`1 − 2^(-${score})`
  progressText.setAttribute('aria-label','Распаковано: '+percentage(score))
  const previous=before>=40 && score>=40 && !still
    ? counter(before).chars.map(char=>char.id) : []
  progressText.replaceChildren(...chars.map(({text,number,id},i)=>{
    const node=document.createElement(number?'b':'span')
    node.textContent=text
    if(text===':')node.className='colon'
    if(i===active)node.classList.add('moving')
    if(previous.length && previous[i]!==id){
      const offset=previous.indexOf(id)-i
      node.animate([{transform:`translate(${offset}em,0)`},
        {transform:`translate(${offset/2}em,${offset<0?-.45:.45}em)`},
        {transform:'translate(0,0)'}],{duration:240,easing:'ease-in-out'})
    }
    return node
  }))
}
updateScore(0)

function target(){
  mirror.hidden=!prime(depth)
  mirror.style.left=(1-center-width/2)*100+'%'
  mirror.style.width=width*100+'%'
  zone.style.left=(center-width/2)*100+'%'
  zone.style.width=width*100+'%'
}
target()
function unpack(){
  if(panel.open || opening<1 || miss<1)return
  statusText.classList.remove('intro')
  const nearest=!mirror.hidden && position>.5 ? 1-center : center
  if(Math.abs(position-nearest)>width/2){
    sounds.miss()
    if(++misses===10)award("Технический долг")
    if(score>0){
      updateScore(score-1)
      progressText.classList.add("penalty")
    }
    miss=0
    statusText.textContent=position<nearest?'Левее цели. Ещё раз!':'Правее цели. Ещё раз!'
    return
  }
  sounds.hit()
  opening=0
  depth++
  misses=0
  if(depth===1)award('Начало конца')
  if(depth===3)award('Не сдавайся! Ещё разочек!')
  if(depth===10)award('Математик')
  depthText.textContent=String(depth).padStart(2,'0')
  updateScore(score+1)
  if(score===41 && !lettersSeen){
    lettersSeen=true
    award('Буквы поползли!')
  }
  const points=layout(depth)
  previous=current
  current=wrapping(points)
  const bonus=prime(depth)
  instruction=bonus?'Число простое — подойдут обе зоны':'Попади в жёлтую зону кликом или пробелом'
  hint.textContent=instruction
  statusText.textContent=caption(depth,points.length,score) ?? messages[1+(depth-1)%(messages.length-1)]
  const offset=(depth*.61803398875)%1
  // Mirror the target on prime levels, keeping both zones distinct.
  center=bonus ? .18+offset*.14 : .2+offset*.6
  width=Math.max(.16,.32-depth*.02)
  needle.style.visibility="hidden"
}
document.querySelector('section button').addEventListener('click',unpack)
main.addEventListener('click',event=>{
  if(!event.target.closest('button,.shareNote'))unpack()
})
document.addEventListener('keydown',event=>{
  if(event.target.matches('#sound,.share,textarea,.other'))return
  if(event.code==='Space'){
    event.preventDefault()
    if(event.repeat)return
    if(panel.open)action.click()
    else unpack()
  }
})
function frame(now){
  const delta=Math.max(0,(now-last)/1000)
  const dt=Math.min(.05,delta)
  last=now
  if(document.hidden){requestAnimationFrame(frame);return}
  const speed=quiet(delta)
  garland.style.opacity=won?0:speed
  if(won)return
  sceneTime+=dt*speed
  if(opening<1){
    opening=Math.min(1,opening+dt/(still ? .18 : .65))
    if(opening===1){
      target()
      needle.style.visibility="visible"
      if(scenes[depth])showCard(scenes[depth])
    }
  }
  else if(!panel.open)phase=(phase+dt*speed*Math.min(.94,.54+depth*.045))%2
  if(miss<1){
    miss=Math.min(1,miss+dt*3)
    if(miss===1)progressText.classList.remove("penalty")
  }
  position=1-Math.abs(1-phase)
  needle.style.transform='translateX('+position*100+'%)'
  snowfall(still?0:sceneTime)
  drawBox(sceneTime,still?1:opening,still?1:miss)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
