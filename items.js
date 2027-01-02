/* Goofy race: crates, thrown things, and what they do to boats. */
const goofy=()=>pick.m===3, rivals=()=>pick.m===0||pick.m===3;
const ITEMS={
  apples:{name:'Apples',n:3,by:'an apple'},cooler:{name:'Beach cooler',n:1,by:'a cooler'},net:{name:'Fishing net',n:1,by:'a fishing net'},
  tube:{name:'Tow tube',n:1,by:'a tow tube'},fish:{name:'Sturgeon',n:1,by:'a sturgeon'},wave:{name:'Dam release',n:1,by:'the big wave'}};
/* chance of each item by place in the race: front, middle, back */
const ODDS=[{apples:2,cooler:1,net:4,tube:4},{apples:4,cooler:4,net:2,tube:2,fish:1.5,wave:.7},{apples:2,cooler:3,net:.5,tube:.5,fish:3,wave:3}];
const ICON={
  apples:'<circle cx="24" cy="38" r="14" fill="#d9281e"/><circle cx="42" cy="36" r="13" fill="#e8492f"/><circle cx="34" cy="24" r="13" fill="#c81f18"/><path d="M34 13q2-7 8-8" stroke="#5a3a1c" stroke-width="3" fill="none"/><path d="M36 9q8-5 12 1-7 5-12-1z" fill="#4e9a3c"/>',
  cooler:'<rect x="8" y="24" width="48" height="28" rx="3" fill="#d9381e"/><rect x="6" y="15" width="52" height="11" rx="3" fill="#fff"/><path d="M18 15V8h28v7" stroke="#cfd6d6" stroke-width="4" fill="none"/><rect x="28" y="22" width="8" height="8" fill="#cfd6d6"/>',
  net:'<circle cx="32" cy="32" r="23" fill="#14606e"/><path d="M14 20l36 26M12 32l28 21M22 12l32 23M50 18L14 44M53 30L25 53M40 11L11 32" stroke="#f1e6c8" stroke-width="2.4"/><g fill="#f28a1e"><circle cx="32" cy="9" r="5"/><circle cx="52" cy="22" r="5"/><circle cx="51" cy="44" r="5"/><circle cx="32" cy="55" r="5"/><circle cx="12" cy="44" r="5"/><circle cx="12" cy="21" r="5"/></g>',
  tube:'<g transform="rotate(-18 32 32)"><rect x="16" y="20" width="42" height="11" rx="5.5" fill="#f6b91a"/><rect x="16" y="33" width="42" height="11" rx="5.5" fill="#e0a312"/><circle cx="15" cy="25.5" r="6.5" fill="#d8281e"/><circle cx="15" cy="38.500" r="6.500" fill="#d8281e"/></g>',
  fish:'<path d="M4 34q12-11 32-9 8 1 14 5l10-11-2 13 3 8-11-4q-14 9-32 5Q8 39 4 34z" fill="#77858a"/><path d="M8 36q16 6 40-1-16 9-32 6-6-2-8-5z" fill="#e6e2d6"/><path d="M20 26l4-5 4 4 4-5 4 5 4-4 3 6z" fill="#55636a"/><circle cx="13" cy="33" r="2.4" fill="#111"/>',
  wave:'<path d="M2 52q8-36 34-38 18 0 22 14-12-7-19 1-6 9 6 23z" fill="#2b8fa8"/><path d="M12 32Q22 12 40 13q16 2 18 15-8-9-19-6-12-3-27 10z" fill="#fff"/><path d="M2 52h60v6H2z" fill="#14606e"/>'};
const G={crates:[],shots:[],bits:[],fish:null};

/* ---------- models ---------- */
const qTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),paint=()=>{g.fillStyle='#d99a45';g.fillRect(0,0,128,128);g.fillStyle='#b87a2e';for(let i=1;i<4;i++)g.fillRect(0,i*32-2,128,4);g.strokeStyle='#7d4c18';g.lineWidth=14;g.strokeRect(7,7,114,114);g.fillStyle='#fff6df';g.strokeStyle='#7d4c18';g.lineWidth=9;g.font='800 92px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('?',64,68);g.fillText('?',64,68)};paint();const t=new THREE.CanvasTexture(c);document.fonts.load('800 92px "Barlow Condensed"').then(()=>{paint();t.needsUpdate=true}).catch(()=>{});t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t,emissive:'#3a2508'})})();
const netTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.strokeStyle='#f6ecd0';g.lineWidth=5;g.beginPath();g.arc(128,128,122,0,7);g.clip();for(let i=-256;i<512;i+=26){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.moveTo(i+256,0);g.lineTo(i,256);g.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,emissive:'#443c28'})})();
const MAKE={
  apple(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.85,14,10),phong('#d6231a',90,'#aa8888'));b.scale.y=.9;g.add(b,bx(.1,.5,.1,'#5a3a1c',0,.95,0),bx(.5,.06,.28,'#4e9a3c',.3,1.05,0));return g},
  cooler(){const g=new THREE.Group();g.add(bx(3,1.6,2,phong('#d9381e'),0,0,0),bx(3.2,.5,2.2,phong('#ffffff'),0,1,0),bx(.18,.9,.18,'#cfd6d6',-1.2,1.6,0),bx(.18,.9,.18,'#cfd6d6',1.2,1.6,0),bx(2.6,.18,.18,'#cfd6d6',0,2,0));return g},
  net(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CircleGeometry(4.6,24).rotateX(-Math.PI/2),netTex);m.position.y=.22;m.renderOrder=4;g.add(m);for(let i=0;i<9;i++){const a=i/9*6.283,s=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),phong('#f28a1e'));s.position.set(Math.cos(a)*4.6,.3,Math.sin(a)*4.6);g.add(s)}return g},
  tube(){const g=new THREE.Group(),Y=phong('#f6b91a',90,'#999'),D=phong('#d8281e',90,'#999');for(const k of[-1,1]){const a=new THREE.Mesh(new THREE.CapsuleGeometry(.72,4.2,6,14),Y);a.rotation.x=Math.PI/2;a.position.set(k*.78,.1,.3);const n=new THREE.Mesh(new THREE.SphereGeometry(.78,14,10),D);n.scale.z=1.5;n.position.set(k*.78,.2,-2.3);g.add(a,n)}const s=bx(.5,.35,3.6,'#d8281e',0,.75,.4);g.add(s);return g},
  fish(){const g=new THREE.Group(),P=[[0,-3.6],[.16,-3.2],[.42,-2.4],[.72,-1.2],[.8,0],[.66,1.3],[.4,2.5],[.18,3.3],[0,3.4]].map(p=>new THREE.Vector2(...p)),b=new THREE.Mesh(new THREE.LatheGeometry(P,12).rotateX(Math.PI/2),phong('#6f7f86',60)),u=new THREE.Mesh(new THREE.LatheGeometry(P,12).rotateX(Math.PI/2).scale(.93,.9,.97),phong('#ece7d9',40));u.position.y=-.13;g.add(b,u);
    for(let i=0;i<8;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,4),lam('#4f5d64'));c.position.set(0,.86-Math.abs(i-3)*.055,-1.9+i*.55);g.add(c)}
    const fin=(p,x,y,z,ry=0)=>{const s=new THREE.Shape(p.map(q=>new THREE.Vector2(...q))),m=new THREE.Mesh(new THREE.ShapeGeometry(s),lam('#55656c'));m.material.side=THREE.DoubleSide;m.position.set(x,y,z);m.rotation.y=-Math.PI/2+ry;g.add(m);return m};
    fin([[0,0],[1.9,1.9],[1.2,.3],[1.1,-.8]],0,0,3);fin([[0,0],[.9,1.1],[1.1,0]],0,.5,1.5);for(const k of[1,-1]){const m=fin([[0,0],[1.5,-.1],[1,.7]],k*.6,-.2,-1.4);m.rotation.set(-Math.PI/2,0,k>0?-.4:Math.PI+.4);const e=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),phong('#fff'));e.position.set(k*.42,.2,-2.6);const q=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),lam('#111'));q.position.set(k*.53,.22,-2.68);g.add(e,q)}
    return g},
  wave(){const W=30,D=13,q=new THREE.PlaneGeometry(W,D,24,16).rotateX(-Math.PI/2),p=q.attributes.position,c=new Float32Array(p.count*3),A=col('#1f7f95'),B=col('#ffffff'),k=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=Math.pow(Math.cos(x/W*Math.PI),.6)||0,y=4.3*t*Math.exp(-(((z-1-Math.abs(x)*.12)/(z<1?2.1:3.6))**2));p.setY(i,y-.25);k.copy(A).lerp(B,sstep(2.3,3.9,y+vn(x,z)*1.2));c.set([k.r,k.g,k.b],i*3)}q.setAttribute('color',new THREE.BufferAttribute(c,3));q.computeVertexNormals();return new THREE.Mesh(q,new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:'#889',side:THREE.DoubleSide,transparent:true,opacity:.93}))}};
const crateG=new THREE.BoxGeometry(3,3,3),bitG=new THREE.BoxGeometry(.45,.45,.45);
function bits(x,y,z,c,n=9){for(let i=0;i<n;i++){const m=new THREE.Mesh(bitG,lam(c));m.position.set(x,y+1,z);scene.add(m);G.bits.push({m,vx:rnd(9),vy:5+Math.random()*7,vz:rnd(9),t:1.1})}}
const splash=(x,z,n=26,p=1)=>{for(let i=0;i<n;i++)puff(x+rnd(1.5),.2,z+rnd(1.5),rnd(7)*p,(4+Math.random()*7)*p,rnd(7)*p,1)};

/* ---------- setting up and clearing ---------- */
function clearItems(){for(const c of G.crates)scene.remove(c.m);for(const s of G.shots)scene.remove(s.m);for(const b of G.bits)scene.remove(b.m);if(G.fish)scene.remove(G.fish.m);
  for(const b of boats){if(b.waveM)scene.remove(b.waveM);if(b.fishM)b.mesh.remove(b.fishM);Object.assign(b,{item:null,n_:0,lift:0,roll_:0,spin:0,slow:0,fish:0,surge:0,inv:0,waveM:null,fishM:null,spinA:0,think:0,mod:1,hits:0,taken:0})}Object.assign(G,{crates:[],shots:[],bits:[],fish:null});each(()=>slot())}
function layCrates(){const S=[];let p=leg().a*STEP+60;for(const g of gates){S.push((p+g.s)/2);p=g.s}
  S.forEach((s,i)=>{if(!i)s+=30;for(const k of[-1,0,1]){const q=along(s,lineOff(s)+k*13);if(sd(q.x,q.z)>-7)continue;const m=new THREE.Mesh(crateG,qTex);scene.add(m);G.crates.push({m,x:q.x,z:q.z,s,off:0})}})}

/* ---------- getting hit ---------- */
function struck(b,by,what){b.streak=0;if(b.human)withYou(b,()=>{you.taken++;note(by&&by!==b?name(by)+' got you with '+what:'You hit '+what);you.shake=.9;you.streak=0;seeRumble(b,.9,320)});if(by&&by.human&&by!==b)withYou(by,()=>{you.hits++;note('You got '+name(b)+' with '+what)})}
const tell=(b,m)=>{if(b&&b.human)withYou(b,()=>note(m))};
function strike(b,kind,by,dir=1,id=null,told=false){if(!b.active||b.remote&&!told||!told&&(b.inv>T||b.surge>0))return false;if(!told)tellAll({k:'hit',i:b.n,w:kind,by:by?by.n:-1,d:dir,id});const near=nearH(b.x,b.z,200);let dur=1.5;
  if(kind==='apples'){dur=.6;const k=dir*15;b.vx+=-b.fz*k-b.vx*.3;b.vz+=b.fx*k-b.vz*.3;b.spin=b.spin0=.6;b.turns=1;bits(b.x,b.y,b.z,'#e8492f',7);if(near)splat()}
  if(kind==='cooler'){b.spin=b.spin0=1.5;b.turns=2;b.vx*=.6;b.vz*=.6;b.vy+=4;bits(b.x,b.y,b.z,'#bfe6f2',14);if(near){thud(22);slide(700,240,.7)}}
  if(kind==='net'){b.slow=dur=3;if(near)slide(300,120,.5)}
  if(kind==='tube'){b.vy=13;b.air=true;b.y+=.5;dur=1.4;if(near)boing()}
  if(kind==='fish'){dur=2.6;b.fish=2.6;if(b.fishM)b.mesh.remove(b.fishM);b.vx*=.35;b.vz*=.35;b.vy-=5;const f=b.fishM=MAKE.fish();f.position.set(0,1.9,.3);f.rotation.y=Math.PI/2;b.mesh.add(f);splash(b.x,b.z,50,1.4);if(near){thud(30);splat()}}
  if(kind==='wave'){dur=.8;const k=dir*20;b.vx+=-b.fz*k;b.vz+=b.fx*k;b.vy+=6;b.spin=b.spin0=.8;b.turns=1}
  b.inv=T+dur+(b.human?5:2.2);struck(b,by,ITEMS[kind].by);return true}

/* tell the other devices what was thrown, and show what they threw */
function sent(b,k,tgt){if(!NET.on)return;const s=G.shots[G.shots.length-1];s.id=NET.slot+'-'+(++NET.seq);tellAll({k:'use',i:b.n,w:k,id:s.id,g:tgt?tgt.n:-1,p:[s.x,s.y,s.z,s.vx||0,s.vy||0,s.vz||0].map(r2)})}
function thrown(b,m){const k=m.w;if(k==='wave'){b.surge=4;if(b.waveM)scene.remove(b.waveM);b.waveM=MAKE.wave();scene.add(b.waveM);if(nearH(b.x,b.z,300))slide(90,260,1.4);return}
  if(k==='fish'){const t=boats[m.g];if(!t)return;if(G.fish)scene.remove(G.fish.m);const q=MAKE.fish();scene.add(q);G.fish={m:q,by:b,t,s:m.s,lat:m.lat,age:0,leap:0};if(t.human)withYou(t,()=>note(name(b)+' sent a sturgeon after you'));return}
  if(!ITEMS[k]||!m.p||!m.p.every(Number.isFinite))return;const p=m.p,still=k==='net'||k==='tube',q=MAKE[k==='apples'?'apple':k]();scene.add(q);G.shots.push(still?{k,m:q,id:m.id,by:b,x:p[0],z:p[2],y:0,still:1,t:45,arm:T+.8,r:k==='net'?5.6:4}:{k,m:q,id:m.id,tgt:boats[m.g]||null,by:b,x:p[0],y:p[1],z:p[2],vx:p[3],vy:p[4],vz:p[5],t:k==='apples'?3:4.2,r:k==='apples'?3.3:3.9});if(!still)seeIncoming(boats[m.g],b,ITEMS[k].by)}
/* ---------- using an item ---------- */
const place_=b=>1+boats.filter(o=>o.active&&o!==b&&o.s>b.s).length;
function give(b){const p=place_(b),O=ODDS[p===1?0:p<5?1:2];let e=Object.entries(O).filter(([k])=>k!=='fish'||(!G.fish&&!boats.some(o=>o.item==='fish')));let r=Math.random()*e.reduce((a,x)=>a+x[1],0);for(const[k,w]of e){r-=w;if(r<=0){b.item=k;break}}b.item=b.item||'apples';b.n_=ITEMS[b.item].n;b.think=T+1+Math.random()*2.5;b.held=T;if(b.human){beep(990,.12);withYou(b,()=>slot())}}
function useItem(b,back,tgt){if(!b.item||b.roll_>0||b.spin>0||b.done)return;const k=b.item,fx=b.fx,fz=b.fz;
  if(k==='apples'||k==='cooler'){const sp=(k==='apples'?92:78)*Math.max(1,SPD*.95);if(b.human){tgt=tgt||b.lock;if(tgt)back=(tgt.x-b.x)*fx+(tgt.z-b.z)*fz<0;else back=back||false}let dx=back?-fx:fx,dz=back?-fz:fz;
      let bd=tgt?1e9:130,aim=tgt;for(const o of tgt?[tgt]:boats){if(o===b||!o.active||(!tgt&&o.inv>T+.5))continue;const rx=o.x-b.x,rz=o.z-b.z,l=Math.hypot(rx,rz);if(l>bd||l<3)continue;const t=l/sp*1.3,ax=rx+(o.vx-b.vx*0)*t*.75,az=rz+(o.vz)*t*.75,al=Math.hypot(ax,az)||1;if(tgt||(rx*(back?-fx:fx)+rz*(back?-fz:fz))/l>.955){bd=l;aim=o;const e=b.human?0:rnd(.09);dx=ax/al-az/al*e;dz=az/al+ax/al*e}}
      const m=MAKE[k==='apples'?'apple':'cooler']();scene.add(m);const f=Math.max(0,b.v)*(back?0:.55),v=back?55*SPD:sp;G.shots.push({k,tgt,m,by:b,x:b.x+dx*5,z:b.z+dz*5,y:b.y+2,vx:dx*(v+f),vz:dz*(v+f),vy:k==='apples'?4:3,t:k==='apples'?3:4.2,r:k==='apples'?3.3:3.9});sent(b,k,tgt);seeIncoming(aim,b,ITEMS[k].by);if(b.human)slide(420,900,.16)}
  else if(k==='net'||k==='tube'){const m=MAKE[k]();scene.add(m);G.shots.push({k,m,by:b,x:b.x-fx*9,z:b.z-fz*9,y:0,still:1,t:45,arm:T+.8,r:k==='net'?5.6:4});sent(b,k);if(b.human)beep(240,.15)}
  else if(k==='fish'){const L=boats.filter(o=>o.active&&o!==b&&!o.done).sort((a,c)=>c.s-a.s),t=L.find(o=>o.s>b.s)||L[0];if(!t)return;const m=MAKE.fish();scene.add(m);if(G.fish)scene.remove(G.fish.m);G.fish={m,by:b,t,s:b.s+(t.s>b.s?14:-14),lat:b.lat,age:0,leap:0};tellAll({k:'use',i:b.n,w:k,g:t.n,s:r2(G.fish.s),lat:r2(b.lat)});tell(b,'The sturgeon is after '+(t.human&&!two()?'you':name(t)));slide(180,520,.5)}
  else{b.surge=4;b.waveM=MAKE.wave();scene.add(b.waveM);tellAll({k:'use',i:b.n,w:k});if(b.human)withYou(b,()=>big('Dam release'));slide(90,260,1.4);thud(30)}
  if(--b.n_<=0)b.item=null;else b.think=T+.5;if(b.human)withYou(b,()=>slot())}

/* ---------- each step ---------- */
function simItems(dt){
  for(const b of boats){if(!b.active)continue;
    if(b.roll_>0){b.roll_-=dt;if(b.roll_<=0)give(b);else if(b.human)withYou(b,()=>slot(Object.keys(ITEMS)[(T*14|0)%6]))}
    b.mod=(b.slow>0?.5:1)*(b.fish>0?.42:1)*(b.surge>0?1.62:1);b.slow=Math.max(0,b.slow-dt);
    if(b.fish>0){b.fish-=dt;if(b.fishM)b.fishM.rotation.set(0,Math.PI/2+Math.sin(T*17)*.5,Math.sin(T*23)*.35);if(b.fish<=0&&b.fishM){b.mesh.remove(b.fishM);b.fishM=null;splash(b.x-b.fz*3,b.z+b.fx*3,20)}}
    if(b.surge>0){b.surge-=dt;for(const o of boats)if(o!==b&&o.active){const rx=o.x-b.x,rz=o.z-b.z,q=rx*-b.fz+rz*b.fx,f=rx*b.fx+rz*b.fz;if(Math.abs(q)<11&&f>-9&&f<7)strike(o,'wave',b,q>=0?1:-1)}if(b.surge<=0){scene.remove(b.waveM);b.waveM=null;splash(b.x-b.fx*6,b.z-b.fz*6,60,1.4)}}
    if(!b.human&&b.item&&b.roll_<=0&&T>b.think&&!b.done){const old=T-b.held>9,rel=boats.filter(o=>o!==b&&o.active&&!o.done).map(o=>({d:(o.s-b.s)/SPD,l:Math.abs(o.lat-b.lat),o}));let go=false,back=false;
      if(b.item==='apples'||b.item==='cooler'){const a=rel.some(r=>r.d>9&&r.d<105&&r.l<9+r.d*.16),c=!a&&rel.some(r=>r.d<-6&&r.d>-40&&r.l<6);go=a||c||old;back=c}
      else if(b.item==='net'||b.item==='tube')go=old||rel.some(r=>r.d<-10&&r.d>-75&&r.l<16);else go=place_(b)>1||old;if(go)useItem(b,back)}}
  // crates
  for(const c of G.crates){if(c.off>0){c.off-=dt;if(c.off<=0)c.m.visible=true;continue}for(const b of boats)if(b.active&&!b.remote&&!b.done&&Math.abs(b.s-c.s)<40&&Math.hypot(b.x-c.x,b.z-c.z)<4.3&&b.y<5){c.off=5;c.m.visible=false;tellAll({k:'crate',i:b.n,j:G.crates.indexOf(c)});if(nearH(c.x,c.z,150))bits(c.x,.5,c.z,'#c98a3a',8);if(!b.item&&!(b.roll_>0)){b.roll_=.9;if(b.human)beep(740,.1)}else if(b.human)beep(300,.06);break}}
  // things in flight and things floating
  G.shots=G.shots.filter(s=>{s.t-=dt;let gone=s.t<=0;if(!s.still){s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt;s.vy-=(s.k==='apples'?9:22)*dt;
        if(s.tgt&&s.tgt.active){const rx=s.tgt.x-s.x,rz=s.tgt.z-s.z,l=Math.hypot(rx,rz),v=Math.hypot(s.vx,s.vz),t=Math.min(.6,l/v);let a=Math.atan2(rx+s.tgt.vx*t,rz+s.tgt.vz*t)-Math.atan2(s.vx,s.vz);a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.7)s.tgt=null;else{a=clamp(a,-2.4*dt,2.4*dt);const c=Math.cos(a),n=Math.sin(a),x=s.vx;s.vx=x*c+s.vz*n;s.vz=s.vz*c-x*n;if(s.y>s.tgt.y+2.5)s.vy-=20*dt;else if(s.tgt.y>s.y+2&&l<40)s.vy+=40*dt}}const w=wave(s.x,s.z,T)+.7;if(s.y<w){s.y=w;s.vy=s.k==='apples'?4.5:7;puff(s.x,.3,s.z,rnd(2),5,rnd(2),.9);puff(s.x,.3,s.z,rnd(3),4,rnd(3),.8)}
        if(sd(s.x,s.z)>1)gone=true;for(const f of ferries)if(Math.hypot(f.x-s.x,f.z-s.z)<17){gone=true;if(nearH(f.x,f.z,400))honk();tell(s.by,'The ferry honks at you')}
        for(const h of houses)if(Math.hypot(h.o.x-s.x,h.o.z-s.z)<8){gone=true;tell(s.by,'Someone on the houseboat yells "Hey!"')}}
      if(!gone)for(const b of boats){if(!b.active||b.remote||(b===s.by&&(s.still?T<s.arm:true)))continue;if(b.y>s.y+4)continue;if(Math.hypot(b.x-s.x,b.z-s.z)<s.r){const side=(s.x-b.x)*-b.fz+(s.z-b.z)*b.fx>0?-1:1;if(strike(b,s.k,s.by===b?null:s.by,side,s.id))gone=true;else if(!s.still)gone=true;break}}
      if(gone){scene.remove(s.m);if(!s.still)bits(s.x,s.y,s.z,s.k==='apples'?'#e8492f':'#ffffff',5)}return!gone});
  // the sturgeon follows the channel to its target, then jumps
  const F=G.fish;if(F){const t=F.t;F.age+=dt;if(!t.active||(t.done&&!F.leap)||F.age>45){scene.remove(F.m);G.fish=null}
    else if(F.leap){F.leap+=dt/.95;const k=Math.min(1,F.leap);F.x=lerp(F.x0,t.x,k);F.z=lerp(F.z0,t.z,k);F.y=lerp(-.5,t.y+1.6,k)+Math.sin(k*Math.PI)*9;if(k>=1){strike(t,'fish',F.by);scene.remove(F.m);G.fish=null}}
    else{const gap=t.s-F.s,dir=gap>=0?1:-1,v=Math.max(88*SPD,Math.abs(t.v)+30);F.s+=dir*Math.min(Math.abs(gap),v*dt);F.lat+=clamp(((Math.abs(gap)<90?t.lat:lineOff(F.s))-F.lat)*3*dt,-1.2,1.2);const p=along(F.s,F.lat);F.x=p.x;F.z=p.z;F.h=p.h+(dir<0?Math.PI:0);F.y=wave(p.x,p.z,T)-.55;if(Math.random()<.5)puff(F.x,.1,F.z,rnd(2),2.5,rnd(2),.7);
      if(Math.abs(gap)<270&&!F.warn){F.warn=1;F.safe=0}
      if(F.warn){if(t.human){if(!(F.beep>T)){F.beep=T+clamp(Math.abs(gap)/270,.18,.8);beep(980,.07);tell(t,'Sturgeon coming. Pass close to a buoy')}}
        if(!t.remote)for(const g of gates)if(Math.abs(g.s-t.s)<20)for(const b of[g.L,g.R])if(Math.hypot(b.position.x-t.x,b.position.z-t.z)<9.5&&(t.human||Math.random()<.03))F.safe=1;
        if(F.safe){tellAll({k:'dodge'});tell(t,'You lost the sturgeon');if(F.by!==t)tell(F.by,name(t)+' dodged the sturgeon');splash(F.x,F.z);beep(1200,.2);scene.remove(F.m);G.fish=null;return}
        if(Math.abs(gap)<16&&t.inv<=T&&!(t.surge>0)){F.leap=.001;F.x0=F.x;F.z0=F.z;splash(F.x,F.z,30);slide(300,1100,.6)}}}}
}
function drawItems(dt){for(const c of G.crates){const v=c.off<=0&&nearH(c.x,c.z,900);c.m.visible=v;if(v){c.m.position.set(c.x,wave(c.x,c.z,T)+1.5+Math.sin(T*2+c.x)*.25,c.z);c.m.rotation.set(.12,T*1.1+c.z,.1)}}
  for(const s of G.shots){if(s.still){s.y=wave(s.x,s.z,T);s.m.position.set(s.x,s.y+(s.k==='tube'?.5:0),s.z);s.m.rotation.y=T*.4}else{s.m.position.set(s.x,s.y,s.z);s.m.rotation.set(T*9,Math.atan2(-s.vx,-s.vz),s.k==='cooler'?T*5:0)}}
  if(G.fish){const F=G.fish;F.m.position.set(F.x,F.y,F.z);if(F.leap){const h=Math.atan2(-(F.t.x-F.x0),-(F.t.z-F.z0));F.m.rotation.set((.5-F.leap)*1.9,h,Math.sin(T*20)*.3,'YXZ')}else F.m.rotation.set(0,F.h+Math.sin(T*9)*.16,0)}
  for(const b of boats){const up=b.waveM?Math.min(1,(4-b.surge)*2.5,b.surge*1.8):0;b.lift+=((up>0?up*3.7:0)-b.lift)*Math.min(1,dt*9);b.mesh.position.y+=b.lift}
  for(const b of boats)if(b.waveM){b.waveM.position.set(b.x-b.fx*.8,wave(b.x,b.z,T)-.3-4*(1-Math.min(1,(4-b.surge)*2.5,b.surge*1.8)),b.z-b.fz*.8);b.waveM.rotation.y=b.h;for(let i=0;i<4;i++){const k=(i%2?1:-1)*(4+Math.random()*9);puff(b.x-b.fz*k,3.4-Math.abs(k)*.12,b.z+b.fx*k,b.vx*.8+rnd(3),3+Math.random()*4,b.vz*.8+rnd(3),1.1)}}
  G.bits=G.bits.filter(b=>{b.t-=dt;b.vy-=20*dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.position.z+=b.vz*dt;b.m.rotation.x+=dt*9;b.m.rotation.y+=dt*7;if(b.t<=0||b.m.position.y<-1){scene.remove(b.m);return false}return true})}

/* ---------- the item box, sounds, controls ---------- */
function slot(show){const e=you.el.item;e.hidden=!goofy();const k=show||you.item||'',key=k+(show?'r':you.n_||'');if(key===e.key)return;e.key=key;e.innerHTML=k?`<svg viewBox="0 0 64 64">${ICON[k]}</svg>`+(show?'':`<span>${ITEMS[k].name}${you.n_>1?' x'+you.n_:''}</span>`):'<span>Hit a crate</span>';e.style.opacity=k?1:.65}
const lockName=b=>b.lock?name(b.lock):'';
function tone(type,f0,f1,d,v=.25,at=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(E.m);o.start(t);o.stop(t+d)}
const slide=(a,b,d)=>tone('sine',a,b,d,.35),splat=()=>{thud(9);tone('triangle',260,70,.18,.4)},boing=()=>{for(let i=0;i<5;i++)tone('triangle',i%2?520-i*50:240,i%2?240:560-i*50,.13,.4,i*.12)};
function honk(){if(!AC)return;for(const f of[174,220,277]){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter(),t=AC.currentTime;o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.value=900;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.setValueAtTime(.16,t+.9);g.gain.linearRampToValueAtTime(.001,t+1.15);o.connect(l).connect(g).connect(E.m);o.start(t);o.stop(t+1.2)}}
const fire=(p,back)=>{const b=humans[p];if(b&&goofy()&&state==='race'&&!b.auto)useItem(b,back||!!K[p].d)};
