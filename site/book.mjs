// A rehearsal ledger, not a payment or identity system. Commands are replayed
// against fixed house rules. Saved conclusions are never accepted as inputs.
import {decide} from './engine.mjs'
import {rules} from './house.mjs'
import {reconstruct} from './receipt.mjs'
import {verifyCapture} from './trial.mjs'
export const LIMIT=131072
const need=(x,m)=>{if(!x)throw Error(m||'The rehearsal file is inconsistent.')}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max
const alias=x=>typeof x==='string'&&/^[A-Z][A-Z0-9-]{0,15}$/.test(x)
const sorted=a=>[...a].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
const arr=(a,n)=>Array.isArray(a)&&a.length===n
const roles=x=>x.trace.filter(t=>t.stop).map(t=>t.desk)
const route=a=>a.length?'Hold for '+a.join(' + '):'Clear in rehearsal'
const rec=([id,show,vendor,amount])=>({id,show,vendor,amount,currency:'USD',status:'posted'})
const row=v=>[v.id,v.show,v.vendor,v.amount]
const orderId=x=>x.show+' / '+x.vendor+' / '+x.ticket
const format='stage-door / local show book / 1'
const maxOps=128
const validateHeader=r=>{
 need(arr(r,4)&&r.slice(0,3).every(alias),'Use three aliases of 1–16 letters, digits or hyphens. Start each with a letter.')
 need(int(r[3],1,99999),'Use whole USD amounts from 1 to 99999.')
}
export function archive(night){
 verifyCapture(night)
 const calls=[...night.close,...night.review]
 need(same(calls.map(v=>v.ms),[1434,288,562,1832,519,437,532,574,759,2206,320,1887,322,500,731,350,361]),'Archived timing did not match.')
 need(calls.length===17&&calls[10].name==='artifact_get'&&calls[10].ms===320&&calls[11].name==='context_search'&&calls[11].ms===1887,'Archived readback mismatch.')
 need(same(night.policies,rules)&&night.recorded.total===775&&night.recorded.prior===465,'Recorded total mismatch.')
 return {rows:sorted(night.ledger.receipts).map(x=>[x.id,x.show.toUpperCase(),x.vendor.toUpperCase(),x.amount]),
  earlier:night.recorded.prior,ids:night.recorded.ids.slice(),total:night.recorded.total}
}
export function parseRows(text){
 need(typeof text==='string'&&text.length<=3200,'Use at most 24 prior rows.')
 const rows=text.split(/\r?\n/).map(t=>t.trim()).filter(Boolean)
 need(rows.length<=24,'Use up to 24 prior rows.')
 return rows.map((line,n)=>{
  const fields=line.split(',').map(x=>x.trim())
  need(fields.length===4&&fields.slice(0,3).every(v=>/^[A-Za-z][a-zA-Z0-9-]{0,15}$/.test(v))&&/^[1-9]\d{0,4}$/.test(fields[3]),'Check prior row '+(n+1)+'. Use ID, show, vendor, whole USD.')
  return [...fields.slice(0,3).map(v=>v.toUpperCase()),Number(fields[3])]
 })
}
export function order(values){
 const [id,show,vendor,amount,minutes,quotes]=values.map(x=>x.trim())
 need(values.length===6&&[id,show,vendor].every(v=>/^[A-Za-z][a-zA-Z0-9-]{0,15}$/.test(v)),'Use short aliases starting with a letter. Do not enter names or contact details.')
 need(/^[1-9]\d{0,4}$/.test(amount)&&/^(0|[1-9]\d{0,3})$/.test(minutes)&&Number(minutes)<=1440&&/^[12]$/.test(quotes),'Enter whole dollars, 0 to 1440 minutes, and 1 or 2 quotes.')
 return ['open',id.toUpperCase(),show.toUpperCase(),vendor.toUpperCase(),Number(amount),Number(minutes),Number(quotes)]
}
function totals(ticket,entries){
 const ids=entries.filter(r=>r.show===ticket.show&&r.vendor===ticket.vendor).map(r=>r.id).sort()
 const {prior,...obj}=ticket
 if(ids.length){
  const capture=reconstruct({ids,show:ticket.show,vendor:ticket.vendor,closed:true},entries,obj,rules)
  return {prior:capture.prior,ids:capture.ids}
 }
 return {prior:0,ids:[]}
}
function memory(x,entries){
 const lost=roles(decide({...x,prior:0,sign:false},rules))
 const {prior,ids}=totals(x,entries)
 const full=roles(decide({...x,prior,sign:false},rules))
 const change=lost.length===full.length?'same':lost.length?'missing':'false'
 return {lost,full,change,ids,prior}
}
function simulate(base,ops){
 need(Array.isArray(base)&&base.length<=24&&Array.isArray(ops)&&ops.length>0&&ops.length<=maxOps,'Invalid ledger or more than 128 steps.')
 base.forEach(validateHeader)
 const entries=sorted(base.map(rec)),initial=entries.map(row)
 const ids=new Set(entries.map(r=>r.id))
 need(ids.size===base.length,'Each prior receipt needs its own ID. Check duplicates.')
 const log=[]
 let x=null,restored=false,posted=false,revision=0,compare=null,active=[],count=0
 for(let i=0;i<ops.length;i++){
  const cmd=ops[i]
  need(Array.isArray(cmd)&&typeof cmd[0]==='string','Malformed step.')
  const [kind]=cmd
  let story=''
  if(kind==='open'){
   need((posted||!x)&&arr(cmd,7),'Finish the current order before starting another.')
   validateHeader(cmd.slice(1,5))
   const [,ticket,show,vendor,amount,minutes,quotes]=cmd
   need(int(minutes,0,1440)&&int(quotes,1,2),'Invalid lead time or quote count.')
   need(!ids.has(ticket),'This receipt ID already belongs to a posted order.')
   need(++count<=12,'This rehearsal has room for 12 new orders.')
   revision=1;restored=false;posted=false;compare=null;active=[]
   x={ticket,show,vendor,amount,minutes,quotes,sign:false,currency:'USD'}
   story='Intake · '+orderId(x)+' · $'+amount+' · '+minutes+' min · '+quotes+' quote'+(quotes===1?'':'s')+'. History pending.'
  }else{
   need(x&&!posted,'No open order.')
   if(kind==='read'){
    need(!restored&&arr(cmd,1),'History already restored.')
    restored=true;compare=memory(x,entries);x.prior=compare.prior
    story='Restore · '+(compare.ids.join(' + ')||'No matching receipts')+' · $'+x.prior+' earlier + $'+x.amount+' now = $'+(x.prior+x.amount)+'. Without history · '+route(compare.lost)+'. With history ·'
   }else{
    need(restored,'Restore the prior shift before acting.')
    if(kind==='revise'){
     need(arr(cmd,2)&&int(cmd[1],1,99999)&&cmd[1]!==x.amount,'Enter a different whole amount from 1 to 99999.')
     need(revision<5,'Five prices are allowed for this order.')
     story='Revise · $'+x.amount+' → $'+cmd[1]+' · total $'+(x.prior+cmd[1])+'. Earlier bid and signature no longer apply.'
     x.amount=cmd[1];x.sign=false;x.quotes=1;revision++;compare=memory(x,entries)
    }else{
     need(arr(cmd,1),'Invalid action details.')
     if(kind==='post'){
      need(!active.length&&!ids.has(x.ticket),'Unresolved checks or duplicate receipt.')
      entries.push(rec([x.ticket,x.show,x.vendor,x.amount]))
      ids.add(x.ticket);posted=true;story='Post · add $'+x.amount+' once to '+x.show+' / '+x.vendor+'.'
     }else if(kind==='setup'&&active.includes('Stage manager')){
      story='Stage manager · '+x.minutes+' → 30 minutes before curtain.';x.minutes=30
     }else if(kind==='bid'&&active.includes('Buyer')){
      story='Buyer · second independent quote for $'+x.amount+' on version '+revision+'.';x.quotes=2
     }else if(kind==='approve'&&active.includes('Producer')){
      story='Producer · simulated signature for $'+(x.prior+x.amount)+' on version '+revision+'.';x.sign=true
     }else throw Error('Not a pending check at this revision.')
    }
   }
  }
  active=restored?roles(decide(x,rules)):[]
  if(restored&&!posted)story+=' '+route(active)+'.'
  log.push([x.ticket,revision,story])
 }
 const ledger=sorted(entries).map(row)
 const state={format,simulation:true,units:'USD',rules:[...rules],initial,steps:ops.map(a=>[...a]),log,ledger}
 const comparison=compare&&{...compare,full:[...compare.full],lost:[...compare.lost],ids:[...compare.ids]}
 const result={state,x,restored,posted,revision,active,count,compare:comparison,
  remaining:maxOps-ops.length,trace:restored?decide(x,rules).trace:[],status:posted?'Posted in rehearsal':restored?route(active):'History pending'}
 // A case must always have room to restore, resolve the remaining roles and post.
 const reserve=posted?0:restored?active.length+1:5
 need(result.remaining>=reserve,'This file is full. Finish the existing order.')
 return freeze(result)
}
function freeze(obj){
 for(const x of Object.values(obj))if(x&&typeof x==='object'&&!Object.isFrozen(x))freeze(x)
 return Object.freeze(obj)
}
export function create(initial,cmd){return simulate(initial,[cmd])}
export function step(book,cmd){return simulate(book.state.initial,[...book.state.steps,cmd])}
export const encode=b=>JSON.stringify(b.state,null,2)+'\n'
export function load(text){
 need(typeof text==='string'&&text.length<=LIMIT,'Choose a Stage Door show book under 128 KiB.')
 let d
 try{d=JSON.parse(text)}catch{throw Error('Cannot read this file. Use the original rehearsal JSON.')}
 need(d&&d.format===format&&d.simulation===true&&d.units==='USD','Unknown rehearsal format.')
 const b=simulate(d.initial,d.steps)
 // Canonical encoding catches duplicate keys, stray fields and stale derived text.
 need(text.replace(/\r\n/g,'\n')===encode(b),'This file differs from its replay. Use an intact export.')
 return b
}
export function compare(a,b){
 if(!a)return 'first'
 const x=a.state,y=b.state
 if(!same(x.initial,y.initial)||!same(x.steps[0],y.steps[0])){
  // Encountering the same open ID on incompatible books is a conflict,
  // even when they disagree about the opening ledger or initial price.
  const opened=new Set(x.steps.filter(v=>v[0]==='open').map(v=>v[1]))
  return y.steps.some(v=>v[0]==='open'&&opened.has(v[1]))?'fork':'other'
 }
 const n=Math.min(x.steps.length,y.steps.length)
 if(!same(x.steps.slice(0,n),y.steps.slice(0,n)))return 'fork'
 return x.steps.length===y.steps.length?'same':x.steps.length>y.steps.length?'older':'extend'
}
export function explain(book){
 const b=book.state
 return ['STAGE DOOR   /   LOCAL SHOW BOOK   /   USD','Fictional inputs. Unverified history. No provider calls, purchases or real signatures.',
  'A missing receipt cannot be detected if the author never entered it. Only replay the complete latest file.',
  '','OPENING RECEIPTS',...b.initial.map(r=>r.join(' · ')),'','REHEARSAL',
  ...b.log.map(([id,revision,text],i)=>(i+1)+'. '+id+' v'+revision+' / '+text),
  '','CURRENT ORDER · '+orderId(book.x),'State · '+book.status,
  ...(book.restored?['Before this order · $'+book.x.prior,'Current price · $'+book.x.amount,'Total · $'+(book.x.amount+book.x.prior),
   ...book.trace.map(t=>t.desk+' · '+t.seen+' · '+(t.stop?'Hold':'Clear')+' · '+t.policy)]:['No decision. Recover previous receipts first.']),
  '','CLOSING RECEIPTS',...b.ledger.map(r=>r.join(' · ')),'','REFERENCE RULES',...rules].join('\n')+'\n'
}
