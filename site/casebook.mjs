import {compareDays,dates} from './two-days.mjs'
import {examples} from './engine.mjs'
import {brief} from './brief.mjs'
import {reconstruct} from './receipt.mjs'
import {verifyPackage,requireThat as need} from './revision.mjs'

const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
function calls(list,sequence,end=[]){
 const names=list.map(c=>c.name)
 const extra=names.length-sequence.length-end.length
 need(extra>=0 && equal(names,[...sequence,...Array(extra).fill('conversation_get'),...end]),'Missing tool or reordered handoff')
 for(const c of list)need(Number.isSafeInteger(c.ms) && c.ms>=0, 'Missing timing')
 return list
}
const post=['conversation_add_message','conversation_get']
const start=['conversation_create','context_search']
const name='conversation_add_message'
const sort=o=>Object.fromEntries(Object.entries(o).sort(([k],[l])=>k.localeCompare(l)))
const describe=parts=>parts.length?'HOLD · '+parts.join(' + '):'CLEAR'
const roleNames=['Buyer request','Supplier amendment','Final review']

// Verify additional rehearsals against the original case file. They never alter
// the number of distinct orders or the outcome of an original conversation.
export function casebook({rows,record,night,artifact,relay,measured}){
 need(rows.length===examples.length && new Set(rows.map(r=>r.x.ticket)).size===rows.length,'Incomplete queue')
 const tickets=examples.map(({expected,...x})=>{
   const row=rows.find(r=>r.x.ticket===x.ticket)
   need(row && equal(sort(row.x),sort(x)) && row.result===expected,'Order differs from original dispatch')
   const b=brief(row,record.times[x.ticket])
   const times=row.recorded.map(t=>Date.parse(t.replace(' ','T').replace(/(\.\d{3})\d+/, '$1')))
   need(times.every((t,i)=>Number.isFinite(t)&&(!i||t>=times[i-1])) && b.turns[1].ms===row.ms,'Turn timing mismatch')
   calls(b.turns,[...start,name,name,...post])
   return {id:x.ticket,item:x.item,vendor:x.vendor,amount:x.amount,total:x.amount+x.prior,
     holds:b.holds,facts:b.lines.map((l,i)=>({desk:l.desk,fact:l.evidence,why:l.why,rule:l.rule,
       source:'Turn '+(i+1)+' · '+l.source,stop:l.hold})),
     runs:[{role:'Original decision',calls:b.turns}],note:'Three desk checks in one Meko conversation.'}
 })
 const haze=tickets[1],riser=tickets[6]
 const {ledger,ticket,policies}=night
 const proof=reconstruct(ledger.manifest,ledger.receipts,ticket,policies)
 const original=rows.find(r=>r.x.ticket===haze.id)
 const {prior,...old}=original.x
 need(night.distinctConversations===true && night.simulation===true &&
   equal(proof,night.recorded) && equal(proof.trace,original.trace) && prior===proof.prior &&
   equal(sort({...old,show:'Night04',currency:'USD'}),sort(ticket)),'Ledger disagrees with SD-102')
 haze.runs.push({role:'Night close',calls:calls(night.close,['conversation_create','artifact_put','memory_add',...post])},
   {role:'Ledger review',calls:calls(night.review,[...start,'artifact_get','context_search',...post])})
 haze.note='A separate shift matched '+proof.ids.join(' and ')+' to Vale on Night04. $'+proof.prior+' was already committed. '+proof.ignored+' other bills did not belong.'
 const row=rows.find(r=>r.x.ticket===riser.id)
 const {actions,calls:log,split}=record.proof
 const end=brief(row,record.times[riser.id],actions)
 need(equal(artifact,{simulation:true,ticket:row.x,actions}) && actions.length===2 && !end.holds.length,'Interrupted handoff is incomplete.')
 riser.runs.push({role:'Before interruption',calls:calls(log.slice(0,split),[...start,...post])},
   {role:'Resume and store',calls:calls(log.slice(split),['conversation_get',...post],['artifact_put','artifact_get'])})
 riser.note='A separate recovery restored the saved turn. '+actions.map(a=>a.desk+' changed '+a.old+' to '+a.new+' → '+a.outcome+'.').join(' ')
 const [first,last]=verifyPackage(relay)
 const x=relay.runs[1].output
 tickets.push({id:x.ticket,item:x.item,vendor:x.vendor,amount:last.amount,total:last.total,
   holds:last.blocks,facts:last.checks.map((c,i)=>({...c,why:first.checks[i].fact===c.fact?
     'Delivery did not change.':'Previously '+first.checks[i].fact+'. '+(i===1?'Get an independent quote.':'Sign the new total.'),
     source:'Review turn · revision 2 · check '+(i+1)})),
   runs:relay.runs.map((r,i)=>({role:roleNames[i],calls:r.calls})),
   note:'The $'+last.amount+' replacement supersedes $'+first.amount+'. Total moved from $'+first.total+' to $'+last.total+'. The dispatch lists two revisions.'})
 const comparison=compareDays(relay,measured)
 const latest=tickets.at(-1)
 latest.runs.push({role:'Cross-day readback · '+dates[1],calls:measured.calls})
 latest.note+=' On '+dates[1]+', the 3 turns, 2 quotes and 3 rules still matched. The second pass used 8 reads totalling '+comparison.ms+' ms.'
 const all=tickets.flatMap(t=>t.runs.flatMap(r=>r.calls))
 const summary={orders:tickets.length,held:tickets.filter(t=>t.holds.length).length,
   turns:all.filter(c=>c.name===name).length,calls:all.length,
   searches:all.filter(c=>c.name==='context_search').length,ms:all.reduce((n,c)=>n+c.ms,0)}
 return {summary,tickets}
}

export function report({summary:s,tickets}){
 return [
   'STAGE DOOR   /   RECORDED AUDIT   /   SYNTHETIC ORDERS',
   s.orders+' orders · '+s.held+' held · '+(s.orders-s.held)+' clear · '+s.turns+' Meko message writes',
   s.calls+' recorded tool calls including readback retries · '+s.searches+' context searches · '+s.ms+' ms summed round trips',
   'SD-113 · 28 original calls on '+dates[0]+' plus 8 later reads on '+dates[1]+'. Dates supplied by operator.',
   'Readback confirms both versions. $750 clear, $751 held for Buyer and Producer. Redacted client observations, no provider signature.',
   'Scope: 12 original orders plus the latest of two quotes on SD-113. Related rehearsal calls count once. Seed setup excluded.',
   'Scripted decisions. No measured model tokens. No local changes, purchases, or real signatures. Consistency checks cannot prove identity or completeness.',
   ...tickets.flatMap(t=>['','─'.repeat(52),t.id+'  '+t.item+' · '+t.vendor+' · $'+t.amount+' · $'+t.total+' combined',
     describe(t.holds),t.note,...t.facts.flatMap(c=>['',c.desk+' · '+(c.stop?'HOLD':'CLEAR')+' · '+c.fact,c.why,c.rule,c.source]),
     ...t.runs.flatMap(r=>['',r.role+' · '+r.calls.length+' calls',...r.calls.map((c,i)=>(i+1)+'. '+c.name+'  '+c.ms+' ms')])])
 ].join('\n')+'\n'
}
