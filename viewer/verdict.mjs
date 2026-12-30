import {conditions,calls,verify} from '../site/crosscheck.mjs'
const id=k=>document.getElementById(k)
const say=(k,msg)=>id(k).textContent=msg
function create(parent,tag,txt='',cls=''){
 const node=document.createElement(tag)
 if(txt)node.textContent=txt
 if(cls)node.className=cls
 parent.append(node)
 return node
}
function stop(){
 id('stage').hidden=true
 id('warning').hidden=false
 say('warning','Review stopped. The archived records or local comparison could not be verified. Open an intact review folder.')
}
const handle=fn=>e=>{if(!id('warning').hidden)return;try{fn(e)}catch{stop()}}
const meta={
 archive:['Reconstructed from the capture','Hold for buyer and producer','Memory located the replacement. The client applied the same rules to the new price.'],
 missing:['Local removal · No verdict','Stop and recover version 2','A missing reference leaves the latest price unknown. Ask the closing shift to restore the reference. Never fall back to $500.'],
 stale:['Unsafe comparison · Superseded','The old quote would pass','This ignores a known revision. It would miss the second bid and producer signature. Never approve against the old file.'],
 manual:['Local control · Complete delivery','Hold for buyer and producer','Same result. A complete manual handoff works too. Meko let a new process find the files without a person carrying them.']
}
function begin(data){
 const all=verify(data)
 const ops=calls(data)
 let active,group
 const usd=v=>'$'+v
 function trail(title,description,bad=false){
  const row=create(id('trail'),'li','',bad?'off':'')
  create(row,'b',title)
  create(row,'p',description)
 }
 function price(container,name,value){
  const pair=create(container,'div')
  create(pair,'span',name)
  create(pair,'b',value,'amount')
 }
 function change(mode){
  const panel=all[mode]
  const d=panel.result?.decisions.at(-1)
  active=mode
  const missing=mode==='missing'
  const first=panel.events[0].request.name==='local_handoff'?panel.events[0].response.orders[0]:panel.events[1].response
  const full=mode==='archive'||mode==='manual'
  say('subject',missing?'A spotlight.':'One dollar.')
  say('hook',missing?'One file missing.':'Two holds.')
  const premise='The theater already spent '+usd(first.prior)+' with '+first.vendor+' on '+first.show+'. '
  say('premise',premise+(missing?'The same supplier replaced its spotlight quote for that show. The new price is unavailable.':
    'For the same show, Finch changed its spotlight quote from $500 to $501. How did the next shift find out?'))
  id('baseline').hidden=!full
  if(full){
   const old=panel.result.decisions[0]
   say('baseline','Before · '+usd(first.prior)+' + '+usd(old.amount)+' = '+usd(old.total)+'. One bid was enough. No signature needed.')
  }else say('baseline','')
  id('show').hidden=missing
  id('recover').hidden=!missing
  id('verify').hidden=missing
  if(missing){
   id('verify').open=false
   id('op').replaceChildren()
   for(const k of ['fields','method','path','annotation','footnote'])say(k,'')
  }
  for(const k of conditions)id(k).setAttribute('aria-pressed',String(k===mode))
  const [tag,title,why]=meta[mode]
  say('mode',tag);say('verdict',title);say('meaning',why)
  const sum=id('math'),checks=id('checks')
  sum.replaceChildren();checks.replaceChildren();id('trail').replaceChildren()
  price(sum,'Earlier',usd(first.prior))
  create(sum,'span','+','op')
  price(sum,mode==='stale'?'Old quote':'Latest quote',d?usd(d.amount):'?')
  create(sum,'span','=','op')
  price(sum,'Total',d?usd(d.total):'?')
  if(d){
   const [lead,bid,producer]=d.checks
   for(const [item,note] of [
    [bid,bid.stop?'Over $500. Get a second bid.':'One bid covers exactly $500.'],
    [producer,producer.stop?'Over $750. Get a signature.':'At $750, no signature required.'],
    [lead,'45 minutes to set up. Need 30.']
   ]){
    const p=create(checks,'div')
    create(p,'b',item.desk+' · '+(item.stop?'Hold':'Pass')+'  ')
    create(p,'span',note,'small')
   }
  }else{
   create(checks,'p','The review request expects two versions.')
   create(checks,'p','One file is available. No checks can clear the order.','small')
  }
  say('routeTag',mode==='archive'?'27 Dec · Three Meko conversations':'Local comparison · No service requests')
  if(mode==='archive'){
   say('routeName','What did the next shift know?')
   trail('Buyer filed $500','Stored the quote and left a reference in memory.')
   trail('Second shift replaced it with $501','Retrieved version 1 and saved a new file and reference.')
   trail('Reviewer expected two versions','A fresh process found both files and the rules. A later check matched all three turns.')
  }else if(mode==='missing'){
   say('routeName','Where does retrieval stop?')
   trail('First reference found','The first file still says $500.')
   trail('Second reference removed','The search returns no matching reference.',true)
   trail('No second file, no decision','The reader stops before it can apply the rules.',true)
  }else if(mode==='stale'){
   say('routeName','What goes wrong with a stale copy?')
   trail('Old file only','This control pretends the first version was the last.')
   trail('Same three rules','Delivery, bidding and vendor spend all passed at $500.')
   trail('Two requirements disappear','The replacement is $501. Using the old file hides both holds.',true)
  }else{
   say('routeName','Is memory doing the arithmetic?')
   trail('Both quotes delivered directly','The local reader gets both files and the same policies.')
   trail('No lookup needed','A person or another system must supply the complete set.')
   trail('Identical decision','Discovery changed. The rule checks stayed the same.')
  }
  if(!id('inspector').hidden)hide()
 }
 function showCall(){
  if(active==='missing'||id('inspector').hidden)return
  const c=ops[Number(id('op').value)]
  if(!c||c.group!==group)throw Error('Select one recorded operation.')
  say('method',c.name+' · '+c.ms.toLocaleString('en-US')+' ms')
  say('path',c.archive+' / '+c.path)
  say('annotation',c.note+'.')
  say('fields',JSON.stringify(c.fields,null,2))
  say('footnote',group===3?'The later run matched three turns, two artifacts and three rules. Eight recorded round trips total '+(all.days.ms/1000).toFixed(3)+' seconds. The summary omits the actual replies.':
    (group===2?'The reviewer knew to look for revisions 1 and 2. The current order uses $501 in place of $500. The two quotes are never added together.':
    'The original client requested a stored turn and checked it against its own output before export. Repeated reads count separately.'))
 }
 function select(g){
  if(active==='missing'||id('inspector').hidden)return
  group=g
  for(let n=0;n<4;n++)id('g'+n).setAttribute('aria-pressed',String(n===g))
  const list=id('op')
  list.replaceChildren()
  for(const [i,c] of ops.entries())if(c.group===g)create(list,'option',c.ordinal+' · '+c.note).value=String(i)
  list.value=String([2,11,21,34][g])
  showCall()
 }
 function reveal(){
  if(active==='missing')return
  id('inspector').hidden=false
  id('show').setAttribute('aria-expanded','true')
  select(2)
  const focus=()=>{
   if(id('inspector').hidden||id('stage').hidden)return
   id('recordName').focus({preventScroll:true})
   id('inspector').scrollIntoView({block:'start'})
  }
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(focus)
  else focus()
 }
 function hide(){
  id('inspector').hidden=true
  id('show').setAttribute('aria-expanded','false')
 }
 for(const k of conditions)id(k).onclick=handle(()=>change(k))
 for(let i=0;i<4;i++)id('g'+i).onclick=handle(()=>select(i))
 id('op').onchange=handle(showCall)
 id('recover').onclick=handle(()=>{
  if(active!=='missing')return
  change('archive')
  id('archive').focus({preventScroll:true})
  id('archive').scrollIntoView({block:'center'})
 })
 id('show').onclick=handle(()=>{if(id('inspector').hidden)reveal();else hide()})
 id('close').onclick=handle(()=>{hide();id(active).focus({preventScroll:true});id(active).scrollIntoView({block:'center'})})
 change('archive')
 id('stage').hidden=false
}
try{begin(JSON.parse(id('raw').textContent))}catch{stop()}
