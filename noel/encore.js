'use strict';
// A tiny white cat steps out of the music video after the last frame.
const catFace=[
 '   ##        ##   ',
 '  #ww#      #ww#  ',
 '  #wpp######ppw#  ',
 '  #wpwwwwwwwwpw#  ',
 ' #wwwwwwwwwwwwww# ',
 ' #wwwwwwwwwwwwww# ',
 '#wwwwwwwwwwwwwwww#',
 '#www##wwwwww##www#',
 '#www#bwwwwwwb#www#',
 '#wppwwwppppwwwppw#',
 ' #wwwwwbwwbwwwww# ',
 ' #swwwwwwwwwwwws# ',
 '  ##ssssssssss##  ',
 '   #rrroorrrrr#   ',
 '    ###gg#####    '
];
const felineColors={'#':'#381f32',w:'#fff7df',p:'#ffa194',r:'#dc3140',s:'#f6d1ac',g:'#ffcf63',b:'#4f252c',o:'#ffc259'};
function paintCat(c,x,y,u,t,run){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u);c.translate(-9,-9);
 const step=Math.floor(t*9)%2;
 function px(x,y,w,h,col){c.fillStyle=felineColors[col]||col;c.fillRect(x,y,w,h)}
 // Curled tail, hindquarters, stepping feet, scarf and letter, painted back to front.
 for(let pass=0;pass<2;pass++){
  for(let i=0;i<13;i++){
   const x=10+Math.round(i*.94+2*sin(.26*i)),y=14-Math.round(i*.78+1.9*sin(t*4)*i/12);
   px(x+pass,y+pass,5-pass*2,5-pass*2,pass?'w':'#')
  }
 }
 px(2,11,14,10,'#');px(3,12,12,8,'s');px(4,12,9,7,'w');
 for(let j=0;j<2;j++){
  const lift=run&&step===j?1:0;
  px(3+7*j,18-lift,5,4,'#');px(4+7*j,19-lift,3,2,'w')
 }
 const tilt=run?step-1:Math.round(.55*sin(t*3));
 c.translate(0,tilt-2);
 const blink=t%3.1<.15;
 catFace.forEach((line,y)=>[...line].forEach((ch,x)=>{
  if(ch!==' ')px(x,y,1,1,blink&&y===7&&(x===4||x===5||x===12||x===13)?'w':ch)
 }));
 c.translate(0,2-tilt);
 px(2,13,14,8,'#');px(3,14,12,6,'#ffdf94');
 for(let j=0;j<5;j++){const d=Math.floor(j*.65);px(3+j,14+d,1,1,'#bb6f45');px(14-j,14+d,1,1,'#bb6f45')}
 px(8,16,2,3,'r');px(7,17,4,1,'r');px(8,16,1,1,'#fff2b3');
 px(1,15,3,3,'w');px(14,15,3,3,'w');c.restore()
}
function deliverStar(){
 encoreTime=performance.now();meteorAt=clock;
 $('kitten').hidden=false;chime(8);finalWords()
}
function finalWords(){
 const arrived=encoreTime>=0;
 $('finalLine').textContent=arrived?(stamped?'小橙子，圣诞快乐。':'小白猫送来了一张纪念票。'):'还有一份礼物，得开声音听。';
 $('listen').innerHTML=arrived?(stamped?'查看纪念票':'收下纪念票'):'<span>♪</span> 轻敲红铃';
 $('listen').classList.toggle('arrived',arrived)
}
function drawEncore(c,v){
 const t=Math.max(0,(performance.now()-encoreTime)*.001);
 const Y=T+S*.973,q=ramp(.46,2.48,t),x=mix(C+Math.min(W*.62,S*.82),C+S*.165,q);
 const y=Y-S*(.013*Math.abs(sin(t*13))*(1-q)+.09*sin(PI*ramp(1.72,2.62,t)));
 const u=Math.max(1.6,S/119);
 const btn=$('kitten');
 btn.style.left=(C+S*.165)+'px';btn.style.top=Y+'px';
 btn.style.width=btn.style.height=Math.max(52,u*25)+'px';
 c.save();c.globalCompositeOperation='lighter';
 if(t<2.6){
  const progress=ramp(0,1.84,t);
  for(let i=25;i>=0;i--){
   const k=clamp(progress-.006*i);
   const xx=C+S*(.17*k-.23*sin(PI*k)),yy=T+S*k*.855;
   halo(c,xx,yy,u*(i?.9:7),'#ffdb8a',(1-i/26)*(1-ramp(1.84,2.5,t)));
   if(!i)flare(c,xx,yy,11*u,1-ramp(1.87,2.52,t),'#ffd490',2*t)
  }
 }
 if(t>1.93)explosion(c,C+S*.165,Y-9*u,S*.39,t-1.93,.85);
 halo(c,x,Y+13*u,u*27,'#78baff',.84,.135);
 c.restore();
 halo(c,x,y,u*22,'#09102c',.78);
 paintCat(c,x,y,u,t,q<1);
 if(q>.85&&!stamped)flare(c,x+12*u,y-10*u,6*u,.72+.27*sin(t*5),'#ffdc81',.12*t)
}
function stampPaw(c,x,y,scale,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 c.strokeStyle=c.fillStyle='#b74239';c.lineWidth=3.7;
 for(const r of [83,74]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 for(const [x,y,a] of [[-42,-10,-.49],[-16,-33,-.21],[16,-33,.2],[42,-10,.49]]){
  c.beginPath();c.ellipse(x,y,11,17,a,0,TAU);c.fill()
 }
 c.beginPath();c.moveTo(0,36);c.bezierCurveTo(-65,53,-27,-11,0,-7);c.bezierCurveTo(27,-11,65,53,0,36);c.fill();
 c.textAlign='center';c.font='bold 14px Georgia';c.fillText('12  •  25',0,60);c.restore()
}
function admission(ink){
 const cv=document.createElement('canvas');cv.width=1200;cv.height=1800;
 const c=cv.getContext('2d');c.scale(1.2,1.2);
 const bg=c.createLinearGradient(0,0,700,1400);
 ['#101631','#1a2448','#231936','#080f29'].forEach((col,i)=>bg.addColorStop(i/3,col));
 c.fillStyle=bg;c.fillRect(0,0,1000,1500);
 for(const [u,z,w,b] of sky){
  c.globalAlpha=.19+.57*b;disk(c,u*1000,z*1500,1+w*1.7,'#fff0bd')
 }
 c.globalAlpha=1;
 const gilt='#f7d28f';
 c.strokeStyle=gilt;c.lineWidth=2;c.strokeRect(30,30,940,1440);c.strokeRect(41,41,918,1418);
 function label(str,x,y,font,col=gilt,max=850){
  c.fillStyle=col;c.textAlign='center';c.font=font;c.fillText(str,x,y,max)
 }
 function rule(x,y,w,col=gilt){line(c,x,y,x+w,y,col,2,1)}
 label('S Y    ·    C H R I S T M A S    L I V E',500,107,'29px Georgia');
 rule(95,98,105);rule(800,98,105);
 label('Christmas Star',500,287,'159px script','#fff0bf',795);
 label('圣 诞 星    ·    小 橙 子 专 场',500,368,'49px brush','#ffdfa0');
 for(const [x,y,r] of [[94,197,39],[881,304,33],[914,160,18],[131,329,19]])flare(c,x,y,r,.98,'#ffce78');
 const night=$('snowyNight');
 if(night.naturalWidth)c.drawImage(night,77,421,846,476);
 c.strokeStyle=gilt;c.lineWidth=3;c.strokeRect(76,420,848,478);
 label('谢谢你听到最后，小橙子。',500,996,'54px brush','#fff1cb');
 label('这一场，第一排只放了一把椅子。',500,1074,'43px brush');
 const paper=c.createLinearGradient(0,1150,0,1430);
 paper.addColorStop(0,'#f5deb6');paper.addColorStop(.5,'#fff2cf');paper.addColorStop(1,'#f1cf97');
 c.fillStyle=paper;c.fillRect(63,1141,874,294);
 c.setLineDash([9,10]);rule(76,1165,848,'#ab8254');c.setLineDash([]);
 const brown='#5b3030';label('12.25',209,1300,'74px Georgia',brown);
 label('圣诞夜',209,1373,'38px brush',brown);
 line(c,351,1217,351,1385,'#ba8b55',2,1);
 label('01 排   01 座',530,1295,'51px brush',brown);
 label('Sy',530,1384,'82px script',brown);
 if(ink)stampPaw(c,795,1297,1.15,-.24);
 else{
  c.beginPath();c.setLineDash([6,6]);c.lineWidth=2;c.arc(795,1297,94,0,TAU);c.strokeStyle='#aa7759';c.stroke();c.setLineDash([]);
  label('盖章处',795,1306,'36px brush','#985e49')
 }
 return cv.toDataURL('image/jpeg',.96)
}
function displayTicket(){
 activeBell=-2;
 frameGift('小白猫的回礼','<button id="pass" aria-label="盖上猫爪印" data-choice="stamp"><img alt="小橙子的圣诞星纪念票"></button>'+
  '<div class="minor" id="stampHint"></div><div class="inline">'+button('g0','再听一遍')+button('stamp','盖上猫爪印',true)+'</div>');
 panel.querySelector('small').textContent='ONE NIGHT ONLY';
 $('pass').querySelector('img').src=admission(stamped);
 if(stamped)finishPass();else $('stampHint').textContent='轻点票根，让小白猫盖个章'
}
function finishPass(){
 const photo=$('pass').querySelector('img');
 photo.className='souvenir ready';$('pass').replaceWith(photo);
 $('stampHint').textContent='长按保存这张纪念票';
 const btn=panel.querySelector('[data-choice=stamp]');btn.dataset.choice='exit';btn.textContent='回到树下'
}
function stampTicket(){
 if(stamped||!$('pass'))return;
 stamped=true;chime(2);$('pass').querySelector('img').src=admission(true);
 finishPass();finalWords()
}
$('kitten').onclick=displayTicket;
$('listen').onclick=()=>{if(encoreTime>=0)displayTicket();else openBell(0)};
