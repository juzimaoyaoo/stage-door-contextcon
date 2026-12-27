import {verifyPackage,simulate} from './revision.mjs'
const el=id=>document.getElementById(id)
function row(parent,tag,content,style=''){
 const item=document.createElement(tag)
 item.textContent=content
 item.className=style
 parent.append(item)
 return item
}
try{
 const response=await fetch('./relay.json')
 if(!response.ok)throw Error('Capture unavailable')
 const packet=await response.json()
 const [before,after]=verifyPackage(packet)
 const roles=['Request · Filed the first order and saved a pointer in memory.','Amend · Retrieved the original and saved its replacement.','Review · Retrieved both orders and the three rules. Checked both versions.']
 let count=0
 for(const [i,run] of packet.runs.entries()){
  const box=row(el('logs'),'details','')
  row(box,'summary',roles[i]+' ('+run.calls.length+')')
  for(const call of run.calls)row(box,'p',++count+'　'+call.name+'　'+call.ms+' ms')
 }
 el('trace').textContent='Inspect '+count+' Meko calls across three shifts'
 after.checks.forEach((check,i)=>{
  const box=row(el('facts'),'div','','audit')
  row(box,'strong',check.desk+' · '+(check.stop?'Hold':'Clear'),check.stop?'status':'pass')
  const prev=before.checks[i].fact
  row(box,'p',prev===check.fact?check.fact+' · unchanged':prev+' → '+check.fact)
  row(box,'small',check.rule)
 })
 function rerun(){
  const x=simulate(packet,{missing:el('missing').checked,signed:el('signed').checked,quote:el('quote').checked})
  el('verdict').textContent=x.missing?'Hold · incomplete file':x.blocks.length?'Hold · '+x.blocks.join(' + '):'Release · $501'
  el('next').textContent=x.missing?'Two revisions expected. Recover the replacement before relying on any approvals.':x.trace.filter(t=>t.stop).map(t=>t.next).join(' ')||'Both checks cleared. The $751 total includes only the replacement and prior spend.'
 }
 for(const id of ['missing','signed','quote'])el(id).onchange=rerun
 const replies=['The earlier approval expired when Finch changed the price.','A competing quote fixes the purchase limit. The show total still needs a signature.','The signature covers the show total. Finch still supplied the only bid.','Exactly. One dollar crossed both limits.']
 Array.from(el('choices').children).forEach((button,i)=>button.onclick=()=>{
  el('quiz').hidden=true
  el('feedback').textContent=replies[i]
  el('answer').hidden=false
  rerun()
  el('headline').focus()
 })
 el('again').onclick=()=>{
  for(const input of document.querySelectorAll('input'))input.checked=false
  el('answer').hidden=true
  el('quiz').hidden=false
  el('choices').firstElementChild.focus()
 }
 el('report').onclick=()=>window.print()
 el('app').hidden=false
 el('loading').hidden=true
}catch{
 el('loading').textContent='Hold. Could not verify the recorded handoff. Reload the hosted page or serve the site over HTTP.'
}
