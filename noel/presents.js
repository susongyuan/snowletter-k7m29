'use strict';
const panel=$('presents'),cinema=$('cinema'),film=$('mv');
const gifts=[
 ['星空放映厅','《圣诞星》MV','#ed7561','M5 10h30v23H5z M5 16h30 M14 10l-4 6m12-6-4 6m12-6-4 6M17 21l8 4-8 4z'],
 ['摘一颗星','接住狮子座流星','#62bdff','M27 3q1 10 9 11-8 2-9 11-2-9-10-11 8-1 10-11ZM5 27l12-9m-5 11 10-8M5 35l15-11'],
 ['口袋八音盒','弹一曲圣诞歌','#b493ff','M14 29V10l17-5v20M14 16l17-5M14 29a5 4-22 1 1-10 1 5 4-22 1 1 10-1m17-4a5 4-22 1 1-10 1 5 4-22 1 1 10-1'],
 ['初雪水晶球','给小屋摇一场雪','#60dfdc','M11 29a14 14 0 1 1 18 0M10 29h20l3 6H7zM12 21l8-6 8 6m-13-2v6h10v-6M13 11h.4m13 1h.4m-3-4h.4'],
 ['明信片慢递','寄给明年的你','#ff99bb','M4 9h32v23H4zM5 11l15 12 15-12M5 31l11-11m19 11L24 20M18 4h4m-2-2v4'],
 ['橙子好运签','选一张，翻开它','#ffb852','M18 13Q11 8 10 4q10-1 11 9 3-6 9-7M20 13a12 11 0 1 0 .1 0M13 22q0-3 3-4M25 25h.3m-3 3h.4']
];
const seen=new Set(),palette=['#ffe0a0','#a1d3ff','#ffcab1'];
let activeBell=-1,artist=0,songTimer=0,visualTime=0,sceneChange=0,chosen=-1,bag=[],savedCard=null;
function nearestBell(x,y){
 let best=Math.max(23,S*.064),match;
 for(const b of bellHits){const d=Math.hypot(x-b.x,y-b.y);if(d<best){best=d;match=b}}
 return match
}
function icon(i){return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+gifts[i][3]+'"/></svg>'}
function clearScene(){
 cancelAnimationFrame(artist);clearTimeout(songTimer);artist=songTimer=0;
}
function closePresents(){
 clearScene();panel.innerHTML='';activeBell=-1;savedCard=null
}
function button(action,label,gold=false){
 return '<button data-choice="'+action+'"'+(gold?' class="gold"':'')+'>'+label+'</button>'
}
function frameGift(title,content){
 clearScene();popup(panel);
 panel.innerHTML='<button class="cross" data-choice="exit" aria-label="回到圣诞树">×</button>'+
 (activeBell<0?'':'<button class="backBells" data-choice="list" aria-label="查看全部铃铛"><svg viewBox="0 0 26 26"><path d="M17 4L8 13l9 9"/></svg></button>')+
 '<small>'+(activeBell<0?'CHRISTMAS BELLS':'NO. 0'+(activeBell+1)+'  ·  FOR YOU')+'</small><h2>'+title+'</h2>'+content;
 panel.scrollTop=0
}
function listGifts(){
 activeBell=-1;
 frameGift('六枚圣诞铃','<div id="bellsGrid">'+gifts.map(([name,desc,col],i)=>'<button data-choice="g'+i+'" style="--glow:'+col+'50;--lit:'+col+'aa">'+icon(i)+'<b>'+name+'</b><span>'+desc+'</span>'+(seen.has(i)?'<i></i>':'')+'</button>').join('')+'</div><div class="minor">已听见 '+seen.size+' / 6 枚铃声</div>'+(encoreTime>=0?button('ticket','我的纪念票',true):''))
}
function stageWindow(hint=''){
 return '<button id="window" data-choice="scene" aria-label="'+(hint||gifts[activeBell][0])+'"><canvas width="800" height="465" id="mini"></canvas>'+(hint?'<span class="badge">'+hint+'</span>':'')+'</button>'
}
function animate(draw){
 const cv=$('mini'),ctx=cv.getContext('2d');let start=performance.now(),last=-1000;
 sceneChange=-88;visualTime=0;
 function paint(ts){
  if(!document.hidden&&ts-last>32){
   last=ts;visualTime=(ts-start)/1000;
   ctx.save();ctx.globalAlpha=1;ctx.clearRect(0,0,800,465);draw(ctx,visualTime);ctx.restore()
  }
  if(cv.isConnected)artist=requestAnimationFrame(paint)
 }
 paint(start)
}
function openBell(id){
 unlock();clearScene();seen.add(id);activeBell=id;chosen=-1;
 if(id===0)return premiere();
 if(id===1)return leonids();
 if(id===2)return musicBox();
 if(id===3)return globe();
 if(id===4)return postOffice();
 drawChoice()
}
$('collection').onclick=()=>{unlock();chime(0);listGifts()};
function colorWash(c,stops,h=465){
 const g=c.createLinearGradient(0,0,0,h);
 stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
 c.fillStyle=g;c.fillRect(0,0,800,h)
}
function disk(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function polygon(c,points,col){
 c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 c.closePath();c.fillStyle=col;c.fill()
}
function skyWindow(c,t){
 colorWash(c,['#030923','#1b2651','#494369']);
 c.save();c.globalCompositeOperation='lighter';
 const picture=$('scenery').querySelector('img');
 if(picture.naturalWidth){c.globalAlpha=.6;c.drawImage(picture,0,0,800,465);c.globalAlpha=1}
 halo(c,190,170,360,'#583c91',.25);
 for(const [u,z,w,r] of sky){
  c.globalAlpha=.42+.39*sin(t*1.6+u*42);
  disk(c,u*800,z*465,.58+r*1.62,w>.76?'#ffd39c':'#edf8ff')
 }
 c.restore()
}
function streak(c,x,y,l,k,bright){
 const g=c.createLinearGradient(x,y,x+l,y-k);g.addColorStop(0,'#fff9da');g.addColorStop(.22,'#accaffaa');g.addColorStop(1,'#829aff00');
 line(c,x,y,x+l,y-k,g,2.2,bright);c.globalAlpha=1;
 halo(c,x,y,18,'#aecaff',bright)
}
function shooting(c,t){
 skyWindow(c,t);c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<33;i++){
  const [u,w,z,k]=sky[i],q=(t*(.23+k*.56)+u)%1;
  streak(c,1060*w-330*q,550*z-160+250*q,90+k*155,(90+k*155)*.62,sin(PI*q))
 }
 const age=t-sceneChange,catching=chosen===1;
 const flight=catching?ramp(0,1,age):0;
 const x=mix(407+151*cos(t*1.34),400,flight),y=mix(185-64*cos(t*1.34),215,flight);
 if(!catching)streak(c,x,y,254,122,.95);
 if(catching)explosion(c,400,215,303,age,1);
 flare(c,x,y,64+44*flight+11*sin(t*3),1,'#ffda83',t*.25,true);
 c.restore();
 for(let j=0;j<2;j++){
  const pts=[[0,465]];
  for(let i=0;i<=80;i++)pts.push([i*10,349+j*43+20*sin(i*.25+j*2.2)+17*cos(i*.138)+6*sin(i*2)]);
  pts.push([800,465]);polygon(c,pts,j?'#060c21':'#101832')
 }
}
function leonids(){
 frameGift('摘一颗星',stageWindow('轻点，接住这颗星')+'<p>狮子座流星雨路过圣诞夜。<br>快，挑一颗最亮的！</p>');
 animate(shooting)
}
function catchStar(){
 if(chosen===1)return;
 chosen=1;sceneChange=visualTime;chime(8);
 $('window').querySelector('.badge')?.remove();
 panel.querySelector('p').innerHTML='这颗我替你摘下来了。<br>不用赶着许愿，慢慢想，它会等你。';
 panel.insertAdjacentHTML('beforeend','<div class="inline">'+button('repeat','再看一次')+button('save','收藏这颗星',true)+'</div>');
 savedCard=['摘一颗星','这颗我替你摘下来了。','不用赶着许愿，慢慢想，它会等你。']
}
function snowWorld(c,t){
 skyWindow(c,t);
 const shake=Math.max(0,t-sceneChange),strength=Math.exp(-shake*1.06);
 c.translate(400,217);c.rotate(strength*.18*sin(shake*13));
 halo(c,0,0,279,'#86ceff',.72);
 c.save();c.beginPath();c.arc(0,0,187,0,TAU);c.clip();
 c.translate(-400,-217);colorWash(c,['#0d1640','#4065a6','#efb2aa']);
 disk(c,445,119,37,'#fff2c9');halo(c,445,119,86,'#ffda91',.84);
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
  const x=168+i*93+j*28,y=136+37*j+27*cos(4*i+j);
  polygon(c,[[x-132,313],[x,y],[x+122,313]],j?'#293d70':'#4c5d96');
  polygon(c,[[x-40,y+53],[x,y],[x+36,y+55],[x+3,y+32],[x-15,y+50],[x-23,y+39]],'#dddfff')
 }
 for(let i=0;i<29;i++){
  const x=217+i*14,y=306+13*sin(i*5);
  const r=32+52*sky[i][0]+(i%5)*11;
  for(let j=0;j<4;j++)polygon(c,[[x-r*.24+j*3,y-j*r*.16],[x,y-r*.62-j*r*.16],[x+r*.24-j*3,y-j*r*.16]],i%3?'#11254a':'#19335c')
 }
 disk(c,390,687,412,'#d0e6ff');disk(c,460,739,440,'#eff5ff');
 c.fillStyle='#49263a';c.fillRect(345,224,102,74);c.fillRect(419,190,15,40);
 polygon(c,[[324,238],[396,176],[466,238]],'#852e3c');
 polygon(c,[[321,239],[396,168],[472,239],[458,237],[396,188],[335,241]],'#fffaf1');
 for(const x of [359,398,430]){
  c.fillStyle='#ffca68';c.fillRect(x-8,249,16,x===398?49:19);halo(c,x,260,42,'#ff922c',.84)
 }
 for(let i=0;i<8;i++)disk(c,422+9*sin(t*1.7+i*.45),190-((t*28+8*i)%64),3+i*.86,'#fff4ed33');
 for(let i=0;i<277;i++){
  const [u,k,z,r]=sky[i],p=t*(.06+.13*r)+k+strength*(.6+z*.72);
  const x=205+391*u+12*sin(p*7+z*24)+79*strength*sin(k*53+shake*4);
  disk(c,x,(p%1)*407,.9+2.82*r*r,'#fffaffd9')
 }
 c.restore();c.strokeStyle='#d6f6ffc7';c.lineWidth=3;c.beginPath();c.arc(0,0,186,0,TAU);c.stroke();
 c.strokeStyle='#ffffff85';c.lineWidth=8;c.beginPath();c.arc(0,0,171,3.54,4.17);c.stroke();
 polygon(c,[[-102,155],[102,155],[127,205],[-127,205]],'#593039');
 for(const y of [156,195])line(c,-y*.63,y,y*.63,y,'#ffcf81',8,1);
 halo(c,0,200,197,'#ffbd67',.51,.12)
}
function globe(){
 frameGift('初雪水晶球',stageWindow()+'<p>窗外下雪，屋里煮茶。<br>愿你忙完一天，总有热乎乎的盼头。</p>'+button('scene','再下一场雪',true));
 animate(snowWorld);sceneChange=0
}
const melody=[2,2,2,null,2,2,2,null,2,4,0,1,2,null,null,null,3,3,3,3,3,2,2,2,2,1,1,2,1,null,4,null];
const tones=[523.25,587.33,659.25,698.46,784];
let lastKey=2;
function note(n){
 lastKey=n;sceneChange=visualTime;
 panel.querySelectorAll('.keys button').forEach((el,i)=>el.classList.toggle('on',n===i));
 if(!audio||!sound)return;
 const now=audio.currentTime;
 for(const f of [1,2.003,3.02]){
  const o=audio.createOscillator(),gain=audio.createGain();o.frequency.value=tones[n]*f;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.145/(f*f),now+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.35/f);o.connect(gain).connect(audio.destination);o.start(now);o.stop(now+1.39)
 }
}
function soundOn(){
 if(!sound)$('sound').click();unlock()
}
function musicBox(){
 frameGift('口袋八音盒',stageWindow()+'<div class="stubs keys">'+['Do','Re','Mi','Fa','Sol'].map((k,i)=>button('key'+i,k)).join('')+'</div><div class="minor">点音符试试，或者听一小段《铃儿响叮当》</div><button class="gold" data-choice="song" id="sing">听一小段</button>');
 animate((c,t)=>{
  skyWindow(c,t);const age=t-sceneChange;
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<5;i++){
   const hot=i===lastKey?Math.exp(-age*2.9):0,x=133+133*i,y=205+45*sin(t*2+i*.97)-41*hot;
   line(c,x,0,x,y,'#ffe1ad',1.7,.75);c.globalAlpha=1;
   halo(c,x,y,120,palette[i%3],.42+hot);
   c.globalCompositeOperation='source-over';ringBell(c,x,y,42+.7*sin(t)+10*hot,.18*sin(t*2+i*.97)+hot*.53*sin(age*25),1,i);c.globalCompositeOperation='lighter';
   if(i===lastKey)explosion(c,x,y,140,age,.74)
  }
  c.restore()
 })
}
function soundtrack(){
 const el=$('sing');
 if(songTimer){clearTimeout(songTimer);songTimer=0;el.textContent='重新播放';return}
 soundOn();let beat=0;el.textContent='停一下';
 function tick(){
  if(activeBell!==2||!el.isConnected)return;
  if(beat>=32){songTimer=0;el.textContent='再听一次';return}
  const n=melody[beat++];if(n!==null)note(n);
  songTimer=setTimeout(tick,243)
 }
 tick()
}
const destinations=[
 ['看海','愿你遇到的每一阵海风，','都刚好把烦恼吹远一点。'],
 ['雪山','愿你走过长长的上坡路，','一抬头，正好看见日照金山。'],
 ['森林','愿你有许多个空闲的下午，','可以慢慢走，把喜欢的路再走一遍。']
];
function landscape(c,t,i){
 const sea=i===0,woods=i===2;
 colorWash(c,woods?['#183353','#84b999','#ffdda0']:sea?['#344884','#f19586','#ffd799','#423969']:['#121b4e','#865f95','#ffc7a1']);
 const x=sea?538:woods?329:570,y=sea?230:woods?120:137;
 halo(c,x,y,191,'#ffbf63',.7);disk(c,x,y,45,'#fff5cb');
 for(let j=0;j<75;j++){
  const [u,k]=sky[j];disk(c,u*800,k*149,1,'#ffefc9ad')
 }
 if(sea){
  c.save();c.translate(0,253);colorWash(c,['#eb9c8f','#5d608d','#13244e'],212);
  for(let j=0;j<sky.length;j++){
   const [u,k,w]=sky[j],y=k*212,X=u*840-10+7*cos(w*11+t);
   const bright=Math.abs(X-x)<(16+72*k)*w;
   line(c,X,y,X+w*38,y,bright?'#fff2be':'#e9e5ff',1+w*3,bright?.8:.2);
  }
  c.restore();
  for(let j=0;j<4;j++){
   const X=190+46*j+12*sin(t*.58),Y=135+32*sin(j+t*.95);
   line(c,X-11,Y-4,X,Y+3,'#221e38',3,1);line(c,X,Y+3,X+15,Y-5,'#221e38',3,1)
  }
 }else{
  for(let j=0;j<3;j++)for(let k=0;k<7;k++){
   const X=k*143-27*j,y=108+84*j+59*sin(k*7+j*2.5);
   polygon(c,[[X-225,465],[X,y],[X+248,465]],(woods?['#638b8f','#2e646c','#174750']:['#524471','#3a3a67','#1a2049'])[j]);
   if(!woods){
    const col=j===0?'#ffd5ac':j===1?'#ffac70':'#9f7490';
    polygon(c,[[X-64,y+100],[X,y],[X+91,y+143],[X+24,y+62],[X+16,y+87],[X-14,y+51]],col);
    polygon(c,[[X-64,y+100],[X,y],[X-20,y+87],[X-30,y+74],[X-40,y+93]],'#d5ddff')
   }
  }
  if(woods)for(let j=0;j<60;j++){
   const x=sky[j][0]*818,y=484-sky[j][2]*50,h=104+(Math.abs(x-383)*.55+54)*sky[j][1];
   for(let k=0;k<4;k++)polygon(c,[[x-h*(.24-.034*k),y-k*h*.192],[x,y-(k*.192+.49)*h],[x+h*(.24-.034*k),y-k*h*.192]],j%2?'#143746':'#102936')
  }
  for(let j=0;j<85;j++){
   const [u,k,w]=sky[j];disk(c,u*800,215+((k+(woods?-.018:.03)*t)%1+1)%1*268,1+2*w,woods?'#ffe7a5c4':'#ffffffae')
  }
 }
}
function postOffice(){
 chosen=0;
 frameGift('明信片慢递',stageWindow()+'<div class="stubs">'+destinations.map(([k],i)=>button('place'+i,k)).join('')+'</div><p id="postWords"></p>'+button('save','收下明信片',true));
 animate((c,t)=>landscape(c,t,chosen));place(0)
}
function place(i){
 chosen=i;const [name,a,b]=destinations[i];$('postWords').innerHTML=a+'<br>'+b;
 panel.querySelectorAll('.stubs button').forEach((el,j)=>el.classList.toggle('on',j===i));
 savedCard=['寄给明年的你',a,b]
}
FORTUNES.push(
 ['睡个好觉','愿你的烦恼比手机先没电，','明早醒来，快乐先开机。'],
 ['恰逢其时','愿你等的车刚好进站，','惦记的那件事，刚好有回音。'],
 ['灵感满格','愿你偶尔走个神，','也能捡到一个闪闪发光的好点子。'],
 ['晴天特供','愿你出门时雨刚好停，','抬头还能撞见一小截彩虹。']
);
function drawChoice(){
 chosen=-1;
 if(bag.length<1){
  bag=FORTUNES.map((_,i)=>i);
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag.slice(0,3).includes(fi))bag.push(...bag.splice(0,3))
 }
 frameGift('橙子好运签','<p>挑一张最有眼缘的，看看今天的好运。</p><div class="choices">'+['星光','暖橙','初雪'].map((k,i)=>'<button class="choice" data-choice="pick'+i+'">'+icon([1,5,3][i])+k+'</button>').join('')+'</div><div class="minor">本轮已收集 '+(FORTUNES.length-bag.length)+' / '+FORTUNES.length+'</div>')
}
function reveal(i){
 fi=bag.splice(i%bag.length,1)[0];chosen=i;
 const [name,words,b]=FORTUNES[fi],lines=b?[words,b]:words.split('\n');
 savedCard=[name,...lines];chime(2);
 frameGift('橙子好运签','<div class="ticket">'+icon([1,5,3][i])+'<h2 id="fortune">'+name+'</h2><p>'+lines.join('<br>')+'</p><span class="stamp">— Sy</span></div><div class="minor">本轮已收集 '+(FORTUNES.length-bag.length)+' / '+FORTUNES.length+'</div><div class="inline">'+button('more',bag.length?'再选一张':'开始新一轮')+button('save','保存好运',true)+'</div>')
}
function souvenir(){
 if(!savedCard)return;
 const [name,a,b]=savedCard,cv=document.createElement('canvas');cv.width=1200;cv.height=1800;
 const c=cv.getContext('2d');c.scale(1.5,1.5);
 colorWash(c,['#10172d','#161939','#03051a'],1200);
 const im=$('scenery').querySelector('img');
 if(im.naturalWidth){c.globalAlpha=.36;c.drawImage(im,0,0,800,1200);c.globalAlpha=1}
 c.save();c.beginPath();c.rect(48,203,704,409);c.clip();c.translate(48,203);c.scale(.88,.88);
 if(activeBell===4)landscape(c,0,chosen);
 else if(activeBell===1)shooting(c,sceneChange+1.4);
 else{
  skyWindow(c,1);halo(c,400,246,240,'#ffb24f',.62);
  c.drawImage($('orange'),230,55,340,340);
  for(const j of [88,100,56,215,302])flare(c,sky[j][0]*750,sky[j][1]*420,34,1)
 }
 c.restore();
 c.lineWidth=1.5;c.strokeStyle='#eac98c';c.strokeRect(30,30,740,1140);c.strokeRect(48,203,704,409);
 c.textAlign='center';c.fillStyle='#ffe2a5';c.font='70px script';c.fillText('Merry Christmas',400,136);
 c.font='65px brush';c.fillText(name,400,755,672);
 c.fillStyle='#fff4de';c.font='37px brush';c.fillText(a,400,855,680);c.fillText(b||'',400,926,685);
 c.font='55px script';c.fillStyle='#ffe0a0';c.fillText('—  Sy',400,1085);
 const source=cv.toDataURL('image/jpeg',.94);
 frameGift('送给小橙子','<img class="saveArt" alt="圣诞纪念卡"><div class="minor">长按图片保存到相册</div><div class="inline">'+button('repeat','再玩一次')+button('exit','回到树下',true)+'</div>');
 panel.querySelector('.saveArt').src=source
}
function premiere(){
 if(hasStream&&!nativeHLS&&!keepsake.source())preparePlayer().catch(()=>{});
 frameGift('星空放映厅',
  '<button id="window" class="songCover" data-choice="scene" aria-label="播放圣诞星"><img alt="圣诞星片头"><span>03:02</span></button>'+
  '<p id="dedication">不止要送你一颗圣诞星，<br>还要送你一首自制版《圣诞星》</p>'+
  '<div class="singer">翻唱　<span>Sy</span></div>'+
  (hasStream?'<div class="qualities">'+button('original','原画 1080p')+button('mobile','流畅 720p')+'</div>':'')+
  (hasStream?keepsake.view():button('watch',sound?'播放 MV':'播放并开启声音',true)));
 panel.querySelector('.songCover img').src=film.poster;qualityLabel();keepsake.refresh();keepsake.preheat()
}
const hasStream=location.protocol!=='file:'&&!!film.dataset.hd;
const nativeHLS=!!film.canPlayType('application/vnd.apple.mpegurl');
let fullQuality=hasStream,player=null,playerCode=null,session=0,slowTimer=0;
function qualityLabel(){
 const orig=panel.querySelector('[data-choice=original]'),small=panel.querySelector('[data-choice=mobile]');
 if(orig&&small){
  orig.setAttribute('aria-pressed',String(fullQuality));small.setAttribute('aria-pressed',String(!fullQuality))
 }
 $('resolution').hidden=!hasStream;
 $('resolution').textContent=fullQuality?'1080p':'720p';
 $('resolution').setAttribute('aria-label',fullQuality?'切换到流畅 720p':'切换到原画 1080p')
}
function preparePlayer(){
 if(window.Hls)return Promise.resolve();
 if(!playerCode)playerCode=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src='lib/hls.light.min.js';
  tag.onload=()=>resolve();tag.onerror=()=>{tag.remove();playerCode=null;reject(new Error('player unavailable'))};
  document.head.appendChild(tag)
 });
 return playerCode
}
function detachPlayer(){
 session++;hideLoader();
 if(player){player.destroy();player=null}
 film.pause();film.removeAttribute('src');film.load()
}
function mediaFailed(){
 if(cinema.hidden)return;
 hideLoader();$('filmProblem').hidden=false;$('filmStart').hidden=true;
 $('lightMode').hidden=!fullQuality
}
function loadMovie(position=0,muted=false){
 detachPlayer();
 const id=session;
 film.muted=muted;
 $('filmProblem').hidden=$('filmStart').hidden=$('lightMode').hidden=true;
 qualityLabel();loadIndicator();
 function begin(){
  if(id!==session)return;
  if(position>0)film.addEventListener('loadedmetadata',()=>{
   if(id===session)film.currentTime=Math.min(position,181.9)
  },{once:true});
  playMovie()
 }
 const local=keepsake.source();
 if(local){film.src=local;begin();return}
 if(!fullQuality||nativeHLS){
  film.src=fullQuality?film.dataset.hd:film.dataset.movie;begin();return
 }
 function attach(){
  if(id!==session)return;
  if(!window.Hls?.isSupported()){mediaFailed();return}
  const h=player=new window.Hls({maxBufferLength:18,maxMaxBufferLength:30,backBufferLength:20,enableWorker:true,startPosition:position||0});
  h.on(window.Hls.Events.ERROR,(_,err)=>{if(id===session&&err.fatal)mediaFailed()});
  h.loadSource(film.dataset.hd);h.attachMedia(film);begin()
 }
 if(window.Hls)attach();
 else preparePlayer().then(attach).catch(()=>{if(id===session)mediaFailed()})
}
function switchSource(){
 const t=film.currentTime||0;fullQuality=!fullQuality;keepsake.select();loadMovie(t,film.muted);filmControls()
}
$('resolution').onclick=$('lightMode').onclick=switchSource;
let inHistory=false;
let controlsTimer;
function filmControls(){
 clearTimeout(controlsTimer);cinema.classList.remove('quiet');
 if(!cinema.hidden&&!film.paused)controlsTimer=setTimeout(()=>cinema.classList.add('quiet'),3450)
}
for(const evt of ['pointerdown','pointermove','keydown'])cinema.addEventListener(evt,filmControls,true);
film.addEventListener('play',filmControls);film.addEventListener('pause',filmControls);
function startMovie(){
 if(!cinema.hidden)return;
 clearScene();
 if(stream||loading)stopAir();
 cinema.hidden=false;filmControls();$('filmProblem').hidden=$('filmStart').hidden=true;
 $('filmTag').textContent='《圣诞星》 · Sy';
 try{history.pushState({christmasCinema:true},'',location.href);inHistory=true}catch(_){}
 // The cover song has its own audio. Restore the tree's previous sound setting on return.
 loadMovie()
}
let loadTimer;
function loadIndicator(){
 clearTimeout(loadTimer);clearTimeout(slowTimer);
 slowTimer=setTimeout(()=>{if(fullQuality&&!cinema.hidden&&film.readyState<3)$('lightMode').hidden=false},3600);
 loadTimer=setTimeout(()=>{if(!cinema.hidden&&film.readyState<3&&!film.error&&$('filmStart').hidden)$('filmLoading').hidden=false},650)
}
function hideLoader(){clearTimeout(loadTimer);clearTimeout(slowTimer);$('filmLoading').hidden=$('lightMode').hidden=true}
for(const event of ['waiting','stalled'])film.addEventListener(event,loadIndicator);
for(const event of ['playing','canplay','pause'])film.addEventListener(event,hideLoader);
film.addEventListener('playing',()=>{$('filmProblem').hidden=$('filmStart').hidden=true});
function playMovie(){
 $('filmStart').hidden=true;loadIndicator();
 film.play().catch(()=>{if(!cinema.hidden&&!film.error){hideLoader();$('filmStart').hidden=false}})
}
function resizeFilm(){
 filmControls();
 const side=cinema.classList.contains('side');
 $('turnFilm').textContent=side?'竖屏':'横屏';
 $('expand').textContent=(document.fullscreenElement||document.webkitFullscreenElement||cinema.classList.contains('large'))?'缩小':'⛶ 全屏'
}
function toggleSide(){cinema.classList.toggle('side');resizeFilm()}
function closeWide(){
 if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 else if(document.webkitFullscreenElement)document.webkitExitFullscreen?.();
 if(film.webkitDisplayingFullscreen)film.webkitExitFullscreen?.();
 cinema.classList.remove('side','large');resizeFilm()
}
async function expandVideo(){
 if(document.fullscreenElement||document.webkitFullscreenElement||cinema.classList.contains('large')){closeWide();return}
 try{
  const enter=cinema.requestFullscreen||cinema.webkitRequestFullscreen;
  if(enter){await enter.call(cinema);if(innerHeight>innerWidth)cinema.classList.add('side');resizeFilm();return}
  if(film.webkitEnterFullscreen){film.webkitEnterFullscreen();return}
 }catch(_){}
 cinema.classList.add('large','side');resizeFilm()
}
function leaveCinema(viaBack=false,complete=false){
 if(cinema.hidden)return;
 hideLoader();film.pause();filmControls();closeWide();cinema.hidden=true;
 detachPlayer();
 if(inHistory&&!viaBack&&history.state?.christmasCinema)history.back();
 inHistory=false;dismiss();if(complete)deliverStar()
}
$('returnTree').onclick=()=>leaveCinema();$('filmStart').onclick=playMovie;
$('turnFilm').onclick=toggleSide;$('expand').onclick=expandVideo;
film.onended=()=>{if(film.currentTime>181)leaveCinema(false,true);else mediaFailed()};
$('filmProblem').onclick=()=>loadMovie(film.currentTime||0,film.muted);
film.onerror=()=>{if(film.error)mediaFailed()};
window.addEventListener('popstate',()=>{if(!cinema.hidden)leaveCinema(true)});
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,()=>{
 if(!document.fullscreenElement&&!document.webkitFullscreenElement)cinema.classList.remove('side');
 resizeFilm()
});
// A touch released over the tree can synthesize a click on the freshly opened panel.
let pressedChoice=null;
panel.addEventListener('pointerdown',e=>{pressedChoice=e.target.closest('button')});
panel.addEventListener('pointercancel',()=>{pressedChoice=null});
panel.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const match=pressedChoice===btn;pressedChoice=null;
 if(e.detail!==0&&!match)return;
 const action=btn.dataset.choice;
 if(action==='exit'){dismiss();return}
 if(action==='list'){listGifts();return}
 if(action==='repeat'){openBell(activeBell);return}
 if(action==='original'||action==='mobile'){fullQuality=action==='original';qualityLabel();keepsake.select();return}
 if(action==='keepFilm'){keepsake.choose();return}
 if(action==='plainFilm'){keepsake.download();return}
 if(action==='helpFilm'){keepsake.help();return}
 if(action==='linkFilm'){keepsake.copyLink();return}
 if(action==='stamp'){stampTicket();return}
 if(action==='ticket'){displayTicket();return}
 if(action==='watch'||(action==='scene'&&activeBell===0)){startMovie();return}
 if(action==='scene'){
  if(activeBell===1)catchStar();
  if(activeBell===2)soundtrack();
  if(activeBell===3){sceneChange=visualTime;chime(1)}
  if(activeBell===4)place((chosen+1)%3);
  return
 }
 if(action==='more'){drawChoice();return}
 if(action==='song'){soundtrack();return}
 if(action==='save'){souvenir();return}
 const n=Number(action.slice(-1));
 if(action.startsWith('g')){chime(3+n%5);openBell(n)}
 else if(action.startsWith('pick'))reveal(n);
 else if(action.startsWith('place')){place(n);chime(3+n)}
 else if(action.startsWith('key')){if(songTimer)soundtrack();soundOn();note(n)}
});

keepsake.boot();
