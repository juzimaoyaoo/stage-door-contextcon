import {decide} from './engine.mjs'

/** A closed rehearsal ledger. Missing or conflicting evidence must stop the run.
 * For a production ledger the close manifest would need independent authentication.
 */
export function reconstruct(manifest, rows, ticket, rules) {
 const seen = new Map()
 const valid=s=>typeof s==='string'&&s.length>0&&s===s.trim()
 if(manifest?.closed!==true || !valid(manifest.show)||!valid(manifest.vendor)|| !Array.isArray(manifest.ids) || !manifest.ids.length ||
   !manifest.ids.every(valid)||new Set(manifest.ids).size!==manifest.ids.length) throw Error('Unconfirmed shift close.')
 if(!valid(ticket.ticket)||ticket.show!==manifest.show || ticket.vendor!==manifest.vendor || ticket.currency!=='USD' ||
   'prior' in ticket) throw Error('Wrong shift, vendor, currency or prefilled prior')
 let ignored=0,duplicates=0
 for(const row of rows) {
   if(!valid(row.id)||!valid(row.show)||!valid(row.vendor)||row.id===ticket.ticket)
     throw Error('Invalid receipt identity.')
   if(row.show!==ticket.show || row.vendor!==ticket.vendor){
     if(manifest.ids.includes(row.id))throw Error('Receipt identity conflict. Check which show and vendor own '+row.id+'.')
     ignored++;continue
   }
   if(!manifest.ids.includes(row.id)||row.id===ticket.ticket||row.currency!=='USD'||
     row.status!=='posted'||!Number.isSafeInteger(row.amount)||row.amount<=0)
     throw Error('Unexpected or invalid receipt.')
   if(seen.has(row.id)){
     if(seen.get(row.id)!==row.amount) throw Error('Conflicting copies.')
     duplicates++
   }
   seen.set(row.id,row.amount)
 }
 if(seen.size!==manifest.ids.length) throw Error('Receipt missing. Hold for review.')
 const prior=Array.from(seen.values()).reduce((x,y)=>x+y,0)
 if(!Number.isSafeInteger(prior+ticket.amount)) throw Error('Total out of range')
 const check=decide({...ticket,prior},rules)
 return {ids:[...seen.keys()].sort(),prior,ignored,duplicates,total:prior+ticket.amount,...check}
}
