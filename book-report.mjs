// Read-only independent replay of the same local rehearsal format.
import {readFileSync,statSync} from 'node:fs'
import {load,explain,LIMIT} from './site/book.mjs'
try{
 const input=process.argv[2]
 if(process.argv.length!==3||!statSync(input).isFile()||statSync(input).size>LIMIT)throw new Error()
 process.stdout.write(explain(load(readFileSync(input,'utf8'))))
}catch{console.error('No decision. Provide one intact Stage Door show book in its original JSON format.');process.exitCode=1}
