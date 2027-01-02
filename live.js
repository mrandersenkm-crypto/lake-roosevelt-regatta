/* Cruise uses the lake's real time of day and weather. The sun and moon are worked out from the date and place.
   The weather is one reading for each area from open-meteo.com, checked again every 15 minutes.
   Without a reading (no connection, or a page that may not contact other sites) it is calm with a few clouds. */
const live=()=>pick.m===2||!!OPEN,WXAGE=9e5,CALM={cloud:.12,wind:1.6,dir:225,rain:0,snow:0,vis:3e4,temp:null,deep:0,code:1,bolt:0};
const WX=new Map();let NOWW={...CALM},wxFrom='none',wxHost=null,wxAsk=0,wxBad=false,seaTo=null,skyAt=-1e9,LUX={el:20,day:1,moon:0};
const RAINY={51:.15,53:.25,55:.4,56:.2,57:.35,61:.35,63:.6,65:1,66:.4,67:.8,80:.4,81:.7,82:1,95:.8,96:.9,99:1},SNOWY={71:.35,73:.65,75:1,77:.25,85:.5,86:.9};
const wxK=()=>LK?'lake'+(LK.at/420|0):REG.k,HERE=()=>LK?{lat:48.3-(PZ(LK.at)+REG.oz)/111200,lon:-118.4+(PX(LK.at)+REG.ox)/(111320*Math.cos(48.3*Math.PI/180))}:({lat:REG.lat,lon:-118.4+(PX(PN>>1)+REG.ox)/(111320*Math.cos(48.3*Math.PI/180))});
/* turn one reading into the numbers the lake is drawn from */
function readWx(c){const n=(v,d)=>Number.isFinite(v)?v:d,code=n(c.weather_code,1)|0,rain=RAINY[code]||0,snow=SNOWY[code]||0,wind=n(c.wind_speed_10m,1.6),w=clamp(wind*.75+Math.max(wind,n(c.wind_gusts_10m,wind))*.25,0,30);let vis=n(c.visibility,3e4);if(code===45||code===48)vis=Math.min(vis,600);if(snow)vis=Math.min(vis,9000-7600*snow);if(rain)vis=Math.min(vis,24000-17000*rain);
  return{cloud:Math.max(clamp(n(c.cloud_cover,12)/100),rain||snow?.88:0),wind:w,dir:n(c.wind_direction_10m,225),rain,snow,vis:Math.max(150,vis),temp:n(c.temperature_2m,null),deep:Math.max(0,n(c.snow_depth,0)),code,bolt:code>=95?1:0}}
async function askWx(){if(OPEN)return;const k=wxK(),o=WX.get(k),now=Date.now();if((window.TEST&&!window.WXTEST)||wxHost||now<wxAsk||o&&now-o.at<WXAGE)return;wxAsk=now+12e4;wxBad=false;const h=HERE(),stop=new AbortController(),t=setTimeout(()=>stop.abort(),9000);
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${h.lat.toFixed(2)}&longitude=${h.lon.toFixed(2)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility,snow_depth&wind_speed_unit=ms`,{signal:stop.signal});if(!r.ok)throw 0;const j=await r.json();if(!j.current)throw 0;const first=!WX.has(k);WX.set(k,{at:Date.now(),w:readWx(j.current)});wxAsk=0;if(first&&wxK()===k&&live())easeIn=8;if(NET.host&&live())tellAll({k:'wx',x:packWx()})}catch(e){wxBad=true}finally{clearTimeout(t);if(state==='menu'&&live())ui()}}
/* the lake's real height at Grand Coulee Dam in feet, read every hour; the Army Corps of Engineers passes on the dam's own gauge. Full is 1,290. It is shown only: the shoreline in the game stays at full */
let LVL=null,lvlAsk=0;async function askLevel(){const now=Date.now();if(OPEN||window.TEST&&!window.WXTEST||now<lvlAsk)return;lvlAsk=now+3e5;const stop=new AbortController(),t=setTimeout(()=>stop.abort(),12000);
  try{const r=await fetch('https://cwms-data.usace.army.mil/cwms-data/timeseries?office=NWDP&unit=ft&name=GCL.Elev-Forebay.Inst.1Hour.0.CBT-REV&begin='+new Date(now-1728e5).toISOString(),{signal:stop.signal});if(!r.ok)throw 0;const q=((await r.json()).values||[]).filter(v=>Number.isFinite(v[1])&&v[1]>1200&&v[1]<1296).pop();if(q){LVL=q[1];lvlAsk=now+18e5}}catch(e){}finally{clearTimeout(t)}}
const lvlWords=()=>LVL===null?'':`<small>Water level ${LVL.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})} ft${innerWidth>620?', full is 1,290':''}</small>`;
/* the host's reading is used by everyone in the room, so the waves match */
const WK_=['cloud','wind','dir','rain','snow','vis','temp','deep','code','bolt'],packWx=()=>{const o=WX.get(wxK());return o?WK_.map(k=>o.w[k]===null?null:Math.round(o.w[k]*1000)/1000):null};
function heardWx(x){if(!NET.guest())return;wxHost=Array.isArray(x)&&x.length===WK_.length&&x.every((v,i)=>Number.isFinite(v)||WK_[i]==='temp')?Object.fromEntries(WK_.map((k,i)=>[k,x[i]])):null;if(wxHost)Object.assign(wxHost,{cloud:clamp(wxHost.cloud),wind:clamp(wxHost.wind,0,30),rain:clamp(wxHost.rain),snow:clamp(wxHost.snow),vis:clamp(wxHost.vis,150,1e5),deep:clamp(wxHost.deep,0,3)})}
/* what the weather should be: the reading, or the player's own choice with the real temperature and snow on the ground */
function goalWx(){if(OPEN)return OPENS.fair;const o=NET.guest()?wxHost&&{w:wxHost}:WX.get(wxK()),w=o?o.w:CALM;wxFrom=o?'live':'none';if(pick.lw===1)return{...w,cloud:.12,wind:1.6,rain:0,snow:0,vis:3e4,code:1,bolt:0};if(pick.lw===2)return{...w,cloud:1,wind:15.5,rain:w.temp!==null&&w.temp<0?0:.9,snow:w.temp!==null&&w.temp<0?.8:0,vis:7000,code:95,bolt:1};return w}

/* ---------- time, sun and moon ---------- */
const ZONE=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const lakeHour=t=>{const p=Object.fromEntries(ZONE.formatToParts(new Date(t)).map(q=>[q.type,+q.value]));return p.hour+p.minute/60+p.second/3600};
/* the moment being shown: now, or today at the hour the player picked, moving on from there */
let hourFrom=0;const lakeTime=()=>{const n=window.NOW||Date.now();return pick.lh<0||OPEN?n:n+(pick.lh-lakeHour(hourFrom||n))*36e5};
const clock12=h=>{const m=Math.floor(h*60+.01)%1440,a=m/60|0;return(a%12||12)+':'+String(m%60).padStart(2,'0')+(a<12?' AM':' PM')};
const RAD_=Math.PI/180,TILT=23.4397*RAD_;
const skyPos=(ra,dc,D,lat,lon)=>{const H=(280.16+360.9856235*D)*RAD_+lon*RAD_-ra,p=lat*RAD_;const el=Math.asin(Math.sin(p)*Math.sin(dc)+Math.cos(p)*Math.cos(dc)*Math.cos(H)),az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(p)-Math.tan(dc)*Math.cos(p))+Math.PI;return{el:el/RAD_,az:az/RAD_,v:V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))}};
const eq=(l,b)=>[Math.atan2(Math.sin(l)*Math.cos(TILT)-Math.tan(b)*Math.sin(TILT),Math.cos(l)),Math.asin(Math.sin(b)*Math.cos(TILT)+Math.cos(b)*Math.sin(TILT)*Math.sin(l))];
function sunMoon(t,lat,lon){const D=t/864e5-10957.5,M=(357.5291+.98560028*D)*RAD_,L=M+(1.9148*Math.sin(M)+.02*Math.sin(2*M)+102.9372+180)*RAD_,l=(218.316+13.176396*D)*RAD_,m=(134.963+13.064993*D)*RAD_,F=(93.272+13.22935*D)*RAD_;
  const s=skyPos(...eq(L,0),D,lat,lon),o=skyPos(...eq(l+6.289*RAD_*Math.sin(m),5.128*RAD_*Math.sin(F)),D,lat,lon);return{s,m:o,lit:(1-s.v.dot(o.v))/2}}

/* ---------- the sky at any hour ---------- */
/* sun height in degrees, then horizon, overhead, haze, sunlight, ground light, sun and sky strength */
const HOURS=[[-13,'#141d31','#070d1c','#101828','#8fa3c8','#10131a',0,.2],[-7,'#4a5674','#16244a','#2f3a55','#c9a08a','#1c2029',0,.3],[-2.5,'#dc9672','#2c4a86','#475a80','#ffb48c','#2c3038',.12,.44],[2.6,'#f3b87c','#3b62a0','#5b7196','#ffd2b4','#3c4048',.75,.58],[9,'#dccab4','#2f61ac','#92a7c4','#ffdfb8','#575349',1.75,.74],[27,'#b9cbdc','#2459ad','#9db5d0','#ffeacf','#6b6458',2.5,.85],[46,'#b0c7dc','#1d57ab','#9ab5d2','#fff2de','#736b5b',2.9,.9]].map(r=>[r[0],...r.slice(1,6).map(col),r[6],r[7]]);
/* three.js adds its fog after the film-style color step, so give it the color the sky ends up with */
function filmed(c,e){e/=.6;const r=c.r*e,g=c.g*e,b=c.b*e,f=v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081),x=f(.59719*r+.35458*g+.04823*b),y=f(.07600*r+.90834*g+.01566*b),z=f(.02840*r+.13383*g+.83777*b);return new THREE.Color(clamp(1.60475*x-.53108*y-.07367*z),clamp(-.10208*x+1.10813*y-.00605*z),clamp(-.00327*x-.07276*y+1.07602*z))}
function liveSky(){const h=HERE(),q=sunMoon(lakeTime(),h.lat,h.lon),W=NOWW,el=q.s.el;let i=0;while(i<HOURS.length-2&&el>HOURS[i+1][0])i++;const A=HOURS[i],B=HOURS[i+1],k=clamp((el-A[0])/(B[0]-A[0])),mix=j=>A[j].clone().lerp(B[j],k),num=j=>lerp(A[j],B[j],k);
  const day=el<-4?lerp(.05,.34,clamp((el+11)/7)):el<6?lerp(.34,1,(el+4)/10):1,night=sstep(-4.5,-12,el),cl=sstep(.35,1,W.cloud),gl=clamp(Math.max(W.rain,W.snow*.35,W.bolt,cl>.9?.22:0)),up=clamp(q.m.el/18),moon=night*q.lit*up*(1-.85*cl);
  let hor=mix(1),zen=mix(2),haze=mix(3),sc=mix(4),gr=mix(5),I=num(6),H=num(7);const g=(a,b)=>col(a).lerp(col(b),gl).multiplyScalar(day);
  hor.lerp(g('#a9b3ba','#8d979d'),cl*.93);zen.lerp(g('#7d8893','#3f4a55'),cl*.93);haze.lerp(g('#99a4ac','#7f8b92'),cl*.93);sc.lerp(col('#c4ccd2').multiplyScalar(.5+.5*day),cl*.9);gr.lerp(col('#55585a').multiplyScalar(day),cl*.6);I*=1-.84*cl;H*=1+.12*cl;
  if(W.deep>.005&&day>.1)gr.lerp(col('#aeb8c4').multiplyScalar(day),.55*clamp(W.deep/.08));
  /* by night the moon takes the sun's place as the light on the water and hills */
  let D=q.s.v;if(el<-7){D=q.m.el>1?q.m.v:V3(.3,.9,.2).normalize();sc=col('#a9bddd').multiplyScalar(.05+.4*moon);I=.5*moon;H=.2+.13*moon+.03*cl}
  /* in fog the hills fade into the same grey as the sky behind them */
  const fg=sstep(9000,900,W.vis),same=hor.clone().lerp(haze,.45);hor.lerp(same,fg);haze.lerp(same,fg);
  LUX={el,day,moon,night};U.uSun.value.copy(D);U.uSunT.value.copy(q.s.v);U.uMo.value.copy(q.m.v);U.uHor.value.copy(hor);U.uZen.value.copy(zen);U.uHaze.value.copy(haze);U.uSunC.value.copy(sc);scene.fog.color.copy(haze);
  U.uDusk.value=sstep(10,3,el)*sstep(-8,-2,el)*(1-cl);U.uNi.value=night;U.uDay.value=day;U.uMl.value=moon;U.uWx.value=W.cloud>.97?1:clamp(W.cloud*1.02);U.uGl.value=gl;U.uSn.value=clamp(W.deep/.07);
  const f=Math.max(.000125,1.5/W.vis);U.uFog.value=f;scene.fog.density=FOG0*f/.000125;U.uFg.value=fg;
  R.toneMappingExposure=lerp(1,1.9-.35*moon,night);scene.fog.color.lerp(filmed(haze,R.toneMappingExposure),fg);sun.color.copy(sc);if(el<-7)sun.color.set('#a9bddd');sun.intensity=I;hemi.color.copy(zen).lerp(col('#fff'),.55);hemi.groundColor.copy(gr);hemi.intensity=H;HEMI=H;fill.intensity=lerp(.16,.55,clamp(day*1.2));plantMat.color.set('#fff').lerp(col('#fff').multiplyScalar(2.6),U.uSn.value*.55);
  ENV.paint({zen:'#'+zen.getHexString(),hor:'#'+hor.getHexString(),k:Math.max(.1,day)})}
/* back to the fixed light the races use */
function plainSky(){U.uNi.value=U.uMl.value=U.uFg.value=U.uSn.value=0;U.uDay.value=1;U.uGl.value=1;U.uMo.value.set(0,-1,0);U.uSunT.value.set(0,1,0);waterU.uRip.value=.55;fill.intensity=.55;plantMat.color.set('#fff');SEA=STORM?1:0;LUX={el:20,day:1,moon:0,night:0}}

/* ---------- wind on the water ---------- */
/* wind in metres a second to sea: flat below 5, full storm seas at 15 */
const seaOf=w=>clamp((w-5)/10);
function liveSea(dt,now){const W=NOWW,want=seaOf(W.wind),a=W.dir*RAD_,dx=-Math.sin(a),dz=Math.cos(a),turned=seaTo?seaTo[0]*dx+seaTo[1]*dz<.8:true;
  /* the seas can only change direction while they are flat, or they would jump */
  if(now||!seaTo||SEA<=0&&turned){seaTo=[dx,dz];seaDir(dx,dz)}const to=turned&&!now&&seaTo&&SEA>0&&seaTo[0]*dx+seaTo[1]*dz<.8?0:want;SEA=now?to:SEA+clamp(to-SEA,-dt/25,dt/25);if(to===0&&SEA<.002)SEA=0;
  WIND=.1+clamp(W.wind/8)*1.15;waterU.uWind.value=WIND;waterU.uRip.value=lerp(.2,.55,clamp(W.wind/5));waterU.uSA.value.set(...ST.map(q=>q[2]*SEA));STORM=STORM?SEA>.4:SEA>.5}

/* ---------- lamps ---------- */
const lampU=Object.assign({uPx:{value:600},uOn:{value:0}},U),lampMat=new THREE.ShaderMaterial({uniforms:lampU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 l;varying vec3 vC;uniform float uPx,uFog,uOn;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float D=-m.z;gl_Position=projectionMatrix*m;gl_PointSize=clamp(l.w*uPx/D,2.5,70.);vC=l.rgb*uOn*exp(-pow(D*uFog,2.))*(1.-smoothstep(4000.,9000.,D));}`,
  fragmentShader:`varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)-.0067+smoothstep(.24,.1,d)*.8;if(a<.004)discard;gl_FragColor=vec4(vC*a,1.);`+END+`}`});
const WARM=[1,.72,.36],lampSet=L=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(q=>q.slice(0,3)),3));g.setAttribute('l',new THREE.Float32BufferAttribute(L.flatMap(q=>[...(q[4]||WARM),q[3]]),4));const p=new THREE.Points(g,lampMat);p.renderOrder=4;p.userData.lamp=1;return p};
let lampR=null,lampK='',LAMPS_=[];const beamM=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),d=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const v=y/127,w=.12+.42*v,u=(x/63-.5)/w,a=Math.max(0,1-u*u*1.1)*Math.min(1,v*7)*Math.pow(1-v,1.8),i=(y*64+x)*4;d.data[i]=255;d.data[i+1]=238;d.data[i+2]=205;d.data[i+3]=255*a}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=false;return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})})();
const beamG=(()=>{const g=new THREE.PlaneGeometry(46,74,1,1).rotateX(-Math.PI/2),u=g.attributes.uv;/* the near end is v=0 */for(let i=0;i<4;i++)u.setXY(i,u.getX(i),g.attributes.position.getZ(i)<0?1:0);return g.translate(0,0,-41)})();
/* running lights: red to port, green to starboard, white aft. Each hull has its own places, measured so both colors show from ahead, abeam and behind: x, y, z of the side lights, then y, z of the white one */
const NAVL={runabout:[1.5,1.4,-1,2.25,5],hydro:[2.1,.86,-1.5,2.52,4.8],jet:[1.56,1.36,-1.5,3.66,2.8],skiff:[1.54,1.36,-1,2.5,4.9],police:[1.33,3.44,-1,3.75,1.2],trawler:[1.3,3.7,-1,6.5,1]},
  navSet=(x,y,z,w,a)=>lampSet([[-x,y,z,w,[1,.07,.04]],[x,y,z,w,[.05,1,.25]],...(a?[[a[0],a[1],a[2],a[3],[.72,.69,.62]]]:[])]);
/* window and dock lights for the area, made once; boats, houseboats and ferries carry their own */
function lamps(){const on=live()?sstep(3,-5,LUX.el):0;lampU.uOn.value=on;lampMat.visible=on>0;beamM.opacity=on*(OPEN?.2:.34);const key=REG.k+(LK?LK.mv:'')+houses.length+(houses[0]?houses[0].o.x|0:0);if(on>0&&key!==lampK){lampK=key;if(lampR){scene.remove(lampR);lampR.geometry.dispose()}LAMPS_=[];const L=[],r=rng(11);for(const m of marks){const q=m.userData.lamps;if(!q)continue;m.updateMatrixWorld(true);if(m.userData.moves){if(!m.children.some(c=>c.userData.lamp))m.add(lampSet(q));continue}for(const p of q)if(!m.userData.home||r()<.62){const v=V3(...p).applyMatrix4(m.matrixWorld);L.push([v.x,v.y,v.z,p[3]])}}
    for(const h of houses)if(!h.g.children.some(c=>c.userData.lamp))h.g.add(lampSet([[2.6,3,3,3.2],[-2.6,3,3,3.2],[0,3.2,-6,3.4]]),navSet(2.95,4.1,-5.5,1.5));lampR=L.length?lampSet(L):null;if(lampR){lampR.frustumCulled=false;scene.add(lampR)}}
  if(lampR)lampR.visible=on>0;if(on>0)for(const f of ferries){/* a ferry runs either end first, so its side lights change over with its direction */if(!f.nav){f.nav=navSet(6.2,8.2,0,2.6);f.g.add(f.nav)}const r=f.g.rotation.y,d=(f.x-f.nx)*-Math.sin(r)+(f.z-f.nz)*-Math.cos(r);if(Math.abs(d)>.001)f.nav.rotation.y=d<0?Math.PI:0;f.nx=f.x;f.nz=f.z}for(const b of boats){if(b.beam)b.beam.visible=false;if(!b.active||!b.t)continue;if(on>0&&!b.beam){b.beam=new THREE.Mesh(beamG,beamM);b.beam.renderOrder=2;scene.add(b.beam)}if(on>0&&b.lampT!==b.t.id){if(b.lamp){b.mesh.remove(b.lamp);b.lamp.geometry.dispose()}const[x,y,z,sy,sz]=NAVL[b.t.id]||NAVL.runabout;b.lampT=b.t.id;b.mesh.add(b.lamp=navSet(x,y,z,.75,[0,sy,sz,.34]))}if(b.lamp){b.lamp.visible=on>0;b.lamp.position.y=b.body.position.y;b.beam.visible=on>0&&b.human!==false&&b.mesh.visible}}}

/* ---------- falling snow ---------- */
const FN=4200,flakeU=Object.assign({uOff:{value:V3()},uAm:{value:0},uPx:{value:600}},U),flakes=(()=>{const p=new Float32Array(FN*3),r=rng(5);for(let i=0;i<FN*3;i++)p[i]=r();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:flakeU,transparent:true,depthWrite:false,vertexShader:`uniform vec3 uOff;uniform float uPx,uAm,uT;varying float a;void main(){vec3 B=vec3(46.,24.,46.),s=vec3(sin(uT*1.1+position.x*40.),0.,cos(uT*.9+position.z*40.))*.5;vec3 q=mod(position*B+uOff+s-cameraPosition,B)-B*.5;float D=length(q);a=smoothstep(1.2,4.,D)*(1.-smoothstep(14.,23.,length(q.xz)))*step(fract(position.y*7.3+position.x),uAm);gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+q,1.);gl_PointSize=a<=0.?0.:clamp(.12*uPx/D,1.8,11.);}`,
    fragmentShader:`varying float a;uniform float uDay;void main(){float d=length(gl_PointCoord-.5);float f=smoothstep(.5,.15,d)*a*.85;if(f<.02)discard;gl_FragColor=vec4(vec3(.92,.95,1.)*(.16+.8*uDay),f);`+END+`}`}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);return m})();

/* ---------- each frame ---------- */
let easeIn=0;
function liveNow(){if(!live())return;hourFrom=window.NOW||Date.now();const g=goalWx();NOWW={...g};easeIn=0;liveSea(0,true);liveSky();skyAt=T;lampK=''}
function liveStep(dt){if(!live()||!REG){flakes.visible=false;if(lampU.uOn.value)lamps();return}askWx();askLevel();
  /* conditions drift toward the latest reading over about a minute, or a few seconds when the first one arrives */
  const g=goalWx(),k=1-Math.exp(-dt*(easeIn>0?.7:.04));easeIn=Math.max(0,easeIn-dt);for(const q of['cloud','wind','rain','snow','deep'])NOWW[q]+=(g[q]-NOWW[q])*k;NOWW.vis=1/lerp(1/NOWW.vis,1/g.vis,k);NOWW.dir=g.dir;NOWW.temp=g.temp;NOWW.code=g.code;NOWW.bolt=g.bolt;for(const q of['rain','snow'])if(!g[q]&&NOWW[q]<.02)NOWW[q]=0;
  liveSea(dt);if(T-skyAt>(easeIn>0?.12:1)||T<skyAt){skyAt=T;liveSky()}lamps();
  const s=NOWW.snow;flakes.visible=s>.02;if(flakes.visible){flakeU.uAm.value=s;const a=NOWW.dir*RAD_,w=Math.min(7,NOWW.wind*.6),o=flakeU.uOff.value;o.x=(o.x-Math.sin(a)*w*dt)%46;o.z=(o.z+Math.cos(a)*w*dt)%46;o.y=(o.y-1.5*dt)%24}
  /* nobody jumps off the cliff in the cold or the dark */
  for(const j of JUMP)if(LUX.el<0||NOWW.temp!==null&&NOWW.temp<14||NOWW.rain||NOWW.snow)j.g.visible=false}

/* ---------- words ---------- */
const PTS8=['north','northeast','east','southeast','south','southwest','west','northwest'],SAY={0:'clear',1:'mostly clear',2:'partly cloudy',3:'cloudy',45:'fog',48:'freezing fog',51:'light drizzle',53:'drizzle',55:'heavy drizzle',56:'freezing drizzle',57:'freezing drizzle',61:'light rain',63:'rain',65:'heavy rain',66:'freezing rain',67:'freezing rain',71:'light snow',73:'snow',75:'heavy snow',77:'snow grains',80:'light showers',81:'showers',82:'heavy showers',85:'snow showers',86:'heavy snow showers',95:'thunderstorm',96:'thunderstorm with hail',99:'thunderstorm with hail'};
function wxWords(short){const w=goalWx(),mph=Math.round(w.wind*2.237),known=wxFrom==='live',a=[];if(known&&w.temp!==null)a.push(Math.round(w.temp*1.8+32)+'°F');a.push(pick.lw===2?'stormy':pick.lw===1||!known?'calm':SAY[w.code]||'cloudy');if(known||pick.lw===2)a.push(mph<2?'no wind':'wind '+mph+' mph'+(short?'':' from the '+PTS8[Math.round(w.dir/45)%8]));if(!short&&known&&w.deep>.012)a.push(Math.max(1,Math.round(w.deep*39.4))+(Math.round(w.deep*39.4)>1?' inches':' inch')+' of snow on the ground');return a.join(', ')}
const liveClock=()=>clock12(lakeHour(lakeTime()));
function liveHud(H,mi){H.clock.innerHTML=liveClock()+`<small>${two()?`<b>${name(you)}</b>, ${LK?lakeWhere(mi,1):'mile '+mi}`:wxWords(true)}</small>`+(two()?'':`<small>${LK?lakeWhere(mi):`Mile ${mi} from the dam`}</small>`+lvlWords()+courseLine())}
function liveUi(){$('nowp').hidden=!live();if(!live())return;const w=wxWords(false);$('nowp').textContent=w[0].toUpperCase()+w.slice(1)+' on the lake.'+(wxFrom==='live'||pick.lw||!wxBad?'':' Live weather could not be reached, so it is calm for now.')}
