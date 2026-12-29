// Browser-free smoke test. Exercise the actual inline bundle, event wiring,
// report bytes and import/export in a minimal DOM. No layout/timing claims.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {data} from './read-audit.mjs'
const page=readFileSync('site/review.html','utf8')
const [payload,code]=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1])
assert.deepEqual(JSON.parse(payload),data)
const registry=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
assert.equal(registry.length,new Set(registry).size)
assert(!page.includes('@@') && !page.includes('fetch(') && !page.includes('localStorage'))
class El{
 constructor(tag){this.tag=tag;this.children=[]}
 append(child){this.children.push(child)}
 get firstElementChild(){return this.children[0]}
 replaceChildren(){this.children=[]}
 click(){assert(!this.disabled);return this.onclick?.()}
 focus(){} remove(){}
}
function load(source=payload){
 const e=Object.fromEntries(registry.map(id=>[id,new El('element')]))
 e.evidence.textContent=source
 e.app.hidden=true
 let saved
 const document={body:new El('body'),getElementById:id=>e[id],createElement:tag=>new El(tag)}
 const URL={createObjectURL(blob){saved=blob;return 'local'},revokeObjectURL(){}}
 runInNewContext(code,{document,Blob,URL,atob,btoa,performance,TextDecoder,setTimeout:()=>{}},{timeout:2000})
 return {e,get:()=>saved.text()}
}
const {e,get}=load()
assert.equal(e.app.hidden,false)
assert.match(e.trail.textContent,/28 Meko/)
assert.equal(e.relayCalls.children.length,3)
assert.equal(e.which.children.length,13)
assert.match(e.sum.textContent,/12.967 s/)
assert.equal(e.measuredLog.children.length,8)
assert.equal(e.drill.children.length,7)
e.raw.click()
assert.equal(await get(),readFileSync('site/measured.json','utf8'))
e.readReport.click()
assert.equal(await get(),readFileSync('site/recorded-audit.txt','utf8'))
for(const [value,step] of [['owner',2],['blocked',8],['drift',8],['stale',7],['scope',5],['verdict',8]]){
 e.drill.value=value;await e.drill.onchange()
 assert(e.drillResult.textContent.includes('Stop at read '+step))
 assert.equal(e.progress.children[step-1].className,'bad')
}
await e.restoreProof.click()
assert.match(e.drillResult.textContent,/8 checks match/)
for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<2;k++){
 e.begin.click()
 for(const pick of [i,j,k])e.answers.children[pick].click()
 assert(e.question.textContent.startsWith(((i===1)+(j===2)+(k===0))+' / 3'))
}
console.log('PASS dual-day UI · readback JSON, 6 fault scenarios, recovery and all 18 quiz paths.')
for(const opt of e.which.children){
 e.which.value=opt.value;e.which.onchange()
 assert(e.caseTitle.textContent.startsWith(opt.value))
 assert.equal(e.facts.children.length,3)
}
const push=label=>{
 const b=e.actions.children.find(child=>child.textContent===label)
 assert(b,'Missing action '+label)
 b.click()
}
push('Sign $751')
assert.match(e.outcome.textContent,/Buyer$/)
push('Add independent bid')
assert.equal(e.outcome.textContent,'Clear at $751')
e.save.click()
const saved=await get()
const loadFile=async text=>{
 e.upload.files=[{size:text.length,text:async()=>text}]
 await e.upload.onchange()
}
push('Raise price to $502')
assert.match(e.outcome.textContent,/Buyer \+ Producer/)
push('Add independent bid')
push('Sign $752')
assert.equal(e.outcome.textContent,'Clear at $752')
assert.equal(e.events.children.length,5)
await loadFile(saved)
assert.match(e.message.textContent,/Older checkpoint/)
assert.equal(e.outcome.textContent,'Hold for verification')
assert(e.save.disabled && !e.keep.hidden)
e.keep.click()
assert.equal(e.outcome.textContent,'Clear at $752')
assert(e.keep.hidden)
e.reset.click()
push('Lose revision 2')
assert.equal(e.actions.children.length,1)
push('Recover revision 2')
assert.equal(e.events.children.length,2)
await loadFile(saved)
assert.match(e.message.textContent,/Separate histories after 0/)
assert(e.save.disabled)
await loadFile('{}')
await loadFile(saved)
assert.match(e.message.textContent,/Separate histories/)
e.keep.click()
assert.equal(e.events.children.length,2)
e.reset.click()
push('Sign $751')
await loadFile(saved)
assert.equal(e.outcome.textContent,'Clear at $751')
await loadFile(saved)
assert.match(e.message.textContent,/Same steps/)
e.reset.click()
e.example.click()
push('Raise price to $502')
e.example.click()
assert.match(e.message.textContent,/Older checkpoint/)
assert(e.save.disabled && !e.keep.hidden)
e.keep.click()
assert.match(e.outcome.textContent,/Buyer .* Producer/)
e.reset.click()
await loadFile(saved)
assert.equal(e.outcome.textContent,'Clear at $751')
await loadFile(saved.replace('751','999'))
assert.equal(e.outcome.textContent,'Hold for verification')
assert(e.save.disabled && !e.actions.children.length)
await loadFile('{bad JSON')
assert(e.save.disabled)
await loadFile(' '.repeat(17000))
assert(e.save.disabled)
e.example.click()
assert.match(e.message.textContent,/Separate histories after 0/)
e.keep.click()
assert.equal(e.outcome.textContent,'Clear at $751')
e.reset.click()
e.example.click()
assert.equal(e.outcome.textContent,'Clear at $751')
e.full.click()
assert.equal(await get(),readFileSync('site/recorded-audit.txt','utf8'))
let signal
e.upload.files=[{size:10,text:()=>new Promise(resolve=>signal=resolve)}]
const old=e.upload.onchange()
e.reset.click()
signal(saved)
await old
assert.match(e.outcome.textContent,/Buyer \+ Producer/)
const broken=JSON.parse(payload)
broken.relay.runs[2].output.decisions[1].blocks=[]
const bad=load(JSON.stringify(broken)).e
assert(bad.app.hidden && bad.loading.textContent.startsWith('Hold.'))
console.log('PASS offline HTML bundle in Node DOM harness · 13 selectors, price change, restore, failed import, stale async read, missing revision, report bytes and corrupt source.')
