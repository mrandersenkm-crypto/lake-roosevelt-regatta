/* Missions: one player, the real lake, and something to get done.
   1. Not enough life jackets. The police have stopped you with five people and three life jackets on board. */
/* the parts every mission has: set puts everything in place, step runs it, draw and cam show it, hud and map are the screen. boat: true if it is played in the player's own boat. c: the course whose part of the lake it uses, the same as in MISSION_C in game.js. wx: true if it makes its own weather. The second is in ice.js and the third in rescue.js */
const MISSIONS=[{name:'Not enough life jackets',c:0,note:'The police have stopped you outside Jones Bay with five people on board and three life jackets.',goal:'Stay out of sight for ten seconds, or find two life jackets in the water and stop.',set:()=>setPolice(),step:dt=>policeStep(dt),draw:dt=>drawPolice(dt),cam:q=>policeCam(q),hud:H=>policeHud(H),map:g=>policeMap(g)},
  {name:'The ice run',c:0,own:true,note:'The ice in the cooler at Jones Bay is melting, and dinner is in there.',goal:'Bring six bags back from the Keller Ferry store before the food spoils. Someone else wants that ice.',set:()=>setIce(),step:dt=>iceStep(dt),draw:dt=>drawIce(dt),cam:q=>iceCam(q),hud:H=>iceHud(H),map:g=>iceMap(g)},
  {name:'Storm warning',c:2,own:true,wx:true,note:'A storm is coming up the lake, and four people are stuck somewhere along the shore between Seven Bays and Fort Spokane.',goal:'You only have so many seats. Choose who to pick up first, and get them to a marina before the waves get too big.',set:()=>setRescue(),step:dt=>rescueStep(dt),draw:dt=>drawRescue(dt),cam:q=>rescueCam(q),hud:H=>rescueHud(H),map:g=>rescueMap(g)}];
const theMission=()=>MISSIONS[pick.mi]||MISSIONS[0],ownBoat=()=>!!theMission().own,ownWx=()=>mission()&&!!theMission().wx;
function setMission(){theMission().set()}
function missionStep(dt){if(M)M.def.step(dt)}
/* police lamps: a slow change from red to blue, never a rapid flash; steady for anyone whose device asks for less motion. They are on a boat players can choose, so they always move */
function drawMission(dt){{const f=still?.5:.5+.5*Math.sin(T*5.2);LAMP.forEach((l,i)=>l.m.color.copy(l.off).lerp(l.on,i?f:1-f))}if(M)M.def.draw(dt)}
const missionCam=q=>M?M.def.cam(q):q,missionHud=H=>M.def.hud(H),missionMap=g=>M.def.map(g);
const mission=()=>pick.m===4&&!NET.on&&!NET.mode,roam=()=>pick.m===2||pick.m===5||mission();
const JACKETS=3,HIDE=10,HOLD=3,SHY=24; // jackets at the start, seconds out of sight to escape, seconds beside you to be caught, how far the police keep from shore
let M=null;

/* ---------- people and things ---------- */
const OFFICER={id:'officer',name:'Officer',skin:'#d9a58a',hairD:'#2b211b',hairL:'#5b4839',beardD:'#3b2d23',beardL:'#6a5442',browD:'#33271f',browL:'#57453a',shirt:'#24365c',iris:'#5f6f78',head:[.42,.48,.43],jaw:1.06,build:[.45,.36],face:'mustache',lid:1.5,wear:'ball',w1:'#1b2745',w2:'#141d35',w3:'#e2b63f',mark:'badge'};
const VEST='#f0701e';
function vestOn(c){const g=new THREE.Group(),[BW,BD]=c.build,s=mold((x,y,z)=>{const k=y>0?1-.1*y*y:1+.06*(-y);return[x*(BW+.045)*k,clamp(y,-.72,.66)*.52,z*(BD+.06)*k]});part(g,s,VEST,0,.5,0);
  for(const y of[.36,.6])part(g,new THREE.TorusGeometry(1,.035,6,30),'#23292c',0,y,0,BW*.97+.05,BD*.97+.07,1).rotation.x=Math.PI/2;part(g,rbox(.05,.5,.03,.01),'#23292c',0,.48,-(BD+.075));return g}
function crewman(i){const g=MEN[i+'r']||(MEN[i+'r']=buildChar(CHARS[i],true));if(g.parent)g.parent.remove(g);const w=g.userData.wheel;if(w){g.remove(w.parent);g.userData.wheel=null}g.rotation.set(0,0,0);return g}
/* where four passengers sit, for each boat with room for five: x, y, z, and 1 for facing back */
const SEATS={2:[[.5,1.02,.36],[-.62,.9,2.46],[0,.9,2.46],[.62,.9,2.46]],3:[[-.6,.86,.36],[-.6,.86,1.36,1],[0,.88,2.62],[.6,.86,1.36,1]]},missionBoat=()=>ownBoat()?pick.bs[0]:SEATS[pick.bs[0]]?pick.bs[0]:3;
let COP=null,OFF=null,PEN=null;
function copBoat(){if(COP)return COP;const g=COP=buildBoat('police','#1d3f8a','#fff','#fff',99);
  OFF=buildChar(OFFICER,true);OFF.position.set(-.5,1.1,.24);OFF.scale.setScalar(.98);g.add(OFF);PEN=new THREE.Group();PEN.add(bx(.34,.44,.03,'#d8c9a0'),bx(.28,.34,.02,'#fffdf4',0,-.01,.025));PEN.position.set(0,.62,-.55);PEN.rotation.x=-.9;OFF.add(PEN);return g}
/* life jackets in the water */
const floatG=(()=>{const g=new THREE.Group();for(const k of[-1,1]){const m=new THREE.Mesh(rbox(.72,.42,1.7,.18),lam(VEST));m.position.x=k*.45;g.add(m);g.add(bx(.74,.1,.16,'#f4f0d8',k*.45,.2,-.3))}g.add(new THREE.Mesh(rbox(1.5,.4,.5,.18).translate(0,0,.85),lam(VEST)));for(const z of[-.45,.2])g.add(bx(1.7,.08,.1,'#23292c',0,.2,z));g.scale.setScalar(1.7);return g})();
const FLOAT=[0,1].map(()=>{const g=new THREE.Group(),l=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,46,10,1,true),new THREE.MeshBasicMaterial({color:'#ff9a3c',transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false,fog:false}));l.position.y=23;g.add(floatG.clone(),l);g.visible=false;scene.add(g);return g});
/* inlets and points where a jacket may have drifted to, as map positions; two that are well apart are used each time */
const DRIFT=[[4395,1310],[3985,-470],[3074,-500],[1996,-190],[1606,-270]];

/* ---------- finding a way through the water ---------- */
/* a grid of the lake, open where the police boat has room; A* over it, used only when there is no straight run */
const NG=16;let NAV=null;
function navGrid(){const W=REG.win,w=Math.ceil((W[2]-W[0])/NG),h=Math.ceil((W[3]-W[1])/NG),a=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)a[j*w+i]=sd(W[0]+(i+.5)*NG,W[1]+(j+.5)*NG)<-SHY?1:0;
  const N=NAV={w,h,a,x0:W[0],z0:W[1],g:new Float32Array(w*h),from:new Int32Array(w*h),seen:new Uint32Array(w*h),shut:new Uint32Array(w*h),run:0};
  const block=(x,z,r)=>{for(let j=Math.floor((z-r-N.z0)/NG);j<=(z+r-N.z0)/NG;j++)for(let i=Math.floor((x-r-N.x0)/NG);i<=(x+r-N.x0)/NG;i++)if(i>=0&&j>=0&&i<w&&j<h&&Math.hypot(N.x0+(i+.5)*NG-x,N.z0+(j+.5)*NG-z)<r)a[j*w+i]=0};N.obs=solids.map(o=>({x:o.x,z:o.z,r:o.r+9})).concat(ramps.map(r=>({x:r.x,z:r.z,r:17})));for(const o of N.obs)block(o.x,o.z,o.r+4)}
const cellAt=(x,z)=>[clamp(Math.floor((x-NAV.x0)/NG),0,NAV.w-1),clamp(Math.floor((z-NAV.z0)/NG),0,NAV.h-1)],spotAt=k=>({x:NAV.x0+(k%NAV.w+.5)*NG,z:NAV.z0+((k/NAV.w|0)+.5)*NG});
/* the closest open cell to a point */
function openCell(x,z){const[i,j]=cellAt(x,z),N=NAV;if(N.a[j*N.w+i])return j*N.w+i;let b=-1,bd=1e9;for(let r=1;r<40;r++){for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u+=Math.abs(v)===r?1:2*r){const p=i+u,q=j+v;if(p<0||q<0||p>=N.w||q>=N.h||!N.a[q*N.w+p])continue;const d=u*u+v*v;if(d<bd){bd=d;b=q*N.w+p}}if(b>=0&&r*r>=bd)break}return b}
/* room to go straight from one point to another */
function clearRun(ax,az,bx_,bz){const l=Math.hypot(bx_-ax,bz-az),ux=(bx_-ax)/(l||1),uz=(bz-az)/(l||1);for(let d=6;d<l;d+=10)if(sd(ax+ux*d,az+uz*d)>-SHY+3)return false;
  for(const o of NAV.obs){const t=clamp((o.x-ax)*ux+(o.z-az)*uz,0,l);if(t>4&&Math.hypot(ax+ux*t-o.x,az+uz*t-o.z)<o.r)return false}return true}
function route(ax,az,bx_,bz){const N=NAV,w=N.w,S=openCell(ax,az),E=openCell(bx_,bz);if(S<0||E<0)return null;const run=++N.run,ei=E%w,ej=E/w|0,est=k=>{const a=Math.abs(k%w-ei),b=Math.abs((k/w|0)-ej);return Math.max(a,b)+.414*Math.min(a,b)};
  const H=[],F=[],push=(k,f)=>{let i=H.length;H.push(k);F.push(f);while(i){const p=(i-1)>>1;if(F[p]<=f)break;H[i]=H[p];F[i]=F[p];i=p}H[i]=k;F[i]=f},pop=()=>{const r=H[0],k=H.pop(),f=F.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&F[c+1]<F[c])c++;if(F[c]>=f)break;H[i]=H[c];F[i]=F[c];i=c}H[i]=k;F[i]=f}return r};
  N.g[S]=0;N.seen[S]=run;N.from[S]=-1;push(S,est(S));let n=0;while(H.length&&n++<60000){const k=pop();if(N.shut[k]===run)continue;N.shut[k]=run;if(k===E){const P=[];for(let q=E;q>=0;q=N.from[q])P.push(spotAt(q));return P.reverse()}
    const i=k%w,j=k/w|0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const p=i+u,q=j+v;if(p<0||q<0||p>=w||q>=N.h)continue;const m=q*w+p;if(!N.a[m]||N.shut[m]===run||(u&&v&&(!N.a[j*w+p]||!N.a[q*w+i])))continue;const c=N.g[k]+(u&&v?1.414:1);if(N.seen[m]!==run||c<N.g[m]){N.seen[m]=run;N.g[m]=c;N.from[m]=k;push(m,c+est(m))}}}return null}

/* ---------- what the police can see ---------- */
/* a straight look from one boat to the other over the real ground; land, the ferry and moored houseboats get in the way */
function sees(a,b){const l=Math.hypot(b.x-a.x,b.z-a.z);if(l>(STORM?520:1100))return false;if(l<12)return true;const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,ya=3.4,yb=2.4;
  for(const o of ferries.map(f=>({x:f.x,z:f.z,r:15})).concat(houses.map(h=>({x:h.o.x,z:h.o.z,r:6})))){const t=(o.x-a.x)*ux+(o.z-a.z)*uz;if(t>0&&t<l&&Math.hypot(a.x+ux*t-o.x,a.z+uz*t-o.z)<o.r)return false}
  for(let d=6;d<l-4;d+=7){const x=a.x+ux*d,z=a.z+uz*d;if(sd(x,z)>1&&height(x,z)>lerp(ya,yb,d/l))return false}return true}

/* ---------- the mission ---------- */
const talkE=$('talk');
function say(who,text,ms=0){talkE.hidden=!text;if(!text)return;talkE.innerHTML='';const b=document.createElement('b');b.textContent=who;talkE.append(b,text);clearTimeout(talkE.tm);if(ms)talkE.tm=setTimeout(()=>talkE.hidden=true,ms)}
function clearMission(){clearIce();clearRescue();/* take off every life jacket and let the passengers out, so nothing is left behind for the next run or race */if(M&&M.vests){for(const v of M.vests)if(v.parent)v.parent.remove(v);for(const p of M.crew)if(p.g.parent)p.g.parent.remove(p.g)}M=null;say('','');siren(0);for(const g of FLOAT)g.visible=false;$('meter').hidden=true;if(COP&&COP.parent)COP.parent.remove(COP)}
function setPolice(){const d=pick.ds[0],r=rng(run*17+3),pool=CHARS.map((_,i)=>[r(),i]).filter(e=>e[1]!==d).sort((a,b)=>a[0]-b[0]).slice(0,4).map(e=>e[1]);
  const c=boats[1];c.driver=null;c.fit(2);if(c.body)c.mesh.remove(c.body);c.body=copBoat();c.mesh.add(c.body);c.t={...BOATS[2],top:50.5,acc:21,turn:1.3,grip:2.6};c.human=c.player=c.remote=c.auto=false;c.active=true;c.mesh.visible=c.wake.m.visible=true;c.cop=true;c.jam=c.back_=0;c.lane=0;
  const s=15*STEP;you.put(s,20);you.track(true);c.put(s,0);const q=8.2;c.x=you.x-you.fz*q;c.z=you.z+you.fx*q;c.h=you.h;c.track(true);you.snap=true;you.boost=.55;
  const crew=pool.map((i,k)=>{const g=crewman(i),S=SEATS[missionBoat()][k];g.position.set(S[0],S[1],S[2]);g.rotation.y=S[3]?Math.PI:0;g.scale.setScalar(.94*(CHARS[i].size||1));you.body.add(g);return{i,g}});
  const all=[{i:d,g:you.man},...crew],bare=[1+(r()*2|0),3+(r()*2|0)],vests=all.map((p,k)=>{const v=vestOn(CHARS[p.i]);p.g.userData.body.add(v);v.visible=!bare.includes(k);return v});
  const pairs=DRIFT.flatMap((a,i)=>DRIFT.slice(i+1).filter(b=>Math.hypot(a[0]-b[0],a[1]-b[1])>900).map(b=>[a,b])),J=pairs[r()*pairs.length|0].map(([x,z])=>({x,z,got:false}));
  navGrid();M={def:MISSIONS[0],run,phase:'talk',t:0,step:0,watch:true,fled:0,alert:0,hid:0,held:0,seen:true,lost:0,look:0,known:null,path:null,think:0,crew,all,bare,vests,J,cam:true,late:false,who:CHARS[pool[bare[0]-1]].name,end:''};
  state='race';raceT=clock=0;say('Officer','Afternoon. Please leave the engine off for a minute.')}
const LINES=[[3.4,()=>say('Officer','I count five people on this boat and three life jackets.')],[7.4,()=>say(name1(),'The other two were here this morning.')],[10.6,()=>say('Officer','Everyone needs one. Stay here while I write this up.')],
  [13.6,()=>{M.phase='write';M.watch=false;M.turned=M.t;say('','');note(touch?'Slide the lever up to leave':'Go whenever you like')}],
  [21,()=>{M.watch=true;say(M.who,'We left them on the dock. I said we should go back for them.')}],[24,()=>say('Officer','So you knew before you left?')],
  [28,()=>{M.watch=false;M.turned=M.t;say('','')}],[36,()=>say('Officer','Here is your ticket.')],[38,()=>finishMission('ticket')]];
const name1=()=>CHARS[pick.ds[0]].name;
/* how long the officer takes to react, from when you go */
const headStart=()=>M.watch?1.2:Math.max(2,5.5-(M.t-M.turned)*.3);
function policeStep(dt){const c=boats[1];M.t+=dt;if(M.phase==='end')return;
  if(!M.fled){while(M.step<LINES.length&&M.t>=LINES[M.step][0]){LINES[M.step++][1]();if(!M||M.phase==='end')return}
    if(M.cam&&(you.th>.05||Math.abs(you.v)>3)){M.cam=false;you.snap=true}
    if(you.v>4){M.fled=M.t;M.notice=headStart();M.phase='run';say('','');raceT=clock=0}return}
  if(!M.alert){if(M.t-M.fled<M.notice)return;M.alert=M.t;M.phase='chase';M.known={x:you.x,z:you.z,vx:you.vx,vz:you.vz,t:M.t};say('Officer','Stop the boat!',2600);beep(740,.18)}
  /* sight, checked several times a second */
  if((M.look-=dt)<0){M.look=.12;M.seen=sees(c,you)}
  if(M.seen){M.known={x:you.x,z:you.z,vx:you.vx,vz:you.vz,t:M.t};if(M.hid>0){M.hid=Math.max(0,M.hid-dt*1.5)}M.lost=0}else{M.hid+=dt;if(!M.lost){M.lost=1;beep(520,.12)}}
  const d=Math.hypot(c.x-you.x,c.z-you.z),dv=Math.hypot(c.vx-you.vx,c.vz-you.vz);/* beside you, or close by when you have stopped where he cannot follow */if(M.seen&&(d<15&&dv<20||d<80&&Math.abs(you.v)<5&&Math.abs(c.v)<8))M.held+=dt;else M.held=Math.max(0,M.held-dt*.8);
  for(const j of M.J)if(!j.got&&Math.hypot(j.x-you.x,j.z-you.z)<9&&you.y<4){j.got=true;const n=M.J.filter(q=>q.got).length,k=M.bare[n-1];M.vests[k].visible=true;you.boost=1;beep(880,.12);setTimeout(()=>beep(1175,.2),110);splash(j.x,j.z,10);note(n<2?'Life jacket for '+CHARS[M.all[k].i].name+', one more to find':'Five life jackets. Stop and let the officer count them')}
  if(M.hid>=HIDE)finishMission('away');else if(M.held>=HOLD)finishMission(M.J.every(j=>j.got)?'warning':'caught')}
function finishMission(how){if(!M||M.end)return;const mine=M;M.end=how;M.phase='end';M.time=raceT;const win=how==='away'||how==='warning',k='M1'+pick.v+(pick.w?'w':'')+(how==='away'?'a':'b');let top='';if(win){const o=best[k];if(!o||M.time<o){best[k]=M.time;save();top=o?'Your best time for this ending.':''}else top='Your best for this ending is '+fmt(o)+'.'}
  you.cheer=win;if(win){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6);
  say(...{away:[name1(),'I think we lost him.'],warning:['Officer','One, two, three, four, five. That is everyone.'],caught:['Officer','Turn the engine off.'],ticket:['Officer','Have a safe afternoon.']}[how]);
  setTimeout(()=>{if(M!==mine||(state!=='race'&&state!=='pause'))return;state='over';siren(0);say('','');const got=M.J.filter(j=>j.got).length;
    const T_={away:['You got away',`You lost the police after ${fmt(M.time)}. ${got===2?'Everyone on board has a life jacket.':(2-got===1?'One person':'Two people')+' on board still '+(2-got===1?'needs':'need')+' a life jacket.'}`],
      warning:['Let off with a warning',`You found both life jackets and stopped after ${fmt(M.time)}. The officer counted five and put the ticket book away.`],
      caught:['Caught',`The police boat stayed beside you for ${HOLD} seconds. You get the ticket${got===1?', and you were one life jacket short':''}.`],ticket:['You got the ticket','You waited until the officer finished writing it. Next time, go when he turns away.']}[how];
    card(`<h2>${T_[0]}</h2><p>${T_[1]}</p>${top?`<p>${top}</p>`:''}${win?`<p>There is another way to finish: ${how==='away'?'find both life jackets, then stop.':'stay out of sight for ten seconds.'}</p>`:'<p>The police boat stays clear of the shore. Narrow inlets and points of land will hide you.</p>'}`,[[win?'Play again':'Try again',start,1],['Change setup',menu],['Main menu',homeAgain]])},win?2600:2000)}

/* ---------- the police boat ---------- */
function chase(b,dt,t){const stay=()=>b.step(dt,0,0,false,t);if(!M)return stay();if(M.phase==='end'){const gone=M.end==='away';if(!gone)return b.step(dt,clamp(-b.v*.1,-1,0),0,false,t);return stay()}if(!M.alert)return stay();
  const k=M.known,age=M.t-k.t,lead=M.seen?clamp(Math.hypot(k.x-b.x,k.z-b.z)/75,0,1.1):Math.min(age,2.5);let gx=k.x+k.vx*lead,gz=k.z+k.vz*lead;const d=Math.hypot(k.x-b.x,k.z-b.z);
  /* close up: come alongside on whichever side it is already on */
  if(M.seen&&d<34){const rx=-you.fz,rz=you.fx,side=(b.x-you.x)*rx+(b.z-you.z)*rz>0?1:-1;gx=you.x+rx*side*8+you.vx*.5;gz=you.z+rz*side*8+you.vz*.5}
  let shallow=false;if(sd(gx,gz)>-SHY){shallow=true;const q=openCell(gx,gz);if(q>=0){const p=spotAt(q);gx=p.x;gz=p.z}}
  /* a straight run if there is one, otherwise the farthest point of the route that can be reached straight */
  if((M.think-=dt)<0){M.think=.35;M.path=clearRun(b.x,b.z,gx,gz)?null:route(b.x,b.z,gx,gz);if(M.path){let i=Math.min(M.path.length-1,2);for(let j=M.path.length-1;j>i;j-=j>30?4:1)if(clearRun(b.x,b.z,M.path[j].x,M.path[j].z)){i=j;break}M.way=M.path[i]}}
  if(M.path&&M.way){gx=M.way.x;gz=M.way.z}
  let a=Math.atan2(-(gx-b.x),-(gz-b.z))-b.h;a=Math.atan2(Math.sin(a),Math.cos(a));const g=Math.hypot(gx-b.x,gz-b.z),v=b.v;let th=Math.abs(a)>1?.35:1;
  if(M.seen&&d<30&&!M.path){const along_=(you.x-b.x)*b.fx+(you.z-b.z)*b.fz;th=clamp((you.vx*b.fx+you.vz*b.fz+along_*.9-v)*.25,-1,1);if(Math.abs(a)>1.7&&v<8)th=.5}
  else if(M.seen&&shallow&&d<110&&g<70&&Math.abs(you.v)<14){th=clamp((Math.max(0,g-9)*.45-v)*.25,-1,1);if(g<16){a=Math.atan2(-(you.x-b.x),-(you.z-b.z))-b.h;a=Math.atan2(Math.sin(a),Math.cos(a));th=v>1.5?-1:v<-1?.3:0}} // too shallow to follow: stop outside and wait
  else if(!M.seen&&g<40){th=clamp((g*.4-v)*.2,-1,1);if(g<14){a=.6;th=v>4?-.6:.12}} // reached the last place it saw you: look around slowly
  /* brake before the shore */
  const fx=v>5?b.vx/v:b.fx,fz=v>5?b.vz/v:b.fz;if(sd(b.x+fx*v*.9,b.z+fz*v*.9)>-9&&v>12)th=-.8;if(M.path&&Math.abs(a)>.5&&v>24)th=Math.min(th,-.2);
  /* a wedged boat backs off for a moment */
  if(b.back_>0){b.back_-=dt;b.step(dt,-1,clamp(-a*2,-1,1),false,t);return}if(th>.3&&Math.abs(v)<2)b.jam=(b.jam||0)+dt;else b.jam=0;if(b.jam>1.6){b.jam=0;b.back_=1.4}
  /* he slows to search once he cannot see you */b.skill=!M.seen&&age>.7?.5:d>420?1.12:d>45?1.03:.99;b.step(dt,th,clamp(a*2.6,-1,1),false,t)}
/* put a boat that is stuck back in open water nearby */
function pushOff(){const p=(()=>{for(let r=6;r<200;r+=5)for(let i=0;i<16;i++){const a=i/16*6.283,x=you.x+Math.cos(a)*r,z=you.z+Math.sin(a)*r;if(sd(x,z)<-9&&!solids.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+5))return{x,z}}return{x:you.x,z:you.z}})();Object.assign(you,{x:p.x,z:p.z,vx:0,vz:0,vy:0,air:false,spin:0,stuck:0,pin:0,touch:0});let bh=you.h,bd=1;for(let i=0;i<16;i++){const h=i/16*6.283;let q=0;while(q<90&&sd(p.x-Math.sin(h)*q,p.z-Math.cos(h)*q)<-6)q+=6;if(q>bd){bd=q;bh=h}}you.h=bh;you.wake.clear();note('Off the shore')}

/* ---------- drawn each frame ---------- */
function drawPolice(dt){const c=boats[1],go=M.phase==='chase';
  M.crew.forEach((p,i)=>{poseChar(p.g,{st:you.st,air:you.air,airT:you.airT,vx:you.vx,vz:you.vz,done:M.end==='away'||M.end==='warning',cheer:M.end==='away'||M.end==='warning'},dt);const U=p.g.userData;if(U.pose.up<.3)for(const a of U.arms){a.rotation.x=.5+.06*Math.sin(T*1.7+i);a.rotation.z=a.userData.k*.1}});
  poseChar(OFF,{st:M.alert?c.st:0},dt);const w=M.fled?0:M.watch||M.phase==='talk'?1.35:-.9;OFF.rotation.y+=(w-OFF.rotation.y)*Math.min(1,dt*4);PEN.visible=!M.alert;if(!M.alert&&!M.watch)for(const a of OFF.userData.arms)a.rotation.x=1.05+(a.userData.k>0?.07*Math.sin(T*11):0);
  M.J.forEach((j,i)=>{const g=FLOAT[i];g.visible=!j.got&&nearH(j.x,j.z,2600);if(g.visible){/* half under water, lying along the slope of the surface */const w=(x,z)=>wave(j.x+x,j.z+z,T),e=1.3,sx=(w(e,0)-w(-e,0))/(2*e),sz=(w(0,e)-w(0,-e))/(2*e);g.position.set(j.x,(w(e,0)+w(-e,0)+w(0,e)+w(0,-e))/4-.14,j.z);const f=g.children[0];f.quaternion.setFromUnitVectors(UP,skV.set(-sx,1,-sz).normalize());f.rotateY(T*.12+i);f.rotateX(Math.sin(T*1.4+i)*.04);const d=Math.hypot(j.x-you.x,j.z-you.z);g.children[1].material.opacity=.34*clamp((d-14)/50)}});
  siren(go&&state==='race'?1/(1+(Math.hypot(c.x-you.x,c.z-you.z)/110)**2):0)}
/* the opening view: both boats from the front */
function policeCam(q){if(!M.cam||camMode===2)return q;const b=you,fx=b.fx,fz=b.fz,rx=-fz,rz=fx,V=pane(0),k=V.w<V.h?2.5:1,s=Math.sin(M.t*.12)*1.2,F=9.6*k,Q=1.2+s;return[b.x+fx*F+rx*Q,3.5*Math.sqrt(k),b.z+fz*F+rz*Q,b.x+rx*4.1,2,b.z+rz*4.1]}
/* siren: one tone that rises and falls */
let SI=null;function siren(v){if(!AC||!E.m)return;if(!SI){if(!v)return;const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter(),l=AC.createOscillator(),d=AC.createGain();o.type='triangle';o.frequency.value=780;l.type='triangle';l.frequency.value=.32;d.gain.value=260;l.connect(d).connect(o.frequency);f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g).connect(E.m);o.start();l.start();SI=g}SI.gain.setTargetAtTime(v*.13,AC.currentTime,.15)}

/* ---------- on screen ---------- */
const far_=d=>d*3.281<1000?Math.max(20,Math.round(d*.3281)*10)+' feet':(d/MILE).toFixed(1)+' miles';
function policeHud(H){const c=boats[1],d=Math.hypot(c.x-you.x,c.z-you.z);H.pos.innerHTML='';const n=JACKETS+M.J.filter(j=>j.got).length;
  H.clock.innerHTML=(M.fled?fmt(M.end?M.time:raceT):'')+`<small>${n} of 5 life jackets${M.alert&&!M.end?', police '+far_(d)+' away':''}</small>`;
  const e=$('meter'),hold=M.held>.15,hide=!hold&&M.hid>.05,on=M.phase==='chase'&&(hold||hide);e.hidden=!on;if(on){e.classList.toggle('bad',hold);e.firstElementChild.textContent=hold?'Police beside you':M.seen?'They can see you':'Out of sight';e.lastElementChild.firstElementChild.style.transform=`scaleX(${hold?M.held/HOLD:M.hid/HIDE})`}}
function policeMap(g){for(const j of M.J)if(!j.got){let x=j.x-you.x,z=j.z-you.z;const l=Math.hypot(x,z),k=Math.min(1,1190/l);g.fillStyle=VEST;g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(you.x+x*k,you.z+z*k,l>1190?44:52,0,7);g.fill();g.stroke()}
  const c=boats[1];let x=c.x-you.x,z=c.z-you.z,k=Math.min(1,1190/(Math.hypot(x,z)||1));g.fillStyle=Math.sin(T*5.2)>0?'#ff3a26':'#4f86ff';g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.arc(you.x+x*k,you.z+z*k,58,0,7);g.fill();g.stroke()}
