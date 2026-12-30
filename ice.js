/* Mission 2, the ice run. The ice in the cooler at Jones Bay is melting. Fetch bags from the Keller Ferry store, 6 miles each way, before the food goes bad.
   Both ways there are rows of logs, tow tubes that got loose, houseboats that cross the channel, and sturgeon. A lake pirate drops powder kegs in front of you on the way out, and on the way back he comes alongside and hooks the ice. */
const IC={bags:6,ring:21,slow:9,hold:3,/* he leaves for good once he has this many */full:2,/* the pirate: how hard he can turn, how close he has to be to hook a bag, and how far to one side he runs */turn:27,near:14,side:8.5,hunt:13,rest:19,gap:14,/* metres between one set of things to steer around and the next */every:290};
const FOOD=['potato salad','chicken','hamburger','eggs','cheese'];
/* seconds of ice left at camp. It goes by the boat speed chosen in the menu, so every setting is about as hard */
const iceTime=()=>19200/(48*SPD)*1.1+34;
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
  IX.rope=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1,6).translate(0,.5,0),lam('#e8dcb8'));IX.rope.visible=false;scene.add(IX.rope);IX.hook=new THREE.Mesh(new THREE.TorusGeometry(.32,.08,6,14,4.4),phong('#8d979b'));IX.hook.visible=false;scene.add(IX.hook);IX.wake=new Wake();
  /* powder kegs with a lit fuse */
  IX.mines=[0,1,2,3,4,5,6,7,8].map(()=>{const g=new THREE.Group(),b=new THREE.Group();const P=[[.95,-1.5],[1.2,-.8],[1.3,0],[1.2,.8],[.95,1.5]].map(p=>new THREE.Vector2(...p));b.add(new THREE.Mesh(new THREE.LatheGeometry(P,16),phong('#9a4a26',30)));for(const y of[-.95,.95])b.add(new THREE.Mesh(new THREE.CylinderGeometry(1.22,1.22,.26,16),lam('#2b3236')).translateY(y));for(const y of[-1.5,1.5])b.add(new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.06,16),lam('#c98a4a')).translateY(y));const l=new THREE.Mesh(new THREE.CylinderGeometry(1.32,1.32,.7,16,1,true),lam('#f3ead2'));b.add(l);
    const f=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,6),lam('#e8dcb8'));f.position.y=1.8;const q=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),new THREE.MeshBasicMaterial({color:'#ffb03a',fog:false}));q.position.y=2.2;b.add(f,q);b.scale.setScalar(1.15);g.add(b);g.visible=false;scene.add(g);return{g,on:false,x:0,z:0}});
  return IX}
/* the pirate's boat: an old wooden hull with outboard motors, a patched sail and its captain at the wheel. The bow is -z */
const PIRATE={id:'pirate',name:'Captain Driftwood',skin:'#cf9575',hairD:'#2a1a12',hairL:'#6b4630',beardD:'#5a2a16',beardL:'#b5622e',browD:'#3a2014',browL:'#7a4326',shirt:'#7b2430',iris:'#4a5a52',head:[.44,.49,.43],jaw:1.05,build:[.48,.38],face:'beard',lid:1.4,full:.12};
function pirateShip(){const g=new THREE.Group(),P=(...a)=>part(g,...a),plank='#7a4a2c',dk='#4b2c1c',gold='#d9a441',n_=z=>z<0?1-.8*Math.pow(-z,2.6):1-.16*z;
  P(mold((x,y,z)=>[x*2.15*n_(z)*(y>0?1:1-.18*y*y),(y>0?y*.25:y*1.5)+1.25+(z<0?1.0*Math.pow(-z,3):.5*Math.pow(z,3)),z*5.9],36,24),plank);
  for(const y of[1.0,.5])P(mold((x,q,z)=>[x*(2.2-(1.1-y)*.12)*n_(z),y+q*.07+(z<0?.85*Math.pow(-z,3):.42*Math.pow(z,3)),z*5.95],36,8),y>.8?gold:dk);
  P(rbox(3.3,1.1,1.5,.16),plank,0,2.15,4.7);P(rbox(3.5,.14,1.7,.05),gold,0,2.75,4.7);for(const k of[-1,1])for(const z of[-1.6,.6,2.6])P(new THREE.CylinderGeometry(.15,.2,1,10).rotateZ(Math.PI/2),'#2a3040',k*2.1,1.55,z);
  {const K=kit();for(const k of[-1,1])FT.motor(K,k*.75,1.5,6.0,.95,dark(),gloss('piratemotor',{color:'#7b2430'}));g.add(K.done())}
  P(new THREE.CylinderGeometry(.11,.16,7,10),dk,0,4.9,1.6);P(new THREE.CylinderGeometry(.08,.08,5.6,8).rotateZ(Math.PI/2),dk,0,8.1,1.6);P(new THREE.CylinderGeometry(.08,.08,5.2,8).rotateZ(Math.PI/2),dk,0,4.5,1.6);
  const c=document.createElement('canvas');c.width=c.height=256;{const q=c.getContext('2d');q.fillStyle='#1c2126';q.fillRect(0,0,256,256);q.fillStyle='#343c42';q.fillRect(16,184,46,40);q.fillRect(198,22,40,36);q.strokeStyle=q.fillStyle='#f1ead2';q.lineCap='round';q.lineWidth=9;/* two crossed oars */for(const k of[-1,1]){q.save();q.translate(128,150);q.rotate(k*.95);q.beginPath();q.moveTo(0,-98);q.lineTo(0,62);q.stroke();q.beginPath();q.ellipse(0,80,13,28,0,0,7);q.fill();q.restore()}
    q.beginPath();q.ellipse(128,96,52,48,0,0,7);q.fill();q.fillRect(100,126,56,32);q.fillStyle='#1c2126';for(const x of[107,149]){q.beginPath();q.arc(x,98,14,0,7);q.fill()}q.beginPath();q.moveTo(128,108);q.lineTo(120,124);q.lineTo(136,124);q.fill();for(const x of[114,128,142])q.fillRect(x-2,138,4,20)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sg=new THREE.PlaneGeometry(5,3.5,10,6),a=sg.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,-.8*Math.cos(a.getX(i)/5*Math.PI)*Math.cos(a.getY(i)/3.5*Math.PI*.8));sg.computeVertexNormals();const sail=new THREE.Mesh(sg,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:'#15181b'}));sail.position.set(0,6.3,1.5);g.add(sail);
  /* the captain, with an eye patch and a three-cornered hat */
  const k=buildChar(PIRATE,true),h=k.userData.head;k.position.set(0,1.75,-.7);k.scale.setScalar(1.25);g.add(k);g.userData.cap=k;part(h,BALL,'#14171a',.17,.08,-.37,.1,.095,.05);part(h,new THREE.TorusGeometry(.455,.016,6,30),'#14171a',0,.12,0).rotation.set(Math.PI/2,.22,0);
  part(h,mold((x,y,z)=>[x*.7,Math.max(y,-.2)*.1+.2*Math.max(0,Math.abs(x)-.3)+.16*Math.max(0,z),z*.6]),'#1c2126',0,.31,0);part(h,BALL,'#1c2126',0,.36,0,.44,.28,.42);part(h,new THREE.TorusGeometry(.45,.03,6,28),gold,0,.36,0).rotation.x=Math.PI/2;
  g.visible=false;return g}

/* ---------- setting up ---------- */
function clearIce(){if(!IX)return;for(const k of['camp','store','ring','pir','rope','hook'])IX[k].visible=false;IX.wake.m.visible=false;IX.wake.clear();if(IX.bags.parent)IX.bags.parent.remove(IX.bags);for(const m of IX.mines){m.on=false;m.g.visible=false}if(M&&M.ice){for(const l of M.loose)scene.remove(l.g);for(const p of M.pals)if(p.g.parent)p.g.parent.remove(p.g);for(const q of M.tubes)scene.remove(q.g);if(M.fish)scene.remove(M.fish.g)}}
function setIce(){const K=iceKit(),r=rng(run*13+5),d=pick.ds[0],pool=CHARS.map((_,i)=>[r(),i]).filter(e=>e[1]!==d).sort((a,b)=>a[0]-b[0]).slice(0,2).map(e=>e[1]),C=K.camp.position,a=K.camp.rotation.y,at=(x,z)=>({x:C.x+x*Math.cos(a)+z*Math.sin(a),z:C.z-x*Math.sin(a)+z*Math.cos(a)});
  const b=you,p=at(5,-33);b.put(0,0);Object.assign(b,{x:p.x,z:p.z});b.h=Math.atan2(-(PX(0)-p.x),-(PZ(0)-p.z));b.ch=b.h;b.track(true);b.wake.clear();b.snap=true;b.boost=.6;
  const pals=pool.map((i,k)=>{const g=crewman(i);g.position.set(k?11.7:7.2,1.62,-24.2);g.scale.setScalar(CHARS[i].size||1);K.camp.add(g);return{i,g}});
  K.camp.visible=K.store.visible=K.ring.visible=true;K.bags.position.set(...STACK[b.t.id]);b.body.add(K.bags);for(const c of K.bags.children)c.visible=false;
  /* more logs than usual, spread along the whole way */
  for(let i=0;i<20;i++){const s=(20+i/20*340+r()*12)*STEP,q=along(s,rnd2(r)*75);if(sd(q.x,q.z)>-16)continue;const g=new THREE.Group(),L=6+r()*5,m=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,L,8),lam('#8d7458'));m.rotation.z=Math.PI/2;g.add(m);g.position.set(q.x,0,q.z);g.rotation.y=r()*3;scene.add(g);logs.push({g,x:q.x,z:q.z,L:L/2,a:g.rotation.y,hit:0})}
  /* houseboats that go back and forth across the channel */
  const cross=[42,88,128,172,216,258,300,342].map((i,n)=>{const s=i*STEP;let w=20;while(w<120&&[w+22,-w-22].every(o=>{const q=along(s,o);return sd(q.x,q.z)<-14}))w+=4;const q=along(s,0),g=houseboat(q.x,q.z,q.h+Math.PI/2,n%4),o={x:q.x,z:q.z,r:8.5};scene.add(g);solids.push(o);const h={g,o,h:n*2};houses.push(h);return{h,s,w,k:n*2.1}});
  M={def:MISSIONS[1],ice:true,run,phase:'talk',t:0,step:0,cam:true,end:'',bags:0,got:0,leg:'out',load:0,left:iceTime(),full:iceTime(),good:FOOD.length,loose:[],pals,cross,hurt:0,pv:[0,0],pir:null,beaten:0,lost:0,fish:null,fishT:5,tubes:[],nextS:you.s+420,sets:0,scouts:0,rise:[],who:CHARS[pool[0]].name,
    camp:at(4,-46),store:{x:-3850,z:399}};K.wall.color.set('#ffd873');state='race';raceT=clock=0}
const ICE_SAY=[[.5,()=>say(M.who,'We have a problem. The ice in the cooler is nearly gone.')],[4.2,()=>say(M.who,'There is chicken in there. And potato salad. This is dinner for everyone.')],[8.4,()=>say(name1(),'The store at Keller Ferry has ice. I will be back with six bags.')],[11.6,()=>iceGo()]];
function iceGo(){if(M.phase!=='talk')return;M.phase='run';M.cam=false;you.snap=true;say('','');raceT=clock=0;toast('Get ice from the Keller Ferry store','Follow the gold dot on the map. Slow down inside the gold ring to load.')}

/* ---------- each step ---------- */
const target=()=>M.leg==='out'?M.store:M.camp;
/* keep something in the water: move it away from the shore until it is m metres out (m is negative) */
function afloat(o,m){for(let i=0;i<14;i++){const d=sd(o.x,o.z);if(d<m)return;const nx=sd(o.x+5,o.z)-sd(o.x-5,o.z),nz=sd(o.x,o.z+5)-sd(o.x,o.z-5),l=Math.hypot(nx,nz)||1,e=Math.min(9,d-m+.3);o.x-=nx/l*e;o.z-=nz/l*e}}
/* a knock sends one bag into the lake, where it floats for a while */
function dropBag(why){if(!M.bags||M.hurt>T)return;M.hurt=T+7;M.bags--;M.lost++;/* it lands behind the boat and to one side, too far away to be picked up by accident */const k=Math.random()<.5?-1:1;loosen(you.x-you.fx*13-you.fz*k*9,you.z-you.fz*13+you.fx*k*9,rnd(3),rnd(3));longNote(why+'. A bag of ice went overboard');beep(210,.3)}
function loosen(x,z,vx=0,vz=0){const g=new THREE.Group(),b=iceBag();b.scale.setScalar(2.6);g.add(b,new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,30,8,1,true).translate(0,15,0),IX.beacon));scene.add(g);M.loose.push({g,x,z,vx,vz,t:30,arm:2.2})}
function iceStep(dt){M.t+=dt;if(M.phase==='end')return;
  if(M.phase==='talk'){raceT=clock=0;while(M&&M.phase==='talk'&&M.step<ICE_SAY.length&&M.t>=ICE_SAY[M.step][0])ICE_SAY[M.step++][1]();if(M.phase==='talk'&&(you.th>.05||Math.abs(you.v)>3))iceGo();return}
  /* the cooler, and then the food */
  M.left-=dt;if(M.left<=0){if(!M.warm){M.warm=1;longNote('The ice at camp is gone. Food will start to spoil',3400);beep(300,.4)}const g=FOOD.length-Math.min(FOOD.length,Math.floor(-M.left/IC.gap));if(g<M.good){longNote('The '+FOOD[FOOD.length-M.good]+(FOOD[FOOD.length-M.good]==='eggs'?' have':' has')+' spoiled',2800);beep(180,.4);M.good=g;if(!g)return finishIce('spoiled')}}
  const v=Math.hypot(you.vx,you.vz),q=target(),d=Math.hypot(q.x-you.x,q.z-you.z),inn=d<IC.ring&&you.y<4;
  /* loading and unloading, one bag at a time, while stopped or nearly so */
  if(inn&&v<IC.slow){M.load+=dt;if(M.leg==='out'){if(M.load>.42&&M.bags<IC.bags){M.load=0;M.bags++;beep(520+M.bags*70,.12);if(M.bags===1&&!M.met)say('Clerk','Six bags, coming up. Drive carefully. They slide off if you hit anything.',4200)}}
    else if(M.load>.38&&M.bags){M.load=0;M.bags--;M.got++;beep(520+M.got*70,.12);if(!M.bags)return finishIce('home')}}else{M.load=0;if(inn&&!(M.slowT>T)){M.slowT=T+3;note('Slow down to '+(M.leg==='out'?'load':'unload'))}}
  if(M.leg==='out'&&(M.bags===IC.bags||M.bags&&d>IC.ring+12)){M.leg='back';M.away=0;toast(M.bags===IC.bags?'Six bags on board':M.bags+(M.bags===1?' bag':' bags')+' on board','Take the ice back to Jones Bay. The dock is at the end of the bay.');turnRamps(false);clearWay();M.nextS=you.s-300}
  if(M.leg==='back'&&!M.bags&&!M.loose.length&&!M.got){M.leg='out';longNote('No ice left. Go back to the store for more',3200);turnRamps(true);clearWay();M.nextS=you.s+300}
  /* what costs you a bag */
  {const j=Math.hypot(you.vx-M.pv[0],you.vz-M.pv[1]);if(you.touch>1.4&&j>5||you.bump>8)dropBag(sd(you.x,you.z)>-6?'Hit the shore':'Hard knock');M.pv=[you.vx,you.vz]}for(const l of logs)if(l.hit&&!l.ice){l.ice=1;dropBag('Hit a log')}
  for(const l of M.loose){l.t-=dt;l.arm-=dt;l.x+=l.vx*dt;l.z+=l.vz*dt;const k=Math.exp(-dt*1.4);l.vx*=k;l.vz*=k;afloat(l,-9);if(l.arm<0&&l.t>0&&M.bags<IC.bags&&Math.hypot(l.x-you.x,l.z-you.z)<8&&you.y<4){l.t=-1;M.bags++;M.lost--;note('Got a bag back, '+M.bags+' on board');beep(880,.15)}}
  M.loose=M.loose.filter(l=>l.t>0||(scene.remove(l.g),false));
  for(const c of M.cross){const o=Math.sin(raceT*7.5/c.w+c.k)*c.w,e=along(c.s,o);c.h.o.x=c.h.g.position.x=e.x;c.h.o.z=c.h.g.position.z=e.z;c.h.g.rotation.y=e.h+(Math.cos(raceT*7.5/c.w+c.k)>0?-1:1)*Math.PI/2}
  hazards(dt);sturgeon(dt,v);pirate(dt)}
/* new things to steer around are put in the water about 650 m ahead, near the line the boat is on, so there is always something coming wherever it goes */
function hazards(dt){const f=M.leg==='out'?1:-1;if((you.s-M.nextS)*f>0){M.nextS=you.s+f*IC.every*(f<0?1.6:1)*(.8+Math.random()*.45);const s=you.s+f*650,ok=q=>sd(q.x,q.z)<-14&&!solids.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<o.r+9)&&!ramps.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<26)&&[M.store,M.camp].every(o=>Math.hypot(o.x-q.x,o.z-q.z)>210);if(s>10*STEP&&s<(PN-30)*STEP){let mid=you.lat*.8;while(Math.abs(mid)>8&&!ok(along(s,mid)))mid*=.75;const n=M.sets++;
    if(n%3<2){/* a row of logs across the way, with one wide gap */const gap=1+(Math.random()*4|0);for(let i=0;i<6;i++){if(i===gap)continue;const q=along(s+rnd(9),mid+(i-2.5)*17+rnd(3));if(ok(q))addLog(q,7+Math.random()*4,q.h+rnd(.5))}}
    else for(let i=0;i<4;i++){const q=along(s+rnd(45),mid+(i-1.5)*15+rnd(4));if(!ok(q))continue;const g=MAKE.tube();g.scale.setScalar(1.15);scene.add(g);M.tubes.push({g,x:q.x,z:q.z,a:Math.random()*6})}}}
  for(const q of M.tubes)if(!q.hit&&Math.hypot(q.x-you.x,q.z-you.z)<4.4&&you.y<3){q.hit=1;q.g.visible=false;you.vy=11;you.air=true;you.y+=.5;you.vx*=.8;you.vz*=.8;you.shake=.6;boing();note('Bounced off a tube')}}
/* take out what was put in the water for the last trip, so the next one does not have twice as much */
function clearWay(){for(let i=logs.length-1;i>=0;i--){const l=logs[i];if(l.made&&Math.hypot(l.x-you.x,l.z-you.z)>300){scene.remove(l.g);logs.splice(i,1)}}M.tubes=M.tubes.filter(q=>Math.hypot(q.x-you.x,q.z-you.z)<300||(scene.remove(q.g),false))}
function addLog(q,L,a){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.6,.8,L,8),lam('#8d7458'));m.rotation.z=Math.PI/2;g.add(m);g.position.set(q.x,0,q.z);g.rotation.y=a;scene.add(g);logs.push({g,x:q.x,z:q.z,L:L/2,a,hit:0,made:1})}
/* the ramps face the way the boat is going */
function turnRamps(out){if(M.turned===!out)return;M.turned=!out;for(const r of ramps){r.h+=Math.PI;r.fx*=-1;r.fz*=-1;r.g.rotation.y=r.h}}
/* a sturgeon: bubbles show where it will come up, about two seconds ahead of the boat, and then it leaps across */
function sturgeon(dt,v){const F=M.fish;if(!F){if(v<24||M.pir&&M.pir.mode==='hunt')return;M.fishT-=dt;if(M.fishT>0)return;const x=you.x+you.vx*2.3+rnd(5),z=you.z+you.vz*2.3+rnd(5);if(sd(x,z)>-22||Math.hypot(M.store.x-x,M.store.z-z)<250){M.fishT=3;return}const g=MAKE.fish();g.scale.setScalar(1.35);g.visible=false;scene.add(g);const k=Math.random()<.5?-1:1;M.fish={g,x,z,ux:-you.vz/v*k,uz:you.vx/v*k,t:0};return}
  F.t+=dt;if(F.t<1.35){if(Math.random()<dt*46)puff(F.x+rnd(4),.2,F.z+rnd(4),rnd(1.5),3+Math.random()*3,rnd(1.5),1.1);return}
  const u=(F.t-1.35)/1.7;if(u>=1){splash(F.x+F.ux*11,F.z+F.uz*11,30);scene.remove(F.g);M.fish=null;M.fishT=(M.leg==='out'?8:16)+Math.random()*6;return}
  if(!F.g.visible){F.g.visible=true;splash(F.x-F.ux*11,F.z-F.uz*11,36,1.2)}const s=u*2-1,x=F.x+F.ux*11*s,z=F.z+F.uz*11*s,y=(1-s*s)*6.5-.8;F.g.position.set(x,y,z);F.g.rotation.set(-s*.95,Math.atan2(-F.ux,-F.uz),Math.sin(T*18)*.2,'YXZ');
  if(!F.hit&&Math.hypot(x-you.x,z-you.z)<4.6&&Math.abs(y-you.y)<4.4){F.hit=1;you.vx*=.5;you.vz*=.5;you.spin=you.spin0=.9;you.turns=1;you.shake=.9;thud(26);splash(you.x,you.z,34);if(M.bags)dropBag('A sturgeon jumped into you');else longNote('A sturgeon jumped into you')}}

/* ---------- the lake pirate ---------- */
/* On the way out he runs ahead and drops kegs. On the way back he comes alongside and hooks a bag. Turning sharply away shakes him off; boosting into his side knocks him away, and twice sends him home. */
const HE='Captain Driftwood';
function setPirate(mode,ahead){const f=M.leg==='out'?1:-1,q=along(clamp(you.s+f*ahead,30,(PN-8)*STEP),you.lat*.5+(Math.random()<.5?-70:70)),p={x:q.x,z:q.z,vx:you.vx*.8,vz:you.vz*.8,mode,t:0,held:0,h:you.h,loot:0,hits:M.beaten,laid:0,roll:0,side:1,spin:0};afloat(p,-14);IX.wake.clear();M.phase='chase';songStop(1);tone('sawtooth',150,90,.9,.2);return M.pir=p}
function pirate(dt){let p=M.pir;kegs(dt);
  if(!p){if(M.beaten>1||M.paid)return;const sh=Math.hypot(M.store.x-you.x,M.store.z-you.z);
    if(M.leg==='out'){if(M.scouts>1||you.s<[900,5000][M.scouts]||sh<1500)return;setPirate('scout',260);say('Lake pirate',M.scouts?'No ice yet? Then hurry up. Here are some kegs to keep you awake.':'I am '+HE+'. My fish are getting warm. You are going for ice? Good. I will wait.',5200);M.scouts++;return}
    if(!M.bags||sh<350||Math.hypot(M.camp.x-you.x,M.camp.z-you.z)<1100)return;setPirate('in',190);say(HE,'There is my ice! Hold still, small boat. My fish need it more than you do.',5000);return}
  p.t+=dt;const f=v_(you),dx=you.x-p.x,dz=you.z-p.z,d=Math.hypot(dx,dz),home=M.leg==='back'&&Math.hypot(M.camp.x-you.x,M.camp.z-you.z)<430,rx=-you.fz,rz=you.fx;let gx=you.x,gz=you.z,A=IC.turn*SPD,K=1.2,wx,wz;
  if(p.mode==='in'||p.mode==='hunt'){const q=-dx*rx-dz*rz;if(Math.abs(q)>3)p.side=q>0?1:-1;gx+=rx*p.side*IC.side;gz+=rz*p.side*IC.side;K=1.6}
  if(p.mode==='in'){A*=2.2;if(p.t>5.2&&d<70||p.t>9){p.mode='hunt';p.t=0;toast('Lake pirate','Turn sharply away to shake off his hook. Or boost into the side of his boat.')}}
  else if(p.mode==='hunt'){p.on=d<IC.near&&!home&&M.bags>0;if(p.on)p.held+=dt/IC.hold;else p.held=Math.max(0,p.held-dt*.6);
    if(p.held>=1&&M.bags){M.bags--;M.lost++;p.loot++;p.held=0;p.mode='rest';p.t=0;p.laid=0;p.on=false;M.rise.push({g:null,k:0});longNote('The pirate took a bag of ice');tone('triangle',620,240,.4,.2);if(p.loot>=IC.full){M.paid=1;sendOff(p,'Two bags. That will do for my fish. Safe travels!')}else say(HE,'Cold. Lovely. One more and I will leave you alone.',3400)}
    else if(p.t>IC.hunt){p.mode='rest';p.t=0;p.laid=0;p.held=0;p.on=false;longNote('He missed. Watch for kegs')}
    /* rammed: you have to be boosting, and moving into him */
    else if(d<6.2){const c=((you.vx-p.vx)*-dx+(you.vz-p.vz)*-dz)/(d||1);if(you.on&&c>4){p.hits++;M.beaten=p.hits;p.on=false;p.held=0;you.shake=.8;thud(34);splash(p.x,p.z,46,1.3);p.vx+=-dx/d*24;p.vz+=-dz/d*24;const n=p.loot;for(let i=0;i<n;i++){const u=1.7+i*.5;loosen(you.x+you.vx*u+rnd(8),you.z+you.vz*u+rnd(8));const l=M.loose[M.loose.length-1];l.arm=.3;afloat(l,-9)}p.loot=0;
        if(p.hits>1)sendOff(p,'Enough! Keep your ice. I will buy my own.');else{p.mode='hit';p.t=0;longNote(n?'You rammed him. He dropped '+(n>1?n+' bags':'a bag')+' ahead of you':'You rammed him. Once more and he is done',3200)}}}}
  else if(p.mode==='rest'||p.mode==='scout'){/* out in front, dropping kegs off the back */const sc=p.mode==='scout',mx=sc?6:3,k=Math.max(80,f*1.8),s=Math.sin(p.t*1.7)*17;gx+=you.fx*k+rx*s;gz+=you.fz*k+rz*s;A*=2.6;
    if(p.t>(sc?3.5:2.2)+p.laid*(sc?1.7:.9)&&p.laid<mx&&d>52&&!home&&(you.vx*-dx+you.vz*-dz)>0){p.laid++;const m=IX.mines.find(m=>!m.on)||IX.mines[p.laid],q=v_(p)||1;Object.assign(m,{on:true,x:p.x-p.vx/q*7,z:p.z-p.vz/q*7,t:26});m.g.visible=true;if(d<400)splash(m.x,m.z,10,.6);tone('triangle',260,130,.16,.16)}
    if(sc&&p.t>16)sendOff(p,'');else if(!sc&&p.t>IC.rest){p.mode='hunt';p.t=0}}
  else if(p.mode==='hit'){A*=.5;if(p.t<1.4)p.spin=p.t/1.4*6.283;else p.spin=0;if(p.t>17){if(d>260){const l=M.pir.loot;setPirate('in',150);M.pir.loot=l;return}p.mode='hunt';p.t=0}}
  if(p.mode!=='go'&&(home||p.mode==='hunt'&&!M.bags&&!M.loose.length))sendOff(p,home?'This bay is too small for two boats. Enjoy your picnic.':'');
  /* finished, or knocked about: he slows down and is left behind */
  if(p.mode==='go'||p.mode==='hit'){wx=-you.fx*9+rx*p.side*12;wz=-you.fz*9+rz*p.side*12;if(p.mode==='go'&&(d>520||p.t>25)){IX.pir.visible=IX.wake.m.visible=false;M.pir=null;return}}
  else{wx=you.vx+(gx-p.x)*K;wz=you.vz+(gz-p.z)*K}
  const top=Math.max(62*SPD,f*1.13),l=Math.hypot(wx,wz);if(l>top){wx*=top/l;wz*=top/l}
  /* he can only change speed so fast, which is why a sharp turn leaves him behind */
  let ax=(wx-p.vx)*3.2,az=(wz-p.vz)*3.2;const a=Math.hypot(ax,az);if(a>A){ax*=A/a;az*=A/a}p.vx+=ax*dt;p.vz+=az*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;
  /* the shore, houseboats and docks stop him too, and the two boats do not overlap */
  afloat(p,-7);for(const o of solids.concat(ferries)){const X=p.x-o.x,Z=p.z-o.z,q=Math.hypot(X,Z)||1;if(q<o.r+4){p.x=o.x+X/q*(o.r+4);p.z=o.z+Z/q*(o.r+4)}}
  {const X=p.x-you.x,Z=p.z-you.z,q=Math.hypot(X,Z)||1;if(q<5){p.x=you.x+X/q*5;p.z=you.z+Z/q*5}}
  if(p.mode!=='go'&&p.mode!=='hit'&&d>420){const m=p.mode,t=p.t,o=p.loot;const n=setPirate(m,m==='hunt'||m==='in'?-120:170);Object.assign(n,{t,loot:o,laid:p.laid})}}
function kegs(dt){for(const m of IX.mines)if(m.on){m.t-=dt;if(m.t<0){m.on=false;m.g.visible=false;continue}if(you.y<4&&Math.hypot(m.x-you.x,m.z-you.z)<4.7){m.on=false;m.g.visible=false;you.vx*=.55;you.vz*=.55;you.vy+=6;you.spin=you.spin0=1.1;you.turns=1;you.shake=1;thud(30);splash(m.x,m.z,44,1.4);bits(m.x,.5,m.z,'#9a4a26',9);if(M.bags)dropBag('Hit a keg');else note('Hit a keg')}}}
const v_=b=>Math.hypot(b.vx,b.vz);
function sendOff(p,t){p.mode='go';p.t=0;p.on=false;M.phase='run';if(t)say(HE,t,4200)}

/* ---------- how it ends ---------- */
/* one bag keeps two kinds of food cold, so three bags save everything that is still good */
function finishIce(how){if(!M||M.end)return;const mine=M,saved=how==='home'?Math.min(M.good,M.got*2):0,all=saved===FOOD.length,win=saved>2;M.end=how;M.phase='end';M.time=raceT;M.saved=saved;if(M.pir)M.pir.on=false;let top='';
  if(all){const k='M2'+pick.v+(pick.w?'w':''),o=best[k];if(!o||M.time<o){best[k]=M.time;save();top=o?'Your best time with all of the food saved.':''}else top='Your best with all of the food saved is '+fmt(o)+'.'}
  you.cheer=win;if(win){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6);
  say(M.who,how==='spoiled'?'It is too late. Everything in the cooler has spoiled.':all?'Still cold. All of it. You are the hero of this campground.':saved>2?'Most of it is fine. We can work with this.':'That is not much ice. It will save some of the food.');
  setTimeout(()=>{if(M!==mine||(state!=='race'&&state!=='pause'))return;state='over';say('','');const bags=M.got+(M.got===1?' bag':' bags'),bad=FOOD.slice(0,FOOD.length-M.good),list=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
    card(`<h2>${how==='spoiled'?'The food spoiled':all?'Dinner is saved':win?'Most of dinner is saved':'A small dinner'}</h2><p>${how==='spoiled'?`The ice did not get back in time.`:`You brought back ${bags} of ice in ${fmt(M.time)} and saved ${saved} of ${FOOD.length} kinds of food.`}${how==='home'&&bad.length?` The ${list(bad)} spoiled before you got there.`:''}${how==='home'&&M.got*2<M.good?' Each bag keeps two kinds of food cold.':''}</p>${M.beaten>1?'<p>You also sent the lake pirate home.</p>':how==='home'&&M.beaten<2?'<p>The lake pirate leaves for good if you ram him twice. Boost into the side of his boat.</p>':''}${top?`<p>${top}</p>`:''}`,[[all?'Play again':'Try again',start,1],['Change setup',menu],['Main menu',homeAgain]])},win?3000:2400)}

/* ---------- drawn each frame ---------- */
function drawIce(dt){const K=IX,b=you,q=target(),far=(o,r)=>Math.hypot(o.x-b.x,o.z-b.z)<r;K.camp.visible=far(M.camp,2200);K.store.visible=far(M.store,2600);K.ring.visible=!M.end&&M.phase!=='talk';K.ring.position.set(q.x,wave(q.x,q.z,T)*.4+.2,q.z);K.wall.opacity=.16+.07*Math.sin(T*3);{const d=Math.hypot(q.x-b.x,q.z-b.z);K.beacon.opacity=.3*clamp((d-40)/160)+.02}
  K.store.position.y=wave(K.store.position.x,K.store.position.z,T)*.3;K.bags.children.forEach((c,i)=>c.visible=i<M.bags);
  if(K.camp.visible)for(const p of M.pals){poseChar(p.g,{st:0,done:M.end==='home',cheer:M.end==='home'},dt);if(!(M.end==='home'))for(const a of p.g.userData.arms){a.rotation.x=.5+.05*Math.sin(T*1.6+p.i);a.rotation.z=a.userData.k*.1}}
  if(K.store.visible){poseChar(K.clerk,{st:0},dt);for(const a of K.clerk.userData.arms)a.rotation.x=.9+(M.leg==='out'&&M.bags?.35*Math.sin(T*9+a.userData.k):0)}
  /* meltwater drips from the cooler */if(K.camp.visible&&M.left<M.full*.5&&!M.end&&Math.random()<dt*5&&far(M.camp,160)){const v=K.cooler.getWorldPosition(skV);puff(v.x+rnd(.8),v.y-.4,v.z+rnd(.6),rnd(.4),.2,rnd(.4),.35)}
  for(const l of M.loose){l.g.position.set(l.x,wave(l.x,l.z,T)+.3,l.z);l.g.children[0].scale.setScalar(2.6*clamp(.35+l.t/28*.65));l.g.children[0].rotation.set(Math.sin(T*1.6+l.x)*.3,T*.5,.5)}
  for(const m of K.mines)if(m.on){m.g.position.set(m.x,wave(m.x,m.z,T)+.5,m.z);m.g.rotation.set(.35+.12*Math.sin(T*1.9+m.x),T*.4,.2*Math.sin(T*1.4))}if(!M.end)for(const m of K.mines)if(m.on&&far(m,220)&&Math.random()<dt*12){puff(m.x+rnd(.5),3.2,m.z+rnd(.5),rnd(.8),2.5,rnd(.8),.45)}
  for(const q of M.tubes)if(!q.hit){const v=far(q,900);q.g.visible=v;if(v){q.g.position.set(q.x,wave(q.x,q.z,T)+.5,q.z);q.g.rotation.set(Math.sin(T*1.5+q.a)*.09,q.a+T*.25,0)}}
  const p=M.pir;K.pir.visible=K.wake.m.visible=!!p;K.rope.visible=K.hook.visible=false;if(!p){if(M.rise.length&&M.rise[0].g){scene.remove(M.rise[0].g)}M.rise.length=0;return}
  /* he faces the way he is going, leans into turns, and rides the waves */
  const v=v_(p),h=v>4?Math.atan2(-p.vx,-p.vz):p.h,e=Math.atan2(Math.sin(h-p.h),Math.cos(h-p.h));if(p.mode!=='hit')p.h+=e*Math.min(1,dt*4);const y=wave(p.x,p.z,T);K.pir.position.set(p.x,y-.35+clamp(v/50)*.3,p.z);K.pir.rotation.set(clamp(v/60)*.07+Math.sin(T*2.3)*.015,p.h+p.spin,-clamp(e*2,-.35,.35)+Math.sin(T*1.7)*.03,'YXZ');
  K.wake.add(p.x+Math.sin(p.h)*3,p.z+Math.cos(p.h)*3,p.h,v,dt,false);if(v>10&&far(p,350))for(let i=0;i<8;i++){const s=i%2?1:-1,c=Math.cos(p.h),n=-Math.sin(p.h);puff(p.x+c*s*1.9+rnd(.6),y+.2,p.z+n*s*1.9+rnd(.6),p.vx*.45+c*s*6,3+Math.random()*3,p.vz*.45+n*s*6,.6)}
  poseChar(K.pir.userData.cap,{st:clamp(e*3,-1,1),air:false,airT:0,vx:p.vx,vz:p.vz},dt);
  /* the rope and hook */
  if(p.on&&!M.end){const A=skV.set(p.x,y+3.2,p.z).clone(),B=V3(b.x+b.fx*-2.4,b.y+2.1,b.z+b.fz*-2.4).lerp(A,1-Math.min(1,p.held*2.2+.25)),D=B.clone().sub(A),L=D.length()||1;K.rope.visible=K.hook.visible=true;K.rope.position.copy(A);K.rope.scale.set(1,L,1);K.rope.quaternion.setFromUnitVectors(UP,D.divideScalar(L));K.hook.position.copy(B);K.hook.rotation.y=T*4}
  if(M.rise.length){const r=M.rise[0];if(!r.g){r.g=iceBag();r.g.scale.setScalar(1.6);scene.add(r.g)}r.k+=dt/.8;r.g.position.set(lerp(b.x,p.x,r.k),lerp(b.y+1.6,y+3,r.k)+Math.sin(r.k*Math.PI)*3,lerp(b.z,p.z,r.k));r.g.rotation.y=T*7;if(r.k>=1){scene.remove(r.g);M.rise.shift()}}}
/* the opening view: from in front of the boat, with the dock and the cooler behind it */
function iceCam(q){if(!M.cam||camMode===2)return q;const b=you,V=pane(0),k=V.w<V.h?1.7:1,s=Math.sin(M.t*.13)*1.6,rx=-b.fz,rz=b.fx,F=8.5*k;return[b.x+b.fx*F-rx*(7+s),4.1*Math.sqrt(k),b.z+b.fz*F-rz*(7+s),b.x-b.fx*7+rx*2.2,1.7,b.z-b.fz*7+rz*2.2]}

/* ---------- on screen ---------- */
function iceHud(H){const p=M.pir,q=target(),d=Math.hypot(q.x-you.x,q.z-you.z),pct=Math.max(0,Math.ceil(M.left/M.full*100));H.pos.innerHTML='';
  H.clock.innerHTML=(M.phase==='talk'?'':fmt(M.end?M.time:raceT))+`<small>${M.left>0?'Ice at camp '+pct+'%':'Food still good: '+M.good+' of '+FOOD.length}, ${M.leg==='out'&&!M.bags?'store '+far_(d):M.bags+' of '+IC.bags+' bags'}</small>`;
  const e=$('meter'),beam=p&&p.mode==='hunt'&&p.held>.04,load=!beam&&d<IC.ring&&v_(you)<IC.slow&&M.phase!=='talk',on=!M.end&&(beam||load);e.hidden=!on;if(on){e.classList.toggle('bad',!!beam);e.firstElementChild.textContent=beam?'His hook is on your ice':M.leg==='out'?'Loading ice':'Unloading ice';e.lastElementChild.firstElementChild.style.transform=`scaleX(${beam?p.held:M.leg==='out'?M.bags/IC.bags:M.got/Math.max(1,M.got+M.bags)})`}}
function iceMap(g){const dot=(o,c,r,edge=1190)=>{let x=o.x-you.x,z=o.z-you.z;const l=Math.hypot(x,z)||1,k=Math.min(1,edge/l);if(edge>1190&&l>1300)return;g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(you.x+x*k,you.z+z*k,r,0,7);g.fill();g.stroke()};
  for(const c of M.cross)dot(c.h.o,'#f4f1e8',34,1e9);for(const q of M.tubes)if(!q.hit)dot(q,'#f6b91a',26,1e9);for(const m of IX.mines)if(m.on)dot(m,'#e8492f',32,1e9);for(const l of M.loose)dot(l,'#8fd8f5',40);if(!M.end)dot(target(),'#ffc15a',58);if(M.pir&&M.pir.mode!=='go')dot(M.pir,'#152a2e',54)}
