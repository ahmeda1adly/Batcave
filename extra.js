const SUB=SU.join('|');
const TYPES={
 goal:['Goals','Plan','Goal*','Category','Start:date','Deadline:date','Milestones:area','Progress %:number','Status:Active|Paused|Completed|Abandoned'],
 task:['Calendar and tasks','Plan','Title*','Date:date','Time:time','Kind:Task|Study|Workout|Deadline|Rest day','Status:Planned|Done|Cancelled'],
 workout:['Workouts','Log','Exercise or session*','Date:date','Type:Weights|Dumbbells|Bodyweight|Cardio|Other','Sets:number','Reps:number','Weight kg:number','Minutes:number','Difficulty 1-5:number','Notes:area'],
 meal:['Meals','Log','Meal or food*','Date:date','Slot:Breakfast|Lunch|Dinner|Snack','Portion','Calories:number','Protein g:number','Carbs g:number','Fat g:number','Fibre g:number'],
 lecture:['Lectures','Study','Topic*','Subject:'+SUB,'Date:date','Status:Planned|Started|Completed','Minutes:number','Focus 1-5:number','Confidence 1-5:number','Revise:No|Yes','Notes:area'],
 body:['Body measurements (optional)','Log','What you measured*','Date:date','Value','Notes:area']};
const WD='Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday';Object.assign(TYPES,{plan:['Workout plans','Log','Plan name*','Day:'+WD,'Exercises:area','Status:Active|Paused'],food:['My foods','Log','Food*','Portion','Calories:number','Protein g:number','Carbs g:number','Fat g:number','Fibre g:number'],card:['Flashcards','Study','Question*','Answer:area','Subject:'+SUB],note:['Notes','Plan','Title*','Text:area']});
let items={};
const tabs=el('nav');tabs.style.cssText='position:fixed;bottom:0;left:0;right:0;display:flex;background:var(--panel);padding:6px;gap:4px';
document.body.style.paddingBottom='80px';
const pages={};
const tag=(node,p)=>node&&(node.dataset.page=p);
[...document.body.children].forEach(n=>{if(['HEADER','SCRIPT','STYLE'].includes(n.tagName)||n.id==='msg')return;
 const h=n.querySelector?.('h2')?.textContent;
 tag(n,n.id==='rep'||h==='Week so far'?'Progress':h==='Targets'||h==='Backup'?'Settings':'Today')});
function go(p){document.querySelectorAll('[data-page]').forEach(n=>n.hidden=n.dataset.page!==p);[...tabs.children].forEach(b=>b.style.borderColor=b.textContent===p?'var(--mark)':'var(--line)');scrollTo(0,0)}
for(const[type,[title,page,...fields]]of Object.entries(TYPES)){
 const s=el('section');tag(s,page);$('#rep').before(s);el('h2',title,s);
 const add=el('button','Add',s),form=el('div','',s),list=el('div','',s);
 const edit=item=>{form.replaceChildren();const inputs=fields.map(f=>{
   const[raw,kind='text']=f.split(':'),name=raw.replace('*',''),l=el('label',name,form);
   const i=el(kind==='area'?'textarea':kind.includes('|')?'select':'input','',l);
   if(kind.includes('|'))kind.split('|').forEach(o=>el('option',o,i));else if(kind!=='area'){i.type=kind;if(kind==='number'){i.min=0;i.step='any'}}
   i.value=item?.v[name]??(kind==='date'&&name==='Date'?key(new Date()):kind.includes('|')?kind.split('|')[0]:'');return[name,i]});
  el('button','Save',form).onclick=()=>{if(!inputs[0][1].value.trim())return alert('Fill in the first field.');
   const now=new Date().toISOString(),x={photo:item?.photo,id:item?.id||`item:${type}:${Date.now()}`,type,created:item?.created||now,edited:now,v:Object.fromEntries(inputs.map(([n,i])=>[n,i.value]))};
   items[x.id]=x;put('meta',x);form.replaceChildren();draw()};
  el('button','Cancel',form).onclick=()=>form.replaceChildren();
  if(item)el('button','Delete',form).onclick=()=>{if(!confirm('Delete this entry?'))return;delete items[item.id];db.transaction('meta','readwrite').objectStore('meta').delete(item.id);form.replaceChildren();draw()};
  form.scrollIntoView()};
 add.onclick=()=>edit();
 pages[type]=()=>{list.replaceChildren();const all=Object.values(items).filter(x=>x.type===type).sort((a,b)=>(b.v.Date||b.v.Deadline||b.created).localeCompare(a.v.Date||a.v.Deadline||a.created));
  if(!all.length)el('p','Nothing added yet.',list);
  all.slice(0,40).forEach(x=>{const vals=Object.values(x.v),b=el('button',[vals[0],x.v.Subject,x.v.Date||x.v.Deadline,x.v.Status].filter(Boolean).join(', '),list);b.style.cssText='width:100%;text-align:left;margin-top:6px';b.onclick=()=>edit(x)})};
}
const draw=()=>Object.values(pages).forEach(f=>f());
const chart=el('section');tag(chart,'Progress');$('#rep').before(chart);el('h2','Graphs',chart);
const metric=el('select','',chart),range=el('select','',chart),out=el('div','',chart),info=el('small','',chart);
METRICS.forEach((m,i)=>el('option',m[0],metric).value=i);
[7,30,90,180,365].forEach(n=>el('option',n+' days',range).value=n);
function graph(){const[,fn,t]=METRICS[metric.value],n=+range.value,today=key(new Date());
 const pts=Array.from({length:n},(_,i)=>{const k=shift(today,i-n+1);return{v:days[k]?fn(days[k]):undefined,t:target(k)[t]}});
 const have=pts.filter(p=>p.v!=null).map(p=>Number(p.v));
 if(!have.length){out.textContent='';info.textContent='No data in this range.';return}
 const max=Math.max(...have,...pts.map(p=>p.t||0))||1,w=300/n,y=v=>118-v/max*115;
 out.innerHTML=`<svg viewBox="0 0 300 120" width="100%">${pts.map((p,i)=>(p.v!=null?`<rect x="${i*w}" y="${y(+p.v)}" width="${Math.max(w-1,.6)}" height="${120-y(+p.v)}" fill="var(--mark)"/>`:'')+(p.t?`<rect x="${i*w}" y="${y(+p.t)}" width="${w}" height="1" fill="var(--ink)"/>`:'')).join('')}</svg>`;
 info.textContent=`${have.length} of ${n} days recorded. Lowest ${+Math.min(...have).toFixed(1)}, highest ${+Math.max(...have).toFixed(1)}. Gaps are missing data; the thin line is your target.`}
metric.onchange=range.onchange=graph;
['Today','Plan','Log','Study','Progress','Settings'].forEach(p=>{const b=el('button',p,tabs);b.style.cssText='flex:1;padding:4px 0;font-size:13px';b.onclick=()=>{go(p);if(p==='Progress'){graph();list()}}});
document.body.append(tabs);go('Today');
const base=$('#imp').onchange;
$('#exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'BATCAVE',version:3,days:Object.values(days),cfg,reports:Object.values(reports),items:Object.values(items)})],{type:'application/json'}));a.download=`BATCAVE-${key(new Date())}.json`;a.click()};
$('#imp').onchange=async e=>{const f=e.target.files[0];await base(e);try{const b=JSON.parse(await f.text());if(b.app==='BATCAVE'&&confirm('Also restore goals, tasks and logs?'))(b.items||[]).forEach(x=>{items[x.id]=x;put('meta',x)});draw()}catch{}};
(async function start(){if(!db)return setTimeout(start,50);(await read('meta')).filter(x=>x.id.startsWith('item:')).forEach(x=>items[x.id]=x);draw();loadReports()})();
