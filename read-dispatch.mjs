import {audit} from './site/dispatch.mjs'
import {readFileSync} from 'node:fs'
const n=JSON.parse(readFileSync(new URL('./site/night.json',import.meta.url)))
if(process.argv.length<3){console.error('Usage: node read-dispatch.mjs trial.json [trial2.json]');process.exitCode=1}
for(const path of process.argv.slice(2)){
 try{
  const s=audit(n,readFileSync(path,'utf8'))
  console.log(JSON.stringify({path,...s}))
 }catch{
  process.exitCode=1
  console.error('Could not replay trial '+path)
 }
}
