import {checkedRules} from './house.mjs'
export const examples=[
 ['Backdrop rental','North',520,1,70,0,false,'Quotes'],
 ['Haze fluid','Vale',310,1,70,465,false,'Sign off'],
 ['Chorus scarves','Hatch',500,1,30,250,false,'Release'],
 ['Ticket paper','Type',110,1,26,0,false,'Delivery'],
 ['Spare headset','North',590,2,42,0,false,'Release'],
 ['Light gels','Vale',380,1,30,465,true,'Release'],
 ['Rolling riser','Lift',745,2,16,210,false,'Delivery'],
 ['Music stands','Loop',501,1,30,0,false,'Quotes'],
 ['Wardrobe repair','Hatch',289,1,88,500,false,'Sign off'],
 ['Paint touch-up','North',40,1,39,700,false,'Release'],
 ['Flooring','Lift',612,2,31,196,true,'Release'],
 ['Seat numbers','Type',82,1,28,110,false,'Delivery']
].map(([item,vendor,amount,quotes,minutes,prior,sign,expected],i)=>({ticket:'SD-'+(101+i),item,vendor,amount,quotes,minutes,prior,sign,expected}))
export function decide(x,rules){
 rules=checkedRules(rules)
 const rule=name=>rules.find(t=>t.startsWith('STAGE07-'+name+' |'))
 const cut=(k,p)=>Number(rule(k)?.match(p)?.[1])
 const cap=cut('CAP',/over \$(\d+)/),lead=cut('LEAD',/at least (\d+) minutes/),split=cut('SPLIT',/Above \$(\d+)/)
 if(![cap,lead,split].every(v=>v>0&&isFinite(v)))throw Error('Missing policy evidence. Hold for manual review.')
 if(![x.amount,x.prior,x.minutes,x.quotes].every(Number.isSafeInteger)||!Number.isSafeInteger(x.amount+x.prior)||x.minutes<0||x.amount<=0||x.quotes<=0||x.prior<0||typeof x.sign!=='boolean')throw Error('Invalid ticket')
 let trace=[]
 function check(desk,key,seen,stop,reason,next){
  trace.push({desk,policy:rule(key),seen,stop,reason,next})
 }
 check('Stage manager','LEAD',x.minutes+' min before curtain',x.minutes<lead,'The crew needs '+lead+' minutes to set up.','Bring delivery forward by '+Math.max(0,lead-x.minutes)+' minutes.')
 check('Buyer','CAP','$'+x.amount+' with '+x.quotes+' quote'+(x.quotes===1?'':'s'),x.amount>cap&&x.quotes<2,'Orders above $'+cap+' need two quotes.','Collect one more independent quote.')
 check('Producer','SPLIT','$'+x.prior+' + $'+x.amount+' = $'+(x.amount+x.prior)+(x.sign?' · signed':' · unsigned'),x.amount+x.prior>split&&!x.sign,'Spending above $'+split+' per vendor for this show needs a producer signature.','Get producer sign-off on the combined amount.')
 const k=trace.findIndex(t=>t.stop)
 return {result:k<0?'Release':['Delivery','Quotes','Sign off'][k],trace}
}
