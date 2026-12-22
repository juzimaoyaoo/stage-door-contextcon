export const rules=[
 'STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.',
 'STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.',
 'STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.'
]

// The rehearsal is pinned to a published revision. A similar-looking memory
// cannot silently change a threshold. Accept identical copies in any order.
export function checkedRules(hits) {
 if(!Array.isArray(hits))throw Error('No policy search results.')
 const found=new Set()
 for(const line of hits){
  if(typeof line!=='string')throw Error('Unreadable policy evidence.')
  if(!/^STAGE07-/i.test(line.trim()))continue
  if(!rules.includes(line))throw Error('Policy conflict. Ask the producer to verify the active revision.')
  found.add(line)
 }
 if(found.size!==rules.length)throw Error('Missing policy evidence. Hold for manual review.')
 return [...found]
}
Object.freeze(rules)
