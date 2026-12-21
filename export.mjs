import fs from 'node:fs'
import assert from 'node:assert/strict'
import {examples,decide} from './site/engine.mjs'
const data=[]
for(let x of examples){
 let {receipt:r,verdict:v,calls,quality}=JSON.parse(fs.readFileSync('../private/'+x.ticket+'.json'))
 const trace=r.messages.map(m=>typeof m.output==='string'?JSON.parse(m.output):m.output)
 assert.deepEqual(trace,v.trace)
 assert.equal(v.result,x.expected);assert.equal(trace.length,3)
 let policies=trace.map(q=>q.policy)
 let y={...x};delete y.expected
 assert.deepEqual(decide(y,policies),v)
 data.push({x:y,trace,result:v.result,ms:calls[1].ms,quality,recorded:r.messages.map(m=>m.created_at),tools:calls.map(m=>m.name)})
}
let p=data[0].trace.map(v=>v.policy)
assert.throws(()=>decide(examples[0],p.slice(1)))
assert.throws(()=>decide({...examples[0],amount:-1},p))
for(let x of examples){let a={...x,quotes:2,minutes:60,sign:true};assert.equal(decide(a,p).result,'Release')}
console.log('PASS',data.length,'remote conversation readbacks ·',data.length*3,'stored decisions · exact trace comparisons, boundary, missing evidence, replay')
const text=JSON.stringify(data,null,1)
assert(!/mko_tkn_|@|https:|[a-f0-9]{8}-[a-f0-9]{4}-/.test(text))
fs.writeFileSync('site/data.js','window.ledger='+text)
