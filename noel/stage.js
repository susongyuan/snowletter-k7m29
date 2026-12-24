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
 nova(c,v);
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
function ringBell(c,x,y,r,angle,alpha,i){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.globalAlpha=alpha;
 c.strokeStyle='#ffdf9a';c.lineWidth=.068;
 c.beginPath();c.moveTo(0,-1.64);c.lineTo(0,-.82);c.stroke();
 halo(c,0,0,1.95,'#ffb844',.32);
 c.fillStyle='#ef9e37';c.beginPath();c.arc(0,.78,.196,0,TAU);c.fill();
 const g=c.createLinearGradient(-.78,0,.78,0);
 [[0,'#8a4217'],[.21,'#ffc041'],[.38,'#fffee1'],[.65,'#e89b28'],[.81,'#924517'],[1,'#fff1a0']].forEach(([a,col])=>g.addColorStop(a,col));
 c.fillStyle=g;c.beginPath();c.moveTo(-.87,.58);c.bezierCurveTo(-.46,.23,-.85,-.76,0,-.78);c.bezierCurveTo(.85,-.76,.46,.23,.87,.58);c.quadraticCurveTo(0,.84,-.87,.58);c.fill();
 c.beginPath();c.moveTo(-.87,.58);c.quadraticCurveTo(0,.74,.87,.58);c.lineWidth=.12;c.strokeStyle='#ffe99a';c.stroke();
 c.fillStyle=['#fb765d','#63c8ff','#9c92ff','#8be5e5','#ff96b0','#ffc355'][i];c.beginPath();c.moveTo(0,-.77);c.bezierCurveTo(-1.13,-1.92,-1.03,-.02,0,-.77);c.bezierCurveTo(1.13,-1.92,1.03,-.02,0,-.77);c.fill();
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
 // Keep six ornaments on the near face, away from the opening gift.
 for(const [i,[dx,dy]] of bells.entries()){
  const alpha=formed*v.bells;
  if(alpha<.025)continue;
  const x=C+S*(dx+.012*sin(rot+i)),gap=T+S*(dy+.006*sin(t*1.8+i));
  const call=i===0&&status==='done'&&encoreTime<0?.5+.5*cos(t*3):0;
  const size=S*(.0275+.008*call),elapsed=pulse?.bell===i?v.clock-pulse.at:5;
  const swing=.11*sin(t*2.6+i*4)+.84*sin(elapsed*21)*Math.exp(-elapsed*2.4);
  halo(c,x,gap,size*2.23,'#080623',alpha*.95);
  if(call>0){
   c.save();c.globalCompositeOperation='lighter';halo(c,x,gap,S*.14,'#ff9d3f',.6*call*alpha);
   for(let j=0;j<5;j++){const a=TAU*j/5+t*1.8;flare(c,x+size*2*cos(a),gap+size*1.6*sin(a),.52*size,call*alpha,'#ffcb70')}
   c.restore()
  }
  ringBell(c,x,gap,size,swing+.33*call*sin(t*6.1),alpha,i);
  flare(c,x+size*.62,gap-size*.69,size*.88,alpha*(.54+.45*sin(t*3+i)),'#ffe8a5');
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
// Foreground trails share the same vanishing point as the particle camera.
const meteors=Array.from({length:188},(_,i)=>[rnd(),rnd(),rnd(),rnd(),rnd(),i%10===0]);
function meteorRain(c,age){
 if(age<0||age>6)return;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 const a=ramp(0,.3,age)-ramp(4.25,5.9,age);
 halo(c,W*.76,H*.08,S*1.13,'#6a82ff',a*.31);
 for(const [u,z,k,b,l,hero] of meteors){
  const f=(age-3.97*b)/(1.07+z*.9);
  if(f<=0||f>=1)continue;
  const p=f*(.6+.4*f),fade=ramp(0,.18,f)-ramp(.71,1,f);
  const angle=.86+.19*(u-.5),span=H*(.49+.32*k);
  const x=(u*1.15-.047)*W+(.48-p)*span*cos(angle);
  const y=(l*1.19-.13)*H+(p-.43)*span*sin(angle);
  const len=S*(hero?.62:.16+.27*z*z)*ramp(0,.34,f);
  if(x>W||x< -len||y<0||y>H+len)continue;
  const X=x+len*cos(angle),Y=y-len*sin(angle);
  const color=hero?'#ffd68e':k>.76?'#d0a2ff':k>.47?'#75c7ff':'#98baff';
  const grad=c.createLinearGradient(x,y,X,Y);
  grad.addColorStop(0,'#fffef5');grad.addColorStop(.08,color);grad.addColorStop(.44,color+'66');grad.addColorStop(1,color+'00');
  const w=(hero?2.1:.45+.82*z)*unit,bright=fade*(hero?1:.58+.41*l);
  line(c,x,y,X,Y,grad,w*5,bright*.18);line(c,x,y,X,Y,grad,w,bright);
  c.globalAlpha=1;halo(c,x,y,w*8,color,bright*.75);
  if(hero||k>.87){
   flare(c,x,y,S*(hero?.038:.018),bright,color,-.09);
   for(let j=1;j<11;j++){
    const h=j/13,r=(1-h)*w*.9;
    c.fillStyle=color;c.globalAlpha=bright*(1-h);
    c.beginPath();c.arc(mix(x,X,h)+sin(j*7+k*80)*4*unit,mix(y,Y,h)+cos(j+z*31)*5*unit,r,0,TAU);c.fill()
   }
  }
 }
 c.restore()
}
function nova(c,v){
 if(v.kick<.002&&v.split<.3)return;
 const x=C,y=T+S*.51,a=ramp(.48,.98,v.split),hit=v.kick;
 c.save();c.globalCompositeOperation='lighter';c.translate(x,y);
 // Haze follows the three moving spiral arms in the vertex shader.
 if(a>.005){
  c.save();c.rotate(v.roll-.48);c.scale(1,.55);
  const m=S*(v.split>.55?.85+.14*sin(v.t):1)*v.zoom;
  for(let i=0;i<3;i++){
   for(let j=0;j<29;j++){
    const r=.052+.026*j,angle=i*TAU/3+r*6.93+v.t*.44;
    const f=ramp(0,.13,r)*(1-ramp(.52,.88,r))*a;
    halo(c,cos(angle)*r*m,sin(angle)*r*m,(.056+.22*r)*m,j<7?'#ffa347':i===1?'#a783fa':'#2f8aff',f*.26);
   }
  }
  c.restore();
  halo(c,0,0,S*.41,'#5279ff',.28*a);
  halo(c,0,0,S*.18,'#ffb875',.48*a);
 }
 if(hit>.001){
  halo(c,0,0,S*.72,'#5197ff',.49*hit);halo(c,0,0,S*.45,'#ffaf51',hit*.61);
  halo(c,0,0,S*1.08,'#ffddad',hit*.93,.011);
  halo(c,0,0,S*.92,'#83b4ff',hit*.46,.055);
  flare(c,0,0,S*(.08+.22*hit),hit,'#fff4cd',.07*v.t,true);
  const reach=Math.hypot(W,H)*.63;
  for(let j=0;j<dust.length;j++){
   const [a,b,k,z]=dust[j],d=(k+v.t*(.3+z*.67))%1;
   const r=reach*(.04+d*d*1.24),l=r*(.09+.44*b)*hit;
   const dx=cos(a),dy=sin(a),f=hit*(.32+.64*k)*sin(d*PI);
   const g=c.createLinearGradient((r-l)*dx,(r-l)*dy,r*dx,r*dy);
   const col=b>.76?'#ffc373':b>.44?'#87afff':'#bfefff';
   g.addColorStop(0,col+'00');g.addColorStop(.86,col+'a2');g.addColorStop(1,'#fffdfa');
   line(c,(r-l)*dx,(r-l)*dy,r*dx,r*dy,g,(.45+z*z*1.9)*unit,f);
   if(z>.89)halo(c,r*dx,r*dy,S*.02,col,1)
  }
 }
 c.restore()
}
function echo(c,v){
 const t=v.t;
 if(v.cover)return;
 const dt=Math.min(...[t-33.92,t-38.21,clock-release-.12].filter(n=>n>=0));
 if(dt>1.33)return;
 const u=dt/1.33,r=S*(.08+1.34*(1-(1-u)**2)),k=(1-ramp(.08,.92,u))*ramp(0,.09,u);
 c.save();c.translate(C,T+S*.51);c.rotate(-.33+v.roll);c.scale(1,.56+u*.46);c.globalCompositeOperation='lighter';
 const g=c.createRadialGradient(0,0,0,0,0,r);
 for(const [stop,col] of [[0,'#c6e5ff00'],[.72,'#8dafff00'],[.9,'#68a2ff28'],[.963,'#96dfff66'],[.978,'#ffeccda0'],[.988,'#ffc98838'],[1,'#ffa46600']])g.addColorStop(stop,col);
 c.fillStyle=g;c.globalAlpha=k*.75;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function orangePose(v){
 const t=v.t,q=v.orange,enter=ramp(51.86,52.99,t),age=t-openedAt;
 const jump=sin(PI*enter),lift=ramp(-.48,0,age)-ramp(0,.54,age);
 const hop=sin(PI*ramp(.01,.82,age));
 const s=S*.282*q*(1+.11*jump);
 const x=C+S*(.133*enter-.045*lift),y=T+S*(.556+.071*enter-.135*jump-.078*hop+.009*sin(t*3.2));
 const appear=ramp(51.68,52.74,t),w=S*.235*appear;
 const bx=C-.104*S,by=T+S*(.703-.31*(1-appear)+.048*sin(PI*appear)+.008*sin(t*2.9));
 return {x,y,s,w,bx,by,lift,age,jump}
}
function unwrap(c,v){
 const {x,y,s,bx,by,w,lift,age,jump}=orangePose(v);
 const art=$('orange'),box=$('parcel');
 const opening=ramp(0,1.06,age),note=ramp(.34,1.18,age);
 c.save();c.translate(x,y);c.rotate(.064*sin(v.t*2.81)-.35*lift+.15*jump);
 halo(c,0,0,s*.74,'#0b0a22',.99);halo(c,0,0,s*.65,'#ff972f',.38);
 if(art.naturalWidth)c.drawImage(art,-s/2,-s/2,s,s);
 c.restore();
 if(w<1||!box.naturalWidth)return;
 c.save();c.translate(bx,by);
 const src=box.naturalWidth;
 halo(c,0,0,.98*w,'#050821',.92,.7);
 halo(c,0,-w*.15,w*.84,'#ffb236',.24+.43*note);
 // Open box. The letter is composited between its rear and front lips.
 c.drawImage(box,0,src*.55,src,src*.39,-.5*w,-.21*w,w,w*.39);
 if(age>0){
  c.save();c.globalCompositeOperation='lighter';
  const burst=ramp(0,.19,age)*(1-ramp(.34,1.7,age));
  halo(c,0,-w*.108,w*1.18,'#ffbf4b',burst,.73);
  flare(c,0,-w*.108,w*.62,burst,'#ffee9e',age*.46);
  for(let i=0;i<65;i++){
   const [a,b,u,k]=dust[i];
   const f=((age*.57+b)%1)*ramp(0,.77,age),h=w*f*(.56+1.37*u);
   const xx=(k-.5)*w*(.59+.83*f)+sin(a+f*3)*w*.09,yy=-w*.11-h;
   const alpha=sin(f*PI)*(.65+.35*sin(a+v.t*5));
   if(i%7===0)flare(c,xx,yy,w*.108,alpha,'#ffdb93',v.t*.3);
   else{c.fillStyle=u>.29?'#ffda85':'#fffbe3';c.globalAlpha=alpha;c.beginPath();c.arc(xx,yy,w*(.005+.013*k),0,TAU);c.fill();c.globalAlpha=1}
  }
  c.restore()
 }
 if(note>0){
  const Y=w*(-.04-.425*note+.027*sin(v.clock*3));
  c.save();c.beginPath();c.rect(-w,-w*1.2,w*2,w*1.096);c.clip();
  c.translate(0,Y);c.rotate(-.116+.048*sin(v.clock*2.7));
  c.fillStyle='#fff1cc';c.fillRect(-.36*w,0,.72*w,.58*w);
  c.strokeStyle='#c68b41';c.lineWidth=w*.011;c.strokeRect(-.33*w,.032*w,.66*w,.49*w);
  c.fillStyle='#922118';c.font=(w*.186)+'px brush,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('圣诞签',0,.198*w,.61*w);
  c.restore()
 }
 c.drawImage(box,0,src*.659,src,src*.281,-.5*w,-.101*w,w,w*.281);
 if(opening<1){
  c.save();c.translate(-w*.76*opening,-w*(.09+.61*opening+.48*sin(opening*PI)+.019*lift));
  c.rotate(-.95*opening-.056*lift);c.globalAlpha=1-ramp(.34,1,opening);
  c.drawImage(box,0,0,src,src*.47,-.526*w,-.415*w,1.052*w,.47*1.052*w);
  c.restore()
 }
 c.restore()
}
function renderStage(v){
 const c=front;
 c.clearRect(0,0,W,H);
 echo(c,v);meteorRain(c,v.clock-meteorAt);
 drawCanopy(c,v);
 sleigh(c,v);
 if(!v.cover){
  for(const [t,h,r] of [[1.1,.5,.94],[8.5,0,.49],[33.2,.5,1.18],[40.9,.19,.87],[51.49,.56,.6]])
   explosion(c,C,T+S*h,S*r,v.t-t,1);
  for(const [x,t,h] of [[-.44,43.65,.34],[.49,44.55,.54],[-.4,46.05,.8],[.38,46.7,.23]])
   explosion(c,C+S*x,T+S*h,S*.37,v.t-t,.95)
 }
 if(v.charge>.01){c.save();c.globalCompositeOperation='lighter';flare(c,C,T+S*.49,S*.32,v.charge,'#aeeaff',v.clock);c.restore()}
 if(pulse)explosion(c,pulse.x,pulse.y,pulse.r,v.clock-pulse.at,1);
 if(v.orange>.002)unwrap(c,v)
}
