function prayerTimes(day,lat,lon,method){
 const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),mod=(a,n)=>(a%n+n)%n;
 const[Y,M,D]=day.split('-').map(Number),d=Date.UTC(Y,M-1,D,12)/864e5+2440587.5-2451545-lon/360;
 const g=357.529+.98560028*d,q=280.459+.98564736*d,L=q+1.915*sin(g)+.02*sin(2*g),e=23.439-36e-8*d;
 const ra=Math.atan2(cos(e)*sin(L),cos(L))/R/15,dec=Math.asin(sin(e)*sin(L))/R,eq=mod(q/15-ra+12,24)-12;
 const noon=12-new Date(Y,M-1,D,12).getTimezoneOffset()/60-lon/15-eq;
 const ha=a=>Math.acos((sin(a)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/R/15;
 const[f,i]={Egyptian:[19.5,17.5],'Muslim World League':[18,17],Karachi:[18,18],ISNA:[15,15],'Umm al-Qura':[18.5,0]}[method];
 const set=noon+ha(-.833),asr=noon+ha(Math.atan(1/(1+Math.tan(Math.abs(lat-dec)*R)))/R);
 const fmt=h=>{if(isNaN(h))return'unavailable';const m=mod(Math.round(h*60),1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 return{Fajr:fmt(noon-ha(-f)),Sunrise:fmt(noon-ha(-.833)),Dhuhr:fmt(noon),Asr:fmt(asr),Maghrib:fmt(set),Isha:fmt(i?noon+ha(-i):set+1.5)};
}
const METHODS=['Egyptian','Muslim World League','Karachi','ISNA','Umm al-Qura'];
function panel(page,title,before){const s=el('section');s.dataset.page=page;s.hidden=page!=='Today';(before||$('#rep')).before(s);el('h2',title,s);return s}
const agenda=panel('Today','Due and ready',$('#week').nextElementSibling);
function drawAgenda(){while(agenda.children.length>1)agenda.lastChild.remove();const t=key(new Date()),last=shift(t,-date(t).getDay()-7);
 const due=Object.values(items).filter(x=>x.type==='task'&&x.v.Status==='Planned'&&x.v.Date&&x.v.Date<=t);
 due.forEach(x=>el('p',`${x.v.Title}${x.v.Date<t?' (from '+x.v.Date+')':x.v.Time?' at '+x.v.Time:''}`,agenda));
 if(!due.length)el('p','No planned tasks due.',agenda);
 if(!reports[last]&&week(last).some(k=>days[k]))el('button','View weekly results',agenda).onclick=()=>{go('Progress');show(last)}}
tabs.addEventListener('click',drawAgenda);
const faith=$('#prayers').parentElement,times=el('p','',faith);
const extra=(name,type,opts)=>{const i=el(opts?'select':'input','',el('label',name,faith));if(opts)['',...opts].forEach(o=>el('option',o||'Not recorded',i).value=o);else{i.type=type;if(type==='number')i.min=0}i.dataset.k=name;i.onchange=()=>set(name,type==='number'&&i.value!==''?+i.value:i.value)};
extra('Quran pages read','number');extra('Quran memorisation','text');extra('Morning adhkar','',['Done','Partly']);extra('Evening adhkar','',['Done','Partly']);extra('Islamic learning','text');
const loc=panel('Settings','Prayer time location');
const field=(name,parent)=>el('input','',el('label',name,parent));
const lat=field('Latitude',loc),lon=field('Longitude',loc),method=el('select','',el('label','Calculation method',loc));METHODS.forEach(m=>el('option',m,method));
function showTimes(){const p=cfg.place;times.textContent=p?'Calculated times for '+sel+': '+Object.entries(prayerTimes(sel,p.lat,p.lon,p.method)).map(x=>x.join(' ')).join(', ')+'. Check against your local mosque.':'Set your location in Settings to see prayer times.'}
const savePlace=()=>{if(lat.value===''||lon.value===''||Math.abs(lat.value)>90||Math.abs(lon.value)>180)return;cfg.place={lat:+lat.value,lon:+lon.value,method:method.value};put('meta',cfg);showTimes()};
lat.onchange=lon.onchange=method.onchange=savePlace;
el('button','Use my location',loc).onclick=()=>navigator.geolocation.getCurrentPosition(p=>{lat.value=p.coords.latitude.toFixed(3);lon.value=p.coords.longitude.toFixed(3);savePlace()},()=>alert('Location unavailable. Type it in instead.'));
$('#week').addEventListener('click',()=>showTimes());['#prev','#next'].forEach(s=>$(s).addEventListener('click',()=>showTimes()));
const EX=[['Push-up','Bodyweight','Chest, triceps, front shoulders','None','Keep a straight line from head to heels; lower under control.'],
['Bodyweight squat','Bodyweight','Quadriceps, glutes','None','Feet flat, knees follow toes, go as deep as is comfortable.'],
['Reverse lunge','Bodyweight','Quadriceps, glutes','None','Step back, lower gently, push through the front foot.'],
['Plank','Bodyweight','Abdominals, trunk','None','Brace and keep hips level; stop when form slips.'],
['Pull-up','Bodyweight','Lats, biceps','Bar','Start from a controlled hang; pull elbows down.'],
['Goblet squat','Dumbbells','Quadriceps, glutes','One dumbbell','Hold at chest, torso upright.'],
['One-arm row','Dumbbells','Lats, upper back, biceps','Dumbbell, bench','Back flat; pull elbow towards hip.'],
['Dumbbell press','Dumbbells','Chest, triceps, front shoulders','Dumbbells, bench','Wrists over elbows; lower slowly.'],
['Romanian deadlift','Weights','Hamstrings, glutes, lower back','Barbell or dumbbells','Hinge at hips, soft knees, neutral back.'],
['Walking or running','Cardio','Legs, heart and lungs','Suitable shoes','Build up gradually.']];
const lib=panel('Log','Exercise guide'),q=field('Search exercise or muscle',lib),res=el('div','',lib);
q.oninput=()=>{res.replaceChildren();EX.filter(x=>x.join(' ').toLowerCase().includes(q.value.toLowerCase())).forEach(([n,c,m,eq,how])=>{const d=el('details','',res);el('summary',n,d).style.padding='10px 0';el('p',`${c}. Works: ${m}. Needs: ${eq}. ${how} Stop if it hurts.`,d)})};q.oninput();
const sec=panel('Settings','App lock and storage'),mins=field('Lock after minutes away',sec);mins.type='number';mins.min=0;
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].join('.');
el('button','Set or remove PIN',sec).onclick=async()=>{const p=prompt('New PIN (4 or more digits). Leave empty to remove. Export a backup first: a forgotten PIN cannot be recovered.');if(p===null)return;if(p&&!/^\d{4,}$/.test(p))return alert('Use at least 4 digits.');const salt=String(crypto.getRandomValues(new Uint32Array(1))[0]);cfg.pin=p?{salt,h:await hash(salt+p)}:null;put('meta',cfg);alert(p?'PIN set':'PIN removed')};
el('small','The PIN hides the screen. It does not encrypt your data.',sec);
const used=el('p','',sec);navigator.storage?.estimate().then(e=>used.textContent=`Storage used: ${(e.usage/1048576).toFixed(1)} MB`);
mins.onchange=()=>{cfg.lockAfter=+mins.value;put('meta',cfg)};
const veil=el('div');veil.style.cssText='position:fixed;inset:0;z-index:9;background:var(--bg);padding:25vh 24px';veil.hidden=true;
const pin=field('Enter PIN',veil);pin.type='password';pin.inputMode='numeric';
el('button','Unlock',veil).onclick=async()=>{if(await hash(cfg.pin.salt+pin.value)===cfg.pin.h){veil.hidden=true;pin.value=''}else{pin.value='';pin.placeholder='Wrong PIN'}};
document.body.append(veil);
let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(cfg.pin&&Date.now()-away>=(cfg.lockAfter||0)*6e4)veil.hidden=false});
document.body.style.visibility='hidden';
(function begin(n=0){if(!(window.ready&&n>2)&&n<60)return setTimeout(()=>begin(window.ready?n+1:n+.5),60);
 if(cfg.pin)veil.hidden=false;document.body.style.visibility='';mins.value=cfg.lockAfter||0;
 if(cfg.place){lat.value=cfg.place.lat;lon.value=cfg.place.lon;method.value=cfg.place.method}
 render();showTimes();drawAgenda()})();
