/* Jailbreak: police against runners. Police catch a runner by staying close for a second. Caught runners wait in a floating
   pen until a free teammate drives through the ring in front of it. The police win if every runner is in at once.
   With different devices, each one drives its own boat, and the host alone decides who is caught, who is freed and who has won. */
const RD={time:180,hold:1,near:20,gang:f=>f===1?2:1,grace:6,camp:5,campR:75,ring:26,tow:8,towed:.4,off:60,pen:20,sight:750,cop:{top:51,turn:1.25},run:{top:47.6,turn:1.32},wit:.45,keen:.96,refill:.13,jet:{far:80,wide:.36,slow:.76,steer:.5,more:.008,tank:3,fill:.45}};
let J=null;
const jb=()=>pick.m===5,offShore=()=>mission()||jb(),police=b=>b.side===0,jailed=b=>b.jail>=0,free_=b=>b.active&&b.side===1&&b.jail<0;
/* which side each boat is on: the players first, then computer boats until the sides are even */
function jailSides(L){const c=k=>L.filter(v=>v===k).length,z=Math.min(5,Math.max(pick.z,c(0),c(1))),S=[...L];for(const k of[1,0])while(S.filter(v=>v===k).length<z)S.push(k);return S}
const jailType=(side,t)=>side===0?4:t===4?3:t;
/* the middle of the widest open water at this point across the lake */
function midWater(x){const W=REG.win;let b=[0,0],s=null;for(let z=W[1];z<=W[3]+12;z+=12){const w=z<=W[3]&&sd(x,z)<-20;if(w&&s===null)s=z;if(!w&&s!==null){if(z-s>b[1]-b[0])b=[s,z];s=null}}return(b[0]+b[1])/2}
const openSpot=(x,z,r)=>{for(let q=0;q<500;q+=25)for(let i=0;i<(q?12:1);i++){const a=i/12*6.2832,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(sd(X,Z)<-r-12&&!solids.some(o=>Math.hypot(o.x-X,o.z-Z)<o.r+r)&&!ramps.some(o=>Math.hypot(o.x-X,o.z-Z)<r+14))return{x:X,z:Z}}return{x,z}};

/* ---------- the pens, their rings and the edges ---------- */
let PENS=null;const EDGE=new THREE.InstancedMesh(new THREE.SphereGeometry(1.35,12,9),lam('#f0701e'),120);EDGE.frustumCulled=false;EDGE.visible=false;scene.add(EDGE);
function penModel(){const K=kit(),deck=matte('pendeck',{color:'#8b7a5e'}),iron=matte('peniron',{color:'#39464b',shininess:50}),drum=matte('pendrum',{color:'#2f6f7e',shininess:40}),cyl=(r,h)=>new THREE.CylinderGeometry(r,r,h,8),A=10,B=18.5;
  for(const k of[-1,1]){K.add(new THREE.BoxGeometry(2,.5,B*2+2),deck,k*A,.75,0);K.add(new THREE.BoxGeometry(A*2,.5,2),deck,0,.75,k*B);for(let i=-3;i<=3;i++)K.add(cyl(.62,4.6),drum,k*A,.3,i*5.6,Math.PI/2);for(let i=-1;i<=1;i++)K.add(cyl(.62,4.6),drum,i*6,.3,k*B,0,0,Math.PI/2);
    for(let i=-11;i<=11;i++)K.add(cyl(.07,4),iron,k*A,2.9,i*B/11);for(let i=-5;i<=5;i++)K.add(cyl(.07,4),iron,i*A/6,2.9,k*B);for(const y of[2.1,4.9]){K.add(new THREE.BoxGeometry(.16,.16,B*2),iron,k*A,y,0);K.add(new THREE.BoxGeometry(A*2,.16,.16),iron,0,y,k*B)}
    for(const q of[-1,1])K.add(cyl(.2,6.4),iron,k*A,3.8,q*B)}
  const g=K.done(),s=new THREE.Mesh(new THREE.PlaneGeometry(15,3),textMat('JAIL','#1d3f8a','#ffffff',640,128));s.material.side=THREE.FrontSide;s.position.set(A+.2,6.4,0);s.rotation.y=Math.PI/2;const t=s.clone();t.position.x=-A-.2;t.rotation.y=-Math.PI/2;g.add(s,t);return g}
function pens(){if(PENS)return PENS;PENS=[0,1].map(()=>{const g=penModel(),ring=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:seeC('okHi'),transparent:true,opacity:.9,fog:false}),l=new THREE.MeshBasicMaterial({color:seeC('okHi'),transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,fog:false});
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(RD.ring,.55,8,44).rotateX(Math.PI/2),m),new THREE.Mesh(new THREE.CylinderGeometry(RD.ring,RD.ring,22,40,1,true).translate(0,11,0),l));scene.add(g,ring);g.visible=ring.visible=false;return{g,ring,m,l}});return PENS}
function clearJail(){if(J){for(const p of J.jails){const i=solids.indexOf(p.o);if(i>=0)solids.splice(i,1)}siren(0)}J=null;EDGE.visible=false;if(PENS)for(const p of PENS)p.g.visible=p.ring.visible=false;for(const b of boats){b.jail=-1;b.side=null;b.held=b.grace=0;b.wet=-1;b.mod=1}for(const h of HUDS)h.root.classList.remove('jailed');$('meter').hidden=true}
function setJail(){const L=boats.filter(b=>b.active),big_=L.length>7,x0=big_?1700:2600,x1=5250,xm=(x0+x1)/2,P=pens();
  J={x0,x1,end:null,t:0,quiet:0,look:0,send:0,who:0,jails:[[x0+430,1],[x1-430,-1]].map(([x,f],i)=>{const p=openSpot(x,midWater(x),95),o={x:p.x,z:p.z,r:RD.pen},r={x:p.x+f*RD.off,z:p.z};solids.push(o);const q=P[i];q.g.position.set(p.x,0,p.z);q.g.visible=q.ring.visible=true;q.ring.position.set(r.x,0,r.z);return{...p,f,o,ring:r}})};
  J.cz=(J.jails[0].z+J.jails[1].z)/2;const n=[0,0];for(const b of L){b.jail=-1;b.held=b.grace=b.camp=0;b.by=-1;b.st_={c:0,r:0,j:0};b.out=[true,true];b.k=n[b.side]++;b.jp=null;b.jt=0;b.goal=null;b.flee=null;b.skill=1;b.spot=true;b.last=null;b.target=null;b.back_=b.jam=0;b.brave=0;b.boost=.6;b.wet=-1;b.mod=1;b.tank=RD.jet.tank;b.dry=false;b.tow=0;
    /* police slightly faster, runners tighter in a turn; a little of each boat's own character is left */
    const T0=b.t;b.t=police(b)?{...T0,top:RD.cop.top,acc:19,turn:RD.cop.turn,grip:2.6}:{...T0,top:RD.run.top+(T0.top-49)*.2,acc:18,turn:RD.run.turn+(T0.turn-1.15)*.3,grip:2.5+(T0.grip-2.3)*.3};
    b.turn0=b.t.turn;const x=xm+(police(b)?-330:330),z=midWater(x)+(b.k-2)*12,p=openSpot(x,z,4);Object.assign(b,{x:p.x,z:p.z,h:-Math.PI/2,vx:0,vz:0,snap:true,ch:-Math.PI/2});b.track(true);b.wake.clear();b.draw(0)}
  navGrid();let i=0;for(const x of[x0,x1])for(let z=REG.win[1];z<REG.win[3]&&i<120;z+=36)if(sd(x,z)<-3)EDGE.setMatrixAt(i++,M4.makeTranslation(x,.25,z));EDGE.count=i;EDGE.instanceMatrix.needsUpdate=true;EDGE.visible=true;for(const b of L)b.out=[true,true]}

/* ---------- caught and freed ---------- */
const inside=j=>boats.filter(b=>b.active&&b.jail===j);
function toJail(b,j,by){if(boats[by]){boats[by].tow=RD.tow;boats[by].tank=0;boats[by].dry=true}/* a catch slows that police boat for a few seconds */b.jail=j;b.held=b.grace=0;b.wet=-1;b.by=by;b.flee=b.goal=null;b.wake.clear();if(nearH(b.x,b.z,400))splash(b.x,b.z,18);penned(b,0);b.snap=true;each(()=>{if(b===you){big('Caught');beep(196,.5)}else{note('Caught: '+name(b));if(boats[by]===you)beep(880,.2)}})}
function fromJail(b,by){const p=J.jails[b.jail];b.jail=-1;b.grace=RD.grace;b.held=0;b.out=[false,false];b.net=null;const a=(b.k-2)*.5;Object.assign(b,{x:p.ring.x+p.f*Math.cos(a)*7,z:p.ring.z+Math.sin(a)*13,h:-Math.PI/2*p.f,y:.3,vy:0,air:false,spin:0,vx:p.f*14,vz:0,snap:true,ch:-Math.PI/2*p.f,stuck:0,boost:1});b.track(true);b.wake.clear();each(()=>{if(b===you){big('Free');beep(784,.3)}else if(boats[by]!==you)note('Freed: '+name(b))})}
/* a boat waiting in its pen */
function penned(b,dt){const p=J.jails[b.jail];b.x=p.x;b.z=p.z+(b.k-2)*6.9;b.h=-Math.PI/2*p.f;b.vx=b.vz=b.vy=b.th=b.st=b.drift=0;b.air=b.on=false;b.fly=b.spin=b.airT=0;b.y=wave(b.x,b.z,T);b.roll=Math.sin(T*1.1+b.n)*.04;b.pitch=Math.sin(T*.9+b.n)*.02;b.track(true)}

/* ---------- each step ---------- */
/* boats this device drives: keep them inside the edges, and move police away who wait beside a ring */
function jailBounds(b,dt){for(const[x,s]of[[J.x0,1],[J.x1,-1]]){const d=(b.x-x)*s;if(d>5)continue;b.x=x+5*s;if(b.vx*s<0)b.vx*=-.25;const a=-Math.PI/2*s,q=Math.atan2(Math.sin(a-b.h),Math.cos(a-b.h));if(Math.abs(q)>1.2)b.h+=Math.sign(q)*1.9*dt;if(b.human&&!(b.edgeT>T)){b.edgeT=T+4;withYou(b,()=>note('Edge of the area'))}}
  if(!police(b))return;let c=null,d=1e9;for(const p of J.jails){const q=Math.hypot(b.x-p.ring.x,b.z-p.ring.z);if(q<d){d=q;c=p.ring}}if(d<RD.campR)b.camp+=dt;else b.camp=Math.max(0,b.camp-dt*(d>95?3:0));
  if(b.camp>RD.camp){const k=55*clamp((105-d)/40);b.vx+=(b.x-c.x)/(d||1)*k*dt;b.vz+=(b.z-c.z)/(d||1)*k*dt;if(b.human&&!(b.campT>T)){b.campT=T+3;withYou(b,()=>note('Too long beside the jail'));beep(220,.2)}}}
function jailStep(dt){if(!J||J.end)return;J.t+=dt;const A=boats.filter(b=>b.active);
  for(const b of A){if(b.grace>0)b.grace-=dt;/* police boost comes back quickly, so they can close a gap */if(police(b)&&!b.on)b.boost=Math.min(1,b.boost+RD.refill*dt);if(!b.remote&&!jailed(b))jailBounds(b,dt);for(let j=0;j<2;j++){const r=J.jails[j].ring;if(Math.hypot(b.x-r.x,b.z-r.z)>RD.ring+16)b.out[j]=true}}
  /* who can be seen by the other side: one boat checked each time, in turn */
  {const b=A[J.who++%A.length];if(b&&!jailed(b)){b.spot=A.some(o=>o.side!==b.side&&!jailed(o)&&Math.hypot(o.x-b.x,o.z-b.z)<RD.sight&&sees(o,b));if(b.spot)b.last={x:b.x,z:b.z,vx:b.vx,vz:b.vz,t:J.t}}}
  /* a sprayed boat is slower and steers less well, or slowing it would only help it turn away */
  const ease=(A.length/2-3)*RD.jet.more; // a little weaker with more police on the water
  for(const b of A){const w=b.side===1&&b.wet>=0&&!jailed(b);if(b.tow>0)b.tow-=dt;b.mod=w?RD.jet.slow+ease:b.tow>0?RD.towed:1;b.t.turn=b.turn0*(w?RD.jet.steer+ease*3:1)}
  if(NET.guest())return;
  const P=A.filter(police),Q=A.filter(b=>!police(b));
  /* water cannon: fires by itself at the nearest runner close ahead, slows them, and runs dry after a few seconds */
  for(const r of Q)r.wet=-1;for(const p of P){let c=null,d=RD.jet.far;if(p.dry&&p.tank<RD.jet.tank*.5){}else{p.dry=false;for(const r of Q){if(jailed(r)||r.grace>0)continue;const x=r.x-p.x,z=r.z-p.z,q=Math.hypot(x,z)||1;if(q<d&&(x*p.fx+z*p.fz)/q>Math.cos(RD.jet.wide)){d=q;c=r}}}
    if(c){c.wet=p.n;p.tank-=dt;if(p.tank<=0){p.tank=0;p.dry=true}}else p.tank=Math.min(RD.jet.tank,p.tank+RD.jet.fill*dt)}
  for(const r of Q){if(jailed(r))continue;let c=null,d=RD.near;if(!(r.grace>0))for(const p of P){if(p.tow>0)continue;const q=Math.hypot(p.x-r.x,p.z-r.z);if(q<d&&Math.abs(p.y-r.y)<4){d=q;c=p}}
    if(c){r.held+=dt/RD.hold;r.near_=c.n}else r.held=Math.max(0,r.held-dt*.7);
    if(r.held>=1){const p=boats[r.near_],n=[inside(0).length,inside(1).length],e=J.jails.map(q=>Math.hypot(q.x-r.x,q.z-r.z)),j=n[0]!==n[1]?(n[0]<n[1]?0:1):e[0]>e[1]?0:1;p.st_.c++;J.quiet=J.t;r.st_.j++;toJail(r,j,p.n);J.send=0;continue}
    for(let j=0;j<2;j++){const g=J.jails[j].ring,L=inside(j);if(!L.length||!r.out[j]||Math.hypot(r.x-g.x,r.z-g.z)>RD.ring)continue;r.out[j]=false;r.st_.r+=L.length;r.grace=Math.max(r.grace,1.5);for(const b of L)fromJail(b,r.n);withYou(r,()=>{if(r.human){note(L.length>1?'You freed '+L.length+' runners':'You freed '+name(L[0]));beep(1040,.25);r.boost=1}});J.send=0}}
  if(Q.length&&Q.every(jailed))endJail(0);else if(raceT>=RD.time)endJail(1);
  if(NET.on&&(J.send-=dt)<=0){J.send=.2;sendJail()}}
/* the host tells everyone the state of the round five times a second, so a lost message is soon made good */
function sendJail(){tellAll({k:'js',e:J.end===null?-1:J.end,S:boats.filter(b=>b.active).map(b=>[b.n,b.jail,r2(b.held),r2(Math.max(0,b.grace)),b.by,b.st_.c,b.st_.r,b.st_.j,b.wet])})}
function heardJail(m){if(!J||NET.host||!Array.isArray(m.S))return;for(const a of m.S){const b=boats[a[0]];if(!b||!b.active||!a.every(Number.isFinite))continue;if(a[1]!==b.jail){if(a[1]>=0&&J.jails[a[1]])toJail(b,a[1],a[4]);else if(jailed(b)){fromJail(b,-1)}}b.held=a[2];b.grace=a[3];b.st_={c:a[5],r:a[6],j:a[7]};b.wet=a[8]}
  if(m.e>=0&&J.end===null)jailOver(m.e)}
function jailOver(w){J.end=w;each(()=>{big(w?'Runners win':'Police win');const mine=you.side===w;you.cheer=mine;if(mine){beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320)}else beep(196,.6)})}
function endJail(w){if(!J||J.end!==null)return;jailOver(w);const mine=J;if(NET.on)sendJail();setTimeout(()=>{if(J===mine&&(state==='race'||state==='pause'))closeJail()},2600)}
/* everyone sees the result. Stopped early by the host: no winner */
function closeJail(){if(!J||NET.guest())return;const L={jb:1,w:J.end===null?-1:J.end,t:raceT,S:boats.filter(b=>b.active).map(b=>[b.n,b.side,b.st_.c,b.st_.r,b.st_.j,b.jail])};if(NET.on){NET.over=true;NET.racing=false;NET.last=L;toAll({t:'over',n:NET.n,L})}jailCard(L);if(NET.on)lobby()}
function jailCard(L){if(!J||state==='menu'||state==='over')return;state='over';NET.racing=false;hideTags();siren(0);$('meter').hidden=true;const n=L.S.filter(r=>r[1]===1).length,f=L.S.filter(r=>r[1]===1&&r[5]<0).length,s=(q,a)=>q+' '+a+(q===1?'':a==='catch'?'es':'s');
  const list=k=>'<ol class="plain">'+L.S.filter(r=>r[1]===k).map(r=>[r,k?r[3]*2-r[4]:r[2]]).sort((a,b)=>b[1]-a[1]).map(([r])=>{const b=boats[r[0]];return`<li class="${b.human?'me':b.player?'them':''}"><span>${name(b)}</span><span class="st">${k?'freed '+r[3]+', caught '+r[4]:s(r[2],'catch')}</span></li>`}).join('')+'</ol>';
  card(`${won(['Police win','Runners win'][L.w]||'Round stopped',L.w<0?'':fmt(L.t))}<p>${L.w===0?`All ${n} runners were in jail after ${fmt(L.t)}.`:L.w===1?`${f} of ${n} runners ${f===1?'was':'were'} still free when time ran out.`:'The host ended the round.'}</p><h3>Police</h3>${list(0)}<h3>Runners</h3>${list(1)}`,NET.on?NET.host?[['Play again',begin,1],['Back to the room',menu]]:[["I'm ready",flip,1],['Back to the room',menu]]:[['Play again',start,1],['Change setup',menu],['Main menu',homeAgain]]);cardReady()}

/* ---------- computer boats ---------- */
/* steer to a point, going round land and anything floating */
function helm(b,gx,gz,dt,o={}){gx=clamp(gx,J.x0+22,J.x1-22);if((b.jt-=dt)<0){b.jt=.34+(b.n%5)*.02;let x=gx,z=gz;if(sd(x,z)>-SHY||NAV.obs.some(q=>Math.hypot(q.x-x,q.z-z)<q.r)){const q=openCell(x,z);if(q>=0){const p=spotAt(q);x=p.x;z=p.z}}
    const R_=clearRun(b.x,b.z,x,z)?null:route(b.x,b.z,x,z);if(R_){let i=Math.min(R_.length-1,2);for(let j=R_.length-1;j>i;j-=j>30?4:1)if(clearRun(b.x,b.z,R_[j].x,R_[j].z)){i=j;break}b.jw=R_[i]}else b.jw=x===gx&&z===gz?null:{x,z}}
  if(b.jw){gx=b.jw.x;gz=b.jw.z}let a=Math.atan2(-(gx-b.x),-(gz-b.z))-b.h;a=Math.atan2(Math.sin(a),Math.cos(a));const v=b.v;let th=Math.abs(a)>1.1?.45:1;/* ease off to turn inside a boat that is circling */if(o.cut&&Math.abs(a)>.32)th=Math.abs(a)>.7?-.1:.3;if(o.match&&!b.jw)th=clamp(o.match(a),-1,1);
  const fx=v>5?b.vx/v:b.fx,fz=v>5?b.vz/v:b.fz;if(v>14&&sd(b.x+fx*v*.8,b.z+fz*v*.8)>-9)th=-.8;if(b.jw&&Math.abs(a)>.6&&v>26)th=Math.min(th,-.1);
  if(b.back_>0){b.back_-=dt;b.step(dt,-1,clamp(-a*2,-1,1),false,T);return}if(th>.3&&Math.abs(v)<2)b.jam+=dt;else b.jam=0;if(b.jam>1.5){b.jam=0;b.back_=1.3}
  if(b.boost<1)b.boost=Math.min(1,b.boost+dt*.04);b.bst=o.hurry&&Math.abs(a)<(o.wide||.3)&&(b.boost>(o.wide?.3:.5)||b.bst&&b.boost>.05);b.th=th;b.step(dt,th,clamp(a*2.6,-1,1),b.bst,T)}
const inArea=(x,z)=>x>J.x0+25&&x<J.x1-25&&sd(x,z)<-15&&!NAV.obs.some(q=>Math.hypot(q.x-x,q.z-z)<q.r-2);
const anyWhere=()=>{for(let i=0;i<30;i++){const x=lerp(J.x0+60,J.x1-60,Math.random()),z=lerp(REG.win[1],REG.win[3],Math.random());if(inArea(x,z)&&sd(x,z)<-40)return{x,z}}return{x:(J.x0+J.x1)/2,z:J.cz}};
function cpuPolice(b,dt){
  /* pick someone to chase: near, seen lately, and not already followed by another boat */
  if((b.pickT_=(b.pickT_||0)-dt)<0){b.pickT_=.5;let best=null,bs=1e9;for(const r of boats){if(!free_(r)||!r.last)continue;const age=J.t-r.last.t;if(age>7)continue;let s=Math.hypot(r.last.x-b.x,r.last.z-b.z)+age*40+(r.grace>1?300:0)-(r===b.target?90:0);for(const o of boats)if(o!==b&&o.active&&police(o)&&(o.target===r||o.human||o.player)&&Math.hypot(o.x-r.x,o.z-r.z)<Math.hypot(b.x-r.x,b.z-r.z))s+=o.target===r?260:120;if(s<bs){bs=s;best=r}}/* one police boat for each runner; two only for the last one free */if(best&&boats.filter(o=>o!==b&&o.active&&police(o)&&o.target===best&&!(o.tow>0)&&Math.hypot(o.x-best.x,o.z-best.z)<Math.hypot(b.x-best.x,b.z-best.z)).length>=RD.gang(boats.filter(free_).length))best=null;b.target=best}
  const r=b.target;/* computer police speed up a little while nobody is being caught */b.skill=.985+.075*clamp((J.t-J.quiet-25)/50);if(r&&free_(r)&&r.last){const age=J.t-r.last.t,d=Math.hypot(r.last.x-b.x,r.last.z-b.z),lead=age<.6?clamp(d/80,0,1.5):Math.min(age,2.5);let gx=r.last.x+r.last.vx*lead,gz=r.last.z+r.last.vz*lead;
    if(age<.6&&d<30){const al=(r.x-b.x)*b.fx+(r.z-b.z)*b.fz;gx=r.x+r.vx*.35;gz=r.z+r.vz*.35;helm(b,gx,gz,dt,{hurry:1,wide:.25,match:a=>Math.abs(a)>1.7&&b.v<8?.5:(r.vx*b.fx+r.vz*b.fz+al*1.6-b.v)*.3});return}
    helm(b,gx,gz,dt,{hurry:age<.6&&d<200,wide:.2,cut:age<.6&&d<120});return}
  /* nobody in view: search, and pass by a jail with someone in it now and then */
  if(!b.goal||(b.goalT-=dt)<0||Math.hypot(b.goal.x-b.x,b.goal.z-b.z)<45){const j=[0,1].filter(j=>inside(j).length);if(j.length&&Math.random()<.25){const p=J.jails[j[Math.random()*j.length|0]],a=(Math.random()-.5)*2.4;b.goal={x:p.ring.x+p.f*Math.cos(a)*150,z:p.ring.z+Math.sin(a)*150}}else b.goal=anyWhere();b.goalT=14}
  b.skill=.8;helm(b,b.goal.x,b.goal.z,dt)}
function cpuRunner(b,dt){b.skill=RD.keen;const P=boats.filter(p=>p.active&&police(p)),F=boats.filter(free_).length;let near=1e9,td=1e9;for(const p of P){const d=Math.hypot(p.x-b.x,p.z-b.z),in_=((b.x-p.x)*p.vx+(b.z-p.z)*p.vz)/(d||1);near=Math.min(near,d);td=Math.min(td,d-clamp(in_,0,40)*1.5)}
  /* is anyone worth freeing? */
  if((b.braveT=(b.braveT||0)-dt)<0){b.braveT=6+Math.random()*4;b.brave=Math.random()}let go=null,gs=1e9;for(let j=0;j<2;j++){const n=inside(j).length;if(!n)continue;const p=J.jails[j].ring,d=Math.hypot(p.x-b.x,p.z-b.z),gd=P.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<170).length,want=n>1||F<=2||b.brave<.8;if(!want||gd>1&&F>1&&b.brave<.4&&d>200)continue;const s=d+gd*260-n*120;if(s<gs){gs=s;go=p}}
  const gd=go?Math.hypot(go.x-b.x,go.z-b.z):1e9,limit=b.grace>1.5?0:go?gd<200?16:48:170;
  if(td<limit){if(!b.flee||(b.fleeT-=dt)<0){b.fleeT=RD.wit*(.7+Math.random()*.6);let bs=-1e9;for(let i=0;i<14;i++){const h=b.h+(i-6.5)*.4488,fx=-Math.sin(h),fz=-Math.cos(h);let s=0,ok=0;for(const L of[28,65,110,155]){if(!inArea(b.x+fx*L,b.z+fz*L))break;ok++}s-=(4-ok)*70;const X=b.x+fx*100,Z=b.z+fz*100;let m=1e9;for(const p of P)m=Math.min(m,Math.hypot(p.x+p.vx*1.1-X,p.z+p.vz*1.1-Z));s+=Math.min(m,320);const turn=Math.abs(i-6.5)*.4488;s-=near<34?-(turn>.7&&turn<1.9?45:0):turn*26;if(go)s-=Math.hypot(go.x-X,go.z-Z)*.55;if(s>bs){bs=s;b.flee={x:b.x+fx*Math.max(40,ok*36),z:b.z+fz*Math.max(40,ok*36)}}}b.jt=0}
    helm(b,b.flee.x,b.flee.z,dt,{hurry:near<120&&near>16});return}
  b.flee=null;if(go){helm(b,go.x,go.z,dt,{hurry:gd<420||near<110,wide:.3});return}
  if(!b.goal||(b.goalT-=dt)<0||Math.hypot(b.goal.x-b.x,b.goal.z-b.z)<45){let bs=-1;for(let i=0;i<5;i++){const q=anyWhere(),m=Math.min(...P.map(p=>Math.hypot(p.x-q.x,p.z-q.z)))-Math.hypot(q.x-b.x,q.z-b.z)*.3;if(m>bs||!i){bs=m;b.goal=q}}b.goalT=11}
  b.skill=.8;helm(b,b.goal.x,b.goal.z,dt)}
/* true when this boat has been handled here */
function jailDrive(b,dt){if(!J)return false;if(jailed(b)){penned(b,dt);return true}if(b.remote)return false;if(J.end!==null){b.th=0;b.step(dt,clamp(-b.v*.05,-.4,0),0,false,T);return true}if(b.human)return false;(police(b)?cpuPolice:cpuRunner)(b,dt);if(b.air&&b.fly)b.airT+=dt;else b.airT=0;return true}

/* ---------- on screen ---------- */
function drawJail(dt){if(!J)return;
  for(const r of boats){const p=r.active&&r.wet>=0&&!jailed(r)?boats[r.wet]:null;if(!p||J.end!==null||!nearH(p.x,p.z,260))continue;const x=r.x-p.x,z=r.z-p.z,d=Math.hypot(x,z)||1,t=clamp(d/95,.3,.8);for(let i=0;i<7;i++){const u=Math.random();puff(p.x+p.fx*3+x*u*.04+rnd(.2),p.y+2.4,p.z+p.fz*3+z*u*.04+rnd(.2),x/t+r.vx+rnd(1.6),7.5*t+rnd(.8),z/t+r.vz+rnd(1.6),.7)}if(Math.random()<.5)puff(r.x+rnd(1.4),r.y+1.6,r.z+rnd(1.4),r.vx+rnd(4),4+rnd(2),r.vz+rnd(4),.8)}J.jails.forEach((p,j)=>{const q=PENS[j],n=inside(j).length;q.g.position.y=wave(p.x,p.z,T)*.35;q.g.rotation.z=Math.sin(T*.7+j)*.006;q.ring.position.y=wave(p.ring.x,p.ring.z,T)*.5+.25;const c=n?seeC('okHi'):'#b9c4c4';q.m.color.set(c);q.l.color.set(c);q.l.opacity=n?.16+(still?.06:.06*Math.sin(T*2.4)):.04});
  let v=0;const h=humans[0];if(h&&state==='race'&&!jailed(h))for(const b of boats)if(b.active&&police(b)&&b!==h&&(b.target||b.player||b.human))v=Math.max(v,.7/(1+(Math.hypot(b.x-h.x,b.z-h.z)/70)**2));siren(v>.06?v:0)}
/* while in jail: look out over the ring from above the pen */
function jailCam(q){if(!J||!jailed(you))return q;const p=J.jails[you.jail],V=pane(you.hi),k=V.w<V.h?1.5:1,s=Math.sin(T*.13)*9;return[p.x-p.f*34*k,24*k,p.z+s,p.x+p.f*44,0,p.z]}
const clockOf=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
function jailHud(H){const Q=boats.filter(b=>b.active&&b.side===1),f=Q.filter(b=>!jailed(b)).length,in_=jailed(you);H.pos.innerHTML=`<span class="side s${you.side}">${police(you)?'Police':'Runner'}</span>`;H.root.classList.toggle('jailed',in_);if(in_)H.toast.style.opacity=0;
  H.clock.innerHTML=clockOf(RD.time-raceT)+`<small>${two()?`<b>${name(you)}</b>, `:''}${f} of ${Q.length} runners free${in_?'. You are free when a runner reaches the '+seeC('okName')+' ring':you.grace>.2?'. Cannot be caught yet':''}</small>`;
  if(two())return;let v=0,t='',bad=false;if(!in_&&!police(you)){v=you.held;t=v>.04?'Being caught':'';bad=true}else if(police(you))for(const r of Q)if(!jailed(r)&&r.held>v&&Math.hypot(r.x-you.x,r.z-you.z)<24){v=r.held;t='Catching '+name(r)}
  const e=$('meter');e.hidden=!(v>.04)||J.end!==null;if(!e.hidden){e.classList.toggle('bad',bad);e.firstElementChild.textContent=t;e.lastElementChild.firstElementChild.style.transform=`scaleX(${clamp(v)})`}}
/* the small map: your own side always, the other side only while someone on your side can see them. In jail: everything */
function jailMap(g,k){const all=jailed(you),R_=all?1e9:1160,u=(all?.15:.18)/k,put=(X,Z,f)=>{let x=X-you.x,z=Z-you.z;const q=Math.min(1,R_/(Math.hypot(x,z)||1));f(you.x+x*q,you.z+z*q)};g.strokeStyle='#f0701e';g.lineWidth=16*u;for(const x of[J.x0,J.x1]){g.beginPath();g.moveTo(x,REG.win[1]);g.lineTo(x,REG.win[3]);g.stroke()}
  J.jails.forEach((p,j)=>{const n=inside(j).length;put(p.ring.x,p.ring.z,(x,z)=>{g.fillStyle=n?seeC('okD'):'#7d8a8c';g.strokeStyle='#fff';g.lineWidth=12*u;const s=74*u;g.fillRect(x-s,z-s,s*2,s*2);g.strokeRect(x-s,z-s,s*2,s*2);g.fillStyle='#fff';g.font=`800 ${130*u}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,z+6*u)})});
  for(const b of boats){if(!b.active||b===you||jailed(b)||!(all||b.side===you.side||b.spot))continue;put(b.x,b.z,(x,z)=>{g.fillStyle=police(b)?'#2f6bff':hue(b);g.strokeStyle='#fff';g.lineWidth=13*u;g.beginPath();if(police(b)){const s=48*u;g.moveTo(x,z-s*1.2);g.lineTo(x+s,z+s*.8);g.lineTo(x-s,z+s*.8);g.closePath()}else g.arc(x,z,46*u,0,7);g.fill();g.stroke()})}}

/* ---------- distant boats ----------
   Beyond this distance a boat is a few pixels tall, so a plain shape stands in for the full model. */
const LOWD=340;function lowBoat(b){const id=b.t.id;if(b.low&&b.low.id===id&&b.low.who===b.driver&&b.low.hue===hue(b))return b.low;if(b.low)b.mesh.remove(b.low.g);const K=kit(),c=id==='skiff'?'#efe9d6':id==='police'?'#f1f3f2':hue(b),m=lam(c),w=lam('#f1efe6'),L=b.t.len;K.add(new THREE.CylinderGeometry(1.45,1.15,L*.72,4,1).rotateY(Math.PI/4).rotateX(Math.PI/2).scale(1.25,.7,1),m,0,.75,L*.1);K.add(new THREE.ConeGeometry(1.45,L*.3,4).rotateY(Math.PI/4).rotateX(-Math.PI/2).scale(1.25,.7,1),m,0,.75,-L*.41);
  if(id==='police'||id==='trawler')K.add(new THREE.BoxGeometry(2.1,1.7,2.4),w,0,2.5,-.5);else if(id==='jet'||id==='skiff')K.add(new THREE.BoxGeometry(2.5,.15,2.6),w,0,3.4,.8);if(id==='trawler')K.add(new THREE.CylinderGeometry(.1,.1,4,5),w,0,4.5,.8);
  if(b.driver!=null)K.add(new THREE.SphereGeometry(.45,8,6),lam(CHARS[b.driver].wear?CHARS[b.driver].w1||'#caa27e':CHARS[b.driver].hairL||'#6b4a33'),id==='skiff'?.6:0,2.5,.2);const g=K.done();b.mesh.add(g);return b.low={g,id,who:b.driver,hue:hue(b)}}
function lod(){if(state==='menu'){for(const b of boats)if(b.low){b.low.g.visible=false;b.body.visible=true}return}for(const b of boats){if(!b.active||!b.body)continue;const far=!humans.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<LOWD+(b.body.visible?20:0));if(far)lowBoat(b).g.visible=true;else if(b.low)b.low.g.visible=false;b.body.visible=!far}}
