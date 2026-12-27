(() => {
  'use strict'
  // Each row is a crossing time, a postage height and a list of balloon heights.
  // Altitude is measured down from the top of the playable strip.
  const routes = [
    {name:'Pine Bay', fee:3, length:14, gusts:[], rows:[
      [2,.50,[.11]],[4,.22,[.74]],[6,.53,[.13]],
      [8,.78,[.42]],[10,.36,[.77]],[12,.54,[.16]]
    ]},
    {name:'Kite Ridge', fee:4, length:16, gusts:[[0,.12],[5,-.12],[10,.13],[13,0]], rows:[
      [2,.72,[.25]],[3.7,.32,[.73]],[5.4,.17,[.55,.89]],[7.1,.57,[.17]],
      [8.8,.84,[.37]],[10.5,.48,[.12,.89]],[12.2,.25,[.66]],[14,.68,[.25]]
    ]},
    {name:'Aurora Pass', fee:5, length:18, gusts:[[0,-.16],[4,.19],[8,-.18],[12,.17],[15,-.11]], rows:[
      [2,.27,[.62]],[3.5,.72,[.31]],[5,.46,[.09,.83]],[6.5,.17,[.57]],
      [8,.59,[.2,.94]],[9.5,.86,[.42]],[11,.38,[.06,.74]],
      [12.5,.14,[.48,.88]],[14,.58,[.2,.93]],[15.6,.32,[.7]]
    ]}
  ]
  const clamp = x => Math.min(1, Math.max(0,x))
  function create(i=0) {
    const plan = routes[i]
    const goods = plan.rows.flatMap(([at,y,balloons])=>[
      {kind:'star',at,y}, ...balloons.map(y=>({kind:'balloon',at,y}))
    ])
    return {i, plan, goods, t:0, y:.5, vy:0, hearts:3, stars:0,
      mode:'fly', wind:plan.gusts[0]?.[1]||0, log:[], trail:[], nextTrail:0}
  }
  function height(item,t) {
    return item.kind==='star' ? item.y : item.y + .031*Math.sin((t-item.at)*2.8+item.y*14)
  }
  function step(s, dt, control={}) {
    if (s.mode!=='fly' || !Number.isFinite(dt) || dt<=0) return
    const end=Math.min(s.t+dt,s.plan.length)
    // Short steps also catch collisions across a skipped animation frame.
    while (end-s.t>1e-9 && s.hearts) {
      const d=Math.min(1/100,end-s.t)
      s.t+=d
      for(const [from,rate] of s.plan.gusts) if(s.t>=from) s.wind=rate
      const key=Math.sign(control.key||0)
      const seek=Number.isFinite(control.target) ? (clamp(control.target)-s.y)*8 : 0
      const drive=key*1.15 || Math.min(1.15,Math.max(-1.15,seek))
      s.vy+=(drive+s.wind-s.vy)*(1-Math.exp(-17*d))
      s.y=clamp(s.y+s.vy*d)
      if (s.y===0 || s.y===1) s.vy=0
      if (s.t>=s.nextTrail) {
        s.trail.push({t:s.t,y:s.y})
        s.nextTrail+=.04
        if (s.trail.length>32) s.trail.shift()
      }
      for(const item of s.goods){
        if(item.used || Math.abs(item.at-s.t)>.17) continue
        const star=item.kind==='star'
        const gap=(height(item,s.t)-s.y)/(star?.137:.107)
        if(gap*gap+((s.t-item.at)/.17)**2>1) continue
        item.used=true
        if(star) s.stars++
        else s.hearts--
        s.log.push({kind:item.kind,t:s.t,y:s.y})
      }
    }
    if(s.hearts) s.t=end
    if(!s.hearts) s.mode='bumped'
    else if(s.t>=s.plan.length-1e-9) s.mode=s.stars>=s.plan.fee?'delivered':'short'
  }
  globalThis.Flight={routes,create,step,height,clamp}
})()
