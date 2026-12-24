'use strict';
const show=$('show'),music=$('music'),fruit=$('fruit'),veil=$('veil'),manual=$('manual');
let status='waiting',running=false,sound=true,time=0,clock=0,story=-1,localAngle=0,charge=0,pinch=0,audio=null;
let splitLevel=0,airSpread=0,spinSpeed=0,release=-5,pan=0,holdStart=-1;
let encoreTime=-1,stamped=false;
let wasRunning=false,fi=-1,meteorAt=-Infinity,openedAt=54.06;
function triggerMeteor(){
 if(!veil.hidden||clock-meteorAt<5.25||(status==='playing'&&!running))return;
 meteorAt=clock;chime(8)
}
const STORY=[
 [0,7.35,'Stardust','小橙子，借你一小片银河。'],
 [8.1,14.6,'First Light','愿你的好消息，像星星一样\n一颗接一颗地亮起来。'],
 [15.1,21.8,'Jingle Bells','风一吹，铃就响。\n愿你等的事，也有回音。'],
 [22.5,30.9,'Special Delivery','圣诞老人说，雪橇有点重。\n原来是给你多装了一袋好运。'],
 [31.75,38.55,'Make a Wish','趁流星还没走远，\n许个大一点的愿望吧。'],
 [39.25,45.8,'A Sky Full of Stars','愿你去看想看的世界，\n也总有兴致，绕路去看晚霞。'],
 [46.35,51.4,'One More Thing','等等，谁在树里偷偷探头？'],
 [52.25,60,'Merry Christmas','小橙子，圣诞快乐！\n愿你每天都有甜头，偶尔甜到超标。']
];
const FORTUNES=[
 ['橙意满满','祝你新的一年，心想事橙。\n连随手挑的橙子，都是最甜的那颗。'],
 ['好事连连','愿你的快递提前到，假期晚点走。\n好消息嘛，最好成群结队来。'],
 ['一路有光','愿你说走就走的那天，\n天气晴朗，靠窗的位置刚好空着。'],
 ['今日宜偷闲','愿你忙的时候得心应手，\n闲的时候，连云都像一勺冰淇淋。'],
 ['好梦加长','愿你一觉睡到自然醒，\n没做完的好梦，明晚还能接着播。']
];
// Damping and the hand scale calculation in gesture.js are adapted from
// github.com/Timo8848/gesture-Christmas_tree-3d_with_photo (MIT, see Timo8848-MIT.txt).
function damp(k,dt){return 1-Math.exp(-k*dt)}
function fit(){
 W=show.clientWidth;H=show.clientHeight;C=W*.5;
 S=Math.min(W*.925,H*(W/H>.98?.578:H<740?.493:.525));
 T=H*(W/H>.98?(H<=540?.524:.56):H<740?.535:.549)-S*.493;
 unit=S/393;
 D=Math.min(2.5,Math.max(1,devicePixelRatio||1),Math.sqrt(2073600/W/H));
 for(const id of ['lights','horizon','closeup']){
  const el=$(id);el.width=Math.round(W*D);el.height=Math.round(H*D)
 }
 for(const ctx of [front,horizon])ctx.setTransform(D,0,0,D,0,0);
}
fit();addEventListener('resize',fit);
function stagePose(time){
 const cover=status==='waiting',done=status==='done',t=cover?12+clock*.34:done?60+Math.max(0,clock-endClock):time;
 const intro=cover?1:ramp(1.28,8.6,t),splitAuto=cover?0:ramp(33.2,34.9,t)-ramp(37.5,40.92,t);
 const age=clock-release;
 const split=Math.max(splitAuto,splitLevel,ramp(0,.38,age)-ramp(.6,2.33,age));
 const formed=Math.max(1-ramp(0,.5,t),ramp(.895,1,intro))*(1-ramp(.002,.31,split));
 const peak=(at,r)=>1-ramp(0,r,Math.abs(t-at));
 const travel=cover?0:peak(1.39,1.5)+peak(33.67,1.52)+.59*peak(40.53,1.2);
 const movement=cover?0:ramp(0,3,t)+1.48*ramp(32.2,35.2,t)+ramp(39,41.3,t);
 const wave=cover?2:1.23-1.44*((t%7.6)/5.6);
 // Compress briefly before the launch, fly through the arms, then settle into a wide view.
 const auto=cover?0:ramp(32.86,33.19,t)-ramp(40.8,41.1,t);
 const push=auto*(ramp(33.35,34.31,t)-ramp(34.31,35.66,t)+.79*(ramp(37.4,38.58,t)-ramp(38.58,40.58,t)));
 const impact=auto*peak(34.09,.69),rise=auto*peak(38.47,.89);
 const snap=auto*peak(33.55,.48);
 const kick=Math.max(impact,rise*.8,.65*(ramp(0,.21,age)-ramp(.21,.64,age)));
 const zoom=1+push*.91-snap*.24+kick*.12;
 const roll=.21*push-.28*rise-.065*snap;
 const ring=pulse?pulse.h+(clock-pulse.at)*1.55:2;
 return {t,clock,cover,push,kick,zoom,roll,assemble:intro,split,formed,charge,travel,flight:movement,
  flash:cover?0:peak(8.56,.66)+peak(33.35,.41)+peak(41,.65)+peak(51.64,.55),
  rot:localAngle+(cover?.13*clock:t*.161+1.42*ramp(5,9,t)+1.96*ramp(31.5,34,t)),
  bells:cover?1:Math.max(1-ramp(0,.3,t),ramp(11.2,14.1,t)),orange:cover?0:ramp(50.96,52.16,t),wave,ring}
}
function render(t){
 const v=stagePose(t);
 firmament(horizon,v);gpu(v);renderStage(v);
 if(encoreTime>=0)drawEncore(front,v);
 fruit.hidden=v.orange<.75||v.t<52.66;
 if(!fruit.hidden){
  // Keep the hit area still while the mandarin hops and the letter bobs.
  fruit.style.left=(C+S*.012)+'px';fruit.style.top=(T+S*.646)+'px';
  fruit.style.width=Math.max(64,S*.424)+'px';fruit.style.height=Math.max(44,S*.292)+'px'
 }
 const f=document.querySelector('#scenery');
 f.style.transform='translate3d('+(Math.sin(v.rot*.65)*.9)+'%,'+(.7*cos(.3*v.t))+'%,0) scale('+(1.05+.075*v.travel+.16*v.push+.035*v.kick)+')';
 if(show.className!==status){
  show.className=status;
  $('invitation').hidden=status!=='waiting';$('ending').hidden=status!=='done';$('play').hidden=$('pause').hidden=status!=='playing'
 }
 updateWords(t)
}
function updateWords(t){
 const i=status==='waiting'?-1:status==='done'?STORY.length-1:STORY.findIndex(b=>t>=b[0]&&t<b[1]);
 if(i!==story){
  story=i;
  $('act').textContent=i<0?'':STORY[i][2];$('cue').textContent=i<0?'':STORY[i][3]
 }
 const a=status==='done'?1:i<0?0:ramp(0,.65,t-STORY[i][0])*(i===STORY.length-1?1:1-ramp(STORY[i][1]-.48,STORY[i][1],t));
 $('stageText').style.opacity=a;
 $('stageText').style.transform='translateY('+(1-a)*9+'px)';
 const hint=t<9?'':t<13.7?'轻轻滑动，转一转星河':t<15?'':t<21.5?'试着碰一碰，树上的小金铃':t<41.8?'':t<46.25?'双指轻点，让流星落下来':t<52.66?'':t<openedAt?'帮小橙子拆开礼物':t<openedAt+1.25?'':'轻点礼盒，抽一张圣诞签';
 if($('hint').textContent!==hint){
  $('hint').textContent=hint;
  if(hint&&$('hint').animate)$('hint').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:530,easing:'ease-out'})
 }
}
function unlock(){
 if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
 if(audio&&audio.state==='suspended')audio.resume().catch(()=>{})
}
function chime(k){
 if(!sound||!audio)return;
 const a=audio.currentTime;
 const chord=[[784,1175],[660,988,1319],[523,659,784,1047,1568],[1047],[1319],[1568],[1760],[1976],[987.77,1318.51,1567.98,1975.53,2349.32,3135.96]][k];
 chord.forEach((f,i)=>{
  for(const m of [1,2.012]){
   const osc=audio.createOscillator(),g=audio.createGain(),at=a+i*.109;
   osc.frequency.value=f*m;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.062/m,at+.011);
   g.gain.exponentialRampToValueAtTime(.0001,at+1.29/m);osc.connect(g);g.connect(audio.destination);osc.start(at);osc.stop(at+1.4)
  }
 })
}
function sync(){
 if(!veil.hidden||!running||!sound||time>=60||document.hidden){music.pause();return}
 try{if(Math.abs(music.currentTime-time)>.28)music.currentTime=time}catch(e){}
 music.play().catch(()=>{})
}
function play(on){
 running=on&&status==='playing';
 $('pause').querySelector('path').setAttribute('d',running?'M8 5v14m8-14v14':'M7 4L20 12 7 20Z');
 $('pause').setAttribute('aria-label',running?'暂停':'继续播放');sync()
}
function start(){
 unlock();localAngle=stagePose(time).rot%TAU;status='playing';time=clock=0;story=-1;fi=-1;charge=pinch=splitLevel=spinSpeed=0;
 resetVictory();meteorAt=-Infinity;openedAt=54.06;pulse=null;release=-5;veil.hidden=manual.hidden=true;chime(1);play(true);render(0)
}
$('begin').onclick=$('again').onclick=start;
$('pause').onclick=()=>play(!running);
$('sound').onclick=()=>{
 sound=!sound;unlock();$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'关闭音乐':'打开音乐');sync();if(sound)chime(0)
};
function popup(node){
 $('presents').hidden=node!==$('presents');
 if(veil.hidden)wasRunning=running;
 veil.hidden=false;manual.hidden=node!==manual;play(false)
}
function dismiss(){
 if(veil.hidden)return;
 if(!$('cinema').hidden){leaveCinema();return}
 closePresents();veil.hidden=manual.hidden=$('presents').hidden=true;play(wasRunning)
}
fruit.onclick=()=>{
 if(time<openedAt){openedAt=time;unlock();chime(2);return}
 if(status==='done'||time>openedAt+1.06)openBell(5)
};
$('close').onclick=$('touch').onclick=dismiss;
$('help').onclick=()=>popup(manual);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)dismiss()});
let prev=performance.now(),endClock=0,slow=0,syncAt=0;
function frame(ts){
 const dt=clamp((ts-prev)/1000,0,.18);prev=ts;
 if(!document.hidden){
  if(dt>.045&&dt<.16&&!low&&quality>.55){if(++slow>24){quality*=.8;slow=0}}
  const active=veil.hidden&&(running||status!=='playing');
  if(active)clock+=dt;
  if(running){
   const old=time;time+=dt;
   for(const [start,note] of [[8.52,2],[13.3,4],[14.1,5],[23.75,0],[34.05,0],[40.94,2],[51.79,1],[openedAt,2],[openedAt+.68,5]])if(old<start&&time>=start)chime(note);
   if(time>=60){time=60;status='done';endClock=clock;play(false)}
   if(ts-syncAt>2200){syncAt=ts;if(sound&&!music.paused&&Math.abs(music.currentTime-time)>.48)sync()}
  }
  if(veil.hidden){
   if(holdStart>=0)charge=ramp(.19,1.15,(ts-holdStart)/1000);
   splitLevel=mix(splitLevel,Math.max(pinch,airSpread),damp(6.2,dt));
   localAngle+=(spinSpeed+pan)*dt;spinSpeed*=Math.exp(-3.8*dt);
   render(time)
  }
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{prev=performance.now();sync()});
render(0);requestAnimationFrame(frame)
