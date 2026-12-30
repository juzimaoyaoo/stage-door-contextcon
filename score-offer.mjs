// Local file count, never an estimate of how many distinct people took part.
import {readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {seal,audit} from './site/offer.mjs'
export function summarize(paths){
 const d=seal(JSON.stringify(JSON.parse(readFileSync(new URL('./site/night.json',import.meta.url),'utf8'))))
 const out={files:paths.length,unreadableOrInconsistent:0,matchingFirstAnswers:0,differentFirstRecords:0,correctInitialCeiling:0,correctSlips:0,correctRecoveredCeiling:0,allThree:0,allThreeWithin60s:0,firstMissThenSuccessfulPractice:0}
 const seen=new Set()
 for(const file of paths){
  try{
   const stat=statSync(file)
   if(!stat.isFile()||stat.size>4096)throw Error('Size')
   const {first:f,last:l}=audit(d,readFileSync(file,'utf8'))
   const key=JSON.stringify(f)
   if(seen.has(key)){out.matchingFirstAnswers++;continue}
   seen.add(key);out.differentFirstRecords++
   out.correctInitialCeiling+=Number(f.desk)
   out.correctSlips+=Number(f.match)
   out.correctRecoveredCeiling+=Number(f.price)
   out.allThree+=Number(f.exact)
   out.allThreeWithin60s+=Number(f.onTime)
   out.firstMissThenSuccessfulPractice+=Number(!f.exact&&l.exact)
  }catch{out.unreadableOrInconsistent++}
 }
 return out
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const files=process.argv.slice(2)
 if(!files.length)throw Error('Pass one or more first-and-latest JSON files.')
 const result=summarize(files)
 console.log('Different first records only. Identity, prior exposure, assistance and authorship are unknown.')
 console.log(JSON.stringify(result,null,2))
 if(result.unreadableOrInconsistent)process.exitCode=1
}
