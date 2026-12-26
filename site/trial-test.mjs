import fs from 'node:fs'
import assert from 'node:assert/strict'
import {deal,mark,options,verifyCapture} from './trial.mjs'
const original=JSON.parse(fs.readFileSync(new URL('./night.json',import.meta.url)))
const before=JSON.stringify(original)
let n=0
const truth=['Sign off','Release','Release','Review','Sign off','Release']
const sums=[775,750,750,undefined,751,775]
for(let i=0;i<6;i++){
 const d=deal(original,i)
 assert.equal(d.answer,truth[i]);assert.equal(d.outcome?.total,sums[i])
 let passes=0
 for(let k=0;k<2**d.receipts.length;k++)for(const a of options){
  const pick=d.receipts.map((r,j)=>j).filter(j=>k>>j&1)
  const ids=pick.map(j=>d.receipts[j].id).sort().join(',')
  const right=ids===(i===3?'R17':'R17,R18')&&a===truth[i]
  const grade=mark(d,pick,a)
  assert.equal(right,grade.correct);assert.equal(!grade.why.length,grade.proof);n++
  if(right)passes++
 }
 assert.equal(passes,i===2?2:1)
 assert.throws(()=>mark(d,[0,0],'Review'))
 assert.throws(()=>mark(d,[0],'Skip'))
}
assert.equal(before,JSON.stringify(original))
const mutations=[
 d=>d.ticket.item='Other item',d=>d.close.splice(0,2,{name:'conversation_create|artifact_put',ms:4}),
 d=>d.ledger.receipts[2].amount='180',d=>d.ledger.receipts[3].amount=[90],
 d=>d.review.splice(1,2,{name:'context_search|artifact_get',ms:10}),d=>d.close[0].name=['conversation_create'],
 d=>d.ticket.amount=300,d=>d.close.splice(1,1),d=>d.review[1].name='missing',d=>d.ledger.receipts[1].amount++,d=>d.ledger.receipts[3].currency='GBP',d=>d.recorded.total--,d=>d.review[0].ms=-1,d=>d.distinctConversations=false,d=>d.policies.pop(),d=>d.ledger.manifest.closed=false]
for(const mutate of mutations){const d=structuredClone(original);mutate(d);assert.throws(()=>verifyCapture(d))}
console.log('PASS',n,'selections including duplicate scans, missing evidence, recovery, approval, 750 / 751 boundaries. All',mutations.length,'tampered fixtures stopped.')
