import {prepare,shuffle,examiner,roles,remedy} from '../site/hotseat.mjs'
const $=k=>document.getElementById(k),say=(k,v)=>$(k).textContent=v
const part=(root,tag,txt='',style='')=>{const a=document.createElement(tag);a.textContent=txt;a.className=style;root.append(a);return a}
const show=(k,on)=>$(k).hidden=!on
const stop=()=>{for(const k of ['live','start','record'])show(k,false);say('warning','Stopped. The order or its supporting records could not be verified.');show('warning',true)}
const guard=f=>()=>{try{f()}catch(e){stop()}}
const names=mask=>roles.filter((x,i)=>mask&(1<<i)).join(' + ')||'None'
const tick=()=>performance.now(),time=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')
const when=r=>r.familiar?'Familiar / helped':r.interrupted?'Interrupted':!r.first?'Practice':'First look · self-report'
const rando=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
let test,t0
function update(){
 if(!test||![1,2].includes(test.stage))return
 const elapsed=tick()-t0
 say('clock',time(elapsed)+' / 2:00')
 say('condition',elapsed>120000?'Continue at your pace':'Clock running')
}
function deal(){
 test.start(t0=tick());if(document.hidden)test.pause()
 show('live',true);show('record',false);show('start',false);$('evidence').open=false
 update()
 const d=test.item
 say('index','Order '+(test.history.length+1)+' of 13')
 say('ticket',d.id+'　/　'+d.vendor)
 say('item',d.item)
 say('note','The theater has already spent $'+d.prior+' with '+d.vendor+' for the same show.'+(d.id==='SD-113'?' Use revision 2. It replaces the original $500 quote.':''))
 const rows=$('facts');rows.replaceChildren()
 for(const f of d.source.facts){
  const a=part(rows,'article')
  part(a,'h3',f.desk)
  part(a,'p',f.fact,'fact')
  if(f.desk==='Buyer'&&d.quotes>1)part(a,'p','This rehearsal treats the two quotes as independent. The trace stores a count only.','explain')
  part(a,'p',f.rule.split(' | ')[1],'explain')
  part(a,'div',f.rule.split(' | ')[0]+' · '+f.source,'muted')
 }
 say('call',d.source.runs.map(r=>r.role+'\n'+r.calls.map((v,j)=>(j+1)+'. '+v.name+' · '+v.ms+' ms').join('\n')).join('\n\n'))
 ask()
}
function ask(){
 const fixes=test.stage===2
 show('check',true);show('report',false);show('next',false)
 const prompts=fixes?remedy:roles
 const picks=[-1,-1,-1]
 say('which',fixes?'02　/　Action':'01　/　Decision')
 say('prompt',fixes?'What needs to change?':'Who must hold the order?')
 say('pin',fixes?'Your first choice is locked. Select only changes that are necessary.':'Choose Hold for every desk that needs to act. Mark the other desks Clear.')
 const root=$('answers');root.replaceChildren()
 $('check').disabled=true
 say('check',fixes?'Check my decision →':'Lock the desks →')
 for(const [i,v] of prompts.entries()){
   const box=part(root,'div','','decide')
   part(box,'strong',v)
   const group=part(box,'div','','pair'),buttons=[]
   for(const [index,label] of (fixes?['Skip','Apply']:['Clear','Hold']).entries()){
    const b=part(group,'button',label);buttons.push(b);b.setAttribute('aria-label',v+' · '+label);b.setAttribute('aria-pressed','false')
    b.onclick=guard(()=>{
     picks[i]=index
     buttons.forEach((o,j)=>o.setAttribute('aria-pressed',String(index===j)))
     $('check').disabled=picks.includes(-1)
    })
   }
 }
 const serial=test.stage
 $('check').onclick=guard(()=>{
   if(test.stage!==serial||picks.includes(-1))return
   $('check').disabled=true
   const r=test.grade(picks.reduce((a,p,i)=>a|(p<<i),0),tick())
   if(!r)ask();else end(r)
 })
 $('prompt').focus({preventScroll:true})
}
function end(r){
 const d=test.item,rows=test.history
 $('answers').replaceChildren()
 say('clock',time(r.ms)+' / 2:00')
 say('condition',when(r))
 say('which',r.clean?'All choices match':'Check the differences')
 say('prompt',r.expected?'Hold for '+names(r.expected):'All three desks clear')
 say('pin',r.unsafe?'You would have released a blocked order.':r.remaining?'Your changes still leave a hold for '+names(r.remaining)+'.':r.unnecessary?'You requested changes the order did not need.':!r.clean?'Your fixes work. Check which desks flagged the order.':'You found every condition and selected only the changes needed.')
 const root=$('report');root.replaceChildren();show('report',true);show('check',false)
 d.source.facts.forEach((f,i)=>{
  const row=part(root,'article')
  part(row,'h3',f.desk+' · '+(f.stop?'Hold':'Clear'))
  part(row,'p',f.why)
  const given=(r.desks>>i&1?'Hold':'Clear')+' / '+(r.fixes>>i&1?'Apply':'Skip')
  const ok=!(((r.desks^r.expected)|(r.fixes^r.expected))>>i&1)
  part(row,'p','You chose '+given+(ok?' ✓':' · Review') ,'muted')
 })
 if(d.id==='SD-107'){
   const past=part(root,'details')
   part(past,'summary','Earlier recovery drill · separate from your answers')
   part(past,'p',d.source.note,'muted')
 }else part(root,'p',d.source.note,'muted')
 show('next',rows.length<13);show('record',true)
 const tr=part($('log'),'tr')
 for(const v of [r.ticket,(r.ms/1000).toFixed(3)+' s',names(r.desks),names(r.fixes),r.clean?'Yes':'No',r.within?'Yes':'No',when(r)])part(tr,'td',v)
 say('summary',rows.filter(a=>a.clean&&a.within).length+' / '+rows.length+' exact within two minutes, including practice. '+rows.filter(a=>a.unsafe).length+' unsafe releases.')
 $('prompt').focus({preventScroll:true})
}
try {
 const data=JSON.parse($('raw').textContent),cards=prepare(data)
 const fixed=location.hash.slice(1)
 const deck=shuffle(cards,rando,fixed)
 if(fixed){$('seen').checked=true;$('seen').disabled=true}
 $('begin').onclick=guard(()=>{
    if(test)return
    test=examiner(deck,$('seen').checked||!!fixed);deal()
 })
 $('next').onclick=guard(()=>{if(test.stage===3&&test.history.length<deck.length){deal();window.scrollTo(0,0)}})
 $('save').onclick=guard(()=>{
   const out={title:'Stage Door · local rehearsal',roles,fixes:remedy,encoding:'bit 0 stage manager, bit 1 buyer, bit 2 producer',rows:test.history}
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}))
   a.href=url;a.download='stage-door-practice.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&test)test.pause()})
 setInterval(update,250)
 show('warning',false);show('start',true)
}catch(e){stop()}
