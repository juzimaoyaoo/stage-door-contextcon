import {connect} from './me.mjs'
import {rules} from './policy.mjs'
import fs from 'node:fs'
const m=await connect()
try{
 let id=(await m.run('conversation_create',{title:'House policies · Opening night'})).id
 for(let text of rules){
  let k=await m.run('memory_add',{text,conversation_id:id,metadata:JSON.stringify({type:'house_rules'})})
  console.log('added',text.split(' ')[0],Object.keys(k))
 }
 let r=await m.run('context_search',{query:'STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses',force_source:'memory',conversation_id:id,limit:6})
 fs.writeFileSync('../private/retrieval.private',JSON.stringify(r))
 console.log('search',Object.keys(r))
}finally{await m.close()}
