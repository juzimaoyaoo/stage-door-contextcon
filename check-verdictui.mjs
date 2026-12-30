import A from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('./site/'+name,import.meta.url),'utf8')
const page=read('index.html')
const parts=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1])
A.equal(parts.length,2)
const [raw,script]=parts
A.deepEqual(JSON.parse(raw),{relay:JSON.parse(read('relay.json')),measured:JSON.parse(read('measured.json'))})
A(!/@@DATA@@|@@JS@@|\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|eval|WebSocket)\b|\.innerHTML|\.outerHTML/.test(page))
function open(input=raw){
 let focus=null,scrolled=null
 const queue=[]
 class El{
  constructor(tag,id=''){
   Object.assign(this,{tag,id,attrs:{},children:[],hidden:false,value:'',textContent:''})
  }
  append(child){this.children.push(child)}
  replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  focus(){focus=this.id}
  scrollIntoView(){scrolled=this.id}
  text(){return [this.textContent,...this.children.map(x=>x.text())].join(' ')}
 }
 const tags=[...page.matchAll(/<([a-z0-9]+)\s+([^<>]*?\bid="([^"]+)"[^<>]*)>/g)]
 const dict=Object.fromEntries(tags.map(([,tag,attrs,id])=>{
  const e=new El(tag,id);e.hidden=/\bhidden\b/.test(attrs);return [id,e]
 }))
 A.equal(tags.length,Object.keys(dict).length)
 dict.raw.textContent=input
 const document={getElementById:k=>dict[k],createElement:tag=>new El(tag)}
 runInNewContext(script,{document,requestAnimationFrame:fn=>queue.push(fn)},{timeout:2500})
 return {d:dict,press:(id)=>dict[id].onclick(),paint(){while(queue.length)queue.shift()();return [focus,scrolled]}}
}
const base=open(),{d,press,paint}=base
A(!d.stage.hidden&&d.warning.hidden&&d.inspector.hidden)
A.equal(d.verdict.textContent,'Hold for buyer and producer')
A.match(d.premise.textContent,/spent \$250 with Finch on Encore.*same show.*Finch.*\$500 to \$501/)
A.match(d.baseline.textContent,/\$250 \+ \$500 = \$750.*One bid was enough.*No signature needed/)
A(!d.baseline.hidden&&!d.show.hidden&&d.recover.hidden)
A(!/501|751|One dollar|Two holds/.test(page.split('<script')[0]))
function withheld(){
 A(d.verify.hidden&&!d.verify.open&&d.inspector.hidden&&d.baseline.hidden&&d.show.hidden&&!d.recover.hidden)
 for(const [key,node] of Object.entries(d)){
  if(key!=='raw')A(!/501|751|One dollar|Two holds|Hold for buyer|Hold for producer/i.test(node.text()),key)
 }
 A.match(d.premise.textContent,/spent \$250 with Finch on Encore.*unavailable/)
 A.equal(d.fields.textContent,'');A.equal(d.op.children.length,0)
 A.equal(d.baseline.textContent,'')
}
const cases=['archive','missing','stale','manual']
for(const x of cases)for(const y of cases){
 press(x);press(y)
 A.deepEqual(cases.filter(k=>d[k].attrs['aria-pressed']==='true'),[y])
 const sum=d.math.text()
 A.equal(d.trail.children.length,3)
 if(y==='missing'){
  A(!sum.includes('501')&&!sum.includes('751'))
  A.equal((sum.match(/\?/g)||[]).length,2)
  A(!d.checks.text().includes('Pass'));A.match(d.verdict.textContent,/Stop/)
  withheld();press('show');press('g3');d.op.onchange();paint();withheld()
  continue
 }else if(y==='stale'){
  A.match(sum,/500.*750/)
  A.match(d.mode.textContent,/Unsafe/)
  A(!sum.includes('501')&&!sum.includes('751'))
 }else{
  A.match(sum,/250.*501.*751/)
  A.match(d.checks.text(),/Buyer.*Hold.*Producer.*Hold.*Stage manager.*Pass/)
 }
 press('show');A(!d.inspector.hidden)
 press('close');A(d.inspector.hidden)
 A.deepEqual(paint(),[y,y])
}
press('show');press('g3');d.verify.open=true;A.match(d.fields.textContent,/751/)
press('missing');paint();withheld()
press('recover');A.deepEqual(paint(),['archive','archive'])
A(!d.baseline.hidden&&!d.show.hidden&&!d.verify.hidden&&d.recover.hidden)
A.match(d.baseline.textContent,/750/)
A.match(d.math.text(),/501.*751/)
press('manual')
press('show');A.deepEqual(paint(),['recordName','inspector'])
A.match(d.path.textContent,/runs\[2\].calls\[4\]/)
const seen=new Set()
for(let group=0;group<4;group++){
 press('g'+group)
 A.equal(d.op.children.length,[7,10,11,8][group])
 for(const choice of d.op.children){
  d.op.value=choice.value;d.op.onchange()
  const detail=JSON.parse(d.fields.textContent)
  const [file,path]=d.path.textContent.split(' / ')
  const c=JSON.parse(read(file))
  const node=path.replace(/\[(\d+)\]/g,'.$1').split('.').reduce((v,k)=>v[k],c)
  A.deepEqual(detail[path],node);A(d.method.textContent.includes(node.name))
  seen.add(d.path.textContent)
 }
}
A.equal(seen.size,36)
A.match(d.footnote.textContent,/12.967/)
press('close');A.deepEqual(paint(),['manual','manual'])
for(const bad of ['{}','!',raw.replace('"amount":501','"amount":499'),raw.replace('2354','2353'),raw.replace('3862','3863'),raw.replace('matchedTurns','wrong')]){
 const {d}=open(bad)
 A(d.stage.hidden&&!d.warning.hidden)
}
console.log('PASS landing page in Node harness. 16 transitions, opening scope and boundary, missing-price suppression and restoration, 36 selectable records, stale-focus guard, 6 malformed inputs disabled.')
