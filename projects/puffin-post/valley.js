(() => {
  'use strict'
  const {clamp,height}=Flight
  const parts={title:[25,95,610,423],star:[710,75,445,442],balloon:[74,593,487,612],box:[612,584,592,632]}
  const tau=Math.PI*2
  function sprite(g,im,id,x,y,w,angle=0){
    const img=id==='bird'?im.courier:im.stationery
    const [sx,sy,sw,sh]=parts[id]||[0,0,1448,1086]
    const h=w*sh/sw
    g.save();g.translate(x,y);g.rotate(angle)
    g.drawImage(img,sx,sy,sw,sh,-w/2,-h/2,w,h);g.restore()
  }
  function snow(g,w,h,t,v){
    const u=Math.min(w/100,h/65)
    g.fillStyle='#fffcf1'
    for(let i=0;i<54;i++){
      const x=((i*.618+2-(t*(.02+v*.04)*(1+i%4*.36))%1)%1)*w
      const y=((i*.2557+t*(.013+.003*(i%5)))%1)*h
      g.globalAlpha=.25+i%3*.15
      g.beginPath();g.arc(x,y,u*(.08+.04*(i%4)),0,tau);g.fill()
    }
    g.globalAlpha=1
  }
  function backdrop(g,im,w,h,t,progress=0){
    const width=Math.max(w,h*1585/992)*(progress===0?1:1.13)
    const height=width*992/1585
    g.drawImage(im.postcard,(w-width)*(.50+progress*.42),(h-height)*.67,width,height)
    snow(g,w,h,t,progress>0?1:0)
  }
  function dots(g,x,y,d){
    g.strokeStyle='#fff4d7';g.lineWidth=d;g.lineCap='round'
    g.setLineDash([d*.75,d*1.95])
    g.beginPath();g.moveTo(0,y-d*2);g.bezierCurveTo(x*.4,y+d*4,x*.7,y+d*6,x,y);g.stroke()
    g.setLineDash([])
  }
  function opening(g,im,w,h,t,outcome=false){
    backdrop(g,im,w,h,t)
    const small=w/h<1.04,u=Math.min(w/100,h/60)
    const cx=w/2,cy=h/2
    const birdX=small?cx-w*.045:cx-27.25*u
    const birdY=(small?h*.463:cy-10.5*u)+u*.7*Math.sin(t*1.96)
    const size=small?Math.min(w*.67,h*.475):38*u
    dots(g,birdX-size*.18,birdY+size*.19,size*.015)
    sprite(g,im,'bird',birdX,birdY,size,.035*Math.sin(2.1*t))
    if(small){
      if(!outcome) sprite(g,im,'title',cx,h*.196,Math.min(w*.72,h*.39))
      sprite(g,im,'balloon',.89*w,h*.352,w*.092,-.11)
      for(let i=0;i<3;i++)sprite(g,im,'star',w*(.785+.045*i),h*(.54-.047*i),
        w*(.106-.018*i),.13*Math.cos(t+i))
    }else{
      if(!outcome) sprite(g,im,'title',cx+11.15*u,cy-14.2*u,u*39.3)
      sprite(g,im,'balloon',cx+42*u,cy-12.3*u+.5*Math.cos(t*.8)*u,4.4*u,.055*Math.cos(t*.8))
      for(let i=0;i<3;i++)sprite(g,im,'star',cx+(29.4+i*6.15)*u,cy-(2.55+i*1.28)*u+u*.25*Math.sin(t+i),
        (6.2-1.38*i)*u,.18+.1*Math.cos(t+2*i))
    }
  }
  const levelY=(h,value)=>h*(.22+value*.595)
  const altitude=(h,y)=>clamp((y/h-.22)/.595)
  function flight(g,im,w,h,s,still=false){
    const t=s.t,small=w/h<1.04
    const speed=w/(small?2.72:3.44)
    const px=w*(small?.235:.20),py=levelY(h,s.y)
    const size=Math.min(h*.19,w*(small?.248:.147))
    const dy=still?0:s.vy*.16
    backdrop(g,im,w,h,still?0:t,Math.max(.001,t/s.plan.length))
    if(s.wind && !still){
      const wind=Math.sign(s.wind)
      g.lineCap='round';g.strokeStyle='#ffffff96';g.lineWidth=Math.max(1,size*.023)
      for(let i=0;i<10;i++){
        const phase=(i*.825+t*.9)%1,x=w*(.1+(i*.721)%1*.87)
        const y=h*(.18+.61*((i*.382-.08+phase*.14*wind+2)%1))
        g.save();g.globalAlpha=Math.sin(phase*Math.PI)*.78
        g.beginPath();g.moveTo(x,y);g.lineTo(x-size*.108,y+size*.2*wind);g.stroke()
        g.restore()
      }
    }
    const boxX=px+(s.plan.length-t)*speed+size*.58
    if(boxX<w+size) sprite(g,im,'box',boxX,h*.767,size*1.56)
    for(const item of s.goods){
      const x=px+(item.at-t)*speed
      if(item.used || x<-size || x>w+size) continue
      const star=item.kind==='star'
      const y=levelY(h,height(item,t))
      sprite(g,im,item.kind,x,y,star?.527*size:size*.715,star?.12*Math.sin(t*4+item.at):.075*Math.cos(t*2.1+item.at))
    }
    g.fillStyle='#fff5df'
    for(const a of s.trail){
      const x=px-(t-a.t)*speed
      if(x<0||x>px-size*.269)continue
      g.beginPath();g.arc(x,levelY(h,a.y)+size*.16,size*.024,0,tau);g.fill()
    }
    sprite(g,im,'bird',px-size*.09,py,size,dy)
    for(const event of s.log){
      const a=(t-event.t)/.61
      if(a>=1)continue
      const good=event.kind==='star'
      g.save();g.globalAlpha=1-a*a
      for(let i=0;i<10;i++){
        const theta=i*.1*tau
        const r=size*(.4+Math.sqrt(a)*.39)
        g.fillStyle=good?['#f49809','#fff7ce','#ffc637'][i%3]:['#fff0d9','#fb241b'][i%2]
        g.beginPath();g.arc(px+r*Math.cos(theta),levelY(h,event.y)+r*Math.sin(theta),size*.044,0,tau);g.fill()
      }
      g.restore()
    }
  }
  globalThis.Valley={sprite,backdrop,opening,flight,altitude,levelY}
})()
