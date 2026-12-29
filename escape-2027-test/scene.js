const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const gold='#ffcf66', white='#fff6df', ink='#101b38', mint='#7df6d7'
const {sin,cos,PI}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
}
function line(x,y,X,Y,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function label(str,x,y,size,color,face='Arial',weight=700){
  c.fillStyle=color;c.textAlign='center';c.font=weight+' '+size+'px '+face;c.fillText(str,x,y)
}
function gradient(y,end,...colors){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
let seed=87
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const stars=Array.from({length:290},()=>[random()*1920,random()*825,1+random()*2])
// Cache the midnight landscape.
box(0,0,1920,1080,gradient(0,1050,'#070f2c','#152f62','#5266a0','#ffae91'))
const glow=c.createRadialGradient(1610,185,40,1610,185,230)
glow.addColorStop(0,'#ffdc9838');glow.addColorStop(1,'#ffdc9800')
box(1370,0,480,430,glow)
c.beginPath();c.arc(1610,185,79,-.3,4.42);c.bezierCurveTo(1540,210,1640,246,1685,162)
c.fillStyle=white;c.fill()
for(let layer=0;layer<4;layer++){
  const color=['#354879','#243762','#152749','#091830'][layer]
  for(let x=0;x<1920;x+=3){
    const y=775+layer*92+95*sin(x/570)+55*sin(x/151+layer*3)+16*sin(x/40)+random()*7
    box(x,y,3,1090-y,color)
    if(layer>0 && random()<.16){
      const h=(20+random()*45)*layer
      for(let k=0;k<4;k++){
        const w=h*(.06+.035*k),top=y-h+.18*k*h
        c.beginPath();c.moveTo(x,top);c.lineTo(x+w,top+h*.46);c.lineTo(x-w,top+h*.46);c.fill()
      }
    }
  }
}
const sky=document.createElement('canvas')
sky.width=1920;sky.height=1080;sky.getContext('2d').drawImage(canvas,0,0)
// Keep mobile encoders caught up with the audio during particle bursts.
const mobile=matchMedia('(pointer: coarse)').matches
if(mobile){
  canvas.width=1280
  canvas.height=720
  c.scale(2/3,2/3)
}
const rockets=Array.from({length:32},(_,i)=>({
  launch:28.2+i*.235,x:i%2?120+random()*480:1320+random()*480,
  y:100+random()*460,color:[gold,mint,'#ff759e','#af99ff',white,'#64caff'][i%6],
  speed:170+random()*160
}))
function fireworks(t){
  c.save();c.globalCompositeOperation='lighter'
  for(const {launch,x,y,color,speed} of rockets){
    const a=t-launch-.8
    if(a<-.8||a>2) continue
    if(a<0){
      if(t<29)continue
      c.globalAlpha=1
      const Y=y+(1080-y)*a*a/.64
      line(x,Y,x,Y+110,color,3);oval(x,Y,6,6,white)
      continue
    }
    c.globalAlpha=clamp(1-a*5)
    oval(x,y,24,24,white)
    for(let i=0;i<108;i++){
      const angle=i*2.4, v=speed*(.38+.62*(i%7)/6)
      const vx=cos(angle)*v,vy=sin(angle)*v
      const d=1.25*(1-Math.exp(-a*1.7)),b=Math.max(0,a-.065),e=1.25*(1-Math.exp(-b*1.7))
      c.globalAlpha=clamp(1.45-a*.78)*(.76+.24*sin(i+22*a))
      line(x+vx*e,y+vy*e+98*b*b,x+vx*d,y+vy*d+98*a*a,color,3)
      oval(x+vx*d,y+vy*d+98*a*a,2,2,white)
    }
  }
  c.restore()
}
function digit(n,x,y,tilt=0,eyes=false,stride=0,look=0){
  c.save();c.translate(x,y);c.rotate(tilt)
  if(stride)c.scale(.46,.46)
  if(stride){
    for(const side of [-1,1]){
      const foot=side*(27+24*sin(stride)),lift=Math.max(0,side*cos(stride))*22
      line(side*23,-10,foot,40-lift,ink,13)
      oval(foot+7,40-lift,22,10,white)
      line(side*51,-73,side*84,-68+side*27*sin(stride),ink,12)
      oval(side*84,-68+side*27*sin(stride),12,13,white)
    }
  }
  label(n,0,9,260,'#a85a26','Arial',900)
  label(n,0,0,260,gradient(-190,0,'#fff4b7',gold,'#ffac38'),'Arial',900)
  if(eyes)for(const side of [-1,1]){
    oval(side*21,-124,24,32,ink);oval(side*21,-124,20,28,'white')
    oval(side*21+look*9,-121,9,14,ink)
    oval(side*21+look*9-3,-127,3,4,'white')
  }
  c.restore()
}
const duration=38
const launches=[460,960,1460]
rockets.push({launch:31.2,x:227,y:814,color:gold,speed:194})

// Sample real glyphs once so each spark has a fixed landing spot.
const metrics=document.createElement('canvas').getContext('2d')
metrics.font='900 112px Arial'
const left=(1920-metrics.measureText('HAPPY NEW YEAR').width-40)/2
const words=['HAPPY','NEW YEAR'].map((text,index)=>{
  const mask=document.createElement('canvas')
  mask.width=1920;mask.height=140
  const pen=mask.getContext('2d')
  pen.font='900 112px Arial'
  const x=left+(index?metrics.measureText('HAPPY ').width:0)
  pen.fillStyle=gold
  pen.fillText(text,x,110)
  const pixels=pen.getImageData(0,0,1920,140).data
  const points=[]
  for(let v=0;v<140;v+=5)for(let u=0;u<1920;u+=5){
    if(pixels[(v*1920+u)*4+3]<128)continue
    const angle=random()*2*PI,radius=250*Math.sqrt(random())
    points.push({u,v:v+890,i:points.length%3,dx:cos(angle)*radius,
      dy:sin(angle)*radius,delay:random()*.22,phase:random()*6})
  }
  return {mask,points,at:25.88+index}
})
function finale(t){
  if(t<24)return
  c.save()
  launches.forEach((x,i)=>{
    const p=t-24-i*.1
    if(p<0||p>=1)return
    const y=1080-660*p*(2-p)
    for(let j=0;j<34;j++){
      c.globalAlpha=1-j/34
      oval(x+sin(j*7)*j*.28,y+j*5,4,6,gold)
    }
    c.globalAlpha=1
    oval(x,y,9,10,white)
  })
  for(const {mask,points,at} of words){
    const solid=clamp((t-at-.83)*5)
    if(solid<1)for(const {u,v,i,dx,dy,delay,phase} of points){
      const age=t-25-i*.1
      if(age<0)continue
      const spread=1-Math.exp(-age*5)
      const f=clamp((t-at-delay)/.68),p=f*f*(3-2*f)
      const x=launches[i]+dx*spread+sin(age*5+phase)*9
      const y=420+dy*spread+age*35
      c.globalAlpha=(1-solid)*(.72+.28*cos(phase+t*9))
      c.fillStyle=phase<3?gold:white
      c.fillRect(x+(u-x)*p,y+(v-y)*p,5,5)
    }
    if(solid>0){
      c.globalAlpha=solid
      c.shadowColor=ink;c.shadowBlur=12
      c.drawImage(mask,0,890)
      c.shadowBlur=0
    }
  }
  c.globalAlpha=1
  if(t>=30&&t<31.3){
    const center=300+(t-30)*1100
    const shine=c.createLinearGradient(center-130,0,center+80,0)
    shine.addColorStop(0,gold);shine.addColorStop(.55,'white');shine.addColorStop(1,gold)
    for(const {mask} of words){
      const pen=mask.getContext('2d')
      pen.globalCompositeOperation='source-in'
      pen.fillStyle=shine;pen.fillRect(0,0,1920,140)
      c.drawImage(mask,0,890)
      pen.fillStyle=gold;pen.fillRect(0,0,1920,140)
    }
  }
  const stem=clamp((t-28)/.48),bounce=clamp((t-28.48)/.45)
  const dot=clamp((t-28.53)/.47)
  const x=1920-left-16
  if(t>=28){
    const y=-90+1010*stem*stem-45*Math.abs(sin(2*PI*bounce))*(1-bounce)
    box(x-11,y,22,53,gold)
  }
  if(t>=28.53)oval(x,-20+1009*dot*dot,12,12,white)
  if(t>=29){
    const age=t-29
    if(age<1)for(let j=0;j<55;j++){
      const r=age*(60+j*4)
      c.globalAlpha=1-age
      oval(x+r*cos(j*2.4),989+r*sin(j*2.4),4,4,gold)
    }
    for(let j=0;j<95;j++){
      c.globalAlpha=.6*clamp(age)*clamp(38-t)
      oval((j*167+32*sin(t+j))%1920,(j*71+age*(26+j%17))%1080,2,3,gold)
    }
  }
  c.restore()
  if(t>31&&t<32.55){
    const lift=clamp((t-31)*1.5)-clamp((t-32.12)*3)
    digit(6,155,1310-145*lift-64*sin(PI*clamp((t-32)*5)),.15,true,0,cos(t*5))
  }
}

function frame(t){
  c.drawImage(sky,0,0)
  for(const [x,y,r] of stars){
    c.globalAlpha=.65+.33*sin(t*2+x)
    oval(x,y,r,r,white)
    if(r>2.9){line(x-10,y,x+10,y,white,2);line(x,y-10,x,y+10,white,2)}
  }
  c.globalAlpha=1
  fireworks(t)
  const seconds=Math.floor(t)-10
  label(seconds<0?'31  DECEMBER  2026':'01  JANUARY  2027',960,128,32,mint)
  label(seconds<0?'23:59:'+ (60+seconds):'00:00:'+String(seconds).padStart(2,'0'),960,220,85,white,'monospace')
  const drain=clamp((t-21)/2), progress=t<10?1-(10-t)/31536000:1-drain
  const shake=t>15&&t<17?sin(t*62)*8:0
  c.save();c.translate(0,shake)
  box(224,604,1472,86,'#08152f')
  box(233,613,1454,68,'#334268')
  if(progress>0)box(233,613,1454*progress,68,gradient(613,681,'#a1ffe5','#3ed3b2'))
  for(const p of [.25,.5,.75]){
    const x=233+1454*p
    line(x,613,x,681,'#11274488',5)
    label(p*100+'%',x,745,30,white)
  }
  if(t>=13.7&&t<23){
    const open=clamp((t-13.7)*4)*clamp((23-t)*3)
    box(1234,604,180,85*open,'#050916')
    c.save();c.translate(1414,605);c.rotate(open*2.1)
    box(-180,-6,180,13,mint);c.restore()
  }
  c.restore()
  for(let i=0;i<3;i++)digit('202'[i],735+i*150,500)
  if(t<12)digit(6,1185+sin(t*38)*(t<10?3:0),500,t<10?.045*sin(t*19):0,t>=5,0,sin(t*4))
  else if(t<15){
    const jump=clamp((t-12)/.72),run=clamp((t-12.72)/1.5),fall=clamp((t-14.22)/.75)
    c.save();c.beginPath();c.rect(0,0,1920,615);c.clip()
    digit(6,1185-590*jump+729*run,500+78*jump-195*sin(jump*PI)+340*fall*fall-9*Math.abs(sin(t*18)),.2+fall*.35,true,t*18,jump<1?-1:1)
    c.restore()
  }
  if(t>=17){
    const a=clamp((t-17)/1.65),b=clamp((t-18.65)/2.35)
    c.save();c.beginPath();c.rect(0,0,1920,609);c.clip()
    digit(7,1324-139*b,810-210*a-365*sin(PI*a)-100*b-98*sin(PI*b)-42*Math.abs(sin(PI*3*b))*(1-b),-.38*sin(PI*a)+.18*sin(b*PI*4)*(1-b),t<20.8,0,-1)
    c.restore()
    if(t<18.6)for(let i=0;i<85;i++){
      const age=t-17,v=170+i%13*25
      box(1324+cos(i*5)*age*v,611-age*(300+v)+age*age*530,9,11,i%2?gold:mint)
    }
  }
  const pct=t<10?'99':Math.round(progress*100)
  c.shadowColor=ink;c.shadowBlur=14;c.shadowOffsetY=4
  label(pct+'% of '+(t<21?'2026':'2027')+' has passed.',960,854,56,white)
  c.shadowBlur=0;c.shadowOffsetY=0
  finale(t)
}

const record=document.querySelector('#record'),restart=document.querySelector('#restart')
const link=document.querySelector('#download'),message=document.querySelector('#status')
const share=document.querySelector('#share')
document.querySelector('#expand').onclick=async()=>{
  document.body.classList.add('focus')
  try{await document.documentElement.requestFullscreen()}catch{/* Use the fitted layout on phones without fullscreen. */}
}
canvas.onclick=()=>{
  document.body.classList.remove('focus')
  if(document.fullscreenElement)document.exitFullscreen()
}
document.onfullscreenchange=()=>{
  if(!document.fullscreenElement)document.body.classList.remove('focus')
}
let start=performance.now(),recorder
const sound=document.querySelector('#sound'),volume=document.querySelector('#volume')
let audioStart,ctx,monitor,mix,buffer,source,loading
// Only the speaker branch follows the mute and volume controls.
async function enableAudio(){
  if(!ctx){
    ctx=new AudioContext()
    monitor=ctx.createGain()
    monitor.gain.value=0
    monitor.connect(ctx.destination)
    mix=ctx.createMediaStreamDestination()
  }
  await ctx.resume()
  if(!loading)loading=fetch('escape.mp3?v=finale').then(response=>{
    if(!response.ok)throw Error('Soundtrack unavailable')
    return response.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).catch(error=>{loading=null;throw error})
  buffer=await loading
}
function playTrack(offset=0){
  source?.stop()
  source=ctx.createBufferSource()
  source.buffer=buffer
  source.connect(monitor)
  source.connect(mix)
  audioStart=ctx.currentTime-offset
  source.start(0,offset)
}
async function setSound(on){
  try{
    await enableAudio()
    if(!source)playTrack((performance.now()-start)/1000%duration)
    monitor.gain.setTargetAtTime(on?volume.value/100:0,ctx.currentTime,.012)
    sound.setAttribute('aria-pressed',String(on))
    sound.textContent=on?'Sound on':'Sound off'
    message.textContent='Preview volume only. Recordings always include sound.'
  }catch{message.textContent='Could not load sound. Check your connection and tap again.'}
}
sound.onclick=()=>setSound(sound.getAttribute('aria-pressed')!=='true')
volume.oninput=()=>setSound(+volume.value>0)
function reset(){
  start=performance.now()
  frame(0)
  if(buffer)playTrack()
}
restart.onclick=reset
function animate(){
  const time=source && ctx.state==="running" ? ctx.currentTime-audioStart : (performance.now()-start)/1000
  if(time>=duration){
    if(recorder?.state==='recording'){recorder.fullLoop=true;recorder.stop()}
    reset()
  }else frame(time)
  requestAnimationFrame(animate)
}
animate()
record.onclick=async()=>{
  if(recorder?.state==='recording'){recorder.stop();return}
  let stream
  function finish(){
    stream?.getTracks().forEach(track=>track.stop())
    record.disabled=false;restart.disabled=false;record.textContent='Record screen'
  }
  try{
    record.disabled=true
    message.textContent='Preparing audio…'
    await enableAudio()
    stream=canvas.captureStream(mobile?24:30)
    stream.addTrack(mix.stream.getAudioTracks()[0].clone())
    const chunks=[]
    const options={videoBitsPerSecond:mobile?4000000:8000000}
    const mp4='video/mp4;codecs=avc1.42E028,mp4a.40.2'
    options.audioBitsPerSecond=160000
    const supported=[mp4,'video/mp4','video/webm;codecs=vp8,opus'].find(type=>MediaRecorder.isTypeSupported(type))
    if(supported)options.mimeType=supported
    try{recorder=new MediaRecorder(stream,options)}
    catch{recorder=new MediaRecorder(stream)}
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    // A live encoder can drop the last frames under load. Prefer the
    // frame-by-frame export for complete loops, keep live clips for early stops.
    const master=fetch('Finale-2027.mp4').then(r=>r.ok?r.blob():null).catch(()=>null)
    recorder.onstop=async()=>{
      record.disabled=true
      const complete=recorder.fullLoop && await master
      if(complete){
        chunks.splice(0,chunks.length,complete)
      }
      const type=complete?'video/mp4':recorder.mimeType
      finish()
      if(!chunks.length){message.textContent='Recording failed. Try Chrome or Edge.';return}
      if(link.href)URL.revokeObjectURL(link.href)
      link.href=URL.createObjectURL(new Blob(chunks,{type:type}))
      link.download='Great-Escape-2027.'+(type.includes('mp4')?'mp4':'webm')
      link.hidden=false
      const file=new File(chunks,link.download,{type:type.split(';')[0]})
      if(navigator.canShare?.({files:[file]})){
        share.hidden=false
        share.onclick=async()=>{
          try{await navigator.share({files:[file]})}
          catch{message.textContent='Use Save video to download.'}
        }
      }
      link.click()
      message.textContent='Recording ready. Use Save video to download again.'
    }
    reset();recorder.start(1000);record.disabled=false
    restart.disabled=true;link.hidden=true;share.hidden=true;record.textContent='Stop recording'
    message.textContent='Recording 38 seconds with sound. Keep this tab visible.'
  }catch{
    finish();message.textContent='Use your phone’s screen recorder in full screen. Tap the scene to exit.'
  }
}
