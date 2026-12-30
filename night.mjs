// A simulation. Two commands in separate processes. No billing or purchase API.
import {connect} from './me.mjs'
import {prefix,fromConversation} from './site/recovery.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2]
assert(['close','review'].includes(mode))
const path='../private/night-'+mode+'.json'
if(fs.existsSync(path))throw Error('Run already exists. Use a fresh private directory for a new rehearsal.')
const m=await connect()
const save=(path,data)=>fs.writeFileSync(path,JSON.stringify(data),{flag:'wx',mode:0o600})
try{
 const id=(await m.run('conversation_create',{title:'Vale, night 04 / simulated '+mode})).id
 const call=(name,args)=>m.run(name,{conversation_id:id,...args})
 const commit=async(input,output)=>{
  await call('conversation_add_message',{input,output:JSON.stringify(output),metadata:JSON.stringify({simulation:true,mode})})
  for(let retry=0;retry<6;retry++){
   const result=await call('conversation_get',{include_messages:true})
   const turns=result.messages||[]
   if(turns.length>1)throw Error('Unexpected extra turn')
   if(turns.length===1){
    const v=turns[0].output
    assert.deepEqual(typeof v==='string'?JSON.parse(v):v,output)
    return
   }
   await new Promise(r=>setTimeout(r,1250))
  }
  throw Error('Pending turn')
 }
 if(mode==='close'){
  const manifest={show:'Night04',vendor:'Vale',closed:true,ids:['R17','R18']}
  const line=(id,amount,show='Night04',vendor='Vale')=>({id,amount,show,vendor,currency:'USD',status:'posted'})
  const data={manifest,receipts:[line('R17',225),line('R18',240),line('R19',180,'Night03'),line('R20',90,'Night04','Hatch')]}
  const bytes=Buffer.from(JSON.stringify(data))
  const artifact=await call('artifact_put',{filename:'Night04-closed-ledger.json',content_type:'application/json',content_base64:bytes.toString('base64')})
  assert(artifact.content_hash)
  const text=prefix+artifact.content_hash
  save('../private/night-locator.json',{id,text})
  await call('memory_add',{text,metadata:JSON.stringify({type:'simulation_close'})})
  await commit('Close synthetic shift. Save two Vale receipt identifiers.',manifest)
  save(path,{id,data,calls:m.calls})
  console.log('Closed first shift and read back manifest.',m.calls.map(x=>x.name))
 }else{
  // No local handoff is read here. The second process knows only the new ticket and the ledger name.
  const ticket={ticket:'SD-102',item:'Haze fluid',vendor:'Vale',show:'Night04',amount:310,currency:'USD',minutes:70,quotes:1,sign:false}
  const {data,applied,result}=await fromConversation(ticket,call,base64=>JSON.parse(Buffer.from(base64,'base64').toString('utf8')))
  await commit('Review simulated SD-102 using the closed shift.',result)
  save(path,{id,data,ticket,applied,result,calls:m.calls})
  console.log('Second shift retrieved',result.ids.length,'receipts, prior',result.prior,'outcome',result.result)
 }
}finally{await m.close()}
