// Shared data: projection, height field, map vectors, geometry builder.
import * as THREE from '../lib/three.module.js';
export {THREE};
export const ORG=[42.7501,42.0960];
const ph=ORG[1]*Math.PI/180;
const KX=111412.84*Math.cos(ph)-93.5*Math.cos(3*ph)+.118*Math.cos(5*ph),KZ=111132.92-559.82*Math.cos(2*ph)+1.175*Math.cos(4*ph);
export const ll=(lon,lat)=>[(lon-ORG[0])*KX,-(lat-ORG[1])*KZ];
export const inv=(x,z)=>[ORG[0]+x/KX,ORG[1]-z/KZ];
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483647-1e6|0);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const X0=-3000,Z0=-2400,NX=2401,NZ=1921,S=2.5;
export const D={};                         // loaded data
export const U={time:{value:0},night:{value:0},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color()},skyCol:{value:new THREE.Color()},gndCol:{value:new THREE.Color()},hor:{value:new THREE.Color()},wind:{value:1}};
async function pixels(url){const b=await(await fetch(url)).blob();const im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);return{w:im.width,h:im.height,d:g.getImageData(0,0,im.width,im.height).data,c}}
export async function loadData(tick,sites=[]){
 const step=p=>p.then(r=>(tick(),r));
 const[w,h,sp,f1,f2]=await Promise.all([step(fetch('data/world.json').then(r=>r.json())),step(pixels('data/height.png')),step(pixels('data/splat.png')),step(pixels('data/far1.png')),step(pixels('data/far.png'))]);
 Object.assign(D,w);D.pm=w.poles;const H=new Float32Array(NX*NZ);for(let i=0;i<H.length;i++)H[i]=(h.d[i*4]*256+h.d[i*4+1])/200+w.base;D.H=H;D.splat=sp;D.f1=f1;D.f2=f2;
 for(const R of D.roads){const P=[];for(let i=0;i<R.P.length;i+=4)P.push([R.P[i],R.P[i+1],R.P[i+2],R.P[i+3]]);R.P=P;let L=0;R.D=P.map((p,i)=>i?L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0);R.len=L;R.rank=['secondary','tertiary','unclassified','residential','service','track','path','footway'].indexOf(R.c);R.lift=.075-R.rank*.007}
 for(const R of D.streams){const P=[];for(let i=0;i<R.P.length;i+=3)P.push([R.P[i],R.P[i+1],R.P[i+2]]);R.P=P}
 // clear houses and trees where a hand-built place stands
 const g=sp.c.getContext('2d');D.places=sites.map(q=>({...q,p:ll(q.lon,q.lat)}));for(const q of D.places){const[x,z]=q.p,r=q.r||0;if(!r)continue;for(const h of D.houses)if(!h.id&&Math.hypot(h.x-x,h.z-z)<r+(h.u?2:4))h.skip=1;for(let j=-Math.ceil(r/S);j<=r/S;j++)for(let i=-Math.ceil(r/S);i<=r/S;i++)if(Math.hypot(i,j)*S<r){const k=((Math.floor((z-Z0)/S)+j)*2400+Math.floor((x-X0)/S)+i)*4;sp.d[k]=0;if(q.hard){sp.d[k+2]=Math.max(sp.d[k+2],170)}else if(q.grass){sp.d[k+1]=0;sp.d[k+2]=0}}}
 // a quarter built by hand: nothing scattered inside its line, some houses corrected or replaced
 D.zones=[];for(const q of D.places)for(const Z of q.zones||(q.zone?[q.zone]:[]))D.zones.push({P:Z,a:Math.min(...Z.map(p=>p[0])),b:Math.max(...Z.map(p=>p[0])),c:Math.min(...Z.map(p=>p[1])),d:Math.max(...Z.map(p=>p[1]))});
 for(const q of D.places)if(q.zone||q.zones){
  for(const P of q.hardAt||[]){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);for(let z=Math.min(...Y);z<Math.max(...Y);z+=S/2)for(let x=Math.min(...X);x<Math.max(...X);x+=S/2)if(inPoly(P,x,z)){const k=((z-Z0)/S|0)*2400+((x-X0)/S|0);sp.d[k*4]=0;sp.d[k*4+2]=235}}
  const near=(x,z)=>{const h=D.houses.find(h=>Math.hypot(h.x-x,h.z-z)<1);if(!h)throw Error('no house at '+x+','+z);return h};
  for(const[x,z]of q.skip||[])near(x,z).skip=1;
  if(q.nopipe)for(const f of D.fences)if(f.c&&D.houses[f.h].skip&&q.skip.some(([x,z])=>Math.hypot(D.houses[f.h].x-x,D.houses[f.h].z-z)<1)){const p=f.P[0];let m=1e9;D.houses.forEach((h,i)=>{const d=Math.hypot(h.x-p[0],h.z-p[1]);if(!h.skip&&d<m){m=d;f.h=i}})}// a surveyed fence stays when its house is built by hand
  for(const[x,z,o]of q.add||[])D.houses.push({...near(x,z),...o});
  D.fences=D.fences.filter(f=>!(q.open||[]).some(([x,z])=>f.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.4)));
  for(const[x,z]of q.entry||[])for(const f of D.fences){const i=f.P.findIndex((p,i)=>i&&Math.hypot((p[0]+f.P[i-1][0])/2-x,(p[1]+f.P[i-1][1])/2-z)<2.2);if(i>0)f.G=i-1}
  for(const[x,z,o]of q.set||[])Object.assign(near(x,z),o);if(q.gone)D.real=D.real.filter(b=>!q.gone.includes(b.id));if(q.real_)for(const b of D.real)Object.assign(b,q.real_[b.id]);
  // fences drawn by hand replace the generated ones: cut away every stretch that lies in the ground of this place
  for(const Z of q.zones||[q.zone])if(!q.keep?.includes(Z)){const N=[];for(const f of D.fences){if(!f.c&&!q.zones){N.push(f);continue}let cur=null;f.P.forEach((p,i)=>{if(inPoly(Z,...p)){cur=null;return}if(!cur){cur={...f,P:[]};delete cur.G;N.push(cur)}cur.P.push(p);if(f.G===i&&f.P[i+1]&&!inPoly(Z,...f.P[i+1]))cur.G=cur.P.length-1})}D.fences=N.filter(f=>f.P.length>1)}
  // no gas pipe where the photos show none
  if(q.nopipe){const[x0,x1,z0,z1]=q.nopipe;for(const f of D.fences){const p=f.P[f.P.length>>1];if(f.c&&p[0]>x0&&p[0]<x1&&p[1]>z0&&p[1]<z1)f.pipe=false}}}
 g.putImageData(new ImageData(sp.d,sp.w,sp.h),0,0);index();
}
// ---- queries: everything standing on the ground reads these
export function height(x,z){const u=clamp((x-X0)/S,0,NX-1.001),v=clamp((z-Z0)/S,0,NZ-1.001),a=u|0,b=v|0,p=u-a,q=v-b,k=b*NX+a,H=D.H;return(H[k]*(1-p)+H[k+1]*p)*(1-q)+(H[k+NX]*(1-p)+H[k+NX+1]*p)*q}
export function splat(x,z,c){const i=clamp((x-X0)/S|0,0,2399),j=clamp((z-Z0)/S|0,0,1919);return D.splat.d[(j*2400+i)*4+c]/255}
const HG=25,grid=new Map(),cell=(x,z)=>(Math.floor(x/HG)+500)*2000+Math.floor(z/HG)+500;
const put=(x,z,o)=>{const k=cell(x,z);let a=grid.get(k);if(!a)grid.set(k,a=[]);if(a[a.length-1]!==o)a.push(o)};
export const putLine=(a,b,o)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)+1;for(let i=0;i<=n;i++)put(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n),o)};
export const putBox=(x,z,r,o)=>{for(let i=-r;i<r+HG;i+=HG)for(let j=-r;j<r+HG;j+=HG)put(x+Math.min(i,r),z+Math.min(j,r),o)};
export function*around(x,z){const seen=new Set();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=grid.get(cell(x+i*HG,z+j*HG));if(a)for(const o of a)if(!seen.has(o)){seen.add(o);yield o}}}
function index(){for(const R of D.roads)for(let i=1;i<R.P.length;i++)putLine(R.P[i-1],R.P[i],{k:'road',R,i});
 for(const h of D.houses)if(!h.id){const c=Math.cos(h.a),s=Math.sin(h.a);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const r=road(h.x+u*h.w/2*c-v*h.d/2*s,h.z+u*h.w/2*s+v*h.d/2*c);if(r&&r.d<.2)h.skip=1}}
 for(const h of D.houses)if(!h.skip)putBox(h.x,h.z,8,{k:'box',x:h.x,z:h.z,c:Math.cos(h.a),s:Math.sin(h.a),w:h.w/2+.2,d:h.d/2+.2});
 for(const b of D.real)for(let i=0;i<b.P.length;i++)putLine(b.P[i],b.P[(i+1)%b.P.length],{k:'seg',a:b.P[i],b:b.P[(i+1)%b.P.length],r:.3})}
export const segNear=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]};
export function road(x,z){let best=null,bd=1e9;for(const o of around(x,z))if(o.k==='road'){const a=o.R.P[o.i-1],b=o.R.P[o.i],[d,t]=segNear(x,z,a,b),e=d-o.R.w/2;if(e<bd){bd=e;best={d:e,R:o.R,i:o.i,t,y:lerp(a[2],b[2],t)+o.R.lift,br:a[3]&&b[3]}}}return best}
export function surface(x,z){const g=height(x,z),r=road(x,z);return r&&r.d<1.6?Math.max(g,r.d<.3?r.y:lerp(r.y,g,(r.d-.3)/1.3)):g}
export const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!=(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
export const inZone=(x,z)=>D.zones.some(q=>x>q.a&&x<q.b&&z>q.c&&z<q.d&&inPoly(q.P,x,z));
export const centre=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length];
// ---- layers of the shared texture array
export const L={plaster:0,block:1,stone:2,metal:3,wood:4,tile:5,window:6,gate:7,asphalt:8,gravel:9,grass:10,forest:11,soil:12,plain:13,mesh:14,bark:15,sign:16,leaf:17,door:18,brick:19,cinder:20,panel:21,panelr:22,panely:23,rusty:24,cross:25};
// ---- geometry builder: one merged buffer per tile
const col=new THREE.Color();
export const rgb=(h,k=1)=>{col.setHex(h);return[col.r*k,col.g*k,col.b*k]};
export class Builder{
 constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.l=[];this.i=[];this.at(0,0,0,0);this.sd=0}
 at(x,y,z,a){this.x=x;this.y=y;this.z=z;this.ca=Math.cos(a);this.sa=Math.sin(a);return this}
 w(x,y,z){return[this.x+x*this.ca-z*this.sa,this.y+y,this.z+x*this.sa+z*this.ca]}
 v(p,n,u,v,c,l){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.u.push(u,v);this.c.push(c[0],c[1],c[2]);this.l.push(l+this.sd);return this.l.length-1}
 // four local corners, counter-clockwise seen from outside
 quad(a,b,c,d,co,l,uv){a=this.w(...a);b=this.w(...b);c=this.w(...c);d=this.w(...d);const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  let n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],m=Math.hypot(...n);if(m<1e-9){n=[g[1]*f[2]-g[2]*f[1],g[2]*f[0]-g[0]*f[2],g[0]*f[1]-g[1]*f[0]];m=Math.hypot(...n)||1}n=n.map(v=>v/m);
  if(!uv||uv.length===1){const s=uv?uv[0]:1,U=Math.hypot(...e)*s,V=Math.hypot(...f)*s;uv=[0,0,U,0,U,V,0,V]}
  const q=this.v(a,n,uv[0],uv[1],co,l);this.v(b,n,uv[2],uv[3],co,l);this.v(c,n,uv[4],uv[5],co,l);this.v(d,n,uv[6],uv[7],co,l);this.i.push(q,q+1,q+2,q,q+2,q+3);return this}
 box(x,y,z,w,h,d,co,l=13,s=.5,skip=''){const a=x-w/2,b=x+w/2,e=y+h,f=z-d/2,g=z+d/2,t=[s];
  this.quad([a,y,g],[b,y,g],[b,e,g],[a,e,g],co,l,t).quad([b,y,f],[a,y,f],[a,e,f],[b,e,f],co,l,t).quad([b,y,g],[b,y,f],[b,e,f],[b,e,g],co,l,t).quad([a,y,f],[a,y,g],[a,e,g],[a,e,f],co,l,t);
  if(!skip.includes('t'))this.quad([a,e,g],[b,e,g],[b,e,f],[a,e,f],co,l,t);if(skip.includes('b'))this.quad([a,y,f],[b,y,f],[b,y,g],[a,y,g],co,l,t);return this}
 tube(a,b,r,co,l=13,n=5,r2=r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=Math.hypot(...d)||1,k=d.map(v=>v/m),u=Math.abs(k[1])>.9?[1,0,0]:[0,1,0];let s=[k[1]*u[2]-k[2]*u[1],k[2]*u[0]-k[0]*u[2],k[0]*u[1]-k[1]*u[0]];const sm=Math.hypot(...s);s=s.map(v=>v/sm);const t=[k[1]*s[2]-k[2]*s[1],k[2]*s[0]-k[0]*s[2],k[0]*s[1]-k[1]*s[0]];const o=this.w(0,0,0);
  for(let i=0;i<=n;i++){const A=i/n*Math.PI*2,c=Math.cos(A),e=Math.sin(A),q=[0,1,2].map(j=>s[j]*c+t[j]*e),nw=this.w(...q).map((v,j)=>v-o[j]);const P=(p,R)=>this.w(p[0]+q[0]*R,p[1]+q[1]*R,p[2]+q[2]*R);const x=this.v(P(a,r),nw,i/n,0,co,l);this.v(P(b,r2),nw,i/n,m*.5,co,l);if(i<n)this.i.push(x,x+3,x+1,x,x+2,x+3)}return this}
 // wall from a to b (local xz) with recessed openings [{x,y,w,h,k}]; outside is on the right when walking a->b reversed
 wall(ax,az,bx,bz,y0,y1,ops,co,l,s=.4){if(l===19)s=.85;const len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,nx=-uz,nz=ux,P=(t,y,o=0)=>[ax+ux*t+nx*-o,y,az+uz*t+nz*-o];
  const Q=(t0,t1,a,b)=>{if(t1-t0>.01&&b-a>.01)this.quad(P(t0,a),P(t1,a),P(t1,b),P(t0,b),co,l,[t0*s,a*s,t1*s,a*s,t1*s,b*s,t0*s,b*s])};
  const TR=this.trim||[.8,.78,.72],tq=(a0,a1,b0,b1)=>this.quad(P(a0,b0,-.045),P(a1,b0,-.045),P(a1,b1,-.045),P(a0,b1,-.045),TR,13).quad(P(a0,b0,0),P(a1,b0,0),P(a1,b0,-.045),P(a0,b0,-.045),TR,13).quad(P(a0,b0,-.045),P(a0,b1,-.045),P(a0,b1,0),P(a0,b0,0),TR,13).quad(P(a1,b0,0),P(a1,b1,0),P(a1,b1,-.045),P(a1,b0,-.045),TR,13);
  let t=0;for(const o of ops.sort((p,q)=>p.x-q.x)){const e=o.x+o.w,D=.16,R=co.map(v=>v*.8);Q(t,o.x,y0,y1);Q(o.x,e,y0,o.y);Q(o.x,e,o.y+o.h,y1);t=e;
   this.quad(P(o.x,o.y),P(o.x,o.y,D),P(o.x,o.y+o.h,D),P(o.x,o.y+o.h),R,l).quad(P(e,o.y,D),P(e,o.y),P(e,o.y+o.h),P(e,o.y+o.h,D),R,l).quad(P(o.x,o.y+o.h,D),P(e,o.y+o.h,D),P(e,o.y+o.h),P(o.x,o.y+o.h),R,l).quad(P(o.x,o.y),P(e,o.y),P(e,o.y,D),P(o.x,o.y,D),R,l);
   if(o.k!=='open'&&!this.bare){const j=.11;tq(o.x-j,o.x,o.y,o.y+o.h);tq(e,e+j,o.y,o.y+o.h);tq(o.x-j-.04,e+j+.04,o.y+o.h,o.y+o.h+.15);if(this.shut&&o.k!=='door'&&o.w<1.3)for(const s of[0,1]){const a=s?e+j+.02:o.x-j-.02-o.w*.46;if(a>0&&a+o.w*.46<len)this.quad(P(a,o.y,-.06),P(a+o.w*.46,o.y,-.06),P(a+o.w*.46,o.y+o.h,-.06),P(a,o.y+o.h,-.06),this.shut,L.door,[0,0,.5,0,.5,1,0,1])}}
   if(o.k==='door')this.quad(P(o.x,o.y,D),P(e,o.y,D),P(e,o.y+o.h,D),P(o.x,o.y+o.h,D),o.c||this.dc||rgb(0x8a6242),L.door,[0,0,1,0,1,1,0,1]);
   else if(o.k!=='open'){const sv=this.sd;this.sd=(hash(ops.length*31+o.x*77+this.x*13,this.z*7+o.y*91)*.9)+.02;this.quad(P(o.x,o.y,D),P(e,o.y,D),P(e,o.y+o.h,D),P(o.x,o.y+o.h,D),o.c||[1,1,1],L.window,[0,0,1,0,1,1,0,1]);this.sd=sv;
    const f=.06;this.quad(P(o.x-.08,o.y-.07,-.09),P(e+.08,o.y-.07,-.09),P(e+.08,o.y,-.09),P(o.x-.08,o.y,-.09),[.6,.6,.58],13).quad(P(o.x-.08,o.y,-.09),P(e+.08,o.y,-.09),P(e+.08,o.y,f),P(o.x-.08,o.y,f),[.65,.65,.62],13)}}
  Q(t,len,y0,y1);return this}
 // hipped roof over a w x d rectangle centred at cx,cz
 hip(cx,cz,w,d,y,h,co,l,over=.5,gable=0){const a=cx-w/2-over,b=cx+w/2+over,f=cz-d/2-over,g=cz+d/2+over,al=w>=d,r=gable?0:(al?(d/2+over):(w/2+over)),t=[.35];
  if(al){const p=[a+r,y+h,cz],q=[b-r,y+h,cz];this.quad([a,y,g],[b,y,g],q,p,co,l,this.uvR(b-a,r,d/2+over)).quad([b,y,f],[a,y,f],p,q,co,l,this.uvR(b-a,r,d/2+over)).tri([b,y,g],[b,y,f],q,co,l).tri([a,y,f],[a,y,g],p,co,l)}
  else{const p=[cx,y+h,f+r],q=[cx,y+h,g-r];this.quad([b,y,g],[b,y,f],p,q,co,l,this.uvR(g-f,r,w/2+over)).quad([a,y,f],[a,y,g],q,p,co,l,this.uvR(g-f,r,w/2+over)).tri([a,y,g],[b,y,g],q,co,l).tri([b,y,f],[a,y,f],p,co,l)}
  return this.box(cx,y-.12,cz,b-a,.12,g-f,[.55,.5,.44],L.wood,.4,'tb')}
 uvR(w,r,s){const k=.35;return[0,0,w*k,0,(w-r)*k,s*k*1.15,r*k,s*k*1.15]}
 tri(a,b,c,co,l){const w=Math.hypot(b[0]-a[0],b[2]-a[2])*.35;return this.quad(a,b,c,c,co,l,[0,0,w,0,w/2,w/1.8,w/2,w/1.8])}
 prism(P,y0,y1,co,l,roof,rl){const n=P.length;let A=0;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const O=A>0?P:[...P].reverse();return O}
 // yields between small pieces of work so a big tile can be finished over several frames
 *make(){if(!this.i.length)return null;const g=new THREE.BufferGeometry(),n=this.l.length,K=12e3,N=new Int8Array(n*4),C=new Uint8Array(n*4),L=new Float32Array(n);let r=0;for(let i=0;i<n;i++){for(let j=0;j<3;j++){N[i*4+j]=this.n[i*3+j]*127;C[i*4+j]=clamp(Math.sqrt(this.c[i*3+j])*255,0,255)}C[i*4+3]=255;L[i]=this.l[i];if(i%K===K-1)yield}
  const cp=function*(T,a){const o=new T(a.length);for(let k=0;k<a.length;k++){o[k]=a[k];if(k%6e4===59999)yield}return o};const P=yield*cp(Float32Array,this.p);yield;const U=yield*cp(Float32Array,this.u);yield;const I=yield*cp(n>65535?Uint32Array:Uint16Array,this.i);yield;
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let k=0;k<P.length;k+=3)for(let q=0;q<3;q++){const v=P[k+q];if(v<lo[q])lo[q]=v;if(v>hi[q])hi[q]=v}for(let q=0;q<3;q++)r+=(hi[q]-lo[q])**2/4;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('tint',new THREE.BufferAttribute(C,4,true));g.setAttribute('layer',new THREE.BufferAttribute(L,1));g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(...lo.map((v,q)=>(v+hi[q])/2)),Math.sqrt(r));return g}
 geo(){const m=this.make();for(;;){const r=m.next();if(r.done)return r.value}}
}
// ---- time-sliced jobs so a tile never stalls a frame
const Q=[];export const job=(pri,fn)=>{Q.push({pri,fn})};export const jobs=()=>Q.length;
export function work(ms){const t=performance.now();while(Q.length&&performance.now()-t<ms){let b=0;for(let i=1;i<Q.length;i++)if(Q[i].pri<Q[b].pri)b=i;const j=Q[b],r=j.fn();if(!r)Q.splice(Q.indexOf(j),1)}}
