'use strict';
const $=id=>document.getElementById(id),{sin,cos,PI}=Math,TAU=2*PI;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p;
function ramp(a,b,x){const s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
let seed=241225;
function rnd(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function fuzz(){return (rnd()+rnd()+rnd()-1.5)*.78}
const front=$('closeup').getContext('2d'),horizon=$('horizon').getContext('2d');
let W,H,C,T,S,D,unit;
// Model space: the tip is (0,0,0). All three axes use the same unit.
const cloud=[],tips=[],bells=[];
const ice=[.46,.82,1],silver=[.9,.94,1],violet=[.62,.44,1],deep=[.16,.39,.9],gold=[1,.54,.16],warm=[1,.84,.53];
function point(x,y,z,s,col,bri,group){
 const u=rnd(),v=rnd(),a=rnd()*TAU;
 cloud.push([x,y,z,s,col[0]*bri,col[1]*bri,col[2]*bri,group,u,v,a,rnd()]);
}
function at(r,theta,h,s,color,power,type){point(r*cos(theta),h,r*sin(theta),s,color,power,type)}
// Eight whorls. A branch bears individually arched sprays, each tapering to a bright tip.
for(let l=0;l<8;l++){
 const f=l/7,end=.136+.807*f,radius=.083+.353*f**.94,n=10+l*2;
 for(let k=0;k<n;k++){
  const angle=TAU*(k/n+.319*l)+.037*fuzz(),length=radius*(.966+.085*fuzz()),jitter=.024*fuzz();
  for(let m=0;m<15;m++){
   const q=.04+.94*m/14,theta=angle+.055*cos(q*4+k),ca=cos(theta),sa=sin(theta);
   const r=length*q,spread=(.009+.066*(1-q**1.7))*(.58+f*.7);
   const height=end+jitter-(.138+.108*f)*(1-q)**1.6-(.02+.025*f)*q**7;
   for(const sign of [-1,1]){
    const side=sign*spread*(.64+.68*rnd()),rise=.01+.022*rnd();
    for(let b=0;b<13;b++){
     const t=b/12,offset=side*t+.007*fuzz();
     const d=r+spread*t*.42+.013*fuzz(),y=Math.max(.007,height-rise*t*t+.014*fuzz());
     const light=rnd(),shade=light<.14?silver:light<.52?ice:light<.76?deep:violet;
     const power=(.064+.21*rnd()**2+.18*t**4)*(.23+1.1*q)*(.64+.41*f);
     point(ca*d-sa*offset,y,sa*d+ca*offset,.95+1.72*rnd(),shade,power,0);
    }
   }
  }
  const y=end+jitter-.02-.025*f;
  tips.push([length*cos(angle),y,length*sin(angle),rnd(),l]);
  for(let b=0;b<55;b++)at(length*(.82+.18*rnd()),angle+.055*fuzz(),y+.016*fuzz(),1.2+1.6*rnd(),rnd()<.37?warm:ice,.23+.51*rnd(),0);
 }
 // Bell anchors rotate in the same coordinate system as the branches.
 if([1,3,5,7].includes(l)){
  const count=l===1?2:l===3?3:l===5?4:5;
  for(let j=0;j<count;j++)bells.push([radius*.91,TAU*j/count+1.17*l,end-.033-.013*f,l]);
 }
}
for(let i=0;i<2300;i++){
 const y=rnd()*1.015;
 at((.006+.028*y)*Math.sqrt(rnd()),TAU*rnd(),y,1.2+rnd()*1.1,y>.92?warm:ice,y>.92?.36:.095,0);
}
// A gold filament winding around the canopy. The rear half is attenuated by the tree.
for(let i=0;i<10700;i++){
 const h=rnd(),a=h*TAU*3.86-.53,splay=rnd(),width=splay<.31?.0025:splay<.82?.014:.052;
 const r=.033+.416*h**.95+width*fuzz(),y=.047+.873*h+.021*sin(3*a+.8)+width*fuzz();
 at(r,a,y,1.+1.25*rnd(),rnd()<.42?warm:gold,.3+.45*rnd(),1);
}
for(let i=0;i<1780;i++){
 const h=Math.sqrt(rnd()),a=TAU*rnd(),r=(.038+h*.395)*(.55+.51*rnd()),p=rnd();
 at(r,a,h*.91+.013,1.75+3.8*rnd()**4,p<.31?gold:p<.61?warm:p<.82?silver:ice,.64+.66*rnd(),2)
}
// A floor of orbiting star dust, with gaps and spiral arms.
for(let i=0;i<16700;i++){
 const r=.055+.68*Math.sqrt(rnd()),a=TAU*rnd(),ring=i<6200,dist=ring?.46+.02*sin(2*a)+.013*fuzz():r;
 const y=1.021+.01*fuzz()+(ring?0:.016*sin(r*34+a*2));
 at(dist,a,y,.92+1.92*rnd()**2,ring&&rnd()>.42?warm:rnd()<.65?ice:violet,
 (ring?.31:.29*(1-ramp(.31,.747,r)))*(.22+rnd()),3);
}
for(let i=cloud.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[cloud[i],cloud[j]]=[cloud[j],cloud[i]]}
const count=cloud.length,stars=new Float32Array(count*12);
cloud.forEach((p,i)=>stars.set(p,i*12));cloud.length=0;
let quality=1,low=false;
const vertex=`
precision highp float;
attribute vec4 pos,paint,rand;
uniform vec4 frame,layout0,motion,event,lens;
varying mediump vec4 color;
varying mediump vec2 profile;
vec2 rot(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
void main(){
 float t=motion.x,angle=motion.y,launch=motion.z,split=motion.w;
 float k=paint.a,u=rand.x,w=rand.y,a=rand.z,b=rand.w;
 vec3 p=pos.xyz;
 float h=p.y;
 float base=step(2.5,k);
 p.xz=rot(p.xz,angle+base*(.071*t+.16*cos(a+t*.4)));
 float z=p.z;
 float speed=1.5+u*2.7;
 float flash=.5+.5*sin(a+t*speed);
 float sparkle=pow(flash,8.);
 float phase=clamp((launch-.39*(1.-h)-.19*b)/.42,0.,1.);
 phase=phase*phase*(3.-2.*phase);
 float away=max((1.-phase)*event.w,split);
 vec2 ori=vec2(p.x,p.y-.51+.083*z);
 float perspective=4.4/(4.4-z);
 vec2 here=ori*perspective;
 if(base>.5)here=vec2(p.x,.511+.143*z+p.y-1.021);
 vec2 target=here;
 float arc=4.*away*(1.-away);
 if(away>.001){
  float arm=floor(3.*b)*2.094395;
  float radius=.012+pow(w,.8)*.858;
  float spin=arm+radius*6.93+t*.44+(u-.5)*(.28+pow(fract(b*3.),5.)*2.3);
  vec2 nebula=rot(vec2(cos(spin)*radius,sin(spin)*radius*.55+(rand.w-.5)*.027),-.48);
  float across=w+(.5-u)*.21;
  vec2 river=vec2((across-.5)*1.24*frame.x/frame.w,(-.216+(.5-across)*.395)*frame.y/frame.w+.076*(sin(a)+u+b-1.));
  vec2 born=mix(river,nebula,smoothstep(.002,.39,launch));
  vec2 drift=mix(rot(vec2(.13+1.06*w,.08*sin(a)),a+t*.12+2.2*(1.-split)),nebula*(.85+.14*sin(t)),smoothstep(.55,1.,split));
  vec2 dest=mix(born,drift,smoothstep(.001,.18,split));
  target=mix(here,dest,away);
  target=rot(target,arc*(1.02+.57*w));
  target+=vec2(sin(a+1.3*t),cos(a*.72+t))*.057*arc;
 }
 // Depth-dependent push-in, with closer sparks moving past the lens first.
 target=rot(target,lens.y)*lens.x*(1.+(u-.46)*lens.z*.46);
 vec2 pixel=layout0.xy+target*frame.w;
 float near=smoothstep(-.15,.19,z);
 vec3 tint=paint.rgb;
 float gain=(.32+.83*near)*(.68+.45*flash+.48*sparkle);
 if(k==0.)gain*=2.1;
 if(k==1.)gain=(.085+smoothstep(-.023,.05,z)*1.21)*(.68+.75*flash);
 if(k==2.)gain*=.75+sparkle*1.22;
 if(k==3.)gain=.67+1.23*flash;
 float sweep=exp(-abs(h-event.x)*24.)+exp(-abs(h-event.y)*26.);
 tint=mix(tint,vec3(1.,.59,.24)*max(tint.b,tint.r),clamp(sweep*.82,0.,1.));
 gain*=1.+sweep*1.4;
 float lamp=step(1.5,k)*(1.-base);
 float hot=lamp*(.52+.49*sparkle)+.16*step(.5,k);
 float size=pos.w*layout0.z*(k==0.?1.31:1.);
 if(away>.001){
  float radiance=(.022+.22*sparkle+.55*step(.958,b))*(.68+arc)*(1.-.42*arc);
  tint=mix(tint,mix(vec3(.28,.53,1.),vec3(1.,.64,.27),1.-smoothstep(.07,.39,w)+.15*b),away);
  gain=mix(gain,radiance*mix(.09,1.,max(split,smoothstep(.0,.31,launch)))*(1.+2.55*smoothstep(.07,.29,w)*smoothstep(.66,1.,away)),away);
  size=mix(size,(.98+2.61*u*u)*layout0.z,away);
  gain*=1.+(.37*lens.z+.45*lens.w)*away;
  size*=1.+lens.z*(.2+.78*pow(u,6.));
  hot+=.27*away;
 }
 float scale=1.+hot*4.;
 gl_PointSize=clamp(size*frame.z*scale,1.,82.);
 gl_Position=vec4(pixel.x*2./frame.x-1.,1.-pixel.y*2./frame.y,0.,1.);
 color=vec4(tint,gain*layout0.w*(1.+event.z));
 profile=vec2(scale,hot);
}`;
const fragment=`
precision mediump float;
varying mediump vec4 color;
varying mediump vec2 profile;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;
 float d=dot(uv,uv);
 if(d>=1.)discard;
 float core=exp(-3.7*d*profile.x*profile.x);
 float aura=.22*profile.y*exp(-5.2*d);
 float value=(core+aura)*color.a;
 gl_FragColor=vec4(color.rgb*value,min(1.,value));
}`;
function setupLight(el){
 const gl=el.getContext('webgl',{antialias:false,alpha:true,depth:false,premultipliedAlpha:true});
 if(!gl)return;
 const prog=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh);
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const un={};
 for(const name of ['frame','layout0','motion','event','lens'])un[name]=gl.getUniformLocation(prog,name);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,stars,gl.STATIC_DRAW);
 ['pos','paint','rand'].forEach((name,i)=>{
  const loc=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,48,i*16)
 });
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 return v=>{
  gl.viewport(0,0,el.width,el.height);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(un.frame,W,H,D,S);gl.uniform4f(un.layout0,C,T+S*.51,unit,1/Math.sqrt(quality));
  gl.uniform4f(un.lens,v.zoom,v.roll,v.push,v.kick);
  gl.uniform4f(un.motion,v.t,v.rot,v.assemble,v.split);
  gl.uniform4f(un.event,v.wave,v.ring,v.charge*.95+v.flash*.85,ramp(0,1.27,v.t));
  gl.drawArrays(gl.POINTS,0,Math.floor(count*quality))
 }
}
let gpu;
try{gpu=setupLight($('lights'))}catch(e){console.warn(e.message)}
function backup(){
 const old=$('lights'),el=old.cloneNode();old.replaceWith(el);const ctx=el.getContext('2d');
 low=true;
 const dot=['#7cb7ff','#fff1c2','#ffb945','#ece2ff'].map(col=>{
  const o=document.createElement('canvas');o.width=o.height=32;
  const c=o.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'#fff');g.addColorStop(.19,col);g.addColorStop(.5,col+'55');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(0,0,32,32);return o
 });
 gpu=v=>{
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  ctx.translate(C,T+S*.51);ctx.rotate(v.roll);ctx.scale(v.zoom,v.zoom);ctx.translate(-C,-(T+S*.51));
  const ca=cos(v.rot),sa=sin(v.rot);
  for(let i=0;i<12*18500;i+=12){
   const a=stars[i+10],b=stars[i+11],h=stars[i+1],k=stars[i+7],w=stars[i+9],u=stars[i+8];
   const z=sa*stars[i]+ca*stars[i+2],x=ca*stars[i]-sa*stars[i+2],p=4.4/(4.4-z);
   const away=Math.max((1-ramp(0,.42,v.assemble-.39*(1-h)-.19*b))*ramp(0,1.27,v.t),v.split);
   const arm=away>.55&&(v.split>.5||v.assemble>.08),r=arm?.012+w**.8*.858:.06+w*1.13;
   const phi=arm?Math.floor(3*b)*TAU/3+r*6.93+v.t*.44+(u-.5)*.72:a+.18*v.t+away*3.6;
   const dx=mix(k===3?x:x*p,r*cos(phi)*(arm?.89:1)+r*sin(phi)*(arm?.25:0),away);
   const dy=mix(k===3?h-.51+.143*z:(h-.51+.083*z)*p,r*sin(phi)*(arm?.49:.74)-r*cos(phi)*(arm?.46:0),away);
   const size=unit*stars[i+3]*(k===2?4.7:2.05);
   ctx.globalAlpha=clamp((.62+.38*sin(a+2*v.t))*mix((k===1?z<0?.095:1:k===2?.86:k===3?.34:.21+.17*z),.26,away));
   ctx.drawImage(dot[k===1?2:k===2?1:u<.76?0:3],C+dx*S-size/2,T+(.51+dy)*S-size/2,size,size)
  }
 }
}
if(!gpu)backup();else $('lights').addEventListener('webglcontextlost',()=>{backup();fit()},{once:true});
