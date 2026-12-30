/* Mission 3, storm warning. A storm is coming up the lake, and nine people are stuck in the coves between Seven Bays and Fort Spokane. Your boat has only so many seats, so choose who to pick up first.
   Both marinas are shelter. The seas, the sky and the rain build as you go. People who wait too long give up and walk out to the road. */
const RS={r:18,/* the ring at a cove, and at a marina */hr:26,slow:9,each:.75,/* seconds for the storm to reach full strength at Fast */build:215,
  /* how long the six groups wait, in seconds at Fast, the shortest first */wait:[100,145,190,240,290,340],need:5};
/* seats for passengers in each boat: x, height, z, and 1 for facing back. Small boats are quick, and the trawler takes six */
const BENCH={0:[[-.5,1.02,1.5],[.5,1.02,1.5],[0,1.02,2.7]],1:[[0,1.02,1.9],[0,1.02,3.1]],2:SEATS[2],3:SEATS[3],4:[[.55,1.1,.3],[-.55,1.05,2.1],[.55,1.05,2.1],[0,1.05,3.1]],5:[[-.8,1.3,1.4],[.8,1.3,1.4],[-.8,1.3,2.6],[.8,1.3,2.6],[-.8,1.3,3.8],[.8,1.3,3.8]]};
/* coves and points on the real shore, as map positions, with names for where they are */
const COVES=[['east cove',20,1620],['west bay',-3060,3180],['hidden cove',-1790,1700],['north cove',-1470,560],['east point',330,-810],['west bank',-690,-2350],['Spokane bay',760,-2830],['far north shore',-420,-4870],['Spokane arm',2960,-5010]];
const HAVENS=[['Seven Bays',-60,2215],['Two Rivers',1735,-3290,{x:1692,z:-3335,h:-Math.PI/2}]]; // the last part is where its shelter floats, beside the docks
let RX=null,GALE=null;
const people_=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];

/* ---------- the storm ---------- */
/* everything between a grey afternoon and the full storm in world.js, with g from 0 to 1 */
const HAZY={hor:'#b4c3cf',zen:'#4d759f',haze:'#9fb0be',sun:'#ffeed6',i:2,h:.88,gr:'#69655a'};
let galeAt=0;
function gale(g,now){GALE=g;SEA=sstep(.12,1,g);WIND=lerp(.8,STORMY.wind,g);waterU.uWind.value=WIND;waterU.uSA.value.set(...ST.map(q=>q[2]*SEA));STORM=STORM?SEA>.4:SEA>.5;
  if(!now&&T-galeAt<.8&&T>=galeAt)return;galeAt=T;const k=sstep(0,.85,g),c=n=>col(HAZY[n]).lerp(col(STORMY[n]),k),hor=c('hor'),zen=c('zen'),haze=c('haze'),sc=c('sun'),a=STORMY.az*Math.PI/180,e=STORMY.el*Math.PI/180;
  U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));U.uHor.value.copy(hor);U.uZen.value.copy(zen);U.uSunC.value.copy(sc);U.uHaze.value.copy(haze);scene.fog.color.copy(haze);U.uDusk.value=0;U.uWx.value=clamp(.45+k*.6);U.uFog.value=lerp(.00014,.0003,k);scene.fog.density=FOG0*lerp(1.1,2.4,k);
  sun.color.copy(sc);sun.intensity=lerp(HAZY.i,STORMY.i,k);HEMI=hemi.intensity=lerp(HAZY.h,STORMY.h,k);hemi.color.copy(zen).lerp(col('#fff'),.55);hemi.groundColor.copy(c('gr'));R.toneMappingExposure=lerp(1,STORMY.ex,k);
  if(now||T-(gale.env||0)>6||T<gale.env){gale.env=T;const h=q=>'#'+q.getHexString();ENV.paint({az:STORMY.az,el:STORMY.el,hor:h(hor),zen:h(zen),haze:h(haze),sun:h(sc),i:sun.intensity,h:HEMI,gr:h(c('gr')),wind:WIND,dusk:0,ex:1,k:1})}}

/* ---------- models ---------- */
function rescueKit(){if(RX)return RX;RX={};
  const light=(r,h,c)=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:c,fog:false}),w=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,fog:false}),b=w.clone();g.add(new THREE.Mesh(new THREE.TorusGeometry(r,.35,8,44).rotateX(Math.PI/2),m),new THREE.Mesh(new THREE.CylinderGeometry(r,r,5,40,1,true).translate(0,2.5,0),w),new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,h,12,1,true).translate(0,h/2,0),b));g.visible=false;scene.add(g);return{g,m,w,b}};
  /* a cove: a log to sit on, a campfire that has gone out, and a tarp */
  RX.site=[0,1,2,3,4,5].map(()=>{const g=new THREE.Group(),l=new THREE.Mesh(new THREE.CylinderGeometry(.34,.4,4.6,10).rotateZ(Math.PI/2),lam('#7a6148'));l.position.y=.34;g.add(l);const t=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.9,4,1),lam('#e2661f'));t.position.set(3.9,.85,2.2);t.rotation.y=.7;g.add(t);for(let i=0;i<7;i++){const a=i/7*6.283,s=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,0),lam('#7d7a74'));s.position.set(-3.2+Math.cos(a)*.6,.1,.6+Math.sin(a)*.6);g.add(s)}g.visible=false;scene.add(g);return{g,l:light(RS.r,70,'#ffc15a')}});
  RX.haven=HAVENS.map(([n,x,z,at])=>{const p=afloat_({x,z},-27),q=at||toShore({x,z},9)||p,h=at?at.h:Math.atan2(-(p.x-q.x),-(p.z-q.z)),g=new THREE.Group();g.position.set(q.x,0,q.z);g.rotation.y=h;g.add(bx(15,.6,7,'#a99a80',0,.6,0),bx(15.6,.3,7.6,'#2f5f4a',0,5.1,.4),bx(15,3.9,.2,'#8a5a3a',0,2.9,3.2));for(const X of[-7.1,7.1])for(const Z of[-3,3])g.add(bx(.24,4.4,.24,'#f1ede0',X,2.9,Z));g.add(bx(13,.5,.8,'#6d4a3a',0,1.2,1.6));
    const s=new THREE.Mesh(new THREE.PlaneGeometry(10.5,1.5),textMat(n.toUpperCase()+' SHELTER','#14505c','#fff6e0',1024,146));s.position.set(0,6.1,-3.1);s.rotation.y=Math.PI;g.add(s);g.visible=false;scene.add(g);return{n,x:p.x,z:p.z,g,l:light(RS.hr,150,'#4fd184')}});
  return RX}
const afloat_=(o,m)=>{for(let i=0;i<6;i++)afloat(o,m);return o};

/* ---------- setting up ---------- */
function clearRescue(){GALE=null;$('calls').hidden=true;document.body.classList.remove('calls');if(RX){for(const s of RX.site)s.g.visible=s.l.g.visible=false;for(const h of RX.haven)h.g.visible=h.l.g.visible=false}if(M&&M.rescue)for(const p of M.folk){if(p.g.parent)p.g.parent.remove(p.g);if(p.vest.parent)p.vest.parent.remove(p.vest);p.g.scale.setScalar(1)}}
function setRescue(){const K=rescueKit(),r=rng(run*29+11),d=pick.ds[0],mix_=a=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(e=>e[1]),k=SPEEDS[1][1]/SPD,H=K.haven;clearAir();
  const b=you,A=H[0],up=along(150*STEP);b.put(0,0);Object.assign(b,{x:A.x,z:A.z});b.h=b.ch=Math.atan2(-(up.x-A.x),-(up.z-A.z));b.track(true);b.wake.clear();b.snap=true;b.boost=.6;
  const folk=mix_(CHARS.map((_,i)=>i).filter(i=>i!==d)).slice(0,9).map(i=>{const g=crewman(i),vest=vestOn(CHARS[i]);g.userData.body.add(vest);return{i,g,vest,name:CHARS[i].name,at:'cove'}}),left=[...folk];
  /* six coves out of nine, never the two farthest ones together with short waits */
  const sizes=mix_([2,2,2,1,1,1]),C=mix_(COVES).slice(0,6),W=mix_(RS.wait);const sites=C.map(([n,x,z],i)=>{const s=K.site[i],q=toShore({x,z},-3)||{x,z,nx:0,nz:1},w=afloat_({x:q.x+q.nx*22,z:q.z+q.nz*22},-15),who=left.splice(0,sizes[i]);s.g.position.set(q.x,Math.max(.4,height(q.x,q.z))-.1,q.z);s.g.rotation.y=Math.atan2(-(w.x-q.x),-(w.z-q.z));who.forEach((p,j)=>{p.g.position.set(who.length>1?(j?1.05:-1.05):0,.62,0);p.g.rotation.set(0,0,0);p.g.scale.setScalar(1.1*(CHARS[p.i].size||1));s.g.add(p.g)});
    const wait=Math.max(W[i]*k,(Math.hypot(w.x-A.x,w.z-A.z)/(40*SPD)+22));return{n,x:w.x,z:w.z,who,left:wait,full:wait,s,load:0,done:''}});
  const l=Math.hypot(.5,-.86);seaDir(.5/l,-.86/l);STORM=false;gale(.08,true);
  M={def:MISSIONS[2],rescue:true,run,phase:'talk',t:0,step:0,cam:true,end:'',folk,sites,cap:BENCH[pick.bs[0]].length,aboard:[],safe:[],gone:[],swim:[],hurt:0,pv:[0,0],drop:0,far:0,k,seats:BENCH[pick.bs[0]]};state='race';raceT=clock=0}
const RADIO='Marina radio';
const RES_SAY=[[.5,()=>say(RADIO,'Storm warning for Lake Roosevelt. High winds and big waves are coming up from the south.')],[5,()=>say(RADIO,'Nine people are still out in the coves between here and Fort Spokane, and nobody else can go.')],
  [9.6,()=>say(name1(),'I have '+M.cap+' seats'+'. I will have to make a few trips.')],[13,()=>rescueGo()]];
function rescueGo(){if(M.phase!=='talk')return;M.phase='run';M.cam=false;you.snap=true;say('','');raceT=clock=0;toast('Bring them in','The list shows how long each group will wait. Stop in a gold ring to pick people up, and in a green ring to let them off.')}

/* ---------- each step ---------- */
const waiting=()=>M.sites.filter(s=>!s.done);
function seat(p,k){const S=M.seats[k];if(p.g.parent)p.g.parent.remove(p.g);p.g.position.set(S[0],S[1],S[2]);p.g.rotation.set(0,S[3]?Math.PI:0,0);p.g.scale.setScalar(.92*(CHARS[p.i].size||1));you.body.add(p.g)}
/* a hard knock puts one passenger in the water. Everyone has a life jacket, so they float and wave until you come back */
function overboard(why){if(!M.aboard.length||M.hurt>T)return;M.hurt=T+8;const p=M.aboard.pop(),k=Math.random()<.5?-1:1,o=afloat_({x:you.x-you.fx*12-you.fz*k*8,z:you.z-you.fz*12+you.fx*k*8},-10);p.at='water';if(p.g.parent)p.g.parent.remove(p.g);p.g.scale.setScalar(1.25);p.g.rotation.set(0,0,0);scene.add(p.g);M.swim.push({p,x:o.x,z:o.z,arm:1.5,t:70});splash(o.x,o.z,26);longNote(why+'. '+p.name+' fell in. Go back',3200);beep(210,.3)}
function rescueStep(dt){M.t+=dt;if(M.phase==='end')return;
  if(M.phase==='talk'){raceT=clock=0;gale(.08+M.t*.002);while(M&&M.phase==='talk'&&M.step<RES_SAY.length&&M.t>=RES_SAY[M.step][0])RES_SAY[M.step++][1]();if(M.phase==='talk'&&(you.th>.05||Math.abs(you.v)>3))rescueGo();return}
  gale(clamp(.1+raceT/(RS.build*M.k)*.9));const v=v_(you),on=s=>Math.hypot(s.x-you.x,s.z-you.z);
  if(!M.big&&STORM){M.big=1;say(RADIO,'The waves are getting big out there. Stay close to shore where you can. It is calmer.',5000)}
  let near=false;for(const s of M.sites){if(s.done)continue;const d=on(s),here=d<RS.r&&you.y<4;
    /* nobody leaves while you are right there picking them up */
    if(!here||M.aboard.length>=M.cap||v>RS.slow*2)s.left-=dt;if(s.left<0){s.done='left';for(const p of s.who){p.at='road';M.gone.push(p);if(p.g.parent)p.g.parent.remove(p.g)}say(RADIO,people_(s.who.map(p=>p.name))+(s.who.length>1?' have':' has')+' given up waiting, and '+(s.who.length>1?'they are':'is')+' walking out to the road in the rain.',4600);beep(200,.4);continue}
    if(!s.told&&s.left<28*M.k){s.told=1;longNote(people_(s.who.map(p=>p.name))+' will not wait much longer',2800);beep(420,.2)}
    if(!here)continue;near=true;if(M.aboard.length>=M.cap){if(!(M.slowT>T)){M.slowT=T+4;note('No seats left. Take them to a marina')}}
    else if(v<RS.slow){s.load+=dt;M.busy=s;if(s.load>RS.each){s.load=0;const p=s.who.shift();p.at='boat';M.aboard.push(p);seat(p,M.aboard.length-1);beep(560+M.aboard.length*70,.14);if(!s.who.length){s.done='picked';M.busy=null;const L=["Thank you! It's freezing out here.",'I thought nobody was coming.','You came! Go, go, go.','My phone got wet two hours ago.','I am never camping again.','Is there anything to eat on this boat?'];say(p.name,L[(M.n=(M.n||0)+1)%L.length],2800)}}}
    else{s.load=0;if(!(M.slowT>T)){M.slowT=T+3;note('Slow down to pick '+(s.who.length>1?'them':'someone')+' up')}}}
  if(!near)M.busy=null;
  /* letting people off */
  M.off=null;for(const h of RX.haven)if(M.aboard.length&&on(h)<RS.hr&&you.y<4){if(v<RS.slow){M.off=h;M.drop+=dt;if(M.drop>.5){M.drop=0;const p=M.aboard.pop();p.at='safe';M.safe.push(p);if(p.g.parent)p.g.parent.remove(p.g);const n=h.n===RX.haven[0].n?0:1,c=M.safe.filter(q=>q.h===n).length;p.h=n;p.g.position.set(-5.6+c*1.4,1.45,1.5);p.g.rotation.set(0,0,0);p.g.scale.setScalar(CHARS[p.i].size||1);h.g.add(p.g);beep(520+M.safe.length*50,.12);if(!M.aboard.length)longNote(M.safe.length+' of 9 safe',2000)}}else if(!(M.slowT>T)){M.slowT=T+3;note('Slow down to let them off')}}
  /* knocks, and people in the water */
  {const j=Math.hypot(you.vx-M.pv[0],you.vz-M.pv[1]);if(you.touch>1.4&&j>8||you.bump>9)overboard(sd(you.x,you.z)>-6?'Hit the shore':'Hard knock');M.pv=[you.vx,you.vz]}for(const l of logs)if(l.hit&&!l.ice){l.ice=1;overboard('Hit a log')}
  for(const w of M.swim){w.arm-=dt;w.t-=dt;w.x+=ST[0].x*1.2*dt*SEA;w.z+=ST[0].z*1.2*dt*SEA;afloat(w,-9);if(w.arm<0&&on(w)<10&&v<26&&you.y<5&&M.aboard.length<M.cap){w.t=-9;w.p.at='boat';M.aboard.push(w.p);seat(w.p,M.aboard.length-1);note(w.p.name+' is back on board');beep(880,.15)}
    else if(w.t<0&&w.t>-5){w.t=-9;w.p.at='road';M.gone.push(w.p);scene.remove(w.p.g);say(RADIO,'A patrol boat picked up '+w.p.name+' and is heading in.',4000)}}M.swim=M.swim.filter(w=>w.t>-5);
  /* logs come loose as the lake gets rough */
  M.far+=v*dt;if(M.far>270){M.far=0;const n=1+Math.round(GALE*3);for(let i=0;i<n;i++){const d=480+rnd(70),o=rnd(50),q={x:you.x+you.vx/(v||1)*d-you.vz/(v||1)*o,z:you.z+you.vz/(v||1)*d+you.vx/(v||1)*o};if(sd(q.x,q.z)<-16&&M.sites.concat(RX.haven).every(s=>Math.hypot(s.x-q.x,s.z-q.z)>70)&&!solids.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<s.r+12))addLog(q,6+Math.random()*5,Math.random()*3)}for(let i=logs.length-1;i>=0;i--){const l=logs[i];if(l.made&&on(l)>1400){scene.remove(l.g);logs.splice(i,1)}}}
  if(!waiting().length&&!M.aboard.length&&!M.swim.length)finishRescue()}

/* ---------- how it ends ---------- */
function finishRescue(){if(!M||M.end)return;const mine=M,n=M.safe.length,all=n===9,win=n>=RS.need;M.end='done';M.phase='end';M.time=raceT;let top='';
  const k='M3'+pick.v,o=best[k+'n'];if(n&&(!o||n>o)){best[k+'n']=n;save();if(o)top='That is your most so far. Before, it was '+o+'.'}else if(o&&!all)top='Your most is '+o+' of 9.';if(all){const q=best[k];if(!q||M.time<q){best[k]=M.time;save();if(q)top='Your best time with everyone safe.'}else top='Your best time with everyone safe is '+fmt(q)+'.'}
  you.cheer=win;if(win){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6);say(RADIO,all?'That is everyone. Nine people, all accounted for. Now get off that lake.':win?'That is all we can do tonight. You did well out there.':'The lake is closed. Come in and get dry.');
  setTimeout(()=>{if(M!==mine||(state!=='race'&&state!=='pause'))return;state='over';say('','');const g=people_(M.gone.map(p=>p.name));
    card(`<h2>${all?'Everyone is safe':win?'Most of them are safe':'The storm won'}</h2><p>You brought in ${n} of 9 people in ${fmt(M.time)}.${M.gone.length?` ${g} got home without you, cold and wet.`:''}</p><p>${all?'Try it with a boat that has fewer seats.':'The calls change every time. Pick up people who are close together, and use both marinas.'}</p>${top?`<p>${top}</p>`:''}`,[[all?'Play again':'Try again',start,1],['Change setup',menu],['Main menu',homeAgain]])},win?3200:2600)}

/* ---------- drawn each frame ---------- */
const urgent=s=>clamp((s.left-15*M.k)/(70*M.k));
function drawRescue(dt){const b=you,far=(o,r)=>Math.hypot(o.x-b.x,o.z-b.z)<r,go=M.phase==='run';M.sites.forEach(s=>{const V=far(s,1600);s.s.g.visible=V;const l=s.s.l;l.g.visible=go&&!s.done;if(l.g.visible){l.g.position.set(s.x,wave(s.x,s.z,T)*.5+.2,s.z);const u=urgent(s);l.m.color.set('#ff3a22').lerp(col('#ffc15a'),u);l.w.color.copy(l.m.color);l.b.color.copy(l.m.color);l.w.opacity=.17+.07*Math.sin(T*(u<.5?6:3));l.b.opacity=.32*clamp((Math.hypot(s.x-b.x,s.z-b.z)-30)/120)+.03}
    if(V)for(const p of s.who)poseChar(p.g,{st:0,done:true,cheer:true},dt)});
  for(const h of RX.haven){const V=far(h,2200);h.g.visible=V;h.g.position.y=wave(h.g.position.x,h.g.position.z,T)*.25;h.l.g.visible=go&&M.aboard.length>0;if(h.l.g.visible){h.l.g.position.set(h.x,wave(h.x,h.z,T)*.5+.2,h.z);h.l.b.opacity=.32*clamp((Math.hypot(h.x-b.x,h.z-b.z)-40)/140)+.03}}
  for(const p of M.folk){if(p.at==='boat'){poseChar(p.g,{st:b.st,air:b.air,airT:b.airT,vx:b.vx,vz:b.vz},dt)}else if(p.at==='safe')poseChar(p.g,{st:0,done:!!M.end,cheer:!!M.end},dt)}
  for(const w of M.swim){poseChar(w.p.g,{st:0,done:true,cheer:true},dt);w.p.g.position.set(w.x,wave(w.x,w.z,T)-.55,w.z);w.p.g.rotation.set(Math.sin(T*1.7+w.x)*.12,Math.atan2(-(b.x-w.x),-(b.z-w.z)),Math.sin(T*1.3)*.12)}}
/* the opening view: the boat, with the marina behind it */
function rescueCam(q){if(!M.cam||camMode===2)return q;const b=you,V=pane(0),k=V.w<V.h?1.7:1,s=Math.sin(M.t*.13)*1.6,rx=-b.fz,rz=b.fx,F=9*k;return[b.x+b.fx*F-rx*(6+s),3.8*Math.sqrt(k),b.z+b.fz*F-rz*(6+s),b.x-b.fx*6+rx*1.6,1.8,b.z-b.fz*6+rz*1.6]}

/* ---------- on screen ---------- */
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let callsK='';function rescueHud(H){const n=waiting().reduce((a,s)=>a+s.who.length,0);H.pos.innerHTML='';H.clock.innerHTML=(M.phase==='talk'?'':fmt(M.end?M.time:raceT))+`<small>${M.aboard.length} of ${M.cap} ${M.cap===1?'seat':'seats'} full, ${M.safe.length} of 9 safe</small>`;
  const s=M.busy,off=M.off&&M.aboard.length,on=!M.end&&!!(s||off),e=$('meter');e.hidden=!on;if(on){e.classList.remove('bad');e.firstElementChild.textContent=off?'Letting them off':'Getting on board';e.lastElementChild.firstElementChild.style.transform=`scaleX(${off?clamp(M.drop/.5):clamp(s.load/RS.each)})`}
  /* who is waiting, the most urgent first, with the way to them */
  const L=$('calls');L.hidden=M.phase!=='run'||(on&&innerWidth<=620);document.body.classList.toggle('calls',!L.hidden);if(L.hidden)return;const row=(o,t,c,b)=>{const x=o.x-you.x,z=o.z-you.z,f=x*you.fx+z*you.fz,r=-x*you.fz+z*you.fx,a=Math.round(Math.atan2(r,f)*180/Math.PI/6)*6;return`<li class="${c}"><i style="transform:rotate(${a}deg)"></i><span>${t}</span><b>${b}</b><em>${(Math.hypot(x,z)/MILE).toFixed(1)} mi</em></li>`};
  /* the marinas come first once every seat is taken */const go=M.aboard.length?RX.haven.map(h=>row(h,h.n,'ok','')):[],full=M.aboard.length>=M.cap;const h=[...(full?go:[]),...M.swim.map(w=>row(w,w.p.name+', in the water','bad',mmss(w.t))),...waiting().sort((a,b)=>a.left-b.left).map(s=>row(s,s.who.map(p=>p.name).join(', '),urgent(s)<.35?'bad':'',mmss(s.left))),...(full?[]:go)].join('');if(h!==callsK){callsK=h;L.innerHTML=h}}
function rescueMap(g){const dot=(o,c,r,ring)=>{let x=o.x-you.x,z=o.z-you.z;const l=Math.hypot(x,z)||1,k=Math.min(1,1190/l);x=you.x+x*k;z=you.z+z*k;g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(x,z,r,0,7);g.fill();g.stroke();if(ring!=null){g.strokeStyle='#152a2e';g.lineWidth=16;g.beginPath();g.arc(x,z,r-2,-1.571,-1.571+6.283*ring);g.stroke()}};
  for(const h of RX.haven)dot(h,'#4fd184',M.aboard.length?62:40);if(M.end)return;for(const s of waiting())dot(s,urgent(s)<.35?'#ff3a22':'#ffc15a',s.who.length>1?66:50,s.left/s.full);for(const w of M.swim)dot(w,VEST,46)}
