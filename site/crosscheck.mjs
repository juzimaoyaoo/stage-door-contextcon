import {readShift,drive} from './reader.mjs'
import {compareDays,dates,labels} from './two-days.mjs'
import {requireThat as need} from './revision.mjs'
const timings=[2354,336,557,435,1537,558,583,2160,2967,742,270,581,1183,309,531,537,399,1167,1202,294,1076,348,742,773,511,613,445,557]
export const conditions=['archive','missing','stale','manual']
export const labelsByCase={archive:'Retrieve both versions',missing:'Remove the second reference',stale:'Trust the old file',manual:'Hand over both files'}
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const copy=x=>JSON.parse(JSON.stringify(x))
export function validate({relay,measured}){
 const days=compareDays(relay,measured)
 need(same(relay.runs.map(x=>x.calls.length),[7,10,11])&&same(relay.runs.flatMap(x=>x.calls.map(c=>c.ms)),timings),'Capture timing mismatch')
 need(same(Object.keys(relay),['simulation','independentSessions','runs']),'Unexpected archive format')
 return days
}
export function brief(which){
 need(conditions.includes(which),'Unknown control')
 return {scope:{ticket:'SD-113',show:'Encore',item:'Follow spot',vendor:'Finch',expected:2},via:['missing','archive'].includes(which)?'memory':which}
}
const key=v=>'Spot redacted SD113 Encore Finch revision '+v+' ledger pointer '
export function transport(relay,which,q,step){
 const orders=relay.runs.slice(0,2).map(r=>r.output)
 const rules=relay.runs[2].output.policies
 if(['manual','stale'].includes(which)){
  need(!step&&q.name==='local_handoff','Unexpected request for local documents')
  return copy({orders:orders.slice(0,which==='manual'?2:1),rules})
 }
 need(step<5,'Unexpected extra read')
 if(step%2){
  need(q.name==='artifact_get'&&q.token==='local-'+((step+1)/2),'Unexpected artifact')
  return copy(orders[(step-1)/2])
 }
 need(q.name==='context_search'&&q.force_source==='memory'&&q.limit===12,'Unexpected search')
 if(step===4){
  need(q.query==='STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses','Unexpected policy query')
  return copy(rules)
 }
 const v=step/2+1
 need(q.query===key(v),'Wrong retrieval cue')
 return which==='missing'&&v===2?[]:[key(v)+'local-'+v]
}
export function run(data,which){
 const generator=readShift(brief(which)),events=[]
 let step=drive(generator)
 while(step.request){
  const response=transport(data.relay,which,step.request,events.length)
  events.push({request:step.request,response})
  step=drive(generator,response)
 }
 return {which,events,...step}
}
export function verify(data){
 const days=validate(data)
 const [archive,missing,stale,manual]=conditions.map(k=>run(data,k))
 const original=data.relay.runs[2].output.decisions
 need(same(archive.result.decisions,original)&&same(archive.result,manual.result),'Archive and complete file control disagree')
 need(same(stale.result.decisions,[original[0]])&&stale.result.kind==='unsafe comparison','Invalid stale control')
 need(missing.events.length===3&&missing.stop==='Need one distinct reference for revision 2'&&!missing.result,'A missing pointer produced a decision')
 return {days,archive,missing,stale,manual}
}
const moods=['Order entered','Quote replaced','Final review','Later readback']
const methods=[
 ['Create the request conversation','Store the first quote','Leave its memory reference','Save the original turn'],
 ['Create the amendment conversation','Find the first reference','Read the first quote','Store the new quote','Leave its memory reference','Save the amendment turn'],
 ['Create the reviewer conversation','Find the first reference','Read the first quote','Find the new reference','Read the new quote','Find the house rules','Save both decisions'],
 labels
]
// A path links a log entry to retained evidence. It is never a claim that the
// service returned the selected data in this specific network response.
export function calls(data){
 const sections=[...data.relay.runs.map(r=>r.calls),data.measured.calls]
 return sections.flatMap((list,i)=>list.map((call,j)=>{
  const archive=i===3?'measured.json':'relay.json'
  const path=(i===3?'':'runs['+i+'].')+'calls['+j+']'
  const fields={[path]:call}
  const related=(k,v)=>{fields[k]=v}
  if(i<2&&j>=1)related('runs['+i+'].output',data.relay.runs[i].output)
  if(i===2&&j>0){
   const desk=data.relay.runs[2].output
   if(j<=4){const v=j<3?0:1;related('runs[2].output.input['+v+']',desk.input[v])}
   else if(j===5)related('runs[2].output.policies',desk.policies)
   else related('runs[2].output.decisions',desk.decisions)
  }
  if(i===3){
   for(const k of ['matchedTurns','matchedArtifacts','matchedPolicies','decisions'])related(k,data.measured[k])
  }
  return {archive,path,fields,group:i,ordinal:j+1,label:moods[i],note:methods[i][j]||'Check the saved turn',...call}
 }))
}
export function text(data){
 const checked=verify(data)
 const lines=['STAGE DOOR  /  SD-113  /  OFFLINE CROSS-CHECK',
  'Fictional order. Redacted client observations. No provider signature.',
  'Operator dates · '+dates.join('  /  '),
  'Native archive · 3 conversations, 28 original calls, 8 later reads.',
  'Later readback · 3 turns, 2 artifacts, 3 rules. Summed client timings '+checked.days.ms+' ms.',
  'The review expected two revisions. It cannot discover an unknown third.',
  '', 'LOCAL COMPARISONS · identical policy checks',
  'Private locators and response envelopes were not published. Local labels connect archived fields.']
 for(const k of conditions){
  const x=checked[k]
  const d=x.result?.decisions.at(-1)
  lines.push('',labelsByCase[k]+' · '+(d?'$'+d.total+' · '+(d.blocks.join(' + ')||'Clear in the unsafe comparison'):'No decision · '+x.stop))
  lines.push('Local sequence · '+x.events.map(e=>e.request.name).join(' → '))
  for(const c of d?.checks||[])lines.push(c.desk+' · '+c.fact+' · '+(c.stop?'Hold':'Pass'))
 }
 lines.push('','ARCHIVED OPERATIONS · roles from the capture client, timings from JSON')
 for(const [i,c] of calls(data).entries())lines.push((i+1)+'   '+c.archive+' / '+c.path+'   '+c.name+'   '+c.ms+' ms   '+c.note)
 return lines.join('\n')+'\n'
}
