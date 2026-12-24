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
   const bell=nearestBell(x,y);
   pulse={x:bell?.x??x,y:bell?.y??y,h,r:bell?S*.24:S*.14,at:clock,bell:bell?.i};
   chime(bell?3+bell.i%5:0);if(bell)openBell(bell.i)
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
// Coarse motion works from the first camera frames, including when the model is offline.
const motionView=document.createElement('canvas');
motionView.width=48;motionView.height=36;
const motionContext=motionView.getContext('2d',{willReadFrequently:true});
let prevPixels=null,prevCenter=null,pending=null,booting=false,retryReady=false,toastTimer;
function tip(message){
 const tip=$('airTip');tip.textContent=message;tip.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>tip.hidden=true,3150)
}
function lightMotion(){
 motionContext.drawImage(camera,0,0,48,36);
 const rgba=motionContext.getImageData(0,0,48,36).data,old=prevPixels;prevPixels=rgba;
 if(!old)return;
 let n=0,sum=0,sy=0;
 for(let i=0;i<1728;i++){
  const p=i*4,change=Math.abs(rgba[p+1]-old[p+1])+.5*Math.abs(rgba[p]-old[p]);
  if(change>41){n++;sum+=i%48;sy+=Math.floor(i/48)}
 }
 pan*=.68;airSpread=0;
 if(n<9||n>1050){cursor.hidden=true;prevCenter=null;return}
 const x=1-(sum/n+.5)/48,y=(sy/n+.5)/36;
 if(prevCenter!=null)pan=clamp(pan*.5+(x-prevCenter)*13+(x-.5)*.65,-1.8,1.8);
 prevCenter=x;
 cursor.hidden=false;cursor.style.left=x*W+'px';cursor.style.top=y*H+'px'
}
function detectHand(ts){
 if(!stream)return;
 if(ts-prevHand>(hand?80:59)&&camera.readyState>=2){
  prevHand=ts;
  if(!veil.hidden||(!running&&status==='playing')){
   resetVictory();cursor.hidden=true;pan=airSpread=0;prevPixels=prevCenter=null
  }else if(!hand){
   try{lightMotion()}catch(_){stopAir();tip('相机画面不可用，直接滑动就能转树');return}
  }else try{
   const points=hand.detectForVideo(camera,ts).landmarks?.[0];
   const pose=points&&poseFromLandmarks(points,camera.videoWidth/camera.videoHeight||1);
   trackVictory(pose?.victory,ts);cursor.hidden=!pose;
   if(pose){
    cursor.style.left=pose.x*W+'px';cursor.style.top=pose.y*H+'px';
    airSpread=pose.open;pan=pose.victory?0:clamp((pose.x-.5)*3,-1,1)
   }else airSpread=pan=0
  }catch(_){basicOnly()}
 }
 airFrame=requestAnimationFrame(detectHand)
}
function releaseTracker(){
 if(hand)try{hand.close()}catch(_){}
 resetVictory();hand=null;airSpread=pan=0;prevPixels=prevCenter=null;cursor.hidden=true
}
function stopAir(){
 airEpoch++;cancelAnimationFrame(airFrame);pending?.abort();pending=null;
 if(stream)stream.getTracks().forEach(track=>track.stop());
 stream=null;camera.srcObject=null;releaseTracker();
 $('stopAir').hidden=$('retry').hidden=$('airTip').hidden=true;
 $('enable').disabled=loading=booting=retryReady=false;$('enable').textContent='开启隔空手势';notice.textContent=instructions
}
function basicOnly(){
 if(hand)releaseTracker();
 booting=false;retryReady=true;$('retry').hidden=false;
 $('stopAir').textContent='挥手中 ×';notice.textContent='挥手转树可用。完整手势暂未就绪，可重试或直接双指轻点星空。';
 tip('保留了挥手转树 · 双指轻点可放流星雨')
}
async function asset(path,signal,expected){
 const r=await fetch(path,{cache:'force-cache',signal});
 if(!r.ok)throw Error('asset '+r.status);
 const buf=await r.arrayBuffer();
 if(buf.byteLength!==expected)throw Error('incomplete asset');
 return buf
}
let building=Promise.resolve();
async function prepareHands(id){
 if(booting||!stream)return;
 booting=true;retryReady=false;$('retry').hidden=true;
 const ctrl=pending=new AbortController(),timer=setTimeout(()=>ctrl.abort(),27000);
 const current=()=>id===airEpoch&&!!stream;
 try{
  const [model,[vision,resolver,binary]]=await Promise.all([
   asset('./hands/hand_landmarker.task',ctrl.signal,7819105),
   (async()=>{
    const v=await import('./hands/vision.mjs');
    const files=await v.FilesetResolver.forVisionTasks('./hands');
    const wasm=await asset(files.wasmBinaryPath,ctrl.signal,files.wasmBinaryPath.includes('nosimd')?9379090:9514390);
    return [v,files,wasm]
   })()
  ]);
  if(!current())return;
  const create=async()=>{
   if(!current())return;
   const url=URL.createObjectURL(new Blob([binary],{type:'application/wasm'}));
   try{
    const tracker=await vision.HandLandmarker.createFromOptions({...resolver,wasmBinaryPath:url},{
     baseOptions:{modelAssetBuffer:new Uint8Array(model),delegate:'CPU'},runningMode:'VIDEO',numHands:1
    });
    if(!current()||ctrl.signal.aborted){tracker.close();return}
    hand=tracker;prevHand=0;
   }finally{URL.revokeObjectURL(url)}
  };
  await (building=building.catch(()=>{}).then(create));
  if(!current())return;
  if(!hand)throw Error('model timed out');
  $('stopAir').textContent='手势中 ×';notice.textContent='张开手掌散开星光，握拳聚拢，左右移手旋转。';
  tip('手势就绪 · 张开手掌散开，握拳聚拢')
 }catch(_){ctrl.abort();if(current())basicOnly()}
 finally{clearTimeout(timer);if(current()){booting=false;pending=null}}
}
function useMotion(){
 $('stopAir').hidden=false;$('enable').disabled=loading=false;
 $('stopAir').textContent='挥手中 ×';$('enable').textContent='关闭隔空手势';
 notice.textContent='已可以左右挥手转树。正在准备张掌、握拳等完整手势。';dismiss();
 tip('左右挥手转树 · 完整手势准备中')
}
async function enableAir(){
 if(loading)return;
 if(stream){stopAir();return}
 unlock();const id=++airEpoch;
 $('enable').disabled=loading=true;notice.textContent='请允许使用前置摄像头。也可以直接点「用手指玩」。';
 const timer=setTimeout(()=>{if(loading&&id===airEpoch){stopAir();notice.textContent='相机启动较慢，请重试或直接用手指玩。'}},15000);
 try{
  const video=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:480},height:{ideal:360},frameRate:{ideal:18}},audio:false});
  if(id!==airEpoch){video.getTracks().forEach(track=>track.stop());return}
  stream=video;camera.srcObject=stream;await camera.play();
  if(id!==airEpoch)return;
  video.getVideoTracks()[0].onended=()=>{if(id===airEpoch){stopAir();tip('相机已关闭，仍可触屏玩')}};
  prevHand=0;useMotion();airFrame=requestAnimationFrame(detectHand);prepareHands(id)
 }catch(_){
  if(id!==airEpoch)return;
  stopAir();notice.textContent='暂时无法开启摄像头。可以在系统浏览器里允许相机，或直接触屏玩。'
 }finally{clearTimeout(timer)}
}
$('retry').onclick=()=>{if(stream&&retryReady){useMotion();prepareHands(airEpoch)}};

if(location.protocol==='file:')$('airBox').hidden=true;
$('enable').onclick=enableAir;$('stopAir').onclick=stopAir;
for(const node of [$('touch'),$('close')])node.addEventListener('click',()=>{if(loading)stopAir()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&loading)stopAir()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAir()});
addEventListener('pagehide',stopAir);
