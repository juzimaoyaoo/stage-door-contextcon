import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resume} from './site/continuity.mjs'
const capture=JSON.parse(readFileSync('site/relay.json'))
const clean=JSON.stringify(capture)
const start=resume(capture)
const resumed=state=>resume(capture,JSON.parse(JSON.stringify(state.document)))
const after=(...steps)=>steps.reduce((s,a)=>s.next(a),start)
// Frozen reference model independent of Stage Door decision code.
// Evaluate every reachable prefix, repeated action and JSON checkpoint.
let states=0,rejections=0,releases=0,wrongCarry=0
function explore(state,actions){
 const split=actions.indexOf('revise')
 const active=actions.slice(split+1)
 const lost=actions.includes('lose')&&!actions.includes('recover')
 const needs=lost?['Recover revision 2']:[...active.includes('quote')?[]:['Buyer'],...active.includes('approve')?[]:['Producer']]
 assert.deepEqual(state.blocks,needs)
 assert.equal(state.clear,needs.length===0)
 assert.equal(state.total,lost?null:split<0?751:752)
 assert.equal(state.version,split<0?2:3)
 assert.deepEqual(resumed(state).document,state.document)
 assert.deepEqual(resumed(state).blocks,needs)
 if(state.clear)releases++
 if(!lost && split>=0 && actions.includes('quote') && actions.includes('approve') && !state.clear)wrongCarry++
 states++
 const original=JSON.stringify(state.document)
 for(const action of ['lose','recover','revise','approve','quote']){
   const valid=lost?action==='recover':
     action==='recover'?false:action==='lose'?!actions.includes('lose')&&split<0:
       action==='revise'?split<0:!active.includes(action)
   if(valid)explore(state.next(action),[...actions,action])
   else {assert.throws(()=>state.next(action));rejections++}
   assert.equal(JSON.stringify(state.document),original)
 }
}
explore(start,[])
const release=after('quote','approve'),stale=release.next('revise')
assert(release.clear);assert.equal(release.total,751)
assert.deepEqual(stale.blocks,['Buyer','Producer']);assert.equal(stale.total,752)
assert.equal(stale.next('approve').clear,false)
assert.equal(stale.next('approve').next('quote').clear,true)
assert.equal(after('approve','lose','recover','quote').clear,true)
const faults=[x=>x.ticket='SD-107',x=>x.format='other',x=>x.baseRevision=1,x=>x.simulation=false,
 x=>x.events[0].total++,x=>x.events[1].detail='approved',x=>x.events[2].blocks.pop(),
 x=>x.events[0].version=3,x=>x.events[2].action='approve',x=>x.events.push(x.events[2]),
 x=>x.events.reverse(),x=>x.events[0].unrelated=true,x=>x.events[1].action='transfer',
 x=>x.events.push(...x.events,...x.events),x=>x.signed=true,x=>x.events='bad']
for(const fault of faults){
 const doc=structuredClone(stale.document);fault(doc);assert.throws(()=>resume(capture,doc))
}
const fork=after('approve')
assert.equal(fork.next('quote').clear,true)
assert.equal(fork.next('lose').clear,false)
assert.equal(fork.clear,false)
assert.equal(JSON.stringify(capture),clean)
console.log('PASS '+states+' reachable event prefixes round-tripped · '+releases+' release states · '+rejections+' unavailable transitions rejected · '+faults.length+' inconsistent files rejected.')
console.log('Ignoring revision scope would let '+wrongCarry+' of those prefixes pass with stale evidence. Synthetic branches, no frequency estimate.')

import {relation} from './site/continuity.mjs'
const runs=[]
function collect(s,path=''){
 runs.push([s,path])
 for(const action of s.options)collect(s.next(action),path+'|'+action)
}
collect(start)
const matrix={same:0,extends:0,older:0,fork:0}
let badClears=0
for(const [a,ap] of runs)for(const [b,bp] of runs){
 const expected=ap===bp?'same':bp.startsWith(ap)?'extends':ap.startsWith(bp)?'older':'fork'
 const {kind,common}=relation(a,b)
 assert.equal(kind,expected)
 const aa=ap.split('|').slice(1),bb=bp.split('|').slice(1)
 assert.deepEqual(aa.slice(0,common),bb.slice(0,common))
 assert(common===aa.length||common===bb.length||aa[common]!==bb[common])
 matrix[kind]++
 if(!a.clear&&b.clear&&['older','fork'].includes(kind))badClears++
}
assert.equal(runs.length,101)
assert.equal(matrix.same,101)
assert.equal(matrix.extends,matrix.older)
assert(badClears>0)
console.log('101 x 101 ordered checkpoint comparisons',JSON.stringify(matrix),badClears,'blocked changes from hold to clear on an older or divergent branch.')
