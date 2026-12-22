import {brief} from './brief.mjs'
import {cards} from './explain.mjs'
import {record} from './handoff.mjs'
import {checkpoint,checkTicket} from './chain.mjs'
import {decide} from './engine.mjs'
const $=s=>document.getElementById(s)
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const proof=record.proof
const order=window.ledger.find(r=>r.x.ticket==='SD-107')
function verify(){
 window.ledger.forEach(checkTicket)
 for(let i=0;i<2;i++){
  const act=proof.actions[i]
  const expected=checkpoint(order,proof.actions.slice(0,i),{desk:act.desk})
  if(JSON.stringify(act)!==JSON.stringify(expected))throw Error('Checkpoint mismatch')
 }
}
export function tour(pick){
 verify()
 let k=-1
 const el=$('follow')
 const snapshots=[0,1,2].map(n=>brief(order,record.times[order.x.ticket],proof.actions.slice(0,n)))
 const [base,after] = snapshots.map(s=>s.order)
 const amount=base.amount+base.prior
 const stages=[
  ['01 / Order received','Two holds','The riser arrives '+base.minutes+' minutes before curtain. The invoice also pushes vendor spending past the limit.'],
  ['02 / Stage manager','Still on hold','Delivery moves '+(after.minutes-base.minutes)+' minutes earlier. The signature is still missing.'],
  ['03 / Producer','Released in replay','A second process recovers the change. The producer signs for $'+amount+'.']
 ]
 const labels=['Show the handoff →','Move delivery earlier →','Resume as producer →','Back to the original']
 const notes=['','The first recorded decision needs two people. Open any card to see its source.','The first process stops. Meko retains the new delivery time for the next shift.','The second process recovered the timing fix before signing. The original ticket is unchanged.']
 function render(){
 el.innerHTML='<div class="lead"><div><small>Guided replay &nbsp; / &nbsp; SD-107 &nbsp; / &nbsp; 3 steps</small><h2>Why was the $'+base.amount+' order still on hold?</h2><p>The crew fixed the delivery time. One more decision stood between them and opening night.</p></div><button id="forward" class="'+(k===2?'restart':'')+'">'+labels[k+1]+'</button></div>'+
 (k<0?'':'<div class="trail">'+stages.map(([l,title,copy],j)=>'<button class="'+(k===j?'selected':'')+'" data-step="'+j+'" aria-pressed="'+(k===j)+'"><small>'+l+'</small><b>'+title+'</b><span>'+copy+'</span></button>').join('')+'</div><div role="status" class="caption"><b>'+esc(snapshots[k].verdict)+'</b><span>'+esc(notes[k+1])+'</span></div><div id="whyArea"></div><details><summary>Inspect '+proof.calls.length+' Meko calls across both processes</summary><ol>'+proof.calls.map((t,i)=>(i===proof.split?'<li class="split">First process stopped. New process retrieves the checkpoint.</li>':'')+'<li>'+(i+1)+' '+esc(t.name)+' · '+t.ms+' ms</li>').join('')+'</ol><p>Times include network latency. Repeated reads wait for the stored turn. These are recorded calls on simulated orders. The browser replays them locally.</p><a href="SD-107.json" download>Download both decisions · '+proof.artifactBytes+' bytes</a></details>')
 if(k>=0)$('whyArea').append(cards(snapshots[k]))
 function set(j){k=j;pick(window.ledger.findIndex(r=>r.x.ticket===(k<0?'SD-102':'SD-107')));render();$('forward').focus({preventScroll:true})}
 $('forward').onclick=()=>set(k===2?-1:k+1)
 for(const button of el.querySelectorAll('[data-step]'))button.onclick=()=>set(Number(button.dataset.step))
 }
 render()
}
export function compare(row,copy){
 const policies=checkTicket(row)
 const next=decide(copy,policies)
 const lines=next.trace.map((t,i)=>{
 const before=row.trace[i]
 return '<div><strong>'+esc(t.desk)+'</strong> · '+(before.stop?'Hold':'Clear')+' → '+(t.stop?'Hold':'Clear')+'<br>'+esc(before.seen===t.seen?'Unchanged · '+t.seen:before.seen+' → '+t.seen)+(t.stop?'<br>'+esc(t.next):'')+'</div>'
 })
 const source=JSON.stringify({simulation:true,original:row.x,proposal:copy,decision:next},null,2)
 $('status').innerHTML='<section class="delta"><b class="'+(next.result==='Release'?'':'hold')+'">'+esc(row.result)+' → '+esc(next.result)+' · Original receipt kept.</b>'+lines.join('')+'<a download="'+row.x.ticket+'-scenario.json" href="data:application/json;charset=utf-8,'+encodeURIComponent(source)+'">Download this comparison</a></section>'
}
export function augment(row){
 const receipt=$('evidence').querySelector('.path')
 const ms=record.times[row.x.ticket]
 receipt.insertAdjacentHTML('beforeend','<ol class="traceTimes">'+row.tools.map((t,i)=>'<li>'+(i+1)+' '+esc(t)+' · '+ms[i]+' ms</li>').join('')+'</ol>')
 if(row.result==='Release')return
 const b=document.createElement('button');b.type='button';b.className='fix';b.textContent='Try the suggested fixes'
 b.onclick=()=>{
  HTMLFormElement.prototype.reset.call($('replay'))
  for(const t of row.trace.filter(x=>x.stop)){
   if(t.desk==='Producer')$('sign').checked=true
   if(t.desk==='Buyer')$('quotes').value='2'
   if(t.desk==='Stage manager')$('minutes').value='30'
  }
  $('replay').requestSubmit()
  $('status').scrollIntoView({block:'nearest'})
 }
 document.querySelector('.reason').append(b)
}
