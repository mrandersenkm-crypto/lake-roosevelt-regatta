/* Boat models, handling, wakes and spray. */
const BOATS=[
  {id:'runabout',name:'Runabout',note:'Balanced',top:50,acc:15,turn:1.15,grip:2.1,len:9,bars:[.72,.72]},
  {id:'hydro',name:'Hydroplane',note:'Fastest, wide turns',top:55,acc:13.5,turn:.94,grip:1.45,len:10,bars:[1,.42]},
  {id:'jet',name:'Jet sled',note:'Quick and tight',top:47,acc:20,turn:1.42,grip:3,len:8.4,bars:[.5,1]},
  {id:'skiff',name:'Classic aluminum',note:'Steady all-rounder',top:48.5,acc:17,turn:1.25,grip:2.5,len:8.6,bars:[.62,.84]},
  {id:'police',name:'Police boat',note:'Quick to speed up',top:49,acc:19,turn:1.08,grip:2.3,len:9.4,bars:[.68,.62],eye:[2.4,3.1]},
  /* mass: how hard it is to push aside, and how little a log slows it */
  {id:'trawler',name:'Fishing trawler',note:'Slow and hard to push',top:46,acc:12.5,turn:1.02,grip:2.7,len:10.6,bars:[.42,.52],mass:2.6,view:[3.2,1.9],eye:[5.4,3.9],shade:[5.8,15]}];
/* how fast everything goes; set from the menu */
let SPD=1.35;
const phong=(c,sh=70,sp='#666')=>new THREE.MeshPhongMaterial({color:c,shininess:sh,specular:sp,side:THREE.DoubleSide});
const PAINT=[['#d9381e','#f5ecd8','#f5ecd8'],['#1f5fa8','#f2c230','#f2c230'],['#2c7a4b','#f4f1e4','#e8e4d4'],['#efb21e','#1d2b30','#1d2b30'],['#6b3b8c','#e9e2f0','#d8c7ea'],['#f1efe6','#d8602a','#d8602a'],
  /* four more for Jailbreak, which has up to ten boats */['#17918f','#f6ecd6','#f6ecd6'],['#d6568f','#fbeef4','#fbeef4'],['#7a4b2a','#f0c878','#f0c878'],['#86b830','#1f3420','#1f3420']];
const HUES=['Red','Blue','Green','Yellow','Purple','Cream','Teal','Pink','Brown','Lime'];
/* built boats are kept for reuse. When many colors have been tried, the ones not on the water are let go */
function spareBodies(){const K=Object.keys(BODIES);if(K.length<26)return;const S=new Set(boats.map(b=>b.body));for(const k of K)if(!S.has(BODIES[k])){BODIES[k].traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()});delete BODIES[k]}}
const NAMES=['You','Dot','Walt','June','Hank','Marge','Otis','Pearl','Gus','Fern'];

/* ---------- wake ribbon ---------- */
const WAKE=64;const wakeMat=new THREE.ShaderMaterial({uniforms:waterU,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide,
  vertexShader:WAVEGL+`attribute vec3 k;varying vec3 vK;varying vec3 vW;uniform float uT;void main(){vK=k;vec3 p=position;float D=distance(cameraPosition,p);p.y=wav(p.xz,uT).x*(1.-smoothstep(120.,420.,D))+stm(p.xz,uT).x*(1.-smoothstep(350.,800.,D))+.1+D*.0035;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 vK,vW;uniform sampler2D uN;uniform float uT,uFog,uDay,uMl;uniform vec3 uSun,uSunC,uHor;void main(){float a=vK.y,e=abs(vK.x);float n=texture2D(uN,vW.xz/9.).z*.6+texture2D(uN,vW.xz/3.1).z*.4;
   float fr=texture2D(uN,vW.xz/1.3+n).z;n=mix(n,fr,.3);float core=(1.-smoothstep(.0,.5,e))*(1.-smoothstep(.0,.62,a));float arm=smoothstep(.6,.86,e)*(1.-smoothstep(.86,1.,e))*(1.-smoothstep(.12,.75,a));
   float f=max(core*1.1,arm*.72)+(1.-e)*.12*(1.-a);f=smoothstep(n*1.15,n*1.15+.6,f)*vK.z*(1.-a*.7);vec3 c=vec3(.86,.9,.88)*max(uDay,.07+.16*uMl)*(.45+.55*max(uSun.y,.25))*(uSunC*.55+.5);float D=distance(cameraPosition,vW);c=mix(c,uHor,1.-exp(-pow(D*uFog,2.)));gl_FragColor=vec4(c,f*.85);`+END+`}`});
class Wake{constructor(){this.p=[];const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(WAKE*6),3));g.setAttribute('k',new THREE.BufferAttribute(new Float32Array(WAKE*6),3));const ix=[];for(let i=0;i<WAKE-1;i++){const o=i*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}g.setIndex(ix);this.m=new THREE.Mesh(g,wakeMat);this.m.frustumCulled=false;this.m.renderOrder=2;scene.add(this.m)}
  add(x,z,h,sp,dt,air){for(const q of this.p)q.a+=dt/5.2;const l=this.p[0];if(!l||Math.hypot(l.x-x,l.z-z)>3.4){this.p.unshift({x,z,c:Math.cos(h),s:-Math.sin(h),a:0,v:air?0:clamp(sp/22)});if(this.p.length>WAKE-1)this.p.pop()}
    const P=this.g.attributes.position.array,K=this.g.attributes.k.array,put=(i,x,z,c,s,a,v)=>{const w=1.5+a*15,o=i*6;P[o]=x-c*w;P[o+2]=z-s*w;P[o+3]=x+c*w;P[o+5]=z+s*w;K[o]=-1;K[o+3]=1;K[o+1]=K[o+4]=a;K[o+2]=K[o+5]=v};
    put(0,x,z,Math.cos(h),-Math.sin(h),0,air?0:clamp(sp/22));let e=this.p[this.p.length-1];for(let i=1;i<WAKE;i++){const q=this.p[i-1]||e;put(i,q.x,q.z,q.c,q.s,Math.min(q.a,1),i>this.p.length-1||q.a>1?0:q.v)}
    this.g.attributes.position.needsUpdate=this.g.attributes.k.needsUpdate=true}
  clear(){this.p=[]}}

/* ---------- spray ---------- */
const SN=3600,sp={i:0,p:new Float32Array(SN*3),v:new Float32Array(SN*3),l:new Float32Array(SN*2)};
const spG=new THREE.BufferGeometry();spG.setAttribute('position',new THREE.BufferAttribute(sp.p,3));spG.setAttribute('l',new THREE.BufferAttribute(sp.l,2));
const spray=new THREE.Points(spG,new THREE.ShaderMaterial({uniforms:Object.assign({uPx:{value:600}},U),transparent:true,depthWrite:false,vertexShader:`attribute vec2 l;varying float a;uniform float uPx;void main(){a=l.x;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=l.x<=0.?0.:min(l.y*(1.7-l.x)*uPx*.62/-m.z,70.);a*=smoothstep(3.,11.,-m.z);}`,
  fragmentShader:`varying float a;uniform float uDay,uMl;uniform vec3 uSun,uSunC;void main(){float d=length(gl_PointCoord-.5);float f=smoothstep(.5,.18,d)*min(a*1.2,1.)*.42;if(f<.01)discard;gl_FragColor=vec4(vec3(.9,.94,.94)*max(uDay,.09+.18*uMl)*(.5+.5*max(uSun.y,.3))*(uSunC*.5+.55),f);`+END+`}`}));
spray.frustumCulled=false;spray.renderOrder=3;scene.add(spray);
function puff(x,y,z,vx,vy,vz,s){const i=sp.i=(sp.i+1)%SN,o=i*3;sp.p[o]=x;sp.p[o+1]=y;sp.p[o+2]=z;sp.v[o]=vx;sp.v[o+1]=vy;sp.v[o+2]=vz;sp.l[i*2]=1;sp.l[i*2+1]=s}
function stepSpray(dt){for(let i=0;i<SN;i++){if(sp.l[i*2]<=0)continue;const o=i*3;sp.l[i*2]-=dt*1.15;sp.v[o+1]-=15*dt;for(let k=0;k<3;k++)sp.p[o+k]+=sp.v[o+k]*dt;if(sp.p[o+1]<-.5)sp.l[i*2]=0}spG.attributes.position.needsUpdate=spG.attributes.l.needsUpdate=true}
const rnd=(a=1)=>(Math.random()-.5)*2*a;

/* ---------- a boat in the water ---------- */
class Boat{
  constructor(n){this.n=n;this.wake=new Wake();this.mesh=new THREE.Group();scene.add(this.mesh)}
  fit(type){this.t=BOATS[type];if(this.body){this.mesh.remove(this.body);if(this.man)this.body.remove(this.man)}const c=this.c??this.n,k=this.t.id+this.n+'c'+c+'v'+SEE.cv;this.body=BODIES[k];if(!this.body){spareBodies();this.body=BODIES[k]=buildBoat(this.t.id,...(c===5&&/skiff|police/.test(this.t.id)?['#d8602a','#f1efe6','#f1efe6']:PAINT[c]),this.n)}this.mesh.add(this.body);
    if(!this.shade){this.shade=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),shadeM());scene.add(this.shade)}{const q=this.t.shade||(type===1?[6.4,13]:[4.6,11.4]);this.shade.scale.set(q[0],1,q[1])}}
  put(s,off){const p=along(s,off);Object.assign(this,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,y:0,vy:0,st:0,idx:Math.round(s/STEP),s,boost:.4,on:false,air:false,roll:0,pitch:0,gate:0,done:0,hit:0,streak:0,pts:0,got:0,won:0,wide:0,wideAt:-1,lev:0,th:0,airT:0,fly:0,onR:null,hopW:0,lock:null,pickT:null,skill:1,off:0,stuck:0});this.wake.clear();this.draw(0)}
  get fx(){return-Math.sin(this.h)} get fz(){return-Math.cos(this.h)}
  get v(){return this.vx*this.fx+this.vz*this.fz}
  track(wide){let b=1e9,bi=this.idx;for(let i=Math.max(0,this.idx-(wide?90:4));i<=Math.min(PN-1,this.idx+(wide?90:8));i++){const d=(PX(i)-this.x)**2+(PZ(i)-this.z)**2;if(d<b){b=d;bi=i}}this.idx=bi;const p=along(bi*STEP);this.s=bi*STEP+clamp((this.x-p.x)*p.tx+(this.z-p.z)*p.tz,-STEP,STEP);this.lat=-(this.x-p.x)*p.tz+(this.z-p.z)*p.tx;this.ph=p.h}
  step(dt,thr,steer,boost,t){
    if(this.spin>0){this.spin=Math.max(0,this.spin-dt);thr=0;steer=0;boost=false;const k=1-this.spin/this.spin0;this.spinA=k*k*(3-2*k)*6.2832*this.turns}else this.spinA=0;
    const T=this.t,fx=this.fx,fz=this.fz;let vf=this.vx*fx+this.vz*fz,vs=this.vx*-fz+this.vz*fx;
    this.on=boost&&this.boost>.01&&thr>0&&(this.on||this.boost>.08);if(this.on)this.boost=Math.max(0,this.boost-dt*.27);
    const mod=this.mod||1,top=T.top*SPD*this.skill*(this.on?1.27:1)*mod,acc=T.acc*SPD*(this.on?1.9:1)*(mod>1?2.6:1);
    if(!this.air){vf+=acc*(thr>0?thr:thr*1.1)*dt;vf-=(thr<0&&vf<0?.35:acc/(top*top))*vf*Math.abs(vf)*dt+vf*(thr===0?.35:.0)*dt;}
    if(vf>top)vf-=(vf-top)*1.6*dt;
    this.st+=(steer-this.st)*Math.min(1,dt*7);const bite=Math.max(clamp(Math.abs(vf)/11),thr?.6:0)*(1-.34*clamp(vf/T.top/SPD)),ease=1+(vf>10?.32*(1-clamp(thr)):0),dh=this.st*T.turn*Math.pow(SPD,.6)*bite*ease*(this.air?STORM?.5:.25:1)*(vf<-1||(thr<0&&vf<1)?-1:1)*dt;this.h+=dh;
    vs+=vf*Math.sin(dh);vf*=Math.cos(dh);vf-=Math.abs(this.st)*vf*.05*dt;vs*=Math.exp(-T.grip*Math.pow(SPD,.5)*(this.air?.1:1)*dt);this.drift=Math.abs(vs);
    const gx=this.fx,gz=this.fz;this.vx=gx*vf-gz*vs;this.vz=gz*vf+gx*vs;this.x+=this.vx*dt;this.z+=this.vz*dt;this.hit=Math.max(0,this.hit-dt);
    launch(this,dt);
    // shore
    const m=-3.2,d=sd(this.x,this.z);if(d>m){const nx=sd(this.x+4,this.z)-sd(this.x-4,this.z),nz=sd(this.x,this.z+4)-sd(this.x,this.z-4),l=Math.hypot(nx,nz)||1,ux=nx/l,uz=nz/l,q=this.vx*ux+this.vz*uz;this.x-=ux*(d-m);this.z-=uz*(d-m);if(q>0){if(q>9&&!this.hit){this.hit=.6;this.bump=q}this.vx-=ux*q*1.35;this.vz-=uz*q*1.35;const k=1-Math.min(.5,q*.012);this.vx*=k;this.vz*=k}this.fend(ux,uz,thr,dt)}
    for(const o of solids.concat(ferries)){const dx=this.x-o.x,dz=this.z-o.z;if(Math.abs(dx)>40||Math.abs(dz)>40)continue;const l=Math.hypot(dx,dz),r=o.r+2.2;if(l<r){const ux=dx/l,uz=dz/l,q=this.vx*ux+this.vz*uz;this.x=o.x+ux*r;this.z=o.z+uz*r;if(q<0){if(q<-8&&!this.hit){this.hit=.6;this.bump=-q}this.vx-=ux*q*1.4;this.vz-=uz*q*1.4;this.vx*=.8;this.vz*=.8}this.fend(-ux,-uz,thr,dt)}}
    // ride height
    const L=T.len*.38,wy=wave(this.x,this.z,t),wf=wave(this.x+gx*L,this.z+gz*L,t),wb=wave(this.x-gx*L,this.z-gz*L,t),pl=clamp(vf/26)*.5,ty=this.onR?-9:(wy+wf+wb)/3+pl;
    if(this.onR){}else if(this.y>ty+(this.fly?.42:.42+.53*Math.min(1,SEA*3))){this.air=true;this.vy-=(STORM?25:20)*dt}else{if(this.air&&this.vy<-3.5)this.slam=-this.vy;this.air=false;this.fly=0;this.vy+=((ty-this.y)*70-this.vy*(STORM?11:7))*dt}if(!this.onR)this.y+=this.vy*dt;if(this.y<ty-.8){this.y=ty-.8;this.vy=Math.max(0,this.vy)}
    const tp=Math.atan2(wf-wb,2*L)+clamp(vf/20)*.055*(1.3-clamp(vf/T.top/SPD)*.55)+(this.on?.035:0)+clamp(this.vy*.022,this.fly?-.3:-.12,this.fly?.38:.14);this.pitch+=(tp-this.pitch)*Math.min(1,dt*8);
    const wr=wave(this.x-gz*1.5,this.z+gx*1.5,t),wl=wave(this.x+gz*1.5,this.z-gx*1.5,t);this.roll+=(this.st*clamp(vf/T.top/SPD)*.36+(wr-wl)*.18-this.roll)*Math.min(1,dt*7);if(STORM&&!this.air&&vf>6)this.h+=clamp((wr-wl)*.5,-.22,.22)*dt; // steep seas push the bow around
    this.track()}
  /* pushing against something (ux,uz points into it): swing the bow along it, toward the course, so the boat slides off */
  fend(ux,uz,thr,dt){this.touch=1.5;if(!(thr>0)||this.fx*ux+this.fz*uz<-.12)return;const p=along(this.s+40);let tx=-uz,tz=ux;const k=(this.fx*tx+this.fz*tz)+(p.tx*tx+p.tz*tz)*1.2;if(k<0){tx=-tx;tz=-tz}
    let a=Math.atan2(-(tx-ux*.25),-(tz-uz*.25))-this.h;a=Math.atan2(Math.sin(a),Math.cos(a));this.h+=clamp(a,-2.2*dt,2.2*dt)}
  draw(dt,near){if(!this.t)return;this.mesh.position.set(this.x,this.y,this.z);this.mesh.rotation.set(this.pitch,this.h+(this.spinA||0),this.roll,'YXZ');const wy=wave(this.x,this.z,T),up=Math.max(0,this.y-wy);this.shade.position.set(this.x,wy+.14,this.z);this.shade.rotation.set(STORM?this.pitch*.8:0,this.h+(this.spinA||0),STORM?this.roll*.8:0,'YXZ');if(this.beam){this.beam.position.set(this.x,wy+.5,this.z);this.beam.rotation.y=this.h+(this.spinA||0)}this.shade.visible=this.mesh.visible&&up<2.2;
    this.body.position.y=this.air?-.1:-.34+.22*clamp(Math.abs(this.v)/16);if(!dt)return;const v=Math.max(0,this.v),b=this.t.len*.4;this.wake.add(this.x-this.fx*b*.2,this.z-this.fz*b*.2,this.h,v,dt,this.air);
    if(near&&!this.air&&v>9){const k=clamp(v/45),fx=this.fx,fz=this.fz,rx=-fz,rz=fx,hyd=this.t.id==='hydro',n=near>1?10:5;
      for(let i=0;i<n;i++){const s=i%2?1:-1,o=-1+rnd(1.5);puff(this.x+rx*s*1.4+fx*o,this.y-.1,this.z+rz*s*1.4+fz*o,this.vx*.45+rx*s*(4+5*k)+rnd(1),2+4.4*k*Math.random(),this.vz*.45+rz*s*(4+5*k)+rnd(1),(.18+.5*Math.random())*k+.1)}
      for(let i=0;i<(hyd?9:4)+(this.on?4:0);i++)puff(this.x-fx*b+rnd(.4),this.y+.1,this.z-fz*b+rnd(.4),this.vx*.5+rnd(1.2),(hyd?8:4.6)*k*(.6+.5*Math.random())+(this.on?3:0),this.vz*.5+rnd(1.2),(hyd?.75:.5)*k*(.5+Math.random())+.1)}}
}
