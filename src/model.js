export const duration = 25, count = 22186
export const stages = [['bud',0], ['stem',1.4], ['bloom',5], ['quote',23.4]]
export const clamp = x => Math.min(1, Math.max(0,x))
export function ease(t,a,b) {
  const u = clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
export function validate(data) {
  if (!Array.isArray(data) || data.length!==117 ||
      data.some(row=>!['lang','text'].every(k=>typeof row?.[k]==='string' && row[k].trim() && row[k].length<=100)) ||
      new Set(data.map(row=>row.lang)).size!==117) throw Error('Expected 117 distinct languages with translations.')
  return data
}
export function frame(t) {
  if(!Number.isFinite(t)) throw Error('Invalid playback time')
  const time=duration*clamp(t/duration)
  const points=[[0,1344],[2,12398],[4,20035],[6,21747],[8,22093],[10,22184],[11,22186],[26,22186]]
  const i=points.findIndex(([x])=>x>time)
  const [a,n]=points[i-1], [b,m]=points[i]
  return {time,total:Math.round(n+(m-n)*(time-a)/(b-a)),stage:stages.findLastIndex(([,s])=>s<=time)}
}
export function editorRows(data) {
  return ['[',...data.map((row,i)=>'  '+JSON.stringify(row).replaceAll('":','": ').replace('","','", "')+(i===data.length-1?'':',')),']','','// 117 languages → 22,186 sentences → one flower']
}
