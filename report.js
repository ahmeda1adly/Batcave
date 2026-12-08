let reports={};
const METRICS=[['Water, ml',d=>d.water,'water'],['Steps',d=>d.steps,'steps'],['Sleep, hours',sleep,'sleep'],['Sleep quality',d=>d.quality],['Energy',d=>d.energy],...SU.map(s=>[s+', min',d=>d[s]])];
const el=(tag,text='',parent)=>{const e=document.createElement(tag);e.textContent=text;parent?.append(e);return e};
const week=s=>[0,1,2,3,4,5,6].map(i=>shift(s,i));
const mean=v=>{const n=v.filter(x=>x!=null);return n.length?Math.round(n.reduce((a,x)=>a+Number(x),0)/n.length*10)/10:null};
async function loadReports(){(await read('meta')).filter(x=>x.id.startsWith('report:')).forEach(r=>reports[r.start]=r);list()}
function list(){
 const now=key(new Date()),last=shift(now,-date(now).getDay()-7);
 const starts=new Set(Object.keys(reports));
 Object.keys(days).map(k=>shift(k,-date(k).getDay())).filter(s=>s<=last).forEach(s=>starts.add(s));
 $('#list').replaceChildren();
 if(!starts.size)el('p','Your first report is ready after a logged week ends on Saturday.',$('#list'));
 [...starts].sort().reverse().forEach(s=>el('button',`${reports[s]?'Open':'View weekly results:'} week of ${s}`,$('#list')).onclick=()=>show(s));
}
function snapshot(s,old){
 return{id:'report:'+s,start:s,note:old?.note||'',photo:old?.photo||'',saved:new Date().toISOString(),
  targets:old?.targets||week(s).map(target),
  rows:METRICS.map(([name,fn,t])=>({name,t:t||'',values:week(s).map(k=>days[k]?fn(days[k])??null:null),before:mean(week(shift(s,-7)).map(k=>days[k]&&fn(days[k])))})),
  prayers:PR.map(p=>({p,all:week(s).map(k=>days[k]?.[p]||'Not recorded')}))};
}
function show(s){
 const r=reports[s]||=snapshot(s);put('meta',r);list();
 const v=$('#view');v.replaceChildren();
 el('h2','Week of '+s,v);el('small','Snapshot saved '+r.saved.slice(0,10)+'. Days run Sunday to Saturday; – means missing.',v);
 r.rows.forEach(m=>{const a=mean(m.values);el('h2',m.name,v).style.marginTop='14px';
  el('div',m.values.map(x=>x==null?'–':Math.round(x*10)/10).join('  |  '),v);
  let line=a==null?'No data':`Average ${a} from ${m.values.filter(x=>x!=null).length} of 7 days`;
  if(a!=null&&m.before!=null)line+=a===m.before?', same as the week before':`, ${a>m.before?'up':'down'} from ${m.before}`;
  const t=m.values.map((x,i)=>[x,r.targets[i][m.t]]).filter(p=>p[0]!=null&&p[1]);
  if(t.length)line+=`. Target reached on ${t.filter(p=>p[0]>=p[1]).length} of ${t.length} days`;
  el('small',line,v)});
 el('h2','Prayers',v).style.marginTop='14px';
 r.prayers.forEach(x=>el('p',x.p+': '+x.all.join(', '),v));
 const note=el('textarea','',el('label','Your note on this week',v));note.value=r.note;note.rows=4;note.onchange=()=>{r.note=note.value;put('meta',r)};
 if(r.photo){el('img','',v).src=r.photo;el('button','Delete photo',v).onclick=()=>{if(confirm('Delete this photo?')){r.photo='';show(s)}}}
 const file=el('input','',el('label',r.photo?'Replace photo':'Add photo',v));file.type='file';file.accept='image/*';
 file.onchange=async()=>{try{const i=await createImageBitmap(file.files[0]),k=Math.min(1,1280/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r.photo=c.toDataURL('image/jpeg',.8);show(s)}catch{$('#msg').textContent='That photo could not be read.'}};
 el('button','Save as PDF',v).onclick=()=>print();
 el('button','Update with later edits',v).onclick=()=>{if(confirm('Recalculate from your current entries? Targets, note and photo stay.')){reports[s]=snapshot(s,r);show(s)}};
}
$('#exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'BATCAVE',version:2,days:Object.values(days),cfg,reports:Object.values(reports)})],{type:'application/json'}));a.download=`BATCAVE-${key(new Date())}.json`;a.click()};
const restore=$('#imp').onchange;
$('#imp').onchange=async e=>{const f=e.target.files[0];await restore(e);try{const b=JSON.parse(await f.text());if(b.app==='BATCAVE'&&confirm('Also restore weekly reports and photos?'))(b.reports||[]).forEach(r=>{reports[r.start]=r;put('meta',r)});list()}catch{}};
