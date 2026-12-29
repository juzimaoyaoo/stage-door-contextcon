import {checkedRules} from './house.mjs'
import {review,orderAt,requireThat} from './revision.mjs'
// JSON only. Ignore object key order while requiring every field and array item.
export function same(a,b){
 if(Object.is(a,b))return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 return Object.keys(a).length===Object.keys(b).length && Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]))
}
const roles=['request','amend','review']
const inputs=['original quote USD 500','replacement quote USD 501','verify revisions 1 and 2']
const nonempty=s=>typeof s==='string' && s.length>0 && s.trim()===s
const read=x=>typeof x==='string'?JSON.parse(x):x

export async function reconcileMeko(m,{tag,ids}){
 requireThat(/^[a-z0-9]{6,20}$/.test(tag||'') && Array.isArray(ids) && ids.length===3 &&
   ids.every(nonempty) && new Set(ids).size===3,'Need the tag and three distinct locators')
 const access=i=>({agent_id:'stagedoor:'+roles[i],conversation_id:ids[i]})
 const messages=[]
 let matchedTitles=0
 for(const [i,role] of roles.entries()){
   const receipt=await m.run('conversation_get',{...access(i),include_messages:true})
   requireThat(Array.isArray(receipt.messages) && receipt.messages.length===1,'Require one original turn per role')
   if(receipt.title!==undefined){
     requireThat(receipt.title==='Spot '+tag+' SD113 Encore Finch '+role,'Dispatch title mismatch')
     matchedTitles++
   }
   if(receipt.agent_id!==undefined)requireThat(receipt.agent_id===access(i).agent_id,'Conversation owner mismatch')
   if(receipt.id!==undefined)requireThat(receipt.id===ids[i],'Conversation locator mismatch')
   const turn=receipt.messages[0]
   requireThat(turn.input==='Rehearsal SD-113 / '+role+' / '+inputs[i],'Unexpected request')
   messages.push(read(turn.output))
 }
 const find=async query=>{
   const res=await m.run('context_search',{...access(2),query,force_source:'memory',limit:12})
   const matches=res.results.memory.map(x=>x.memory)
   requireThat(matches.every(nonempty),'Unreadable memory')
   return matches
 }
 const orders=[],pointers=new Set()
 for(const v of [1,2]){
   const prefix='Spot '+tag+' SD113 Encore Finch revision '+v+' ledger pointer '
   const hits=new Set((await find(prefix)).filter(x=>x.startsWith(prefix)))
   const pointer=[...hits][0]?.slice(prefix.length)
   requireThat(hits.size===1 && nonempty(pointer) && !pointers.has(pointer),'Missing or ambiguous pointer')
   pointers.add(pointer)
   const r=await m.run('artifact_get',{...access(2),content_hash:pointer})
   requireThat(nonempty(r.content_base64),'Missing artifact')
   const bytes=atob(r.content_base64)
   requireThat(btoa(bytes)===r.content_base64,'Malformed artifact')
   const order=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bytes,c=>c.charCodeAt(0))))
   requireThat(same(order,messages[v-1]) && same(order,orderAt(v)),'Artifact and original turn disagree')
   orders.push(order)
 }
 const rules=checkedRules(await find('STAGE07-CAP STAGE07-SPLIT STAGE07-LEAD show night delivery vendor expenses'))
 const {policies}=messages[2]
 requireThat(Array.isArray(policies) && same([...rules].sort(),[...policies].sort()),'Rule drift')
 const decisions=review(orders,2,rules)
 requireThat(same({input:orders,policies,decisions},messages[2]),'Reviewer and fresh evidence disagree')
 // Never emit private IDs, search results, or raw records.
 return {ticket:'SD-113',simulation:true,matchedTitles,matchedTurns:3,matchedArtifacts:2,matchedPolicies:rules.length,
   decisions:decisions.map(({version,total,blocks})=>({version,total,blocks}))}
}

