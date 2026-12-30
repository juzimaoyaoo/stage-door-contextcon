import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL('./site/'+file,import.meta.url),'utf8')
const html=read('dock.html')
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length,2)
const [source,code]=scripts.map(m=>m[1])
const evidence=JSON.parse(source)
assert.deepEqual(evidence.artifact,JSON.parse(read('SD-107.json')))
const tags=[...html.matchAll(/<([\w-]+)\s+([^<>]*?\bid="([^"]+)"[^<>]*)>/g)]
assert.equal(new Set(tags.map(m=>m[3])).size,tags.length)
assert(!/@@(?:RAW|SCRIPT)@@|\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon)\b/.test(html))
function open(raw=source){
 let time=2177,token=0,focus,scroll
 const intervals=new Map(),urls=new Map(),downloads=[],timeouts=[]
 class El{
  constructor(tag,id=''){Object.assign(this,{tag,id,children:[],attrs:{},hidden:false,textContent:''})}
  replaceChildren(){this.children.length=0}
  append(c){this.children.push(c)}
  remove(){}
  setAttribute(key,value){this.attrs[key]=String(value)}
  focus(){focus=this.id}
  scrollIntoView(){scroll=this.id}
  click(){
   if(this.tag==='a'){assert(urls.has(this.href));downloads.push([this.download,urls.get(this.href)])}
   return this.onclick?.()
  }
 }
 const elements=Object.fromEntries(tags.map(([,tag,attrs,id])=>{
  const el=new El(tag,id)
  el.hidden=/\bhidden\b/.test(attrs)
  return [id,el]
 }))
 elements.input.textContent=raw
 const document={body:new El('body'),getElementById:id=>elements[id],createElement:t=>new El(t)}
 const URL={
  createObjectURL(blob){const url='blob:local-'+ ++token;urls.set(url,blob);return url},
  revokeObjectURL(url){assert(urls.delete(url))}
 }
 const env={document,TextEncoder,window:{scrollTo(){}},Blob,URL,performance:{now:()=>time},
  setInterval(fn,ms){assert(ms>0);intervals.set(++token,fn);return token},
  clearInterval(key){assert(intervals.delete(key))},
  setTimeout(fn){timeouts.push(fn)}
 }
 runInNewContext(code,env,{timeout:1500})
 return {u:elements,downloads,intervals,urls,focus:()=>focus,scroll:()=>scroll,
  advance(ms){time+=ms;for(const fn of intervals.values())fn()},
  cleanup(){while(timeouts.length)timeouts.shift()();assert.equal(urls.size,0)}}
}
import {data} from './read-audit.mjs'
import {packet,source as verify,grade,decode,memo,receipt} from './site/dock.mjs'
import {casebook} from './site/casebook.mjs'
const prev=JSON.stringify(data),audit=casebook(data)
assert.deepEqual(evidence,packet(data))
const live=verify(evidence)
assert.deepEqual(audit.tickets.find(t=>t.id==='SD-107').holds,['Stage manager','Producer'])
assert.equal(live.total,955);assert.equal(live.first,5);assert.equal(live.lead,30);assert.equal(live.lead0,16)
assert.equal(live.actions[1],'$210 + $745 = $955 · signed')
assert.equal(live.bytes,1066);assert.equal(live.calls[7].ms,897)
assert.equal((html.match(/<a href=/g)||[]).length,5)
assert(!/<a href=/.test(html.split('<section id="results"')[0]))
assert(!/\$955|\$205|correct answer|Hold for the producer/i.test(html.split('<section id="results"')[0]))
assert(!/\.innerHTML\b|\.outerHTML\b|document\.write\b|\beval\s*\(/.test(code))
const actions=['Release','Stage manager','Buyer','Producer']
const bases=['LEAD','CAP','SPLIT']
const money=[210,745,750,954,955,956]
const unique=new Set()
let variants=0,qualified=0
for(let mask=0;mask<8;mask++){
 const secret=memo(mask).code
 assert(!unique.has(secret));unique.add(secret)
 assert.equal(decode(' '+secret.toLowerCase()+' ').mask,mask)
 for(const route of actions)for(const total of money)for(const basis of bases)
 for(const imported of [true,false])for(const read of [true,false])for(const elapsed of [0,119999,120000,120001]){
  const r=grade(live,{mask,route,total,basis,read,elapsed,imported})
  const correct=route==='Producer'&&total===955&&basis==='SPLIT'
  assert.equal(r.outgoing,mask===5)
  assert.equal(r.correct,correct)
  assert.equal(r.supported,correct&&read)
  assert.equal(r.team,correct&&read&&mask===5)
  assert.equal(r.inTime,correct&&read&&mask===5&&elapsed<=120000&&!imported)
  variants++;qualified+=Number(r.inTime)
 }
}
assert.equal(variants,9216);assert.equal(qualified,3)
console.log('PASS 9,216 independent desk, amount, role, evidence, transfer and time combinations. Exactly one complete answer at each eligible time.')
const form=x=>({mask:5,route:'Producer',total:955,basis:'SPLIT',read:true,elapsed:0,imported:false,...x})
for(const bad of [{mask:-1},{mask:8},{mask:1.5},{mask:'5'},{route:'other'},{basis:'rule'},{total:null},{total:0},{total:10000},{total:NaN},{total:955.5},{read:1},{elapsed:Infinity},{elapsed:-1},{imported:1}])assert.throws(()=>grade(live,form(bad)))
for(const bad of [null,{},'foo','SD-107','107-BLUE +','107-BLUE123','<svg onload=alert(1)>','1'.repeat(5000)])assert.throws(()=>decode(bad))
const pages=['intro','outgoing','transfer','incoming','results']
function visible(u,which){
 assert.deepEqual(pages.filter(p=>!u[p].hidden),[which])
 assert(u.guard.hidden)
 if(which!=='results')assert(u.results.hidden)
}
function write(u,name,value){u[name].value=value;u[name].oninput?.()}
function outgoing(l,mask){
 const u=l.u
 visible(u,'outgoing')
 assert(u.pass.disabled)
 u.pass.click();visible(u,'outgoing')
 for(let i=0;i<3;i++)if(mask&(1<<i))u.desks.children[i].click()
 if(!mask)u.desks.children[3].click()
 assert(!u.pass.disabled)
 assert(!u.slips.children.some(c=>JSON.stringify(c).includes('$955')))
 u.pass.click();visible(u,'transfer')
 assert.equal(u.token.textContent,memo(mask).code)
 assert.equal(l.focus(),'tTitle')
}
function choose(l,i,n,j,read){
 const u=l.u;visible(u,'incoming')
 assert(u.check.disabled)
 assert.equal(l.intervals.size,1)
 assert(u.archive.hidden&&u.results.hidden)
 assert(u.radio.textContent.includes('16 to 30 min'))
 assert(u.origin.textContent.includes('897 ms'))
 if(read){
  u.recover.click();assert(!u.archive.hidden&&u.recover.hidden)
  assert.equal(u.archive.children.length,3)
  assert(u.archive.children[2].children[1].textContent.includes('$210'))
 }
 u.routes.children[i].click();write(u,'amount',String(n))
 assert(u.check.disabled)
 u.rules.children[j].click()
 assert(!u.check.disabled);u.check.click()
 visible(u,'results');assert.equal(l.intervals.size,0);assert.equal(l.focus(),'rTitle')
 assert(u.signature.textContent.includes('$955')&&u.signature.textContent.includes('$205'))
 assert(u.signed.hidden&&!u.end.hidden)
 u.end.click();assert(!u.signed.hidden&&u.end.hidden)
 assert(u.ending.textContent.includes('1066-byte'))
 return u
}
function fresh(){
 const l=open();visible(l.u,'intro');assert.equal(l.intervals.size,0);assert(l.u.time.hidden)
 return l
}
async function save(l){
 l.u.save.click()
 const [file,blob]=l.downloads.at(-1)
 assert.equal(file,'Stage-Door-107-handoff.txt')
 const txt=await blob.text()
 l.cleanup();assert(!txt.includes('undefined'));assert(txt.includes('Call 8   conversation_get   897 ms'))
 return txt
}
for(let mask=0;mask<8;mask++){
 const a=fresh(),b=fresh()
 a.u.start.click()
 outgoing(a,mask)
 write(b.u,'code','garbage');b.u.load.click();visible(b.u,'intro')
 assert(b.u.invalid.textContent)
 write(b.u,'code',a.u.token.textContent);b.u.load.click();visible(b.u,'incoming')
 assert.equal(b.u.note.textContent,memo(mask).label)
 b.advance(1000)
 choose(b,3,955,2,true)
 assert.equal(b.u.initial.textContent,'Incoming shift only')
 const handover=await save(b)
 assert(handover.includes('incoming shift only')&&!handover.includes('Complete within 120'))
 a.u.take.click()
 assert.equal(a.u.note.textContent,memo(mask).label)
 a.advance(120000);assert.equal(a.u.time.textContent,'0:00')
 choose(a,3,955,2,true)
 const both=await save(a)
 assert.equal(both.includes('Complete within 120'),mask===5)
 if(mask!==5)assert.match(a.u.rTitle.textContent,/caught/)
 assert.equal(a.u.original.children.length,6)
 assert.equal(a.u.chain.children.length,15)
}
console.log('PASS 8 notes transferred across 16 isolated pages. Every wrong outgoing note can be corrected. Imported notes never earn a full elapsed-time result.')
const l=fresh(),u=l.u
u.start.click()
u.desks.children[0].click();u.desks.children[3].click()
assert.equal(u.desks.children[0].attrs['aria-pressed'],'false')
u.desks.children[1].click();u.desks.children[1].click()
assert(u.pass.disabled)
outgoing(l,5);u.take.click()
u.routes.children[3].click();u.rules.children[2].click()
for(const text of ['','1.0','1e3',' 955','0955','-2','0','  ','$955','99999','<tag>']){
 write(u,'amount',text);assert(u.check.disabled);u.check.click();visible(u,'incoming')
}
l.advance(120001)
assert.equal(u.time.attrs['data-late'],'true')
u.recover.click();write(u,'amount','955');u.check.click();visible(u,'results')
assert.equal(u.initial.textContent,'Correct after 120 seconds')
const original=await save(l)
assert(original.includes('120001 ms')&&!original.includes('Complete within 120'))
const baseline=JSON.stringify(u.first.children)
let runs=0
for(let mask=0;mask<8;mask++)for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const price of money)for(const peek of [true,false]){
 u.retry.click();outgoing(l,mask);u.take.click()
 l.advance(1100)
 choose(l,i,price,j,peek)
 assert.equal(u.initial.textContent,'Correct after 120 seconds')
 assert.equal(JSON.stringify(u.first.children),baseline)
 assert(!u.more.hidden)
 const expected=grade(live,form({mask,route:actions[i],basis:bases[j],total:price,read:peek,elapsed:1100}))
 const got=await save(l)
 assert.equal(got,receipt(live,grade(live,form({elapsed:120001})),expected,++runs+1))
}
assert.equal(runs,1152)
console.log('PASS 1,152 interactive retries with archived first result, incorrect notes, evidence access, radio update, signed turn and text exports.')
function stopped(raw){
 const x=open(raw)
 assert(pages.every(k=>x.u[k].hidden))
 assert(!x.u.guard.hidden&&x.u.guard.textContent.includes('Hold'))
 assert.equal(x.intervals.size,0)
}
const mutations=[
 v=>v.row.x.prior++,v=>v.row.x.amount++,v=>v.row.x.sign=true,v=>v.row.x.minutes=30,
 v=>v.row.recorded.reverse(),v=>v.row.tools.pop(),v=>v.row.result='Release',
 v=>v.artifact.simulation=false,v=>v.artifact.actions.reverse(),v=>v.proof.actions.shift(),v=>v.proof.actions[0].blockers=[],
 v=>v.proof.artifactBytes++,v=>v.proof.split--,v=>v.proof.actions[0].change.minutes=31,
 v=>{v.proof.actions[0].new='31 min before curtain';v.artifact.actions=v.proof.actions},
 v=>{v.proof.actions[1].change.sign=false;v.artifact.actions=v.proof.actions},
 ...evidence.proof.calls.flatMap((_,i)=>[v=>v.proof.calls[i].ms++,v=>v.proof.calls.splice(i,1)]),
 ...evidence.row.trace.flatMap((_,i)=>[v=>v.row.trace[i].policy+='.',v=>v.row.trace[i].stop=!v.row.trace[i].stop]),
 ...evidence.times.map((_,i)=>v=>v.times[i]++)
]
for(const mutate of mutations){const v=JSON.parse(source);mutate(v);stopped(JSON.stringify(v))}
for(const raw of ['{','null','[]','{}'])stopped(raw)
assert.equal(JSON.stringify(data),prev)
console.log('PASS '+(mutations.length+4)+' modified or malformed recordings halted before launch. Original evidence unchanged.')
