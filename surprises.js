const panel=document.querySelector('dialog')
const heading=panel.querySelector('strong')
const copy=panel.querySelector('.copy')
const action=panel.querySelector('button')
const toast=document.querySelector('#toast')
const scenes={
  12:['Квантовый склад','Один подарок на два ящика.\nКакой откроешь?','В левом','Склад закрыт на пересчёт.','quantum'],
  18:['AI-агент','✓ Изучил отсутствие подарка\n✓ Устранил отсутствие отсутствия\n✓ Все 0 тестов пройдены\n\n+0  −0    0 файлов','Принять изменения','Ничего не изменилось.','terminal'],
  23:['Отель Гильберта','Бесконечно много номеров. Все заняты.\nТы в № 1. Твой подарок в № 2.','Открыть № 2','Ты нашёл себя.','hotel'],
  30:['Зенон спешит','До подарка осталось полпути.\nТеперь четверть. Теперь восьмая.\nКажется, пешком быстрее.','Догнать','Зенон, отойди от ПК.','zeno'],
  37:['Индукция','В первой коробке пусто. Предположим, что в первых n коробках тоже пусто.\nОсталось проверить всего одну.','Проверить n + 1','Нужна ещё одна.'],
  50:['Теория времени','На Земле прошло {time} с.\nВ коробке — 13,8 млрд лет.\nДо Нового года внутри коробки\n00 ч 00 мин 01 с','Подождать секунду','Всё ещё одна секунда.','time'],
  64:['Мандельброт','Увеличили узор на упаковке.\nКажется, нашли ещё одну упаковку.','Заверните!','Масштаб не помог.','fractal'],
  100:['Поздравляем!','Вы успешно распаковали 100 подарков.\nПолучено подарков — 0.\nНо это ещё не конец!\nПродолжить?','Распаковать','Senior Nothing Engineer'],
  128:['Stack overflow','RangeError: Maximum call stack size exceeded\n  at unpack(gift)\n  at unpack(gift)\n  at unpack(gift)\n  … ещё 124 вызова','Отправить отчёт','Отчёт вложен в подарок.','terminal']
}
let won=false,elapsed=0,idle=0,toastUntil=0,misses=0
function award(text){
  toast.textContent='★ '+text
  toastUntil=elapsed+2.6
}
function showCard([title,body,label,,kind='']){
  panel.className=kind
  heading.textContent=title
  copy.textContent=body.replace('{time}',Math.floor(elapsed))
  action.textContent=label
  if(kind==='hotel')moveGuests(1,2)
  if(kind==='fractal')mandelbrot(panel.querySelector('canvas'))
  panel.showModal()
  if(!won)sounds.card()
}
const hallway=panel.querySelector('.hallway')
function moveGuests(you,parcel){
  hallway.style.setProperty('--you',you-1)
  hallway.style.setProperty('--parcel',parcel-1)
}
function visitRoom(){
  if(panel.classList.contains('bus')){
    finishCard()
  }else if(panel.classList.contains('arrival')){
    panel.classList.add('bus')
    moveGuests(4,6)
    heading.textContent='В № 4… ты!'
    copy.textContent='Приехал автобус с бесконечным числом гостей. Им отдали нечётные номера.\nТвой номер удвоился. У подарка тоже. Он теперь в № 6.'
    action.textContent='Заберу себя'
  }else{
    panel.classList.add('arrival')
    moveGuests(2,3)
    copy.textContent='Приехал ещё один гость! Всех сдвинули на один номер. Теперь ты в № 2, а подарок в № 3.\nПонял закономерность?'
    action.textContent='Сразу в № 4!'
  }
}
function measure(right){
  panel.className=right?'abduction':'cat'
  heading.textContent=right?'Первый контакт!':'Кот жив!'
  copy.textContent=right
    ? 'Ты открыл правый ящик и случайно включил межгалактическую доставку.\nПолучатель — Альфа Центавра.'
    : 'В левом ящике был кот Шрёдингера. Он забрал подарок и вернулся в коробку.\nТеперь у него всё есть.'
  action.textContent=right?'Где мой трек-номер?':'Ну хоть кот доволен'
  action.focus()
}
function waitOneSecond(){
  panel.className='waiting'
  heading.textContent='Секундочку…'
  copy.textContent='Синхронизируем вселенные'
  action.disabled=true
  setTimeout(()=>{
    action.disabled=false
    panel.classList.remove('waiting')
    finishCard()
  },1000)
}
function finishCard(){
  if(won){location.reload();return}
  panel.close()
  if(panel.className==='cat')statusText.textContent='Кот — 1. Ты — 0.'
  else if(panel.className==='abduction')statusText.textContent='Трек-номер UFO-404'
  else statusText.textContent=scenes[depth][3]
}
action.addEventListener('click',()=>{
  if(panel.className==='time')waitOneSecond()
  else if(panel.classList.contains('hotel'))visitRoom()
  else if(panel.className==='quantum')measure(false)
  else finishCard()
})
panel.querySelector('.other').addEventListener('click',()=>measure(true))
panel.addEventListener('cancel',event=>{
  event.preventDefault()
  if(panel.className==='time')waitOneSecond()
  else if(!won && panel.className!=='waiting')finishCard()
})
function activity(){
  if(!won)idle=0
}
for(const type of ['pointerdown','pointermove','keydown','click','wheel']){
  document.addEventListener(type,activity,{capture:true,passive:true})
}
document.addEventListener('visibilitychange',()=>{last=performance.now()})

function quiet(dt){
  elapsed+=dt
  idle+=dt
  const hideToast=elapsed>=toastUntil
  if(toast.hidden!==hideToast)toast.hidden=hideToast
  if(idle>=30){
    won=true
    if(panel.open)panel.close()
    panel.style.opacity=1
    main.classList.add('won')
    showCard(['Победа!','Вы наконец-то поняли правила игры.\nНичего не произошло.\n\n30 секунд покоя · 0 подарков\n★ Осознанность','Ничего не делать ещё раз','','victory'])
    return
  }
  const fade=Math.max(0,(idle-20)/10)
  box.style.opacity=1-fade
  panel.style.opacity=1-fade*.7
  sky.style.filter=fade?'brightness('+(1-fade*.55)+')':''
  const message=idle<8?instruction:
    idle<15?'В коробке что-то шуршит…':
    idle<20?'Кажется, подарок проснулся.':'Кто кого распаковывает?'
  if(hint.textContent!==message)hint.textContent=message
  return 1-fade
}
