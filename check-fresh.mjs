import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const root=process.argv[2]||'.'
const raw=fs.readFileSync(root+'/site/review.html','utf8')
const [initial,source]=[...raw.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1])
function page(){
 let attachment
 const el=tag=>({tag,children:[],hidden:false,disabled:false,
  focus(){},scrollIntoView(){},remove(){},append(item){this.children.push(item)},
  get firstElementChild(){return this.children[0]},replaceChildren(...items){this.children=items},
  click(){assert(!this.disabled,this.tag+' disabled');return this.onclick?.()}})
 const u=Object.fromEntries([...raw.matchAll(/ id="([\w-]+)"/g)].map(m=>[m[1],el(m[1])]))
 u.evidence.textContent=initial
 vm.runInNewContext(source,{document:{body:el('body'),createElement:el,getElementById:k=>u[k]},
  URL:{createObjectURL(b){attachment=b;return 'blob:file'},revokeObjectURL(){}},
  setTimeout(){},performance,Blob,TextDecoder,atob,btoa},{timeout:2000})
 const action=(name)=>{
  const b=u.actions.children.find(x=>x.textContent===({'Q':'Add independent bid','A':'Sign $751','R':'Raise price to $502','S':'Sign $752','L':'Lose revision 2','F':'Recover revision 2'})[name])
  assert(b,'Unavailable '+name+' on '+u.outcome.textContent);b.click()
 }
 const save=async()=>{u.save.click();return await attachment.text()}
 const importFile=async file=>{u.upload.files=[file];await u.upload.onchange()}
 const load=value=>importFile({size:value.length,text:async()=>value})
 const replay=sequence=>{for(const op of sequence)action(op)}
 const green=()=>u.outcome.textContent.startsWith('Clear at')&&!u.save.disabled
 return {u,replay,save,load,importFile,green}
}
const d=page(),{u}=d
const docs={}
async function recorded(code){
 if(!(code in docs)){
   const q=page();q.replay(code);docs[code]=await q.save()
 }
 return docs[code]
}
async function compare(a,b){
 u.reset.click();d.replay(a);await d.load(await recorded(b))
 assert(!u.recheck.hidden&&u.keep.hidden&&u.save.disabled)
 u.recheck.click()
 assert(!d.green())
}
let failed=0,ok=0
async function test(name,run){
 try{await run();ok++;console.log('PASS',name)}catch(e){failed++;console.log('FAIL',name,e.message)}
}
for(const [local,file,localSteps] of [['QA','RQS',''],['AQ','RSQ',''],['QA','RQS','Q'],['AQ','RSQ','S']]){
 await test('repeat rejected file after fresh review '+[local,file,localSteps].join('/'),async()=>{
  await compare(local,file);d.replay(localSteps)
  await d.load(await recorded(file))
  if(d.green())throw Error(u.outcome.textContent+' and re-exportable with '+JSON.parse(await d.save()).events.length+' events')
 })
}
await test('one-step lost quote, attempt to reuse a prepared recovery and both approvals',async()=>{
 await compare('QA','L');await d.load(await recorded('LFQA'));assert(!d.green(),u.outcome.textContent)
})
await test('old bid cannot restore a newer price',async()=>{
 u.reset.click();d.replay('QAR');await d.load(await recorded('QA'))
 assert(!d.green());u.keep.click();assert(!d.green())
})
await test('fresh local work only',async()=>{
 await compare('QA','RQS');d.replay('Q');assert(!d.green());d.replay('S');assert(d.green());assert.equal(u.outcome.textContent,'Clear at $752')
})
await test('ordinary continuations remain portable',async()=>{
 u.reset.click();d.replay('RQ');await d.load(await recorded('RQS'));assert(d.green());assert.equal(await d.save(),await recorded('RQS'))
})
await test('reading a fresh file cannot resume older green state before read completes',async()=>{
 u.reset.click();d.replay('QA')
 const value=await recorded('R')
 let resolve
 const reading=d.importFile({size:value.length,text:()=>new Promise(k=>{resolve=k})})
 const shown=!u.keep.hidden&&!u.keep.disabled
 if(shown)u.keep.click()
 resolve(value);await reading
 assert(!d.green(),u.outcome.textContent)
})
await test('old file used after another change is held',async()=>{
 u.reset.click();d.replay('QA');d.replay('R');await d.load(await recorded('AQ'))
 assert(!d.green());u.keep.click();assert(!d.green())
})
await test('save incomplete review, move to a clean page, try the previous approval again',async()=>{
 await compare('QA','RQS');d.replay('Q')
 const pending=await d.save(),other=page()
 await other.load(pending)
 await other.load(await recorded('RQ'))
 await other.load(await recorded('RQS'))
 assert(!other.green(),other.u.outcome.textContent)
 other.replay('S');assert(other.green())
 assert.equal(await other.save(),await recorded('RQS'))
})
await test('changing the price a second time outside the exercise does not release',async()=>{
 u.reset.click()
 const doc=JSON.parse(await recorded('RQS'))
 doc.events.push({...doc.events[0],version:3,total:753})
 await d.load(JSON.stringify(doc))
 assert(!d.green()&&u.save.disabled)
})
await test('a newer quote after a missing quote takes precedence',async()=>{
 await compare('QA','L')
 await d.load(await recorded('LFRQS'))
 assert(!d.green()&&!u.recheck.hidden)
 u.recheck.click()
 assert.match(u.math.textContent,/\$752/)
 assert(!d.green())
 d.replay('QS');assert(d.green())
})
await test('recheck tag cannot turn an old clearance into a valid recheck',async()=>{
 u.reset.click();const doc=JSON.parse(await recorded('RQS'));doc.freshReview=true
 await d.load(JSON.stringify(doc));assert(u.save.disabled&&!d.green())
})
await test('explicit reset cancels pending read',async()=>{
 u.reset.click();d.replay('QA')
 const value=await recorded('RQS');let resolve
 const reading=d.importFile({size:value.length,text:()=>new Promise(k=>{resolve=k})})
 u.reset.click();resolve(value);await reading
 assert(!d.green());assert.equal(await d.save(),await recorded(''))
})
// Independent legal event paths. Q=bid, A/S=signature at $751/$752,
// R=reprice, L=missing and F=recovery. No import of solver logic.
const all=[]
function enumerate(path='',quote=false,signed=false,missing=false,changed=false){
 all.push(path)
 if(missing)return enumerate(path+'F',quote,signed,false,changed)
 if(!quote)enumerate(path+'Q',true,signed,false,changed)
 if(!signed)enumerate(path+(changed?'S':'A'),quote,true,false,changed)
 if(!changed&&!path.includes('L'))enumerate(path+'L',quote,signed,true,false)
 if(!changed)enumerate(path+'R',false,false,false,true)
}
enumerate();assert.equal(new Set(all).size,101)
let attempts=0,wrongClear=0,skipped=0,otherConflict=0
for(const [rootPath,paths] of [['R',['','Q','S']],['L',['','F','FQ','FA','FR','FRQ','FRS','FQR','FQRS','FQRQ','FAR','FARQ','FARS']]]){
 for(const suffix of paths){
   await compare('QA',rootPath);d.replay(suffix)
   const pending=await d.save()
   assert(!d.green())
   for(const file of all){
      u.reset.click();await d.load(pending)
      await d.load(await recorded(file))
      if(!u.keep.hidden)u.keep.click()
      if(d.green())wrongClear++
      if(!u.save.disabled&&JSON.parse(await d.save()).events.length>rootPath.length+suffix.length)skipped++
      if(!u.recheck.hidden)otherConflict++
      attempts++
   }
 }
}
console.log({attempts,wrongClear,skipped,otherConflict})
assert.equal(attempts,1616)
if(wrongClear||skipped)failed++

console.log({ok,failed})
if(failed)process.exitCode=1
