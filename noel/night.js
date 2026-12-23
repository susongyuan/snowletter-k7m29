'use strict';
const show=$('show'),music=$('music'),mast=$('mast'),cue=$('cue'),fruit=$('fruit'),secret=$('secret');
let statusShow='waiting',running=false,sound=true,at=0,clock=0,lastTs=0,now=0,pausedForTab=false,fruitTime=-10,dragging=null,vrot=0,lastCue=-1,lastMode='',frameTimes=0,jank=0;
let audio,pauseForSecret=false;
const touchBits=[],flights=[],dust=[],shoots=[];
function fit(){
 W=show.clientWidth;H=show.clientHeight;C=W/2;S=Math.min(W,H*.56);
 D=Math.min(window.devicePixelRatio||1,2.75,Math.sqrt(3500000/(W*H)));
 if(low)D=Math.min(D,1.7);
 unit=Math.max(.48,S/390);
 for(const name of ['lights','horizon','closeup']){
  const c=$(name);c.width=Math.round(W*D);c.height=Math.round(H*D)
 }
 horizon.setTransform(D,0,0,D,0,0);front.setTransform(D,0,0,D,0,0)
}
fit();window.addEventListener('resize',fit);
for(let i=0;i<Math.min(720,300+innerWidth*.25);i++)dust.push({x:rnd(),y:rnd(),s:rnd(),a:rnd(),b:rnd(),z:rnd()});
const firePalette=[warm,honey,pink,ice,mint,[.92,.51,1]];
for(let i=0;i<90;i++){
 const f=i/90;flights.push({a:f*TAU+.05*rnd(),k:.58+rnd()*.42,g:rnd(),s:rnd()})
}
const fireworks=[
 [14.9,.21,.38,1,1],[15.66,.85,.285,2,.93],[16.6,.64,.154,4,.69],[20,.16,.385,3,.54],[24.5,.83,.44,1,.84],[27,.18,.41,2,.7],
 [49.9,.17,.28,0,.97],[50.4,.78,.31,3,1],[51.1,.6,.15,2,.95],[52.6,.13,.42,4,.76],[53,.92,.4,2,.81],
 [54.8,.84,.235,0,1],[55,.15,.247,1,.86],[56.1,.27,.46,2,.78],[57,.86,.43,4,.68],[58.25,.22,.34,3,.75],[58.7,.8,.31,0,1.02],[59.1,.54,.38,2,1.32]
];
function explode(x,y,age,r,col,count=82){
 if(age<0||age>2.92)return;
 const a=1-ramp(.64,2.93,age);
 for(let j=0;j<count;j++){
  const p=flights[j%90],dx=cos(p.a)*p.k*r,dy=sin(p.a)*p.k*r;
  for(let k=0;k<14;k++){
   let h=age-k*.024*(p.g+.56);if(h<0)break;
   const f=1-Math.exp(-h*2.16),xx=x+dx*f,yy=y+dy*f+h*h*r*.127;
   const power=a*(1-k*.063)*(.93+.26*sin(h*19+p.s*90));
   dot(xx,yy,unit*(k?2.5:5.1),p.s>.8?honey:col,power);
   if(!k)dot(xx,yy,unit*22,col,-power*.48)
  }
 }
}
function pyros(t,time){
 for(const [start,x,y,n,m] of fireworks){
  if(t<start-1||t>start+3)continue;
  const px=C+(x-.5)*Math.min(W,H*1.67),py=H*y,col=firePalette[n],age=t-start;
  if(age<0){
   for(let k=0;k<55;k++){
    const q=age-k*.004;dot(px+sin(q*23)*unit,H*y+H*.57*Math.pow(-q,1.6),unit*4,col,1-k/55)
   }
  }else explode(px,py,age,Math.min(W*.292,H*.237)*m,col)
 }
 if(statusShow==='done'){
  for(let i=0;i<4;i++){
   const a=(t-60+i*2.48)%9.92;
   if(t-60>=9.92-i*2.48)explode(C+Math.min(W,H*1.42)*[-.32,.32,-.24,.22][i],H*[.32,.38,.45,.31][i],a,S*.15,firePalette[i])
  }
 }
}
function firmament(c,time,t,pose){
 const intensity=1-pose.tree;
 c.globalCompositeOperation='lighter';
 glow(c,C,H*.47,S*.72,intensity>.5?'#26469f':'#08667d',.54,.96);
 glow(c,C,H*.704,S*.66,'#26afab',.28,.3);
 if(pose.vortex>0){glow(c,C,H*.46,S*.53,'#ffd480',pose.vortex*.86,.59)}
 if(pose.heart>0){glow(c,C,H*.46,S*.65,'#ef2750',pose.heart*.5,.81)}
 if(pose.snow>0){glow(c,C,H*.46,S*.57,'#189ee3',pose.snow*.52,.96)}
 if(pose.orbit>0){glow(c,C,H*.46,S*.55,'#ff9c2d',pose.orbit*.42,.83)}

 for(let i=0;i<dust.length;i++){
  const p=dust[i],speed=.006+.071*p.s**4;
  const x=(p.x*W+time*speed*58+sin(time*.51+p.b*21)*unit*10)%(W+14)-7,y=((p.y+time*speed)%1.04-.02)*H;
  const size=(.74+p.s*p.s*2.32)*unit,al=(.33+.28*sin(p.a*10+time*2.3)+p.s*.22)*(Math.abs(x-C)<R*.72?.66:1);
  if(p.z<.024){
   c.save();c.translate(x,y);c.rotate(time*.48+p.b*8);c.globalAlpha=al*.84;snowMark(c,(4+p.s*7)*unit,'#cdefff');c.restore()
  }else if(p.b<.16){
   twinkle(c,x,y,unit*(2+p.s*5),al,time*.19,p.a<.56?'#ffe2a0':'#e2faff');
   dot(x,y,size*8,p.a<.56?honey:ice,-al*.38)
  }else{
   dot(x,y,size*1.7,p.a<.16?honey:ice,al);dot(x,y,size*5.4,white,-al*.26)
  }
 }
 for(let i=0;i<3;i++){
  const k=(time*.17+i*.39)%1;if(k>.32)continue;
  const x=W*(.41+i*.28-k*2.22),y=H*(i*.105+k*1.32-.02);
  const gradLine=grad(c.createLinearGradient(x,y,x+S*.34,y-S*.18),['#ffe9b6','#ffc45f00']);
  c.save();c.globalAlpha=.77*sin(k/.32*Math.PI);
  c.lineWidth=1.3*unit;c.strokeStyle=gradLine;c.beginPath();c.moveTo(x,y);c.lineTo(x+S*.34,y-S*.18);c.stroke();
  twinkle(c,x,y,unit*7,1,.32);c.restore()
 }
 c.globalCompositeOperation='source-over'
}
function effect(x,y,kind=0,amount=46){
 const colors=kind===2?[warm,honey,mint]:[warm,ice,honey,pink];
 for(let i=0;i<amount;i++){
  const theta=TAU*rnd(),v=unit*(32+150*rnd())*(kind===1?.47:1);
  touchBits.push({x,y,vx:v*cos(theta),vy:v*sin(theta)-v*.32,born:clock,life:(.7+rnd()*.68)*(kind===1?.62:1),k:colors[i%colors.length],s:unit*(1.3+4*rnd()),type:kind===2&&i%7===0?2:kind===0&&i%6===1?1:0})
 }
 if(touchBits.length>680)touchBits.splice(0,touchBits.length-680)
}
function touchEffects(c){
 for(let i=touchBits.length-1;i>=0;i--){
  const p=touchBits[i],a=clock-p.born,f=a/p.life;
  if(f>=1){touchBits.splice(i,1);continue}
  const x=p.x+p.vx*a,y=p.y+p.vy*a+86*a*a*unit,size=p.s*(1-f);
  dot(x,y,size*6,p.k,-.74*(1-f));dot(x,y,size*1.4,p.k,1-f);
  if(p.type===1)twinkle(c,x,y,size*3,1-f,a);
  if(p.type===2)mandarin(c,x,y,size*3.8,a,true)
 }
}
const words=[
 [1,6.8,'想送你一场雪。','伸出手指，碰一碰星光'],
 [7.5,12.25,'再把每一片雪，变成一盏灯。'],
 [13,19,'这一树星光，今晚为你亮起。','左右滑动，转一转圣诞树'],
 [19.6,25,'圣诞老人路过时，我问他，'],
 [25.2,30.1,'能不能帮我送一份甜，\n去屏幕的另一边？'],
 [31,35.8,'他从口袋里，摸出一颗小橙子。'],
 [36,40.55,'对呀，小橙子，说的就是你。','轻轻戳一下它'],
 [41,46.4,'还没和你见过面，\n就已经想逗你开心了。'],
 [47,51.35,'所以，今晚最后一个愿望……'],
 [51.5,55.3,'想留给你。']
];
function captions(t,mode){
 if(lastMode!==mode){
  lastMode=mode;show.className=mode;
  $('invitation').hidden=mode!=='waiting';$('ending').hidden=mode!=='done';
  $('pause').hidden=$('timeline').hidden=mode!=='playing';
  $('headline').textContent=mode==='done'?'圣诞快乐，橙子':'圣诞快乐'
 }
 mast.style.opacity=mode==='waiting'?1:mode==='done'?ramp(55.3,56.6,t):1-ramp(0,1.15,t);
 $('played').style.transform='scaleX('+clamp(t/60)+')';
 const ix=mode==='playing'?words.findIndex(a=>t>a[0]&&t<a[1]):-1;
 if(lastCue!==ix){
  lastCue=ix;cue.replaceChildren();
  if(ix>=0){cue.textContent=words[ix][2];if(words[ix][3]){const small=document.createElement('small');small.textContent=words[ix][3];cue.append(small)}}
 }
 const item=words[ix];cue.style.opacity=ix<0?0:ramp(item[0],item[0]+.56,t)*ramp(item[1],item[1]-.53,t);
 if(mode==='done')$('ending').style.opacity=ramp(55.45,56.86,t)
}
function avatar(c,time,t,pose){
 const focus=ramp(31.8,34,t)-ramp(46.55,50.78,t),visible=t>31.8;
 fruit.hidden=!visible;if(!visible)return;
 const happy=clock-fruitTime<2.45;
 const wobble=Math.max(0,clock-fruitTime);
 const x=C+R*.32*(1-focus),y=mix(T+.634*L,H*.448,focus)+unit*(4+3*focus)*sin(time*3.1);
 const r=(S*.044*(1-focus)+S*.139*focus)*(1+Math.exp(-wobble*2.8)*sin(13*wobble)*.29)*ramp(31.8,33.52,t);
 if(r<.5)return;
 fruit.style.left=x+'px';fruit.style.top=y+'px';fruit.style.width=fruit.style.height=Math.max(44,r*2.24)+'px';
 if(focus<.2)glow(c,x,y,r*(1.9+.33*sin(time*3)),'#ffc23d',.6);
 mandarin(c,x,y,r,time,happy)
}
function render(time,t){
 const mode=statusShow,pose=weights(t),tree=pose.tree,showcase=(ramp(11,17,t)-ramp(26,30,t))+(ramp(48,51,t)-ramp(52,56,t));
 let top=.245-.034*showcase-(H<540?.007:0),bottom=.762+.016*showcase;
 if(H<520)bottom-=.046;
 T=H*top;B=H*bottom;L=B-T;R=Math.min(.382*W,L*.382)*(1+.07*showcase);
 angle=turn+.43+time*.137+3.8*ramp(9,20,t)+3.1*ramp(24,31,t)+5.4*ramp(44,54,t);
 const c=front,g=horizon;
 c.clearRect(0,0,W,H);g.clearRect(0,0,W,H);used=0;
 firmament(g,time,t,pose);
 const solid=ramp(.4,.98,tree);
 stage(g,time,solid);sleigh(g,time,t);pyros(t,time);
 forest(time,t,pose);
 const sparkle=sparkLoc.length;
 c.globalCompositeOperation='lighter';
 for(let j=0;j<sparkle;j+=4)twinkle(c,sparkLoc[j],sparkLoc[j+1],sparkLoc[j+2],sparkLoc[j+3],.17);
 c.globalCompositeOperation='source-over';
 ornaments(c,time,solid);presents(c,solid);
 if(solid>.01)polarStar(c,C,T-.002*H,.072*L*(1+.051*sin(2.7*time)),time,solid);
 if(pose.snow>.2)polarStar(c,C,H*.46,S*.055,time,pose.snow);
 avatar(c,time,t,pose);
 touchEffects(c);
 gpu();
 const flash=Math.max(...[3.98,10.43,15.5,33.55,41.65,51.35].map(q=>Math.exp(-Math.abs(t-q)*5.6)));
 if(flash>.016){
  c.globalCompositeOperation='lighter';glow(c,C,H*.46,S*1.33,'#ffedb9',flash*.76);c.globalCompositeOperation='source-over'
 }
 captions(t,mode)
}
function unlock(){
 if(!audio){try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch{}}
 if(audio&&audio.state==='suspended')audio.resume().catch(()=>{})
}
function chime(k){
 if(!sound||!audio||audio.state!=='running')return;
 const a=audio.currentTime;
 [784,988,1175,1568].slice(0,k===2?4:k===0?2:3).forEach((f,i)=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),at=a+i*.1;
  osc.frequency.value=f*(k===2?1:.75);gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.047,at+.014);gain.gain.exponentialRampToValueAtTime(.0001,at+.77);
  osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.8)
 })
}
function musicSync(){
 if(!running||!sound||statusShow==='waiting'||at>=60){music.pause();return}
 try{if(Math.abs(music.currentTime-at)>.25)music.currentTime=at}catch{}
 const result=music.play();if(result)result.catch(()=>{})
}
function playState(yes){
 running=yes;lastTs=performance.now();musicSync();
 $('pause').setAttribute('aria-label',yes?'暂停':'继续播放');
 $('pause').querySelector('path').setAttribute('d',yes?'M8 5v14m8-14v14':'M7 4L20 12 7 20Z')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!secret.hidden)closeNote()});
function start(){
 show.removeAttribute('data-note');unlock();turn=0;vrot=0;at=0;lastCue=-1;statusShow='playing';fruitTime=-10;secret.hidden=true;pauseForSecret=false;
 playState(true);chime(1);effect(C,T,0,120);captions(0,'playing')
}
$('begin').onclick=$('again').onclick=start;
$('pause').onclick=()=>{if(!secret.hidden)closeNote();else playState(!running)};
$('sound').onclick=()=>{
 sound=!sound;unlock();$('sound').setAttribute('aria-label',sound?'关闭音乐':'开启音乐');$('sound').setAttribute('aria-pressed',String(sound));musicSync();if(sound)chime(0)
};
function closeNote(){
 secret.hidden=true;show.removeAttribute('data-note');if(pauseForSecret){pauseForSecret=false;playState(true)}
}
$('close').onclick=closeNote;
fruit.onclick=()=>{
 if(!secret.hidden){closeNote();return}
 unlock();chime(2);fruitTime=clock;
 effect(parseFloat(fruit.style.left),parseFloat(fruit.style.top),2,68);
 pauseForSecret=statusShow==='playing'&&running;
 if(pauseForSecret)playState(false);
 secret.hidden=false;show.setAttribute('data-note','')
};
show.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,aside'))return;
 if(!secret.hidden){closeNote();return}
 dragging={x:e.clientX,y:e.clientY};unlock();chime(0);effect(e.clientX,e.clientY)
});
show.addEventListener('pointermove',e=>{
 if(!dragging)return;
 const dx=e.clientX-dragging.x;vrot=clamp(dx*.009,-.085,.085);turn+=dx*.012;dragging.x=e.clientX;
 effect(e.clientX,e.clientY,1,4)
});
for(const key of ['pointerup','pointercancel','blur'])window.addEventListener(key,()=>dragging=null);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pausedForTab=running;if(running)playState(false)}
 else {lastTs=performance.now();if(pausedForTab)playState(true);pausedForTab=false}
});
function frame(ts){
 const dt=lastTs?Math.max(0,(ts-lastTs)/1000):0;lastTs=ts;
 if(!document.hidden){
  if(dt>.04)jank++;
  if(++frameTimes>=55){
   if(jank>29&&quality>(low?.21:.47))quality*=.78;
   else if(jank<4&&quality<(low?.43:1))quality=Math.min(low?.43:1,quality+.04);
   jank=frameTimes=0
  }
  if(!dragging){turn+=vrot*Math.min(.07,dt)*46;vrot*=Math.pow(.04,dt)}
  clock+=Math.min(dt,.12);
  if(running){at+=dt;if(at>=55.32)statusShow='done';if(at>=60){running=false;music.pause()}}
  if(statusShow==='done'&&!running)at+=dt;
  if(running||statusShow!=='playing')now+=Math.min(dt,.14);
  render(now,at)
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
