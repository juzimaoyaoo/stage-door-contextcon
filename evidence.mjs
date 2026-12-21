import fs from 'node:fs'
import assert from 'node:assert/strict'
import {checkpoint,checkTicket} from './site/chain.mjs'
const proof=JSON.parse(fs.readFileSync('../private/closed.json'))
const rows=JSON.parse(fs.readFileSync('site/data.js','utf8').split('window.ledger=')[1])
const order=rows.find(r=>r.x.ticket==='SD-107')
const times={}
for(const row of rows){
 checkTicket(row)
 const raw=JSON.parse(fs.readFileSync('../private/'+row.x.ticket+'.json','utf8'))
 assert.deepEqual(raw.calls.map(c=>c.name),row.tools)
 times[row.x.ticket]=raw.calls.map(c=>c.ms)
}
proof.actions.forEach((a,i)=>assert.deepEqual(a,checkpoint(order,proof.actions.slice(0,i),{desk:a.desk})))
const report=JSON.stringify({simulation:true,ticket:order.x,actions:proof.actions},null,2)
assert.equal(Buffer.byteLength(report),proof.artifactBytes)
const data=JSON.stringify({proof,times})
assert(!/mko_tkn_|@|https:|[a-f0-9]{8}-[a-f0-9]{4}-|\/Users\//.test(data))
fs.writeFileSync('site/handoff.mjs','export const record='+data+'\n')
fs.writeFileSync('site/SD-107.json',report)
console.log('Confirmed 12 traces plus restored approval and byte count.')
