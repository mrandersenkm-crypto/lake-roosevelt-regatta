/* Turns the downloaded map files into arrays. Runs in worker.js, or on the page itself if a worker cannot start. */
const pixels=async buf=>{const m=await createImageBitmap(new Blob([buf],{type:'image/png'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=makeCanvas(m.width,m.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);return{p:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}};
const makeCanvas=(w,h)=>typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});
/* 32-bit numbers to the 16-bit ones the graphics card samples smoothly */
const F1=new Float32Array(1),I1=new Uint32Array(F1.buffer);
function toHalf(a){const o=new Uint16Array(a.length);for(let i=0;i<a.length;i++){const v=a[i];F1[0]=v===v?v:300;const x=I1[0],s=x>>>16&0x8000,e=(x>>>23&255)-112;o[i]=e<=0?s:e>30?s|0x7bff:s|e<<10|x>>>13&0x3ff}return o}
const DECODE={
  async heights({buf,q,half}){const{p,w,h}=await pixels(buf),o=new Float32Array(w*h);for(let i=0;i<o.length;i++){const v=p[i*4]*256+p[i*4+1];o[i]=v?v/q+200-393.2:NaN}return{o,w,h,half:half?toHalf(o):null}},
  /* the same heights kept as the 16-bit numbers they arrive in: an eighth of a metre each, 0 for none */
  async raw({buf}){const{p,w,h}=await pixels(buf),o=new Uint16Array(w*h);for(let i=0;i<o.length;i++)o[i]=p[i*4]*256+p[i*4+1];return{o,w,h}},
  /* heights every so many cells, for the reflections in the water */
  async raws({buf,n}){const{p,w,h}=await pixels(buf),o=new Uint16Array(w*h);for(let i=0;i<o.length;i++)o[i]=p[i*4]*256+p[i*4+1];const W=w/n|0,H=h/n|0,f=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=o[j*n*w+i*n];f[j*W+i]=v?v/8+200-393.2:0}return{o,w,h,half:toHalf(f),W,H}},
  async canopy({buf}){const{p,w,h}=await pixels(buf),n=w*h,o=new Float32Array(n),t=new Float32Array(n);for(let i=0;i<n;i++){o[i]=p[i*4]/255;t[i]=p[i*4+1]/4}return{o,t,w,h}},
  /* distance to shore: positive on land, negative on water */
  async shore({rings,CELL,box}){
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const s=rings[0];
    for(let i=0;!box&&i<s.length;i+=2){x0=Math.min(x0,s[i]);x1=Math.max(x1,s[i]);z0=Math.min(z0,s[i+1]);z1=Math.max(z1,s[i+1])}
    const P=box?0:80;if(box)[x0,z0,x1,z1]=box;const OX=x0-P,OZ=z0-P,GW=Math.ceil((x1-x0+2*P)/CELL),GH=Math.ceil((z1-z0+2*P)/CELL);
    const c=makeCanvas(GW,GH);const g=c.getContext('2d',{willReadFrequently:true});
    g.beginPath();for(const s of rings){for(let i=0;i<s.length;i+=2)g[i?'lineTo':'moveTo']((s[i]-OX)/CELL,(s[i+1]-OZ)/CELL);g.closePath()}g.fill('evenodd');
    const im=g.getImageData(0,0,GW,GH).data,N=GW*GH,wet=new Uint8Array(N);for(let i=0;i<N;i++)wet[i]=im[i*4+3]>127?1:0;
    const edt=on=>{ // squared distance transform (Felzenszwalb)
      const D=new Float32Array(N),M=Math.max(GW,GH),f=new Float64Array(M),v=new Int32Array(M),z=new Float64Array(M+1);
      for(let i=0;i<N;i++)D[i]=wet[i]===on?0:1e10;
      const run=(o,st,n)=>{let k=0;for(let q=0;q<n;q++)f[q]=D[o+q*st];v[0]=0;z[0]=-1e20;z[1]=1e20;
        for(let q=1;q<n;q++){let t;do{const r=v[k];t=(f[q]+q*q-f[r]-r*r)/(2*q-2*r)}while(t<=z[k]&&--k>-1);if(k<0)k=0,t=-1e20;else k++;v[k]=q;z[k]=t;z[k+1]=1e20}
        k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const d=q-v[k];D[o+q*st]=d*d+f[v[k]]}};
      for(let x=0;x<GW;x++)run(x,GW,GH);for(let y=0;y<GH;y++)run(y*GW,1,GW);return D};
    const a=edt(1),b=edt(0);const SD=new Float32Array(N);
    for(let i=0;i<N;i++)SD[i]=(wet[i]?.5-Math.sqrt(b[i]):Math.sqrt(a[i])-.5)*CELL;
    for(let p=0;p<2;p++){const T=SD.slice();for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const i=y*GW+x;SD[i]=(T[i]*4+2*(T[i-1]+T[i+1]+T[i-GW]+T[i+GW])+T[i-GW-1]+T[i-GW+1]+T[i+GW-1]+T[i+GW+1])/16}}
    return{SD,OX,OZ,GW,GH,half:toHalf(SD)}}};
