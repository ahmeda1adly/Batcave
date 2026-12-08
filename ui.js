const P={Today:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',Plan:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',Log:'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',Study:'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zv14',Progress:'M4 20V10M10 20V4M16 20v-7M22 20H2',Settings:'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
 water:'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',sleep:'M20 14A8 8 0 1110 4a7 7 0 0010 10z',steps:'M13 4a1 1 0 102 0 1 1 0 10-2 0M9 21l3-6-2-3 1-5 4 3 3 1M11 7l-4 3M13 14l3 3v4',sun:'M8 12a4 4 0 108 0 4 4 0 10-8 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',meal:'M6 3v18M3 3v5a3 3 0 006 0V3M18 21V3c-3 2-4 6-3 11h3',note:'M4 20l4-1L19 8l-3-3L5 16z'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','i');s.setAttribute('viewBox','0 0 24 24');s.innerHTML=`<path d="${P[n]}"/>`;return s};
[...tabs.children].forEach(b=>{b.prepend(icon(b.textContent));b.classList.toggle('on',b.textContent==='Today');b.addEventListener('click',()=>{[...tabs.children].forEach(x=>x.classList.toggle('on',x===b));render()})});
const HEAD={'Water, steps, energy':'water',Sleep:'sleep',Prayers:'sun',Reflection:'note',Meals:'meal',Workouts:'Log',Lectures:'Study','Study minutes':'Study',Goals:'Progress','Calendar and tasks':'Plan',Graphs:'Progress'};
document.querySelectorAll('h2').forEach(h=>HEAD[h.textContent]&&h.prepend(icon(HEAD[h.textContent])));
const quick=el('div');quick.className='stories';quick.dataset.page='Today';$('#prev').parentElement.before(quick);
const jump=k=>$(`[data-k="${k}"]`).closest('section').scrollIntoView({behavior:'smooth'});
const addTo=title=>{go('Log');const s=[...document.querySelectorAll('section')].find(x=>x.querySelector('h2')?.textContent===title);s.querySelector('button').click()};
[['Water','water',()=>{sel=key(new Date());set('water',(days[sel]?.water||0)+250)}],['Sleep','sleep',()=>jump('bed')],['Steps','steps',()=>jump('steps')],['Prayer','sun',()=>jump('Fajr')],['Study','Study',()=>jump('Arabic')],['Workout','Log',()=>addTo('Workouts')],['Meal','meal',()=>$('[data-food]').click()],['Reflect','note',()=>jump('note')]]
 .forEach(([name,i,fn])=>{const b=el('button','',quick);el('span','',b).append(icon(i));b.append(name==='Water'?'+250 ml':name);b.onclick=fn});
const rings=panel('Today','Daily targets',agenda),pray=panel('Today','Prayer times',agenda);pray.querySelector('h2').prepend(icon('sun'));
const ringBox=el('div','',rings),prayBox=el('div','',pray),prayNote=el('small','',pray);ringBox.className=prayBox.className='grid';times.hidden=true;
function paint(){
 ringBox.replaceChildren();const d=days[sel]||{},t=target(sel);
 [['Water',d.water,t.water],['Steps',d.steps,t.steps],['Sleep',sleep(d),t.sleep]].forEach(([n,v,goal])=>{const c=el('div','',ringBox);c.className='tile';const r=el('div','',c);r.className='ring';r.style.setProperty('--p',v!=null&&goal?Math.min(100,v/goal*100):0);el('i',v==null?'–':String(+v.toFixed(1)),r);el('small',n+(goal?' / '+goal:', no target'),c)});
 prayBox.replaceChildren();const p=cfg.place;
 if(!p){prayNote.textContent='Set your location in Settings to see prayer times.';return}
 const all=prayerTimes(sel,p.lat,p.lon,p.method),now=new Date().toTimeString().slice(0,5),next=sel===key(new Date())&&Object.keys(all).find(n=>n!=='Sunrise'&&all[n]>now);
 Object.entries(all).forEach(([n,v])=>{const c=el('div','',prayBox);c.className='tile'+(n===next?' next':'');c.append(icon(n==='Isha'||n==='Fajr'?'sleep':'sun'));el('small',n,c);el('b',v,c)});
 prayNote.textContent=(next?'Next: '+next+'. ':'')+'Calculated; check against your local mosque.';
}
const oldRender=render;render=()=>{oldRender();paint()};
const timer=panel('Study','Focus timer',document.querySelector('section[data-page="Study"]'));timer.querySelector('h2').prepend(icon('Study'));
const subj=el('select','',timer);SU.forEach(s=>el('option',s,subj));
const clock=el('h1','00:00',timer),go2=el('button','Start',timer);clock.style.cssText='text-align:center;font-size:3rem';go2.style.width='100%';
function tick(){const r=cfg.timer;go2.textContent=r?'Stop and save':'Start';subj.disabled=!!r;if(r)subj.value=r.s;const n=r?(Date.now()-r.start)/1000|0:0;clock.textContent=String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
go2.onclick=()=>{const r=cfg.timer;if(!r)cfg.timer={s:subj.value,start:Date.now()};else{const m=Math.round((Date.now()-r.start)/60000);cfg.timer=null;if(m>0&&(m<240||confirm(`Save ${m} minutes?`))){sel=key(new Date());set(r.s,(days[sel]?.[r.s]||0)+m)}}put('meta',cfg);tick()};
setInterval(()=>{if(!document.hidden&&cfg.timer)tick()},1000);
const calS=panel('Plan','Month',document.querySelector('section[data-page="Plan"]'));calS.querySelector('h2').prepend(icon('Plan'));
const bar=el('div','',calS);bar.className='row';const back=el('button','‹',bar),title=el('b','',bar),fwd=el('button','›',bar),cal=el('div','',calS),detail=el('div','',calS);cal.className='cal';
let month=new Date(new Date().getFullYear(),new Date().getMonth(),1,12);
function drawCal(){cal.replaceChildren();detail.replaceChildren();title.textContent=month.toLocaleDateString('en',{month:'long',year:'numeric'});
 'SMTWTFS'.split('').forEach(x=>el('small',x,cal));for(let i=0;i<month.getDay();i++)el('span','',cal);
 const end=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 for(let n=1;n<=end;n++){const k=key(new Date(month.getFullYear(),month.getMonth(),n)),found=Object.values(items).filter(x=>(x.type==='task'&&x.v.Date===k)||(x.type==='goal'&&x.v.Deadline===k)),b=el('button',n,cal);if(found.length)b.className='has';
  b.onclick=()=>{detail.replaceChildren();el('p',k+(found.length?'':': nothing planned'),detail);found.forEach(x=>el('p',(x.v.Title||x.v.Goal)+' ('+x.v.Status+')',detail))}}}
back.onclick=()=>{month.setMonth(month.getMonth()-1);drawCal()};fwd.onclick=()=>{month.setMonth(month.getMonth()+1);drawCal()};
[...tabs.children].forEach(b=>b.addEventListener('click',()=>{drawCal();tick()}));
(function wait(){if(!window.ready||document.body.style.visibility)return setTimeout(wait,100);render();tick();drawCal()})();
