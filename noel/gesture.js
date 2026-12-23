'use strict';
let down=null,holdTimer=0,holdPower=0,pointers=new Map(),pinchStart=0;
function pointer(e){return{x:e.clientX,y:e.clientY}}
show.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,.paper'))return;pointers.set(e.pointerId,pointer(e));
 if(pointers.size===1){down=pointer(e);down.time=performance.now();holdPower=0;holdTimer=setInterval(()=>{if(down){holdPower=clamp((performance.now()-down.time)/1250);charge=holdPower}},40)}
});
show.addEventListener('pointermove',e=>{
 if(e.target.closest('button,.paper'))return;
 pointers.set(e.pointerId,pointer(e));if(pointers.size>=2){let q=[...pointers.values()],dx=q[0].x-q[1].x,dy=q[0].y-q[1].y,d=Math.hypot(dx,dy);if(!pinchStart)pinchStart=d;pinch=clamp((d-pinchStart)/W*.75,-1,1);charge=clamp(pinch*.85);return}
 if(!down)return;let p=pointer(e),dx=p.x-down.x,dy=p.y-down.y;if(Math.abs(dx)>4){localAngle+=dx/W*.9;down.x=p.x}charge=Math.max(charge,clamp(-dy/H*.8))
});
function clearPointer(e){pointers.delete(e.pointerId);if(pointers.size<2)pinchStart=0;if(holdTimer){clearInterval(holdTimer);holdTimer=0}if(down){if(holdPower>.72){charge=1;setTimeout(()=>charge=0,900)}else charge=0}if(!pointers.size){down=null;pinch*=.45}}
show.addEventListener('pointerup',clearPointer);show.addEventListener('pointercancel',clearPointer);
let hand=null,stream=null,handBusy=false;
async function enableAir(){
 if(handBusy)return;handBusy=true;$('notice').textContent='正在打开前置摄像头与手势模型……';
 try{const vision=await import('./hands/vision.mjs');const resolver=await vision.FilesetResolver.forVisionTasks('./hands/');hand=await vision.HandLandmarker.createFromOptions(resolver,{baseOptions:{modelAssetPath:'./hands/hand_landmarker.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360}},audio:false});$('camera').srcObject=stream;await $('camera').play();gestureMode='air';$('stopAir').hidden=false;$('enable').textContent='隔空手势已开启';$('notice').textContent='张开手掌散开星光，握拳聚拢，左右移动旋转。视频只在本机处理。';veil.hidden=true;manual.hidden=true;detectHand()}catch(e){$('notice').textContent='摄像头或模型没有打开。手机触屏手势仍可用。';console.warn(e)}handBusy=false
}
async function detectHand(){if(!hand||!stream)return;try{let r=hand.detectForVideo($('camera'),performance.now());if(r.landmarks&&r.landmarks[0]){let p=r.landmarks[0],w=p[0],x=1-w.x;$('handCursor').hidden=false;$('handCursor').style.left=x*W+'px';$('handCursor').style.top=w.y*H*.65+'px';let open=0;for(let i of [8,12,16,20])if(p[i].y<p[i-2].y-.015)open++;charge=open>=3?1:0;pinch=open<=1?1:0;localAngle+=(x-.5)*.012}else $('handCursor').hidden=true}catch(e){}requestAnimationFrame(detectHand)}
function stopAir(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}hand=null;gestureMode='touch';$('stopAir').hidden=true;$('handCursor').hidden=true}
$('enable').onclick=enableAir;$('stopAir').onclick=stopAir;
