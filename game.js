/* Courses, racing, camera, controls, sound and screens. */
/* the whole lake, for Cruise. Its map files are in the lake folder and lake.js looks after them */
REGIONS.push({k:'lake',name:'Entire lake',mi:104,route:[],note:'From Grand Coulee Dam to Marcus',sky:0,down:0});const LAKEI=REGIONS.length-1;
const COURSES=REGIONS.map(r=>({name:r.name,note:r.mi+' miles. '+r.note,sky:r.sky}));
const SPEEDS=[['Easy',1],['Fast',1.35],['Flat out',1.75]],THROTTLE=['Hold to go','Lever stays put'];
/* lever: the throttle stays where you leave it, from full ahead through neutral to reverse. Always on for touch screens. */
const lever=()=>touch||pick.t===1;
const MODES=['Race','Time trial','Cruise','Goofy race','Missions','Jailbreak'],bestKey=c=>'L'+REGIONS[c].k+(REGIONS[c].k==='white'?'2':'')+pick.v+(pick.m===3?'g':'')+(pick.w?'w':'');
/* where the race starts and ends on its line */
const leg=()=>LK?{a:LK.at,b:PN-13}:({a:REG.k==='jones'?3:6,b:PN-13});
/* p is the number of players less one; ds and bs hold each player's driver and boat */
let pick={c:0,m:0,s:0,w:0,p:0,v:1,t:0,z:3,ks:[1,0,1,0],ds:[0,1,2,3],bs:[0,1,2,0],cs:[0,1,2,3],rf:0,lw:0,lh:-1,pc:0,ls:-1,lx:null,mu:0,mi:0},best={},sel=0,tab='race';try{const o=JSON.parse(localStorage.lrr||'{}');Object.assign(pick,o);
  if(!o.ds&&o.d!=null){pick.ds=[...new Set([o.d,o.d2??1,0,1,2,3,4,5])].slice(0,4);pick.bs=[o.b||0,o.b2??1,2,0]}for(const k of['d','d2','b','b2'])delete pick[k];pick.p=Math.min(3,Math.max(0,pick.p|0));best=JSON.parse(localStorage.lrrBest||'{}')}catch(e){}
/* pc is the race course and rf the race format, kept while another kind of game is chosen */
if(!COURSES[pick.pc]||pick.pc===LAKEI)pick.pc=0;if(![0,1,2].includes(pick.mi))pick.mi=0;if(![0,1,3].includes(pick.rf))pick.rf=0;if([0,1,3].includes(pick.m)){pick.rf=pick.m;if(COURSES[pick.c]&&pick.c!==LAKEI)pick.pc=pick.c}
if(!Array.isArray(pick.cs)||new Set(pick.cs).size!==4||pick.cs.some(c=>!PAINT[c]))pick.cs=[0,1,2,3];
/* the part of the lake each mission uses */
const MISSION_C=[0,0,2];
const fixC=()=>{const c=pick.c;pick.c=pick.m===2?LAKEI:pick.m===4?MISSION_C[pick.mi]||0:pick.m>3?0:pick.pc;if([0,1,3].includes(pick.m))pick.rf=pick.m;if(pick.c!==c&&(c===0&&pick.c<LAKEI||pick.m>3))pick.s=COURSES[pick.c].sky};fixC();
/* the driver player 1 has chosen stays from one visit to the next. Until someone chooses, each visit starts with a new one: anyone but the last. It is kept apart from the other choices, because a room can give a player another driver for a while. A player who already has that driver takes the old one */
const mine_=i=>{try{localStorage.lrrDriver=i}catch(e){}};
if(!window.TEST){let n=-1;try{n=parseInt(localStorage.lrrDriver??-1)}catch(e){}const o=pick.ds[0];if(!(n>=0&&n<10))n=(o+1+Math.floor(Math.random()*9))%10;const j=pick.ds.indexOf(n);if(j>0)pick.ds[j]=o;pick.ds[0]=n}
const save=()=>{try{if(!NET.guest())localStorage.lrr=JSON.stringify(pick);localStorage.lrrBest=JSON.stringify(best)}catch(e){}};
const fmt=t=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
let OPEN=null,state='load',T=0,clock=0,raceT=0,count=0,gates=[],logs=[],houses=[],camMode=0,you,boats=[],humans=[],placed=-1,finishS=0;
const np=()=>touch||mission()||NET.on||NET.mode?1:pick.p+1,two=()=>np()>1,name=b=>b.human?(two()?'Player '+(b.hi+1):'You'):b.driver!=null?CHARS[b.driver].name:NAMES[b.n];
/* the color of a boat, and the color of words on top of it */
const hue=b=>PAINT[b.c??b.n][0],onHue=c=>seeLum(PAINT[c][0])>.3?'#152a2e':'#faf6e9';
/* `you` is always the player being handled; each() and withYou() switch it. */
function withYou(b,f){const o=you;you=b;try{return f()}finally{you=o}}
const each=f=>{for(const h of humans)withYou(h,f)},nearH=(x,z,r)=>humans.some(h=>Math.hypot(h.x-x,h.z-z)<r);

/* ---------- course furniture ---------- */
const buoyG=(c,nun)=>{const g=new THREE.Group(),m=phong(c,40);const b=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,1.5,14),m);b.position.y=.5;const t=new THREE.Mesh(nun?new THREE.ConeGeometry(1.15,4.4,14):new THREE.CylinderGeometry(.95,.95,3.6,14),m);t.position.y=nun?3.4:3;g.add(b,t,new THREE.Mesh(new THREE.TorusGeometry(1.05,.14,6,16).rotateX(Math.PI/2).translate(0,2.2,0),lam('#fff')));return g};
const glow=new THREE.MeshBasicMaterial({color:'#ffd873',transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false});
const beacon=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,60,10,1,true),glow);m.position.y=30;m.visible=false;scene.add(m);return m});
function arch(txt){const g=new THREE.Group();for(const x of[-34,34])g.add(bx(6,1.4,6,'#5d6b6c',x,.4,0),bx(.7,17,.7,'#f1ede0',x-1.4,8.5,-1.4),bx(.7,17,.7,'#f1ede0',x+1.4,8.5,1.4),bx(.5,17,.5,'#d9381e',x,8.5,0));
  const b=new THREE.Mesh(new THREE.PlaneGeometry(70,6),textMat(txt,'#d9381e','#fff6e0',1024,88));b.position.y=15;g.add(b);const k=document.createElement('canvas');k.width=140;k.height=4;const c=k.getContext('2d');for(let i=0;i<70;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(i*2,j*2,2,2)}const t=new THREE.CanvasTexture(k);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;for(const y of[11.2,18.8]){const q=new THREE.Mesh(new THREE.PlaneGeometry(70,1.7),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));q.position.y=y;g.add(q)}scene.add(g);return g}
let A0,A1;
function lineOff(s){if(!gates.length)return 0;let i=0;while(i<gates.length&&gates[i].s<s)i++;const a=gates[i-1]||{s:s-1,o:0},b=gates[i]||gates[gates.length-1];if(i>=gates.length)return b.o;const c=gates[i-1]?a:{s:b.s-300,o:0};return lerp(c.o,b.o,sstep(c.s,b.s,s))}
function setCourse(ci){const C=leg(),r=rng(ci*31+5);for(const g of gates)scene.remove(g.L,g.R);for(const l of logs)scene.remove(l.g);for(const h of houses){scene.remove(h.g);solids.splice(solids.indexOf(h.o),1)}gates=[];logs=[];houses=[];
  finishS=C.b*STEP;const race=!roam();if(!LK)furnish(C,r,race);
  A0=A0||arch('LAKE ROOSEVELT REGATTA');A1=A1||arch('FINISH');for(const[a,s]of[[A0,C.a*STEP],[A1,finishS]]){const p=along(s);a.position.set(p.x,0,p.z);a.rotation.y=p.h;a.visible=race&&state!=='menu'}
  if(LK)lakeClear();else layAir(C,rng(ci*17+3));placed=ci+'/'+pick.m}
function furnish(C,r,race){const finishS=C.b*STEP;if(race){let sgn=r()<.5?-1:1;for(let s=(C.a+13)*STEP;s<finishS-120;s+=250+r()*90){let o=sgn*(18+r()*46);sgn*=r()<.8?-1:1;let p,k=0;const w=27;do{p=along(s,o);const q=[along(s,o-w-8),along(s,o+w+8)];if(q.every(q=>sd(q.x,q.z)<-9)&&!solids.concat(ferries.filter(f=>Math.abs(f.rs-s)<130).map(f=>({x:p.x,z:p.z,r:60}))).some(h=>Math.hypot(h.x-p.x,h.z-p.z)<h.r+34))break;o*=.7;k++}while(k<14);if(k>=14)continue;
      const can=buoyG(seeC('can'),false),nun=buoyG(seeC('nun'),true),L=REG.down?nun:can,R=REG.down?can:nun,a=along(s,o-w),b=along(s,o+w);L.position.set(a.x,0,a.z);R.position.set(b.x,0,b.z);scene.add(L,R);gates.push({s,o,L,R,w,p})}}
  for(let s=(C.a+20)*STEP;s<finishS-100;s+=race?150+r()*170:260+r()*250){const o=lineOff(s)+rnd2(r)*70,p=along(s,o);if(sd(p.x,p.z)>-14)continue;const g=new THREE.Group(),L=6+r()*5,m=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,L,8),lam('#8d7458'));m.rotation.z=Math.PI/2;g.add(m);const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,1.8,5),lam('#77604a'));b.position.set(L*.2,.8,0);b.rotation.z=-.4;g.add(b);g.position.set(p.x,0,p.z);g.rotation.y=r()*3;scene.add(g);logs.push({g,x:p.x,z:p.z,L:L/2,a:g.rotation.y,hit:0})}
  for(let s=(C.a+36)*STEP;s<finishS-200;s+=700+r()*900){const side=r()<.5?-1:1;let off=40;while(off<170&&sd(...(q=>[q.x,q.z])(along(s,side*off)))<-20)off+=4;const p=along(s,side*off),lo=lineOff(s);if(Math.abs(side*off-lo)<48)continue;const g=houseboat(p.x,p.z,p.h+rnd2(r)*.7,(r()*4)|0),o={x:p.x,z:p.z,r:8};scene.add(g);solids.push(o);houses.push({g,o,h:r()*6})}
}
const rnd2=r=>(r()-.5)*2;
function grid(){clearMission();clearJail();for(const b of boats)b.cop=false;const inMenu=state==='menu',far=NET.on&&!inMenu,hc=far?NET.grid.length:np(),SD=jb()&&!inMenu?jailSides(far?NET.grid.map(r=>r.k):pick.ks.slice(0,hc)):null,n=SD?SD.length:rivals()?6:hc,pv=NET.on?NET.me:sel;humans=inMenu?[boats[pv]]:far?[boats[NET.slot]]:boats.slice(0,hc);const B=document.body.classList;const lc=far?1:hc;B.toggle('split',lc===2);B.toggle('quad',lc>2);B.toggle('three',lc===3);HUDS.forEach((e,i)=>e.root.hidden=i>=lc);$('spare').hidden=lc!==3;
  {const L=far?NET.grid.map(r=>r.d):pick.ds.slice(0,hc),q=rng(run*31+7),O=CHARS.map((_,i)=>[q(),i]).filter(e=>!L.includes(e[1])).sort((x,y)=>x[0]-y[0]);L.push(...O.map(e=>e[1]));boats.forEach((b,i)=>{b.driver=i<L.length?L[i]:null});if(inMenu)boats[pv].driver=pick.ds[sel]}
  /* players have the colors they chose, and the computer's boats take what is left */
  {const L=far?NET.grid.map(r=>r.c):inMenu&&!NET.on?[]:pick.cs.slice(0,hc),F=PAINT.map((_,i)=>i).filter(c=>!L.includes(c));boats.forEach((b,i)=>b.c=i<L.length?L[i]:F[(i-L.length)%F.length]);if(inMenu)boats[pv].c=pick.cs[sel];(far?[boats[NET.slot]]:boats.slice(0,hc)).forEach((b,i)=>{HUDS[i].root.style.setProperty('--pc',hue(b));HUDS[i].root.style.setProperty('--pf',onHue(b.c))})}
  boats.forEach((b,i)=>{b.human=inMenu?i===pv:far?i===NET.slot:i<hc;b.player=far&&i<hc&&!b.human;b.remote=far&&!b.human&&(b.player||!NET.host);b.net=null;b.pt=null;b.hop=b.det=0;b.hi=far?0:i;b.el=HUDS[b.hi]||HUDS[0];const on=inMenu?i===pv:i<n;b.mesh.visible=b.wake.m.visible=on;b.active=on;if(SD&&on)b.side=SD[i];if(on||i<6)b.fit(jb()?jailType(inMenu?pick.ks[sel]:on?SD[i]:1,inMenu?pick.bs[i===pv?sel:0]:far?i<hc?NET.grid[i].b:(NET.grid[0].b+i)%BOATS.length:b.human?pick.bs[i]:(pick.bs[0]+i)%BOATS.length):mission()?missionBoat():inMenu?pick.bs[i===pv?sel:0]:far?i<hc?NET.grid[i].b:(NET.grid[0].b+i)%BOATS.length:b.human?pick.bs[i]:(pick.bs[0]+i)%BOATS.length);const slot=inMenu?5:i<hc?n-hc+i:i-hc;b.put(leg().a*STEP-14-(slot>>1)*15,n>1||inMenu?(slot%2?9:-9):0);
    if(LK)lakePut(b,slot,n>1||inMenu);b.skill=i<hc?1:[1,.975,.96,.945,.93,.91][i-hc+1]||.93;b.lane=b.human?0:[0,-9,8,-3,12,-14][i]||0;Object.assign(b,{auto:false,seenAt:-1,shake:0,snap:true,ch:0,cy:0,fov:64});b.track(true)})}
function reset(first){sel=Math.min(sel,np()-1);you=boats[state==='menu'?NET.on?NET.me:sel:NET.on?NET.slot:0];placed=-1;SPD=SPEEDS[pick.v][1];STORM=live()?seaOf(goalWx().wind)>.5:pick.w===1&&!ownWx();setCourse(pick.c);setSky(pick.s);grid();if(state==='menu')sailHere();clock=raceT=0;newBest=0;clearItems();if(goofy()&&state!=='menu')layCrates();streamLand(humans,state==='menu'?(first?40:8):350);warm=3;houseOld=true}

/* ---------- input ---------- */
const K=[{},{},{},{}],pad={l:0,r:0,b:0};let touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('coarse');
/* u d l r drive, b boost, f throw, q next target, x back to the channel */
const ONE={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'b',ShiftLeft:'b',ShiftRight:'b',KeyF:'f',KeyE:'f',Enter:'f',KeyQ:'q',KeyR:'x'},
  MANY={KeyW:'0u',KeyS:'0d',KeyA:'0l',KeyD:'0r',Space:'0b',KeyF:'0f',KeyE:'0f',KeyQ:'0q',KeyR:'0x',
    ArrowUp:'1u',ArrowDown:'1d',ArrowLeft:'1l',ArrowRight:'1r',Slash:'1b',Period:'1f',Enter:'1f',Comma:'1q',Backslash:'1x',
    KeyI:'2u',KeyK:'2d',KeyJ:'2l',KeyL:'2r',KeyU:'2b',KeyO:'2f',KeyY:'2q',KeyH:'2x',
    Numpad8:'3u',Numpad5:'3d',Numpad4:'3l',Numpad6:'3r',Numpad0:'3b',NumpadAdd:'3f',Numpad9:'3q',Numpad7:'3x'},
  KEYS=[['WASD','Space','F','Q','R'],['Arrow keys','/','period','comma','\\'],['IJKL','U','O','Y','H'],['Number pad 8456','0','+','9','7']];
const keyOf=c=>{const k=two()?MANY[c]:ONE[c]&&'0'+ONE[c];return k&&+k[0]<np()&&[+k[0],k[1]]};
const act={f:p=>fire(p),q:p=>nextTarget(p),x:p=>{if(state==='race'&&humans[p]&&!humans[p].auto)withYou(humans[p],offShore()?you.jail>=0?()=>{}:pushOff:rescue)}};
addEventListener('keydown',e=>{const k=keyOf(e.code);if(state==='menu'||state==='over'||state==='pause'&&e.code==='Enter')return;if(k){e.preventDefault();if(!act[k[1]])K[k[0]][k[1]]=1;else if(!e.repeat)act[k[1]](k[0])}if(e.repeat)return;if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyM')toggleSound();
  if(e.code==='KeyP'||e.code==='Escape')state==='pause'?resume():pause()});
addEventListener('keyup',e=>{const k=keyOf(e.code);if(k)K[k[0]][k[1]]=0});addEventListener('blur',()=>{for(const o of K)for(const k in o)o[k]=0});
/* ---------- buttons on the screen ----------
   Left, Right and Boost are worked out again from every finger on the glass whenever one lands, moves or lifts, so a late message about one finger can never cancel another.
   The areas are larger than the buttons. A steering finger can slide between Left and Right; with a finger on each, the newer one counts. */
const TIPS=new Map(),BTN={l:$('tl'),r:$('tr'),b:$('tb')};
function zoneAt(x,y,t){if(state!=='race'&&state!=='count'||!$('over').hidden||t&&t.closest&&t.closest('.lev,.item,#tools'))return'';const L=BTN.l.getBoundingClientRect(),R_=BTN.r.getBoundingClientRect(),B=BTN.b.getBoundingClientRect();if(!L.width)return'';
  if(x<R_.right+18&&y>L.top-26)return's';return x>B.left-14&&x<B.right+14&&y>B.top-18?'b':''}
function setPad(){let st='',b=0;const L=BTN.l.getBoundingClientRect(),R_=BTN.r.getBoundingClientRect(),mid=(L.right+R_.left)/2;for(const q of TIPS.values())if(q.z==='b')b=1;else st=q.x<mid?'l':'r';pad.l=st==='l'?1:0;pad.r=st==='r'?1:0;pad.b=b;for(const k in BTN)BTN[k].classList.toggle('on',!!pad[k])}
function fingers(e){let own=false;const now=new Set();for(const q of e.touches){now.add(q.identifier);const o=TIPS.get(q.identifier);if(o)o.x=q.clientX}for(const k of[...TIPS.keys()])if(typeof k==='number'&&!now.has(k))TIPS.delete(k);
  for(const q of e.changedTouches){if(e.type==='touchstart'){const z=zoneAt(q.clientX,q.clientY,q.target);if(z)TIPS.set(q.identifier,{z,x:q.clientX})}if(TIPS.has(q.identifier))own=true}if(own&&e.cancelable)e.preventDefault();setPad()}
for(const n of['touchstart','touchmove','touchend','touchcancel'])addEventListener(n,fingers,{capture:true,passive:false});
/* a mouse or pen on the same buttons; a finger here only needs to be kept from also throwing at what is behind */
addEventListener('pointerdown',v=>{const z=touch&&zoneAt(v.clientX,v.clientY,v.target);if(!z)return;if(v.target===canvas)v.stopPropagation();if(v.pointerType!=='touch'){TIPS.set('p'+v.pointerId,{z,x:v.clientX});setPad()}},true);
addEventListener('pointermove',v=>{const o=TIPS.get('p'+v.pointerId);if(o){o.x=v.clientX;setPad()}},true);for(const n of['pointerup','pointercancel'])addEventListener(n,v=>{if(TIPS.delete('p'+v.pointerId))setPad()},true);
const letGo=()=>{TIPS.clear();setPad()};addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});
addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- controllers ----------
   A controller counts once one of its buttons has been pressed, so devices that only look like controllers are ignored.
   Players can teach the game their own buttons; that is kept for each model in MAPS. */
const USED={},down=b=>!!b&&(b.pressed||b.value>.5);let MAPS={};try{MAPS=JSON.parse(localStorage.lrrPads||'{}')||{}}catch(e){}
const found=()=>{try{return[...navigator.getGamepads()].filter(q=>q&&q.connected)}catch(e){return[]}};
const SEEN={},idOf=g=>g.index+g.id;
/* what has changed since the controller first appeared (or first sent something), whatever form it arrives in */
function moved(g){const k=idOf(g),v=SEEN[k]||(SEEN[k]={a:[...g.axes],b:[...g.buttons].map(down),t0:performance.now()});if(!v.live&&g.axes.some((a,i)=>Math.abs(a)>1.05&&!v.a[i])){v.a=[...g.axes];v.live=1} // a hat switch reports its resting place late
  return{b:[...g.buttons].map((b,i)=>down(b)&&!v.b[i]?i:-1).filter(i=>i>=0),a:g.axes.map((a,i)=>Math.abs(a-(v.a[i]||0))>.45?i:-1).filter(i=>i>=0)}}
const pads=()=>found().filter(g=>{const k=idOf(g);if(!USED[k]){const m=moved(g);if([...g.buttons].some(down)||m.a.length)USED[k]=1}return USED[k]});
/* they go to the last players first, so the keyboard is left to the others */
const padNo=(p,L=pads())=>{const i=p-Math.max(0,np()-L.length);return i<L.length?i:-1},padF=[{},{},{},{}];
const KINDS=[[/057e|nintendo|switch|joy-?con|^pro controller/i,'Nintendo controller',['Left stick, ZR and ZL','B','Y','X','the minus button']],[/054c|dualsense|dualshock|playstation|^wireless controller/i,'PlayStation controller',['Left stick, R2 and L2','Cross','Square','Triangle','Share']],[/./,'Controller',['Left stick and triggers','A','X','Y','Back']]];
const kind=g=>KINDS.find(k=>k[0].test(g.id||'-')),padName=g=>/xbox|xinput/i.test(g.id)?'Xbox controller':kind(g)[1];
const uses=p=>{const L=pads(),g=L[padNo(p,L)];return g?kind(g)[2]:KEYS[p]},how=p=>{const c=uses(p),L=pads(),n=padNo(p,L),t=n>=0?'Controller '+(n+1)+': ':'';if(n>=0&&MAPS[L[n].id])return t+'the buttons you chose';return t+c[0]+' to drive, '+c[1]+' to boost'+(goofy()?', '+c[2]+' to throw, '+c[3]+' to change target':'')+', '+c[4]+' to return to the channel'};
/* how far one taught input is pushed, 0 to 1. ['b',button] or ['a',axis,at rest,pushed] */
function taught(g,m){if(!m)return 0;if(m[0]==='b'){const b=g.buttons[m[1]];return b?Math.max(b.value||0,b.pressed?1:0):0}const v=g.axes[m[1]];if(v==null)return 0;if(Math.abs(m[2])>1.05)return Math.abs(v-m[3])<.12?1:0;const k=clamp((v-m[2])/(m[3]-m[2]));return k<.12?0:k}
function readPad(g){const M=MAPS[g.id];if(M){const q=k=>taught(g,M[k]);return{st:q('l')-q('r'),th:q('go')-q('rev'),b:q('b')>.5,f:q('f')>.5,q:q('q')>.5,x:q('x')>.5,p:q('p')>.5}}
  const v=i=>{const b=g.buttons[i];return b?Math.max(b.value||0,b.pressed?1:0):0},x=g.axes[0]||0;return{st:v(14)>.5?1:v(15)>.5?-1:Math.abs(x)>.12?-x:0,th:v(7)>.05||v(6)>.05?v(7)-v(6):0,b:v(0)>.5,f:v(2)>.5||v(1)>.5,q:v(3)>.5,x:v(8)>.5,p:v(9)>.5}}
function controls(p){const k=K[p],t=p?{}:pad;let th=(k.u?1:0)-(k.d?1:0),st=(k.l||t.l?1:0)-(k.r||t.r?1:0),b=!!(k.b||t.b);if(lever())th=humans[p]?humans[p].lev:0;const L=pads(),g=L[padNo(p,L)];
  if(g){const c=readPad(g),F=padF[p],hit=(n,f)=>{if(c[n]&&!F[n])f();F[n]=c[n]};if(c.st)st=c.st;if(c.th)th=c.th;if(c.b)b=true;hit('f',()=>fire(p,th<-.3));hit('q',()=>nextTarget(p));hit('x',()=>act.x(p));hit('p',pause)}return[th,st,b]}
/* what the Players tab says about controllers, refreshed while the menu is up */
let padK='';function showPads(){if(touch||state!=='menu')return;const A=found(),L=pads(),n=np(),live=g=>{const c=readPad(g),w=[];if(c.st>.3)w.push('left');if(c.st<-.3)w.push('right');if(c.th>.3)w.push('go');if(c.th<-.3)w.push('reverse');for(const[k,t]of[['b','boost'],['f','throw'],['q','target'],['x','return'],['p','pause']])if(c[k])w.push(t);if(!w.length){const m=moved(g);for(const i of m.b)w.push('button '+i+' (does nothing yet)');for(const i of m.a)w.push('stick '+i+' (does nothing yet)')}return w.join(', ')};
  const odd=g=>!MAPS[g.id]&&g.mapping!=='standard';
  const h=L.length?L.map((g,i)=>{const p=Math.max(0,n-L.length)+i,l=live(g);return`<div class="pad"><span><b>${i+1}. ${padName(g)}</b>${p<n?(n>1?', player '+(p+1):''):', not needed'}<small>${l?'Pressed: '+l:odd(g)?'Its layout is unusual. Set its buttons before racing.':'Press buttons to test them'}</small></span><button data-i="${g.index}">Set buttons</button></div>`}).join(''):A.length?A.map(g=>`<div class="pad"><span><b>${padName(g)}</b> is connected, but nothing it does is reaching the browser.<small>Press its buttons and move its sticks. If this message stays, the problem is the connection. Name: ${g.id.replace(/[<>&]/g,'')}</small></span></div>`).join(''):'No controller found. Connect one to this computer, then press any button on it.';
  if(h===padK)return;const same=padK.replace(/<small>.*?<\/small>/g,'')===h.replace(/<small>.*?<\/small>/g,'');padK=h;const e=$('pads');if(same&&L.length){const a=e.querySelectorAll('small'),t=document.createElement('div');t.innerHTML=h;t.querySelectorAll('small').forEach((q,i)=>a[i].textContent=q.textContent)}else{e.innerHTML=h;ui()}}
setInterval(showPads,90);for(const n of['gamepadconnected','gamepaddisconnected'])addEventListener(n,showPads);
/* teach the game a controller, one action at a time */
const TEACH=[['l','Steer left','Push the stick left, or press the button you want.'],['r','Steer right','Push the stick right, or press a button.'],['go','Go'],['rev','Reverse'],['b','Boost'],['f','Throw'],['q','Change target'],['x','Return to the channel'],['p','Pause']];
let teach=null;function teachPad(i){const g0=found().find(g=>g.index===i);if(!g0)return;const M={};let step=0,rest=null,held=[],calm=0,prev='';const now=()=>found().find(g=>g.index===g0.index&&g.id===g0.id),stop=()=>{clearInterval(teach);teach=null;$('over').hidden=true;padK='';showPads()};
  const next=()=>{step++;rest=null;calm=0;if(step>=TEACH.length){MAPS[g0.id]=M;try{localStorage.lrrPads=JSON.stringify(MAPS)}catch(e){}stop()}else draw()};
  const draw=()=>{const t=TEACH[step];card(`<h2>${t[1]}</h2><p>${t[2]||'Press the button you want.'}</p><p>Step ${step+1} of ${TEACH.length}. Let go between steps.</p>`,[['Skip this one',next],['Cancel',stop]].concat(MAPS[g0.id]?[['Use the usual buttons',()=>{delete MAPS[g0.id];try{localStorage.lrrPads=JSON.stringify(MAPS)}catch(e){}stop()}]]:[]))};
  clearInterval(teach);draw();const taken=m=>Object.values(M).some(q=>q[0]===m[0]&&q[1]===m[1]&&(m[0]==='b'||Math.abs(q[3]-m[3])<.3));
  teach=setInterval(()=>{const g=now();if(!g)return;const B=[...g.buttons],A=[...g.axes];if(!rest){const k=A.map(a=>a.toFixed(1)).join();const h=B.map(down),q=k+h;calm=q===prev?calm+1:0;prev=q;if(calm>7&&(!B.some(down)||calm>40)){rest=A;held=h}return} // a button that never lets go is ignored
    let m=null;const i=B.findIndex((b,q)=>down(b)&&!held[q]);if(i>=0)m=['b',i];else{let d=.55,j=-1;A.forEach((a,q)=>{if(Math.abs(a-rest[q])>d){d=Math.abs(a-rest[q]);j=q}});if(j>=0)m=['a',j,+rest[j].toFixed(2),Math.abs(rest[j])>1.05?+A[j].toFixed(2):Math.sign(A[j]-rest[j])]}
    if(m&&!taken(m)){M[TEACH[step][0]]=m;beep(880,.08);next()}},30)}
$('pads').addEventListener('click',e=>{const b=e.target.closest('button');if(b)teachPad(+b.dataset.i)});
function rescue(){const q=LK&&you.safe,p=q?{x:q[0],z:q[1],h:q[2]}:along(you.s,lineOff(you.s));const s=you.s;Object.assign(you,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,vy:0,y:.3,air:false,spin:0,stuck:0,pin:0,touch:0});you.wake.clear();note(q?'Back in open water':'Back in the channel')}

/* ---------- rivals ---------- */
function drive(b,dt,t){const v=Math.max(0,b.v),look=b.s+26+v*.75/Math.pow(SPD,.5);let o=lineOff(look)+b.lane*(gates.length?1:0);
  /* computer drivers swing wide of a gate now and then */
  const g=gates[b.gate];if(g&&!b.human){if(b.wideAt!==b.gate){b.wideAt=b.gate;b.wide=0;if(scored()&&b.gate>0&&Math.random()<.13+.02*(b.n%4)){const k=Math.random()<.5?-1:1,q=along(g.s,g.o+k*(g.w+13));if(sd(q.x,q.z)<-16)b.wide=k}}if(b.wide&&g.s-b.s<210)o=g.o+b.wide*(g.w+13)}for(const f of ferries){const d=f.rs-b.s;if(d<-15||d>400)continue;const fo=f.off(f.o);if(d<230&&Math.abs(o-fo)<40)o=fo+(o>=fo?1:-1)*44}
  const mid=along(look),hw=Math.max(5,-sd(mid.x,mid.z)-15);o=clamp(o,-hw,hw);const p=along(look,o);if(sd(p.x,p.z)>-14)Object.assign(p,along(look,o*.4));let a=Math.atan2(-(p.x-b.x),-(p.z-b.z))-b.h;a=Math.atan2(Math.sin(a),Math.cos(a));let gap=b.s-Math.max(...boats.filter(h=>h.active&&(h.human||h.player)).map(h=>h.s));const rub=b.human?1:clamp(1-gap/2600,.9,1.09);const k=b.skill;b.skill=k*rub;const th=Math.abs(a)>.9?.45:1;
  if(b.boost<.95)b.boost+=dt*.035;const go=!b.human&&b.boost>.75;b.bst=go||(b.bst&&b.boost>.1);b.step(dt,th,clamp(a*2.6,-1,1),b.bst&&Math.abs(a)<.25&&!b.human,t);b.skill=k}

/* ---------- one step of the race ---------- */
/* ---------- points ----------
   Races are won on points: every gate counts, a run of five clean gates earns extra, and finishing early earns more. */
const PTS={air:5,airS:1,gate:10,mid:15,run:5,bonus:25,place:[150,120,95,70,50,30]},scored=()=>pick.m===0||pick.m===3;
/* call once a frame for each boat steered here: 0 no gate yet, -1 missed, 1 through, 2 through the middle */
function passGate(b){const g=gates[b.gate];if(!g||b.s<g.s||b.done||b.auto)return 0;const d=Math.abs(b.lat-g.o);b.gate++;b.won=0;if(d>=g.w){b.streak=0;return-1}const mid=d<9;b.streak++;b.got++;b.won=mid?PTS.mid:PTS.gate;if(b.streak%PTS.run===0)b.won+=PTS.bonus;b.pts+=b.won;return mid?2:1}
/* in a storm, a long jump scores */
function bigAir(b){if(!STORM||!scored()||b.done||b.auto||b.airT<PTS.airS)return 0;b.pts+=PTS.air;return PTS.air}
/* the final table. A computer boat still on the water when the players are done is given its likely time and gates */
function tally(early){const L=boats.filter(b=>b.active).map(b=>{const left=!b.done&&!early&&!b.human&&!b.player?gates.length-b.gate:0,seen=Math.max(1,b.gate);return{n:b.n,t:b.done||raceT+Math.max(1,finishS-b.s)/(b.t.top*SPD*.93),ok:b.done||!early?1:0,pts:b.pts+Math.round(b.pts/seen*left/5)*5,got:b.got+Math.round(b.got/seen*left)}});
  L.sort((a,b)=>b.ok-a.ok||a.t-b.t).forEach((r,i)=>{r.at=i+1;if(r.ok&&scored())r.pts+=PTS.place[i]||0});if(scored())L.sort((a,b)=>b.pts-a.pts||a.at-b.at);return L.map(r=>[r.n,Math.round(r.t*1000)/1000,r.ok,r.pts,r.got,r.at])}
const table=(L,cls)=>'<ol>'+L.map((r,i)=>`<li class="${cls(r)}"><span>${i+1}</span><span>${whose(boats[r[0]])}</span><small>${r[2]?scored()?fmt(r[1]):'':'Not finished'}</small><span>${scored()?r[3]+' pts':r[2]?fmt(r[1]):''}</span></li>`).join('')+'</ol>';
/* the player's own line has the driver's name too */
const whose=b=>b.human&&!two()&&b.driver!=null?CHARS[b.driver].name+', you':name(b);
/* the heading of a results panel: what happened in gold, and one fact beside it */
const won=(a,b)=>`<p class="crumbs">${MODES[pick.m]}<i>/</i>${jb()?'Jones Bay':roam()?'Whole lake':COURSES[pick.c].name}</p><h2>${MODES[pick.m]} results</h2><p class="won"><span>${a}</span><small>${b||''}</small></p>`,miles=()=>REGIONS[pick.c].mi+' miles';
/* from a results panel all the way back to the title */
const homeAgain=()=>{menu();toTitle()};
function rank(){return 1+boats.filter(b=>b.active&&b!==you&&(b.done?(!you.done||b.done<you.done):!you.done&&b.s>you.s)).length}
function sim(dt){const far=NET.on&&(state==='race'||state==='count');if(!far)T+=dt;else if(netTime(dt)){U.uT.value=T;boats.forEach(b=>b.active&&b.step(dt,0,0,false,T));return}U.uT.value=T;updateMarks(humans,T);
  if(state==='count'){const c=count;if(!far)count-=dt;if(Math.ceil(c)!==Math.ceil(count)||c===3.6){}const n=Math.ceil(count);if(n!==sim.n){sim.n=n;if(n<=3&&n>0){each(()=>big(n));beep(330,.16)}if(n<=0){each(()=>big('Go'));beep(660,.45);state='race';raceT=far?-count:0}}
    boats.forEach(b=>b.active&&b.step(dt,0,0,false,T));return}
  if(state==='race'){if(!far)raceT+=dt;clock=raceT}
  if(OPEN)return openSail(dt);if(state==='menu'&&SAIL)return menuSail(dt);
  for(const b of boats){if(!b.active)continue;if(J&&jailDrive(b,dt))continue;if(b.remote){netDrive(b,dt);continue}if(b.cop){chase(b,dt,T);continue}if(M&&M.end&&b.human){b.th=0;b.step(dt,0,0,false,T);continue}if(b.human&&!b.auto){if(lever()&&state!=='menu'){const k=K[b.hi],d=(k.u?1:0)-(k.d?1:0);if(d){const o=b.lev;b.lev=clamp(o+d*1.5*dt,-.6,1);if(o*b.lev<0||(o&&!b.lev))b.lev=0,b.det=T+.25;else if(b.det>T)b.lev=0}}
      const[th,st,bo]=state==='race'?controls(b.hi):[0,0,false];b.th=th;aim(b);if(b.air&&b.fly)b.airT+=dt;else{if(b.airT>.75){b.boost=clamp(b.boost+b.airT*.14);const p=bigAir(b);withYou(b,()=>note(b.airT.toFixed(1)+' seconds in the air'+(p?', +'+p:'')))}b.airT=0}b.step(dt,th,st,bo,T);b.boost=clamp(b.boost+(b.drift>6?dt*.07:0)+(b.on?0:dt*.04));
      b.stuck=state==='race'&&th>.2&&Math.abs(b.v)<3&&!(b.fish>0||b.spin>0)?b.stuck+dt:0;b.touch=Math.max(0,(b.touch||0)-dt);if(!(Math.abs(b.s-b.from)<45)||b.touch<=0){b.from=b.s;b.pin=0}else if(th>0&&!roam())b.pin+=dt;
      if(b.stuck>3||b.pin>6){b.stuck=b.pin=0;withYou(b,offShore()?pushOff:rescue)}}else if(b.done&&(b.s>finishS+190||b.s>(PN-6)*STEP))b.step(dt,0,.25,false,T);else drive(b,dt,T);
    if(!b.human){if(b.air&&b.fly)b.airT+=dt;else{bigAir(b);b.airT=0}passGate(b);if(!b.done&&!roam()&&b.s>=finishS)b.done=raceT}}
  for(let i=0;i<boats.length;i++)for(let j=i+1;j<boats.length;j++){const a=boats[i],b=boats[j];if(!a.active||!b.active)continue;const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;if(l<4.6&&Math.abs(a.y-b.y)<2.3){const ux=dx/l,uz=dz/l,p=4.6-l,wa=a.t.mass||1,wb=b.t.mass||1,ka=2*wb/(wa+wb),kb=2-ka,q=(b.vx-a.vx)*ux+(b.vz-a.vz)*uz;a.x-=ux*p*ka/2;a.z-=uz*p*ka/2;b.x+=ux*p*kb/2;b.z+=uz*p*kb/2;if(q<0){a.vx+=ux*q*.8*ka;a.vz+=uz*q*.8*ka;b.vx-=ux*q*.8*kb;b.vz-=uz*q*.8*kb;if((a.human||b.human)&&q<-4)thud(-q*.6)}}}
  if(state!=='race')return;if(mission())missionStep(dt);if(J)jailStep(dt);if(goofy())simItems(dt);
  each(()=>playerSim(dt))}
function playerSim(dt){if(J&&you.jail>=0)return;
  if(!you.air)for(const b of boats){if(b===you||!b.active)continue;for(let i=4;i<b.wake.p.length;i+=5){const q=b.wake.p[i];if(q.a<.6&&Math.hypot(q.x-you.x,q.z-you.z)<3&&you.v>24&&!(you.hop>T)){you.vy+=3.2;you.hop=T+.5;break}}const d=b.s-you.s;if(d>5&&d<34&&Math.abs(b.lat-you.lat)<4&&you.v>30)you.boost=clamp(you.boost+dt*.12)}
  if(you.slam){thud(you.slam*1.3);for(let i=0;i<26;i++)puff(you.x+rnd(2),you.y,you.z+rnd(2),you.vx*.6+rnd(9),3+Math.random()*5,you.vz*.6+rnd(9),1.1);you.slam=0}
  if(you.bump){thud(you.bump);you.shake=Math.min(1,you.bump/24);you.bump=0;you.streak=0}
  for(const l of logs){if(l.hit>0)continue;const dx=you.x-l.x,dz=you.z-l.z;if(dx*dx+dz*dz>90||you.air)continue;const u=dx*Math.cos(l.a)-dz*Math.sin(l.a),w=dx*Math.sin(l.a)+dz*Math.cos(l.a);if(Math.abs(u)<l.L+1.2&&Math.abs(w)<2.3){l.hit=1;{const k=you.t.mass?.82:.55;you.vx*=k;you.vz*=k}you.vy+=you.t.mass?2:5;you.h+=rnd(.16);you.shake=.7;thud(20);note('Hit a log');l.vx=you.vx*.7;l.vz=you.vz*.7;for(let i=0;i<30;i++)puff(l.x,0,l.z,rnd(9),4+Math.random()*6,rnd(9),1.1)}}
  const was_=you.streak,k=passGate(you);if(k>0){you.boost=clamp(you.boost+(k>1?.24:.15)+Math.min(you.streak,6)*.01);const run5=you.streak%PTS.run===0;beep(run5?1040:k>1?880:660,run5?.16:.09);note((run5?you.streak+' in a row':k>1?'Dead center':'Gate '+you.gate+' of '+gates.length)+(scored()?', +'+you.won:''))}else if(k<0){beep(180,.18);note(was_>1?'Missed gate, streak lost':'Missed gate')}
  if(LK)lakeNames();else REG.places.forEach((q,i)=>{if(you.seenAt!==i&&Math.abs(you.idx-Math.min(q[0],PN-34))<4){you.seenAt=i;if(!M&&!J&&(!two()||clock>6))toast(q[1],q[2])}});
  if(!roam()&&!you.done&&you.s>=finishS)finish()}
let run=0,newBest=0;
/* the best score on each course, kept like the best time */
function newPoints(mine){if(!scored()||!mine.length)return'';const k='P'+bestKey(pick.c),m=Math.max(...mine.map(r=>r[3])),o=best[k]||0;if(m>o){best[k]=m;save();return o?'New best score on this course: '+m+'.':''}return'Best score on this course: '+o+'.'}
function finish(){const mine=run;you.done=clock;you.auto=true;beep(523,.2);setTimeout(()=>beep(659,.2),160);setTimeout(()=>beep(784,.6),320);const pos=rank(),key=bestKey(pick.c),old=best[key];if(!old||clock<old){best[key]=newBest=clock;save()}
  const place=rivals()||two()||NET.on&&NET.grid.length>1;big(!place?'Finish':ord(pos));if(scored())note(ord(pos)+' to finish, +'+(PTS.place[pos-1]||0));if(NET.on){shout({t:'s',n:NET.n,S:[packed(you)]});if(NET.grid.length>1)setTimeout(()=>{if(state==='race')each(()=>note('Waiting for the others to finish'))},2200);return}if(humans.some(h=>!h.done))return;
  setTimeout(()=>{if(state!=='race'||run!==mine)return;state='over';const L=tally(),w=L.findIndex(r=>boats[r[0]].human),W=boats[L[w][0]],top=newPoints(L.filter(r=>boats[r[0]].human));
    let h=won(two()?name(W)+(w===0?' wins':' finishes ahead'):!place?fmt(W.done):w===0?'You win':ord(w+1)+' place',miles());
    if(place)h+=table(L,r=>boats[r[0]].human?'me':'');
    const hits=b=>b.hits+(b.hits===1?' hit':' hits')+' and took '+b.taken;
    const say=[!two()&&scored()?L[w][4]+' of '+gates.length+' gates.':'',/^New/.test(top)?top:'',newBest?(two()?'New best time on this course: '+fmt(newBest)+'.':'Your best time on this course.'):!scored()?'The best on this course is '+fmt(best[key])+'.':'',goofy()?humans.map(b=>name(b)+' landed '+hits(b)+'.').join(' '):''].filter(Boolean).join(' ');if(say)h+='<p>'+say+'</p>';card(h,[['Race again',start,1],['Change setup',menu],['Main menu',homeAgain]])},2600)}
const ord=n=>n+(['th','st','nd','rd'][n]||'th');

/* ---------- screens ---------- */
const HUDS=[];{const a=document.querySelector('.ph'),A=[a];for(let i=1;i<4;i++){const b=a.cloneNode(true);b.hidden=true;A[i-1].after(b);A.push(b)}A.forEach((root,i)=>{root.classList.add('p'+(i+1));const q=c=>root.querySelector('.'+c),e={root};for(const c of['pos','clock','mini','speed','boost','toast','big','note','item','lev','lockt'])e[c]=q(c);
  {const L=e.lev,set=v=>{const r=L.getBoundingClientRect(),y=clamp((r.bottom-22-v.clientY)/(r.height-44)),b=humans[i];if(!b)return;let t=y*1.6-.6;if(Math.abs(t)<.09)t=0;if(t>.93)t=1;b.lev=t};L.addEventListener('pointerdown',v=>{if(!lever())return;v.preventDefault();L.setPointerCapture(v.pointerId);L.on=1;set(v)});L.addEventListener('pointermove',v=>{if(L.on)set(v)});for(const n of['pointerup','pointercancel','lostpointercapture'])L.addEventListener(n,()=>L.on=0)}if(devicePixelRatio>1.4)e.mini.width=e.mini.height=540;e.g=e.mini.getContext('2d');e.item.addEventListener('pointerdown',v=>{v.preventDefault();fire(i)});HUDS.push(e)})}
const show=(e,ms,off)=>{clearTimeout(e.tm);e.tm=setTimeout(off,ms)};
const big=s=>{const e=you.el.big;e.textContent=s;show(e,s==='Go'?700:typeof s==='number'?950:2600,()=>e.textContent='')};
const toast=(a,b)=>{const e=you.el.toast;e.textContent=b;const t=document.createElement('b');t.textContent=a;e.prepend(t);e.style.opacity=1;show(e,two()?4500:6500,()=>e.style.opacity=0)};
const note=s=>{const e=you.el.note;e.textContent=s;e.style.opacity=1;show(e,goofy()?1700:1000,()=>e.style.opacity=0)};
/* the panel for results, the pause and teaching a controller, over the lake as it is */
function card(h,btn){const o=$('over'),b0=btn.find(b=>/^(Change setup|Back to)/.test(b[0]))||btn[0];$('card').innerHTML=(h.startsWith('<h2>')?`<p class="crumbs">Home<i>/</i>${MODES[pick.m]}</p>`:'')+h+`<div id="acts"${btn.length>2?' class="many"':''}></div>`;const d=$('acts');for(const[n,f,p]of btn){const b=document.createElement('button');if(p){b.className='p';b.textContent=n}else{b.className='go';b.innerHTML=icon(/^(Main|Back|Leave)/.test(n)?'back':/^(End|Skip)/.test(n)?'pause':'race')+`<span>${n}</span><svg class="ic to" aria-hidden="true"><use href="#i-open"/></svg>`}b.onclick=f;d.append(b)}
  $('oback').hidden=!!teach||!btn.length;$('oback').onclick=/^<h2>(Paused|Race menu|Round menu)/.test(h)?btn[0][1]:b0&&b0[1];$('ochip').innerHTML=chip();
  o.hidden=false;$('card').scrollTop=0;for(const k in PADM)delete PADM[k];if(d.firstChild)d.firstChild.focus({preventScroll:true})}
/* who is driving what, at the bottom of every screen */
const chip=()=>icon('boat')+(np()>1?`<span>${np()} players</span>`:`<span>${CHARS[pick.ds[sel]].name}<i>/</i>${BOATS[boatOf(sel)].name}</span>`);
let was='race';function pause(){if(state!=='race'&&state!=='count')return;if(NET.on){netPause();return}was=state;state='pause';card('<h2>Paused</h2>'+(two()?humans.map((_,i)=>'<p><b>Player '+(i+1)+'.</b> '+how(i)+'.</p>').join('')+'<p>C changes every camera and M is for sound.</p>':touch?'<p>Slide the lever for speed.</p>':'<p>Arrows or WASD to drive, Space to boost, C for camera, R to '+(offShore()?'get off the shore':'return to the channel')+', M for sound.'+(goofy()?' F or Enter to throw at the marked boat, Q to mark a different one.':'')+'</p>'),[['Resume',resume,1],['Restart',start],['Change setup',menu],['Main menu',homeAgain]])}
function resume(){$('over').hidden=true;state=was}
function menu(){state='menu';camMode=0;/* every outing starts with the usual view */hideTags();$('over').hidden=true;$('hud').hidden=true;$('menu').hidden=false;if(NET.guest())settle();else{reset();ui()}}
function start(){clearCourse();run=NET.on?NET.seed:run+1;save();state='';$('over').hidden=true;$('menu').hidden=true;$('hud').hidden=false;$('go').blur();audio();reset();sim.n=9;if(mission())setMission();else if(roam()&&!NET.on&&!jb()){state='race';each(()=>toast('Cruise','No gates and no clock. Explore the coves and shoreline. '+(touch?'Tap the map':'Click the map or press N')+' for a chart.'))}else{if(jb())setJail();state='count';count=3.6;each(()=>{if(jb())toast(you.side?'You are a runner':'You are police',you.side?'Stay free for three minutes. Turn away from the police spray. Drive through a '+seeC('okName')+' ring to free your team.':'Point your bow at a runner to spray them, then stay close for one second.');else if(two()){const c=uses(you.hi);toast(name(you),padNo(you.hi)>=0&&MAPS[pads()[padNo(you.hi)].id]?'Use the buttons you chose.':c[0]+' to drive, '+c[1]+' to boost'+(goofy()?', '+c[2]+' to throw.':'.'))}else if(goofy())toast('Goofy race',touch?'Slide the lever up to go. Hit crates for items, then tap a boat to throw at it.':'Hit crates for items. F throws at the marked boat. Q marks a different one.');else if(lever())toast('Throttle lever',touch?'Slide the lever up to go. It stays where you leave it.':'The up and down arrows move the lever. It stays where you leave it.')})}}
const humans4=n=>[0,1,2,3].slice(0,n);
const RACES=[0,1,3],TITLES={race:'Race',cruise:'Cruise',mission:'Missions',jail:'Jailbreak',course:'Course',spot:'Start',crew:'Play together',boats:'Boathouse',cond:'Conditions',set:'Settings'};
/* the kind of game being set up, and the screen on show. tab is what was opened: that game, its conditions, the players, the Boathouse or the settings */
const gameKind=()=>pick.m===2?'cruise':pick.m===5?'jail':mission()?'mission':'race',view=()=>tab==="race"?gameKind():tab;
const weatherNow=()=>live()?['Live','Calm','Stormy'][pick.lw]:pick.w?'Stormy':'Calm',timeNow=()=>live()?pick.lh<0?liveClock():clock12(pick.lh):pick.w?'':SKY[pick.s].name.toLowerCase(),conditions=()=>ownWx()?'Storm coming':[weatherNow(),timeNow()].filter(Boolean).join(', ');
/* which boat a player will really have: missions and police have their own rules */
const boatOf=i=>mission()?missionBoat():jb()?jailType(pick.ks[i],pick.bs[i]):pick.bs[i],fixedHull=t=>/skiff|police/.test(BOATS[t].id);
let warm=0,houseOld=true,bay=0;
/* a place on the whole lake: the listed one the boat is at, or the nearest */
const spotHere=()=>!NET.guest()&&Array.isArray(pick.lx)&&pick.lx.length===3?pick.lx:LK.spot,spotAt_=()=>{const s=spotHere(),on=LK.spots.findIndex(q=>q[2]&&Math.hypot(q[5]-s[0],q[6]-s[1])<250);return on<0?nearSpot(LK,s[0],s[1])[0]:on};
/* what someone else already has is left out, so two people never share a driver or a color */
const spare=(k,n)=>{const o=NET.on?NET.R.filter((_,j)=>j!==NET.me).map(r=>r[k]):pick[k+'s'].filter((_,j)=>j!==sel&&j<np());return[...Array(n).keys()].filter(i=>!o.includes(i))},all=n=>[...Array(n).keys()];
const CLOCKS=[-1,6,9,12,15,18,21,0];
const HOSTS=/courses|modes|times|speeds|weather|sizes|hours/;
const TO='<svg class="ic to" aria-hidden="true"><use href="#i-open"/></svg>';
const putLink=(id,ic,t,v)=>{$(id).innerHTML=`${icon(ic)}<span>${t}</span><em>${v}</em><svg class="ic to" aria-hidden="true"><use href="#i-open"/></svg>`};
/* choices are written again after each change, so find the one that was in use and go back to it */
const spotNow=()=>{const e=document.activeElement,p=e&&e.closest&&e.closest('[id]');return p&&$('menu').contains(p)?p===e?'#'+p.id:e.dataset.i?`#${p.id} [data-i="${e.dataset.i}"]`:'':''},spotBack=q=>{if(!q||document.activeElement!==document.body)return;const e=document.querySelector(q);if(e)e.focus({preventScroll:true})};
function ui(){const spot_=spotNow();if(pick.m===4&&!mission()){pick.m=pick.rf;fixC()}const n=np(),many=n>1;sel=Math.min(sel,n-1);roomUI();const V=view(),G=gameKind(),e=$('menu'),guest=NET.guest(),P=tab==='race'?'':trail.length?TITLES[trail[trail.length-1]==='race'?G:trail[trail.length-1]]:'Home';e.dataset.view=V;
  const seg=(id,L,on,skip)=>{$(id).innerHTML=L.map((t,i)=>`<button data-i="${i}" aria-pressed="${on===i}"${skip&&skip(i)?' hidden':''}${guest&&HOSTS.test(id)?' disabled':''}>${t}</button>`).join('')};
  $('mtitle').textContent=V==='race'?'Race setup':V==='course'?'Choose a course':V==='spot'?'Choose a start':TITLES[V];$('crumbs').innerHTML=(P||'Home')+'<i>/</i>'+(V==='boats'?'Player '+(sel+1):TITLES[V]);$('chip').innerHTML=chip();$('home').hidden=(NET.on||NET.busy)&&tab==='crew'&&!trail.length;$('ghost').hidden=!guest;
  /* the game */
  seg('modes',MODES,pick.m,i=>!RACES.includes(i));seg('games',MODES,pick.m,i=>i===4);
  if(G==='race'){const c=pick.pc;$('tab-course').innerHTML=`${icon('map')}<span>${COURSES[c].name}</span><em>${REGIONS[c].mi} mi</em>`+TO}
  $('courses').innerHTML=COURSES.map((c,i)=>i===LAKEI?'':`<button data-i="${i}" aria-pressed="${pick.c===i}"${guest?' disabled':''}><span>${c.name}</span><small>${REGIONS[i].mi} mi</small></button>`).join('');
  $('spots').innerHTML=live()&&LK?LK.spots.map((q,i)=>q[2]?`<button data-i="${i}" aria-pressed="${spotAt_()===i}"${guest?' disabled':''}>${q[0]}</button>`:'').join(''):'';
  if(live())putLink('tab-spot','pin','Start',LK?LK.spots[spotAt_()][0]:'Loading');sketch(G);
  $('mlist').innerHTML=MISSIONS.map((q,i)=>`<button data-i="${i}" aria-pressed="${pick.mi===i}">${i+1}. ${q.name}</button>`).join('');$('mtext').textContent=theMission().note+' '+theMission().goal;
  $('zrow').hidden=$('krow').hidden=!jb();seg('sizes',['3','4','5'],pick.z-3);seg('sides_',['Police','Runners'],pick.ks[sel]);$('khead').textContent=many?'Side for player '+(sel+1):'Your side';$('jtext').textContent=pick.ks[sel]?'Stay free until time runs out. Drive through a '+seeC('okName')+' ring to free your team.':'Stay close for one second to catch a runner. Jail all runners at once to win.';
  /* conditions */
  seg('weather',live()?['Live','Calm','Stormy']:['Calm','Stormy'],live()?pick.lw:pick.w);$('f-hours').hidden=!live();seg('hours',CLOCKS.map(h=>h<0?'Now':clock12(h).replace(':00','')),Math.max(0,CLOCKS.indexOf(pick.lh)));$('f-times').hidden=live()||!!pick.w||ownWx();$('weather').parentNode.style.display=ownWx()?'none':'';seg('times',SKY.map(s=>s.name),pick.s);seg('speeds',SPEEDS.map(s=>s[0]),pick.v);liveUi();putLink('tab-cond','sun','Conditions',conditions());
  /* players */
  seg('players',['1','2','3','4'],pick.p);$('prow').hidden=touch||!!NET.mode||NET.on;$('cards').hidden=!many;putLink('tab-race',G==='race'?'map':G==='cruise'?'pin':'clock',G==='race'?'Course':G==='cruise'?'Start':'Round',G==='race'?COURSES[pick.pc].name:G==='cruise'?LK?LK.spots[spotAt_()][0]:'':pick.z+' boats a side');
  $('cards').innerHTML=many?humans4(n).map(i=>`<button data-i="${i}" aria-pressed="${sel===i}" aria-label="Player ${i+1}, ${CHARS[pick.ds[i]].name}" style="--pc:${PAINT[pick.cs[i]][0]};--pf:${onHue(pick.cs[i])}"><em>${i+1}</em><img alt="" src="${FACES[pick.ds[i]]}"><span>${CHARS[pick.ds[i]].name}<small>${padNo(i)>=0?'Controller '+(padNo(i)+1):KEYS[i][0]}</small></span></button>`).join(''):'';
  /* Boathouse */
  const bt=boatOf(sel),b=BOATS[bt],cop=jb()&&!pick.ks[sel],D=CHARS[pick.ds[sel]],fixed=cop||mission()&&!ownBoat();
  $('parts').innerHTML=[['driver','Driver',D.name],['boat','Boat',b.name],['color','Color',HUES[pick.cs[sel]]]].map(([k,t,v],i)=>`<button class="link${bay===i?' cur':''}" data-i="${i}" aria-pressed="${bay===i}" aria-label="${t}: ${v}">${icon(k)}<span>${t}</span><em>${v}</em>${TO}</button>`).join('');
  const who=(k,i)=>(NET.on?NET.R.map(r=>r[k]):pick[k+'s'].slice(0,n)).findIndex((v,j)=>v===i&&j!==(NET.on?NET.me:sel)),one=(i,on,pic,t,k)=>{const o=k?who(k,i):-1;return`<button data-i="${i}" aria-pressed="${on}"${o>=0?` disabled title="Player ${o+1} has this"`:''}><i>${pic}${o>=0?`<em>${o+1}</em>`:''}</i>${t}</button>`};
  const hd=(t,n)=>`<div class="hd"><b>${t}</b><em>${n}</em></div>`;
  $('picks').className=bay===0?'p1':bay===1?'p0':'p2';$('picks').innerHTML=bay===1?fixed?'':BOATS.map((q,i)=>jb()&&i===4?'':one(i,bt===i,`<img alt="" src="menu/boat${i}-${pick.cs[sel]}.jpg">`,q.name)).join(''):bay===0?CHARS.map((c,i)=>one(i,pick.ds[sel]===i,`<img alt="" src="${FACES[i]}">`,c.name,'d')).join(''):PAINT.map((p,i)=>one(i,pick.cs[sel]===i,`<u style="background:linear-gradient(${p[0]} 66%,${p[1]} 66% 82%,${p[0]} 82%)"></u>`,HUES[i],'c')).join('');
  $('info').innerHTML=bay===1?hd(b.name,jb()||mission()&&!ownBoat()?'':(bt+1)+' / '+BOATS.length)+`<p class="fine">${cop?'Police all drive this boat. Choose Runners to use your own.':mission()&&!ownBoat()?'This mission is played in this boat.':b.note+'.'}</p>`+[['Speed',0],['Turning',1]].map(([t,k])=>`<div class="bar"><span>${t}</span><i><i style="width:${b.bars[k]*100}%"></i></i></div>`).join(''):bay===0?hd(D.name,(pick.ds[sel]+1)+' / '+CHARS.length)+`<p class="fine">Driving the ${b.name.toLowerCase()}.</p>`:hd(HUES[pick.cs[sel]],(pick.cs[sel]+1)+' / '+PAINT.length)+`<p class="fine">${fixedHull(bt)?'The '+b.name.toLowerCase()+' keeps its own paint. This is the color of its number.':'The color of your boat, and of your marker on the map.'}</p>`;
  putLink('tab-boats','boat',many?'Drivers and boats':'Driver and boat',many?n+' players':mission()&&!ownBoat()?D.name:D.name+', '+b.name.toLowerCase());
  /* settings */
  $('f-throttle').hidden=touch;seg('throttle',THROTTLE,pick.t);seg('sounds',['On','Off'],+muted);seg('music',MUSIC,pick.mu);seg('vision',['Standard','Red-green','Blue-yellow'],SEE.cv);seg('lines',['Off','On'],SEE.ol);seg('rumble',['On','Off'],SEE.rm?0:1);$('f-rumble').hidden=touch;$('seep').textContent=(SEE.cv?'Boat paint, buoys and markers now use colors that stay apart with '+(SEE.cv===1?'red-green':'blue-yellow')+' color blindness. ':'Color vision changes boat paint, buoys and markers. ')+'The land and the water keep their real colors. Outlines put a light edge around boats, floating things and animals.';$('pads').hidden=touch;
  $('help').textContent=(touch?'Slide the lever to set your speed. In a goofy race, tap a boat to throw at it.':many?humans4(n).map(i=>`Player ${i+1}: ${how(i)}.`).join(' '):'Arrows or WASD to drive, Space to boost. In a goofy race, F throws and Q marks another boat.')+' A gate scores 10, or 15 through the middle, and five in a row add 25. First place adds 150, last adds 30.';
  $('tab-crew').hidden=V!==G;$('tab-crew').innerHTML=icon(NET.on||many?'together':'driver')+`<span>${NET.on?'Room '+NET.code+': '+NET.R.length:many?n+' players':'Solo'}</span>`;
  if(!busy||panel())goText();else{$('go').disabled=true;$('go').was='';$('go').innerHTML='<span>Loading</span>'}
  $('map').setAttribute('aria-label','Map of Lake Roosevelt. Tap the water to choose where to start');$('map').innerHTML=live()?lakeDots():'';paint_(V);showTitle();spotBack(spot_)}
/* the red button starts the game, or closes a small panel */
const panel=()=>tab==='course'||tab==='spot'||tab==='boats'||tab==='cond'||tab==='set';
function goText(){const g=$('go');if(NET.guest()&&!panel())return readyBtn(g,COURSES[pick.c].name);g.classList.remove('rdy');g.removeAttribute('aria-pressed');g.was='';const w=panel()?'':blocked();$('go').disabled=!!w;$('go').innerHTML='<span>'+(w||(panel()?'Done':['Start race','Start time trial','Start cruise','Start goofy race','Start mission',`Start ${pick.z} vs ${pick.z}`][pick.m]))+'</span>'+icon('go')}
/* one way to make any choice, from an arrow, a button or a key */
const CH={},choose=(id,f)=>{CH[id]=f};
function apply_(id,i){if(NET.guest()&&HOSTS.test(id))return;CH[id](i);changed();save();ui();if(id==='courses'&&!offShore())loadSoon();else if(!busy)reset()}
for(const id of['modes','mlist','games','sizes','sides_','players','cards','courses','spots','weather','times','hours','speeds','throttle','sounds','music','vision','lines','rumble','parts','picks'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.i;if(id==='parts'){setBay(i);/* chosen with a key or a controller: go to its pictures */if(!e.detail){const p=$('picks').querySelector('[aria-pressed=true]');if(p){p.focus();return}}}else apply_(id==='spots'?'courses':id==='games'?'modes':id==='picks'?['drivers','boats','colors'][bay]:id,i);const c=$(id).querySelector(`[data-i="${i}"]`);if(c)c.focus()});
const setBay=i=>{bay=i;ui()};
choose('mlist',i=>{const c=pick.c;pick.mi=i;fixC();if(pick.c!==c)loadSoon()});choose('sizes',i=>pick.z=i+3);choose('sides_',i=>pick.ks[sel]=i);choose('courses',i=>{if(offShore())return;if(live())return lakePick(i);if(pick.c!==i)pick.s=COURSES[i].sky;pick.c=pick.pc=i});choose('modes',i=>{const c=pick.c;pick.m=i;fixC();if(pick.c!==c)loadSoon()});choose('times',i=>pick.s=i);choose('weather',i=>{if(live())pick.lw=i;else pick.w=i});
choose('hours',i=>{pick.lh=CLOCKS[i];hourFrom=window.NOW||Date.now();if(live())liveSky()});
choose('speeds',i=>pick.v=i);choose('throttle',i=>pick.t=i);choose('sounds',i=>{if(!!i!==muted)toggleSound()});choose('music',i=>{pick.mu=i;songLevel()});choose('vision',i=>{SEE.cv=i;seeSave();seeApply()});choose('lines',i=>{SEE.ol=i;seeSave();seeApply()});choose('rumble',i=>{SEE.rm=i?0:1;seeSave();if(SEE.rm&&humans[0])seeRumble(humans[0],.6,200)});choose('players',i=>{if(i>pick.p&&i)sel=i;pick.p=i});choose('cards',i=>sel=i);choose('boats',i=>pick.bs[sel]=i);
choose('drivers',i=>{if(spare('d',CHARS.length).includes(i)){pick.ds[sel]=i;if(!sel)mine_(i)}});choose('colors',i=>{if(spare('c',PAINT.length).includes(i))pick.cs[sel]=i});
for(const t of['race','course','spot','crew','boats','cond'])$('tab-'+t).onclick=()=>goTo(t);
/* wait a moment before loading, in case someone is stepping through the courses */
let soon=0;function loadSoon(){want++;busy=true;failed=false;if(!panel()){$('go').disabled=true;$('go').was='';$('go').innerHTML='<span>Loading</span>'}clearTimeout(soon);soon=setTimeout(go2,320)}
/* load the chosen region, then show it behind the menu */
/* with different devices chosen, nobody can start alone by mistake */
/* rooms too big for a race, or a side too big for Jailbreak */
const jamJ=()=>jb()?[0,1].some(k=>NET.R.filter(r=>r.k===k).length>5)?'Five is the most on one side':'':NET.R.length>6?'Races hold six. Choose Jailbreak':'';
const blocked=()=>NET.on&&jamJ()?jamJ()+`<small>Room ${NET.code}</small>`:NET.on&&NET.R.length<2?`Waiting for others to join<small>Room ${NET.code}</small>`:NET.on&&lag().length?waitText():!NET.on&&(NET.mode===1||NET.busy)&&NET.ok?(NET.busy?'Connecting':'Start or join a room first'):'';
let busy=false,want=0,failed=false;async function go2(){clearTimeout(soon);const n=++want,mine=()=>n===want,go=$('go');busy=true;failed=false;if(!panel()){go.disabled=true;go.was='';go.innerHTML='<span>Loading</span>'}await new Promise(r=>setTimeout(r,20));if(!mine())return; // a newer choice replaces this one
  try{if(!await loadRegion(pick.c,mine))return;reset(true)}catch(e){console.error(e);if(!mine())return;failed=true}busy=false;ui();if(failed&&!panel()){go.was='';go.innerHTML='<span>Could not load. Try again</span>'}if(state==='menu'&&!OPEN&&!$('menu').hidden&&!$('menu').contains(document.activeElement))go.focus({preventScroll:true})}
$('go').onclick=()=>panel()?goBack():failed?go2():NET.guest()?flip():NET.on?begin():blocked()?0:start();$('bpause').onclick=()=>state==='pause'?resume():pause();$('bcam').onclick=e=>{camMode=(camMode+1)%3;e.target.blur()};$('bsnd').onclick=e=>{toggleSound();e.target.blur()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!NET.on)pause();if(AC)AC.suspend()}else if(AC&&!muted)AC.resume()});addEventListener('pointerdown',()=>{if(AC&&AC.state!=='running'&&!muted)AC.resume()});
/* phones and tablets: two quick taps, or two thumbs, must steer the boat and never zoom the page */
for(const e of['touchstart','touchend'])$('hud').addEventListener(e,v=>{if(v.cancelable&&v.target.closest('#touch,.lev'))v.preventDefault()},{passive:false});canvas.addEventListener('touchstart',v=>{if(v.cancelable)v.preventDefault()},{passive:false});
for(const e of['gesturestart','gesturechange','dblclick'])document.addEventListener(e,v=>v.preventDefault(),{passive:false});document.addEventListener('touchmove',v=>{if(v.touches.length>1&&v.cancelable)v.preventDefault()},{passive:false});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(visualViewport.scale>1.03){const m=document.querySelector('meta[name=viewport]'),c=m.content;m.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,viewport-fit=cover';setTimeout(()=>{m.content=c;scrollTo(0,0)},120)}});

/* ---------- sound ---------- */
let AC,E={},muted=false;
function audio(){if(AC||!window.AudioContext)return;try{AC=new AudioContext();const m=E.m=AC.createGain();m.gain.value=muted?0:.5;m.connect(AC.destination);const b=E.nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}
  E.en=[0,1,2,3].map(()=>{const e={},f=e.f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const g=e.g=AC.createGain();g.gain.value=0;f.connect(g).connect(m);
    e.o=[['sawtooth',1,.32],['square',.5,.22],['sawtooth',1.505,.13]].map(([t,k,v])=>{const o=AC.createOscillator(),a=AC.createGain();o.type=t;a.gain.value=v;o.connect(a).connect(f);o.start();return[o,k]});
    const n=AC.createBufferSource();n.buffer=b;n.loop=true;const nf=e.nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=900;nf.Q.value=.5;const ng=e.ng=AC.createGain();ng.gain.value=0;n.connect(nf).connect(ng).connect(m);n.start();return e})}catch(e){AC=null}}
function sound(){songTick();if(!AC)return;const t=AC.currentTime,vol=[1,.7,.55,.45][humans.length-1];E.en.forEach((e,i)=>{const h=humans[i],on=!!h&&(state==='race'||state==='count');if(!h){e.g.gain.setTargetAtTime(0,t,.08);e.ng.gain.setTargetAtTime(0,t,.05);return}
  const v=Math.max(0,h.v)/h.t.top/SPD,th=on&&!h.auto?Math.max(.1,Math.abs(h.th)):.5,base={runabout:46,hydro:74,jet:58,skiff:52,police:55,trawler:33}[h.t.id],w=base*(1+v*1.75+th*.25+(h.on?.35:0)+(h.air?.4:0));for(const[o,k]of e.o)o.frequency.setTargetAtTime(w*k,t,.06);
  e.f.frequency.setTargetAtTime(320+v*1100+(h.on?900:0),t,.08);e.g.gain.setTargetAtTime(on?(.1+.13*th+.06*v)*vol:0,t,.08);e.ng.gain.setTargetAtTime(on&&!h.air?v*.42*vol:0,t,.05);e.nf.frequency.setTargetAtTime(600+v*1100,t,.1)})}
function beep(f,d){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(E.m);o.start();o.stop(t+d)}
function thud(p){if(!AC)return;const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;n.buffer=E.nb;f.type='lowpass';f.frequency.value=420;g.gain.setValueAtTime(clamp(p/16,.1,1.3),t);g.gain.exponentialRampToValueAtTime(.001,t+.45);n.connect(f).connect(g).connect(E.m);n.start(t,Math.random());n.stop(t+.5)}
/* storm sound: wind that rises and falls, and thunder after each flash */
function windSound(){if(!AC||!E.m)return;const pw=live()?clamp((NOWW.wind-3)/11):GALE!=null?clamp(GALE*1.1):STORM?1:0,on=pw>0&&(state==='race'||state==='count');if(!E.wg){if(!on)return;const n=AC.createBufferSource();n.buffer=E.nb;n.loop=true;const f=E.wf=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.1;const g=E.wg=AC.createGain();g.gain.value=0;n.connect(f).connect(g).connect(E.m);n.start()}const t=AC.currentTime,u=.5+.5*Math.sin(T*.7)*Math.sin(T*.23+1);E.wf.frequency.setTargetAtTime(330+u*420,t,.4);E.wg.gain.setTargetAtTime(on?(.16+u*.2)*pw:0,t,.4)}
function thunder(late,near){if(!AC||!E.m)return;const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+late;n.buffer=E.nb;n.loop=true;n.playbackRate.value=.5;f.type='lowpass';f.frequency.setValueAtTime(260*near+90,t);f.frequency.exponentialRampToValueAtTime(60,t+3.4);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(1.5*near,t+.09);g.gain.exponentialRampToValueAtTime(.5*near,t+.9);g.gain.exponentialRampToValueAtTime(.001,t+3.8);n.connect(f).connect(g).connect(E.m);n.start(t);n.stop(t+4)}
function toggleSound(){muted=!muted;if(E.m)E.m.gain.value=muted?0:.5;if(!muted&&AC&&AC.state!=='running')AC.resume();$('bsnd').textContent=muted?'Sound off':'Sound on'}

/* ---------- camera ---------- */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* where each player's picture goes, in page pixels from the top left */
function pane(i){const n=state==='menu'?1:humans.length,w=innerWidth,h=innerHeight;return n===1?{x:0,y:0,w,h}:n===2?{x:0,y:i*h/2,w,h:h/2}:{x:(i%2)*w/2,y:(i>>1)*h/2,w:w/2,h:h/2}}
function camera(dt){if(state==='menu'&&!OPEN)return menuCam(dt);const V=pane(state==='menu'?0:you.hi);cam.aspect=V.w/V.h;const b=you,sp=state!=='menu'&&humans.length===2,port=V.w<V.h;let px,py,pz,lx,ly,lz;if(OPEN)return openCam(dt);
  if(cam.view)cam.clearViewOffset();const v=Math.max(0,b.v),vd=v>8?Math.atan2(-b.vx,-b.vz):b.h;let df=Math.atan2(Math.sin(vd-b.h),Math.cos(vd-b.h))*.45+b.h-you.ch;df=Math.atan2(Math.sin(df),Math.cos(df));you.ch+=you.snap?df:df*Math.min(1,dt*4.2);const by=b.y+(b.lift||0)*.9;you.cy+=you.snap?by-you.cy:(by-you.cy)*Math.min(1,dt*4);
  const s=clamp(v/b.t.top/SPD),F=clamp((v-25)/70),E_=b.t.eye||[1.2,2.5],W_=b.t.view||[0,0],M=[[12.5+W_[0],4.7+W_[1]-F*1.1,13],[22+W_[0],9.5+W_[1],16],[-.2,E_[1],20]][camMode],fx=-Math.sin(you.ch),fz=-Math.cos(you.ch);const pull=b.on||b.surge>0?2.2:0;you.pull=you.snap?pull:lerp(you.pull||0,pull,Math.min(1,dt*3));const D=M[0]*(port?1.25:1)+(camMode<2?s*1.6+you.pull:0);
  if(camMode===2){px=b.x+b.fx*E_[0];pz=b.z+b.fz*E_[0];py=b.y+M[1];lx=px+b.fx*20;lz=pz+b.fz*20;ly=py-1.2+b.pitch*12}else{px=b.x-fx*D;pz=b.z-fz*D;py=you.cy+M[1];lx=b.x+fx*M[2];lz=b.z+fz*M[2];ly=you.cy+1.7}
  if(b.done&&camMode<2){b.cheer=true;b.ft=(b.ft||0)+dt;const k=sstep(0,2,b.ft),a=b.h+lerp(3.14,.5,k),d=lerp(D,8.2,k);px=b.x-Math.sin(a)*d;pz=b.z-Math.cos(a)*d;py=lerp(py,you.cy+3.1,k);lx=lerp(lx,b.x,k);lz=lerp(lz,b.z,k);ly=lerp(ly,you.cy+2.2,k)}else{b.cheer=false;b.ft=0} // after the finish, swing round to see the driver
  if(J)[px,py,pz,lx,ly,lz]=jailCam([px,py,pz,lx,ly,lz]);if(M)[px,py,pz,lx,ly,lz]=missionCam([px,py,pz,lx,ly,lz]);py=Math.max(py,wave(px,pz,T)+1.6,sd(px,pz)>-2?height(px,pz)+2.2:-9);you.shake=Math.max(0,you.shake-dt*2);const k=still?0:you.shake*you.shake*.3;cam.position.set(px+Math.sin(T*31)*k,py+Math.sin(T*37+1)*k,pz+Math.sin(T*29+2)*k); // a short, smooth jolt after a hit; no shake from speed alone
  cam.lookAt(lx,ly,lz);if(camMode<2)cam.rotateZ(b.st*-.03*s);
  const tf=((port?72:60)+s*8+F*17+(b.on?9:0)+(b.surge>0?14:0))*(sp?.74:1);you.fov+=you.snap?tf-you.fov:(tf-you.fov)*Math.min(1,dt*3);cam.fov=you.fov;/* the boat stays in the open part of the window beside a panel */if(!$('over').hidden&&humans.length===1){const q=$('card').getBoundingClientRect();if(port)cam.setViewOffset(V.w,V.h,0,V.h/2-q.top/2,V.w,V.h);else cam.setViewOffset(V.w,V.h,V.w/2-(q.right+V.w)/2,0,V.w,V.h)}cam.updateProjectionMatrix();you.snap=false}

/* ---------- heads-up display ---------- */
function hud(){const H=you.el,mini=H.g;const mph=Math.round(Math.max(0,you.v)*2.237);H.speed.innerHTML=mph+' <small>mph</small>';H.boost.firstElementChild.style.transform=`scaleX(${you.boost})`;{const q=clamp(((lever()?you.lev:you.th)+.6)/1.6);H.lev.firstElementChild.style.bottom=`calc(var(--p) + ${q}*(100% - 2*var(--p)))`;H.lev.classList.toggle('back',(lever()?you.lev:you.th)<-.02)}H.lockt.textContent=you.lock&&!you.auto?'Aiming at '+name(you.lock):'';const mi=mileAt(you.s).toFixed(1);
  H.pos.innerHTML=rivals()?`${rank()}<small>/${boats.filter(b=>b.active).length}</small>`:'';H.clock.innerHTML=(!roam()?fmt(you.done||clock):'')+(scored()?`<em class="pts">${you.pts} pts${you.streak>1&&!you.auto?`<i>${you.streak} in a row</i>`:''}</em>`:'')+`<small>${two()?`<b>${name(you)}</b>, `:`Mile ${mi} from the dam`}${roam()?two()?'mile '+mi:'':(two()?'':', ')+Math.max(0,(finishS-you.s)/MILE).toFixed(1)+(two()?' miles':'')+' to go'}</small>`;
  H.root.classList.toggle('cru',live()&&!two());H.root.classList.toggle('resc',!!(M&&M.rescue));if(live())liveHud(H,mi);if(M)missionHud(H);if(J)jailHud(H);if(!SHOREP){const shoreP=SHOREP=new Path2D();for(const s of LK?LK.near:REG.rings){for(let i=0;i<s.length;i+=2)shoreP[i?'lineTo':'moveTo'](s[i],s[i+1]);shoreP.closePath()}}
  const far_J=J&&you.jail>=0,k=far_J?292/(J.x1-J.x0+120):M&&M.rescue?M.mk:.11,Z=mini.canvas.width/300,mx=far_J?(J.x0+J.x1)/2:you.x,mz=far_J?J.cz:you.z;mini.setTransform(Z,0,0,Z,0,0);mini.fillStyle='#d6bc82';mini.fillRect(0,0,300,300);mini.setTransform(k*Z,0,0,k*Z,(150-mx*k)*Z,(150-mz*k)*Z);mini.fillStyle='#14606e';mini.fill(SHOREP,'evenodd');
  for(let i=you.gate;i<Math.min(gates.length,you.gate+4);i++)/* the two buoys of a gate differ in shape as well as color: a triangle for the cone-topped nun, a square for the flat-topped can */for(const[b,nun]of[[gates[i].L,REG.down],[gates[i].R,!REG.down]]){const x=b.position.x,z=b.position.z;mini.fillStyle=seeC(nun?'nunM':'canM');mini.strokeStyle='#fff';mini.lineWidth=8;mini.beginPath();if(nun){mini.moveTo(x,z-46);mini.lineTo(x+40,z+30);mini.lineTo(x-40,z+30);mini.closePath()}else mini.rect(x-31,z-31,62,62);mini.fill();mini.stroke()}
  for(const f of ferries){mini.fillStyle='#fff';mini.fillRect(f.x-32,f.z-32,64,64)}
  for(const b of boats)if(b.active&&b!==you&&!b.cop&&!J){mini.fillStyle=hue(b);mini.strokeStyle='#fff';mini.lineWidth=12;mini.beginPath();mini.arc(b.x,b.z,b.human?46:36,0,7);mini.fill();mini.stroke();/* another player on this screen carries their number */if(b.human){mini.fillStyle=onHue(b.c??b.n);mini.font='800 66px "Barlow Condensed","Arial Narrow",sans-serif';mini.textAlign='center';mini.textBaseline='middle';mini.fillText(b.hi+1,b.x,b.z+4)}}
  if(G.fish){mini.fillStyle='#ffe14d';mini.beginPath();mini.arc(G.fish.x||0,G.fish.z||0,46,0,7);mini.fill()}
  if(goofy())for(const c of G.crates)if(c.off<=0&&Math.abs(c.s-you.s)<900){/* crates are diamonds */mini.fillStyle='#f0b050';mini.beginPath();mini.moveTo(c.x,c.z-30);mini.lineTo(c.x+30,c.z);mini.lineTo(c.x,c.z+30);mini.lineTo(c.x-30,c.z);mini.fill()}
  if(M)missionMap(mini);else courseMap(mini,k);if(J)jailMap(mini,k);if(far_J)return;
  if(humans.length===1){/* says that the map opens */mini.setTransform(Z,0,0,Z,0,0);mini.fillStyle='#082f38e0';mini.beginPath();mini.roundRect?mini.roundRect(94,246,112,34,17):mini.rect(94,246,112,34);mini.fill();mini.fillStyle='#fff';mini.font='700 27px "Barlow Condensed","Arial Narrow",sans-serif';mini.textAlign='center';mini.textBaseline='middle';mini.fillText('Chart',150,264)}
  mini.setTransform(Z,0,0,Z,150*Z,150*Z);mini.rotate(-you.h);mini.fillStyle='#fff';mini.strokeStyle='#152a2e';mini.lineWidth=3;mini.beginPath();mini.moveTo(0,-15);mini.lineTo(10,12);mini.lineTo(0,6);mini.lineTo(-10,12);mini.closePath();mini.fill();mini.stroke()}

/* with three players the fourth corner shows the whole course and who is where */
let boardK='';function board(){const e=$('spare'),c=e.querySelector('canvas'),g=c.getContext('2d'),W=c.width,H=c.height,A=[];if(!SHOREP)return;const from=LK?Math.max(0,boats[0].s-5000):leg().a*STEP,to=Math.max(from+1,LK?Math.min((PN-13)*STEP,boats[0].s+5000):roam()?(PN-13)*STEP:finishS);for(let i=0;i<=50;i++){const p=along(lerp(from,to,i/50));if(!LK)A.push([p.x,p.z])}if(LK)for(const h of humans)A.push([h.x-1500,h.z-1500],[h.x+1500,h.z+1500]);
  const X=A.map(p=>p[0]),Z=A.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),k=Math.min((W-90)/(x1-x0+1),(H-90)/(z1-z0+1));
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#dfc894';g.fillRect(0,0,W,H);g.setTransform(k,0,0,k,W/2-(x0+x1)/2*k,H/2-(z0+z1)/2*k);g.fillStyle='#14606e';g.fill(SHOREP,'evenodd');g.strokeStyle='#ffffffaa';g.lineWidth=3/k;g.setLineDash([9/k,9/k]);g.beginPath();if(!LK)A.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.stroke();g.setLineDash([]);
  const L=boats.filter(b=>b.active).sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.s-a.s);for(const b of[...L].reverse()){const q=(b.human?15:9)/k;g.fillStyle=hue(b);g.strokeStyle='#fff';g.lineWidth=3/k;g.beginPath();g.arc(b.x,b.z,q,0,7);g.fill();g.stroke();if(b.human){g.fillStyle='#fff';g.font=`800 ${21/k}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(b.hi+1,b.x,b.z+1/k)}}
  const h=L.map((b,i)=>`<li class="${b.human?'me':''}"><i style="background:${hue(b)}"></i><span>${roam()?'':(i+1)+'. '}${name(b)}</span><span>${scored()?b.pts+' pts':b.done?fmt(b.done):roam()?'':Math.max(0,(finishS-b.s)/MILE).toFixed(1)+' mi'}</span></li>`).join('');if(h!==boardK){boardK=h;e.querySelector('ol').innerHTML=h}}

/* ---------- frame ---------- */
let ratio=Math.min(devicePixelRatio||1,1.75),slow=0,frames=0,last=0;
function size(){houseOld=true;R.setPixelRatio(ratio);R.setSize(innerWidth,innerHeight,false);}
addEventListener('resize',size);
function update(dt){if(state!=='pause'){const n=Math.max(1,Math.ceil(dt/.017));for(let i=0;i<n;i++)sim(dt/n);
    for(const b of boats)if(b.active)b.draw(dt,b.human?2:nearH(b.x,b.z,160)?1:0);stepSpray(dt);if(goofy())drawItems(dt);
    moveAir();drawMission(dt);drawJail(dt);wildStep(dt);lod();liveStep(dt);courseStep();stormFx(dt);netTick(dt);
    gates.forEach((g,i)=>{for(const b of[g.L,g.R]){const v=humans.some(h=>Math.abs(g.s-h.s)<1500);b.visible=v;if(v){b.position.y=wave(b.position.x,b.position.z,T)*.9;b.rotation.set(Math.sin(T*1.3+i)*.07,0,Math.cos(T*1.1+i)*.07)}}});
    for(const l of logs){const v=nearH(l.x,l.z,900);l.g.visible=v;if(!v)continue;if(l.hit){l.x+=l.vx*dt;l.z+=l.vz*dt;l.vx*=1-dt*2;l.vz*=1-dt*2}l.g.position.set(l.x,wave(l.x,l.z,T)+.12,l.z)}
    for(const h of houses){h.g.visible=nearH(h.o.x,h.o.z,1500);h.g.position.y=wave(h.o.x,h.o.z,T)*.5;h.g.rotation.z=Math.sin(T*.9+h.h)*.02}}
  if(LK)lakeTick(dt);streamLand(humans,state==='menu'?11:5);sun.position.copy(U.uSun.value).multiplyScalar(100);sound()}
/* one picture per player */
function draw(dt){R.setScissorTest(humans.length>1);humans.forEach((p,i)=>withYou(p,()=>{const{x,y,w,h}=pane(i),Y=innerHeight-y-h;camera(dt);water.position.set(cam.position.x,0,cam.position.z);dome.position.copy(cam.position);cam.getWorldDirection(fill.position).multiplyScalar(-1);fill.position.y+=.5;spray.material.uniforms.uPx.value=lampU.uPx.value=flakeU.uPx.value=h*ratio;
    const g=gates[you.gate],on=g&&state!=='menu'&&!you.auto&&g.s-you.s<700;beacon.forEach((m,k)=>{m.visible=!!on;if(on){const b=k?g.R:g.L;m.position.set(b.position.x,30,b.position.z)}});
    drawStreaks(you);drawLock(you);
    R.setViewport(x,Y,w,h);R.setScissor(x,Y,w,h);R.render(scene,cam)}))}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=clamp(raw,.001,NET.on?.12:.05);update(dt);if(state!=='menu'&&frames%4===0){each(hud);if(humans.length===3&&frames%12===0)board()}if(state==='menu'&&!OPEN)menuFrame(dt);else{if(!$('over').hidden)menuPad();draw(dt)}
  frames++;if(raw<.5)tune(raw)}
/* Sharpness. If the picture runs slowly, draw it a little smaller, but only keep that if it helps, never below SOFT, and go back up when there is room.
   Low power mode holds phones at 30 frames a second whatever we draw, so slow frames alone prove nothing. */
const SHARP=Math.min(devicePixelRatio||1,1.75),SOFT=Math.min(SHARP,touch?1.25:.85),TU={a:[],try:null,stay:0,good:0};
function tune(raw){TU.a.push(raw);if(TU.a.length<100)return;const m=TU.a.sort((a,b)=>a-b)[50];TU.a=[];if(state!=='race'||document.hidden)return;
  if(TU.try){const t=TU.try;TU.try=null;if(m>t.m*.93){ratio=t.r;dens=t.d;TU.stay=12;size();return}}
  if(TU.stay>0){TU.stay--;return}
  if(m>.027&&(ratio>SOFT||dens>.5)){TU.try={m,r:ratio,d:dens};TU.good=0;if(ratio>SOFT)ratio=Math.max(SOFT,ratio*.85);else dens=Math.max(.5,dens*.75);size()}
  else if(m<.0185&&ratio<SHARP){if(++TU.good>5){TU.good=0;ratio=Math.min(SHARP,ratio*1.12);size()}}else TU.good=0}
/* A browser may show its saved copy of this page for a while after an update. Look at the real one, and switch to it if it is newer: once per version, only from the menu, never in a room */
const MYV=new URL(document.currentScript.src).searchParams.get('v');
const tied=()=>NET.on||NET.busy&&!new URLSearchParams(location.search).get('room');
async function newer(){if(!MYV||state!=='menu'||tied())return;try{const r=await fetch(location.pathname+'?look='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=((await r.text()).match(/game\.js\?v=(\w+)/)||[])[1];if(!v||v===MYV||state!=='menu'||tied()||sessionStorage.lrrTried===v)return;sessionStorage.lrrTried=v;save();const u=new URL(location.href);u.searchParams.set('v',v);location.replace(u)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)newer()});
addEventListener('DOMContentLoaded',()=>setTimeout(async()=>{try{/* signs and boat names are painted into pictures, so the lettering has to be here first */await Promise.race([Promise.all(['Kurland','"Barlow Condensed"'].map(n=>document.fonts.load('800 40px '+n))).catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);drawFaces();size();buildWater();$('loadmsg').textContent='Loading the lake';fixC();if(LK===null&&pick.c===LAKEI)$('loadmsg').textContent='Loading the whole lake';await loadRegion(pick.c);boats=NAMES.map((_,i)=>new Boat(i));you=boats[0];boats.forEach(b=>{if(b.n<6)b.fit(b.n%3)});state='menu';updateMarks([{x:PX(leg().a),z:PZ(leg().a)}],0);reset(true);const opening=window.TEST?window.OPENING:!new URLSearchParams(location.search).get('room');if(opening)openStart();else{$('menu').hidden=false;ui()}$('load').classList.add('gone');setTimeout(()=>$('load').remove(),window.TEST||still?0:700);newer();{const ahead=()=>OPEN&&!OPEN.shown?setTimeout(ahead,500):loadAhead(()=>state==='menu'&&!busy);setTimeout(ahead,900)};if(!window.TEST)requestAnimationFrame(frame)}
  catch(e){console.error(e);$('loadmsg').textContent='This browser could not start 3D graphics. Try Chrome, Edge or Safari with hardware acceleration on.'}},40));
