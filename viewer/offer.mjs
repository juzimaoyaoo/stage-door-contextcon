import {document as reportWitness,panel,replay,faults} from '../site/witness.mjs'
import {tally,seal,study,drill,inspect,rank,report} from '../site/offer.mjs'
const stage=document.getElementById('stage')
const pages=document.getElementById('panels').content
const cached=new Map(Array.from(pages.querySelectorAll('[id]'),node=>[node.id,node]))
const el=id=>cached.get(id)||document.getElementById(id)
let live=''
function mount(id){
 const next=el(id)
 stage.replaceChildren(next)
 live=id
}
const say=(id,text)=>el(id).textContent=text
const hide=(id,bool)=>el(id).hidden=bool
const put=(parent,tag,text,css)=>{
 const a=document.createElement(tag)
 if(css)a.className=css
 if(text)a.textContent=text
 parent.append(a)
 return a
}
function warn(text=''){say('error',text);hide('error',!text)}
function save(name,body,type='application/json'){
 const ref=URL.createObjectURL(new Blob([body],{type}))
 const a=document.createElement('a');a.href=ref;a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(ref),45000)
}
const usd=x=>'$'+x
const number=(k,allowZero=true)=>{
 const v=el(k).value.trim()
 if(!/^(?:0|[1-9]\d{0,4})$/.test(v)||(!allowZero&&v==='0'))throw Error('Enter an amount in whole dollars from '+(allowZero?'0':'1')+' to 99999.')
 return Number(v)
}
const at=(target,top=false)=>{
 el(target).focus({preventScroll:true})
 if(top)window.scrollTo(0,0)
 else el(target).scrollIntoView({block:'start'})
}
const route=roles=>roles.length?'Hold for '+roles.join(' + '):'Clear in rehearsal'
const value=(limit)=>limit?usd(limit):'None'
const clock=ms=>Math.ceil(ms/10)/100+' s'
const emptyIds=k=>k.length?k.join(' + '):'None'
const point=(id,on)=>el(id).setAttribute('aria-current',on?'step':'false')
function begin(raw){
 const base=seal(raw)
 const html=JSON.parse(el('bundle').textContent)
 if(typeof html!=='string'||tally(html)!=='@@TALLY@@'||!html.includes('<script id="input" type="application/json">'+raw+'<'+'/script>'))throw Error('Unexpected rehearsal companion.')
 if(!html.startsWith('<!doctype html>')||!html.includes('Stage Door'))throw Error('Rehearsal tool unavailable.')
 let phase='',started=0,firstMs=0,first=null,last=null,chosen=new Set(),bare,d=base,missing=false
 let witness=null,selected=10
 const archive=JSON.parse(raw)
 const page=id=>{
  // Replace the actual subtree. The other pages are detached, not visually hidden.
  const next=id?'trace':'review'
  mount(next)
  const heading=id?'caseTitle':'summary'
  const move=()=>{if(live===next&&phase==='result')at(heading,true)}
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(move)
  else move()
 }
 const call=(id)=>{
    if(phase!=='result'||d.id)return
    selected=id
    const a=panel(archive,id)
    say('which',(id<9?'Closing':'Review')+' shift · '+id+' / 17')
    say('callTitle',a.title)
    say('operation',a.operation+'  ·  '+a.ms.toLocaleString('en-US')+' ms')
    say('callNote',a.how)
    say('clientNote',a.client);hide('clientNote',!a.client)
    say('fields',JSON.stringify(a.fields,null,2))
    el('prevCall').disabled=id===1;el('nextCall').disabled=id===17
    for(const b of [...el('calls').children,...el('path').children])b.setAttribute('aria-pressed',String(b.recordedCall===id))
 }
 function fail(kind){
    if(phase!=='result'||d.id)return
    witness=replay(archive,kind)
    missing=kind==='missing'
    el('fault').value=kind
    const {stop,reason,remedy,decision}=witness
    if(stop){
     say('outcome','Stop at step '+stop)
     say('cause',reason);say('fix',remedy)
    }else{
     say('outcome','The $310 offer needs a signature.')
     say('cause','Assuming zero history would let it through. The two earlier bills push the total to $'+decision.total+'.')
     say('fix','Meko supplied the evidence. The client checked it and calculated the $'+decision.ceiling+' limit.')
    }
    el('verdict').className=stop?'stack lost':'stack'
    el('repair').disabled=!stop
    call(stop||10)
    refresh()
 }
 function prepare(){
  for(const id of ['path','desks','fault','calls'])el(id).replaceChildren()
  for(const [i,c] of d.calls.entries()){
   const num=i+1
   const b=put(el('calls'),'button',String(num))
   b.setAttribute('aria-label','Call '+num+' · '+c.name+' · '+c.ms+' ms')
   b.recordedCall=num;b.onclick=()=>call(num)
  }
  for(const [num,label,verb] of [[10,'Find','Search memory'],[11,'Recover','Read the file'],[12,'Check','Load rules'],[13,'Record','Store verdict']]){
   const b=put(el('path'),'button')
   b.recordedCall=num;b.onclick=()=>call(num)
   put(b,'b',String(num));const detail=put(b,'span',label)
   put(detail,'small',verb)
  }
  for(const [id,name] of faults){const o=put(el('fault'),'option',name);o.value=id}
  const {decision}=replay(archive)
  for(const t of decision.trace){
   const box=put(el('desks'),'article','',t.stop?'blocked':'')
   const top=put(box,'div','','line')
   put(top,'b',t.desk);put(top,'strong',t.stop?'HOLD':'CLEAR')
   const panel=put(box,'details')
   put(panel,'summary',t.seen)
   put(panel,'p',t.policy,'small')
   if(t.stop)put(panel,'p',t.next)
  }
  el('fieldPanel').open=false;el('allCalls').open=false
  fail('ok')
 }
 function evidence(){
  if(phase!=='result'||d.id)return
  page(1)
 }
 el('seeTrace').onclick=evidence
 el('returnEvidence').onclick=evidence
 el('prevCall').onclick=()=>{if(selected>1)call(selected-1)}
 el('nextCall').onclick=()=>{if(selected<17)call(selected+1)}
 el('backDesk').onclick=()=>{if(phase==='result'){page(0)}}
 el('repair').onclick=el('restore').onclick=()=>fail('ok')
 el('fault').onchange=()=>fail(el('fault').value)
 el('explain').onclick=()=>{if(phase==='result'&&!d.id)save('SD-102-trace.txt',reportWitness(archive),'text/plain;charset=utf-8')}
 const duration=()=>Math.ceil(performance.now()-started)
 function launch(id){
  const next=drill(base,id)
  witness=null
  d=next;phase='blank';chosen.clear();missing=false
  mount('task');hide('early',false);hide('late',true);warn()
  el('slips').replaceChildren()
  point('turnOne',true);point('turnTwo',false)
  for(const k of ['old','new'])el(k).value=''
  say('ticket',id?'Practice '+id:'SD-102   /   Request')
  say('lead',d.t.minutes+' minutes');say('bids',String(d.t.quotes))
  say('sourceType',id?'Practice with new fictional inputs. Your first attempt is locked.':'The earlier shift used Meko to leave a ledger for you. You’ll replay two recorded conversations. Your answers stay on this device.')
  if(id)at('headline',true)
  started=performance.now()
 }
 function count(){say('count',chosen.size+' of 4 selected. Enter 0 if no price works.')}
 function slips(){
  const order=[2,0,1,3].map(n=>d.rows[(n+d.id)%4])
  el('slips').replaceChildren()
  const copy=d
  for(const [id,show,vendor,amt] of order){
   const b=put(el('slips'),'button','','slip')
   b.setAttribute('aria-pressed','false')
   const top=put(b,'span','','line')
   put(top,'span',id,'flag');put(top,'b',usd(amt));const icon=put(top,'i','')
   icon.setAttribute('aria-hidden','true')
   put(b,'span',vendor+'  /  '+show,'who')
   b.onclick=()=>{
    if(phase!=='restored'||copy!==d)return
    if(chosen.has(id))chosen.delete(id);else chosen.add(id)
    b.setAttribute('aria-pressed',String(chosen.has(id)));icon.textContent=chosen.has(id)?'✓':''
    count()
   }
  }
  count()
 }
 function recover(){
  if(phase!=='blank')return
  try{bare=number('old')}catch(e){warn(e.message);el('old').focus();return}
  firstMs=duration();phase='restored';warn()
  point('turnOne',false);point('turnTwo',true)
  hide('early',true);hide('late',false)
  say('question',(d.id?'':'Your shift found the file through Meko memory. ' )+'Select all earlier bills that belong to Vale on Night 04. Your first ceiling was '+usd(bare)+'.')
  slips()
  at('lateTitle')
 }
 function result(){
  if(phase!=='restored')return
  let restored
  try{restored=number('new')}catch(e){warn(e.message);el('new').focus();return}
  const scored=rank(d,{ids:[...chosen],restored,bare,firstMs,totalMs:duration()})
  if(!first)first=scored
  last=scored;phase='result';warn()
  mount('review')
  const s=study(d),cost=d.t.amount,ceiling=s.real.limit,lo=s.lost.limit
  say('round',d.id?'Practice '+d.id+'  /  Fictional variation':'SD-102   /   The recorded order')
  say('summary',d.id?route(s.route):'Call the producer or cut '+usd(cost-ceiling)+'.')
  say('math',usd(s.prior)+' in earlier bills + '+usd(cost)+' now = '+usd(s.total)+'. '+(s.total>750?'That is '+usd(s.total-750)+' above the signature threshold.':s.total===750?'Exactly $750 needs no signature.':'This stays below the signature threshold.')+
   (d.t.minutes<30?' The delivery is also too late.':''))
  say('was',value(lo));say('is',value(ceiling))
  el('earlier').style.width=Math.min(100,s.prior/7.5)+'%'
  el('now').style.width=ceiling/7.5+'%'
  say('scaleKey',usd(s.prior)+' already spent · '+(ceiling?usd(ceiling)+' available on these terms':'No positive price works on these terms')+' · $750 signature line')
  say('next',ceiling?'At '+usd(ceiling)+', no extra step. At '+usd(ceiling+1)+', call '+s.real.next.join(' and ')+'.':'Even at $1, call '+s.real.next.join(' and ')+'.')
  el('proof').replaceChildren()
  for(const [id,show,vendor,amount] of d.rows){
   const p=put(el('proof'),'p'),hit=d.must.includes(id)
   put(p,'b',id+' · '+vendor+' / '+show)
   put(p,'span',usd(amount)+' · '+(hit?'Counted':show===d.t.show?'Other vendor':'Other night'),hit?'in':'')
  }
  const marks=el('marks');marks.replaceChildren()
  for(const [title,choice,correct,yes] of [['Empty desk',usd(last.bare),usd(lo),last.desk],['Slips',emptyIds(last.ids),emptyIds(d.must),last.match],['Restored',usd(last.restored),usd(ceiling),last.price]]){
   const p=put(marks,'p','',yes?'hit':'miss')
   put(p,'b',title);put(p,'span',choice+(yes?'  ✓':'  →  '+correct))
  }
  say('elapsed',(last.exact?'All three correct':'Review the differences')+' · '+clock(last.totalMs)+' from display. '+(last.onTime?'Within 60 seconds.':last.totalMs>60000?'Over 60 seconds.':''))
  say('saved','First try · '+(first.exact?'All correct':'Needs review')+' · '+clock(first.totalMs)+'. Reloading starts over.')
  el('again').disabled=d.id>=9999
  el('price').value=String(cost);el('mins').value=String(d.t.minutes);el('quotes').value=String(d.t.quotes)
  el('calls').replaceChildren()
  hide('seeTrace',!!d.id)
  if(!d.id){
   say('origin','Two conversations · 17 archived calls. Open the source of each check or take away the file reference.')
   prepare()
  }else say('origin','Fictional practice only. These amounts do not come from the recorded call.')
  refresh()
  at('summary',true)
 }
 function refresh(operation){
  if(phase!=='result')return
  const absent=d.must[1]
  say('lose',missing?'Recover '+absent:'Lose '+absent)
  for(const id of ['carry','step','edge'])el(id).disabled=true
  const stopped=!!witness?.stop
  el('lose').disabled=stopped&&!missing
  hide('restore',!stopped||missing)
  hide('returnEvidence',!stopped)
  if(stopped&&!missing){
   say('answer','No decision · Test stopped at step '+witness.stop+'.')
   say('why',witness.reason+' '+witness.remedy)
   return
  }
  if(missing){
   const rows=d.rows.filter(r=>r[0]!==absent)
   try{study(d,rows)}catch(e){
    say('answer','No decision · '+absent+' is missing.')
    say('why','A closed ledger names '+emptyIds(d.must)+'. A missing slip is not a zero. Recover it before testing another price.')
    return
   }
   throw Error('Missing evidence was accepted.')
  }
  try{
   const lead=el('mins').value.trim(),q=Number(el('quotes').value)
   if(!/^(?:0|[1-9]\d{0,3})$/.test(lead)||+lead>1440)throw Error('Lead time must be 0 to 1440 whole minutes.')
   let amount=number('price',false)
   let m=inspect(d,amount,+lead,q)
   if(operation==='edge')amount=m.offer.limit
   if(operation==='step')amount++
   if(amount!==Number(el('price').value)){
    m=inspect(d,amount,+lead,q)
    el('price').value=String(amount)
   }
   const limit=m.offer.limit
   say('answer',usd(amount)+' now · '+usd(m.total)+' combined · '+route(m.roles))
   say('why',limit?'No further checks through '+usd(limit)+'. At '+usd(limit+1)+' call '+m.offer.next.join(' and ')+'.':'No positive offer works. Even $1 would require '+m.offer.next.join(' and ')+'.')
   el('carry').disabled=false;el('step').disabled=amount===99999;el('edge').disabled=!limit
   if(operation==='save')save('Stage-Door-unsigned.json',m.json)
  }catch(e){say('answer','No decision');say('why',e.message)}
 }
 el('read').onclick=recover;el('check').onclick=result
 for(const [field,handler] of [['old',recover],['new',result]])el(field).onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();handler()}
 }
 for(const id of ['price','mins','quotes'])el(id).oninput=el(id).onchange=()=>refresh()
 el('lose').onclick=()=>{
  if(phase!=='result')return
  if(!d.id){if(!el('lose').disabled)fail(missing?'ok':'missing');return}
  missing=!missing;refresh()
 }
 for(const op of ['edge','step'])el(op).onclick=()=>refresh(op)
 el('again').onclick=()=>{if(phase==='result'&&d.id<9999)launch(d.id+1)}
 el('result').onclick=()=>{if(phase==='result')save('Stage-Door-first-and-latest.json',report(first,last))}
 el('capture').onclick=()=>{if(phase==='result'&&!d.id)save('SD-102.json',raw)}
 el('carry').onclick=()=>refresh('save')
 el('ledger').onclick=()=>{if(phase==='result')save('Stage-Door-ledger.html',html,'text/html;charset=utf-8')}
 launch(0)
}
try{begin(el('night').textContent)}
catch{
 stage.replaceChildren();hide('blocked',false)
 say('blocked','Hold. This copy could not verify the archived order, rules or tools. Reopen the intact source file.')
}
