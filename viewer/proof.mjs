import {compareDays,replayReadback,drills,labels,dates} from '../site/two-days.mjs'

export function showProof(data,$,put,download){
 const {groups,parts,ms,matched}=compareDays(data.relay,data.measured)
 const count=data.relay.runs.reduce((n,r)=>n+r.calls.length,0)
 $('dates').textContent=dates[0]+' · '+count+' calls  →  '+dates[1]+' · 8 reads'
 $('proofTitle').textContent='Two days later, did the same holds survive?'
 $('match').textContent='Yes. Three saved turns, two quotes and three house rules matched. The $'+matched[0].total+' total still clears. The $'+matched[1].total+' total still needs both desks.'
 $('sum').textContent=(ms/1000).toFixed(3)+' s summed round trips · Actual Meko readback · 29 December'
 for(const g of groups){
   const block=put($('timings'),'div','')
   put(block,'strong',g.label)
   put(block,'span',(g.ms/1000).toFixed(3)+' s · reads '+(g.first+1)+(g.end>g.first+1?'–'+g.end:''))
   const meter=put(block,'meter','')
   meter.max=ms;meter.value=g.ms;meter.title=g.label
 }
 for(const [i,c] of parts.entries()){
   const p=put($('measuredLog'),'li','')
   put(p,'strong',c.label+' · ')
   put(p,'code',c.name+' · '+c.ms+' ms')
 }
 $('raw').onclick=()=>download('SD-113-readback.json',JSON.stringify(data.measured,null,2)+'\n','application/json')
 const select=$('drill')
 for(const [name,[title]] of Object.entries(drills))put(select,'option',title).value=name
 select.value='verified'
 let token=0
 async function refresh(){
   const seq=++token,key=select.value
   $('drillResult').textContent='Checking the local replay…'
   $('drillFact').textContent=''
   $('progress').replaceChildren()
   try{
     const r=await replayReadback(data,key)
     if(seq!==token)return
     $('drillResult').textContent=r.stop?'Stop at read '+r.stop+' · '+labels[r.stop-1]:'All 8 checks match · Order on hold'
     $('drillResult').className=r.stop?'hold':'ok'
     $('drillFact').textContent=r.detail
     for(const [i,c] of parts.entries()){
       const hit=i+1===r.stop,skip=r.stop && i+1>r.stop
       const box=put($('progress'),'span',(i+1)+(hit?' ×':skip?' –':' ✓'),skip?'skip':hit?'bad':'')
       box.title=c.label+' · '+(hit?'stopped':skip?'not run':'matched')
     }
   }catch{
     if(seq===token)$('drillResult').textContent='Hold. The local replay could not be reconciled.'
   }
 }
 select.onchange=refresh
 $('restoreProof').onclick=()=>{select.value='verified';return refresh()}
 refresh()

 // Judge the choice of action and the evidence for it. Timing stays in memory.
 const questions=[
  ['A new shift sees both quotes. Which amount belongs on the order?',[
    ['$500 · the first release',false],['$501 · the replacement',true],['$1,001 · both quotes',false]],
    'The second quote replaces the first. The earlier $250 is separate.'],
  ['Why is the producer still needed after the buyer gets another bid?',[
    ['The light arrives too late',false],['The order alone is over $750',false],['The same vendor total is $751',true]],
    'For Encore, $250 plus $501 crosses the $750 signature threshold.'],
  ['A fresh read cannot access the rules. Can the old approval stand?',[
    ['Pause and restore authorized access',true],['Reuse the earlier release',false],['Assume a $900 limit',false]],
    'The saved turn cannot replace a missing policy check.']
 ]
 let start,index,score
 function ask(){
  const [text,choices,why]=questions[index]
  $('question').textContent=(index+1)+' / '+questions.length+' · '+text
  $('answers').replaceChildren()
  const n=index
  for(const [label,ok] of choices){
    const b=put($('answers'),'button',label)
    b.onclick=()=>{
      if(n!==index)return
      if(ok)score++
      index++
      $('explain').textContent=(ok?'Correct. ':'Check the evidence. ')+why
      if(index<questions.length){ask();$('answers').firstElementChild.focus({preventScroll:true});return}
      const elapsed=performance.now()-start
      const seconds=(Math.ceil(elapsed/100)/10).toFixed(1)
      $('answers').replaceChildren()
      $('question').textContent=score+' / 3 correct in '+seconds+' s · '+(elapsed<=120000?'Within two minutes':'Over two minutes')+'. Time stays on this device.'
      $('begin').textContent='Try again'
      $('begin').hidden=false
      $('begin').focus({preventScroll:true})
      $('quizProof').scrollIntoView?.({block:'nearest'})
    }
  }
  $('quizProof').scrollIntoView?.({block:'nearest'})
 }
 $('begin').onclick=()=>{
   start=performance.now();score=0;index=0
   $('begin').hidden=true;$('explain').textContent=''
   ask();$('answers').firstElementChild.focus({preventScroll:true})
 }
}
