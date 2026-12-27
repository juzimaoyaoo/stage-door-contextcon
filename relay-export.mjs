import fs from 'node:fs'
import assert from 'node:assert/strict'
import {verifyPackage} from './site/revision.mjs'
const tag=process.argv[2]
assert(/^[a-z0-9]{6,20}$/.test(tag||''))
const sessions=new Set()
const runs=['request','amend','review'].map(role=>{
 const r=JSON.parse(fs.readFileSync('../vault/'+tag+'-'+role+'.json'))
 assert(r.role===role && r.agent_id==='stagedoor:'+role && r.conversation_id)
 sessions.add(r.conversation_id)
 return {role,calls:r.calls,output:r.output}
})
assert.equal(sessions.size,3)
const capture={simulation:true,independentSessions:true,runs}
const result=verifyPackage(capture)
const payload=JSON.stringify(capture,null,2)+'\n'
assert(!/agent_id|conversation_id|content_hash|[a-f0-9]{24}|Bearer |https?:|\/Users\//i.test(payload))
fs.writeFileSync('site/relay.json',payload)
console.log(runs.map(r=>r.calls.length),result.map(x=>[x.amount,x.total,x.blocks]))
