/* The three boats, built from curves: real cockpits, painted sides, chrome, glass and motors. Bow is -z, metres. */

/* ---------- reflections: a small picture of sky, hills and water that shiny parts mirror ---------- */
const ENV=(()=>{const L=Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=64;return c}),t=new THREE.CubeTexture(L);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  return{t,paint(s){L.forEach((c,i)=>{const g=c.getContext('2d');if(i===2)g.fillStyle=s.zen;else if(i===3)g.fillStyle='#0b2230';else{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,s.zen);q.addColorStop(.44,s.hor);q.addColorStop(.455,'#4b4438');q.addColorStop(.5,'#5a5140');q.addColorStop(.52,'#54788a');q.addColorStop(1,'#0b2230');g.fillStyle=q}g.fillRect(0,0,64,64);if(s.k<1){g.fillStyle=`rgba(0,0,0,${.9*(1-s.k)})`;if(i!==2){g.fillRect(0,29,64,35);if(i===3)g.fillRect(0,0,64,29)}}});t.needsUpdate=true}}})();
/* paint reflects little face on and a lot at a glancing angle; chrome (base .75) reflects everywhere */
const FIN={};
function gloss(key,o,base=.03,most=.3){if(FIN[key])return FIN[key];const m=FIN[key]=new THREE.MeshPhongMaterial({shininess:130,specular:'#8a8a8a',side:THREE.DoubleSide,envMap:ENV.t,combine:THREE.MixOperation,reflectivity:1,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>','float fr=mix('+base.toFixed(3)+','+most.toFixed(3)+',pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.));\n'+THREE.ShaderChunk.envmap_fragment.replace(/reflectivity/g,'fr'))};m.customProgramCacheKey=()=>'fr'+base+','+most;return m}
const matte=(key,o)=>FIN[key]||(FIN[key]=new THREE.MeshPhongMaterial({shininess:14,specular:'#222',side:THREE.DoubleSide,...o}));
const chrome=()=>gloss('chrome',{color:'#b9c0c4',specular:'#fff',shininess:200},.62,.95),alu=()=>gloss('alu',{color:'#a9b2b6',shininess:50},.16,.5),dark=()=>gloss('dark',{color:'#1b2225',shininess:80},.03,.35),rubber=()=>matte('rubber',{color:'#23292b'}),glassM=()=>gloss('glass',{color:'#b8dbe4',transparent:true,opacity:.34,depthWrite:false},.12,.9);
const pic=(key,w,h,f)=>{if(FIN[key])return FIN[key];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return FIN[key]=t};

/* ---------- surfaces ---------- */
/* a grid of points f(u,v); `out` is roughly which way it should face */
function surf(us,vs,f,out,uv){const a=us.length,b=vs.length,P=[],Q=[],I=[];us.forEach((u,i)=>vs.forEach((v,j)=>{const p=f(u,v);P.push(...p);Q.push(...(uv?uv(p,u,v):[0,0]))}));let s=0;const A=V3(),B=V3(),C=V3(),O=V3(...out),at=(k,V)=>V.set(P[k*3],P[k*3+1],P[k*3+2]);
  const tri=(x,y,z)=>{at(x,A);at(y,B).sub(A);at(z,C).sub(A);return B.cross(C).dot(O)};for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const k=i*b+j;s+=tri(k,k+1,k+b)}
  for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const k=i*b+j,q=[k,k+1,k+b,k+1,k+b+1,k+b];if(s<0)q.reverse();I.push(...q)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();return g}
const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
/* a box with rounded edges */
function rbox(w,h,d,r=.08){const H=[w/2,h/2,d/2];r=Math.min(r,...H);const N=Math.max(w,h,d)<.5?3:5,g=new THREE.BoxGeometry(w,h,d,N,N,N),p=g.attributes.position,n=g.attributes.normal,snap=(v,m)=>{if(N===3)return[-m,-m+r,m-r,m][Math.round((v/m+1)*1.5)];const k=Math.round((v/m+1)*2.5);return[-m,-m+r*.42,-m+r,m-r,m-r*.42,m][k]};
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)].map((q,k)=>snap(q,H[k])),q=v.map((c,k)=>clamp(c,-(H[k]-r),H[k]-r)),e=v.map((c,k)=>c-q[k]),l=Math.hypot(...e);if(l<1e-6)continue;const u=e.map(c=>c/l);p.setXYZ(i,...q.map((c,k)=>c+u[k]*r));n.setXYZ(i,...u)}return g}
const pipe=(pts,r,loop=false,n)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),loop,'centripetal'),n||Math.max(6,pts.length*3),r,6,loop);
/* smooth curves through a table of [z, a, b, ...] */
function curve(S){return z=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;const A=S[i],B=S[i+1],h=B[0]-A[0],t=clamp((z-A[0])/h),sl=(j,c)=>{const p=S[Math.max(0,j-1)],q=S[Math.min(S.length-1,j+1)];return(q[c]-p[c])/(q[0]-p[0])};return A.map((a,c)=>c?a*(2*t*t*t-3*t*t+1)+B[c]*(3*t*t-2*t*t*t)+h*(sl(i,c)*(t*t*t-2*t*t+t)+sl(i+1,c)*(t*t*t-t*t)):z)}}
/* an opening in the deck: a rounded rectangle, cut in half down the middle */
const hole=(a,b,w,p=5)=>({a,b,w,mid:(a+b)/2,L:(b-a)/2,x(z){const q=Math.abs((z-this.mid)/this.L);return q>=1?0:w*Math.pow(1-Math.pow(q,p),1/p)},pts(n=20){return steps(-1,1,n).map(t=>{const s=Math.sin(t*Math.PI/2),c=Math.cos(t*Math.PI/2);return[this.mid+this.L*Math.sign(s)*Math.pow(Math.abs(s),2/p),w*Math.pow(Math.max(0,c),2/p)]})}});
/* collects parts, then joins everything that shares a finish into one mesh */
function kit(){const L=new Map();return{add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.applyMatrix4(new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V3(1,1,1)));if(!L.has(m))L.set(m,[]);L.get(m).push(g)},
  both(f){f(1);f(-1)},done(){const G=new THREE.Group();for(const[m,A]of L){const P=[],N=[],T=[],I=[];for(const g of A){const o=P.length/3,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));T.push(t?t.getX(i):0,t?t.getY(i):0)}if(g.index)for(const i of g.index.array)I.push(i+o);else for(let i=0;i<p.count;i++)I.push(i+o)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);const q=new THREE.Mesh(g,m);if(m.transparent)q.renderOrder=3;G.add(q)}return G}}}

/* hull, deck and cockpits from stations [z, keel height, chine x, chine y, edge x, edge y] */
function hull(K,S,o){const at=curve(S),z0=S[0][0],z1=S[S.length-1][0],zs=[...new Set([...steps(z0,z1,30),...steps(z0,z0+1,6),...o.holes.flatMap(h=>h.pts().map(p=>p[0]))].map(z=>+z.toFixed(4)))].sort((a,b)=>a-b),cut=z=>Math.max(0,...o.holes.map(h=>h.x(z)));
  const deck=(z,x)=>{const s=at(z),k=s[4]?x/s[4]:0;return s[5]+o.camber*(1-k*k)},side=(z,v)=>{const s=at(z),t=(z-z0)/(z1-z0);return[lerp(s[2],s[4],v)+Math.sin(v*Math.PI)*lerp(o.flare[0],o.flare[1],sstep(.1,.7,t)),lerp(s[3],s[5],v)]};
  K.both(k=>{K.add(surf(zs,steps(0,1,3),(z,v)=>{const s=at(z);return[k*s[2]*v,lerp(s[1],s[3],v)-Math.sin(v*Math.PI)*.03,z]},[0,-1,0]),o.bottom);
    K.add(surf(zs,steps(0,1,5),(z,v)=>{const p=side(z,v);return[k*p[0],p[1],z]},[k,0,0],(p,z,v)=>{const t=(z-z0)/(z1-z0);return[k>0?1-t:t,(k>0?.5:0)+.004+v*.492]}),o.side);
    const strip=(a,b,n,m)=>K.add(surf(zs,steps(a,b,n),(z,v)=>{const c=cut(z),x=lerp(c,at(z)[4],v);return[k*x,deck(z,x),z]},[0,1,0],p=>[p[0]/1.92,p[2]/4]),m);if(o.edge){strip(0,.86,4,o.deck);strip(.86,1,2,o.edge)}else strip(0,1,6,o.deck);
    for(const h of o.holes){const P=h.pts(),low=p=>{if(!h.tuck)return p[1];const q=at(p[0]),y=h.floor,x=y>q[3]?lerp(q[2],q[4],(y-q[3])/(q[5]-q[3])):q[2]*clamp((y-q[1])/(q[3]-q[1]));return Math.min(p[1],Math.max(0,x-.09))};/* tuck: the lining slopes in where the hull narrows */K.add(surf(P,[0,1],(p,v)=>[k*lerp(p[1],low(p),v),lerp(deck(p[0],p[1]),h.floor,v),p[0]],[-k,0,0]),o.liner);K.add(surf(P,[0,1],(p,v)=>[k*low(p)*v,h.floor,p[0]],[0,1,0],p=>[p[0]/1.92,p[2]/4]),o.floor)}
    if(o.rail)K.add(pipe(steps(z0,z1,22).map(z=>[k*(at(z)[4]+.015),at(z)[5]-.03,z]),o.rail[1]),o.rail[0]);if(o.chineRail)K.add(pipe(steps(z0+1.7,z1,18).map(z=>[k*(at(z)[2]+.02),at(z)[3],z]),.035),o.chineRail)});
  for(const[z,d]of o.blunt?[[z1,1],[z0,-1]]:[[z1,1]]){const p=[...steps(0,1,4).map(v=>[at(z)[2]*v,lerp(at(z)[1],at(z)[3],v)]),...steps(0,1,5).slice(1).map(v=>side(z,v)),...steps(1,0,5).slice(1).map(v=>[at(z)[4]*v,deck(z,at(z)[4]*v)])];K.both(k=>K.add(surf(p,[0,1],(q,v)=>[k*q[0]*(1-v),lerp(q[1],(at(z)[1]+at(z)[5])/2,v),z],[0,0,d],p=>[.5+p[0]/3,(p[1]+.45)/1.75]),d>0?o.transom:o.blunt))}
  for(const h of o.holes)if(h.trim){const P=h.pts(20),L=[...P.map(p=>[p[1],p[0]]),...P.slice(1,-1).reverse().map(p=>[-p[1],p[0]])].map(([x,z])=>[x,deck(z,Math.abs(x))+.015,z]);K.add(pipe(L,h.trim[1],true,64),h.trim[0])}
  return{at,deck,side}}

/* ---------- paint ---------- */
const numeral=(g,n,x,y,s,fg,bg)=>{g.fillStyle=bg;g.beginPath();g.arc(x,y,s*.62,0,7);g.fill();g.fillStyle=fg;g.font=`800 ${s}px Kurland,"Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,x-s*.03,y+s*.05)};
/* both sides of a hull on one picture: top half is the right side (bow at the right), bottom half the left side */
function sides(kind,c1,c2,n){return pic('side'+kind+n+c1+c2,1024,256,(g,w)=>{for(const[y,f]of[[0,1],[128,0]]){g.save();g.beginPath();g.rect(0,y,w,128);g.clip();g.translate(0,y);if(!f){g.translate(w,0);g.scale(-1,1)}
    /* drawn with the bow at the right */
    if(kind==='jet'){const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#d3d9db');q.addColorStop(1,'#8f999d');g.fillStyle=q;g.fillRect(0,0,w,128);g.fillStyle=c1;g.beginPath();g.moveTo(0,8);g.lineTo(w,8);g.lineTo(w,40);g.bezierCurveTo(800,52,620,100,330,104);g.lineTo(0,104);g.fill();g.strokeStyle=c2;g.lineWidth=9;g.beginPath();g.moveTo(w,54);g.bezierCurveTo(800,66,620,114,330,116);g.lineTo(0,116);g.stroke()}
    else{g.fillStyle=c1;g.fillRect(0,0,w,128);g.fillStyle='#0003';g.fillRect(0,84,w,44);g.fillStyle=c2;g.beginPath();g.moveTo(w,26);g.bezierCurveTo(760,34,560,66,0,58);g.lineTo(0,74);g.bezierCurveTo(560,84,780,44,w,33);g.fill();g.fillStyle='#f4efe2';g.fillRect(0,108,w,20);g.fillStyle='#1c2426';g.fillRect(0,103,w,5)}
    g.restore();if(n===99){g.font='800 60px Kurland,"Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1d3f8a';g.fillText('POLICE',f?330:w-330,y+46)}else numeral(g,n+1,f?250:w-250,y+46,64,'#17262a','#f7f2e4')}})}
/* the back of the boat, which is what its own player sees most */
const stern=(c1,c2,n,big)=>gloss('stern'+big+n+c1+c2,{map:pic('sternP'+big+n+c1+c2,512,256,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);g.fillStyle=c2;g.fillRect(0,h*.66,w,12);g.fillStyle='#f4efe2';g.fillRect(0,h*.75,w,h);if(big){g.save();g.translate(w/2,h*.34);g.scale(1,.98);numeral(g,n+1,0,0,92,'#17262a','#f7f2e4');g.restore()}})});
const wood=()=>pic('wood',512,1024,(g,w,h)=>{const q=rng(5);for(let i=0;i<8;i++){const k=q(),x=i*64;g.fillStyle=`hsl(${22+k*5} ${70+k*8}% ${33+k*9}%)`;g.fillRect(x,0,64,h);for(let j=0;j<46;j++){g.fillStyle=q()<.55?'#2a0d0422':'#e08a4a18';const a=x+q()*62;g.fillRect(a,q()*h*.7,1+q()*2,h*(.2+q()*.5))}g.fillStyle='#e9d3a4';g.fillRect(x,0,3,h)}});
const planks=()=>{const t=wood();t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* a row of stuffed rolls, like the seats in old boats */
const bench=(K,m,x,y,z,w,h,d,n,rx=0)=>{const s=w/n;for(let i=0;i<n;i++)K.add(rbox(s*1.03,h,d,.055),m,x-w/2+s*(i+.5),y,z,rx)};

/* a three-bladed propeller. It faces the back of the boat; r is the length of a blade */
function prop(K,x,y,z,r){const m=alu();K.add(new THREE.CylinderGeometry(r*.2,r*.3,r*.95,12),alu(),x,y,z,Math.PI/2);for(let i=0;i<3;i++){const a=i*2.0944+.5;K.add(surf(steps(.18,1,5),steps(-1,1,4),(u,v)=>{const w=Math.sin(Math.min(1,u*1.05)*2.75+.2)*r*.44*v,t=lerp(1.05,.5,u);return[Math.cos(a)*u*r-Math.sin(a)*w*Math.cos(t),Math.sin(a)*u*r+Math.cos(a)*w*Math.cos(t),w*Math.sin(t)]},[0,0,1]),m,x,y,z+r*.1)}}
/* painted words that face the back of the boat, w by h metres */
const words=(K,t,color,w,h,x,y,z)=>K.add(new THREE.PlaneGeometry(w,h),matte('words'+t+color,{color,alphaTest:.45,map:pic('wordsP'+t,1024,Math.round(1024*h/w),(g,W,H)=>{g.font=`800 ${Math.round(H*.92)}px Kurland,"Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(t,W/2,H*.54,W*.97)})}),x,y,z);

function buildBoat(id,c1,c2,_,num){const K=kit(),bright=c=>'#'+col(c).lerp(col('#fff'),.06).getHexString(),C1=bright(c1),paint=gloss('p'+c1,{color:C1}),trim=gloss('t'+c2,{color:c2}),seat=matte('s'+c2,{color:c2,shininess:30}),ch=chrome(),dk=dark(),gl=glassM(),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
  if(MORE[id]){MORE[id](K,c1,num);return K.done()}
  if(id==='runabout'){
    const oak=gloss('oak',{map:planks()},.02,.3),board=gloss('board',{color:'#6b2a10'},.03,.35);
    const H=hull(K,[[-4.8,.95,.02,1.04,.05,1.46],[-4.35,.38,.24,.7,.5,1.44],[-3.2,-.14,.78,.32,1.14,1.37],[-1.3,-.4,1.15,.04,1.46,1.26],[1,-.42,1.24,-.03,1.48,1.15],[3,-.38,1.16,0,1.3,1.07],[4.4,-.34,1.03,.03,1.0,1.01]],
      {camber:.16,flare:[-.1,.09],bottom:gloss('red',{color:'#6d1a12'}),side:gloss('side'+id+num+c1+'m',{map:sides(id,C1,c2,num)}),deck:oak,edge:board,liner:matte('hide'+c2,{color:col(c2).multiplyScalar(.62)}),floor:rubber(),transom:stern(C1,c2,num,1),rail:[ch,.035],chineRail:ch,
       holes:[Object.assign(hole(-1.1,1.12,.98),{floor:.48,trim:[board,.05]}),Object.assign(hole(1.6,2.95,.88),{floor:.5,trim:[board,.05]})]}),y=(z,x=0)=>H.deck(z,x);
    K.add(pipe([[0,.9,-4.79],[0,1.2,-4.85],[0,1.56,-4.8],[0,1.63,-4.4]],.05),ch); // stem
    bench(K,seat,0,.8,.38,1.84,.26,.72,7);bench(K,seat,0,1.2,.86,1.84,.66,.2,7,.16);bench(K,seat,0,.8,2.2,1.6,.26,.6,6);bench(K,seat,0,1.18,2.68,1.6,.6,.2,6,.16);
    K.add(rbox(1.8,.26,.1,.04),board,0,1.12,-.88,-.25);for(const x of[-.62,-.2,.2,.62]){K.add(cyl(.085,.085,.04),ch,x,1.13,-.81,1.32);K.add(cyl(.066,.066,.05),matte('dial',{color:'#f2ead6'}),x,1.133,-.806,1.32)}
    /* a V-shaped windshield, leaning back */
    K.both(k=>{const a=[0,y(-1.75)-.02,-1.75],b=[k*1.12,y(-1.05,1.12),-1.05],A=[0,a[1]+.5,-1.42],B=[k*1.04,b[1]+.42,-.78];K.add(surf([0,1],[0,1],(u,v)=>[0,1,2].map(i=>lerp(lerp(a[i],b[i],u),lerp(A[i],B[i],u),v)),[0,0,-1]),gl);K.add(pipe([A,[(A[0]+B[0])/2,(A[1]+B[1])/2+.01,(A[2]+B[2])/2],B],.028),ch);K.add(pipe([b,B],.028),ch);K.add(pipe([a,[(a[0]+b[0])/2,y((a[2]+b[2])/2,Math.abs(b[0])/2)+.01,(a[2]+b[2])/2],b],.03),ch)});K.add(pipe([[0,y(-1.75)-.02,-1.75],[0,y(-1.75)+.48,-1.42]],.03),ch);
    /* engine hatch, vents, cleats, light, exhausts */
    for(const z of[3.12,4.02])K.add(pipe(steps(-.6,.6,6).map(x=>[x,y(z,Math.abs(x))+.004,z]),.013),dk);K.both(k=>{K.add(pipe([3.12,3.57,4.02].map(z=>[k*.6,y(z,.6)+.004,z]),.013),dk);for(const z of[3.3,3.48,3.66])K.add(rbox(.34,.05,.07,.025),ch,k*.32,y(z,.32)+.03,z);K.add(cyl(.075,.075,.2),ch,k*.5,.34,4.42,Math.PI/2);K.add(cyl(.055,.055,.21),dk,k*.5,.34,4.425,Math.PI/2);
      K.add(rbox(.05,.05,.3,.025),ch,k*.72,y(3.9,.72)+.07,3.9);K.add(rbox(.05,.08,.05,.02),ch,k*.72,y(3.9,.72)+.03,3.9)});
    /* a swim platform of varnished slats in a bright frame, just above the water */
    for(let i=0;i<5;i++)K.add(rbox(1.78,.05,.105,.02),board,0,.2,4.5+i*.118);K.add(pipe([[-.93,.17,4.4],[-.95,.17,4.95],[-.82,.17,5.06],[.82,.17,5.06],[.95,.17,4.95],[.93,.17,4.4]],.032),ch);K.both(k=>K.add(pipe([[k*.66,.16,4.86],[k*.66,.03,4.64],[k*.66,-.12,4.42]],.026),ch));
    K.add(rbox(.32,.05,.05,.025),ch,0,y(-3.5)+.08,-3.5);K.add(rbox(.06,.09,.06,.02),ch,0,y(-3.5)+.03,-3.5);K.add(new THREE.SphereGeometry(.09,12,8).scale(1,.8,1.7),ch,0,y(-4.15)+.06,-4.15);
    K.add(cyl(.02,.025,1.15,8),ch,0,1.6,4.2,.16);K.add(surf(steps(0,1,10),steps(0,1,4),(u,v)=>[Math.sin(u*6.5)*.09*u,1.72+v*.44*(1-u*.35)+u*.05,4.3+u*.85],[1,0,0]),matte('f'+c1,{color:C1}))}
  else if(id==='hydro'){
    /* one wide, flat body: two floats joined by a deck, with a notch between them at the bow */
    const edge=curve([[-5.8,1.2,.6,.5],[-5.2,1.52,.68,.24],[-4,1.96,.78,-.06],[-2.4,2.2,.83,-.24],[-.2,2.22,.8,-.3],[.55,2.08,.78,-.26],[1.25,1.55,.75,.02],[2.2,1.36,.71,.1],[5.2,1.22,.6,.14]]),notch=hole(-8.6,-3,1.12,3),pit=Object.assign(hole(-1.75,.3,.52,3),{floor:.3}),zs=[...new Set([...steps(-5.8,5.2,40),...notch.pts().map(p=>p[0]).filter(z=>z>-5.8),...pit.pts().map(p=>p[0])].map(z=>+z.toFixed(4)))].sort((a,b)=>a-b);
    const hump=curve([[-5.8,0],[-3.1,.03],[-1.9,.3],[-.7,.46],[1,.46],[3.4,.3],[5.2,.1]]),top=(z,x)=>{const e=edge(z);return e[2]+hump(z)[1]*Math.exp(-Math.pow(x/.74,4))-.1*Math.pow(x/e[1],6)},cut=z=>Math.max(notch.x(z),pit.x(z));
    const skin=gloss('top'+num+c1,{map:pic('hyd'+num+c1,1024,1024,(g,w,h)=>{const X=x=>(x+2.3)/4.6*w,Z=z=>(z+5.8)/11*h;g.fillStyle=C1;g.fillRect(0,0,w,h);g.fillStyle=c2;for(const k of[1,-1]){g.beginPath();g.moveTo(X(k*2.3),Z(-5.8));g.lineTo(X(k*2.3),Z(-3.3));g.lineTo(X(k*1.05),Z(-4.1));g.lineTo(X(k*1.05),Z(-5.8));g.fill();g.beginPath();g.moveTo(X(k*2.3),Z(.1));g.lineTo(X(k*.8),Z(1.1));g.lineTo(X(k*.62),Z(5.2));g.lineTo(X(k*.86),Z(5.2));g.lineTo(X(k*1.04),Z(1.5));g.lineTo(X(k*2.3),Z(.6));g.fill()}g.fillStyle='#ffffffcc';for(const k of[1,-1]){g.beginPath();g.moveTo(X(k*2.3),Z(-3.05));g.lineTo(X(k*2.3),Z(-2.93));g.lineTo(X(k*.9),Z(-3.8));g.lineTo(X(k*.9),Z(-3.92));g.fill();g.save();g.translate(X(k*1.5),Z(-1.6));g.scale(1,.42*w/h*1.0+0);g.restore();numeral2(g,num+1,X(k*1.52),Z(-1.45),w,h)}})});
    K.both(k=>{K.add(surf(zs,steps(0,1,12),(z,v)=>{const x=lerp(cut(z),edge(z)[1],v);return[k*x,top(z,x),z]},[0,1,0],p=>[(p[0]+2.3)/4.6,1-(p[2]+5.8)/11]),skin);
      K.add(surf(zs,steps(0,1,4),(z,v)=>{const e=edge(z);return[k*(e[1]+Math.sin(v*3.1)*.04-v*.07),lerp(top(z,e[1]),e[3],v),z]},[k,0,0]),trim);
      K.add(surf(zs,steps(0,1,8),(z,v)=>{const e=edge(z),x=lerp(notch.x(z),e[1]-.07,v);return[k*x,lerp(.2,e[3],sstep(1.02,1.2,x)),z]},[0,-1,0]),dk);
      K.add(surf(notch.pts(40).filter(p=>p[0]>=-5.8),[0,1],(p,v)=>[k*p[1],lerp(top(p[0],p[1]),lerp(.2,edge(p[0])[3],sstep(.9,1.12,p[1])),v),p[0]],[-k,0,-.2]),trim);
      K.add(surf(pit.pts(),[0,1],(p,v)=>[k*p[1],lerp(top(p[0],p[1]),pit.floor,v),p[0]],[-k,0,0]),dk);K.add(surf(pit.pts(),[0,1],(p,v)=>[k*p[1]*v,pit.floor,p[0]],[0,1,0]),rubber());
      K.add(surf(steps(0,1,8),[0,1],(u,v)=>[k*1.22*u,lerp(top(5.2,1.22*u),.14,v),5.2],[0,0,1]),trim);
      /* tail fin, swept back */
      const s=new THREE.Shape([[3.55,.5],[4.4,2.2],[5.15,2.2],[5.1,.5]].map(p=>new THREE.Vector2(...p))),f=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});f.rotateY(-Math.PI/2);K.add(f,trim,k*1.16+.035,0,0);K.add(rbox(.06,.34,1.0,.03),trim,k*1.72,2.25,4.78);const st=new THREE.ExtrudeGeometry(new THREE.Shape([[3.85,1.02],[4.13,1.58],[5.18,1.58],[5.16,1.02]].map(p=>new THREE.Vector2(...p))),{depth:.15,bevelEnabled:false});st.rotateY(-Math.PI/2);K.add(st,paint,k*1.16+.075,0,0);
      K.add(cyl(.13,.17,.5,16),ch,k*.2,1.22,3.86,Math.PI/2);K.add(cyl(.11,.11,.51,16),dk,k*.2,1.22,3.87,Math.PI/2);K.add(rbox(.06,.55,.3,.02),alu(),k*.35,.05,5.25)});
    const wing=(w,c,t,m,y,z)=>{const n=12;K.add(surf([-w/2,w/2],steps(0,1,n*2),(x,v)=>{const a=v*2*Math.PI,q=(1+Math.cos(a))/2;return[x,y+Math.sin(a)*t*(1.15-q*.85),z+(q-.5)*c]},[0,1,0]),m)};wing(3.44,.86,.075,paint,2.25,4.78);wing(2.5,.5,.045,paint,.62,-4.9);
    K.add(rbox(3.5,.05,.1,.02),trim,0,2.33,5.18);
    /* engine cover with an air intake behind the driver */
    const prof=[[.3,0],[.36,.04],[.5,.0],[.545,.12],[.56,.5],[.555,1.3],[.5,2.2],[.4,2.95],[.36,3.3],[0,3.32]].map(p=>new THREE.Vector2(...p));const eng=new THREE.LatheGeometry(prof,26);eng.rotateX(Math.PI/2);K.add(eng,trim,0,1.24,.55);K.add(new THREE.TorusGeometry(.43,.075,8,28),ch,0,1.24,.57);K.add(new THREE.CircleGeometry(.4,22),matte('hollow',{color:'#070b0c'}),0,1.24,.6,Math.PI);K.add(new THREE.ConeGeometry(.15,.3,14).rotateX(-Math.PI/2),ch,0,1.24,.5);
    for(const z of[1.35,2.35])K.add(new THREE.TorusGeometry(z<2?.563:.508,.018,6,30),paint,0,1.24,z);
    K.add(rbox(.7,.7,.2,.09),seat,0,.92,.12,.2);K.add(surf(steps(-1,1,18),steps(0,1,4),(u,v)=>{const a=u*1.25;return[Math.sin(a)*(.6-v*.07),top(-1.5,.5)-.02+v*(.4-.22*u*u),-1.1-Math.cos(a)*(.95-v*.3)]},[0,0,-1]),gl);K.add(pipe(steps(-1,1,12).map(u=>{const a=u*1.25;return[Math.sin(a)*.53,top(-1.5,.5)-.02+(.4-.22*u*u),-1.1-Math.cos(a)*.65]}),.018),ch)}
  else{const al=alu(),plate=gloss('deckpad',{color:'#4b5356',shininess:20},.02,.12);
    const H=hull(K,[[-4.5,.82,.72,.9,.9,1.34],[-3.7,.2,.98,.42,1.3,1.32],[-1.8,-.16,1.14,.02,1.47,1.22],[1,-.2,1.17,-.05,1.47,1.14],[3.9,-.2,1.16,-.05,1.42,1.12]],
      {camber:.03,flare:[-.05,.02],bottom:al,side:gloss('side'+id+num+c1+'m',{map:sides(id,C1,c2,num),shininess:60},.06,.45),deck:al,liner:matte('in',{color:'#6d777b',shininess:40}),floor:rubber(),transom:stern(C1,c2,num,1),rail:[al,.055],chineRail:al,blunt:al,holes:[Object.assign(hole(-2.6,3.05,1.14,9),{floor:.34})]}),y=H.deck;
    K.add(surf(steps(-4.2,-2.8,6),steps(-1,1,8),(z,u)=>{const x=u*(H.at(z)[4]-.24);return[x,y(z,Math.abs(x))+.018,z]},[0,1,0]),plate);
    K.both(k=>{K.add(pipe([[k*1.3,1.24,-2.7],[k*1.3,1.62,-2.95],[k*1.12,1.72,-3.7],[k*.62,1.74,-4.25],[0,1.74,-4.36]],.035),al);K.add(cyl(.028,.028,.42,8),al,k*1.0,1.52,-3.85);
      /* two consoles with a gap to walk through, each with its own windshield */
      K.add(rbox(.82,.84,.6,.1),paint,k*.66,.98,-.98);K.add(rbox(.76,.3,.12,.05),dk,k*.66,1.28,-.68,-.5);K.add(surf(steps(-1,1,6),[0,1],(u,v)=>[k*.66+u*.46,1.38+v*.6,-1.16+v*.3+u*u*.05],[0,0,-1]),gl);K.add(pipe([[k*.66-.46,1.36,-1.13],[k*.66-.46,1.98,-.82],[k*.66+.46,1.98,-.82],[k*.66+.46,1.36,-1.13]],.024,false,30),al);
      K.add(cyl(.07,.13,.5),al,k*.5,.56,.42);K.add(rbox(.7,.2,.62,.09),seat,k*.5,.9,.4);K.add(rbox(.68,.66,.18,.085),seat,k*.5,1.3,.76,.14);
      /* canvas top on bent tubes */
      for(const z of[1.0,2.75])K.add(pipe([[k*1.3,1.18,z],[k*1.3,2.6,z],[k*1.2,3.2,z],[k*.85,3.42,z],[0,3.5,z]],.042),al);K.add(pipe([[k*1.3,2.5,1.0],[k*1.3,2.5,2.75]],.03),al);
      /* two jet pumps in place of outboards: a mounting plate, a narrowing nozzle, the cup that drops down for reverse, and a step on each side */
      const x=k*.5;K.add(rbox(.62,.56,.12,.05),al,x,.2,3.95);K.add(cyl(.25,.29,.2,22),dk,x,.2,4.06,Math.PI/2);K.add(cyl(.165,.235,.46,22),ch,x,.2,4.36,Math.PI/2);K.add(new THREE.TorusGeometry(.165,.028,8,22),ch,x,.2,4.59);K.add(cyl(.14,.14,.02,18),matte('hollow',{color:'#070b0c'}),x,.2,4.585,Math.PI/2);
      K.add(surf(steps(-1,1,10),steps(0,1,4),(u,v)=>[x+Math.sin(u*1.35)*.235,.2+Math.cos(u*1.35)*.235+v*.05,4.42+v*.34],[0,1,0]),al);for(const q of[-1,1])K.add(rbox(.03,.08,.42,.012),al,x+q*.235,.27,4.4);
      K.add(rbox(.5,.05,.5,.02),plate,k*1.12,.5,4.12);K.add(pipe([[k*.9,.47,3.9],[k*.9,.47,4.34],[k*1.32,.47,4.34],[k*1.32,.47,3.9]],.028),al);K.add(pipe([[k*1.12,.46,4.28],[k*1.12,.24,3.92]],.024),al);
      K.add(cyl(.012,.03,2.5,6),dk,k*1.33,2.2,3.45,.42,0,-k*.22);K.add(cyl(.045,.045,.3,8),al,k*1.32,1.24,3.02)});
    K.add(rbox(1.5,.3,.62,.09),paint,0,1.27,3.46);for(const i of[-1,0,1])K.add(rbox(.95,.035,.05,.015),dk,0,1.425,3.46+i*.14); // engine cover
    bench(K,seat,0,.72,2.6,1.9,.3,.6,5);bench(K,seat,0,1.1,2.94,1.9,.52,.16,5,.12);K.add(rbox(.7,.42,.46,.07),matte('cool',{color:'#e9ecea',shininess:40}),-.55,.58,1.55);K.add(rbox(.72,.1,.48,.04),paint,-.55,.82,1.55);
    K.add(surf(steps(.7,3.05,6),steps(-1,1,16),(z,u)=>[u*1.34,3.56-.36*Math.pow(Math.abs(u),4)-.05*Math.pow((z-1.87)/1.17,2),z],[0,1,0]),matte('top'+c1,{color:C1,shininess:20}));K.add(surf([.7,3.05],steps(-1,1,16),(z,u)=>[u*1.34,3.5-.36*Math.pow(Math.abs(u),4)-(z<1?.05:.05),z+(z<1?-.001:.001)],[0,-1,0]),matte('under',{color:'#3b4346'}))}
  return K.done()}
/* a number that keeps its shape although the deck picture is stretched */
function numeral2(g,n,x,y,w,h){g.save();g.translate(x,y);g.scale(1,(h/11)/(w/4.6));numeral(g,n,0,0,150,'#17262a','#f7f2e4');g.restore()}

/* the dark patch a hull puts on the water beneath it */
const shadeM=()=>FIN.shade||(FIN.shade=new THREE.MeshBasicMaterial({map:pic('shadeP',64,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.scale(1,2);const q=g.createRadialGradient(0,0,8,0,0,31);q.addColorStop(0,'#03131bb0');q.addColorStop(.55,'#03131b70');q.addColorStop(1,'#03131b00');g.fillStyle=q;g.fillRect(-32,-32,64,64)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
const BODIES={};
