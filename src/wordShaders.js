import {ease,clamp} from './model.js'
import {layout,randomSource} from './petalCoordinates.js'

// Rasterize scripts once at high resolution. Tint groups share an atlas.
function atlas(data,color) {
  const sheet=document.createElement('canvas')
  sheet.width=2048
  sheet.height=1200
  const ctx=sheet.getContext('2d')
  ctx.font='30px Georgia,serif'
  ctx.textBaseline='middle'
  ctx.fillStyle=color
  data.forEach(({text},i)=>ctx.fillText(text,i%4*512+2,Math.floor(i/4)*40+20,505))
  const small=document.createElement('canvas')
  small.width=256
  small.height=240
  const brush=small.getContext('2d')
  brush.imageSmoothingQuality='high'
  brush.drawImage(sheet,0,0,256,240)
  return {sheet,small}
}
export function scene(canvas,data,ratio,map) {
  const ctx=canvas.getContext('2d')
  if(!ctx) throw Error('Canvas is unavailable')
  const {groups,greens}=layout(),rnd=randomSource()
  const colors=['#ff749c','#ffadc0','#fa5785','#ffd3d7','#79f7c0','#b0ffdc']
  const textures=colors.map(c=>atlas(data,c))
  const stars=Array.from({length:115},()=>[rnd()*546,rnd()*620,rnd()*1.5])
  const cloud=Array.from({length:1050},(_,i)=>[rnd()*1080-540,rnd()*800-400,rnd(),i%117])
  const labels=['Я тебя люблю','আমি তোমাকে ভালোবাসি','I Love You','Eu te amo','Maite zaitut','Волим те','Seni seviyorum','Te amo','Ngiyakuthanda','Je t’aime','Ich liebe dich','Aloha au iā ʻoe','मैं तुमसे प्यार करता हूँ','愛してる','Nakupenda']
  ctx.font='30px Georgia,serif'
  const widths=data.map(row=>Math.min(505,ctx.measureText(row.text).width)/512)
  const labelIds=labels.map(text=>data.findIndex(row=>row.text===text))
  function stamp(id,tint,x,y,w,h,angle=0,local=false) {
    const width=widths[id]*w,offset=width/2-w*.28
    if(ctx.globalAlpha>.025)map.add(id,x+offset,y+angle*offset,1,angle,width,h*.85)
    if(local){x=0;y=0}
    if(h<11)ctx.drawImage(textures[tint].small,id%4*64,Math.floor(id/4)*8,64,8,x-w*.28,y-h*.5,w,h)
    else ctx.drawImage(textures[tint].sheet,id%4*512,Math.floor(id/4)*40,512,40,x-w*.28,y-h*.5,w,h)
  }
  return function draw(t) {
    map.reset()
    const scale=Math.min(ratio,Math.max(1,canvas.clientWidth*devicePixelRatio/546))
    if(canvas.width!==Math.round(546*scale)||canvas.height!==Math.round(620*scale)){
      canvas.width=Math.round(546*scale)
      canvas.height=Math.round(620*scale)
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,546,620)
    ctx.fillStyle='#ffecfa'
    for(const [x,y,r] of stars){
      ctx.globalAlpha=.42+.25*Math.sin(t+x)
      ctx.fillRect(x,y,r,r)
    }
    const macro=ease(t,9,11.7)-ease(t,14,16.5)
    const finish=ease(t,23,24.2), bloom=ease(t,4.3,8.1)
    const spin=t*.39+ease(t,8,17)*3
    const pitch=.12+.5*bloom-.49*ease(t,9,12)+.45*ease(t,15,21)-.42*finish
    const cp=Math.cos(pitch),sp=Math.sin(pitch)
    const zoom=1.53+.36*bloom-.59*ease(t,8,9.7)+.38*macro-.04*ease(t,16,18)-.26*finish
    const base=388+38*bloom-166*finish-250*macro
    const cx=273+405*macro
    const visible=ease(t,0,3.7)
    const sin=Math.sin(spin),cos=Math.cos(spin)
    ctx.globalAlpha=.4*ease(t,.6,2.5)
    for(const [x,y,z,id] of greens){
      const depth=z*cos+x*sin
      stamp(id,id%2+4,cx+(x*cos-z*sin)*zoom,base+(sp*depth-y*cp)*zoom,26*zoom,3.4*zoom)
    }
    for(const g of groups){
      g.theta=g.angle+spin
      g.depth=Math.cos(g.theta)*(220-g.layer*24)
    }
    groups.sort((a,b)=>a.depth-b.depth)
    for(const {layer,theta,words,depth} of groups) {
      const s=Math.sin(theta),c=Math.cos(theta)
      const open=ease(t,4.15+.25*layer,6.95+.27*layer)
      ctx.globalAlpha=(.52+.13*c)*(1-.75*macro)
      const tint=(layer+Math.floor(theta-spin+10))%3
      for(let i=0;i<words.length*visible;i++) {
        const {a,b,id,u,v}=words[i]
        const x=a[0]+open*(b[0]-a[0]), y=a[1]+open*(b[1]-a[1]), z=a[2]+open*(b[2]-a[2])
        const d=z*c-x*s
        const k=zoom*(1+d*.00055)
        const px=cx+(x*c+z*s)*k,py=base+(d*sp-y*cp)*k
        if(px< -48||px>590||py< -12||py>632)continue
        const highlight=u>.97||Math.abs(v)>.955
        const angle=-s*(.45+v*.24)+.19*Math.sin(u*5+theta)
        ctx.setTransform(scale,scale*angle,-angle*scale,scale,px*scale,py*scale)
        stamp(id,highlight?3:tint,px,py,(27+layer*.6)*k,4.3*k,angle,true)
      }
      ctx.setTransform(scale,0,0,scale,0,0)
    }
    const fly=1-ease(t,.15,5.7)
    if(fly>0) {
      ctx.globalAlpha=.85*fly
      ctx.shadowBlur=2
      for(const [x,y,z,id] of cloud){
        const green=y>230
        ctx.shadowColor=green?'#25edaf':'#ff4caa'
        const f=fly*(.52+z*.55)
        stamp(id,green?4:1,273+x*f+45*Math.sin(t*1.5+z*15),315+y*f+z*55,(55+175*z**6)*fly,(6+18*z**6)*fly)
      }
      ctx.shadowBlur=0
    }
    if(t>9&&t<16.5){
      const q=ease(t,9,12),out=ease(t,13,16.5)
      ctx.save()
      ctx.translate(247-90*out,354+70*out)
      ctx.rotate(-.63+.59*q+.5*out)
      ctx.scale(.26+q*.84,.26+q*.84)
      ctx.globalAlpha=.72*clamp((t-9)*2)*(1-out)
      ctx.fillStyle='#8fcaaf'
      ctx.font='62px Georgia,serif'
      ctx.textAlign='center'
      const matrix=ctx.getTransform()
      function label(index,x,y,maxWidth){
        const text=labels[index],m=ctx.measureText(text)
        const middle=y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2
        const p=matrix.transformPoint({x,y:middle})
        if(ctx.globalAlpha>.025 && labelIds[index]>=0)
          map.add(labelIds[index],p.x/scale,p.y/scale,matrix.a/scale,matrix.b/scale,
            Math.min(maxWidth,m.width),m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
        ctx.fillText(text,x,y,maxWidth)
      }
      for(let i=-1-Math.floor(5*out);i<=7;i++){
        const j=(i+17+Math.floor(out*4))%labels.length
        const x=65*Math.sin(i*.8+t*.44)-110*out
        label(j,x,60*i,330)
        label((j+8)%15,x-360,60*i+9,345)
        label((j+4)%15,x+360,60*i+9,345)
      }
      ctx.restore()
    }
    ctx.globalAlpha=1
  }
}
