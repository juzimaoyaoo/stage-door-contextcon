import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
export async function connect(){
 const c=new Client({name:'stage-door',version:'1.0.0'})
 if(!process.env.MEKO_KEY||!process.env.MEKO_PACK)throw Error('Set MEKO_KEY and MEKO_PACK in environment')
 await c.connect(new StreamableHTTPClientTransport(new URL('https://mcp.mekodata.ai/mcp'),{requestInit:{headers:{Authorization:'Bearer '+process.env.MEKO_KEY}}}))
 return toolsFor(c,process.env.MEKO_PACK)
}
export function toolsFor(c,pack){
 const agent_id='stagedoor:front-office'
 const calls=[]
 async function run(name,args={}){
  const t=Date.now()
  let r=await c.callTool({name,arguments:{agent_id,datapack_id:pack,...args}})
  let obj=JSON.parse(r.content[0].text)
  if(r.isError||obj.error)throw Error(name+' '+String(obj.error||'request failed'))
  calls.push({name,ms:Date.now()-t});return obj
 }
 return {run,calls,close:()=>c.close()}
}
