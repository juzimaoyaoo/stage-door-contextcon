// The offline page contains its complete data snapshot. No SDK, HTTP, credentials
// or install is needed to open it. Rebuild after any evidence or viewer change.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {data} from './read-audit.mjs'
import {casebook,report} from './site/casebook.mjs'
const source=readFileSync('viewer/page.html','utf8')
const command=process.env.ESBUILD || './node_modules/.bin/esbuild'
const script=execFileSync(command,['viewer/controller.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
const html=source.replace('@@DATA@@',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('@@JS@@',()=>script)
const audit=report(casebook(data))
writeFileSync('site/review.html',html)
writeFileSync('site/recorded-audit.txt',audit)
console.log('Built offline viewer and recorded audit.')

const cold=execFileSync(command,['viewer/call.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
const small=JSON.stringify({relay:data.relay,measured:data.measured}).replaceAll('<','\\u003c')
writeFileSync('site/call.html',readFileSync('viewer/call.html','utf8').replace('@@RAW@@',()=>small).replace('@@SCRIPT@@',()=>cold))
const change=execFileSync(command,['viewer/change.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/change.html',readFileSync('viewer/change.html','utf8').replace('@@DATA@@',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('@@JS@@',()=>change))

import {source as verifyDock,packet} from './site/dock.mjs'
const rehearsal=packet(data)
verifyDock(rehearsal)
const dock=execFileSync(command,['viewer/dock.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/dock.html',readFileSync('viewer/dock.html','utf8').replace('@@DATA@@',()=>JSON.stringify(rehearsal).replaceAll('<','\\u003c')).replace('@@JS@@',()=>dock))

import {archive} from './site/book.mjs'
archive(data.night)
const book=execFileSync(command,['viewer/showbook.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/showbook.html',readFileSync('viewer/showbook.html','utf8').replace('@@NIGHT@@',()=>JSON.stringify(data.night).replaceAll('<','\\u003c')).replace('@@JS@@',()=>book))

import './make-book.mjs'

import {seal,tally} from './site/offer.mjs'
const night=JSON.stringify(data.night)
seal(night)
const companion=JSON.stringify(readFileSync('site/showbook.html','utf8')).replaceAll('<','\\u003c')
const offer=execFileSync(command,['viewer/offer.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/offer.html',readFileSync('viewer/offer.html','utf8').replace('@@NIGHT@@',()=>night.replaceAll('<','\\u003c')).replace('@@BOOK@@',()=>companion).replace('@@JS@@',()=>offer.replace('@@TALLY@@',tally(JSON.parse(companion)))))

const dispatch=execFileSync(command,['viewer/dispatch.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/dispatch.html',readFileSync('viewer/dispatch.html','utf8').replace('@@NIGHT@@',()=>night.replaceAll('<','\\u003c')).replace('@@JS@@',()=>dispatch))

import {pack as job} from './site/dispatch.mjs'
// The same three offers. Two successive one-dollar changes to prior spending.
for(const [key,vale,hatch] of [['silk',100,305],['rope',101,305],['brass',101,306]]){
 writeFileSync('site/job-'+key+'.json',job([185,70,355,35,160,24,vale,hatch]))
}

import {text as produceProof} from './site/crosscheck.mjs'
for(const [source,target] of [['reader-worker','reader'],['verify-worker','verify-handoff']]){
 const node=execFileSync(command,['viewer/'+source+'.mjs','--bundle','--platform=node','--format=cjs','--target=node24','--charset=utf8'],{encoding:'utf8'})
 // engine.mjs also exports twelve unrelated example orders. esbuild retains
 // their map call. Exclude only that declaration from the isolated reader.
 const clean=source==='reader-worker'?node.replace(/^var examples = \[\n(?:  \[.*\n){12}\]\.map\(.*\n/m,''):node
 if(source==='reader-worker'&&/var examples|Backdrop rental|orderAt\(/.test(clean))throw Error('Reader must be free of fixture values')
 writeFileSync('site/'+target+'.cjs',clean)
}
writeFileSync('site/proof.txt',produceProof(data))

const verdict=execFileSync(command,['viewer/verdict.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/index.html',readFileSync('viewer/verdict.html','utf8').replace('@@DATA@@',()=>small).replace('@@JS@@',()=>verdict))

const coldRead=execFileSync(command,['viewer/shift-test.mjs','--bundle','--platform=browser','--format=iife','--target=es2020','--charset=utf8'],{encoding:'utf8'})
writeFileSync('site/shift-test.html',readFileSync('viewer/shift-test.html','utf8').replace('@@RAW@@',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('@@APP@@',()=>coldRead))
