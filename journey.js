'use strict';
let index=0,beat=0,peek=false,answerShown=false;
let souvenirs=[],timer=0,automatic=false,collect=0;
// One discovery per hiding place. The fox's notes all belong to the same place.
const eggPlaces=['fox',...tales.filter(t=>t.egg).map(t=>t.art)];
const eggKey='snowletter-k7m29:sy:discoveries';
const found=new Set();
function readEggs(){
 try{
  const saved=JSON.parse(localStorage.getItem(eggKey));
  if(Array.isArray(saved))for(const place of saved)if(eggPlaces.includes(place))found.add(place)
 }catch{} // Some in-app browsers only allow in-memory progress.
}
readEggs();
function findEgg(place){
 if(found.has(place)||!eggPlaces.includes(place))return;
 readEggs();
 found.add(place);
 try{localStorage.setItem(eggKey,JSON.stringify([...found]))}catch{}
}
function writePostscript(){
 readEggs();
 const n=found.size,total=eggPlaces.length,ratio=n+'/'+total;
 const stars=$('eggStars');
 stars.replaceChildren();
 for(let i=0;i<total;i++){
  const star=document.createElement('i');
  if(i<n)star.className='lit';
  stars.append(star)
 }
 $('eggCount').textContent=n===0?ratio+'　Sy 藏的小彩蛋，还在等你发现呢。':
  n===total?ratio+'　Sy 藏的小彩蛋，全被你找到啦！':
  '你已经找到 '+ratio+' 个 Sy 藏的小彩蛋啦！';
 $('allFound').hidden=n!==total;
}
const autoBtn=$('auto'),page=$('pages'),spot=$('glint');
const photos=tales.map(t=>t.art+'.webp');
const warmed=[];
function warm(i){if(!photos[i]||warmed[i])return;const im=new Image();im.src=photos[i];warmed[i]=im}
warm(0);
function resetJourney(){
 stopFilm();priorPage=[];index=beat=collect=0;souvenirs=[];foxPage=-1;peek=answerShown=false;
 $('stops').replaceChildren();page.replaceChildren();$('recall').textContent='';
}
function fireColor(){return ['#ff96ac','#ffd17a','#78deff'][souvenirs[4]??1]}
function startTrip(){show('trip');arrive(0)}
function arrive(i){
 clearMagic();
 if(i>=tales.length){
  const taste=tales[1].picks[souvenirs[1]],songLine=['愿落雪替我轻轻说一声晚安。','愿你每次到站，都有人等你。','晚安。明早的第一句早安也给你。'][souvenirs[3]];
  const last=['愿你明天一睁眼，就有好事发生。','辛苦啦，愿你今晚睡得又香又甜。','愿你不用逞强，也有人懂你的心事。'][souvenirs[0]];
  $('recall').textContent=[taste+'馅的汤圆，我记住啦。',last,songLine].join('\n');
  show('wishes');flash();plan(3600);return
 }
 index=i;beat=0;peek=answerShown=false;
 const t=tales[i];warm(i+1);$('vista').src=photos[i];$('vista').alt=t.title;
 $('art').style.backgroundImage='url("'+photos[i]+'")';
 $('art').className=t.art;
 $('art').getAnimations?.()?.forEach(a=>a.cancel());
 $('art').animate?.([{opacity:.23},{opacity:1}],{duration:reduce?1:950});
 $('stops').innerHTML=tales.map((x,k)=>'<span class="'+(k<i?'passed':k===i?'here':'')+'">'+x.place+'</span>').join('');
 if(t.egg){spot.style.setProperty('--x',t.egg[0]);spot.style.setProperty('--y',t.egg[1])}
 renderTrip()
}
function panel(tag,title,copy,buttons,extra=''){
 page.innerHTML='<div class="entry"><small>'+tag+'</small><h2>'+title+'</h2><p>'+copy+'</p><div class="options">'+buttons.map((label,k)=>'<button class="'+(buttons.length===1?'gold':'option')+'" data-i="'+k+'">'+label+'</button>').join('')+'</div>'+extra+'</div>';
 page.scrollTop=0
}
function renderTrip(){
 const t=tales[index];spot.hidden=peek||!t.egg;
 spot.classList.toggle('seen',found.has(t.art));

 if(peek){panel('Sy 悄悄对你说',t.egg[2],t.egg[3],['收好这句话']);return}
 if(beat===0)panel('冬至夜游  ·  '+t.place,t.title,t.arrival,['解开灯谜']);
 if(beat===1)panel('灯下猜谜  ·  '+t.kind,'猜猜我是谁',t.riddle,t.options,'<div id="help"><button id="hint">给点提示</button><button id="reveal">直接揭晓</button></div>');
 if(beat===2){
  const name=t.options[t.key];
  panel((answerShown?'谜底揭晓':'猜对啦')+'  ·  '+name,t.solve,t.question,t.picks);
  if(index===4)page.querySelectorAll('.option').forEach((el,k)=>el.style.setProperty('--tone',['#ff96ac','#ffd17a','#78deff'][k]))
 }
 if(beat===3)panel('Sy 想对你说  ·  '+t.picks[souvenirs[index]],['陪你慢慢走','有一颗留给你','月光替你守夜','寄给你的声音','等天色慢慢暗下来'][index],t.replies[souvenirs[index]],[t.go]);
 plan([8400,9500,6500,9000][beat])
}
function solve(pass){answerShown=pass;beat=2;chime(index%4);burst(W*.5,H*.38,Math.min(W,H)*.2,60);renderTrip()}
function respond(k){
 const t=tales[index];
 if(peek){
  peek=false;spot.hidden=false;
  page.replaceChildren(...priorPage);
  priorPage=[];spot.classList.add('seen');
  plan([8400,9500,6500,9000][beat]);return
 }
 if(beat===0){beat=1;chime(1);renderTrip();return}
 if(beat===1){
  if(k===t.key)return solve(false);
  const b=page.querySelectorAll('.option')[k];b.disabled=true;
  $('hint').textContent='差一点啦。'+t.hint;$('hint').className='clue';plan(6500);return
 }
 if(beat===2){
  souvenirs[index]=k;beat=3;chime(k);burst(.5*W,.36*H,Math.min(W,H)*.24,75,index===4?fireColor():null);
  renderTrip();return
 }
 chime(2);arrive(index+1)
}
page.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='hint'){b.className='clue';b.textContent=tales[index].hint;plan(7000)}
 else if(b.id==='reveal')solve(true);
 else if(!b.disabled)respond(Number(b.dataset.i))
};
let priorPage=[];
spot.onclick=()=>{
 if(phase!=='trip'||peek||!tales[index].egg)return;
 clearTimeout(timer);priorPage=Array.from(page.childNodes);peek=true;findEgg(tales[index].art);
 const r=spot.getBoundingClientRect();magicAt(['paws','dumpling','crystal'][index],r.left+r.width/2,r.top+r.height/2,true);renderTrip();plan(9900)
};
function plan(delay){
 clearTimeout(timer);
 if(automatic&&!document.hidden)timer=setTimeout(stepFilm,delay)
}
function stepFilm(){
 if(!automatic||document.hidden)return;
 if(phase==='home'){if(!busy&&$('secret').hidden)$('start').click();return}
 if(phase==='trip'){respond(peek?0:beat===1?tales[index].key:beat===2?[1,1,0,2,0][index]:0);return}
 if(phase==='wishes'){
  const next=lights.find(b=>!b.classList.contains('lit'));
  if(next)next.click();else if(!busy)$('release').click();else plan(500);
 }else if(phase==='finale')$('mail').click();
}
function switchFilm(on){
 automatic=on;clearTimeout(timer);autoBtn.setAttribute('aria-pressed',String(on));
 autoBtn.setAttribute('aria-label',on?'暂停自动放映':'继续自动放映');
 autoBtn.querySelector('path').setAttribute('d',on?'M8 5v14M16 5v14':'M7 4L20 12 7 20Z');
}
function stopFilm(){switchFilm(false)}
$('watch').onclick=()=>{if(!busy){switchFilm(true);$('start').click()}};
autoBtn.onclick=()=>{switchFilm(!automatic);plan(phase==='trip'?7500:4500)};
lights.forEach(b=>b.addEventListener('click',()=>{if(!busy)plan(4600)}));
$('release').addEventListener('click',()=>plan(11700));
$('mail').addEventListener('click',stopFilm);
document.addEventListener('visibilitychange',()=>{if(automatic)plan(6500)});
function drawSpecial(t,dt){
 if(reduce)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 let w=world.clientWidth,h=world.clientHeight;
 if(index===2||index===4){
  for(let i=0;i<46;i++){
   let f=(t*.09+i*.391)%1;dot(w*((i*.741+Math.sin(t+i)*.032)%1),h*(.66-f*.62),3+(i%7),index===4?'#ffbd54':'#95ffff',.7*Math.sin(f*Math.PI))
  }
 }else if(index===3){
  ctx.lineWidth=1.3;ctx.strokeStyle='#ffd1a0';
  for(let k=1;k<45;k++){
   let f=(t*(.24+k%5*.035)+k*.417)%1,a=k*2.4;
   ctx.globalAlpha=.75*Math.sin(f*PI);ctx.beginPath();
   for(const z of [f,f+.02+.08*f])ctx.lineTo(w*(.55+Math.cos(a)*z*z),h*(.3+Math.sin(a)*z*z*.7));
   ctx.stroke()
  }
 }else if(index===1){
  for(let i=0;i<18;i++){
   let f=(t*.29+i/18)%1;
   dot(w*(.43+.045*Math.sin(t+f*6)),h*(.5-f*.25),17+f*38,'#ffeab4',.053*Math.sin(f*PI))
  }
 }
 ctx.restore()
}

// A first wish for every visit, then a different one for each extra tangyuan.
const sweets=[
 ['笑口常开','愿你天天开心，天天幸福！\n你一笑，我这边也跟着放晴啦。'],
 ['心想事成','愿你用心做的事，都有好结果。\n等你的好消息，我请你吃甜的。'],
 ['平安喜乐','愿你出门有晴天，回家有热饭。\n不管走多远，都有人惦记你。'],
 ['好事成双','愿你的每一天都藏着小惊喜。\n一份是好运，另一份我来准备。'],
 ['好梦常伴','愿你今晚睡得香，明早笑着醒。\n梦里那颗最甜的汤圆也留给你。']
];
let treatTimer=0,wishNumber=0;
function closeWish(){
 clearTimeout(treatTimer);treatTimer=0;
 $('tangyuan').classList.remove('eaten');
 $('goodWish').hidden=true;
 $('letter').inert=false;
 document.querySelector('header').inert=false
}
function clearTreat(){
 closeWish();wishNumber=0
}
function acceptWish(){
 if($('goodWish').hidden)return;
 closeWish();$('tangyuan').focus({preventScroll:true})
}
$('tangyuan').onclick=()=>{
 if(phase!=='letter'||treatTimer||!$('goodWish').hidden)return;
 const btn=$('tangyuan'),r=btn.getBoundingClientRect();
 btn.classList.add('eaten');
 magicAt('candy',r.left+r.width/2,r.top+r.height*.45,true);
 treatTimer=setTimeout(()=>{
  treatTimer=0;
  if(phase!=='letter')return;
  const [title,words]=sweets[wishNumber++%sweets.length];
  $('flavor').textContent='一颗'+tales[1].picks[souvenirs[1]??0]+'汤圆的祝福';
  $('wishTitle').textContent=title;
  $('wishLine').textContent=words;
  $('goodWish').hidden=false;
  $('letter').inert=true;
  document.querySelector('header').inert=true;
  $('takeWish').focus({preventScroll:true});
  chime(2)
 },reduce?0:545)
};
$('takeWish').onclick=acceptWish;
$('goodWish').onclick=e=>{if(e.target===$('goodWish'))acceptWish()};
document.addEventListener('keydown',e=>{
 if($('goodWish').hidden)return;
 if(e.key==='Escape')acceptWish();
 if(e.key==='Tab'){e.preventDefault();$('takeWish').focus()}
});
