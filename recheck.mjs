// Independent, optional readback. Dynamic import keeps offline tests free of SDK dependencies.
// The operator supplies a dispatch tag and three PRIVATE conversation locators. No vault reads.
import {pathToFileURL} from 'node:url'
import {reconcileMeko} from './site/reconcile-mcp.mjs'
export {reconcileMeko}
const roles=['request','amend','review']

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==3 || process.argv[2]!=='--live'){
   console.error('No request sent. For offline replay use node check-recheck.mjs. See README before using --live.')
   process.exitCode=2
 }else{
   let m
   try{
     const {connect}=await import('./me.mjs')
     m=await connect()
     const opts={tag:process.env.MEKO_TAG,ids:roles.map(role=>process.env['MEKO_'+role.toUpperCase()])}
     const result=await reconcileMeko(m,opts)
     console.log(JSON.stringify({mode:'live readback',...result,calls:m.calls},null,2))
   }catch{
     console.error('HOLD. Could not match the three turns, two artifacts and three policies. Check configuration or indexing. No release.')
     process.exitCode=1
   }finally{if(m)await m.close().catch(()=>{})}
 }
}
