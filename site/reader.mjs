// Deliberately contains no sample price, fixture, verdict or file access.
// Transport messages are compact public substitutes for redacted MCP envelopes.
import {review,requireThat as need} from './revision.mjs'
import {checkedRules} from './house.mjs'
const fixed='ticket vendor item show currency prior quotes minutes sign version amount replaces'.split(' ').sort().join('|')
const word=v=>typeof v==='string'&&v.length>0&&v.length<100&&v.trim().length>0
function order(x,scope,revision){
 need(x&&Object.keys(x).sort().join('|')===fixed,'Incomplete order fields')
 for(const key of ['ticket','vendor','show','item'])need(x[key]===scope[key],'Wrong job')
 need(x.currency==='USD'&&x.version===revision&&x.replaces===(revision===1?null:revision-1),'Wrong revision')
 need(Number.isSafeInteger(x.prior+x.amount)&&typeof x.sign==='boolean','Invalid figure')
 return x
}
export function* readShift(input){
 const {scope,via}=input
 need(scope&&['ticket','vendor','show','item'].every(k=>word(scope[k]))&&scope.expected===2,'Missing dispatch brief')
 let orders=[],rules
 if(via==='memory'){
  const seen=new Set()
  for(let v=1;v<=scope.expected;v++){
   const key=['Spot','redacted',scope.ticket.replace('-',''),scope.show,scope.vendor,'revision',v,'ledger','pointer',''].join(' ')
   const hits=yield {name:'context_search',query:key,force_source:'memory',limit:12}
   need(Array.isArray(hits)&&hits.every(word),'Malformed memory result')
   const matching=new Set(hits.filter(x=>x.startsWith(key)))
   need(matching.size===1,'Need one distinct reference for revision '+v)
   const token=[...matching][0].slice(key.length)
   need(word(token)&&!seen.has(token)&&!/[\s]/.test(token),'Bad or repeated file reference')
   seen.add(token)
   const file=yield {name:'artifact_get',token}
   orders.push(order(file,scope,v))
  }
  rules=yield {name:'context_search',query:'STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses',force_source:'memory',limit:12}
 }else{
  need(['manual','stale'].includes(via),'Unsupported delivery')
  const bundle=yield {name:'local_handoff'}
  const n=via==='stale'?1:scope.expected
  need(Array.isArray(bundle?.orders)&&bundle.orders.length===n,'Incomplete package')
  orders=bundle.orders.map((x,i)=>order(x,scope,i+1))
  rules=bundle.rules
 }
 // Only the deliberately unsafe comparison treats an old snapshot as complete.
 const count=via==='stale'?1:scope.expected
 const decisions=review(orders,count,checkedRules(rules))
 return {kind:via==='stale'?'unsafe comparison':'review',decisions}
}
export function drive(generator,reply){
 try{
  const result=generator.next(reply)
  return result.done?{result:result.value}:{request:result.value}
 }catch(error){return {stop:error.message}}
}
