(() => {
  'use strict'
  const $=selector=>document.querySelector(selector)
  const main=$('main'), pad=$('#scene'), ctx=pad.getContext('2d'), help=$('dialog')
  const start=$('#start'),hud=$('#hud'), meter=$('progress'), sound=$('#sound')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const im={}, keys=new Set()
  let run=null, stage=0, bank=0, last=0, frame=0, target=null, held=null, audio=null, ready=false
  let width=0,height=0
  const playing=()=>run?.mode==='fly'
  function resize(){
    width=pad.clientWidth;height=pad.clientHeight
    const ratio=Math.min(2,window.devicePixelRatio||1,2460/Math.max(width,height))
    pad.width=Math.round(width*ratio);pad.height=Math.round(height*ratio)
    ctx.setTransform(pad.width/width,0,0,pad.height/height,0,0)
    paint(performance.now())
  }
  function prime(){
    if(!window.AudioContext||sound.getAttribute('aria-pressed')!=='true')return
    audio??=new AudioContext()
    if(audio.state==='suspended') audio.resume().catch(()=>{})
  }
  function paper(kind){
    if(!audio||sound.getAttribute('aria-pressed')!=='true')return
    const [length,pitch,end,gain]={
      launch:[.32,500,2400,.29],star:[.115,2700,5100,.41],
      balloon:[.28,840,130,.66],delivered:[.42,2290,440,.45],click:[.09,750,670,.39]
    }[kind]||[.24,900,240,.42]
    const data=audio.createBuffer(1,Math.ceil(length*audio.sampleRate),audio.sampleRate)
    const a=data.getChannelData(0)
    for(let i=0;i<a.length;i++) a[i]=Math.random()*2-1
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain()
    const t=audio.currentTime
    source.buffer=data;filter.type='bandpass';filter.Q.value=kind==='star'?6:1.2
    filter.frequency.setValueAtTime(pitch,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+length)
    level.gain.setValueAtTime(.0001,t)
    level.gain.exponentialRampToValueAtTime(gain,t+.007)
    level.gain.exponentialRampToValueAtTime(.0001,t+length)
    source.connect(filter).connect(level).connect(audio.destination)
    source.start()
  }
  function sync(){
    const {plan,hearts,stars,wind,t}=run
    const put=(q,txt)=>{if($(q).textContent!==txt)$(q).textContent=txt}
    put('#route',plan.name)
    put('#total',stars+' / '+plan.rows.length)
    put('#fare',stars>=plan.fee?'Paid':'Need '+(plan.fee-stars))
    put('#hearts','♥'.repeat(hearts)+'♡'.repeat(3-hearts))
    $('#hearts').setAttribute('aria-label',hearts+' hearts')
    put('#wind',wind===0?'Calm':wind<0?'Wind ↑':'Wind ↓')
    meter.value=100*t/plan.length
  }
  function clearInput(){keys.clear();target=null;held=null}
  function showFlight(yes){
    $('#landing').hidden=yes
    hud.hidden=$('#pause').hidden=!yes
    $('#help').hidden=yes
  }
  function begin(){
    if(!ready||playing()||help.open)return
    prime();paper('launch');clearInput()
    if(stage===0) bank=0
    run=Flight.create(stage)
    showFlight(true)
    main.dataset.state='fly'
    $('#voice').textContent='Flying to '+run.plan.name+'. Collect '+run.plan.fee+' stamps.'
    pad.focus({preventScroll:true})
    last=performance.now()
    sync();paint(last)
  }
  function title(){
    stage=bank=0;run=null
    showFlight(false);clearInput()
    main.dataset.state='home'
    $('#label').textContent='Fly route 1'
    $('#result').hidden=$('#home').hidden=true
    $('#tip').hidden=false
    paint(performance.now())
  }
  function finish(){
    const success=run.mode==='delivered'
    const done=success && stage===Flight.routes.length-1
    const name=run.plan.name
    if(success)bank+=run.stars
    const line=done?'All mail delivered!':success?'Delivered!':run.mode==='short'?'More stamps!':'Bumpy landing'
    const detail=done?bank+' of 24 stamps collected':success?
      run.stars+' of '+run.plan.rows.length+' stamps collected':run.mode==='short'?
      'Collect '+run.plan.fee+' stamps to deliver':'Dodge the striped balloons'
    main.dataset.state=done?'complete':run.mode
    $('#outcome').textContent=line
    $('#status').textContent=done?'3 routes complete':name
    $('#detail').textContent=detail
    $('#voice').textContent=name+'. '+line+' '+detail
    paper(success?'delivered':'bumped')
    if(success)stage=done?0:stage+1
    showFlight(false);clearInput()
    $('#home').hidden=$('#result').hidden=false
    $('#tip').hidden=true
    $('#label').textContent=done?'Fly again':success?'Fly route '+(stage+1):'Retry route'
    start.focus({preventScroll:true})
  }
  function paint(now){
    if(!ready)return
    if(playing()) Valley.flight(ctx,im,width,height,run,reduced.matches)
    else Valley.opening(ctx,im,width,height,reduced.matches?0:now/1000,!!run)
  }
  function animate(now){
    const elapsed=Math.max(0,(now-last)*.001)
    last=now
    if(!help.open){
      if(playing()){
        const key=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
        const before=run.log.length
        Flight.step(run,elapsed,{key,target})
        for(const event of run.log.slice(before)){
          paper(event.kind)
          $('#voice').textContent=event.kind==='star'?run.stars+' stamps':run.hearts+' hearts'
        }
        sync()
        if(!playing())finish()
        paint(now)
      }else if(!reduced.matches && now-frame>34){
        frame=now;paint(now)
      }
    }
    requestAnimationFrame(animate)
  }
  function pause(){
    if(help.open)return
    const flying=playing()
    clearInput()
    $('#guide').textContent=flying?'Flight paused':'Flying school'
    $('#go').textContent=flying?'Keep flying':'Got it'
    $('#again').hidden=!flying
    if(flying)main.dataset.state='pause'
    help.showModal()
  }
  function resume(){
    help.close()
    if(playing())main.dataset.state='fly'
    last=performance.now()
  }
  $('#pause').onclick=$('#help').onclick=pause
  $('#go').onclick=resume
  $('#home').onclick=title
  $('#again').onclick=()=>{resume();run=null;begin()}
  help.oncancel=e=>{e.preventDefault();resume()}
  start.onclick=begin
  sound.onclick=()=>{
    sound.setAttribute('aria-pressed',String(sound.getAttribute('aria-pressed')!=='true'))
    prime();paper('click')
  }
  const steer=e=>{target=Valley.altitude(height,e.clientY-pad.getBoundingClientRect().top)}
  pad.addEventListener('pointerdown',e=>{
    if(!playing()||help.open||held!==null)return
    held=e.pointerId;pad.setPointerCapture(held);steer(e)
  })
  pad.addEventListener('pointermove',e=>{if(e.pointerId===held)steer(e)})
  pad.addEventListener('lostpointercapture',e=>{if(e.pointerId===held)held=null})
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const code=e.key.toLowerCase()
    if((code==='p'||code==='escape')&&playing()){
      e.preventDefault()
      if(!e.repeat)help.open?resume():pause()
      return
    }
    if(help.open)return
    if(!playing()&&e.code==='Space'&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)begin()
    }
    if(playing()&&['arrowup','arrowdown','w','s'].includes(code)){
      e.preventDefault();keys.add(code);target=null
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur',clearInput)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause()})
  window.addEventListener('resize',resize)
  Promise.all(['postcard','courier','stationery'].map(key=>{
    const img=im[key]=new Image()
    img.src='assets/'+key+'.png'
    return img.decode()
  })).then(()=>{
    ready=true;start.disabled=false;resize();title();requestAnimationFrame(animate)
  }).catch(()=>{$('#label').textContent='Reload to retry'})
})()
