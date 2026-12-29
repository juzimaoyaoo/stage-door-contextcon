// Optional integration test using the actual MCP client/server, no HTTP or secrets.
import assert from 'node:assert/strict'
import {Server} from '@modelcontextprotocol/sdk/server/index.js'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js'
import {CallToolRequestSchema} from '@modelcontextprotocol/sdk/types.js'
import {fixture,input,server} from './check-recheck.mjs'
import {reconcileMeko} from './recheck.mjs'
import {toolsFor} from './me.mjs'
const [a,b]=InMemoryTransport.createLinkedPair()
const app=new Server({name:'synthetic-stage',version:'1.0'},{capabilities:{tools:{}}})
const client=new Client({name:'stage-door',version:'1.0.0'})
const f=fixture()
const testServer=server(f)
app.setRequestHandler(CallToolRequestSchema,async req=>{
 const {name,arguments:args}=req.params
 assert.equal(args.datapack_id,'test-datapack')
 const result=await testServer.run(name,args)
 return {content:[{type:'text',text:JSON.stringify(result)}]}
})
try{
 await app.connect(a)
 await client.connect(b)
 const tools=toolsFor(client,'test-datapack')
 const outcome=await reconcileMeko(tools,input)
 assert.equal(outcome.matchedTitles,3)
 assert.deepEqual(outcome.decisions.map(t=>t.blocks),[[],['Buyer','Producer']])
 assert.equal(tools.calls.length,8)
 f.docs[1].amount=500
 await assert.rejects(reconcileMeko(tools,input),/Artifact/)
 assert.equal(tools.calls.length,15)
 assert.deepEqual(f.calls,tools.calls.map(c=>c.name))
 console.log('PASS MCP SDK linked transport · 8 reads reconciled, wrong price stopped at read 7. In-memory server, no HTTP.')
}finally{await client.close();await app.close()}
