// One transparent layer for short-lived touch animations. No network or sensor input.
const magicCanvas=$('magic'), brush=magicCanvas.getContext('2d');
const playmates={};
for(const name of ['whale','fox','star']){
 const img=new Image();
 img.src=name+'.webp';
 playmates[name]=img
}
let moments=[],trail=[],pendingFrame=false,lastInk=0,voiceUntil=0,variation=0;
const tau=2*Math.PI, wave=Math.sin, cosine=Math.cos;
const limit=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const skyTints=['#ffce67','#fff9c0','#c2f8ff','#ffc2db'];
const hues={whale:'#78e8ff',paws:'#ffbf77',candy:'#ff90b7',lantern:'#ffb347',dumpling:'#ffe1a2',crystal:'#8efee6',rail:'#cfb0ff',valentine:'#ff97b2'};
const melodies={
 whale:[587,880,1175,1480,1760],paws:[659,987,831],candy:[784,988,1175,1568],
 lantern:[523,659,784,1046],dumpling:[392,523,659,784],crystal:[1318,1976,2349,2637,1976],
 rail:[440,554,659,880,1109,1318],valentine:[659,784,988,1175,1318,1568]
};
function melody(name,big){
 if(!sound||!ac||ac.state!=='running'||ac.currentTime<voiceUntil)return;
 voiceUntil=ac.currentTime+.14;
 const popping=['dumpling','paws','candy'].includes(name);
 const score=melodies[name];
 const speed=popping?.097:name==='rail'?.046:.085;
 const level=ac.createGain();level.gain.value=.072;level.connect(ac.destination);
 const decay=popping?.275:name==='crystal'?1.33:.81;
 score.concat(big?[score[1]*2]:[]).forEach((f,i)=>{
  const at=ac.currentTime+.018+i*speed;
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=name==='rail'?'triangle':'sine';
  o.frequency.setValueAtTime(popping?f*.48:f,at);
  if(popping)o.frequency.exponentialRampToValueAtTime(f*1.09,at+.068);
  if(name==='whale')o.frequency.exponentialRampToValueAtTime(f*1.02,at+decay);
  o.connect(g);g.connect(level);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.76/(1+i*.13),at+.018);
  g.gain.exponentialRampToValueAtTime(.0005,at+decay);
  o.start(at);o.stop(at+decay+.03)
 })
}
function pulse(){
 if(!pendingFrame){pendingFrame=true;requestAnimationFrame(paintMagic)}
}
function clearMagic(){
 moments=[];trail=[];lastInk=0;variation=0;
 brush.clearRect(0,0,W,H)
}
function drawTrail(x,y){
 const t=performance.now();
 if(t-lastInk>140)trail=[];
 lastInk=t;trail.push({x,y,t});if(trail.length>32)trail.shift();
 pulse()
}
function magicAt(name,x,y,big=false){
 melody(name,big);
 const span=reduce?.6:name==='lantern'?3.25:name==='whale'?2.9:name==='rail'?1.86:2.58;
 const seed=Array.from({length:reduce?6:42},()=>[rand(),rand(),rand(),rand()]);
 const size=Math.min(W,H,635);
 const dir=x>W*.5?-1:1;
 moments.push({name,x,y,big,span,seed,size,dir,tint:hues[name]});
 if(moments.length>(reduce?1:4))moments.shift();
 pulse()
}
function sceneTap(x,y){
 const alt=variation++%3;
 if(phase==='trip'){
  const theme=['lantern','dumpling','crystal','rail','valentine'][index];
  magicAt(alt===2?['paws','candy','crystal','whale','valentine'][index]:theme,x,y,alt===1)
 }else if(phase==='home'){
  magicAt(['whale','crystal','valentine'][alt],x,y)
 }else if(phase==='wishes'){
  magicAt(['lantern','paws','whale'][alt],x,y)
 }else if(phase==='finale'){
  if(alt===1)burst(x,y,Math.min(W,H)*.29,106,fireColor());
  magicAt(['valentine','rail','candy'][alt],x,y,true)
 }
}
$('hug').onclick=()=>{
 const r=$('hug').getBoundingClientRect();magicAt('candy',r.left+r.width/2,r.top,true)
};
function light(x,y,r,c,a){
 brush.save();brush.globalCompositeOperation='lighter';brush.globalAlpha*=limit(a);
 brush.drawImage(glow(c),x-r,y-r,2*r,2*r);brush.restore()
}
function bead(x,y,r,c){
 brush.beginPath();brush.arc(x,y,r,0,tau);brush.fillStyle=c;brush.fill()
}
function shine(x,y,r,c,angle=0){
 brush.save();brush.translate(x,y);brush.rotate(angle);brush.beginPath();
 for(let i=0;i<10;i++){
  let a=i*tau/10-Math.PI/2,q=i%2?r*.48:r;
  brush.lineTo(q*cosine(a),q*wave(a))
 }
 brush.closePath();brush.fillStyle=c;brush.fill();brush.restore()
}
function heart(x,y,r,c,angle=0){
 brush.save();brush.translate(x,y);brush.rotate(angle);brush.scale(r,r);
 brush.beginPath();brush.moveTo(0,1);brush.bezierCurveTo(-.24,.7,-1,.16,-1,-.35);
 brush.bezierCurveTo(-1,-1.05,-.24,-1.19,0,-.52);
 brush.bezierCurveTo(.24,-1.19,1,-1.05,1,-.35);
 brush.bezierCurveTo(1,.16,.24,.7,0,1);
 brush.fillStyle=c;brush.fill();brush.restore()
}
function plush(which,x,y,size,angle,flip=false){
 const img=playmates[which];
 if(!img.complete||!img.naturalWidth)return;
 brush.save();brush.translate(x,y);brush.rotate(angle);brush.scale(flip?-1:1,1);
 const h=size*img.naturalHeight/img.naturalWidth;
 brush.drawImage(img,-size/2,-h/2,size,h);brush.restore()
}
function wavefront(e,q){
 if(q<0||q>1)return;
 const r=(1-(1-q)**3)*e.size*.43;
 brush.save();brush.globalAlpha*=.78*(1-q)**2;
 brush.translate(e.x,e.y);brush.scale(1,.76);
 brush.beginPath();brush.arc(0,0,r,0,tau);brush.strokeStyle=e.tint;brush.lineWidth=2.5-q*2;brush.stroke();
 brush.restore()
}
function stardust(e,u,kind){
 const {x,y,size,seed,tint}=e;
 for(let i=0;i<seed.length;i++){
  const [a,b,c,d]=seed[i],q=(u-a*.16)/(b*.55+.42);
  if(q<=0||q>=1)continue;
  const w=wave(q*Math.PI)**.65,ang=c*tau,dist=(1-(1-q)**3)*size*(.13+d*.32);
  const px=x+cosine(ang)*dist,py=y+wave(ang)*dist*.72-q*size*.095;
  const col=i%3?tint:skyTints[i%4];
  light(px,py,(c*12+5)*w,col,.92);
  if(i%3===0){
   if(kind==='heart')heart(px,py,(b*8+3)*w,i%2?'#ff90a6':'#fff3d4',ang*.26-.7);
   else shine(px,py,(b*6+2)*w,'#fff5cf',ang+u*4)
  }
 }
}
function drawWhale(e,u){
 const {x,y,size,dir}=e;
 const at=q=>[x+dir*size*(q*1.16-.015),y+(y>H*.23?-1:1)*size*(.31*wave(q*3.65)+.06*q)];
 brush.save();brush.globalAlpha*=limit(u*10)*limit((1-u)*4);
 for(let l=0;l<3;l++){
  const g=brush.createLinearGradient(...at(Math.max(0,u-.53)),...at(u));
  const c=['#5eeaff','#fff0b8','#bfabff'][l];g.addColorStop(0,c+'00');g.addColorStop(1,c);
  brush.beginPath();
  for(let i=0;i<50;i++){
   const q=u-.525+i/49*.525;if(q<0)continue;
   const [a,b]=at(q),offset=(l-1)*wave(21*q+u*6)*size*.035;
   brush.lineTo(a,b+offset);
   if(i%3===0)light(a,b+offset,9,c,.9*i/50)
  }
  brush.strokeStyle=g;brush.lineWidth=l===0?3:1.6;brush.stroke()
 }
 const [a,b]=at(u);
 light(a,b,size*.23,'#6dcbff',.55);
 plush('whale',a,b,size*.255*limit(.45+u*6),-.22*dir*wave(u*7),dir>0);
 brush.restore();stardust(e,u,'star')
}
function paw(x,y,r,rot){
 brush.save();brush.translate(x,y);brush.rotate(rot);brush.scale(r,r);
 brush.fillStyle='#ffe4ae';brush.beginPath();brush.ellipse(0,.22,.53,.41,0,0,tau);brush.fill();
 for(let i=0;i<4;i++){
  const a=(i-1.5)*.62;brush.beginPath();brush.ellipse(.81*wave(a),.02-.82*cosine(a),.166,.25,a,0,tau);brush.fill()
 }
 brush.restore()
}
function drawPaws(e,u){
 const {x,y,size,dir}=e,angle=y>H*.32?-1:1;
 brush.save();
 for(let i=0;i<9;i++){
  const q=u-i*.072;if(q<0||q>.38)continue;
  const a=x+size*dir*i*.064,b=y+angle*(i*.056*size+(i%2)*size*.042);
  brush.globalAlpha=wave(q*Math.PI/.38);
  light(a,b,26,'#ffad59',.75);
  paw(a,b,12+3*wave(q*9),dir*(angle<0?.89:2.25))
 }
 const q=limit((u-.46)/.54),alpha=wave(q*Math.PI)**.55;
 brush.globalAlpha=alpha;
 const fx=limit(x+dir*size*.56,52,W-52),fy=limit(y+angle*size*.5,80,H-62);
 plush('star',fx,fy-size*.05*wave(q*Math.PI),size*.21*(.74+.26*alpha),wave(8*q)*.13);
 heart(fx+32,fy-35-q*55,11,'#ff97a8',.22);
 brush.restore()
}
function drawLanterns(e,u){
 const {x,y,size,seed}=e;
 brush.save();
 for(let i=0;i<18;i++){
  const [a,b,c,d]=seed[i],q=(u-a*.23)/(.58+d*.25);
  if(q<0||q>1)continue;
  const r=(c*24+10)*(.4+wave(q*3.14)*.6);
  const px=x+size*(b-.5)*1.28*q+11*wave(d*9+q*8),py=y-(H*.6+size*.23)*q+(y<H*.25?q*H*.28:0);
  brush.save();brush.globalAlpha=wave(q*3.14)**.47;brush.translate(px,py);brush.rotate(.19*wave(a*10+u*7));light(0,0,r*2.45,'#ff9138',.64);
  brush.drawImage(paper,-2*r,-2*r,4*r,4*r);brush.restore()
 }
 brush.restore();stardust(e,u,'star')
}
function riceBall(x,y,r,rot,k){
 brush.save();brush.translate(x,y);brush.rotate(rot);brush.scale(r,r);
 let g=brush.createRadialGradient(-.32,-.4,0,0,0,1);
 g.addColorStop(0,'#ffffff');g.addColorStop(.7,k%2?'#fff4de':'#ffe7ef');g.addColorStop(1,'#e6ad91');
 if(k%2===0){
  for(const side of [-1,1]){
   brush.beginPath();brush.moveTo(side*.14,-.78);brush.lineTo(side*.69,-1.24);brush.lineTo(side*.8,-.57);brush.fillStyle='#fff2e5';brush.fill();
   brush.beginPath();brush.moveTo(side*.36,-.81);brush.lineTo(side*.63,-1.07);brush.lineTo(side*.7,-.67);brush.fillStyle='#f8a7a1';brush.fill()
  }
 }
 bead(0,0,1,g);brush.lineWidth=.07;brush.lineCap='round';brush.strokeStyle='#452526';
 for(const side of [-1,1]){
  bead(.56*side,.18,.157,'#ffabac');
  if(k%3===0)bead(.36*side,-.03,.088,'#4c2a22');
  else{brush.beginPath();brush.arc(.36*side,.05,.14,3.45,5.97);brush.stroke()}
 }
 brush.beginPath();brush.arc(0,.08,.15,.19,2.96);brush.stroke();brush.restore()
}
function drawTreats(e,u){
 stardust(e,u,'heart');
 for(let i=0;i<7;i++){
  const q=(u-i*.037)/.72;if(q<0||q>=1)continue;
  const {x,y,size,seed}=e;
  const px=x+(i-3)*size*.161*q,py=y-size*(.18+seed[i][2]*.26)*wave(Math.PI*q)+size*.18*q*q;
  const r=limit(size*.044,13,24)*wave(q*Math.PI)**.55;
  light(px,py,r*2,'#ffb673',.48);
  riceBall(px,py,r,.3*wave(q*9+i),i)
 }
}
function drawAurora(e,u){
 const {x,y,size,seed}=e;
 const env=wave(Math.PI*u);
 brush.save();brush.globalCompositeOperation='lighter';
 for(let l=0;l<3;l++){
  const color=['#48e7ee','#99ffcc','#c8a4ff'][l];
  const base=limit(y,H*.25,H*.55);
  const start=base-H*.28,end=base+H*.08;
  const grad=brush.createLinearGradient(0,start,0,end);
  grad.addColorStop(0,color+'00');grad.addColorStop(.7,color+'73');grad.addColorStop(1,color+'00');
  brush.fillStyle=grad;brush.beginPath();
  brush.moveTo(0,start);
  for(let i=0;i<=90;i++){
   const b=i/90;
   const h=wave(b*5+u*3+l*.52)*size*.087+cosine(b*10-u*5+l*.3)*size*.06;
   brush.lineTo(W*b,base+h+l*14);
  }
  brush.lineTo(W,start);brush.closePath();brush.globalAlpha=env*.36;brush.fill();
 }
 brush.restore();
 for(let i=0;i<16;i++){
  const [a,b,c,d]=seed[i],q=(u-d*.16)/.83;if(q<=0||q>1)continue;
  const f=wave(Math.PI*q)**.56,rot=a*tau,r=(1-(1-q)**3)*size*(.19+b*.34);
  const px=x+r*cosine(rot),py=y+r*wave(rot)+size*.14*q*q,sz=f*(8+c*17);
  light(px,py,sz*2,'#72eaff',.8);
  brush.save();brush.translate(px,py);brush.rotate(rot+u*1.7);brush.globalAlpha=f;brush.lineWidth=1.25;brush.strokeStyle='#e6ffff';brush.beginPath();
  for(let k=0;k<6;k++){
   brush.rotate(Math.PI/3);brush.moveTo(0,0);brush.lineTo(0,-sz);
   for(let s of [-1,1]){brush.moveTo(0,-.52*sz);brush.lineTo(s*.27*sz,-.79*sz)}
  }
  brush.stroke();brush.restore()
 }
}
function drawComets(e,u){
 const {x,y,size,seed}=e;
 for(let i=0;i<seed.length;i++){
  const [a,b,c,d]=seed[i],q=(u-b*.43)/.55;if(q<=0||q>=1)continue;
  const dx=cosine(tau*a)*size*1.4,dy=wave(tau*a)*size*1.04;
  const tail=Math.max(0,q-.26)**2;
  const tx=x+dx*tail,ty=y+dy*tail,hx=x+dx*q*q,hy=y+dy*q*q;
  const col=skyTints[i%4],f=wave(Math.PI*q);
  brush.save();brush.globalAlpha=f;const g=brush.createLinearGradient(tx,ty,hx,hy);
  g.addColorStop(0,col+'00');g.addColorStop(1,col);brush.strokeStyle=g;
  brush.lineWidth=c*2+.7;brush.beginPath();brush.moveTo(tx,ty);brush.lineTo(hx,hy);brush.stroke();
  light(hx,hy,18*d+5,col,.9);shine(hx,hy,d*8+3,'#ffefbb',u*4);brush.restore()
 }
}
function drawConstellation(e,u){
 const {x,y,size}=e;
 const r=size*.245,mid=limit(x,r+6,W-r-6),base=limit(y,r+26,H-r-12);
 const f=limit(u*6)*limit((1-u)*3.4),k=limit(u*2.4);
 brush.save();brush.globalAlpha=f;brush.lineWidth=1.55;brush.strokeStyle='#ffe6b4';brush.beginPath();
 for(let i=0;i<=125*k;i++){
  const a=i*tau/125;const px=mid+r*wave(a)**3,py=base-r*(13*cosine(a)-5*cosine(2*a)-2*cosine(3*a)-cosine(4*a))/16;
  brush.lineTo(px,py);
  if(i%3===0)light(px,py,14+4*wave(i*1.9+u*17),'#ff8cbb',.93)
 }
 brush.stroke();
 if(u>.33){
  brush.globalAlpha=f*limit((u-.33)*8);
  for(let i=0;i<20;i++){
   const [a,b,c,d]=e.seed[i],q=((u-.33)*1.53+c)%1;
   const xx=mid+(a-.5)*r*2.5,yy=base+r*(1.25-q*2.4);
   heart(xx,yy,(4+d*7)*wave(q*Math.PI),i%2?'#ffacc3':'#fff0d1',b-.5)
  }
 }
 brush.restore()
}
const painters={whale:drawWhale,paws:drawPaws,lantern:drawLanterns,dumpling:drawTreats,crystal:drawAurora,rail:drawComets,valentine:drawConstellation,candy:(e,u)=>stardust(e,u,'heart')};
function paintMagic(t){
 pendingFrame=false;
 if(magicCanvas.width!==sky.width||magicCanvas.height!==sky.height){
  magicCanvas.width=sky.width;magicCanvas.height=sky.height;
  brush.setTransform(D,0,0,D,0,0)
 }
 brush.clearRect(0,0,W,H);
 moments=moments.filter(e=>{
  if(e.born==null)e.born=t;
  const u=limit((t-e.born)/(e.span*1000));if(u===1)return false;
  brush.save();
  if(reduce){light(e.x,e.y,36,e.tint,1-u);shine(e.x,e.y,10*(1-u),e.tint)}
  else{
   wavefront(e,u*2.6);
   if(e.big)wavefront(e,u*2.6-.24);
   painters[e.name](e,u)
  }
  brush.restore();return true
 });
 trail=trail.filter(p=>t-p.t<460);
 if(trail.length>1){
  brush.save();brush.lineCap='round';
  for(let i=1;i<trail.length;i++){
   const a=trail[i-1],b=trail[i],f=limit(1-(t-b.t)/460);
   brush.globalAlpha=f;brush.lineWidth=2.5*f;brush.strokeStyle='#fff1ce';
   brush.beginPath();brush.moveTo(a.x,a.y);brush.lineTo(b.x,b.y);brush.stroke();
   light(b.x,b.y,16,'#ffbb73',f*.78);
   if(i%4===0)shine(b.x,b.y,5*f,'#ffeda5',f)
  }
  brush.restore()
 }
 if(moments.length||trail.length)pulse()
}
