import A from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {board,pack,unpack,receipt,audit,opening,labels} from './site/dispatch.mjs'
import {load,step} from './site/book.mjs'
import {faults} from './site/witness.mjs'
const raw=readFileSync(new URL('./site/night.json',import.meta.url),'utf8')
const n=JSON.parse(raw)
let seed=15012027
const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n)
let changes=0,danger=0,none=0,shown=0,books=0,holds=0,ties=0
function check(p,t){
 const data=pack(p)
 A.deepEqual(unpack(data),p)
 const b=board(n,unpack(data),t)
 const cars=[0,1,2].map(i=>{
  const v=b.routes[i],price=p[2*i],m=Math.max(0,p[2*i+1]-t)
  const prev=i===1?90+p[7]:465+p[6]
  const roles=[...(m>=30?[]:['Stage manager']),...(price+prev<=750?[]:['Producer'])]
  const priorIDs=i===1?['R20',...(p[7]?['X2']:[])]:['R17','R18',...(p[6]?['X1']:[])]
  A.deepEqual(v.blocks,roles)
  A.deepEqual(v.ids,priorIDs)
  A.equal(v.total,price+prev);A.equal(v.prior,prev)
  const imported=load(v.book)
  const again=step(imported,['read'])
  A(!imported.restored&&!imported.posted&&!imported.x.sign&&!again.posted)
  A.deepEqual(again.active,roles)
  A.equal(again.x.prior,prev)
  A.equal(again.x.minutes,m)
  A.equal(again.x.amount,price)
  A.equal(again.x.quotes,2)
  books++
  return [i,price,m>=30&&price<=750,m>=30&&price+prev<=750]
 })
 const rank=k=>{
  const viable=cars.filter(x=>x[k]).sort((a,b)=>a[1]-b[1])
  if(!viable.length)return [3]
  return viable.filter(x=>x[1]===viable[0][1]).map(x=>x[0])
 }
 const shortcut=rank(2),expected=rank(3)
 A.deepEqual(b.best,expected)
 A.deepEqual(b.shortcut,shortcut)
 shown++
 if(String(shortcut)!==String(expected))changes++
 if(shortcut.some(i=>i!==3&&!cars[i][3]))danger++
 if(expected[0]===3)none++
 if(expected.length>1)ties++
 if(expected.length===1&&expected[0]===3&&shortcut[0]!==3)holds++
}
for(const t of [0,5,6,40,41,179,180])check(opening,t)
for(const a of [284,285,286,750,751])
 for(const b of [659,660,661,285])
 for(const c of [285,284,286])
 for(const m of [0,29,30,31])
 for(const t of [0,1,2])check([a,m,b,30,c,31,0,0],t)
for(let i=0;i<600;i++){
 const offer=()=>[1,285,660,501,750,9999,rand(805)+1][rand(7)]
 const minute=()=>[0,29,30,31,180,rand(181)][rand(6)]
 const plus=()=>[0,1,20,306,9999,rand(702)][rand(6)]
 check([offer(),minute(),offer(),minute(),offer(),minute(),plus(),plus()],rand(181))
}
A.deepEqual(board(n,opening,5).best,[1]);A.deepEqual(board(n,opening,6).best,[3])
A.deepEqual(board(n,[285,70,355,35,260,24,0,306]).best,[0])
A.deepEqual(board(n,[285,70,285,35,285,30,0,0]).best,[0,1,2])
A.deepEqual(board(n,[285,70,285,35,285,30,1,0]).best,[1])
for(const [f,,expected] of faults.slice(1)){
 const stop=board(n,opening,0,f)
 A.equal(stop.stop,expected);A(!stop.routes&&!stop.best)
}
for(const mutate of [x=>x.ledger.receipts.splice(3,1),x=>x.ledger.receipts[3].amount++,x=>x.ledger.receipts.push(x.ledger.receipts[3]),x=>x.ledger.manifest.ids.pop(),x=>x.review[2].ms++,x=>x.policies.pop()]){
 const broken=JSON.parse(raw);mutate(broken);A.throws(()=>board(broken,opening))
}
for(const t of [null,-1,0.5,181,'0',false])A.throws(()=>board(n,opening,t))
for(let i=0;i<8;i++)for(const x of [null,'0',NaN,Infinity,-1,0.1,10000,...(i<6?(i%2===0?[0]:[181]):[])]){
 const bad=[...opening];bad[i]=x
 A.throws(()=>pack(bad));A.throws(()=>board(n,bad))
}
const data=pack(opening)
for(const text of ['',data+' ',data.slice(2),data.replace('310','311'),data.replace('R20','R18'),data.replace('true','false'),data.replace('NIGHT04','NIGHT05'),data.replace('  "format"','  "format":"bad",\n  "format"'),data+' '.repeat(2048)])A.throws(()=>unpack(text))
A.deepEqual(unpack(data.replaceAll('\n','\r\n')),opening)
for(let a=0;a<4;a++)for(let b=0;b<4;b++){
 const log=receipt(n,opening,a,b)
 const trial=audit(n,log)
 A.equal(trial.before,a===1)
 A.equal(trial.after,b===1)
 A.equal(trial.first,labels[a]);A.equal(trial.second,labels[b])
 A.throws(()=>audit(n,log.replace('"prior": 465','"prior": 466')))
 A.throws(()=>unpack(log))
}
console.log('PASS dispatch oracle',JSON.stringify({shown,books,changes,danger,none,holds,ties}))
console.log('PASS all paired picks, 7 recovery failures, 6 broken captures, handoff integrity, exact deadline and equal prices.')
