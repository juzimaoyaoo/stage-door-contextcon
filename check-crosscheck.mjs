import A from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdtempSync,writeFileSync,rmSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {readShift,drive} from './site/reader.mjs'
import {conditions,verify,text,calls,brief,transport} from './site/crosscheck.mjs'
const read=k=>readFileSync(new URL('./site/'+k,import.meta.url),'utf8')
const raw={relay:JSON.parse(read('relay.json')),measured:JSON.parse(read('measured.json'))}
const original=JSON.stringify(raw)
const copy=o=>structuredClone(o)
const result=verify(raw)
A.equal(JSON.stringify(raw),original)
A.equal(text(raw),read('proof.txt'))
A.equal(result.days.ms,12967)
A.deepEqual(result.archive.result.decisions,raw.relay.runs[2].output.decisions)
A.deepEqual(result.manual.result,result.archive.result)
A.deepEqual(result.stale.result.decisions.at(-1).blocks,[])
A.equal(result.stale.result.kind,'unsafe comparison')
A(!result.missing.result&&result.missing.stop)
A.equal(result.missing.events.length,3)
const events=result.archive.events
A.deepEqual(events.map(e=>e.request.name),raw.relay.runs[2].calls.slice(1,6).map(c=>c.name))
for(const e of events)A(!/decisions|matchedTurns|"blocks"|matchedTitles|matchedArtifacts|matchedPolicies/.test(JSON.stringify(e)))
const publicKeys=['scope','via']
for(const k of conditions){
 const b=brief(k)
 A.deepEqual(Object.keys(b),publicKeys)
 A.deepEqual(Object.keys(b.scope),['ticket','show','item','vendor','expected'])
 A.equal(b.scope.expected,2)
}
A.throws(()=>transport(raw.relay,'archive',{name:'context_search',query:'unrelated',limit:12,force_source:'memory'},0))
A.throws(()=>transport(raw.relay,'archive',{name:'artifact_get',token:'local-1'},3))
const history=calls(raw)
A.equal(history.length,36)
function lookup(obj,path){return path.replace(/\[(\d+)\]/g,'.$1').split('.').reduce((o,k)=>o[k],obj)}
let checks=0,fields=0
for(const row of history){
 const name=row.archive.split('.')[0]
 for(const [path,value] of Object.entries(row.fields)){
  A.deepEqual(lookup(raw[name],path),value)
  fields++
 }
 for(const edit of [c=>c.ms++,c=>c.name='changed',c=>c.extra=true]){
  const bad=copy(raw)
  edit(lookup(bad[name],row.path))
  A.throws(()=>verify(bad));checks++
 }
}
for(const edit of [v=>v.measured.matchedTitles--,v=>v.relay.independentSessions=false,v=>v.relay.runs[1].output.amount=500,
 v=>v.relay.runs[2].output.input[1].show='Elsewhere',v=>v.relay.runs[2].output.decisions[1].checks[2].stop=false,
 v=>v.relay.runs[1].calls.push({name:'conversation_get',ms:1}),v=>v.measured.calls.reverse(),v=>v.measured.ticket='SD-107',
 v=>v.measured.decisions[1].blocks.pop(),v=>v.measured.simulation=false]){
 const bad=copy(raw);edit(bad);A.throws(()=>verify(bad));checks++
}
function once(replies,which='archive',briefing=brief(which)){
 const gen=readShift(briefing)
 let out=drive(gen),i=0
 while(out.request&&i<replies.length)out=drive(gen,replies[i++])
 return {...out,n:i}
}
const source=events.map(e=>e.response)
const invalid=[
 [1,a=>a[0]=[]],[1,a=>a[0].push(a[0][0]+'other')],[1,a=>a[0]=[null]],
 [2,a=>a[1]=null],[2,a=>a[1].ticket='Other'],[2,a=>a[1].amount=Infinity],[2,a=>a[1].version=2],
 [3,a=>a[2]=[]],[3,a=>a[2]=a[0]],[3,a=>a[2]=[a[2][0].replace('local-2','local-1')]],
 [3,a=>a[2][0]+=' '],[3,a=>a[2][0]+=' extra'],[4,a=>a[3].sign='false'],[4,a=>a[3].show='other'],
 [4,a=>a[3].replaces=null],[4,a=>a[3].ok=true],[4,a=>a[3].prior=Number.MAX_SAFE_INTEGER],
 [5,a=>a[4].pop()],[5,a=>a[4][0]+=' changed'],[5,a=>a[3].prior++],[5,a=>a[3].minutes=-1],
 [5,a=>a[4]=[]],[5,a=>a[3].amount=0]
]
for(const [point,edit] of invalid){
 const responses=copy(source);edit(responses)
 const out=once(responses)
 A(!out.result&&out.stop&&!out.request,JSON.stringify(out));A.equal(out.n,point)
}
const duplicate=copy(source)
duplicate[2].push(duplicate[2][0],'other namespace')
A.deepEqual(once(duplicate).result,result.archive.result)
A(once([{orders:[source[1]],rules:source[4]}],'manual').stop)
A(once([],'archive',{scope:{...brief('archive').scope,expected:1},via:'memory'}).stop)
let tested=0
for(const prior of [0,249,250,251,330,751])for(const current of [1,285,449,499,500,501,502,750,751,9999])
 for(const minutes of [0,29,30,31,45])for(const quotes of [1,2])for(const sign of [false,true]){
 const batch=copy(source)
 for(const ix of [1,3])Object.assign(batch[ix],{prior,minutes,quotes,sign,amount:ix===1?120:current})
 const a=once(batch),b=once([{orders:[batch[1],batch[3]],rules:batch[4]}],'manual')
 A.deepEqual(a.result,b.result)
 const d=a.result.decisions.at(-1)
 const expected=[]
 if(minutes<30)expected.push('Stage manager')
 if(current>500&&quotes<2)expected.push('Buyer')
 if(prior+current>750&&!sign)expected.push('Producer')
 A.deepEqual(d.blocks,expected);A.equal(d.total,prior+current);tested++
}
console.log('PASS',fields,'original field links,',checks,'altered records rejected,',invalid.length,'injected failures,',tested,'separate formula cases with equal retrieval and direct transfer verdicts.')
const scratch=mkdtempSync(join(tmpdir(),'stage-door-'))
try{
 for(const k of ['relay.json','measured.json','reader.cjs','verify-handoff.cjs','proof.txt'])copyFileSync(new URL('./site/'+k,import.meta.url),join(scratch,k))
 const run=()=>execFileSync(process.execPath,['verify-handoff.cjs'],{cwd:scratch,env:{},encoding:'utf8',stdio:['ignore','pipe','pipe']})
 A.equal(run(),text(raw))
 for(const f of ['relay.json','measured.json','proof.txt']){
  const bad=read(f).replace('751','752')
  writeFileSync(join(scratch,f),bad)
  A.throws(run)
  writeFileSync(join(scratch,f),read(f))
 }
 console.log('PASS standalone five-file review in clean directory. Both archives and generated report validated, 3 damaged copies rejected.')
}finally{rmSync(scratch,{recursive:true,force:true})}
