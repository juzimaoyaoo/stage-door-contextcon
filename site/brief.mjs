import {checkTicket,checkpoint} from './chain.mjs'
import {decide} from './engine.mjs'

// A reproducible shift brief. Each statement points back to a specific recorded
// turn. The two fixes are optional inputs only in the local replay.
export function brief(row,times,actions=[]){
 const rules=checkTicket(row)
 if(!Array.isArray(times)||row.recorded.some(t=>typeof t!=='string'||!t))throw Error('Missing timing evidence')
 if(row.recorded.length!==3||row.tools.filter(t=>t==='conversation_add_message').length!==3||
   row.tools.length!==times.length||times.some(n=>!Number.isSafeInteger(n)||n<0)||
   !row.tools.includes('context_search')||row.tools.at(-1)!=='conversation_get')
   throw Error('Incomplete source trace')
 const applied=new Set(),previous=[]
 const values={...row.x}
 for(const a of actions){
  if(a.ticket!==row.x.ticket||applied.has(a.desk))throw Error('Mismatched handoff')
  if(JSON.stringify(checkpoint(row,previous,{desk:a.desk}))!==JSON.stringify(a))throw Error('Invalid handoff evidence')
  previous.push(a)
  applied.add(a.desk)
  Object.assign(values,a.change)
 }
 const {amount,prior,minutes,sign,quotes}=values
 const v=decide(values,rules)
 const notes=[
  [minutes+' min before curtain',minutes<30?'Move delivery '+(30-minutes)+' min earlier.':'Delivery meets the 30-minute minimum.'],
  ['$'+amount+' · '+quotes+(quotes===1?' quote':' quotes'),amount<=500?'One quote is enough at $500 or less.':quotes<2?'Get a second quote for this order over $500.':'Two quotes cover an order over $500.'],
  ['$'+prior+' + $'+amount+' = $'+(prior+amount),prior+amount<=750?'The total is within the $750 limit.':sign?'The producer signed for the full amount.':'Get the producer’s signature. The total exceeds $750 by $'+(prior+amount-750)+'.']
 ]
 const lines=v.trace.map((t,i)=>({
  desk:t.desk,hold:t.stop,fact:notes[i][0],why:notes[i][1],source:row.recorded[i],
  evidence:row.trace[i].seen,rule:t.policy,changed:applied.has(t.desk)
 }))
 const holds=lines.filter(t=>t.hold)
 const verdict=holds.length?'Hold · '+holds.length+(holds.length===1?' action':' actions'):'All checks clear'
 return {lines,verdict,holds:holds.map(t=>t.desk),order:values,turns:row.tools.map((name,i)=>({name,ms:times[i]}))}
}
export function grade(summary,answer){
 const valid=summary.lines.map(l=>l.desk)
 const selected=new Set(answer)
 if(selected.size!==answer.length||answer.some(d=>!valid.includes(d)))throw Error('Invalid desk')
 const missing=summary.holds.filter(x=>!selected.has(x))
 const extra=answer.filter(x=>!summary.holds.includes(x))
 return {correct:!missing.length&&!extra.length,missing,extra}
}
export function handoffText(summary){
 const {order,lines,turns}=summary
 if(lines.some(l=>l.changed))throw Error('Use the original decision for the shift brief')
 return [
 'STAGE DOOR    /    '+order.ticket+'    /    SIMULATION',
 order.item+' · '+order.vendor+' · $'+order.amount,
 'Original decision    /    '+summary.verdict,'',
 ...lines.flatMap((t,i)=>[(i+1)+'. '+t.desk+' · '+(t.hold?'HOLD':'CLEAR'),
 t.fact+'. '+t.why,'Meko turn '+(i+1)+' · '+t.source,t.rule,'']),
 'Captured round trips, including retries',...turns.map(t=>t.name+' · '+t.ms+' ms'),'',
 'Synthetic ticket. No transaction took place. This sheet describes the original trace.',
 'https://stage-door-bx26.surge.sh/'
 ].join('\n')
}
