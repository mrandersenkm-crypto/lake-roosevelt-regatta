/* Things that launch boats, the sense of speed, and aiming. */

/* ---------- floating ramps ---------- */
const RW=14,RL=17,RH=3.7,ramps=[],swells=[];
const rampTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');g.fillStyle='#f3ead2';g.fillRect(0,0,128,160);g.fillStyle='#e8622a';for(let i=0;i<3;i++){const y=118-i*48;g.beginPath();g.moveTo(14,y+22);g.lineTo(64,y-14);g.lineTo(114,y+22);g.lineTo(114,y+2);g.lineTo(64,y-34);g.lineTo(14,y+2);g.fill()}g.fillStyle='#1f4a54';g.fillRect(0,0,6,160);g.fillRect(122,0,6,160);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:'#2a2418'})})();
function rampMesh(){const g=new THREE.Group(),deck=new THREE.Mesh(new THREE.PlaneGeometry(RW,Math.hypot(RL,RH)),rampTex);deck.rotation.x=-Math.PI/2+Math.atan2(RH,RL);deck.position.y=RH/2+.12;g.add(deck);
  const s=new THREE.Shape([[RL/2,-.4],[RL/2,.05],[-RL/2,RH],[-RL/2,-.4]].map(p=>new THREE.Vector2(...p))),e=new THREE.ExtrudeGeometry(s,{depth:RW,bevelEnabled:false});e.rotateY(-Math.PI/2);e.translate(RW/2,0,0);const b=new THREE.Mesh(e,lam('#1f4a54'));g.add(b);
  for(const x of[-RW/2,RW/2]){g.add(bx(1,1.1,RL,'#e8b23a',x,.1,0),bx(.16,4.2,.16,'#f3ead2',x,RH+2,-RL/2+.3),bx(1.5,.9,.06,x<0?'#d9381e':'#e8b23a',x+(x<0?-.8:.8),RH+3.6,-RL/2+.3))}return g}
/* ---------- rolling swells: three ridges that travel toward you ---------- */
const SW=62,swellG=(()=>{const q=new THREE.PlaneGeometry(SW,14,30,14).rotateX(-Math.PI/2),p=q.attributes.position,c=new Float32Array(p.count*3),A=col('#2b8296'),B=col('#ffffff'),k=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=Math.pow(Math.max(0,Math.cos(x/SW*Math.PI)),.5),y=2.9*t*Math.exp(-((z/(z>0?2.2:3.6))**2));p.setY(i,y-.2);k.copy(A).lerp(B,sstep(1.7,2.7,y+(vn(x*.7,z*.7)-.5)*1.1));c.set([k.r,k.g,k.b],i*3)}q.setAttribute('color',new THREE.BufferAttribute(c,3));q.computeVertexNormals();return q})();
const swellM=new THREE.MeshPhongMaterial({vertexColors:true,shininess:110,specular:'#9ab',transparent:true,opacity:.92,side:THREE.DoubleSide});
function clearAir(){for(const r of ramps)scene.remove(r.g);for(const w of swells)for(const m of w.m)scene.remove(m);ramps.length=swells.length=0}
function layAir(C,r,keep){if(!keep)clearAir();const finishS=C.b*STEP;if(STORM)return; // the seas do the launching
  const open=(s,o,m)=>{const p=along(s,o);return sd(p.x,p.z)<-m&&!solids.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r+22)&&!ferries.some(f=>s-f.rs>-230&&s-f.rs<60)};
  const race=!roam(),spots=[];if(race)gates.forEach((g,i)=>{if(i&&gates[i-1])spots.push(gates[i-1].s+(g.s-gates[i-1].s)*.3)});else for(let s=(C.a+30)*STEP;s<finishS-200;s+=420)spots.push(s);
  spots.forEach((s,i)=>{if(i%2===0){for(const k of r()<.5?[-15,15,0]:[15,-15,0]){const o=lineOff(s)+k;if(!open(s,o,13)||!open(s+70,o,13)||!open(s+150,lineOff(s+150)+k*.4,12))continue;const p=along(s,o),g=rampMesh();g.position.set(p.x,0,p.z);g.rotation.y=p.h;scene.add(g);ramps.push({g,s,x:p.x,z:p.z,h:p.h,fx:-Math.sin(p.h),fz:-Math.cos(p.h)});break}}
    else if(i%4===1){const o=lineOff(s);if(!open(s,o,30)||!open(s-90,lineOff(s-90),30))return;swells.push({s,o,ph:r()*150,m:[0,1,2].map(()=>{const m=new THREE.Mesh(swellG,swellM);m.renderOrder=1;scene.add(m);return m}),at:[]})}})}
function moveAir(){for(const w of swells){const near=humans.some(h=>Math.abs(h.s-w.s)<1300);w.at.length=0;w.m.forEach((m,i)=>{m.visible=near;const u=((T*11+w.ph)%150)/150,s=w.s+45-u*110+i*24,k=Math.min(1,u*7,(1-u)*7),p=along(s,w.o);w.at.push({x:p.x,z:p.z,tx:p.tx,tz:p.tz,k});if(near){m.position.set(p.x,wave(p.x,p.z,T)-.15-(1-k)*2.6,p.z);m.rotation.y=p.h;m.scale.y=Math.max(.05,k)}})}
  for(const r of ramps){r.g.visible=nearH(r.x,r.z,1100);r.g.position.y=wave(r.x,r.z,T)*.35}}
/* called from Boat.step after the boat has moved */
function launch(b,dt){const v=Math.hypot(b.vx,b.vz);
  /* storm: climbing the face of a sea and running out of water at the top */
  if(STORM){const w=wave(b.x,b.z,T);if(b.air&&(b.fly||b.y-w>1.9)){b.wl=null;b.wm=0;return}const q=b.wl==null||!dt?0:(w-b.wl)/dt;b.wl=w;b.wm=Math.max((b.wm||0)*Math.exp(-dt*2.5),q);
    if(b.wm>7&&q<b.wm*.35&&w>.9&&v>17&&!(b.hopW>T)&&state==='race'){b.vy=clamp(b.wm*.72-1,4,13);b.y=Math.max(b.y+.3,w+1.35);b.air=true;b.fly=1;b.hopW=T+2.1;if(nearH(b.x,b.z,160))for(let i=0;i<14;i++)puff(b.x+rnd(1.6),b.y,b.z+rnd(1.6),b.vx*.45+rnd(5),4+Math.random()*6,b.vz*.45+rnd(5),1.2);if(b.human)thud(b.wm);b.wm=0}return}
  for(const r of ramps){const dx=b.x-r.x,dz=b.z-r.z;if(dx*dx+dz*dz>260)continue;const f=dx*r.fx+dz*r.fz,q=dx*-r.fz+dz*r.fx,up=b.vx*r.fx+b.vz*r.fz;if(Math.abs(q)>RW/2+.7||Math.abs(f)>RL/2+1)continue;
    if(up>7&&(b.onR===r||f<-RL/2+5)){b.onR=r;const y=clamp((f+RL/2)/RL)*RH+.35;b.y=Math.max(b.y,y);b.vy=Math.max(b.vy,up*RH/RL);if(f>RL/2-1.6){b.vy=Math.min(19,3+up*.185);b.air=true;b.y=Math.max(b.y,RH+.6);b.onR=null;b.fly=1;if(b.human)slide(260,760,.35)}return}
    if(b.onR===r&&up>0)return;if(b.y<RH){const e=(RW/2+.7-Math.abs(q))*(q<0?-1:1);b.x+=-r.fz*e;b.z+=r.fx*e;b.vx*=1-dt*2;b.vz*=1-dt*2}return}
  b.onR=null;if(b.air||b.hopW>T||v<20)return;
  for(const w of swells)for(const c of w.at){if(c.k<.5)continue;const dx=b.x-c.x,dz=b.z-c.z;if(dx*dx+dz*dz>900)continue;const f=dx*c.tx+dz*c.tz,q=dx*-c.tz+dz*c.tx;if(Math.abs(f)<2.8&&Math.abs(q)<SW*.42){const a=Math.abs(b.vx*c.tx+b.vz*c.tz);if(a<14)continue;b.y+=1.6*c.k;b.vy=(3+a*.105)*c.k;b.air=true;b.fly=1;b.hopW=T+.7;if(b.human){thud(8);splash(b.x,b.z,14)}return}}}

/* ---------- streaks that rush past the camera ---------- */
const SK=80,skM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false,fog:false}),SK);skM.frustumCulled=false;skM.renderOrder=5;scene.add(skM);const skQ=new THREE.Quaternion(),skV=V3(),skS=V3();
function drawStreaks(b){const v=Math.hypot(b.vx,b.vz),k=still||state==='menu'?0:clamp((v-30)/50),lit=clamp((LUX.day-.12)/.7);skM.visible=k>0&&lit>0;/* these are plain white, so they fade out with the daylight */if(!skM.visible)return;b.sk=b.sk||Array.from({length:SK},()=>({x:1e9,y:0,z:0}));const ux=b.vx/v,uz=b.vz/v,cx=cam.position.x,cz=cam.position.z,L=v*.05;skM.material.opacity=(.2+.38*k)*lit;skQ.setFromAxisAngle(UP,Math.atan2(ux,uz));
  b.sk.forEach((p,i)=>{const dx=p.x-cx,dz=p.z-cz;let f=dx*ux+dz*uz,q=dx*-uz+dz*ux;if(f<-2||f>130||Math.abs(q)>42){const s=Math.random()<.5?-1:1;f=p.x>1e8?Math.random()*110:70+Math.random()*50;q=s*(6+Math.random()*30);p.x=cx+ux*f-uz*q;p.z=cz+uz*f+ux*q;p.y=Math.random()<.75?.4+Math.random()*.7:1+Math.random()*6}
    const w=i<SK*k?.05*clamp((130-f)/50)*clamp((f+2)/12):0;M4.compose(skV.set(p.x,p.y,p.z),skQ,skS.set(w,w,L));skM.setMatrixAt(i,M4)});skM.instanceMatrix.needsUpdate=true}

/* ---------- aiming: the nearest boat in front is marked, and thrown things steer toward it ---------- */
const markTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const[w,s]of[[17,'#1d1410'],[10,'#ffd23d']]){g.strokeStyle=s;g.lineWidth=w;for(let i=0;i<4;i++){g.beginPath();g.arc(64,64,48,i*Math.PI/2+.28,(i+1)*Math.PI/2-.28);g.stroke()}g.fillStyle=s;g.beginPath();g.moveTo(64,64-(w>12?18:12));g.arc(64,64,w>12?9:5,0,7);g.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const lockS=new THREE.Sprite(new THREE.SpriteMaterial({map:markTex,depthTest:false,transparent:true,fog:false,toneMapped:false}));lockS.renderOrder=9;lockS.visible=false;scene.add(lockS);
const throwable=b=>b.item==='apples'||b.item==='cooler', RANGE=()=>150+70*SPD;
function targets(b,back){return boats.filter(o=>o!==b&&o.active&&!o.done).map(o=>{const x=o.x-b.x,z=o.z-b.z,d=Math.hypot(x,z)||1,c=(x*b.fx+z*b.fz)/d*(back?-1:1);return{o,d,c}}).filter(t=>t.d<RANGE()&&t.c>.72).sort((p,q)=>p.d*(2.2-p.c)-q.d*(2.2-q.c))}
function aim(b){if(!goofy()||!throwable(b)||b.roll_>0||b.auto){b.lock=null;b.pickT=null;return}
  if(b.pickT){const d=Math.hypot(b.pickT.x-b.x,b.pickT.z-b.z);if(!b.pickT.active||b.pickT.done||d>RANGE()*1.25)b.pickT=null}
  const down=K[b.hi].d,L=down?targets(b,1):targets(b);if(!L.length&&!down)L.push(...targets(b,1));if(b.pickT){b.lock=b.pickT;return}
  const cur=L.find(t=>t.o===b.lock);b.lock=cur&&L[0].d*1.25>cur.d?b.lock:L[0]?L[0].o:null}
/* Q (or each player's own key) moves the mark to the next boat */
function nextTarget(p){if(M&&M.rescue)return rescueNext();const b=humans[p];if(!b||!b.lock)return;const L=[...targets(b),...targets(b,1)].map(t=>t.o);if(L.length<2)return;b.pickT=L[(L.indexOf(b.lock)+1)%L.length];beep(1100,.05)}
function drawLock(b){const t=b.lock,on=t&&state==='race';lockS.visible=!!on;if(!on)return;const d=Math.hypot(t.x-cam.position.x,t.z-cam.position.z),s=Math.max(6,d*.085)*(1+Math.sin(T*9)*.07);lockS.position.set(t.x,t.y+1.6,t.z);lockS.scale.set(s,s,1);lockS.material.rotation=T*1.6}
/* tap or click a boat to throw at it */
const PJ=new THREE.Vector3();
canvas.addEventListener('pointerdown',e=>{if(!goofy()||state!=='race')return;const i=humans.findIndex((_,j)=>{const v=pane(j);return e.clientX>=v.x&&e.clientX<v.x+v.w&&e.clientY>=v.y&&e.clientY<v.y+v.h}),b=humans[i],v=b&&pane(i);if(!b||b.auto||!throwable(b)||b.roll_>0)return;
  withYou(b,()=>camera(0));cam.updateMatrixWorld();let best=null,bd=90;for(const o of boats){if(o===b||!o.active||o.done||Math.hypot(o.x-b.x,o.z-b.z)>RANGE()*1.3)continue;PJ.set(o.x,o.y+1,o.z).project(cam);if(PJ.z>1)continue;const d=Math.hypot(v.x+(PJ.x+1)/2*v.w-e.clientX,v.y+(1-PJ.y)/2*v.h-e.clientY);if(d<bd){bd=d;best=o}}
  if(best){b.lock=best;useItem(b,false,best)}});
