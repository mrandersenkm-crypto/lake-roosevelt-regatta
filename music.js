/* Music. Each recording is one file. Times are in seconds:
   go: where the full band comes in. The part before it is an opening, timed to the title camera or to the countdown.
   from, to: the part that repeats. Both ends are written to match.
   end: a short ending, kept after the repeating part and played at the finish.
   Cruise pieces have none of these: they play once, then the lake is quiet for a while. */
const SONGS={title:{file:'title',go:6,from:19.6,to:48.4,level:.8},
  surf:{file:'surf',go:3,from:7,to:79,end:84,level:.5},
  bluegrass:{file:'bluegrass',go:1.952,from:5.952,to:44.992,end:50.752,level:.55},
  funk:{file:'funk',go:3.12,from:7.28,to:90.48,end:95.42,level:.54},
  day:{file:'cruise-day',go:0,level:.72},night:{file:'cruise-night',go:0,level:.72}};
/* quiet time in Cruise before the first piece and between pieces */
const CALM_={first:4,rest:75};
const PLAY={k:null,src:null,g:null,at0:0,run:0,tail:false,held:null,again:0},FILES={};
const MUSIC=['On','Low','Off'],loud=()=>[1,.4,0][pick.mu]??1;
/* read and decode a recording. This kind of audio context may decode before anyone has pressed anything. Phones keep less detail, to save memory */
function songLoad(k){const S=SONGS[k];if(S.buf||S.busy||S.bad>2)return;S.busy=true;const url='music/'+S.file+'.mp3';
  (FILES[k]?Promise.resolve(FILES[k]):fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.arrayBuffer()})).then(b=>new OfflineAudioContext(2,1,touch?32000:44100).decodeAudioData((FILES[k]=b).slice(0))).then(b=>{S.buf=b}).catch(e=>{S.bad=(S.bad||0)+1;console.warn('No music',e)}).finally(()=>{S.busy=false})}
/* the music is being rewritten, so there are no recordings here for now. Set this to true once they are back in music/ */
const HAVE_MUSIC=false;
if(HAVE_MUSIC)songLoad('title');
/* decoded music is large, so keep the title and only the one other piece in use */
function songDrop(k){for(const n in SONGS)if(n!=='title'&&n!==k&&n!==PLAY.k)SONGS[n].buf=null}
const songReady=()=>!!SONGS.title.buf&&!muted&&loud()>0;
const songOn=()=>PLAY.k==='title'&&!!PLAY.src&&!!AC&&AC.state==='running';
/* seconds into the recording, as heard now */
const songAt=()=>AC.currentTime-PLAY.at0-(AC.outputLatency||0);
function songPlay(k,from,fade,tail){songStop(tail?.12:.06);const S=SONGS[k],s=PLAY.src=AC.createBufferSource(),g=PLAY.g=AC.createGain(),t=AC.currentTime+.03,v=S.level*loud();s.buffer=S.buf;if(S.to&&!tail){s.loop=true;s.loopStart=S.from;s.loopEnd=S.to}
  g.gain.setValueAtTime(fade?0:v,t);if(fade)g.gain.linearRampToValueAtTime(v,t+fade);s.connect(g).connect(E.m);s.start(t,from);Object.assign(PLAY,{k,at0:t-from,run,tail:!!tail,held:null});
  s.onended=()=>{if(PLAY.src===s){PLAY.src=PLAY.g=null;PLAY.again=AC.currentTime+CALM_.rest}}}
function songStop(over){const s=PLAY.src,g=PLAY.g;if(!s)return;PLAY.src=PLAY.g=null;const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+over);s.stop(t+over+.05)}
/* which piece goes with what is on the screen, or null for none */
/* police chases have their own piece, whatever the boat */
const chasing=()=>pick.m===4||pick.m===5,raceSong=id=>chasing()?'funk':id==='skiff'?'bluegrass':'surf';
const cruising=()=>pick.m===2,cruiseSong=()=>LUX.el<-3?'night':'day';
const songDone=()=>M?M.phase==='end':J?J.end!==null:humans.length>0&&humans.every(b=>b.done);
/* called each frame */
function songTick(){if(!HAVE_MUSIC)return;
  /* have the likely next piece ready while the menu is open */
  if(state==='menu'&&!OPEN&&frames%60===0&&loud()){const k=cruising()?cruiseSong():raceSong(BOATS[pick.bs[0]].id);if(!SONGS[k].buf)songDrop(k);songLoad(k)}
  if(!AC||AC.state!=='running')return;const P=PLAY;
  if(!loud()){songStop(.3);P.held=null;return}
  if(state==='menu'){P.held=null;if(OPEN&&OPEN.wait){songStop(.9);return}const S=SONGS.title,moving=OPEN&&!OPEN.shown;if(!S.buf)return;
    if(P.src&&P.k!=='title')songStop(.8);
    if(!P.src)songPlay('title',moving?Math.max(0,OPEN.t-openFrom):S.go,moving&&OPEN.t-openFrom<.1?0:.05);
    /* the title was skipped to, so the band comes in now */
    else if(!moving&&songAt()<S.go-.15)songPlay('title',S.go,0);return}
  /* a pause stops the music, and going on picks it up at the same place */
  if(state==='pause'){if(P.src){const S=SONGS[P.k],a=songAt(),at=S.to&&!P.tail&&a>S.to?S.from+(a-S.from)%(S.to-S.from):a,h={k:P.k,at,run:P.run,tail:P.tail};songStop(.15);P.held=P.k==='title'?null:h}return}
  if(state!=='race'&&state!=='count'){/* results: let the ending play out */if(!P.tail)songStop(.9);return}
  if(P.held){const h=P.held;P.held=null;if(h.run===run&&SONGS[h.k].buf&&(SONGS[h.k].to||h.at<SONGS[h.k].buf.duration-.2)){songPlay(h.k,h.at,.2,h.tail);return}}
  /* a new outing: whatever was playing goes */
  if(P.run!==run){songStop(.5);P.run=run;P.tail=false;P.k=null;P.again=AC.currentTime+CALM_.first}
  if(cruising()){if(P.src||AC.currentTime<P.again)return;const k=cruiseSong();if(!SONGS[k].buf){songDrop(k);songLoad(k);return}songPlay(k,0,0);return}
  if(songDone()){if(P.src&&!P.tail&&SONGS[P.k].end)songPlay(P.k,SONGS[P.k].end,0,true);return}
  /* nothing while the officer is talking */
  if(M&&M.phase!=='run'&&M.phase!=='chase')return;
  if(P.src||P.tail)return;const k=raceSong(humans[0]&&humans[0].t.id),S=SONGS[k];if(!S.buf){songDrop(k);songLoad(k);return}
  /* the opening is played over the countdown, so the band comes in on Go */
  if(state==='count'){const at=S.go-count;if(at>=0)songPlay(k,at,at<.08?0:.05)}else songPlay(k,M?0:S.go,.1)}
/* change the setting while something is playing */
function songLevel(){if(PLAY.g&&AC)PLAY.g.gain.setTargetAtTime(SONGS[PLAY.k].level*loud(),AC.currentTime,.08)}
/* browsers keep sound off until someone presses something on the page */
function songWake(){if(state==='menu'&&!OPEN)audio();if(AC&&AC.state==='suspended'&&!muted&&!document.hidden)AC.resume()}
addEventListener('pointerup',songWake);addEventListener('keydown',songWake,true);
