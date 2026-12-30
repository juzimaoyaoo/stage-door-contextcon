import {source,grade,decode,memo,receipt,summary,reasons,routes} from '../site/dock.mjs'
const $=id=>document.getElementById(id)
const put=(id,text)=>$(id).textContent=text
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
function tag(el,kind,text,css){
 const item=document.createElement(kind)
 if(css)item.className=css
 if(text)item.textContent=text
 el.append(item)
 return item
}
function play(src){
 let page,clock,start,first,last,attempt=0,mask,route,basis,read,imported
 const next=(id,name,target)=>{
  page=id
  for(const view of ['intro','outgoing','transfer','incoming','results'])$(view).hidden=view!==id
  put('phase',name)
  if(target){$(target).focus({preventScroll:true});window.scrollTo(0,0)}
 }
 const elapsed=()=>Math.max(0,Math.round(performance.now()-start))
 const seconds=v=>Math.ceil(v/1000)+' s'
 const tick=()=>{
  const d=120000-elapsed(),s=Math.ceil(Math.abs(d)/1000)
  $('time').setAttribute('data-late',String(d<0))
  put('time',(d<0?'+':'')+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'))
 }
 const begin=fromNote=>{
  imported=fromNote;start=performance.now()
  $('time').hidden=false;tick();clock=setInterval(tick,200)
 }
 const deskNames=['Stage manager','Buyer','Producer']
 const subtitles=['The crew needs at least 30 minutes.','An order above $500 needs two quotes.','The producer signs above $750 for this vendor and show.']
 const now=['Delivery '+src.lead0+' min before curtain.','Lift quoted $'+src.amount+'. '+src.quotes+' quotes on file.','$'+src.prior+' earlier with Lift this show. No signature.']
 for(let i=0;i<3;i++){
  const card=tag($('slips'),'article','','paper card')
  tag(card,'small','Turn '+(i+1)+' / '+deskNames[i])
  tag(card,'strong',[src.lead0+' minutes','$'+src.amount,'$'+src.prior+' earlier'][i],'big')
  tag(card,'p',['Before curtain.',src.quotes+' quotes on file.','Lift · same show · unsigned.'][i])
  tag(card,'p',subtitles[i],'muted')
  const cut=tag($('archive'),'div','','note')
  tag(cut,'small','Turn '+(i+1)+' / '+deskNames[i])
  tag(cut,'strong',now[i])
  tag(cut,'span',subtitles[i],'muted')
 }
 const outgoing=[...deskNames,'All clear'].map((label,i)=>{
  const btn=tag($('desks'),'button',label)
  btn.onclick=()=>{
   if(page!=='outgoing')return
   mask=i===3?0:((mask||0)^(1<<i))||null
   refreshOutgoing()
  }
  return btn
 })
 function refreshOutgoing(){
  outgoing.forEach((btn,i)=>pressed(btn,i===3?mask===0:Boolean(mask&(1<<i))))
  $('pass').disabled=mask==null
 }
 function startShift(){
  begin(false);mask=null
  refreshOutgoing()
  $('portable').open=false
  next('outgoing','Shift 1 of 2','aTitle')
 }
 const buttons=(id,values,labels,act)=>values.map((v,i)=>{
  const btn=tag($(id),'button',labels[i])
  btn.onclick=()=>{if(page==='incoming'){act(v);checkForm()}}
  return btn
 })
 const moves=buttons('routes',routes,['Release now','Stage manager','Buyer','Producer'],v=>route=v)
 const clauses=buttons('rules',reasons,['LEAD · Time for setup','CAP · Quotes for one order','SPLIT · All bills, same vendor and show'],v=>basis=v)
 function checkForm(){
  moves.forEach((b,i)=>pressed(b,route===routes[i]))
  clauses.forEach((b,i)=>pressed(b,basis===reasons[i]))
  const s=$('amount').value
  const msg=!route?'Choose an action.':!(/^[1-9][0-9]{0,3}$/.test(s))?'Enter a whole amount from 1 to 9999.':!basis?'Choose a rule.':''
  $('check').disabled=Boolean(msg)
  put('hint',msg||(read?'Ready to compare with the recorded decision.':'You can answer now. Open the turns to support your reasoning.'))
  return !msg
 }
 function receive(){
  route=null;basis=null;read=false
  put('radio','Delivery moved from '+src.lead0+' to '+src.lead+' min before curtain.')
  put('origin','Stage manager · Meko call 8 restored the saved turn in '+src.calls[7].ms+' ms.')
  put('note',memo(mask).label)
  $('amount').value='';$('recover').hidden=false;$('archive').hidden=true
  next('incoming',imported?'Incoming only':'Shift 2 of 2','bTitle')
  checkForm()
 }
 $('start').onclick=()=>{if(page==='intro')startShift()}
 $('load').onclick=()=>{
  if(page!=='intro')return
  let note
  try{note=decode($('code').value)}catch{put('invalid','Unknown note. Ask the first shift to read their code again.');return}
  mask=note.mask;begin(true);receive()
 }
 $('pass').onclick=()=>{
  if(page!=='outgoing'||mask==null)return
  put('token',memo(mask).code)
  next('transfer','Handoff','tTitle')
 }
 $('take').onclick=()=>{if(page==='transfer')receive()}
 $('recover').onclick=()=>{
  if(page!=='incoming')return
  $('archive').hidden=false;$('recover').hidden=true;read=true
  $('archive').setAttribute('tabindex','-1');$('archive').focus({preventScroll:true});checkForm()
 }
 $('amount').oninput=()=>{if(page==='incoming')checkForm()}
 const trace=(slot,lst)=>lst.forEach(({name,ms},i)=>tag($(slot),'div',(i+1)+'  '+name+' · '+ms+' ms'))
 const detail=(id,r)=>{
  $(id).replaceChildren()
  summary(r).forEach((v,i)=>{
   const block=tag($(id),'div','','attempt')
   tag(block,'b',['Outgoing','Next desk','Amount','Rule','Evidence','Clock'][i])
   tag(block,'span',v)
  })
 }
 $('check').onclick=()=>{
  if(page!=='incoming'||!checkForm())return
  const ms=elapsed();clearInterval(clock);$('time').hidden=true
  last=grade(src,{route,total:Number($('amount').value),read,mask,imported,elapsed:ms,basis})
  ++attempt
  if(!first)first=last
  put('stamp',(attempt===1?'First attempt':'Practice '+(attempt-1))+' / '+seconds(ms)+(imported?' · Incoming only':' · Both shifts'))
  put('rTitle',!last.correct?'Hold for the producer.':!last.read?'Right call. No record opened.':
   !last.outgoing?'You caught the handoff error.':last.inTime?'Both desks agree with the record.':'Correct. The order still waits.')
  const comments=[]
  if(!last.outgoing)comments.push('The outgoing note needed both the stage manager and producer.')
  if(!last.action)comments.push('Only the producer still has work to do.')
  if(!last.money)comments.push('Lift billed $'+src.total+' across both purchases.')
  if(!last.rule)comments.push('The vendor total is governed by SPLIT.')
  if(!last.read)comments.push('The original turns were not opened on the incoming desk.')
  if(last.inTime)comments.push('Complete in two minutes or less. You checked the turns and explained the hold.')
  else if(ms>120000)comments.push('Over two minutes. Take your time with the evidence.')
  else if(imported)comments.push('The note came from a code. Only this desk was timed.')
  put('verdict',comments.join(' '))
  put('delivery',src.lead0+' → '+src.lead+' minutes. The new time meets the exact minimum.')
  put('quotes','The $'+src.amount+' order is over $500. Both quotes were already on file.')
  put('signature','$'+src.prior+' earlier + $'+src.amount+' now = $'+src.total+' with Lift. That is $'+(src.total-750)+' above the $750 limit. Ask the producer to sign that total.')
  $('end').hidden=false;$('signed').hidden=true;$('details').open=false
  put('initial',first.imported?'Incoming shift only':first.inTime?'Complete within 120 seconds':first.team?'Correct after 120 seconds':'Incomplete handoff')
  detail('first',first);$('more').hidden=attempt===1
  if(attempt>1)detail('recent',last)
  if(attempt===1){
   put('reason','Scheduling, quotes and signature came from the original three turns on 21 Dec 2026. The radio line in this exercise paraphrases the first saved remedy. Call 8 read it back from Meko after an interruption.')
   put('rule','Producer evidence · '+src.original[2]+' · STAGE07-SPLIT · '+src.ruleText[2])
   trace('original',src.times.map((ms,i)=>({ms,name:['conversation_create','context_search','conversation_add_message','conversation_add_message','conversation_add_message','conversation_get'][i]})))
   trace('chain',src.calls)
  }
  next('results','Debrief','rTitle')
 }
 $('end').onclick=()=>{
  if(page!=='results')return
  put('final','Later in the rehearsal · Release')
  put('ending','Call 9 stored the producer’s simulated approval. '+src.actions[1]+'. Calls 14 and 15 saved and retrieved the '+src.bytes+'-byte artifact. That signature was absent at handoff.')
  $('end').hidden=true;$('signed').hidden=false
 }
 $('retry').onclick=()=>{if(page==='results')startShift()}
 $('save').onclick=()=>{
  if(page!=='results')return
  const a=document.createElement('a'),blob=new Blob([receipt(src,first,last,attempt)],{type:'text/plain;charset=utf-8'})
  const url=URL.createObjectURL(blob)
  a.href=url;a.download='Stage-Door-107-handoff.txt'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 $('guard').hidden=true;next('intro','SD-107')
}
try{play(source(JSON.parse($('input').textContent)))}catch{
 for(const k of ['intro','outgoing','transfer','incoming','results'])$(k).hidden=true
 $('guard').hidden=false;put('guard','Hold the exercise. The recorded handoff could not be verified.')
}
