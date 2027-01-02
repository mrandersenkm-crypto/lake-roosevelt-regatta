/* Mission 3, storm warning. A storm is coming up the lake, and four people are stuck along the shore between Seven Bays and Fort Spokane, each in a place picked at random every time. Your boat has only so many seats, so choose who to pick up first.
   Both marinas are shelter. The seas, the sky and the rain build as you go. People who wait too long give up and walk out to the road. */
const RS={r:18,/* the ring at a cove, and at a marina */hr:26,slow:9,each:.75,/* seconds for the storm to reach full strength at Fast */build:215,
  /* how many people there are, and how many make it a good result */
  folk:4,need:3,/* each waits at least this long, in seconds at Fast, and longer if that is what the trip takes at an easy speed (meters a second at Fast) */wait:110,easy:33};
/* seats for passengers in each boat: x, height, z, and 1 for facing back. Small boats are quick, and the trawler takes six */
const BENCH={0:[[-.5,1.02,1.5],[.5,1.02,1.5],[0,1.02,2.7]],1:[[0,1.02,1.9],[0,1.02,3.1]],2:SEATS[2],3:SEATS[3],4:[[.55,1.1,.3],[-.55,1.05,2.1],[.55,1.05,2.1],[0,1.05,3.1]],5:[[-.8,1.3,1.4],[.8,1.3,1.4],[-.8,1.3,2.6],[.8,1.3,2.6],[-.8,1.3,3.8],[.8,1.3,3.8]]};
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
  const light=(r,h,c)=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:c,fog:false}),w=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,fog:false}),b=w.clone();g.add(new THREE.Mesh(new THREE.TorusGeometry(r,.35,8,44).rotateX(Math.PI/2),m),new THREE.Mesh(new THREE.CylinderGeometry(r,r,5,40,1,true).translate(0,2.5,0),w),new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,h,14,1,true).translate(0,h/2,0),b));g.visible=false;scene.add(g);return{g,m,w,b}};
  /* a cove: a log to sit on, a campfire that has gone out, and a tarp */
  RX.site=[0,1,2,3].map(()=>{const g=new THREE.Group(),l=new THREE.Mesh(new THREE.CylinderGeometry(.34,.4,4.6,10).rotateZ(Math.PI/2),lam('#7a6148'));l.position.y=.34;g.add(l);const t=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.9,4,1),lam('#e2661f'));t.position.set(3.9,.85,2.2);t.rotation.y=.7;g.add(t);for(let i=0;i<7;i++){const a=i/7*6.283,s=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,0),lam('#7d7a74'));s.position.set(-3.2+Math.cos(a)*.6,.1,.6+Math.sin(a)*.6);g.add(s)}g.visible=false;scene.add(g);return{g,l:light(RS.r,70,'#ffc15a')}});
  RX.haven=HAVENS.map(([n,x,z,at])=>{const p=afloat_({x,z},-27),q=at||toShore({x,z},9)||p,h=at?at.h:Math.atan2(-(p.x-q.x),-(p.z-q.z)),g=new THREE.Group();g.position.set(q.x,0,q.z);g.rotation.y=h;g.add(bx(15,.6,7,'#a99a80',0,.6,0),bx(15.6,.3,7.6,'#2f5f4a',0,5.1,.4),bx(15,3.9,.2,'#8a5a3a',0,2.9,3.2));for(const X of[-7.1,7.1])for(const Z of[-3,3])g.add(bx(.24,4.4,.24,'#f1ede0',X,2.9,Z));g.add(bx(13,.5,.8,'#6d4a3a',0,1.2,1.6));
    const s=new THREE.Mesh(new THREE.PlaneGeometry(10.5,1.5),textMat(n.toUpperCase()+' SHELTER','#14505c','#fff6e0',1024,146));s.position.set(0,6.1,-3.1);s.rotation.y=Math.PI;g.add(s);g.visible=false;scene.add(g);return{n,x:p.x,z:p.z,g,l:light(RS.hr,150,seeC('ok'))}});
  return RX}
const afloat_=(o,m)=>{for(let i=0;i<6;i++)afloat(o,m);return o};

/* ---------- setting up ---------- */
/* places on the shore, anywhere a boat can reach between the two marinas and a little past them. They are spread out, clear of docks and buildings, and never on a cliff */
function anyShore(r,f){const N=RX.net,C=[];for(let j=2;j<N.h-2;j++)for(let i=2;i<N.w-2;i++){const k=j*N.w+i;if(N.wet[k]&&f[k]<65535&&f[k]/5*WG>800&&(!N.wet[k-1]||!N.wet[k+1]||!N.wet[k-N.w]||!N.wet[k+N.w]))C.push(k)}
  const out=[],ok=(o,m)=>out.every(q=>Math.hypot(q.w.x-o.x,q.w.z-o.z)>m)&&RX.haven.every(h=>Math.hypot(h.x-o.x,h.z-o.z)>420);
  for(let g=0;g<4000&&out.length<RS.folk;g++){const k=C[Math.floor(r()*C.length)],x=N.x0+(k%N.w+.5)*WG,z=N.z0+((k/N.w|0)+.5)*WG,loose=g>1500;if(!ok({x,z},loose?400:900))continue;const q=toShore({x,z},-3);if(!q||!Number.isFinite(q.nx)||Math.hypot(q.x-x,q.z-z)>90)continue;
    /* the ground there, and a few steps behind, has to be low enough to stand on */
    const y=height(q.x,q.z);if(y>3.2||height(q.x-q.nx*9,q.z-q.nz*9)>(loose?12:7))continue;const w=afloat_({x:q.x+q.nx*22,z:q.z+q.nz*22},-15);if(sd(w.x,w.z)>-10||Math.hypot(w.x-q.x,w.z-q.z)>46||netNear(w.x,w.z,f)<0||solids.some(s=>Math.hypot(s.x-w.x,s.z-w.z)<s.r+40)||marks.some(m=>!m.userData.moves&&Math.hypot(m.position.x-q.x,m.position.z-q.z)<45))continue;out.push({q,w})}return out}
function clearRescue(){GALE=null;$('calls').hidden=true;document.body.classList.remove('calls');if(RX){for(const s of RX.site)s.g.visible=s.l.g.visible=false;for(const h of RX.haven)h.g.visible=h.l.g.visible=false;for(const o of[...RX.site,...RX.haven])if(o.sign)o.sign.visible=false}if(M&&M.rescue)for(const p of M.folk){if(p.g.parent)p.g.parent.remove(p.g);if(p.vest.parent)p.vest.parent.remove(p.vest);p.g.scale.setScalar(1)}}
function setRescue(){const K=rescueKit(),r=rng(1+Math.floor((window.LUCK??Math.random())*1e9)),d=pick.ds[0],mix_=a=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(e=>e[1]),k=SPEEDS[1][1]/SPD,H=K.haven;clearAir();
  const b=you,A=H[0],up=along(150*STEP);b.put(0,0);Object.assign(b,{x:A.x,z:A.z});b.h=b.ch=Math.atan2(-(up.x-A.x),-(up.z-A.z));b.track(true);b.wake.clear();b.snap=true;b.boost=.6;
  const folk=mix_(CHARS.map((_,i)=>i).filter(i=>i!==d)).slice(0,RS.folk).map(i=>{const g=crewman(i),vest=vestOn(CHARS[i]);g.userData.body.add(vest);return{i,g,vest,name:CHARS[i].name,at:'shore'}}),left=[...folk];
  waterNet();for(const h of H)h.field=h.field&&h.net===RX.net?h.field:(h.net=RX.net,fieldTo(h));
  const sites=anyShore(r,H[0].field).map(({q,w},i)=>{const s=K.site[i],who=left.splice(0,1);s.g.position.set(q.x,Math.max(.4,height(q.x,q.z))-.1,q.z);s.g.rotation.y=Math.atan2(-(w.x-q.x),-(w.z-q.z));who.forEach(p=>{p.g.position.set(0,.62,0);p.g.rotation.set(0,0,0);p.g.scale.setScalar(1.1*(CHARS[p.i].size||1));s.g.add(p.g)});const o={x:w.x,z:w.z,who,left:0,full:0,s,load:0,done:''};o.field=fieldTo(o);return o});
  /* go round them as the dotted line would, nearest first and back to a marina when the seats are full, to see how long each has to wait */
  {const far=(f,o)=>f[netNear(o.x,o.z,f)]/5*WG,cap=BENCH[pick.bs[0]].length,todo=[...sites];let at=A,t=0,n=0;while(todo.length){if(n>=cap){const h=far(H[0].field,at)<far(H[1].field,at)?H[0]:H[1];t+=far(h.field,at)/(RS.easy*SPD)+14;at=h;n=0;continue}todo.sort((a,b)=>far(a.field,at)-far(b.field,at));const o=todo.shift();t+=far(o.field,at)/(RS.easy*SPD)+10;at=o;n++;o.left=o.full=Math.max(RS.wait*k,t*1.2+25)+r()*25*k}}
  sites.sort((a,b)=>a.left-b.left).forEach((s,i)=>s.no=i+1);
  const l=Math.hypot(.5,-.86);seaDir(.5/l,-.86/l);STORM=false;gale(.08,true);
  M={def:MISSIONS[2],rescue:true,run,phase:'talk',t:0,step:0,cam:true,end:'',folk,sites,cap:BENCH[pick.bs[0]].length,aboard:[],safe:[],gone:[],swim:[],hurt:0,pv:[0,0],drop:0,far:0,goal:null,pick:null,wayAt:-9,mk:.07,k,seats:BENCH[pick.bs[0]]};state='race';raceT=clock=0}
const RADIO='Marina radio';
const RES_SAY=[[.5,()=>say(RADIO,'Storm warning for Lake Roosevelt. High winds and big waves are coming up from the south.')],[5,()=>say(RADIO,'Four people are still out along the shore between here and Fort Spokane, and nobody else can go.')],
  [9.6,()=>say(name1(),'I have '+M.cap+(M.cap===1?' seat':' seats')+(M.cap<RS.folk?'. I will have to make more than one trip.':'. That is enough for everyone.'))],[13,()=>rescueGo()]];
function rescueGo(){if(M.phase!=='talk')return;M.phase='run';M.cam=false;you.snap=true;say('','');raceT=clock=0;toast('Bring them in','Follow the dotted line on the map, or head for the numbered signs. Stop in a gold ring to pick people up, and in a '+seeC('okName')+' ring at a marina to let them off. '+(touch?'Tap a name':'Click a name or press Q')+' to go to someone else. '+(touch?'Tap':'Click')+' the map for a big chart.')}

/* ---------- each step ---------- */
const waiting=()=>M.sites.filter(s=>!s.done);
function seat(p,k){const S=M.seats[k];if(p.g.parent)p.g.parent.remove(p.g);p.g.position.set(S[0],S[1],S[2]);p.g.rotation.set(0,S[3]?Math.PI:0,0);p.g.scale.setScalar(.92*(CHARS[p.i].size||1));you.body.add(p.g)}
/* a hard knock puts one passenger in the water. Everyone has a life jacket, so they float and wave until you come back */
function overboard(why){if(!M.aboard.length||M.hurt>T)return;M.hurt=T+14;const p=M.aboard.pop(),k=Math.random()<.5?-1:1,o=afloat_({x:you.x-you.fx*12-you.fz*k*8,z:you.z-you.fz*12+you.fx*k*8},-10);p.at='water';if(p.g.parent)p.g.parent.remove(p.g);p.g.scale.setScalar(1.25);p.g.rotation.set(0,0,0);scene.add(p.g);const w={p,x:o.x,z:o.z,arm:1.5,t:70};w.field=fieldTo(w);M.swim.push(w);M.pick=null;M.wayAt=-9;splash(o.x,o.z,26);longNote(why+'. '+p.name+' fell in. Go back',3200);beep(210,.3)}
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
  M.off=null;for(const h of RX.haven)if(M.aboard.length&&on(h)<RS.hr&&you.y<4){if(v<RS.slow){M.off=h;M.drop+=dt;if(M.drop>.5){M.drop=0;const p=M.aboard.pop();p.at='safe';M.safe.push(p);if(p.g.parent)p.g.parent.remove(p.g);const n=h.n===RX.haven[0].n?0:1,c=M.safe.filter(q=>q.h===n).length;p.h=n;p.g.position.set(-5.6+c*1.4,1.45,1.5);p.g.rotation.set(0,0,0);p.g.scale.setScalar(CHARS[p.i].size||1);h.g.add(p.g);beep(520+M.safe.length*50,.12);if(!M.aboard.length)longNote(M.safe.length+' of '+RS.folk+' safe',2000)}}else if(!(M.slowT>T)){M.slowT=T+3;note('Slow down to let them off')}}
  /* knocks, and people in the water */
  {const j=Math.hypot(you.vx-M.pv[0],you.vz-M.pv[1]);if(you.touch>1.4&&j>13||you.bump>12)overboard(sd(you.x,you.z)>-6?'Hit the shore':'Hard knock');M.pv=[you.vx,you.vz]}for(const l of logs)if(l.hit&&!l.ice){l.ice=1;overboard('Hit a log')}
  for(const w of M.swim){w.arm-=dt;w.t-=dt;w.x+=ST[0].x*1.2*dt*SEA;w.z+=ST[0].z*1.2*dt*SEA;afloat(w,-9);if(w.arm<0&&on(w)<10&&v<26&&you.y<5&&M.aboard.length<M.cap){w.t=-9;w.p.at='boat';M.aboard.push(w.p);seat(w.p,M.aboard.length-1);note(w.p.name+' is back on board');beep(880,.15)}
    else if(w.t<0&&w.t>-5){w.t=-9;w.p.at='road';M.gone.push(w.p);scene.remove(w.p.g);say(RADIO,'A patrol boat picked up '+w.p.name+' and is heading in.',4000)}}M.swim=M.swim.filter(w=>w.t>-5);
  /* logs come loose as the lake gets rough */
  M.far+=v*dt;if(M.far>270){M.far=0;const n=1+Math.round(GALE*3);for(let i=0;i<n;i++){const d=480+rnd(70),o=rnd(50),q={x:you.x+you.vx/(v||1)*d-you.vz/(v||1)*o,z:you.z+you.vz/(v||1)*d+you.vx/(v||1)*o};if(sd(q.x,q.z)<-16&&M.sites.concat(RX.haven).every(s=>Math.hypot(s.x-q.x,s.z-q.z)>70)&&!solids.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<s.r+12))addLog(q,6+Math.random()*5,Math.random()*3)}for(let i=logs.length-1;i>=0;i--){const l=logs[i];if(l.made&&on(l)>1400){scene.remove(l.g);logs.splice(i,1)}}}
  if(!waiting().length&&!M.aboard.length&&!M.swim.length)finishRescue()}

/* ---------- how it ends ---------- */
function finishRescue(){if(!M||M.end)return;const mine=M,n=M.safe.length,all=n===RS.folk,win=n>=RS.need;M.end='done';M.phase='end';M.time=raceT;let top='';
  const k='M3b'+pick.v,o=best[k+'n'];if(n&&(!o||n>o)){best[k+'n']=n;save();if(o)top='That is your most so far. Before, it was '+o+'.'}else if(o&&!all)top='Your most is '+o+' of '+RS.folk+'.';if(all){const q=best[k];if(!q||M.time<q){best[k]=M.time;save();if(q)top='Your best time with everyone safe.'}else top='Your best time with everyone safe is '+fmt(q)+'.'}
  you.cheer=win;if(win){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6);say(RADIO,all?'That is everyone. Four people, all accounted for. Now get off that lake.':win?'That is all we can do tonight. You did well out there.':'The lake is closed. Come in and get dry.');
  setTimeout(()=>{if(M!==mine||(state!=='race'&&state!=='pause'))return;state='over';say('','');const g=people_(M.gone.map(p=>p.name));
    card(`<h2>${all?'Everyone is safe':win?'Most of them are safe':'The storm won'}</h2><p>You brought in ${n} of ${RS.folk} people in ${fmt(M.time)}.${M.gone.length?` ${g} got home without you, cold and wet.`:''}</p><p>${all?'Try it with a boat that has fewer seats.':'Everyone is somewhere new each time. Pick up people who are close together, and use both marinas.'}</p>${top?`<p>${top}</p>`:''}`,[[all?'Play again':'Try again',start,1],['Change setup',menu],['Main menu',homeAgain]])},win?3200:2600)}

/* ---------- drawn each frame ---------- */
const urgent=s=>clamp((s.left-15*M.k)/(70*M.k));
function drawRescue(dt){const b=you,far=(o,r)=>Math.hypot(o.x-b.x,o.z-b.z)<r,go=M.phase==='run';M.sites.forEach(s=>{const V=far(s,1600);s.s.g.visible=V;const l=s.s.l;l.g.visible=go&&!s.done;if(l.g.visible){l.g.position.set(s.x,wave(s.x,s.z,T)*.5+.2,s.z);const u=urgent(s);l.m.color.set('#ff3a22').lerp(col('#ffc15a'),u);l.w.color.copy(l.m.color);l.b.color.copy(l.m.color);l.w.opacity=.17+.07*Math.sin(T*(u<.5?6:3));l.b.opacity=(M.goal===s?.72:.45)*clamp((Math.hypot(s.x-b.x,s.z-b.z)-30)/120)+.03}signAt(s.s,s,s.no,go&&!s.done,M.goal===s,urgent(s)<.35?'#ff3a22':'#ffc15a')
    if(V)for(const p of s.who)poseChar(p.g,{st:0,done:true,cheer:true},dt)});
  for(const h of RX.haven){const V=far(h,2200);h.g.visible=V;h.g.position.y=wave(h.g.position.x,h.g.position.z,T)*.25;h.l.g.visible=go&&M.aboard.length>0;if(h.l.g.visible){h.l.g.position.set(h.x,wave(h.x,h.z,T)*.5+.2,h.z);h.l.b.opacity=(M.goal===h?.72:.45)*clamp((Math.hypot(h.x-b.x,h.z-b.z)-40)/140)+.03}signAt(h,h,0,h.l.g.visible,M.goal===h,seeC('ok'))}
  for(const p of M.folk){if(p.at==='boat'){poseChar(p.g,{st:b.st,air:b.air,airT:b.airT,vx:b.vx,vz:b.vz},dt)}else if(p.at==='safe')poseChar(p.g,{st:0,done:!!M.end,cheer:!!M.end},dt)}
  for(const w of M.swim){poseChar(w.p.g,{st:0,done:true,cheer:true},dt);w.p.g.position.set(w.x,wave(w.x,w.z,T)-.55,w.z);w.p.g.rotation.set(Math.sin(T*1.7+w.x)*.12,Math.atan2(-(b.x-w.x),-(b.z-w.z)),Math.sin(T*1.3)*.12)}}
/* the opening view: the boat, with the marina behind it */
function rescueCam(q){if(!M.cam||camMode===2)return q;const b=you,V=pane(0),k=V.w<V.h?1.7:1,s=Math.sin(M.t*.13)*1.6,rx=-b.fz,rz=b.fx,F=9*k;return[b.x+b.fx*F-rx*(6+s),3.8*Math.sqrt(k),b.z+b.fz*F-rz*(6+s),b.x-b.fx*6+rx*1.6,1.8,b.z-b.fz*6+rz*1.6]}

/* ---------- finding the way by water ----------
   A grid of the water in the area. Each place keeps how far every square is from it by boat, so the way from anywhere is a walk downhill. */
/* WN is the grid in use: this one, or the whole lake's in chart.js */
const WG=32;let WN=null;function waterNet(){if(RX.net&&RX.net.reg===REG){WN=RX.net;return}const W=REG.win,x0=W[0]+250,z0=W[1]+250,w=Math.floor((W[2]-250-x0)/WG),h=Math.floor((W[3]-250-z0)/WG),wet=new Uint8Array(w*h);for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const d=sd(x0+(i+.5)*WG,z0+(j+.5)*WG);wet[j*w+i]=d<-34?2:d<-7?1:0}WN=RX.net={reg:REG,g:WG,x0,z0,w,h,wet}}
const netAt=(x,z)=>{const N=WN;return clamp(Math.floor((z-N.z0)/N.g),1,N.h-2)*N.w+clamp(Math.floor((x-N.x0)/N.g),1,N.w-2)};
/* the best square near a point: f picks the lowest */
function netNear(x,z,f){const N=WN,c=netAt(x,z);for(let r=0;r<7;r++){let b=-1,v=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=c+j*N.w+i;if(k<0||k>=N.wet.length||!N.wet[k])continue;const q=f?f[k]:i*i+j*j;if(q<v&&q<65535){v=q;b=k}}if(b>=0)return b}return-1}
function fieldTo(o){const N=WN,f=new Uint16Array(N.wet.length).fill(65535),c=netNear(o.x,o.z);if(c<0)return f;const D=[[1,5],[-1,5],[N.w,5],[-N.w,5],[N.w+1,7],[N.w-1,7],[-N.w+1,7],[-N.w-1,7]],Q=[[c]];f[c]=0;for(let d=0;d<Q.length;d++){const L=Q[d];if(!L)continue;for(const k of L){if(f[k]!==d)continue;for(const[s,e]of D){const n=k+s,w=N.wet[n];if(!w)continue;const v=d+(w>1?e:e+4);/* a little more close to shore */if(v<f[n]&&v<65000){f[n]=v;(Q[v]=Q[v]||[]).push(n)}}}Q[d]=null}return f}
function openWater(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/11);for(let i=1;i<n;i++){const e=Math.min(i,n-i)*11;if(sd(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)>(e<40?-5:-13))return false}return true}
/* corner points from the boat to a place, and how long that is. With most, only the first part is worked out */
function wayTo(o,most=900,from=you){const N=WN,f=o.field,A=[[from.x,from.z]];let k=f?netNear(from.x,from.z,f):-1;if(k>=0)for(let g=0;g<most&&f[k]>0;g++){A.push([N.x0+(k%N.w+.5)*N.g,N.z0+((k/N.w|0)+.5)*N.g]);let b=k;for(const s of[1,-1,N.w,-N.w,N.w+1,N.w-1,1-N.w,-1-N.w])if(f[k+s]<f[b])b=k+s;if(b===k)break;k=b}if(!f||k<0||f[k]<30)A.push([o.x,o.z]);
  const P=[A[0]];let i=0;while(i<A.length-1){let j=i+1;while(j+1<A.length&&openWater(A[i],A[j+1]))j++;P.push(A[j]);i=j}let l=0;for(let q=1;q<P.length;q++)l+=Math.hypot(P[q][0]-P[q-1][0],P[q][1]-P[q-1][1]);return{P,l}}
/* where the dotted line goes: the player's choice, or else the nearest people who can be reached in time, or a marina */
/* someone in the water comes before everything else */
const goals=()=>M.swim.length&&M.aboard.length<M.cap?[...M.swim,...waiting(),...RX.haven]:M.aboard.length>=M.cap||!waiting().length?(M.aboard.length?RX.haven:[]):[...waiting(),...(M.aboard.length?RX.haven:[])];
function ways(){if(T-M.wayAt<.4&&T>=M.wayAt)return;M.wayAt=T;for(const o of[...M.swim,...waiting(),...RX.haven])o.way=wayTo(o);const L=goals();if(!L.includes(M.pick))M.pick=null;const H=o=>RX.haven.includes(o),all=L.filter(o=>o.way&&!M.swim.includes(o)),S=all.filter(o=>!H(o)&&o.way.l/(26*SPD)<o.left),hv=all.filter(H).reduce((a,o)=>!a||o.way.l<a.way.l?o:a,null),sv=S.reduce((a,o)=>!a||o.way.l<a.way.l?o:a,null);
  /* a marina first when nobody else can be reached in time, or when one is close by and some seats are taken */
  const home=hv&&(!sv||hv.way.l<sv.way.l*(M.aboard.length*2>=M.cap?1.1:.4)),A=home?all.filter(H):S.length?S:all,near=home?hv:sv||all.reduce((a,o)=>!a||o.way.l<a.way.l?o:a,null);let g=A.includes(M.goal)?M.goal:null;if(near&&(!g||near.way.l<g.way.l*.75))g=near;const sw=M.aboard.length<M.cap&&M.swim[0];M.goal=M.pick||sw||g}
function rescueNext(){if(M.phase!=='run')return;const L=goals();if(L.length<2)return;M.pick=L[(L.indexOf(M.goal)+1)%L.length];M.wayAt=-9;beep(1100,.05)}
$('calls').addEventListener('pointerdown',e=>{const l=e.target.closest('li');if(!l||!M||!M.rescue||!l.dataset.g)return;e.preventDefault();const o=l.dataset.g[0]==='h'?RX.haven[+l.dataset.g[1]]:M.sites.find(s=>s.no===+l.dataset.g);if(goals().includes(o)){M.pick=o;M.wayAt=-9;beep(1100,.05)}else note('Nobody is on board yet')});
/* a round sign with a number, or a house for a marina, on the map and over the place itself */
function badge(g,x,y,r,c,no,ring){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=r*(ring?.3:.16);g.strokeStyle='#fff';g.stroke();g.fillStyle='#152a2e';if(no){g.font=`800 ${r*1.5}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(no,x,y+r*.1)}else if(c==='#ffd24a'){const q=r*.62;g.fillRect(x-q*.62,y-q,q*.26,q*2);g.beginPath();g.moveTo(x-q*.4,y-q);g.lineTo(x+q*.95,y-q*.42);g.lineTo(x-q*.4,y+q*.16);g.closePath();g.fill()}else{const q=r*.56;g.beginPath();g.moveTo(x-q*1.15,y);g.lineTo(x,y-q*1.1);g.lineTo(x+q*1.15,y);g.lineTo(x+q*.8,y);g.lineTo(x+q*.8,y+q);g.lineTo(x-q*.8,y+q);g.lineTo(x-q*.8,y);g.closePath();g.fill()}}
function signAt(k,o,no,on,goal,c){if(!k.sign){if(!on)return;const e=document.createElement('canvas');e.width=e.height=128;k.sign=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(e),transparent:true,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false,toneMapped:false}));k.sign.material.map.colorSpace=THREE.SRGBColorSpace;k.sign.renderOrder=6;k.ctx=e.getContext('2d');scene.add(k.sign)}
  const d=Math.hypot(o.x-you.x,o.z-you.z);k.sign.visible=on&&d>34;if(!k.sign.visible)return;const key=no+c;if(k.signK!==key){k.signK=key;k.ctx.clearRect(0,0,128,128);badge(k.ctx,64,64,52,c,no,1);k.sign.material.map.needsUpdate=true}
  const z=(goal?.062+.004*Math.sin(T*4):.04)*clamp(640/innerHeight,1,1.6);k.sign.scale.set(z,z,1);k.sign.material.opacity=goal?1:.72;k.sign.position.set(o.x,clamp(d*.13,8,74),o.z)}

/* ---------- on screen ---------- */
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let callsK='';function rescueHud(H){const n=waiting().reduce((a,s)=>a+s.who.length,0);H.pos.innerHTML='';H.clock.innerHTML=(M.phase==='talk'?'':fmt(M.end?M.time:raceT))+`<small>${M.aboard.length} of ${M.cap} ${M.cap===1?'seat':'seats'} full, ${M.safe.length} of ${RS.folk} safe</small>`;
  const s=M.busy,off=M.off&&M.aboard.length,on=!M.end&&!!(s||off),e=$('meter');e.hidden=!on;if(on){e.classList.remove('bad');e.firstElementChild.textContent=off?'Letting them off':'Getting on board';e.lastElementChild.firstElementChild.style.transform=`scaleX(${off?clamp(M.drop/.5):clamp(s.load/RS.each)})`}
  /* who is waiting, the most urgent first, with the way to them */
  const L=$('calls');L.hidden=M.phase!=='run'||(on&&innerWidth<=620);document.body.classList.toggle('calls',!L.hidden);if(L.hidden)return;ways();const row=(o,t,c,b,id)=>{let q=o,l=0;if(o.way){q={x:o.way.P[1][0],z:o.way.P[1][1]};if(o.way.P[2]&&Math.hypot(q.x-you.x,q.z-you.z)<30)q={x:o.way.P[2][0],z:o.way.P[2][1]};l=o.way.l}const x=q.x-you.x,z=q.z-you.z,f=x*you.fx+z*you.fz,r=-x*you.fz+z*you.fx,a=Math.round(Math.atan2(r,f)*180/Math.PI/6)*6;l=l||Math.hypot(x,z);return`<li class="${c}${M.goal===o?' sel':''}"${id?` data-g="${id}"`:''}><i style="transform:rotate(${a}deg)"></i><span>${t}</span><b>${b}</b><em>${(l/MILE).toFixed(1)} mi</em></li>`};
  /* the marinas come first once every seat is taken */const go=M.aboard.length?RX.haven.map((h,i)=>row(h,h.n,'ok','','h'+i)):[],full=M.aboard.length>=M.cap;const h=[...(full?go:[]),...M.swim.map(w=>row(w,w.p.name+', in the water','bad',mmss(w.t))),...waiting().sort((a,b)=>(b===M.goal)-(a===M.goal)||a.left-b.left).map(s=>row(s,s.no+'. '+s.who.map(p=>p.name).join(', '),urgent(s)<.35?'bad':'',mmss(s.left),s.no)),...(full?[]:go)].join('');if(h!==callsK){callsK=h;L.innerHTML=h}}
/* the map zooms so the whole dotted line fits, closer in as you get near */
function rescueMap(g){const k=M.mk,u=1/k,o=M.goal,W=o&&o.way,far=W?Math.max(...W.P.map(p=>Math.hypot(p[0]-you.x,p[1]-you.z))):1400;M.mk+=(clamp(112/far,.03,.16)-M.mk)*.07;
  g.strokeStyle='#fff8';g.lineWidth=1.6*u;g.stroke(SHOREP);g.lineJoin=g.lineCap='round';
  for(const l of logs)if(l.made&&Math.hypot(l.x-you.x,l.z-you.z)*k<150){g.fillStyle='#5b3f28';g.beginPath();g.arc(l.x,l.z,3.4*u,0,7);g.fill()}
  if(W&&!M.end&&M.phase==='run'){const line=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w*u;g.setLineDash(d.map(v=>v*u));g.beginPath();W.P.forEach((p,i)=>g[i?'lineTo':'moveTo'](i?p[0]:you.x,i?p[1]:you.z));g.stroke();g.setLineDash([])};line('#0b2f38',9,[]);line('#fff',4.6,[1,9])}
  const put=(q,c,r,no,ring)=>{let x=q.x-you.x,z=q.z-you.z;const l=Math.hypot(x,z)||1,f=Math.min(1,126*u/l);badge(g,you.x+x*f,you.z+z*f,r*u,c,no,ring);return f===1};
  for(const h of RX.haven){const sel=h===o;if(put(h,seeC('ok'),sel?19:14,0,sel)&&!sel){g.font=`700 ${17*u}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='top';g.lineWidth=4*u;g.strokeStyle='#0b2f38';g.strokeText(h.n,h.x,h.z+17*u);g.fillStyle='#fff';g.fillText(h.n,h.x,h.z+17*u)}}
  if(M.end)return;for(const s of waiting().reverse())if(s!==o)put(s,urgent(s)<.35?'#ff3a22':'#ffc15a',15,s.no);if(o&&o.no&&!o.done)put(o,urgent(o)<.35?'#ff3a22':'#ffc15a',20,o.no,1);for(const w of M.swim)put(w,VEST,w===o?19:13,'!',1)}
