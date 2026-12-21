// Two separate processes. Only the Meko locator and first call timings cross the boundary locally.
import {connect} from './me.mjs'
import {checkTicket,checkpoint} from './site/chain.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2],file='../private/resume-private.json'
const ledger=JSON.parse(fs.readFileSync('site/data.js','utf8').split('window.ledger=')[1])
const ticket=ledger.find(t=>t.x.ticket==='SD-107')
const policies=checkTicket(ticket)
assert(['pause','finish'].includes(mode))
const m=await connect()
const save=(f,data)=>fs.writeFileSync(f,JSON.stringify(data),{mode:0o600,flag:'wx'})
function parse(t){return typeof t==='string'?JSON.parse(t):t}
try{
 const paused=mode==='finish'?JSON.parse(fs.readFileSync(file)):null
 if(!paused&&fs.existsSync(file))throw Error('Checkpoint exists')
 if(paused&&fs.existsSync('../private/finished.json'))throw Error('Already recorded')
 const id=paused?.id??(await m.run('conversation_create',{title:'SD-107 / rehearsal with two interventions'})).id
 const call=(tool,args)=>m.run(tool,{conversation_id:id,...args})
 async function post(item){
 await call('conversation_add_message',{input:item.ticket+' / '+item.desk+' / simulated remedy',output:JSON.stringify(item),metadata:JSON.stringify({role:item.desk,fixture:true})})
 }
 async function read(n){
 for(let i=0;i<5;i++){
 const x=await call('conversation_get',{include_messages:true})
 if(x.messages.length===n)return x.messages.map(t=>parse(t.output))
 if(x.messages.length>n)throw Error('Unexpected extra turn')
 await new Promise(r=>setTimeout(r,1200))
 }
 throw Error('Pending replay')
 }
 if(!paused){
 save('../private/locator.json',{id})
 const r=await call('context_search',{query:'STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses',force_source:'memory',limit:6})
 assert(policies.every(s=>r.results.memory.some(t=>t.memory===s)))
 const fix=checkpoint(ticket,[],{desk:'Stage manager'})
 assert.deepEqual(fix.blockers,['Producer'])
 await post(fix);assert.deepEqual(await read(1),[fix])
 save(file,{id,calls:m.calls})
 console.log('Pause confirmed. Timing fixed. Producer hold still active.')
 }else{
 const prior=await read(1)
 const approval=checkpoint(ticket,prior,{desk:'Producer'})
 assert.equal(approval.outcome,'Release')
 await post(approval)
 const actions=await read(2)
 assert.deepEqual(actions,[...prior,approval])
 save('../private/finished.json',{id,actions,calls:m.calls})
 const bytes=Buffer.from(JSON.stringify({simulation:true,ticket:ticket.x,actions},null,2))
 const res=await call('artifact_put',{filename:'SD-107-rehearsal.json',content_type:'application/json',content_base64:bytes.toString('base64')})
 save('../private/artifact.json',res)
 if(!res.content_hash)throw Error('Artifact locator missing')
 const recovered=await call('artifact_get',{content_hash:res.content_hash})
 assert(bytes.equals(Buffer.from(recovered.content_base64,'base64')))
 const proof={actions,artifactBytes:bytes.length,split:paused.calls.length,calls:[...paused.calls,...m.calls].map(({name,ms})=>({name,ms}))}
 save('../private/closed.json',proof)
 console.log('Resumed from stored turn. Both remedies verified. Artifact round trip',bytes.length,'bytes.')
 }
} finally {await m.close()}
