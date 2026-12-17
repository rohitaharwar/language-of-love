import {count} from './model.js'
export function randomSource(seed=117) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Local coordinates: x across the petal, y upward, z away from its axis.
export function petal(layer,u,v,open) {
  const l=layer/5, length=215-114*l
  const width=(113-66*l)*Math.pow(Math.sin(Math.PI*u),.53)
  const tilt=.24+.86*l+.40*Math.cos(u*Math.PI)-.09*v*v
  const radial=17+u*length*Math.cos(tilt)+10*Math.sin(u*3.14)
  const height=length*u*Math.sin(tilt)+70*u+12*v*v*u+3*Math.sin(10*v+layer)*u**4
  const bud=8+62*Math.sin(u*2.7)*(1-.75*l)
  return [v*width*(.61+.39*open), (1-open)*(u*175+12*l)+height*open, bud+(radial-bud)*open]
}
export function layout() {
  const rnd=randomSource(), groups=[]
  for(let layer=0;layer<6;layer++) {
    const petals=9-layer
    for(let j=0;j<petals;j++) {
      const angle=2*Math.PI*j/petals+layer*2.4
      const words=[]
      // 39 petals × 502 phrases = 19,578.
      for(let k=0;k<502;k++){
        const u=Math.sqrt((k+.5)/502), v=rnd()*2-1
        words.push({a:petal(layer,u,v,0),b:petal(layer,u,v,1),id:Math.floor(rnd()*117),u,v})
      }
      groups.push({angle,layer,words})
    }
  }
  const greens=[]
  for(let i=0;i<count-19578;i++) {
    const stem=i<808, leaf=Math.floor((i-808)/600)
    const u=stem?i/808:((i-808)%600)/600,v=rnd()*2-1
    const angle=stem?u*1793:[.3,2.35,4.23][leaf]
    const r=stem?4:125*u, w=stem?0:42*Math.sin(Math.PI*u)*v
    const y=stem?-342*u:-116-85*leaf+54*u+14*Math.sin(u*Math.PI)-12*v*v
    greens.push([r*Math.cos(angle)-y*y*.00023+w*Math.sin(angle),y,r*Math.sin(angle)-w*Math.cos(angle),i%117])
  }
  return {groups,greens}
}
