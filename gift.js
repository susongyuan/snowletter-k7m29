'use strict';
const $=id=>document.getElementById(id);
const world=$('world'), song=$('song'), music=$('music'),sky=$('sky'),ctx=sky.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=true,asked=false,ac,phase='home',opened=false,lit=new Set(),timers=[],busy=false;
const panels={trip:'trip',home:'cover',wishes:'wishes',finale:'finale',letter:'letter'};
const lights=Array.from($('lights').children);
const notes=[
 ['fox','小狐狸捧着汤圆','我把最甜的汤圆留给你。\n要是手冷，碗给你捂，手也可以借你。'],
 ['whale','小星鲸','小星鲸问我，偏心怎么写？\n我说，有两份就分你一份。\n只有一份？那就都给你。'],
 ['star','小狐狸抱着星星','愿你今晚梦里也有好吃的。\n如果还有空位，能不能也带上我？']
];
function later(f,t){timers.push(setTimeout(f,t))}
function play(){
 if(!sound)return;
 if(song.paused){song.volume=.66;const p=song.play();if(p)p.catch(()=>{})}
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!ac&&Audio)ac=new Audio();
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function chime(i=0){
 if(!ac||!sound||ac.state!=='running')return;
 const scale=[587,660,740,880,988,1175,1320,1480];
 for(let k=0;k<3;k++){
  const at=ac.currentTime+.09*k,o=ac.createOscillator(),g=ac.createGain();
  o.frequency.value=scale[(i%4)+k*2];o.connect(g);g.connect(ac.destination);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.045,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+1.2);
  o.start(at);o.stop(at+1.25);
 }
}
function musicUI(){music.setAttribute('aria-label',song.paused?'开启音乐':'关闭音乐');music.setAttribute('aria-pressed',String(!song.paused))}
song.onplay=song.onpause=musicUI;
music.onclick=()=>{asked=true;sound=song.paused;if(sound)play();else song.pause()};
document.addEventListener('click',e=>{if(!music.contains(e.target)){asked=true;play()}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)song.pause();else if(asked)play()});
const root=document.documentElement;
$('full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await(root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{$('full').hidden=true}
};
document.onfullscreenchange=()=>{
 const on=!!document.fullscreenElement;
 $('full').setAttribute('aria-label',on?'退出全屏':'全屏欣赏');
 $('full').querySelector('path').setAttribute('d',on?'M9 4v5H4m11-5v5h5m0 6h-5v5M4 15h5v5':'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5')
};
function show(which){
 clearTreat();
 hideFox();clearMagic();
 $('friend').hidden=which!=='home';
 phase=world.dataset.act=which;
 $('art').hidden=which!=='trip';
 $('auto').hidden=which==='home'||which==='letter';
 for(const [key,id] of Object.entries(panels))$(id).hidden=key!==which;
 $('home').hidden=which==='home';
 if(which==='letter'){writePostscript();$('letter').scrollTop=0}
}
function flash(){
 if(reduce)return;
 $('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on')
}
function reset(){
 resetJourney();
 timers.forEach(clearTimeout);timers=[];busy=false;
 $('flash').classList.remove('on');setGreeting(false);
 lit.clear();particles=[];lanterns=[];warp=0;
 lights.forEach(b=>{b.className='';b.setAttribute('aria-pressed','false')});
 $('lights').className='';$('release').hidden=true;$('guide').textContent='点亮天灯，收下 Sy 给你的三个心愿';
 setNote(['whale','小星鲸','把一路捡到的星光，交给天灯吧。']);show('home')
}
$('home').onclick=$('restart').onclick=reset;
function setGreeting(on){
 opened=on;
 $('lead').hidden=on;
 $('first').hidden=!on;
 $('startText').textContent=on?'点亮星河':'拆开 Sy 的信';
 $('cover').classList.toggle('opened',on);
}
function readGreeting(){
 if(busy)return;
 setGreeting(true);
 magicAt('whale',W*.53,H*.48);
 plan(8300)
}
function hideFox(){
 if($('secret').hidden)return;
 $('secret').hidden=true;
 world.classList.remove('fox-open');
 $('friend').setAttribute('aria-expanded','false');
 if(phase==='home')plan(7600)
}
const foxNotes=[
 '其实我也没那么喜欢过节。\n就是觉得，过节的时候，\n可以名正言顺地对你好一点。',
 '天冷啦，出门记得把手揣兜里。\n我的消息，等进屋暖和了再回。\n我再想跟你聊天，也舍不得你冻手。',
 '知道我在喝什么茶吗？\n没话找茶。\n就是想多跟你聊一会儿嘛。',
 '本来想把雪拍给你看。\n举起手机才发现，\n我更想拍你抬头看雪的样子。',
 '手机一响，我就猜是你。\n猜对了会笑一下。\n猜错了嘛……我就去找你。',
 '别人说睡不着，我劝人家数羊。\n换成你，我就有点双标了。\n要不，我陪你聊到困？',
 '小狐狸问我，明天又不过节，\n还拿什么借口对你好？\n我想好了，就说我乐意。'
];
let foxPage=-1;
function foxLine(next){
 const total=foxNotes.length+1;
 foxPage=(next+total)%total;
 $('whisper').hidden=foxPage!==0;
 $('foxNote').hidden=foxPage===0;
 $('foxWords').textContent=foxNotes[foxPage-1]||'';
 $('secretTitle').textContent=foxPage?'Sy 让我悄悄告诉你':'小狐狸小声说';
 $('foxPage').textContent=(foxPage+1)+' / '+total;
 $('foxPrev').disabled=!foxPage;
 $('foxNext').textContent=foxPage===total-1?'从头再听 ↻':'再听一句 ›';
 const line=foxPage?$('foxNote'):$('whisper');
 line.style.animation='none';void line.offsetWidth;line.style.animation='';
}
$('friend').onclick=()=>{
 if(busy||phase!=='home')return;
 if(!$('secret').hidden)return hideFox();
 clearTimeout(timer);
 foxLine(foxPage+1);
 findEgg('fox');
 $('secret').hidden=false;
 world.classList.add('fox-open');
 $('friend').setAttribute('aria-expanded','true');
 const r=$('friend').getBoundingClientRect();
 magicAt('paws',r.x+r.width/2,r.bottom)
};
function turnNote(delta){
 foxLine(foxPage+delta);
 const r=$('pun').getBoundingClientRect();
 magicAt(foxPage%2?'candy':'paws',r.left+r.width/2,r.bottom)
}
$('pun').onclick=$('foxNext').onclick=()=>turnNote(1);
$('foxPrev').onclick=()=>turnNote(-1);
$('dismiss').onclick=hideFox;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('secret').hidden){hideFox();$('friend').focus()}
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#secret,#friend'))hideFox()
},true);
$('start').onclick=()=>{
 hideFox();
 if(!opened)return readGreeting();
 if(busy)return;busy=true;chime();warp=1;flash();
 later(()=>{startTrip();busy=false},reduce?0:480);
};
function setNote([src,alt,line]){
 const el=$('message');el.querySelector('img').src=src+'.webp';el.querySelector('img').alt=alt;
 el.querySelector('p').textContent=line;el.style.animation='none';void el.offsetWidth;el.style.animation=''
}
lights.forEach((b,i)=>b.onclick=()=>{
 if(busy)return;
 lit.add(i);b.classList.add('lit');b.setAttribute('aria-pressed','true');
 setNote(notes[i]);const box=b.getBoundingClientRect();
 magicAt(['lantern','candy','crystal'][i],box.left+box.width/2,box.top+box.height/2);
 $('guide').textContent=lit.size===3?'三盏灯都亮了，许个愿吧。':lit.size===1?'还藏着两句悄悄话':'再点亮最后一盏吧';
 $('release').hidden=lit.size!==3;
});
function finale(){
 show('finale');busy=false;nextFire=.95;celebrate=0;chime(2);burst(W*.5,H*.4,Math.min(W,H)*.34,160,fireColor());
}
$('release').onclick=()=>{
 if(busy)return;busy=true;chime(3);$('lights').className='away';
 for(let i=0;i<(reduce?5:68);i++)lanterns.push(makeLantern(true));
 if(reduce)return finale();
 later(flash,760);later(finale,1210)
};
$('mail').onclick=()=>{chime(1);show('letter')};
$('again').onclick=finale;
let W,H,D,flakes=[],stars=[],particles=[],shooting=[],lanterns=[],warp=0,nextFire=0,celebrate=0,meteor=0,stamp=0;
const rand=Math.random,PI=Math.PI,colors=['#ffcd74','#fff8c8','#ff91bb','#85eaff','#dcaaff','#fff6e8'];
function resize(){
 W=world.clientWidth;H=world.clientHeight;D=Math.min(devicePixelRatio||1,2,Math.sqrt(3100000/(W*H)));
 sky.width=W*D;sky.height=H*D;ctx.setTransform(D,0,0,D,0,0);
 flakes=Array.from({length:reduce?22:Math.min(185,65+Math.floor(W/12))},()=>({x:rand()*W,y:rand()*H,z:.3+rand()**2*1.8,s:rand()*8}));
 stars=Array.from({length:Math.min(165,60+W/14)},()=>({x:rand(),y:rand()*.62,r:rand()**3*2+.35,s:rand()*10}))
}
resize();window.addEventListener('resize',resize);
const textures={};
function glow(color){
 if(textures[color])return textures[color];
 const c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d'),g=q.createRadialGradient(36,36,0,36,36,36);
 g.addColorStop(0,'white');g.addColorStop(.09,color);g.addColorStop(.25,color+'6a');g.addColorStop(1,color+'00');
 q.fillStyle=g;q.fillRect(0,0,72,72);return textures[color]=c
}
function dot(x,y,r,color,alpha){
 ctx.globalAlpha=Math.min(1,Math.max(0,alpha));ctx.drawImage(glow(color),x-r,y-r,r*2,r*2)
}
function spark(x,y,vx,vy,color,dur,size,gravity){
 particles.push({x,y,vx,vy,color,age:0,dur,size,gravity})
}
function burst(x,y,r,n,tint){
 let c=tint||colors[Math.floor(rand()*5)];
 const large=n>=88&&!reduce,shape=large&&rand()<.26;
 if(large){r*=1.38;n+=32}
 n=reduce?12:n;
 for(let i=0;i<n;i++){
  const a=PI*2*i/n-PI/2;
  const v=shape?r*(.51+.49*(1-Math.abs(((i*5/n+.5)%1)-.5)*2)**1.6):r*(rand()<.4?rand()*.6+.25:.97)*(.89+rand()*.22);
  spark(x,y,v*Math.cos(a),v*Math.sin(a),i%4===0?colors[1]:c,.8+rand()*1.45,4+rand()*5,r*.47);
  if(large)particles[particles.length-1].trail=true
 }
 for(let j=0;j<n/4;j++)spark(x,y,(rand()-.5)*r,(rand()-.5)*r,colors[1],.38+rand()*.3,12,50);
 if(particles.length>1150)particles.splice(0,particles.length-1150)
}
let lastTouch=0;
world.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,#secret')||phase==='letter'||busy)return;
 play();asked=true;sceneTap(e.clientX,e.clientY)
});
world.addEventListener('pointermove',e=>{
 if(reduce||phase==='letter'||e.target.closest('#secret')||e.timeStamp-lastTouch<14||particles.length>900)return;lastTouch=e.timeStamp;
 if(e.buttons||e.pointerType==='touch')drawTrail(e.clientX,e.clientY);
 for(let i=0;i<4;i++)spark(e.clientX,e.clientY,(rand()-.5)*72,(rand()-.65)*75,colors[i%2],.4+rand()*.65,4+rand()*6,99)
});
function makeLantern(fresh){
 return {x:rand()*W,y:H*(fresh?.72+rand()*.55:.68),r:3+rand()**2*15,s:rand()*5}
}
const paper=document.createElement('canvas');paper.width=120;paper.height=120;
const p=paper.getContext('2d');p.translate(60,60);p.drawImage(glow('#ff982a'),-60,-60,120,120);
const g=p.createLinearGradient(0,-22,0,20);g.addColorStop(0,'#e74a21');g.addColorStop(.7,'#ffb347');g.addColorStop(1,'#fffe94');p.fillStyle=g;
p.beginPath();p.moveTo(-16,-16);p.quadraticCurveTo(0,-26,16,-16);p.lineTo(11,18);p.quadraticCurveTo(0,23,-11,18);p.closePath();p.fill();p.fillStyle='#fff5c3';p.beginPath();p.ellipse(0,18,10,3,0,0,2*PI);p.fill();
function frame(now){
 requestAnimationFrame(frame);
 if(now-stamp<(reduce?65:14))return;
 const dt=Math.min((now-stamp)/1000,.08),t=now/1000;stamp=now;
 ctx.clearRect(0,0,W,H);
 if(phase==='letter')return;
 if(phase==='trip')drawSpecial(t,dt);
 ctx.globalCompositeOperation='lighter';
 for(const z of stars){
  let a=.47+.43*Math.sin(t*1.5+z.s);
  dot(z.x*W,z.y*H,z.r*4,colors[1],a)
 }
 if(!reduce){
  if((meteor-=dt)<0){meteor=1.4+rand()*3;shooting.push({x:(.15+rand()*.9)*W,y:-25,v:240+rand()*200})}
  shooting=shooting.filter(m=>m.y<H*.55&&m.x>-100);
  for(const m of shooting){
   m.x-=m.v*dt;m.y+=m.v*.49*dt;
   const a=Math.min(1,(.55-m.y/H)*6);ctx.globalAlpha=a;
   let g=ctx.createLinearGradient(m.x,m.y,m.x+125,m.y-61);g.addColorStop(0,'#fffce4');g.addColorStop(1,'#78caff00');ctx.strokeStyle=g;ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x+125,m.y-61);ctx.stroke();dot(m.x,m.y,8,'#94ddff',a)
  }
 }
 ctx.globalCompositeOperation='source-over';
 if(phase!=='home'&&phase!=='trip'&&!reduce&&lanterns.length<40&&rand()<dt*3)lanterns.push(makeLantern(false));
 lanterns=lanterns.filter(l=>l.y>-40);
 for(const l of lanterns){
  l.y-=dt*(18+3*l.r)*(busy?2.5:1);l.x+=Math.sin(t+l.s)*dt*14;
  ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,(.84-l.y/H)*6));ctx.translate(l.x,l.y);ctx.rotate(.16*Math.sin(t+l.s));
  ctx.drawImage(paper,-l.r*2,-l.r*2,l.r*4,l.r*4);ctx.restore()
 }
 if(phase==='finale'&&!reduce){
  celebrate+=dt;nextFire-=dt;
  if(nextFire<=0){nextFire=celebrate<6?.28+rand()*.28:1.3+rand()*1.6;
   burst((rand()*.86+.07)*W,(rand()<.4?.055+rand()*.09:.36+rand()*.15)*H,Math.min(W,H)*(.19+rand()*.18),128)
  }
 }
 ctx.fillStyle='white';
 for(const f of flakes){
  if(!reduce){
   f.y+=dt*(12+14*f.z);f.x+=dt*(Math.sin(f.s+t*.8)*14-7);
   if(f.y>H+5){f.y=-4;f.x=rand()*W}if(f.x<-5)f.x=W+4;
  }
  ctx.globalAlpha=.35+.25*Math.sin(t+f.s)+f.z*.1;ctx.beginPath();ctx.arc(f.x,f.y,f.z,0,2*PI);ctx.fill();
  if(f.z>1.65)dot(f.x,f.y,f.z*5,'#cfebff',.27)
 }
 ctx.globalCompositeOperation='lighter';
 if(warp>0&&!reduce){
  warp=Math.max(0,warp-dt);ctx.globalAlpha=.8*Math.sin(PI*warp);ctx.strokeStyle='#c5eaff';ctx.lineWidth=1.4;
  ctx.beginPath();
  for(const s of stars){
   const x=W*(s.x-.5),y=H*(s.y/.62-.5),k=(1-warp)**2*4;
   ctx.moveTo(W/2+x*k,H/2+y*k);ctx.lineTo(W/2+x*k*1.32,H/2+y*k*1.32)
  }ctx.stroke()
 }
 particles=particles.filter(o=>o.age<o.dur);
 for(const o of particles){
  const drag=Math.exp(-1.35*dt);o.age+=dt;o.vx*=drag;o.vy=o.vy*drag+dt*o.gravity;
  if(o.trail&&o.age<1.1&&particles.length<1080&&rand()<dt*4){
   spark(o.x,o.y,o.vx*.09,o.vy*.06,o.color,.23+rand()*.36,3.8,72)
  }
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  const a=(1-o.age/o.dur)*(.72+rand()*.45);
  dot(o.x,o.y,o.size,o.color,a);
  if(a>.01){ctx.globalAlpha=Math.min(1,a*.65);ctx.strokeStyle=o.color;ctx.lineWidth=o.trail?1.6:1.2;ctx.beginPath();ctx.moveTo(o.x,o.y);const tail=o.trail?Math.min(.135,o.age):.06;
   ctx.lineTo(o.x-o.vx*tail,o.y-o.vy*tail);ctx.stroke()}
 }
 ctx.globalAlpha=1
}
requestAnimationFrame(frame);
