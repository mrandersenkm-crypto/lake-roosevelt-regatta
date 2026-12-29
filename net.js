/* Racing from different devices.
   One device hosts the room and passes messages between the others. Each device drives its own boat and decides what hits it;
   the host also drives the computer's boats. Everyone shares the host's clock, so waves, ferries and the start line up. */
const NETV=12,RATE=1/14,ABC='ABCDEFGHJKLMNPRSTUVWXYZ';
const NET=window.NET={on:false,host:false,code:'',me:0,R:[],n:0,seed:0,t0:0,hold:false,racing:false,msg:'',busy:false,conns:[],off:0,rtt:1e9,ids:[],mode:0,ok:/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname),
  now(){return performance.now()+(this.host?0:this.off)},guest(){return this.on&&!this.host}};
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,cfgNow=()=>({c:pick.c,m:pick.m,s:pick.s,v:pick.v,w:pick.w,z:pick.z,lw:pick.lw,lh:pick.lh,...(LK?{lx:lakeSpot()}:{}),...(live()?{x:packWx()}:{})}),say_=m=>{NET.msg=m;if(state==='menu')ui()};
const toAll=(m,not)=>{for(const c of NET.conns)if(c!==not&&c.open&&c.in)c.send(m)},toHost=m=>{const c=NET.conns[0];if(c&&c.open)c.send(m)},shout=m=>NET.host?toAll(m):toHost(m);
/* Boat positions go on a channel of their own that never waits: if one is lost, the next one replaces it. On the main
   channel a lost message holds up all the later ones, and boats stop and then jump. Used once each side has heard the other on it */
function quick(c){if(c.relay||c.quick)return;try{const q=c.quick=c.peerConnection.createDataChannel('boats',{negotiated:true,id:77,ordered:false,maxRetransmits:0});q.onmessage=e=>{c.last=c.quickAt=performance.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t==='s'){if(NET.host)fromGuest(c,m);else if(NET.conns[0]===c)fromHost(m)}};q.onopen=()=>hello(c)}catch(e){c.quick=null}}
const hello=c=>{if(c.quick&&c.quick.readyState==='open')try{c.quick.send('{"t":"q"}')}catch(e){}};
const sendS=(c,m)=>{const q=c.quick;if(q&&q.readyState==='open'&&performance.now()-c.quickAt<5000){if(q.bufferedAmount<6000)try{q.send(JSON.stringify(m))}catch(e){}}else c.send(m)};
/* the host gathers up everyone's positions and passes them on together, about fourteen times a second */
const held=new Map();let heldAt=0;
function passOn(){heldAt=performance.now();if(!held.size)return;const A=[...held.values()];held.clear();for(const c of NET.conns)if(c.open&&c.in&&!c.relay){const S=A.filter(a=>a[0]!==NET.ids.indexOf(c.uid));if(S.length)sendS(c,{t:'s',n:NET.n,S})}}
const getLib=()=>window.Peer?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=y;s.onerror=()=>n(new Error('lib'));document.head.append(s)});
const WHY={'peer-unavailable':'No room has that code. Check it with the host.','browser-incompatible':'This browser cannot connect to other devices. Try Chrome, Edge, Firefox or Safari.'},BLOCK='Found the room but could not connect to it, directly or through a relay. The network may be blocking it. Open check.html to see what gets through.',NOSERV='Could not reach the service that connects devices. Check the internet connection, or the network may be blocking it.';
/* a private number for this tab, so the host knows a returning player */
const UID=(()=>{try{return sessionStorage.lrrU=sessionStorage.lrrU||Math.random().toString(36).slice(2,12)}catch(e){return Math.random().toString(36).slice(2,12)}})();

/* ---------- opening, joining and leaving a room ----------
   Tablets and phones freeze a page when another app is open, which cuts its connections. So a host keeps its code and
   signs back in, a guest keeps trying for a while, and a player who drops out has 20 seconds to come back. */
const mineP=p=>NET.peer===p,opts=()=>window.NETOPT||{config:{iceServers:peerjs.util.defaultConfig.iceServers.concat([{urls:'stun:stun.cloudflare.com:3478'}])}};
function shut(m){const p=NET.peer,was_=NET.on;if(was_)shout({t:'bye'});Object.assign(NET,{on:false,host:false,busy:false,code:'',R:[],conns:[],me:0,racing:false,hold:false,peer:null,off:0,rtt:1e9,want:'',last:null,msg:m||''});clearInterval(NET.beat);clearTimeout(NET.retry);for(const r in away){clearTimeout(away[r]);delete away[r]}for(const b of boats)b.remote=b.player=false;{const R_=NET.rel||[];NET.rel=[];clearInterval(NET.knock);setTimeout(()=>{if(p)p.destroy();for(const q of R_)q.close()},200)}if(m){tab='crew';trail=[]}if(was_&&state!=='menu')menu();else if(state==='menu'){if(!busy)reset();ui()}}
/* ---------- the backup path ----------
   Host and guests also meet on public relays. A guest uses the first relay that answers if no direct connection opens within 3.5 seconds. */
const room_=code=>'lrregatta/4/'+code;
function viaRelay(r,out){const L={},pend=new Map();let n=0,tm=0;const c={relay:true,open:true,closed:false,on(e,f){L[e]=f},fire(e,m){if(!c.closed&&L[e])L[e](m)},now(m){if(!c.closed)r.send(out,m)},close(){c.closed=true;c.open=false;clearTimeout(tm)},
    /* boat positions are gathered up and sent about eleven times a second; everything else goes at once */
    send(m){if(m.t!=='s')return c.now(m);if(m.n!==n){n=m.n;pend.clear()}for(const b of m.S)pend.set(b[0],b);if(!tm)tm=setTimeout(()=>{tm=0;if(pend.size)c.now({t:'s',n,S:[...pend.values()]});pend.clear()},90)}};return c}
const dropRelays=()=>{for(const q of NET.rel||[])q.close();NET.rel=[];clearInterval(NET.knock)};
function hostRelays(){dropRelays();const base=room_(NET.code);NET.rel=RELAYS.map(u=>{const q=new Relay(u),V=new Map();q.on(base+'/up/+',(m,topic)=>{if(!m||!NET.host)return;const id=topic.split('/').pop();let c=V.get(id);if(m.t==='knock'){if(!c||c.closed){if(V.size>60)V.clear();c=viaRelay(q,base+'/dn/'+id);c.peer=id;V.set(id,c);greet(c)}c.now({t:'here'})}else if(c)c.fire('data',m)});return q})}
function guestRelays(){dropRelays();const base=room_(NET.want),t0=performance.now(),id=UID+Math.random().toString(36).slice(2,8);NET.rel=RELAYS.map(u=>{const q=new Relay(u),c=viaRelay(q,base+'/up/'+id);q.guest=c;q.on(base+'/dn/'+id,m=>{if(!m)return;if(m.t==='here'){if(!NET.here){NET.here=q}}else if(NET.conns[0]===c)c.fire('data',m)});return q});NET.here=null;
  const step=()=>{if(!NET.want||NET.conns[0]&&NET.conns[0].open){if(NET.conns[0]&&!NET.conns[0].relay)dropRelays();else clearInterval(NET.knock);return}const h=NET.here;if(h&&performance.now()-t0>3500){const old=NET.conns[0];NET.conns=[h.guest];if(old)old.close();clearInterval(NET.knock);for(const q of NET.rel)if(q!==h)q.close();NET.rel=[h];h.guest.on('data',m=>{h.guest.last=performance.now();fromHost(m)});joined(h.guest)}else for(const q of NET.rel)if(q.up&&!h)q.guest.now({t:'knock'})};NET.knock=setInterval(step,700)}
/* a connection to the host is open, by either path */
function joined(c){clearTimeout(NET.retry);NET.via=c.relay?'relay':'direct';quick(c);c.last=performance.now();NET.rtt=1e9;c.send({t:'hi',v:NETV,u:UID,n:NET.n,g:meG(),q:NET.q,d:pick.ds[0],b:pick.bs[0],c:pick.cs[0]});beat();for(let i=0;i<5;i++)setTimeout(ping,i*150)}
/* host: listen to a new connection, by either path */
function greet(c){c.last=performance.now();c.on('data',m=>{c.last=performance.now();fromGuest(c,m)});c.on('close',()=>lost(c));c.on('error',()=>lost(c))}
/* sign back in with the meeting service under the same name */
function signIn(p,wait){setTimeout(()=>{if(mineP(p)&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},wait)}
async function openRoom(tries=0){audio();NET.busy=true;NET.want='';say_('Opening a room');let lib=true;try{await getLib()}catch(e){lib=false}if(!NET.busy)return;
  const code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join(''),p=NET.peer=lib?new Peer('lrregatta-'+code,opts()):{destroyed:true,destroy(){}};
  const ready=()=>{if(!mineP(p)||NET.on)return;Object.assign(NET,{on:true,host:true,busy:false,code,me:0,msg:'',R:[{id:'host',d:pick.ds[0],b:pick.bs[0],c:pick.cs[0],k:pick.ks[0]}]});if(!NET.rel||!NET.rel.length)hostRelays();awake();beat();if(!busy)reset();ui()};
  /* without the meeting service the room can still open on a relay alone */
  const alone=()=>{if(!mineP(p)||NET.on||NET.solo===code)return;NET.solo=code;NET.code=code;hostRelays();const t0=performance.now(),id=setInterval(()=>{if(!mineP(p)||NET.on)return clearInterval(id);if(NET.rel.some(q=>q.up)){clearInterval(id);ready()}else if(performance.now()-t0>12000){clearInterval(id);shut(NOSERV)}},300)};
  setTimeout(alone,9000);if(!lib)return alone();
  p.on('open',ready);
  p.on('error',e=>{if(!mineP(p)||NET.on)return;if(e.type==='unavailable-id'&&tries<4){p.destroy();openRoom(tries+1)}else alone()}); // once the room is open, only new players need the service, and signIn keeps trying
  p.on('disconnected',()=>signIn(p,2000));p.on('connection',greet)}
/* a guest looks for the room until `until`, then gives up */
async function joinRoom(code){code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)return say_('Type the four letters of the room code.');audio();Object.assign(NET,{busy:true,want:code,code,until:performance.now()+50000,why:NOSERV});say_('Looking for room '+code+'. The host needs the game open on screen.');guestRelays();try{await getLib()}catch(e){}if(NET.want===code)seek()}
function seek(){clearTimeout(NET.retry);if(!NET.want||NET.host||NET.conns[0]&&NET.conns[0].open)return;const now=performance.now();if(now>NET.until)return shut(NET.on?'Lost the connection to the host.':NET.why);
  let p=NET.peer;const again=ms=>{clearTimeout(NET.retry);NET.retry=setTimeout(seek,ms)};
  if(!window.Peer)return again(2000);
  if(!p||p.destroyed){p=NET.peer=new Peer(opts());p.on('open',()=>{if(mineP(p))seek()});p.on('disconnected',()=>signIn(p,1500));
    p.on('error',e=>{if(!mineP(p)||!NET.want)return;if(e.type==='browser-incompatible')return shut(WHY[e.type]);if(e.type==='peer-unavailable'){NET.why=WHY[e.type];again(2500)}});return again(8000)}
  if(!p.open){signIn(p,0);return again(3000)}
  const c=p.connect('lrregatta-'+NET.want,{reliable:true,serialization:'json'});if(!c)return again(2500);if(NET.conns[0]&&NET.conns[0]!==c)NET.conns[0].close();NET.conns=[c];again(12000);const mine=()=>mineP(p)&&NET.conns[0]===c;
  c.on('open',()=>{if(!mine())return c.close();joined(c)});
  c.on('data',m=>{c.last=performance.now();if(mine())fromHost(m)});c.on('close',()=>{if(mine())adrift()});c.on('error',()=>{if(mine())adrift()});if(NET.why!==NOSERV||NET.on)return;NET.why=BLOCK}
/* the connection went quiet: look for the same room again */
function adrift(){if(!NET.want||NET.adrift>performance.now()-1500)return;NET.adrift=performance.now();const c=NET.conns[0];NET.conns=[];if(c)c.close();if(NET.on){NET.until=performance.now()+45000;if(state==='menu')say_('Reconnecting to the host');else each(()=>note('Reconnecting'))}guestRelays();clearTimeout(NET.retry);NET.retry=setTimeout(seek,600)}
const ping=()=>{if(!NET.host)toHost({t:'ping',a:performance.now()})};
function beat(){clearInterval(NET.beat);NET.beat=setInterval(()=>{NET.conns.forEach(hello);const t=performance.now(),c=NET.conns[0];if(NET.host){toAll({t:'alive'});for(const c of[...NET.conns])if(t-c.last>12000)lost(c)}else{ping();if(c&&c.last&&t-c.last>8000)adrift()}},2000)}
/* host: a player's connection ended. They have a little time to come back before they are taken off the list */
const away={};
function lost(c){if(!NET.conns.includes(c))return;NET.conns=NET.conns.filter(q=>q!==c);try{c.close()}catch(e){}const u=c.uid;if(NET.conns.some(q=>q.uid===u))return;clearTimeout(away[u]);away[u]=setTimeout(()=>leave(u),20000);lobby()}
function leave(u){clearTimeout(away[u]);delete away[u];if(!NET.host)return;NET.R=NET.R.filter(r=>r.id!==u);const i=NET.ids.indexOf(u);if(NET.racing&&i>0){toAll({t:'gone',i});gone(i);begun()}lobby()}
function gone(i){const b=boats[i];if(!b||!b.player)return;if(J){/* the computer takes over an empty boat */each(()=>note(name(b)+' left. The computer has that boat'));b.player=false;b.remote=!NET.host;b.net=null;b.target=b.goal=null;return}each(()=>note(name(b)+' left the race'));b.active=b.player=false;b.mesh.visible=b.wake.m.visible=b.shade.visible=false;if(b.waveM){scene.remove(b.waveM);b.waveM=null}}
/* back from another app: reconnect at once, and keep the screen from going to sleep */
let lockW=null;async function awake(){try{if(!lockW||lockW.released)lockW=await navigator.wakeLock.request('screen')}catch(e){}}
let hidAt=0;const comeBack=()=>{if(document.hidden){hidAt=performance.now();return}if(!NET.peer&&!NET.want)return;awake();const p=NET.peer||{destroyed:true},long=performance.now()-hidAt>1500;if(NET.host){if(long){for(const c of NET.conns)c.last=performance.now();for(const q of NET.rel||[])if(!q.dead){q.wait=200;q.redial()}if(!p.destroyed){if(!p.disconnected)p.disconnect();signIn(p,50)}}}else if(NET.want){NET.until=performance.now()+45000;const c=NET.conns[0];if(!NET.on||!c||!c.open||long&&performance.now()-c.last>4000){NET.adrift=0;if(NET.on)adrift();else{guestRelays();seek()}}}};
document.addEventListener('visibilitychange',comeBack);addEventListener('pageshow',e=>{if(e.persisted)comeBack()});

/* ---------- the room before a race ---------- */
/* Every guest checks a box before each game, and the host cannot start until all have. The host keeps the list, in g; pressing start is the host's own yes.
   Someone who has dropped out counts as not ready until they are back or off the list. q is the number of games played, so a late answer never counts for the next one */
const lag=()=>NET.R.filter((r,i)=>i&&(!r.g||r.x||away[r.id])),waitText=()=>{const L=lag(),n=NET.R.length-1;return L.length?(L.length===1?'Waiting for '+CHARS[L[0].d].name:`Waiting for ${L.length} players`)+`<small>${n-L.length} of ${n} ready</small>`:''};
const box_=on=>`<svg class="box${on?' on':''}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4"/>${on?'<path d="M6.500 12.500l4 4 7.500-9"/>':''}</svg>`,meG=()=>NET.R[NET.me]&&NET.R[NET.me].g?1:0;
function readyBtn(b,t){const g=meG(),n=lag().length,h=box_(g)+`<span>${g?'Ready':"I'm ready"}<small>${!g?t:n?`Waiting for ${n} more`:'Waiting for the host to start'}</small></span>`;b.disabled=false;b.classList.add('rdy');b.setAttribute('aria-pressed',!!g);if(b.was!==h)b.innerHTML=b.was=h}
function flip(){const r=NET.R[NET.me];if(!NET.guest()||!r)return;r.g=r.g?0:1;toHost({t:'rdy',g:r.g,q:NET.q});if(state==='menu')ui();cardReady()}
/* the same on the card after a race */
function cardReady(){if(!NET.on||state!=='over')return;const b=$('acts')&&$('acts').querySelector('.p');if(!b)return;if(NET.guest())return readyBtn(b,'For another one');b.t=b.t||b.textContent;const w=waitText(),h='<span>'+(w||b.t)+'</span>';b.disabled=!!w;if(b.was!==h)b.innerHTML=b.was=h}
const free=(d,id)=>{const T_=NET.R.filter(r=>r.id!==id).map(r=>r.d);if(!T_.includes(d))return d;return CHARS.findIndex((_,i)=>!T_.includes(i))};
/* a color someone else has is changed to the first free one */
const freeC=(c,id)=>{const T_=NET.R.filter(r=>r.id!==id).map(r=>r.c);return PAINT[c]&&!T_.includes(c)?c:PAINT.findIndex((_,i)=>!T_.includes(i))};
const onRelay=id=>NET.conns.some(c=>c.uid===id&&c.relay)?1:0;
function lobby(){if(NET.host)for(const r of NET.R)r.v=onRelay(r.id);if(!NET.host)return;NET.conns.forEach(c=>{if(c.in&&c.open)c.send({t:'room',R:NET.R.map(r=>({d:r.d,b:r.b,c:r.c,k:r.k,g:r.g?1:0,x:away[r.id]?1:0,v:onRelay(r.id)})),you:NET.R.findIndex(r=>r.id===c.uid),cfg:cfgNow(),racing:NET.racing,q:NET.n})});if(state==='menu')ui();cardReady()}
/* called when this player changes a driver, boat or race setting */
function changed(){if(!NET.on)return;if(NET.host){pick.ds[0]=free(pick.ds[0],'host');pick.cs[0]=freeC(pick.cs[0],'host');Object.assign(NET.R[0],{d:pick.ds[0],b:pick.bs[0],c:pick.cs[0],k:pick.ks[0]});lobby()}else toHost({t:'me',d:pick.ds[0],b:pick.bs[0],c:pick.cs[0],k:pick.ks[0]})}
function useCfg(g){const c=pick.c,{x,...o}=g;Object.assign(pick,o);heardWx(x);hourFrom=Date.now();return c!==pick.c||REG.k!==REGIONS[pick.c].k||!!LK&&lakeMoved()}
function fromGuest(c,m){
  if(m.t==='hi'){if(m.v!==NETV){c.send({t:'no',why:'Reload the page. The host has a different version of the game.'});return}if(c.in)return;const u=String(m.u||c.peer),r=NET.R.find(q=>q.id===u);if(!r&&NET.R.length>=(jb()?10:6)){c.send({t:'no',why:jb()?'That room is full. Ten can play.':'That room is full. Six can race.'});return}
    for(const o of NET.conns.filter(o=>o.uid===u)){NET.conns.splice(NET.conns.indexOf(o),1);try{o.close()}catch(e){}}clearTimeout(away[u]);delete away[u];c.uid=u;c.in=true;NET.conns.push(c);quick(c);if(!r)NET.R.push({id:u,d:free(m.d|0,u),b:clamp(m.b|0,0,BOATS.length-1),c:freeC(m.c|0,u),k:NET.R.filter(q=>q.k===0).length<NET.R.length/2?0:1});NET.R.find(q=>q.id===u).g=m.g&&m.q===NET.n?1:0;if(state==='menu')beep(880,.1);lobby();
    if(m.n&&m.n===NET.n){if(NET.racing){if(!NET.hold)c.send({t:'at',n:NET.n,at:NET.t0})}else if(NET.last)c.send({t:'over',n:NET.n,L:NET.last})}return}
  if(!c.in)return;const r=NET.R.find(q=>q.id===c.uid),i=NET.ids.indexOf(c.uid);
  if(m.t==='bye'){NET.conns=NET.conns.filter(q=>q!==c);leave(c.uid);return}
  if(m.t==='ping')c.send({t:'pong',a:m.a,h:performance.now()});
  else if(m.t==='me'&&r){r.d=free(clamp(m.d|0,0,CHARS.length-1),c.uid);r.b=clamp(m.b|0,0,BOATS.length-1);r.c=freeC(m.c|0,c.uid);r.k=m.k===0?0:1;lobby()}
  else if(m.t==='rdy'&&r){if(m.q===NET.n)r.g=m.g?1:0;lobby()}
  else if(m.t==='load'&&m.n===NET.n){c.ready=m.n;begun()}
  else if(m.t==='s'&&NET.racing&&i>0&&m.n===NET.n&&m.S&&m.S[0]&&m.S[0][0]===i){heard(m.S);for(const o of NET.conns)if(o!==c&&o.relay&&o.open&&o.in)o.send(m);held.set(i,m.S[0]);if(performance.now()-heldAt>110)passOn()}
  else if(m.t==='e'&&NET.racing&&i>0&&m.n===NET.n){happened(m);toAll(m,c)}}
function fromHost(m){
  if(m.t==='pong'){const n=performance.now(),q=n-m.a;if(q<NET.rtt*1.1||q<30){NET.rtt=Math.min(NET.rtt,q);NET.off=m.h+q/2-n}else NET.rtt*=1.02}
  else if(m.t==='no')shut(m.why);else if(m.t==='bye')shut('The host closed the room.');
  else if(m.t==='room'){const first=!NET.on;if(first)awake();Object.assign(NET,{on:true,busy:false,R:m.R,me:Math.max(0,m.you),cfg:m.cfg,racing:m.racing,q:m.q,msg:m.racing&&state==='menu'?'A game is under way. You are in the next one.':''});const r=m.R[m.you];if(r){pick.ds[0]=r.d;pick.bs[0]=r.b;pick.cs[0]=r.c;pick.ks[0]=r.k}if(first)sel=0;if(state==='menu')settle();cardReady()}
  else if(m.t==='go')prepare(m);
  else if(m.t==='at'){if(m.n===NET.n){NET.t0=m.at;NET.hold=false}}
  else if(m.t==='s'){if(m.n===NET.n)heard(m.S)}
  else if(m.t==='e'){if(m.n===NET.n)happened(m)}
  else if(m.t==='gone')gone(m.i);
  else if(m.t==='over'){if(m.n===NET.n)results(m.L)}}
/* follow the host's choice of race while in the menu */
function settle(){if(!NET.guest()||!NET.cfg)return;if(useCfg(NET.cfg))go2();else{if(!busy)reset();ui()}}

/* ---------- starting together ---------- */
function begin(){if(!NET.host||busy)return;if(jamJ()){if(state==='over')menu();return}if(NET.R.length<2){if(state==='over')menu();return}if(lag().length)return;for(const r of NET.R)r.g=0;NET.n++;held.clear();NET.last=null;NET.seed=1+Math.random()*1e5|0;NET.ids=NET.R.map(r=>r.id);NET.racing=true;const R_=NET.R.map(r=>({d:r.d,b:r.b,c:r.c,k:r.k}));for(const c of NET.conns)if(c.in&&c.open)c.send({t:'go',n:NET.n,seed:NET.seed,cfg:cfgNow(),R:R_,you:NET.ids.indexOf(c.uid)});prepare({n:NET.n,seed:NET.seed,cfg:cfgNow(),R:R_,you:0});const n=NET.n;setTimeout(()=>{if(NET.on&&NET.n===n&&NET.hold)begun(true)},30000)}
async function prepare(m){for(const r of NET.R)r.g=0;Object.assign(NET,{n:m.n,q:m.n,seed:m.seed,grid:m.R,slot:m.you,hold:true,racing:true,cfg:m.cfg,msg:'',over:false,self:false,t0:0,acc:0,seq:0});if(useCfg(m.cfg)){if(state!=='menu')menu();await go2()}for(let i=0;i<600&&busy;i++)await new Promise(r=>setTimeout(r,50));if(!NET.on||NET.n!==m.n)return;start();NET.self=true;each(()=>note('Waiting for the others'));if(NET.host)begun();else toHost({t:'load',n:m.n})}
/* the host starts the clock once every device has the course loaded, or checks whether the race is finished */
function begun(force){if(!NET.host||!NET.racing)return;if(NET.hold){if(!NET.self&&!force)return;if(force||NET.ids.every(u=>u==='host'||!NET.R.some(r=>r.id===u)||NET.conns.some(c=>c.uid===u&&c.ready===NET.n))){NET.t0=NET.now()+3700;NET.hold=false;toAll({t:'at',n:NET.n,at:NET.t0})}}else wrap()}
/* shared race time in seconds: below zero is the countdown */
const netClock=()=>NET.hold||!NET.t0?-3.7:(NET.now()-NET.t0)/1000;
function netTime(dt){const w=netClock();if(NET.hold){count=3.7;T=1000-3.7;return true}const r=state==='count'?-count:raceT,e=w-r-dt,d=Math.abs(e)>.35?dt+e:dt+clamp(e,-dt*.25,dt*.25);T=1000+r+d;if(state==='count')count=-(r+d);else raceT=r+d;return false}

/* ---------- boats ---------- */
const packed=b=>{const t=raceT,w=b.pt!=null&&t>b.pt?Math.atan2(Math.sin(b.h-b.ph0),Math.cos(b.h-b.ph0))/(t-b.pt):0;b.pt=t;b.ph0=b.h;return[b.n,r3(t),r2(b.x),r2(b.z),r2(b.y),r3(b.h),r2(b.vx),r2(b.vz),r2(b.vy),r2(clamp(w,-4,4)),r2(b.th||0),r2(b.st),(b.on?1:0)+(b.air?2:0),b.done?r3(b.done):0,b.pts,b.got,b.gate]};
function heard(S){for(const a of S){const b=boats[a[0]];if(!b||!b.remote||!a.every(Number.isFinite)||b.net&&a[1]<b.net[1])continue;b.net=a}}
/* Where a boat steered on another device should be now. Messages are a fraction of a second old, so carry it on along the curve it was turning on, and let it coast gently if nothing arrives for a while */
function foresee(n,age){const q=age<.6?age:.6+.45*(1-Math.exp(-(age-.6)/.45)),a=Math.min(q,.4),w=clamp(n[9],-2.2,2.2)*.85,vx=n[6],vz=n[7],c=Math.cos(w*a),s=Math.sin(w*a),A=Math.abs(w)>.03?s/w:a,B=Math.abs(w)>.03?(1-c)/w:0,ux=vx*c+vz*s,uz=vz*c-vx*s;return{x:n[2]+vx*A+vz*B+ux*(q-a),z:n[3]+vz*A-vx*B+uz*(q-a),h:n[5]+n[9]*Math.min(age,.3),vx:ux,vz:uz}}
/* Show it there. When a new message disagrees with the last guess, the difference is kept and fades out over a fraction of a second, so the boat never jumps */
function netDrive(b,dt){const n=b.net;if(!n){b.step(dt,0,0,false,T);return}const at=m=>foresee(m,Math.max(0,raceT-m[1])),p=at(n),e=b.nerr||(b.nerr={x:0,z:0,h:0,of:null});const turn=(u,v)=>Math.atan2(Math.sin(u-v),Math.cos(u-v));let far=false;
  if(e.of!==n){const o=e.of&&raceT>=e.t&&raceT-e.t<.3?at(e.of):null;if(o){e.x+=o.x-p.x;e.z+=o.z-p.z;e.h=turn(e.h+o.h,p.h)}else{e.x=b.x-p.x;e.z=b.z-p.z;e.h=turn(b.h,p.h)}far=Math.hypot(e.x,e.z)>30;if(far)e.x=e.z=e.h=0;e.of=n}e.t=raceT;
  const age=clamp(raceT-n[1],0,.7),fl=n[12];b.boost=fl&1?.6:.3;b.th=n[10];b.step(dt,n[10],clamp(n[11],-1,1),!!(fl&1),T);b.done=n[13];b.pts=n[14];b.got=n[15];b.gate=n[16];
  const k=Math.exp(-dt*5.5);e.x*=k;e.z*=k;e.h*=k;b.x=p.x+e.x;b.z=p.z+e.z;b.h=p.h+e.h;b.vx=p.vx;b.vz=p.vz;
  if(fl&2&&age<.6){const y=n[4]+n[8]*age-(STORM?12.5:10)*age*age;b.y+=(y-b.y)*(1-Math.exp(-dt*7));b.vy=n[8]-(STORM?25:20)*age;b.air=true}if(far){b.wake.clear();b.track(true)}}
/* sends this device's boats, checks for the end, and draws names over the other players */
function netTick(dt){if(!NET.on||state!=='race'&&state!=='count')return;NET.acc+=dt;if(state==='race'&&NET.acc>RATE){NET.acc%=RATE;const S=boats.filter(b=>b.active&&!b.remote).map(packed);if(NET.host){for(const c of NET.conns)if(c.relay&&c.open&&c.in&&S.length)c.send({t:'s',n:NET.n,S});for(const a of S)held.set(a[0],a);passOn()}else if(S.length&&NET.conns[0]&&NET.conns[0].open)sendS(NET.conns[0],{t:'s',n:NET.n,S})}if(NET.host)wrap();for(const b of boats){if(!b.player){if(b.tag)b.tag.visible=false;continue}if(!b.tag||b.tag.who!==b.driver||b.tag.side!==b.side){if(b.tag)scene.remove(b.tag);b.tag=label(name(b),J&&police(b)?'#1d3f8a':PAINT[b.n][0]);b.tag.side=b.side;b.tag.who=b.driver;scene.add(b.tag)}const d=Math.hypot(b.x-you.x,b.z-you.z),s=clamp(d*.075,3.2,40);b.tag.visible=b.active&&d<(J&&b.side!==you.side?300:900);b.tag.scale.set(s*2.4,s*.6,1);b.tag.position.set(b.x,b.y+4.4+s*.35,b.z)}}
const hideTags=()=>{for(const b of boats)if(b.tag)b.tag.visible=false};
function label(t,c){const k=document.createElement('canvas');k.width=256;k.height=64;const g=k.getContext('2d');g.font='800 40px "Barlow Condensed","Arial Narrow",sans-serif';const w=Math.min(250,g.measureText(t).width+34);g.fillStyle=c;g.beginPath();g.roundRect(128-w/2,6,w,52,12);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.strokeStyle='#0009';g.lineWidth=5;g.textAlign='center';g.textBaseline='middle';g.strokeText(t,128,34);g.fillText(t,128,34);const x=new THREE.CanvasTexture(k);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.renderOrder=8;return s}

/* ---------- items ---------- */
const tellAll=m=>{if(NET.on&&state==='race')shout({t:'e',n:NET.n,...m})};
function happened(m){if(m.k==='wx')return heardWx(m.x);if(m.k==='js')return heardJail(m);if(state!=='race')return;const b=boats[m.i],by=boats[m.by];
  if(m.k==='crate'){const c=G.crates[m.j];if(c){c.off=5;c.m.visible=false}}
  else if(m.k==='use'&&b&&b.remote)thrown(b,m);
  else if(m.k==='hit'&&b&&b.remote&&ITEMS[m.w]){if(m.id){const s=G.shots.find(q=>q.id===m.id);if(s){scene.remove(s.m);G.shots.splice(G.shots.indexOf(s),1)}}if(m.w==='fish'&&G.fish){scene.remove(G.fish.m);G.fish=null}strike(b,m.w,by,m.d,null,true)}
  else if(m.k==='dodge'&&G.fish){tell(G.fish.by,name(G.fish.t)+' dodged the sturgeon');splash(G.fish.x,G.fish.z);scene.remove(G.fish.m);G.fish=null}}

/* ---------- the end ---------- */
function wrap(){if(!NET.host||NET.over||NET.hold||state!=='race'||pick.m===2||jb())return;const P=boats.filter(b=>b.active&&(b.human||b.player));if(P.some(b=>!b.done))return;NET.over=true;const n=NET.n;setTimeout(()=>{if(NET.on&&NET.n===n&&state==='race')endRace()},2600)}
function endRace(){if(!NET.host)return;if(J)return closeJail();const L=pick.m===2?[]:tally(boats.some(b=>b.active&&(b.human||b.player)&&!b.done));NET.over=true;NET.racing=false;NET.last=L;toAll({t:'over',n:NET.n,L});results(L);lobby()}
function results(L){if(L&&L.jb)return jailCard(L);if(state!=='race'&&state!=='count')return;state='over';NET.racing=false;hideTags();const who=r=>r[0]<NET.grid.length,P=L.filter(who),i=L.findIndex(r=>r[0]===NET.slot),W=P.length&&boats[P[0][0]];let h=!L.length?'<h2>Cruise over</h2>':won(i===0?'You win':!W?'Finished':L[0][0]===W.n?name(W)+' wins':name(W)+(W.human?' finish':' finishes')+' ahead',miles());
  if(L.length)h+=table(L,r=>r[0]===NET.slot?'me':who(r)?'them':'');const top=newPoints(L.filter(r=>r[0]===NET.slot&&r[2]));if(/^New/.test(top))h+='<p>'+top+'</p>';
  if(newBest)h+='<p>Your best time on this course.</p>';card(h+(NET.host?'':'<p>The host can start another race when everyone is ready.</p>'),NET.host?[['Race again',begin,1],['Back to the room',menu]]:[["I'm ready",flip,1],['Back to the room',menu]]);cardReady()}
function netPause(){if(!$('over').hidden){$('over').hidden=true;return}card('<h2>'+(J?'Round':'Race')+' menu</h2><p>The '+(J?'round':'race')+' keeps going for everyone.</p><p>'+(touch?'Use the lever for speed.':how(0)+'.')+'</p>',[['Back to the '+(J?'round':'race'),()=>$('over').hidden=true,1]].concat(NET.host?[['End the '+(J?'round':'race'),endRace]]:[],[['Leave the room',()=>shut('')]]))}

/* ---------- the room panel in the menu ---------- */
function roomUI(){const far=NET.mode===1||NET.on||NET.busy;$('room').hidden=!far;$('where').innerHTML=['This device','Different devices'].map((t,i)=>`<button data-i="${i}" aria-pressed="${far===!!i}">${t}</button>`).join('');$('menu').classList.toggle('guest',NET.guest());if(!far)return;
  const e=$('room'),key=[jb(),NET.on,NET.busy,NET.code,NET.msg,NET.me,JSON.stringify(NET.R),Object.keys(away).join(),NET.via].join('|');if(e.key===key)return;e.key=key;const typed=e.querySelector('input'),had=typed?typed.value:NET.link||'',msg=NET.msg?`<p class="fine" role="status">${NET.msg}</p>`:'';
  if(!NET.ok){e.innerHTML='<p class="fine">Racing from different devices works in the web version of this game: <a href="https://mrandersenkm-crypto.github.io/lake-roosevelt-regatta/" target="_blank" rel="noopener">mrandersenkm-crypto.github.io/lake-roosevelt-regatta</a></p>';return}
  if(!NET.on){e.innerHTML=NET.busy?msg+'<button class="lean" data-a="cancel">Cancel</button>':`${msg}<div class="two2"><button data-a="open" class="lean">Start a room</button><form><input aria-label="Room code" placeholder="Code" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="lean">Join</button></form></div>${msg?'':'<p class="fine">One person starts a room and shares the code. Up to six can race, or ten can play Jailbreak.</p>'}`;const i=e.querySelector('input');if(i)i.value=had;return}
  e.innerHTML=`<div class="code"><b aria-label="Room ${NET.code}">${NET.code}</b><button class="lean" data-a="copy">${touch&&navigator.share?'Send link':'Copy link'}</button><button class="lean" data-a="leave">Leave</button></div><ul>${NET.R.map((r,i)=>`<li style="--pc:${PAINT[r.c][0]}"><img alt="" src="${FACES[r.d]}"><span>${CHARS[r.d].name}<small>${[jb()?r.k?'Runner':'Police':BOATS[r.b].name,i===NET.me?'you':r.x||away[r.id]?'reconnecting':r.v?'relay':i?'':'host'].filter(Boolean).join(', ')}</small></span>${i?`<span class="tick" role="img" aria-label="${r.g?'Ready':'Not ready'}">${box_(r.g)}</span>`:''}</li>`).join('')}</ul>${msg||(NET.host&&NET.R.length<2?'<p class="fine">Waiting for others. They open the link or type the code. Keep this page on screen.</p>':NET.R.some(r=>r.v)?'<p class="fine">Relay means a slower connection to the host. Another network may help.</p>':'')}`}
$('room').addEventListener('submit',e=>{e.preventDefault();joinRoom(e.target.querySelector('input').value)});
$('room').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='open')openRoom();else if(a==='cancel'||a==='leave')shut('');else{const u=location.origin+location.pathname+'?room='+NET.code;if(touch&&navigator.share){navigator.share({title:'Lake Roosevelt Regatta',text:'Join my boat race. Room '+NET.code,url:u}).catch(()=>{});return}(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>b.textContent='Copied',()=>{b.textContent='Copy link';say_('Share this link: '+u)})}});
$('where').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;NET.mode=+b.dataset.i;if(NET.mode&&pick.m===4){pick.m=pick.rf;const c=pick.c;fixC();if(pick.c!==c)go2()}if(!NET.mode&&(NET.on||NET.busy))shut('');sel=0;if(!busy)reset();ui()});
addEventListener('pagehide',e=>{if((NET.on||NET.peer)&&!e.persisted){shout({t:'bye'});if(NET.peer)NET.peer.destroy()}});
{const q=new URLSearchParams(location.search).get('room');if(q&&NET.ok){NET.mode=1;NET.link=q.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);tab='crew';trail=[];
  /* a shared link joins by itself */ NET.auto=setInterval(()=>{if(state!=='menu')return;clearInterval(NET.auto);if(NET.link.length===4&&!NET.on&&!NET.busy)joinRoom(NET.link)},200)}}
