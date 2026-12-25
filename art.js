const main = document.querySelector('main')
const garland=document.querySelector('#lights')
const sky = document.querySelector('#sky')
const snow = document.querySelector('#snow')
const box = document.querySelector('#box')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
function rect(c,x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
function star(c,x,y,r,color){
  rect(c,x-r,y,2*r+1,1,color)
  rect(c,x,y-r,1,2*r+1,color)
  if(r>2) rect(c,x-1,y-1,3,3,color)
}
let flakes=[],lastSnowTime
function landscape(){
  let seed=138
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const h=300,w=Math.round(main.clientWidth/main.clientHeight*h)
  garland.width=sky.width=snow.width=w
  garland.height=sky.height=snow.height=h
  const bulbs=garland.getContext("2d")
  const c=sky.getContext('2d')
  const grad=c.createLinearGradient(0,0,0,226)
  ;['#090d30','#20185a','#513288','#b261ab','#ff9d98'].forEach((v,i)=>grad.addColorStop(i/4,v))
  rect(c,0,0,w,h,grad)
  for(let i=0;i<w*.78;i++){
    const x=rand()*w,y=rand()*190
    if(Math.abs(x-w/2)<94 && y>32 && y<95)continue
    star(c,x,y,rand()<.09?2:0,rand()<.4?'#ffe9b0':'#a398de')
  }
  // Crescent moon
  if(w>310)for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++)
    if(x*x+y*y<171 && (x-6)**2+(y+4)**2>146) rect(c,w*.8+x,58+y,1,1,'#fff1b7')
  function tree(x,y,size,shade,ice,lights){
    rect(c,x-2,y-size,5,size,shade)
    for(let i=0;i<size;i+=2){
      const tier=i/(size*.22)
      const width=Math.round((i*.19+2)*(.72+tier%1*.55)+rand()*2)
      const top=y-size+i
      rect(c,x-width,top,width*2,3,shade)
      if(tier%1<.38 || i<5)rect(c,x-width,top,width*2,2,ice)
      if(lights && rand()<.36){
        const left=x+(rand()*2-1)*width
        const color=['#ff5272','#ffd65a','#47ffde'][Math.floor(rand()*3)]
        rect(bulbs,left-2,top-2,6,6,color+'30')
        rect(bulbs,left,top,2,2,color)
      }
    }
  }
  for(let layer=0;layer<3;layer++){
    const shade=['#714081','#402965','#241d54'][layer]
    for(let x=0;x<w;x+=4){
      const y=188+layer*13+9*Math.sin(x/47+layer*2)
      rect(c,x,y,4,110,shade)
      tree(x,y,10+rand()*28,shade,shade,false)
    }
  }
  for(let x=0;x<w;x+=2){
    const y=206-11*Math.sin((x-w/2)/47)**2
    rect(c,x,y,2,110,'#f6d5ff')
    rect(c,x,y+3,2,110,'#aba4eb')
    rect(c,x,211+5*Math.sin(x/31),2,90,'#6374c3')
    rect(c,x,222+6*Math.sin(x/55),2,90,'#343c86')
    rect(c,x,236+5*Math.sin(x/59),2,90,'#191e51')
    rect(c,x,252+7*Math.sin(x/60),2,90,'#101438')
  }
  for(const side of [-1,1]){
    for(let i=0;i<Math.floor(w/62);i++){
      const d=66+26*i
      tree(w/2+side*d,211+rand()*10,40+rand()*36+d*.22,'#1c2053','#918ddd',false)
    }
    for(let d=w/2-6;d>47;d-=47)
      tree(w/2+side*d,238+rand()*16,Math.min(190,d*.83+rand()*32),'#101438','#535eb1',true)
  }
  const glow=c.createRadialGradient(w/2,152,5,w/2,152,79)
  glow.addColorStop(0,'#ffb946bb')
  glow.addColorStop(1,'#ff9b4500')
  rect(c,0,0,w,h,glow)
  lastSnowTime=undefined
  flakes=Array.from({length:Math.round(w*.45)},()=>[rand()*w,rand()*h,rand()*12+5,rand()<.18?2:1])
}
new ResizeObserver(landscape).observe(main)
function snowfall(time){
  if(time===lastSnowTime)return
  lastSnowTime=time
  const c=snow.getContext('2d')
  c.clearRect(0,0,snow.width,300)
  c.fillStyle='#fffaffaa'
  for(const [x,y,v,s] of flakes)
    c.fillRect(Math.round(x+6*Math.sin(time+y)),Math.round((y+time*v)%300),s,s)
}
const ink='#320e35',red='#ff3548',gold='#ffbb21',honey='#df6a13',lemon='#fff28b'
function gift(c,lid){
  const block=(...args)=>rect(c,...args)
  if(!lid){
    block(-36,-9,72,48,ink)
    block(-33,-7,66,43,'#a90c39')
    block(-33,-6,60,39,red)
    block(-30,-4,3,33,'#ff8380')
    block(-33,-9,66,11,'#cc1037')
    for(const x of [-21,18])for(const y of [8,24])star(c,x,y,2,'#ff9590')
    block(-10,-8,20,44,'#a61c29')
    block(-8,-8,16,44,honey)
    block(-8,2,13,31,gold)
    block(-8,2,3,31,lemon)
    return
  }
  block(-40,-20,80,19,ink)
  block(-37,-17,74,13,'#c91740')
  block(-37,-17,68,10,red)
  block(-37,-17,68,3,'#ff9792')
  block(-10,-17,20,13,honey)
  block(-10,-17,16,11,gold)
  block(-10,-17,4,11,lemon)
  for(const direction of [-1,1]){
    c.save()
    c.scale(direction,1)
    // Stepped ribbon loops
    for(const [x,y,w,h,color] of [
      [4,-32,29,12,ink],[10,-38,20,16,ink],[15,-41,11,6,ink],
      [7,-30,23,10,honey],[12,-35,15,12,gold],[16,-38,9,7,gold],
      [16,-38,8,3,lemon],[12,-35,5,4,lemon],[9,-31,5,4,lemon],
      [17,-30,9,7,'#ad3923'],[14,-27,9,4,'#792035'],[10,-23,18,3,gold]
    ])block(x,y,w,h,color)
    c.restore()
  }
  block(-9,-32,18,14,ink)
  block(-6,-29,12,10,honey)
  block(-6,-29,10,7,gold)
  block(-6,-29,6,3,lemon)
}
// Render each arrangement once, including the small copies in the fractal.
function wrapping(points){
  const layer=document.createElement('canvas')
  layer.width=layer.height=box.width
  const c=layer.getContext('2d')
  for(const [x,y,size] of points){
    c.setTransform(size*4,0,0,size*4,Math.round((52+x)*4),Math.round((52+y)*4))
    gift(c,false)
    gift(c,true)
  }
  return layer
}
let current=wrapping(layout(0)),previous=current
let lastWrapping,lastOffset
const radii=new Uint8Array(8)
function drawBox(time,opening,miss){
  const t=still?0:time
  const offset=Math.round(2*Math.sin(t*2))
  // During idle animation only the rounded pixel offset and star sizes change.
  const resting=opening===1 && miss===1
  let changed=!resting || current!==lastWrapping || offset!==lastOffset
  for(let i=0;i<radii.length;i++){
    const radius=Math.round(2+Math.sin(t*4+i))
    if(radius!==radii[i])changed=true
    radii[i]=radius
  }
  if(!changed)return
  lastWrapping=resting?current:null
  lastOffset=offset
  const c=box.getContext('2d')
  c.setTransform(4,0,0,4,0,0)
  c.clearRect(0,0,104,104)
  c.imageSmoothingEnabled=false
  rect(c,20,97,64,3,'#47308785')
  rect(c,28,95,48,6,'#47308785')
  for(let i=0;i<radii.length;i++){
    const angle=i*Math.PI/4+.37
    star(c,52+47*Math.cos(angle),52+46*Math.sin(angle),radii[i],i%2?lemon:'white')
  }
  c.save()
  c.translate(52+Math.round(4*Math.sin(miss*19)*(1-miss)),52+offset)
  if(opening<1){
    c.save()
    c.globalAlpha=1-opening
    for(const direction of [-1,1]){
      c.save()
      c.translate(0,direction*opening*56)
      c.rotate(direction*opening*.6)
      const y=direction<0?0:51
      const h=direction<0?51:53
      c.drawImage(previous,0,y*4,416,h*4,-52,y-52,104,h)
      c.restore()
    }
    c.restore()
    for(let i=0;i<20;i++){
      const radius=opening*54
      rect(c,radius*Math.cos(i*5),radius*Math.sin(i*5),2,3,[gold,red,lemon][i%3])
    }
    const scale=1-(1-opening)**3
    c.scale(scale,scale)
  }
  c.drawImage(current,-52,-52,104,104)
  c.restore()
}

function mandelbrot(canvas){
  const c=canvas.getContext('2d')
  const palette=['#130f36','#49277e','#a33d82','#ff5660','#ffbe38','#fff4ba']
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    const real=(x-canvas.width/2)/54-.6,imag=(y-canvas.height/2)/54
    let a=0,b=0,i=0
    while(a*a+b*b<=4 && i<64){
      const next=a*a-b*b+real
      b=2*a*b+imag
      a=next
      i++
    }
    rect(c,x,y,1,1,i===64?'#090828':palette[i%6])
  }
}

for(const parcel of document.querySelectorAll('.experiment canvas,.hallway canvas')){
  const c=parcel.getContext('2d')
  c.translate(52,52)
  gift(c,false)
  gift(c,true)
}
