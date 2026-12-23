'use strict';
const sky=Array.from({length:345},()=>[rnd(),rnd(),rnd(),rnd()]);
const dust=Array.from({length:352},()=>[TAU*rnd(),rnd(),rnd(),rnd()]);
let bellHits=[],pulse=null;
function halo(c,x,y,r,color,alpha,aspect=1){
 if(alpha<.003||r<=0)return;
 c.save();c.translate(x,y);c.scale(1,aspect);c.globalAlpha*=clamp(alpha);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,color);g.addColorStop(.16,color+'9c');g.addColorStop(.54,color+'30');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function flare(c,x,y,r,alpha,tint='#ffdba2',spin=0,hero=false){
 if(alpha<.012)return;
 c.save();c.translate(x,y);c.rotate(spin);c.globalAlpha*=clamp(alpha);
 halo(c,0,0,r*1.25,tint,.45);halo(c,0,0,r*.49,tint,.86);
 if(hero){
  halo(c,0,0,r*2.2,'#ffb754',.36);halo(c,0,0,r*3,'#ffe6c1',.52,.012);
 }
 for(let i=0;i<4;i++){
  const size=r*(i===2?1.2:i%2?.51:1);
  c.save();c.scale(size,size);c.rotate(PI*i/4);
  const g=c.createLinearGradient(-1,0,1,0);
  g.addColorStop(0,tint+'00');g.addColorStop(.5,'#fffef6');g.addColorStop(1,tint+'00');c.fillStyle=g;
  c.beginPath();c.moveTo(-1,0);c.lineTo(0,-.044);c.lineTo(1,0);c.lineTo(0,.044);c.fill();c.restore();
 }
 halo(c,0,0,r*.21,'#ffffff',1);c.restore()
}
function line(c,x,y,X,Y,col,w,opacity){
 c.globalAlpha=clamp(opacity);c.strokeStyle=col;c.lineWidth=w;
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function project(x,y,z,a){
 const d=x*sin(a)+z*cos(a),scale=4.4/(4.4-d);
 return [C+(x*cos(a)-z*sin(a))*S*scale,T+S*(.51+(y-.51+.083*d)*scale),d]
}
function firmament(c,v){
 const {t,split,formed}=v,M=T+S*.51;
 c.clearRect(0,0,W,H);c.save();c.globalCompositeOperation='lighter';
 halo(c,C,M,S*.76,'#4d51b9',.16+.12*split);
 halo(c,C,T+S*1.027,S*.64,'#568eea',formed*.69,.068);
 halo(c,C,T+S*1.018,S*.38,'#ffe0b0',formed*.65,.024);
 halo(c,C,M,S*.51,'#ffd984',v.flash*.66);
 const core=ramp(.68,1,split)+ramp(.14,.29,v.assemble)*(1-ramp(.31,.53,v.assemble));
 flare(c,C,M,S*.078,core,'#ffc788',.13*t,true);
 halo(c,C,M,S*.46,'#6a80ff',core*.55,.54);
 const speed=v.travel;
 for(const [x,y,z,w] of sky){
  const f=(z+.018*t+v.flight)%1,k=.12+1.16*f*f;
  const dx=((x-.5)*1.88+.042*sin(v.rot))*W*k,dy=(y-.5)*H*k*1.9;
  const X=C+dx,Y=M+dy,l=speed*(.14+.21*f);
  const a=(.55+.45*sin(t*2.4+w*100))*ramp(0,.3,f)*(1-ramp(.88,1,f));
  if(l>.001)line(c,X-dx*l,Y-dy*l,X,Y,w<.5?'#addbff':'#ffe3b8',(.5+f*w)*unit,a*l*2.6);
  c.globalAlpha=a*.85;c.fillStyle=w>.3?'#e1eaff':'#ffd497';c.beginPath();c.arc(X,Y,(.27+w*.92)*unit,0,TAU);c.fill();
  if(w>.91)flare(c,X,Y,S*(.008+w*.007),a,'#9ed4ff',.19)
 }
 c.globalAlpha=1;
 for(let i=0;i<4;i++){
  const f=(t*.145+i*.269)%1,px=W*(.15+i*.32-f*.64),py=(.17+f*.35+.125*i)*H;
  const g=c.createLinearGradient(px,py,px+S*.245,py-S*.131);
  g.addColorStop(0,'#fff5dc');g.addColorStop(1,'#88ceff00');
  line(c,px,py,px+S*.245,py-S*.131,g,.9*unit,.62*sin(f*PI));
  halo(c,px,py,.013*S,'#b6daff',1)
 }
 c.restore()
}
function explosion(c,x,y,r,time,strength){
 if(time<0||time>2.8)return;
 const f=time/2.8,envelope=(1-ramp(.25,1,f))*strength;
 c.save();c.globalCompositeOperation='lighter';
 halo(c,x,y,r*.65,'#ffce8d',.68*envelope*(1-ramp(0,.22,f)));
 flare(c,x,y,r*.113,envelope*(1-ramp(0,.25,f)));
 for(const [a,u,w,b] of dust){
  const q=1-Math.exp(-time*(1.4+.6*b)),d=q*r*(.19+u*.93),theta=a+.12*b*time;
  const X=x+d*cos(theta),Y=y+d*sin(theta)+r*.153*f*f;
  const trail=r*(.009+.13*w**4)*(1-q+.06),alpha=envelope*(.22+.7*sin(7*b+time*4)**2);
  line(c,X,Y,X-trail*cos(theta),Y-trail*sin(theta),b>.6?'#a4cfff':w>.7?'#fffde3':'#ffbe71',unit*(.4+w),alpha);
  if(w>.9)halo(c,X,Y,.013*r,'#ffdb8c',.89);
 }
 c.restore()
}
function ringBell(c,x,y,r,angle,alpha){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.globalAlpha=alpha;
 c.strokeStyle='#ffdf9a';c.lineWidth=.068;
 c.beginPath();c.moveTo(0,-1.64);c.lineTo(0,-.82);c.stroke();
 halo(c,0,0,1.95,'#ffb844',.32);
 c.fillStyle='#ef9e37';c.beginPath();c.arc(0,.78,.196,0,TAU);c.fill();
 const g=c.createLinearGradient(-.78,0,.78,0);
 [[0,'#8a4217'],[.21,'#ffc041'],[.38,'#fffee1'],[.65,'#e89b28'],[.81,'#924517'],[1,'#fff1a0']].forEach(([a,col])=>g.addColorStop(a,col));
 c.fillStyle=g;c.beginPath();c.moveTo(-.87,.58);c.bezierCurveTo(-.46,.23,-.85,-.76,0,-.78);c.bezierCurveTo(.85,-.76,.46,.23,.87,.58);c.quadraticCurveTo(0,.84,-.87,.58);c.fill();
 c.beginPath();c.moveTo(-.87,.58);c.quadraticCurveTo(0,.74,.87,.58);c.lineWidth=.12;c.strokeStyle='#ffe99a';c.stroke();
 c.fillStyle='#e04446';c.beginPath();c.moveTo(0,-.77);c.bezierCurveTo(-1.13,-1.92,-1.03,-.02,0,-.77);c.bezierCurveTo(1.13,-1.92,1.03,-.02,0,-.77);c.fill();
 c.restore()
}
function drawCanopy(c,v){
 const {rot,t,formed}=v;
 bellHits=[];
 if(formed<=0)return;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<tips.length;i++){
  const [x,y,z,offset]=tips[i], [px,py,d]=project(x,y,z,rot);
  if(d<-.02)continue;
  const k=(.5+.5*sin(t*(1.4+offset)+37*offset))**5;
  const strength=(.15+k*.83)*formed;
  halo(c,px,py,S*.072,i%3?'#7899ff':'#ffb45b',(.042+.13*k)*formed);
  flare(c,px,py,S*(.01+.034*k),strength,i%3?'#bcdcff':'#ffcc88',offset*.58)
 }
 const top=formed*(.89+.11*cos(t*3));
 flare(c,C,T,S*(.086+.018*sin(t*2)+.067*v.flash),top,'#ffca78',.055*sin(t*.8),true);
 c.restore();
 for(const [i,[r,a,y,l]] of bells.entries()){
  const [x,py,d]=project(r*cos(a),y,r*sin(a),rot);
  const alpha=ramp(-.01,.057,d)*formed*v.bells;
  if(alpha<.025)continue;
  const size=S*(.021+.0035*d),gap=py+size*1.37;
  const elapsed=pulse?.bell===i?v.clock-pulse.at:5;
  const swing=.15*sin(t*2.6+i*4)+.84*sin(elapsed*21)*Math.exp(-elapsed*2.4);
  ringBell(c,x,gap,size,swing,alpha);
  if(alpha>.38)bellHits.push({x,y:gap,i});
 }
}
function sledPose(t){
 const q=clamp((t-22)/9),depth=sin(q*PI);
 const w=S*(.38+.44*depth),h=w*.455;
 const x=C+(W*.5+S*.3)*(.52*(2*q-1)+.48*(2*q-1)**3);
 const y=T+S*(.58-.116*q+.098*sin(q*TAU+.47));
 return {x,y,w,h,angle:-.12+.105*cos(TAU*q)}
}
function sleigh(c,v){
 const t=v.t,art=$('santa');
 if(t<22||t>31||!art.naturalWidth)return;
 const {x,y,w,h,angle}=sledPose(t);
 c.save();c.globalCompositeOperation='lighter';
 for(const [i,[a,u,b,j]] of dust.entries()){
  const pt=sledPose(t-u*2.4),X=pt.x-pt.w*.32,Y=pt.y+pt.h*.46+S*(.014+u*.096)*sin(a+u*t);
  c.globalAlpha=(1-u)*(.62+.34*cos(11*j+3*t));
  if(i%10===1)flare(c,X,Y,S*.026,1,'#ffe39d',b);
  else{c.fillStyle=b<.3?'#ffb361':'#fff3c6';c.beginPath();c.arc(X,Y,unit*(.45+j*1.15),0,TAU);c.fill()}
 }
 c.restore();c.save();c.translate(x,y);c.rotate(angle);
 halo(c,0,0,w*.66,'#02071b',.91,.61);
 c.drawImage(art,-w*.5,-h*.5,w,h);c.restore()
}
function orangePose(v){
 const q=v.orange;
 const jump=Math.max(0,v.t-52);
 const s=S*.276*q*(1+.18*sin(jump*5.7)*Math.exp(-1.7*Math.abs(jump-1)));
 const x=C+.018*S*sin(v.t*1.75)*q,y=T+S*(.694-.108*q+.012*sin(v.t*2.8));
 return {x,y,s}
}
function renderStage(v){
 const c=front;
 c.clearRect(0,0,W,H);
 drawCanopy(c,v);
 sleigh(c,v);
 if(!v.cover){
  for(const [t,h,r] of [[1.1,.5,.94],[8.5,0,.49],[33.2,.5,1.18],[40.9,.19,.87],[52.4,.58,.6]])
   explosion(c,C,T+S*h,S*r,v.t-t,1);
  for(const [x,t,h] of [[-.44,43.65,.34],[.49,44.55,.54],[-.4,46.05,.8],[.38,46.7,.23]])
   explosion(c,C+S*x,T+S*h,S*.37,v.t-t,.95)
 }
 if(v.charge>.01){c.save();c.globalCompositeOperation='lighter';flare(c,C,T+S*.49,S*.32,v.charge,'#aeeaff',v.clock);c.restore()}
 if(pulse)explosion(c,pulse.x,pulse.y,pulse.r,v.clock-pulse.at,1);
 if(v.orange>.002){
  const {x,y,s}=orangePose(v),art=$('orange');
  c.save();c.translate(x,y);c.rotate(.07*sin(v.t*2.81));
  halo(c,0,0,s*.74,'#0b0a22',.99);halo(c,0,0,s*.7,'#ff972f',.49);
  if(art.naturalWidth)c.drawImage(art,-s/2,-s/2,s,s);
  c.restore()
 }
}
