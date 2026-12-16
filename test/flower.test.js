import test from 'node:test'
import assert from 'node:assert/strict'
import {validate,editorRows,frame,count,ease} from '../src/model.js'
import {layout} from '../src/petalCoordinates.js'
import data from '../src/languageData.json' with {type:'json'}
test('all languages generate a valid JSON display before the epilogue',()=>{
  const rows=editorRows(validate(data))
  assert.equal(rows.length,121)
  assert.deepEqual(JSON.parse(rows.slice(0,119).join('\n')),data)
  assert.match(rows.at(-1),/22,186/)
})
test('invalid translations fail before rendering',()=>{
  for(const input of [null,[],[...data.slice(1),data[1]],[...data.slice(1),{lang:'test',text:' '}]])
    assert.throws(()=>validate(input))
})
test('seeking clamps and selects the correct stage',()=>{
  assert.equal(frame(-5).time,0)
  assert.equal(frame(33).time,25)
  assert.deepEqual([0,2,5,24].map(t=>frame(t).stage),[0,1,2,3])
  assert.throws(()=>frame(NaN))
  assert.equal(ease(5,0,10),.5)
})
test('timeline reproduces recorded count milestones',()=>{
  assert.deepEqual([0,2,4,6,8,10,12].map(t=>frame(t).total),[1344,12398,20035,21747,22093,22184,22186])
})
test('flower contains 22,186 finite placements across all languages',()=>{
  const {groups,greens}=layout()
  const words=groups.flatMap(g=>g.words)
  assert.equal(words.length+greens.length,count)
  assert.equal(new Set(words.map(w=>w.id)).size,117)
  assert.ok(words.every(w=>[...w.a,...w.b].every(Number.isFinite)))
  assert.ok(greens.flat().every(Number.isFinite))
})
