'use strict';
const ink='#59230e';
function path(c,p,color,stroke,width=1){
 const shape=new Path2D(p);
 if(color){c.fillStyle=color;c.fill(shape)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
}
function oval(c,x,y,w,h,col,theta=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,theta,0,TAU);c.fill()
}
function grad(g,stops){stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function glow(c,x,y,r,col,power=1,scale=1){
 if(power<.003||r<=0)return;
 c.save();c.translate(x,y);c.scale(1,scale);c.globalAlpha*=power;
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,col);g.addColorStop(.21,col+'70');g.addColorStop(.52,col+'1f');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function starPath(n,r,q){
 let p=new Path2D();
 for(let j=0;j<2*n;j++){let a=j*Math.PI/n,r1=j%2?q:r;p.lineTo(sin(a)*r1,-cos(a)*r1)}
 p.closePath();return p
}
function twinkle(c,x,y,r,a,theta=0,col='#fff4c0'){
 c.save();c.translate(x,y);c.rotate(theta);c.scale(.76,1);
 c.globalAlpha*=clamp(a);c.fillStyle=col;c.fill(starPath(4,r,r*.139));c.restore()
}
function polarStar(c,x,y,s,time,power){
 c.save();c.translate(x,y);c.globalAlpha*=clamp(power);
 c.globalCompositeOperation='lighter';glow(c,0,0,s*3.46,'#ffa231',.86);
 const beam=.8+sin(time*2)*.14;
 glow(c,0,0,s*6.1,'#ffbb43',beam*.71,.017);
 c.save();c.rotate(Math.PI*.5);glow(c,0,0,s*3.53,'#ffd458',beam,.033);c.restore();
 for(let j=0;j<20;j++){
  const a=j*TAU/20+time*.08,span=s*(1.15+.52*(sin(j*7+time)+1));
  c.save();c.rotate(a);
  c.fillStyle=grad(c.createLinearGradient(0,0,0,span),['#ffca61aa','#ffb04d00']);
  c.beginPath();c.moveTo(-s*.064,0);c.lineTo(0,span);c.lineTo(s*.064,0);c.fill();c.restore()
 }
 c.globalCompositeOperation='source-over';
 c.scale(1-.065*(1-cos(time*1.64)),1);
 c.lineWidth=s*.03;c.strokeStyle='#fff5b6';c.stroke(starPath(5,s,s*.456));
 const facets=['#fff9b2','#ffac28','#fff7a8','#fbb139','#fff4a3','#d97b12','#ffcc44','#ffffce','#ffb33d','#ffed84'];
 for(let i=0;i<10;i++){
  let a=i*TAU/10,b=(i+1)*TAU/10,k=s*(i%2?.445:1),l=s*(i%2?1:.445);
  c.fillStyle=facets[i];c.beginPath();c.moveTo(0,0);c.lineTo(sin(a)*k,-cos(a)*k);c.lineTo(sin(b)*l,-cos(b)*l);c.closePath();c.fill()
 }
 c.globalCompositeOperation='lighter';glow(c,0,0,s*.95,'#fff6af',.92);twinkle(c,0,0,s*.48,1);
 c.restore()
}
function snowMark(c,r,color){
 c.strokeStyle=color;c.lineWidth=r*.086;c.lineCap='round';
 c.save();c.scale(r,r);
 c.lineWidth=.077;
 for(let i=0;i<6;i++){
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-1);c.moveTo(-.2,-.8);c.lineTo(0,-.62);c.lineTo(.2,-.8);
  c.moveTo(-.15,-.49);c.lineTo(0,-.34);c.lineTo(.15,-.49);c.stroke();c.rotate(TAU/6)
 }
 c.restore()
}
const stamps=[];
for(let k=0;k<11;k++){
 const s=document.createElement('canvas');s.width=s.height=156;let c=s.getContext('2d');c.translate(78,78);
 c.lineCap='round';c.lineJoin='round';
 if(k===2||k===8){
  c.shadowBlur=12;c.shadowColor='#fffecf';snowMark(c,55,'#fffde9')
 }else if(k===4){
  c.rotate(.44);path(c,'M-14 54 V-18 A22 22 0 1 1 30 -18',null,'#fff4d6',23);
  c.setLineDash([12,13]);c.lineCap='butt';path(c,'M-14 54 V-18 A22 22 0 1 1 30 -18',null,'#e41422',22)
 }else if(k===6){
  c.fillStyle='#ffce5d';c.shadowBlur=9;c.shadowColor='#ffae42';c.fill(starPath(5,57,26));c.fillStyle='#fffad1';c.fill(starPath(5,41,17))
 }else{
  let gold=k===3||k===7,blue=k===10;
  c.fillStyle='#ffe1a9';c.fillRect(-9,-58,18,18);
  c.strokeStyle='#fff2b9';c.lineWidth=3;c.beginPath();c.arc(0,-61,6,0,TAU);c.stroke();
  c.shadowColor='#020e1baa';c.shadowBlur=7;c.shadowOffsetY=5;
  const colors=gold?['#fff7bf','#ffc441','#d16409','#ffdc63']:blue?['#c2ffff','#32b4db','#144787','#a1f2ff']:['#ffba9c','#ff2731','#920319','#ff4a33'];
  oval(c,0,0,48,48,grad(c.createRadialGradient(-18,-24,0,-5,-9,58),colors));
  c.shadowBlur=c.shadowOffsetY=0;
  path(c,'M-33 -12 Q-31 -39 0 -39 Q-16 -31 -16 -18 Z','#fffbedab');oval(c,19,24,8,3,'#fff8dcaa',-.65);
  if(k===5||k===7){c.translate(8,1);snowMark(c,25,'#fff9df')}
  if(k===0){path(c,'M-44 2Q1 37 44 2M-40 14Q0 44 40 14',null,'#ffdb78',4)}
 }
 stamps.push(s)
}
function ornaments(c,time,strength){
 if(strength<.01)return;
 const spin=angle;
 c.save();
 for(const b of baubles){
  const a=spin+b.theta,z=b.r*sin(a),x=b.r*cos(a),r=b.size*L*strength;
  const depth=ramp(-.09,.17,z);
  if(depth<.05)continue;
  const dx=C+x*R*(1+.125*z),dy=T+L*b.h+R*z*.078;
  c.globalAlpha=strength*depth;
  c.drawImage(stamps[b.kind],dx-r*1.5,dy-r*1.5,3*r,3*r);
 }
 c.restore()
}
function present(c,x,y,s,rot,k){
 c.save();c.translate(x,y);c.scale(s/100,s/100);c.rotate(rot);
 const colors=[['#ce1531','#fa4436','#720425'],['#01514c','#178671','#00363a'],['#ed972c','#ffec9f','#ab4716']][k];
 oval(c,1,1,57,10,'#02061499');
 c.fillStyle=grad(c.createLinearGradient(-38,-24,44,-34),colors);c.fillRect(-45,-63,90,64);
 c.fillStyle='#320a2459';c.fillRect(19,-63,26,64);
 c.fillStyle='#ffdf8666';
 for(let j=0;j<4;j++)for(let i=0;i<7;i++)oval(c,i*13-39+j%2*3,-46+j*12,1.17,1.17,'#fff5a966');
 path(c,'M-50 -73L-31 -81H37L50 -73Z',colors[1]);

 c.shadowColor='#29061788';c.shadowBlur=3;c.fillStyle=colors[1];c.fillRect(-50,-73,100,18);c.shadowBlur=0;
 c.fillStyle='#30082541';c.fillRect(18,-73,32,18);
 c.fillStyle='#fffaad8c';c.fillRect(-50,-73,100,2.7);
 c.fillStyle='#250e243e';c.fillRect(-45,-54,90,5);
 const g=grad(c.createLinearGradient(-9,0,8,0),k===2?['#d02319','#f6564a','#a80810']:['#e69b2f','#fff3ad','#e08b29']);
 c.fillStyle=g;c.fillRect(-10,-73,20,74);
 path(c,'M0 -73Q-41 -120 -37 -89Q-36 -73 0 -73Q31 -113 34 -91Q37 -77 0 -73',null,g,7);
 path(c,'M-9 -72Q-19 -61 -27 -49L-19 -50L-18 -44L-1 -70L17 -49L18 -57L25 -55L6 -74Z',g);
 oval(c,0,-75,8,6,g);c.restore()
}
function stage(c,time,amount){
 if(amount<.01)return;
 c.save();c.globalAlpha=amount;
 c.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){
  const r=R*(1.06+.14*i);
  c.strokeStyle=['#fff6bacc','#ffc66877','#3cc5ef69','#e6bf8f38'][i];
  c.lineWidth=unit*(i===0?1.45:.84);
  c.beginPath();c.ellipse(C,B+L*.031,r,r*.104,0,0,TAU);c.stroke()
 }
 glow(c,C,B+L*.031,R*1.72,'#2bdeff',.76,.13);glow(c,C,B+L*.031,R*1.45,'#ffc354',.96,.073);
 for(let i=0;i<12;i++){
  const a=time*.39+TAU*i/12;twinkle(c,C+R*1.19*cos(a),B+L*.031+R*.124*sin(a),unit*(5+3*sin(time*2+i)),.9);
 }
 c.restore()
}
function presents(c,amount){
 if(amount<.02)return;c.save();c.globalAlpha=amount;
 for(const [x,y,r,a,k] of [[-.67,.019,.105,-.1,1],[-.36,.026,.095,.13,2],[.62,.014,.11,.085,0],[.92,.04,.08,.1,2],[-.88,.046,.073,-.12,2],[-.57,.062,.083,-.18,0],[.49,.062,.088,-.06,1],[.26,.064,.068,.05,0],[-.21,.06,.064,.04,0]]){
  present(c,C+R*x,B+L*y,L*r,a,k)
 }
 c.restore()
}
function mandarin(c,x,y,r,time,happy){
 c.save();c.translate(x,y);c.rotate(.09*sin(time*2.4));c.scale(r/100,r/100);
 c.lineJoin=c.lineCap='round';
 const peel=grad(c.createRadialGradient(-33,-50,3,-6,-6,119),['#fff794','#ffbe23','#ff8610','#f45205','#ffad28']);
 glow(c,0,0,197,'#ffa334',.72);
 path(c,'M-46 76Q-48 111 -23 104Q-10 100 -21 70M32 71Q28 113 54 98Q65 88 51 70','#ff9222',ink,3);
 path(c,'M0 -81 C-70 -99 -111 -49 -99 22C-89 89 -38 93 0 90C61 96 107 63 99 -4Q92 -96 0 -81Z',peel,'#ffee9c',3.4);
 for(let j=1;j<70;j++){
  const x=90*cos(j*3.92)*Math.sqrt(j/70),y=78*sin(j*3.92)*Math.sqrt(j/70);
  if(Math.abs(x)>63||Math.abs(y)>46)oval(c,x,y,1.4,1.32,'#c353032a')
 }
 oval(c,-48,-50,20,8,'#fffde09e',-.41);oval(c,-21,-60,4,3,'#fffdecad');
 path(c,'M5 -67 Q-24 -82 -12 -105',null,'#78530d',8);
 path(c,'M0 -69Q-76 -63 -81 -115Q-2 -136 0 -69Z',grad(c.createLinearGradient(-55,-120,0,-69),['#b3ec44','#3dbb33','#147133']),'#c0e66b',2.3);
 path(c,'M-60 -104Q-23 -88 1 -69',null,'#d8ef68',3.6);
 c.save();c.translate(46,-73);c.rotate(.36);
 path(c,'M-48 4Q-8 -102 41 -53L61 -37Q29 -52 34 -25L45 1Z',grad(c.createLinearGradient(0,-75,0,0),['#ff8c58','#ef1826','#ae0e20']),'#ffb373',2);
 c.fillStyle='#fff7ec';c.beginPath();c.moveTo(-55,-4);c.bezierCurveTo(-65,-22,60,-26,52,-4);c.bezierCurveTo(57,17,-65,20,-55,-4);c.fill();
 oval(c,60,-34,15,15,'#fff9eb');c.restore();
 for(const k of [-1,1]){
  oval(c,55*k,22,16,8,'#ff6259b0');oval(c,54*k-6,20,2,2,'#ffede1');
  if(happy||sin(3.28*time)>.981){path(c,'M'+(k*36-10)+' 5q10 -16 20 0',null,ink,6)}
  else {oval(c,k*36,0,8.5,12,ink);oval(c,k*36-2,-5,3.7,4,'#fff9f3')}
 }
 path(c,'M-12 15 Q0 19 12 15 Q9 33 0 32 Q-9 33 -12 15Z','#8c290e',ink,3);
 oval(c,0,26,6,3,'#ff9297');
 c.save();c.translate(83,42);c.rotate(.2+sin(time*6)*.42);oval(c,6,-9,14,23,'#ffab26');oval(c,9,-24,13,16,'#ee2934');oval(c,17,-31,7,6,'#ff5352');oval(c,7,-12,15,6,'#fff8e5');c.restore();
 oval(c,-76,44,12,19,'#ffb32c',-.7);
 c.restore()
}
function sleigh(c,time,t){
 const f=ramp(18.8,29.5,t);
 if(f<=0||f>=1)return;
 let s=Math.min(W/650,H/755),x=mix(-s*270,W+s*110,f),y=H*(.226-.115*sin(Math.PI*f));
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.22*cos(f*Math.PI));
 c.lineCap=c.lineJoin='round';
 for(let i=0;i<115;i++){let h=i/115;twinkle(c,-38-h*240,h*sin(i*6.7+time)*22-h*h*25,1.8+2*sin(time*6+i)**2,1-h*.97)}
 c.shadowColor='#ffb931';c.shadowBlur=5;
 const gold='#ffe192',bronze='#d58938';
 c.save();c.rotate(.08*sin(time*4));
 path(c,'M-49 -7Q-52 -76 -19 -42L6 -16Z','#965121',gold,2);
 oval(c,0,-26,19,22,'#e01d23');oval(c,1,-48,13,14,'#fff4e0');oval(c,6,-50,10,7,'#f2b285');
 path(c,'M-15 -55Q1 -85 16 -54Z','#ff4246',gold,1);oval(c,-13,-58,5,5,'#fff8e5');
 path(c,'M-58 -22Q-7 3 43 -21L56 -31Q53 19 -13 13Q-47 13 -58 -22Z','#a60d19',gold,3.5);
 path(c,'M-55 20L27 20 Q62 22 66 2 M-24 12L-30 20 M25 10L19 20',null,gold,3);
 c.restore();
 path(c,'M13 -27 Q83 0 123 -28 Q178 -1 226 -30',null,gold,1.6);
 for(let k=0;k<2;k++){
  c.save();c.translate(103+94*k,-18+sin(time*6-k)*5);c.rotate(-.23);
  oval(c,0,0,24,11,bronze);oval(c,20,-12,7,18,bronze,.38);oval(c,30,-28,12,7,bronze,.2);
  path(c,'M21 -29Q5 -40 11 -56M16 -36L3 -41 M12 -44L22 -53 M22 -35L20 -48 M24 -42L32 -52',null,gold,2.6);
  for(const side of [-1,1])for(const j of [-1,1]){
   let f=sin(time*8-k)*j;
   c.save();c.translate(side*14,6);c.rotate(-side*(1+f*.42));
   path(c,'M0 0L0 16L-8 29',null,bronze,4);c.restore()
  }
  path(c,'M-19 -3L-30 -12M16 -11L24 -7',null,gold,4);
  oval(c,42,-25,4,4,'#ff4c25');c.restore()
 }
 c.restore()
}
