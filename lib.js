(()=>{
const head=document.querySelector('header'),group=el('div','',head);group.className='row';
const open=p=>{go(p);[...tabs.children].forEach(b=>b.classList.remove('on'))};
const libBtn=el('button','📚 Library',group),aiBtn=el('button','✦ AI',group);group.append($('#theme'));$('#theme').textContent='◐';

const pomo=panel('Study','Pomodoro',document.querySelector('section[data-page="Study"]'));
const subject=el('select','',pomo);SU.forEach(s=>el('option',s,subject));
const lens=el('div','',pomo);lens.className='row';
const num=(n,v)=>{const i=field(n,lens);i.type='number';i.min=1;i.max=90;i.value=v;return i};
const work=num('Focus',25),short=num('Break',5),long=num('Long break',15);
const face=el('h1','25:00',pomo),label=el('p','Ready',pomo),start=el('button','Start',pomo),skip=el('button','Skip break',pomo);
face.style.cssText='text-align:center;font-size:3.5rem';label.style.textAlign='center';start.style.width=skip.style.width='100%';
const credit=(s,m,at)=>{if(m<1)return;const keep=sel;sel=key(new Date(at));set(s,(days[sel]?.[s]||0)+m);sel=keep;render()};
const save=()=>put('meta',cfg);
function tick(){const p=cfg.pomo;
 if(p&&Date.now()>=p.end){navigator.vibrate?.([300,100,300]);if(p.work){credit(p.s,p.len,p.end);const n=p.n+1,len=+(n%4?short:long).value||5;cfg.pomo={...p,work:false,n,len,end:Date.now()+len*60000}}else cfg.pomo={...p,work:true,len:+work.value||25,end:Date.now()+(+work.value||25)*60000,wait:true};
  if(cfg.pomo.wait){cfg.rounds=cfg.pomo.n;cfg.pomo=null}save()}
 const c=cfg.pomo,s=c?Math.ceil((c.end-Date.now())/1000):(+work.value||25)*60;
 face.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 label.textContent=c?(c.work?`Focus on ${c.s}`:'Break, step away')+`. Rounds done: ${c.n}`:`Ready. Rounds done: ${cfg.rounds||0}`;
 start.textContent=c?'Stop':'Start';skip.hidden=!c||c.work}
start.onclick=()=>{const c=cfg.pomo;if(c){if(c.work)credit(c.s,Math.floor(c.len-(c.end-Date.now())/60000),Date.now());cfg.rounds=c.n;cfg.pomo=null}else{const len=+work.value||25;cfg.pomo={s:subject.value,work:true,n:cfg.rounds||0,len,end:Date.now()+len*60000}}save();tick()};
skip.onclick=()=>{cfg.rounds=cfg.pomo.n;cfg.pomo=null;save();tick()};
setInterval(()=>{if(!document.hidden&&cfg.pomo)tick()},500);

const TOPICS={'Body':['Human body','Muscle','Skeletal muscle','Human skeleton','Heart','Lung','Brain','Metabolism'],
'Training':['Exercise','Strength training','Aerobic exercise','Dumbbell','Bodyweight exercise','Warming up','Muscle hypertrophy','Overtraining'],
'Sleep and food':['Sleep','Circadian rhythm','Sleep hygiene','Nutrition','Protein','Carbohydrate','Fat','Dietary fiber','Vitamin','Water'],
'Learning and mind':['Learning','Memory','Spaced repetition','Testing effect','Attention','Habit','Time management','Pomodoro Technique','Procrastination','Motivation','Stress (biology)']};
const API='https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query&redirects=1';
const api=async q=>{const r=await fetch(API+q);if(!r.ok)throw 0;return(await r.json()).query};
let ldb,arts=[];
const ready=new Promise((ok,no)=>{const r=indexedDB.open('BATCAVE-library',1);r.onupgradeneeded=()=>r.result.createObjectStore('a',{keyPath:'title'});r.onsuccess=()=>{ldb=r.result;ok()};r.onerror=no});
const tx=(mode,fn)=>new Promise((ok,no)=>{const t=ldb.transaction('a',mode),r=fn(t.objectStore('a'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=no});

const sr=panel('Library','Search offline'),q=field('Search titles and text',sr),hits=el('div','',sr),reader=panel('Library','Article'),dl=panel('Library','Download topics'),status=el('p','',dl);
reader.classList.add('off');
function read1(a){reader.classList.remove('off');while(reader.children.length>1)reader.lastChild.remove();el('h1',a.title,reader);
 const src=el('a','Source on Wikipedia',el('p',`Revision ${a.rev}, saved ${a.saved}. Text from Wikipedia, CC BY-SA 4.0, plain-text extract. `,reader));src.href=a.url;src.target='_blank';src.style.color='var(--mark)';
 a.text.split('\n').filter(Boolean).forEach(l=>{const h=l.match(/^=+\s*(.*?)\s*=+$/);el(h?'h2':'p',h?h[1]:l,reader)});
 el('button','Remove article',reader).onclick=async()=>{if(!confirm('Remove this article?'))return;await tx('readwrite',s=>s.delete(a.title));reader.classList.add('off');load()};reader.scrollIntoView()}
function search(){hits.replaceChildren();const s=q.value.trim().toLowerCase();
 const found=arts.map(a=>{const i=a.text.toLowerCase().indexOf(s),score=(a.title.toLowerCase().includes(s)?1000:0)+(s?a.text.toLowerCase().split(s).length-1:1);return{a,i,score}}).filter(x=>x.score).sort((a,b)=>s?b.score-a.score:a.a.title.localeCompare(b.a.title)).slice(0,60);
 el('small',`${arts.length} articles saved, about ${(arts.reduce((n,a)=>n+a.text.length,0)/1048576).toFixed(1)} MB`,hits);
 found.forEach(({a,i})=>{const b=el('button','',hits);b.className='chip';b.style.display='block';el('b',a.title,b);el('div',a.text.slice(Math.max(0,i-30),Math.max(0,i-30)+100)+'…',b).style.fontWeight=400;b.onclick=()=>read1(a)})}
q.oninput=search;
async function load(){await ready;arts=await tx('readonly',s=>s.getAll());search()}
async function fetchAll(titles){let n=0,bad=0;for(const t of titles){status.textContent=`Downloading ${++n} of ${titles.length}: ${t}`;
  try{const p=(await api('&prop=extracts|revisions|info&explaintext=1&rvprop=ids&inprop=url&titles='+encodeURIComponent(t))).pages[0];if(!p.extract)throw 0;
   await tx('readwrite',s=>s.put({title:p.title,ask:t,text:p.extract,rev:p.revisions[0].revid,url:p.fullurl,saved:key(new Date())}))}catch{bad++}}
 status.textContent=bad?`${bad} failed. Tap again to resume.`:'Done. Available offline.';load()}
const approve=(titles,text)=>{if(confirm(text+'\n\n'+titles.join(', ')))fetchAll(titles)};
Object.entries(TOPICS).forEach(([name,list])=>{const b=el('button','',dl);b.className='chip';b.textContent=`${name} (${list.length} articles)`;b.onclick=()=>{const need=list.filter(t=>!arts.some(a=>a.ask===t));if(!need.length)return status.textContent='Already downloaded.';approve(need,`Download ${need.length} articles? Roughly under ${Math.ceil(need.length*.08)} MB.`)}});
el('button','Check for updates',dl).onclick=async()=>{try{const old=[];for(let i=0;i<arts.length;i+=50){const r=await api('&prop=info&titles='+encodeURIComponent(arts.slice(i,i+50).map(a=>a.title).join('|')));r.pages.forEach(p=>{const a=arts.find(x=>x.title===p.title);if(a&&p.lastrevid!==a.rev)old.push(a.ask)})}
 old.length?approve(old,`${old.length} articles changed. Replace them?`):status.textContent='No updates.'}catch{status.textContent='Could not check. Are you online?'}};

const ai=panel('AI','AI coach');el('p','The AI model is not installed yet. This test checks whether Chrome on this phone can run one.',ai);
const result=el('p','',ai),test=el('button','Test my phone',ai);
test.onclick=async()=>{try{const a=await navigator.gpu?.requestAdapter();result.textContent=a?`WebGPU works. 16-bit support: ${a.features.has('shader-f16')?'yes':'no'}. Largest buffer: ${(a.limits.maxBufferSize/1048576).toFixed(0)} MB.`:'WebGPU is not available in this browser.'}catch{result.textContent='The WebGPU test failed.'}};

libBtn.onclick=()=>{open('Library');load()};aiBtn.onclick=()=>open('AI');
(function wait(){if(!window.ready||document.body.style.visibility)return setTimeout(wait,150);tick()})();
})();
