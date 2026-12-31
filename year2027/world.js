const $=id=>document.getElementById(id)
const c=$('scene').getContext('2d')
const {sin,cos,PI,floor,round}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const rand=i=>Math.abs(sin(i*341.78+12.7)*43758)%1
function rect(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(round(x),round(y),round(w),round(h))
}
function disk(x,y,r,color){
  for(let j=-r;j<=r;j++){
    const a=round(Math.sqrt(r*r-j*j))
    rect(x-a,y+j,2*a+1,1,color)
  }
}
const dark='#183849',pine='#14554c',cream='#ffedbf',sun='#ffd064'
let yearTime=0,clock=0,night=0
function growth(start,length=1){return ease((yearTime-start)/length)}
function tint(amount){
  c.globalAlpha=night*amount
  rect(0,0,800,270,'#101446')
  c.globalAlpha=1
}
function sky(){
  const gradient=c.createLinearGradient(0,0,0,187)
  gradient.addColorStop(0,'#78c8df');gradient.addColorStop(.68,'#ffe4af');gradient.addColorStop(1,'#ffaf78')
  rect(0,0,800,270,gradient)
  c.globalAlpha=growth(7,3)
  const sunset=c.createLinearGradient(0,0,0,180)
  sunset.addColorStop(0,'#725f9e');sunset.addColorStop(.7,'#ff996f');sunset.addColorStop(1,'#ffcd80')
  rect(0,0,800,200,sunset);c.globalAlpha=1
  tint(.87)
  c.globalAlpha=night
  for(let i=0;i<134;i++)rect(rand(i)*800,rand(i+77)*140,1,1,cream)

  c.globalAlpha=1
  const y=94-53*sin(yearTime*.37)+50*growth(8,2)
  disk(126,y,25,'#fff9ce')
  for(let i=0;i<9;i++){
    const x=(rand(i+20)*920+clock*(2+i%4))%920-90
    const h=20+rand(i+50)*85
    c.globalAlpha=.74-night*.65
    rect(x,h,72,5,'#fffbe2');rect(x+15,h-6,44,6,'#fffbe2')
    rect(x+23,h-12,21,6,'#fffbe2');rect(x+62,h+9,24,2,'#fffbe2')
  }
  c.globalAlpha=1
  for(let i=0;i<6;i++){
    const x=(clock*14+i*10)%900-70,y=62+sin(clock+i)*3+Math.abs(i-3)*4
    rect(x,y,3,1,dark);rect(x+3,y+1,2,1,dark);rect(x+5,y,3,1,dark)
  }
  for(let x=0;x<800;x+=2){
    const h=124+25*sin(x*.014+4)+13*sin(x*.039)+6*sin(x*.084)+3*rand(x)
    rect(x,h,2,208-h,'#8fa1bc')
    if(h<105)rect(x,h,2,105-h+rand(x)*7,'#f0e7db')
    const k=155+15*cos(x*.022)+13*sin(x*.043)
    rect(x,k,2,208-k,'#618e96')
    rect(x,171+sin(x*.025)*8+rand(x)*5,2,33,'#407e79')
  }
  rect(0,181,800,32,'#60b8bb')
  for(let i=0;i<145;i++)rect(rand(i)*800,181+rand(300+i)*30,3+rand(i)*18,1,'#a3ded1')
  tint(.56)
  c.globalAlpha=night;disk(683,45,19,cream);disk(690,39,17,"#191b48");c.globalAlpha=1
}
function tree(x,y,h,start,i){
  const size=growth(start,1.05)*h
  if(size<1)return
  rect(x-2,y-size*.8,4,size*.8,'#704636')
  const r=round(size*.26)
  if(!r)return
  const leaf=['#438546','#19836a','#78a843','#30905b'][i%4]
  disk(x,y-size*.7,r,pine)
  disk(x-r*.22,y-size*.8,r,leaf)
  disk(x+r*.45,y-size*.68,round(r*.72),leaf)
  rect(x-r*.7,y-size*.95,r*.7,2,'#b6d961')
}
function house(x,y,start,i){
  const p=growth(start,.48)
  if(!p)return
  const roof=['#c84e37','#276479','#d88036'][i%3]
  c.save();c.beginPath();c.rect(x-4,y-48*p,50,48*p);c.clip()
  rect(x,y-25,39,25,cream);rect(x+28,y-25,11,25,'#e89e68')
  rect(x+28,y-41,5,14,'#96554b')
  for(let j=0;j<8;j++)rect(x-3+j*2,y-25-j*2,45-j*4,3,roof)
  rect(x+15,y-15,8,15,dark)
  for(const j of [4,25])rect(x+j,y-18,7,8,night>.34?sun:'#4d8297')
  c.restore()
  if(p===1)for(let j=0;j<3;j++){
    const age=(clock*.55+j/3)%1
    c.globalAlpha=(1-age)*.7
    rect(x+29+age*12,y-43-age*23,4+age*6,4+age*5,cream)
  }
  c.globalAlpha=1
}
function tower(x,y,w,height,start,i,lights){
  const h=round(height*growth(start,1.1))
  if(!h)return
  const paint=['#497992','#bf7261','#457e80','#726c91','#c38362']
  if(!lights){
    rect(x,y-h,w,h,paint[i%5])
    rect(x+w*.69,y-h,w*.31,h,'#2c4962')
    rect(x,y-h,w,3,cream)
    rect(x+5,y-h-5,w*.46,5,dark)
    if(h>88){
      rect(x+w/2,y-h-20,2,16,dark)
      if(sin(clock*5)>0)rect(x+w/2,y-h-21,2,2,'#ff6754')
    }
  }
  for(let a=4;a<w-3;a+=7)for(let b=7;b<h-4;b+=9){
    const v=rand(i*998+a*43+b)
    if(!lights)rect(x+a,y-b,4,5,'#233d57')
    else if(v<night*.92)rect(x+a,y-b,4,5,v<.48?sun:'#fff4c4')
  }
}
function rail(){
  const extent=growth(7,.58)*800
  if(!extent)return
  c.save();c.beginPath();c.rect(0,130,extent,86);c.clip()
  for(let i=0;i<800;i+=58)rect(i,190,7,24,dark)
  rect(0,187,800,5,dark);rect(0,187,800,1,cream)
  if(yearTime>7.58){
    const x=((clock-37.5)*86)%1060-220
    for(let j=0;j<4;j++){
      const left=x+j*51
      rect(left,169,49,17,'#f8e3b4');rect(left,181,49,5,'#db4436')
      for(let k=4;k<=36;k+=8)rect(left+k,172,6,6,night>.42?sun:dark)
      rect(left+4,186,6,3,dark);rect(left+38,186,6,3,dark)
    }
    rect(x+202,175,6,11,'#db4436')
  }
  c.restore()
}
function road(){
  const length=800*growth(4,.7)
  rect(0,227,length,26,'#425561')
  rect(0,227,length,2,cream);rect(0,251,length,2,cream)
  for(let x=0;x<length-14;x+=29)rect(x,239,14,1,cream)
  for(let x=42;x<length;x+=100){
    const h=27*growth(4+x/1000,.22)
    if(!h)continue
    rect(x,227-h,2,h,dark);rect(x,227-h,10,2,dark)
    rect(x+6,229-h,6,3,night>.2?sun:cream)
  }
  if(yearTime<6)return
  for(let i=0;i<6;i++){
    const d=i%2?1:-1
    const pos=(clock*(36+rand(i)*22)+i*144)%880-40
    const x=d===1?pos:800-pos,y=d===1?244:232
    const paint=['#f55337',sun,'#52bdba',cream][i%4]
    rect(x,y,23,6,paint);rect(x+5,y-4,13,5,paint);rect(x+7,y-3,8,3,dark)
    rect(x+(d===1?21:0),y+1,3,2,cream)
    for(const j of [4,18])disk(x+j,y+6,2,dark)
  }
}
function draw(){
  sky()
  for(const lights of [false,true]){
    if(lights)tint(.29)
    for(let i=0;i<21;i++){
      const h=i===10?142:38+rand(i+9)*80
      tower(9+i*38,184,29+rand(i)*10,h,8+rand(i+23)*2.5,i,lights)
    }
  }
  rect(0,211,800,59,'#bc8758')
  rect(0,211,800*growth(.18,1.8),59,'#8bb858')
  for(let i=0;i<210;i++)rect(rand(i)*800,213+rand(i+30)*56,3,2,i%2?'#63512c55':'#ffef9b99')
  for(let i=0;i<28;i++)tree(i*30,217,28+rand(i)*35,1+rand(i+15)*2,i)
  rail()
  for(let i=0;i<10;i++)if(i<1||i>4)house(26+i*78,222,i===0?3:5+rand(i)*1.4,i)
  landmarks()
  road()
  street()
  for(let i=0;i<18;i++)tree(i*48,267,19+rand(i+21)*23,1+rand(i)*3,i)
  disk(402,262,4,'#75442a')
  const sprout=round(growth(0,1.35)*16)
  rect(401,262-sprout,2,sprout,pine)
  disk(398,262-sprout,round(sprout*.28),'#3b863a')
  disk(406,259-sprout,round(sprout*.32),'#62a941')
  tree(402,265,66,1.1,1)
  tint(.24)
  if(yearTime>=11){
    for(let i=0;i<10;i++){
      const age=(clock*1.24+i*.38)%2.3
      if(age>1.4||yearTime<11+i*.08)continue
      const x=45+rand(31+i)*708,y=29+rand(i+11)*66
      const color=[sun,'#ff8ca1','#83ffe2',cream][i%4]
      c.globalAlpha=clamp(2-age*1.45)
      for(let j=0;j<38;j++){
        const r=(1-Math.exp(-age*3))*(18+rand(j)*27)
        rect(x+cos(j*2.4)*r,y+sin(j*2.4)*r+age*age*15,2,2,color)
      }
    }
    c.globalAlpha=1
  }
}

const duration=60000
const days=365
const dates=Array.from({length:13},(_,i)=>Date.UTC(2027,i,1))
// Use UTC fields as a uniform calendar grid for local dates and timeline selections.
const electionDay=(Date.UTC(2027,7,10)-dates[0])/86400000
let localStamp
$('election').style.left=electionDay/days*100+'%'
$('election').onclick=()=>seek(electionDay/days*duration)
$('toggle').onclick=()=>{
  const hidden=$('extra').hidden=!$('extra').hidden
  $('toggle').textContent=hidden?'Show Extra Info':'Hide Extra Info'
  $('toggle').setAttribute('aria-expanded',String(!hidden))
}
const stories=['A seed takes root','Grass spreads across the valley','A grove grows by the river','The first home goes up','A road connects the valley','A village takes shape','Talanta Stadium completed in six months. Exactly.','The Nairobi train rolls in','The skyline rises','Sunset over the rooftops','The city lights up','Fireworks over the city']
const formatter=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
let elapsed=0,live=true
const buttons=stories.map((_,i)=>{
  const b=document.createElement('button')
  b.textContent=new Date(dates[i]).toLocaleString('en',{month:'short',timeZone:'UTC'})
  b.onclick=()=>seek((dates[i]-dates[0])/86400000/days*duration)
  document.querySelector('nav').append(b)
  return b
})
function update(){
  const p=elapsed/duration
  const stamp=Math.min(dates[12]-1,dates[0]+Math.round(p*days*86400000))
  const date=new Date(stamp),month=date.getUTCMonth()
  yearTime=month+(stamp-dates[month])/(dates[month+1]-dates[month])
  night=growth(8.75,2.2)
  const day=floor((stamp-dates[0])/86400000)+1
  $('progress-message').textContent=floor(p*100)+'% of 2027 has passed.'
  $('timeline').value=elapsed
  $('timeline').setAttribute('aria-valuetext',formatter.format(date))
  $('fill').style.width=$('pin').style.left=p*100+'%'
  $('story').textContent=stories[month]
  $('mode').textContent=live?'Live':'Time travel / '+formatter.format(date)
  $('today').disabled=live
  const shown=live?new Date(localStamp):date
  const left=electionDay-floor((shown.getTime()-dates[0])/86400000)
  $('sampleDate').textContent=formatter.format(shown)
  $('sampleTime').textContent=shown.toISOString().slice(11,19)
  $('passed').textContent='Day '+(live&&localStamp<dates[0]?0:day)+' of 365'
  $('precise').textContent=(p*100).toFixed(5)+'%'
  $('countdown').textContent=left>0?left+(left===1?' day':' days'):left===0?'Election day':'Election day passed'
  if(!left)$('story').textContent='Kenya decides'
  buttons.forEach((b,i)=>b.setAttribute('aria-current',i===month))
}
function seek(ms,isLive=false){
  elapsed=Math.min(duration,Math.max(0,ms))
  live=isLive
  update();draw()
}
$('timeline').oninput=e=>seek(+e.target.value)
$('timeline').onkeydown=e=>{
  const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
  if(dir){e.preventDefault();seek(elapsed+dir*duration/days)}
}
function syncToday(){
  // Read the current device offset on every tick, including after a zone or DST change.
  const now=new Date()
  localStamp=now.getTime()-now.getTimezoneOffset()*60000
  seek((localStamp-dates[0])/(dates[12]-dates[0])*duration,true)
}
$('today').onclick=syncToday
syncToday()
setInterval(()=>{if(live)syncToday()},1000)
window.addEventListener('focus',()=>{if(live)syncToday()})
document.addEventListener('visibilitychange',()=>{if(live)syncToday()})
let last=-100
function tick(now){
  if(now-last>=32){
    last=now
    clock=now/1000
    draw()
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
function sign(text,x,y,size,color){
  c.font='bold '+size+'px monospace'
  c.textAlign='center'
  c.fillStyle=color
  c.fillText(text,round(x),round(y))
}
function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
function landmarks(){
  // The KICC tower and its saucer-shaped roof.
  const rise=growth(2,2)
  if(rise){
    c.save();c.translate(566,187);c.scale(1,rise)
    rect(-18,-109,36,109,'#ad6540')
    for(let i=0;i<20;i++)rect(-18,-103+i*5,36,2,'#542f30')
    for(let i=-16;i<=16;i+=8)rect(i,-106,2,105,'#e09a63')
    rect(-9,-118,18,11,dark)
    oval(0,-118,26,6,'#874631');oval(0,-121,27,5,'#df9366')
    rect(-1,-142,2,18,dark)
    rect(0,-142,18,4,'#191d25');rect(0,-138,18,6,'white')
    rect(0,-137,18,4,'#b52932');rect(0,-132,18,4,'#168254')
    c.restore()
  }
  const progress=growth(0,6)
  c.save();c.translate(247,214)
  oval(0,0,132,8,'#43736c')
  if(yearTime<6){
    rect(-90,-111,4,110,'#d38030');rect(-110,-111,126,4,'#ef9825')
    rect(10,-110,1,41,dark);rect(7,-70,7,5,dark)
    for(let i=0;i<11;i++)rect(-94,-107+i*9,12,2,'#ed9d1d')
    rect(-81,-103,104,16,dark)
    sign('IN 6 MONTHS...',-29,-91,11,cream)
  }
  c.scale(1,progress||.001)
  rect(-108,-47,216,48,'#2a4751')
  for(let i=-104;i<108;i+=9){
    rect(i,-42,5,41,'#a3b9ba')
    rect(i,-22,5,8,night>.4?sun:'#4c858b')
  }
  for(let i=-120;i<120;i+=4){
    const depth=22*Math.sqrt(1-(i/120)**2)
    rect(i,-62,4,depth+21,'#eee6cd')
    rect(i,-54+depth,4,9,['#1d292d','#bf3432','#007852'][floor((i+120)/16)%3])
  }
  oval(0,-62,120,23,'#fff2da')
  oval(0,-62,89,14,'#536c7a')
  oval(0,-59,78,9,'#4f9b53')
  for(let i=0;i<32;i++){
    const a=i*PI/16
    rect(105*cos(a),-62+19*sin(a),3,3,'#c5ac9c')
  }
  rect(-63,-33,126,19,dark)
  sign('TALANTA STADIUM',0,-19,13,cream)
  c.restore()
}
function street(){
  if(yearTime<4)return
  rect(659,192,55,32,'#158c49');rect(655,187,63,15,'#066b43')
  sign('M-PESA',686,198,12,'white')
  rect(666,205,20,10,dark);rect(693,205,12,19,'#174537')
  if(yearTime<5)return
  const x=(clock*52+509)%890-70
  rect(x,224,63,19,'#762859');rect(x+2,220,55,8,sun)
  rect(x+3,229,55,6,dark);rect(x,236,63,3,sun)
  for(let j=10;j<57;j+=9)rect(x+j,229,2,6,cream)
  sign('NAIROBI',x+29,227,8,dark)
  for(const j of [11,52]){disk(round(x+j),243,5,dark);disk(round(x+j),243,2,cream)}
}
