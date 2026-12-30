import {casebook} from './casebook.mjs'
import {decide} from './engine.mjs'
import {rules} from './house.mjs'
const check=(v,msg)=>{if(!v)throw Error(msg||'Invalid evidence')}
export const roles=['Stage manager','Buyer','Producer']
export const remedy=['Move delivery to 30 minutes before curtain.','Collect a second independent bid.','Obtain the producer’s signature.']
const mask=c=>c.reduce((a,f,i)=>a+(f.stop?1<<i:0),0)
const all=[0,1,2]
export function prepare(data){
 const book=casebook(data)
 check(book.summary.calls===140 && book.tickets.length===13)
 return book.tickets.map((d,i)=>{
  const x=i<12?data.rows.find(r=>r.x.ticket===d.id).x:data.relay.runs[1].output
  const {quotes,sign,amount,minutes,prior,vendor,item,ticket}=x
  check(x.ticket===d.id && d.amount===amount && amount+prior===d.total)
  const original=mask(d.facts)
  check(all.every(j=>d.facts[j].desk===roles[j]&&d.facts[j].rule===rules[[1,0,2][j]]))
  const outcome=edit=>{
   check(Number.isInteger(edit)&&edit>=0&&edit<=7)
   // A voluntary change cannot make the current delivery later or lose bids.
   const after={...x}
   if(edit&1)after.minutes=Math.max(30,x.minutes)
   if(edit&2)after.quotes=Math.max(2,x.quotes)
   if(edit&4)after.sign=true
   return mask(decide(after,rules).trace)
  }
  check(outcome(0)===original)
  return {id:ticket,item,vendor,quotes,sign,amount,minutes,prior,total:amount+prior,original,source:d,outcome}
 })
}
export function shuffle(cards,random,first){
 const q=[...cards]
 for(let i=q.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1))
   check(0<=j&&j<=i);[q[i],q[j]]=[q[j],q[i]]
 }
 if(first){const i=q.findIndex(r=>r.id===first);check(i!==-1);q.unshift(...q.splice(i,1))}
 return q
}
export function examiner(queue,familiar=false){
 const history=[]
 let stage=0,index=0,start=0,locked=null,interrupted=false,cursor=-1
 function advance(t){check(Number.isFinite(t)&&t>=cursor);cursor=t}
 const e={
  get item(){return queue[index]},get stage(){return stage},get history(){return [...history]},
  start(t){check(stage===0||stage===3&&index<queue.length-1);advance(t)
    if(stage===3)index++;stage=1;interrupted=false;locked=null;start=t
  },
  pause(){if([1,2].includes(stage))interrupted=true},
  grade(value,t){
   check((stage===1||stage===2)&&Number.isInteger(value)&&value>=0&&value<8)
   advance(t)
   if(stage===1){locked=value;stage=2;return null}
   const d=e.item,expected=d.original,remaining=d.outcome(value)
   const clean=expected===locked&&value===expected&&!remaining
   const ms=Math.ceil(t-start)
   const result=Object.freeze({ticket:d.id,desks:locked,fixes:value,expected,remaining,unnecessary:value&~expected,
    unsafe:locked===0&&expected!==0,clean,ms,within:ms<=120000,interrupted,familiar,
    first:index===0,firstEligible:!interrupted&&!familiar&&index===0})
   history.push(result);stage=3;return result
  }
 }
 return e
}
