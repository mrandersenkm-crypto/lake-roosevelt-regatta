/* The opening: the camera looks at the sky, tilts down past the hills to the lake, and stops on six boats in a half circle, where the title appears.
   It uses the real sun, moon and stars for this moment, with fair weather. It plays once each time the page is opened. */
const OPENS={hold:1.2,tilt:6.6,fair:{cloud:.3,wind:1.2,dir:225,rain:0,snow:0,vis:3e4,temp:null,deep:0,code:1,bolt:0}};
/* open water near the start of the loaded course, facing the best hills */
function openSpot_(){const mid=LK?LK.at:leg().a,A=[];for(const s of solids)A.push(s);for(const f of ferries)A.push({x:f.x,z:f.z,r:50});for(const r of ramps)A.push({x:r.x,z:r.z,r:14});for(const w of swells){const p=along(w.s,w.o);A.push({x:p.x,z:p.z,r:70})}let best=null;
  const wet=(x,z,m)=>sd(x,z)<-m;
  for(let k=0;k<=24;k++){const i=clamp(mid+(k-(LK?12:2))*3,2,PN-3),c=along(i*STEP);if(!wet(c.x,c.z,40)||A.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<o.r+62))continue;
    for(let j=0;j<32;j++){const h=j/32*Math.PI*2,fx=-Math.sin(h),fz=-Math.cos(h);let ok=true,shore=0;for(let d=-110;d<=140&&ok;d+=25)ok=wet(c.x+fx*d,c.z+fz*d,d<-60?14:24);if(!ok||A.some(o=>{const x=o.x-c.x,z=o.z-c.z,u=x*fx+z*fz;return u>-130&&u<170&&Math.abs(x*fz-z*fx)<o.r+45}))continue;
      /* how high the skyline stands, across the picture */
      let sum=0,lo=9,hi=0;for(let q=-3;q<=3;q++){const a=h+q*.17,gx=-Math.sin(a),gz=-Math.cos(a);let e=0;for(let d=150;d<4200;d*=1.09){const y=height(c.x+gx*d,c.z+gz*d);if(q===0&&!shore&&y>0)shore=d;e=Math.max(e,(y-5)/d)}sum+=e;lo=Math.min(lo,e);hi=Math.max(hi,e)}
      const m=sum/7,v=-Math.abs(m-.13)*6+Math.min(hi-lo,.12)*3-(shore?Math.max(0,300-shore)/300+Math.max(0,shore-1500)/2500:1);if(!best||v>best.v)best={v,x:c.x,z:c.z,h,m,shore}}}
  if(!best){const c=along(mid*STEP);best={x:c.x,z:c.z,h:c.h,v:-9}}return best}
function openStart(){const e=$('title');OPEN={t:0,fast:still,done:false,shown:false};const p=OPEN.p=openSpot_();
  setSky(pick.s);OPEN.f=[-Math.sin(p.h),-Math.cos(p.h)];
  boats.forEach((b,i)=>{const on=i<6;b.active=b.mesh.visible=b.wake.m.visible=on;if(!on)return;b.driver=i;b.human=true;b.fit([5,0,1,2,3,4][i]);b.cheer=false;b.done=0});openPlace();humans=[boats[0]];
  streamLand(humans,900);e.hidden=false;$('opengo').textContent=touch?'Tap to start':'Click or press any key to start';
  /* draw the last view once behind the loading screen, so nothing has to be prepared while the camera moves */
  OPEN.shown=true;OPEN.t=OPENS.hold+OPENS.tilt;update(.016);draw(.016);OPEN.shown=false;if(!OPEN.fast)OPEN.t=0}
/* upright screens get a deeper, narrower half circle so that all six boats fit */
function openPlace(){const p=OPEN.p,[fx,fz]=OPEN.f,k=clamp((innerWidth/innerHeight-.5)/1.1),rx=lerp(8.6,18.5,k),rz=lerp(25,17,k);OPEN.w=innerWidth/innerHeight;OPEN.D=lerp(37,27.5,k);OPEN.y=lerp(11,6.6,k);
  /* the last boats in the row are the nearest, and the trawler is the tallest, so it goes to the back */
  [2,0,4,1,5,3].forEach((s,i)=>{const b=boats[i],a=(s-2.5)/2.5*1.42,x=p.x+fx*Math.cos(a)*rz-fz*Math.sin(a)*rx,z=p.z+fz*Math.cos(a)*rz+fx*Math.sin(a)*rx,tx=p.x-fx*OPEN.D*.75-x,tz=p.z-fz*OPEN.D*.75-z;Object.assign(b,{x,z,h:Math.atan2(-tx,-tz),vx:0,vz:0,vy:0,st:0,th:0,air:false});b.track(true);b.wake.clear()})}
/* called in place of the menu's camera */
function openCam(dt){const o=OPEN,[fx,fz]=o.f,p=o.p;o.t+=dt;if(Math.abs(o.w-innerWidth/innerHeight)>.02)openPlace();const u=clamp((o.t-OPENS.hold)/OPENS.tilt),k=u*u*u*(u*(6*u-15)+10),port=innerWidth<innerHeight;
  for(const g of gates)g.L.visible=g.R.visible=false;for(const l of logs)if(Math.hypot(l.x-p.x,l.z-p.z)<90)l.g.visible=false;
  /* enough light to see the boats and drivers after dark */fill.intensity=Math.max(fill.intensity,lerp(1.05,.55,clamp(LUX.day*1.3)));
  const s=still?0:Math.sin(Math.max(0,o.t-OPENS.hold-OPENS.tilt)*.1)*2.2,x=p.x-fx*o.D-fz*s,z=p.z-fz*o.D+fx*s,y=o.y+(1-k)*7+wave(x,z,T)*.15,pitch=lerp(.98,port?.03:.055,k);
  cam.clearViewOffset();cam.fov=port?62:46;cam.position.set(x,y,z);cam.lookAt(x+fx*Math.cos(pitch),y+Math.sin(pitch),z+fz*Math.cos(pitch));if(s)cam.rotateY(s*.02);cam.updateProjectionMatrix();
  if(!o.shown&&k>.985){o.shown=true;$('title').classList.add('on')}
  const pr=found().some(g=>[...g.buttons].some(down));if(pr&&!o.pr)openNext();o.pr=pr}
/* the first press skips to the title, the next goes to the menu */
function openNext(){const o=OPEN,e=$('title');if(!o||o.done)return;const end=OPENS.hold+OPENS.tilt;if(!o.shown){o.t=Math.max(o.t,end);return}
  o.done=true;audio();e.classList.add('off');setTimeout(()=>{OPEN=null;reset(true);$('menu').hidden=false;ui();e.classList.remove('on');setTimeout(()=>e.remove(),still?0:450);$('go').focus({preventScroll:true})},still?0:380)}
$('title').addEventListener('click',openNext);
addEventListener('keydown',e=>{if(OPEN&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();openNext()}},true);
