'use strict'
// Draw a fixed-width copy so a phone and a desktop export the same scene.
function makeCard(){
  const canvas=document.createElement('canvas')
  canvas.width=1280
  canvas.height=$('extra').hidden?672:780
  const g=canvas.getContext('2d')
  const dark='#143e39'
  function box(x,y,w,h,color){
    g.fillStyle=color
    g.fillRect(x,y,w,h)
  }
  function textAt(value,x,y,size,color=dark,align='left',font='Arial'){
    g.fillStyle=color
    g.font='bold '+size+'px '+font
    g.textAlign=align
    g.fillText(value,x,y)
  }
  function paint(){
    box(0,0,1280,canvas.height,'#fbf8ef')
    textAt('KENYA IN MINIATURE',40,42,20,dark,'left','monospace')
    textAt($('progress-message').textContent,38,110,60)
    g.imageSmoothingEnabled=false
    g.drawImage($('scene'),40,136,1200,405)
    box(40,541,1200,36,'#d5e3d5')
    const progress=1200*elapsed/duration
    box(40,541,progress,36,'#00765d')
    box(37+progress,541,6,36,'#ffb03c')
    const x=40+1200*electionDay/days
    box(x-2,541,4,36,'#ffefbb')
    box(x-108,503,216,38,dark)
    textAt('10 AUG / ELECTION',x,528,18,'white','center','monospace')
    buttons.forEach((button,i)=>{
      const active=button.getAttribute('aria-current')==='true'
      if(active)box(40+i*100,577,100,42,'#dcebdd')
      textAt(button.textContent.toUpperCase(),90+i*100,605,18,dark,'center','monospace')
    })
    textAt($('story').textContent,40,652,26)
    if(canvas.height>672){
      box(40,675,1200,84,'#e9eee1')
      document.querySelectorAll('#extra div').forEach((item,i)=>{
        const color=i===4?'#953b30':dark
        textAt(item.firstElementChild.textContent.toUpperCase(),59+i*240,706,16,color,'left','monospace')
        textAt(item.lastElementChild.textContent,59+i*240,739,21,color)
      })
    }
  }
  return {canvas,paint}
}
function saveFile(blob,extension){
  const a=$('save')
  if(a.href)URL.revokeObjectURL(a.href)
  a.href=URL.createObjectURL(blob)
  a.download='Kenya-2027-'+$('sampleDate').textContent.replaceAll(' ','-')+'.'+extension
  a.hidden=false
  a.click()
}
$('shot').onclick=()=>{
  const card=makeCard()
  card.paint()
  card.canvas.toBlob(blob=>{
    if(blob)saveFile(blob,'png')
    $('notice').textContent=blob?'Screenshot ready.':'Could not save the screenshot.'
  })
}

$('video').onclick=()=>{
  const button=$('video'),notice=$('notice')
  let stream,raf,timer,recorder,failed=false
  const card=makeCard()
  const chunks=[]
  function finish(){
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    stream?.getTracks().forEach(track=>track.stop())
    button.disabled=false
    button.textContent='Download 10 seconds'
  }
  try{
    card.paint()
    stream=card.canvas.captureStream(25)
    const formats=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp8','video/webm']
    const mimeType=formats.find(type=>MediaRecorder.isTypeSupported(type))
    recorder=new MediaRecorder(stream,{mimeType:mimeType||'',videoBitsPerSecond:4500000})
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    recorder.onerror=()=>{
      failed=true
      finish()
      notice.textContent='Recording failed. Try Chrome or Edge.'
    }
    recorder.onstop=()=>{
      if(failed)return
      finish()
      if(!chunks.length){
        notice.textContent='No video was captured. Try another browser.'
        return
      }
      const type=recorder.mimeType||chunks[0].type
      saveFile(new Blob(chunks,{type}),type.includes('mp4')?'mp4':'webm')
      notice.textContent='Video ready. Use Save again if needed.'
    }
    recorder.start(1000)
    button.disabled=true
    notice.textContent='Capturing the city. Keep this tab visible.'
    const start=performance.now()
    let previous=-50
    function capture(now){
      const ms=now-start
      if(ms-previous>=32){
        card.paint()
        previous=ms
        button.textContent='Saving '+Math.max(1,Math.ceil((10000-ms)/1000))+'s...'
      }
      raf=requestAnimationFrame(capture)
    }
    capture(start)
    timer=setTimeout(()=>{
      cancelAnimationFrame(raf)
      if(recorder.state==='recording')recorder.stop()
    },10000)
  }catch{
    finish()
    notice.textContent='Video recording unavailable. Try Chrome or Edge.'
  }
}
