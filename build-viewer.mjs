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
