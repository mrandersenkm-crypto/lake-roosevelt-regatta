/* Seeing the game: colors for color blindness, outlines, and controller rumble.
   The cues that are on for everyone (shapes on the small map, stripes on the danger bar, a sound before a throw lands) live where each thing is drawn.
   This file holds the choices that change how the game looks or feels. They are kept apart from the other choices, in their own place,
   so that the host of a room never sets them for anyone else.
   cv: 0 standard, 1 red-green (protan and deutan), 2 blue-yellow (tritan). ol: outlines on. rm: rumble on. */
const SEE={cv:0,ol:0,rm:1};
try{const o=JSON.parse(localStorage.lrrSee||'{}');SEE.cv=[1,2].includes(o.cv)?o.cv:0;SEE.ol=o.ol?1:0;SEE.rm=o.rm===0?0:1}catch(e){}
const seeSave=()=>{try{localStorage.lrrSee=JSON.stringify({cv:SEE.cv,ol:SEE.ol,rm:SEE.rm})}catch(e){}};

/* ---------- colors ---------- */
/* Boat paint. The standard ten are in boats.js. The other two sets keep each name true (red is still a red) but are spread out in lightness
   and along the blue to yellow direction, which is what is left to tell colors apart by. They were chosen by simulating each kind of color
   blindness and keeping every pair, and the water, well apart: the closest pair in the standard set is yellow and lime. */
const SEE_STD=PAINT.map(p=>[...p]),SEE_HULL=[null,
  ['#c8102e','#132d64','#3ab793','#ffe651','#9e4fd4','#f6f1df','#78e9f3','#fd4f75','#34150a','#bdf18d'],
  ['#a93031','#0e56f1','#26be34','#f2c148','#5a458f','#efe9d6','#22f7d3','#d962a9','#5f3d12','#9ca248']];
/* Colors that mean something. ok: a safe place or a ring to drive through. okD: the same under white numbers. nun and can: the two buoys
   of a gate, on the water and on the small map. The buoys also differ in shape: a nun is a cone and a can is a flat-topped cylinder. */
const SEE_C=[
  {ok:'#4fd184',okD:'#35b86a',okHi:'#5fe08e',okName:'green',nun:'#d9281e',can:'#1f8a4c',nunM:'#ff5a45',canM:'#4fd184'},
  {ok:'#5ab4ff',okD:'#2f7fe0',okHi:'#6cc0ff',okName:'blue',nun:'#ff7a1a',can:'#1c5fd6',nunM:'#ff8a2a',canM:'#7ab6ff'},
  {ok:'#4fd184',okD:'#35b86a',okHi:'#5fe08e',okName:'green',nun:'#d9281e',can:'#3fd070',nunM:'#ff5a45',canM:'#6fe79a'}];
const seeC=k=>SEE_C[SEE.cv][k];
const seeLum=h=>{const c=new THREE.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b};
/* put the chosen colors in place. Boats and buoys are rebuilt by reset(), which every menu choice runs */
function seeApply(){const H=SEE_HULL[SEE.cv];
  SEE_STD.forEach((p,i)=>{const h=H?H[i]:p[0],l=seeLum(h),trim=t=>{const q=seeLum(t);return l>.38&&q>.38?'#1d2b30':l<.12&&q<.12?'#f5ecd8':t};PAINT[i][0]=h;PAINT[i][1]=H?trim(p[1]):p[1];PAINT[i][2]=H?trim(p[2]):p[2]});
  document.documentElement.style.setProperty('--ok',seeC('ok'));
  if(typeof PENS!=='undefined'&&PENS)for(const p of PENS){p.m.color.set(seeC('okHi'));p.l.color.set(seeC('okHi'))}
  if(typeof RX!=='undefined'&&RX)for(const h of RX.haven)for(const k of['m','w','b'])h.l[k].color.set(seeC('ok'));
  SEE_OL.visible=!!SEE.ol;if(SEE.ol)seeSweep()}

/* ---------- outlines ---------- */
/* A light edge around boats, floating things and animals, so they stand apart from water and hills in any light.
   Each mesh gets a second copy of itself that shows only its back faces, pushed outward on the screen by a fixed number of pixels.
   The copies are children of the meshes they trace, so they move with them, and they are hidden all at once through their one material. */
const SEE_OL=new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,toneMapped:false,uniforms:{uPx:{value:new THREE.Vector2(.004,.006)},uC:{value:new THREE.Color('#ffffff')}},
  vertexShader:`uniform vec2 uPx;void main(){vec3 p=position,n=normal;
#ifdef USE_INSTANCING
p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
#endif
vec4 c=projectionMatrix*modelViewMatrix*vec4(p,1.);vec3 v=normalMatrix*n;c.xy+=v.xy/max(length(v.xy),1e-4)*uPx*c.w;gl_Position=c;}`,
  fragmentShader:`uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);
#include <colorspace_fragment>
}`});
SEE_OL.visible=false;
const SEE_VP=new THREE.Vector4();
/* the width is in screen pixels, so it is worked out again for each player's part of the screen */
function seeSize(r){r.getCurrentViewport(SEE_VP);const w=2.4*Math.min(2,r.getPixelRatio())+SEE_VP.w/700;SEE_OL.uniforms.uPx.value.set(2*w/SEE_VP.z,2*w/SEE_VP.w)}
function seeOutline(root){if(!root)return;const L=[];root.traverse(o=>{if(!o.isMesh||o.userData.ol||o.userData.isOl||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.normal)return;const m=o.material;
    if(!m||Array.isArray(m)||m.transparent||m.depthWrite===false||m.isShaderMaterial||m.isMeshBasicMaterial&&m.fog===false)return;L.push(o)});
  for(const o of L){const m=new THREE.Mesh(o.geometry,SEE_OL);m.userData.isOl=1;m.onBeforeRender=seeSize;m.raycast=()=>{};m.frustumCulled=o.frustumCulled;o.add(m);o.userData.ol=1}}
/* everything that is outlined, looked up where the game keeps it. New things appear within a quarter of a second */
function seeSweep(){if(!SEE.ol||typeof boats==='undefined')return;const add=o=>{try{seeOutline(o)}catch(e){}},all=(L,f)=>{if(L)for(const x of L)add(f(x))};
  try{all(boats,b=>b.mesh);all(gates,g=>g.L);all(gates,g=>g.R);all(logs,l=>l.g);
    if(typeof G!=='undefined'){all(G.crates,c=>c.m);all(G.shots,s=>s.m);if(G.fish)add(G.fish.m)}
    if(typeof ramps!=='undefined')all(ramps,r=>r.g);
    if(typeof FLOAT!=='undefined')all(FLOAT,g=>g);
    if(typeof WILD!=='undefined')for(const w of WILD)all(w.L,a=>a.g);
    if(typeof IX!=='undefined'&&IX){add(IX.pir);all(IX.mines,k=>k.g)}
    if(typeof M!=='undefined'&&M){all(M.loose,l=>l.g);all(M.tubes,t=>t.g);if(M.fish)add(M.fish.g);all(M.swim,w=>w.p.g)}}catch(e){}}
setInterval(seeSweep,250);

/* ---------- rumble, and a warning before something thrown arrives ---------- */
function seeRumble(b,mag,ms){if(!SEE.rm)return;try{const p=humans.indexOf(b);if(p<0)return;const L=pads(),g=L[padNo(p,L)],a=g&&g.vibrationActuator;if(a&&a.playEffect){const q=a.playEffect('dual-rumble',{duration:ms,strongMagnitude:mag,weakMagnitude:mag*.6});if(q&&q.catch)q.catch(()=>{})}}catch(e){}}
/* two short beeps, a rumble and a line of words for the player it was thrown at */
function seeIncoming(t,by,what){if(!t||!t.human||t.auto||t===by)return;beep(700,.05);setTimeout(()=>beep(700,.05),120);seeRumble(t,.45,170);if(!(t.warnT>T)){t.warnT=T+2.5;withYou(t,()=>note(name(by)+' threw '+what+' at you'))}}
seeApply();
