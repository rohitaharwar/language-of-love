// One buffer per scene. Each row stores a center, axis, half extents and data ID.
export class WordMap {
  constructor(capacity=24000) {
    this.values=new Float32Array(capacity*7)
    this.reset()
  }
  reset(){ this.end=0 }
  add(id,x,y,a,b,w,h){
    const v=this.values, i=this.end
    v[i]=x; v[i+1]=y; v[i+2]=a; v[i+3]=b
    v[i+4]=w/2; v[i+5]=h/2; v[i+6]=id
    this.end+=7
  }
  find(x,y,padding=0){
    let best=padding*padding, result=null
    const v=this.values
    // Invert the rotation and scale. Prefer a direct hit in the topmost layer.
    for(let i=this.end-7;i>=0;i-=7){
      const dx=x-v[i],dy=y-v[i+1],a=v[i+2],b=v[i+3],s=a*a+b*b
      const u=Math.max(0,Math.abs(dx*a+dy*b)/s-v[i+4])
      const w=Math.max(0,Math.abs(dy*a-dx*b)/s-v[i+5])
      const distance=(u*u+w*w)*s
      if(distance===0)return v[i+6]
      if(distance<best){result=v[i+6];best=distance}
    }
    return result
  }
}

export function installReader(canvas,map,data,pause,view){
  const output=document.querySelector('#reading'),pin=document.querySelector('#pin')
  const hint='Tap a phrase on the flower to read it'
  let x=273,y=310
  function clear(){
    pin.hidden=true
    output.textContent=document.querySelector('#interactive').hidden?'Select a translation below to read it':hint
  }
  function show(label,text){
    pause()
    pin.hidden=true
    const title=document.createElement('span'),phrase=document.createElement('bdi')
    title.textContent=label
    phrase.textContent=text
    output.replaceChildren(title,phrase)
  }
  function point(){
    pin.style.left=x/546*100+'%'
    pin.style.top=y/620*100+'%'
    pin.hidden=false
  }
  function select(padding){
    const id=map.find((x-view.x)/view.z,(y-view.y)/view.z,padding/view.z)
    if(id===null)show('No text here','Try a phrase or a petal.')
    else show(data[id].lang,data[id].text)
    point()
  }
  canvas.addEventListener('click',event=>{
    const rect=canvas.parentElement.getBoundingClientRect()
    if(event.detail){
      x=(event.clientX-rect.left)*546/rect.width
      y=(event.clientY-rect.top)*620/rect.height
    }
    select((event.pointerType==='touch'?5:2)*546/rect.width)
  })
  canvas.addEventListener('keydown',event=>{
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[event.key]
    if(direction){
      event.preventDefault()
      const step=event.shiftKey?1:12
      x=Math.min(546,Math.max(0,x+direction[0]*step))
      y=Math.min(620,Math.max(0,y+direction[1]*step))
      select(2)
    } else if(event.key==='Enter'||event.key===' '){
      event.preventDefault()
      select(2)
    } else if(event.key==='Escape')clear()
  })
  document.querySelector('#code').addEventListener('click',event=>{
    const row=event.target.closest('[data-line]')
    if(!row)return
    const item=data[row.dataset.translation]
    if(item)show(item.lang,item.text)
    else show('Line '+row.dataset.line,row.dataset.content.trim()||'No text here')
  })
  for(const [selector,title] of [['h1','Caption'],['blockquote','Quote'],['#stats','Progress']]){
    const node=document.querySelector(selector)
    node.onclick=()=>show(title,node.innerText.replaceAll('\n',' '))
  }
  clear()
  return clear
}
