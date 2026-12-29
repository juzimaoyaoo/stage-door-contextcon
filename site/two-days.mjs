import {reconcileMeko,same} from './reconcile-mcp.mjs'
import {verifyPackage,requireThat as check} from './revision.mjs'

const sequence=['conversation_get','conversation_get','conversation_get','context_search',
 'artifact_get','context_search','artifact_get','context_search']
export const labels=['Request turn','Amendment turn','Review turn','Original pointer',
 'Original quote','Replacement pointer','Replacement quote','House rules']
export const dates=['27 Dec 2026','29 Dec 2026 · 22:53 UTC+8']

// The measured file is the only public output of the later run. Its exact
// timing vector pins this release, without asserting provider authentication.
export function compareDays(relay,measured){
 const original=verifyPackage(relay).map(({version,total,blocks})=>({version,total,blocks}))
 const calls=sequence.map((name,i)=>({name,ms:[3862,1000,2701,1993,270,1282,493,1366][i]}))
 const expected={mode:'live readback',ticket:'SD-113',simulation:true,matchedTitles:3,matchedTurns:3,
   matchedArtifacts:2,matchedPolicies:3,decisions:original,calls}
 check(same(expected,measured),'The second readback does not reconcile with the released evidence.')
 const parts=measured.calls.map((c,i)=>({...c,label:labels[i]}))
 const groups=[['Three conversations',0,3],['Two artifacts via memory',3,7],['Three rules',7,8]]
   .map(([label,first,end])=>({label,ms:parts.slice(first,end).reduce((n,c)=>n+c.ms,0),first,end}))
 return {parts,groups,ms:groups.reduce((n,g)=>n+g.ms,0),original,matched:measured.decisions}
}

// Use mock envelopes built only from published fields. No private locators,
// no network and no invented service timings. The live CLI uses this same verifier.
export const drills={
 verified:['Replay both days',0,'Both decisions match. The $751 hold still needs a competing bid and a producer signature.'],
 owner:['Wrong conversation owner',2,'The amendment belongs to another role. Stop and ask the owner to retrieve the correct conversation.'],
 blocked:['Policy access denied',8,'The reviewer cannot read the house rules. Have the authorized policy owner restore access before acting.'],
 drift:['$900 limit replaces $750',8,'A different spending rule would hide the need for a signature. Confirm the approved revision before ordering.'],
 stale:['Old price in new file',7,'The second artifact says $500. The amendment turn says $501. Retrieve the correct replacement from the buyer.'],
 scope:['Different show',5,'The original quote belongs to another show. Match the supplier and show before carrying over any spending.'],
 verdict:['Changed reviewer answer',8,'The saved reviewer cleared a hold that recomputation still requires. Review the source checks before restarting.']
}
export async function replayReadback({relay,measured},scenario){
 const matched=compareDays(relay,measured)
 check(Object.hasOwn(drills,scenario),'Unknown scenario')
 const ids=['local-buyer','local-amender','local-review']
 const tag='sample71',calls=[]
 const prefix='Spot '+tag+' SD113 Encore Finch '
 const inputs=['original quote USD 500','replacement quote USD 501','verify revisions 1 and 2']
 const demo={
  async run(name,args){
   const i=calls.length,role=relay.runs[ids.indexOf(args.conversation_id)]?.role
   check(name===sequence[i]&&args.agent_id==='stagedoor:'+role,'Unexpected tool or role')
   calls.push(name)
   if(i<3){
    const output=JSON.parse(JSON.stringify(relay.runs[i].output))
    if(i===2 && scenario==='verdict')output.decisions[1].blocks=[]
    return {id:ids[i],title:prefix+role,agent_id:i===1&&scenario==='owner'?'stagedoor:review':args.agent_id,
      messages:[{input:'Rehearsal SD-113 / '+role+' / '+inputs[i],output}]}
   }
   check(role==='review','Unexpected reader')
   const version=i<5?1:2
   if(i===3 || i===5){
    const key=prefix+'revision '+version+' ledger pointer '
    check(args.query===key,'Wrong memory key')
    return {results:{memory:[{memory:key+'local-'+version}]}}
   }
   if(i===4||i===6){
    check(args.content_hash==='local-'+version,'Wrong artifact')
    const x={...relay.runs[version-1].output}
    if(scenario==='stale'&&i===6)x.amount=500
    if(scenario==='scope'&&i===4)x.show='Matinee'
    return {content_base64:btoa(JSON.stringify(x))}
   }
   if(scenario==='blocked')throw Error('Policy access denied')
   return {results:{memory:relay.runs[2].output.policies.map(p=>({memory:scenario==='drift'?p.replace('$750','$900'):p}))}}
  }
 }
 let decision,error
 try{decision=await reconcileMeko(demo,{ids,tag})}catch(e){error=e.message}
 const [,stop,detail]=drills[scenario]
 if(!error)check(same(decision.decisions,matched.matched),'Replay differs from later readback')
 check(error?calls.length===stop:stop===0,'Unexpected fault result')
 return {calls,stop:error?calls.length:0,error,detail,decisions:decision?.decisions}
}
