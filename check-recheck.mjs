import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {reconcileMeko} from './recheck.mjs'
import {verifyPackage} from './site/revision.mjs'
const capture=JSON.parse(readFileSync('site/relay.json'))
const expected=verifyPackage(capture)
export const input={tag:'mock123',ids:['sample-a','sample-b','sample-c']}
// The turn outputs are public SD-113 evidence. Request envelopes, memory search,
// identifiers and artifact transport are local stand-ins. No live Meko session.
export function fixture(){
 const turns=capture.runs.map(({role,output},i)=>({title:'Spot mock123 SD113 Encore Finch '+role,id:input.ids[i],agent_id:'stagedoor:'+role,messages:[{
   input:'Rehearsal SD-113 / '+role+' / '+['original quote USD 500','replacement quote USD 501','verify revisions 1 and 2'][i],
   output:i===2?structuredClone(output):JSON.stringify(output)}]}))
 return {turns,refs:[['p1'],['p2']],rules:[...capture.runs[2].output.policies].reverse(),
   docs:capture.runs.slice(0,2).map(r=>structuredClone(r.output)),calls:[]}
}
export function server(f){
 return {async run(name,args){
   f.calls.push(name)
   const i=input.ids.indexOf(args.conversation_id)
   assert.equal(args.agent_id,'stagedoor:'+capture.runs[i].role)
   if(name==='conversation_get'){assert.equal(args.include_messages,true);return f.turns[i]}
   assert.equal(i,2)
   if(name==='artifact_get'){
     const doc=f.docs[['p1','p2'].indexOf(args.content_hash)]
     return {content_base64:doc?Buffer.from(JSON.stringify(doc)).toString('base64'):''}
   }
   assert.equal(name,'context_search')
   assert.equal(args.force_source,'memory')
   const q=args.query
   const v=q.match(/^Spot mock123 SD113 Encore Finch revision ([12]) ledger pointer $/)?.[1]
   const list=v?[...f.refs[v-1].map(k=>q+k),'Spot mock999 SD113 Encore Finch revision 2 ledger pointer x']:f.rules
   return {results:{memory:list.map(memory=>({memory}))}}
 }}
}
const f=fixture()
f.refs[0].push('p1')
f.rules.push(f.rules[0],'other context')
const result=await reconcileMeko(server(f),input)
assert.equal(result.matchedTitles,3)
assert.deepEqual(result.decisions,expected.map(({version,total,blocks})=>({version,total,blocks})))
assert.deepEqual(f.calls,['conversation_get','conversation_get','conversation_get','context_search','artifact_get','context_search','artifact_get','context_search'])
assert(!/mock123|sample-|other context|p1|p2/.test(JSON.stringify(result)))
const faults=[
 q=>q.turns[1].title='Wrong dispatch',q=>q.turns[0].agent_id='stagedoor:review',q=>q.turns[2].id=q.turns[0].id,
 q=>q.turns[0].messages.pop(),q=>q.turns[1].messages.push({}),q=>q.turns[0].messages[0].input+='!',
 q=>q.turns[2].messages[0].output.decisions[1].blocks.pop(),q=>q.turns[0].messages[0].output='{}',
 q=>q.docs[1].amount=500,q=>q.docs[0].currency='EUR',q=>q.docs.pop(),q=>q.refs[0].push('p3'),
 q=>q.refs[1].pop(),q=>q.refs[1]=['p1'],q=>q.rules.pop(),q=>q.rules.push('STAGE07-SPLIT | $900'),
 q=>q.turns[2].messages[0].output.policies.reverse().pop(),q=>q.turns[2].messages[0].output.input.reverse(),
 q=>q.turns[2].messages[0].output.extra=true
]
for(const fault of faults){
 const q=fixture();fault(q)
 await assert.rejects(reconcileMeko(server(q),input))
}
for(const args of [{...input,ids:['a','a','c']},{...input,tag:'?'}]){
 const q=fixture()
 await assert.rejects(reconcileMeko(server(q),args))
 assert.deepEqual(q.calls,[])
}
console.log('PASS offline Meko contract · 8 simulated reads · matched 3 original outputs, 2 artifacts, 3 rules · '+(faults.length+2)+' invalid inputs stopped. No network.')
