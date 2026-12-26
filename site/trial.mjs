import {reconstruct} from './receipt.mjs'

export function verifyCapture(d) {
 const {ticket:t,ledger:l,recorded:r}=d
 if(d.simulation!==true||d.distinctConversations!==true||t.ticket!=='SD-102'||t.item!=='Haze fluid'||t.amount!==310||t.sign!==false||t.quotes!==1||t.minutes!==70||t.vendor!=='Vale'||t.show!=='Night04')throw Error('Order mismatch')
 if(![...d.close,...d.review].every(c=>Number.isSafeInteger(c.ms)&&c.ms>=0))throw Error('Unknown call timing')
 for(const [calls,names] of [[d.close,['conversation_create','artifact_put','memory_add','conversation_add_message']],[d.review,['conversation_create','context_search','artifact_get','context_search','conversation_add_message']]]){
  const template=[...names,...Array(4).fill('conversation_get')]
  if(!Array.isArray(calls)||template.length!==calls.length||template.some((name,i)=>calls[i].name!==name))throw Error('Incomplete call trace')
 }
 const expected=reconstruct(l.manifest,l.receipts,t,d.policies)
 if(JSON.stringify(expected)!==JSON.stringify(r)||r.total!==775||r.result!=='Sign off'||r.ids.join(',')!=='R17,R18')throw Error('Recording mismatch')
 const expectedRows=[['R17','Vale','Night04',225],['R18','Vale','Night04',240],['R19','Vale','Night03',180],['R20','Hatch','Night04',90]]
 if(!Array.isArray(l.receipts)||l.receipts.length!==4||!expectedRows.every(([id,vendor,show,amount])=>
  l.receipts.some(x=>x.id===id&&x.vendor===vendor&&x.show===show&&x.amount===amount&&x.currency==='USD'&&x.status==='posted')))throw Error('Receipt mismatch')
}
export const rounds=['Recorded order','Revised quote','Second scan','Incomplete file','Recovered file','Signed order']
export const options=['Release','Sign off','Review']
export function deal(doc,index){
 verifyCapture(doc)
 if(!Number.isInteger(index)||index<0||index>=rounds.length)throw Error('Unknown round')
 const t={...doc.ticket}, l=doc.ledger, m=l.manifest
 const [a,b,c,d]=['R17','R18','R19','R20'].map(id=>l.receipts.find(r=>r.id===id))
 if([1,2].includes(index))t.amount=285
 if([3,4].includes(index))t.amount=286
 if(index===5)t.sign=true
 const stacks=[[d,b,c,a],[c,a,b,d],[b,c,a,d,b],[c,d,a],[b,d,a,c],[a,d,c,b]]
 const receipts=stacks[index]
 let outcome
 try{
  outcome=reconstruct(m,receipts,t,doc.policies)
 }catch(e){
  if(index!==3||e.message!=='Receipt missing. Hold for review.')throw e
 }
 const ids=m.ids.filter(k=>receipts.some(r=>r.id===k))
 const missing=m.ids.filter(k=>!ids.includes(k))
 const answer=outcome?.result??'Review'
 if(!options.includes(answer))throw Error('Unexpected routing')
 return {index,t,receipts,ids,missing,answer,outcome,options}
}
export function mark(day,selected,action){
 if(!options.includes(action)||!Array.isArray(selected)||selected.some(i=>!Number.isInteger(i)||!day.receipts[i])||new Set(selected).size!==selected.length)throw Error('Unknown selection')
 const used=selected.map(i=>day.receipts[i]), chosen=used.map(r=>r.id)
 const missing=day.ids.filter(k=>!chosen.includes(k))
 const extra=used.filter(r=>!day.ids.includes(r.id)).map(r=>r.id)
 const duplicate=chosen.filter((k,i)=>chosen.indexOf(k)!==i)
 const proof=!missing.length&&!extra.length&&!duplicate.length
 const route=action===day.answer
 const why=[]
 for(const id of missing)why.push(id+' belongs to the same show and vendor. Include it once.')
 for(const id of extra)why.push(id==='R19'?'R19 is for Night 03, a different performance.':'R20 is from Hatch, a different vendor.')
 if(duplicate.length)why.push('Both scans are R18. Count either copy once.')
 const total=day.outcome?.total
 const explain=day.missing.length?'R18 is on the closing list but absent from the file. Recover it before adding the bills.':(day.t.sign?'The producer already signed for this total.':total>750?'This is $'+(total-750)+' above the $750 limit. Ask the producer to sign.':'The rule applies above $750. Exactly $750 needs no signature.')
 const math=day.missing.length?'Total unknown':day.ids.map(id=>'$'+day.receipts.find(r=>r.id===id).amount).join(' + ')+' + $'+day.t.amount+' = $'+total
 return {route,proof,correct:route&&proof,why,math,explain,chosen,action}
}
