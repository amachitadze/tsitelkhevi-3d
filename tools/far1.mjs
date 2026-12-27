// +-15 km surroundings: 241x241 heights (125 m) from terrarium z11 and Sentinel-2 colour
import {fromUrl} from 'geotiff';import fs from 'fs';import {PNG} from 'pngjs';import jpeg from 'jpeg-js';import {utm,inv} from './geo.mjs';
const R=15000,N=241;
async function dem(){const z=11,n=2**z*256,X=l=>(l+180)/360*n,Y=l=>{const r=l*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n},a=inv(-R,-R),b=inv(R,R),t={},J=[];
 for(let x=X(a[0])-2>>8;x<=X(b[0])+2>>8;x++)for(let y=Y(a[1])-2>>8;y<=Y(b[1])+2>>8;y++)J.push((async()=>{const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,{signal:AbortSignal.timeout(40000)});t[x+','+y]=PNG.sync.read(Buffer.from(await r.arrayBuffer()))})());await Promise.all(J);
 const h=(x,y)=>{const q=t[(x>>8)+','+(y>>8)],i=((y&255)*256+(x&255))*4;return q.data[i]*256+q.data[i+1]+q.data[i+2]/256-32768};
 const p=new PNG({width:N,height:N});for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[lo,la]=inv(-R+i*125,-R+j*125),u=X(lo)-.5,v=Y(la)-.5,a=u|0,b=v|0,f=u-a,g=v-b;const e=(h(a,b)*(1-f)+h(a+1,b)*f)*(1-g)+(h(a,b+1)*(1-f)+h(a+1,b+1)*f)*g,q=Math.max(0,Math.round(e*20));p.data.set([q>>8,q&255,0,255],(j*N+i)*4)}
 fs.writeFileSync('site/data/far1.png',PNG.sync.write(p,{colorType:2}));console.log('far1 dem')}
async function col(){const g=await fromUrl('https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/38/T/LM/2025/7/S2C_38TLM_20250712_0_L2A/TCI.tif');const im=await g.getImage(0),o=await g.getImage(2),[ox,oy]=im.getOrigin(),r=im.getResolution()[0]*im.getWidth()/o.getWidth(),w=o.getWidth();
 const d=await o.readRasters(),n=1000,s=2*R/n,b=Buffer.alloc(n*n*4);let miss=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[e,q]=utm(...inv(-R+(i+.5)*s,-R+(j+.5)*s)),u=Math.round((e-ox)/r),v=Math.round((oy-q)/r),k=v*w+u,ok=u>=0&&v>=0&&u<w&&v<o.getHeight()&&d[0][k]+d[1][k]>0;if(!ok)miss++;b.set(ok?[0,1,2].map(c=>Math.min(255,d[c][k]*1.45)):[70,95,55],(j*n+i)*4);b[(j*n+i)*4+3]=255}
 fs.writeFileSync('site/data/far1.jpg',jpeg.encode({data:b,width:n,height:n},82).data);console.log('far1 colour, res',r,'missing',(miss/1e4).toFixed(1)+'%')}
await Promise.all([dem(),col()]);
