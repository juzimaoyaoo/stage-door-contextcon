import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {data} from './read-audit.mjs'
import {casebook,report} from './site/casebook.mjs'
const original=JSON.stringify(data)
const book=casebook(data)
const expected=report(book)
assert.equal(expected,readFileSync('site/recorded-audit.txt','utf8'))
assert.deepEqual(book.summary,{orders:13,held:8,turns:43,calls:140,searches:22,ms:103345})
for(const t of book.tickets){
 assert.equal(t.facts.length,3)
 assert.equal(t.runs.flatMap(r=>r.calls).length,{'SD-102':23,'SD-107':21,'SD-113':36}[t.id]||6)
}
assert.equal(report(casebook({...data,rows:[...data.rows].reverse()})),expected)
const faults=[
 f=>f.rows.reverse().pop(),f=>f.rows.push(f.rows[0]),f=>f.rows[0].x.vendor='Other',
 f=>f.rows[0].trace[0].stop=true,f=>f.rows[6].recorded.reverse(),f=>f.rows[2].tools.reverse(),
 f=>f.rows[2].ms++,f=>f.rows[4].result='Sign off',f=>f.rows[3].recorded[0]='late',
 f=>f.night.ledger.receipts.shift(),f=>f.night.recorded.prior++,f=>f.night.review.reverse(),
 f=>f.night.ticket.item='Other',f=>f.artifact.actions[0].change.minutes++,f=>f.record.proof.calls.pop(),
 f=>f.record.proof.split++,f=>f.record.times['SD-108'].pop(),f=>f.relay.runs[1].output.amount--,
 f=>f.relay.runs[2].calls[0].name='artifact_get',f=>f.relay.runs[0].calls[1].ms=-1
]
for(const mutation of faults){
 const f=structuredClone(data);mutation(f);assert.throws(()=>casebook(f))
}
assert.equal(JSON.stringify(data),original)
console.log('PASS 13 orders · 39 current checks · 43 recorded message writes · 140 calls · 22 searches · '+faults.length+' broken records rejected.')
