// Deliberately separate from the review process. Compare the two reads before exporting.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {reconstruct} from './site/receipt.mjs'
const load=name=>JSON.parse(fs.readFileSync('../private/night-'+name+'.json'))
const a=load('close'),b=load('review')
assert(a.id && b.id && a.id!==b.id)
assert.deepEqual(a.data,b.data)
assert.deepEqual(reconstruct(b.data.manifest,b.data.receipts,b.ticket,b.applied),b.result)
const calls=r=>r.calls.map(({name,ms})=>({name,ms}))
const publish={simulation:true,distinctConversations:a.id!==b.id,ticket:b.ticket,ledger:b.data,policies:b.applied,recorded:b.result,close:calls(a),review:calls(b)}
fs.writeFileSync('site/night.json',JSON.stringify(publish,null,2)+'\n')
console.log('Meko rehearsal verified. Two conversations with matching receipt data,',a.calls.length+b.calls.length,'recorded calls.')
