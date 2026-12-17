import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {layout} from './public/petalCoordinates.js'
import {frame,editorRows,count} from './public/model.js'
const {text}=JSON.parse(readFileSync(new URL('./public/message.json',import.meta.url)))
test('Every rose stamp selects the dedication',()=>{
  const {greens,groups}=layout()
  const ids=[...greens.map(g=>g[3]),...groups.flatMap(g=>g.words.map(w=>w.id))]
  const rows=editorRows(Array.from({length:117},()=>({text})))
  assert.equal(ids.length,count)
  assert.ok(ids.every(i=>rows[i+1].includes('I miss you Choti si Madam')))
  assert.equal(frame(25).total,count)
})
test('The quote matches the rose',()=>{
  const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8')
  assert.ok(html.includes('<blockquote>'+text+'</blockquote>'))
  assert.doesNotMatch(html,/i love you/i)
})
