import {readFileSync} from 'node:fs'
import {data} from './read-audit.mjs'
import {prepare,shuffle,examiner} from './site/hotseat.mjs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const queue=prepare(data)
const independently=d=>(d.minutes<30?1:0)+(d.amount>500&&d.quotes<2?2:0)+(d.amount+d.prior>750&&!d.sign?4:0)
let comb=0,errors=0,pass=0,unsafe=0
for(const row of queue){
 const mask=independently(row)
 assert.equal(row.original,mask)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const test=examiner([row])
   test.start(0)
   assert.throws(()=>test.grade(-1,14))
   assert.equal(test.grade(i,100),null)
   assert.throws(()=>test.grade(j,40))
   const r=test.grade(j,120000)
   assert(r.firstEligible&&r.first&&r.within)
   assert.equal(r.remaining,mask&~j);assert.equal(r.unnecessary,j&~mask)
   assert.equal(r.clean,i===mask&&j===mask)
   assert.equal(r.unsafe,i===0&&!!mask)
   assert.throws(()=>test.grade(j,130000));assert.throws(()=>test.start(140000));assert.throws(()=>{r.clean=!r.clean})
   comb++;pass+=+r.clean;unsafe+=+r.unsafe
 }
}
assert.equal(pass,13)
for(const d of queue){
 const trial=examiner(shuffle(queue,()=>.62,d.id))
 trial.start(0);trial.grade(0,1);trial.pause()
 const r=trial.grade(0,120000.1)
 assert(!r.within&&!r.firstEligible&&r.interrupted)
}
const total=examiner(queue.slice(),true)
for(let i=0;i<13;i++){
 total.start(200*i);total.grade(2,200*i+3)
 assert(!total.grade(2,200*i+4).firstEligible)
}
console.log('PASS',comb,'combinations;',pass,'exact;',unsafe,'unsafe release combinations. Separate clock, interruptions, helped, invalid actions and repeats pass.')
function page(first='',damage){
 let time=530,clock,event={},saved
 const element=()=>({textContent:'',checked:false,children:[],hidden:false,open:false,disabled:false,append(node){this.children.push(node)},replaceChildren(...args){this.children=args},focus(){},setAttribute(k,v){this[k]=v},click(){if(this.onclick&&!this.disabled)this.onclick()}})
 const html=readFileSync('site/shift-test.html','utf8')
 const el=Object.fromEntries([...html.matchAll(/ id=(\w+)/g)].map(m=>[m[1],element()]))
 const raw=JSON.parse(html.match(/<script id=raw type="application\/json">([\s\S]+?)<\/script>/)[1])
 if(damage)damage(raw)
 el.raw.textContent=JSON.stringify(raw)
 const document={createElement:element,getElementById:id=>el[id],hidden:false,addEventListener:(k,f)=>{event[k]=f}}
 const ctx={document,window:{scrollTo(){}},setInterval(f){clock=f},setTimeout(f){f()},location:{hash:first?'#'+first:''},performance:{now(){return time}},crypto:{getRandomValues:arr=>{arr[0]=59;return arr}},Blob,URL:{createObjectURL:b=>{saved=b;return '#file'},revokeObjectURL(){}}}
 vm.runInNewContext(html.match(/<script>([\s\S]+?)<\/script>/)[1],ctx)
 return {el,document,event,advance(n){time+=n;clock()},save:async()=>JSON.parse(await saved.text())}
}
for(const tweak of [
 d=>d.rows[4].x.amount++,
 d=>d.rows.splice(1,1),
 d=>d.rows[0].trace[1].stop=false,
 d=>d.rows[5].trace[0].policy+='.',
 d=>d.rows[7].tools.reverse(),
 d=>d.relay.runs[1].output.amount++,
 d=>d.night.ledger.receipts[0].amount++,
 d=>d.record.times['SD-101'][1]++,
 d=>d.measured.calls.splice(2,1),
 d=>d.record.times['SD-102'][3]=-20
]){
 const {el}=page('',tweak);assert(!el.warning.hidden&&el.start.hidden&&el.live.hidden);errors++
}
let pageChecks=0
for(const id of ['', 'SD-113','SD-107']){
 const p=page(id),{el}=p
 assert(el.warning.hidden&&!el.start.hidden)
 el.begin.click()
 for(let k=0;k<13;k++){
  const d=queue.find(q=>el.ticket.textContent.startsWith(q.id))
  if(k===0&&id)assert.equal(d.id,id)
  assert(d&&el.report.hidden&&el.answers.children.length===3&&el.facts.children.length===3)
  const mask=independently(d)
  if(k===0&&id==='SD-107'){p.document.hidden=true;p.event.visibilitychange();p.document.hidden=false;p.event.visibilitychange()}
  for(let v=0;v<2;v++){
    assert(el.check.disabled)
    const controls=el.answers.children.map(a=>a.children[1].children)
    const val=(id==='SD-107'&&k===0)?0:mask
    for(let j=0;j<3;j++){
      if(j<2)assert(el.check.disabled)
      controls[j][val>>j&1].click()
    }
    assert(!el.check.disabled)
    p.advance(k===2?61000:58000);el.check.click()
  }
  assert(!el.report.hidden&&el.warning.hidden&&el.log.children.length===k+1)
  el.save.click()
  const row=(await p.save()).rows.at(-1)
  assert.equal(row.ticket,d.id);assert.equal(row.within,k!==2)
  assert.equal(row.clean,!(id==='SD-107'&&k===0))
  assert.equal(row.firstEligible,!id&&k===0)
  if(!row.clean)assert(row.unsafe&&row.interrupted)
  if(k===12)assert(el.next.hidden);else el.next.click()
  pageChecks++
 }
}
console.log('PASS',errors,'altered records refused;',pageChecks,'embedded order walks, dual locks, export and practice flags.')
