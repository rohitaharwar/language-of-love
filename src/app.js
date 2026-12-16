import {installZoom} from './zoom.js'
import {WordMap,installReader} from './reader.js'
import {frame,stages,validate,duration,editorRows,ease} from './model.js'
import {scene} from './wordShaders.js'
const $=s=>document.querySelector(s)
const video=$('video'),play=$('#play'),sound=$('#sound'),range=$('input'),code=$('#code')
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
  const files=['languageData.json','petalCoordinates.js','wordShaders.js']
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
  const [data,settings]=await Promise.all([read('languageData.json'),read('settings.json')])
  const map=new WordMap(),view={z:1,x:0,y:0},canvas=$('canvas')
  const update=viewer(validate(data))
  const filmWindow=$('.film-window'),filmStats=$('.film-stats'),filmQuote=$('.film-quote')
  filmWindow.prepend($('#interactive header').cloneNode(true))
  let live=false,draw=null,raf,last=-1
  const pause=()=>video.pause()
  const clear=installReader(canvas,map,data,pause,view)
  function transform(){
    const effect='translate('+view.x/5.46+'%,'+view.y/6.2+'%) scale('+view.z+')'
    canvas.style.transform=$('.recording').style.transform=effect
  }
  installZoom([canvas,$('#original')],view,pause,transform)
  const markers=stages.map(([label,t],i)=>{
    const node=button('#stages',label,()=>seek(t))
    node.style.setProperty('--light',['#ff92b2','#8cffdd','#ff829f','#fff'][i])
    return node
  })
  const wide=matchMedia('(min-width: 900px) and (min-aspect-ratio: 6/5)')
  wide.addEventListener('change',()=>choose(live))
  function paint(){
    const {time,total,stage}=frame(video.currentTime)
    current=time
    update(time)
    if(!live){
      $('#filmTotal').textContent=total.toLocaleString('en-US')
      filmStats.hidden=time>=23.92
      filmQuote.hidden=time<23.36
    }
    if(live){
      draw(time)

      $('#total').textContent=total.toLocaleString('en-US')
      $('#stats').style.opacity=1-ease(time,23,23.9)
      $('blockquote').style.opacity=ease(time,23.4,24.45)
      $('#stats').style.visibility=time>=23.9?'hidden':'visible'
      $('blockquote').style.visibility=time<=23.4?'hidden':'visible'
    }
    $('time').textContent='00:'+String(Math.floor(time)).padStart(2,'0')
    range.value=time
    range.style.setProperty('--p',time*4+'%')
    markers.forEach((m,i)=>{
      m.classList.toggle('lit',i<=stage)
      m.setAttribute('aria-current',i===stage?'step':'false')
    })
  }
  function choose(interactive,full=false){
    $('main').classList.toggle('full-video',full)
    live=interactive
    document.querySelector("main").classList.toggle("is-live",live)
    $('#interactive').hidden=!live
    clear()
    filmWindow.hidden=live
    $('#film').setAttribute('aria-pressed',String(!live&&!full))
    $('#full').setAttribute('aria-pressed',String(full))
    $('#live').setAttribute('aria-pressed',String(live))
    if(live&&!draw)draw=scene(canvas,data,settings.ratio,map)
    paint()
  }
  $('#film').onclick=()=>choose(false)
  $('#full').onclick=()=>choose(false,true)
  $('#live').onclick=()=>choose(true)
  function status(){
    const replay=video.ended||video.currentTime>=duration
    const label=video.paused?(replay?'Replay':'Play'):'Pause'
    play.title=label
    play.setAttribute('aria-label',label)
    play.textContent=video.paused?(replay?'↻':'▶︎'):'❚❚'
    sound.setAttribute('aria-pressed',String(!video.muted))
    sound.textContent=video.muted?'♫':'♬'
  }
  function tick(now){
    if(video.paused)return
    if(now-last>=32){paint();last=now}
    raf=requestAnimationFrame(tick)
  }
  function seek(t){
    clear()
    if(t>=duration)pause()
    video.currentTime=Math.min(t,video.duration||duration)
    paint()
    status()
  }
  function toggle(){
    if(!video.paused)return pause()
    clear()
    if(video.ended||video.currentTime>=duration)video.currentTime=0
    video.play().catch(error=>{
      if(error.name!=='AbortError')$('#message').textContent='Press Play to start playback.'
    })
  }
  video.onplay=()=>{
    $('#message').textContent=''
    status()
    cancelAnimationFrame(raf)
    raf=requestAnimationFrame(tick)
  }
  video.onpause=video.onended=video.onseeked=()=>{paint();status()}
  range.oninput=()=>seek(range.valueAsNumber)
  play.onclick=$('#original').onclick=toggle
  $('#original').onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();toggle()}
  }
  sound.onclick=()=>{
    video.muted=!video.muted
    if(!video.muted&&video.paused)toggle()
    status()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  motion.onchange=()=>{if(motion.matches)seek(duration)}
  new ResizeObserver(()=>{if(live)paint()}).observe(canvas.parentElement)
  video.onerror=()=>{$('#message').textContent='Recording unavailable. Refresh to retry.'}
  if(video.error) return video.onerror()
  if(!video.readyState)await new Promise(resolve=>video.onloadedmetadata=resolve)
  $('#message').textContent=''
  status()
  if(motion.matches||!settings.autoplay)seek(duration)
  else toggle()
}
start().catch(error=>{
  console.error(error)
  $('#message').textContent='Unable to load flower. '
  button('#message','Retry',()=>location.reload())
})
