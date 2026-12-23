'use strict';
const $=s=>document.getElementById(s),{sin,cos,PI}=Math,TAU=2*PI,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
function ramp(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let seed=122526;
function rnd(){return(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
let W,H,C,B,T,Y,U,V,D,S,unit;const front=$('closeup').getContext('2d'),horizon=$('horizon').getContext('2d');
const points=[],ornaments=[],aurum=[1,.56,.13],candle=[1,.86,.47],red=[1,.032,.024],emerald=[.17,.79,.52];
function add(x,y,z,size,rgb,type){
 const rand=rnd(),spin=rnd()*TAU,arm=(0|rnd()*6)*TAU/6,side=rnd()<.5?1:-1,f=rnd(),mode=rnd();
 let radius=f,off=0;
 if(mode<.53){let start=[.27,.5,.72][0|rnd()*3];radius=start+f*(start===.5?.217:.148);off=side*(radius-start)*1.1}
 else if(mode<.74){radius=.335*(1-.5*f);off=.291*f*side}
 else if(mode<.88){radius=.845+f*.14;off=side*.063*(1-Math.abs(f*2-1))}
 const jitter=rnd()<.925?.013:.13;
 const sx=radius*cos(arm)-off*sin(arm)+jitter*(rnd()-.5),sy=radius*sin(arm)+off*cos(arm)+jitter*(rnd()-.5);
 const data=[x,y,z,size,...rgb,type,rand,spin,sx,sy];
 if(type===5)ornaments.push(...data);else points.push(...data)
}
// Curved fir boughs with distinct stems, lateral sprays and needles.
for(let tier=0;tier<15;tier++){
 const f=tier/14,n=7+Math.floor(f*17),length=.081+.666*f**.93,y0=-.898+1.831*f;
 for(let j=0;j<n;j++){
  const th=(j/n+tier*.38)*TAU+.092*rnd(),r0=length*(.88+.153*rnd()),drop=.115+.116*f,dy=(rnd()-.5)*.077;
  for(let b=0;b<24;b++){
   const q=b/24,r=r0*(.195+.81*q),h=y0+dy-drop*(1-q**1.52)-.066*q**8;
   for(let k=0;k<12;k++){
    const m=rnd(),side=(k%2?-1:1)*m*(.048+.089*f)*(1-.68*q);
    const a=th+.042*sin(6*q+th),rx=r+(rnd()-.23)*.047+r0*m*.048;
    const y=h-Math.abs(side)*.36+.023*(rnd()-.6)-rnd()**4*.05;
    const l=(.24+.92*q**2)*(.26+.74*rnd()),frost=rnd()>.87&&m>.6;
    const c=frost?[.46*l,.68*l,1*l]:[.08*l,.34*l,.82*l];
    add(rx*cos(a)-side*sin(a),y,rx*sin(a)+side*cos(a),1.3+2.25*rnd(),c,0);
   }
  }
 }
}
// Sweeping wire fairy lights and drifting satellites.
for(let i=0;i<9700;i++){
 const h=rnd(),r=.036+.814*h**.93,a=h*TAU*4.23-.56,side=rnd(),width=side<.24?.004:side<.42?.014:side<.83?.051:.165;
 const w=(rnd()-.5)*width,y=-1+1.963*h+.036*sin(3*a+.7)+w;
 const rr=r+(rnd()-.5)*width*.67;
 add(rr*cos(a),y,rr*sin(a),.89+1.71*rnd(),side<.37?candle:aurum,1)
}
for(let i=0;i<1780;i++){
 const f=Math.sqrt(rnd()),a=rnd()*TAU,d=(.036+f*.708)*(.61+.46*rnd()),k=rnd();
 add(d*cos(a),-1+f*1.92,d*sin(a),1.67+rnd()**2*4.26,k<.12?red:k<.53?aurum:k<.95?candle:emerald,2)
}
for(let i=0;i<2100;i++){
 const f=rnd(),r=.09+f*.765+rnd()**3*.26,a=TAU*rnd();
 add(r*cos(a),-1+f*1.905,r*sin(a),.77+rnd()*1.65,rnd()<.65?aurum:candle,3)
}
for(let j=0;j<10;j++){
 const h=.121+.0895*j,n=5+Math.floor(j*1.49);
 for(let k=0;k<n;k++){
  const a=TAU*(k/n+.386*j)+rnd()*.08,r=(.054+.653*h)*(.943+rnd()*.122);
  const b=(j*9+k*5)%12;
  const co=b<5?[.91,.018,.025]:b<9?[1,.59,.105]:b<11?[.97,.85,.62]:[.07,.62,.45];
  add(r*cos(a),-1+1.946*h+.064*(rnd()-.5),r*sin(a),(.052+.057*rnd())*(.78+h*.32),co,5)
 }
}
const stride=12;
for(let i=points.length/stride-1;i>0;i--){
 let j=0|rnd()*(i+1);for(let k=0;k<stride;k++){const a=i*stride+k,b=j*stride+k,x=points[a];points[a]=points[b];points[b]=x}
}
const stars=new Float32Array(points),balls=new Float32Array(ornaments);
points.length=ornaments.length=0;
const vertex=`
precision highp float;
attribute vec4 coord, paint, info;
uniform vec4 scene, layout0, timing, pose, feeling, screen;
uniform float jewel;
varying vec4 light;
varying vec4 surface;
varying float spec;
const float PI=3.14159265359;
vec2 spin(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void main(){
 float t=timing.x,rot=timing.y,flow=timing.z,zoom=timing.w;
 float type=paint.w,rnd=info.x,th=info.y,frac=fract(19.876*rnd);
 vec3 p=coord.xyz;p.y=p.y*.69-.035;float h=.5*(p.y+1.);if(jewel<.5)p.x*=1.98+2.05*h;
 float blink=.5+.5*sin(th*4.+t*(1.7+rnd*2.6));
 float flake=pose.x,ball=pose.y,spiral=pose.z,swarm=pose.w;
 float shape=flake+ball+spiral;
 float shift=feeling.z,burst=feeling.w;
 float radius=length(p.xz);
 float slope=1.-smoothstep(-.05,1.14,h);
 vec3 tint=paint.rgb;
 float angle=rot;
 if(type==3.)angle+=t*.22;
 p.xz=spin(p.xz,angle);
 float depth=p.z;
 float wave=smoothstep(.0,.6,p.z+.22);
 float hot=0.;
 float opacity=1.;
 float size=coord.w;
 if(jewel<.5){
  if(type==0.){
   opacity=(.54+wave*.68)*(.52+.49*blink+.14*frac);
   tint*=.82+.56*wave;
  }else if(type==1.){
   opacity=(.21+.79*smoothstep(-.06,.09,depth))*(.55+.46*blink);
   if(depth<0. && abs(p.x)<h*.7)opacity*=.15;
   hot=.48;
  }else if(type==2.){
   opacity=(.4+wave*.76)*(.45+.55*blink);
   hot=.94;
  }else {opacity=(.25+.67*blink)*(.45+wave*.55);hot=.26;}
  float sweep=exp(-pow(abs(9.*fract(h+.13*t)-4.5),2.));
  if(type==1.)opacity*=1.+sweep*.95;
  if(type==2.)size*=.87+.38*blink;
 }
 if(shape>.0001){
  vec3 target=vec3(0.);
  if(flake>0.){
   vec2 snowxy=spin(info.zw,.18*sin(t*.77)+rot*.125)*.78;
   target+=vec3(snowxy.x,snowxy.y,.11*sin(th))*flake;
  }
  if(spiral>0.){
   float bottom=fract(th*.15915494+.28*t);
   float id=floor(frac*4.);
   float a=id*1.570796+5.1*bottom+shift*5.+t*1.29;
   float r=(.05+bottom*1.16)+.056*(rnd-.5);
   vec2 orbit=spin(vec2(r*cos(a),r*sin(a)*.40+.06*(rnd-.5)),.31*sin(t));
   target+=vec3(orbit.x,orbit.y,r*sin(a))*spiral;
  }
  if(ball>0.){
   float v=rnd*2.-1.;
   float r=.735*sqrt(max(.0,1.-v*v));
   float a=th+t*.33+rot;
   float phi=th+t*(.7+.14*floor(frac*3.))+rot;
   vec3 globe=vec3(r*cos(a),.735*v,r*sin(a));
   if(frac<.35){
    float orbit=.915+(rnd-.5)*.08;
    vec2 pos=spin(vec2(orbit*cos(phi),orbit*sin(phi)*.21),.4*sin(t*.7)+floor(frac*6.)*.38-.21);
    globe=vec3(pos.x,pos.y,orbit*sin(phi));
   }
   target+=globe*ball;
  }
  float amt=smoothstep(.0,1.,clamp((shape-.49*h-.13*rnd)*2.63,0.,1.));
  vec3 translated=target/max(shape,.00001);
  float bend=4.*amt*(1.-amt);
  p=mix(p,translated,amt);
  p.xz=spin(p.xz,bend*(2.8+h*2.2));
  p.y+=bend*.23*cos(th+t);
  float sparkle=pow(blink,6.);
  tint=mix(tint,mix(vec3(.22,.58,1.),vec3(1.,.78,.28),frac),amt*.72);
  if(flake>.1)tint=mix(tint,vec3(1.,.94,.78),flake*.68);
  float glow=.047+sparkle*.185;
  if(ball>0.&&frac>.35)glow*=.14+.3*step(.984,frac);
  opacity=mix(opacity,glow,amt);
  size=mix(size,.65+1.6*rnd,amt);
  hot=mix(hot,frac>.948?.87:.12,amt);
  if(jewel>.5){opacity=1.-amt;size=coord.w*(1.-amt);}
 }
 float s=swarm;
  if(s>0.){
  float az=th+rot+.46*t;
  float amp=(.86+rnd*1.2)*s;
  vec3 away=vec3(cos(az),.71*sin(az*2.+rnd),sin(az));
  p+=away*amp;
  p.xz=spin(p.xz,amp*1.65);
  p.y+=s*(.64*(p.y+.1)+.14*cos(th+t));
  if(jewel<.5){tint=mix(tint,mix(vec3(.25,.65,1.),vec3(1.,.86,.5),frac),s*.72);hot+=.27*s;opacity=mix(opacity,.11+.47*blink,s);}
 }
 p.xz=spin(p.xz,flow*.06);
 float sc=4.4/(4.4-p.z*zoom);
 float rel=p.y*layout0.w+p.z*.048*layout0.z;
 vec2 center=layout0.xy+vec2(p.x*layout0.z,rel)*zoom*sc;
 center.y+=feeling.x*layout0.w;
 if(burst>0.)center+=vec2(cos(th),sin(th))*layout0.z*rnd*rnd*burst;
 float opacityScale=1.;
 if(jewel>.5){
  if(shape<.04)opacity*=smoothstep(-.09,.07,depth);
  size*=layout0.z;
 }else{
  size*=scene.z*1.28;
  if(shift>.0)opacity+=.18*shift;
  if(type==0.)opacityScale=1.08;
 }
 float stretch=jewel>.5?1.:(1.+hot*4.);
 float pix=max(1.,size*scene.w*zoom*sc*stretch);
 gl_PointSize=min(pix,screen.z);
 gl_Position=vec4(center.x*2./scene.x-1.,1.-center.y*2./scene.y,-p.z*.21,1.);
 light=vec4(tint,opacity*opacityScale);
 surface=vec4(hot,stretch,frac,blink);
 spec=th+rot;
}`;
const fragment=`
precision mediump float;
uniform float jewel;
varying vec4 light,surface;
varying float spec;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r2=dot(p,p);
 if(r2>1.||light.a<.002)discard;
 float r=sqrt(r2);
 if(jewel>.5){
  vec3 n=vec3(p.x,-p.y,sqrt(1.-r2));
  vec3 ray=reflect(vec3(0.,0.,-1.),n);
  vec3 sun=normalize(vec3(-.55,.76,.44));
  float f=pow(1.-n.z,3.);
  vec3 gold=vec3(1.,.73,.26);
  vec3 tint=light.rgb;
  float v=surface.z;
  float u=atan(n.x,n.z)+spec;
  if(v>.68){
   float g=abs(n.y+.085*sin(u*6.));
   tint=mix(tint,gold,1.-smoothstep(.02,.058,abs(g-.21)));
  }
  vec3 base=tint*(.26+.58*max(.0,dot(sun,n))+.19*sin(6.*ray.y));
  base+=tint*(1.-smoothstep(.05,.12,abs(ray.y+.7)))*.48;
  base+=vec3(1.,.88,.6)*pow(max(.0,dot(ray,sun)),10.)*1.14;
  base+=vec3(1.,.9,.7)*pow(max(.0,dot(ray,normalize(vec3(.51,.57,-.4)))),25.)*.95;
  base+=vec3(1.,.8,.51)*(.68*pow(max(.0,dot(n,normalize(vec3(.56,-.8,.1)))),15.)+.53*f);
  base+=.13*gold*pow(abs(sin(5.*ray.x+1.2)),7.);
  float a=light.a*(1.-smoothstep(.91,1.,r));
  gl_FragColor=vec4(base*a,a);
 }else{
  float q=r*surface.y;
  float g=surface.x;
  float a=1.-smoothstep(.12,.97,q);
  a+=g*pow(max(0.,1.-r),3.)*.43;
  vec3 color=light.rgb*1.22+(vec3(1.,.91,.66)-light.rgb)*g*(1.-smoothstep(.02,.52,q));
  float val=a*light.a;
  gl_FragColor=vec4(color*val,min(.97,val*.67));
 }
}`;
function setupLight(screen){
 const gl=screen.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,depth:false});
 if(!gl)return;
 const prog=gl.createProgram();
 for(const [stage,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(stage);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const un={};for(const name of ['jewel','scene','layout0','timing','pose','feeling','screen'])un[name]=gl.getUniformLocation(prog,name);
 const maxSize=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
 const attr=['coord','paint','info'].map(k=>gl.getAttribLocation(prog,k));
 const batches=[stars,balls].map(data=>{const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return v});
 gl.enable(gl.BLEND);
 return v=>{
  gl.viewport(0,0,screen.width,screen.height);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(un.scene,W,H,unit,D);gl.uniform4f(un.layout0,C,Y,U,V);
  gl.uniform4f(un.timing,v.time,v.rot,v.charge,v.zoom);gl.uniform4f(un.pose,v.flake,v.globe,v.spiral,v.scatter);
  gl.uniform4f(un.feeling,v.dolly,0,v.charge,v.burst);gl.uniform4f(un.screen,0,0,maxSize,0);
  for(let k=0;k<2;k++){
   gl.blendFunc(gl.ONE,k?gl.ONE_MINUS_SRC_ALPHA:gl.ONE);
   gl.uniform1f(un.jewel,k);gl.bindBuffer(gl.ARRAY_BUFFER,batches[k]);
   attr.forEach((loc,i)=>{gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,48,i*16)});
   gl.drawArrays(gl.POINTS,0,k?balls.length/stride:Math.floor(stars.length/stride*quality))
  }
 }
}
let gpu,low=false,quality=1;
try{gpu=setupLight($('lights'))}catch(e){console.warn(e.message)}
function backup(){
 const p=$('lights'),el=p.cloneNode();p.replaceWith(el);const c=el.getContext('2d');
 low=true;quality=.26;
 gpu=v=>{
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
  const rot=v.rot,ca=cos(rot),sa=sin(rot);
  for(const data of [stars,balls]){
   const orb=data===balls;
   const max=orb?data.length:data.length*quality;
   for(let i=0;i<max;i+=stride){
    let x=data[i]*ca-data[i+2]*sa,y=data[i+1],z=data[i]*sa+data[i+2]*ca;
    const h=data[i+8],a=data[i+9],f=v.flake,g=v.globe,p=v.spiral,m=f+g+p,k=data[i+7],sh=sin(a+v.time*2);
    if(orb&&(z<0||m>.65))continue;
    x=x*(1-m)+data[i+10]*f*.79+.82*cos(a+rot)*g+sin(a+rot*2)*p*h*1.2;
    y=y*(1-m)+data[i+11]*f*.79+.82*sin(a+rot)*g+.55*cos(a+rot*2)*p*h;
    x+=cos(a+rot)*v.scatter*h*1.9;y+=sin(a+rot)*v.scatter*1.35;
    const size=data[i+3]*(orb?U:unit)*v.zoom,xx=C+x*U*v.zoom,yy=Y+(y+.043*z)*V*v.zoom;
    if(orb){
     c.globalCompositeOperation='source-over';const gr=c.createRadialGradient(xx-size*.16,yy-size*.19,0,xx,yy,size*.56);
     gr.addColorStop(0,'#fff7bd');gr.addColorStop(.29,data[i+5]<.1?'#ef2514':'#ffba38');gr.addColorStop(1,'#781a0b');
     c.globalAlpha=1-m;oval(c,xx,yy,size/2,size/2,gr)
    }else{
     c.globalAlpha=clamp((k===0?.34:.71)*(.88+sh*.34)*(1-m*.58));
     c.fillStyle=m>.32?'#ffce71':k===0?(h>.8?'#a7e4ff':'#557dff'):k===2?'#fff2a7':'#ffb935';
     c.fillRect(xx,yy,size*.75,size*.75)
    }
   }
  }
 }
}
if(!gpu)backup();else $('lights').addEventListener('webglcontextlost',()=>{backup();fit()},{once:true});
