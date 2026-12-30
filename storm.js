/* Rain, lightning and blown spray for stormy weather. The seas themselves are in world.js, and the jumps in air.js. */
const RN=1500,RB=[56,26,56],RV=[9,-26,5]; // drops, the box of rain that follows each view, and how the rain falls
const rainU=Object.assign({uOff:{value:V3()},uV:{value:V3()},uB:{value:V3(...RB)},uAm:{value:1}},U),rain=(()=>{const p=new Float32Array(RN*6),e=new Float32Array(RN*2),r=rng(3);for(let i=0;i<RN;i++){const q=[r(),r(),r()];p.set([...q,...q],i*6);e[i*2+1]=1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
  const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:rainU,transparent:true,depthWrite:false,vertexShader:`attribute float e;uniform vec3 uOff,uV,uB;uniform float uAm;varying float a;void main(){vec3 q=mod(position*uB+uOff-cameraPosition,uB)-uB*.5;a=smoothstep(2.,9.,length(q))*(1.-smoothstep(16.,27.,length(q.xz)))*(1.-e*.7)*step(fract(position.x*5.3+position.z*3.1),uAm);gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+q-uV*e*.022,1.);}`,
    fragmentShader:`varying float a;uniform float uFl,uDay;void main(){gl_FragColor=vec4(vec3(.80,.86,.90)*(.2+.8*uDay),a*(.38+uFl*.3));}`}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);
  /* streaks lean with the speed of whichever boat this view follows */
  m.onBeforeRender=()=>{const k=state==='menu'?0:.45;rainU.uV.value.set(RV[0]-you.vx*k,RV[1],RV[2]-you.vz*k)};return m})();
/* one soft flash at a time, never a flicker, and none at all for anyone whose device asks for less motion */
const boltM=new THREE.LineBasicMaterial({color:'#eef3ff',transparent:true,opacity:0,fog:false,depthWrite:false}),bolt=new THREE.LineSegments(new THREE.BufferGeometry(),boltM);bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
let flash=0,nextBolt=6;
function strikeBolt(){const a=you.h+(Math.random()-.5)*2.2,d=2200+Math.random()*2600,x0=cam.position.x-Math.sin(a)*d,z0=cam.position.z-Math.cos(a)*d,P=[],go=(x,y,z,n,s)=>{for(let i=0;i<n&&y>0;i++){const X=x+(Math.random()-.5)*s,Y=y-s*(.6+Math.random()*.7),Z=z+(Math.random()-.5)*s;for(const w of[0,3,6])P.push(x+w,y,z+w,X+w,Y,Z+w);if(s>60&&Math.random()<.22)go(X,Y,Z,5,45);x=X;y=Y;z=Z}};go(x0,1250,z0,30,95);
  bolt.geometry.dispose();bolt.geometry=new THREE.BufferGeometry();bolt.geometry.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(!still)flash=1;const near=1-(d-2200)/5200;thunder(.7+d/2600,near)}
function stormFx(dt){const L=live(),wet=!you?0:L?NOWW.rain:GALE!=null?clamp((GALE-.28)/.5):STORM?1:0,on=!!you&&(L?NOWW.bolt>0&&NOWW.rain>.2:STORM);rain.visible=wet>.02;rainU.uAm.value=wet;windSound();if(!on){flash=0;U.uFl.value=0;bolt.visible=false}
  for(let i=0;i<3;i++)rainU.uOff.value.setComponent(i,((RV[i]*T)%RB[i]+RB[i])%RB[i]);
  if(on){if((nextBolt-=dt)<0){nextBolt=9+Math.random()*14;strikeBolt()}
  flash=Math.max(0,flash-dt*(flash>.5?2.2:1.1));const f=flash*flash;U.uFl.value=f;hemi.intensity=HEMI*(1+f*.9);bolt.visible=flash>.45;boltM.opacity=clamp((flash-.45)*2.4)}
  if(state==='menu'||SEA<.5)return;for(const h of humans)for(let i=0;i<5;i++){const a=h.h+rnd(1.1),d=12+Math.random()*75,x=h.x-Math.sin(a)*d,z=h.z-Math.cos(a)*d,w=wave(x,z,T);if(w>1.5+Math.random())puff(x,w+.2,z,ST[0].x*13+rnd(2),1.5+Math.random()*2.5,ST[0].z*13+rnd(2),.8+Math.random()*.8)}}
