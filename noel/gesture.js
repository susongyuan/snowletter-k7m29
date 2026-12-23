'use strict';
const pointers=new Map();
let tapPair=null,down=null,pinchStart=0,pinching=false;
const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
function press(e){
 if(!veil.hidden||e.target.closest('button,.paper')||e.button>0)return;
 const x=e.clientX,y=e.clientY;
 try{show.setPointerCapture(e.pointerId)}catch(_){}
 pointers.set(e.pointerId,{x,y});unlock();
 spinSpeed=0;
 if(pointers.size===1){
  tapPair=null;down={x,y,start:x,at:performance.now(),moved:false};
  holdStart=down.at;
 }else{
  const now=performance.now();
  tapPair=pointers.size===2&&down&&!down.moved&&now-down.at<175
   ?{at:down.at,points:new Map(pointers)}:null;
  holdStart=-1;charge=0;down=null;pinching=true;
  pinchStart=distance()
 }
}
function trackTap(e){
 const start=tapPair?.points.get(e.pointerId);
 if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>13||performance.now()-tapPair.at>360)tapPair=null;
}
function move(e){
 if(!pointers.has(e.pointerId))return;
 trackTap(e);
 const x=e.clientX,y=e.clientY;
 pointers.set(e.pointerId,{x,y});
 if(pointers.size>=2){
  pinch=clamp((distance()-pinchStart)/(.37*S));return
 }
 if(!down||pinching)return;
 const dx=x-down.x;
 if(Math.hypot(x-down.start,y-down.y)>7){
  down.moved=true;charge=0;holdStart=-1
 }
 if(down.moved){
  const dt=clamp(performance.now()-down.at,8,110);
  localAngle+=4.5*dx/S;spinSpeed=clamp(1250*dx/S/dt,-2,2);
  down.at=performance.now();down.x=x
 }
}
function lift(e){
 if(!pointers.has(e.pointerId))return;
 trackTap(e);
 pointers.delete(e.pointerId);
 if(e.type!=='pointerup')tapPair=null;
 if(!pointers.size&&tapPair){tapPair=null;triggerMeteor()}
 if(e.type==='pointerup'&&down&&!down.moved&&!pinching){
  const x=e.clientX,y=e.clientY,h=(y-T)/S;
  if(charge>.48){
   release=clock;pulse={x,y,h,r:S*.87,at:clock};chime(2)
  }else{
   const bell=bellHits.find(b=>Math.hypot(x-b.x,y-b.y)<Math.max(19,.052*S));
   pulse={x:bell?.x??x,y:bell?.y??y,h,r:bell?S*.24:S*.14,at:clock,bell:bell?.i};
   chime(bell?3+bell.i%5:0)
  }
 }
 if(!pointers.size)pinching=false;
 if(pointers.size<2)pinch=0;
 down=null;charge=0;holdStart=-1
}
show.addEventListener('pointerdown',press);
show.addEventListener('pointermove',move);
for(const key of ['pointerup','pointercancel','lostpointercapture'])show.addEventListener(key,lift);
show.addEventListener('contextmenu',e=>{if(veil.hidden)e.preventDefault()});

// Scale-independent hand extension adapted from Timo8848/gesture-Christmas_tree-3d_with_photo,
// js/gestures.js, revision d5e6ebf, Copyright (c) 2025 Pan Wang. See Timo8848-MIT.txt.
let hand=null,stream=null,airEpoch=0,airFrame=0,prevHand=0,loading=false;
const camera=$('camera'),cursor=$('handCursor'),notice=$('notice');
const instructions=notice.textContent;
function poseFromLandmarks(lm,aspect=1){
 const middleMCP=lm[9];
 const dist=(i,j)=>Math.hypot((lm[i].x-lm[j].x)*aspect,lm[i].y-lm[j].y);
 const handSize=dist(9,0);
 if(handSize<.044)return null;
 const d=(i,j=0)=>dist(i,j)/handSize;
 // Compare the knuckle-to-tip reach as well as the distance from the wrist.
 // This survives a tilted palm or mirrored selfie camera and ignores the thumb.
 const straight=i=>d(i)>1.43&&d(i)>d(i-2)+.22&&d(i,i-3)>.59;
 const bent=i=>d(i)<1.39&&(d(i)<d(i-2)+.08||d(i,i-3)<.46);
 const victory=straight(8)&&straight(12)&&bent(16)&&bent(20)&&d(8,12)>.32&&d(8,12)>d(6,10)*1.12;
 const extensionRatio=(d(8)+d(12)+d(16)+d(20))*.25;
 return {x:1-middleMCP.x,y:middleMCP.y,victory,open:victory?0:extensionRatio>1.7?1:extensionRatio<1.5?0:airSpread}
}
let victorySince=-1,lastVictory=-Infinity,victoryFired=false;
function resetVictory(){
 victorySince=-1;lastVictory=-Infinity;victoryFired=false;
 cursor.style.removeProperty('--hold');cursor.classList.remove('recognising')
}
function trackVictory(isV,ts){
 if(victorySince>=0&&ts-lastVictory>(isV?385:200))resetVictory();
 if(!isV)return;
 lastVictory=ts;
 if(victoryFired)return;
 if(victorySince<0)victorySince=ts;
 const progress=clamp((ts-victorySince)/410);
 cursor.classList.add('recognising');cursor.style.setProperty('--hold',(progress*360)+'deg');
 if(!victoryFired&&progress===1){
  victoryFired=true;cursor.classList.remove('recognising');triggerMeteor()
 }
}
function detectHand(ts){
 if(!hand||!stream)return;
 if(ts-prevHand>65&&camera.readyState>=2){
  prevHand=ts;
  try{
   const points=hand.detectForVideo(camera,ts).landmarks?.[0];
   const active=veil.hidden&&(running||status!=='playing');
   const pose=active&&points&&poseFromLandmarks(points,camera.videoWidth/camera.videoHeight||1);
   trackVictory(pose?.victory,ts);
   cursor.hidden=!pose;
   if(pose){
    cursor.style.left=pose.x*W+'px';cursor.style.top=pose.y*H+'px';
    airSpread=pose.open;pan=pose.victory?0:clamp((pose.x-.5)*3,-1,1);
   }else airSpread=pan=0;
  }catch(_){stopAir();return}
 }
 airFrame=requestAnimationFrame(detectHand)
}
function stopAir(){
 airEpoch++;cancelAnimationFrame(airFrame);
 if(stream)stream.getTracks().forEach(track=>track.stop());
 stream=null;camera.srcObject=null;
 if(hand)try{hand.close()}catch(_){}
 resetVictory();hand=null;airSpread=pan=0;cursor.hidden=$('stopAir').hidden=true;
 $('enable').disabled=loading=false;$('enable').textContent='开启隔空手势';notice.textContent=instructions
}
async function enableAir(){
 if(loading)return;
 if(stream){stopAir();return}
 unlock();const id=++airEpoch;
 $('enable').disabled=loading=true;notice.textContent='请允许使用前置摄像头，画面只在这台设备上处理。';
 try{
  const video=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360}},audio:false});
  if(id!==airEpoch){video.getTracks().forEach(track=>track.stop());return}
  stream=video;camera.srcObject=stream;await camera.play();
  if(id!==airEpoch)return;
  notice.textContent='正在准备手势识别，首次加载约 17 MB。';
  const vision=await import('./hands/vision.mjs');
  const resolver=await vision.FilesetResolver.forVisionTasks('./hands');
  if(id!==airEpoch)return;
  const tracker=await vision.HandLandmarker.createFromOptions(resolver,{
   baseOptions:{modelAssetPath:'./hands/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1
  });
  if(id!==airEpoch){tracker.close();return}
  hand=tracker;prevHand=0;$('stopAir').hidden=false;
  $('enable').disabled=loading=false;$('enable').textContent='关闭隔空手势';
  notice.textContent='张开手掌散开星光，握拳聚拢，左右移手旋转。';
  dismiss();airFrame=requestAnimationFrame(detectHand);
 }catch(_){
  if(id!==airEpoch)return;
  stopAir();notice.textContent='暂时无法开启摄像头或识别模型。你可以直接用手指旋转、聚拢和点亮星河。'
 }
}
if(location.protocol==='file:')$('airBox').hidden=true;
$('enable').onclick=enableAir;$('stopAir').onclick=stopAir;
for(const node of [$('touch'),$('close')])node.addEventListener('click',()=>{if(loading)stopAir()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&loading)stopAir()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAir()});
addEventListener('pagehide',stopAir);
