const sounds=(()=>{
  const button=document.querySelector('#sound')
  const giftSound=new Audio('gift.mp3')
  giftSound.volume=.72
  const key='recursion.muted'
  let context,output,muted=false
  try{muted=localStorage.getItem(key)==='1'}catch{/* Storage may be disabled. */}
  button.setAttribute('aria-pressed',String(!muted))

  function unlockAudio(){
    if(muted || !window.AudioContext)return
    if(!context){
      try{context=new AudioContext()}catch(error){console.warn(error);return}
      output=context.createGain()
      output.connect(context.destination)
    }
    if(context.state!=='running')context.resume().catch(console.warn)
  }

  function tone(from,to,duration,volume,delay=0){
    unlockAudio()
    if(muted || !context)return
    const start=context.currentTime+delay
    const oscillator=context.createOscillator()
    const envelope=context.createGain()
    oscillator.type='triangle'
    oscillator.frequency.setValueAtTime(from,start)
    oscillator.frequency.exponentialRampToValueAtTime(to,start+duration)
    envelope.gain.setValueAtTime(0,start)
    envelope.gain.linearRampToValueAtTime(volume,start+.005)
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration)
    oscillator.connect(envelope).connect(output)
    oscillator.start(start)
    oscillator.stop(start+duration)
  }

  button.addEventListener('click',event=>{
    muted=!muted
    button.setAttribute('aria-pressed',String(!muted))
    try{localStorage.setItem(key,muted?'1':'0')}catch{/* Keep the session setting. */}
    if(output)output.gain.value=muted?0:1
    if(muted)giftSound.pause()
    else tone(660,880,.13,.08)
    if(event.detail)button.blur()
  })

  return {
    hit(){
      if(muted)return
      giftSound.currentTime=0
      giftSound.play().catch(error=>{
        if(error.name!=='AbortError')console.warn(error)
      })
      unlockAudio()
    },
    miss(){tone(270,105,.21,.13)},
    card(){
      tone(880,880,.32,.085)
      tone(1320,1320,.38,.055,.075)
    }
  }
})()
