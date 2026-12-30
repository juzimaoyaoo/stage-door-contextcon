import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL('./site/'+file,import.meta.url),'utf8')
const html=read('change.html')
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length,2)
const [source,code]=scripts.map(m=>m[1])
const evidence=JSON.parse(source)
for(const key of ['relay','measured'])assert.deepEqual(evidence[key],JSON.parse(read(key+'.json')))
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
 const env={document,Blob,URL,performance:{now:()=>time},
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
import {situation,replay,textLog} from './site/impact.mjs'
assert.deepEqual(data,evidence)
const snap=JSON.stringify(data),records=situation(data)
const receipt=open(),u=receipt.u
assert(u.guard.hidden&&!u.page.hidden,u.guard.textContent)
assert.equal(u.free.textContent,'2')
assert.equal(u.silent.textContent,'1')
assert.equal(u.id.textContent,'SD-113 / Finch')
assert.match(u.why.textContent,/lost Producer/)
assert.match(u.after.textContent,/Buyer$/)
assert.match(u.before.textContent,/Buyer \+ Producer/)
let checks=0
for(let mask=0;mask<8;mask++){
 const model=replay(records,mask)
 u.reset.click()
 for(let i=0;i<3;i++)if(mask&(1<<i))u.choices.children[i].click()
 const removed=[[104,112],[101,108,113],[102,109,113]]
 const rows=Array.from({length:13},(_,i)=>i+101)
 let lost=0,hidden=0,freed=0
 if(mask!==0)u.all.click()
 assert.equal(u.queue.children.length,13)
 for(const n of rows){
  const id='SD-'+n
  const r=model.rows.find(r=>r.t.id===id)
  const changes=removed.map((set,i)=>Boolean((mask&(1<<i))&&set.includes(n)))
  const roles=['Stage manager','Buyer','Producer']
  const expected=roles.filter((desk,i)=>changes[i])
  assert.deepEqual(r.lost,expected)
  const j=u.queue.children.find(v=>v.children[0].textContent.startsWith(id))
  j.click()
  assert(u.id.textContent.includes(id))
  assert.equal(u.evidence.children.length,3)
  for(let i=0;i<3;i++){
   const a=u.evidence.children[i].children
   assert.equal(a[0].textContent.includes('Hold → Clear'),changes[i])
   assert(a[2].children[1].textContent.includes(r.t.facts[i].source))
   assert(a[2].children[2].textContent.includes(r.t.facts[i].rule.split(' | ')[1]))
   if(n===113)assert(a[2].children[3].textContent.includes('493 ms'))
   checks++
  }
  lost+=expected.length
  if(expected.length){
   if(n===113&&(mask&6)!==6){hidden++;assert.match(u.note.textContent,/Hidden/)}
   else{freed++;assert.match(u.note.textContent,/False release/)}
  }else assert.match(u.note.textContent,/Unchanged/)
 }
 assert.equal(u.free.textContent,String(freed))
 assert.equal(u.silent.textContent,String(hidden))
 assert.equal(model.lost,lost)
 u.save.click()
 const text=await receipt.downloads.at(-1)[1].text()
 assert.equal(text,textLog(model))
 for(const n of rows)assert(text.includes('SD-'+n))
 if(mask){u.all.click();assert.equal(u.queue.children.length,freed+hidden)}
}
assert.equal(snap,JSON.stringify(data))
u.reset.click();assert.equal(u.id.textContent,'SD-113 / Finch')
assert.equal(u.free.textContent,'0');assert.equal(u.silent.textContent,'0')
receipt.cleanup()
for(const b of [-1,9,'2',null,false,1.5])assert.throws(()=>replay(records,b))
let rejected=0
for(const op of [
 d=>d.rows.pop(),d=>d.rows.push(d.rows[0]),d=>d.relay.runs[1].output.amount--,
 d=>d.measured.calls[6].ms++,d=>d.relay.runs[1].calls.shift(),d=>d.relay.runs[1].role='review',
 d=>d.relay.runs[2].output.policies[2]+=' ',d=>d.artifact.actions.pop(),d=>d.rows[3].recorded.pop(),
 ...data.rows.flatMap((_,i)=>[d=>d.rows[i].x.prior++,d=>d.rows[i].x.quotes++,d=>d.rows[i].trace[1].stop=!d.rows[i].trace[1].stop])
]){
 const copy=JSON.parse(snap);op(copy)
 const test=open(JSON.stringify(copy))
 assert.equal(test.u.guard.hidden,false,'Rejected sample '+rejected)
 assert(test.u.page.hidden)
 test.u.save.click()
 assert.equal(test.downloads.length,0)
 rejected++
}
console.log('PASS 13 records × 8 combinations =',checks,'desk checks. All statuses and review roles match at baseline, 8 exports match,',rejected,'damaged packets held.')
