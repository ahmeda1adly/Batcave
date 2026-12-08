(()=>{
let code='';veil.replaceChildren();veil.className='lock';veil.style.padding='24px';
el('h1','BATCAVE',veil);const dots=el('div','',veil),pad=el('div','',veil);dots.className='dots';pad.className='pad';
const dot=m=>dots.textContent=m||'●'.repeat(code.length)||'Enter PIN';
['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(n=>{const b=el('button',n,pad);if(!n){b.style.visibility='hidden';return}
 b.onclick=async()=>{code=n==='⌫'?code.slice(0,-1):code+n;dot();const c=code;
  if(c.length>=4&&await hash(cfg.pin.salt+c)===cfg.pin.h){code='';veil.classList.add('open');setTimeout(()=>{veil.hidden=true;veil.classList.remove('open')},450);dot()}else if(c===code&&c.length>=12){code='';dot('Wrong PIN')}}});
el('button','Clear',veil).onclick=()=>{code='';dot()};dot();
document.addEventListener('visibilitychange',()=>{code='';dot()});

const save=()=>put('meta',cfg),sec2=(page,name,before)=>panel(page,name,before);
const habits=sec2('Today','Habits',agenda),hl=el('div','',habits),add=el('button','Add habit',habits);add.style.marginTop='8px';
add.onclick=()=>{const n=prompt('Habit name')?.trim();if(n&&!(cfg.habits||=[]).includes(n)){cfg.habits.push(n);save();render()}};
function drawHabits(){hl.replaceChildren();const start=shift(sel,-date(sel).getDay());
 (cfg.habits||[]).forEach(h=>{const k='habit:'+h,done=days[sel]?.[k]==='Yes',n=week(start).filter(d=>days[d]?.[k]==='Yes').length,b=el('button','',hl);b.className='chip'+(done?' done':'');el('span',(done?'✓ ':'○ ')+h,b);el('span',n+' this week',b);b.onclick=()=>set(k,done?'':'Yes')});
 if(cfg.habits?.length)el('button','Remove a habit',hl).onclick=()=>{const n=prompt('Type the habit to remove. Past records stay.');cfg.habits=cfg.habits.filter(h=>h!==n);save();render()}}

const dhikr=sec2('Today','Dhikr counter'),count=el('button','0',dhikr);let c=0;count.className='big';count.onclick=()=>{count.textContent=++c;navigator.vibrate?.(15)};el('button','Reset',dhikr).onclick=()=>count.textContent=c=0;

const rest=sec2('Log','Rest timer'),left=el('h1','Ready',rest),row=el('div','',rest);row.className='row';let end=0,id;
[60,90,120,180].forEach(s=>el('button',s+' s',row).onclick=()=>{end=Date.now()+s*1000;clearInterval(id);id=setInterval(()=>{const r=Math.ceil((end-Date.now())/1000);left.textContent=r>0?r+' s':'Go';if(r<=0){clearInterval(id);navigator.vibrate?.([300,100,300])}},250)});

const again=sec2('Log','Quick meal from My foods'),al=el('div','',again);
const rev=sec2('Study','Recall practice'),card=el('div','',rev);
function review(){card.replaceChildren();const t=key(new Date()),due=Object.values(items).filter(x=>x.type==='card'&&(x.due||'')<=t);
 if(!due.length)return el('p','No cards due. Add some under Flashcards.',card);
 const x=due[0];el('small',`${due.length} due, ${x.v.Subject}`,card);el('h2',x.v.Question,card);
 el('button','Show answer',card).onclick=e=>{e.target.remove();el('p',x.v.Answer,card);[['Forgot',0],['Remembered',1]].forEach(([n,ok])=>el('button',n,card).onclick=()=>{x.box=ok?Math.min((x.box||0)+1,5):0;x.due=shift(t,[1,2,4,8,16,32][x.box]);put('meta',x);review()})}}

const ins=sec2('Progress','Insights',chart),il=el('div','',ins);
function insights(){il.replaceChildren();const t=key(new Date()),span=(a,fn)=>mean(Array.from({length:7},(_,i)=>days[shift(t,-a-i)]&&fn(days[shift(t,-a-i)])));
 METRICS.forEach(([n,fn])=>{const a=span(0,fn),b=span(7,fn);if(a!=null&&b!=null)el('p',`${n}: ${a>b?'▲':a<b?'▼':'='} ${a} (previous 7 days: ${b})`,il)});
 const p=Object.keys(days).filter(k=>k>shift(t,-90)).map(k=>[sleep(days[k]),days[k].energy]).filter(x=>x[0]!=null&&x[1]!=null);
 if(p.length<14)el('p',`Sleep and energy: ${p.length} of 14 days needed before comparing.`,il);else{const hi=mean(p.filter(x=>x[0]>=7).map(x=>x[1])),lo=mean(p.filter(x=>x[0]<7).map(x=>x[1]));el('p',hi!=null&&lo!=null?`Energy averaged ${hi} after 7+ hours of sleep and ${lo} after less. This is a pattern, not proof of cause.`:'Sleep lengths are too similar to compare.',il)}
 if(!il.children.length)el('p','Log two weeks to see comparisons.',il)}

const find=sec2('Plan','Search everything'),q2=field('Goals, notes, lectures, meals',find),hits=el('div','',find);
q2.oninput=()=>{hits.replaceChildren();const s=q2.value.toLowerCase();if(s.length<2)return;Object.values(items).filter(x=>Object.values(x.v).join(' ').toLowerCase().includes(s)).slice(0,20).forEach(x=>el('p',`${TYPES[x.type][0]}: ${Object.values(x.v).filter(Boolean).slice(0,3).join(', ')}`,hits))};

const look=sec2('Settings','Customise'),colour=field('Accent colour',look);colour.type='color';
const accent=()=>cfg.accent&&document.documentElement.style.setProperty('--mark',cfg.accent);
colour.onchange=()=>{cfg.accent=colour.value;save();accent()};
el('p','Show on Today:',look);
const cards=[habits,dhikr,rings,pray,agenda],names=['Habits','Dhikr counter','Daily targets','Prayer times','Due and ready'];
const applyCards=()=>cards.forEach((s,i)=>s.classList.toggle('off',!!cfg.off?.[names[i]]));
const boxes=names.map(n=>{const b=el('button','',look);b.className='chip';b.onclick=()=>{(cfg.off||={})[n]=!cfg.off[n];save();paintBoxes()};return b});
function paintBoxes(){boxes.forEach((b,i)=>{b.textContent=(cfg.off?.[names[i]]?'○ ':'✓ ')+names[i]});applyCards()}

const oldShow=show;show=s=>{const fresh=!reports[s]?.logs;oldShow(s);const r=reports[s];
 if(fresh){const w=week(s),inW=t=>Object.values(items).filter(x=>x.type===t&&w.includes(x.v.Date));
  r.logs=[`Workouts logged: ${inW('workout').length}`,`Meals logged: ${inW('meal').length}`,`Lectures completed: ${inW('lecture').filter(x=>x.v.Status==='Completed').length}`,`Tasks done: ${inW('task').filter(x=>x.v.Status==='Done').length} of ${inW('task').length}`,...(cfg.habits||[]).map(h=>`${h}: ${w.filter(d=>days[d]?.['habit:'+h]==='Yes').length} days`)];put('meta',r)}
 el('h2','Activity',$('#view'));r.logs.forEach(l=>el('p',l,$('#view')))};

function refresh(){drawHabits();insights();review();al.replaceChildren();Object.values(items).filter(x=>x.type==='food').forEach(f=>{const b=el('button','+ '+f.v.Food,al);b.className='chip';b.onclick=()=>{const now=new Date().toISOString(),{Food,...n}=f.v,x={id:'item:meal:'+Date.now(),type:'meal',created:now,edited:now,v:{'Meal or food':Food,Date:key(new Date()),...n}};items[x.id]=x;put('meta',x);draw();b.textContent='Added '+Food}});if(!al.children.length)el('p','Save foods under My foods first.',al)}
const prev=render;render=()=>{prev();drawHabits()};
(function wait(){if(!window.ready||document.body.style.visibility)return setTimeout(wait,150);colour.value=cfg.accent||'#e0b44c';accent();paintBoxes();refresh();[...tabs.children].forEach(b=>b.addEventListener('click',refresh))})();
})();
