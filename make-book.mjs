// Two handoffs for a worked example. Neither is a provider recording.
import {create,step,encode,explain} from './site/book.mjs'
import {writeFileSync} from 'node:fs'
const first=create([['A1','GALA','CUE',240],['B6','OTHER','CUE',900],['C7','GALA','INK',250]],['open','DECK','GALA','CUE',510,30,2])
const next=step(step(step(first,['read']),['post']),['open','SPIKE','GALA','CUE',1,30,1])
const end=step(next,['read'])
for(const [file,data] of [['showbook-first.json',encode(first)],['showbook-next.json',encode(next)],['showbook-audit.txt',explain(end)]]){
 writeFileSync(new URL('./site/'+file,import.meta.url),data)
}
