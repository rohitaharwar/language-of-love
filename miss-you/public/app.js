import {installZoom} from './zoom.js'
import {WordMap,installReader} from './reader.js'
import {frame,stages,duration,editorRows,ease} from './model.js'
import {scene} from './wordShaders.js'
const $=s=>document.querySelector(s)
const audio=$('audio'),play=$('#play'),sound=$('#sound'),range=$('input'),code=$('#code')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function button(parent,name,action) {
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=action
  $(parent).append(button)
  return button
}
async function read(file) {
  const response=await fetch(file)
  if(!response.ok) throw Error('Cannot load '+file)
  return file.endsWith('.json')?response.json():response.text()
}
function viewer(data) {
  const rows=editorRows(data)
  let selected=0,previous='',revision=0
  function render(lines,active) {
    const fragment=document.createDocumentFragment()
    const offset=active?Math.max(0,lines.length-9):0
    lines.slice(offset).forEach((line,index)=>{
      const i=index+offset
      const row=document.createElement('div'),num=document.createElement('span')
      row.dataset.line=i+1
      row.dataset.content=line
      if(active&&i>0&&i<=data.length&&line.trim())row.dataset.translation=i-1
      num.textContent=i+1
      row.append(num)
      for(const chunk of line.split(/("[^"]*")/g)){
        if(chunk.startsWith('"')&&!['"lang"','"text"'].includes(chunk)){
          const value=document.createElement('i')
          value.textContent=chunk
          row.append(value)
        } else row.append(chunk)
      }
      if(active&&i===lines.length-1)row.className='current'
      if(line.trim().startsWith('//'))row.classList.add('note')
      fragment.append(row)
    })
    code.replaceChildren(fragment)
    if(active){code.scrollLeft=0;code.scrollTop=code.scrollHeight}
    else code.scrollTop=0
    $('#location').textContent='Ln '+lines.length+', Col '+(lines.at(-1).length+1)
  }
  const files=['messages.json','petalCoordinates.js','wordShaders.js']
  const tabs=files.map((file,i)=>button('#files',file,async()=>{
    const ticket=++revision
    selected=i
    previous=''
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    $('#format').textContent=i?'JavaScript':'JSON'
    if(!i)return update(current)
    code.textContent='Loading…'
    try {
      const source=await read(file)
      if(revision===ticket)render(source.trimEnd().split('\n'),false)
    } catch {if(revision===ticket)code.textContent='File unavailable. Select again to retry.'}
  }))
  tabs[0].setAttribute('aria-pressed','true')
  function update(t) {
    if(selected)return
    const pos=Math.min(121,t<14?1+t*8.45:t<19?119.3+(t-14)*.14:120+(t-19)/2)
    const n=Math.min(120,Math.floor(pos)),line=rows[n].slice(0,Math.ceil((pos-n)*rows[n].length))
    if(previous===n+line)return
    previous=n+line
    render([...rows.slice(0,n),line],true)
  }
  return update
}
let current=0
async function start(){
  const {text}=await read('message.json')
  if(typeof text!=='string'||!text.trim()||text.length>60)throw Error('Invalid message')
  const data=Array.from({length:117},()=>({lang:'For you',text}))
  const map=new WordMap(),view={z:1,x:0,y:0},canvas=$('canvas')
  const update=viewer(data), draw=scene(canvas,data,2,map)
  let playing=false,music=false,origin=0,raf,last=-1
  const clear=installReader(canvas,map,data,pause,view)
  installZoom([canvas],view,pause,()=>{
    canvas.style.transform='translate('+view.x/5.46+'%,'+view.y/6.2+'%) scale('+view.z+')'
  })
  const markers=stages.map(([label,t],i)=>{
    const node=button('#stages',label,()=>seek(t))
    node.style.setProperty('--light',['#ff92b2','#8cffdd','#ff829f','#fff'][i])
    return node
  })
  function paint(){
    const {time,total,stage}=frame(current)
    update(time)
    draw(time)
      $('#total').textContent=total.toLocaleString('en-US')
      $('#stats').style.opacity=1-ease(time,23,23.9)
      $('blockquote').style.opacity=ease(time,23.4,24.45)
      $('#stats').style.visibility=time>=23.9?'hidden':'visible'
      $('blockquote').style.visibility=time<=23.4?'hidden':'visible'
    $('time').textContent='00:'+String(Math.floor(time)).padStart(2,'0')
    range.value=time
    range.style.setProperty('--p',time*4+'%')
    markers.forEach((m,i)=>{
      m.classList.toggle('lit',i<=stage)
      m.setAttribute('aria-current',i===stage?'step':'false')
    })
  }
  function status(){
    const label=playing?'Pause':current>=duration?'Replay':'Play'
    play.title=label
    play.setAttribute('aria-label',label)
    play.textContent=playing?'❚❚':current>=duration?'↻':'▶︎'
    sound.setAttribute('aria-pressed',String(music))
    sound.textContent=music?'♬':'♫'
  }
  function pause(){
    playing=false
    cancelAnimationFrame(raf)
    audio.pause()
    status()
  }
  function syncMusic(){
    if(!music||!playing)return audio.pause()
    audio.currentTime=current
    audio.play().catch(error=>{
      if(error.name==='AbortError')return
      music=false
      status()
      $('#message').textContent='Music unavailable. Tap ♫ to retry.'
      setTimeout(()=>$('#message').textContent='',3000)
    })
  }
  function tick(now){
    if(!playing)return
    if(now-last>=32){
      current=Math.min(duration,Math.max(0,(now-origin)/1000))
      paint()
      last=now
    }
    if(current>=duration)return pause()
    raf=requestAnimationFrame(tick)
  }
  function seek(t){
    clear()
    current=t
    origin=performance.now()-current*1000
    if(t>=duration)pause()
    syncMusic()
    paint()
    status()
  }
  function toggle(){
    if(playing)return pause()
    playing=true
    seek(current>=duration?0:current)
    raf=requestAnimationFrame(tick)
  }
  range.oninput=()=>seek(range.valueAsNumber)
  play.onclick=toggle
  $('#bloom').onclick=()=>{pause();seek(21)}
  sound.onclick=()=>{
    music=!music
    if(music&&!playing)return toggle()
    syncMusic()
    status()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  motion.onchange=()=>{if(motion.matches)seek(duration)}
  new ResizeObserver(paint).observe(canvas.parentElement)
  $('#message').textContent=''
  if(motion.matches)seek(duration)
  else toggle()
}
start().catch(error=>{
  console.error(error)
  $('#message').textContent='Unable to load flower. '
  button('#message','Retry',()=>location.reload())
})
