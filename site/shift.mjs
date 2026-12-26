import {deal,mark,options,rounds,verifyCapture} from './trial.mjs'
const $=id=>document.getElementById(id)
const add=(parent,tag,content='',style='')=>{
 const node=document.createElement(tag)
 if(content)node.textContent=content
 if(style)node.className=style
 parent.append(node)
 return node
}
function button(box,title,run,style=''){
 const node=add(box,'button',title,style)
 node.onclick=run
}
const actions=['Release order','Ask producer to sign','Recover evidence']
const headlines=['Can the buyer go ahead?','The supplier cuts the price.','One more slip turns up.','A bill goes missing.','The missing bill is back.','The producer calls back.']
const intros=['Check the receipts left by the night crew, then tell the buyer what to do.','At the new price, does the order still need another signature?','The scanner ran twice on one receipt. Count each purchase once.','Use every valid slip you have. Decide whether you know enough to act.','R18 is back in the file. The new quote is still $286. What changes?','The original quote returns, this time with written approval.']
const source=$('play'),order=$('order')
const show=s=>s.replace('Night','Night ')
const amount=n=>'$'+n
let doc,results=[]
function save(){
 const report=['STAGE DOOR  /  SD-102  /  LOCAL REHEARSAL','Synthetic orders. Only the first case is the recorded decision.','Local elapsed times include reading and idle time. No timeout.','https://stage-door-bx26.surge.sh/shift.html','']
 for(const r of results)report.push(r.title+' · '+r.time+' seconds · '+(r.correct?'Correct':'Revisit'),'Selected '+(r.chosen.join(', ')||'none')+' / '+r.action,'Use '+r.ids+' / '+r.verdict,r.math,r.explain,...r.why,'')
 report.push('Source: night.json · SD-102 · STAGE07-SPLIT',doc.policies.find(s=>s.startsWith('STAGE07-SPLIT')))
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([report.join('\n')],{type:'text/plain;charset=utf-8'}))
 link.download='StageDoor-SD102-rehearsal.txt'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function progress(k){
 $('progress').replaceChildren()
 rounds.forEach((_,i)=>add($('progress'),'b','',results[i]?(results[i].correct?'pass':'retry'):i===k?'now':''))
}
function present(i){
 const day=deal(doc,i),{t}=day
 $('round').textContent='0'+(i+1)+' / 06   ·   '+(i?'Local variation':'Recorded Meko decision')
 $('title').textContent=headlines[i]
 $('lead').textContent=intros[i]
 progress(i)
 source.replaceChildren();order.replaceChildren()
 add(order,'div','Purchase request   ·   '+t.ticket,'kicker')
 const top=add(order,'div','','spread')
 add(top,'div',amount(t.amount),'amount');add(top,'span',t.sign?'Producer signed':'Unsigned','chip')
 add(order,'div',t.item,'bill')
 add(order,'p',t.vendor+'    /    '+show(t.show)+'    /    '+t.quotes+' quote')
 add(order,'hr','','dotted');add(order,'div','House rules    /    STAGE07','kicker')
 const rules=add(order,'ul')
 for(const text of ['Only count bills from the same vendor and show.','Above $750 combined, get the producer’s signature.','Two quotes are needed above $500 per new order. Delivery is 70 minutes before curtain, with 30 required.'])add(rules,'li',text)
 add(order,'hr','','dotted')
 add(order,'div','Closing log    /    '+doc.ledger.manifest.ids.length+' relevant bills','kicker')
 add(order,'p','If a bill is missing, recover it before deciding. Count repeat scans once.')
 add(source,'h2','Pick the receipts that count.')
 add(source,'p','Select each relevant bill you can see. Then choose one next step.','help')
 const picks=add(source,'div','','stack')
 const checks=day.receipts.map(row=>{
   const slip=add(picks,'label','','stub')
   const c=add(slip,'input');c.type='checkbox'
   const pair=add(slip,'span');add(pair,'b',row.id);add(pair,'em',amount(row.amount))
   add(slip,'small',row.vendor+' · '+show(row.show))
   return c
 })
 const group=add(source,'fieldset');add(group,'legend','What should the buyer do?')
 const buttons=add(group,'div','','buttons')
 const early=add(source,'p','','help');early.setAttribute('role','status')
 const meta=add(source,'p','Aim for two minutes. Take longer if you need it.','help')
 const started=performance.now()
 let closed=false
 for(const [j,a] of options.entries())button(buttons,actions[j],()=>{
  if(closed)return
  const pick=checks.flatMap((c,k)=>c.checked?[k]:[])
  if(!pick.length){early.textContent='Pick at least one receipt before making a decision.';checks[0].focus();return}
  closed=true
  const g=mark(day,pick,a),time=((performance.now()-started)/1000).toFixed(1)
  const verdict=actions[options.indexOf(day.answer)]
  results.push({...g,time,verdict,title:rounds[i]+' · $'+t.amount,ids:day.ids.join(' + ')})
  progress(-1)
  source.replaceChildren()
  add(source,'div',time+' sec  ·  '+(time<=120?'within 2 min':'over 2 min')+'  ·  '+(g.correct?'both checks passed':g.route?'right action, wrong evidence':g.proof?'right evidence, wrong action':'review both checks'),'kicker')
  add(source,'h2',verdict)
  const feedback=add(source,'div','','feedback'+(g.correct?' ok':''))
  add(feedback,'b',day.ids.join(' + ')+'   /   '+t.vendor+'   /   '+show(t.show))
  add(feedback,'p',g.math,'math');add(feedback,'p',g.explain)
  if(day.outcome?.duplicates)add(feedback,'p','The second scan of R18 adds $0.')
  if(!g.correct){add(source,'p','You picked '+g.chosen.join(', ')+' and chose “'+actions[j]+'”.')
   for(const why of g.why)add(source,'p',why)}
  add(source,'p','The original shift saved the ledger in Meko. The next shift found its location in memory and fetched the receipts.','shiftNote')
  if(i===5){
   const count=results.filter(r=>r.correct).length
   add(source,'b',count+' / 6 fully explained · '+results.filter(r=>r.correct&&r.time<=120).length+' correct within two minutes')
  }
  const next=add(source,'div','','buttons')
  button(next,i===5?'Start a fresh rehearsal':i===3?'Recover R18 →':'Next case →',()=>{if(i===5)results=[];present((i+1)%rounds.length)},'move')
  button(next,'Save my notes ↓',save)
  source.focus()
 },j===0?'cta':'')
 if(i||document.activeElement!==document.body)$('title').focus()
}
async function run(){
 const res=await fetch('./night.json')
 if(!res.ok)throw Error('No file')
 doc=await res.json();verifyCapture(doc)
 for(const [key,name] of [['close','Night crew · write'],['review','Next shift · retrieve']]){
  const col=add($('calls'),'div');add(col,'b',name)
  const list=add(col,'ol')
  for(const call of doc[key])add(add(list,'li',call.name),'span',call.ms+' ms')
 }
 present(0)
}
run().catch(()=>{$('round').textContent='Evidence unavailable';$('title').textContent='Hold for review.';$('lead').textContent='The recorded ledger or one of the two traces could not be verified.';source.textContent='Return to the desk and reload before continuing.'})
