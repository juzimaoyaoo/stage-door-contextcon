import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL('./site/'+file,import.meta.url),'utf8')
const html=read('showbook.html')
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length,2)
const [source,code]=scripts.map(m=>m[1])
const evidence=JSON.parse(source)
assert.deepEqual(evidence,JSON.parse(read('night.json')))
const tags=[...html.matchAll(/<([\w-]+)\s+([^<>]*?\bid="([^"]+)"[^<>]*)>/g)]
assert.equal(new Set(tags.map(m=>m[3])).size,tags.length)
assert(!/@@(?:RAW|SCRIPT)@@|\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon)\b/.test(html))
function open(raw=source){
 let time=2177,token=0,focus,scroll
 const intervals=new Map(),urls=new Map(),downloads=[],timeouts=[]
 class El{
  constructor(tag,id=''){Object.assign(this,{tag,id,children:[],attrs:{},value:'',checked:false,hidden:false,textContent:''})}
  replaceChildren(){this.children.length=0}
  append(c){c.parent=this;this.children.push(c)}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
  setAttribute(key,value){this.attrs[key]=String(value)}
  focus(){focus=this.id}
  scrollIntoView(){scroll=this.id}
  click(){
   if(this.disabled)return; if(this.tag==='a'){assert(urls.has(this.href));downloads.push([this.download,urls.get(this.href)])}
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
import {load,encode,step,explain,create,order} from './site/book.mjs'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
assert(!/\.innerHTML\b|\.outerHTML\b|document\.write\b|\beval\s*\(/.test(code))
function ready(){
 const l=open(),u=l.u
 assert(!u.form.hidden&&u.desk.hidden&&!u.alert.textContent&&!u.choose.disabled)
 assert(u.cite.textContent.includes('465'))
 return l
}
const write=(e,v)=>{e.value=v;e.oninput?.()}
const issue=(u,values)=>['ticket','show','vendor','amount','minutes','quotes'].forEach((id,i)=>write(u[id],values[i]))
const names=n=>n.children.map(v=>v.textContent)
const click=(u,position)=>u.checks.children[position].children[3].click()
async function save(l,button='save'){
 const {u,downloads}=l
 const n=downloads.length
 u[button].click();assert.equal(downloads.length,n+1)
 const [name,blob]=downloads.at(-1)
 assert(name.startsWith('Rehearsal-')&&name.endsWith(button==='save'?'.json':'.txt'))
 const raw=await blob.text()
 l.cleanup();return raw
}
async function restore(l,raw){
 const f=new Blob([raw])
 l.u.upload.files=[f]
 await l.u.upload.onchange()
}
const old=ready();const a=old.u
a.sample.click()
assert.equal(a.rows.children.length,4)
assert.equal(a.ticket.value,'LIGHT-01')
a.seal.click()
assert(!a.form.hidden&&a.formWarning.textContent.includes('opening ledger'))
a.checked.checked=true;a.seal.click()
assert(!a.desk.hidden&&a.form.hidden&&!a.loss.hidden&&a.analysis.hidden)
assert.equal(a.trail.children.length,1)
assert.equal(a.checks.children.length,0)
const request=await save(old)
const next=ready(),u=next.u
await restore(next,request)
assert(!u.loss.hidden&&u.analysis.hidden)
u.recover.click()
assert(!u.analysis.hidden&&u.loss.hidden)
assert.equal(u.fake.textContent,'$396')
assert.equal(u.true.textContent,'$861')
assert(u.state.textContent.includes('Producer')&&u.impact.textContent.includes('too soon'))
assert.equal(u.list.children.length,4)
assert.deepEqual(names(u.list.children[0]),['R17 · NIGHT04 / VALE','$225','Counted once'])
assert.equal(names(u.list.children[2])[2],'Excluded · different show')
assert.equal(names(u.list.children[3])[2],'Excluded · another vendor')
assert.equal(u.bookActions.children.length,0)
const pending=await save(next)
click(u,2)
assert.equal(u.state.textContent,'Clear in rehearsal')
const retired=u.bookActions.children[0]
const prior=await save(next)
write(u.price,'397');u.change.click()
assert(u.state.textContent.includes('Producer')&&u.request.textContent.includes('Unsigned'))
assert.equal(u.true.textContent,'$862')
retired.click();assert.equal(u.bookActions.children.length,0)
const price=await save(next)
await restore(next,prior)
assert(u.alert.textContent.includes('Older handoff')&&u.state.textContent.includes('Producer'))
assert.equal(await save(next),price)
// An export must not restore its own old approval after the revision arrived.
const follower=ready()
await restore(follower,prior)
assert.equal(follower.u.bookActions.children.length,1)
const stale=follower.u.bookActions.children[0]
await restore(follower,price)
stale.click()
assert.equal(await save(follower),price)
click(u,2);u.bookActions.children[0].click()
assert.equal(u.state.textContent,'Posted in rehearsal')
const posted=await save(next)
await restore(next,posted)
assert(u.message.textContent.includes('No steps were repeated'))
assert.equal(await save(next),posted)
u.next.click();assert(!u.form.hidden&&u.desk.hidden&&u.choose.disabled)
assert.equal(u.previous.children.length,5)
issue(u,['BAG2','night04','vale','1','35','1'])
u.checked.checked=true;u.seal.click();u.recover.click()
assert.equal(u.true.textContent,'$863')
assert.equal(u.list.children.length,5);assert(u.state.textContent.includes('Producer'))
const latest=await save(next)
assert.equal(load(latest).x.prior,862)
assert.equal(load(latest).state.ledger.length,5)
const txt=await save(next,'audit')
assert.equal(txt,explain(load(latest)))
assert(!txt.includes('undefined'))
const dir=mkdtempSync(join(tmpdir(),'stage-12-'))
try{
 const name=join(dir,'handoff.json')
 writeFileSync(name,latest)
 assert.equal(execFileSync(process.execPath,['book-report.mjs',name],{encoding:'utf8'}),txt)
 const edited=latest.replace('$863','$862');assert.notEqual(edited,latest);writeFileSync(name,edited)
 const fail=spawnSync(process.execPath,['book-report.mjs',name],{encoding:'utf8'})
 assert.equal(fail.status,1);assert.equal(fail.stdout,'')
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('PASS fresh desk, matching prior $465, unsigned $861, stale approval retired, updated $862, next order $863. CLI matches the text export and holds edited evidence.')
const custom=ready(),v=custom.u
issue(v,['P1','S01','shop','501','15','1'])
v.add.click();v.add.click()
assert.equal(v.rows.children.length,2)
const fill=(k,arr)=>arr.forEach((v0,i)=>write(v.rows.children[k].children[i].children[0],v0))
fill(0,['A1','S01','shop','249']);fill(1,['A1','S01','shop','1'])
v.checked.checked=true;v.seal.click()
assert(v.formWarning.textContent.includes('ID'))
v.rows.children[1].children[4].click()
assert.equal(v.rows.children.length,1);assert(!v.checked.checked)
v.add.click();fill(1,['A2','s01','shop','1'])
v.checked.checked=true;v.seal.click();v.recover.click()
assert.equal(v.true.textContent,'$751')
assert(v.impact.textContent.includes('left out'))
assert.equal(v.state.textContent,'Hold for Stage manager + Buyer + Producer')
click(v,1);click(v,0);click(v,2)
write(v.price,'501');v.change.click();assert(v.badPrice.textContent)
write(v.price,'502');v.change.click()
assert.equal(v.state.textContent,'Hold for Buyer + Producer')
write(v.price,'500');v.change.click()
assert.equal(v.state.textContent,'Clear in rehearsal')
assert.equal(v.true.textContent,'$750')
v.bookActions.children[0].click();v.next.click()
issue(v,['P2','S02','shop','20','30','1'])
v.checked.checked=true;v.seal.click();v.recover.click()
assert.equal(v.true.textContent,'$20')
assert(v.scope.textContent.includes('0 of 3'))
assert(v.impact.textContent.includes('same desks'))
const clone=ready(),c=clone.u
issue(c,['P3','CAST','truck','500','30','1'])
write(c.bulk,'A\tcast\ttruck\t150\nB\tCAST\ttruck\t100')
c.apply.click();assert.equal(c.rows.children.length,2)
write(c.bulk,'1<XX>,CAST,truck,100');c.apply.click();assert(c.alert.textContent)
assert.equal(c.rows.children.length,2)
c.checked.checked=true;c.seal.click();c.recover.click();assert.equal(c.true.textContent,'$750')
const blank=ready()
issue(blank.u,['SNOW','s','v','751','10','1'])
blank.u.checked.checked=true;blank.u.seal.click();blank.u.recover.click()
assert.equal(blank.u.true.textContent,'$751')
assert.equal(blank.u.list.children.length,1)
assert.equal(blank.u.state.textContent,'Hold for Stage manager + Buyer + Producer')
console.log('PASS new cases authored from blank fields, manually appended, replaced and removed receipts, duplicate IDs, pasted worksheet, exact price and delivery boundaries, other show and empty ledger.')
const racing=ready(),r=racing.u
await restore(racing,prior)
let accept
const inFlight=new Promise(resolve=>accept=resolve)
const oldPost=r.bookActions.children[0]
r.upload.files=[{size:price.length,text:()=>inFlight}]
const inflight=r.upload.onchange()
assert(r.desk.hidden&&r.form.hidden&&r.choose.disabled)
oldPost.click();r.save.click();assert(!racing.downloads.length)
await restore(racing,prior)
assert(r.desk.hidden)
accept(price);await inflight
assert.equal(await save(racing),price)
const competing=encode(step(load(pending),['revise',398]))
await restore(racing,competing)
assert(r.alert.textContent.includes('locked')&&r.desk.hidden&&r.form.hidden)
await restore(racing,price)
oldPost.click();r.save.click();assert(r.desk.hidden);assert.equal(racing.downloads.length,1)
const late=ready()
await restore(late,prior)
await restore(late,encode(create([],order(['B2','show','V','100','30','1']))))
assert(late.u.alert.textContent.includes('Different opening ledger'))
assert.equal(await save(late),prior)
const corrupt=ready()
for(const file of ['{bad}',price.replace('397','396'),'X'.repeat(131073),posted.slice(0,200)]){
 await restore(corrupt,file);assert(corrupt.u.desk.hidden&&corrupt.u.alert.textContent);assert(!corrupt.u.form.hidden)
}
for(const mutate of [p=>p.close[1].ms++,p=>p.review.pop(),p=>p.ledger.receipts.pop(),p=>p.ticket.amount++,p=>p.policies.pop(),p=>p.recorded.total++]){
 const fresh=JSON.parse(source);mutate(fresh)
 const broken=open(JSON.stringify(fresh)).u
 assert(broken.form.hidden&&broken.desk.hidden&&broken.choose.disabled)
}
console.log('PASS pending reads suspend actions, older or unrelated books cannot replace a decision, fork locks the desk, broken input and invalid Meko fixture tests.')

const interrupted=ready()
await restore(interrupted,prior)
const oldButton=interrupted.u.bookActions.children[0]
await restore(interrupted,price.slice(0,200))
assert(interrupted.u.desk.hidden&&interrupted.u.alert.textContent.includes('paused'))
oldButton.click();interrupted.u.save.click()
assert.equal(interrupted.downloads.length,0)
await restore(interrupted,pending)
assert(interrupted.u.desk.hidden)
await restore(interrupted,price)
assert.equal(await save(interrupted),price)
const clash=ready()
await restore(clash,prior)
await restore(clash,encode(create([],order(['LIGHT-01','NIGHT04','VALE','396','35','1']))))
assert(clash.u.desk.hidden&&clash.u.choose.disabled&&clash.u.alert.textContent.includes('locked'))
console.log('PASS failed import blocks posting until intact continuation. A duplicate order ID in an incompatible opening ledger quarantines the active desk.')
