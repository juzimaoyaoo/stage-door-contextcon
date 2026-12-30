// A local handoff can be moved between browsers. Replay every event against the
// original three-turn capture. The file contains no trusted approval bits.
import {decide} from './engine.mjs'
import {verifyPackage, requireThat as need} from './revision.mjs'
const format='stage-door/continuity/1'
const allowed=['quote','approve','revise','lose','recover']
const identical=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
function envelope(events){
 return {format,simulation:true,ticket:'SD-113',baseRevision:2,events}
}
export function resume(capture,doc=envelope([])){
 return replay(capture,doc)
}
function replay(capture,doc,advance){
 // A conflict marker can add review work. It can never grant an approval.
 const fresh=doc?.freshReview===true
 if(fresh){
   doc={...doc}
   delete doc.freshReview
 }
 const decisions=verifyPackage(capture)
 need(doc && Array.isArray(doc.events) && doc.events.length<=7 && identical(doc,envelope(doc.events)),'Invalid rehearsal file.')
 const {input,policies}=capture.runs[2].output
 let x={...input.at(-1)},missing=false
 const history=[]
 function state(){
   const check=decide(x,policies)
   const blocks=missing?['Recover revision '+x.version]:check.trace.filter(t=>t.stop).map(t=>t.desk)
   const options=missing?['recover']:[
     ...(blocks.includes('Buyer')?['quote']:[]),
     ...(blocks.includes('Producer')?['approve']:[]),
     ...(x.version===2?['revise','lose']:[])
   ]
   // Lost documents block all action. A restored document can be lost again only
   // in a new drill, keeping the portable journal finite.
   if(options.includes('lose') && history.some(e=>e.action==='lose'))options.splice(options.indexOf('lose'),1)
   return {version:x.version,total:missing?null:x.prior+x.amount,price:missing?null:x.amount,
     previous:x.prior,missing,blocks,options,clear:blocks.length===0,checks:missing?[]:check.trace}
 }
 function apply(action){
   need(allowed.includes(action) && state().options.includes(action),'Action is stale, duplicate or out of order.')
   const version=x.version,prior=x.prior
   let detail
   if(action==='quote'){
     x.quotes=2
     detail='Buyer attached a second bid from Cobalt against Finch’s $'+x.amount+' quote.'
   }else if(action==='approve'){
     x.sign=true
     detail='Producer signed the $'+(x.amount+prior)+' commitment for Encore.'
   }else if(action==='revise'){
     const expired=[x.quotes>1?'second bid':'',x.sign?'signature':''].filter(Boolean)
     // New evidence must explicitly belong to the new scope. Do not copy
     // approvals from the superseded order. This is a local rehearsal policy.
     x={...input[1],amount:502,version:3,replaces:2}
     detail='A new $502 quote replaces $501.'+(expired.length?' Recheck the old '+expired.join(' and ')+'.':'')
   }else{
     missing=action==='lose'
     detail=missing?'Revision 2 is missing. Ignore the obsolete $500 release.':'Recovered revision 2 from the verified replay and matched both copies.'
   }
   const event={action,version,detail,total:state().total,blocks:state().blocks}
   history.push(event)
   return event
 }
 for(const event of doc.events)need(identical(apply(event.action),event),'The recorded step does not match replay.')
 if(fresh){
   const first=history[0]?.action
   need(!state().clear&&(first==='revise'||first==='lose'),'Invalid fresh review.')
 }
 if(advance!==undefined)apply(advance)
 const document=envelope(history)
 if(fresh&&!state().clear)document.freshReview=true
 return {...state(),decisions,document,next:action=>{
   need(allowed.includes(action),'Unknown action.')
   return replay(capture,document,action)
 }}
}

// Both inputs must be replayed first. A different history may describe a
// legitimate parallel branch. Never combine its approvals without review.
export function relation(active,incoming){
 const a=active.document.events,b=incoming.document.events
 let common=0
 while(common<Math.min(a.length,b.length) && identical(a[common],b[common]))common++
 if(common<a.length && common<b.length)return {kind:'fork',common}
 if(common<a.length)return {kind:'older',common}
 return {kind:b.length===a.length?'same':'extends',common}
}
