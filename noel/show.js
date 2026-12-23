'use strict';
const show=$('show'),music=$('music'),fruit=$('fruit'),veil=$('veil'),secret=$('secret'),manual=$('manual');
let status='waiting',running=false,sound=true,time=0,clock=0,story=-1,localAngle=0,charge=0,pinch=0,audio=null;
let splitLevel=0,airSpread=0,spinSpeed=0,release=-5,pan=0,holdStart=-1;
let wasRunning=false,fi=-1;
const STORY=[
 [0,7.35,'Stardust','今夜，借一小片银河。'],
 [8.1,14.6,'First Light','愿你的好消息，像星星一样\n一颗接一颗地亮起来。'],
 [15.1,21.8,'Jingle Bells','风一吹，铃就响。\n愿你等的事，也有回音。'],
 [22.5,30.9,'Special Delivery','圣诞老人说，雪橇有点重。\n原来是给你多装了一袋好运。'],
 [31.75,38.55,'Make a Wish','趁流星还没走远，\n许个大一点的愿望吧。'],
 [39.25,45.8,'A Sky Full of Stars','愿你去看想看的世界，\n也总有兴致，绕路去看晚霞。'],
 [46.35,51.4,'One More Thing','等一下，树里好像藏着什么……'],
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
 T=H*(W/H>.98?(H<540?.524:.574):H<740?.535:.549)-S*.493;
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
 const ring=pulse?pulse.h+(clock-pulse.at)*1.55:2;
 return {t,clock,cover,assemble:intro,split,formed,charge,travel,flight:movement,
  flash:cover?0:peak(8.56,.66)+peak(33.35,.41)+peak(41,.65)+peak(52.48,.55),
  rot:localAngle+(cover?.13*clock:t*.161+1.42*ramp(5,9,t)+1.96*ramp(31.5,34,t)),
  bells:cover?1:Math.max(1-ramp(0,.3,t),ramp(11.2,14.1,t)),orange:cover?0:ramp(52,53.06,t),wave,ring}
}
function render(t){
 const v=stagePose(t);
 firmament(horizon,v);gpu(v);renderStage(v);
 const x=C,y=T+S*.586,s=S*.325;
 fruit.hidden=v.orange<.46;
 if(!fruit.hidden){fruit.style.left=x+'px';fruit.style.top=y+'px';fruit.style.width=fruit.style.height=Math.max(47,s)+'px'}
 const f=document.querySelector('#scenery');
 f.style.transform='translate3d('+(Math.sin(v.rot*.65)*.9)+'%,'+(.7*cos(.3*v.t))+'%,0) scale('+(1.05+.075*v.travel)+')';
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
 const hint=t<8?'':t<14?'轻轻滑动，转一转星河':t<22?'碰一碰树上的金铃':t<31?'':t<33.2?'双指张开，再慢慢合拢':t<41.4?'':t<51?'长按蓄力，松手放一场流星雨':t<53?'':'点点小橙子，收一份圣诞签';
 if($('hint').textContent!==hint)$('hint').textContent=hint;
 $('played').style.transform='scaleX('+clamp(t/60)+')'
}
function unlock(){
 if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
 if(audio&&audio.state==='suspended')audio.resume().catch(()=>{})
}
function chime(k){
 if(!sound||!audio)return;
 const a=audio.currentTime;
 const chord=[[784,1175],[660,988,1319],[523,659,784,1047,1568],[1047],[1319],[1568],[1760],[1976]][k];
 chord.forEach((f,i)=>{
  for(const m of [1,2.012]){
   const osc=audio.createOscillator(),g=audio.createGain(),at=a+i*.109;
   osc.frequency.value=f*m;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.062/m,at+.011);
   g.gain.exponentialRampToValueAtTime(.0001,at+1.29/m);osc.connect(g);g.connect(audio.destination);osc.start(at);osc.stop(at+1.4)
  }
 })
}
function sync(){
 if(!running||!sound||time>=60||document.hidden){music.pause();return}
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
 pulse=null;release=-5;veil.hidden=manual.hidden=secret.hidden=true;chime(1);play(true);render(0)
}
$('begin').onclick=$('again').onclick=start;
$('pause').onclick=()=>play(!running);
$('sound').onclick=()=>{
 sound=!sound;unlock();$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'关闭音乐':'打开音乐');sync();if(sound)chime(0)
};
function popup(node){
 if(veil.hidden)wasRunning=running;
 veil.hidden=false;secret.hidden=node!==secret;manual.hidden=node!==manual;play(false)
}
function dismiss(){
 if(veil.hidden)return;
 veil.hidden=secret.hidden=manual.hidden=true;play(wasRunning)
}
function fortune(){
 if(fruit.hidden)return;
 fi=(fi+1)%FORTUNES.length;const f=FORTUNES[fi];$('fortune').textContent=f[0];$('quote').textContent=f[1];
 unlock();chime(2);popup(secret)
}
fruit.onclick=$('more').onclick=fortune;
$('keep').onclick=$('close').onclick=$('touch').onclick=dismiss;
$('help').onclick=()=>popup(manual);
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
let prev=performance.now(),endClock=0,slow=0,syncAt=0;
function frame(ts){
 const dt=clamp((ts-prev)/1000,0,.18);prev=ts;
 if(!document.hidden){
  if(dt>.045&&dt<.16&&!low&&quality>.55){if(++slow>24){quality*=.8;slow=0}}
  const active=veil.hidden&&(running||status!=='playing');
  if(active)clock+=dt;
  if(running){
   const old=time;time+=dt;
   for(const [start,note] of [[8.52,2],[13.3,4],[14.1,5],[23.75,0],[40.94,2],[52.45,1]])if(old<start&&time>=start)chime(note);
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
