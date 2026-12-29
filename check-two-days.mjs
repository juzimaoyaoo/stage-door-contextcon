import {data} from './read-audit.mjs'
import {compareDays,replayReadback} from './site/two-days.mjs'
import assert from 'node:assert/strict'
const clean=JSON.stringify(data)
const result=compareDays(data.relay,data.measured)
assert.deepEqual(result.groups.map(g=>g.ms),[7563,4038,1366])
assert.equal(result.ms,12967)
assert.deepEqual(result.matched,result.original)
const cases=[
 ['verified',0,null],['owner',2,/owner/],['blocked',8,/access/],['drift',8,/conflict/],
 ['stale',7,/Artifact/],['scope',5,/Artifact/],['verdict',8,/Reviewer/]
]
for(const [key,step,message] of cases){
 const r=await replayReadback(data,key)
 assert.equal(r.stop,step)
 assert.deepEqual(r.calls,data.measured.calls.slice(0,step||8).map(c=>c.name))
 if(message){assert.match(r.error,message);assert.equal(r.decisions,undefined)}
 else assert.deepEqual(r.decisions,result.matched)
}
const bad=[m=>m.mode='synthetic',m=>m.ticket='SD-102',m=>m.simulation=false,
 m=>m.matchedTurns--,m=>m.matchedTitles--,m=>m.matchedArtifacts--,m=>m.matchedPolicies--,
 m=>m.decisions.reverse(),m=>m.decisions[1].blocks.pop(),m=>m.decisions[0].total++,m=>m.calls.pop(),
 m=>m.calls.reverse(),m=>m.extra=1,m=>m.calls[1].extra=1,
 ...Array.from({length:8},(_,i)=>m=>m.calls[i].ms++),
 ...Array.from({length:8},(_,i)=>m=>m.calls[i].name='artifact_put')]
for(const edit of bad){
 const m=structuredClone(data.measured);edit(m)
 assert.throws(()=>compareDays(data.relay,m))
}
assert.equal(JSON.stringify(data),clean)
console.log('PASS both recorded decisions match, 8 read timings sum to 12967 ms. Same verifier rejected all 6 simulated source faults and '+bad.length+' altered summaries.')
