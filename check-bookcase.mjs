import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {archive,create,step,order,parseRows,explain,load,encode,compare,LIMIT} from './site/book.mjs'
import {data} from './read-audit.mjs'
const orig=JSON.stringify(data)
const opening=archive(data.night).rows
const fresh=(amount=396,minutes=35,quotes=1,ticket='L1',show='NIGHT04',vendor='VALE')=>['open',ticket,show,vendor,amount,minutes,quotes]
const record=(x,...args)=>args.reduce((v,k)=>step(v,Array.isArray(k)?k:[k]),x)
const restore=(base,cmd)=>record(create(base,cmd),'read')
const run=(cmd)=>restore(opening,cmd)
const canonical=b=>{
 const text=encode(b)
 assert(Buffer.byteLength(text)<=LIMIT)
 assert.deepEqual(load(text),b)
 assert.equal(encode(load(text.replaceAll('\n','\r\n'))),text)
 assert.equal(explain(load(text)),explain(b))
}
const precise=run(fresh(310,70,1,'SD-102'))
assert.equal(precise.x.prior,data.night.recorded.prior)
assert.deepEqual(precise.trace,data.night.recorded.trace)
assert.deepEqual(precise.compare.ids,['R17','R18'])
assert.equal(precise.compare.change,'false')
assert.equal(precise.status,'Hold for Producer')
assert.deepEqual(order(['l1','night04','vale','396','35','1']),fresh())
assert.deepEqual(parseRows('r17,Night04,vale,225\r\n R18 , NIGHT04 ,VALE, 240 '),opening.slice(0,2))
function independent(price,minutes,bids,prior){
 const holds=[]
 if(minutes<=29)holds.push('Stage manager')
 if(bids===1&&price>=501)holds.push('Buyer')
 if(price+prior>=751)holds.push('Producer')
 return holds
}
const labels=['Stage manager','Buyer','Producer'],actions=['setup','bid','approve']
const branches=()=>({false:0,missing:0,same:0})
const tally=branches(),challenge=branches()
let reruns=0
function examine(base,cmd,hist,counter){
 const b=restore(base,cmd)
 const [price,minutes,bids]=cmd.slice(4)
 const want=independent(price,minutes,bids,hist),weak=independent(price,minutes,bids,0)
 assert.deepEqual(b.compare.lost,weak)
 assert.deepEqual(b.active,want)
 assert.equal(b.x.prior,hist)
 const direction=weak.length===want.length?'same':weak.length?'missing':'false'
 assert.equal(b.compare.change,direction);counter[direction]++
 // Two opposite orders of remedies whenever there are several desks.
 const fixes=want.map(item=>actions[labels.indexOf(item)])
 if(want.length)assert.throws(()=>step(b,['post']))
 for(const seq of [fixes,[...fixes].reverse()]){
  const done=record(b,...seq,'post')
  assert.equal(done.state.ledger.length,base.length+1)
  assert(done.posted)
  assert.throws(()=>step(done,['post']))
  reruns++
 }
 return b
}
for(const price of [499,500,501,750,751])for(const minutes of [29,30,31])for(const bids of [1,2]){
 for(const hist of new Set([0,Math.max(0,750-price),Math.max(0,751-price),1000])){
  const base=[['Y','BEFORE','V',991],['Z','SHOW','OTHER',992]]
  if(hist)base.push(['PRIOR','SHOW','V',hist])
  const b=examine(base,fresh(price,minutes,bids,'NEW','SHOW','V'),hist,tally)
  canonical(b)
 }
}
console.log('PASS threshold grid',tally)
let seed=20261230
function pick(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let j=0;j<1800;j++){
 const show='N'+pick(5),vendor='V'+pick(7)
 const base=[],used=[],m=pick(13);let hist=0
 for(let i=0;i<m;i++){
  const sc=pick(3)===0?show:'N'+pick(5),vn=pick(3)===0?vendor:'V'+pick(7)
  const cost=1+pick(560),key='H'+i
  base.push([key,sc,vn,cost])
  if(sc===show&&vn===vendor){hist+=cost;used.push(key)}
 }
 const cmd=fresh(1+pick(999),pick(90),1+pick(2),'Q'+j,show,vendor)
 const b=examine(base,cmd,hist,challenge)
 assert.deepEqual(b.compare.ids,used.sort())
 if(j%37===0){
  canonical(b);assert.deepEqual(restore([...base].reverse(),cmd),b)
  const created=record(b,...b.active.map(x=>actions[labels.indexOf(x)]),'post')
  const more=record(created,fresh(1,30,2,'MORE',show,vendor),'read')
  assert.equal(more.x.prior,hist+cmd[4]);assert.equal(more.x.sign,false)
  const other=record(created,fresh(1,30,1,'NEXT',show,'DIFFERENT'),'read')
  assert.equal(other.x.prior,0)
 }
}
console.log('PASS 1800 generated orders, exact matched receipts, all desks, zero-history comparison',challenge,'total remedy walks including grid',reruns)
const before=create(opening,fresh())
assert.throws(()=>step(before,['post']))
assert.throws(()=>step(before,['approve']))
const open=record(before,'read')
const signed=record(open,'approve')
const newPrice=record(signed,['revise',397])
const paid=record(newPrice,'approve','post')
const newTicket=record(paid,fresh(1,35,1,'BAG2'),'read')
assert.equal(newPrice.x.sign,false)
assert.equal(newPrice.x.quotes,1)
assert.deepEqual(newPrice.active,['Producer'])
assert.deepEqual(newTicket.active,['Producer'])
assert.equal(newTicket.x.prior,862)
assert.equal(newTicket.x.prior+newTicket.x.amount,863)
assert.throws(()=>record(paid,fresh()))
const path=[before,open,signed,newPrice,paid,newTicket]
for(const [i,a] of path.entries())for(const [j,b] of path.entries()){
 assert.equal(compare(a,b),i===j?'same':i<j?'extend':'older')
 canonical(b)
}
assert.equal(compare(signed,record(open,['revise',393])),'fork')
assert.equal(compare(signed,create(opening,fresh(393))),'fork')
assert.equal(compare(signed,create([],fresh())),'fork')
assert.equal(compare(signed,create([],fresh(393,35,1,'OTHER'))),'other')
const exposed=run(fresh(501,10))
const revised=record(exposed,'setup','approve','bid',['revise',502])
assert.deepEqual(revised.active,['Buyer','Producer'])
assert.equal(revised.x.minutes,30)
const forget=record(revised,['revise',285])
assert.equal(forget.x.sign,false)
assert.deepEqual(forget.active,[])
const once=record(forget,'post')
assert.equal(once.state.ledger.find(t=>t[0]==='L1')[3],285)
assert.deepEqual(record(once,fresh(1,30,2,'M1'),'read').active,['Producer'])
console.log('PASS continuity, exact $750 boundary, $751 next bill, expiry, repricing, forks and no duplicate posting.')
for(const text of ['bad','B<V,X,Y,1','R,S,V,-1','R,S,V,1.2','R,S,V,0','R,S,V,1e2','R,S,V,123456','A,B,C,1,2','R,S,V,0001','R,NAME,V,1\n'.repeat(25)])assert.throws(()=>parseRows(text))
for(const candidate of [['A','S','V',0],['A','S','V',1.1],['A','S','V',1,1],['<A>','S','V',1],['A','é','V',100],['A','S','v',1]])assert.throws(()=>create([candidate],fresh()))
assert.throws(()=>create([...opening,opening[0]],fresh()))
assert.throws(()=>create(opening,fresh(211,30,1,'R17')))
for(const bad of [fresh(0),fresh(2,-1),fresh(2,1441),fresh(2,30,3),fresh(1.5),['post'],['sign'],['read']])assert.throws(()=>create([],bad))
for(const bad of [['post'],['read'],['approve',true],['revise',396],['revise',0],['bid'],['setup'],['open'],[{}]])assert.throws(()=>step(open,bad))
const sample=encode(newTicket)
const changes=[
 d=>d.steps.splice(1,1),d=>d.steps.reverse(),d=>d.steps[0][4]++,
 d=>d.log.pop(),d=>d.simulation=false,d=>d.format='stage-door / Meko',d=>d.units='GBP',
 d=>d.initial[0][3]++,d=>d.initial[3][3]++,d=>d.initial.shift(),d=>d.ledger.shift(),
 d=>d.rules.reverse(),d=>d.steps.push(['approve']),d=>d.steps[0].push(123),d=>d.steps[0][1]='<script>',
 d=>d.authorized=true,d=>d.steps[1]=['read','fake'],d=>d.steps[0][2]='NIGHT05',
 d=>d.steps=d.steps.slice(0,3),d=>d.log[0][2]='Signed',d=>d.steps[0][6]=2,
 d=>d.steps.push(...Array(129).fill(['post'])),d=>d.steps[0][1]='__proto__'
]
for(const fn of changes){const d=JSON.parse(sample);fn(d);assert.throws(()=>load(JSON.stringify(d,null,2)+'\n'))}
for(const bad of [null,true,'{}','[]','{','x'.repeat(LIMIT+1),sample.replace('"simulation": true','"simulation": false, "simulation": true')])assert.throws(()=>load(bad))
assert.equal(JSON.stringify(data),orig)
console.log('PASS malformed rows, unknown commands and '+(changes.length+7)+' altered or damaged files rejected. Captured data unchanged.')
const example=file=>readFileSync(new URL('./site/showbook-'+file,import.meta.url),'utf8')
const start=load(example('first.json')),nxt=load(example('next.json'))
assert.equal(compare(record(start,'read','post'),nxt),'extend')
const end=record(nxt,'read')
assert.equal(end.x.prior+end.x.amount,751)
assert.deepEqual(end.active,['Producer'])
assert.equal(explain(end),example('audit.txt'))
console.log('PASS paired example $750 then $751 uses the posted amount exactly once.')
