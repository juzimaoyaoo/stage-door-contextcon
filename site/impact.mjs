import {casebook} from './casebook.mjs'
import {decide} from './engine.mjs'
import {rules} from './house.mjs'
export const desks=['Stage manager','Buyer','Producer']
export function situation(data) {
 const {tickets,summary}=casebook(data)
 const values=new Map(data.rows.map(r=>[r.x.ticket,r.x]))
 const amended=data.relay.runs[1].output
 values.set(amended.ticket,amended)
 if(values.size!==13||tickets.length!==13||summary.calls!==140)throw Error('Incomplete casebook')
 return tickets.map(t=>{
  const x=values.get(t.id),base=decide(x,rules)
  const facts=t.facts.map((f,i)=>{
   const m=base.trace[i]
   if(m.stop!==f.stop||m.policy!==f.rule||m.desk!==f.desk||m.seen!==f.fact)throw Error(t.id+' claim does not match evidence')
   return Object.freeze({...f})
  })
  return Object.freeze({id:t.id,item:t.item,vendor:t.vendor,input:Object.freeze({...x}),facts:Object.freeze(facts),
    calls:t.runs.reduce((n,r)=>n+r.calls.length,0),note:t.note})
 })
}
// White-listed local comparisons. The original policy engine is left untouched.
export function replay(records,mask){
 if(!Number.isInteger(mask)||mask<0||mask>7)throw RangeError('Unknown exercise')
 const [minutes,price,total]=[mask&1?20:30,mask&2?600:500,mask&4?900:750]
 const rows=records.map(t=>{
  const x=t.input
  const was=t.facts.map(t=>t.stop)
  const now=[x.minutes<minutes,x.quotes<2&&x.amount>price,!x.sign&&x.prior+x.amount>total]
  const kept=desks.filter((_,i)=>now[i]),lost=desks.filter((_,i)=>was[i]&&!now[i])
  if(now.some((v,i)=>v&&!was[i]))throw Error('Unexpected new hold')
  const type=!lost.length?'same':kept.length?'partial':'false'
  const clauses=[
   x.minutes+' min before curtain. Need '+minutes+' min or more.',
   '$'+x.amount+' for this order. '+x.quotes+' quote'+(x.quotes===1?'':'s')+'. Above $'+price+', two are required.',
   '$'+x.prior+' earlier + $'+x.amount+' now = $'+(x.prior+x.amount)+'. '+(x.sign?'Signed.':'Unsigned.')+' Sign above $'+total+'.'
  ]
  return {t,kept,lost,was,now,type,clauses}
 })
 const freed=rows.filter(v=>v.type==='false'),silent=rows.filter(v=>v.type==='partial')
 return {mask,rows,freed,silent,changed:freed.length+silent.length,lost:rows.reduce((n,r)=>n+r.lost.length,0)}
}
export function textLog(run){
 return ['STAGE DOOR  /  LOCAL RULE REPLAY','Fictional orders. No agent actions or purchases.',
 'Recorded thresholds 30 min, $500 order, $750 vendor total.',
 'Comparison '+(run.mask&1?20:30)+' min, $'+(run.mask&2?600:500)+' order, $'+(run.mask&4?900:750)+' vendor total.',
 run.freed.length+' false releases. '+run.silent.length+' remain held but lose a check.',
 ...run.rows.flatMap(r=>['',r.t.id+'  '+r.t.item+' / '+r.t.vendor,
 'Recorded · '+(r.t.facts.filter(f=>f.stop).map(f=>f.desk).join(' + ')||'Clear'),
 'Simulation · '+(r.kept.join(' + ')||'Clear')+'. Missing · '+(r.lost.join(' + ')||'none'),
 ...r.t.facts.map((f,i)=>f.desk+' / '+f.source+' / '+f.rule+' / Comparison · '+r.clauses[i])]),
 'Redacted client records. No provider signature.'].join('\n')
}
