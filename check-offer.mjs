import {strict as A} from 'node:assert'
import {readFileSync} from 'node:fs'
import {seal,study,drill,inspect,rank,report,audit,cap} from './site/offer.mjs'
import {load,step} from './site/book.mjs'
const raw=readFileSync(new URL('./site/night.json',import.meta.url),'utf8')
const b=seal(JSON.stringify(JSON.parse(raw))),plus=study(b)
A.equal(plus.lost.limit,500);A.equal(plus.real.limit,285)
A.deepEqual(plus.route,['Producer'])
for(const [a,ok] of [[285,[]],[286,['Producer']],[310,['Producer']],[500,['Producer']],[501,['Buyer','Producer']]]){
 const run=inspect(b,a,70,1)
 A.deepEqual(run.roles,ok)
 const x=step(load(run.json),['read'])
 A.deepEqual(x.active,ok)
 if(ok.length)A.throws(()=>step(x,['post']))
}
A.throws(()=>study(b,b.rows.slice(1)))
A.throws(()=>study(b,b.rows.slice(0,-1)))
A.throws(()=>study(b,[...b.rows,b.rows[0]]))
A.throws(()=>inspect(b,310,30,1,b.rows.slice(1)))
A.throws(()=>inspect(b,0,30,1))
A.throws(()=>inspect(b,310,-1,1))
A.throws(()=>inspect(b,310,30,0))
function expected(spend,amt,min,q){
 const stops=[]
 if(min<30)stops.push('Stage manager')
 if(q===1&&amt>500)stops.push('Buyer')
 if(spend+amt>750)stops.push('Producer')
 return stops
}
const maximum=(p,m,n)=>m<30?0:Math.max(0,Math.min(n===1?500:750,750-p))
let caps=0,levels=0
for(const min of [0,16,29,30,31,70,1440])for(const quotes of [1,2]){
 for(const prior of [...Array(1001).keys(),99999,2399976]){
  const got=cap(prior,min,quotes),a=maximum(prior,min,quotes)
  A.equal(got.limit,a)
  A.deepEqual(got.next,expected(prior,a+1,min,quotes))
  if(a>0)A.deepEqual(expected(prior,a,min,quotes),[])
  caps++
 }
}
console.log('PASS',caps,'separate whole-dollar limit and next-role calculations with one and two quotes')
for(let i=0;i<9;i++){
 const d=drill(b,i)
 const matched=d.rows.filter(v=>v[1]==='NIGHT04'&&v[2]==='VALE')
 const before=matched.reduce((x,y)=>x+y[3],0)
 const s=study(d)
 A.equal(s.prior,before);A.deepEqual(d.must,matched.map(v=>v[0]))
 A.equal(s.real.limit,maximum(before,d.t.minutes,d.t.quotes))
 let bound=0
 for(let amount=1;amount<=800;amount++){
  const view=inspect(d,amount,d.t.minutes,d.t.quotes)
  const expectedRoles=expected(before,amount,d.t.minutes,d.t.quotes)
  A.deepEqual(view.roles,expectedRoles)
  if(!expectedRoles.length)bound=amount
  A.equal(view.total,before+amount)
  const input=load(view.json)
  A(!input.restored&&!input.posted&&!input.x.sign)
  A.throws(()=>step(input,['post']))
  A.deepEqual(step(input,['read']).active,expectedRoles)
  levels++
 }
 A.equal(s.real.limit,bound)
}
console.log('PASS',levels,'order prices, all 9 scenarios, independent desk decisions and unapproved handoffs')
const g=(d,ids=d.must,totalMs=60000)=>{
 const s=study(d)
 return {bare:s.lost.limit,restored:s.real.limit,ids,firstMs:2000,totalMs}
}
let checks=0,wins=0
for(let i=0;i<9;i++){
 const d=drill(b,i),s=study(d),known=g(d)
 for(let mask=0;mask<16;mask++){
  const ids=d.rows.filter((_,i)=>mask>>i&1).map(r=>r[0])
  for(const totalMs of [59999,60000,60001])for(const bare of [known.bare,known.bare+1])for(const restored of [known.restored,known.restored+1]){
    const got=rank(d,{ids,firstMs:2000,totalMs,bare,restored})
    A.equal(got.onTime,totalMs<=60000&&mask===3&&bare===known.bare&&restored===known.restored)
    checks++;wins+=Number(got.onTime)
  }
 }
}
A.equal(wins,18)
const first=rank(b,g(b,[],60001)),d=drill(b,2),last=rank(d,g(d)),full=report(first,last)
A.deepEqual(audit(b,full),{first,last})
const corrupt=[['first','onTime',true],['first','exact',true],['last','firstMs',69999],['first','id',1],['last','totalMs',-1],['first','ids',['bad']],['last','id',0],['first','bare',17],['last','totalMs',60001],['last','ids',['P1','P1']]]
for(const [which,k,v] of corrupt){
 const text=JSON.parse(full);text[which][k]=v
 A.throws(()=>audit(b,JSON.stringify(text,null,2)+'\n'))
}
console.log('PASS',checks,'first and repeat scores, 60-second boundary and',corrupt.length,'invalid reports')
import {summarize} from './score-offer.mjs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
const tmp=mkdtempSync(join(tmpdir(),'test-offer-'))
try{
 const save=(id,text)=>{const file=join(tmp,id+'.json');writeFileSync(file,text);return file}
 const fast=rank(b,g(b)),slow=rank(b,g(b,b.must,60001))
 const files=[full,full,report(fast,fast),report(slow,slow),full.replace('"match": false','"match": true'),'x'.repeat(5000)].map((text,id)=>save(id,text))
 const expected={files:6,unreadableOrInconsistent:2,matchingFirstAnswers:1,differentFirstRecords:3,correctInitialCeiling:3,correctSlips:2,correctRecoveredCeiling:3,allThree:2,allThreeWithin60s:1,firstMissThenSuccessfulPractice:1}
 A.deepEqual(summarize(files),expected)
 console.log('PASS replay of first miss, successful practice, slow result, exact duplicate and damaged files')
}finally{rmSync(tmp,{recursive:true,force:true})}
