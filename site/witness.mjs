// A timing row is evidence of a recorded client operation. No vendor response,
// identifier, locator, signature or service time is generated for fault drills.
import {recovery,prefix,findLedger,findRules} from './recovery.mjs'
import {cap,seal,study} from './offer.mjs'
import {decide} from './engine.mjs'
const must=x=>{if(!x)throw Error('The rehearsal disagrees with the stored evidence.')}
const calls=n=>[...n.close,...n.review]
const identical=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const faults=[
 ['ok','All sources',0,''],
 ['none','No reference',10,'Ask the closing shift to confirm the ledger reference.'],
 ['two','Two references',10,'Reconcile the two leads before opening a file.'],
 ['moved','Wrong show',11,'Retrieve the ledger for Night 04.'],
 ['missing','Lose R18',11,'Retrieve R18 before using the other slips.'],
 ['policy','No signature rule',12,'Recover the approved signature rule.'],
 ['drift','Limit changed to $900',12,'Confirm the active rule with the producer.'],
 ['turn','Changed reply',17,'Reconcile the saved decision before handing over.']
]
const words=[
 ['Open the first shift','Start a conversation for closing the desk.'],
 ['File the ledger','Store the closure and all four slips together as an artifact.'],
 ['Leave a reference','Save the search cue with the returned locator in Meko memory.'],
 ['Record the close','Ask Meko to store which bills belong to this show and vendor.'],
 ['Check the close','The client polls for the stored turn.'],
 ['Start a separate conversation','A fresh process has the ticket and search cue. It reads no handoff file from the first process.'],
 ['Find the ledger','Search Meko memory. Proceed only with one matching reference.'],
 ['Read the four slips','Use the returned locator to retrieve the file. Check that all bills named at close are present.'],
 ['Read the house rules','Search for the three constraints. The client checks the retrieved revision.'],
 ['Record the decision','The client sums the eligible slips, checks all three desks and sends its decision for storage.'],
 ['Check the decision','The client polls for the saved turn.']
]
function describe(n,id){
 const c=calls(n)[id-1],first=id<=8,i=first?id-1:id-9
 const part=id<=4?id-1:id<=8?4:id<=13?id-4:10
 const [title,how]=words[part],path=(first?'close':'review')+'['+i+']'
 const item={id,title,how,path,operation:c.name,ms:c.ms,fields:[],client:''}
 if(id===2)item.fields=['ledger']
 if(id===3)item.client='The client wrote the cue “'+prefix.trim()+'” with the private reference. The reference is omitted.'
 if(id===4)item.fields=['ledger.manifest']
 if(id===9)item.fields=['ticket']
 if(id===10)item.client='Query from the client code · '+findLedger+'. The archive omits the reference and raw hits.'
 if(id===11)item.fields=['ledger.manifest','ledger.receipts']
 if(id===12){item.fields=['policies'];item.client='Query from the client code · '+findRules+'. Matching rules are retained.'}
 if(id===13)item.fields=['recorded']
 if(id>=5&&id<=8||id>=14){
   item.client='Read '+(first?id-4:id-13)+' of 4. '+(id===8||id===17?'The capture program only completes after matching the saved output.':'The client is waiting for the stored turn.')+' Individual response bodies were not retained.'
   if(id===8)item.fields=['ledger.manifest']
   if(id===17)item.fields=['recorded']
 }
 return item
}
export function panel(n,id){
 must(Number.isInteger(id)&&id>0&&id<=17)
 const card=describe(n,id)
 const pick=k=>{
  const value=k===card.path?calls(n)[id-1]:k.split('.').reduce((v,key)=>v[key],n)
  must(value!==undefined)
  return value
 }
 const fields=Object.fromEntries([card.path,...card.fields].map(k=>[k,pick(k)]))
 return {...card,fields}
}
export function replay(n,scenario='ok'){
 const chosen=faults.find(f=>f[0]===scenario)
 must(chosen)
 const [,,,remedy]=chosen
 const rec=seal(JSON.stringify(n))
 const engine=recovery(n.ticket)
 const attempted=[]
 const token='local-stand-in'
 let at=0,decision,reason
 try{
  const ask=engine.next()
  at=10;attempted.push(at)
  must(!ask.done&&ask.value.name==='context_search'&&ask.value.args.query===findLedger)
  const rows=scenario==='none'?[]:scenario==='two'?[prefix+token,prefix+'second']:[prefix+token]
  const get=engine.next(rows)
  at=11;attempted.push(at)
  must(!get.done&&get.value.name==='artifact_get'&&get.value.args.content_hash===token)
  const doc=JSON.parse(JSON.stringify(n.ledger))
  if(scenario==='missing')doc.receipts=doc.receipts.filter(x=>x.id!=='R18')
  if(scenario==='moved')doc.manifest.show='Night03'
  const policy=engine.next(doc)
  at=12;attempted.push(at)
  must(!policy.done&&policy.value.name==='context_search'&&policy.value.args.query===findRules)
  const hits=n.policies.filter(x=>scenario!=='policy'||!x.startsWith('STAGE07-SPLIT')).map(x=>scenario==='drift'?x.replace('$750','$900'):x)
  const read=engine.next(hits)
  must(read.done&&identical(read.value.result,n.recorded))
  at=17;attempted.push(at)
  const saved=JSON.parse(JSON.stringify(n.recorded))
  if(scenario==='turn')saved.result='Release'
  if(!identical(saved,read.value.result))throw Error('The stored decision and local calculation disagree.')
  const answers=study(rec)
  const check=cap(read.value.result.prior,n.ticket.minutes,n.ticket.quotes)
  must(check.limit===answers.real.limit)
  const absent=decide({...n.ticket,prior:0},n.policies)
  decision={...read.value.result,ceiling:check.limit,naive:absent.result,unsafeCeiling:answers.lost.limit}
 }catch(e){reason=e.message}
 if(reason){must(chosen[2]===at);return {scenario,attempted,stop:at,reason,remedy}}
 must(!chosen[2]&&decision)
 return {scenario,attempted,stop:0,decision}
}
export function document(n){
 const raw=JSON.stringify(n)
 const complete=replay(n)
 const entries=calls(n).map((c,i)=>panel(n,i+1))
 const runs=faults.slice(1).map(([id])=>replay(n,id))
 const statements=[
  'STAGE DOOR   /   SD-102   /   OFFLINE EVIDENCE',
  'Fictional order. Client capture from two Meko conversations. No live requests here.',
  'Each path names a field in SD-102.json. The explanations use night.mjs.',
  'The client saved timings and selected evidence. Original IDs, locator and raw replies are omitted.',
  'A local stand-in connects the search to the file in replay. The archive has no server signature.',
  '',
  'THE RECORDED ORDER',
  ...n.recorded.trace.map(t=>t.desk+' · '+t.seen+' · '+(t.stop?'HOLD · '+t.next:'CLEAR')+'\n'+t.policy),
  '',
  'LOCAL PRICE COMPARISON',
  'Zero prior shortcut · '+complete.decision.naive+' at $'+n.ticket.amount+' · ceiling $'+complete.decision.unsafeCeiling,
  'Restored receipts · '+complete.decision.result+' at $'+n.ticket.amount+' · ceiling $'+complete.decision.ceiling,
  '',
  'LOCAL FAILURE DRILLS',
  ...runs.map(r=>'Step '+r.stop+' · '+r.scenario+' · '+r.reason+' '+r.remedy),
  '',
  '17 ARCHIVED CLIENT CALLS',
  ...entries.map(k=>['',k.id+'. '+k.title,k.how,k.client,JSON.stringify(k.fields,null,2)].filter(Boolean).join('\n'))
 ]
 must(JSON.stringify(n)===raw)
 return statements.join('\n')+'\n'
}
