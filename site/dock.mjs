// One closed decision, with no dependency on the live service. Keep all
// hypothetical messages separate from the original ticket and archive.
import {brief} from './brief.mjs'
import {examples,decide} from './engine.mjs'
import {rules} from './house.mjs'
const must=x=>{if(!x)throw Error('Unverified shift')}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const roles=['Stage manager','Buyer','Producer']
const words=['PLUM','ECHO','JADE','GOLD','KITE','BLUE','LAMP','ROSE']
export const routes=['Release','Stage manager','Buyer','Producer']
export const reasons=['LEAD','CAP','SPLIT']
export const memo=mask=>{
 must(Number.isInteger(mask)&&mask>=0&&mask<8)
 return Object.freeze({mask,code:'107-'+words[mask],label:mask?'Hold for '+roles.filter((r,i)=>mask&(1<<i)).join(' + '):'Release'})
}
export function decode(text){
 must(typeof text==='string'&&text.length<=25)
 const s=text.trim().toUpperCase()
 return memo(words.findIndex(x=>s==='107-'+x))
}
export function packet(data) {
 return {row:data.rows.find(r=>r.x.ticket==='SD-107'),times:data.record.times['SD-107'],proof:data.record.proof,artifact:data.artifact}
}
export function source(bundle){
 const {row,times,proof,artifact}=bundle
 const {expected,...ticket}=examples.find(x=>x.ticket==='SD-107')
 const copy=x=>Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0))
 must(same(copy(row.x),copy(ticket))&&row.result===expected&&row.quality==='mid')
 const add='conversation_add_message',get='conversation_get',seek='context_search'
 must(same(row.tools,['conversation_create',seek,add,add,add,get]))
 must(same(times,[301,970,698,349,689,226])&&row.ms===times[1])
 must(same(row.recorded,['645','020','685'].map((v,i)=>'2026-12-21 01:29:'+(i?'59':'58')+'.'+v+'000+00:00')))
 must(proof.split===7&&proof.artifactBytes===1066&&proof.actions.length===2)
 const sequence=['conversation_create',seek,add,get,get,get,get,get,add,get,get,get,get,'artifact_put','artifact_get']
 must(same(proof.calls.map(c=>c.name),sequence))
 must(same(proof.calls.map(c=>c.ms),[960,1418,1813,911,415,867,297,897,459,404,408,460,428,1036,300]))
 must(same(artifact,{simulation:true,ticket:row.x,actions:proof.actions}))
 must(new TextEncoder().encode(JSON.stringify(artifact,null,2)).length===proof.artifactBytes)
 const steps=[0,1,2].map(n=>brief(row,times,proof.actions.slice(0,n)))
 must(same(steps.map(s=>s.holds),[['Stage manager','Producer'],['Producer'],[]]))
 const x=steps[1].order,trace=decide(x,rules).trace
 const active=trace.filter(t=>t.stop)
 must(active.length===1&&proof.actions[0].desk==='Stage manager'&&proof.actions[1].desk==='Producer')
 const all=steps[0].lines.reduce((m,l,i)=>m|(l.hold?1<<i:0),0)
 const prior=x.prior,amount=x.amount
 const data={
  first:all,route:active[0].desk,basis:active[0].policy.split(' | ')[0].slice(8),
  prior,amount,total:prior+amount,lead0:ticket.minutes,lead:x.minutes,quotes:x.quotes,
  facts:steps[0].lines.map(l=>l.fact),original:row.recorded.slice(),
  ruleText:reasons.map(key=>rules.find(v=>v.startsWith('STAGE07-'+key+' |')).split(' | ')[1]),
  calls:proof.calls.map(c=>Object.freeze({name:c.name,ms:c.ms})),actions:proof.actions.map(a=>a.new),
  times:times.slice(),bytes:proof.artifactBytes
 }
 must(data.basis==='SPLIT')
 for(const v of Object.values(data))if(Array.isArray(v))Object.freeze(v)
 return Object.freeze(data)
}
export function grade(record,{mask,route,total,basis,read,elapsed,imported}){
 memo(mask)
 must(routes.includes(route)&&reasons.includes(basis)&&Number.isSafeInteger(total)&&total>=1&&total<=9999)
 must(typeof read==='boolean'&&typeof imported==='boolean'&&Number.isSafeInteger(elapsed)&&elapsed>=0)
 const outgoing=mask===record.first,action=route===record.route,money=total===record.total,rule=basis===record.basis
 const correct=action&&money&&rule
 return Object.freeze({mask,route,total,basis,read,elapsed,imported,outgoing,action,money,rule,correct,
  supported:correct&&read,team:outgoing&&correct&&read,
  inTime:elapsed<=120000&&correct&&read&&outgoing&&!imported})
}
export function summary(result){
 const r=result
 const mark=x=>x?'matched':'missed'
 return [memo(r.mask).label+' · '+mark(r.outgoing),r.route+' · '+mark(r.action),
 '$'+r.total+' · '+mark(r.money),r.basis+' · '+mark(r.rule),
 r.read?'Opened':'Not opened',r.elapsed+' ms · '+(r.imported?'incoming shift only':'both shifts')]
}
export function receipt(src,first,last,count){
 const one=(r,title)=>[title,...summary(r).map((v,j)=>['Outgoing','Route','Total','Rule','Original turns','Elapsed'][j]+'   '+v),
 r.inTime?'Complete within 120 seconds in this tab':'No complete two-minute result for this attempt']
 return ['STAGE DOOR   /   SD-107   /   LOCAL EXERCISE',
 'Fictional orders. Client-side timing. Handover codes are unverified notes.',
 'This document is not an approval. No user identity or purchase is recorded.',
 '',...one(first,'FIRST ATTEMPT'),'',...(count>1?[...one(last,'LATEST PRACTICE · ATTEMPT '+count),'']:[]),
 'RECORDED REHEARSAL',
 'Buyer turn 2   $'+src.amount+' and '+src.quotes+' quotes.',
 'Producer turn 3   $'+src.prior+' earlier with Lift. Total $'+src.total+'.',
 'House rule   STAGE07-SPLIT   '+src.ruleText[2],
 'Call 8   '+src.calls[7].name+'   '+src.calls[7].ms+' ms. Restored '+src.actions[0]+'.',
 'At this checkpoint the producer still had to sign. The later signed turn belongs to a different moment.',
 'Call 9   '+src.calls[8].name+'   '+src.calls[8].ms+' ms. Rehearsed outcome   '+src.actions[1]+'.',
 'Calls 14 and 15   Stored and recovered '+src.bytes+' bytes.',
 'Redacted client trace, no provider signature.'].join('\n')+'\n'
}
