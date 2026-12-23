/* A backup path between devices, for networks where they cannot connect to each other directly.
   Messages go through a public message service (MQTT) over an ordinary secure web connection. Only race data is sent:
   driver and boat choices, boat positions and items. This is a small client for the few parts of MQTT 3.1.1 that are needed. */
const RELAYS=window.RELAYOPT||['wss://mqtt.eclipseprojects.io/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
class Relay{
  constructor(url){this.url=url;this.subs=new Map();this.up=false;this.dead=false;this.wait=500;this.onup=null;this.dial()}
  dial(){if(this.dead)return;clearTimeout(this.tm);let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return this.redial()}w.binaryType='arraybuffer';let buf=new Uint8Array(0);const mine=()=>this.ws===w;
    this.tm=setTimeout(()=>{if(mine()&&!this.up)w.close()},9000);
    w.onopen=()=>{const id='lrr'+Math.random().toString(36).slice(2,14);w.send(Relay.pack(0x10,[...Relay.str('MQTT'),4,2,0,30,...Relay.str(id)]))};
    w.onmessage=e=>{if(!mine())return;const n=new Uint8Array(e.data),b=new Uint8Array(buf.length+n.length);b.set(buf);b.set(n,buf.length);buf=b;
      for(;;){if(buf.length<2)return;let i=1,l=0,m=1,c;do{if(i>=buf.length)return;c=buf[i++];l+=(c&127)*m;m*=128}while(c&128);if(buf.length<i+l)return;this.got(buf[0],buf.subarray(i,i+l));buf=buf.slice(i+l)}};
    w.onclose=w.onerror=()=>{if(mine())this.redial()}}
  redial(){this.up=false;clearInterval(this.beat);clearTimeout(this.tm);const w=this.ws;this.ws=null;if(w)try{w.close()}catch(e){}if(!this.dead){this.tm=setTimeout(()=>this.dial(),this.wait);this.wait=Math.min(8000,this.wait*2)}}
  got(h,b){const t=h>>4;if(t===2){if(b[1]!==0)return this.redial();this.up=true;this.wait=500;clearTimeout(this.tm);this.beat=setInterval(()=>this.raw(Relay.pack(0xC0,[])),15000);for(const s of this.subs.keys())this.ask(s);if(this.onup)this.onup()}
    else if(t===3){const n=b[0]<<8|b[1],topic=Relay.dec.decode(b.subarray(2,2+n)),o=2+n+((h>>1&3)?2:0);let m;try{m=JSON.parse(Relay.dec.decode(b.subarray(o)))}catch(e){return}for(const[s,f]of this.subs)if(s===topic||s.endsWith('/+')&&topic.startsWith(s.slice(0,-1)))f(m,topic)}}
  raw(b){if(this.ws&&this.ws.readyState===1)this.ws.send(b)}
  ask(s){this.raw(Relay.pack(0x82,[0,1,...Relay.str(s),0]))}
  on(s,f){this.subs.set(s,f);if(this.up)this.ask(s)}
  off(s){this.subs.delete(s);if(this.up)this.raw(Relay.pack(0xA2,[0,2,...Relay.str(s)]))}
  send(topic,m){if(this.up)this.raw(Relay.pack(0x30,[...Relay.str(topic),...Relay.enc.encode(JSON.stringify(m))]))}
  close(){this.dead=true;clearInterval(this.beat);clearTimeout(this.tm);this.up=false;const w=this.ws;this.ws=null;if(w){try{w.send(Relay.pack(0xE0,[]))}catch(e){}w.close()}}
  static str(s){const b=Relay.enc.encode(s);return[b.length>>8,b.length&255,...b]}
  static pack(h,b){const l=[];let n=b.length;do{let c=n%128;n=n/128|0;if(n)c|=128;l.push(c)}while(n);return new Uint8Array([h,...l,...b])}}
Relay.enc=new TextEncoder();Relay.dec=new TextDecoder();
