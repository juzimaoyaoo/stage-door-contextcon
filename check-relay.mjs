import fs from 'node:fs'
import assert from 'node:assert/strict'
import {verifyPackage,review,simulate,orderAt} from './site/revision.mjs'
import {rules} from './site/house.mjs'
const sample=JSON.parse(fs.readFileSync('site/relay.json'))
const [a,b]=verifyPackage(sample)
assert.deepEqual([a.total,b.total,a.blocks,b.blocks],[750,751,[],['Buyer','Producer']])
let checks=0,invalid=0
for(const missing of [false,true])for(const quote of [false,true])for(const signed of [false,true]){
 const result=simulate(sample,{missing,quote,signed})
 assert.deepEqual(result.blocks,missing?['Recover revision 2']:[...quote?[]:['Buyer'],...signed?[]:['Producer']])
 checks++
}
for(let amount=492;amount<=508;amount++)for(let prior=242;prior<=258;prior++)for(const quotes of [1,2])for(const sign of [true,false])for(const minutes of [29,30,31]){
 const [item]=review([{...orderAt(1),amount,prior,quotes,sign,minutes}],1,rules)
 const blocks=[]
 if(minutes<30)blocks.push('Stage manager')
 if(amount>500&&quotes===1)blocks.push('Buyer')
 if(amount+prior>750&&!sign)blocks.push('Producer')
 assert.deepEqual(item.blocks,blocks)
 checks++
}
for(const change of [p=>p.runs.pop(),p=>p.runs.reverse(),p=>p.independentSessions=false,p=>p.runs[0].output.amount++,p=>p.runs[2].output.decisions[1].blocks.pop(),p=>p.runs[2].output.policies.pop(),p=>p.runs[2].output.input[0].vendor='Other',p=>p.runs[2].output.policies[1]+=' changed',p=>p.runs[0].calls[0].ms=-1,p=>p.runs[2].calls.splice(4,1),p=>p.runs[0].calls[1].extra=1,p=>p.simulation=false,p=>p.runs[0].calls.splice(4),p=>p.runs[1].output.replaces=null]){
 const p=structuredClone(sample)
 change(p)
 assert.throws(()=>verifyPackage(p))
 invalid++
}
for(const doc of [[orderAt(1)],[orderAt(2)],[orderAt(1),orderAt(1)],[orderAt(1),{...orderAt(2),show:'Other'}],[orderAt(1),{...orderAt(2),amount:0}]]){
 assert.throws(()=>review(doc,2,rules))
 invalid++
}
console.log('PASS',checks,'decisions including eight recovery states and',invalid,'invalid cases')
