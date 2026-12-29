/* Three more boats: a classic aluminum fishing boat, a police boat and a trawler. Same rules as hulls.js: bow is -z, metres.
   Each keeps its own working colors; the player's color shows in the stripe and the number. */
const FT={side(kind,c1,n,f){return gloss('side'+kind+n+c1+'m',{map:pic('side'+kind+n+c1,1024,256,(g,w)=>{for(const[y,r]of[[0,1],[128,0]]){g.save();g.beginPath();g.rect(0,y,w,128);g.clip();g.translate(0,y);const X=x=>r?x:w-x;f(g,w,X);if(n<90)kind==='trawler'?numeral(g,n+1,X(640),52,54,c1,'#f4efe2'):numeral(g,n+1,X(700),50,54,'#fff',c1);g.restore()}}),shininess:80},.03,.28)},
  rear(kind,base,c1,n){return gloss('rear'+kind+n+c1,{map:pic('rearP'+kind+n+c1,512,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);if(n<90){g.fillStyle=c1;g.fillRect(0,h*.6,w,16);g.save();g.translate(w*.8,h*.32);numeral(g,n+1,0,0,60,base==='#efe9d6'||base==='#f3f5f4'?'#fff':base,c1);g.restore()}})})},
  /* an outboard motor hung on the back: s is its size, band the color round the cover */
  motor(K,x,y,z,s,cover,band){const cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a*s,b*s,h*s,n),dk=dark();K.add(rbox(.74*s,.86*s,.98*s,.2*s),cover,x,y+.62*s,z+.16*s,-.05);K.add(rbox(.76*s,.09*s,1.0*s,.04*s),band,x,y+.42*s,z+.16*s,-.05);K.add(rbox(.76*s,.035*s,1.0*s,.015*s),alu(),x,y+.76*s,z+.16*s,-.05);K.add(rbox(.76*s,.035*s,1.0*s,.015*s),alu(),x,y+.3*s,z+.16*s,-.05);
    K.add(rbox(.36*s,1.2*s,.42*s,.1*s),dk,x,y-.3*s,z+.14*s);K.add(rbox(.12*s,.7*s,.36*s,.04*s),dk,x,y-1.05*s,z+.2*s);K.add(rbox(.44*s,.06*s,.66*s,.03*s),dk,x,y-.86*s,z+.3*s);K.add(rbox(.3*s,.5*s,.3*s,.05*s),alu(),x,y-.1*s,z-.16*s);
    K.add(new THREE.SphereGeometry(.12*s,12,8).scale(1,1,2.7),dk,x,y-1.14*s,z+.26*s);prop(K,x,y-1.14*s,z+.62*s,.3*s)}};
/* red and blue lamps, brightened and dimmed slowly from missions.js */
const LAMP=[['#ff3a26','#5c1712'],['#4f86ff','#152a5e']].map(([a,b])=>({m:new THREE.MeshBasicMaterial({color:a,fog:false}),on:col(a),off:col(b)}));

const MORE={
skiff(K,c1,num){const al=alu(),ch=chrome(),dk=dark(),gl=glassM(),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),cream='#efe9d6',sky=gloss('skiffblue',{color:'#7fb6cf',shininess:60},.02,.16),skyIn=matte('skiffin',{color:'#6ea6c0'}),tan=matte('tan',{color:'#b9a58c',shininess:34}),grey=matte('seatgrey',{color:'#5d5852',shininess:26}),panel=matte('dash',{color:'#c3bdb5',shininess:24}),ply=matte('ply',{color:'#a98f6d'}),rug=matte('rug',{color:'#6f7678',shininess:2}),band=gloss('t'+c1,{color:c1});
  const H=hull(K,[[-4.55,1.02,.02,1.1,.07,1.56],[-4.05,.4,.32,.76,.68,1.51],[-2.9,-.06,.86,.36,1.2,1.4],[-1.2,-.28,1.13,.08,1.44,1.27],[1.2,-.3,1.2,.01,1.47,1.2],[4.1,-.28,1.16,.01,1.38,1.18]],
    {camber:.02,flare:[-.06,.03],bottom:al,side:FT.side('skiff',c1,num,(g,w)=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#f6f1e1');q.addColorStop(1,'#d8d0ba');g.fillStyle=q;g.fillRect(0,0,w,128);for(let i=1;i<5;i++){g.fillStyle='#8d846d66';g.fillRect(0,16+i*21,w,2);g.fillStyle='#ffffffaa';g.fillRect(0,18+i*21,w,2)}g.fillStyle=c1;g.fillRect(0,9,w,9);g.fillStyle='#1c2426';g.fillRect(0,0,w,7);g.fillStyle='#b9b6ae';g.fillRect(0,116,w,12)}),deck:sky,liner:skyIn,floor:rug,transom:FT.rear('skiff',cream,c1,num),rail:[dk,.045],holes:[Object.assign(hole(-3.4,3.05,1.12,4.5),{floor:.62,tuck:1})]}),y=(z,x=0)=>H.deck(z,x),hx=z=>hole(-3.4,3.05,1.12,4.5).x(z);
  K.both(k=>{/* bright strip along each side, cleats, bow handles */
    K.add(pipe(steps(-1.2,3.2,8).map(z=>[k*(H.side(z,.5)[0]+.03),H.side(z,.5)[1],z]),.035),ch);K.add(rbox(.05,.05,.26,.02),ch,k*.62,y(-3.75,.62)+.07,-3.75);K.add(pipe([[k*1.05,y(-2.9)+.01,-3.0],[k*1.0,y(-3)+.13,-3.1],[k*.88,y(-3)+.13,-3.35],[k*.86,y(-3)+.01,-3.45]],.022),ch);K.add(pipe(steps(-3.3,3.0,16).map(z=>[k*(hx(z)+.02),y(z,hx(z))+.02,z]),.025),al);
    /* plywood seats round the open bow */
    K.add(surf(steps(-2.75,-1.75,6),[0,1],(z,u)=>[k*lerp(.36,Math.max(.36,hx(z)-.01),u),.92,z],[0,1,0]),ply);K.add(surf(steps(-2.75,-1.75,3),[0,1],(z,v)=>[k*.36,lerp(.6,.92,v),z],[-k,0,0]),skyIn);
    /* a cabinet each side with a pale dash and a walkway between */
    K.add(rbox(.74,.66,.78,.06),sky,k*.74,1.02,-1.15);K.add(rbox(.76,.3,.1,.05),panel,k*.74,1.17,-.75,-.12);
    /* windshield: aluminum frames leaning back, with a side pane */
    const A=[k*.38,1.36,-1.5],B=[k*1.2,1.36,-1.42],C=[k*1.16,2.02,-1.02],D=[k*.38,2.06,-1.08],E=[k*1.36,1.28,-.35],P=(a,b)=>[[...a],[...a].map((v,i)=>(v+b[i])/2),[...b]];
    K.add(surf([0,1],[0,1],(u,v)=>[0,1,2].map(i=>lerp(lerp(A[i],B[i],u),lerp(D[i],C[i],u),v)),[0,0,-1]),gl);K.add(surf([0,1],[0,1],(u,v)=>[0,1,2].map(i=>lerp(lerp(B[i],E[i],u),lerp(C[i],E[i],u),v)),[k,0,0]),gl);for(const[p,q]of[[A,B],[B,C],[C,D],[D,A],[C,E]])K.add(pipe(P(p,q),.03),al);
    /* back-to-back seats */
    K.add(rbox(.78,.3,1.66,.1),tan,k*.6,.7,.86);for(const s of[-1,1]){K.add(rbox(.6,.06,.5,.03),grey,k*.6,.85,.86+s*.52);K.add(rbox(.78,.72,.2,.09),tan,k*.6,1.12,.86+s*.1,s*.14);K.add(rbox(.56,.46,.05,.02),grey,k*.6,1.08,.86+s*.215,s*.14)}
    /* folding top: tubes that cross at the side */
    K.add(pipe([[k*1.42,1.22,-.1],[k*1.42,2.3,.65],[k*1.34,3.36,1.35],[k*.7,3.58,1.4],[0,3.62,1.4]],.032),al);K.add(pipe([[k*1.42,1.22,-.1],[k*1.42,2.4,-.38],[k*1.34,3.34,-.62],[k*.7,3.54,-.66],[0,3.58,-.66]],.032),al);K.add(pipe([[k*1.42,1.22,2.1],[k*1.42,2.3,1.35],[k*1.36,3.3,.7]],.026),al);
    K.add(cyl(.05,.07,.1),dk,k*1.2,y(-.2)+.05,-.6)});
  K.add(surf(steps(-3.25,-2.7,4),steps(-1,1,8),(z,u)=>[u*(hx(z)-.01),.92,z],[0,1,0]),ply);K.add(surf(steps(-.36,.36,2),[0,1],(x,v)=>[x,lerp(.6,.92,v),-2.72],[0,0,1]),skyIn);
  K.add(surf(steps(-.78,2.2,8),steps(-1,1,14),(z,u)=>[u*1.38,3.66-.3*Math.pow(Math.abs(u),3.4)-.05*Math.cos((z+.78)/2.98*12.57)-.03,z],[0,1,0]),matte('canvas',{color:cream,shininess:6}));K.add(surf(steps(-.78,2.2,8),steps(-1,1,14),(z,u)=>[u*1.37,3.62-.3*Math.pow(Math.abs(u),3.4)-.05*Math.cos((z+.78)/2.98*12.57)-.03,z],[0,-1,0]),matte('canvas2',{color:'#a49c88'}));
  K.add(cyl(.09,.09,.05),dk,.36,1.19,-.68,1.45);K.add(rbox(.3,.24,.09,.03),dk,.92,1.5,-1.0,-.3);K.add(rbox(.24,.17,.02,.01),matte('fish',{color:'#2d6f86',shininess:90}),.92,1.515,-.95,-.3); // gauge and depth finder
  for(const k of[-1,1])K.add(rbox(.6,.34,.42,.08),matte('can',{color:'#b8301f',shininess:30}),k*.72,.8,-.5); // fuel tanks
  K.add(rbox(.2,.62,.1,.045),ch,0,1.3,-4.56,-.12);
  bench(K,tan,0,.76,2.62,1.7,.26,.5,1);bench(K,tan,0,1.05,2.9,1.7,.5,.14,1,.12);
  FT.motor(K,.12,1.3,4.42,1.08,dk,band);FT.motor(K,-.86,1.12,4.3,.56,matte('kicker',{color:'#1d2f45',shininess:60}),alu())},

police(K,c1,num){const al=alu(),ch=chrome(),dk=dark(),gl=glassM(),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),white=gloss('copwhite',{color:'#f1f3f2'}),navy=gloss('copnavy',{color:'#1d3f8a'}),blk=matte('copseat',{color:'#22282c',shininess:30}),fend=matte('fender',{color:'#23292d',shininess:12});
  const H=hull(K,[[-5,1.08,.03,1.2,.1,1.78],[-4.4,.4,.38,.84,.82,1.71],[-3.1,-.08,.95,.4,1.32,1.56],[-1.2,-.3,1.2,.08,1.52,1.4],[1.5,-.32,1.25,0,1.54,1.31],[4.3,-.3,1.21,0,1.46,1.27]],
    {camber:.05,flare:[-.02,.05],bottom:al,side:FT.side('police',c1,num,(g,w,X)=>{g.fillStyle='#f3f5f4';g.fillRect(0,0,w,128);const bar=(a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(X(a),0);g.lineTo(X(b),0);g.lineTo(X(b-60),128);g.lineTo(X(a-60),128);g.fill()};bar(800,860,'#1d3f8a');bar(872,892,num<90?c1:'#b9c3cf');g.fillStyle='#1d3f8a';g.fillRect(0,96,w,14);g.fillStyle='#20282c';g.fillRect(0,112,w,16);g.font='800 66px Kurland,"Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1d3f8a';g.fillText('POLICE',X(num<90?440:480),54)}),deck:white,liner:matte('copin',{color:'#8d979b'}),floor:rubber(),transom:FT.rear('police','#f3f5f4',c1,num),rail:[fend,.12],holes:[Object.assign(hole(-1.95,3.35,1.16,9),{floor:.66})]}),y=(z,x=0)=>H.deck(z,x);
  /* wheelhouse: low sides, big windows, open at the back */
  K.both(k=>{K.add(rbox(.09,.62,2.9,.04),white,k*1.2,1.62,-.42);K.add(surf([-1.5,.95],[0,1],(z,v)=>[k*lerp(1.2,1.1,v),lerp(1.92,3.36,v),z-(z<0?-.32*v:0)],[k,0,0]),gl);
    for(const[a,b]of[[[k*1.2,1.9,-1.72],[k*1.1,3.4,-1.2]],[[k*1.2,1.9,1.0],[k*1.1,3.4,.95]],[[k*1.2,1.9,-.2],[k*1.1,3.4,-.14]]])K.add(pipe([a,a.map((v,i)=>(v+b[i])/2),b],.045),white);
    K.add(cyl(.05,.08,.5),al,k*.5,.72,.3);K.add(rbox(.66,.16,.6,.08),blk,k*.5,.98,.28);K.add(rbox(.62,.7,.16,.08),blk,k*.5,1.4,.62,.12);
    K.add(pipe([[k*1.34,1.42,1.5],[k*1.34,1.95,1.7],[k*1.34,1.95,3.4],[k*1.3,1.3,3.8]],.035),al);K.add(cyl(.09,.12,.12),dk,k*.85,3.58,-1.0,1.2);K.add(cyl(.08,.08,.03),matte('beam',{color:'#fdf6d8',emissive:'#8a8060'}),k*.85,3.6,-1.07,1.2);
    FT.motor(K,k*.5,1.36,4.6,.92,dk,num<90?gloss('t'+c1,{color:c1}):navy)});
  K.add(rbox(2.42,.62,.09,.04),white,0,1.62,-1.82);K.add(surf([-1.16,1.16],[0,1],(x,v)=>[x*lerp(1,.93,v),lerp(1.92,3.36,v),lerp(-1.82,-1.3,v)],[0,0,-1]),gl);K.add(pipe([[0,1.92,-1.82],[0,2.64,-1.56],[0,3.36,-1.3]],.035),white);
  K.add(rbox(2.2,.4,.5,.08),dk,0,1.62,-1.45);K.add(rbox(2.5,.12,2.75,.06),white,0,3.46,-.12);K.add(rbox(2.52,.05,2.77,.02),navy,0,3.4,-.12);
  K.add(rbox(1.6,.3,.07,.03),navy,0,3.23,1.2);words(K,'POLICE','#ffffff',1.3,.25,0,3.23,1.24); // sign under the back edge of the roof
  K.add(rbox(1.5,.08,.36,.03),dk,0,3.58,-.1);K.add(rbox(.66,.2,.3,.07),LAMP[0].m,-.38,3.71,-.1);K.add(rbox(.66,.2,.3,.07),LAMP[1].m,.38,3.71,-.1);
  K.add(cyl(.02,.02,.5),al,0,3.76,.9);K.add(rbox(1.1,.09,.16,.04),white,0,4.02,.9);K.add(cyl(.012,.02,1.7,6),dk,-1.0,4.31,1.0,.12);K.add(cyl(.012,.02,1.7,6),dk,1.0,4.31,1.0,.12);
  /* bow rail and a push bumper */
  K.add(pipe([[-1.22,1.56,-2.7],[-1.16,2.1,-2.95],[-.8,2.2,-4.1],[0,2.22,-4.75],[.8,2.2,-4.1],[1.16,2.1,-2.95],[1.22,1.56,-2.7]],.035),al);for(const k of[-1,1])K.add(cyl(.025,.025,.56,8),al,k*.78,1.93,-4.05);K.add(rbox(.34,.9,.2,.09),fend,0,1.45,-5.02,-.28);
  bench(K,blk,0,.86,2.75,2.0,.24,.5,3);bench(K,blk,0,1.2,3.02,2.0,.46,.14,3,.1);K.add(rbox(.7,.34,.5,.05),matte('case',{color:'#e26a1e'}),-.7,.68,1.75)},

trawler(K,c1,num){const al=alu(),dk=dark(),gl=glassM(),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),paint=gloss('p'+c1+'tr',{color:c1},.02,.14),white=matte('trwhite',{color:'#f2efe4',shininess:26}),rust=matte('trbrown',{color:'#6b4a33'}),iron=matte('triron',{color:'#4c5558',shininess:40}),net=matte('net',{color:'#2f6b58',shininess:4}),rope=matte('rope',{color:'#c9b78e'}),oran=matte('float',{color:'#e8622a',shininess:40});
  const boards=(()=>{const m=matte('trdeck',{map:pic('trdeckP',256,512,(g,w,h)=>{const q=rng(9);for(let i=0;i<8;i++){g.fillStyle=`hsl(34 ${20+q()*10}% ${46+q()*10}%)`;g.fillRect(i*32,0,31,h);g.fillStyle='#3b2f22';g.fillRect(i*32+31,0,1,h);for(let j=0;j<20;j++){g.fillStyle='#00000012';g.fillRect(i*32+q()*28,q()*h,2,60)}}})});m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;return m})();
  const H=hull(K,[[-5.7,1.5,.03,1.7,.14,2.86],[-5.1,.5,.5,1.15,1.16,2.66],[-3.6,-.2,1.2,.5,1.68,2.22],[-1,-.45,1.5,.08,1.86,1.8],[2.5,-.45,1.54,.03,1.84,1.68],[5,-.3,1.34,.2,1.6,1.82]],
    {camber:.05,flare:[.02,.1],bottom:matte('trbottom',{color:'#6d2218'}),side:FT.side('trawler',c1,num,(g,w)=>{g.fillStyle=c1;g.fillRect(0,0,w,128);g.fillStyle='#f4efe2';g.fillRect(0,0,w,13);g.fillStyle='#f4efe2';g.fillRect(0,92,w,8);g.fillStyle='#7a281c';g.fillRect(0,100,w,28);const q=rng(num*7+3);for(let i=0;i<26;i++){g.fillStyle='#5b2f1a2e';g.fillRect(q()*w,14+q()*20,2+q()*3,20+q()*46)}}),deck:boards,liner:white,floor:boards,transom:FT.rear('trawler',c1,'#f4efe2',num),rail:[rust,.085],holes:[Object.assign(hole(.75,4.65,1.46,9),{floor:1.0})]}),y=(z,x=0)=>H.deck(z,x);
  /* raised sides at the bow */
  K.both(k=>{K.add(surf(steps(-5.6,-2.6,10),[0,1],(z,v)=>[k*(H.at(z)[4]+.03*v),H.at(z)[5]+v*.34*sstep(-2.6,-3.6,z),z],[k,0,0]),paint);K.add(pipe(steps(-5.65,-2.6,10).map(z=>[k*(H.at(z)[4]+.03),H.at(z)[5]+.34*sstep(-2.6,-3.6,z)+.02,z]),.05),rust);
    /* wheelhouse sides */
    K.add(rbox(.1,.82,2.7,.04),white,k*1.12,2.22,-1.15);K.add(surf([-2.4,.12],[0,1],(z,v)=>[k*lerp(1.12,1.08,v),lerp(2.62,4.03,v),z],[k,0,0]),gl);for(const z of[-2.45,-1.15,.16])K.add(rbox(.1,1.46,.12,.03),white,k*1.1,3.31,z);
    /* orange fenders, rail stays */
    for(const z of[1.2,2.6,3.9]){K.add(new THREE.SphereGeometry(.2,14,10).scale(1,1.25,1),oran,k*(H.at(z)[4]+.16),1.36,z);K.add(cyl(.015,.015,.42,5),rope,k*(H.at(z)[4]+.1),1.72,z)}
    K.add(cyl(.05,.05,1.9,8),iron,k*1.3,2.7,4.72);
    K.add(pipe([[0,6.2,.72],[k*.9,4.2,.6],[k*1.75,1.9,.5]],.014),iron)});
  K.add(rbox(2.3,.82,.1,.04),white,0,2.22,-2.47);K.add(surf([-1.06,1.06],[0,1],(x,v)=>[x,lerp(2.62,4.03,v),-2.47],[0,0,-1]),gl);for(const x of[-.37,.37])K.add(rbox(.09,1.44,.1,.03),white,x,3.31,-2.47);
  K.add(rbox(.78,.82,.1,.04),white,.74,2.22,.2);K.add(rbox(.78,.82,.1,.04),white,-.74,2.22,.2);
  /* a half door, so the skipper still shows from behind */
  K.add(rbox(.7,.8,.07,.03),rust,0,2.21,.2);for(const q of[-.17,.17])K.add(rbox(.24,.56,.03,.012),matte('trdoor',{color:'#8a6142'}),q,2.21,.24);K.add(rbox(.76,.06,.16,.02),rust,0,2.63,.2);K.add(new THREE.SphereGeometry(.045,10,8),matte('brass',{color:'#d9a441',shininess:120,specular:'#aaa'}),.27,2.32,.28);
  /* boarding ladder and home port on the stern */
  for(const q of[-1.32,-.9])K.add(pipe([[q,-.12,5.13],[q,1.1,5.14],[q,1.98,5.14],[q,2.08,5.04],[q,1.98,4.86]],.034),iron);for(let i=0;i<6;i++)K.add(cyl(.026,.026,.42,8),iron,-1.11,.04+i*.33,5.14,0,0,Math.PI/2);for(const q of[-1.32,-.9])K.add(rbox(.05,.05,.14,.015),iron,q,1.3,5.06);
  words(K,'KETTLE FALLS','#f4efe2',2.0,.34,.2,1.42,5.015);
  K.add(rbox(2.62,.14,3.1,.06),white,0,4.13,-1.12);K.add(rbox(2.66,.07,3.14,.03),paint,0,4.07,-1.12);K.add(rbox(2.0,.36,.45,.05),iron,0,2.46,-2.1);K.add(rbox(.7,.14,.6,.05),iron,0,1.86,-.62);K.add(cyl(.06,.09,.34),iron,0,1.88,-.62);
  K.add(cyl(.13,.13,1.3,14),dk,-.85,4.7,.02);K.add(cyl(.15,.15,.18,14),iron,-.85,5.05,.02);K.add(rbox(1.0,.1,.16,.04),white,.35,4.65,-1.3);K.add(cyl(.03,.03,.4),iron,.35,4.4,-1.3);
  K.add(rbox(.4,2.0,.2,.07),rust,0,2.42,-5.72,-.03);
  /* mast, boom, lines, and the drum that winds the net */
  K.add(cyl(.07,.11,4.7),rust,0,4.1,.72);K.add(pipe([[0,3.0,.75],[0,4.4,2.7],[0,5.3,4.5]],.065),rust);K.add(pipe([[0,6.35,.72],[0,5.8,2.7],[0,5.32,4.45]],.014),iron);K.add(pipe([[0,6.35,.72],[0,4.7,-2.6],[0,3.2,-5.5]],.014),iron);K.add(pipe([[0,5.28,4.45],[0,3.9,4.0],[0,2.7,3.4]],.02),rope);
  K.add(rbox(2.72,.12,.12,.04),iron,0,3.66,4.72);K.add(cyl(.52,.52,1.9,20),net,0,1.72,3.35,0,0,Math.PI/2);for(const k of[-1,1]){K.add(cyl(.68,.68,.07,22),iron,k*.98,1.72,3.35,0,0,Math.PI/2);K.add(rbox(.1,.7,.3,.03),iron,k*1.1,1.36,3.35)}
  for(let i=0;i<5;i++)K.add(new THREE.TorusGeometry(.535,.035,6,20),i%2?rope:net,-.7+i*.35,1.72,3.35,0,Math.PI/2,0);for(let i=0;i<4;i++)K.add(new THREE.SphereGeometry(.1,10,8),oran,-.6+i*.4,2.22,3.42);
  for(const[x,z,h]of[[-.95,1.4,0],[-.95,1.4,1],[-.3,1.36,0],[.95,1.5,0]]){K.add(rbox(.58,.26,.44,.03),matte(h?'crate2':'crate1',{color:h?'#3a77a8':'#d8cfae'}),x,1.16+h*.27,z,0,x*.1);if(x!==-.95||h)for(let i=0;i<4;i++)K.add(new THREE.SphereGeometry(.07,8,6).scale(1,.6,2.4),matte('trout',{color:'#a9b7bd',shininess:90}),x-.18+i*.12,1.31+h*.27,z,0,i*.4)}
  K.add(cyl(.16,.16,.5),iron,0,2.7,-4.1,0,0,Math.PI/2);K.add(new THREE.TorusGeometry(.26,.05,8,22),oran,.7,2.32,.28)}};
