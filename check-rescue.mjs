import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {decide,examples} from './site/engine.mjs'
import {rules} from './site/house.mjs'
const code=read('site/library.html','utf8').split('function rehearse')[1].split('const getR')[0]
const test=Function('decide','rules','return function rehearse'+code)(decide,rules)
let count=0
for(const x of examples.concat([30,29].flatMap(minutes=>[500,501].flatMap(amount=>[750,751].map(total=>({minutes,amount,quotes:1,prior:total-amount,sign:false})))))){
 const ref=(x.minutes<30?1:0)|(x.amount>500&&x.quotes<2?2:0)|(x.amount+x.prior>750&&!x.sign?4:0)
 for(let mask=0;mask<8;mask++){
  const {path,minimum}=test(x,mask)
  assert.equal(minimum,ref)
  assert.equal(path.result==='Release',(ref&~mask)===0)
  assert.equal(path.trace.reduce((m,t,i)=>m+(t.stop?1<<i:0),0),ref&~mask)
  count++
 }
}
console.log(count,'order combinations verified')
