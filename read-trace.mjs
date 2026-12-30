import {readFileSync} from 'node:fs'
import {document} from './site/witness.mjs'
const input=readFileSync(process.argv[2]||new URL('./site/night.json',import.meta.url),'utf8')
const copy=readFileSync(new URL('./site/night.json',import.meta.url),'utf8')
const data=JSON.parse(copy)
if(![copy.trim(),JSON.stringify(data)].includes(input.replace(/\r\n/g,'\n').trim()))throw Error('The file is not the bundled capture or its exact page export.')
process.stdout.write(document(data))
