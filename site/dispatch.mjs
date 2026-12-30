import {create,step,encode,archive} from './book.mjs'
import {replay} from './witness.mjs'
import {tally} from './offer.mjs'
const need=x=>{if(!x)throw Error('Use an intact Stage Door dispatch file. No orders can move.')}
const fmt='Stage Door / dispatch / 1'
const whole=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const valid=p=>Array.isArray(p)&&p.length===8&&p.every((n,i)=>i<6?(i%2?whole(n,0,180):whole(n,1,9999)):whole(n,0,9999))
export const opening=Object.freeze([310,70,355,35,260,24,0,0])
export const vans=['Vale direct','Hatch express','Vale shared']
export const labels=['A','B','C','Hold']
const supplier=['VALE','HATCH','VALE']
// The archive closes Vale only. A separate fictional declaration is mandatory for Hatch.
// A package contains no decision, session credential, or precomputed receipt total.
export function pack(p){
 need(valid(p))
 const body={format:fmt,simulation:true,show:'NIGHT04',source:'SD-102',
  localClose:{HATCH:['R20'],extraUSD:{VALE:p[6],HATCH:p[7]}},
  offers:vans.map((v,i)=>[v,p[i*2],p[i*2+1]])}
 return JSON.stringify({...body,check:tally(JSON.stringify(body))},null,2)+'\n'
}
export function unpack(s){
 need(typeof s==='string'&&s.length<2048)
 const b=JSON.parse(s)
 const p=[...b.offers.flatMap(x=>x.slice(1)),b.localClose.extraUSD.VALE,b.localClose.extraUSD.HATCH]
 need(pack(p)===s.replace(/\r\n/g,'\n'))
 return Object.freeze(p)
}
export function board(n,p,delay=0,fault='ok'){
 need(valid(p)&&whole(delay,0,180))
 const read=replay(n,fault)
 if(read.stop)return {stop:read.stop,reason:read.reason,remedy:read.remedy}
 const {rows}=archive(n)
 for(let i=0;i<2;i++)if(p[6+i])rows.push(['X'+(i+1),'NIGHT04',supplier[i],p[i+6]])
 const routes=vans.map((name,i)=>{
  const amount=p[i*2],minutes=Math.max(0,p[i*2+1]-delay)
  // Both vendors have filed a valid independent bid for the same job.
  const empty=create(rows,['open','VAN-'+labels[i],'NIGHT04',supplier[i],amount,minutes,2])
  const full=step(empty,['read'])
  const {prior,ids,lost}=full.compare
  const total=prior+amount
  need(!full.x.sign&&!full.posted&&same(full.compare.full,full.active))
  return {name,id:i,amount,minutes,prior,total,ids,lost,blocks:full.active,book:encode(empty)}
 })
 const best=key=>{
  const ok=routes.filter(v=>!v[key].length)
  if(!ok.length)return [3]
  return ok.filter(v=>v.amount===Math.min(...ok.map(w=>w.amount))).map(v=>v.id)
 }
 return {rows,routes,best:best('blocks'),shortcut:best('lost'),delay}
}
export function score(n,p,first,second){
 need(whole(first,0,3)&&whole(second,0,3))
 const {best,shortcut,routes}=board(n,p)
 return {first:labels[first],second:labels[second],noHistory:shortcut.map(i=>labels[i]),best:best.map(i=>labels[i]),
  before:best.includes(first),after:best.includes(second),reasons:routes.map(({name,prior,ids,amount,total,minutes,blocks})=>({name,prior,ids,amount,total,minutes,blocks}))}
}
export function receipt(n,p,first,second){
 return JSON.stringify({trial:'Stage Door / dispatch trial / 1',job:JSON.parse(pack(p)),choices:score(n,p,first,second)},null,2)+'\n'
}
export function audit(n,text){
 need(typeof text==='string'&&text.length<8192)
 const {job,choices:c}=JSON.parse(text),p=unpack(JSON.stringify(job,null,2)+'\n')
 const a=labels.indexOf(c.first),b=labels.indexOf(c.second)
 need(receipt(n,p,a,b)===text.replace(/\r\n/g,'\n'))
 return score(n,p,a,b)
}
