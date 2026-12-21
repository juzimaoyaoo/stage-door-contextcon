import {reconstruct} from './receipt.mjs'
import {decide} from './engine.mjs'
const $=id=>document.getElementById(id)
const prices={recorded:310,edge:285,above:286,signed:310,missing:310,duplicate:310,conflict:310}
const choices={recorded:'Original order',edge:'Exactly $750',above:'$1 over',signed:'Add approval',missing:'Lose R18',duplicate:'Scan R18 twice',conflict:'Conflicting R18'}
const add=(parent,tag,text,style='')=>{
 const el=document.createElement(tag)
 el.textContent=text
 if(style)el.className=style
 parent.append(el)
 return el
}
async function start(){
 const res=await fetch('./night.json')
 if(!res.ok)throw Error('No rehearsal')
 const doc=await res.json()
 const {ledger,ticket,policies,recorded}=doc
 const original=reconstruct(ledger.manifest,ledger.receipts,ticket,policies)
 if(!doc.simulation||!doc.distinctConversations||JSON.stringify(original)!==JSON.stringify(recorded))
  throw Error('Record mismatch')
 const lose=ledger.receipts.find(l=>l.id==='R18')
 for(const [code,name] of Object.entries(choices)){
  const button=add($('scenarios'),'button',name)
  button.dataset.variant=code
  button.onclick=()=>draw(code)
 }
 function draw(code){
  for(const el of $('scenarios').children)el.setAttribute('aria-pressed',String(el.dataset.variant===code))
  const t={...ticket,amount:prices[code],sign:code==='signed'}
  const lines=ledger.receipts.filter(l=>code!=='missing'||l.id!==lose.id)
  if(code==='duplicate'||code==='conflict')lines.push({...lose,amount:code==='duplicate'?lose.amount:lose.amount+1})
  $('batch').replaceChildren()
  for(const [i,r] of lines.entries()){
   const row=add($('batch'),'div','')
   const status=r.show!==t.show?'Other show':r.vendor!==t.vendor?'Other vendor':i>3?code==='duplicate'?'Duplicate':'Conflict':'Counted'
   if(status!=='Counted')row.className='off'
   add(row,'b',r.id)
   add(row,'span',r.vendor+' / '+r.show.replace('Night','N'))
   add(row,'em',status)
   add(row,'strong','$'+r.amount)
  }
  const area=$('finding')
  area.replaceChildren()
  const solo=decide({...t,prior:0},policies)
  add(area,'small',code==='recorded'?'Captured outcome · SD-102':'What if · local replay')
  add(area,'div','Checking only $'+t.amount+' would give “'+solo.result+'”.','solo')
  try{
   const result=reconstruct(ledger.manifest,lines,t,policies)
   add(area,'b','$'+result.prior+' + $'+t.amount+' = $'+result.total,'bigSum')
   const passed=result.result==='Release'
   add(area,'h3',passed?'Release order':'Hold for producer')
   let note=passed?t.sign?'Approval is on file. The prior bills still count.':'At exactly $750 the producer does not need to sign.':'The combined amount is $'+(result.total-750)+' over the limit. Request a signature before ordering.'
   if(result.duplicates)note='The second copy of R18 adds $0. '+note
   add(area,'p',note)
   area.dataset.verdict=passed?'go':'hold'
  }catch(error){
   area.dataset.verdict='review'
   add(area,'h3','Stop for manual review')
   add(area,'p',error.message+' The closed shift expects one consistent copy of R17 and R18. An incomplete ledger cannot prove that spending is below $750.')
  }
 }
 const count=doc.close.length+doc.review.length
 $('calltotal').textContent=count+' recorded calls across two processes'
 for(const [name,entries] of [['Night desk',doc.close],['Next shift',doc.review]]){
  const part=add($('twoRuns'),'div','')
  add(part,'h3',name)
  for(const entry of entries){
   const line=add(part,'div','')
   add(line,'code',entry.name)
   add(line,'span',entry.ms+' ms')
  }
 }
 draw('recorded')
 $('openReceipt').disabled=false
 $('openReceipt').onclick=()=>{
  const panel=$('auditSplit')
  panel.hidden=!panel.hidden
  $('openReceipt').setAttribute('aria-expanded',String(!panel.hidden))
  $('openReceipt').textContent=panel.hidden?'Find the other bills →':'Close replay ×'
  if(!panel.hidden)$('receiptCase').scrollIntoView({block:'start'})
 }
}
start().catch(()=>{$('openReceipt').textContent='Could not verify receipts. Reload to retry.'})
