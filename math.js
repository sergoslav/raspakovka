// Each point is [x, y, scale] in the gift canvas, relative to its centre.
function triangle(count,x=0,y=0,size=1){
  if(count===1)return [[x,y,size]]
  const d=23*size
  return [[0,-d],[-d,d],[d,d]].flatMap(([dx,dy])=>
    triangle(count/3,x+dx,y+dy,size/2))
}

function layout(n){
  if(n<2)return [[0,0,1]]
  if(n===2)return [[-23,0,.5],[23,0,.5]]
  let power=n
  while(power%3===0)power/=3
  if(power===1 && n<=81)return triangle(n)
  const side=Math.sqrt(n)
  if(Number.isInteger(side) && n<=100){
    return Array.from({length:n},(_,i)=>[
      ((i%side+.5)/side-.5)*90,
      ((Math.floor(i/side)+.5)/side-.5)*90,
      1/side
    ])
  }
  let a=1,b=2
  while(b<n)[a,b]=[b,a+b]
  if(b===n && n<=89){
    const goldenAngle=Math.PI*(3-Math.sqrt(5))
    return Array.from({length:n},(_,i)=>{
      const r=(46-32/Math.sqrt(n))*Math.sqrt((i+.5)/n)
      return [r*Math.cos(i*goldenAngle),r*Math.sin(i*goldenAngle),.56/Math.sqrt(n)]
    })
  }
  return [[0,0,1]]
}

function prime(n){
  for(let i=2;i*i<=n;i++)if(n%i===0)return false
  return n>=2
}

function caption(n,count,score){
  if(n===42)return 'Ответ — 42. Подарков — 0.'
  if(n===404)return '404. Подарок не найден.'
  if(n===2)return 'Удвоили пустоту!'
  if(count===3 || count===9 || count===27 || count===81)return 'Ёлка Серпинского!'
  if(count>1 && Number.isInteger(Math.sqrt(n)))return Math.sqrt(n)+' × '+Math.sqrt(n)+'. А внутри всё тот же 0.'
  if(count>1)return 'Фибоначчи тоже в деле!'
  if(prime(n))return 'Простое число. Две цели!'
  if(n===6 || n===28 || n===496)return 'Совершенное число!'
  if(score===10)return 'Зенон открыл 99%...'
  if(score===54)return 'JavaScript уже видит 100%!'
  if(n===1000)return 'Килоподарок пустоты!'
  return null
}

function percentage(n){
  if(n>=40)return '99,9999999999…%'
  const value=100*(1-2**(-n))
  return value.toFixed(10).replace(/\.?0+$/,'').replace('.',',')+'%'
}

function counter(n){
  const label='Распаковано:'
  const chars=Array.from(label+percentage(n),(text,id)=>({text,id,number:id>=label.length}))
  if(n<=40)return {chars,active:-1}

  // Each completed traversal rotates the row by one. The next leading
  // character advances one slot per point, including on a reverse step.
  const length=chars.length
  const steps=n-41
  const turns=Math.floor(steps/(length-1))%length
  const active=steps%(length-1)+1
  const row=chars.slice(turns).concat(chars.slice(0,turns))
  const first=row.shift()
  row.splice(active,0,first)
  return {chars:row,active}
}
