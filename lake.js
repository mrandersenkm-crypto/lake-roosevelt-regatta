/* The whole lake, for Cruise: 104 miles from Grand Coulee Dam to Marcus in one piece, with the arms.
   A light map of the full valley loads once. Detailed squares, 4.8 km on a side, are fetched around the boat and dropped again behind it:
   land every 6 m (i_jh.png), trees every 10 m (i_jt.png) and ground color every 5 m (i_jc.jpg). Every position is measured from one point, so nothing moves when squares come and go. */
const LS=4800,LH=800,LMX=-48000,LMZ=-51600,DIR='lake/';
const LANDINGS=[['rc',47.93551,-118.93503],['r',47.92141,-118.62566],['r',47.9163,-118.54865],['r',47.83004,-118.40624],['rc',47.8152,-118.33016],['r',47.87624,-118.46804],['rc',47.90964,-118.311],['rc',47.89741,-118.17443],['r',48.28846,-118.14527],['c',48.28595,-118.14195],['r',48.27639,-118.15276],['r',48.12956,-118.22535],['c',48.12587,-118.2299],['r',48.37554,-118.16788],['r',48.49473,-118.19762],['r',48.51413,-118.14881],['c',48.55999,-118.1521],['c',48.59174,-118.11812],['c',48.60188,-118.123],['r',48.66639,-118.06517],['c',48.6689,-118.05791],['c',48.67818,-118.11654],['c',47.94904,-118.86641],['c',47.8681,-118.49978],['c',47.93617,-118.3458],['c',48.03942,-118.35453],['c',48.05465,-118.30074],['c',48.06394,-118.25402],['c',48.29717,-118.14638],['c',48.4455,-118.2146],['c',48.4528,-118.2219],['c',47.94113,-118.21845],['c',47.94641,-118.24469],['r',48.6106,-118.12044],['c',48.04016,-118.67004]];
/* landmarks shared with the race areas; each is built when every one of its points has its detailed land */
const SITES=[['dam',[47.956,-118.9815],[47.9525,-118.9728]],['keller',[47.93376,-118.6915],[47.9265,-118.693]],['jonesbay',[47.9206,-118.5823],[47.925,-118.594]],['white',[47.8766,-118.4958]],['fort',[47.8531,-118.3449],[47.9054,-118.3209],[47.9083,-118.316]],['kettle',[48.598,-118.1227],[48.6264,-118.1238]],['gifford',[48.2779,-118.1456]]].concat(LANDINGS.map((q,i)=>['L'+i,[q[1],q[2]]]));
/* phones and tablets have less memory: they keep ground color at half the detail, and let go of the lake when leaving it */
const LIGHT=KEEP<5,SQ=LIGHT?480:960;
async function smaller(m,w,h){if(m.width<=w)return m;const c=makeCanvas(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(m,0,0,w,h);if(m.close)m.close();return createImageBitmap(c)}
let LD=null,LP=null;const ck_=(i,j)=>i*1000+j;
/* one detailed square, or null; remembers the last one asked for because questions come in runs */
let sqK=1e9,sqV=null;const sq=(i,j)=>{const k=ck_(i,j);if(k!==sqK){sqK=k;sqV=LK.set.get(k)||null}return sqV};
function u16(m,u,v){const i=u|0,j=v|0,k=j*m.w+i,a=u-i,b=v-j,o=m.o,p=o[k],q=o[k+1],r=o[k+m.w],s=o[k+m.w+1];if(!p||!q||!r||!s)return NaN;return lerp(lerp(p,q,a),lerp(r,s,a),b)/8+200-393.2}
function fineY(x,z){const i=Math.floor(x/LS),j=Math.floor(z/LS),c=sq(i,j);return c?u16(c.h,(x-i*LS)/6,(z-j*LS)/6):NaN}
function lakeGround(x,z){let y=fineY(x,z);if(y===y)return y;const m=LK.mid,u=(x-LMX-15)/30,v=(z-LMZ-15)/30;if(u>=0&&v>=0&&u<m.w-1&&v<m.h-1){y=u16(m,u,v);if(y===y)return y}return farY(x,z)}
function lakeCanopy(x,z){const i=Math.floor(x/LS),j=Math.floor(z/LS),c=sq(i,j);if(c)return[c.t,(x-i*LS)/10,(z-j*LS)/10];const u=(x-LMX)/60,v=(z-LMZ)/60;if(inG(LK.trees,u,v))return[LK.trees,u,v];return[TF,clamp((x+REG.ox+66000)/240,0,TF.w-1.01),clamp((z+REG.oz+82800)/240,0,TF.h-1.01)]}
const sdIn=(S,x,z,c)=>{const u=(x-S.OX)/c-.5,v=(z-S.OZ)/c-.5;if(u<0||v<0||u>=S.GW-1||v>=S.GH-1)return 60;const i=u|0,j=v|0,a=u-i,b=v-j,k=j*S.GW+i,o=S.SD;return lerp(lerp(o[k],o[k+1],a),lerp(o[k+S.GW],o[k+S.GW+1],a),b)};
/* distance to shore: exact near the boat, rougher beyond. The map stops a little north of Marcus */
function lakeSd(x,z){const b=LK.box,e=-46400-z+60;if(x>b[0]+400&&z>b[1]+400&&x<b[2]-400&&z<b[3]-400)return Math.max(e,sdIn(LK.S,x,z,CELL));return Math.max(e,sdIn(LK.co,x,z,60))}
/* the part of each shoreline ring inside a box */
function clipRings(R,[x0,z0,x1,z1]){const cut=(p,ax,v,sg)=>{const o=[];for(let i=0,n=p.length;i<n;i+=2){const a=[p[i],p[i+1]],b=[p[(i+2)%n],p[(i+3)%n]],A=(a[ax]-v)*sg>=0,B=(b[ax]-v)*sg>=0;if(A)o.push(a[0],a[1]);if(A!==B){const t=(v-a[ax])/(b[ax]-a[ax]);o.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)}}return o};
  const out=[];for(const r of R){let p=r;for(const[a,v,s]of[[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){p=cut(p,a,v,s);if(p.length<6)break}if(p.length>=6)out.push(p)}return out}
/* ---------- loading ---------- */
const lakeData=()=>LD?Promise.resolve(LD):LP||(LP=lakeFetch().finally(()=>{LP=null}));
async function lakeFetch(){const jP=fetch(DIR+'lake.json').then(r=>{if(!r.ok)throw Error('lake');return r.json()}),pic=bytes(DIR+'mid.jpg').then(b=>createImageBitmap(new Blob([b],{type:'image/jpeg'}),{imageOrientation:'none'})).then(m=>LIGHT?smaller(m,1012,1200):m);
  const[j,co,mid,trees,c2]=await Promise.all([jP,jP.then(j=>job('shore',{rings:j.rings,CELL:60,box:j.win})),bytes(DIR+'mid.png').then(buf=>job('raws',{buf,n:2})),canopy(DIR+'midt.png'),pic,farMaps()]);
  const has=new Set();for(let i=0;i<j.chunks.length;i+=2)has.add(ck_(j.chunks[i],j.chunks[i+1]));
  const t2=new THREE.Texture(c2);t2.flipY=false;t2.colorSpace=THREE.SRGBColorSpace;t2.anisotropy=8;t2.needsUpdate=true;
  const tx=new THREE.FramebufferTexture(3*SQ,3*SQ);tx.flipY=false;tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.magFilter=THREE.LinearFilter;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.anisotropy=8;
  return LD={j,co,mid,trees,has,c2,t2,tx,tH:halfTex(mid.half,mid.W,mid.H),set:new Map(),busy:new Map(),up:[],slot:new Map(),back:new Map(),mv:0,sites:new Map(),segs:new Map(),box:null,S:null,cen:null,at:6,spot:null,spots:j.spots,fail:0}}
function square(L,i,j){const k=ck_(i,j);if(L.set.has(k))return Promise.resolve();let p=L.busy.get(k);if(p)return p;const f=DIR+i+'_'+j;
  p=Promise.all([bytes(f+'h.png').then(buf=>job('raw',{buf})),canopy(f+'t.png'),bytes(f+'c.jpg').then(b=>createImageBitmap(new Blob([b],{type:'image/jpeg'}),{imageOrientation:'none'})).then(m=>smaller(m,SQ,SQ))]).then(([h,t,c])=>{L.busy.delete(k);L.set.set(k,{i,j,h,t,c});sqK=1e9;
    /* land already drawn here from the light map is drawn again */
    if(LK===L){for(const[q,o]of tiles){const[a,b]=q.split(',').map(Number);if(o.l<3&&a*TILE<(i+1)*LS&&(a+1)*TILE>i*LS&&b*TILE<(j+1)*LS&&(b+1)*TILE>j*LS)o.l=-1}lastT='';if(inWin(L,i,j))L.up.push([i,j])}});
  L.busy.set(k,p);p.catch(()=>{L.busy.delete(k);L.fail=performance.now()+4000});return p}
const inWin=(L,i,j)=>L.cen&&Math.abs(i-L.cen[0])<2&&Math.abs(j-L.cen[1])<2;
const rectD=(i,j,x,z)=>Math.hypot(Math.max(0,i*LS-x,x-(i+1)*LS),Math.max(0,j*LS-z,z-(j+1)*LS));
const around=(L,x,z,r)=>{const o=[];for(let i=Math.floor((x-r)/LS);i<=Math.floor((x+r)/LS);i++)for(let j=Math.floor((z-r)/LS);j<=Math.floor((z+r)/LS);j++){const d=rectD(i,j,x,z);if(d<r&&L.has.has(ck_(i,j)))o.push([d,i,j])}return o.sort((a,b)=>a[0]-b[0])};
/* exact shoreline for the nine squares around a point */
async function shoreline(L,ci,cj){const box=[(ci-1)*LS-960,(cj-1)*LS-960,(ci+2)*LS+960,(cj+2)*LS+960],near=clipRings(L.j.rings,box.map((v,i)=>v+(i<2?-200:200))),S=await job('shore',{rings:near,CELL,box});return{S,box,near,cen:[ci,cj]}}
function useShore(L,q){if(L.tSD)L.tSD.dispose();L.S=q.S;L.box=q.box;L.near=q.near;L.cen=q.cen;({SD,OX,OZ,GW,GH}=q.S);L.tSD=halfTex(q.S.half,GW,GH);waterU.uSD.value=L.tSD;waterU.uO.value.set(OX,OZ,GW*CELL,GH*CELL);SHOREP=null;
  L.rect=[(q.cen[0]-1)*LS,(q.cen[1]-1)*LS,3*LS,3*LS];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)L.up.push([q.cen[0]+i,q.cen[1]+j])}
/* color squares are laid into one wrapped picture, three by three */
const m3=v=>((v%3)+3)%3,lakeCv=(()=>{const c=document.createElement('canvas');c.width=c.height=SQ;return c})(),atP=new THREE.Vector2();
function lay(L){const q=L.up.shift();if(!q)return;const[i,j]=q;if(!inWin(L,i,j))return;const c=L.set.get(ck_(i,j)),k=m3(i)+','+m3(j),id=i+','+j+(c?'c':'m');if(L.slot.get(k)!==id){L.slot.set(k,id);let im=c&&c.c;
    if(!im){const g=lakeCv.getContext('2d');g.imageSmoothingEnabled=true;const a=L.c2.width/97200,b=L.c2.height/115200;g.drawImage(L.c2,(i*LS-LMX)*a,(j*LS-LMZ)*b,LS*a,LS*b,0,0,SQ,SQ);im=lakeCv}
    R.copyTextureToTexture(atP.set(m3(i)*SQ,m3(j)*SQ),{image:im,isTexture:true},L.tx)}
  if(!L.up.length)PH.uE1.value.set(...L.rect)}
/* distant hills in 12 km blocks, made as they come into range */
function hills(L,x,z,all){for(const[k,b]of L.back){const d=Math.hypot(b.position.x+6000-x,b.position.z+6000-z);b.visible=d<33000;if(d>42000){scene.remove(b);b.geometry.dispose();L.back.delete(k)}}
  const ci=Math.floor(x/12000),cj=Math.floor(z/12000);let best=null;for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){if(L.back.has(i+','+j))continue;const d=Math.hypot(i*12000+6000-x,j*12000+6000-z);if(d>32000)continue;if(all)hillBlock(L,i,j);else if(!best||d<best[0])best=[d,i,j]}if(best)hillBlock(L,best[1],best[2])}
function hillBlock(L,bi,bj){const n=48,st=250,m=n+1,p=new Float32Array(m*m*3),q=new Float32Array(m*m*3),w=new Float32Array(m*m),x0=bi*12000,z0=bj*12000,H=new Float32Array((m+2)*(m+2));for(let j=-1;j<=m;j++)for(let i=-1;i<=m;i++)H[(j+1)*(m+2)+i+1]=farY(x0+i*st,z0+j*st);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const k=j*m+i,h=(j+1)*(m+2)+i+1,a=H[h-1]-H[h+1],b=H[h-m-2]-H[h+m+2],l=Math.hypot(a,2*st,b);p.set([i*st,H[h]-16,j*st],k*3);q.set([a/l,2*st/l,b/l],k*3);const[t,u,v]=[TF,clamp((x0+i*st+REG.ox+66000)/240-.5,0,TF.w-1.01),clamp((z0+j*st+REG.oz+82800)/240-.5,0,TF.h-1.01)];w[k]=grid4(t,u,v)}
  if(!hillBlock.ix){const ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*m+i;ix.push(k,k+m,k+1,k+1,k+m,k+m+1)}hillBlock.ix=new THREE.Uint16BufferAttribute(ix,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('wood',new THREE.BufferAttribute(w,1));g.setAttribute('shore',new THREE.BufferAttribute(new Float32Array(m*m),1));g.setIndex(hillBlock.ix);g.computeBoundingSphere();const o=new THREE.Mesh(g,backMat);o.position.set(x0,0,z0);scene.add(o);L.back.set(bi+','+bj,o)}
/* ---------- places ---------- */
const nearIdx=(j,x,z)=>{let b=1e18,k=6;for(let i=6;i<j.path.length/2-14;i++){const d=(j.path[2*i]-x)**2+(j.path[2*i+1]-z)**2;if(d<b){b=d;k=i}}return k};
/* a place to start: x, z and heading. From a cove the boat points toward the main channel */
function spotOf(j,i){const q=j.spots[i];if(!q)return null;const k=q[7],dx=j.path[2*k]-q[5],dz=j.path[2*k+1]-q[6],d=Math.hypot(dx,dz);const h=d>250?Math.atan2(-dx,-dz):Math.atan2(-(j.path[2*k+8]-j.path[2*k]),-(j.path[2*k+9]-j.path[2*k+1]));return[q[5],q[6],Math.round(h*100)/100]}
const nearSpot=(L,x,z)=>{let b=1e18,k=0;L.spots.forEach((q,i)=>{const d=(q[3]-x)**2+(q[4]-z)**2;if(d<b){b=d;k=i}});return[k,Math.sqrt(b)]};
const lakeSpot=()=>LK&&LK.spot?LK.spot.map((v,i)=>Math.round(v*(i<2?1:100))/(i<2?1:100)):pick.lx,lakeMoved=()=>!LK||!LK.spot||!!pick.lx&&Math.hypot(pick.lx[0]-LK.spot[0],pick.lx[1]-LK.spot[1])>60;
const mileOf=k=>Math.round(REG.mi[clamp(k,0,PN-1)|0]);
function lakeList(){if(!LK)return'<p class="fine">Loading the whole lake</p>';const s=LK.spot,o=nearSpot(LK,s[0],s[1]),on=LK.spots.findIndex((q,i)=>q[2]&&Math.hypot(q[5]-s[0],q[6]-s[1])<250);
  return'<p class="fine">Choose where to start, or tap the map. The whole lake is open.</p>'+(on<0?`<button class="wide" data-i="-1" aria-pressed="true">Where you left off<small>Near ${LK.spots[o[0]][0]}, mile ${mileOf(LK.at)}</small></button>`:'')+LK.spots.map((q,i)=>q[2]?`<button data-i="${i}" aria-pressed="${on===i}">${q[0]}<small>${Math.hypot(REG.path[2*q[7]]-q[5],REG.path[2*q[7]+1]-q[6])>2600?'Spokane arm':'Mile '+mileOf(q[7])}</small></button>`:'').join('')}
const lakeFrom=()=>{if(!LK)return'The whole lake';const s=LK.spot;return'From near '+LK.spots[nearSpot(LK,s[0],s[1])[0]][0]};
function lakePick(i){if(!LK||i<0)return;pick.lx=spotOf(LK.j,i)}
const lakeDots=()=>LK?LK.spots.map((q,i)=>q[2]?`<circle cx="${q[3]+REG.ox}" cy="${q[4]+REG.oz}" r="1300" fill="#fff"/>`:'').join('')+`<circle cx="${LK.spot[0]+REG.ox}" cy="${LK.spot[1]+REG.oz}" r="2500" fill="#d9381e" stroke="#fff" stroke-width="900"/>`:'';
$('map').addEventListener('click',e=>{if(!live()||!LK||busy||NET.guest())return;const m=$('map').getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),k=nearIdx(LK.j,p.x-REG.ox,p.y-REG.oz),j=LK.j.path;pick.lx=[j[2*k],j[2*k+1],Math.round(Math.atan2(-(j[2*k+8]-j[2*k]),-(j[2*k+9]-j[2*k+1]))*100)/100];changed();save();go2()});
/* ---------- going to a place, from the menu ---------- */
async function loadLake(ok){const L=await lakeData();if(ok&&!ok())return false;let s=pick.lx;if(!Array.isArray(s)||s.length!==3||!s.every(Number.isFinite)||s[0]<L.j.win[0]||s[0]>L.j.win[2]||s[1]<-46000||s[1]>L.j.win[3])s=spotOf(L.j,Math.max(0,L.spots.findIndex(q=>q[0]==='Jones Bay')));
  const ci=Math.floor(s[0]/LS),cj=Math.floor(s[1]/LS),[q]=await Promise.all([!L.cen||L.cen[0]!==ci||L.cen[1]!==cj?shoreline(L,ci,cj):null,...around(L,s[0],s[1],2600).map(a=>square(L,a[1],a[2]))]);if(ok&&!ok())return false;
  if(LK!==L){for(const t of tiles.values())dropTile(t);tiles.clear();queue=[];clearMarks();if(back){scene.remove(back);back.geometry.dispose();back=null}LK=L;NOWR=null;if(LIGHT)dropRaces();REG={k:'lake',ox:L.j.ox,oz:L.j.oz,path:L.j.path,mi:L.j.mi,places:[],win:L.j.win,rings:[],lat:48.3,down:false};PN=L.j.path.length/2;sqK=1e9;L.slot.clear();L.sites.clear();L.segs.clear();L.up=[];
    const w=spot(47.8954,-118.5444);WS=[w.x,w.z];U.uWS.value.set(...WS);U.uJR.value.set(2860-10000-REG.ox,2600+44200-REG.oz);PH.uOff.value.set(REG.ox,REG.oz);PH.uC1.value=L.tx;PH.uC2.value=L.t2;PH.uE2.value.set(LMX,LMZ,97200,115200);PH.uE3.value.set(0,0,3*LS,3*LS);waterU.uC2.value=L.t2;waterU.uE2.value.copy(PH.uE2.value);waterU.uH.value=L.tH;waterU.uHb.value.set(LMX,LMZ,97200,115200);setDam();if(!q)useShore(L,{S:L.S,box:L.box,near:L.near,cen:L.cen})}
  if(q)useShore(L,q);lastT='';L.tok=(L.tok||0)+1;L.job=null;const k=nearIdx(L.j,s[0],s[1]);L.at=k;L.spot=s;pick.lx=s;lakeNorth(s[1]);while(L.up.length)lay(L);hills(L,s[0],s[1],true);lakeSites(L,[{x:s[0],z:s[1]}],true);return true}
function lakeNorth(z){NO=sstep(47.86,48.35,48.3-(z+REG.oz)/111200);U.uNo.value=NO}
/* race areas are fetched again when they are next wanted */
function dropRaces(){for(const p of STORE.values())p.then(d=>{for(const t of[d.c1,d.c2,d.tSD,d.tH])t.dispose();for(const t of[d.c1,d.c2])if(t.image&&t.image.close)t.image.close()},()=>{});STORE.clear();FINE=MID=TN=TM=null}
function leaveLake(){lakeClear();for(const b of LK.back.values()){scene.remove(b);b.geometry.dispose()}LK.back.clear();LK.sites.clear();const L=LK;LK=null;if(LIGHT){LD=null;for(const t of[L.t2,L.tx,L.tH,L.tSD])t.dispose();for(const c of L.set.values())if(c.c.close)c.c.close();if(L.c2.close)L.c2.close();L.set.clear();L.up=[]}sqK=1e9;REG=null}
/* put boat b in its place in the starting group */
function lakePut(b,slot,many){let[x,z,h]=LK.spot,fx=-Math.sin(h),fz=-Math.cos(h);if(sd(x,z)>-12){const p=along(LK.at*STEP);x=p.x;z=p.z}const o=many?(slot%2?9:-9):0,r=14+(slot>>1)*15,X=x-fz*o-fx*r,Z=z+fx*o-fz*r;if(sd(X,Z)<-10){x=X;z=Z}Object.assign(b,{x,z,h,idx:LK.at,s:LK.at*STEP,safe:null})}
/* ---------- while driving ---------- */
function lakeSites(L,P,all){for(const S of SITES){const D=S[0],q=S.slice(1).map(p=>spot(...p)),d=Math.min(...P.map(p=>Math.min(...q.map(a=>Math.hypot(a.x-p.x,a.z-p.z))))),on=L.sites.get(D);
    if(!on&&d<7600&&q.every(a=>a.x>L.box[0]+900&&a.z>L.box[1]+900&&a.x<L.box[2]-900&&a.z<L.box[3]-900&&L.set.has(ck_(Math.floor(a.x/LS),Math.floor(a.z/LS))))){const n=[marks.length,solids.length,ferries.length,JUMP.length];if(LANDINGS[+D.slice(1)])landing(...LANDINGS[+D.slice(1)],+D.slice(1));else buildMarks(D);L.sites.set(D,{m:marks.slice(n[0]),s:solids.slice(n[1]),f:ferries.slice(n[2])});if(ferries.length>n[2])linkFerries();L.mv++;if(!all)return}
    else if(on&&d>12500){const gone=(A,B)=>{const s=new Set(B);for(let i=A.length-1;i>=0;i--)if(s.has(A[i]))A.splice(i,1)};for(const m of on.m)scene.remove(m);gone(marks,on.m);gone(solids,on.s);gone(ferries,on.f);if(D==='white')JUMP=[];L.sites.delete(D);L.mv++}}}
/* a boat ramp and dock (r), tents (c), or both, at a real position on the shore */
function landing(kind,la,lo,seed){const a=spot(la,lo),c=toShore(a,3);if(!c||Math.hypot(c.x-a.x,c.z-a.z)>700)return;const r=rng(seed*91+5);
  if(kind[0]==='r'){const g=new THREE.Group();g.position.set(c.x,0,c.z);g.rotation.y=Math.atan2(-c.nx,-c.nz);g.add(bx(2.4,.4,26,'#b59a72',5,.8,-12),bx(10,.4,2.4,'#b59a72',9,.8,-24),bx(6,.5,22,'#a49b8a',-6,.2,4));g.userData.lamps=[[5,3.4,-22,3.2]];scene.add(g);marks.push(g)}
  if(kind.includes('c'))for(let i=0;i<7;i++){const u=(r()-.5)*90,v=24+r()*44,x=c.x-c.nz*u-c.nx*v,z=c.z+c.nx*u-c.nz*v;if(sd(x,z)<6)continue;const y=height(x,z);if(y<1||y>26||Math.abs(height(x+4,z)-height(x-4,z))>4||Math.abs(height(x,z+4)-height(x,z-4))>4)continue;const t=new THREE.Mesh(new THREE.ConeGeometry(2.3,2.2,4),lam(['#d9782e','#3f7f8f','#c9b23a','#7a5a9a','#b8452f','#4f7a4a','#d8d2c2'][i]));t.position.set(x,y+.9,z);t.rotation.y=u;scene.add(t);marks.push(t)}}
/* houseboats, driftwood, ramps and swells, in stretches of three miles */
const SEG=200;
function dropSeg(L,k){const g=L.segs.get(k);L.segs.delete(k);if(!g)return;for(const l of g[0])scene.remove(l.g);for(const h of g[1]){scene.remove(h.g);const i=solids.indexOf(h.o);if(i>=0)solids.splice(i,1)}for(const r of g[2])scene.remove(r.g);for(const w of g[3])for(const m of w.m)scene.remove(m);const S=new Set([...g[0],...g[1],...g[2],...g[3]]);logs=logs.filter(q=>!S.has(q));houses=houses.filter(q=>!S.has(q));for(const A of[ramps,swells])for(let i=A.length-1;i>=0;i--)if(S.has(A[i]))A.splice(i,1)}
function lakeClear(){if(!LK)return;for(const k of[...LK.segs.keys()])dropSeg(LK,k)}
function lakeFurnish(L,all){const c=Math.floor(L.at/SEG);for(const k of[...L.segs.keys()])if(Math.abs(k-c)>2)dropSeg(L,k);for(const k of[c,c+1,c-1]){if(k<0||k*SEG>PN-60||L.segs.has(k))continue;const e=[k*SEG,k*SEG+SEG].map(i=>[PX(i),PZ(i)]),B=L.box;if(k!==c&&!e.every(p=>p[0]>B[0]+500&&p[1]>B[1]+500&&p[0]<B[2]-500&&p[1]<B[3]-500))continue;
    const n=[logs.length,houses.length,ramps.length,swells.length],C={a:Math.max(k*SEG-20,0),b:Math.min(k*SEG+SEG+6,PN-13)};furnish(C,rng(k*31+5),false);layAir(C,rng(k*17+3),true);L.segs.set(k,[logs.slice(n[0]),houses.slice(n[1]),ramps.slice(n[2]),swells.slice(n[3])]);if(!all)return}}
let lakeN=0;function lakeTick(dt){const L=LK,p=humans[0];if(!p)return;const menu_=state==='menu',x=p.x,z=p.z;lakeN++;
  if(!menu_){L.at=clamp(p.idx,6,PN-14);if(lakeN%20===0)for(const h of humans)if(!h.air&&sd(h.x,h.z)<-45)h.safe=[h.x,h.z,h.h];if(lakeN%30===0){lakeNorth(z);if(!p.air&&sd(x,z)<-14){L.spot=[x,z,p.h];if(!NET.guest())pick.lx=lakeSpot()}if(lakeN%300===0)save();
      /* players sharing one screen stay within reach of the detailed land */
      for(const h of humans.slice(1))if(Math.hypot(h.x-x,h.z-z)>3600)withYou(h,()=>{const q=p.safe||[p.x,p.z,p.h];Object.assign(h,{x:q[0]+Math.sin(q[2])*16,z:q[1]+Math.cos(q[2])*16,h:q[2],vx:0,vz:0,vy:0,idx:p.idx,s:p.s,snap:true});h.wake.clear();h.track(true);note('Back with player 1')})}}
  const ci=Math.floor(x/LS),cj=Math.floor(z/LS),out=Math.max(Math.abs(x-(L.cen[0]+.5)*LS),Math.abs(z-(L.cen[1]+.5)*LS))-LS/2;
  if(out>250&&!L.job&&performance.now()>L.fail){const t=L.tok;L.job=shoreline(L,ci,cj).then(q=>{if(LK===L&&L.tok===t)useShore(L,q)},()=>{L.fail=performance.now()+3000}).then(()=>{if(L.tok===t)L.job=null})}
  if(L.up.length)lay(L);
  if(lakeN%10===0){if(L.busy.size<2&&performance.now()>L.fail)for(const h of humans){const q=around(L,h.x,h.z,5000).find(a=>!L.set.has(ck_(a[1],a[2]))&&!L.busy.has(ck_(a[1],a[2])));if(q){square(L,q[1],q[2]).catch(()=>{});break}}
    for(const[k,c]of L.set)if(humans.every(h=>rectD(c.i,c.j,h.x,h.z)>7600)&&!inWin(L,c.i,c.j)){if(c.c.close)c.c.close();L.set.delete(k);sqK=1e9}}
  if(lakeN%15===5)hills(L,x,z);if(lakeN%15===8)lakeSites(L,humans);if(lakeN%8===3||!L.segs.size)lakeFurnish(L)}
/* miles are counted along the main channel, so up an arm the nearest place is named instead */
const lakeWhere=(mi,low)=>Math.hypot(PX(you.idx)-you.x,PZ(you.idx)-you.z)>2600?(low?'near ':'Near ')+LK.spots[nearSpot(LK,you.x,you.z)[0]][0]:(low?'mile '+mi:'Mile '+mi+' from the dam');
/* say the name of a place on the way past */
function lakeNames(){if(lakeN%12)return;const[k,d]=nearSpot(LK,you.x,you.z);if(d<700&&you.seenAt!==k&&T-(you.saidAt||-99)>9){you.seenAt=k;you.saidAt=T;toast(LK.spots[k][0],LK.spots[k][1])}}
