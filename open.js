/* The title screen. The camera looks at the sky, tilts down past the hills to the lake, and joins six boats running in a half circle,
   the player's own boat in front. Then the title and main menu appear. It uses the real sun, moon and stars for this moment, with fair weather.
   The page waits on the sky until someone presses something, because browsers keep sound off until then. The tilt then plays once, in time with
   the opening of the music, see music.js. */
const OPENS={hold:1.2,tilt:6.6,v:still?0:27,fair:{cloud:.3,wind:1.2,dir:225,rain:0,snow:0,vis:3e4,temp:null,deep:0,code:1,bolt:0}};
/* The boats run round a wide circle, so the scene never has to stop. Find open water for it near the start of the loaded course */
function openSpot_(){const mid=LK?LK.at:leg().a,A=solids.concat(ferries.map(f=>({x:f.x,z:f.z,r:60})));let best=null;
  for(let k=0;k<=30;k++){const c=along(clamp(mid+(k-(LK?15:3))*3,2,PN-3)*STEP);
    for(const R of[230,185,145,110]){if(best&&R<best.R-45)break;let ok=true;for(let j=0;j<28&&ok;j++){const a=j/28*6.2832,x=Math.cos(a),z=Math.sin(a);ok=sd(c.x+x*(R+50),c.z+z*(R+50))<-9&&sd(c.x+x*(R-24),c.z+z*(R-24))<-9}
      if(!ok||A.some(o=>{const d=Math.hypot(o.x-c.x,o.z-c.z);return d>R-34-o.r&&d<R+58+o.r}))continue;
      /* the best hills go behind the boats when the title appears, and the rest of the circle counts a little */
      const e=[];for(let j=0;j<24;j++){const a=j/24*6.2832,x=Math.cos(a),z=Math.sin(a);let m=0;for(let d=R+60;d<4200;d*=1.12)m=Math.max(m,(height(c.x+x*d,c.z+z*d)-3)/(d-R+18));e.push(m)}
      let v=-9,a0=0;for(let j=0;j<24;j++){const q=[-1,0,1,2].map(i=>e[(j+i+24)%24]),s=-Math.abs((q[0]+q[1]+q[2]+q[3])/4-.16)*6+Math.min(.12,Math.max(...q)-Math.min(...q))*2;if(s>v){v=s;a0=j/24*6.2832}}
      v+=R/230*.5+Math.min(.12,e.reduce((s,q)=>s+q,0)/24)*2;if(!best||v>best.v)best={v,x:c.x,z:c.z,a:a0,R};break}}
  if(!best){const c=along(mid*STEP);best={x:c.x,z:c.z,a:0,R:60,v:-9}}return best}
const openEnd=OPENS.hold+OPENS.tilt,openK=t=>{const u=clamp((t-OPENS.hold)/OPENS.tilt);return u*u*u*(u*(6*u-15)+10)};
/* the title appears just before the camera stops. The music has the band come in SONGS.title.go seconds after it starts, so the camera starts from here */
const openShow=(()=>{let t=0;while(openK(t)<.985)t+=.005;return t})(),openFrom=openShow-6;
function openStart(again){const e=$('title');OPEN={t:0,done:false,shown:false,pad:{}};const p=OPEN.p=openSpot_(),first=!again&&!still;OPEN.a=p.a-(first?openEnd-openFrom:0)*OPENS.v/p.R;setSky(pick.s);
  /* your own driver and boat lead; the others are all different */
  const ds=[pick.ds[0],...CHARS.map((_,i)=>i).filter(i=>i!==pick.ds[0])],lead=pick.bs[0],ts=[lead,...[5,1,4,2,3,0].filter(i=>i!==lead)],cs=[pick.cs[0],...PAINT.map((_,i)=>i).filter(i=>i!==pick.cs[0])];
  boats.forEach((b,i)=>{const on=i<6;b.active=b.mesh.visible=b.wake.m.visible=on;if(!on)return;b.driver=ds[i];b.human=i===0;b.c=cs[i];b.cheer=false;b.fit(ts[i]);Object.assign(b,{done:0,y:0,vy:0,st:0,roll:0,pitch:0,air:false,spin:0,on:false,boost:0,skill:1,h:0});b.wake.clear()});
  humans=[boats[0]];openSail(0);streamLand(humans,900);e.hidden=false;showTitle();pickItem(0);openHint();
  /* draw the last view once behind the loading screen, so nothing has to be prepared while the camera moves */
  OPEN.shown=true;OPEN.t=openEnd;const a=OPEN.a;OPEN.a=p.a;openSail(0);update(.016);draw(.016);OPEN.a=a;openSail(0);for(let i=0;i<6;i++)boats[i].wake.clear();OPEN.shown=false;if(first)OPEN.t=openFrom;OPEN.wait=!again;$('titlepress').hidden=again===true}
/* the first press: sound may start now, and the camera moves */
function openGo(){const o=OPEN;o.wait=false;o.since=performance.now();$('titlepress').hidden=true;audio();if(AC&&AC.state!=='running'&&!muted)AC.resume().catch(()=>{});for(let i=0;i<6;i++)boats[i].wake.clear()}
/* where each boat runs: metres ahead of the leader, and metres farther out */
const LINE=[[0,0],[-11,40],[-23,27],[-.5,38],[10.5,19],[-24,41]];
function openSail(dt){const o=OPEN,p=o.p,v=OPENS.v;if(!o.wait)o.a+=v/p.R*dt;LINE.forEach(([f,out],i)=>{const b=boats[i],w=Math.sin(T*.23+i*1.9),r=p.R+out+w*(i?1.1:.5),a=o.a+(f+Math.sin(T*.31+i*2.3)*(i?1.8:.7))/p.R,x=Math.cos(a),z=Math.sin(a),k=v*r/p.R,q={h:Math.atan2(z,-x),vx:-z*k,vz:x*k};
  Object.assign(b,q);if(dt)b.step(dt,v?.75:0,0,false,T);Object.assign(b,q,{x:p.x+x*r,z:p.z+z*r,air:false});b.y=wave(b.x,b.z,T)+.2;b.vy=0});
  /* the leader is close to the camera, so it gets a fuller plume */
  if(!o.wait)plume(boats[0],dt,950)}
function plume(b,dt,n_){const l=b.t.len*.42;if(OPENS.v&&dt)for(let i=Math.round(dt*n_);i>0;i--){const q=i%3?Math.random()*.25:Math.random(),s=i%2?1:-1,e=s*(1.1+q*.3),k=1-q*.75,g=b.vx*(.3+.3*Math.random()),vz=b.vz*(.3+.3*Math.random()),w=s*(2+3.5*Math.random());puff(b.x-b.fx*(l-q*7)-b.fz*e,b.y-.15,b.z-b.fz*(l-q*7)+b.fx*e,g-b.fz*w,1.5+5.6*Math.random()*k,vz+b.fx*w,(.45+Math.random()*1.5)*k)}}
/* called in place of the menu's camera */
function openCam(dt){const o=OPEN,p=o.p;
  /* follow the music while it plays, so a slow frame cannot put the picture behind it. Sound takes a moment to start, so give it up to half a second */
  if(!o.wait&&!o.shown&&songOn())o.t=Math.max(o.t,openFrom+songAt());else if(!o.wait&&!(o.t<=openFrom&&AC&&songReady()&&performance.now()-o.since<500))o.t+=dt;
  const k=openK(o.t),W=innerWidth,H=innerHeight,port=W<H;
  for(const g of gates)g.L.visible=g.R.visible=false;for(const l of logs)l.g.visible=false;for(const r of ramps)r.g.visible=false;for(const w of swells)for(const m of w.m)m.visible=false;
  /* enough light to see the boats and drivers after dark */fill.intensity=Math.max(fill.intensity,lerp(1.05,.55,clamp(LUX.day*1.3)));
  /* beside the leader, a little ahead of it, looking out across the others to the shore */
  const D=port?22.5:15.5,s=still?0:Math.sin(o.t*.17),x0=Math.cos(o.a),z0=Math.sin(o.a),f=(port?5:6.5)+s*1.6,x=p.x+x0*(p.R-D)-z0*f,z=p.z+z0*(p.R-D)+x0*f,y=(port?4.6:3.5)+(1-k)*7+wave(x,z,T)*.12,turn=port?-.23:-.36-s*.06,gx=x0*Math.cos(turn)-z0*Math.sin(turn),gz=z0*Math.cos(turn)+x0*Math.sin(turn),pitch=lerp(.98,port?-.045:-.02,k);
  cam.fov=port?58:42;cam.position.set(x,y,z);cam.lookAt(x+gx*Math.cos(pitch),y+Math.sin(pitch),z+gz*Math.cos(pitch));
  /* room for the menu: on the left, or below on an upright screen */
  if(port)cam.setViewOffset(W,H,0,H*.1,W,H);else cam.setViewOffset(W,H,-W*.13,0,W,H);cam.updateProjectionMatrix();
  if(!o.wait&&!o.shown&&o.t>=openShow){o.shown=true;$('title').classList.add('on');CHOICES[at_].focus({preventScroll:true})}
  /* controllers, see menu.js */menuPad();if(found().length!==o.nPad){o.nPad=found().length;openHint()}}

/* ---------- the main menu ---------- */
const CHOICES=[...document.querySelectorAll('#title [data-go]')];let at_=0;
function pickItem(i){at_=(i+CHOICES.length)%CHOICES.length;CHOICES.forEach((b,j)=>b.classList.toggle('at',j===at_));if(OPEN&&OPEN.shown)CHOICES[at_].focus({preventScroll:true})}
/* the words on the title that depend on what was chosen last */
function showTitle(){const r=REGIONS[pick.pc],b=BOATS[pick.bs[0]];$('titlequick').lastElementChild.textContent=innerWidth<innerHeight&&innerWidth<600?r.name.split(' to ')[0]+', '+r.mi+' miles':r.name+', '+r.mi+' miles';$('titlehouse').firstElementChild.src=FACES[pick.ds[0]]||'';$('titlehouse').querySelector('small').textContent=CHARS[pick.ds[0]].name+(innerWidth<600?'':', '+b.name.toLowerCase())}
function openHint(){const c=pads()[0]||found()[0],e=$('titlehint');e.hidden=touch&&!c;$('titlepress').firstElementChild.textContent=c?'Press any button':touch?'Tap to start':'Press any key';$('titlepress').lastElementChild.hidden=!c;e.textContent=c?(/057e|nintendo|switch|joy-?con/i.test(c.id)?'B':/054c|dualse|dualsh|playstation/i.test(c.id)?'X':'A')+' to select':'Arrows to move, Enter to select'}
/* a press while the camera is still moving skips to the title; after that it chooses the marked item */
function openNext(how){const o=OPEN;if(!o||o.done)return;if(o.wait){openGo();return}if(!o.shown){o.t=Math.max(o.t,openEnd);return}openLeave(how||CHOICES[at_].dataset.go)}
const covered=still?0:380,TAB_OF={far:'crew',boats:'boats',set:'set'},MODE_OF={cruise:2,mission:4,jail:5,quick:0};
function openLeave(how){const e=$('title');OPEN.done=true;audio();e.classList.add('off');setTimeout(async()=>{OPEN=null;SAIL=null;const was=pick.m,c=pick.c;trail=[];
  NET.mode=0;tab=TAB_OF[how]||'race';if(how in MODE_OF)pick.m=MODE_OF[how];else if(how==='race'||how==='far'&&pick.m===4)pick.m=pick.rf;
  fixC();const load=c!==pick.c;if(was!==pick.m)save();
  if(load)$('titlewait').hidden=false;if(load&&how==='quick')await go2();else{reset(true);if(load)go2()}
  $('titlewait').hidden=true;if(how==='quick'&&!failed)start();else{$('menu').hidden=false;showView()}
  e.classList.remove('on','off');e.classList.add('gone');setTimeout(()=>{e.hidden=true;e.classList.remove('gone')},still?0:450)},covered)}
/* back from a menu screen to the title */
function toTitle(){if(OPEN||NET.on||NET.busy||busy||state!=='menu'||$('menu').hidden||!$('over').hidden)return;const e=$('title');e.hidden=false;e.classList.remove('on','gone');void e.offsetWidth;e.classList.add('off');setTimeout(()=>{$('menu').hidden=true;NET.mode=0;openStart(true);setTimeout(()=>e.classList.remove('off'),60)},covered)}
CHOICES.forEach((b,i)=>{b.addEventListener('pointerenter',()=>pickItem(i));b.addEventListener('focus',()=>{if(at_!==i)pickItem(i)})});
$('title').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(OPEN&&!OPEN.shown)openNext();else if(b)openNext(b.dataset.go)});
addEventListener('keydown',e=>{if(!OPEN||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='Tab'&&OPEN.shown)return;e.preventDefault();e.stopImmediatePropagation();const d=DIRS[e.code];if(OPEN.shown&&d)step_(d);else if(!e.repeat&&(!OPEN.shown||/^(Enter|NumpadEnter|Space)$/.test(e.code)))openNext()},true);
