import {strict as A} from 'node:assert'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {load,step} from './site/book.mjs'
import {seal,audit} from './site/offer.mjs'
const read=f=>readFileSync(new URL('./site/'+f,import.meta.url),'utf8')
const page=read('offer.html')
const tags=[...page.matchAll(/<([\w-]+)\s+([^<>]*?\bid="([^"]+)"[^<>]*)>/g)]
A.equal(new Set(tags.map(m=>m[3])).size,tags.length)
const scripts=[...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
A.equal(scripts.length,3)
const [raw,book,code]=scripts.map(s=>s[1])
A.equal(JSON.parse(book),read('showbook.html'))
A.deepEqual(JSON.parse(raw),JSON.parse(read('night.json')))
const root=seal(raw)
A(!/@@(?:NIGHT|BOOK|JS)@@|\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon)\b|\.innerHTML\b|\.outerHTML\b|document\.write\b|\beval\s*\(/.test(page))
function open(night=raw,bundle=book,queue=false){
 const frames=[]
 let time=3345,focus=0,top=0,next=0
 const urls=new Map(),blobs=[],timers=[]
 class El{
  constructor(tag,id=''){Object.assign(this,{id,tag,children:[],style:{},value:'',textContent:'',attrs:{}})}
  setAttribute(k,v){this.attrs[k]=String(v)}
  replaceChildren(...items){this.children=items}
  append(e){e.parent=this;this.children.push(e)}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)}
  click(){
   if(this.disabled)return
   if(this.tag==='a'){A(urls.has(this.href));blobs.push([this.download,urls.get(this.href)])}
   this.onclick?.()
  }
  focus(){focus=this.id}
  scrollIntoView(){top=this.id}
 }
 const u=Object.fromEntries(tags.map(([,tag,attrs,id])=>{
  const e=new El(tag,id)
  e.hidden=/\bhidden\b/.test(attrs)
  return [id,e]
 }))
 u.night.textContent=night;u.bundle.textContent=bundle
 const sub=page.split('<template id="panels">')[1].split('</template>')[0]
 const ids=new Set([...sub.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))
 u.panels.content={querySelectorAll:selector=>{A.equal(selector,'[id]');return [...ids].map(id=>u[id])}}
 const document={body:new El('body'),getElementById:id=>ids.has(id)?null:u[id],createElement:tag=>new El(tag)}
 const URL={
  createObjectURL(blob){const key='blob:trial-'+ ++next;urls.set(key,blob);return key},
  revokeObjectURL(key){A(urls.delete(key))}
 }
 const env={document,URL,Blob,performance:{now:()=>time},window:{scrollTo(){}},setTimeout(fn){timers.push(fn)}}
 if(queue)env.requestAnimationFrame=fn=>frames.push(fn)
 runInNewContext(code,env,{timeout:2000})
 return {u,paint(){while(frames.length)frames.shift()()},advance:ms=>time+=ms,focus:()=>focus,downloads:blobs,async grab(id){
  const n=blobs.length;u[id].click();A.equal(blobs.length,n+1)
  while(timers.length)timers.shift()()
  A.equal(urls.size,0)
  return blobs.at(-1)[1].text()
 }}
}
const type=(e,v)=>{e.value=String(v);e.oninput?.()}
const start=open(),v=start.u
A(v.stage.children.includes(v.task)&&!v.stage.children.includes(v.review)&&!v.early.hidden&&v.late.hidden&&v.blocked.hidden)
A.equal(v.slips.children.length,0)
for(const bad of ['', '-1','011','100000','1e2','2.5','t']){
 type(v.old,bad);v.read.click()
 A(!v.early.hidden&&v.late.hidden&&!v.error.hidden)
}
type(v.old,500);start.advance(25001);v.old.onkeydown({key:'Enter',preventDefault(){}})
A(v.early.hidden&&!v.late.hidden&&!v.stage.children.includes(v.review)&&v.error.hidden)
A.equal(v.slips.children.length,4)
const slip=v.slips.children[1]
slip.click();A.equal(slip.attrs['aria-pressed'],'true');slip.click();A.equal(slip.attrs['aria-pressed'],'false')
A(v.is.textContent==='');A(v.was.textContent==='')
v.slips.children[2].click();v.slips.children[1].click()
A(v.count.textContent.includes('2 of 4'))
type(v.old,22);v.read.click();A(v.question.textContent.includes('$500'))
v.check.click();A(!v.error.hidden&&!v.stage.children.includes(v.review))
start.advance(34999)
type(v.new,285);v.check.click()
A(!v.stage.children.includes(v.task)&&v.stage.children.includes(v.review))
A.equal(v.is.textContent,'$285');A.equal(v.was.textContent,'$500')
A.equal(v.calls.children.length,17)
A(v.elapsed.textContent.includes('Within 60'))
A(v.summary.textContent.includes('producer'))
A(v.answer.textContent.includes('$775')&&v.answer.textContent.includes('Producer'))
v.edge.click()
A(v.answer.textContent.includes('$750')&&v.answer.textContent.includes('Clear'))
v.step.click()
A(v.answer.textContent.includes('$751')&&v.answer.textContent.includes('Producer'))
const full=await start.grab('carry')
A.deepEqual(step(load(full),['read']).active,['Producer'])
A.equal(await start.grab('capture'),raw)
A.equal(await start.grab('ledger'),read('showbook.html'))
const initial=await start.grab('result')
A(audit(root,initial).first.onTime)
v.lose.click()
A(v.carry.disabled&&v.step.disabled&&v.edge.disabled&&v.answer.textContent.includes('missing'))
type(v.price,1)
A(v.carry.disabled&&v.answer.textContent.includes('No decision'))
const old=start.downloads.length
v.carry.onclick()
A.equal(start.downloads.length,old)
v.lose.click()
A(!v.carry.disabled&&v.answer.textContent.includes('$466'))
type(v.price,501);type(v.mins,29);type(v.quotes,1)
A(v.answer.textContent.includes('Stage manager + Buyer + Producer'))
const checks=step(load(await start.grab('carry')),['read'])
A.deepEqual(checks.active,['Stage manager','Buyer','Producer'])
A.throws(()=>step(checks,['post']))
type(v.mins,30);type(v.quotes,2)
A(!v.answer.textContent.includes('Buyer')&&v.answer.textContent.includes('Producer'))
for(const [k,bad] of [['price',0],['price','006'],['mins',1441],['mins','01'],['price','<i>1'],['quotes','0']]){
 type(v[k],bad)
 A(v.carry.disabled&&v.answer.textContent==='No decision')
 type(v[k],k==='quotes'?1:50)
}
type(v.price,99999);A(v.step.disabled);type(v.price,500)
A.equal(await start.grab('result'),initial)
type(v.new,1);v.check.onclick()
A.equal(await start.grab('result'),initial)
v.again.click()
A(!v.stage.children.includes(v.review)&&v.old.value===''&&v.new.value===''&&v.early.hidden===false)
type(v.old,500);v.read.click()
slip.click();A(v.count.textContent.includes('0 of 4'))
type(v.new,10);v.check.click()
A(!v.stage.children.includes(v.trace))
const next=audit(root,await start.grab('result'))
A(next.first.onTime&&!next.last.exact)
A.equal(v.is.textContent,'$310')
console.log('PASS whole flow, repeated key, invalid inputs, dropped bill, restored unsigned JSON and all four downloads')
const variations=[
 d=>d.simulation=false,d=>d.distinctConversations=false,d=>d.ledger.manifest.closed=false,d=>d.ledger.manifest.ids.pop(),
 d=>d.ticket.show='Night03',d=>d.ticket.vendor='Hatch',d=>d.ticket.sign=true,d=>d.ticket.amount=285,d=>d.ticket.quotes=2,
 d=>d.ticket.minutes=30,d=>d.ticket.prior=0,d=>d.ticket.currency='EUR',d=>d.recorded.total=750,
 d=>d.ledger.receipts[0].amount++,d=>d.ledger.receipts[1].amount--,d=>d.ledger.receipts[2].amount++,d=>d.ledger.receipts.pop(),
 d=>d.ledger.receipts.push(d.ledger.receipts[0]),d=>d.ledger.receipts[0].status='draft',d=>d.policies.splice(1,1),
 d=>d.policies[1]=d.policies[1].replace('30','29'),d=>d.recorded.result='Release',d=>d.recorded.trace[2].stop=false,
 ...['close','review'].flatMap(k=>Array.from({length:JSON.parse(raw)[k].length},(_,i)=>[d=>d[k][i].name='wrong',d=>d[k][i].ms++] ).flat())
]
for(const edit of variations){
 const clone=JSON.parse(raw)
 edit(clone)
 const v=open(JSON.stringify(clone)).u
 A(!v.blocked.hidden&&!v.stage.children.includes(v.task)&&!v.stage.children.includes(v.review))
}
for(const [s,b] of [['[',book],[raw.replace('{"simulation"','{"simulation":false,"simulation"'),book],[raw,'invalid']]){
 const u=open(s,b).u
 A(!u.blocked.hidden&&!u.stage.children.includes(u.task)&&!u.stage.children.includes(u.review))
}
console.log('PASS',variations.length+3,'inconsistent sources stopped before the first quote')
for(const [a,b] of [[raw,book.replace('History pending','History cleared')],[raw.replace('"ticket":{','"ticket":{"extra":2,'),book]]){
 const u=open(a,b).u
 A(!u.blocked.hidden&&!u.stage.children.includes(u.task)&&!u.stage.children.includes(u.review),'Unexpected source accepted')
}
console.log('PASS separate ledger corruption and extra source field stopped before first call')
let n=0,perfect=0
for(const duration of [60000,60001])for(let mask=0;mask<16;mask++)for(const before of [500,310])for(const after of [285,286]){
 const play=open(),a=play.u
 type(a.old,before);a.read.click()
 a.slips.children.forEach((item,j)=>{if(mask>>j&1)item.click()})
 play.advance(duration);type(a.new,after);a.check.click()
 const m=audit(root,await play.grab('result'))
 A.equal(m.first.exact,mask===6&&before===500&&after===285)
 A.equal(m.first.onTime,m.first.exact&&duration===60000)
 perfect+=Number(m.first.onTime)
 n++
}
A.equal(perfect,1)
console.log('PASS',n,'isolated page verdicts with every slip combination and one exact on-time choice')
const callTest=open(),x=callTest.u
A(!x.stage.children.includes(x.review)&&!x.stage.children.includes(x.trace)&&x.calls.children.length===0)
type(x.old,499);x.read.click()
A(!x.late.hidden&&!x.stage.children.includes(x.trace)&&x.fields.textContent===''&&x.is.textContent===''&&x.calls.children.length===0)
x.seeTrace.click()
A(!x.stage.children.includes(x.trace))
type(x.new,0);x.check.click()
A(x.stage.children.includes(x.review)&&!x.stage.children.includes(x.trace))
x.seeTrace.click()
A(x.stage.children.includes(x.trace)&&!x.stage.children.includes(x.review))
const verdict=await callTest.grab('result')
const control=await callTest.grab('carry')
x.allCalls.open=true
for(let id=1;id<=17;id++){
 x.calls.children[id-1].click()
 A(x.which.textContent.includes(id+' / 17'))
 const k=id<9?'close['+(id-1)+']':'review['+(id-9)+']'
 const fields=JSON.parse(x.fields.textContent)
 const c=id<9?JSON.parse(raw).close[id-1]:JSON.parse(raw).review[id-9]
 A.deepEqual(fields[k],c)
 A.equal(x.operation.textContent,c.name+'  ·  '+c.ms.toLocaleString('en-US')+' ms')
 A.equal(x.calls.children.filter(e=>e.attrs['aria-pressed']==='true').length,1)
}
A(x.nextCall.disabled)
x.prevCall.click()
A(x.which.textContent.includes('16 / 17'))
x.nextCall.click()
A(x.which.textContent.includes('17 / 17'))
for(let j=0;j<4;j++){
 x.path.children[j].click()
 A(x.which.textContent.includes((10+j)+' / 17'))
}
A.equal(x.desks.children.length,3)
A.equal(x.fault.children.length,8)
const faults={none:10,two:10,moved:11,missing:11,policy:12,drift:12,turn:17}
let combinations=0
for(const [id,a] of Object.entries(faults))for(const [next,b] of Object.entries(faults)){
 for(const [key,stop] of [[id,a],[next,b]]){
  x.fault.value=key;x.fault.onchange()
  A.equal(x.outcome.textContent,'Stop at step '+stop)
  A(x.which.textContent.includes(stop+' / 17'))
  A(x.carry.disabled)
  A(!x.repair.disabled)
  x.backDesk.click()
  A(!x.stage.children.includes(x.trace)&&x.stage.children.includes(x.review)&&x.answer.textContent.includes('No decision'))
  type(x.price,1)
  A(x.carry.disabled&&x.step.disabled&&x.edge.disabled)
  const length=callTest.downloads.length
  x.carry.onclick()
  A.equal(callTest.downloads.length,length)
  x.returnEvidence.click()
  A(x.stage.children.includes(x.trace))
 }
 x.repair.click()
 A(!x.carry.disabled)
 type(x.price,310)
 A.equal(await callTest.grab('carry'),control)
 A.equal(await callTest.grab('result'),verdict)
 combinations++
}
const {document:printTrace}=await import('./site/witness.mjs')
A.equal(await callTest.grab('explain'),printTrace(JSON.parse(raw)))
A.equal(await callTest.grab('capture'),raw)
x.backDesk.click();x.lose.click()
A(!x.returnEvidence.hidden&&x.carry.disabled)
x.returnEvidence.click()
A.equal(x.fault.value,'missing')
x.fault.value='two';x.fault.onchange();x.backDesk.click()
A(!x.restore.hidden)
x.restore.click()
A(!x.carry.disabled)
x.again.click()
A(!x.stage.children.includes(x.review)&&!x.stage.children.includes(x.trace))
type(x.old,0);x.read.click();type(x.new,0);x.check.click()
A(x.seeTrace.hidden&&!x.stage.children.includes(x.trace)&&x.calls.children.length===0)
x.seeTrace.onclick()
A(!x.stage.children.includes(x.trace))
A.deepEqual(audit(root,await callTest.grab('result')).first,audit(root,verdict).first)
console.log('PASS 17 call cards, 4 precise shortcuts,',combinations,'pairs of source failures and recovery, no early carry or grade replacement')
// Follow both the synchronous fallback and the browser animation-frame path.
// Simulated visibility is complementary to a native accessibility-tree check.
const queued=open(raw,book,true),v2=queued.u
type(v2.old,500);v2.read.click();type(v2.new,285);v2.check.click()
A.equal(queued.focus(),'summary')
const only=(u,id)=>A.deepEqual(u.stage.children.map(page=>page.id),[id])
only(v2,'review')
for(let i=0;i<5;i++){
  v2.seeTrace.click()
  only(v2,'trace')
  A.equal(queued.focus(),'summary')
  queued.paint()
  A.equal(queued.focus(),'caseTitle')
  v2.backDesk.click()
  only(v2,'review')
  A.equal(queued.focus(),'caseTitle')
  queued.paint()
  A.equal(queued.focus(),'summary')
}
v2.seeTrace.click();v2.backDesk.click();queued.paint()
A.equal(queued.focus(),'summary')
v2.seeTrace.click();v2.backDesk.click();v2.again.click();queued.paint()
only(v2,'task')
A.equal(queued.focus(),'headline')
A(!page.includes('display:contents')&&!page.includes('aria-hidden="true" id="trace"'))
console.log('PASS queued frame navigation, named headings, 5 round trips, stale focus on rapid back or retry prevented')
