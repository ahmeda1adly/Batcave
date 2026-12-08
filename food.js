(()=>{
// name/aliases,kcal,protein,carbs,fat,fibre per 100 g,grams per piece or serving
const DB=`chicken breast/chicken,165,31,0,3.6,0,150;chicken thigh,209,26,0,11,0,100;beef/steak,250,26,0,15,0,150;minced beef/kofta,254,17,0,20,0,100;lamb,294,25,0,21,0,120;liver,175,27,5,5,0,100;turkey,135,30,0,1,0,100;tuna,116,26,0,1,0,120;salmon,208,20,0,13,0,150;tilapia/fish,128,26,0,2.7,0,150;shrimp,99,24,0,0.3,0,100;egg,143,13,0.7,9.5,0,50;egg white,52,11,0.7,0.2,0,33;
milk,61,3.2,4.8,3.3,0,250;skim milk,34,3.4,5,0.1,0,250;yogurt/zabadi,61,3.5,4.7,3.3,0,170;greek yogurt,97,9,4,5,0,170;white cheese/feta,264,14,4,21,0,30;cheddar/cheese,403,25,1.3,33,0,30;cottage cheese,98,11,3.4,4.3,0,100;butter,717,0.9,0.1,81,0,10;
rice,130,2.7,28,0.3,0.4,180;brown rice,123,2.7,26,1,1.6,180;pasta/macaroni,158,5.8,31,0.9,1.8,180;baladi bread/baladi,250,9,50,1.5,5,90;white bread/bread/toast,265,9,49,3.2,2.7,30;fino,290,9,55,3,2.5,60;oats/oatmeal,389,17,66,7,11,40;potato,87,1.9,20,0.1,1.8,150;sweet potato,90,2,21,0.2,3.3,150;french fries/fries,312,3.4,41,15,3.8,120;corn flakes,357,7.5,84,0.4,3.3,30;
ful/fava beans/foul,110,7.6,19,0.4,5.4,200;taameya/falafel,333,13,32,18,5,20;koshari,170,6,31,2.5,3,350;lentils,116,9,20,0.4,7.9,200;lentil soup,60,3.5,10,1,2.5,300;chickpeas,164,9,27,2.6,7.6,150;hummus,166,8,14,10,6,50;tahini,595,17,21,54,9,15;molokhia,45,3,4,2,2,200;mahshi,150,3,22,6,2,40;fattah,200,9,22,8,1,300;shawarma,230,15,18,11,1.5,250;pizza,266,11,33,10,2.3,110;burger,254,13,26,11,1.5,200;
tomato,18,0.9,3.9,0.2,1.2,120;cucumber,15,0.7,3.6,0.1,0.5,150;onion,40,1.1,9,0.1,1.7,100;pepper,31,1,6,0.3,2.1,120;carrot,41,0.9,10,0.2,2.8,60;spinach,23,2.9,3.6,0.4,2.2,100;broccoli,34,2.8,7,0.4,2.6,150;lettuce,15,1.4,2.9,0.2,1.3,100;zucchini,17,1.2,3.1,0.3,1,150;eggplant,25,1,6,0.2,3,200;okra,33,1.9,7,0.2,3.2,150;salad,30,1,5,1,2,150;garlic,149,6,33,0.5,2.1,3;
banana,89,1.1,23,0.3,2.6,120;apple,52,0.3,14,0.2,2.4,180;orange,47,0.9,12,0.1,2.4,140;mango,60,0.8,15,0.4,1.6,200;dates/date,282,2.5,75,0.4,8,8;grapes,69,0.7,18,0.2,0.9,100;watermelon,30,0.6,8,0.2,0.4,280;strawberry,32,0.7,8,0.3,2,100;guava,68,2.6,14,1,5.4,100;avocado,160,2,9,15,7,150;
almonds,579,21,22,50,12.5,28;peanuts,567,26,16,49,8.5,28;peanut butter,588,25,20,50,6,16;honey,304,0.3,82,0,0,20;sugar,387,0,100,0,0,5;olive oil/oil,884,0,0,100,0,14;chocolate,535,8,59,30,3.4,40;biscuit,480,6,68,20,2,12;chips,536,7,53,35,4.8,40;ice cream,207,3.5,24,11,0.7,80;basbousa,350,5,55,13,1,80;
water,0,0,0,0,0,250;tea,1,0,0.3,0,0,200;coffee,2,0.3,0,0,0,200;cola/pepsi/soda,42,0,10.6,0,0,330;orange juice/juice,45,0.7,10,0.2,0.2,250;mango juice,55,0.3,14,0.1,0.5,250;sobia,90,1,18,2,0,250;karkade,35,0,9,0,0,250;latte,56,3,5,2.5,0,300`.replace(/\n/g,'').split(';').map(r=>{const[n,...v]=r.split(',');return{names:n.split('/'),v:v.map(Number)}});
const foods=()=>[...Object.values(items).filter(x=>x.type==='food').map(x=>({names:[x.v.Food.toLowerCase()],v:[...['Calories','Protein g','Carbs g','Fat g','Fibre g'].map(k=>Number(x.v[k])||0),100],own:true})),...DB];
const WORDS={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,half:.5};
const UNITS={kg:1000,g:1,gm:1,gram:1,grams:1,ml:1,l:1000,cup:240,cups:240,glass:250,glasses:250,can:330,tbsp:15,spoon:15,spoons:15,tsp:5};
function parse(text){return text.toLowerCase().split(/,|\n|\+|\band\b|\bwith\b/).map(s=>s.trim()).filter(Boolean).map(part=>{
 let f,best=0;for(const x of foods())for(const n of x.names)if(n.length>best&&new RegExp(`(^|\\W)${n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(es|s)?($|\\W)`).test(part)){f=x;best=n.length}
 const m=part.match(/(\d+(\.\d+)?|\b(a|an|one|two|three|four|five|six|half)\b)\s*(kg|grams?|gm|g|ml|l|cups?|glass(es)?|can|tbsp|spoons?|tsp)?(?![a-z])/);
 const n=m?(WORDS[m[1]]??+m[1]):1;return{part,f,grams:f?Math.round(n*(UNITS[m?.[4]]||f.v[5])):0}})}
const calc=(f,g)=>f.v.slice(0,5).map(x=>Math.round(x*g/10)/10);
const slotNow=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<16?'Lunch':h<21?'Dinner':'Snack'};
function logMeal(name,portion,[kcal,p,c,fat,fib],slot,day){const now=new Date().toISOString(),x={id:`item:meal:${Date.now()}${Math.random()}`,type:'meal',created:now,edited:now,v:{'Meal or food':name,Date:day,Slot:slot,Portion:portion,Calories:kcal,'Protein g':p,'Carbs g':c,'Fat g':fat,'Fibre g':fib}};items[x.id]=x;put('meta',x)}

document.querySelectorAll('section').forEach(s=>{if(['Meals','My foods','Quick meal from My foods'].includes(s.querySelector('h2')?.textContent)){s.dataset.page='Food';s.hidden=true}});
const before=document.querySelector('section[data-page="Food"]');
const add=panel('Food','What did you eat?',before),day=field('Date',add);day.type='date';day.value=key(new Date());
const slot=el('select','',el('label','Meal',add));['Breakfast','Lunch','Dinner','Snack'].forEach(s=>el('option',s,slot));slot.value=slotNow();
const say=el('textarea','',add);say.placeholder='2 eggs, 1 baladi bread, 100g chicken, a glass of milk';
const preview=el('div','',add),work=el('button','Calculate',add);work.style.width='100%';
work.onclick=()=>{preview.replaceChildren();const rows=parse(say.value);
 rows.forEach(r=>{if(!r.f)return el('p',`Not found: “${r.part}”. Add it under My foods.`,preview);const l=el('label','',preview),info=el('span','',l),g=el('input','',l);g.type='number';g.value=r.grams;
  const upd=()=>{r.grams=+g.value;const[k,p,c,f]=calc(r.f,r.grams);info.textContent=`${r.f.names[0]} (${r.f.own?'100 = 1 serving':'grams or ml'}): ${k} kcal, P ${p}, C ${c}, F ${f}`};g.oninput=upd;upd()});
 if(rows.some(r=>r.f)){const b=el('button','Add to diary',preview);b.style.width='100%';b.onclick=()=>{rows.filter(r=>r.f&&r.grams>0).forEach(r=>logMeal(r.f.names[0],r.grams+' g',calc(r.f,r.grams),slot.value,day.value));say.value='';preview.replaceChildren();draw();diary();navigator.vibrate?.(20)}}};
const dia=panel('Food','Food diary',before),body=el('div','',dia);
function diary(){body.replaceChildren();const meals=Object.values(items).filter(x=>x.type==='meal'&&x.v.Date===day.value),sum=k=>Math.round(meals.reduce((a,x)=>a+(Number(x.v[k])||0),0));
 el('h1',meals.length?sum('Calories')+' kcal':'Nothing logged',body);
 const P2=sum('Protein g'),C=sum('Carbs g'),F=sum('Fat g'),tot=P2*4+C*4+F*9||1;
 [['Protein',P2,4],['Carbs',C,4],['Fat',F,9]].forEach(([n,g,k])=>{el('small',`${n} ${g} g`,body);const m=el('div','',body);m.className='meter';el('i','',m).style.width=g*k/tot*100+'%'});
 el('small',`Fibre ${sum('Fibre g')} g. Values are estimates.`,body);
 ['Breakfast','Lunch','Dinner','Snack'].forEach(s=>{const list=meals.filter(x=>(x.v.Slot||'Snack')===s);if(!list.length)return;el('h2',s,body).style.marginTop='12px';
  list.forEach(x=>{const row=el('div','',body);row.className='row';el('span',`${x.v['Meal or food']}, ${x.v.Portion||''}, ${x.v.Calories||'?'} kcal`,row).style.flex=1;
   const cam=el('label','📷',row),file=el('input','',cam);file.type='file';file.accept='image/*';file.hidden=true;
   file.onchange=async()=>{const i=await createImageBitmap(file.files[0]),k=Math.min(1,900/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);x.photo=c.toDataURL('image/jpeg',.75);put('meta',x);diary()};
   el('button','✕',row).onclick=()=>{if(!confirm('Delete this entry?'))return;delete items[x.id];db.transaction('meta','readwrite').objectStore('meta').delete(x.id);draw();diary()};
   if(x.photo){const im=el('img','',body);im.src=x.photo;im.style.cssText='width:100%;border-radius:12px'}})})}
day.onchange=diary;
const scan=panel('Food','Barcode (needs internet once)',before),code=field('Barcode number',scan),shot=field('Or photograph the barcode',scan),note=el('p','',scan);code.inputMode='numeric';shot.type='file';shot.accept='image/*';shot.capture='environment';
shot.onchange=async()=>{try{const r=await new BarcodeDetector().detect(await createImageBitmap(shot.files[0]));code.value=r[0].rawValue;look()}catch{note.textContent='Could not read it. Type the number.'}};
async function look(){if(!/^\d{6,14}$/.test(code.value))return;try{const p=(await(await fetch(`https://world.openfoodfacts.org/api/v2/product/${code.value}.json?fields=product_name,nutriments`)).json()).product,n=p.nutriments;if(n['energy-kcal_100g']==null)throw 0;
 const x={id:'item:food:'+code.value,type:'food',created:new Date().toISOString(),v:{Food:p.product_name||code.value,Portion:'100 g',Calories:n['energy-kcal_100g'],'Protein g':n.proteins_100g??'','Carbs g':n.carbohydrates_100g??'','Fat g':n.fat_100g??'','Fibre g':n.fiber_100g??''}};items[x.id]=x;put('meta',x);draw();note.textContent=`Saved ${x.v.Food} (Open Food Facts). Type its name above.`}catch{note.textContent='Product not found, or you are offline.'}}
code.onchange=look;
const RECIPES=[['Egg and tomato shakshuka','egg:100,tomato:200,onion:50,olive oil:7','Soften onion in oil, simmer tomatoes, crack in eggs and cover until set.'],['Ful breakfast plate','ful:200,tomato:60,olive oil:10,baladi bread:90','Warm the beans, mash lightly, top with tomato and oil.'],['Chicken and rice bowl','chicken breast:150,rice:180,cucumber:80,olive oil:7','Cook chicken through, serve over rice with cucumber.'],['Tuna salad','tuna:120,lettuce:80,tomato:100,cucumber:80,olive oil:10','Chop, mix and season.'],['Lentil soup','lentils:200,onion:60,carrot:60,olive oil:7','Simmer with water until soft, then blend.'],['Banana oats','oats:50,milk:250,banana:120,honey:10','Simmer oats in milk, top with banana and honey.'],['Chicken pasta','pasta:200,chicken breast:120,tomato:150,olive oil:10','Cook chicken through, add tomato, toss with pasta.'],['Yogurt fruit cup','yogurt:170,banana:80,strawberry:80,almonds:15','Layer and serve.'],['Beef and potato tray','beef:130,potato:200,onion:60,pepper:60,olive oil:10','Roast until the beef is cooked and potatoes are tender.'],['Cheese omelette sandwich','egg:100,cheese:25,baladi bread:90,tomato:60','Cook the omelette fully, fill the bread.']];
const rec=panel('Food','Recipes from what you have',before),have=field('Ingredients you have',rec),out=el('div','',rec);have.placeholder='eggs, tomato, bread';
have.oninput=()=>{out.replaceChildren();const mineF=parse(have.value).filter(r=>r.f).map(r=>r.f);if(!mineF.length)return;
 RECIPES.map(([name,ing,how])=>{const list=ing.split(',').map(s=>{const[n,g]=s.split(':'),f=DB.find(x=>x.names.includes(n));return{n,g:+g,f}});return{name,how,list,got:list.filter(i=>mineF.includes(i.f)).length}}).filter(r=>r.got).sort((a,b)=>b.got/b.list.length-a.got/a.list.length).slice(0,4).forEach(r=>{
  const t=r.list.reduce((a,i)=>calc(i.f,i.g).map((v,j)=>Math.round((v+a[j])*10)/10),[0,0,0,0,0]),d=el('details','',out);el('summary',`${r.name} (${r.got}/${r.list.length} ingredients)`,d).style.padding='10px 0';
  el('p',r.list.map(i=>`${i.n} ${i.g} g${mineF.includes(i.f)?'':' (missing)'}`).join(', '),d);el('p',r.how,d);el('p',`${t[0]} kcal, protein ${t[1]}, carbs ${t[2]}, fat ${t[3]}`,d);el('button','I ate this',d).onclick=()=>{logMeal(r.name,'1 serving',t,slot.value,day.value);draw();diary()}})};
const tab=el('button','Food',tabs);tab.dataset.food=1;tab.style.cssText='flex:1;padding:4px 0';tab.prepend(icon('meal'));tabs.insertBefore(tab,tabs.children[3]);
tab.onclick=()=>{go('Food');[...tabs.children].forEach(x=>x.classList.toggle('on',x===tab));diary();draw()};
})();
