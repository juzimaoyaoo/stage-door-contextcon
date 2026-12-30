import {archive,parseRows,order,create,step,load,encode,compare,explain,LIMIT} from '../site/book.mjs'
const $=id=>document.getElementById(id)
const put=(id,text)=>$(id).textContent=text
const hidden=(id,value)=>$(id).hidden=!!value
const add=(el,type,text,cls)=>{
 const next=document.createElement(type)
 if(text)next.textContent=text
 if(cls)next.className=cls
 el.append(next)
 return next
}
function desk(archive){
 const controls=['ticket','show','vendor','amount','minutes','quotes']
 let b=null,fields=[],frozen=false,busy=false,version=0,paused=false
 const warn=msg=>put('alert',msg)
 const blocked=()=>frozen||busy||paused
 const reminder=()=>{
  $('checked').checked=false
  put('formWarning','')
  put('entryCount',fields.length+' / 24')
  $('add').disabled=fields.length>=24
 }
 function row(values=['',$('show').value,$('vendor').value,'']){
  if(blocked()||b||fields.length>=24)return
  const wrap=add($('rows'),'div')
  const inputs=['Receipt','Show','Vendor','USD'].map((name,i)=>{
   const el=add(add(wrap,'label',name),'input')
   el.autocomplete='off';el.maxLength=i===3?5:16
   el.spellcheck=false;el.value=String(values[i]);el.oninput=reminder
   if(i===3)el.inputMode='numeric'
   return el
  })
  fields.push(inputs)
  const btn=add(wrap,'button','×')
  btn.setAttribute('aria-label','Remove this receipt')
  btn.onclick=()=>{
   if(blocked()||b)return
   fields=fields.filter(one=>one!==inputs)
   wrap.remove();reminder()
  }
  reminder()
 }
 function replace(rows){
  fields=[];$('rows').replaceChildren()
  rows.forEach(row);reminder()
 }
 function request(values){
  controls.forEach((id,i)=>$(id).value=values[i])
  reminder()
 }
 function show(view){
  hidden('form',view!=='form');hidden('desk',view!=='desk')
  $('choose').disabled=blocked()||!!b&&view==='form'
 }
 function focus(id){$(id).focus({preventScroll:true});window.scrollTo(0,0)}
 function message(text){warn('');put('message',text)}
 function guard(action,session=b){
  return ()=>{
   if(blocked()||session!==b||b&&$('desk').hidden)return
   try{action()}catch(e){warn(e.message)}
  }
 }
 function advance(cmd,info='',top=false){
  b=b?step(b,cmd):create(initial(),cmd)
  render(info,top)
 }
 const initial=()=>fields.map(inputs=>order([...inputs.map(el=>el.value),'0','1']).slice(1,5))
 const names=(text,yes)=>text.length?'Hold for '+text.join(' + '):yes?'Clear in rehearsal':'Would clear'
 function ledger(id,rows,x){
  const host=$(id);host.replaceChildren()
  for(const [ticket,show,vendor,amount] of rows){
   const hit=x&&x.show===show&&x.vendor===vendor
   const line=add(host,'article','',hit?'included':'')
   add(line,'b',ticket+' · '+show+' / '+vendor)
   add(line,'strong','$'+amount)
   if(x)add(line,'small',hit?'Counted once':x.show!==show?'Excluded · different show':'Excluded · another vendor')
  }
  if(!rows.length)add(host,'div','Opening list confirmed empty.','caption')
 }
 function save(text,type,ext){
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([text],{type}))
  a.href=url;a.download='Rehearsal-'+b.x.ticket+'-step-'+b.state.steps.length+'.'+ext
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 function render(info='',top=false){
  show('desk');message(info)
  const {x,state,posted,restored,active,trace,revision,count}=b
  const total=x.amount+x.prior
  put('where','Order '+count+' of 12 · Version '+revision+' / '+x.ticket)
  put('name',x.show+' · '+x.vendor+' · $'+x.amount)
  put('request',x.minutes+' minutes before curtain · '+x.quotes+' quote'+(x.quotes>1?'s':'')+' · '+(x.sign?'Simulated sign-off recorded':'Unsigned'))
  hidden('analysis',!restored);hidden('loss',restored)
  $('save').onclick=guard(()=>save(encode(b),'application/json','json'))
  $('audit').onclick=guard(()=>save(explain(b),'text/plain;charset=utf-8','txt'))
  $('recover').onclick=guard(()=>{if(!restored)advance(['read'],'Earlier bills restored. Check both columns before taking action.',true)})
  $('trail').replaceChildren()
  state.log.forEach(([id,n,text],i)=>{
   const line=add($('trail'),'article')
   add(line,'span',(i+1)+'. '+id+' v'+n,'tiny');add(line,'span',text)
  })
  if(restored){
   const {lost,full,ids,change}=b.compare
   put('fake','$'+x.amount)
   put('alone',names(lost,false))
   put('true','$'+total)
   put('actual',names(full,true))
   $('effect').setAttribute('data-hold',String(full.length>0))
   put('impact',change==='same'?'The same desks would be involved.':change==='false'?'Without the earlier bills this would have cleared too soon.':'The order would still wait, but the producer would be left out.')
   put('math','$'+x.prior+' earlier + $'+x.amount+' now = $'+total+' for '+x.vendor+' on '+x.show+'.')
   const prior=state.ledger.filter(r=>r[0]!==x.ticket)
   ledger('list',prior,x)
   put('scope',ids.length+' of '+prior.length+' earlier receipts counted. '+(posted?'This posted order enters the next review once.':'This order has not been posted.'))
   put('state',b.status)
   $('checks').replaceChildren()
   const fixes=[['setup','Move delivery to 30 min'],['bid','Record second quote'],['approve','Simulate sign-off on $'+total]]
   trace.forEach((v,i)=>{
    const part=add($('checks'),'article','','check')
    add(part,'b',v.desk+' · '+(v.stop?'Hold':'Clear'),v.stop?'hold':'pass')
    add(part,'p',v.seen)
    add(part,'p',['Delivery must be at least 30 minutes early.','Above $500, two independent quotes are required.','Above $750 across this show and vendor, the producer signs.'][i])
    if(v.stop){
     const [cmd,label]=fixes[i]
     add(part,'button',label).onclick=guard(()=>advance([cmd]))
    }
   })
   hidden('revise',posted||revision>=5||b.remaining<6)
   $('edit').open=false;$('price').value='';put('badPrice','')
   $('change').onclick=guard(()=>{
    const s=$('price').value
    if(!/^[1-9]\d{0,4}$/.test(s)||Number(s)===x.amount){put('badPrice','Choose a different amount, 1 to 99999.');return}
    advance(['revise',Number(s)],'New price. Check any outstanding reviews again.')
   })
   $('bookActions').replaceChildren()
   if(!posted&&!active.length){
    add($('bookActions'),'button','Post this rehearsal receipt →','primary post').onclick=guard(()=>advance(['post'],'Recorded locally. Only the posted price carries forward.',true))
   }
   hidden('finished',!posted)
   if(posted){
    const more=count<12&&b.remaining>=6
    put('final',x.ticket+' is now in this local book. '+(more?'Start a fresh order to use its history.':'This book is complete. Download your files.'))
    hidden('next',!more)
    $('next').onclick=guard(()=>{
     if(!more||$('desk').hidden)return
     show('form');message('The next draft is not in the saved file until you prepare the handoff.')
     hidden('seed',true);hidden('again',false);hidden('opening',true);hidden('carry',false)
     put('tag','Order '+(count+1)+' of 12');put('head','What does the next shift need?')
     put('intro','A fresh request, with every earlier receipt. Change the show or vendor to test what travels with the order.')
     ledger('previous',b.state.ledger);request(['',x.show,x.vendor,'','35','1'])
     focus('head')
    })
   }
  }
  if(top)focus('name')
 }
 function update(){
  if(blocked()||$('form').hidden)return
  try{
   if(!$('checked').checked)throw Error('Check the opening ledger first, even if it is empty.')
   const cmd=order(controls.map(k=>$(k).value))
   advance(cmd,'Ready for handoff. Save the file or take over in this tab.',true)
  }catch(e){put('formWarning',e.message)}
 }
 $('seal').onclick=update
 $('cancel').onclick=()=>{if(!blocked()&&b&&b.posted)render('Returned to the saved order.',true)}
 $('sample').onclick=guard(()=>{
  request(['LIGHT-01','NIGHT04','VALE','396','35','1'])
  replace(archive.rows)
  message('Four copied receipts and a new fictional request. Edit any field, check the opening list, then prepare the handoff below.')
  focus('head')
 })
 controls.forEach(k=>$(k).oninput=reminder)
 $('add').onclick=guard(()=>row());$('empty').onclick=guard(()=>replace([]))
 $('apply').onclick=guard(()=>{
  const rows=parseRows($('bulk').value.replaceAll('\t',','))
  if(!rows.length)throw Error('Paste at least one receipt.')
  replace(rows);$('bulk').value='';$('importRows').open=false
  message('Earlier receipts inserted. Verify the opening list.')
 })
 $('choose').onclick=()=>{if(!busy&&!frozen&&!$('choose').disabled)$('upload').click()}
 $('upload').onchange=async()=>{
  const file=$('upload').files?.[0];$('upload').value=''
  if(!file||busy||frozen||b&&!$('form').hidden)return
  const serial=++version
  busy=true;$('choose').disabled=true
  hidden('desk',true);hidden('form',true)
  message('Replaying the saved book…')
  try{
   if(!Number.isSafeInteger(file.size)||file.size<1||file.size>LIMIT)throw Error('Open an intact JSON file under 128 KiB.')
   const body=await file.text()
   if(serial!==version)return
   const fresh=load(body),kind=compare(b,fresh)
   if(kind==='fork'){
    frozen=true
    throw Error('The two histories disagree. This tab is locked. Compare the source files separately and verify which version to use. No approvals were merged.')
   }
   if(kind==='other')throw Error('Different opening ledger or order. Use a new tab to keep both histories separate.')
   if(kind==='older')throw Error('Older handoff ignored. The longer history remains open.')
   b=fresh;busy=false;paused=false
   render(kind==='same'?'Same file. No steps were repeated.':'Handoff restored from its original steps. Check the version before relying on it.',true)
  }catch(error){
   if(serial!==version)return
   busy=false;put('message','')
   if(frozen){hidden('desk',true);hidden('form',true);$('choose').disabled=true}
   else if(b&&(paused||!error.message.startsWith('Older handoff')&&!error.message.startsWith('Different opening ledger'))){
    paused=true;hidden('desk',true);hidden('form',true);$('choose').disabled=false
    warn('Cannot verify this handoff. Actions paused. Reopen an intact copy of this desk or a direct continuation.')
    return
   }else show(b?'desk':'form')
   warn('File held. '+error.message)
  }
 }
 put('cite','In the archived SD-102 exercise, a second process recovered '+archive.ids.join(' and ')+' for VALE on NIGHT04. Meko call 11 read the receipt file in 320 ms. Call 12 retrieved the policies in 1887 ms. Earlier spend was $'+archive.earlier+'. These are recorded client timings.')
 $('quotes').value='1'
 reminder();show('form');message('')
}
try{desk(archive(JSON.parse($('input').textContent)))}catch{
 hiddenBoot()
}
function hiddenBoot(){
 $('choose').disabled=true;$('form').hidden=true;$('desk').hidden=true
 put('alert','The archived evidence failed its checks. Do not use this copy.')
}
