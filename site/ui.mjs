import {practice,saveBrief} from './explain.mjs'
import {tour,augment,compare} from './walk.mjs'
let rows=window.ledger,current=rows[1],onlyHolds=false
const node=s=>document.getElementById(s),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tag=t=>'<span class="tag '+(t==='Release'?'yes':'')+'">'+esc(t)+'</span>'
node('stops').textContent=rows.filter(d=>d.result!=='Release').length
function queue(){
 node('list').replaceChildren()
 for(const d of rows.filter(d=>!onlyHolds||d.result!=='Release')){
 let b=document.createElement('button');b.className='ticket '+(d===current?'on':'')
 b.innerHTML='<strong>'+esc(d.x.item)+'</strong><span class="spread"><small>'+esc(d.x.ticket)+' &nbsp; $'+d.x.amount+'</small>'+tag(d.result)+'</span>'
 b.onclick=()=>{current=d;draw()};node('list').append(b)
 }
}
function draw(){
 queue()
 const {x,trace,result,ms,recorded}=current
 let stop=trace.filter(t=>t.stop)
 node('detail').innerHTML='<div class="spread top"><small>'+x.ticket+' / '+esc(x.vendor)+' &nbsp; • &nbsp; $'+x.amount+'</small>'+tag(result)+'</div><h2>'+esc(x.item)+'</h2>'+
 '<div class="reason '+(!stop.length?'clear':'')+'"><b>'+(stop.length?'Hold this order.':'Ready for purchase.')+'</b><p>'+esc(stop.map(s=>s.next).join(' ')||'All three desks cleared it. The order stays in the simulation.')+'</p></div>'+
 '<div class="spread"><small>Original decision</small><span class="muted">Meko retrieval · '+ms+' ms</span></div><div class="steps">'+trace.map((t,j)=>'<div class="step"><small style="color:'+(t.stop?'#b0441f':'#176653')+'">'+(j+1)+' '+esc(t.desk)+' · '+(t.stop?'HOLD':'OK')+'</small><b>'+esc(t.seen)+'</b><p>'+esc(t.reason)+'</p></div>').join('')+
 '</div><details id="evidence"><summary>View 3 retrieved rules &amp; trace</summary><div class="path"><b>context_search → three desk decisions → conversation_get</b><ul>'+trace.map((t,j)=>'<li>'+esc(t.policy)+'<br><small>'+esc(recorded[j])+'</small></li>').join('')+'</ul>Each check is stored as a separate turn in the same Meko conversation.</div></details>'+
 '<h3 style="margin-top:10px">What would change the outcome?</h3><form class="form" id="replay">'+[['amount','Price ($)'],['quotes','Quotes'],['minutes','Lead (min)'],['prior','Prior ($)']].map(([k,t])=>'<label>'+t+'<input type="number" required min="'+(k==='minutes'||k==='prior'?0:1)+'" max="999999" id="'+k+'" value="'+x[k]+'"></label>').join('')+
 '<label>Signed<input type="checkbox" id="sign" '+(x.sign?'checked':'')+'></label><button class="run">Replay</button><button type="button" id="reset">Reset</button></form><div id="status" role="status"></div>'
 node('reset').onclick=draw
 node('replay').oninput=()=>node('status').textContent=''
 node('replay').onsubmit=e=>{e.preventDefault();let copy={...x,sign:node('sign').checked}
 for(let k of ['amount','quotes','minutes','prior'])copy[k]=Number(node(k).value)
 compare(current,copy)
 }
 augment(current)
 const original=current
 const link=document.createElement('button');link.className='saveBrief';link.textContent='Save original shift brief ↓'
 link.onclick=()=>saveBrief(original)
 node('evidence').after(link)
}
node('filter').onclick=()=>{onlyHolds=!onlyHolds;if(onlyHolds&&current.result==='Release')current=rows[1];node('filter').textContent=onlyHolds?'Show all':'Holds only';draw()}
draw()

tour(index=>{current=rows[index];onlyHolds=false;node('filter').textContent='Holds only';draw()})

practice(rows)
