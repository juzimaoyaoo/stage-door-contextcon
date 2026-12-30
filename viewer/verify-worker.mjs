import {fork} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {conditions,brief,transport,verify,text} from '../site/crosscheck.mjs'

const local=name=>join(__dirname,name)
const read=name=>readFileSync(local(name),'utf8')
function load(name){
 const raw=read(name),v=JSON.parse(raw)
 assert.equal(raw,JSON.stringify(v,null,2)+'\n','Use the original '+name)
 return v
}
const data={relay:load('relay.json'),measured:load('measured.json')}
const script=local('reader.cjs')
function isolated(which,fixture=data.relay){
 return new Promise((resolve,reject)=>{
  const child=fork(script,[],{execArgv:['--permission','--allow-fs-read='+script],cwd:__dirname,env:{},stdio:['ignore','ignore','inherit','ipc']})
  const timer=setTimeout(()=>{child.kill();reject(Error('Review timed out'))},4500)
  const events=[]
  let answer
  child.once('error',reject)
  child.once('exit',code=>{
   clearTimeout(timer)
   if(code||!answer)return reject(Error('Incomplete local review. Use Node.js 24 or newer.'))
   resolve({which,events,...answer})
  })
  child.on('message',s=>{
   try{
    assert(!answer)
    if(!s.request){answer=s;return}
    const response=transport(fixture,which,s.request,events.length)
    events.push({request:s.request,response})
    child.send({response})
   }catch(e){child.kill();reject(e)}
  })
  child.send({brief:brief(which)})
 })
}
async function main(){
 assert(Number(process.versions.node.split('.')[0])>=24,'Use Node.js 24 or newer')
 const source=read('reader.cjs')
 // No imported fixtures, answer constants or stored verdict for this job.
 assert(!/orderAt\(|(?:^|[^0-9])(?:501|751|250)(?:[^0-9]|$)|SD-113|relay\.runs|matchedTurns|verified package|example:|require\(/i.test(source),'Unexpected data in the restricted reader')
 const check=verify(data)
 for(const k of conditions){
  const result=await isolated(k)
  assert.deepEqual(result,check[k])
 }
 // A different, clearly synthetic order in a separate fifth child. Give it
 // no reviewer output and require it to compute a genuinely different result.
 const probe=structuredClone(data.relay)
 delete probe.runs[2].output.input
 delete probe.runs[2].output.decisions
 for(const {output} of probe.runs.slice(0,2)){
  output.amount=output.version===1?413:448
  output.prior=189
  output.minutes=29
 }
 const control=await isolated('archive',probe)
 const latest=control.result.decisions.at(-1)
 assert.deepEqual([latest.amount,latest.total,latest.blocks],[448,637,['Stage manager']])
 assert.equal(text(data),read('proof.txt'),'Packaged report mismatch')
 process.stdout.write(text(data))
 console.error('PASS 4 isolated comparisons + 1 unseen synthetic control · 637 USD · Stage manager. Zero service requests.')
}
main().catch(e=>{console.error('STOP · '+e.message);process.exitCode=1})
