/* Title and menu music. One recording holds three parts, in seconds: the opening from 0, the full band at BAND, when the title appears,
   and the menu part, which repeats from FROM to TO. The menu part is written so that both ends match. */
const SONG={file:'music/title.mp3',BAND:6,FROM:19.6,TO:48.4,level:.8,buf:null,src:null,g:null,at0:0};
/* read it while the lake loads. This kind of audio context may decode before anyone has pressed anything */
fetch(SONG.file).then(r=>{if(!r.ok)throw Error(SONG.file);return r.arrayBuffer()}).then(b=>new OfflineAudioContext(2,1,44100).decodeAudioData(b)).then(b=>{SONG.buf=b}).catch(e=>console.warn('No title music',e));
const songOn=()=>!!SONG.src&&!!AC&&AC.state==='running';
/* seconds into the recording, as heard now */
const songAt=()=>AC.currentTime-SONG.at0-(AC.outputLatency||0);
function songPlay(from,fade){songStop(.06);const s=SONG.src=AC.createBufferSource(),g=SONG.g=AC.createGain(),t=AC.currentTime+.03;s.buffer=SONG.buf;s.loop=true;s.loopStart=SONG.FROM;s.loopEnd=SONG.TO;
  g.gain.setValueAtTime(fade?0:SONG.level,t);if(fade)g.gain.linearRampToValueAtTime(SONG.level,t+fade);s.connect(g).connect(E.m);s.start(t,from);SONG.at0=t-from}
function songStop(over){const s=SONG.src,g=SONG.g;if(!s)return;SONG.src=SONG.g=null;const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+over);s.stop(t+over+.05)}
/* called each frame: plays on the title and the menu screens, and fades out when an outing starts */
function songTick(){if(!AC||!SONG.buf)return;const want=state==='menu'&&!(OPEN&&OPEN.wait);if(!want){songStop(.9);return}if(AC.state!=='running')return;
  const moving=OPEN&&!OPEN.shown;
  if(!SONG.src)songPlay(moving?Math.max(0,OPEN.t-openFrom):SONG.BAND,moving&&OPEN.t-openFrom<.1?0:.05);
  /* the title was skipped to, so the band comes in now */
  else if(!moving&&songAt()<SONG.BAND-.15)songPlay(SONG.BAND,0)}
/* browsers keep sound off until someone presses something on the page */
function songWake(){if(state==='menu'&&!OPEN)audio();if(AC&&AC.state==='suspended'&&!muted&&!document.hidden)AC.resume()}
addEventListener('pointerup',songWake);addEventListener('keydown',songWake,true);
