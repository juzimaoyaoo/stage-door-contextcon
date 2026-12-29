import {readFileSync} from 'node:fs'
import {record} from './site/handoff.mjs'
import {casebook,report} from './site/casebook.mjs'
import {pathToFileURL} from 'node:url'
const read=name=>readFileSync(new URL('./site/'+name,import.meta.url),'utf8')
const load=name=>JSON.parse(read(name+'.json'))
export const data={rows:JSON.parse(read('data.js').slice('window.ledger='.length)),record,
   night:load('night'),artifact:load('SD-107'),relay:load('relay'),measured:load('measured')}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 process.stdout.write(report(casebook(data)))
}
