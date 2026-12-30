import {situation,replay,textLog} from '../site/impact.mjs'
const $=id=>document.getElementById(id)
const put=(id,value)=>$(id).textContent=value
const active=(el,v)=>el.setAttribute('aria-pressed',String(!!v))
function tag(parent,kind,text='',cls=''){
 const n=document.createElement(kind)
 n.textContent=text
 if(cls)n.className=cls
 parent.append(n)
 return n
}
function load(data){
 const tickets=situation(data)
 const settings=[['Delivery','30 min','20 min'],['Single order','$500','$600'],['Vendor total','$750','$900']]
 let mask=4,current='SD-113',all=false,run
 const inputs=settings.map(([label,old,alt],i)=>{
  const el=tag($('choices'),'button')
  tag(el,'b',label)
  const cost=tag(el,'span')
  const msg=tag(el,'em')
  el.onclick=()=>{mask^=1<<i;refresh()}
  return ()=>{const on=mask&(1<<i);active(el,on);cost.textContent=old+' → '+alt;msg.textContent=on?'Testing '+alt:'Recorded '+old}
 })
 const ranks={partial:0,false:1,same:2}
 const labels={partial:'Hidden change',false:'False release',same:'Unchanged'}
 const buttons=new Map()
 function display(row){
  current=row.t.id
  for(const [id,btn] of buttons)active(btn,id===current)
  const {t,was,now,lost,kept,clauses}=row,x=t.input
  $('extra').parentElement && ($('extra').parentElement.open=false)
  put('id',t.id+' / '+t.vendor);put('note',labels[row.type])
  put('name',t.item)
  put('bill','$'+x.prior+' earlier + $'+x.amount+' now = $'+(x.prior+x.amount)+' with '+t.vendor)
  const plain=l=>l.length?'Hold for '+l.join(' + '):'Clear'
  put('before','Record · '+plain(t.facts.filter(f=>f.stop).map(f=>f.desk)))
  put('after',(mask?'Simulation':'Recalculation')+' · '+plain(kept))
  put('why',!lost.length?'All three checks agree with the record.':
     row.type==='partial'?'Still held. A status-only check misses the lost '+lost.join(' and ')+' review.':
     'This would clear too soon. Missing review from '+lost.join(' and ')+'.')
  $('evidence').replaceChildren()
  t.facts.forEach((f,i)=>{
   const changed=was[i]!==now[i]
   const line=tag($('evidence'),'div')
   tag(line,'b',f.desk+' · '+(changed?'Hold → Clear':was[i]?'Hold':'Clear'),changed?'lost':'')
   tag(line,'p',clauses[i])
   const detail=tag(line,'details')
   tag(detail,'summary','Recorded evidence · '+f.desk)
   tag(detail,'p',f.fact+' · '+f.source)
   tag(detail,'p',f.rule.split(' | ')[1])
   if(t.id==='SD-113'){
    const calls=data.measured.calls
    tag(detail,'p',[4,6,7].map(k=>'Read '+(k+1)+' / '+['Original $500','Replacement $501','Rules'][[4,6,7].indexOf(k)]+' · '+calls[k].name+' · '+calls[k].ms+' ms').join(' · '))
   }
  })
  put('extra',t.calls+' captured calls · How was this checked?')
  put('chain',t.note)
 }
 function refresh(){
  run=replay(tickets,mask)
  inputs.forEach(apply=>apply())
  put('free',String(run.freed.length));put('silent',String(run.silent.length))
  put('answer',!mask?'The replay matches all 13 records. Try raising the vendor limit to $900 and watch the light order.':
    run.silent.length?'A check disappears on the light order even though it still says “hold”. '+run.freed.length+' other orders would clear too soon.':
    run.freed.length+' of 13 orders would clear too soon. Compare each one with its original checks.')
  const full=all||!mask
  $('all').hidden=!mask;active($('all'),full)
  put('all',full?'Changes only':'Show all 13')
  $('queue').replaceChildren();buttons.clear()
  const visible=run.rows.filter(r=>full||r.type!=='same').sort((a,b)=>ranks[a.type]-ranks[b.type]||b.t.id.localeCompare(a.t.id))
  for(const r of visible){
    const btn=tag($('queue'),'button')
    tag(btn,'small',r.t.id+' · '+labels[r.type],r.type)
    tag(btn,'span',r.t.item)
    btn.onclick=()=>display(r)
    buttons.set(r.t.id,btn)
  }
  display(visible.find(r=>r.t.id===current)||visible[0])
 }
 $('reset').onclick=()=>{mask=0;all=false;current='SD-113';refresh()}
 $('all').onclick=()=>{all=!all;refresh()}
 $('save').onclick=()=>{
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([textLog(run)],{type:'text/plain;charset=utf-8'}))
  a.href=url;a.download='Stage-Door-13-local-checks.txt';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 refresh();$('guard').hidden=true;$('page').hidden=false
}
try{load(JSON.parse($('input').textContent))}catch{$('page').hidden=true;put('guard','Hold the review. The recorded evidence failed its integrity checks.')}
