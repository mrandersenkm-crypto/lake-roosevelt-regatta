/* Background thread for the slow map work, so the menu never freezes. */
importScripts('decode.js'+self.location.search);
onmessage=async e=>{const{id,kind,arg}=e.data;try{const r=await DECODE[kind](arg),t=Object.values(r).filter(v=>ArrayBuffer.isView(v)).map(v=>v.buffer);postMessage({id,r},t)}catch(x){postMessage({id,err:String(x)})}};
