import {decide} from './engine.mjs'
import {checkedRules} from './house.mjs'

export function requireThat(ok,msg){if(!ok) throw Error(msg)}
const valid = x=>Number.isSafeInteger(x) && x>=0
function fields(x,names) {
 requireThat(x && Object.getPrototypeOf(x)===Object.prototype && Object.keys(x).sort().join(',')===names.split(' ').sort().join(','),'Unexpected record fields')
}
export function orderAt(version){
 const fields={ticket:'SD-113',vendor:'Finch',item:'Follow spot',show:'Encore',currency:'USD',prior:250,quotes:1,minutes:45,sign:false}
 requireThat([1,2].includes(version),'Unknown revision')
 return {...fields,version,amount:version===1?500:501,replaces:version===1?null:1}
}
function compare(v,w){return JSON.stringify(v)===JSON.stringify(w)}
export function review(docs,expect,policies) {
 const rules=checkedRules(policies)
 requireThat(Array.isArray(docs)&&docs.length===expect&&[1,2].includes(expect),'Need the complete revision history')
 const records=[...docs].sort((a,b)=>a.version-b.version)
 return records.map((x,i)=>{
  fields(x,'ticket vendor item show currency prior quotes minutes sign version amount replaces')
  const v=i+1
  requireThat(x.version===v && x.replaces===(i||null),'Broken revision sequence')
  const anchor=records[0]
  for(const key of ['ticket','item','currency','vendor','show','prior','minutes','quotes','sign']){
   requireThat(x[key]===anchor[key],'Scope changed. Review the original order.')
  }
  requireThat([x.ticket,x.item,x.show,x.vendor].every(t=>typeof t==='string'&&t.trim())&&x.currency==='USD','Missing scope or wrong currency')
  const result=decide(x,rules)
  return {version:v,amount:x.amount,total:x.prior+x.amount,blocks:result.trace.filter(t=>t.stop).map(t=>t.desk),first:result.result,checks:result.trace.map(t=>({desk:t.desk,fact:t.seen,rule:t.policy,stop:t.stop}))}
 })
}
export function verifyPackage(capture){
 fields(capture,'simulation independentSessions runs')
 requireThat(capture.simulation===true&&capture.independentSessions===true&&capture.runs.length===3,'Missing conversations')
 const roles=['request','amend','review']
 const templates=[
 ['conversation_create','artifact_put','memory_add'],
 ['conversation_create','context_search','artifact_get','artifact_put','memory_add'],
 ['conversation_create','context_search','artifact_get','context_search','artifact_get','context_search']
 ]
 for(const [k,q] of capture.runs.entries()){
  fields(q,'role calls output')
  requireThat(q.role===roles[k],'Wrong handoff order')
  const order=[...templates[k],'conversation_add_message','conversation_get']
  for(const [j,call] of q.calls.entries()){
   fields(call,'name ms')
   requireThat(valid(call.ms)&&call.name===(order[j]||'conversation_get'),'Incomplete call log')
  }
  requireThat(q.calls.length>=order.length,'Missing readback')
 }
 const [open,change,desk]=capture.runs.map(r=>r.output)
 requireThat(compare(open,orderAt(1)) && compare(change,orderAt(2)),'Unverified ticket values')
 fields(desk,'input policies decisions')
 requireThat(compare(desk.input,[open,change]),'Reader saw different revisions')
 requireThat(desk.policies.length===3&&new Set(desk.policies).size===3,'Policy count')
 const answer=review([open,change],2,desk.policies)
 requireThat(compare(answer,desk.decisions),'Replayed result differs')
 return answer
}

// SD-113 has a dispatch manifest declaring two revisions. Never fall back to v1.
export function simulate(capture,{missing=false,quote=false,signed=false}={}){
 verifyPackage(capture)
 requireThat([missing,quote,signed].every(x=>typeof x==='boolean'),'Invalid control')
 const {input,policies}=capture.runs[2].output
 if(missing)return {missing:true,blocks:['Recover revision 2']}
 const latest={...input[1],quotes:quote?2:1,sign:signed}
 const result=decide(latest,policies)
 return {missing:false,blocks:result.trace.filter(t=>t.stop).map(t=>t.desk),trace:result.trace}
}
