// Identical operations for the live client and the local replay. The caller alone
// handles transport, base64 decoding and access to the current conversation.
import {checkedRules} from './house.mjs'
import {reconstruct} from './receipt.mjs'
const key='STAGE07RECEIPT1'
export const prefix=key+' | Night04 Vale shift close. Closed simulation ledger artifact '
export const findLedger=key+' Night04 Vale shift close simulation ledger artifact'
export const findRules='STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses'
const search=query=>({name:'context_search',args:{query,force_source:'memory',limit:10}})
export function* recovery(ticket){
 const hits=yield search(findLedger)
 if(!Array.isArray(hits)||!hits.every(x=>typeof x==='string'))throw Error('Unreadable ledger search.')
 const refs=hits.filter(t=>t.startsWith(prefix))
 if(!refs.length)throw Error('No matching ledger reference.')
 if(refs.length!==1)throw Error('Two ledger references match.')
 const pointer=refs[0].slice(prefix.length)
 if(!pointer||/\s/.test(pointer))throw Error('Invalid ledger reference.')
 const data=yield {name:'artifact_get',args:{content_hash:pointer}}
 if(!data||data.manifest?.closed!==true||data.manifest.show!==ticket.show||data.manifest.vendor!==ticket.vendor)throw Error('The returned file has no matching shift close.')
 const ids=data.manifest.ids
 if(!Array.isArray(ids)||ids.length===0||!Array.isArray(data.receipts))throw Error('The ledger is incomplete.')
 if(!ids.every(id=>data.receipts.some(r=>r?.id===id)))throw Error('A required receipt is missing.')
 const applied=checkedRules(yield search(findRules))
 const result=reconstruct(data.manifest,data.receipts,ticket,applied)
 return {data,applied,result}
}
export async function fromConversation(ticket,call,decode){
 const generator=recovery(ticket)
 let status=generator.next()
 while(!status.done){
  const {name,args}=status.value
  const hit=await call(name,args)
  status=generator.next(name==='artifact_get'?decode(hit.content_base64):hit.results.memory.map(t=>t.memory))
 }
 return status.value
}
