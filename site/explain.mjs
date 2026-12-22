import {record} from './handoff.mjs'
import {brief,grade,handoffText} from './brief.mjs'
const q=id=>document.getElementById(id)
function node(tag,cls,text){
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text!==undefined)el.textContent=text
 return el
}
function save(s){
 const url=URL.createObjectURL(new Blob([handoffText(s)],{type:'text/plain;charset=utf-8'}))
 const a=node('a');a.href=url;a.download=s.order.ticket+'-shift-brief.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1500)
}
export function cards(data,reveal=true){
 const deck=node('div','whyGrid')
 for(const [i,l] of data.lines.entries()){
  const card=node('div','whyCard'+(reveal?(l.hold?' no':' yes'):''))
  const tag=node('div','whyLabel')
  tag.append(node('span','',l.desk),node('b','',reveal?l.hold?'HOLD':'CLEAR':'0'+(i+1)))
  card.append(tag,node('b','fact',l.fact))
  if(i===2)card.append(node('div','prior','Earlier bills + this order · '+(data.order.sign?'signed':'unsigned')))
  if(reveal)card.append(node('span','',l.why))
  const details=node('details','whyProof')
  details.append(node('summary','',reveal?'See source':'Rule & source'),node('p','',l.rule.split(' | ')[1]),
   node('div','turn','Original Meko turn '+(i+1)+' · '+l.source),node('div','turn',l.evidence))
  if(l.changed)details.append(node('div','changed','Updated in the recorded handoff. The original turn stays unchanged.'))
  card.append(details);deck.append(card)
 }
 return deck
}
export function practice(rows){
 const data=rows.map(r=>brief(r,record.times[r.x.ticket]))
 const dialog=q('briefDialog')
 let current,begin,selection,scored
 const host=q('briefContent'),go=q('briefStart')
 function load(id){
  current=data.find(x=>x.order.ticket===id)
  scored=false
  selection=new Set()
  const x=current.order
  q('briefTitle').textContent=x.item+' · $'+x.amount
  q('which').value=id
  host.replaceChildren()
  const text=node('p','intro','Which desks still need to act? Inspect the three rules. Choose every blocker, or leave all three blank if the order can go ahead.')
  const deck=cards(current,false)
  const field=node('fieldset','desks')
  field.append(node('legend','','Who needs to act?'))
  for(const l of current.lines){
   const lab=node('label','pick')
   const box=node('input');box.type='checkbox';box.value=l.desk
   box.onchange=()=>box.checked?selection.add(l.desk):selection.delete(l.desk)
   lab.append(box,document.createTextNode(' '+l.desk))
   field.append(lab)
  }
  const btn=node('button','checkAnswer','Check my explanation')
  const line=node('div','assessment')
  line.append(btn,node('span','timing','The two-minute clock starts when the case opens. No time limit.'))
  host.append(text,deck,field,line)
  begin=performance.now()
  btn.onclick=()=>{
   if(scored)return
   scored=true
   const secs=(performance.now()-begin)/1000
   const {correct,missing,extra}=grade(current,[...selection])
   const status=node('div','report'+(correct?' done':''))
   status.tabIndex=-1
   status.setAttribute('role','status')
   status.append(node('b','',correct?'You found every blocker.':'Check the handoff again.'))
   if(!current.holds.length&&correct)status.firstChild.textContent='Correct. All three checks passed.'
   if(missing.length)status.append(node('div','','Missed · '+missing.join(', ')))
   if(extra.length)status.append(node('div','','Already clear · '+extra.join(', ')))
   status.append(node('span','timing',secs.toFixed(1)+' seconds on this attempt · '+(secs<=120?'within two minutes':'over two minutes')+'. Your time stays on this device.'))
   const actions=node('div','assessment')
   const next=node('button','checkAnswer','Try the next case')
   next.onclick=()=>{load(data[(data.indexOf(current)+1)%data.length].order.ticket);q('briefTitle').focus()}
   const download=node('button','plain','Save shift brief ↓')
   download.onclick=()=>save(current)
   actions.append(next,download)
   host.replaceChildren(status,node('h3','response',current.verdict),cards(current),actions)
   status.focus()
  }
 }
 for(const {order:x} of data){
  const opt=node('option','',x.ticket+' · '+x.item);opt.value=x.ticket;q('which').append(opt)
 }
 q('which').onchange=e=>load(e.target.value)
 q('endBrief').onclick=()=>dialog.close()
 go.onclick=()=>{load('SD-107');dialog.showModal();q('briefTitle').focus()}
 go.disabled=false
 dialog.onclose=()=>go.focus()
}
export function saveBrief(row){save(brief(row,record.times[row.x.ticket]))}
