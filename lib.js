(()=>{
const head=document.querySelector('header'),group=el('div','',head);group.className='row';
const open=p=>{go(p);[...tabs.children].forEach(b=>b.classList.remove('on'))};
const aiBtn=el('button','✦ Ask AI',group);aiBtn.id='ai';group.append($('#theme'));$('#theme').textContent='◐';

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

(function wait(){if(!window.ready||document.body.style.visibility)return setTimeout(wait,150);tick()})();
})();
