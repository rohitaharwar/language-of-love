import test from 'node:test'
import assert from 'node:assert/strict'
import {WordMap} from '../src/reader.js'

test('topmost phrase wins, including ID zero',()=>{
  const m=new WordMap()
  m.add(25,100,100,1,0,100,10)
  m.add(0,100,100,1,0,10,10)
  assert.equal(m.find(100,100),0)
  assert.equal(m.find(130,100),25)
})
test('rotated and scaled words reject empty corners',()=>{
  const m=new WordMap()
  m.add(3,100,100,1,1,40,4)
  assert.equal(m.find(118,118),3)
  assert.equal(m.find(118,82),null)
})
test('touch padding chooses the closest word and respects empty space',()=>{
  const m=new WordMap()
  m.add(1,20,20,1,0,10,4)
  m.add(2,35,20,1,0,10,4)
  assert.equal(m.find(26,20,5),1)
  assert.equal(m.find(50,20,5),null)
  m.reset()
  assert.equal(m.find(20,20),null)
})
