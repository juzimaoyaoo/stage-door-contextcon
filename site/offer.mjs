// An archived call and fresh, fictional counteroffers. The order is never posted.
import {archive,create,step,encode} from './book.mjs'
import {reconstruct} from './receipt.mjs'
import {rules} from './house.mjs'
import {decide} from './engine.mjs'
const must=(x,msg)=>{if(!x)throw Error(msg||'This rehearsal cannot be verified.')}
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const int=(x,max=99999)=>Number.isSafeInteger(x)&&x>=0&&x<=max
function freeze(x){
 if(x&&typeof x==='object'&&!Object.isFrozen(x)){
  for(const item of Object.values(x))freeze(item)
  Object.freeze(x)
 }
 return x
}
const ticket=(d,amount=d.t.amount)=>['open',d.t.ticket,d.t.show,d.t.vendor,amount,d.t.minutes,d.t.quotes]
const row=([id,show,vendor,amount])=>({id,show,vendor,amount,status:'posted',currency:'USD'})
const roles=z=>z.trace.filter(t=>t.stop).map(t=>t.desk)
export function cap(prior,minutes,quotes){
 must(int(prior,2399976)&&int(minutes,1440)&&(quotes===1||quotes===2))
 const at=amount=>roles(decide({prior,minutes,quotes,amount,sign:false},rules))
 // With fixed earlier spend, delivery and quote count, a more expensive
 // unsigned order cannot remove an existing stop. Sentinel zero is never quoted.
 let lo=0,hi=100000
 while(lo+1<hi){
  const v=Math.floor((lo+hi)/2)
  if(at(v).length)hi=v;else lo=v
 }
 must(hi<=99999&&at(hi).length>0&&(!lo||!at(lo).length))
 return {limit:lo,next:at(hi)}
}
function proof(d,rows){
 // Keep the archived close declaration, even if a retrieved row disappears.
 const manifest={closed:true,show:d.t.show,vendor:d.t.vendor,ids:d.must}
 const got=reconstruct(manifest,rows.map(row),d.t,rules)
 must(same(rows,d.rows),'The retrieved file differs from the closed copy.')
 const pending=create(rows,ticket(d)),read=step(pending,['read'])
 must(got.prior===read.x.prior&&same(roles(got),read.active)&&same(got.ids,read.compare.ids))
 return {read,pending}
}
export function seal(raw){
 must(typeof raw==='string'&&raw.length<=12000)
 const n=JSON.parse(raw)
 must(JSON.stringify(n)===raw)
 const snapshot=archive(n)
 must(n.ledger.manifest.ids.join('|')==='R17|R18')
 // The witness comes from two conversations. Rebuild the order against the saved slips.
 const t={...n.ticket,show:'NIGHT04',vendor:'VALE'}
 const d={id:0,rows:snapshot.rows,t,must:['R17','R18'],calls:[...n.close,...n.review]}
 const {read}=proof(d,d.rows)
 must(read.x.prior===n.recorded.prior&&read.x.prior+t.amount===n.recorded.total&&same(read.trace,n.recorded.trace))
 return freeze(d)
}
export function drill(base,id){
 must(base.id===0&&int(id,9999))
 if(id===0)return base
 // New local cases alter how much headroom exists. Keep two same-scope bills.
 // First repeat is the nearest boundary to the actual offer, then cases spread out.
 const prior=[440,441,230,765,412,369,251,250][(id-1)%8]
 const older=72+(id*73)%150
 const offset=4*id
 const rows=base.rows.map(([_,show,vendor],i)=>['P'+(i+offset),show,vendor,[older,prior-older,88+(id*19)%330,94+(id*11)%280][i]])
 const t={...base.t,ticket:'PRACTICE-'+id,minutes:[70,70,30,62,29,30,45,39][(id-1)%8],quotes:id%4===0?2:1}
 const d={id,rows,t,must:rows.slice(0,2).map(r=>r[0])}
 proof(d,rows)
 return freeze(d)
}
export function study(d,rows=d.rows){
 const {read}=proof(d,rows)
 const {minutes,quotes}=d.t
 return freeze({prior:read.x.prior,lost:cap(0,minutes,quotes),real:cap(read.x.prior,minutes,quotes),route:[...read.active],total:read.x.prior+d.t.amount})
}
export function inspect(d,amount,minutes,quotes,rows=d.rows){
 proof(d,rows)
 must(int(amount)&&amount>0&&int(minutes,1440)&&[1,2].includes(quotes),'Enter positive whole dollars and 0 to 1440 minutes.')
 const modified={...d,t:{...d.t,ticket:'LOCAL-'+d.id,amount,minutes,quotes}}
 const {pending,read}=proof(modified,rows)
 must(!read.x.sign&&!read.posted&&pending.status==='History pending')
 return freeze({offer:cap(read.x.prior,minutes,quotes),total:read.x.prior+amount,roles:[...read.active],json:encode(pending)})
}
export function rank(d,answer){
 const {bare,restored,ids,firstMs,totalMs}=answer
 must(int(bare)&&int(restored)&&int(firstMs,Number.MAX_SAFE_INTEGER)&&int(totalMs,Number.MAX_SAFE_INTEGER)&&firstMs<=totalMs)
 must(Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>d.rows.some(row=>row[0]===id)))
 const sorted=[...ids].sort(),a=study(d)
 const desk=bare===a.lost.limit,match=same(sorted,[...d.must].sort()),price=restored===a.real.limit
 const exact=desk&&match&&price
 return freeze({id:d.id,bare,restored,ids:sorted,firstMs,totalMs,desk,match,price,exact,onTime:exact&&totalMs<=60000})
}
export function report(first,last){
 return JSON.stringify({format:'Stage Door / offer trial / 1',simulation:true,first,last},null,2)+'\n'
}
export function audit(base,text){
 must(typeof text==='string'&&text.length<4096,'Invalid trial file.')
 const {first,last}=JSON.parse(text)
 must(first.id===0&&int(last.id,9999)&&(last.id!==0||same(first,last)))
 const f=rank(base,first),l=rank(drill(base,last.id),last)
 must(report(f,l)===text.replace(/\r\n/g,'\n'),'Trial file does not match replay.')
 return {first:f,last:l}
}

// Detect accidental damage to an offline download before exposing it to the
// next desk. This parity check does not establish the origin of a document.
export function tally(text){
 let sum=0,weighted=0
 for(let i=0;i<text.length;i++){
  sum+=text.charCodeAt(i)
  weighted+=(i+1)*text.charCodeAt(i)
 }
 return [text.length,sum,weighted].join('/')
}
