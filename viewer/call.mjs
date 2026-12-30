import {decide} from '../site/engine.mjs'
import {compareDays} from '../site/two-days.mjs'
import {verifyPackage} from '../site/revision.mjs'
const $=id=>document.getElementById(id)
const put=(id,s)=>$(id).textContent=s
const usd=n=>'$'+n.toLocaleString('en-US')
function node(parent,tag,text,cls){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(text)n.textContent=text
 parent.append(n)
 return n
}
function mount({relay,measured}){
 const [prev,now]=verifyPackage(relay),proof=compareDays(relay,measured)
 // Pin this release's original retry counts and elapsed times. As for
 // the eight later reads, this is a consistency check, not an attestation.
 const original=[[2354,336,557,435,1537,558,583],[2160,2967,742,270,581,1183,309,531,537,399],[1167,1202,294,1076,348,742,773,511,613,445,557]]
 if(JSON.stringify(relay.runs.map(r=>r.calls.map(c=>c.ms)))!==JSON.stringify(original))throw Error('The released timings changed')
 const [a,b]=relay.runs.map(r=>r.output)
 // Two independent boundaries. Off-diagonal states are local experiments.
 const saved=relay.runs[2].output
 const quotes=[a.amount,b.amount],totals=[prev.total,now.total]
 const statuses=['Original · superseded','Replacement · on file']
 const basis=[a,b].map(x=>({...x}))
 const cells=quotes.map((amount,i)=>totals.map((total,j)=>{
   const prior=total-amount
   const trace=decide({...basis[i],amount,prior},saved.policies).trace
   const flags=trace.map(check=>check.stop)
   if(i===j&&flags.some((flag,k)=>flag!==saved.decisions[i].checks[k].stop))throw Error('Recorded check differs')
   return {amount,total,prior,flags,source:i===j?statuses[i]:'What if · local example'}
 }))
 let qIndex=1,tIndex=1
 function showPair(i,j){
   qIndex=i;tIndex=j
   for(const k of [0,1]){
     $('amount'+k).setAttribute('aria-pressed',String(i===k))
     $('sum'+k).setAttribute('aria-pressed',String(j===k))
   }
   const {amount,total,prior,flags,source}=cells[i][j]
   put('origin',source)
   put('math',usd(prior)+' earlier + '+usd(amount)+' = '+usd(total))
   put('ruleA',flags[1]?'Buyer · Get another bid.':'Buyer · One quote is enough.')
   put('ruleB',flags[2]?'Producer · Sign the total.':'Producer · No signature needed.')
 }
 for(const k of [0,1]){
   put('amount'+k,usd(quotes[k]));put('sum'+k,usd(totals[k]))
   $('amount'+k).onclick=()=>showPair(k,tIndex)
   $('sum'+k).onclick=()=>showPair(qIndex,k)
 }
 $('restore').onclick=()=>showPair(1,1)
 for(const [index,caption] of [[4,usd(a.amount)+' · initial quote'],[6,usd(b.amount)+' · replaces the first'],[7,'Three rules retrieved']]){
   const part=proof.parts[index]
   const paper=node($('tape'),'div')
   node(paper,'small','Read '+(index+1)+'  /  '+part.label)
   node(paper,'span',caption)
   node(paper,'code',part.name+' · '+part.ms+' ms')
 }
 put('receiptRule',now.checks.slice(1).map(c=>c.rule.split(' | ')[1]).join(' '))
 const roles=['Stage manager','Buyer','Producer','Release']
 const amounts=[b.prior,a.amount,b.amount]
 const bills=[
  ['Earlier spend','Same vendor and show'],
  ['Shift A · v1','First quote for the light'],
  ['Shift B · v2','Replaces the first quote']
 ]
 const options=[
  ['Move delivery earlier','The crew needs at least 30 minutes.'],
  ['Get another bid','Above $500, get two independent quotes.'],
  ['Get the producer’s signature','Above $750 with this vendor, sign the total.'],
  ['Release the order','All three conditions are already met.']
 ]
 let start=null,interval,attempt=0,result='',active=false
 const selected=new Set(),actions=new Set(),slips=[],buttons=[]
 function display(id){
  for(const section of ['board','end','intro'])$(section).hidden=section!==id
 }
 function refresh(){
  for(const [i,btn] of slips.entries())btn.setAttribute('aria-pressed',String(selected.has(i)))
  for(const [i,btn] of buttons.entries())btn.setAttribute('aria-pressed',String(actions.has(i)))
  put('total',usd(amounts.reduce((s,x,i)=>s+(selected.has(i)?x:0),0)))
  put('notice','')
 }
 function flip(group,i){
  if(!active)return
  if(group.has(i))group.delete(i)
  else{
   if(group===actions)i===3?actions.clear():actions.delete(3)
   group.add(i)
  }
  refresh()
 }
 for(const [i,[heading,note]] of bills.entries()){
  const btn=node($('slips'),'button','','slip')
  const row=node(btn,'span','','tag');node(row,'span','','tick').setAttribute('aria-hidden','true')
  node(row,'small',heading)
  node(btn,'span',usd(amounts[i]),'price');node(btn,'span',note,'snip')
  btn.onclick=()=>flip(selected,i);slips.push(btn)
 }
 for(const [i,[name,rule]] of options.entries()){
  const btn=node($('choices'),'button','','choice')
  node(btn,'span','','tick').setAttribute('aria-hidden','true')
  const block=node(btn,'span',name)
  node(block,'small',rule);btn.onclick=()=>flip(actions,i);buttons.push(btn)
 }
 put('case',b.vendor+' · '+b.item+' · '+b.show)
 put('context',b.minutes+' min before curtain. One supplier has quoted. The producer has not signed.')
 function tick(){
  const elapsed=performance.now()-start,seconds=Math.floor(elapsed/1000)
  put('clock',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+(elapsed>120000?' · over':''))
 }
 function begin(){
  if(active)return
  selected.clear();actions.clear();refresh();display('board')
  active=true;attempt++;result=''
  $('case').focus();start=performance.now();tick();interval=setInterval(tick,500)
 }
 $('start').onclick=$('again').onclick=begin
 $('submit').onclick=()=>{
  if(!active)return
  if(!selected.size || !actions.size){
   put('notice',!selected.size?'Choose at least one slip.':'Choose an action or release the order.')
   return
  }
  const elapsed=performance.now()-start
  active=false;clearInterval(interval)
  const sum=$('total').textContent, picks=roles.filter((_,i)=>actions.has(i))
  const missing=now.blocks.filter(x=>!picks.includes(x)),extra=picks.filter(x=>!now.blocks.includes(x))
  const money=selected.has(0)&&selected.has(2)&&!selected.has(1)
  const right=money&&!missing.length&&!extra.length
  const duration=Math.ceil(elapsed/100)/10,met=elapsed<=120000
  put('status','Attempt '+attempt+' · '+duration.toFixed(1)+' s · '+(met?'within two minutes':'over two minutes'))
  const review=!money&&(missing.length||extra.length)?'Check both the total and the actions.':money?'Your total matches. Review the actions.':'Your actions match. Recheck the total.'
  put('verdict',right?'Your call matches the trace.':review)
  put('recap','The replacement raises the price by '+usd(b.amount-a.amount)+'. The buyer needs an independent bid and the producer must sign the '+usd(now.total)+' commitment.')
  put('before',usd(prev.total)+' → '+usd(now.total))
  put('bill',usd(b.prior)+' earlier + '+usd(b.amount)+' current. '+usd(a.amount)+' was the superseded quote. Finch quoted twice on the same light.')
  put('diagnosis','Your total was '+sum+'. '+(money?'You counted the right records.':[
    !selected.has(0)?'Keep the earlier spend.':'',selected.has(1)?'Remove the old quote.':'',!selected.has(2)?'Add the replacement.':''
  ].filter(Boolean).join(' ')))
  put('after',now.blocks.join(' + '))
  put('action',usd(b.amount)+' exceeds the $500 single-order limit. '+usd(now.total)+' exceeds the $750 vendor limit. Delivery allows '+b.minutes+' minutes, enough for the crew.')
  put('miss','Your choice — '+picks.join(', ')+'. '+(missing.length?'Missing — '+missing.join(', ')+'. ':'')+(extra.length?'Remove — '+extra.join(', ')+'.':'')+(!extra.length&&!missing.length?'All actions match.':''))
  put('proof','Three conversations, two artifacts and three rules. A second process checked them two days later in '+proof.parts.length+' reads. Summed round trips took '+(proof.ms/1000).toFixed(3)+' s.')
  result=['STAGE DOOR / SD-113 / LOCAL REHEARSAL', $('status').textContent,
   'Selected slips — '+bills.map(([h],i)=>selected.has(i)?h+' '+usd(amounts[i]):'').filter(Boolean).join(', '),
   ...['verdict','recap','bill','diagnosis','action','miss','proof'].map(id=>$(id).textContent),
   ...now.checks.map(c=>c.desk+' | '+c.fact+' | '+c.rule),
   'Synthetic order. Browser timer begins when slips open, stops on submission. No provider signature or independent user test.',''].join('\n')
  $('receipts').open=false;showPair(1,1)
  display('end');$('verdict').focus();$('head').scrollIntoView({block:'start'})
 }
 $('save').onclick=()=>{
  if(!result)return
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([result],{type:'text/plain;charset=utf-8'}))
  a.href=url;a.download='SD-113-my-review.txt';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 $('warning').hidden=true;display('intro')
}
try{mount(JSON.parse($('raw').textContent))}
catch{$('warning').textContent='Hold. The recorded sources disagree. Open a clean copy of the walkthrough.'}
