/* The lake, hills, water, sky and landmarks. */
/* 1 unit is 1 metre, for the land, the boats and everything else */
const STEP=24, MILE=1609.34, $=id=>document.getElementById(id);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- the race line of the region that is loaded ---------- */
let REG=null,PN=2,LK=null;/* LK: the whole lake, when that is what is loaded (lake.js) */ const PX=i=>REG.path[2*clamp(i,0,PN-1)], PZ=i=>REG.path[2*clamp(i,0,PN-1)+1];
const mileAt=s=>{const f=clamp(s/STEP,0,PN-1.001),i=f|0;return lerp(REG.mi[i],REG.mi[i+1],f-i)};
function linkFerries(){for(const f of ferries){let b=1e9,k=0;for(let i=0;i<PN;i++){const d=Math.hypot(PX(i)-f.e.x,PZ(i)-f.e.z);if(d<b){b=d;k=i}}f.rs=b<700?k*STEP:-1e9;f.off=o=>{const x=f.e.x-f.e.tz*o,z=f.e.z+f.e.tx*o,p=along(k*STEP);return-(x-p.x)*p.tz+(z-p.z)*p.tx}}}
function along(s,off=0,o={}){ // point at distance s (units) from the dam, off to the right when heading upstream
  const f=clamp(s/STEP,0,PN-1.001),i=f|0,t=f-i;
  let tx=PX(i+2)-PX(i-1),tz=PZ(i+2)-PZ(i-1);const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  o.tx=tx;o.tz=tz;o.x=lerp(PX(i),PX(i+1),t)-tz*off;o.z=lerp(PZ(i),PZ(i+1),t)+tx*off;o.h=Math.atan2(-tx,-tz);return o}

/* ---------- distance to shore: positive on land, negative on water ---------- */
const CELL=8; let OX,OZ,GW,GH,SD;
function sd(x,z){if(LK)return lakeSd(x,z);const u=(x-OX)/CELL-.5,v=(z-OZ)/CELL-.5;const W=REG.win,e=Math.max(W[0]-x,x-W[2],W[1]-z,z-W[3])+60;if(u<0||v<0||u>=GW-1||v>=GH-1)return Math.max(60,e);
  const i=u|0,j=v|0,a=u-i,b=v-j,k=j*GW+i;return Math.max(e,lerp(lerp(SD[k],SD[k+1],a),lerp(SD[k+GW],SD[k+GW+1],a),b))}

/* ---------- real ground heights: every 6 m near the race, every 24 m around that, every 120 m far away. y=0 is the lake at full pool ---------- */
const HT=new Float32Array(65536);{const r=rng(1941);for(let i=0;i<65536;i++)HT[i]=r()}
function vn(x,z){const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
  const h=(p,q)=>HT[(p&255)|((q&255)<<8)];return lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b)}
/* slow decoding goes to a background thread; if that thread cannot start or fails, the same code runs here */
let WK=null,jobN=0;const JOBS=new Map();try{WK=new Worker('worker.js'+new URL(document.currentScript.src).search);WK.onmessage=e=>{const j=JOBS.get(e.data.id);if(!j)return;JOBS.delete(e.data.id);e.data.err?DECODE[j.kind](j.arg).then(j.ok,j.no):j.ok(e.data.r)};
  WK.onerror=()=>{WK=null;for(const j of JOBS.values())DECODE[j.kind](j.arg).then(j.ok,j.no);JOBS.clear()}}catch(e){WK=null}
const job=(kind,arg)=>WK?new Promise((ok,no)=>{const id=++jobN;JOBS.set(id,{kind,arg,ok,no});WK.postMessage({id,kind,arg})}):DECODE[kind](arg);
const RAW=new Map(),fetch_=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()},bytes=f=>RAW.get(f)||fetch_(f);
const heights=async(f,q,half)=>job('heights',{buf:await bytes(f),q,half}),canopy=async f=>job('canopy',{buf:await bytes(f)});
let FAR,FINE,MID;const FX=-66000,FZ=-82800,FC=120;
function grid4(m,u,v){const w=m.w;u=clamp(u,0,w-1.001);v=clamp(v,0,m.h-1.001);const i=u|0,j=v|0,k=j*w+i,a=u-i,b=v-j,o=m.o;return lerp(lerp(o[k],o[k+1],a),lerp(o[k+w],o[k+w+1],a),b)}
const inG=(m,u,v)=>u>=0&&v>=0&&u<m.w-1&&v<m.h-1;
function ground(x,z){if(LK)return lakeGround(x,z);const a=REG.fine,b=REG.mid;let u=(x-a[0])/a[2],v=(z-a[1])/a[2];if(inG(FINE,u,v)){const y=grid4(FINE,u,v);if(y===y)return y}u=(x-b[0])/b[2];v=(z-b[1])/b[2];if(inG(MID,u,v)){const y=grid4(MID,u,v);if(y===y)return y}return farY(x,z)}
const farY=(x,z)=>grid4(FAR,(x+REG.ox-FX)/FC,(z+REG.oz-FZ)/FC);
let NO=0,WS=[1e9,1e9];const north=()=>NO; // 0 in the dry south, 1 in the wooded north
const DAM={h:.2007,A:[-7268*6,6393*6],B:[-7085*6,6356*6],C:[-7062*6,6294*6]};
function segD(x,z,a,b,c,d){const t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))}
function crag(x,z,y){if(LK)return crag_(x,z,Math.hypot(fineY(x+6,z)-y,fineY(x,z+6)-y)/6);const a=REG.fine,u=(x-a[0])/a[2],v=(z-a[1])/a[2];if(!inG(FINE,u+1,v+1))return 0;return crag_(x,z,Math.hypot(grid4(FINE,u+1,v)-y,grid4(FINE,u,v+1)-y)/a[2])}
function crag_(x,z,g){if(!(g>.45))return 0; // broken rock on steep ground only
  const q=(k,o)=>1-Math.abs(vn(x/k+o,z/k-o)*2-1);return(q(31,3)*4.6+q(13,11)*3+q(6,27)*1.5-5)*sstep(.45,1.05,g)}
function height(x,z){if(REG.k==='dam'||LK){const X=x+REG.ox,Z=z+REG.oz;if(X<-42240&&X>-43700&&Z>37600&&Z<38520&&Math.min(segD(X,Z,...DAM.A,...DAM.B),segD(X,Z,...DAM.B,...DAM.C))<34)return-40}
  const d=sd(x,z);if(d<=0)return Math.max(-14,d*.3);let y=ground(x,z);if(y<-60)return y;y+=crag(x,z,y)*sstep(3,22,d);const k=sstep(4,40,d),w=Math.hypot(x-WS[0],z-WS[1]);
  if(w<200)y+=((vn(x/17,z/17)-.5)*26+(vn(x/42+2,z/42)-.5)*18)*sstep(200,90,w)*sstep(20,90,y);
  y+=((vn(x/8,z/8)-.5)*1.1+(vn(x/27+4,z/27)-.5)*2.4)*k;if(y<-8)return y;const b=Math.min(d,12)*.13;return lerp(lerp(b,Math.max(b,y),sstep(0,9,d)),y,sstep(14,30,d))}
/* real tree cover (share of ground under trees, 0 to 1) and the height of the tallest trees in metres, from the Meta and WRI canopy height map */
let TN,TM,TF;
function canopyAt(x,z){if(LK)return lakeCanopy(x,z);const a=REG.trees,b=REG.treesmid;let u=(x-a[0])/a[2],v=(z-a[1])/a[2];if(inG(TN,u,v))return[TN,u,v];u=(x-b[0])/b[2];v=(z-b[1])/b[2];if(inG(TM,u,v))return[TM,u,v];return[TF,clamp((x+REG.ox+66000)/240,0,TF.w-1.01),clamp((z+REG.oz+82800)/240,0,TF.h-1.01)]}
const woods=(x,z)=>{const[m,u,v]=canopyAt(x,z);return grid4(m,Math.max(0,u-.5),Math.max(0,v-.5))};

/* ---------- renderer, sky, light ---------- */
const canvas=$('view'),R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(64,1,.7,40000);
const V3=(...a)=>new THREE.Vector3(...a),col=h=>new THREE.Color(h);
const U={uHor:{value:col('#cfe3ec')},uZen:{value:col('#2f7cc4')},uSun:{value:V3(0,1,0)},uSunC:{value:col('#fff')},uT:{value:0},uFog:{value:.000125},uHaze:{value:col('#9fb4cc')},uDusk:{value:0},uWx:{value:0},uFl:{value:0},uNi:{value:0},uDay:{value:1},uGl:{value:1},uFg:{value:0},uSn:{value:0},uMl:{value:0},uMo:{value:V3(0,-1,0)},uSunT:{value:V3(0,1,0)},uNo:{value:0},uWS:{value:new THREE.Vector2(1e9,1e9)},uJR:{value:new THREE.Vector2(1e9,1e9)}};
scene.fog=new THREE.FogExp2('#cfe3ec',.000125);
const hemi=new THREE.HemisphereLight('#fff','#887',1.4),sun=new THREE.DirectionalLight('#fff',3);const fill=new THREE.DirectionalLight('#fff',.55);scene.add(hemi,sun,fill);
const SKY=[ // colors matched to photos taken on the lake
  {name:'Morning',az:118,el:27,hor:'#b9cbdc',zen:'#2459ad',haze:'#9db5d0',sun:'#ffeacf',i:2.5,h:.85,gr:'#6b6458',wind:.6,dusk:0,ex:1},
  {name:'Midday',az:205,el:46,hor:'#b0c7dc',zen:'#1d57ab',haze:'#9ab5d2',sun:'#fff2de',i:2.9,h:.9,gr:'#736b5b',wind:1,dusk:0,ex:1},
  {name:'Sunset',az:285,el:2.6,hor:'#f3b87c',zen:'#3b62a0',haze:'#5b7196',sun:'#ffd2b4',i:.7,h:.58,gr:'#3c4048',wind:.7,dusk:1,ex:.95}];
/* a storm has its own sky, whatever the time of day */
const STORMY={az:200,el:34,hor:'#8d979d',zen:'#3f4a55',haze:'#7f8b92',sun:'#aab3b8',i:.85,h:.95,gr:'#4a4b48',wind:1.25,dusk:0,ex:.98};
let STORM=false,HEMI=1,SEA=0; // SEA: how much of the storm swell there is, 0 to 1
let WIND=1;
/* the main direction the seas run in */
function seaDir(dx,dz){ST.forEach((q,i)=>{const c=Math.cos(q[0]),n=Math.sin(q[0]);q.x=dx*c-dz*n;q.z=dx*n+dz*c;q.k=6.2832/q[1];waterU.uSt.value[i].set(q.x,q.z,q.k,q[3])})}
function setSky(k){if(live())return liveNow();plainSky();const s=STORM?STORMY:SKY[k],a=s.az*Math.PI/180,e=s.el*Math.PI/180;WIND=s.wind;
  U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));U.uHor.value.set(s.hor);U.uZen.value.set(s.zen);U.uSunC.value.set(s.sun);
  scene.fog.color.set(s.haze);U.uHaze.value.set(s.haze);U.uDusk.value=s.dusk;R.toneMappingExposure=s.ex;sun.color.set(s.sun);sun.intensity=s.i;hemi.color.set(s.zen).lerp(col('#fff'),.55);hemi.groundColor.set(s.gr);hemi.intensity=s.h;waterU.uWind.value=WIND;ENV.paint({...s,k:1});HEMI=s.h;U.uWx.value=STORM?1:0;U.uFog.value=STORM?.0003:.000125;scene.fog.density=FOG0*(STORM?2.4:1);
  /* the seas run against the race, from the finish toward the start */
  if(STORM){const a=along(leg().a*STEP),b=along(finishS||(PN-13)*STEP),l=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(a.x-b.x)/l,dz=(a.z-b.z)/l;seaDir(dx,dz)}
  waterU.uSA.value.set(...ST.map(q=>STORM?q[2]:0))}
const FOG0=scene.fog.density;
const SKYGL=`uniform vec3 uHor,uZen,uSun,uSunC,uHaze;uniform vec3 uSunT;uniform float uT,uDusk,uWx,uFl,uNi,uDay,uMl;
vec3 sky(vec3 d){float y=max(d.y,0.);float op=.5-.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz));vec3 lo=mix(uHor,mix(mix(vec3(.66,.5,.5),vec3(.30,.38,.55),1.-smoothstep(-.09,-.01,uSunT.y)),vec3(.5,.6,.78),smoothstep(.03,.3,y))*uDay,uDusk*smoothstep(.25,.85,op));vec3 c=mix(lo,mix(uZen,mix(vec3(.78,.71,.58),vec3(.33,.45,.62),smoothstep(.12,.5,y))*uDay,uDusk*(1.-op)*smoothstep(.95,.35,y)),pow(y,mix(.6,.5,uDusk)));c=mix(c,mix(vec3(.017,.024,.042),vec3(.0045,.008,.019),pow(y,.55))*(1.+uMl*1.6)+(uHor-vec3(.007,.012,.03))*.12*(1.-y),uNi);float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,7.)*.1+pow(s,60.)*.25)*(1.-.75*uDusk)*(1.-.68*uNi);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}`;
const END=`\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
const dome=new THREE.Mesh(new THREE.SphereGeometry(30000,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
  vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:SKYGL+`varying vec3 vD;uniform float uGl,uFg;uniform vec3 uMo;
  float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z*91.7);}
  void main(){vec3 d=normalize(vD);vec3 c=sky(d);float cm=0.;
    if(uWx<.99){if(d.y>.015){vec2 p=d.xz/(d.y+.12);vec2 w=vec2(fb(p*.9+3.),fb(p*.9+31.))-.5;vec2 r=vec2(p.x*.86+p.y*.5,p.y*.86-p.x*.5)+w*.4+uT*.002;float fl=fb(r*vec2(1.6,6.))*.55+fb(r*vec2(5.,16.)+w*2.)*.45,n=fb(p*.55+9.);float a=smoothstep(.44,.7,n)*smoothstep(.3,.72,fl)*mix(.8,.1,uDusk);
      vec3 cl=mix(vec3(.93,.95,.97),vec3(.9,.66,.55),uDusk);c=mix(c,cl*max(uDay*(1.-uNi),uNi*(.012+.03*uMl)),clamp(a,0.,1.)*smoothstep(.015,.2,d.y));}}
    if(uWx>0.){vec2 p=d.xz/(max(d.y,0.)+.16);vec2 w=vec2(fb(p*.8+uT*.006),fb(p*.8+19.))-.5;float a=fb(p*vec2(.75,1.1)+w*1.3+vec2(uT*.02,0.)),b=fb(p*2.6+w*2.+uT*.03);float k=smoothstep(.28,.72,a*.72+b*.28);
      vec3 cl=mix(vec3(.10,.13,.16),vec3(.42,.47,.50),k);cl=mix(cl,cl*1.25+vec3(.03,.035,.03),smoothstep(.35,.0,d.y));
      vec3 li=mix(vec3(.40,.44,.49),vec3(.82,.85,.88),k);li=mix(li,li*vec3(1.25,.78,.66),uDusk*.75);cl=mix(li,cl,uGl)*max(uDay*(1.-uNi),uNi*(.03+.12*uMl));float th=mix(.72,.16,uWx);cm=uWx>.99?1.:smoothstep(th,th+.15,a*.8+b*.2);float sh=smoothstep(.45,.7,fb(vec2(atan(d.z,d.x)*5.,d.y*.8+uT*.004)))*smoothstep(.3,.02,d.y);
      vec3 ov=mix(mix(uHor,uHaze,.45),cl,smoothstep(-.005,.16,d.y))*(1.-.3*sh*uGl);c=mix(c,ov,mix(cm*smoothstep(.0,.14,d.y),1.,smoothstep(.86,1.,uWx)));c+=uFl*vec3(.34,.37,.45)*(.35+k);}
    
    if(uDusk>0.){vec2 f=normalize(d.xz);float w=dot(f,vec2(-.99,-.12)),x=atan(f.y,-f.x);float top=.05+.15*fb(vec2(x*2.6,3.))+.03*fb(vec2(x*13.,d.y*22.));float k=smoothstep(top,top-.05,d.y)*smoothstep(.45,.85,w);c=mix(c,mix(vec3(.27,.26,.34),vec3(.75,.45,.33),smoothstep(top-.075,top,d.y)),k*.85*uDusk*uDay);}
    c+=uSunC*smoothstep(.99985,.99995,dot(d,uSun))*9.*(1.-.9*uDusk)*(1.-uWx)*(1.-uNi);
    float open=1.-max(cm,smoothstep(.86,1.,uWx));
    /* stars, then the moon with the lit part facing the sun */
    if(uNi>.01&&d.y>0.){vec3 q=d*120.,ic=floor(q),f=fract(q)-.5;float h=h3(ic);if(h>.962){float t=h3(ic+7.);c+=mix(vec3(.75,.85,1.),vec3(1.,.9,.75),t)*smoothstep(.24,.06,length(f))*(.3+1.5*t*t*t)*uNi*open*smoothstep(.0,.25,d.y)*(1.-.45*uMl);}}
    if(dot(d,uMo)>.9998){vec3 R=normalize(cross(vec3(0,1,0),uMo)),Q=cross(uMo,R);vec2 p=vec2(dot(d,R),dot(d,Q))/.0068;float l=dot(p,p);if(l<1.){vec3 n=R*p.x+Q*p.y-uMo*sqrt(1.-l);float lit=smoothstep(-.02,.22,dot(n,uSunT));c+=vec3(.92,.93,.88)*(.78+.3*ns(p*2.3+5.))*lit*mix(.35,1.05,uNi)*open*smoothstep(1.,.86,l);}}
    c=mix(c,mix(uHor,uHaze,.45),uFg*smoothstep(1.,.12,d.y)*.98);gl_FragColor=vec4(c,1.);`+END+`}`}));
dome.renderOrder=-5;scene.add(dome);

/* ---------- waves, shared by the boats and the water ---------- */
const WV=[[.8,.6,40,.34,7],[-.35,.94,19,.17,5.2],[.95,-.3,10.5,.08,4]];
/* storm seas: angle off the main direction, length, height, speed. Crests are sharper than troughs and come in sets */
const ST=[[0,118,2.25,13],[.5,63,.95,10],[-.62,37,.42,8]];
function wave(x,z,t){let y=0;for(const w of WV)y+=w[3]*Math.sin((x*w[0]+z*w[1]-t*w[4])*6.2832/w[2]);y*=WIND;if(!(SEA>0))return y;
  const k=clamp((-3-sd(x,z))/38),A=ST[0];if(k<=0)return y;const e=.64+.36*Math.sin((x*A.z-z*A.x)/140+(x*A.x+z*A.z)/95-t*.35);let h=0;for(const q of ST){const u=.5+.5*Math.sin((x*q.x+z*q.z-t*q[3])*q.k);h+=q[2]*(2*u*u-.75)}return y+h*SEA*e*k*k*(3-2*k)}
const STGL=`uniform vec4 uSt[3];uniform vec3 uSA;uniform sampler2D uSD;uniform vec4 uO;
float sdw(vec2 p){vec2 u=(p-uO.xy)/uO.zw;if(u.x<.004||u.y<.004||u.x>.996||u.y>.996)return -50.;return texture2D(uSD,u).r;}
vec3 stq(vec2 p,float t,vec4 q,float A){float a=(dot(p,q.xy)-t*q.w)*q.z,u=.5+.5*sin(a);return A*vec3(2.*u*u-.75,2.*u*cos(a)*q.z*q.xy);}
vec3 stm(vec2 p,float t){if(uSA.x<=0.)return vec3(0.);float k=clamp((-3.-sdw(p))/38.,0.,1.);k=k*k*(3.-2.*k);vec2 d=uSt[0].xy;float e=.64+.36*sin((p.x*d.y-p.y*d.x)/140.+dot(p,d)/95.-t*.35);return(stq(p,t,uSt[0],uSA.x)+stq(p,t,uSt[1],uSA.y)+stq(p,t,uSt[2],uSA.z))*e*k;}
`,WAVEGL=STGL+`uniform float uWind;vec3 wav(vec2 p,float t){vec3 r=vec3(0.);float a,k;`+WV.map(w=>`k=6.2832/${w[2].toFixed(2)};a=(dot(p,vec2(${w[0].toFixed(3)},${w[1].toFixed(3)}))-t*${w[4].toFixed(2)})*k;r+=${w[3].toFixed(3)}*vec3(sin(a),cos(a)*k*${w[0].toFixed(3)},cos(a)*k*${w[1].toFixed(3)});`).join('')+`return r*uWind;}`;
const waterU=Object.assign({uSt:{value:[0,1,2].map(()=>new THREE.Vector4())},uSA:{value:V3()},uSD:{value:null},uO:{value:new THREE.Vector4()},uN:{value:null},uWind:{value:1},uRip:{value:.55},uH:{value:null},uDa:{value:new THREE.Vector2()},uDb:{value:new THREE.Vector2(-1e9,0)},uHb:{value:new THREE.Vector4()},uC2:null,uE2:null},U);
let water;
function buildWater(){
  const N=256,hh=new Float32Array(N*N),r=rng(7);for(let k=0;k<46;k++){const m=3+r()*22,a=r()*6.283,u=Math.round(Math.cos(a)*m),v=Math.round(Math.sin(a)*m),p=r()*6.283,q=1/Math.pow(Math.hypot(u,v)+1,1.15);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)hh[y*N+x]+=q*Math.sin((x*u+y*v)/N*6.28318+p)}
  const px=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=(a,b)=>hh[((b+N)%N)*N+(a+N)%N],i=(y*N+x)*4;px[i]=128+clamp((g(x-1,y)-g(x+1,y))*170,-127,127);px[i+1]=128+clamp((g(x,y-1)-g(x,y+1))*170,-127,127);px[i+2]=128+clamp(g(x,y)*90,-127,127);px[i+3]=255}
  const nt=new THREE.DataTexture(px,N,N);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.minFilter=THREE.LinearMipmapLinearFilter;nt.magFilter=THREE.LinearFilter;nt.generateMipmaps=true;nt.anisotropy=8;nt.needsUpdate=true;waterU.uN.value=nt;
  const A=120,B=140,p=[0,0,0],ix=[];for(let i=1;i<=B;i++){const q=1.6*i+32000*Math.pow(i/B,9);for(let a=0;a<A;a++){const w=a/A*6.28319;p.push(Math.cos(w)*q,0,Math.sin(w)*q)}}
  for(let a=0;a<A;a++)ix.push(0,1+(a+1)%A,1+a);for(let i=1;i<B;i++)for(let a=0;a<A;a++){const o=1+(i-1)*A,q=o+A,b=(a+1)%A;ix.push(o+a,o+b,q+a,o+b,q+b,q+a)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
  water=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:waterU,vertexShader:WAVEGL+`varying vec3 vW;uniform float uT;void main(){vec4 w=modelMatrix*vec4(position,1.);float r=length(position.xz);w.y+=wav(w.xz,uT).x*(1.-smoothstep(120.,420.,r))+stm(w.xz,uT).x*(1.-smoothstep(350.,800.,r));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:SKYGL+WAVEGL+`const vec3 TEAL=vec3(.55,1.07,.88);varying vec3 vW;uniform sampler2D uN;uniform sampler2D uH,uC2;uniform vec4 uE2;uniform vec4 uHb;uniform vec2 uDa,uDb;uniform float uFog,uNo,uRip,uSn;
  float sdf(vec2 p){vec2 u=(p-uO.xy)/uO.zw;if(u.x<.004||u.y<.004||u.x>.996||u.y>.996)return -50.;return texture2D(uSD,u).r;}
  void main(){vec2 p=vW.xz;float s=sdf(p);if(s>13.)discard;if(dot(p-uDa,vec2(-.199,-.98))>6.&&p.x<uDb.x-6.+max(0.,uDb.y-p.y)*.37)discard;
    vec3 V=cameraPosition-vW;float D=length(V);V/=D;float far=smoothstep(60.,900.,D);
    vec3 sq=stm(p,uT);vec2 n=(wav(p,uT).yz+sq.yz)*-1.*(1.-far*.7);
    vec2 a=texture2D(uN,p/61.+uT*vec2(.011,.007)).xy-.5,b=texture2D(uN,p/23.-uT*vec2(.021,-.013)).xy-.5,c=texture2D(uN,p/7.3+uT*vec2(-.05,.04)).xy-.5;
    n+=(a*.34+b*.3+c*.2*(1.-smoothstep(20.,160.,D)))*(uRip+.45*uWind)*(1.-far*.55);
    vec3 N=normalize(vec3(n.x,1.,n.y));vec3 Rr=reflect(-V,N);Rr.y=abs(Rr.y)+.004;Rr=normalize(Rr);
    float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=min(F,.86);
    float no=uNo;
    vec3 rc=sky(Rr);float t=8.,e=0.,te=0.;
    for(int i=0;i<10;i++){vec3 q=vec3(p.x,0.,p.y)+Rr*t;float k=sdf(q.xz);float hh=k<2.?-1.:texture2D(uH,(q.xz-uHb.xy)/uHb.zw).r;
      float k2=smoothstep(-2.,14.+t*.05,hh-q.y);if(k2>e){e=k2;te=t;}t*=1.85;}
    if(e>0.){vec3 land=texture2D(uC2,clamp((p+Rr.xz*te*1.15-uE2.xy)/uE2.zw,0.,1.)).rgb*mix(.36,.06,uDusk);land=mix(land,vec3(.30,.32,.35),uSn*.55*(1.-uDusk*.8));land*=mix(vec3(1.),vec3(.7,.95,1.25),uDusk)*max(uDay,.03+.08*uMl);land=mix(land,uHaze,1.-exp(-pow((te+D)*uFog,2.)));rc=mix(rc,land,e*.9);}
    vec3 deep=mix(vec3(.003,.024,.032),vec3(.003,.024,.027),no),shal=vec3(.028,.094,.084);
    float lit=(.45+.7*max(uSun.y,.2))*max(uDay,.05+.12*uMl);vec3 body=mix(deep,shal,smoothstep(-26.,0.,s))*lit*(uSunC*.5+.5);
    body+=vec3(.006,.026,.03)*max(0.,wav(p,uT).x+.2)*(1.-far)*lit;
    rc=mix(rc,vec3(.5,.43,.45)*uDay*(.6+.55*dot(rc,vec3(.33))),uDusk*.5);vec3 c3=mix(body,rc,F*(1.-.18*uDusk));
    /* blue water leans toward teal, as in the style guide; sunset light and gray storm water have little blue in them and stay as they are */
    c3*=mix(vec3(1.),TEAL,clamp((c3.b-c3.r)/max(c3.b,.0001)*1.25,0.,1.));
    vec3 H=normalize(V+uSun);float g=(1.-.8*uDusk)*(1.-.94*uWx)*pow(max(dot(N,H),0.),420.)*5.+pow(max(dot(N,H),0.),60.)*.12;c3+=uSunC*g*(1.-far*.4);
    float fo=texture2D(uN,p/13.+uT*.01).z,ed=smoothstep(-4.5,-.3,s+sin(uT*.9+fo*9.)*1.6);
    c3=mix(c3,vec3(.8,.84,.82)*(lit*.8+.2*max(uDay,.05+.12*uMl)),ed*smoothstep(.3,.8,fo*.6+texture2D(uN,p/3.7-uT*.02).z*.4)*.6);
    if(uSA.x>0.){ /* whitecaps: broken white along the tops of the big seas, streaks behind them, and small breaking waves between */
      float top=smoothstep(.35,2.1,sq.x+dot(sq.yz,uSt[0].xy)*4.),back=smoothstep(-.6,1.6,sq.x);vec2 d=uSt[0].xy,q=vec2(dot(p,d)-uT*5.,p.x*d.y-p.y*d.x);
      float w1=texture2D(uN,q/vec2(13.,34.)).z,w2=texture2D(uN,q/vec2(3.1,5.7)+.3).z,w4=texture2D(uN,q/vec2(1.1,1.7)+.7).z,w3=texture2D(uN,q/vec2(8.3,15.)+.6).z;
      /* fine is the lace in the foam; near the camera it breaks every patch into flecks and strands */
      float fine=mix(w2*.55+w4*.45,.5,smoothstep(40.,260.,D)),cap=smoothstep(.54,.7,w1*.45+fine*.3+top*.3)*(.3+.7*top)+smoothstep(.6,.72,w3*.62+fine*.34)*(.25+.5*back);
      cap*=mix(.25+1.1*smoothstep(.38,.66,fine),1.,smoothstep(60.,300.,D));cap=mix(cap,.05+top*.38,smoothstep(220.,800.,D));
      c3=mix(c3,vec3(.70,.75,.77)*max(uDay,.05+.12*uMl)*(.55+.45*fine*1.4),clamp(cap,0.,1.)*.82);c3=c3*(1.-.25*(1.-back)*(1.-far));}
    c3=mix(c3,mix(uHor,uHaze,.45),1.-exp(-pow(D*uFog,2.)));c3*=1.+uFl*.5;gl_FragColor=vec4(c3,1.);`+END+`}`}));
  water.frustumCulled=false;scene.add(water);}

Object.assign(waterU,{uC2:{value:null},uE2:{value:new THREE.Vector4()}});
function halfTex(o,w,h){const t=new THREE.DataTexture(o,w,h,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
/* ground color from USGS aerial photos: 5 m near the race, 24 m around it, 120 m far away */
const PH={uC1:{value:null},uC2:{value:null},uC3:{value:null},uE1:{value:new THREE.Vector4()},uE2:{value:new THREE.Vector4()},uE3:{value:new THREE.Vector4()},uOff:{value:new THREE.Vector2()},uRk:{value:null}}; // uRk: rock detail taken from a photo of the cliffs by Jones Bay
photo('rock.jpg').then(t=>{t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;PH.uRk.value=t});
async function photo(f){const m=await createImageBitmap(new Blob([await bytes(f)],{type:'image/jpeg'}),{imageOrientation:'none'}),t=new THREE.Texture(m);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
const PHGL=`uniform sampler2D uC1,uC2,uC3;uniform vec4 uE1,uE2,uE3;uniform vec2 uOff;
  vec3 photo(vec2 p){vec2 a=(p-uE1.xy)/uE1.zw,b=(p-uE2.xy)/uE2.zw,c=(p+uOff+vec2(66060.,82860.))/vec2(132000.,159600.);vec2 da=min(a,1.-a),db=min(b,1.-b);
    vec3 r=texture2D(uC3,clamp(c,0.,1.)).rgb;r=mix(r,texture2D(uC2,clamp(b,0.,1.)).rgb,smoothstep(0.,.05,min(db.x,db.y)));return mix(r,texture2D(uC1,(p-uE3.xy)/uE3.zw).rgb,smoothstep(0.,.06,min(da.x,da.y)));}`;
function setMaps(){PH.uE1.value.set(...REG.color);PH.uE3.value.copy(PH.uE1.value);PH.uE2.value.set(...REG.colormid);waterU.uE2.value.copy(PH.uE2.value);waterU.uC2.value=PH.uC2.value;PH.uOff.value.set(REG.ox,REG.oz);waterU.uSD.value=NOWR.tSD;waterU.uO.value.set(OX,OZ,GW*CELL,GH*CELL);const m=REG.mid;waterU.uH.value=NOWR.tH;waterU.uHb.value.set(m[0]-12,m[1]-12,MID.w*24,MID.h*24);
  setDam()}
function setDam(){if(REG.k==='dam'||LK){waterU.uDa.value.set(DAM.A[0]-REG.ox,DAM.A[1]-REG.oz);waterU.uDb.value.set(DAM.B[0]-REG.ox,DAM.B[1]-REG.oz)}else waterU.uDb.value.set(-1e9,0);U.uNo.value=NO;U.uWS.value.set(...WS)}

/* ---------- terrain tiles ---------- */
const glc=h=>{const c=col(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const landMat=new THREE.MeshLambertMaterial();
const backMat=new THREE.MeshLambertMaterial();
const dress=back=>s=>{s.uniforms.uNo=U.uNo;s.uniforms.uDusk=U.uDusk;s.uniforms.uSn=U.uSn;s.uniforms.uJR=U.uJR;s.uniforms.uWS=U.uWS;Object.assign(s.uniforms,PH);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vQ;attribute float wood,shore;varying float vF,vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vQ=normal;vF=wood;vS=shore;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vP,vQ;varying float vF,vS;uniform float uNo;uniform vec2 uWS;${PHGL}float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <clipping_planes_pars_fragment>',`#include <clipping_planes_pars_fragment>
  uniform sampler2D uRk;uniform float uDusk,uSn;uniform vec2 uJR;float gRo;vec3 gB;
  /* rock height in x and its slope in world space in yzw, projected from the three sides; image rows run downward, so y is flipped */
  vec4 rk(float s,vec2 o,vec3 w){vec3 a=texture2D(uRk,vec2(vP.z,-vP.y)/s+o).rgb-.5,b=texture2D(uRk,vP.xz/s+o).rgb-.5,c=texture2D(uRk,vec2(vP.x,-vP.y)/s+o).rgb-.5;return vec4(a.r*w.x+b.r*w.y+c.r*w.z,b.g*w.y+c.g*w.z,-a.b*w.x-c.b*w.z,a.g*w.x+b.b*w.y);}`)
  .replace('#include <color_fragment>',(back?'if(distance(vP.xz,cameraPosition.xz)<4150.)discard;':'')+`{vec3 n=normalize(vQ);float far=distance(vP,cameraPosition),k1=exp(-far/350.),k2=exp(-far/1500.);
    float a=ns(vP.xz/90.)*.7+ns(vP.xz/31.)*.3,b=mix(.5,ns(vP.xz/12.),k2),e=mix(.5,ns(vP.xz/1.3)*.6+ns(vP.xz/.45)*.4,k1);
    vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec4 r0=rk(46.,vec2(0.),w),r1=rk(173.,vec2(.37,.21),w),r2=rk(9.5,vec2(.6,.13),w),r3=rk(610.,vec2(.11,.7),w);
    float slab=1.-smoothstep(130.,260.,length(vP.xz-uJR)),nr=mix(.3,1.,smoothstep(40.,320.,far)); // slab: the smooth granite headland; nr: the largest patterns blur up close, so they fade there
    float gRk=(r0.x*mix(.75,.6,nr)+(r1.x*.85+r3.x*.55)*nr+r2.x*.5*k1)*(1.-.45*slab);gB=(r0.yzw*1.1+r1.yzw*1.5*nr+r2.yzw*.9*k1+r3.yzw*1.2*nr)*(1.-.4*slab);
    vec3 ph=photo(vP.xz+(vec2(ns(vP.xz/3.),ns(vP.zx/3.+9.))-.5)*5.*k1);float lum=dot(ph,vec3(.3,.5,.2)),warm=(ph.r-ph.b)/(ph.r+.02);
    float sl=1.-n.y,grn=smoothstep(.0,.03,ph.g-ph.r);
    /* bare rock: anything steep, and gentler ground that is gray in the aerial photo */
    gRo=clamp(smoothstep(.09,.2,sl+(b-.5)*.05-gRk*.2)+smoothstep(.5,.3,warm+gRk*.2)*smoothstep(.01,.06,sl)*(1.-grn),0.,1.)*(1.-uNo*.35);
    vec3 g=mix(vec3(lum),ph,.92)*vec3(1.,.95,.85)*.84*(.72+.56*e)*mix(1.,.84+.32*b,k2)*(1.+gRk*.3);
    vec3 rock=mix(vec3(lum),ph,.3)*.34+vec3(.082,.079,.076);rock=mix(rock,vec3(.36,.325,.275),(1.-smoothstep(110.,260.,length(vP.xz-uWS)+(a-.5)*80.))*.7);rock=mix(rock,vec3(.2,.17,.142),slab*.75);rock*=max(.14,1.+gRk*1.9);
    g=mix(g,rock,gRo);g=mix(g,vec3(.028,.036,.026),smoothstep(.12,.6,vF)*smoothstep(2300.,3200.,far)*.8);
    vec3 sand=(mix(ph,vec3(lum),.4)*.7+vec3(.06,.052,.04))*(.85+.3*e);float fl=(1.-smoothstep(.08,.3,sl))*(1.-slab);g=mix(g,sand,vS*fl*(1.-smoothstep(1.,2.6,vP.y+(b-.5)*1.4))*.85);g*=mix(1.,mix(mix(.28,.6,fl),1.,smoothstep(.15,mix(1.5,.7,fl),vP.y+(b-.5)*.5)),vS);
    float gl=dot(g,vec3(.3,.5,.2));g=mix(g,vec3(.78,.96,1.16)*gl*.8,uDusk*.62);
    /* snow lies on level ground, thinner on slopes and under trees, and not at the waterline */
    if(uSn>0.){float hold=(1.-smoothstep(.10,.34,sl+(b-.5)*.12+gRk*.1))*(1.-.45*smoothstep(.2,.7,vF)*smoothstep(1500.,3000.,far));float cov=smoothstep(.62-uSn*.75,.95-uSn*.45,hold*(.72+.4*a)+e*.12)*smoothstep(1.4,3.2,vP.y+b);g=mix(g,vec3(.70,.74,.80)*(.88+.16*e),cov*min(1.,uSn*1.3)*.94);gRo*=1.-cov*.8;}
    diffuseColor.rgb=g;}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  normal=normalize(normal-(viewMatrix*vec4(gB*gRo*mix(2.1,1.,uDusk),0.)).xyz);`)};
landMat.onBeforeCompile=dress(false);backMat.onBeforeCompile=dress(true);backMat.customProgramCacheKey=()=>'back';
const TILE=500,LOD=[90,40,18,8],IDX=LOD.map(n=>{const m=n+3,a=[];for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const k=j*m+i;a.push(k,k+m,k+1,k+1,k+m,k+m+1)}return new THREE.Uint16BufferAttribute(a,1)});
let dens=1;const tiles=new Map(),M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),UP=V3(0,1,0);
function merge(list){const p=[],n=[],c=[];for(let[g,hex]of list){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const k=col(hex);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(k.r,k.g,k.b)}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return o}
const cone=(r,h,y,s,dx=0)=>{const g=new THREE.ConeGeometry(r,h,s);g.translate(dx,y,0);return g};
const op=(r,h,y,s,dx=0)=>{const g=new THREE.ConeGeometry(r,h,s,1,true);g.translate(dx,y,0);return g};
const pineG=merge([[new THREE.CylinderGeometry(.25,.45,6,3,1,true).translate(0,3,0),'#5d4334'],[op(2.5,4.6,6.9,5),'#3a4531'],[op(2.1,4.4,9.4,5,.15),'#445138'],[op(1.45,4,12,4,-.1),'#525f42']]),pineFar=merge([[op(2.3,10.5,8.7,4),'#465239']]);
const sageG=merge([[new THREE.IcosahedronGeometry(1,0).scale(1.2,.7,1).translate(0,.4,0),'#6d6c50'],[new THREE.IcosahedronGeometry(.7,0).scale(1,.8,1.1).translate(.9,.3,.5),'#7f7a58']]);
const rockG=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+vn(x*1.7+9,z*1.7+y*2.3)*.5;p.setXYZ(i,x*k*1.15,y*k*.8,z*k)}return merge([[g,'#57504a']])})();
const plantMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function makeTile(cx,cz,l){
  const x0=cx*TILE,z0=cz*TILE,n=LOD[l],m=n+3,st=TILE/n;let mn=1e9,mx=-1e9;
  for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){const d=sd(x0+i*TILE/4,z0+j*TILE/4);mn=Math.min(mn,d);mx=Math.max(mx,d)}
  if(mx<-75&&mx>-999)return null;
  const hs=new Float32Array(m*m),p=new Float32Array(m*m*3),q=new Float32Array(m*m*3),wd=new Float32Array(m*m),sh=new Float32Array(m*m);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++)hs[j*m+i]=height(x0+(i-1)*st,z0+(j-1)*st);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=clamp(i,1,n+1),b=clamp(j,1,n+1),k=(j*m+i)*3,c=b*m+a,sk=a!==i||b!==j;
    p[k]=(a-1)*st;p[k+1]=hs[c]-(sk?40:0);p[k+2]=(b-1)*st;const nx=hs[c-1]-hs[c+1],nz=hs[c-m]-hs[c+m],ny=2*st,L=Math.hypot(nx,ny,nz);q[k]=nx/L;q[k+1]=ny/L;q[k+2]=nz/L;const X=x0+p[k],Z=z0+p[k+2];wd[k/3]=woods(X,Z);sh[k/3]=sstep(34,16,sd(X,Z))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('wood',new THREE.BufferAttribute(wd,1));g.setAttribute('shore',new THREE.BufferAttribute(sh,1));g.setIndex(IDX[l]);g.computeBoundingSphere();
  const o=new THREE.Group();o.position.set(x0,0,z0);o.add(new THREE.Mesh(g,landMat));o.userData.g=g;
  if(l<3){const r=rng(cx*7919+cz*104729),T=[],S=[],K=[],at=(x,z)=>{const i=clamp(Math.floor((x-x0)/st),0,n-1)+1,j=clamp(Math.floor((z-z0)/st),0,n-1)+1,c=j*m+i;return[hs[c],(hs[c]-hs[c+1]),(hs[c]-hs[c+m]),wd[c]]};
    /* one pass over the 10 m cells of the canopy map: as many trees as it takes to cover that share of the ground, thinned with distance */
    let sum=0;const cells=[];for(let j=5;j<TILE;j+=10)for(let i=5;i<TILE;i+=10){const[m,u,v]=canopyAt(x0+i,z0+j),q=(v|0)*m.w+(u|0),c=m.o[q];if(c<.02)continue;const h=clamp(m.t[q],3.5,42),n=c*100/(.075*h*h+4);sum+=n;cells.push(i,j,h,n)}
    const thin=Math.max([1.25,2.6,7][l],sum/([3000,1700,800][l]*dens)),wide=Math.min(1.9,Math.sqrt(thin)*.92);
    for(let q=0;q<cells.length;q+=4){let n=cells[q+3]/thin;n=(n|0)+(r()<n%1?1:0);while(n-->0){const x=x0+cells[q]+(r()-.5)*10,z=z0+cells[q+1]+(r()-.5)*10,w=r();if(sd(x,z)<3)continue;const y=height(x,z);if(y<.5)continue;T.push([x,y-.5,z,cells[q+2]*(.62+w*.4)/13.9,wide*(.9+r()*.25)])}}
    if(l===0)for(let i=0;i<900*(1-north()*.6);i++){const x=x0+r()*TILE,z=z0+r()*TILE,w=r(),a=at(x,z);if(Math.hypot(a[1],a[2])>st*.6||sd(x,z)<5)continue;const y=height(x,z);if(y<1.6)continue;S.push([x,y,z,.5+w*.8])}
    if(l===0)for(let i=0;i<300;i++){const x=x0+r()*TILE,z=z0+r()*TILE,w=r(),q=r(),a=at(x,z),g=Math.hypot(a[1],a[2])/st,d=sd(x,z);if(d<-1||(d>26&&g<.55)||(d<26&&q>.6))continue;const y=height(x,z);if(y<-6||Math.hypot(x-WS[0],z-WS[1])<230)continue;K.push([x,y-.45,z,.25+w*w*(g>.55?1.7:.9)])}

    for(const[L,G]of[[T,l?pineFar:pineG],[S,sageG],[K,rockG]])if(L.length){const im=new THREE.InstancedMesh(G,plantMat,L.length),c=new THREE.Color();L.forEach((t,i)=>{QQ.setFromAxisAngle(UP,t[0]*7);{const f=t[4]||1;M4.compose(V3(t[0]-x0,t[1],t[2]-z0),QQ,V3(t[3]*f,t[3]*(t[4]?1:1+Math.abs(t[2]%1)*.25),t[3]*f))};im.setMatrixAt(i,M4);im.setColorAt(i,c.setScalar(.78+((t[0]*13)%1+1)%1*.4))});im.computeBoundingSphere();o.add(im)}}
  return o}
let queue=[],lastT='';
function dropTile(t){if(t.o){scene.remove(t.o);t.o.userData.g.dispose();t.o.children.forEach(c=>c.isInstancedMesh&&c.dispose())}}
const RAD=9;
function streamLand(pts,ms){const C=pts.map(p=>[Math.floor(p.x/TILE),Math.floor(p.z/TILE)]),q=pts.length>2?.6:1,key=C.join('|')+q; // small pictures need less detail
 
  if(key!==lastT){lastT=key;queue=[];const want=new Map();for(const[cx,cz]of C)for(let j=-RAD;j<=RAD;j++)for(let i=-RAD;i<=RAD;i++){const d=Math.hypot(i,j);if(d>RAD+.3)continue;const k=(cx+i)+','+(cz+j);if(!want.has(k)||want.get(k)[0]>d)want.set(k,[d,cx+i,cz+j])}
    for(const[k,[d,i,j]]of want){const l=d<1.6*q?0:d<3.4*q?1:d<6*q?2:3,t=tiles.get(k);if(!t||t.l!==l)queue.push([d,i,j,l,k])}
    for(const[k,t]of tiles)if(!want.has(k)){dropTile(t);tiles.delete(k)}queue.sort((a,b)=>b[0]-a[0])}
  const t0=performance.now();while(queue.length&&performance.now()-t0<ms){const[,i,j,l,k]=queue.pop(),o=makeTile(i,j,l),old=tiles.get(k);if(old)dropTile(old);if(o)scene.add(o);tiles.set(k,{o,l})}}
/* the hills beyond the tiles, out to about 25 km */
let back=null;function buildBack(){if(back){scene.remove(back);back.geometry.dispose()}const n=210,st=250,m=n+1,p=new Float32Array(m*m*3),q=new Float32Array(m*m*3),w=new Float32Array(m*m),o=new Float32Array(m*m),Y=(i,j)=>farY((i-n/2)*st,(j-n/2)*st);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const k=j*m+i,x=(i-n/2)*st,z=(j-n/2)*st,y=Y(i,j),a=Y(i-1,j)-Y(i+1,j),b=Y(i,j-1)-Y(i,j+1),L=Math.hypot(a,2*st,b);p.set([x,y-16,z],k*3);q.set([a/L,2*st/L,b/L],k*3);w[k]=woods(x,z)}
  const ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*m+i;ix.push(k,k+m,k+1,k+1,k+m,k+m+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('wood',new THREE.BufferAttribute(w,1));g.setAttribute('shore',new THREE.BufferAttribute(o,1));g.setIndex(ix);back=new THREE.Mesh(g,backMat);back.frustumCulled=false;scene.add(back)}

/* ---------- landmarks ---------- */
const lam=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),bx=(w,h,d,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:lam(c));m.position.set(x,y,z);return m};
const solids=[],marks=[],ferries=[];
function textMat(txt,bg,fg,w=1024,h=128){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`800 ${h*.78}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h*.54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide})}
function houseboat(x,z,h,seed=0){const g=new THREE.Group(),c=['#2f6f9a','#b5482f','#3c7a5a','#8a6a3a'][seed%4],w='#f3efe4';
  g.add(bx(1.1,1,15,'#c9ccca',-2,.2,0),bx(1.1,1,15,'#c9ccca',2,.2,0),bx(5.8,.3,16,'#d8d2c2',0,.85,0),bx(4.8,2.7,10.5,w,0,2.35,.4),bx(4.9,.8,10.6,'#28454d',0,2.75,.4),bx(5.6,.22,14,c,0,3.85,0),bx(.1,.9,13.6,w,-2.7,4.4,0),bx(.1,.9,13.6,w,2.7,4.4,0),bx(3.6,.12,3.4,c,0,6.2,-2),bx(.12,2.2,.12,w,-1.6,5,-3.5),bx(.12,2.2,.12,w,1.6,5,-3.5),bx(.12,2.2,.12,w,-1.6,5,-.5),bx(.12,2.2,.12,w,1.6,5,-.5));
  const s=bx(1,.15,6,'#e8c33d',2.1,2.7,6.6);s.rotation.x=.75;g.add(s);g.position.set(x,0,z);g.rotation.y=h;return g}
function place(o,s,off,face=0){const p=along(s,off);o.position.set(p.x,o.position.y,p.z);o.rotation.y=p.h+face;marks.push(o);scene.add(o);o.visible=false;return p}
const spot=(la,lo)=>({x:(lo+118.4)*111320*Math.cos(48.3*Math.PI/180)-REG.ox,z:(48.3-la)*111200-REG.oz});
/* walk from a point on land or water to the nearest shore; n points out to the water */
function toShore(p,depth=4){let{x,z}=p;for(let i=0;i<400;i++){const d=sd(x,z),nx=sd(x+6,z)-sd(x-6,z),nz=sd(x,z+6)-sd(x,z-6),l=Math.hypot(nx,nz)||1,e=clamp(d+depth,-12,12);x-=nx/l*e;z-=nz/l*e;if(Math.abs(e)<.5||(i>390&&Math.abs(e)<4))return{x,z,nx:-nx/l,nz:-nz/l}}return null}
/* a floating dock between two real positions, boats along both sides; roof: covered slips */
function dock(la0,lo0,la1,lo1,roof,seed=1){const a=spot(la0,lo0),b=spot(la1,lo1),L=Math.hypot(b.x-a.x,b.z-a.z),g=new THREE.Group(),r=rng(seed*77),n=Math.max(2,Math.round(L/9));g.add(bx(L,.5,2.4,'#a99a80',0,.85,0));
  g.userData.lamps=[];for(let i=0;i<n;i+=2)g.userData.lamps.push([-L/2+(i+.5)*L/n,3.4,0,3.4]);for(let i=0;i<n;i++)for(const k of[-1,1]){const x=-L/2+(i+.5)*L/n;g.add(bx(.9,.4,10,'#a99a80',x-L/n/2,.8,k*6));if(r()<.25)continue;const c=['#f4f2ec','#e9e6dd','#c9483a','#2f5f8a','#f4f2ec'][r()*5|0];if(roof||r()<.7)g.add(bx(2.4,1,7.5,c,x,.7,k*6.4),bx(1.9,.8,2.6,'#2b3c42',x,1.5,k*6));else{const h=houseboat(x,k*10,k>0?0:Math.PI,(r()*4)|0);h.scale.setScalar(.85);g.add(h)}}
  if(roof)for(const k of[-1,1]){g.add(bx(L,.25,11.5,roof,0,4.7,k*6.4));for(let i=0;i<=n;i+=2)g.add(bx(.2,4,.2,'#d8d8d4',-L/2+i*L/n,2.7,k*11.6))}
  g.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);g.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);scene.add(g);marks.push(g);const m=Math.max(1,Math.round(L/16));for(let i=0;i<m;i++){const t=(i+.5)/m;solids.push({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),r:12})}}
/* buildings: [lat, lon, length, width, height, wall, roof, heading in degrees] */
function house(la,lo,L,W,H,wall,roof,deg=0){const p=spot(la,lo),y=height(p.x,p.z),g=new THREE.Group();if(sd(p.x,p.z)<4)return;g.add(bx(L,H+1.5,W,wall,0,H/2-.5,0));const r=new THREE.Mesh(new THREE.CylinderGeometry(.02,W*.78,W*.34,4),lam(roof));r.rotation.y=Math.PI/4;r.scale.set(L/W,1,1);r.position.y=H+W*.17;g.add(r);g.position.set(p.x,y,p.z);g.rotation.y=deg*Math.PI/180;g.userData.home=true;g.userData.lamps=[[L*.22,H*.5,W/2+.6,3.6],[-L*.2,H*.5,-W/2-.6,3.6]];scene.add(g);marks.push(g)}
function homes(n,la0,lo0,la1,lo1,seed){const r=rng(seed);for(let i=0;i<n;i++)house(lerp(la0,la1,r()),lerp(lo0,lo1,r()),11+r()*7,8+r()*3,3.2+r()*1.4,['#efeae0','#d9cfbd','#b9c4c4','#e6ddc8'][r()*4|0],['#8c8a86','#a8a29a','#6d5b50','#d9d6cf'][r()*4|0],(r()*4|0)*90+r()*14)}
/* a steel truss bridge between two real points; p: distance of each pier from the middle */
function bridge(la0,lo0,la1,lo1,c,p,Y,top,w=9.5){const a=spot(la0,lo0),b=spot(la1,lo1),L=Math.hypot(b.x-a.x,b.z-a.z),h=-Math.atan2(b.z-a.z,b.x-a.x),g=new THREE.Group(),m=lam(c),n=Math.round(L/32)*2,x0=(a.x+b.x)/2,z0=(a.z+b.z)/2;g.add(bx(L+90,1.8,w,'#8d8a80',0,Y,0));
  const beam=(x1,y1,x2,y2,z)=>{const q=bx(Math.hypot(x2-x1,y2-y1),1.1,1,m,(x1+x2)/2,(y1+y2)/2,z);q.rotation.z=Math.atan2(y2-y1,x2-x1);g.add(q)},lo=x=>Y-1-(top-Y)*.72*Math.exp(-(((Math.abs(x)-p)/(L*.08))**2));
  for(const z of[-w/2,w/2])for(let i=0;i<n;i++){const u=-L/2+i*L/n,v=u+L/n;beam(u,top,v,top,z);beam(u,lo(u),v,lo(v),z);beam(u,lo(u),u,top,z);i%2?beam(u,top,v,lo(v),z):beam(u,lo(u),v,top,z)}for(let i=0;i<=n;i++)g.add(bx(1,1,w,m,-L/2+i*L/n,top,0));
  g.position.set(x0,0,z0);g.rotation.y=h;scene.add(g);marks.push(g);for(const o of[-p,p]){g.add(bx(8,60,13,'#b9b2a2',o,Y-44,0));solids.push({x:x0+Math.cos(h)*o,z:z0-Math.sin(h)*o,r:8})}}
/* a line of floats strung through real points, bowed between them */
function boom(P){const G0=new THREE.CylinderGeometry(.55,.55,3.2,8).rotateZ(Math.PI/2),L=[];for(let i=0;i<P.length-1;i++){const a=spot(...P[i]),b=spot(...P[i+1]),l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.round(l/5),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;for(let k=0;k<n;k++){const t=k/n,s=Math.sin(t*Math.PI)*l*.07;L.push([lerp(a.x,b.x,t)+nx*s,lerp(a.z,b.z,t)+nz*s,-Math.atan2(b.z-a.z,b.x-a.x)]);if(k%2===0)solids.push({x:lerp(a.x,b.x,t)+nx*s,z:lerp(a.z,b.z,t)+nz*s,r:3})}}
  const m=new THREE.InstancedMesh(G0,lam('#e8772a'),L.length);L.forEach((q,i)=>{QQ.setFromAxisAngle(UP,q[2]);M4.compose(V3(q[0],.25,q[1]),QQ,V3(1,1,1));m.setMatrixAt(i,M4)});m.computeBoundingSphere();m.frustumCulled=false;const g=new THREE.Group();g.position.set(L[0][0],0,L[0][1]);m.position.set(-L[0][0],0,-L[0][1]);g.add(m);scene.add(g);marks.push(g)}
function clearMarks(){for(const m of marks)scene.remove(m);marks.length=ferries.length=solids.length=0;JUMP=[]}
function buildMarks(D=REG.k){const O={white:[-10000,44200],jones:[-18100,41000],keller:[-18100,41000],jonesbay:[-18100,41000]}[D]||[REG.ox,REG.oz],qx=O[0]-REG.ox,qz=O[1]-REG.oz; // some positions below were measured from the middle of a race area
  // Grand Coulee Dam: the main wall and the angled forebay wall of the third power plant, at true scale. The crest is 21 feet above full pool.
  if(D==='dam'){const c=lam('#cfc7b4'),d=lam('#b3ab98'),wall=(L,sp)=>{const g=new THREE.Group(),s=new THREE.Shape([[0,1.07],[-1.6,1.07],[-1.6,-2],[-16,-20],[-24,-34],[0,-34]].map(p=>new THREE.Vector2(...p))),e=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});e.rotateY(-Math.PI/2);e.translate(L/2,0,0);g.add(new THREE.Mesh(e,c));
      g.children[0].material=new THREE.MeshLambertMaterial({color:'#cfc7b4',side:THREE.DoubleSide});
      const seg=(a,b)=>g.add(bx(b-a,.16,.12,d,(a+b)/2,1.15,.02),bx(b-a,.16,.12,d,(a+b)/2,1.15,-1.6));
      if(!sp){seg(-L/2,L/2);return g}
      seg(-L/2,-42);seg(42,L/2);g.add(bx(84,.2,1.5,d,0,1.3,-.8));for(let i=0;i<=11;i++)g.add(bx(.7,1.4,1.7,c,-42+i*7.636,.6,-.75));
      for(let i=0;i<11;i++){g.add(bx(6.9,.5,.2,'#5b6b66',-38.2+i*7.636,.1,.1));const a=new THREE.Mesh(new THREE.TorusGeometry(3.45,.16,4,14,Math.PI),d);a.scale.y=.33;a.position.set(-38.2+i*7.636,.12,.12);g.add(a)}
      for(const x of[-46,46])g.add(bx(1.7,3,1.9,c,x,2.4,-.8),bx(1.9,.25,2.1,d,x,4,-.8));for(let x=-L/2+4;x<L/2;x+=6)if(Math.abs(x)>49)g.add(bx(.07,.8,.07,d,x,1.6,-.8));return g};
    /* the parts above are drawn in units of 6 m */
    const mid=(p,q)=>[(p[0]+q[0])/2-REG.ox,(p[1]+q[1])/2-REG.oz],m1=mid(DAM.A,DAM.B),m2=mid(DAM.B,DAM.C),a=wall(196,1),b=wall(68,0);a.position.set(m1[0],0,m1[1]);a.rotation.y=DAM.h;b.position.set(m2[0],0,m2[1]);b.rotation.y=Math.atan2(62,23);for(const g of[a,b]){g.scale.setScalar(6);scene.add(g);marks.push(g)}
    const t=new THREE.Mesh(new THREE.PlaneGeometry(3600,5600),new THREE.MeshLambertMaterial({color:'#2f6f78'}));t.rotation.x=-Math.PI/2;t.position.set(-42660-REG.ox,-96.7,35300-REG.oz);scene.add(t);marks.push(t);for(const[la,lo,L,W,H,deg]of[[47.9562,-118.9861,230,32,42,11.5],[47.9574,-118.9772,230,32,42,11.5],[47.9585,-118.9750,300,45,50,70]]){const q=spot(la,lo),g=bx(L,H,W,'#ded8c8',q.x,-97+H/2,q.z);g.rotation.y=deg*Math.PI/180;scene.add(g);marks.push(g)}}
  // ferries
  const ferry=(la,lo,h,name,hull)=>{const g=new THREE.Group(),w='#f4f1e8';g.add(bx(11,1.9,36,hull,0,.6,0),bx(11.6,.4,38,'#59615f',0,1.7,0),bx(.5,1.6,36,w,-5.4,2.5,0),bx(.5,1.6,36,w,5.4,2.5,0),bx(2.4,6,7,w,-4.6,4.6,0),bx(2.4,6,7,w,4.6,4.6,0),bx(12,.6,8,w,0,7.8,0),bx(4.6,2.8,4.6,w,0,9.4,0),bx(4.7,1.1,4.7,'#23424a',0,9.8,0),bx(5.4,.3,5.4,hull,0,11,0),bx(.2,4,.2,w,0,13,0));
    [['#b33a2a',-2,-10],['#e9e4d4',2,-8],['#3a688c',-2,9],['#55702f',2,11]].forEach(([c,x,z])=>g.add(bx(1.9,.8,4.4,c,x,2.6,z),bx(1.6,.7,2.2,'#26383c',x,3.3,z)));for(const k of[-1,1]){const r=bx(8,.3,6,'#59615f',0,2.4,k*20);r.rotation.x=-k*.35;g.add(r)}
    const n=new THREE.Mesh(new THREE.PlaneGeometry(13,1.3),textMat(name,hull,'#fff',1024,102));n.position.set(5.55,.75,0);n.rotation.y=Math.PI/2;g.add(n);const n2=n.clone();n2.position.x=-5.55;n2.rotation.y=-Math.PI/2;g.add(n2);
    g.userData.moves=true;g.userData.lamps=[[0,9.8,2.6,5],[0,9.8,-2.6,5],[-5.6,3.6,12,4],[5.6,3.6,12,4],[-5.6,3.6,-12,4],[5.6,3.6,-12,4]];g.visible=false;scene.add(g);marks.push(g);const e=spot(la,lo);e.h=h;e.tx=-Math.sin(h);e.tz=-Math.cos(h);let a=20,b=20;while(a<1500&&sd(e.x-e.tz*a,e.z+e.tx*a)<-7)a+=2;while(b<1500&&sd(e.x+e.tz*b,e.z-e.tx*b)<-7)b+=2;const f={g,e,a:a-20,b:b-20,r:12,x:0,z:0};ferries.push(f);
    for(const[k,q]of[[1,a],[-1,b]]){const l=bx(9,.8,22,'#a49b8a',0,.9,0);l.position.set(e.x-e.tz*(q+5)*k,.9,e.z+e.tx*(q+5)*k);l.rotation.y=e.h+Math.PI/2;scene.add(l);l.visible=false;marks.push(l)}};
  const BL='#3d62c4',LB='#4f8fae';
  if(D==='gifford')ferry(48.2779,-118.1456,.304,'COLUMBIAN PRINCESS','#2f5f8a');
  if(D==='jones'||D==='keller'){ferry(47.93376,-118.6915,-1.35,'M/V SANPOIL','#1f6b57');dock(47.92719,-118.69503,47.9275,-118.6938,BL,3);dock(47.9264,-118.6932,47.927,-118.6932,'',4);dock(47.9265,-118.6927,47.9271,-118.6926,'',5);dock(47.92675,-118.6967,47.9269,-118.6956,'',6);homes(12,47.9285,-118.6893,47.9257,-118.6872,8)}
  if(D==='fort'){dock(47.85478,-118.34268,47.85445,-118.3416,BL,3);dock(47.85428,-118.3426,47.8541,-118.3415,'',4);dock(47.85443,-118.34094,47.85447,-118.3403,'',5);dock(47.85336,-118.3412,47.853,-118.34075,'',6);homes(110,47.8531,-118.3449,47.8496,-118.3405,9);
    // Two Rivers marina
    dock(47.90547,-118.32258,47.90547,-118.32087,'',11);dock(47.90504,-118.32241,47.90504,-118.32078,BL,12);dock(47.90461,-118.32241,47.90461,-118.32078,BL,13);dock(47.9042,-118.32241,47.9042,-118.32078,BL,14);dock(47.90377,-118.32241,47.90377,-118.32069,BL,15);dock(47.90288,-118.32232,47.90271,-118.32069,'',16);
    // Highway 25 over the Spokane arm
    bridge(47.90803,-118.31928,47.90832,-118.31563,'#7f9a90',62,24,38);
    // Fort Spokane as it is today: a brick guardhouse, a stable and a long white building on open grass
    house(47.9035,-118.3061,34,13,5,'#a5553c','#6d4a3a',22);house(47.90404,-118.30847,14,9,4.5,'#b8674a','#6d4a3a',22);house(47.90656,-118.30705,44,17,5,'#f0ede4','#e4e2dc',-55)}
  if(D==='white'){let bst=null; // people climbing and jumping off the headland near Sterling Point
    for(let a=0;a<6.283;a+=.05)for(const[cx,cz]of[[2830+qx,2610+qz],[2880+qx,2610+qz],[2925+qx,2610+qz]]){const c=Math.cos(a),s=Math.sin(a);if(s<.45)continue;let d=10,l=0;while(d<120&&height(cx+c*d,cz+s*d)>7)d+=1;l=d;while(d<150&&sd(cx+c*d,cz+s*d)>-5)d+=1;if(d>=150||l<=10)continue;if(!bst||d-l<bst.g)bst={g:d-l,x:cx+c*l,z:cz+s*l,wx:cx+c*d,wz:cz+s*d,c,s}}
    if(bst){const G=TILE/LOD[0],top=(x,z)=>{const u=x/G,v=z/G,i=Math.floor(u),j=Math.floor(v);return lerp(lerp(height(i*G,j*G),height(i*G+G,j*G),u-i),lerp(height(i*G,j*G+G),height(i*G+G,j*G+G),u-i),v-j)},man=(skin,k)=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.62,3,8),lam(skin)),q=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.28,3,8),lam(k)),h=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),lam(skin)),l=bx(.34,.8,.2,skin,0,.4,0);b.position.y=1.15;q.position.y=.85;h.position.y=1.85;g.add(b,q,h,l);g.scale.setScalar(1.5);scene.add(g);marks.push(g);return g};
      [['#b98260','#2f5fa8',4,4],['#d9a988','#c23a2a',7,-6],['#a06a48','#e0a52a',15,1],['#c99270','#2f8f6a',2,9]].forEach(([a,b,k,o])=>{const g=man(a,b),x=bst.x-bst.c*k-bst.s*o,z=bst.z-bst.s*k+bst.c*o;g.position.set(x,Math.max(.3,top(x,z)),z);g.rotation.y=a.length+k});
      JUMP=[0,1].map(i=>({...bst,g:man(i?'#d9a988':'#b98260',i?'#7a3f9a':'#e26a1f'),o:i*5.3,y:top(bst.x,bst.z)}))}}
  if(D==='kettle'){dock(48.59805,-118.12267,48.59765,-118.12172,LB,3);dock(48.59867,-118.1234,48.59872,-118.1228,'',4);bridge(48.62621,-118.11956,48.62524,-118.11521,'#7c9a8c',91.5,26,44);bridge(48.62643,-118.11937,48.6257,-118.11515,'#8c4a35',91.5,26,44,7);homes(24,48.6264,-118.1238,48.6244,-118.1217,12);homes(16,48.603,-118.1185,48.5985,-118.1172,13)}
  if(D==='dam')boom([[47.94812,-118.98674],[47.94884,-118.98452],[47.94961,-118.98276],[47.95004,-118.98064],[47.95068,-118.97863],[47.95134,-118.97667],[47.9518,-118.97475],[47.95245,-118.97283]]);
  // Jones Bay: boat ramp, dock and tents at the campground
  if(D==='jones'||D==='jonesbay'){const t=new THREE.Group(),y=height(2092+qx,-72+qz);t.position.set(2092+qx,y-1.3,-72+qz);t.scale.set(1.25,.72,1.25);t.add(new THREE.Mesh(merge([[new THREE.CylinderGeometry(.28,.45,5,6).translate(0,2.5,0),'#5d4334'],...[[0,8.6,0,2.6],[1.9,7.2,.4,2.1],[-1.8,6.9,-.5,2.2],[.3,6.2,1.7,1.9],[-.4,10.6,.2,1.7],[1.2,9.9,-.8,1.5]].map(([a,b,c,q])=>[new THREE.IcosahedronGeometry(q,1).scale(1,.72,1).translate(a,b,c),'#3f4b36'])]),plantMat));scene.add(t);marks.push(t)} // the lone pine on the island west of the cliffs
  if(D==='jones'||D==='jonesbay'){const c=toShore(spot(47.9206,-118.5823),3);if(c){const g=new THREE.Group();g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(-c.nx,-c.nz);g.add(bx(2.4,.4,26,'#b59a72',5,.8,-12),bx(10,.4,2.4,'#b59a72',9,.8,-24),bx(6,.5,22,'#a49b8a',-6,.2,4));scene.add(g);marks.push(g);
    [['#d9782e',-14,34],['#3f7f8f',4,40],['#c9b23a',18,36],['#7a5a9a',-4,54],['#b8452f',24,52],['#4f7a4a',-22,50]].forEach(([k,a,b])=>{const x=c.x-c.nz*a-c.nx*b,z=c.z+c.nx*a-c.nz*b,t=new THREE.Mesh(new THREE.ConeGeometry(2.3,2.2,4),lam(k));t.position.set(x,height(x,z)+.9,z);t.rotation.y=a;scene.add(t);marks.push(t)})}}
}
/* ---------- loading a region ---------- */
/* everything one region needs, kept in memory so going back to it is instant */
const KEEP=matchMedia('(pointer:coarse)').matches?2:5,STORE=new Map();let NOWR=null,farP=null;
const farMaps=()=>farP||(farP=Promise.all([photo('far_color.jpg').then(t=>{PH.uC3.value=t}),canopy('far_trees.png').then(q=>{TF=q}),heights('far.png',4).then(m=>{FAR=m})]).catch(e=>{farP=null;throw e}));
/* phones and tablets unpack only two courses at a time, but keep the small downloaded files of each, so a course can be chosen without waiting for the network */
const FILES_=['.json','_fine.png','_mid.png','_trees.png','_treesmid.png','_color.jpg','_colormid.jpg'];
const keepRaw=k=>Promise.all(FILES_.map(e=>{const f=k+e;let p=RAW.get(f);if(!p){p=fetch_(f);RAW.set(f,p);p.catch(()=>RAW.delete(f))}return p}));
let fetching=false;async function fetchAhead(){if(fetching||KEEP>=5||(navigator.connection&&navigator.connection.saveData))return;fetching=true;for(const r of REGIONS)if(r.k!=='lake'){try{await keepRaw(r.k)}catch(e){fetching=false;return}}}
function regionData(k){let p=STORE.get(k);if(p){STORE.delete(k);STORE.set(k,p);return p}
  if(KEEP<5)keepRaw(k).catch(()=>{});
  p=(async()=>{const J=bytes(k+'.json').then(b=>JSON.parse(new TextDecoder().decode(b))),[j,S,f,m,tn,tm,c1,c2]=await Promise.all([J,J.then(j=>job('shore',{rings:j.rings,CELL})),heights(k+'_fine.png',8),heights(k+'_mid.png',8,true),canopy(k+'_trees.png'),canopy(k+'_treesmid.png'),photo(k+'_color.jpg'),photo(k+'_colormid.jpg'),farMaps()]);
    return{k,j,S,f,m,tn,tm,c1,c2,tSD:halfTex(S.half,S.GW,S.GH),tH:halfTex(m.half,m.w,m.h)}})();
  STORE.set(k,p);p.catch(()=>STORE.delete(k));
  for(const q of [...STORE.keys()])if(STORE.size>KEEP&&q!==k&&(!NOWR||q!==NOWR.k)){const o=STORE.get(q);STORE.delete(q);o.then(d=>{if(d!==NOWR)for(const t of[d.c1,d.c2,d.tSD,d.tH])t.dispose()},()=>{})}
  return p}
/* load region i and show it; ok() says whether it is still the one wanted by the time it arrives */
async function loadRegion(i,ok){const k=REGIONS[i].k;if(k==='lake')return loadLake(ok);if(REG&&REG.k===k)return true;const d=await regionData(k);if(ok&&!ok())return false;if(LK)leaveLake();
  for(const t of tiles.values())dropTile(t);tiles.clear();lastT='';queue=[];clearMarks();NOWR=d;const j=d.j;REG=Object.assign(j,{k,down:!!REGIONS[i].down});FINE=d.f;MID=d.m;TN=d.tn;TM=d.tm;PH.uC1.value=d.c1;PH.uC2.value=d.c2;({SD,OX,OZ,GW,GH}=d.S);PN=j.path.length/2;NO=sstep(47.86,48.35,j.lat);const w=spot(47.8954,-118.5444);WS=[w.x,w.z];if(k==='white')U.uJR.value.set(2860,2600);else U.uJR.value.set(1e9,1e9);SHOREP=null;
  setMaps();buildBack();buildMarks();linkFerries();return true}
/* fetch the other regions one at a time while nobody is waiting */
async function loadAhead(idle){if(!WK||KEEP<5||(navigator.connection&&navigator.connection.saveData))return;for(const r of REGIONS){if(r.k==='lake')continue;while(!idle())await new Promise(q=>setTimeout(q,700));if(!STORE.has(r.k))try{await regionData(r.k)}catch(e){}await new Promise(q=>setTimeout(q,250))}}
let SHOREP=null;
let JUMP=[];
function updateMarks(pts,t){for(const m of marks)m.visible=pts.some(p=>Math.hypot(m.position.x-p.x,m.position.z-p.z)<9000);
  for(const j of JUMP){const u=(t+j.o)%10.6,w=1.75,k=(u-3)/w,g=j.g,px=-j.s*(j.o?2.4:0),pz=j.c*(j.o?2.4:0);g.rotation.y=Math.atan2(j.c,j.s); // wait, leap, splash, climb out
    if(u<3){g.position.set(j.x+px,j.y,j.z+pz);g.rotation.x=0;j.w=0}else if(k<1){g.position.set(lerp(j.x,j.wx,k)+px,lerp(j.y,-1,k)+k*(1-k)*11,lerp(j.z,j.wz,k)+pz);g.rotation.x=j.o?k*6.28:k*.4}
    else{g.visible=false;if(!j.w){j.w=1;if(pts.some(p=>Math.hypot(p.x-j.wx,p.z-j.wz)<900))for(let i=0;i<34;i++)puff(j.wx+px+rnd(1),.3,j.wz+pz+rnd(1),rnd(2.6),5+Math.random()*8,rnd(2.6),1.6)}}}
  for(const f of ferries){const P=(f.a+f.b)/9,w=(t/P)%2,k=w<1?sstep(.08,.92,w):1-sstep(.08,.92,w-1),o=lerp(-f.b,f.a,k);f.x=f.e.x-f.e.tz*o;f.z=f.e.z+f.e.tx*o;f.o=o;f.g.position.set(f.x,.25+(STORM?wave(f.x,f.z,t)*.45:Math.sin(t)*.08),f.z);if(STORM)f.g.rotation.z=Math.sin(t*.8)*.035;else f.g.rotation.z=0;f.g.rotation.y=f.e.h+Math.PI/2}}
