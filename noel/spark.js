'use strict';
const $=s=>document.getElementById(s), sin=Math.sin,cos=Math.cos,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function ramp(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function randomSequence(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const rnd=randomSequence(1225);
const warm=[1,.61,.19],honey=[1,.82,.44],ice=[.56,.92,1],mint=[.13,1,.77],white=[1,1,.91],pink=[1,.25,.32],ruby=[1,.038,.055];
let W,H,C,T,B,R,L,S,D,unit,angle=0,turn=0;
const horizon=$('horizon').getContext('2d'),front=$('closeup').getContext('2d');
function setupSprites(surface){
 const gl=surface.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,powerPreference:'high-performance'});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec3 p; attribute vec4 hue; uniform vec3 scale; varying lowp vec4 glow; void main(){gl_Position=vec4(p.x*scale.x-1.,1.-p.y*scale.y,0.,1.); gl_PointSize=max(1.0,p.z*scale.z); glow=hue;}');
 shader(gl.FRAGMENT_SHADER,'precision mediump float; varying lowp vec4 glow; void main(){vec2 v=gl_PointCoord*2.-1.;float d=dot(v,v); if(d>1.) discard; float f=glow.a<0.?pow(max(0.,1.-sqrt(d)),3.):.88*(1.-smoothstep(.05,.38,d))+.28*(1.-d);vec3 col=glow.rgb*f*abs(glow.a);gl_FragColor=vec4(col,min(1.,max(max(col.x,col.y),col.z)*.54));}');
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,pool.byteLength,gl.DYNAMIC_DRAW);
 for(const [k,n,off] of [['p',3,0],['hue',4,12]]){
  const l=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,28,off)
 }
 const scale=gl.getUniformLocation(program,'scale');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
 return ()=>{gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(scale,2/W,2/H,D);
 gl.bufferSubData(gl.ARRAY_BUFFER,0,pool.subarray(0,used));gl.drawArrays(gl.POINTS,0,used/7)}
}
const pool=new Float32Array(93000*7);
let used=0,gpu,low,quality=1;
try{gpu=setupSprites($('lights'))}catch{}
function canvasFallback(){
 const c=$('lights').getContext('2d'), stamps=new Map();
 return ()=>{
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
  for(let i=0;i<used;i+=7){
   let size=pool[i+2],a=pool[i+6],col=(pool[i+3]*255<<16)|(pool[i+4]*255<<8)|(pool[i+5]*255|0),key=col+(a<0?1<<24:0);
   if(!stamps.has(key)){
    const s=document.createElement('canvas');s.width=s.height=32;
    let g=s.getContext('2d'),v=g.createRadialGradient(16,16,0,16,16,16),hex='#'+col.toString(16).padStart(6,'0');
    v.addColorStop(0,hex);v.addColorStop(.42,hex+(a<0?'35':'ce'));v.addColorStop(1,hex+'00');g.fillStyle=v;g.fillRect(0,0,32,32);stamps.set(key,s)
   }
   c.globalAlpha=Math.min(1,Math.abs(a));c.drawImage(stamps.get(key),pool[i]-size*.5,pool[i+1]-size*.5,size,size)
  }
 }
}
function useCanvas(){
 const old=$('lights'),replacement=old.cloneNode();old.replaceWith(replacement);gpu=canvasFallback();quality=.43;low=true
}
function dot(x,y,size,col,alpha){
 if(used>=pool.length||Math.abs(alpha)<.015||x<-size||y<-size||x>W+size||y>H+size)return;
 pool[used++]=x;pool[used++]=y;pool[used++]=size;
 pool[used++]=col[0];pool[used++]=col[1];pool[used++]=col[2];pool[used++]=alpha
}
if(!gpu)useCanvas();
else $('lights').addEventListener('webglcontextlost',()=>{useCanvas();fit()},{once:true});
const cloud=[],baubles=[],sparkLoc=[];
function seedTree(x,h,z,c,d,s,k){
 const phi=rnd()*TAU,w=rnd(),a=rnd(),b=rnd();
 const arm=Math.floor(rnd()*6)*TAU/6,side=rnd()<.5?1:-1;
 let len=rnd(),fx=len,fy=0;
 const style=rnd();
 if(style<.52){const split=[.24,.5,.71][Math.floor(rnd()*3)];fx=split+len*(split===.24?.14:split===.5?.22:.157);fy=side*(fx-split)*1.18}
 else if(style<.72){fx=.34*(1-len*.5);fy=side*.294*len}
 else if(style<.84){fx=.86+len*.134;fy=side*(1-Math.abs(2*len-1))*.054}
 const spread=rnd()<.93?.023:.19;
 fx+=spread*(rnd()-.5);fy+=spread*(rnd()-.5);
 const t=rnd()*TAU,inside=1-(rnd()<.72?Math.pow(rnd(),4)*.19:rnd()*.98);
 cloud.push({x,h,z,c,d,s,k,phi,w,a,b,
  sx:cos(arm)*fx-sin(arm)*fy,sy:sin(arm)*fx+cos(arm)*fy,
  hx:Math.pow(sin(t),3)*inside,hy:(1-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)))/16*inside,
  shell:0|rnd()*3})
}
// Each bough is made of branchlets radiating from a drooping spine.
const pine=[[.021,.35,.245],[.034,.49,.37],[.08,.64,.47],[.08,.78,.59],[.21,.94,.76],[.6,1,.94]];
for(let tier=0;tier<18;tier++){
 const f=tier/17,branches=9+Math.floor(f*19),h=.072+f*.902;
 for(let j=0;j<branches;j++){
  const phi=TAU*(j/branches+tier*.383)+rnd()*.14;
  const span=(.058+.94*Math.pow(f,1.03))*(.91+.12*rnd()),drop=.048+f*.064,offset=(rnd()-.5)*.045;
  for(let b=0;b<20;b++){
   const t=b/20,rad=span*(.12+.88*t),a=phi+.055*sin(6*t+phi);
   const height=h-drop*(1-t*t)+offset-.013*t**10;
   for(let n=0;n<6;n++){
    let side=(n%2?1:-1)*(1-t*.85)*(.032+.082*f)*rnd();
    const r=rad+rnd()*.11*span;
    const y=height+.015*(rnd()-.5)-Math.abs(side)*.38;
    let shade=Math.floor(clamp(t*2.3+rnd()*3.6,0,5));
    seedTree(r*cos(a)-side*sin(a),y,r*sin(a)+side*cos(a),pine[shade],(1.23+rnd()*2.23),.14+rnd()*.39,0)
   }
  }
 }
}
// Strands of flying gold, including a bright core and a much looser tail.
for(let i=0;i<6200;i++){
 const f=rnd(),t=TAU*(3.7*f-.23),u=rnd(),width=u<.49?.004:u<.81?.026:.092;
 const r=(.041+1.056*Math.pow(f,.9))+(rnd()-.5)*width*1.16;
 const h=.016+f*.96+width*(rnd()-.5)+.008*sin(t*2.5);
 seedTree(r*cos(t),h,r*sin(t),rnd()<.61?warm:honey,1.2+rnd()*2.7,.52+rnd()*.66,1)
}
for(let i=0;i<1450;i++){
 let f=Math.sqrt(rnd()),r=(.057+f*.935)*(.55+.41*rnd()),t=rnd()*TAU;
 const choice=rnd(),color=choice<.36?warm:choice<.65?honey:choice<.78?ruby:choice<.91?ice:white;
 seedTree(r*cos(t),.038+.916*f,r*sin(t),color,2.5+3.9*rnd(),.54+rnd()*.8,2)
}
for(let i=0;i<2000;i++){
 const t=rnd()*TAU,r=Math.sqrt(rnd())*1.5;
 seedTree(cos(t)*r,1.026+rnd()*.011,sin(t)*r*.55,rnd()<.65?honey:mint,.7+rnd()*2.6,.15+.58*rnd(),3)
}
for(let i=cloud.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[cloud[i],cloud[j]]=[cloud[j],cloud[i]]}
for(let l=0;l<9;l++){
 const step=4+l*2;
 for(let j=0;j<step;j++){
  const h=.132+l*.098+(rnd()-.5)*.052;
  baubles.push({h,theta:TAU*(j/step+l*.172)+(rnd()-.5)*.14,r:(.021+h)*(.843+.094*rnd()),size:(.013+.014*rnd())*(.72+.4*h),kind:(j*3+l*7)%11})
 }
}
function weights(t){
 const snow=ramp(.5,4.4,t)-ramp(7.6,10.4,t),vortex=ramp(7.6,10.4,t)-ramp(10.4,15.7,t);
 const orbit=ramp(28.6,33.7,t)-ramp(38.4,42,t),heart=ramp(38.4,42,t)-ramp(46.4,51.7,t);
 return {snow,vortex,orbit,heart,tree:clamp(1-snow-vortex-orbit-heart),pulse:sin(Math.PI*ramp(.5,4.4,t))+sin(Math.PI*ramp(10.4,15.7,t))+sin(Math.PI*ramp(28.6,33.7,t))+sin(Math.PI*ramp(46.4,51.7,t))}
}
function forest(time,t,pose){
 const {tree,snow,vortex,orbit,heart,pulse}=pose;
 const sa=sin(angle),ca=cos(angle),sf=Math.min(W*.405,H*.316);
 const frot=sin(time*.53)*.19+turn*.26,cf=cos(frot),yf=sin(frot);
 const beat=1+heart*(.044*Math.pow(Math.max(0,sin(time*5.03)),4));
 const center=H*.46,spin=time*1.2,glide=turn*.45;
 const N=Math.floor(cloud.length*quality),light=1/Math.sqrt(quality);
 sparkLoc.length=0;
 for(let i=0;i<N;i++){
  const p=cloud[i],z=p.z*ca+p.x*sa,rad=p.x*ca-p.z*sa;
  const dep=1+.125*z;
  let x=rad*R*dep,y=T+L*p.h+R*z*(p.k===3?.13:.078);
  const tw=sin(time*(1.4+p.w*2.7)+p.phi*10);
  let size=p.d*unit*dep*(.95+tw*.11),col=p.c;
  let a=p.s*(p.k===3?.8:p.k===1?.255+.745*ramp(-.45,.12,z):.65+.36*z)*(1+tw*(p.k===0?.31:.43));
  if(p.k===1&&z<-.05&&Math.abs(rad)<p.h*.92)a*=.3;
  if(pose.tree<.99999){
   const m=1-tree;
   let tx=0,ty=0,b=0;
   if(snow>0){
    const shimmer=1+.042*sin(time*1.68);
    tx+=sf*shimmer*(cf*p.sx-yf*p.sy)*snow;ty+=sf*shimmer*(cf*p.sy+yf*p.sx)*snow;
    b+=snow*(p.a<.09?.83:.094)
   }
   if(vortex+orbit>0){
    let r=sf*(vortex*(.05+Math.sqrt(p.a)*1.63)+orbit*(.66+.221*p.shell+(p.a-.5)*(p.b<.76?.038:.22)));
    const theta=vortex>0?((p.shell*TAU/3)+p.a*6.8+spin*.62+(p.phi-3.14)*(p.w<.79?.089:1)+glide):p.phi+spin*(.455+.17*p.shell)+glide;
    let px=r*cos(theta),py=r*sin(theta)*(vortex>0?.55:.245+.13*p.shell);
    const q=-.38+.18*sin(time*.62)+p.shell*orbit*.22-.24*orbit;
    tx+=px*cos(q)-py*sin(q);ty+=px*sin(q)+py*cos(q)+(p.w-.5)*sf*(p.b<.95?.04:.67)*(vortex+orbit);
    b+=(vortex+orbit)*(p.b<.1?.67:.15);
   }
   if(heart>0){tx+=sf*p.hx*heart*beat;ty+=sf*(p.hy-.08)*heart*beat;b+=heart*(p.a<.15?.81:.23)}
   const turbulence=sf*pulse*Math.pow(p.a,.62)*(t<7?1.38:.31);
   const spinOut=TAU*(1-tree)*1.2, dart=pulse*sf*(p.b<.18?.39:.11);
   if(t>=10.4&&pulse>.005){
    let drift=spinOut*(1.2-p.h*.67)+p.h*4+p.shell*TAU/3;
    x=x*(1-pulse*.89)+pulse*sf*cos(drift)*(.51+p.h*.6);
    y+=sin(drift)*dart;
   }
   x=x*tree+tx+cos(p.phi+spin)*turbulence;
   y=y*tree+center*m+ty+sin(p.phi+spin)*turbulence*.82;
   a=a*tree+b*(.76+.4*tw)+pulse*.092;
   if(t>10.4&&pulse>.003){
    const trail=ramp(.54,.84,pulse), q=(t<20?3:2)*TAU*p.h+p.shell*TAU/3+spin*2.2;
    x=mix(x,cos(q)*sf*(.92-p.h*.4)+(p.w-.5)*sf*.09,trail*(p.a<.77?.93:.22));
    y=mix(y,H*(.16+p.h*.61)+sin(q)*sf*.09,trail*(p.a<.77?.93:.22));
   }
   if(p.b<m)col=heart>.4?(p.w<.64?pink:p.w<.9?warm:white):snow>.45?(p.w<.81?ice:white):p.w<.5?warm:p.w<.78?honey:ice;
  }
  x+=C;
  if(p.k===2)a*=1-.17*tree;
  if(p.k===0)a*=1-.12*tree;
  dot(x,y,size,col,a*light);
  if((p.k===2||p.k===1&&p.a<.045)&&a>.31){
   dot(x,y,size*5.3,col,-a*.36*light);
   if(tw>.951&&a>.88&&p.b<.68)sparkLoc.push(x,y,size*(.48+tw),a);
  }
 }
}
