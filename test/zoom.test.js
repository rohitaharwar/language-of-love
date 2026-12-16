import test from 'node:test'
import assert from 'node:assert/strict'
import {bound,rescale,levels,interpolate} from '../src/zoom.js'
test('zoom keeps selected coordinates fixed',()=>{
  const v=rescale({x:0,y:0,z:1},2,170,220)
  assert.equal(v.x+170*v.z,170)
  assert.equal(v.y+220*v.z,220)
})
test('pan stays within image, zoom out centers, reset clears offsets',()=>{
  assert.deepEqual(bound(2,-900,60),{z:2,x:-546,y:0})
  assert.deepEqual(bound(.75,12,65),{z:.75,x:68.25,y:77.5})
  for(const z of levels)assert.deepEqual(rescale(bound(z,-99,-50),1),{z:1,x:0,y:0})
})
test('zoom eases smoothly without moving a selected word',()=>{
  const from=bound(1,0,0),to=rescale(from,4,90,210)
  let previous=0
  for(let i=0;i<=50;i++){
    const v=interpolate(from,to,i/50)
    assert.ok(v.z>previous)
    assert.ok(Math.abs(v.x+90*v.z-90)<1e-7)
    assert.ok(Math.abs(v.y+210*v.z-210)<1e-7)
    previous=v.z
  }
  assert.deepEqual(interpolate(from,to,1.1),to)
})
