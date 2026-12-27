// Sentinel-2 windows resampled to a 5 m local grid (1200x960)
import {fromUrl} from 'geotiff';import fs from 'fs';import {PNG} from 'pngjs';import {utm,inv} from './geo.mjs';
const base='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/38/T/LM/';
const S={sum:'2025/7/S2C_38TLM_20250712_0_L2A',aut:'2026/9/S2B_38TLM_20260910_0_L2A'};
const NX=1200,NZ=960,x0=-3000,z0=-2400,s=5;
async function get(k,b){const im=await(await fromUrl(base+S[k]+'/'+b+'.tif')).getImage();const[ox,oy]=im.getOrigin(),r=im.getResolution()[0];
 const c=[[x0,z0],[-x0,z0],[x0,-z0],[-x0,-z0]].map(p=>utm(...inv(...p)));const w=[Math.floor((Math.min(...c.map(p=>p[0]))-ox)/r)-2,Math.floor((oy-Math.max(...c.map(p=>p[1])))/r)-2,Math.ceil((Math.max(...c.map(p=>p[0]))-ox)/r)+3,Math.ceil((oy-Math.min(...c.map(p=>p[1])))/r)+3];
 const ra=await im.readRasters({window:w}),ww=w[2]-w[0];return ra.map?Array.from(ra).map(a=>{const o=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const[e,n]=utm(...inv(x0+(i+.5)*s,z0+(j+.5)*s));const u=(e-ox)/r-w[0]-.5,v=(oy-n)/r-w[1]-.5,a0=Math.floor(u),b0=Math.floor(v),fu=u-a0,fv=v-b0,q=b0*ww+a0;o[j*NX+i]=(a[q]*(1-fu)+a[q+1]*fu)*(1-fv)+(a[q+ww]*(1-fu)+a[q+ww+1]*fu)*fv}return o}):0}
await Promise.all(Object.keys(S).map(async k=>{const[t,r,n]=await Promise.all([get(k,'TCI'),get(k,'B04'),get(k,'B08')]);
 const p=new PNG({width:NX,height:NZ});for(let i=0;i<NX*NZ;i++){const nd=(n[0][i]-r[0][i])/(n[0][i]+r[0][i]);p.data.set([t[0][i],t[1][i],t[2][i],255],i*4);t[0][i]=nd}
 fs.writeFileSync(`data/s2_${k}.png`,PNG.sync.write(p));fs.writeFileSync(`data/ndvi_${k}.f32`,Buffer.from(t[0].buffer));fs.writeFileSync(`data/nir_${k}.f32`,Buffer.from(n[0].buffer));console.log(k,'ok')}));
