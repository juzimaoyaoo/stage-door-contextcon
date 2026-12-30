// Local protocol exercise. Run copies of the original role script in distinct
// temporary trees. The copied transport is a local IPC stub, with no SDK.
import {fork} from 'node:child_process'
import {realpathSync,readFileSync,writeFileSync,copyFileSync,existsSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import A from 'node:assert/strict'
const dir=mkdtempSync(join(realpathSync(tmpdir()),'stage-roles-'))
const fixture=JSON.parse(readFileSync(new URL('./site/relay.json',import.meta.url)))
const roles=['request','amend','review']
const memory=[...fixture.runs[2].output.policies]
const files=new Map()
const ns='local16'
const stub=`
import A from 'node:assert/strict'
export async function connect(){
 A(process.send)
 A(process.permission)
 const calls=[]
 return {
   calls,
   run:async(name,args)=>new Promise(resolve=>{
    calls.push({name})
    process.once('message',resolve)
    process.send({name,args})
   }),
   close:async()=>process.disconnect()
 }
}
`
const normalized=calls=>calls.map(c=>c.name).filter((x,i,a)=>x!=='conversation_get'||a[i-1]!==x)
async function role(i,fault='none'){
 const alias=roles[i]
 const top=join(dir,alias+'-'+fault),cwd=join(top,'client'),output=join(top,'vault')
 mkdirSync(join(cwd,'site'),{recursive:true});mkdirSync(output)
 for(const f of ['relay.mjs','site/revision.mjs','site/engine.mjs','site/house.mjs']){
  const source=new URL('./'+f,import.meta.url)
  copyFileSync(source,join(cwd,f))
  A.deepEqual(readFileSync(source),readFileSync(join(cwd,f)))
 }
 writeFileSync(join(cwd,'me.mjs'),stub)
 const target=join(output,ns+'-'+alias+'.json')
 const calls=[]
 let message=null
 const child=fork(join(cwd,'relay.mjs'),[alias,ns],{cwd,env:{},execArgv:['--permission','--allow-fs-read='+cwd,'--allow-fs-read='+output,'--allow-fs-write='+output],stdio:['ignore','ignore','pipe','ipc']})
 let err=''
 child.stderr.on('data',b=>err+=b)
 const key='local-'+alias
 const code=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{child.kill();reject(Error('Local transport timeout'))},6000)
  child.once('exit',c=>{clearTimeout(timer);resolve(c)})
  child.once('error',reject)
  child.on('message',({name,args})=>{
   try{
    calls.push({name})
    A.equal(args.agent_id,'stagedoor:'+alias)
    if(name==='conversation_create'){
     A.equal(args.title,'Spot '+ns+' SD113 Encore Finch '+alias)
     child.send({id:key})
     return
    }
    A.equal(args.conversation_id,key)
    if(name==='context_search'){
     A.equal(args.force_source,'memory');A.equal(args.limit,12)
     const second=args.query.endsWith('revision 2 ledger pointer ')
     const hits=memory.filter(line=>args.query.startsWith('STAGE07-')?line.startsWith('STAGE07-'):line.startsWith(args.query))
     A.equal(hits.length,args.query.startsWith('STAGE07-')?3:1)
     if(i===2&&second&&fault==='missing')hits.length=0
     if(i===2&&second&&fault==='unclear')hits.push(args.query+'other')
     if(i===2&&fault==='rules'&&hits.length===3)hits.pop()
     child.send({results:{memory:hits.map(memory=>({memory}))}})
    }else if(name==='artifact_put'){
     A(i<2);A.equal(args.filename,'SD113-r'+(i+1)+'.json')
     const locator='local-doc-'+i
     files.set(locator,args.content_base64)
     child.send({content_hash:locator})
    }else if(name==='artifact_get'){
     A(files.has(args.content_hash))
     const bad=fault==='stale'&&args.content_hash==='local-doc-1'
     child.send({content_base64:files.get(bad?'local-doc-0':args.content_hash)})
    }else if(name==='memory_add'){
     A(i<2);A(args.text.endsWith('local-doc-'+i));memory.push(args.text);child.send({})
    }else if(name==='conversation_add_message'){
     A(!message);message={input:args.input,output:args.output};child.send({})
    }else if(name==='conversation_get'){
     A(message);A(args.include_messages);child.send({messages:[message]})
    }else throw Error('Unrecognized request')
   }catch(e){child.kill();reject(e)}
  })
 })
 if(fault==='none'){
  A.equal(code,0,err)
  const r=JSON.parse(readFileSync(target))
  A.deepEqual(r.output,fixture.runs[i].output)
  A.deepEqual(r.calls,calls)
  A.deepEqual(normalized(calls),normalized(fixture.runs[i].calls))
  return calls.length
 }
 A.equal(code,1,err)
 A(!existsSync(target)&&!message)
 return calls.length
}
try{
 const counts=[]
 for(let i=0;i<3;i++)counts.push(await role(i))
 A.equal(files.size,2)
 A.equal(memory.length,5)
 const stops=[]
 for(const fault of ['missing','unclear','stale','rules'])stops.push(await role(2,fault))
 A.deepEqual(stops,[4,4,5,6])
 console.log('PASS original role code in 3 separate temporary trees. All outputs and operations matched after collapsing repeated polls. Fixture IPC events',counts.join('/'),'. Four additional reviewer runs stopped before writing at',stops.join('/'),'. No service access.')
}finally{rmSync(dir,{recursive:true,force:true})}
