import A from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {unpack,pack,opening,audit} from './site/dispatch.mjs'
import {load,step} from './site/book.mjs'
const read=f=>readFileSync(new URL('./site/'+f,import.meta.url),'utf8')
const page=read('dispatch.html')
const parts=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1])
A.equal(parts.length,2)
const [raw,code]=parts
A.deepEqual(JSON.parse(raw),JSON.parse(read('night.json')))
A(!/@@(?:JS|NIGHT)@@|\b(?:fetch|XMLHttpRequest|sessionStorage|localStorage|sendBeacon)\b|\.innerHTML|\.outerHTML|document\.write\b/.test(page))
function setup(payload=raw){
 let id=0,focus
 const blobs=[],urls=new Map(),queue=[],timers=[]
 class E {
  constructor(tag,key=''){
   Object.assign(this,{tag,id:key,children:[],attrs:{},style:{},textContent:'',value:'',disabled:false,hidden:false})
  }
  append(k){k.parent=this;this.children.push(k)}
  replaceChildren(...kids){this.children.forEach(c=>c.parent=null);this.children=[];kids.forEach(c=>this.append(c))}
  setAttribute(k,v){this.attrs[k]=String(v)}
  contains(obj){return this===obj||this.children.some(k=>k.contains(obj))}
  click(){if(this.disabled)return;if(this.tag==='a')blobs.push([this.download,urls.get(this.href)]);this.onclick?.({target:this})}
  focus(){if(body.contains(this))focus=this.id}
  remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
  members(){return [this,...this.children.flatMap(c=>c.members())]}
 }
 const body=new E('body')
 for(const k of ['stage','halt','night','sketch'])body.append(new E('div',k))
 const q=k=>body.members().find(e=>e.id===k)
 q('night').textContent=payload
 q('sketch').content={cloneNode:()=>new E('svg')}
 const env={document:{getElementById:q,createElement:t=>new E(t),body},
  window:{scrollTo(){}},Blob,URL:{createObjectURL(b){urls.set(++id,b);return id},revokeObjectURL(u){A(urls.delete(u))}},
  requestAnimationFrame:cb=>queue.push(cb),setTimeout:fn=>timers.push(fn)}
 runInNewContext(code,env,{timeout:3500})
 const dump=()=>q('stage').members().map(e=>e.textContent).join(' ')
 function flush(){
  while(queue.length)queue.shift()()
  while(timers.length)timers.shift()()
  A.equal(urls.size,0)
  const ids=body.members().map(e=>e.id).filter(Boolean)
  A.equal(new Set(ids).size,ids.length)
  return focus
 }
 function hit(k){
  const e=q(k)
  A(e,'Missing '+k+' in '+dump());A(!e.disabled)
  e.click();flush()
 }
 async function saved(k){
  const n=blobs.length
  hit(k);A.equal(blobs.length,n+1);return blobs.at(-1)[1].text()
 }
 async function upload(file){
  const e=q('incoming')
  e.files=[file];e.onchange();await new Promise(resolve=>setImmediate(resolve));flush()
 }
 return {q,hit,saved,upload,dump,flush,blobs}
}
const {q,hit,saved,dump,flush,blobs}=setup()
A.equal(flush(),'headline')
A(!/R17|R20|R19|R18|465|775|\$90|Earlier bill|Hatch’s local/.test(dump()))
A(!q('save1')&&!q('fields')&&!q('trial'))
const stale=q('pick0')
hit('pick0');stale.click()
A(q('bills')&&!q('compose')&&!q('incoming')&&!q('routes'))
A.match(dump(),/R17 \$225.*R18 \$240.*R20 \$90/)
hit('pick1')
A.match(dump(),/At handoff.*A.*B.*right call/)
A(q('save1')&&!q('save0')&&!q('save2'))
const s=await saved('trial')
A.equal(audit(JSON.parse(raw),s).second,'B')
A.match(q('fields').textContent,/review\[1\]/)
for(let i=1;i<=17;i++){
 q('call').value=String(i);q('call').onchange()
 A(q('fields').textContent.includes((i<9?'close['+(i-1):'review['+(i-9))+']'))
}
const old=q('save1')
hit('edge');A.equal(q('delay').value,'5')
const data=load(await saved('save1'))
A(!data.posted&&!data.restored&&!data.x.sign)
A.equal(data.x.minutes,30)
A.equal(step(data,['read']).active.length,0)
hit('one')
A.equal(q('delay').value,'6')
A(!q('save0')&&!q('save1')&&!q('save2'))
A.match(q('current').textContent,/No van/)
A.equal(q('headline').textContent,'Hold every van.')
const count=blobs.length
old.click();A.equal(blobs.length,count)
A.equal(await saved('trial'),s)
hit('reset')
const gone=q('save1'),pastTrial=q('trial'),slider=q('delay')
hit('cut')
A.equal(flush(),'pause')
A.equal(q('headline').textContent,'Hold every van.')
A(!q('trial')&&!q('save1')&&!q('one')&&!q('delay')&&!q('compose')&&!q('incoming'))
pastTrial.click();A.equal(blobs.length,count+1)
gone.click();slider.oninput()
A(!q('save1'))
hit('restore')
A.equal(flush(),'delay')
A.equal(q('headline').textContent,'Send B · Hatch express.')
gone.click();A.equal(blobs.length,count+1)
A(q('save1'))
hit('edge');hit('compose');hit('cancel');A.equal(q('delay').value,'5')
hit('cut');hit('restore');A.equal(q('delay').value,'5')
hit('compose')
q('f0').value='0';hit('pass')
A(q('bad').textContent)
q('f0').value='285';q('f7').value='306'
const job=await saved('exportJob')
A.deepEqual(unpack(job),[285,70,355,35,260,24,0,306])
A(!/picks|first|best|before|after/i.test(job))
hit('pass');A(!/X2|306|465|R17|R20/.test(dump()))
hit('pick1');A.match(dump(),/X2 \$306/)
hit('pick0');A(q('save0')&&!q('save1'))
const case2=await saved('trial')
A(audit(JSON.parse(raw),case2).after)
const alt=setup()
await alt.upload(new Blob([job]))
A.match(alt.dump(),/Imported handoff/)
A(!/R20|306|465/.test(alt.dump())&&!alt.q('compose'))
alt.hit('pick1');alt.hit('pick0')
A.equal(await alt.saved('trial'),case2)
for(const bad of ['',s,job.replace('306','305'),job.replace('HATCH','VALE'),'{}',' '.repeat(2048)]){
 await alt.upload(new Blob([bad]))
 A(!alt.q('pick0')&&!alt.q('trial')&&!alt.q('save0'))
 A.match(alt.dump(),/did not open/)
}
const pending=setup()
let complete
const file={size:600,text:()=>new Promise(r=>complete=r)}
await pending.upload(file)
A(!pending.q('pick0')&&!pending.q('compose')&&!pending.q('trial'))
complete(job);await new Promise(r=>setImmediate(r))
A(pending.q('pick0'))
for(let a=0;a<4;a++)for(let b=0;b<4;b++){
 const x=setup()
 x.q('pick'+a).click();x.q('pick'+b).click()
 A.equal(x.flush(),'headline')
 const result=audit(JSON.parse(raw),await x.saved('trial'))
 A.equal(result.before,a===1);A.equal(result.after,b===1)
}
for(const broken of ['oops',raw.replace('"amount":90','"amount":91'),raw.replace('R18','R00'),raw.replace('320','319')]){
 const x=setup(broken)
 A(!x.q('pick1')&&!x.q('halt').hidden&&!x.q('compose'))
}
console.log('PASS offline UI, 16 answers, 17 call inputs, +5/+6 window, disconnected nodes, imports, delay and blocked orders, two desks and trial replay.')

// Identical opening desks, including input values and accessibility labels.
// Each closing job changes a single bill by one dollar. Replay the final trial via the actual CLI.
const {execFileSync}=await import('node:child_process')
const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs')
const {tmpdir}=await import('node:os')
const {join}=await import('node:path')
const {fileURLToPath}=await import('node:url')
const tmp=mkdtempSync(join(tmpdir(),'door-'))
let baseline
try{
 for(const [token,expected,goal] of [['silk',0,'A'],['rope',1,'B'],['brass',3,'Hold']]){
  const r=setup()
  await r.upload(new Blob([read('job-'+token+'.json')]))
  const opening=r.q('stage').members().map(x=>[x.tag,x.id,x.textContent,x.value,x.attrs])
  if(!baseline)baseline=opening
  A.deepEqual(opening,baseline)
  r.hit('pick0');r.hit('pick'+expected)
  const path=join(tmp,token+'.json')
  const trial=await r.saved('trial')
  writeFileSync(path,trial)
  const cli=fileURLToPath(new URL('./read-dispatch.mjs',import.meta.url))
  const result=JSON.parse(execFileSync(process.execPath,[cli,path],{encoding:'utf8'}))
  A.deepEqual(result.best,[goal])
  A.deepEqual(result.noHistory,['A'])
  A(result.after)
  for(let i=0;i<3;i++)A.equal(!!r.q('save'+i),result.reasons[i].blocks.length===0)
  const total=result.reasons.map(v=>v.total)
  console.log('PASS job-'+token+' · '+total[0]+' / '+total[1]+' · '+goal)
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
console.log('PASS identical first screens in three fresh desks, three outcomes and replay of all three trial files via CLI.')
