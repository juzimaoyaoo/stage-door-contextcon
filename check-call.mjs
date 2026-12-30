// Run the distributed page's inline code without browser access or an SDK.
// The independent answer key comes from the three slips, not the UI scorer.
// A minimal DOM checks behavior, not CSS layout or file picker support.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL('./site/'+file,import.meta.url),'utf8')
const html=read('call.html')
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
 elements.raw.textContent=raw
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
const phases=['intro','board','end']
const phase=(u,expected)=>assert.deepEqual(phases.filter(k=>!u[k].hidden),expected?[expected]:[])
const isOn=(buttons,mask)=>buttons.forEach((b,i)=>assert.equal(b.attrs['aria-pressed'],String(Boolean(mask&(1<<i)))))
const select=(buttons,mask)=>buttons.forEach((b,i)=>{if(mask&(1<<i))b.click()})
const fmt=n=>'$'+n.toLocaleString('en-US')
const bills=['Earlier spend $250','Shift A · v1 $500','Shift B · v2 $501']
const roles=['Stage manager','Buyer','Producer','Release']
const names=(items,mask)=>items.filter((_,i)=>mask&(1<<i)).join(', ')
const sum=mask=>[250,500,501].reduce((s,x,i)=>s+((mask&(1<<i))?x:0),0)
const d=open(),u=d.u,S=u.slips.children,A=u.choices.children
assert(u.warning.hidden);phase(u,'intro')
assert.equal(S.length,3);assert.equal(A.length,4)
assert.equal(d.intervals.size,0)
d.advance(66000)
u.save.click();u.submit.click()
assert.equal(d.downloads.length,0);phase(u,'intro')
u.start.click();phase(u,'board')
assert.equal(d.focus(),'case');assert.equal(u.clock.textContent,'0:00')
u.submit.click();assert.match(u.notice.textContent,/slip/i)
S[2].click();assert.equal(u.notice.textContent,'')
u.submit.click();assert.match(u.notice.textContent,/action/i)
S[2].click();A[3].click()
u.submit.click();assert.match(u.notice.textContent,/slip/i)
A[0].click();isOn(A,1)
A[1].click();A[2].click();isOn(A,7)
A[3].click();isOn(A,8)
A[3].click();isOn(A,0)
for(const b of [...S,...A]){b.click();b.click()}
isOn(S,0);isOn(A,0)
let attempts=0,correct=0
async function run(s,a,ms){
 if(attempts)u.again.click()
 phase(u,'board');assert.equal(d.focus(),'case')
 isOn(S,0);isOn(A,0)
 assert.equal(u.total.textContent,'$0')
 assert.equal(u.notice.textContent,'')
 assert.equal(u.clock.textContent,'0:00')
 u.save.click()
 assert.equal(d.downloads.length,attempts)
 select(S,s);select(A,a)
 isOn(S,s);isOn(A,a)
 assert.equal(u.total.textContent,fmt(sum(s)))
 d.advance(ms)
 const elapsed=Math.floor(ms/1000)
 assert.equal(u.clock.textContent,Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0')+(ms>120000?' · over':''))
 u.start.click();u.again.click()
 assert.equal(d.intervals.size,1)
 isOn(S,s);isOn(A,a)
 u.submit.click();phase(u,'end')
 assert.equal(d.intervals.size,0);assert.equal(d.focus(),'verdict')
 assert.equal(d.scroll(),'head')
 const expected=s===5&&a===6
 if(expected)correct++
 attempts++
 const status='Attempt '+attempts+' · '+(Math.ceil(ms/100)/10).toFixed(1)+' s · '+(ms<=120000?'within':'over')+' two minutes'
 assert.equal(u.status.textContent,status)
 assert.equal(u.verdict.textContent==='Your call matches the trace.',expected)
 if(!expected)assert.equal(u.verdict.textContent,s===5?'Your total matches. Review the actions.':a===6?'Your actions match. Recheck the total.':'Check both the total and the actions.')
 assert.equal(u.before.textContent,'$750 → $751')
 assert.equal(u.after.textContent,'Buyer + Producer')
 assert(u.diagnosis.textContent.includes('Your total was '+fmt(sum(s))+'.'))
 for(const [bit,text,shouldUse] of [[1,'Keep the earlier spend.',true],[2,'Remove the old quote.',false],[4,'Add the replacement.',true]]){
  assert.equal(u.diagnosis.textContent.includes(text),Boolean(s&bit)!==shouldUse)
 }
 assert.equal(u.diagnosis.textContent.includes('right records'),s===5)
 assert(u.miss.textContent.includes('Your choice — '+names(roles,a)+'.'))
 for(const [label,mask] of [['Missing',6&~a],['Remove',a&~6]]){
  assert.equal(u.miss.textContent.includes(label+' —'),!!mask)
  if(mask)assert(u.miss.textContent.includes(label+' — '+names(roles,mask)+'.'))
 }
 assert.equal(u.miss.textContent.includes('All actions match.'),a===6)
 assert.match(u.proof.textContent,/8 reads.*12\.967 s/)
 const snapshot=u.verdict.textContent
 d.advance(26000);S[0].click();A[3].click();u.submit.click()
 isOn(S,s);isOn(A,a);assert.equal(u.status.textContent,status);assert.equal(u.verdict.textContent,snapshot)
 u.save.click();assert.equal(d.downloads.length,attempts)
 const [file,blob]=d.downloads.at(-1)
 assert.equal(file,'SD-113-my-review.txt')
 assert.match(blob.type,/^text\/plain/)
 const txt=await blob.text()
 assert(txt.startsWith('STAGE DOOR / SD-113 / LOCAL REHEARSAL\n'+status+'\nSelected slips — '+names(bills,s)+'\n'))
 assert.equal((txt.match(/Attempt /g)||[]).length,1)
 for(const k of ['verdict','recap','bill','diagnosis','action','miss','proof'])assert(txt.split('\n').includes(u[k].textContent))
 for(const k of ['Stage manager | 45 min before curtain','Buyer | $501 with 1 quote','Producer | $250 + $501 = $751 · unsigned'])assert(txt.includes(k))
 assert.match(txt,/Synthetic order\./)
 assert(!/blob:local|undefined|NaN/.test(txt))
 d.cleanup()
}
// Seven nonempty subsets of slips. Seven subsets of review actions plus
// the mutually exclusive release button. Only one combination matches.
for(let s=1;s<8;s++)for(let a=1;a<=8;a++)await run(s,a,1900+s*100+a)
assert.equal(attempts,56);assert.equal(correct,1)
for(const ms of [0,59999,60000,119999,120000,120001])await run(5,6,ms)
assert.equal(correct,7)
const bad=[
 x=>x.relay.runs[0].output.amount=499,
 x=>x.relay.runs[0].calls.push({name:'conversation_get',ms:8}),
 ...evidence.relay.runs.flatMap((r,i)=>r.calls.map((_,j)=>x=>x.relay.runs[i].calls[j].ms++)),
 x=>x.relay.runs[1].role='review',
 x=>x.relay.runs[2].output.input.pop(),
 x=>x.relay.runs[2].output.decisions[1].blocks=[],
 x=>x.relay.runs[2].output.policies[0]='unknown',
 x=>x.measured.calls[0].ms++,
 x=>x.measured.calls.reverse(),
 x=>x.measured.matchedTitles--,
 x=>x.measured.decisions[1].total=749,
 x=>delete x.relay,x=>delete x.measured
]
const invalid=['{bad JSON','null',...bad.map(change=>{const x=structuredClone(evidence);change(x);return JSON.stringify(x)})]
for(const raw of invalid){
 const b=open(raw)
 phase(b.u,null);assert(!b.u.warning.hidden);assert.match(b.u.warning.textContent,/^Hold\./)
 b.u.start.click();b.u.again.click();b.u.submit.click();b.u.save.click()
 phase(b.u,null);assert.equal(b.intervals.size,0);assert.equal(b.downloads.length,0)
}
console.log('PASS independent cold read · 56 legal answers, one exact match, 6 clocks including 120000/120001 ms, 62 exports, retry and release toggles, '+invalid.length+' invalid sources held.')

// The two archived examples alone cannot disprove a single-limit rule.
// Use the live handlers to try every path of up to five edits, including reset.
const edits=['amount0','amount1','sum0','sum1','restore']
const desk=open(), panel=desk.u
panel.start.click();select(panel.slips.children,5);select(panel.choices.children,6)
desk.advance(34899);panel.submit.click();panel.save.click()
const immutable=await desk.downloads[0][1].text(),win=panel.verdict.textContent
let paths=0,seen=new Set()
function verifyLens(i,j){
 const result=(i?'B':'-')+(j?'P':'-')
 assert.equal(panel.math.textContent,'$'+(250+j-i)+' earlier + $'+(500+i)+' = $'+(750+j))
 assert.equal(panel.origin.textContent,i!==j?'What if · local example':i?'Replacement · on file':'Original · superseded')
 assert.equal(panel.ruleA.textContent,i?'Buyer · Get another bid.':'Buyer · One quote is enough.')
 assert.equal(panel.ruleB.textContent,j?'Producer · Sign the total.':'Producer · No signature needed.')
 for(let k=0;k<=1;k++){
  assert.equal(panel['amount'+k].attrs['aria-pressed'],String(i===k))
  assert.equal(panel['sum'+k].attrs['aria-pressed'],String(j===k))
 }
 assert.equal(panel.verdict.textContent,win)
 assert.equal(desk.intervals.size,0)
 seen.add(result)
}
for(let key=0;key<5**5;key++){
 let i=1,j=1,variant=key
 panel.restore.click()
 for(let n=0;n<5;n++){
  let pos=variant%5
  variant=Math.floor(variant/5)
  if(pos<2)i=pos
  else if(pos<4)j=pos-2
  else i=j=1
  panel[edits[pos]].click();verifyLens(i,j);paths++
 }
}
assert.equal(seen.size,4)
assert.deepEqual(panel.tape.children.map(c=>c.children.at(-1).textContent),['artifact_get · 270 ms','artifact_get · 493 ms','context_search · 1366 ms'])
panel.sum0.click();panel.save.click()
assert.equal(await desk.downloads.at(-1)[1].text(),immutable)
panel.receipts.open=true
panel.again.click();select(panel.slips.children,1);select(panel.choices.children,8);panel.submit.click()
assert.equal(panel.receipts.open,false)
assert.equal(panel.origin.textContent,'Replacement · on file')
assert.equal(panel.sum1.attrs['aria-pressed'],'true')
desk.cleanup()
console.log('PASS all four outcomes across '+paths+' taps. Recorded slips, elapsed time and export unchanged. Recovery after retry verified.')
