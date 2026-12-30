/* Mission 2, the ice run. The ice in the cooler at Jones Bay is melting. Fetch bags from the Keller Ferry store, 6 miles each way, before the food goes bad.
   On the way out: logs, houseboats that cross the channel, and sturgeon. On the way back a space pirate wants the ice for his engines. */
const IC={bags:6,ring:21,slow:9,hold:1.8,/* the pirate: height, how hard he can turn, how close the beam has to be */high:9.5,turn:27,near:6.5,hunt:15,rest:14,gap:14};
const FOOD=['potato salad','chicken','hamburger','eggs','cheese'];
/* seconds of ice left at camp. It goes by the boat speed chosen in the menu, so every setting is about as hard */
const iceTime=()=>19200/(48*SPD)*1.1+18;
const longNote=(s,ms=2400)=>{note(s);show(you.el.note,ms,()=>you.el.note.style.opacity=0)};

/* ---------- models ---------- */
const iceM=new THREE.MeshPhongMaterial({color:'#cfeaf5',emissive:'#4d7f96',emissiveIntensity:.35,shininess:120,specular:'#ffffff',transparent:true,opacity:.92});
const iceLabel=(()=>{const m=textMat('ICE','#1f5fa8','#ffffff',256,128);m.side=THREE.FrontSide;return m})();
function iceBag(){const g=new THREE.Group(),b=new THREE.Mesh(rbox(.62,.74,.44,.16),iceM),n=new THREE.Mesh(new THREE.CylinderGeometry(.05,.12,.16,8),iceM);n.position.y=.43;g.add(b,n,bx(.16,.05,.16,'#d9381e',0,.38,0));for(const k of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.44,.24),iceLabel);p.position.set(0,-.02,k*.226);if(k<0)p.rotation.y=Math.PI;g.add(p)}return g}
/* where the bags are stacked in each boat */
const STACK={runabout:[0,1.62,3.3],hydro:[0,1.35,2.5],jet:[0,1.3,2.6],skiff:[0,1.35,2.0],police:[0,1.4,2.2],trawler:[0,1.75,2.9]};
const CLERK={id:'clerk',name:'Clerk',skin:'#d8a283',hairD:'#8e8a84',hairL:'#d6d2ca',beardD:'#8e8a84',beardL:'#d6d2ca',browD:'#7b766f',browL:'#b5b0a7',shirt:'#2c7a4b',iris:'#5f6f78',head:[.42,.47,.42],jaw:1.02,build:[.42,.34],face:'mustache',lid:1.45,wear:'ball',w1:'#d9381e',w2:'#a32814',w3:'#f4efe2',mark:'fish'};
let IX=null;
/* everything this mission needs, built the first time it is played */
function iceKit(){if(IX)return IX;IX={};
  /* camp: the cooler on the end of the dock at Jones Bay */
  {const g=IX.camp=new THREE.Group(),c=toShore(spot(47.9206,-118.5823),3);g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(-c.nx,-c.nz);const k=MAKE.cooler();k.scale.setScalar(.62);k.position.set(9.4,1.5,-24.1);g.add(k);g.add(bx(.7,.55,.6,'#8b6b45',7.2,1.27,-24.2),bx(.7,.55,.6,'#8b6b45',11.7,1.27,-24.2));IX.cooler=k;scene.add(g)}
  /* the store: a floating shop at the marina */
  {const g=IX.store=new THREE.Group();g.position.set(-3850,0,436);g.add(bx(19,.7,12,'#a99a80',0,.55,0));for(const x of[-8.6,0,8.6])for(const z of[-5.6,5.6])g.add(bx(1.1,1.1,1.1,'#2f6f7e',x,.1,z));
    g.add(bx(11,3.9,5.4,'#8a5a3a',2,2.85,2.4),bx(11.8,.35,8.6,'#2f5f4a',2,4.95,1),bx(4.6,1.5,.1,'#1d2b30',.4,2.95,-.32),bx(5,.16,.8,'#d9c49a',.4,2.15,-.6),bx(1.5,2.9,.1,'#efe6cf',5.8,2.35,-.33));for(const x of[-3.6,7.6])g.add(bx(.22,4,.22,'#f1ede0',x,2.9,-3));
    const s=new THREE.Mesh(new THREE.PlaneGeometry(11.6,1.7),textMat('KELLER FERRY STORE','#d9381e','#fff6e0',1024,150));s.position.set(2,6.1,-3.1);s.rotation.y=Math.PI;const s2=s.clone();s2.position.z=-3.16;g.add(s);
    g.add(bx(3.4,1.9,1.5,'#f3f5f4',-6.6,1.85,-.6),bx(3.5,.14,1.6,'#c9d3d6',-6.6,2.86,-.6));const i=new THREE.Mesh(new THREE.PlaneGeometry(3,1.2),textMat('ICE','#1f5fa8','#ffffff',512,200));i.position.set(-6.6,1.9,-1.37);i.rotation.y=Math.PI;g.add(i);for(let k=0;k<4;k++){const b=iceBag();b.position.set(-7.7+k*.74,3.3,-.6);b.rotation.y=Math.PI*(k%2);g.add(b)}
    const m=buildChar(CLERK,true);m.position.set(.6,1.7,.2);g.add(m);IX.clerk=m;g.add(bx(5,1.2,.12,'#6d4a3a',.4,1.5,-.35));scene.add(g)}
  /* the place to stop: a ring on the water and a column of light above it */
  {const g=IX.ring=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#ffd873',fog:false}),l=new THREE.MeshBasicMaterial({color:'#ffd873',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,fog:false}),t=l.clone();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(IC.ring,.4,8,48).rotateX(Math.PI/2),m),new THREE.Mesh(new THREE.CylinderGeometry(IC.ring,IC.ring,7,44,1,true).translate(0,3.5,0),l),new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,150,12,1,true).translate(0,75,0),t));IX.wall=l;IX.beacon=t;scene.add(g)}
  IX.bags=new THREE.Group();for(let i=0;i<IC.bags;i++){const b=iceBag();b.position.set((i%3-1)*.66,i>2?.72:0,(i%2)*.08);b.rotation.y=(i%2?1:-1)*.12;IX.bags.add(b)}
  IX.pir=pirateShip();scene.add(IX.pir);
  IX.beam=new THREE.Mesh(new THREE.CylinderGeometry(.8,IC.near*.8,1,24,1,true).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:'#7dffb0',transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));IX.beam.renderOrder=6;scene.add(IX.beam);
  IX.mines=[0,1,2,3,4,5].map(()=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(1.35,16,12),phong('#3b2a5c',90));g.add(b);const s=new THREE.MeshBasicMaterial({color:'#ff5fd0',fog:false}),ax=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]];for(const a of ax){const q=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),s);q.position.set(a[0]*1.5,a[1]*1.5,a[2]*1.5);g.add(q)}const r=new THREE.Mesh(new THREE.TorusGeometry(2.6,.14,6,28).rotateX(Math.PI/2),s);g.add(r);g.visible=false;scene.add(g);return{g,on:false,x:0,z:0,y:0}});
  return IX}
/* a wooden ship on a ring engine, with a patched sail and its captain under a glass dome. The bow is -z */
function pirateShip(){const g=new THREE.Group(),P=(...a)=>part(g,...a),wood_='#7a4a2c',dk='#4b2c1c',gold='#d9a441',glow_=new THREE.MeshBasicMaterial({color:'#7dffb0',fog:false}),hot=new THREE.MeshBasicMaterial({color:'#ff8a3c',fog:false});g.userData.hot=hot;
  P(mold((x,y,z)=>{const n=z<0?1-.75*Math.pow(-z,2.4):1-.18*z,up=y>0?.12:1;return[x*2.5*n,y*1.7*up+(z<0?.9*Math.pow(-z,3):.75*Math.pow(z,3)),z*6.2]},36,24),wood_);for(const y of[-.35,-.8])P(mold((x,q,z)=>{const n=z<0?1-.75*Math.pow(-z,2.4):1-.18*z;return[x*(2.52-Math.abs(y)*.32)*n,y+q*.07+(z<0?.75*Math.pow(-z,3):.6*Math.pow(z,3)),z*(6.24-Math.abs(y)*.4)]},36,8),dk);
  P(rbox(3.7,1.5,1.7,.2),wood_,0,1.1,5);P(rbox(3.9,.16,1.9,.06),gold,0,1.9,5);
  P(new THREE.TorusGeometry(4.3,.5,10,40).rotateX(Math.PI/2).scale(1,.7,1.25),'#3d4a63',0,-.75,0);P(new THREE.TorusGeometry(4.3,.24,8,40).rotateX(Math.PI/2).scale(1.0,.8,1.25),glow_,0,-1.15,0);for(const k of[-1,1])for(const z of[-2,2])P(rbox(2.3,.2,.4,.08),'#3d4a63',k*3.1,-.6,z);
  for(const k of[-1,1]){P(new THREE.CylinderGeometry(.55,.75,2,14).rotateX(Math.PI/2),'#3d4a63',k*1.2,.2,6.4);P(new THREE.CylinderGeometry(.5,.5,.1,14).rotateX(Math.PI/2),hot,k*1.2,.2,7.42);for(const z of[-1.6,.2,2]){P(new THREE.CylinderGeometry(.2,.26,1.2,10).rotateZ(Math.PI/2),'#2a3040',k*2.6,.42,z)}}
  P(new THREE.CylinderGeometry(.13,.18,8,10),dk,0,4.2,1.7);P(new THREE.CylinderGeometry(.09,.09,6.4,8).rotateZ(Math.PI/2),dk,0,7.3,1.7);P(new THREE.CylinderGeometry(.09,.09,6,8).rotateZ(Math.PI/2),dk,0,3.2,1.7);
  const c=document.createElement('canvas');c.width=c.height=256;{const q=c.getContext('2d');q.fillStyle='#232a4d';q.fillRect(0,0,256,256);q.fillStyle='#39436f';q.fillRect(18,176,44,40);q.fillRect(196,26,40,36);q.strokeStyle=q.fillStyle='#f1ead2';q.lineWidth=13;q.lineCap='round';q.beginPath();q.moveTo(52,206);q.lineTo(204,150);q.moveTo(204,206);q.lineTo(52,150);q.stroke();q.lineWidth=7;q.beginPath();q.moveTo(104,62);q.lineTo(84,24);q.moveTo(152,62);q.lineTo(172,24);q.stroke();for(const x of[84,172]){q.beginPath();q.arc(x,22,10,0,7);q.fill()}q.beginPath();q.ellipse(128,102,54,50,0,0,7);q.fill();q.fillRect(98,134,60,34);q.fillStyle='#232a4d';for(const[x,y,r]of[[104,104,13],[128,86,11],[152,104,13]]){q.beginPath();q.arc(x,y,r,0,7);q.fill()}for(const x of[112,128,144])q.fillRect(x-2,146,4,22)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sg=new THREE.PlaneGeometry(5.8,4,10,6),sp_=sg.attributes.position;for(let i=0;i<sp_.count;i++)sp_.setZ(i,-.9*Math.cos(sp_.getX(i)/5.8*Math.PI)*Math.cos(sp_.getY(i)/4*Math.PI*.8));sg.computeVertexNormals();const sail=new THREE.Mesh(sg,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:'#222a44'}));sail.position.set(0,5.25,1.6);g.add(sail);
  /* the captain */
  const k=new THREE.Group();k.position.set(0,.65,-2.1);g.add(k);g.userData.cap=k;part(k,PILL(.5,.5),'#7b2f6b',0,.35,0);part(k,BALL,'#59b56a',0,1.35,0,.62,.55,.55);part(k,BALL,'#ffffff',.22,1.42,-.45,.17,.19,.12);part(k,BALL,'#17201a',.23,1.42,-.56,.08,.1,.05);part(k,BALL,'#17201a',-.22,1.42,-.47,.17,.17,.09);const st=part(k,new THREE.TorusGeometry(.6,.035,6,28),'#17201a',0,1.45,0);st.rotation.set(Math.PI/2,.28,0);const mo=part(k,new THREE.TorusGeometry(.18,.03,6,14,Math.PI),'#23422a',0,1.12,-.5);mo.rotation.z=Math.PI;
  part(k,mold((x,y,z)=>[x*.95,Math.max(y,-.2)*.16+.2*Math.max(0,Math.abs(x)-.35)+.16*Math.max(0,z),z*.72]),'#1d2340',0,1.82,0);part(k,BALL,'#1d2340',0,1.95,0,.46,.34,.42);part(k,new THREE.TorusGeometry(.47,.04,6,28),gold,0,1.92,0).rotation.x=Math.PI/2;for(const s of[-1,1]){const a=part(k,PILL(.11,.5),'#7b2f6b',s*.58,.55,-.2);a.rotation.set(-1,0,s*.5);part(k,BALL,'#59b56a',s*.72,.62,-.6,.14,.14,.14)}
  const d=new THREE.Mesh(new THREE.SphereGeometry(1.5,22,14,0,6.2832,0,1.75),new THREE.MeshPhongMaterial({color:'#bfe9ff',transparent:true,opacity:.2,shininess:140,specular:'#fff',depthWrite:false}));d.position.set(0,1.35,-2.1);d.renderOrder=5;g.add(d);P(new THREE.TorusGeometry(1.48,.1,8,32),gold,0,1.1,-2.1).rotation.x=Math.PI/2;
  g.visible=false;return g}

/* ---------- setting up ---------- */
function clearIce(){if(!IX)return;for(const k of['camp','store','ring','pir','beam'])IX[k].visible=false;if(IX.bags.parent)IX.bags.parent.remove(IX.bags);for(const m of IX.mines){m.on=false;m.g.visible=false}if(M&&M.ice){for(const l of M.loose)scene.remove(l.g);for(const p of M.pals)if(p.g.parent)p.g.parent.remove(p.g);if(M.fish)scene.remove(M.fish.g)}}
function setIce(){const K=iceKit(),r=rng(run*13+5),d=pick.ds[0],pool=CHARS.map((_,i)=>[r(),i]).filter(e=>e[1]!==d).sort((a,b)=>a[0]-b[0]).slice(0,2).map(e=>e[1]),C=K.camp.position,a=K.camp.rotation.y,at=(x,z)=>({x:C.x+x*Math.cos(a)+z*Math.sin(a),z:C.z-x*Math.sin(a)+z*Math.cos(a)});
  const b=you,p=at(5,-33);b.put(0,0);Object.assign(b,{x:p.x,z:p.z});b.h=Math.atan2(-(PX(0)-p.x),-(PZ(0)-p.z));b.ch=b.h;b.track(true);b.wake.clear();b.snap=true;b.boost=.6;
  const pals=pool.map((i,k)=>{const g=crewman(i);g.position.set(k?11.7:7.2,1.62,-24.2);g.scale.setScalar(CHARS[i].size||1);K.camp.add(g);return{i,g}});
  K.camp.visible=K.store.visible=K.ring.visible=true;K.bags.position.set(...STACK[b.t.id]);b.body.add(K.bags);for(const c of K.bags.children)c.visible=false;
  /* more logs than usual, spread along the whole way */
  for(let i=0;i<20;i++){const s=(20+i/20*340+r()*12)*STEP,q=along(s,rnd2(r)*75);if(sd(q.x,q.z)>-16)continue;const g=new THREE.Group(),L=6+r()*5,m=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,L,8),lam('#8d7458'));m.rotation.z=Math.PI/2;g.add(m);g.position.set(q.x,0,q.z);g.rotation.y=r()*3;scene.add(g);logs.push({g,x:q.x,z:q.z,L:L/2,a:g.rotation.y,hit:0})}
  /* houseboats that go back and forth across the channel */
  const cross=[130,215,300].map((i,n)=>{const s=i*STEP;let w=20;while(w<120&&[w+22,-w-22].every(o=>{const q=along(s,o);return sd(q.x,q.z)<-14}))w+=4;const q=along(s,0),g=houseboat(q.x,q.z,q.h+Math.PI/2,n),o={x:q.x,z:q.z,r:8.5};scene.add(g);solids.push(o);const h={g,o,h:n*2};houses.push(h);return{h,s,w,k:n*2.1}});
  M={def:MISSIONS[1],ice:true,run,phase:'talk',t:0,step:0,cam:true,end:'',bags:0,got:0,leg:'out',load:0,left:iceTime(),full:iceTime(),good:FOOD.length,loose:[],pals,cross,hurt:0,pir:null,beaten:0,lost:0,fish:null,fishT:9,rise:[],who:CHARS[pool[0]].name,
    camp:at(4,-46),store:{x:-3850,z:399}};K.wall.color.set('#ffd873');state='race';raceT=clock=0}
const ICE_SAY=[[.5,()=>say(M.who,'We have a problem. The ice in the cooler is nearly gone.')],[4.2,()=>say(M.who,'There is chicken in there. And potato salad. This is dinner for everyone.')],[8.4,()=>say(name1(),'The store at Keller Ferry has ice. I will be back with six bags.')],[11.6,()=>iceGo()]];
function iceGo(){if(M.phase!=='talk')return;M.phase='run';M.cam=false;you.snap=true;say('','');raceT=clock=0;toast('Get ice from the Keller Ferry store','Follow the gold dot on the map. Slow down inside the gold ring to load.')}

/* ---------- each step ---------- */
const target=()=>M.leg==='out'?M.store:M.camp;
/* a knock sends one bag into the lake, where it floats for a while */
function dropBag(why){if(!M.bags||M.hurt>T)return;M.hurt=T+2.6;M.bags--;M.lost++;const v=Math.hypot(you.vx,you.vz)||1;loosen(you.x-you.fx*4,you.z-you.fz*4,you.vx*.45+rnd(5),you.vz*.45+rnd(5));longNote(why+'. A bag of ice went overboard');beep(210,.3)}
function loosen(x,z,vx=0,vz=0){const g=new THREE.Group(),b=iceBag();b.scale.setScalar(2.6);g.add(b,new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,30,8,1,true).translate(0,15,0),IX.beacon));scene.add(g);M.loose.push({g,x,z,vx,vz,t:28,arm:1})}
function iceStep(dt){M.t+=dt;if(M.phase==='end')return;
  if(M.phase==='talk'){raceT=clock=0;while(M&&M.phase==='talk'&&M.step<ICE_SAY.length&&M.t>=ICE_SAY[M.step][0])ICE_SAY[M.step++][1]();if(M.phase==='talk'&&(you.th>.05||Math.abs(you.v)>3))iceGo();return}
  /* the cooler, and then the food */
  M.left-=dt;if(M.left<=0){if(!M.warm){M.warm=1;longNote('The ice at camp is gone. Food will start to spoil',3400);beep(300,.4)}const g=FOOD.length-Math.min(FOOD.length,Math.floor(-M.left/IC.gap));if(g<M.good){longNote('The '+FOOD[FOOD.length-M.good]+(FOOD[FOOD.length-M.good]==='eggs'?' have':' has')+' spoiled',2800);beep(180,.4);M.good=g;if(!g)return finishIce('spoiled')}}
  const v=Math.hypot(you.vx,you.vz),q=target(),d=Math.hypot(q.x-you.x,q.z-you.z),inn=d<IC.ring&&you.y<4;
  /* loading and unloading, one bag at a time, while stopped or nearly so */
  if(inn&&v<IC.slow){M.load+=dt;if(M.leg==='out'){if(M.load>.42&&M.bags<IC.bags){M.load=0;M.bags++;beep(520+M.bags*70,.12);if(M.bags===1&&!M.met)say('Clerk','Six bags, coming up. Drive carefully. They slide off if you hit anything.',4200)}}
    else if(M.load>.38&&M.bags){M.load=0;M.bags--;M.got++;beep(520+M.got*70,.12);if(!M.bags)return finishIce('home')}}else{M.load=0;if(inn&&!(M.slowT>T)){M.slowT=T+3;note('Slow down to '+(M.leg==='out'?'load':'unload'))}}
  if(M.leg==='out'&&(M.bags===IC.bags||M.bags&&d>IC.ring+12)){M.leg='back';M.away=0;toast(M.bags===IC.bags?'Six bags on board':M.bags+(M.bags===1?' bag':' bags')+' on board','Take the ice back to Jones Bay. The dock is at the end of the bay.');turnRamps(false)}
  if(M.leg==='back'&&!M.bags&&!M.loose.length&&!M.got){M.leg='out';longNote('No ice left. Go back to the store for more',3200);turnRamps(true)}
  /* what costs you a bag */
  if(you.bump>13)dropBag('Hard knock');for(const l of logs)if(l.hit&&!l.ice){l.ice=1;dropBag('Hit a log')}
  for(const l of M.loose){l.t-=dt;l.arm-=dt;l.x+=l.vx*dt;l.z+=l.vz*dt;const k=Math.exp(-dt*1.4);l.vx*=k;l.vz*=k;if(sd(l.x,l.z)>-5){l.x+=(you.x-l.x)*dt*.2;l.z+=(you.z-l.z)*dt*.2}if(l.arm<0&&l.t>0&&M.bags<IC.bags&&Math.hypot(l.x-you.x,l.z-you.z)<8&&you.y<4){l.t=-1;M.bags++;M.lost--;note('Got a bag back, '+M.bags+' on board');beep(880,.15)}}
  M.loose=M.loose.filter(l=>l.t>0||(scene.remove(l.g),false));
  for(const c of M.cross){const o=Math.sin(raceT*5/c.w+c.k)*c.w,e=along(c.s,o);c.h.o.x=c.h.g.position.x=e.x;c.h.o.z=c.h.g.position.z=e.z;c.h.g.rotation.y=e.h+(Math.cos(raceT*5/c.w+c.k)>0?-1:1)*Math.PI/2}
  sturgeon(dt,v);pirate(dt)}
/* the ramps face the way the boat is going */
function turnRamps(out){if(M.turned===!out)return;M.turned=!out;for(const r of ramps){r.h+=Math.PI;r.fx*=-1;r.fz*=-1;r.g.rotation.y=r.h}}
/* a sturgeon: bubbles show where it will come up, about two seconds ahead of the boat, and then it leaps across */
function sturgeon(dt,v){const F=M.fish;if(!F){if(M.leg!=='out'||v<24)return;M.fishT-=dt;if(M.fishT>0)return;const x=you.x+you.vx*2.3+rnd(5),z=you.z+you.vz*2.3+rnd(5);if(sd(x,z)>-22||Math.hypot(M.store.x-x,M.store.z-z)<250){M.fishT=3;return}const g=MAKE.fish();g.scale.setScalar(1.35);g.visible=false;scene.add(g);const k=Math.random()<.5?-1:1;M.fish={g,x,z,ux:-you.vz/v*k,uz:you.vx/v*k,t:0};return}
  F.t+=dt;if(F.t<1.35){if(Math.random()<dt*46)puff(F.x+rnd(4),.2,F.z+rnd(4),rnd(1.5),3+Math.random()*3,rnd(1.5),1.1);return}
  const u=(F.t-1.35)/1.7;if(u>=1){splash(F.x+F.ux*11,F.z+F.uz*11,30);scene.remove(F.g);M.fish=null;M.fishT=15+Math.random()*9;return}
  if(!F.g.visible){F.g.visible=true;splash(F.x-F.ux*11,F.z-F.uz*11,36,1.2)}const s=u*2-1,x=F.x+F.ux*11*s,z=F.z+F.uz*11*s,y=(1-s*s)*6.5-.8;F.g.position.set(x,y,z);F.g.rotation.set(-s*.95,Math.atan2(-F.ux,-F.uz),Math.sin(T*18)*.2,'YXZ');
  if(!F.hit&&Math.hypot(x-you.x,z-you.z)<4.6&&Math.abs(y-you.y)<4.4){F.hit=1;you.vx*=.5;you.vz*=.5;you.spin=you.spin0=.9;you.turns=1;you.shake=.9;thud(26);splash(you.x,you.z,34);longNote('A sturgeon jumped into you')}}

/* ---------- the space pirate ---------- */
/* He hovers over the boat to use his beam. Turning sharply shakes him off; flying off a ramp while he is overhead knocks him away, and twice sends him home. */
function pirate(dt){let p=M.pir;const sh=Math.hypot(M.store.x-you.x,M.store.z-you.z);
  if(!p){if(M.beaten>1||M.leg!=='back'||!M.bags||sh<620||Math.hypot(M.camp.x-you.x,M.camp.z-you.z)<1100)return;p=M.pir={x:you.x+you.vx*3,z:you.z+you.vz*3,y:150,vx:you.vx,vz:you.vz,mode:'in',t:0,held:0,h:you.h+Math.PI,loot:0,hits:0,laid:0,roll:0};M.phase='chase';songStop(1);say('Space pirate','Attention, small boat. I am Captain Vorn. My engines are melting, and you have ice.',5200);tone('sawtooth',900,130,1.6,.16);return}
  p.t+=dt;const high=STORM?7.5:IC.high,dx=you.x-p.x,dz=you.z-p.z,d=Math.hypot(dx,dz),home=Math.hypot(M.camp.x-you.x,M.camp.z-you.z)<330;let gx=you.x,gz=you.z,gy=high,A=IC.turn*SPD;
  if(p.mode==='in'){gx+=you.vx*.8;gz+=you.vz*.8;A*=2.6;if(p.t>5.4){p.mode='hunt';p.t=0;toast('Space pirate','Turn sharply to shake off his beam. Or hit him: jump off a ramp while he is overhead.')}}
  else if(p.mode==='hunt'){
    const on=d<IC.near&&!home;p.on=on;if(on)p.held+=dt/IC.hold;else p.held=Math.max(0,p.held-dt*.6);
    if(p.held>=1&&M.bags){M.bags--;M.lost++;p.loot++;p.held=0;p.mode='rest';p.t=0;p.laid=0;p.on=false;M.rise.push({g:null,k:0});longNote('The pirate took a bag of ice');tone('sine',300,1200,.6,.2);if(p.loot===1)say('Captain Vorn','Cold. Excellent. I will take another.',3000)}
    else if(p.t>IC.hunt){p.mode='rest';p.t=0;p.laid=0;p.held=0;p.on=false;longNote('His engines are too hot. He is backing off')}
    if(you.air&&you.fly&&you.y>2.4&&d<8.5&&Math.abs(p.y-you.y)<5.2){p.hits++;M.beaten=p.hits;p.on=false;p.held=0;you.vy=Math.min(you.vy,-2);you.shake=.9;thud(34);tone('square',500,70,.7,.2);for(let i=0;i<30;i++)puff(p.x+rnd(3),p.y-1,p.z+rnd(3),rnd(14),rnd(9),rnd(14),1.4);const n=p.loot;for(let i=0;i<n;i++){const f=1.5+i*.5;loosen(you.x+you.vx*f+rnd(8),you.z+you.vz*f+rnd(8));M.loose[M.loose.length-1].arm=.3}p.loot=0;
      if(p.hits>1)flyOff(p,'Enough. Keep your ice. I will go and melt somewhere else.');else{p.mode='hit';p.t=0;longNote(n?'Direct hit. He dropped '+(n>1?n+' bags':'a bag')+' ahead of you':'Direct hit. Once more and he is done',3200);if(!n)M.sayHit=1}}}
  else if(p.mode==='rest'){/* out in front, laying mines */const f=v_(you),k=Math.max(80,f*1.9),s=Math.sin(p.t*1.7)*16;gx+=you.fx*k-you.fz*s;gz+=you.fz*k+you.fx*s;gy=high+3;A*=2.8;if(p.t>1.6+p.laid*.9&&p.laid<3&&d>55&&!home){p.laid++;const m=IX.mines.find(m=>!m.on)||IX.mines[p.laid];if(sd(p.x,p.z)<-10){Object.assign(m,{on:true,x:p.x,z:p.z,y:p.y,t:26});m.g.visible=true;tone('triangle',700,320,.18,.14)}}if(p.t>IC.rest){p.mode='hunt';p.t=0}}
  else if(p.mode==='hit'){gx+=you.fx*160;gz+=you.fz*160;gy=34;p.roll+=dt*(p.t<1.6?8:0);if(p.t>1.6)p.roll*=Math.exp(-dt*3);if(p.t>19){p.mode='hunt';p.t=0;p.roll=0}}
  if(p.mode!=='go'&&(home||p.mode==='hunt'&&!M.bags&&!M.loose.length))flyOff(p,home?'This bay is too narrow for my ship. Enjoy your picnic.':'');
  if(p.mode==='go'){gx=p.x+300;gz=p.z-500;gy=260;A*=2;if(p.t>6){IX.pir.visible=IX.beam.visible=false;M.pir=null;return}}
  /* he can only change speed so fast, which is why a sharp turn leaves him behind */
  const K=p.mode==='hunt'?1.7:1.2,wx=you.vx+(gx-p.x)*K,wz=you.vz+(gz-p.z)*K,top=Math.max(62*SPD,v_(you)*1.12);let vx=p.mode==='go'?(gx-p.x)*.25:wx,vz=p.mode==='go'?(gz-p.z)*.25:wz;const l=Math.hypot(vx,vz);if(l>top){vx*=top/l;vz*=top/l}let ax=(vx-p.vx)*3.2,az=(vz-p.vz)*3.2;const a=Math.hypot(ax,az);if(a>A){ax*=A/a;az*=A/a}p.vx+=ax*dt;p.vz+=az*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;
  const land=sd(p.x,p.z)>0?height(p.x,p.z)+9:0;p.y+=(Math.max(gy,land)-p.y)*Math.min(1,dt*(p.mode==='in'?1.3:p.mode==='go'?.5:2.2));
  for(const m of IX.mines)if(m.on){m.t-=dt;if(m.y>0)m.y=Math.max(0,m.y-26*dt);if(m.t<0){m.on=false;m.g.visible=false;continue}if(m.y<3&&you.y<4&&Math.hypot(m.x-you.x,m.z-you.z)<4.7){m.on=false;m.g.visible=false;you.vx*=.55;you.vz*=.55;you.vy+=6;you.spin=you.spin0=1.1;you.turns=1;you.shake=1;thud(30);splash(m.x,m.z,44,1.4);if(M.bags)dropBag('Hit a mine');else note('Hit a mine')}}}
const v_=b=>Math.hypot(b.vx,b.vz);
function flyOff(p,t){p.mode='go';p.t=0;p.on=false;M.phase='run';if(t)say('Captain Vorn',t,4200)}

/* ---------- how it ends ---------- */
/* one bag keeps two kinds of food cold, so three bags save everything that is still good */
function finishIce(how){if(!M||M.end)return;const mine=M,saved=how==='home'?Math.min(M.good,M.got*2):0,all=saved===FOOD.length,win=saved>2;M.end=how;M.phase='end';M.time=raceT;M.saved=saved;if(M.pir)M.pir.mode='go';let top='';
  if(all){const k='M2'+pick.v+(pick.w?'w':''),o=best[k];if(!o||M.time<o){best[k]=M.time;save();top=o?'Your best time with all of the food saved.':''}else top='Your best with all of the food saved is '+fmt(o)+'.'}
  you.cheer=win;if(win){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6);
  say(M.who,how==='spoiled'?'It is too late. Everything in the cooler has spoiled.':all?'Still cold. All of it. You are the hero of this campground.':saved>2?'Most of it is fine. We can work with this.':'That is not much ice. It will save some of the food.');
  setTimeout(()=>{if(M!==mine||(state!=='race'&&state!=='pause'))return;state='over';say('','');const bags=M.got+(M.got===1?' bag':' bags'),bad=FOOD.slice(0,FOOD.length-M.good),list=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
    card(`<h2>${how==='spoiled'?'The food spoiled':all?'Dinner is saved':win?'Most of dinner is saved':'A small dinner'}</h2><p>${how==='spoiled'?`The ice did not get back in time.`:`You brought back ${bags} of ice in ${fmt(M.time)} and saved ${saved} of ${FOOD.length} kinds of food.`}${how==='home'&&bad.length?` The ${list(bad)} spoiled before you got there.`:''}${how==='home'&&M.got*2<M.good?' Each bag keeps two kinds of food cold.':''}</p>${M.beaten>1?'<p>You also sent the space pirate home.</p>':how==='home'&&M.beaten<2?'<p>The space pirate leaves for good if you jump into him twice.</p>':''}${top?`<p>${top}</p>`:''}`,[[all?'Play again':'Try again',start,1],['Change setup',menu],['Main menu',homeAgain]])},win?3000:2400)}

/* ---------- drawn each frame ---------- */
function drawIce(dt){const K=IX,b=you,q=target(),far=(o,r)=>Math.hypot(o.x-b.x,o.z-b.z)<r;K.camp.visible=far(M.camp,2200);K.store.visible=far(M.store,2600);K.ring.visible=!M.end&&M.phase!=='talk';K.ring.position.set(q.x,wave(q.x,q.z,T)*.4+.2,q.z);K.wall.opacity=.16+.07*Math.sin(T*3);{const d=Math.hypot(q.x-b.x,q.z-b.z);K.beacon.opacity=.3*clamp((d-40)/160)+.02}
  K.store.position.y=wave(K.store.position.x,K.store.position.z,T)*.3;K.bags.children.forEach((c,i)=>c.visible=i<M.bags);
  if(K.camp.visible)for(const p of M.pals){poseChar(p.g,{st:0,done:M.end==='home',cheer:M.end==='home'},dt);if(!(M.end==='home'))for(const a of p.g.userData.arms){a.rotation.x=.5+.05*Math.sin(T*1.6+p.i);a.rotation.z=a.userData.k*.1}}
  if(K.store.visible){poseChar(K.clerk,{st:0},dt);for(const a of K.clerk.userData.arms)a.rotation.x=.9+(M.leg==='out'&&M.bags?.35*Math.sin(T*9+a.userData.k):0)}
  /* meltwater drips from the cooler */if(K.camp.visible&&M.left<M.full*.5&&!M.end&&Math.random()<dt*5&&far(M.camp,160)){const v=K.cooler.getWorldPosition(skV);puff(v.x+rnd(.8),v.y-.4,v.z+rnd(.6),rnd(.4),.2,rnd(.4),.35)}
  for(const l of M.loose){l.g.position.set(l.x,wave(l.x,l.z,T)+.3,l.z);l.g.children[0].scale.setScalar(2.6*clamp(.35+l.t/28*.65));l.g.children[0].rotation.set(Math.sin(T*1.6+l.x)*.3,T*.5,.5)}
  for(const m of K.mines)if(m.on){m.g.position.set(m.x,m.y>0?m.y:wave(m.x,m.z,T)+.35,m.z);m.g.rotation.y=T*1.3;m.g.scale.setScalar(1+.05*Math.sin(T*6))}
  const p=M.pir;K.pir.visible=!!p;K.beam.visible=!!p&&!!p.on&&!M.end;if(M.end&&p){p.t+=dt;p.y+=dt*22;p.x+=dt*50}if(!p)return;
  /* he faces the way he is going, and leans into it */
  const v=Math.hypot(p.vx,p.vz),h=v>5?Math.atan2(-p.vx,-p.vz):p.h,e=Math.atan2(Math.sin(h-p.h),Math.cos(h-p.h));p.h+=e*Math.min(1,dt*4);K.pir.position.set(p.x,p.y+Math.sin(T*2.1)*.35,p.z);K.pir.rotation.set(-clamp(v/90)*.1,p.h,p.roll+clamp(e*2,-.5,.5)+Math.sin(T*1.7)*.04,'YXZ');K.pir.userData.cap.rotation.y=Math.sin(T*1.3)*.5;K.pir.userData.hot.color.setRGB(1,.42+.16*Math.sin(T*9),.18);
  if(K.beam.visible){K.beam.position.set(p.x,p.y-1.2,p.z);K.beam.scale.set(1,Math.max(1,p.y-1.2),1);K.beam.material.opacity=.2+.25*p.held;const a=Math.random()*6.283;if(Math.random()<dt*50)puff(p.x+Math.cos(a)*4,.3,p.z+Math.sin(a)*4,p.vx,5,p.vz,.8)}
  if(M.rise.length){const r=M.rise[0];if(!r.g){r.g=iceBag();r.g.scale.setScalar(1.6);scene.add(r.g)}r.k+=dt/.8;r.g.position.set(lerp(b.x,p.x,r.k),lerp(b.y+1.5,p.y-1,r.k),lerp(b.z,p.z,r.k));r.g.rotation.y=T*7;if(r.k>=1){scene.remove(r.g);M.rise.shift()}}}
/* the opening view: from in front of the boat, with the dock and the cooler behind it */
function iceCam(q){if(!M.cam||camMode===2)return q;const b=you,V=pane(0),k=V.w<V.h?1.7:1,s=Math.sin(M.t*.13)*1.6,rx=-b.fz,rz=b.fx,F=8.5*k;return[b.x+b.fx*F-rx*(7+s),4.1*Math.sqrt(k),b.z+b.fz*F-rz*(7+s),b.x-b.fx*7+rx*2.2,1.7,b.z-b.fz*7+rz*2.2]}

/* ---------- on screen ---------- */
function iceHud(H){const p=M.pir,q=target(),d=Math.hypot(q.x-you.x,q.z-you.z),pct=Math.max(0,Math.ceil(M.left/M.full*100));H.pos.innerHTML='';
  H.clock.innerHTML=(M.phase==='talk'?'':fmt(M.end?M.time:raceT))+`<small>${M.left>0?'Ice at camp '+pct+'%':'Food still good: '+M.good+' of '+FOOD.length}, ${M.leg==='out'&&!M.bags?'store '+far_(d):M.bags+' of '+IC.bags+' bags'}</small>`;
  const e=$('meter'),beam=p&&p.mode==='hunt'&&p.held>.04,load=!beam&&d<IC.ring&&v_(you)<IC.slow&&M.phase!=='talk',on=!M.end&&(beam||load);e.hidden=!on;if(on){e.classList.toggle('bad',!!beam);e.firstElementChild.textContent=beam?'Beam is on you, turn':M.leg==='out'?'Loading ice':'Unloading ice';e.lastElementChild.firstElementChild.style.transform=`scaleX(${beam?p.held:M.leg==='out'?M.bags/IC.bags:M.got/Math.max(1,M.got+M.bags)})`}}
function iceMap(g){const dot=(o,c,r,edge=1190)=>{let x=o.x-you.x,z=o.z-you.z;const l=Math.hypot(x,z)||1,k=Math.min(1,edge/l);if(edge>1190&&l>1300)return;g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(you.x+x*k,you.z+z*k,r,0,7);g.fill();g.stroke()};
  for(const c of M.cross)dot(c.h.o,'#f4f1e8',34,1e9);for(const m of IX.mines)if(m.on)dot(m,'#ff5fd0',32,1e9);for(const l of M.loose)dot(l,'#8fd8f5',40);if(!M.end)dot(target(),'#ffc15a',58);if(M.pir&&M.pir.mode!=='go')dot(M.pir,'#4fd184',50)}
