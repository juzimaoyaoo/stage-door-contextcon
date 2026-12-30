import {showProof} from './proof.mjs'
import {casebook,report} from '../site/casebook.mjs'
import {resume,relation} from '../site/continuity.mjs'
const $=id=>document.getElementById(id)
function put(parent,tag,text,cls=''){
 const el=document.createElement(tag)
 el.textContent=text
 el.className=cls
 parent.append(el)
 return el
}
function download(file,text,type='text/plain'){
 const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url;a.download=file
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const descriptions=[
 ['Start the request','Store the original quote','Publish its location in memory','Save the original turn'],
 ['Start a fresh shift','Look up the first quote','Fetch its original bytes','Store the replacement','Publish its new location','Save the revised turn'],
 ['Start independent review','Find the original','Read the original','Find the replacement','Read the replacement','Retrieve the house rules','Save both verdicts']
]
function logs(el,runs,explain=false){
 el.replaceChildren()
 let count=0
 for(const [i,run] of runs.entries()){
   const block=put(el,'details','')
   put(block,'summary',run.role+' · '+run.calls.length+' calls · '+run.calls.reduce((sum,c)=>sum+c.ms,0)+' ms')
   run.calls.forEach((c,j)=>{
     const row=put(block,'p','')
     const note=explain?' · '+(descriptions[i][j]||'Read back the recorded turn'):''
     put(row,'code',(++count)+'. '+c.name+' · '+c.ms+' ms'+note)
   })
 }
 return count
}
function mount(data){
 const book=casebook(data),{summary:s,tickets}=book
 const relay=data.relay,u=tickets.at(-1),base=resume(relay)
 const [one,two]=base.decisions
 const money=n=>'$'+n
 $('old').textContent=money(one.amount)
 $('initial').textContent='One quote was enough. With earlier bills the total was exactly '+money(one.total)+'.'
 $('new').textContent=money(two.amount)
 $('changed').textContent='Now above $500. The buyer needs a second independent bid.'
 $('total').textContent=money(two.total)
 $('final').textContent='Now above $750. The producer must sign the combined amount.'
 $('reason').textContent='Only the replacement counts. Finch’s earlier $'+base.previous+' plus $'+two.amount+' comes to $'+two.total+'. Delivery at 45 minutes before curtain still allows 30 minutes for setup.'
 $('trail').textContent='Follow the evidence · '+logs($('relayCalls'),u.runs.slice(0,3),true)+' Meko calls across three conversations'
 put($('steps'),'li','The first buyer saved a $'+one.amount+' order as an artifact and put its location in shared memory.')
 put($('steps'),'li','The next shift used that location to retrieve the order. Its new artifact replaced the price with $'+two.amount+'.')
 put($('steps'),'li','A third process fetched both artifacts and all three policies. The delivery check still passed. The $1 increase crossed both spending limits.')
 showProof(data,$,put,download)
 $('summary').textContent=s.orders+' orders · '+s.held+' held · '+(s.orders-s.held)+' clear · '+s.turns+' message writes · '+s.calls+' Meko calls including retries'
 function select(){
   const t=tickets.find(row=>row.id===$('which').value)
   $('caseTitle').textContent=t.id+' · '+t.item+' · '+(t.holds.length?'Hold for '+t.holds.join(' + '):'Clear')
   $('caseNote').textContent=t.note
   $('facts').replaceChildren()
   for(const c of t.facts){
     const a=put($('facts'),'article','','fact')
     put(a,'span',c.desk+' · '+(c.stop?'Hold':'Clear'),'chip '+(c.stop?'hold':'ok'))
     put(a,'h3',c.fact)
     put(a,'p',c.why)
     const d=put(a,'details','');put(d,'summary','Rule & source')
     put(d,'p',c.rule);put(d,'p',c.source,'sub')
   }
   $('caseTools').textContent='Inspect '+logs($('caseCalls'),t.runs)+' calls for '+t.id
 }
 for(const t of [...tickets].reverse())put($('which'),'option',t.id+' · '+t.item).value=t.id
 $('which').value=u.id;$('which').onchange=select;select()
 $('readReport').onclick=$('full').onclick=()=>download('StageDoor-recorded-audit.txt',report(book))
 $('print').onclick=()=>window.print()

 let current=base,locked=false,accepted=base,barrier=null,reading=false
 function branch(id,title,state,shared){
   const card=$(id)
   card.replaceChildren()
   put(card,'span',title+' · Rev '+state.version,'cap')
   const label=state.missing?'Quote missing':'$'+state.price+' quote · $'+state.total+' total'
   put(card,'h3',label)
   const event=state.document.events[shared]
   put(card,'p',event?'First difference · '+event.detail:'No further steps.')
   put(card,'p',state.clear?'Both approvals on this branch.':'Pending · '+state.blocks.join(' + '),'sub')
 }
 function compare(a,b,common){
   $('fork').hidden=false
   $('forkTitle').textContent='The two shifts share '+common+(common===1?' step.':' steps.')
   branch('thisShift','This desk',a,common)
   branch('nextShift','Other shift',b,common)
   $('forkWhy').textContent=barrier==='revise'?
     'The other shift changed the price. The earlier approval cannot cover $752. Confirm the quote with the team, then collect both approvals again.':
     barrier==='lose'?'The other shift reported a missing quote. Recover the document and recheck both approvals.':
     'The histories stay separate. Compare the records before resuming your desk.'
   if(barrier){
     $('keep').hidden=true
     $('open').disabled=$('example').disabled=$('upload').disabled=true
     $('recheck').hidden=false
     $('recheck').textContent=barrier==='revise'?'Recheck $752 from scratch':'Recheck the missing quote'
     $('todo').textContent=barrier==='revise'?'A newer price was reported. Review $752 below.':'A missing quote was reported. Review the records below.'
   }
   $('fork').scrollIntoView?.({block:'nearest'})
 }
 function draw(state,message='',failed=false){
   current=state;locked=failed
   if(!failed)accepted=state
   $('keep').hidden=!failed||!accepted.document.events.length
   $('recheck').hidden=true
   $('fork').hidden=$('keep').hidden
   $('demoBar').hidden=failed||!!state.document.events.length
   $('example').disabled=$('open').disabled=$('upload').disabled=false
   if(!$('fork').hidden){
     $('thisShift').replaceChildren();$('nextShift').replaceChildren()
     $('forkTitle').textContent='Your local steps are still available.'
     $('forkWhy').textContent=message
   }
   $('message').textContent=message
   $('rev').textContent=failed?'Import stopped':'Revision '+state.version+' · '+(state.version===3?'Local price change':'Recorded price')
   $('consequence').className=!failed && state.clear?'good':''
   $('outcome').textContent=failed?'Hold for verification':state.clear?'Clear at $'+state.total:'Hold · '+state.blocks.join(' + ')
   $('math').textContent=failed?'No checkpoint accepted.':state.missing?'Two revisions expected. Only the superseded order is available.':'$'+state.previous+' prior + $'+state.price+' now = $'+state.total+' for this show.'
   $('todo').textContent=failed?'Use a file that continues your steps, or start over.':state.missing?'Recover the current quote before acting.':state.clear?
     (state.version===2?'Try the $502 price change. Will the $751 signature still apply?':'The bid and signature both match revision 3.'):
     state.checks.filter(t=>t.stop).map(t=>t.next).join(' ')
   if(state.document.freshReview&&!failed)$('todo').textContent+=' Recheck here. A saved file cannot supply these steps.'
   $('actions').replaceChildren()
   if(!failed)for(const action of state.options){
     const label={quote:'Add independent bid',approve:'Sign $'+state.total,revise:'Raise price to $502',lose:'Lose revision 2',recover:'Recover revision 2'}[action]
     const button=put($('actions'),'button',label,action==='recover'||(action==='revise'&&state.clear)?'primary':'')
     button.onclick=()=>{
       if(locked||current!==state)return
       const next=state.next(action)
       draw(next)
       const target=next.options.length?$('actions').firstElementChild:$('reset')
       target.focus({preventScroll:true})
       $('consequence').scrollIntoView?.({block:'nearest'})
     }
   }
   if(!failed && state.options.length===0)put($('actions'),'strong','Shift complete. Save the checkpoint or start over.')
   $('events').replaceChildren()
   if(!failed)for(const entry of state.document.events)put($('events'),'li',entry.detail+' '+(entry.blocks.length?'Hold · '+entry.blocks.join(' + '):'Clear at $'+entry.total+'.'))
   $('events').hidden=failed||!state.document.events.length
   $('save').disabled=failed
 }
 let seq=0
 function offer(state,message){
   if(barrier)return
   const {kind,common}=relation(accepted,state)
   // A forced recheck can have the same short prefix as the rejected
   // handoff. Matching that prefix never proves that the work was redone.
   const fresh=accepted.document.freshReview
   if(fresh&&kind==='same')state=accepted
   if(fresh&&kind==='extends'&&state.version===accepted.version){
     draw(accepted,'Recheck still required. The file was not applied. Complete the remaining steps at this desk.')
     return
   }
   const newPrice=fresh&&state.version>accepted.version
   if(kind==='older'||kind==='fork'||newPrice){
     const why=kind==='older'?'Older checkpoint.':'Separate histories after '+common+(common===1?' shared step.':' shared steps.')
     const last=accepted.version,other=state.version
     const note=kind==='older'?' The file would undo local steps.':' Check the two histories with the other shift.'
     barrier=kind!=='fork'&&!newPrice?null:other>last?'revise':other===last&&state.missing&&!accepted.missing?'lose':null
     draw(accepted,why+' This desk has revision '+last+'. The file has revision '+other+'.'+note+' No approvals were merged.'+(barrier?' Review the conflict before continuing.':' Resume this desk or start over for a separate exercise.'),true)
     compare(accepted,state,common)
     return
   }
   draw(state,kind==='same'?'Same steps. No approvals changed.':message)
 }
 $('recheck').onclick=()=>{
   if(!barrier)return
   seq++
   const action=barrier
   barrier=null
   const checkpoint={...base.next(action).document,freshReview:true}
   draw(resume(relay,checkpoint),'A new review started. No approvals were carried over from either shift.')
   $('consequence').scrollIntoView?.({block:'nearest'})
   $('actions').firstElementChild?.focus({preventScroll:true})
 }
 $('compare').onclick=()=>{
   if(locked||current.document.events.length)return
   seq++
   draw(base.next('quote').next('approve'))
   offer(base.next('revise'),'')
 }
 $('keep').onclick=()=>{if(barrier||reading)return;seq++;draw(accepted,'Resumed the local steps. The other file was not applied.')}
 $('reset').onclick=()=>{seq++;barrier=null;reading=false;draw(base)}
 $('save').onclick=()=>{
   if(!locked)download('SD-113-rehearsal.json',JSON.stringify(current.document,null,2)+'\n','application/json')
 }
 $('example').onclick=()=>{
   if(barrier||reading)return
   seq++
   const saved=base.next('quote').next('approve').document
   offer(resume(relay,JSON.parse(JSON.stringify(saved))),'Loaded two simulated steps. Raise the price to test the earlier approval.')
 }
 $('open').onclick=()=>$('upload').click()
 $('upload').onchange=async()=>{
   const file=$('upload').files[0]
   if(!file||barrier||reading)return
   $('upload').value=''
   const attempt=++seq
   reading=true
   draw(base,'Checking the file…',true)
   $('keep').hidden=$('fork').hidden=true
   $('open').disabled=$('upload').disabled=$('example').disabled=true
   try{
     if(file.size>16000)throw Error()
     const state=resume(relay,JSON.parse(await file.text()))
     if(attempt!==seq)return
     reading=false
     offer(state,'Replayed '+state.document.events.length+' steps. Continue this simulation.')
   }catch{
     if(attempt!==seq)return
     reading=false
     draw(base,'Invalid file. Choose a Stage Door checkpoint smaller than 16 KB.',true)
   }
 }
 draw(base)
 $('app').hidden=false;$('loading').hidden=true
}
try{mount(JSON.parse($('evidence').textContent))}
catch{$('loading').textContent='Hold. The recorded data and trace checks disagree. Reopen a clean copy of the audit desk.'}
