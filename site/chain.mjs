import {decide} from './engine.mjs'
export function checkTicket(row){
 const policies=row.trace.map(t=>t.policy)
 if(new Set(policies).size!==3)throw Error('Incomplete record')
 const check=decide(row.x,policies)
 if(JSON.stringify(check.trace)!==JSON.stringify(row.trace)||check.result!==row.result)
  throw Error('The recorded decision and the retrieved rules disagree.')
 return policies
}
export function checkpoint(row,previous,action){
 const policies=checkTicket(row)
 let x={...row.x}
 const changes=[]
 for(const event of [...previous,action]){
  const before=decide(x,policies)
  const pending=before.trace.filter(t=>t.stop)
  const step=pending.find(t=>t.desk===event.desk)
  if(!step)throw Error('No pending check for this desk.')
  const fix={'Stage manager':{minutes:30},Buyer:{quotes:2},Producer:{sign:true}}[step.desk]
  const after=decide({...x,...fix},policies)
  const blockers=after.trace.filter(t=>t.stop).map(t=>t.desk)
  const record={ticket:x.ticket,desk:step.desk,old:step.seen,rule:step.policy,change:fix,new:after.trace.find(t=>t.desk===step.desk).seen,blockers,outcome:after.result}
  if(event!==action&&JSON.stringify(record)!==JSON.stringify(event))throw Error('Invalid checkpoint. Stop and review.')
  changes.push(record)
  x={...x,...fix}
 }
 return changes.at(-1)
}
