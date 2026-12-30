// Child process. No imports of the controller, examples, evidence or expected answers.
import {readShift,drive} from '../site/reader.mjs'
let reader
if(!process.permission||process.permission.has('fs.write')||process.permission.has('child')||
   process.permission.has('fs.read',__dirname+'/relay.json')||process.permission.has('fs.read',__dirname+'/measured.json'))throw Error('Use the restricted runner.')
process.on('message',msg=>{
 if(!reader)reader=readShift(msg.brief)
 const reply=drive(reader,msg.response)
 process.send(reply,()=>{if(!reply.request)process.disconnect()})
})
