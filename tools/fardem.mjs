// distant mountains: terrarium z9 -> 200x200 grid over +-60 km
import fs from 'fs';import {PNG} from 'pngjs';import {inv} from './geo.mjs';
const z=9,n=2**z*256,X=l=>(l+180)/360*n,Y=l=>{const r=l*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n};
const R=80000,N=257,a=inv(-R,-R),b=inv(R,R),t={},jobs=[];for(let x=Math.floor(X(a[0])/256);x<=X(b[0])/256;x++)for(let y=Math.floor(Y(a[1])/256);y<=Y(b[1])/256;y++)jobs.push((async()=>{const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,{signal:AbortSignal.timeout(40000)});t[x+','+y]=PNG.sync.read(Buffer.from(await r.arrayBuffer()))})());
await Promise.all(jobs);const h=(px,py)=>{const q=t[(px>>8)+','+(py>>8)],i=((py&255)*256+(px&255))*4;return q.data[i]*256+q.data[i+1]+q.data[i+2]/256-32768};
const p=new PNG({width:N,height:N});let mx=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[lo,la]=inv(-R+2*R*i/(N-1),-R+2*R*j/(N-1));const e=Math.max(0,h(X(lo)|0,Y(la)|0));mx=Math.max(mx,e);const v=Math.round(e*8);p.data.set([v>>8,v&255,0,255],(j*N+i)*4)}
fs.writeFileSync('site/data/far.png',PNG.sync.write(p,{colorType:2}));console.log('far max',mx,'tiles',jobs.length);
