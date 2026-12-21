import {examples,decide} from './site/engine.mjs'
import {rules} from './policy.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const receipt=JSON.parse(fs.readFileSync('site/data.js','utf8').slice('window.ledger='.length))
for(let x of examples){
 const r=receipt.find(r=>r.x.ticket===x.ticket)
 assert.equal(r.result,x.expected);assert.deepEqual(decide(x,rules).trace,r.trace)
}
assert.equal(receipt.filter(r=>r.result==='Release').length,5)
assert.equal(decide({...examples[1],prior:440},rules).result,'Release')
assert.equal(decide({...examples[1],prior:441},rules).result,'Sign off')
assert.equal(decide({...examples[2],minutes:29},rules).result,'Delivery')
assert.throws(()=>decide(examples[1],rules.slice(1)))
console.log('12 tickets, 36 checks, 5 released, 7 held. Policy boundaries and missing policy checks passed.')
import {checkpoint,checkTicket} from './site/chain.mjs'
import {record} from './site/handoff.mjs'
const {actions,calls,split,artifactBytes}=record.proof
for (const r of receipt){
 checkTicket(r)
 assert.equal(r.tools.length,record.times[r.x.ticket].length)
 assert(record.times[r.x.ticket].every(v=>Number.isInteger(v)&&v>=0))
}
const row=receipt.find(r=>r.x.ticket==='SD-107')
assert.equal(calls[split].name,'conversation_get')
assert.deepEqual(checkpoint(row,[],{desk:'Stage manager'}),actions[0])
assert.deepEqual(checkpoint(row,[actions[0]],{desk:'Producer'}),actions[1])
assert.equal(actions[0].outcome,'Sign off')
assert.equal(actions[1].outcome,'Release')
assert.throws(()=>checkpoint(row,[{...actions[0],new:'incorrect'}],{desk:'Producer'}))
assert.throws(()=>checkpoint(row,[actions[0]],{desk:'Stage manager'}))
assert.throws(()=>checkTicket({...row,result:'Release'}))
const artifact=fs.readFileSync('site/SD-107.json')
assert.equal(artifact.length,artifactBytes)
assert.deepEqual(JSON.parse(artifact),{simulation:true,ticket:row.x,actions})
console.log('Two-process resume verified. Wrong state, duplicate approval and mismatched receipts rejected.')

import {reconstruct} from './site/receipt.mjs'
const night=JSON.parse(fs.readFileSync('site/night.json'))
const {manifest:close,receipts:bills}=night.ledger
const match=(rows=bills,over={},manifest=close)=>reconstruct(manifest,rows,{...night.ticket,...over},night.policies)
assert(night.distinctConversations && night.simulation)
assert(night.close.some(call=>call.name==='memory_add'))
assert(night.review.some(call=>call.name==='artifact_get'))
assert(night.review.filter(call=>call.name==='context_search').length===2)
assert.deepEqual(match(),night.recorded)
assert.equal(match().prior,465)
assert.equal(match().total,775)
assert.equal(match().result,'Sign off')
assert.equal(match().ignored,2)
assert.equal(match(bills,{amount:285}).result,'Release')
assert.equal(match(bills,{amount:286}).result,'Sign off')
assert.equal(match(bills,{sign:true}).result,'Release')
assert.equal(match([...bills,bills[1]]).prior,465)
assert.equal(match([...bills,bills[1]]).duplicates,1)
assert.equal(match([...bills].reverse()).total,775)
assert.throws(()=>match(bills.slice(1)),/missing/)
assert.throws(()=>match([...bills,{...bills[1],amount:250}]),/Conflicting/)
assert.throws(()=>match(bills,{prior:0}),/prefilled/)
assert.throws(()=>match(bills,{show:'Night03'}),/Wrong shift/)
assert.throws(()=>match(bills,{}, {...close,closed:false}),/Unconfirmed/)
assert.throws(()=>match(bills,{}, {...close,ids:['R17','R17']}),/Unconfirmed/)
for(const change of [{currency:'EUR'},{amount:1.1},{amount:-2},{id:'R21'},{status:'void'}]){
 assert.throws(()=>match([{...bills[0],...change},...bills.slice(1)]))
}
for(let n=1;n<=500;n++){
 const approval=match(bills,{amount:n})
 assert.equal(approval.result,n>285?'Sign off':'Release')
}
console.log('SD-102 reconstructed from two receipts. Checked 500 prices, exclusions, duplicates, missing receipts and conflicting amounts.')
