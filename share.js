async function shareGame(button){
  const note=button.closest('main,dialog').querySelector('.shareNote')
  note.replaceChildren()
  const text=won
    ? 'Я выиграл в «Распаковку» и получил 0 подарков. А ты сможешь?'
    : 'Распаковка. Глубина — '+depth+'. Подарков — 0. Спорим, ты тоже ничего не получишь?'
  const data={title:'Распаковка',text,url:'https://sergoslav.github.io/raspakovka/'}
  if(navigator.share){
    try{
      await navigator.share(data)
      return
    }catch(error){
      if(error.name==='AbortError')return
    }
  }
  try{
    await navigator.clipboard.writeText(data.url)
    note.textContent='Ссылка скопирована!'
    setTimeout(()=>{if(!note.children.length)note.replaceChildren()},3500)
  }catch{
    note.textContent='Скопируй ссылку на игру'
    const field=document.createElement('textarea')
    field.readOnly=true
    field.value=data.url
    note.append(field)
    field.focus()
    field.select()
    field.onblur=()=>note.replaceChildren()
  }
}
document.querySelectorAll('.share').forEach(button=>{
  button.addEventListener('click',()=>{
    button.blur()
    shareGame(button)
  })
})
