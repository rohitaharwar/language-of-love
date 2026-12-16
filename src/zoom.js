export const levels=[.75,1,1.25,1.5,2,2.5,3,4]
export function bound(z,x,y){
  const limit=(v,size)=>Math.min(0,Math.max(size*(1-z),v))
  return z<=1?{z,x:273*(1-z),y:310*(1-z)}:{z,x:limit(x,546),y:limit(y,620)}
}
export function rescale(view,z,fx=273,fy=310){
  return bound(z,fx-(fx-view.x)*z/view.z,fy-(fy-view.y)*z/view.z)
}
export function interpolate(start,end,fraction){
  if(fraction>=1)return end
  if(fraction<=0)return start
  const t=fraction*fraction*(3-2*fraction)
  const mix=(a,b)=>a+(b-a)*t
  return bound(mix(start.z,end.z),mix(start.x,end.x),mix(start.y,end.y))
}
export function installZoom(surfaces,view,pause,draw){
  const minus=document.querySelector('#minus'),plus=document.querySelector('#plus')
  const reset=document.querySelector('#reset'),pin=document.querySelector('#pin')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let drag=null,moved=false,animation=0,target={...view}
  function finish(){
    if(!animation)return
    cancelAnimationFrame(animation)
    animation=0
    update(target)
  }
  function transition(next){
    cancelAnimationFrame(animation)
    animation=0
    target=next
    pause()
    if(reduced.matches)return update(next)
    const from={...view},start=performance.now()
    function tick(now){
      const fraction=(now-start)/230
      update(interpolate(from,next,fraction))
      animation=fraction<1?requestAnimationFrame(tick):0
    }
    animation=requestAnimationFrame(tick)
  }
  function update(next){
    if(!pin.hidden){
      const x=(parseFloat(pin.style.left)*5.46-view.x)/view.z*next.z+next.x
      const y=(parseFloat(pin.style.top)*6.2-view.y)/view.z*next.z+next.y
      pin.style.left=x/5.46+'%'
      pin.style.top=y/6.2+'%'
      pin.hidden=x<0||y<0||x>546||y>620
    }
    document.querySelector('#zoomTip').textContent=next.z>1?'Drag to pan':'Zoom view'
    document.querySelector('.scene').classList.toggle('magnified',next.z>1)
    Object.assign(view,next)
    reset.textContent=Math.round(view.z*100)+'%'
    reset.setAttribute('aria-label',reset.textContent+' zoom. Reset view')
    minus.disabled=view.z===levels[0]
    plus.disabled=view.z===levels.at(-1)
    for(const surface of surfaces)surface.classList.toggle('pan',view.z>1)
    document.documentElement.style.setProperty('--reader-size',Math.max(19,Math.min(40,22*view.z))+'px')
    document.documentElement.style.setProperty('--text-zoom',String(Math.min(2,Math.max(.95,view.z))))
    draw()
  }
  function change(step){
    const z=levels[levels.indexOf(target.z)+step]
    if(!z)return
    const focus=pin.hidden?[273,260]:[parseFloat(pin.style.left)*5.46,parseFloat(pin.style.top)*6.2]
    transition(rescale(view,z,...focus))
  }
  minus.onclick=()=>change(-1)
  plus.onclick=()=>change(1)
  reset.onclick=()=>transition(bound(1,0,0))
  document.querySelector('nav').addEventListener('pointerdown',finish,true)
  document.querySelector('nav').addEventListener('keydown',finish,true)
  for(const canvas of surfaces){
  canvas.addEventListener('keydown',e=>{
    if(!['+','=','-','0'].includes(e.key))finish()
    if(e.ctrlKey||e.metaKey)return
    if(['+','=','-','0'].includes(e.key)){
      e.preventDefault()
      if(e.key==='0')reset.click()
      else change(e.key==='-'?-1:1)
    }
    if(e.altKey&&e.key.startsWith('Arrow')&&view.z>1){
      e.preventDefault()
      e.stopImmediatePropagation()
      finish()
      pause()
      const {z,x,y}=view
      update(bound(z,x+({ArrowLeft:40,ArrowRight:-40}[e.key]||0),y+({ArrowUp:40,ArrowDown:-40}[e.key]||0)))
    }
  },true)
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    finish()
    moved=false
    if(view.z<=1)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.x,top:view.y}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!moved&&Math.hypot(dx,dy)<5)return
    pause()
    moved=true
    update(bound(view.z,drag.left+dx*546/canvas.clientWidth,drag.top+dy*620/canvas.clientHeight))
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  canvas.addEventListener('click',e=>{
    if(moved&&e.detail){e.stopImmediatePropagation();moved=false}
  },true)
  }
}
