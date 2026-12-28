/* The drivers: cartoon people built from simple shapes. Forward is -z, y=0 is the seat. */
const CHARS=[
  {id:'eric',name:'Eric',skin:'#e0a88c',hairD:'#4e3a28',hairL:'#8d6c4b',beardD:'#6b4c2c',beardL:'#a98452',browD:'#5b4029',browL:'#8a6641',shirt:'#2a62b8',iris:'#6f8a86',head:[.4,.5,.42],jaw:.98,build:[.4,.3],face:'beard',lid:1.5,wear:'ball',w1:'#24406b',w2:'#1a2f50',w3:'#f0ead8',mark:'fish'},
  {id:'john',name:'John',skin:'#e3b09a',hairD:'#a07c55',hairL:'#cfa97a',beardD:'#a98a63',beardL:'#dcc49c',browD:'#94734f',browL:'#bb9870',shirt:'#f4f2ec',iris:'#7d8f86',head:[.47,.47,.44],jaw:1.15,build:[.5,.42],face:'mustache',lid:1.34,chef:1},
  {id:'jeannie',name:'Jeannie',skin:'#e2ab92',hairD:'#33241a',hairL:'#6f5338',browD:'#3d2b1f',browL:'#5f4633',shirt:'#7b3f98',iris:'#5f7f95',head:[.41,.47,.42],jaw:.95,build:[.37,.29],face:'grin',lips:'#a8474a',lid:1.42,nose:.92,hair:'long',len:.78,wave:.035,part:.25,glasses:'brow',wear:'sun'},
  {id:'natalie',name:'Natalie',skin:'#efc3a8',hairD:'#6b4a2c',hairL:'#b98f5c',browD:'#5f452e',browL:'#86684a',shirt:'#3f5866',iris:'#5a4433',head:[.375,.45,.4],jaw:.86,build:[.31,.25],size:.95,face:'plain',lips:'#c0696a',lid:1.42,nose:.76,hair:'long',len:.98,wave:.06,part:-.3,scarf:'#aeb4b8',wear:'goggles'},
  {id:'katelyn',name:'Katelyn',skin:'#ecbd9f',hairD:'#4b2c1c',hairL:'#925c38',browD:'#3f281b',browL:'#5e4130',shirt:'#c4532a',iris:'#4a3426',head:[.375,.46,.4],jaw:.88,build:[.32,.25],size:.97,face:'plain',lips:'#c26a66',lid:1.5,nose:.8,hair:'long',len:1.08,wave:.015,part:.0,streak:1},
  {id:'raigen',name:'Raigen',skin:'#f3cdb2',hairD:'#b08a55',hairL:'#f0d9a4',browD:'#94754c',browL:'#bd9c6c',shirt:'#28b3a6',iris:'#6b5236',head:[.39,.44,.4],jaw:.92,build:[.3,.24],size:.9,face:'grin',lips:'#cf7a74',lid:1.36,nose:.7,hair:'long',len:.95,wave:.012,part:.1,wear:'daisies'},
  {id:'jessica',name:'Jessica',skin:'#dfae97',hairD:'#1d1614',hairL:'#4b3a33',browD:'#2a1f1b',browL:'#46362f',shirt:'#e0726c',iris:'#5b5147',head:[.38,.47,.41],jaw:.9,build:[.33,.26],face:'plain',lips:'#b05e60',lid:1.5,nose:.86,hair:'up'},
  {id:'elizabeth',name:'Elizabeth',skin:'#eabfa6',hairD:'#5a4028',hairL:'#a07b51',browD:'#5c4430',browL:'#80634a',shirt:'#e3b02c',iris:'#6d8186',head:[.39,.45,.4],jaw:.9,build:[.32,.26],size:.96,face:'plain',lips:'#c56f6c',lid:1.52,nose:.8,hair:'long',len:.72,wave:.085,part:.15,wear:'captain'},
  {id:'jaymes',name:'Jaymes',skin:'#e6b59b',hairD:'#231b17',hairL:'#4f4037',beardD:'#2d231d',beardL:'#574639',browD:'#2b211b',browL:'#4a3b31',shirt:'#3f8a4d',iris:'#6a7a70',head:[.44,.49,.43],jaw:1.04,build:[.46,.36],face:'beard',lid:1.45,bald:.1,full:.07,glasses:'rect',wear:'ball',w1:'#c01f2b',w2:'#56504a',w3:'#f3efe6',mark:'oars'},
  {id:'makenzie',name:'Makenzie',skin:'#eab49c',hairD:'#170f0d',hairL:'#40302a',browD:'#33241d',browL:'#523d33',shirt:'#cf2f3a',iris:'#6d8c9c',head:[.41,.46,.42],jaw:.95,build:[.38,.3],face:'plain',lips:'#b9555a',lid:1.4,nose:.9,hair:'long',len:.8,wave:.02,part:-.2,hoops:1,wear:'crown'}];
const CMAT={},cm=c=>CMAT[c]||(CMAT[c]=new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.07}));
const part=(g,geo,c,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,typeof c==='string'?cm(c):c);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m};
const skinM=c=>CMAT['s'+c]||(CMAT['s'+c]=new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.16}));
const LOWB=new THREE.SphereGeometry(1,9,7),BALL=new THREE.SphereGeometry(1,20,14),PILL=(r,l)=>new THREE.CapsuleGeometry(r,l,5,12);
/* a ball pushed about by f(x,y,z), which returns a new point */
function mold(f,w=30,h=22){const g=new THREE.SphereGeometry(1,w,h),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i),p.getY(i),p.getZ(i)));g.computeVertexNormals();
  const n=g.attributes.normal,row=w+1;for(let j=0;j<=h;j++){const a=j*row,b=a+w;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return g}
/* a shell over the head that shows only where on(x,y,z) is near 1 and sinks under the skin elsewhere; it is the dark layer under the tufts */
const shell=(HW,HH,HD,jaw,thick,on)=>mold((x,y,z)=>{const k=on(x,y,z),q=lerp(.9,1+thick,k),j=y<-.05?lerp(1,jaw,Math.min(1,(-y-.05)*2)):1-.05*y;return[x*HW*j*q,y*HH*q,z*HD*(y<-.3&&z>0?.92:1)*q]},40,32);
const HMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function crop(HW,HH,HD,thick,on,dark,light){const g=mold((x,y,z)=>{const k=on(x,y,z),q=lerp(.93,1+thick,k),j=y<-.05?1:1-.05*y;return[x*HW*j*q,y*HH*q,z*HD*q]},72,56),p=g.attributes.position,a=col(dark),b=col(light),m=new THREE.Color(),C=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i)/HW,y=p.getY(i)/HH,z=p.getZ(i)/HD,n=vn(Math.atan2(x,z)*26+60,y*7+9)*.6+vn(Math.atan2(x,z)*55+90,y*13)*.4;m.copy(a).lerp(b,clamp(.12+n*.75));C.push(m.r,m.g,m.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
/* hair, beards and brows: many small tapered tufts in one mesh. each: p root, d direction, n outward, l length, r radius, c shade 0 to 1 */
const TMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#ffffff',emissiveIntensity:0});
function tufts(L,dark,light){const P=[],N=[],C=[],a=col(dark),b=col(light),m=new THREE.Color(),S=4,rings=[[0,.55],[.35,1],[.72,.7],[1,0]];
  for(const t of L){const d=t.d.clone().normalize(),n=t.n.clone().addScaledVector(d,-t.n.dot(d)).normalize(),w=V3().crossVectors(d,n),R=rings.map(([k,q])=>{const o=t.p.clone().addScaledVector(d,k*t.l).addScaledVector(n,-(k*k)*t.l*(t.curl||0));return Array.from({length:S},(_,i)=>{const g=i/S*6.2832;return[o.clone().addScaledVector(w,Math.cos(g)*t.r*q).addScaledVector(n,Math.sin(g)*t.r*q*.62),n.clone().multiplyScalar(1.1).addScaledVector(w,Math.cos(g)*.75).normalize(),k]})});
    const v=(q)=>{P.push(q[0].x,q[0].y,q[0].z);N.push(q[1].x,q[1].y,q[1].z);m.copy(a).lerp(b,clamp(t.c*.75+q[2]*.3));C.push(m.r,m.g,m.b)};
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<S;i++){const A=R[r][i],B=R[r][(i+1)%S],D=R[r+1][i],E=R[r+1][(i+1)%S];v(A);v(D);v(B);if(r<rings.length-2){v(B);v(D);v(E)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return new THREE.Mesh(g,TMAT)}
const CMESH=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function bake(root,keep){const P=[],N=[],C=[],gone=[];root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),M=new THREE.Matrix4(),NM=new THREE.Matrix3(),v=V3();
  const walk=o=>{if(keep.includes(o))return;if(o.isMesh){M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);const G=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=G.attributes.position,n=G.attributes.normal,q=G.attributes.color,k=o.material.color,lit=o.material.emissiveIntensity>.1&&!q?1.14:1;
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(NM).normalize();N.push(v.x,v.y,v.z);q?C.push(q.getX(i),q.getY(i),q.getZ(i)):C.push(k.r*lit,k.g*lit,k.b*lit)}gone.push(o)}o.children.slice().forEach(walk)};root.children.slice().forEach(walk);gone.forEach(o=>o.parent.remove(o));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));root.add(new THREE.Mesh(g,CMESH))}
/* a cap of hair measured from the back of the head out to a hairline, so its edge is smooth. T: [angle round from the top, how far forward], in degrees */
function hairCap(HW,HH,HD,thick,T,dark,light,pt=0,c={}){const vol=c.vol||0,nu=96,nv=22,P=[],C=[],ix=[],D=col(dark),B=col(light),m=new THREE.Color(),R=x=>x*Math.PI/180,
    lim=f=>{let i=0;while(i<T.length-2&&f>T[i+1][0])i++;const[a,p]=T[i],[b,q]=T[i+1];return lerp(p,q,sstep(0,1,(f-a)/(b-a)))};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const f=-180+360*i/nu,t=j/nv,side=clamp(Math.abs(f-pt*40*sstep(90,0,Math.abs(f))),0,180),th=R(lim(side)*t),a=R(f),x=Math.sin(th)*Math.sin(a),y=Math.sin(th)*Math.cos(a),z=Math.cos(th),st=(vn(f*.33+90,t*2)-.5)*.02*t,q=1+thick*Math.sqrt(1-Math.max(0,(t-.86)/.14)**2)*(.9+.1*t)+st*(1-t*t)-(t>.99?.03:0)+vol*Math.max(0,x*0+y*.72+z*.66)**2,k=y<-.05?1:1-.05*y;
    P.push(x*HW*k*q,y*HH*q,z*HD*q);const n=vn(f*.42+90,t*2.4)*.6+vn(f*1.1+40,t*4)*.4;m.copy(D).lerp(B,clamp(.06+n*.85));if(c.streak)m.lerp(col('#9a3fe0').multiplyScalar(.55+.7*n),sstep(12,17,f)*sstep(41,36,f));C.push(m.r,m.g,m.b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i;ix.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return new THREE.Mesh(g,CMESH)}
/* long hair: one curtain round the back and sides, ridged and streaked like strands. a is the angle from straight back */
function curtain(HW,HH,HD,c){const nu=84,nv=26,P=[],C=[],ix=[],D=col(c.hairD),B=col(c.hairL),m=new THREE.Color(),A=1.92;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,a=u*A,v=j/nv,fr=Math.abs(u),s1=vn(u*17+40,3.3),s2=vn(u*41+11,8.1),L=c.len*(1-.1*sstep(.55,1,fr))*(.9+.16*s1),y=lerp(.38,-L,v),rg=(s1-.5)*.075*v+(s2-.5)*.04*Math.min(1,v*3),
      w=c.wave*Math.sin(v*9+u*5+s1*3)*sstep(.15,.6,v),q=(lerp(.98,1.1,sstep(0,.24,v))+.05*Math.sin(Math.PI*Math.min(1,v*1.2))+rg+w)*(1-.16*sstep(.55,1,v)),top=Math.sqrt(Math.max(0,1-(Math.max(0,y)/HH)**2));
      P.push(Math.sin(a)*HW*q*lerp(1,top,sstep(.35,0,v))+w*.4,y,Math.cos(a)*HD*q*lerp(1,top,sstep(.35,0,v)));const t=vn(u*38+70,v*2.2)*.6+vn(u*90+20,v*3)*.4;m.copy(D).lerp(B,clamp(.06+t*.85-.12*v));if(c.streak)m.lerp(col('#9a3fe0').multiplyScalar(.55+.7*t),Math.max(sstep(.8,.84,u),sstep(.2,.24,u)*sstep(.42,.38,u)));C.push(m.r,m.g,m.b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i;ix.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return new THREE.Mesh(g,CMESH)}
function buildChar(c0,lite){const c={nose:1,...c0,skin:skinM(c0.skin)},g=new THREE.Group(),[HW,HH,HD]=c.head,[BW,BD]=c.build,U=g.userData;
  /* body */
  const bod=U.body=new THREE.Group();g.add(bod);
  part(bod,mold((x,y,z)=>{const k=y>0?1-.1*y*y:1+.06*(-y);return[x*BW*k,y*.52+(y>.7?-.04:0),z*BD*(k+(z<0&&y<.2?.12:0))]}),c.shirt,0,.5,0);
  part(bod,new THREE.CylinderGeometry(c.hair?.115:.15,c.hair?.15:.18,.22,14),c.skin,0,1.04,0);
  for(const k of[-1,1])part(bod,PILL(.15,.42),c.chef?'#4a4d52':'#4b4336',k*.2,.06,-.32).rotation.x=Math.PI/2; // legs
  if(c.chef){part(bod,new THREE.CylinderGeometry(.2,.24,.12,18),c.shirt,0,1.0,0);for(const k of[-1,1])for(let i=0;i<4;i++)part(bod,BALL,'#3c4146',k*.12,.82-i*.17,-BD*(i?1.09:.93)+.0,.03,.03,.02);part(bod,new THREE.TorusGeometry(.17,.045,8,18),'#c8382c',0,1.05,0).rotation.x=Math.PI/2;part(bod,new THREE.ConeGeometry(.09,.2,4),'#c8382c',0,.95,-.24).rotation.x=2.9}
  else part(bod,new THREE.TorusGeometry(.17,.035,8,18),'#'+cm(c.shirt).color.clone().multiplyScalar(.62).getHexString(),0,.98,0).rotation.x=Math.PI/2;
  if(c.scarf){for(let i=0;i<3;i++){const t=part(bod,new THREE.TorusGeometry(.2-.012*i,.062,8,22),i%2?'#8d9499':c.scarf,0,1.0+i*.05,-.01);t.rotation.set(Math.PI/2+.12*(i-1),.1*(i-1),0)}part(bod,BALL,'#2a2d31',0,1.0,-.25,.045,.05,.03);part(bod,PILL(.055,.26),c.scarf,.1,.84,-BD*1.0).rotation.z=.15}
  /* arms: straight, turning at the shoulder */
  U.arms=[-1,1].map(k=>{const a=new THREE.Group();a.position.set(k*(BW*.88),.84,0);const s=c.chef?.5:.24;part(a,PILL(.125,s-.05),c.shirt,0,-s/2,0);if(!c.chef)part(a,PILL(.09,.34),c.skin,0,-.42,0);else part(a,new THREE.CylinderGeometry(.135,.135,.07,14),'#dedbd2',0,-.52,0);part(a,BALL,c.skin,0,-.68,0,.115,.13,.115);bod.add(a);a.userData.k=k;return a});
  /* head */
  const h=U.head=new THREE.Group();h.position.y=1.5;bod.add(h);let hang=null;
  part(h,mold((x,y,z)=>{const j=y<-.05?lerp(1,c.jaw,Math.min(1,(-y-.05)*2)):1-.05*y;return[x*HW*j,y*HH,z*HD*(y<-.3&&z>0?.92:1)]}),c.skin);
  if(c.hair!=='long')for(const k of[-1,1]){part(h,BALL,c.skin,k*HW*1.0,-.03,.05,.055,.12,.09).rotation.y=k*.35}
  /* face: z of the skin at a point, so everything sits on it */
  const r=rng(c.id.length*97+5),skz=(x,y)=>-HD*Math.sqrt(Math.max(.02,1-(x/HW)**2-(y/HH)**2)),at=(x,y,o=0)=>V3(x,y,skz(x,y)-o),out=(x,y,z)=>V3(x/HW/HW,y/HH/HH,z/HD/HD).normalize();
  for(const k of[-1,1]){const ex=k*HW*.39,ey=.075,ez=skz(ex,ey);const e=new THREE.Group();e.position.set(ex,ey,ez+.028);e.rotation.y=-k*.2;h.add(e);
    part(e,BALL,'#f7f4ee',0,0,0,.07,.062,.045);part(e,BALL,c.iris,-k*.006,-.002,-.028,.04,.042,.022);part(e,BALL,'#15181a',-k*.006,-.002,-.039,.022,.024,.014);part(e,BALL,'#ffffff',-k*.006+.014,.014,-.05,.008,.008,.005);
    const ld=new THREE.Group();ld.position.y=.002;ld.rotation.set(.62,0,k*-.1);e.add(ld);part(ld,new THREE.SphereGeometry(1,20,10,0,6.2832,0,c.lid),c.skin,0,0,0,.078,.074,.062);
    const rim=[];for(let q=0;q<=10;q++){const a=Math.PI*(1.06+.88*q/10);rim.push(V3(.079*Math.sin(c.lid)*Math.cos(a),.074*Math.cos(c.lid),.063*Math.sin(c.lid)*Math.sin(a)))}part(ld,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim),16,c.hair?.0085:.0055,5),c.hair?'#3a2620':'#6b4a3c')}
  part(h,mold((x,y,z)=>[x*(.044+.022*Math.max(0,-y)),y*.085,z*.06]),c.skin,0,-.02,-HD*.985,c.nose,1,c.nose);part(h,BALL,c.skin,0,-.078,-HD*(.99+.07*c.nose),.066*c.nose,.052*c.nose,.06*c.nose);
  const brow=[];for(const k of[-1,1])for(let i=0;i<15;i++){const t=i/14,x=k*(HW*.17+t*HW*.44),y=(c.hair?.208+.03*Math.sin(t*2.1+.55):.2+.035*Math.sin(t*2.6))+(r()-.5)*(c.hair?.008:.016),p=at(x,y,-.004);brow.push({p,d:V3(k,(c.hair?.1:.25)-t*.7,.25*t),n:out(p.x,p.y,p.z),l:c.hair?.06:.075,r:c.hair?.0095:.015,c:r()})}
  h.add(tufts(brow,c.browD,c.browL));
  const line=(w,y,bow,rad,o,cl='#8a463c')=>{const q=[];for(let i=0;i<=12;i++){const t=i/6-1;q.push(at(t*w,y+bow*t*t,o))}return part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),24,rad,7),cl)};
  const scatter=(n,on,f)=>{const L=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*q,z=Math.sin(a)*q;if(on(x,y,z)<.5)continue;const j=y<-.05?lerp(1,c.jaw,Math.min(1,(-y-.05)*2)):1-.05*y,p=V3(x*HW*j,y*HH,z*HD*(y<-.3&&z>0?.92:1)),nn=out(p.x,p.y,p.z);L.push(f(p,nn,x,y,z))}return L};
  const down=(nn,lift,side=0)=>{const d=V3(side,-1,0);d.addScaledVector(nn,-d.dot(nn)).normalize();return d.addScaledVector(nn,lift)};
  /* a mustache combed outward from under the nose, in rows */
  const stache=(w,drop,rows,len,rad)=>{const L=[];for(const k of[-1,1])for(let j=0;j<rows;j++)for(let i=0;i<17;i++){const t=(i+r()*.6)/17,x=k*(-.008+t*w),y=-.128-j*.013-drop*t*t+(r()-.5)*.012,p=at(x,y,.012+.026*(1-t)-j*.003);L.push({p,d:V3(k*(.55+t*.5),-.75-t*.25,.1+t*.35),n:out(p.x,p.y,p.z),l:len*(1-.25*t),r:rad*(1-.35*t),c:r(),curl:.12})}return L};
  if(c.face==='beard'){
    /* the beard follows the jaw up to the ears, dips under the cheeks and leaves the mouth clear */
    const lim=(x)=>{const a=Math.abs(x);return lerp(lerp(-.42,-.2,sstep(.12,.42,a)),.16,sstep(.55,.98,a))},on=(x,y,z)=>sstep(lim(x)+.04,lim(x)-.04,y)*sstep(.36,.2,z);
    part(h,shell(HW,HH,HD,c.jaw,.035,on),c.beardD);
    h.add(tufts([...scatter(lite?1000:2300,on,(p,n,x,y,z)=>{const ch=sstep(-.35,-.95,y)*sstep(.4,-.2,z),e=sstep(0,.18,lim(x)-y);p.addScaledVector(n,.004);return{p,d:down(n,.1+.12*r()+ch*.15,-x*.35),n,l:(.085+.05*r())*(.6+.4*e)+ch*(.09+(c.full||0)),r:(.0125+.005*r())*(lite?1.5:1),c:clamp(.3+.4*r()+.25*sstep(-.3,-.7,z)*(1-ch)),curl:.16}}),...stache(.15,.075,5,.09,.0125)],c.beardD,c.beardL));
    U.smile=line(.082,-.226,.022,.009,.014);U.mouth=part(h,BALL,'#4a1b1a',0,-.235,skz(0,-.235)-.004,.062,.05,.03);
    const hl=(x,y,z)=>{const f=sstep(.05,-.5,z);return lerp(lerp(-.45,-.02,sstep(.35,.0,z)),.68+(c.bald||0)+.13*sstep(.12,.5,Math.abs(x)),f)},ho=(x,y,z)=>sstep(hl(x,y,z)-.07,hl(x,y,z)+.05,y);
    part(h,crop(HW,HH,HD,.034,ho,c.hairD,c.hairL),HMAT)}
  else if(c.hair){ // clean faces
    const G=U.smile=new THREE.Group();h.add(G);const mv=o=>{G.add(o);return o};
    if(c.face==='grin'){const y=-.225;mv(part(h,mold((x,q,z)=>{const X=x*.112,Y=y+.03*(X/.112)**2*1.2-.022+q*.03*(1-x*x*.8);return[X,Y,skz(X,Y)-.004+z*.012]}),'#fbf9f4'));mv(line(.12,y-.003,.036,.0095,.006,c.lips));mv(line(.12,y-.052,.085,.012,.006,c.lips))}
    else{mv(line(.082,-.232,.016,.011,.003,c.lips));mv(line(.056,-.246,.016,.0125,.004,c.lips))}
    U.mouth=part(h,BALL,'#5a1f22',0,-.242,skz(0,-.242)+.006,.07,.055,.03);
    const pt=c.part||0;
    if(c.hair==='long'){ // parted on top, falling past the temples and over the ears
      h.add(hairCap(HW,HH,HD,.095,[[0,126],[22,134],[50,133],[78,125],[100,121],[128,112],[150,95],[180,85]],c.hairD,c.hairL,pt,c));hang=U.hang=new THREE.Group();h.add(hang);hang.add(curtain(HW,HH,HD,c))}
    else{ // swept up and pinned: height at the crown, piled curls, loops that got away and wisps at the neck
      h.add(hairCap(HW,HH,HD,.085,[[0,134],[26,137],[52,131],[74,115],[90,104],[108,84],[135,62],[180,56]],c.hairD,c.hairL,0,{vol:.2}));
      const cols=[c.hairD,'#33261f','#43332b',c.hairL],q=rng(23),curl=(x,y,z,R0,turn,tilt,spin,rad,cl)=>{const L=[];for(let i=0;i<=14;i++){const t=i/14,a=t*turn,e=R0*(1-.45*t);L.push(V3(Math.cos(a)*e,Math.sin(a)*e,.05*Math.sin(t*3)))}const m=part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),22,rad,7),cl,x,y,z);m.rotation.set(tilt,spin,q()*6);return m};
      for(let i=0;i<20;i++){const a=i*2.39996,e=Math.sqrt((i+.5)/20)*.95,u=Math.cos(a)*e,v=Math.sin(a)*e,x=u*.27,y=.33+v*.21,z=HD*(1.02-.1*u*u)-v*.17;curl(x,y,z,.1+.035*q(),5.2,-.55-v*.5,u*.75,.042+.014*q(),cols[i%4])}
      part(h,new THREE.TorusGeometry(.082,.017,7,20),c.hairD,.2,.56,HD*.62).rotation.set(.1,.5,0);part(h,new THREE.TorusGeometry(.06,.014,7,18),c.hairL,-.13,.6,HD*.5).rotation.set(.3,-.4,0);part(h,new THREE.TorusGeometry(.055,.014,7,18),c.hairD,.3,.4,HD*.78).rotation.set(0,1,0);
      const W=[];for(let i=0;i<34;i++){const a=(i/33*2-1)*1.15,y=-.27+.03*q(),p=V3(Math.sin(a)*HW*.93,y,Math.cos(a)*HD*.9);W.push({p,d:V3((q()-.5)*.5,-1,-.1),n:V3(p.x,0,p.z),l:.1+.1*q(),r:.013,c:q(),curl:-.25})}for(const k of[-1,1])for(let i=0;i<5;i++)W.push({p:V3(k*HW*.985,.06-i*.012,-.09-i*.016),d:V3(-k*.1,-1,-.12),n:V3(k,0,0),l:.11+.05*q(),r:.009,c:q(),curl:.12});h.add(tufts(W,c.hairD,c.hairL));
      const F=new THREE.Group();F.position.set(-.385,.2,.07);F.rotation.set(0,1.45,0);F.scale.setScalar(1.15);h.add(F);for(let i=0;i<5;i++){const a=i*1.2566;part(F,LOWB,'#f2553d',Math.cos(a)*.075,Math.sin(a)*.075,-.01,.068,.068,.026)}part(F,LOWB,'#ffd34a',0,0,-.045,.03,.03,.04)}}
  else{
    h.add(tufts(stache(.155,.05,6,.085,.0135),c.beardD,c.beardL));
    U.smile=line(.15,-.272,.05,.0095,-.001);U.mouth=part(h,BALL,'#4a1b1a',0,-.268,skz(0,-.268)+.006,.085,.058,.03);
    const hl=(x,y,z)=>lerp(lerp(-.45,-.1,sstep(.35,.0,z)),2,sstep(.0,-.22,z)),ho=(x,y,z)=>sstep(hl(x,y,z)-.07,hl(x,y,z)+.05,y)*(y<.7?1:0);
    part(h,crop(HW,HH,HD,.02,ho,c.hairD,c.hairL),HMAT)}
  if(c.glasses){const F=c.glasses==='rect',fc=F?'#23262b':'#1f2c4a',ez=skz(HW*.39,.06)-.075,W=F?.105:.108,H=F?.068:.08,q=(k,t)=>{const a=t*6.2832,x=Math.cos(a),y=Math.sin(a),e=F?.45:.72;return V3(k*HW*.42+Math.sign(x)*Math.abs(x)**e*W,.062+Math.sign(y)*Math.abs(y)**e*H*(y<0&&!F?1.08:1),ez+.05*Math.abs(k*HW*.42+x*W)/HW)};
    for(const k of[-1,1]){const L=[];for(let i=0;i<=40;i++)L.push(q(k,i/40));part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),50,F?.0095:.0055,6),F?fc:'#b9bcc2');
      if(!F)part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.slice(0,21)),24,.0125,6),fc);
      const o=q(k,k>0?0.02:.48);part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([o,V3(k*HW*1.02,.075,-HD*.45),V3(k*HW*1.04,.06,.06)]),12,.011,6),fc)}
    part(h,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([q(-1,0),V3(0,.085,ez-.004),q(1,.5)]),10,.009,6),F?fc:'#b9bcc2')}
  if(c.hoops)for(const k of[-1,1])part(h,new THREE.TorusGeometry(.055,.009,7,22),'#e8c65a',k*HW*1.16,-.21,-.06).rotation.y=1.2;
  if(c.wear){const t=U.hat=new THREE.Group(),K=c.hair?1.125:1.065,A=HW*K,B=HD*K,tube=(L,rad,cl,n=40,o=t)=>part(o,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),n,rad,7),cl),ring=(y,k,rad,cl)=>part(t,new THREE.TorusGeometry(1,rad,8,48),cl,0,y,0,A*k,B*k,1).rotation.x=Math.PI/2;h.add(t);U.hatY=.24;t.position.set(0,.24,.02);
    if(c.wear==='ball'){t.rotation.x=.05; // baseball cap: domed panels, stitched seams, curved bill
      part(t,mold((x,y,z)=>[x*A*(1-.05*Math.max(0,y)),Math.max(y,-.08)*(.335+(z<0?.03*-z:0)),z*B]),c.w1);for(let i=0;i<3;i++){const a=i*Math.PI/3+.52,L=[];for(let q=0;q<=16;q++){const e=q/16*Math.PI,x=Math.cos(e)*Math.cos(a),z=Math.cos(e)*Math.sin(a),y=Math.sin(e);L.push(V3(x*A*(1.004-.05*y),y*(.337+(z<0?.03*-z:0))+.002,z*B*1.004))}tube(L,.005,c.w2,30)}
      part(t,LOWB,c.w2,0,.34,0,.035,.02,.035);const bl=part(t,mold((x,y,z)=>[x*.31*(1-.12*Math.max(0,-z)),y*.02-.75*(x*.31)**2-.03*Math.max(0,-z),z*.34]),c.w2,0,.005,-B*.86);bl.rotation.x=.06;
      const E=new THREE.Group();E.position.set(0,.165,-B*.945);E.rotation.x=.42;t.add(E);
      if(c.mark==='fish'){part(E,BALL,c.w3,0,0,0,.13,.095,.02);part(E,BALL,'#c2532d',-.012,0,-.018,.07,.032,.014);const f=part(E,new THREE.ConeGeometry(.034,.05,3),'#c2532d',.075,0,-.018);f.rotation.z=Math.PI/2;f.scale.z=.35;part(E,LOWB,'#20262c',-.052,.008,-.031,.007,.007,.005)}
      else if(c.mark==='badge'){part(E,BALL,c.w3,0,0,0,.055,.07,.02);part(E,BALL,'#1b2745',0,.005,-.014,.026,.03,.012)}
      else{for(const k of[-1,1]){const o=new THREE.Group();o.rotation.z=k*.85;o.position.z=-.012;E.add(o);part(o,PILL(.011,.19),c.w3);part(o,BALL,c.w3,0,.115,0,.028,.05,.012)}part(E,BALL,c.w3,0,.0,-.02,.03,.03,.012)}}
    if(c.wear==='sun'){t.rotation.x=.1;const st='#e3c581'; // wide straw hat
      part(t,mold((x,y,z)=>[x*A*.98*(1-.12*Math.max(0,y)),Math.min(Math.max(y,-.05),.82)*.36,z*B*.98]),st,0,.02,0);part(t,mold((x,y,z)=>{const a=Math.atan2(z,x),q=Math.hypot(x,z);return[x*.76,y*.016-.05*q*q+.028*q*q*Math.sin(a*3+.6),z*.76]},60,20),st,0,.02,0);for(const q of[.5,.6,.7])part(t,new THREE.TorusGeometry(q,.006,5,60),'#c7a55f',0,.028-.05*(q/.76)**2,0).rotation.x=Math.PI/2;
      ring(.09,.985,.06,'#7b3f98');ring(.055,.99,.05,'#6a3385')}
    if(c.wear==='goggles'){U.hatY=.2;t.position.y=.2;t.rotation.x=.42;ring(0,1.045,.045,'#5a3a26');ring(.03,1.04,.03,'#6d4931');for(const k of[-1,1]){const e=new THREE.Group();e.position.set(k*.125,.01,-B*.985);e.rotation.y=-k*.28;t.add(e);part(e,new THREE.CylinderGeometry(.1,.115,.075,20),'#6b4630').rotation.x=Math.PI/2;part(e,new THREE.TorusGeometry(.1,.018,8,24),'#c9a24a',0,0,-.04);part(e,BALL,'#5fb3c8',0,0,-.035,.09,.09,.022);part(e,BALL,'#d6f0f5',-.03,.035,-.054,.02,.028,.006)}part(t,PILL(.02,.06),'#c9a24a',0,.01,-B*1.02).rotation.z=Math.PI/2}
    if(c.wear==='daisies'){U.hatY=.23;t.position.y=.23;t.rotation.x=.3;ring(0,.97,.05,'#4f8a3c');for(let i=0;i<13;i++){const a=i/13*6.2832,e=new THREE.Group();e.position.set(Math.sin(a)*A*.99,(i%2)*.03-.01,-Math.cos(a)*B*.99);e.rotation.order='YXZ';e.rotation.set(.25,-a,i);t.add(e);const z=i%3===1?.8:1;for(let q=0;q<7;q++){const g=q*.8976;part(e,LOWB,i%3===2?'#f7b6cf':'#fdfcf6',Math.cos(g)*.052*z,Math.sin(g)*.052*z,-.02,.034*z,.034*z,.014)}part(e,LOWB,'#f2b92e',0,0,-.034,.026*z,.026*z,.018)}}
    if(c.wear==='captain'){t.rotation.set(.1,0,-.06); // white top, navy band, gold cord
      part(t,mold((x,y,z)=>[x*A*(y>0?1.22-.1*y:1.0+.22*(1+y)),y*.13+(z<0?.06*-z:0),z*B*(y>0?1.2:1.0+.2*(1+y))],44,26),'#fbfaf5',0,.21,0);const bd=new THREE.CylinderGeometry(1,.98,.16,44,1,true);part(t,bd,'#1a2440',0,.07,0,A,1,B);
      const vz=part(t,mold((x,y,z)=>[x*.28,y*.018-.7*(x*.28)**2-.05*Math.max(0,-z),z*.2]),'#14171c',0,.01,-B*.93);vz.rotation.x=.22;const L=[];for(let i=0;i<=14;i++){const a=(i/14-.5)*1.7;L.push(V3(Math.sin(a)*A*1.03,.035,-Math.cos(a)*B*1.03))}tube(L,.013,'#e2b63f',24);
      const E=new THREE.Group();E.position.set(0,.15,-B*1.06);E.rotation.x=.05;t.add(E);part(E,BALL,'#1a2440',0,0,.012,.075,.085,.014);tube([V3(0,.05,0),V3(0,-.045,0)],.009,'#e2b63f',4,E);tube([V3(-.04,-.015,0),V3(-.025,-.045,0),V3(0,-.056,0),V3(.025,-.045,0),V3(.04,-.015,0)],.009,'#e2b63f',14,E);tube([V3(-.025,.025,0),V3(.025,.025,0)],.007,'#e2b63f',4,E);part(E,new THREE.TorusGeometry(.014,.005,5,12),'#e2b63f',0,.062,0)}
    if(c.wear==='crown'){U.hatY=.33;t.position.y=.33;t.rotation.set(.04,0,.05);const au=new THREE.MeshPhongMaterial({color:'#f0b92e',specular:'#fff0b0',shininess:90,emissive:'#5a3a00',side:THREE.DoubleSide}),n=112,P=[],I=[];
      for(let i=0;i<=n;i++){const a=i/n*6.2832,w=Math.abs(((i/14)%1)*2-1),y=.13+.17*w**1.4,x=Math.sin(a),z=-Math.cos(a);P.push(x*A*.9,0,z*B*.9,x*A*(.9+.09*w),y,z*B*(.9+.09*w));if(i<n){const k=i*2;I.push(k,k+1,k+2,k+2,k+1,k+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();part(t,g,au);ring(.015,.905,.055,au);ring(.1,.92,.03,au);
      for(let i=0;i<8;i++){const a=i/8*6.2832;part(t,LOWB,au,Math.sin(a)*A*.995,.315,-Math.cos(a)*B*.995,.034,.034,.034);const b=a+.3927;part(t,LOWB,['#d8263c','#2f7fd8','#2fa866','#8a3fd0'][i%4],Math.sin(b)*A*.935,.06,-Math.cos(b)*B*.935,.034,.034,.034)}}}
  if(c.chef){const t=U.hat=new THREE.Group();t.position.set(0,.29,.02);U.hatY=.29;t.rotation.x=.06;h.add(t);const W=cm('#fbfaf6');
    const bnd=new THREE.CylinderGeometry(HW*1.03,HW*1.0,.3,48,1,true),p=bnd.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=1+.018*Math.sin(a*24);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}bnd.computeVertexNormals();part(t,bnd,W,0,.1,0);
    part(t,mold((x,y,z)=>{const a=Math.atan2(z,x),q=1+.1*Math.abs(Math.sin(a*2.5+.4))*(1-y*y*.6);return[x*.57*q,y*.25+(y>0?.05*Math.sin(a*3)*(1-y):0),z*.55*q]},48,24),W,0,.38,0);
    part(t,BALL,W,-.2,.5,-.05,.3,.2,.3);part(t,BALL,W,.2,.48,.06,.31,.21,.3);part(t,new THREE.TorusGeometry(HW*1.02,.018,6,40),'#dcd8cd',0,.245,0).rotation.x=Math.PI/2}
  bake(h,[U.smile,U.mouth,U.hat,U.hang].filter(Boolean));if(U.hat&&c.wear!=='crown')bake(U.hat,[]);if(U.smile.isGroup)bake(U.smile,[]);for(const a of U.arms)bake(a,[]);bake(bod,[h,...U.arms]);if(c.size)g.scale.setScalar(c.size);
  U.loose=!!(c.chef||['ball','sun','captain','crown'].includes(c.wear));U.pose={up:0,lean:0,t:Math.random()*9};poseChar(g,{},0);return g}
const c_loose=U=>U.loose; // hats that lift off in a jump; goggles and flowers stay put
/* what a driver does: b is the boat, or {} for sitting still */
function poseChar(g,b,dt){const U=g.userData,p=U.pose,k=Math.min(1,dt*9),hurt=(b.spin>0||b.fish||b.slow>0)?1:0,cheer=b.done&&b.cheer?1:0,fly=b.air&&b.airT>.12?1:0;p.t+=dt;
  p.up+=((cheer||fly||hurt?1:0)-p.up)*k;p.lean+=((b.st||0)-p.lean)*k;const w=p.t*(hurt?17:9),up=p.up;
  for(const a of U.arms){const s=a.userData.k,turn=p.lean*.3*s;a.rotation.x=lerp(1.2+turn,2.95+(hurt?Math.sin(w+s)*.6:cheer?Math.sin(w)*.3:.0),up);a.rotation.z=lerp(s*-.42,s*(.5+(hurt?Math.cos(w*1.3+s)*.4:cheer?Math.sin(w+s)*.12:0)),up)}
  U.body.rotation.z=-p.lean*.17;U.body.rotation.x=(b.on?.13:0)+(hurt?Math.sin(w*.7)*.1:0);U.head.rotation.y=-p.lean*.35+(hurt?Math.sin(w)*.35:0);U.head.rotation.z=p.lean*.08;U.head.rotation.x=b.on?-.1:0;
  U.mouth.visible=up>.45;U.smile.visible=!U.mouth.visible;if(U.hat){U.hat.position.y=U.hatY+(c_loose(U)?up*.05+(b.air?.05:0):0);U.hat.rotation.z=p.lean*.12+(hurt?Math.sin(w)*.2:0)}
  if(U.hang){const f=clamp((b.vx?Math.hypot(b.vx,b.vz):0)/70);U.hang.rotation.x=-f*.2-f*.05*Math.sin(p.t*11)-(up*.08);U.hang.rotation.z=p.lean*.12}
  if(U.wheel)U.wheel.rotation.z=p.lean*1.3}
/* where each boat seats its driver: x, y, z, scale */
const MEN={},SEAT={runabout:[-.44,.96,.34,1.0],hydro:[0,.66,-.5,1.0],jet:[-.5,1.02,.36,.98],skiff:[.6,.86,.36,.97],police:[-.5,1.1,.24,.98],trawler:[0,1.78,-.66,.98]};
{const fit0=Boat.prototype.fit;Boat.prototype.fit=function(type){fit0.call(this,type);this.man=null;const c=this.driver;if(c==null)return;
    const S=SEAT[this.t.id],key=c+(this.human?'':'r'),g=this.man=MEN[key]||(MEN[key]=buildChar(CHARS[c],!this.human));g.position.set(S[0],S[1],S[2]);g.scale.setScalar(S[3]*(CHARS[c].size||1));if(g.userData.wheel)g.remove(g.userData.wheel.parent);
    const w=new THREE.Group();w.add(new THREE.Mesh(new THREE.TorusGeometry(.24,.035,8,22),cm('#1d2224')),bx(.44,.04,.03,'#8d9496',0,0,0),bx(.04,.24,.03,'#8d9496',0,-.12,0));const h=new THREE.Group();h.add(w);h.position.set(0,.6,-.66);h.rotation.x=-.5;g.add(h);g.userData.wheel=w;this.body.add(g)};
 const draw0=Boat.prototype.draw;Boat.prototype.draw=function(t,near){draw0.call(this,t,near);if(this.man&&this.active){const n=performance.now(),dt=window.TEST?1/60:Math.min(.05,(n-(this.manT||n))/1000);this.manT=n;poseChar(this.man,this,dt)}}}
/* menu pictures, drawn once from the same models */
const FACES=[];function drawFaces(){const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,.1,50),ex=R.toneMappingExposure;s.background=col('#a9c6d8');s.add(new THREE.HemisphereLight('#fff','#a89880',2.1));const d=new THREE.DirectionalLight('#fff3e0',2.2);d.position.set(-3,4,-6);s.add(d);
  R.setPixelRatio(1);R.setSize(176,176,false);R.toneMappingExposure=1;R.setScissorTest(false);R.setViewport(0,0,176,176);
  CHARS.forEach((q,i)=>{const g=MEN[i]=buildChar(q);g.rotation.y=.32;s.add(g);const z=q.size||1,y=(q.chef?1.68:q.wear?1.54:1.5)*z,D=q.chef?4.5:q.wear?4.1:3.8;c.position.set(0,y+.05,-D);c.lookAt(0,y,0);R.render(s,c);FACES[i]=R.domElement.toDataURL('image/png');s.remove(g);g.rotation.y=0});R.toneMappingExposure=ex}
