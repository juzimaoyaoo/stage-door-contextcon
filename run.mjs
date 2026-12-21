import {connect} from './me.mjs'
import {decide,examples} from './site/engine.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const m=await connect()
try{
 for(let x of examples){
  const out='../private/'+x.ticket+'.json'
  if(fs.existsSync(out))continue
  let n=m.calls.length
  const id=(await m.run('conversation_create',{title:x.ticket+' · '+x.item})).id
  const ask=(name,o)=>m.run(name,{conversation_id:id,...o})
  let r=await ask('context_search',{query:'STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses',force_source:'memory',limit:6})
  const policies=r.results.memory.map(v=>v.memory)
  let verdict=decide(x,policies)
  assert.equal(verdict.result,x.expected)
  for(let record of verdict.trace){
   await ask('conversation_add_message',{input:x.ticket+' · '+record.desk+' · '+record.seen,output:JSON.stringify(record),metadata:JSON.stringify({role:record.desk,fixture:true})})
  }
  let receipt=await ask('conversation_get',{include_messages:true})
  for(let i=0;i<6&&receipt.messages?.length!==3;i++){await new Promise(fn=>setTimeout(fn,1500));receipt=await ask("conversation_get",{include_messages:true})}
  assert.equal(receipt.messages?.length,3,"Pending trace. Retrieve by conversation ID before retrying.")
  const data={x,id,receipt,verdict,calls:m.calls.slice(n),quality:r.match_quality}
  fs.writeFileSync(out,JSON.stringify(data)); console.log(x.ticket,verdict.result,Object.keys(receipt).join('/'))
  if(process.argv.includes('--one'))break
 }
}finally{await m.close()}
