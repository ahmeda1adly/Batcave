const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const PR=['Fajr','Dhuhr','Asr','Maghrib','Isha'],SU=['Arabic','Mathematics','English','Physics','Chemistry'];
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=k=>new Date(k+'T12:00'),shift=(k,n)=>{const d=date(k);d.setDate(d.getDate()+n);return key(d)};
let db,days={},cfg={id:'cfg',theme:'dark',targets:[]},sel=key(new Date());
const fail=()=>$('#msg').textContent='Not saved. Check phone storage, then try again.';
function put(store,v){const t=db.transaction(store,'readwrite');t.objectStore(store).put(v);t.onerror=t.onabort=fail}
const read=s=>new Promise((ok,no)=>{const r=db.transaction(s).objectStore(s).getAll();r.onsuccess=()=>ok(r.result);r.onerror=no});
const target=k=>cfg.targets.filter(t=>t.from<=k).pop()||{};
function sleep(d){if(!d.bed||!d.wake)return;const m=t=>t.split(':').reduce((h,x)=>h*60+ +x,0);return((m(d.wake)-m(d.bed)+1440)%1440)/60}
function set(k,v){const now=new Date().toISOString(),d=days[sel]||={date:sel,created:now};if(v==='')delete d[k];else d[k]=v;d.edited=now;put('days',d);render()}
$('#prayers').innerHTML=PR.map(p=>`<label>${p}<select data-k="${p}"><option value="">Not recorded</option><option>Prayed</option><option>Made up later</option><option>Missed</option><option>Excused</option></select></label>`).join('');
$('#study').innerHTML=SU.map(s=>`<label>${s}<input data-k="${s}" type="number" min="0"></label>`).join('');
function render(){
 const today=key(new Date()),start=shift(sel,-date(sel).getDay()),wk=[0,1,2,3,4,5,6].map(i=>shift(start,i));
 document.documentElement.className=cfg.theme;
 $('#range').textContent=date(start).toLocaleDateString('en',{day:'numeric',month:'short'})+' to '+date(wk[6]).toLocaleDateString('en',{day:'numeric',month:'short'});
 $('#week').replaceChildren(...wk.map(k=>{const b=document.createElement('button');b.textContent=date(k).toLocaleDateString('en',{weekday:'short'});b.disabled=k>today;b.className=(days[k]?'logged ':'')+(k===sel?'on':'');b.onclick=()=>{sel=k;render()};return b}));
 const row=(name,fn,tk,unit='')=>{const v=wk.map(k=>[k,days[k]&&fn(days[k])]).filter(x=>x[1]!==undefined);
  const avg=v.length?(v.reduce((a,x)=>a+Number(x[1]),0)/v.length).toFixed(unit?1:0)+unit:'No data';
  const withT=v.filter(x=>target(x[0])[tk]),met=withT.filter(x=>x[1]>=target(x[0])[tk]).length;
  return`<tr><td>${name}</td><td>${avg}</td><td><small>${v.length}/7 days${withT.length?`, target met ${met}`:''}</small></td></tr>`};
 const study=d=>{const v=SU.filter(s=>d[s]!==undefined);if(v.length)return v.reduce((a,s)=>a+Number(d[s]),0)};
 $('#sum').innerHTML=row('Water, ml',d=>d.water,'water')+row('Steps',d=>d.steps,'steps')+row('Sleep',sleep,'sleep',' h')+row('Study, min',study);
 $('#title').textContent=sel===today?`Today, day ${date(sel).getDay()+1} of 7`:date(sel).toDateString();
 const d=days[sel]||{};
 $('#stamp').textContent=d.edited?`${d.created.slice(0,10)>sel?'Added late. ':''}Last edited ${new Date(d.edited).toLocaleString('en')}`:'Nothing recorded yet';
 all('[data-k]').forEach(e=>e.value=d[e.dataset.k]??'');
 all('[data-t]').forEach(e=>e.value=target(today)[e.dataset.t]??'');
}
all('[data-k]').forEach(e=>e.onchange=()=>{if(!e.checkValidity()){$('#msg').textContent='That value is out of range.';return render()}$('#msg').textContent='';set(e.dataset.k,e.type==='number'&&e.value!==''?Number(e.value):e.value)});
all('[data-add]').forEach(b=>b.onclick=()=>set('water',(days[sel]?.water||0)+Number(b.dataset.add)));
all('[data-t]').forEach(e=>e.onchange=()=>{const from=key(new Date()),t={...target(from),from,[e.dataset.t]:Number(e.value)};cfg.targets=cfg.targets.filter(x=>x.from!==from).concat(t);put('meta',cfg);render()});
$('#prev').onclick=()=>{sel=shift(sel,-7);render()};
$('#next').onclick=()=>{const n=shift(sel,7),t=key(new Date());sel=n>t?t:n;render()};
$('#theme').onclick=()=>{cfg.theme=cfg.theme==='dark'?'light':'dark';put('meta',cfg);render()};
$('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'BATCAVE',version:1,days:Object.values(days),cfg})],{type:'application/json'}));a.download=`BATCAVE-${key(new Date())}.json`;a.click()};
$('#imp').onchange=async e=>{try{const b=JSON.parse(await e.target.files[0].text());if(b.app!=='BATCAVE'||!b.days.every(d=>/^\d{4}-\d\d-\d\d$/.test(d.date))||!Array.isArray(b.cfg.targets))throw 0;
 if(!confirm('Restore this backup? Days with the same date will be replaced.'))return;
 b.days.forEach(d=>{days[d.date]=d;put('days',d)});cfg={...b.cfg,id:'cfg'};put('meta',cfg);render()}catch{$('#msg').textContent='That is not a valid BATCAVE backup.'}};
const open=indexedDB.open('BATCAVE',1);
open.onupgradeneeded=()=>{open.result.createObjectStore('days',{keyPath:'date'});open.result.createObjectStore('meta',{keyPath:'id'})};
open.onerror=fail;
open.onsuccess=async()=>{db=open.result;(await read('days')).forEach(d=>days[d.date]=d);cfg=(await read('meta')).find(x=>x.id==='cfg')||cfg;render();window.ready=true;navigator.storage?.persist()};
navigator.serviceWorker?.register('sw.js');
