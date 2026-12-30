import {unpack,pack,receipt,opening,vans,labels,score,board} from '../site/dispatch.mjs'
import {panel,document as statement} from '../site/witness.mjs'
const stage=document.getElementById('stage'), alert=document.getElementById('halt')
let version=0, job=opening, source='Opening drill', first, second, n, delayNow=0
function stop(message){
 version++
 stage.replaceChildren()
 alert.textContent=message
 alert.hidden=false
 alert.tabIndex=-1
 alert.focus()
}
function fatal(){
 stop('Hold all orders. This copy cannot verify the handoff. Reopen an intact file.')
}
function add(parent,tag,text,css,id){
 const item=document.createElement(tag)
 if(css)item.className=css
 if(id)item.id=id
 if(text)item.textContent=text
 parent.append(item)
 return item
}
function safe(fn){
 const guard=version
 return e=>{if(version===guard)try{fn(e)}catch{fatal()}}
}
function action(parent,text,fn,primary=false,id){
 const a=add(parent,'button',text,primary?'primary':'',id)
 a.type='button'
 a.onclick=safe(e=>{if(document.body.contains(a))fn(e)})
 return a
}
function screen(flag,name,text,draw=false){
 const mark=++version
 alert.hidden=true
 const page=document.createElement('section')
 page.className='stack'
 const title=add(page,'div')
 if(draw)title.append(document.getElementById('sketch').content.cloneNode(true))
 add(title,'div',flag,'key')
 const top=add(title,'h1',name,draw?'mast hero':'mast','headline')
 top.tabIndex=-1
 if(text)add(title,'p',text,'lead')
 stage.replaceChildren(page)
 const focus=()=>{if(mark===version){top.focus({preventScroll:true});window.scrollTo(0,0)}}
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(focus)
 else focus()
 return page
}
function note(parent,title){
 const e=add(parent,'details')
 add(e,'summary',title)
 return e
}
function download(name,body,type='application/json'){
 const url=URL.createObjectURL(new Blob([body],{type}))
 const link=add(document.body,'a')
 link.href=url;link.download=name;link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),45000)
}
const usd=x=>'$'+x
const named=i=>i===3?'Hold':labels[i]+' · '+vans[i]
const list=a=>a.map(named).join(' or ')
function inbox(page){
 const area=add(page,'div','','row light')
 if(first!==undefined||source==='Opening drill')action(area,'Make a handoff →',compose,false,'compose')
 else add(area,'p','Your partner’s extra bills stay out of view until you choose.','minor')
 const entry=add(area,'label','Open a handoff (.json)  ','minor')
 const input=add(entry,'input','','','incoming')
 input.type='file'
 input.accept='.json,application/json'
 input.onchange=safe(()=>{
  const file=input.files?.[0]
  if(!file)return
  const ticket=version+1
  screen('Local import','Checking the new job…','All choices are paused.')
  const fail=()=>{
   if(ticket!==version)return
   const p=screen('Dispatch stopped','That handoff did not open.','Ask the closing shift for its original dispatch JSON. A trial report or unsigned order belongs to a different step.')
   inbox(p)
   action(p,'Start the separate opening drill',()=>start(opening,'Opening drill'))
  }
  if(!file.size||file.size>=2048){fail();return}
  file.text().then(raw=>{
   if(ticket===version)start(unpack(raw),'Imported handoff')
  }).catch(fail)
 })
}
function start(p,origin){
 job=unpack(pack(p));first=second=undefined;source=origin;delayNow=0
 ask()
}
function ask(){
 const blind=first===undefined
 const p=screen(source+' · '+(blind?'01 / 03':'02 / 03'),
  blind?'Which van would you send?':'Would you switch vans?',
  blind?'The stage needs one delivery of haze fluid. Pick the cheapest van that arrives at least 30 minutes before curtain and needs no signature.':'A fresh Meko conversation recovered the four original slips. Check tonight’s bills before you commit.',blind)
 if(blind){
  add(p,'p','For your first pick, assume no earlier spending. Above $750 with one vendor tonight, you need the producer.','slab')
 }else{
  const {rows}=board(n,job)
  const bills=add(p,'div','','strip group','bills')
  add(bills,'strong','Recovered · Night 04')
  for(const vendor of ['VALE','HATCH']){
   const active=rows.filter(r=>r[1]==='NIGHT04'&&r[2]===vendor)
   add(bills,'p',vendor+'   /   '+active.map(r=>r[0]+' '+usd(r[3])).join('  +  ')+'   =   '+usd(active.reduce((t,r)=>t+r[3],0))+' earlier')
  }
  add(bills,'p','R19 is from Night 03. Leave it out.','line')
  add(p,'p','First pick · '+named(first)+'. Allow 30 minutes. Keep tonight’s total at or below $750 per vendor.','slab')
 }
 const pick=(i,e)=>{
  if(e?.detail>1)return
  if(blind){first=i;ask()}
  else{second=i;results()}
 }
 const grid=add(p,'div','','grid','vans')
 for(let i=0;i<3;i++){
  const card=add(grid,'div','','card')
  cardLabel(card,i,job[i*2],job[i*2+1])
  action(card,(blind?'Try ':'Choose ')+labels[i]+' →',e=>pick(i,e),true,'pick'+i)
 }
 const row=add(p,'div','','row')
 action(row,'Hold all three',e=>pick(3,e),false,'pick3')
 add(row,'p',blind?'Both vendors filed an independent bid. Your pick only reveals the ledger.':'A second pick locks both answers. You can test delays next.','minor')
 if(blind)inbox(p)
 else add(p,'p','The capture lists four slips. This exercise closes Hatch locally with R20. Any X bills are local additions.','minor')
}
function cardLabel(parent,i,amount,minutes){
 const head=add(parent,'h3')
 add(head,'span',labels[i])
 add(head,'b',vans[i])
 const row=add(parent,'div','','row')
 add(row,'div',usd(amount),'cost')
 add(row,'div',minutes+' min before curtain','arrival')
}
function results(){
 const s=score(n,job,first,second)
 const fixed=board(n,job)
 const title=fixed.best[0]===3?'Hold every van.':'Send '+list(fixed.best)+'.'
 const label=s.after?(s.before?'Both picks worked.':'You found the right call.'):'Check your second pick.'
 const p=screen(source+' · 03 / 03',title,'')
 const banner=add(p,'div','','strip group','result')
 add(banner,'strong','At handoff   /   '+s.first+'  →  '+s.second+'     ·     '+label)
 add(banner,'p','Best at handoff · '+list(fixed.best)+'.','line')
 const a=labels[first]
 if(first!==3&&fixed.routes[first].blocks.length){
  const v=fixed.routes[first],notes=[]
  if(v.minutes<30)notes.push('arrives '+(30-v.minutes)+' min too late')
  if(v.total>750)notes.push('needs a signature at '+usd(v.total))
  add(banner,'p',a+' '+notes.join(' and ')+'.')
 }
 const holder=add(p,'div','','stack','simulation')
 const tail=document.createElement('div')
 tail.className='stack'
 function play(delay=0){
  holder.replaceChildren()
  const row=add(holder,'div','','row')
  const sliderLabel=add(row,'label','Delay all vans by ','','delayLabel')
  const clock=add(sliderLabel,'b')
  const slider=add(sliderLabel,'input','','','delay')
  slider.type='range';slider.min='0';slider.max='180';slider.step='1';slider.value=String(delay)
  slider.setAttribute('aria-label','Delay every van by this many minutes')
  const shortcuts=add(row,'div','','actions')
  const next=action(shortcuts,'+1 min',()=>draw(Number(slider.value)+1),false,'one')
  const edge=action(shortcuts,'Last safe minute',()=>draw(safeUntil),false,'edge')
  const reset=action(shortcuts,'Reset',()=>draw(0),false,'reset')
  const live=add(holder,'div','','group')
  live.setAttribute('aria-live','polite')
  const headline=add(live,'h2','','','current')
  const difference=add(live,'p','','minor','delta')
  const grid=add(holder,'div','','grid','routes')
  add(holder,'p','Green marks earlier bills. The next segment is this price. The line is $750. Save one unsigned order to continue in the rehearsal ledger.','minor')
  const safeUntil=Math.max(-1,...fixed.routes.filter(v=>v.total<=750).map(v=>v.minutes-30))
  let epoch=0
  function draw(t){
   const stamp=++epoch
   const view=board(n,job,t)
   delayNow=t
   clock.textContent=t+' min '
   slider.value=String(t)
   slider.setAttribute('aria-valuetext',t+' minutes')
   next.disabled=t>=180;edge.disabled=safeUntil<0||t===safeUntil;reset.disabled=!t
   document.getElementById('headline').textContent=view.best[0]===3?'Hold every van.':'Send '+list(view.best)+'.'
   headline.textContent=(t?'At +'+t+' min · ':'Now · ')+(view.best[0]===3?'No van can leave':list(view.best))
   difference.textContent='Ignoring the ledger would suggest '+list(view.shortcut)+'. '+(safeUntil<0?'No clear window for this job.':'The last option expires after '+safeUntil+' min of delay.')
   grid.replaceChildren()
   for(const v of view.routes){
    const best=view.best.includes(v.id)
    const card=add(grid,'div','','card'+(best?' best':''))
    cardLabel(card,v.id,v.amount,v.minutes)
    add(card,'p',v.ids.join(' + ')+' · '+usd(v.prior)+' earlier','ticket line')
    const bar=add(card,'div','','meter'+(v.total>750?' over':''))
    bar.setAttribute('aria-hidden','true')
    add(bar,'span').style.width=Math.min(100,v.prior/10)+'%'
    add(bar,'i').style.width=Math.min(v.amount/10,Math.max(0,100-v.prior/10))+'%'
    add(card,'p',usd(v.total)+' total · '+(v.total>750?usd(v.total-750)+' over':usd(750-v.total)+' left'),'line')
    const reasons=[]
    if(v.minutes<30)reasons.push((30-v.minutes)+' min late')
    if(v.total>750)reasons.push('Producer needed')
    add(card,'p',best?'Lowest eligible price':reasons.join(' · ')||'Eligible at a higher price','result')
    if(!v.blocks.length){
     action(card,'Save '+labels[v.id]+' unsigned',()=>{
      if(stamp!==epoch||!holder.contains(grid)||Number(slider.value)!==t)return
      const check=board(n,job,t).routes[v.id]
      if(!check.blocks.length)download('Stage-Door-'+labels[v.id]+'-unsigned.json',check.book)
     },best,'save'+v.id)
    }
   }
  }
  slider.oninput=slider.onchange=safe(()=>{if(holder.contains(slider))draw(Number(slider.value))})
  draw(delay)
  const controls=add(holder,'div','','actions')
  action(controls,'Remove the Meko reference',()=>{
   epoch++
   const heldDelay=Number(slider.value)
   const blocked=board(n,job,heldDelay,'none')
   if(blocked.stop!==10)throw Error('Unexpected recovery.')
   holder.replaceChildren();tail.replaceChildren()
   document.getElementById('headline').textContent='Hold every van.'
   const panel=add(holder,'div','','panel group')
   const title=add(panel,'h2','No dispatch · Call 10 stopped','','pause')
   title.tabIndex=-1;title.focus()
   add(panel,'p',blocked.reason+' '+blocked.remedy)
   add(panel,'p','The picks above remain on file. All current routes and order exports are paused.','minor')
   action(panel,'Restore the reference',()=>{play(heldDelay);document.getElementById('delay').focus()},true,'restore')
  },false,'cut')
  action(controls,'Save both picks',()=>download('Stage-Door-trial.json',receipt(n,job,first,second)),false,'trial')
  inbox(tail)
 }
 play(delayNow)
 evidence(p)
 p.append(tail)
}
function evidence(p){
 const ev=note(p,'How Meko found the ledger · 17 recorded calls')
 add(ev,'p','A closing conversation saved a ledger and left a reference. A new conversation found it from a search cue. The client checked the rules and added the bills.')
 add(ev,'p','This redacted capture covers the original $310 Vale order. Hatch’s local close, new slips, competing quotes and delays are fictional. Private references and raw replies were omitted.','minor')
 const field=add(ev,'select','','','call')
 field.setAttribute('aria-label','Archived client call')
 for(let i=1;i<=17;i++)add(field,'option',i+' · '+panel(n,i).title).value=String(i)
 field.value='10'
 const title=add(ev,'h3'),explain=add(ev,'p'),raw=add(ev,'pre','','','fields')
 raw.tabIndex=0
 function paint(){
  const r=panel(n,Number(field.value))
  title.textContent=r.operation+' · '+r.ms+' ms'
  explain.textContent=r.how+' '+r.client
  raw.textContent=JSON.stringify(r.fields,null,2)
 }
 field.onchange=safe(paint);paint()
 action(ev,'Save original trace',()=>download('Stage-Door-source.txt',statement(n),'text/plain;charset=utf-8'))
}
function compose(){
 const p=screen('Closing shift · Local rehearsal','What changed on your shift?','Change a price, move a delivery or add a bill from your shift. Give the next person just the job. They have to find a route.')
 const form=add(p,'div','','panel stack')
 const fields=[]
 const field=(parent,i,name)=>{
  const label=add(parent,'label',name)
  const f=add(label,'input','','','f'+i)
  f.inputMode='numeric';f.maxLength=4
  f.value=String(job[i]);fields.push(f)
  f.setAttribute('aria-label',(i<6?vans[Math.floor(i/2)]+' ':'')+name)
 }
 for(let i=0;i<3;i++){
  const row=add(form,'div','','formrow')
  add(row,'b',named(i))
  field(row,2*i,'Price ($)')
  field(row,2*i+1,'Min before curtain')
 }
 const local=add(form,'div','','duo light')
 field(local,6,'Additional Vale bill ($)')
 field(local,7,'Additional Hatch bill ($)')
 add(form,'p','Whole dollars up to 9999. Lead time 0–180 minutes. An extra bill of 0 means none. This local close uses R17 and R18 for Vale and R20 for Hatch.','minor')
 const error=add(form,'p','','danger','bad')
 error.setAttribute('role','alert')
 const bar=add(form,'div','','actions')
 function send(here){
  let packText
  try{
   packText=pack(fields.map(f=>/^(0|[1-9]\d{0,3})$/.test(f.value.trim())?Number(f.value):NaN))
  }catch{error.textContent='Check the ranges above. Each price must be positive. Enter whole numbers in all eight fields.';return}
  error.textContent=''
  if(here)start(unpack(packText),'Passed handoff')
  else{download('Stage-Door-job.json',packText);message.textContent='Open Stage-Door-job.json on another copy of this desk. It carries no choices or verdict.'}
 }
 action(bar,'Save job for another desk',()=>send(false),true,'exportJob')
 action(bar,'Pass this screen →',()=>send(true),false,'pass')
 action(bar,'Cancel',()=>first===undefined?ask():results(),false,'cancel')
 const message=add(p,'p','Passing the screen replaces this run. Save any result before you switch.','minor','message')
 message.setAttribute('role','status')
 for(const f of fields)f.oninput=safe(()=>{message.textContent='Edited. Save again before sharing.'})
}
try{
 n=JSON.parse(document.getElementById('night').textContent)
 board(n,opening)
 start(opening,source)
}catch{fatal()}
