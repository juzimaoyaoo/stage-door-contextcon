import A from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fromConversation,prefix,findLedger,findRules} from './site/recovery.mjs'
import {panel,faults,replay,document} from './site/witness.mjs'
const source=readFileSync(new URL('./site/night.json',import.meta.url),'utf8')
const n=JSON.parse(source),saved=JSON.stringify(n)
const get=k=>k.replace(/\[(\d+)\]/g,'.$1').split('.').reduce((obj,key)=>obj[key],n)
const all=[...n.close,...n.review]
for(let id=1;id<=17;id++){
 const card=panel(n,id)
 A.equal(card.path,id<9?'close['+(id-1)+']':'review['+(id-9)+']')
 A.equal(card.operation,all[id-1].name)
 A.equal(card.ms,all[id-1].ms)
 A.deepEqual(card.fields[card.path],all[id-1])
 for(const [key,field] of Object.entries(card.fields))A.deepEqual(get(key),field)
 A(!JSON.stringify(card).includes('local-stand-in'))
}
for(const id of [0,-1,18,1.2,null])A.throws(()=>panel(n,id))
A.deepEqual(panel(n,11).fields['ledger.receipts'],n.ledger.receipts)
A.deepEqual(panel(n,12).fields.policies,n.policies)
A.deepEqual(panel(n,13).fields.recorded,n.recorded)
for(const [kind,end] of Object.entries({ok:0,none:10,two:10,moved:11,missing:11,policy:12,drift:12,turn:17})){
 const x=replay(n,kind)
 A.equal(x.stop,end)
 A.deepEqual(x.attempted,[10,11,12,17].filter(v=>!end||v<=end))
 if(end)A(!('decision' in x)&&x.reason&&x.remedy)
 else{
  A.equal(x.decision.naive,'Release')
  A.equal(x.decision.unsafeCeiling,500)
  A.equal(x.decision.ceiling,285)
  A.deepEqual(x.decision.trace,n.recorded.trace)
 }
 A.equal(JSON.stringify(n),saved)
}
A.throws(()=>replay(n,'unknown'))
A.equal(faults.length,8)
A.equal(document(n),execFileSync(process.execPath,['read-trace.mjs'],{encoding:'utf8'}))
console.log('PASS 17 path and field comparisons, 7 broken chains, CLI report and untouched original')
const keys=[[],['a','b'],[''],['unexpected token'],['a']]
let checked=0
for(const refs of keys)for(const edit of ['good','missing','elsewhere','scope','bad'])for(const policies of ['full','skip','drift','extra']){
 const events=[]
 const memory=hits=>({results:{memory:hits.map(memory=>({memory}))}})
 const fake=async(name,args)=>{
  events.push(name)
  if(events.length===1){A.deepEqual(args,{query:findLedger,force_source:'memory',limit:10});return memory(['unrelated',...refs.map(v=>prefix+v)])}
  if(events.length===2){
   A.deepEqual(args,{content_hash:'a'})
   const copy=JSON.parse(saved).ledger
   if(edit==='missing')copy.receipts.splice(1,1)
   if(edit==='elsewhere')copy.manifest.show='Elsewhere'
   if(edit==='scope')copy.manifest.vendor='NotVale'
   if(edit==='bad')copy.manifest.closed=false
   return {content_base64:Buffer.from(JSON.stringify(copy)).toString('base64')}
  }
  A.equal(events.length,3)
  A.deepEqual(args,{query:findRules,force_source:'memory',limit:10})
  return memory(policies==='skip'?n.policies.slice(0,2):policies==='drift'?n.policies.map(t=>t.replace('$750','$900')):policies==='extra'?[...n.policies,n.policies[1],'unrelated']:n.policies)
 }
 const response=fromConversation(n.ticket,fake,text=>JSON.parse(Buffer.from(text,'base64').toString('utf8')))
 if(refs.length===1&&refs[0]==='a'&&edit==='good'&&['full','extra'].includes(policies)){
  const output=await response
  A.deepEqual(output.result,n.recorded)
  A.deepEqual(output.data,n.ledger)
 }else await A.rejects(response,e=>e.name!=='AssertionError')
 const valid=refs.length===1&&refs[0]==='a'
 A.deepEqual(events,['context_search','artifact_get','context_search'].slice(0,!valid?1:edit!=='good'?2:3))
 checked++
}
console.log('PASS',checked,'local transport combinations, full memory query arguments, early stops, returned slips and full replay')
