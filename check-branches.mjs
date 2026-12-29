import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext as run} from 'node:vm'
const root='.'
const html=readFileSync(root+'/site/review.html','utf8')
const [payload,script]=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1])
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.hidden=false;this.disabled=false}
 append(el){this.children.push(el)}
 replaceChildren(...els){this.children=els}
 get firstElementChild(){return this.children[0]}
 click(){assert(!this.disabled);return this.onclick?.()}
 remove(){} focus(){} scrollIntoView(){}
}
function open(timer=performance){
 const ids=Array.from(html.matchAll(/ id="([\w-]+)"/g),m=>m[1])
 const UI=Object.fromEntries(ids.map(id=>[id,new Element(id)]))
 UI.evidence.textContent=payload
 const document={body:new Element('body'),getElementById:id=>UI[id],createElement:tag=>new Element(tag)}
 let last
 const URL={createObjectURL(b){last=b;return 'blob:'},revokeObjectURL(){}}
 run(script,{document,URL,Blob,TextDecoder,performance:timer,btoa,atob,setTimeout:()=>{}},{timeout:2000})
 assert(!UI.app.hidden)
 const action=txt=>{const a=UI.actions.children.find(c=>c.textContent===txt);assert(a,txt);a.click()}
 const save=async()=>{UI.save.click();return await last.text()}
 const load=async text=>{UI.upload.files=[{size:text.length,text:async()=>text}];await UI.upload.onchange()}
 return {UI,action,save,load}
}
// Enumerate legal paths without calling the tested history comparison.
// Each path is first replayed on an independent simulated desk.
// All cross-desk comparisons go through the real bundled file upload handler.
const vocabulary={quote:'Add independent bid',approve:'Sign $',revise:'Raise price to $502',lose:'Lose revision 2',recover:'Recover revision 2'}
const rows=[]
async function enumerate(previous=[],version=2,quoted=false,signed=false,lost=false){
 const d=open()
 for(const item of previous)d.action(item)
 const document=await d.save(),key=JSON.parse(document).events.map(ev=>ev.action)
 const buttons=d.UI.actions.children.filter(x=>x.tag==='button').map(a=>a.textContent)
 const expects=lost?['Recover revision 2']:[
   ...quoted?[]:['Add independent bid'],...signed?[]:['Sign $'+(749+version)],
   ...version===2?['Raise price to $502']:[],
   ...version===2&&!previous.includes('Lose revision 2')?['Lose revision 2']:[]
 ]
 assert.deepEqual(buttons,expects)
 const clear=!lost&&signed&&quoted
 assert.equal(d.UI.outcome.textContent.startsWith('Clear at'),clear)
 rows.push({key,document,version,clear,lost})
 for(const btn of expects){
  const next=[...previous,btn]
  if(btn===vocabulary.revise)await enumerate(next,3,false,false,false)
  else await enumerate(next,version,quoted||btn===vocabulary.quote,signed||btn.startsWith('Sign $'),btn===vocabulary.lose)
 }
}
await enumerate()
assert.equal(rows.length,101)
const d=open(),u=d.UI
let checks=0,blockingPrice=0,blockingQuote=0,greenPrice=0,greenQuote=0,extensions=0,same=0
for(const a of rows)for(const b of rows){
 u.reset.click()
 await d.load(a.document)
 assert.equal(await d.save(),a.document)
 await d.load(b.document)
 const continues=a.key.every((s,i)=>b.key[i]===s)
 if(continues){
  if(a.key.length===b.key.length)same++;else extensions++
  assert(!u.save.disabled)
  assert.equal(await d.save(),b.document)
  assert.equal(u.outcome.textContent.startsWith('Clear at'),b.clear)
 }else{
  assert(u.save.disabled&&u.actions.children.length===0)
  assert(!u.fork.hidden&&u.thisShift.children.length>=4&&u.nextShift.children.length>=4)
  const stale=b.key.every((s,i)=>a.key[i]===s)
  const later=b.version>a.version
  const lost=!stale&&b.lost&&a.version===b.version&&!a.lost
  if(later||lost){
   assert(u.keep.hidden&&u.open.disabled&&u.upload.disabled&&u.example.disabled)
   assert(!u.recheck.hidden)
   if(later){blockingPrice++;if(a.clear)greenPrice++}
   else{blockingQuote++;if(a.clear)greenQuote++}
   await d.load(a.document)
   u.keep.onclick();u.example.onclick()
   assert(u.save.disabled&&!u.recheck.hidden)
   u.recheck.click()
   assert(!u.save.disabled)
   const fresh=JSON.parse(await d.save()).events
   assert.deepEqual(fresh.map(ev=>ev.action),[later?'revise':'lose'])
   assert(u.outcome.textContent.startsWith('Hold'))
   if(later)assert.equal(u.outcome.textContent,'Hold · Buyer + Producer')
   else{
    d.action('Recover revision 2')
    assert.equal(u.outcome.textContent,'Hold · Buyer + Producer')
   }
  }else{
   assert(!u.keep.hidden&&u.recheck.hidden)
   u.keep.click()
   assert.equal(await d.save(),a.document)
  }
 }
 checks++
}
assert.deepEqual([checks,blockingPrice,blockingQuote,greenPrice,greenQuote,extensions,same],[10201,1380,58,590,32,451,101])
u.reset.click();u.compare.click()
assert(u.keep.hidden&&!u.recheck.hidden&&u.save.disabled)
u.recheck.click()
assert.equal(u.outcome.textContent,'Hold · Buyer + Producer')
d.action('Sign $752');d.action('Add independent bid')
assert.equal(u.outcome.textContent,'Clear at $752')
console.log('PASS 10,201 desk comparisons through the offline upload handler. Reviewed 1,380 newer forks and 58 parallel missing-quote forks. The local branch had already cleared in 590 and 32 of them. No prior approvals carried into the fresh review.')
// A valid blank file is another starting state. The shortcut still works.
u.reset.click()
const empty=await d.save()
await d.load(empty)
assert(!u.demoBar.hidden)
u.compare.click()
assert(!u.recheck.hidden)
for(const [duration,label] of [[119999,'Within two minutes'],[120000,'Within two minutes'],[120001,'Over two minutes']]){
 let time=0
 const q=open({now:()=>time})
 const v=q.UI
 v.begin.click()
 v.answers.children[1].click()
 v.answers.children[2].click()
 time=duration
 v.answers.children[0].click()
 assert(v.question.textContent.includes(label))
}
console.log('PASS empty checkpoint demo and exact 120,000 ms time boundary.')
