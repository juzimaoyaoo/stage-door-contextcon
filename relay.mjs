// One process per role. Reads no local evidence, prior totals or artifact locators.
// Use a new namespace for each run. Refuse to overwrite a completed role.
import {connect} from './me.mjs'
import {review,orderAt,requireThat} from './site/revision.mjs'
import {checkedRules} from './site/house.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [role,tag]=process.argv.slice(2)
assert(['request','amend','review'].includes(role)&&/^[a-z0-9]{6,20}$/.test(tag||''))
const agent_id='stagedoor:'+role, prefix='Spot '+tag+' SD113 Encore Finch'
const file='../vault/'+tag+'-'+role+'.json'
assert(!fs.existsSync(file))
const m=await connect()
try{
 const start=await m.run('conversation_create',{agent_id,title:prefix+' '+role})
 const conversation_id=start.id
 assert(conversation_id)
 const call=(name,args={})=>m.run(name,{agent_id,conversation_id,...args})
 const find=async query=>(await call('context_search',{query,limit:12,force_source:'memory'})).results.memory.map(t=>t.memory)
 const locator=v=>prefix+' revision '+v+' ledger pointer '
 async function put(x){
  const hash=(await call('artifact_put',{filename:'SD113-r'+x.version+'.json',content_type:'application/json',content_base64:Buffer.from(JSON.stringify(x)).toString('base64')})).content_hash
  assert(hash)
  await call('memory_add',{text:locator(x.version)+hash,metadata:JSON.stringify({synthetic:true,rev:x.version})})
 }
 async function get(v){
  const key=locator(v)
  const matches=[...new Set((await find(key)).filter(t=>t.startsWith(key)))]
  requireThat(matches.length===1,'No unique revision in memory')
  const content_hash=matches[0].slice(key.length)
  const art=await call('artifact_get',{content_hash})
  const x=JSON.parse(Buffer.from(art.content_base64,'base64').toString())
  requireThat(x.version===v&&x.ticket==='SD-113'&&x.vendor==='Finch'&&x.show==='Encore','Scope mismatch')
  return x
 }
 let output
 if(role==='request'){
  output=orderAt(1)
  await put(output)
 }else if(role==='amend'){
  const original=await get(1)
  output={...original,version:2,amount:501,replaces:1}
  await put(output)
 }else{
  const input=[await get(1),await get(2)]
  const policies=checkedRules(await find('STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses'))
  output={input,policies,decisions:review(input,2,policies)}
 }
 const input='Rehearsal SD-113 / '+role+' / '+(role==='review'?'verify revisions 1 and 2':role==='amend'?'replacement quote USD 501':'original quote USD 500')
 await call('conversation_add_message',{input,output:JSON.stringify(output),metadata:JSON.stringify({role,simulation:true})})
 for(let n=0;n<9;n++){
  const r=await call('conversation_get',{include_messages:true})
  if(r.messages?.length===1){
   const msg=r.messages[0]
   assert.equal(msg.input,input)
   assert.deepEqual(typeof msg.output==='string'?JSON.parse(msg.output):msg.output,output)
   fs.writeFileSync(file,JSON.stringify({role,agent_id,conversation_id,calls:m.calls,output}),{flag:'wx',mode:0o600})
   console.log(role,'Meko readback matched',m.calls.map(x=>x.name).join(' '))
   break
  }
  requireThat(!r.messages?.length,'Unexpected duplicate turns')
  await new Promise(r=>setTimeout(r,1400))
 }
 requireThat(fs.existsSync(file),'Readback pending')
} catch(e){
 console.error('Stopped at',role,'after',m.calls.map(t=>t.name).join(' '),e.name,e.message==='No unique revision in memory'?'lookup not unique':'check session')
 process.exitCode=1
} finally {await m.close()}
