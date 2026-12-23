/* Racing from different devices.
   One device hosts the room and passes messages between the others. Each device drives its own boat and decides what hits it;
   the host also drives the computer's boats. Everyone shares the host's clock, so waves, ferries and the start line up. */
const NETV=2,RATE=1/14,ABC='ABCDEFGHJKLMNPRSTUVWXYZ';
const NET=window.NET={on:false,host:false,code:'',me:0,R:[],n:0,seed:0,t0:0,hold:false,racing:false,msg:'',busy:false,conns:[],off:0,rtt:1e9,ids:[],mode:0,ok:/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname),
  now(){return performance.now()+(this.host?0:this.off)},guest(){return this.on&&!this.host}};
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,cfgNow=()=>({c:pick.c,m:pick.m,s:pick.s,v:pick.v}),say_=m=>{NET.msg=m;if(state==='menu')ui()};
const toAll=(m,not)=>{for(const c of NET.conns)if(c!==not&&c.open&&c.in)c.send(m)},toHost=m=>{const c=NET.conns[0];if(c&&c.open)c.send(m)},shout=m=>NET.host?toAll(m):toHost(m);
const getLib=()=>window.Peer?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=y;s.onerror=()=>n(new Error('lib'));document.head.append(s)});
const WHY={'peer-unavailable':'No room has that code. Check it with the host.','browser-incompatible':'This browser cannot connect to other devices. Try Chrome, Edge, Firefox or Safari.'},BLOCK='Found the room but could not connect to it. The network may be blocking it, which school and office networks often do.',NOSERV='Could not reach the service that connects devices. Check the internet connection, or the network may be blocking it.';
/* a private number for this tab, so the host knows a returning player */
const UID=(()=>{try{return sessionStorage.lrrU=sessionStorage.lrrU||Math.random().toString(36).slice(2,12)}catch(e){return Math.random().toString(36).slice(2,12)}})();

/* ---------- opening, joining and leaving a room ----------
   Tablets and phones freeze a page when another app is open, which cuts its connections. So a host keeps its code and
   signs back in, a guest keeps trying for a while, and a player who drops out has 20 seconds to come back. */
const mineP=p=>NET.peer===p,opts=()=>window.NETOPT||{config:{iceServers:peerjs.util.defaultConfig.iceServers.concat([{urls:'stun:stun.cloudflare.com:3478'}])}};
function shut(m){const p=NET.peer,was_=NET.on;if(was_&&p)shout({t:'bye'});Object.assign(NET,{on:false,host:false,busy:false,code:'',R:[],conns:[],me:0,racing:false,hold:false,peer:null,off:0,rtt:1e9,want:'',last:null,msg:m||''});clearInterval(NET.beat);clearTimeout(NET.retry);for(const r in away){clearTimeout(away[r]);delete away[r]}for(const b of boats)b.remote=b.player=false;if(p)setTimeout(()=>p.destroy(),200);if(m)tab='crew';if(was_&&state!=='menu')menu();else if(state==='menu'){if(!busy)reset();ui()}}
/* sign back in with the meeting service under the same name */
function signIn(p,wait){setTimeout(()=>{if(mineP(p)&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},wait)}
async function openRoom(tries=0){audio();NET.busy=true;NET.want='';say_('Opening a room');try{await getLib()}catch(e){return shut(NOSERV)}if(!NET.busy)return;
  const code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join(''),p=NET.peer=new Peer('lrregatta-'+code,opts());setTimeout(()=>{if(mineP(p)&&!NET.on)shut(NOSERV)},20000);
  p.on('open',()=>{if(!mineP(p)||NET.on)return;Object.assign(NET,{on:true,host:true,busy:false,code,me:0,msg:'',R:[{id:'host',d:pick.ds[0],b:pick.bs[0]}]});awake();beat();if(!busy)reset();ui()});
  p.on('error',e=>{if(!mineP(p)||NET.on)return;if(e.type==='unavailable-id'&&tries<4){p.destroy();openRoom(tries+1)}else shut(WHY[e.type]&&e.type!=='peer-unavailable'?WHY[e.type]:NOSERV)}); // once the room is open, only new players need the service, and signIn keeps trying
  p.on('disconnected',()=>signIn(p,2000));
  p.on('connection',c=>{c.last=performance.now();c.on('data',m=>{c.last=performance.now();fromGuest(c,m)});c.on('close',()=>lost(c));c.on('error',()=>lost(c))})}
/* a guest looks for the room until `until`, then gives up */
async function joinRoom(code){code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)return say_('Type the four letters of the room code.');audio();Object.assign(NET,{busy:true,want:code,code,until:performance.now()+50000,why:NOSERV});say_('Looking for room '+code+'. The host needs the game open on screen.');try{await getLib()}catch(e){return shut(NOSERV)}if(NET.want===code)seek()}
function seek(){clearTimeout(NET.retry);if(!NET.want||NET.host)return;const now=performance.now();if(now>NET.until)return shut(NET.on?'Lost the connection to the host.':NET.why);
  let p=NET.peer;const again=ms=>{clearTimeout(NET.retry);NET.retry=setTimeout(seek,ms)};
  if(!p||p.destroyed){p=NET.peer=new Peer(opts());p.on('open',()=>{if(mineP(p))seek()});p.on('disconnected',()=>signIn(p,1500));
    p.on('error',e=>{if(!mineP(p)||!NET.want)return;if(e.type==='browser-incompatible')return shut(WHY[e.type]);if(e.type==='peer-unavailable'){NET.why=WHY[e.type];again(2500)}});return again(8000)}
  if(!p.open){signIn(p,0);return again(3000)}
  const c=p.connect('lrregatta-'+NET.want,{reliable:true,serialization:'json'});if(!c)return again(2500);if(NET.conns[0]&&NET.conns[0]!==c)NET.conns[0].close();NET.conns=[c];again(9000);const mine=()=>mineP(p)&&NET.conns[0]===c;
  c.on('open',()=>{if(!mine())return c.close();clearTimeout(NET.retry);c.last=performance.now();NET.rtt=1e9;c.send({t:'hi',v:NETV,u:UID,n:NET.n,d:pick.ds[0],b:pick.bs[0]});beat();for(let i=0;i<5;i++)setTimeout(ping,i*150)});
  c.on('data',m=>{c.last=performance.now();if(mine())fromHost(m)});c.on('close',()=>{if(mine())adrift()});c.on('error',()=>{if(mine())adrift()});if(NET.why!==NOSERV||NET.on)return;NET.why=BLOCK}
/* the connection went quiet: look for the same room again */
function adrift(){if(!NET.want||NET.adrift>performance.now()-1500)return;NET.adrift=performance.now();const c=NET.conns[0];NET.conns=[];if(c)c.close();if(NET.on){NET.until=performance.now()+45000;if(state==='menu')say_('Reconnecting to the host');else each(()=>note('Reconnecting'))}clearTimeout(NET.retry);NET.retry=setTimeout(seek,600)}
const ping=()=>{if(!NET.host)toHost({t:'ping',a:performance.now()})};
function beat(){clearInterval(NET.beat);NET.beat=setInterval(()=>{const t=performance.now(),c=NET.conns[0];if(NET.host){toAll({t:'alive'});for(const c of[...NET.conns])if(t-c.last>12000)lost(c)}else{ping();if(c&&c.last&&t-c.last>8000)adrift()}},2000)}
/* host: a player's connection ended. They have a little time to come back before they are taken off the list */
const away={};
function lost(c){if(!NET.conns.includes(c))return;NET.conns=NET.conns.filter(q=>q!==c);try{c.close()}catch(e){}const u=c.uid;if(NET.conns.some(q=>q.uid===u))return;clearTimeout(away[u]);away[u]=setTimeout(()=>leave(u),20000);lobby()}
function leave(u){clearTimeout(away[u]);delete away[u];if(!NET.host)return;NET.R=NET.R.filter(r=>r.id!==u);const i=NET.ids.indexOf(u);if(NET.racing&&i>0){toAll({t:'gone',i});gone(i);begun()}lobby()}
function gone(i){const b=boats[i];if(!b||!b.player)return;each(()=>note(name(b)+' left the race'));b.active=b.player=false;b.mesh.visible=b.wake.m.visible=b.shade.visible=false;if(b.waveM){scene.remove(b.waveM);b.waveM=null}}
/* back from another app: reconnect at once, and keep the screen from going to sleep */
let lockW=null;async function awake(){try{if(!lockW||lockW.released)lockW=await navigator.wakeLock.request('screen')}catch(e){}}
let hidAt=0;const comeBack=()=>{if(document.hidden){hidAt=performance.now();return}if(!NET.peer)return;awake();const p=NET.peer,long=performance.now()-hidAt>1500;if(NET.host){if(long&&!p.destroyed){for(const c of NET.conns)c.last=performance.now();if(!p.disconnected)p.disconnect();signIn(p,50)}}else if(NET.want){NET.until=performance.now()+45000;const c=NET.conns[0];if(!NET.on||!c||!c.open||long&&performance.now()-c.last>4000){NET.adrift=0;if(NET.on)adrift();else seek()}}};
document.addEventListener('visibilitychange',comeBack);addEventListener('pageshow',e=>{if(e.persisted)comeBack()});

/* ---------- the room before a race ---------- */
const free=(d,id)=>{const T_=NET.R.filter(r=>r.id!==id).map(r=>r.d);if(!T_.includes(d))return d;return CHARS.findIndex((_,i)=>!T_.includes(i))};
function lobby(){if(!NET.host)return;NET.conns.forEach(c=>{if(c.in&&c.open)c.send({t:'room',R:NET.R.map(r=>({d:r.d,b:r.b,x:away[r.id]?1:0})),you:NET.R.findIndex(r=>r.id===c.uid),cfg:cfgNow(),racing:NET.racing})});if(state==='menu')ui()}
/* called when this player changes a driver, boat or race setting */
function changed(){if(!NET.on)return;if(NET.host){pick.ds[0]=free(pick.ds[0],'host');Object.assign(NET.R[0],{d:pick.ds[0],b:pick.bs[0]});lobby()}else toHost({t:'me',d:pick.ds[0],b:pick.bs[0]})}
function useCfg(g){const c=pick.c;Object.assign(pick,g);return c!==pick.c||REG.k!==REGIONS[pick.c].k}
function fromGuest(c,m){
  if(m.t==='hi'){if(m.v!==NETV){c.send({t:'no',why:'Reload the page. The host has a different version of the game.'});return}if(c.in)return;const u=String(m.u||c.peer),r=NET.R.find(q=>q.id===u);if(!r&&NET.R.length>=6){c.send({t:'no',why:'That room is full. Six can race.'});return}
    for(const o of NET.conns.filter(o=>o.uid===u)){NET.conns.splice(NET.conns.indexOf(o),1);try{o.close()}catch(e){}}clearTimeout(away[u]);delete away[u];c.uid=u;c.in=true;NET.conns.push(c);if(!r)NET.R.push({id:u,d:free(m.d|0,u),b:clamp(m.b|0,0,2)});if(state==='menu')beep(880,.1);lobby();
    if(m.n&&m.n===NET.n){if(NET.racing){if(!NET.hold)c.send({t:'at',n:NET.n,at:NET.t0})}else if(NET.last)c.send({t:'over',n:NET.n,L:NET.last})}return}
  if(!c.in)return;const r=NET.R.find(q=>q.id===c.uid),i=NET.ids.indexOf(c.uid);
  if(m.t==='bye'){NET.conns=NET.conns.filter(q=>q!==c);leave(c.uid);return}
  if(m.t==='ping')c.send({t:'pong',a:m.a,h:performance.now()});
  else if(m.t==='me'&&r){r.d=free(clamp(m.d|0,0,CHARS.length-1),c.uid);r.b=clamp(m.b|0,0,2);lobby()}
  else if(m.t==='load'&&m.n===NET.n){c.ready=m.n;begun()}
  else if(m.t==='s'&&NET.racing&&i>0&&m.n===NET.n&&m.S&&m.S[0]&&m.S[0][0]===i){heard(m.S);toAll(m,c)}
  else if(m.t==='e'&&NET.racing&&i>0&&m.n===NET.n){happened(m);toAll(m,c)}}
function fromHost(m){
  if(m.t==='pong'){const n=performance.now(),q=n-m.a;if(q<NET.rtt*1.1||q<30){NET.rtt=Math.min(NET.rtt,q);NET.off=m.h+q/2-n}else NET.rtt*=1.02}
  else if(m.t==='no')shut(m.why);else if(m.t==='bye')shut('The host closed the room.');
  else if(m.t==='room'){const first=!NET.on;if(first)awake();Object.assign(NET,{on:true,busy:false,R:m.R,me:Math.max(0,m.you),cfg:m.cfg,racing:m.racing,msg:m.racing&&state==='menu'?'A race is under way. You are in the next one.':''});const r=m.R[m.you];if(r){pick.ds[0]=r.d;pick.bs[0]=r.b}if(first)sel=0;if(state==='menu')settle()}
  else if(m.t==='go')prepare(m);
  else if(m.t==='at'){if(m.n===NET.n){NET.t0=m.at;NET.hold=false}}
  else if(m.t==='s'){if(m.n===NET.n)heard(m.S)}
  else if(m.t==='e'){if(m.n===NET.n)happened(m)}
  else if(m.t==='gone')gone(m.i);
  else if(m.t==='over'){if(m.n===NET.n)results(m.L)}}
/* follow the host's choice of race while in the menu */
function settle(){if(!NET.guest()||!NET.cfg)return;if(useCfg(NET.cfg))go2();else{if(!busy)reset();ui()}}

/* ---------- starting together ---------- */
function begin(){if(!NET.host||busy)return;for(const r of[...NET.R])if(away[r.id])leave(r.id);if(NET.R.length<2){if(state==='over')menu();return}NET.n++;NET.last=null;NET.seed=1+Math.random()*1e5|0;NET.ids=NET.R.map(r=>r.id);NET.racing=true;const R_=NET.R.map(r=>({d:r.d,b:r.b}));for(const c of NET.conns)if(c.in&&c.open)c.send({t:'go',n:NET.n,seed:NET.seed,cfg:cfgNow(),R:R_,you:NET.ids.indexOf(c.uid)});prepare({n:NET.n,seed:NET.seed,cfg:cfgNow(),R:R_,you:0});const n=NET.n;setTimeout(()=>{if(NET.on&&NET.n===n&&NET.hold)begun(true)},30000)}
async function prepare(m){Object.assign(NET,{n:m.n,seed:m.seed,grid:m.R,slot:m.you,hold:true,racing:true,cfg:m.cfg,msg:'',over:false,self:false,t0:0,acc:0,seq:0});if(useCfg(m.cfg)){if(state!=='menu')menu();await go2()}for(let i=0;i<600&&busy;i++)await new Promise(r=>setTimeout(r,50));if(!NET.on||NET.n!==m.n)return;start();NET.self=true;each(()=>note('Waiting for the others'));if(NET.host)begun();else toHost({t:'load',n:m.n})}
/* the host starts the clock once every device has the course loaded, or checks whether the race is finished */
function begun(force){if(!NET.host||!NET.racing)return;if(NET.hold){if(!NET.self&&!force)return;if(force||NET.ids.every(u=>u==='host'||!NET.R.some(r=>r.id===u)||NET.conns.some(c=>c.uid===u&&c.ready===NET.n))){NET.t0=NET.now()+3700;NET.hold=false;toAll({t:'at',n:NET.n,at:NET.t0})}}else wrap()}
/* shared race time in seconds: below zero is the countdown */
const netClock=()=>NET.hold||!NET.t0?-3.7:(NET.now()-NET.t0)/1000;
function netTime(dt){const w=netClock();if(NET.hold){count=3.7;T=1000-3.7;return true}const r=state==='count'?-count:raceT,e=w-r-dt,d=Math.abs(e)>.35?dt+e:dt+clamp(e,-dt*.25,dt*.25);T=1000+r+d;if(state==='count')count=-(r+d);else raceT=r+d;return false}

/* ---------- boats ---------- */
const packed=b=>{const t=raceT,w=b.pt!=null&&t>b.pt?Math.atan2(Math.sin(b.h-b.ph0),Math.cos(b.h-b.ph0))/(t-b.pt):0;b.pt=t;b.ph0=b.h;return[b.n,r3(t),r2(b.x),r2(b.z),r2(b.y),r3(b.h),r2(b.vx),r2(b.vz),r2(b.vy),r2(clamp(w,-4,4)),r2(b.th||0),r2(b.st),(b.on?1:0)+(b.air?2:0),b.done?r3(b.done):0]};
function heard(S){for(const a of S){const b=boats[a[0]];if(!b||!b.remote||!a.every(Number.isFinite)||b.net&&a[1]<b.net[1])continue;b.net=a}}
/* a boat steered on another device: run it on its last known controls, and ease it toward where that device says it is */
function netDrive(b,dt){const n=b.net;if(!n){b.step(dt,0,0,false,T);return}const age=clamp(raceT-n[1],0,.7),fl=n[12];b.boost=fl&1?.6:.3;b.th=n[10];b.step(dt,n[10],clamp(n[11],-1,1),!!(fl&1),T);b.done=n[13];
  const x=n[2]+n[6]*age,z=n[3]+n[7]*age,h=n[5]+n[9]*Math.min(age,.3),k=1-Math.exp(-dt*7),far=Math.hypot(x-b.x,z-b.z)>30;b.x+=(x-b.x)*(far?1:k);b.z+=(z-b.z)*(far?1:k);b.vx+=(n[6]-b.vx)*k;b.vz+=(n[7]-b.vz)*k;const d=Math.atan2(Math.sin(h-b.h),Math.cos(h-b.h));b.h+=far?d:d*k;
  if(fl&2&&age<.6){const y=n[4]+n[8]*age-10*age*age;b.y+=(y-b.y)*k;b.vy=n[8]-20*age;b.air=true}if(far){b.wake.clear();b.track(true)}}
/* sends this device's boats, checks for the end, and draws names over the other players */
function netTick(dt){if(!NET.on||state!=='race'&&state!=='count')return;NET.acc+=dt;if(state==='race'&&NET.acc>RATE){NET.acc%=RATE;const S=boats.filter(b=>b.active&&!b.remote).map(packed);if(S.length)shout({t:'s',n:NET.n,S})}if(NET.host)wrap();for(const b of boats){if(!b.player){if(b.tag)b.tag.visible=false;continue}if(!b.tag||b.tag.who!==b.driver){if(b.tag)scene.remove(b.tag);b.tag=label(name(b),PAINT[b.n][0]);b.tag.who=b.driver;scene.add(b.tag)}const d=Math.hypot(b.x-you.x,b.z-you.z),s=clamp(d*.075,3.2,40);b.tag.visible=b.active&&d<900;b.tag.scale.set(s*2.4,s*.6,1);b.tag.position.set(b.x,b.y+4.4+s*.35,b.z)}}
const hideTags=()=>{for(const b of boats)if(b.tag)b.tag.visible=false};
function label(t,c){const k=document.createElement('canvas');k.width=256;k.height=64;const g=k.getContext('2d');g.font='800 40px "Barlow Condensed","Arial Narrow",sans-serif';const w=Math.min(250,g.measureText(t).width+34);g.fillStyle=c;g.beginPath();g.roundRect(128-w/2,6,w,52,12);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.strokeStyle='#0009';g.lineWidth=5;g.textAlign='center';g.textBaseline='middle';g.strokeText(t,128,34);g.fillText(t,128,34);const x=new THREE.CanvasTexture(k);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.renderOrder=8;return s}

/* ---------- items ---------- */
const tellAll=m=>{if(NET.on&&state==='race')shout({t:'e',n:NET.n,...m})};
function happened(m){if(state!=='race')return;const b=boats[m.i],by=boats[m.by];
  if(m.k==='crate'){const c=G.crates[m.j];if(c){c.off=5;c.m.visible=false}}
  else if(m.k==='use'&&b&&b.remote)thrown(b,m);
  else if(m.k==='hit'&&b&&b.remote&&ITEMS[m.w]){if(m.id){const s=G.shots.find(q=>q.id===m.id);if(s){scene.remove(s.m);G.shots.splice(G.shots.indexOf(s),1)}}if(m.w==='fish'&&G.fish){scene.remove(G.fish.m);G.fish=null}strike(b,m.w,by,m.d,null,true)}
  else if(m.k==='dodge'&&G.fish){tell(G.fish.by,name(G.fish.t)+' dodged the sturgeon');splash(G.fish.x,G.fish.z);scene.remove(G.fish.m);G.fish=null}}

/* ---------- the end ---------- */
function wrap(){if(!NET.host||NET.over||NET.hold||state!=='race'||pick.m===2)return;const P=boats.filter(b=>b.active&&(b.human||b.player));if(P.some(b=>!b.done))return;NET.over=true;const n=NET.n;setTimeout(()=>{if(NET.on&&NET.n===n&&state==='race')endRace()},2600)}
function endRace(){if(!NET.host)return;const all=!boats.some(b=>b.active&&(b.human||b.player)&&!b.done),L=pick.m===2?[]:boats.filter(b=>b.active).map(b=>[b.n,b.done||raceT+Math.max(1,finishS-b.s)/(b.t.top*SPD*.93),b.done||all?1:0]).sort((a,b)=>b[2]-a[2]||a[1]-b[1]);NET.over=true;NET.racing=false;NET.last=L;toAll({t:'over',n:NET.n,L});results(L);lobby()}
function results(L){if(state!=='race'&&state!=='count')return;state='over';NET.racing=false;hideTags();const P=L.filter(r=>r[0]<NET.grid.length),W=L.length&&boats[P[0]?P[0][0]:L[0][0]],i=L.findIndex(r=>r[0]===NET.slot);let h='<h2>'+(!L.length?'Cruise over':i===0?'You win':L[0][0]===W.n?name(W)+' wins':W?name(W)+(W.human?' finish':' finishes')+' ahead':'Finished')+'</h2>';
  if(L.length)h+='<ol>'+L.map((r,j)=>`<li class="${r[0]===NET.slot?'me':r[0]<NET.grid.length?'them':''}"><span>${j+1}.</span><span>${name(boats[r[0]])}, ${boats[r[0]].t.name.toLowerCase()}</span><span>${r[2]?fmt(r[1]):'Not finished'}</span></li>`).join('')+'</ol>';
  if(newBest)h+='<p>Your best time on this course.</p>';card(h+(NET.host?'':'<p>The host can start another race.</p>'),NET.host?[['Race again',begin,1],['Menu',menu]]:[['Menu',menu,1]])}
function netPause(){if(!$('over').hidden){$('over').hidden=true;return}card('<h2>Race menu</h2><p>The race keeps going for everyone.</p><p>'+(touch?'Use the lever for speed.':how(0)+'.')+'</p>',[['Back to the race',()=>$('over').hidden=true,1]].concat(NET.host?[['End the race',endRace]]:[],[['Leave the room',()=>shut('')]]))}

/* ---------- the room panel in the menu ---------- */
function roomUI(){const far=NET.mode===1||NET.on||NET.busy;$('room').hidden=!far;$('where').innerHTML=['This device','Different devices'].map((t,i)=>`<button data-i="${i}" aria-pressed="${far===!!i}">${t}</button>`).join('');$('p-race').classList.toggle('guest',NET.guest());$('ghost').hidden=!NET.guest();if(!far)return;
  const e=$('room'),key=[NET.on,NET.busy,NET.code,NET.msg,NET.me,JSON.stringify(NET.R),Object.keys(away).join()].join('|');if(e.key===key)return;e.key=key;const typed=e.querySelector('input'),had=typed?typed.value:NET.link||'',msg=NET.msg?`<p class="fine" role="status">${NET.msg}</p>`:'';
  if(!NET.ok){e.innerHTML='<p class="fine">Racing from different devices works in the web version of this game: <a href="https://mrandersenkm-crypto.github.io/lake-roosevelt-regatta/" target="_blank" rel="noopener">mrandersenkm-crypto.github.io/lake-roosevelt-regatta</a></p>';return}
  if(!NET.on){e.innerHTML=NET.busy?msg+'<button data-a="cancel">Cancel</button>':`${msg}<div class="two2"><button data-a="open" class="big2">Start a room</button><form><input aria-label="Room code" placeholder="Code" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="big2">Join</button></form></div>${msg?'':'<p class="fine">One person starts a room and shares the code. Up to six can race, each on their own computer, tablet or phone.</p>'}`;const i=e.querySelector('input');if(i)i.value=had;return}
  e.innerHTML=`<div class="code"><span>Room <b>${NET.code}</b></span><button data-a="copy">${touch&&navigator.share?'Send link':'Copy link'}</button><button data-a="leave">Leave</button></div><ul>${NET.R.map((r,i)=>`<li style="--pc:${PAINT[i][0]}"><img alt="" src="${FACES[r.d]}">${CHARS[r.d].name}${i===NET.me?' (you)':r.x||away[r.id]?' (reconnecting)':i?'':' (host)'}</li>`).join('')}</ul>${msg||(NET.host&&NET.R.length<2?'<p class="fine">Waiting for others. They open the link, or type the code under Different devices. Keep this page on screen while they join.</p>':'')}`}
$('room').addEventListener('submit',e=>{e.preventDefault();joinRoom(e.target.querySelector('input').value)});
$('room').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='open')openRoom();else if(a==='cancel'||a==='leave')shut('');else{const u=location.origin+location.pathname+'?room='+NET.code;if(touch&&navigator.share){navigator.share({title:'Lake Roosevelt Regatta',text:'Join my boat race. Room '+NET.code,url:u}).catch(()=>{});return}(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>b.textContent='Copied',()=>{b.textContent='Copy link';say_('Share this link: '+u)})}});
$('where').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;NET.mode=+b.dataset.i;if(!NET.mode&&(NET.on||NET.busy))shut('');sel=0;if(!busy)reset();ui()});
addEventListener('pagehide',e=>{if(NET.peer&&!e.persisted){shout({t:'bye'});NET.peer.destroy()}});
{const q=new URLSearchParams(location.search).get('room');if(q&&NET.ok){NET.mode=1;NET.link=q.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);tab='crew';
  /* a shared link joins by itself */ NET.auto=setInterval(()=>{if(state!=='menu')return;clearInterval(NET.auto);if(NET.link.length===4&&!NET.on&&!NET.busy)joinRoom(NET.link)},200)}}
