// raw map -> site/data: height.png (2.5 m, 16 bit), ground.jpg (macro colour), splat.png (trees, soil, gravel), world.json
import fs from 'fs';import {PNG} from 'pngjs';import jpeg from 'jpeg-js';import {ll,inv,W} from './geo.mjs';
const T0=Date.now(),log=(...a)=>console.log(((Date.now()-T0)/1e3).toFixed(1)+'s',...a);
const {x0,z0,nx,nz,s}=W,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const osm=JSON.parse(fs.readFileSync('data/osm.json')).elements;
const outline=JSON.parse(fs.readFileSync('data/outline.geojson')).geometry.coordinates[0][0].map(p=>ll(...p));
const pip=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const segd=(px,pz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t),t]};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
// ---------- DEM on a 10 m grid
const CX=641,CZ=521,cs=10,cx0=-3200,cz0=-2600,Z=14,NP=2**Z*256,tiles={};
for(const f of fs.readdirSync('data/dem')){const[,x,y]=f.match(/_(\d+)_(\d+)/);tiles[x+','+y]=PNG.sync.read(fs.readFileSync('data/dem/'+f))}
const px=(X,Y)=>{const t=tiles[(X>>8)+','+(Y>>8)],i=((Y&255)*256+(X&255))*4;return t.data[i]*256+t.data[i+1]+t.data[i+2]/256-32768};
const raw=new Float32Array(CX*CZ);for(let j=0;j<CZ;j++)for(let i=0;i<CX;i++){const[lo,la]=inv(cx0+i*cs,cz0+j*cs),r=la*Math.PI/180;const X=(lo+180)/360*NP-.5,Y=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*NP-.5,a=Math.floor(X),b=Math.floor(Y),u=X-a,v=Y-b;raw[j*CX+i]=(px(a,b)*(1-u)+px(a+1,b)*u)*(1-v)+(px(a,b+1)*(1-u)+px(a+1,b+1)*u)*v}
const blur=(src,w,h,sig)=>{const R=Math.ceil(sig*3),k=[];let S=0;for(let i=-R;i<=R;i++){const g=Math.exp(-i*i/2/sig/sig);k.push(g);S+=g}const t=new Float32Array(w*h),o=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let q=-R;q<=R;q++)a+=src[j*w+clamp(i+q,0,w-1)]*k[q+R];t[j*w+i]=a/S}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let q=-R;q<=R;q++)a+=t[clamp(j+q,0,h-1)*w+i]*k[q+R];o[j*w+i]=a/S}return o};
const Cf=blur(raw,CX,CZ,2),Cr=blur(raw,CX,CZ,5);
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const samp=(g,x,z)=>{const u=clamp((x-cx0)/cs,1,CX-3),v=clamp((z-cz0)/cs,1,CZ-3),a=Math.floor(u),b=Math.floor(v),r=[];for(let j=-1;j<3;j++){const q=(b+j)*CX+a;r.push(cr(g[q-1],g[q],g[q+1],g[q+2],u-a))}return cr(...r,v-b)};
let mn=1e9,mx=0;for(let k=0;k<60000;k++){const x=rnd()*4800-2400,z=rnd()*3500-1750;if(pip(outline,x,z)){const h=samp(Cf,x,z);mn=Math.min(mn,h);mx=Math.max(mx,h)}}log('elevation inside',mn.toFixed(0),mx.toFixed(0));
// ---------- lines
const catmull=(P,step)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||[2*P[i][0]-P[i+1][0],2*P[i][1]-P[i+1][1]],b=P[i],c=P[i+1],d=P[i+2]||[2*c[0]-b[0],2*c[1]-b[1]];const D=(p,q)=>Math.max(Math.hypot(p[0]-q[0],p[1]-q[1])**.5,1e-3);const d1=D(a,b),d2=D(b,c),d3=D(c,d),n=Math.max(1,Math.round(d2*d2/step));
 const m=k=>[(c[k]-b[k])+d2*((b[k]-a[k])/d1-(c[k]-a[k])/(d1+d2)),(c[k]-b[k])+d2*((d[k]-c[k])/d3-(d[k]-b[k])/(d2+d3))],mxx=m(0),mz=m(1);
 for(let q=0;q<n;q++){const t=q/n,t2=t*t,t3=t2*t,f=k=>{const M=k?mz:mxx;return(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*M[0]+(-2*t3+3*t2)*c[k]+(t3-t2)*M[1]};o.push([f(0),f(1),b[2]])}}const L=P[P.length-1];o.push([L[0],L[1],L[2]]);return o};
const inW=p=>p[0]>-2990&&p[0]<2990&&p[1]>-2390&&p[1]<2390;
const clip=P=>{const o=[];let c=[];for(const p of P){if(inW(p))c.push(p);else{if(c.length>1)o.push(c);c=[]}}if(c.length>1)o.push(c);return o};
const RW={secondary:7,tertiary:5.5,unclassified:4.6,residential:4.2,service:3.4,track:2.8,path:1.4,footway:1.6};
let ways=osm.filter(e=>e.type==='way'&&RW[e.tags?.highway]).map(e=>({c:e.tags.highway,n:e.tags.name||'',s:e.tags.surface||'',one:e.tags.oneway==='yes',P:e.geometry.map(g=>[...ll(g.lon,g.lat),e.tags.bridge?1:0])}));
// join ways of one class that meet end to end so curves stay smooth
const key=p=>p[0].toFixed(2)+','+p[1].toFixed(2);
for(let again=true;again;){again=false;const E={};ways.forEach((w,i)=>{[0,1].forEach(e=>{const k=key(e?w.P.at(-1):w.P[0]);(E[k]??=[]).push([i,e])});w.P.slice(1,-1).forEach(p=>(E[key(p)]??=[]).push([-1,0]))});
 for(const l of Object.values(E))if(l.length===2&&l[0][0]!==l[1][0]&&l[0][0]>=0&&l[1][0]>=0){const a=ways[l[0][0]],b=ways[l[1][0]];if(a.c!==b.c||a.one!==b.one)continue;let A=a.P,B=b.P;if(l[0][1]===0)A=[...A].reverse();if(l[1][1]===1)B=[...B].reverse();
  const j=[A.at(-1)[0],A.at(-1)[1],B[0][2]];a.P=[...A.slice(0,-1),j,...B.slice(1)];a.n||=b.n;a.s||=b.s;ways.splice(l[1][0],1);again=true;break}}
const roads=[];for(const w of ways)for(const c of clip(catmull(w.P,4)))roads.push({c:w.c,n:w.n,w:w.one?5:RW[w.c],paved:/asphalt|paved|concrete/.test(w.s)||/secondary|tertiary/.test(w.c)||(w.c==='unclassified'&&!/unpaved|gravel|dirt/.test(w.s))||(w.c==='residential'&&w.n&&!/unpaved|gravel|ground/.test(w.s)),P:c.map(p=>[p[0],p[1],0,p[2]])});
// ---------- water
const streams=[];for(const e of osm)if(e.type==='way'&&/river|stream/.test(e.tags?.waterway||'')&&!e.tags.tunnel){const big=e.id===209559789||e.id===1357165130,ban=/ბანური/.test(e.tags.name||'');
 for(const c of clip(catmull(e.geometry.map(g=>ll(g.lon,g.lat)),5)))streams.push({n:e.tags.name||'',w:big?9:ban?3.6:2,P:c})}
for(const S of streams){const d=S.w>8?2.6:S.w>3?1.6:.9;let L=1e9;S.P=S.P.map(p=>{let m=1e9;for(const[a,b]of[[0,0],[12,0],[-12,0],[0,12],[0,-12]])m=Math.min(m,samp(Cf,p[0]+a,p[1]+b));L=Math.min(L,m-d);return[p[0],p[1],L]});
 const h=S.P.map(p=>p[2]);S.P.forEach((p,i)=>{let a=0,n=0;for(let k=-8;k<=8;k++)if(h[i+k]!==undefined){a+=h[i+k];n++}p[2]=a/n})}
// the main road is moved onto the asphalt seen in the orthophoto (tools/survey/road.json: offset to the left normal)
{const S=JSON.parse(fs.readFileSync('tools/survey/road.json'));let mx=0;for(const R of roads){if(R.c!=='secondary')continue;const Q=R.P.map(p=>[p[0],p[1]]);R.P.forEach((p,i)=>{const j=Math.min(i,Q.length-2),dx=Q[j+1][0]-Q[j][0],dz=Q[j+1][1]-Q[j][1],m=Math.hypot(dx,dz)||1;let a=0,n=0;for(const q of S){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>60||Math.abs(q[3]*dx+q[4]*dz)/m<.6)continue;const k=Math.exp(-((d/22)**2));a+=k*q[2]*Math.sign(q[3]*dx+q[4]*dz);n+=k}if(n){p[0]-=dz/m*a/n;p[1]+=dx/m*a/n;mx=Math.max(mx,Math.abs(a/n))}})}log('main road moved by up to',mx.toFixed(1))}
// lanes laid on the orthophoto by hand (tools/survey/lanes.json); beyond their ends the correction fades out over 60 m
for(const q of JSON.parse(fs.readFileSync('tools/survey/lanes.json'))){const di=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),C=roads.filter(R=>R.c===q.c);
 if(q.join){const R=C.find(R=>di(R.P[0],q.near)<3||di(R.P.at(-1),q.near)<3);if(di(R.P[0],q.near)<3)R.P[0]=[...q.join,0,0];else R.P[R.P.length-1]=[...q.join,0,0];continue}
 const nr=(R,p)=>R.P.reduce((m,v,i)=>di(v,p)<di(R.P[m],p)?i:m,0),R=C.map(R=>[Math.max(di(R.P[nr(R,q.P[0])],q.P[0]),di(R.P[nr(R,q.P.at(-1))],q.P.at(-1))),R]).sort((a,b)=>a[0]-b[0])[0][1];
 let L=q.P,i0=nr(R,L[0]),i1=nr(R,L.at(-1));if(i0>i1){L=[...L].reverse();[i0,i1]=[i1,i0]}const N=[];for(let i=1;i<L.length;i++){const m=di(L[i],L[i-1]),n=Math.max(1,Math.round(m/4));for(let j=i>1?1:0;j<=n;j++)N.push([L[i-1][0]+(L[i][0]-L[i-1][0])*j/n,L[i-1][1]+(L[i][1]-L[i-1][1])*j/n,0,0])}
 const fade=(i,e,o)=>{const w=Math.max(0,1-di(R.P[i],R.P[e])/60);return[R.P[i][0]+o[0]*w,R.P[i][1]+o[1]*w,0,R.P[i][3]]},A=[N[0][0]-R.P[i0][0],N[0][1]-R.P[i0][1]],B=[N.at(-1)[0]-R.P[i1][0],N.at(-1)[1]-R.P[i1][1]];
 R.P=[...R.P.slice(0,i0).map((_,i)=>fade(i,i0,A)),...N,...R.P.slice(i1+1).map((_,i)=>fade(i1+1+i,i1,B))];R.w=q.w;if(q.paved)R.paved=true;log('lane laid',N.length,'points, was off by',Math.hypot(...A).toFixed(1),Math.hypot(...B).toFixed(1))}
// ---------- road heights: one blurred field, plus bridge clearance
for(const R of roads){for(const p of R.P)p[2]=samp(Cr,p[0],p[1]);
 R.P.forEach((p,i)=>{if(!p[3])return;let wl=-1e9;for(const S of streams)for(const q of S.P)if(Math.hypot(q[0]-p[0],q[1]-p[1])<12)wl=Math.max(wl,q[2]);p.need=wl+(R.w>5?3:2.4)});
 const add=R.P.map(p=>p.need?Math.max(0,p.need-p[2]):0),D=[0];R.P.forEach((p,i)=>{if(i)D[i]=D[i-1]+Math.hypot(p[0]-R.P[i-1][0],p[1]-R.P[i-1][1])});
 const pk=add.map((a,i)=>[a,i]).filter(a=>a[0]>0);R.P.forEach((p,i)=>{let m=0;for(const[a,k]of pk)m=Math.max(m,a*(1-sm(6,60,Math.abs(D[i]-D[k]))));p[2]+=m})}
log('roads',roads.length,'km',(roads.reduce((a,R)=>a+R.P.length*4,0)/1e3).toFixed(1),'streams',streams.length,'bridges',roads.filter(R=>R.P.some(p=>p[3])).length);
// ---------- height raster
const H=new Float32Array(nx*nz),Dr=new Float32Array(nx*nz).fill(99),Dw=new Float32Array(nx*nz).fill(99);
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s;H[j*nx+i]=samp(Cf,x,z)+.09*Math.sin(x*.23+Math.sin(z*.11)*2)*Math.sin(z*.19+Math.sin(x*.07)*2)}
const stamp=(P,R,f)=>{for(let q=1;q<P.length;q++){const a=P[q-1],b=P[q];for(let j=Math.max(0,Math.ceil((Math.min(a[1],b[1])-R-z0)/s));j<=Math.min(nz-1,(Math.max(a[1],b[1])+R-z0)/s);j++)for(let i=Math.max(0,Math.ceil((Math.min(a[0],b[0])-R-x0)/s));i<=Math.min(nx-1,(Math.max(a[0],b[0])+R-x0)/s);i++){const[d,t]=segd(x0+i*s,z0+j*s,a,b);if(d<R)f(j*nx+i,d,a[2]+(b[2]-a[2])*t,a,b)}}};
const near=new Float32Array(nx*nz),nh=new Float32Array(nx*nz);
near.fill(99);for(const S of streams)stamp(S.P,22,(k,d,h)=>{const e=d-S.w/2;if(e<near[k]){near[k]=e;nh[k]=h}Dw[k]=Math.min(Dw[k],e)});
const bedD=k=>.55;for(let k=0;k<H.length;k++)if(near[k]<16){const e=near[k],bed=nh[k]-.5+.75*sm(-1.5,2.5,e);H[k]=Math.min(H[k],bed+(Math.max(H[k],bed)-bed)*sm(1.5,11,e))}
near.fill(99);for(const R of roads)for(let q=1;q<R.P.length;q++){const a=R.P[q-1],b=R.P[q],br=a[3]||b[3];stamp([a,b],R.w/2+9,(k,d,h)=>{const e=d-R.w/2;Dr[k]=Math.min(Dr[k],e);if(br)return;if(e<near[k]){near[k]=e;nh[k]=h}})}
for(let k=0;k<H.length;k++)if(near[k]<9&&!(Dw[k]<1&&near[k]>1)){H[k]=nh[k]-.1+(H[k]-nh[k]+.1)*sm(1.2,8.5,near[k])}
const F1=PNG.sync.read(fs.readFileSync('site/data/far1.png')),f1=(i,j)=>{const k=(j*241+i)*4;return(F1.data[k]*256+F1.data[k+1])/20},far=(x,z)=>{const u=(x+15000)/125,v=(z+15000)/125,a=u|0,b=v|0,p=u-a,q=v-b;return(f1(a,b)*(1-p)+f1(a+1,b)*p)*(1-q)+(f1(a,b+1)*(1-p)+f1(a+1,b+1)*p)*q};
const edge=(x,z)=>Math.min(3000-Math.abs(x),2400-Math.abs(z));
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s,e=edge(x,z);if(e<300)H[j*nx+i]=far(x,z)+(H[j*nx+i]-far(x,z))*sm(0,300,e)}
{const g=(x,z)=>{const u=clamp((x-x0)/s,0,nx-1.01),v=clamp((z-z0)/s,0,nz-1.01),a=u|0,b=v|0,p=u-a,q=v-b,k=b*nx+a;return(H[k]*(1-p)+H[k+1]*p)*(1-q)+(H[k+nx]*(1-p)+H[k+nx+1]*p)*q};for(const R of roads)for(const p of R.P)if(edge(p[0],p[1])<310)p[2]=g(p[0],p[1])+.1;for(const S of streams)for(const p of S.P)if(edge(p[0],p[1])<310)p[2]=g(p[0],p[1])+.3}
log('terrain');
// ---------- satellite
const S2=PNG.sync.read(fs.readFileSync('data/s2_sum.png')),SX=1200,SZ=960,nd=new Float32Array(fs.readFileSync('data/ndvi_sum.f32').buffer.slice(0));
const ch=[0,1,2].map(c=>Float32Array.from({length:SX*SZ},(_,i)=>S2.data[i*4+c]));
const lum=ch[0].map((v,i)=>(v+ch[1][i]+ch[2][i])/3),lb=blur(lum,SX,SZ,6),mnc=ch[0].map((v,i)=>Math.min(v,ch[1][i],ch[2][i])),mb=blur(mnc,SX,SZ,5);
const red=ch[0].map((v,i)=>v-ch[1][i]-.75*Math.max(0,ch[1][i]-ch[2][i])),rb=blur(red,SX,SZ,5);
const H5=(i,j)=>j*SX+i,at=(x,z)=>clamp(Math.floor((z-z0)/5),0,SZ-1)*SX+clamp(Math.floor((x-x0)/5),0,SX-1);
const hk=(x,z)=>clamp(Math.round((z-z0)/s),0,nz-1)*nx+clamp(Math.round((x-x0)/s),0,nx-1);
// ---------- buildings: mapped ones + roofs seen from Sentinel-2
const real=osm.filter(e=>e.type==='way'&&e.tags?.building).map(e=>({id:e.id,t:e.tags.building,n:e.tags.name||'',l:+e.tags['building:levels']||0,P:e.geometry.slice(0,-1).map(g=>ll(g.lon,g.lat).map(r2))})).filter(b=>b.P.every(inW)&&![209543642,865315723].includes(b.id));// those two are gone on the orthophoto
{const i=real.findIndex(b=>b.id===284817284);if(i>=0)real.splice(i,1)}// the furniture workshop no longer stands
const cen=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length];
// along the village's own streets a fainter roof trace is enough
const lived=(x,z)=>pip(outline,x,z)&&roads.some(R=>/resid|unclass|tert|service/.test(R.c)&&R.P.some(p=>Math.abs(p[0]-x)<38&&Math.abs(p[1]-z)<38&&Math.hypot(p[0]-x,p[1]-z)<38));
const cand=[];for(let j=4;j<SZ-4;j++)for(let i=4;i<SX-4;i++){const k=H5(i,j),w=mnc[k]-mb[k],r=Math.min(red[k]-rb[k],red[k]-8),sc=Math.max(w/26,r/12);if(sc<1&&!(sc>.42&&nd[k]<.66&&lived(x0+(i+.5)*5,z0+(j+.5)*5)))continue;let ok=true;const f=(q)=>Math.max((mnc[q]-mb[q])/26,Math.min(red[q]-rb[q],red[q]-8)/12);for(let b=-2;b<=2&&ok;b++)for(let a=-2;a<=2;a++)if((a||b)&&f(H5(i+a,j+b))>sc+1e-6){ok=false;break}if(!ok)continue;
 const col=r>12&&w<45?1:mnc[k]>150?0:2;cand.push({x:x0+(i+.5)*5,z:z0+(j+.5)*5,sc,col,nd:nd[k],l:lum[k]})}
// every building: roofs marked on the orthophoto; looks from the street pictures where there are any
const SV=f=>JSON.parse(fs.readFileSync('tools/survey/'+f+'.json')),houses=[],SH=SV('shift'),shf=(x,z)=>{let a=0,b=0,n=0;for(const q of SH){const d=Math.hypot(q[0]-x,q[1]-z);if(d>400)continue;const k=Math.exp(-((d/90)**2))+1e-9;a+=k*q[2];b+=k*q[3];n+=k}return n?[a/n,b/n]:[-6,0]},mvd=p=>{const q=shf(p[0],p[1]);return[r2(p[0]+q[0]),r2(p[1]+q[1]),...p.slice(2)]},path=SV('path').map(mvd),onPath=(x,z,r)=>path.some(p=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r&&Math.hypot(p[0]-x,p[1]-z)<r);const graves=osm.filter(e=>e.type==='way'&&(e.tags?.landuse==='cemetery'||e.tags?.leisure==='pitch'||e.tags?.landuse==='brownfield')).map(e=>e.geometry.map(g=>ll(g.lon,g.lat)));
const nearRoad=(x,z,cls)=>{let B=[1e9];for(const R of roads){if(cls&&!cls.test(R.c))continue;for(let q=1;q<R.P.length;q++){const a=R.P[q-1],b=R.P[q];if(Math.abs(a[0]-x)>140||Math.abs(a[1]-z)>140)continue;const[d,t]=segd(x,z,a,b);if(d-R.w/2<B[0])B=[d-R.w/2,Math.atan2(b[1]-a[1],b[0]-a[0]),a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,R]}}return B};
let drop={};{const D=k=>{drop[k]=(drop[k]||0)+1},A=SV('aerial'),sm_=h=>/^(sh|st|super|shelter|mon|gaz)$/.test(h.kd||'')||h.k==='s';
const pool=A.filter(h=>h.id&&!h.kd&&h.w*h.d>40),red=c=>(c>>16)>(c&255)+30;let mv=0,mx=0;
for(const h of A){if(Math.hypot(h.x-1494.2,h.z-687)<2)continue;// the former furniture workshop
 if(!inW([h.x*1.01,h.z*1.01])){D('edge');continue}if(graves.some(g=>pip(g,h.x,h.z))&&!h.id){D('grave');continue}
 if(!h.id&&real.some(b=>pip(b.P,h.x,h.z)||Math.hypot(cen(b.P)[0]-h.x,cen(b.P)[1]-h.z)<5)){D('mapped');continue}
 let{x,z,a,w,d}=h;const fit=(x,z)=>{const c=Math.cos(a),q=Math.sin(a);let m=1e9;for(const[u,v]of[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[0,0]])m=Math.min(m,nearRoad(x+u*w/2*c-v*d/2*q,z+u*w/2*q+v*d/2*c)[0]);return m};
 let B=null;const lim=sm_(h)?3.5:6;for(let r=0;r<=lim&&!B;r+=.5)for(let k=0;k<(r?16:1);k++){const X=x+Math.cos(k*Math.PI/8)*r,Z=z+Math.sin(k*Math.PI/8)*r;if(fit(X,Z)>.5){B=[X,Z,r];break}}if(!B){D('on a road');continue}if(B[2]){mv++;mx=Math.max(mx,B[2])}[x,z]=B;
 if(!h.id&&Dw[hk(x,z)]<2){D('water');continue}
 const n=nearRoad(x,z,/secondary|tertiary|unclass|resid|service|track/),fx=n[2]-x,fz=n[3]-z;
 if(!h.id&&n[0]<900){let b=null;for(let k=0;k<4;k++){const t=h.a+k*Math.PI/2,q=-Math.sin(t)*fx+Math.cos(t)*fz;if(!b||q>b[0])b=[q,t,k]}a=b[1];if(b[2]%2)[w,d]=[d,w]}
 const o={x:r1(x),z:r1(z),a:r2(a),w,d,rc:h.rc,s:1,gx:r1(n[2]),gz:r1(n[3])};
 if(h.id){const{x:_x,z:_z,a:_a,w:_w,d:_d,...at}=h;houses.push({...o,...at,f:h.kd||n[0]>45?0:1});continue}
 if(h.k==='g'){houses.push({...o,kd:'glass',u:1,f:0,fl:1,nw:0,wl:'W',sh:'h',ve:'0'});continue}
 if(h.k==='s'){houses.push({...o,kd:'sh',u:1,f:0,fl:1,nw:1,wl:'WGDBK'[rnd()*5|0],sh:w>d?'s':'g',ve:'0'});continue}
 // seen only from above: walls, windows and balcony like those of a photographed house of the same size
 const L=pool.map(p=>[Math.abs(Math.log(p.w*p.d/(w*d)))+Math.abs(Math.log(p.w/w))*.7+(red(p.rc)===red(h.rc)?0:.25),p]).sort((a,b)=>a[0]-b[0]),p=L[rnd()*14|0][1];
 houses.push({...o,f:n[0]<60?1:0,fl:w*d<62?1:p.fl,nw:p.nw,wl:p.wl,sh:w*d>75&&p.sh==='f'?'h':p.sh,ve:w<6.5?'0':p.ve})}log('nudged off a road',mv,'by up to',mx)}
log('buildings',houses.filter(h=>h.id).length,'photographed',houses.filter(h=>h.u).length,'small','all',houses.length,'inside outline',houses.filter(h=>pip(outline,h.x,h.z)).length,JSON.stringify(drop),'mapped',real.length);
// level pads
const pad=(x,z,R,y)=>{for(let j=Math.ceil((z-R-4-z0)/s);j<=(z+R+4-z0)/s;j++)for(let i=Math.ceil((x-R-4-x0)/s);i<=(x+R+4-x0)/s;i++){const d=Math.hypot(x0+i*s-x,z0+j*s-z),k=j*nx+i;if(d<R+4&&Dr[k]>.8)H[k]=y+(H[k]-y)*sm(R,R+4,d)}};
for(const h of houses){h.y=r2(H[hk(h.x,h.z)]);pad(h.x,h.z,Math.hypot(h.w,h.d)/2+.6,h.y);if(h.s){// eaves: measured against the camera, which rides 2.3 m above the road
  const yr=H[hk(h.gx,h.gz)],m=h.top?h.top+2.3+yr-h.y:0,f=h.kd==='hall'?[9.4,9.4,9.4]:h.kd==='shop'&&h.w>16?[7.4,7.4,7.4]:h.kd==='super'||h.kd==='daily'?[3.4,3.4,3.4]:h.fl>1?[5.3,7,5.9]:/sh|st/.test(h.kd)?[2.3,3,2.5]:[3,4.4,3.5];h.H=r2(m?clamp(m,f[0],f[1]):f[2]);delete h.top}}
for(const b of real){const c=cen(b.P),R=Math.max(...b.P.map(p=>Math.hypot(p[0]-c[0],p[1]-c[1])));b.y=r2(H[hk(...c)]);pad(...c,R+1,b.y)}
const pitch=osm.find(e=>e.id===209559365).geometry.map(g=>ll(g.lon,g.lat));{const c=cen(pitch);pad(...c,58,H[hk(...c)])}
// ---------- fences and gates along the streets
const fences=[];const hg={};const HC=60;houses.forEach((h,i)=>h.u||(hg[Math.floor(h.x/HC)+','+Math.floor(h.z/HC)]??=[]).push(i));
const nh2=(x,z)=>{let b=-1,m=1e9;const a=Math.floor(x/HC),c=Math.floor(z/HC);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const k of hg[(a+i)+','+(c+j)]||[]){const d=Math.hypot(houses[k].x-x,houses[k].z-z);if(d<m){m=d;b=k}}return[b,m]};
{let n=0;for(const f of SV('fences')){f.P=f.P.map(mvd);let cur=null;const end=()=>{if(cur&&cur.P.length>1){fences.push(cur);n++}cur=null};f.P.forEach((p,i)=>{const h=Math.max(0,nh2(p[0],p[1])[0]),bad=nearRoad(p[0],p[1])[0]<.25||houses.some(q=>q.s&&Math.abs(q.x-p[0])<16&&Math.abs(q.z-p[1])<16&&(()=>{const X=p[0]-q.x,Z=p[1]-q.z,c=Math.cos(q.a),s=Math.sin(q.a);return Math.abs(X*c+Z*s)<q.w/2+.1&&Math.abs(-X*s+Z*c)<q.d/2+.1})());if(bad){end();return}if(cur&&cur.h!==h){cur.P.push(p);end()}cur??={h,k:f.k,c:f.c,t:f.h,P:[]};if(f.g?.includes(i))cur.G=cur.P.length;cur.P.push(p)});end()}log('measured fences',n)}
for(const R of roads){if(!/secondary|tertiary|unclass|resid/.test(R.c)||R.c==='secondary')continue;const off=R.w/2+(R.c==='secondary'?3.2:1.9);for(const sd of[-1,1]){let cur=null;for(let q=0;q<R.P.length;q++){const p=R.P[q],a=R.P[Math.max(0,q-1)],b=R.P[Math.min(R.P.length-1,q+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=p[0]-(b[1]-a[1])/L*off*sd,z=p[1]+(b[0]-a[0])/L*off*sd;
  const[hi,hd]=nh2(x,z);const k=hk(x,z);const ok=hi>=0&&!onPath(x,z,14)&&hd<(houses[hi].id?26:46)&&!p[3]&&Dw[k]>4&&nearRoad(x,z)[0]>1.5&&!graves.some(g=>pip(g,x,z));
  if(!ok||(cur&&cur.h!==hi)){if(cur){if(ok)cur.P.push([r1(x),r1(z)]);if(cur.P.length>1)fences.push(cur)}cur=null}if(ok){cur??={h:hi,P:[]};cur.P.push([r1(x),r1(z)])}}if(cur&&cur.P.length>1)fences.push(cur)}}
log('fences',fences.length);
// ---------- colour + splat
const hole=new Uint8Array(SX*SZ);for(const h of[...houses,...real.map(b=>{const c=cen(b.P);return{x:c[0],z:c[1]}})])for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(i*i+j*j<17)hole[at(h.x+i*5,h.z+j*5)]=1;
for(const c of cand)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)hole[at(c.x+i*5,c.z+j*5)]=1;
const good=Float32Array.from(hole,v=>v?0:1),gb=blur(good,SX,SZ,5),fill=ch.map(c=>{const b=blur(c.map((v,i)=>v*good[i]),SX,SZ,5);return c.map((v,i)=>hole[i]?b[i]/Math.max(gb[i],.02):v)});
const nds=blur(nd.map((v,i)=>v),SX,SZ,.8),lums=blur(lum,SX,SZ,1);
const bil=(g,x,z)=>{const u=clamp((x-x0)/5-.5,0,SX-1.01),v=clamp((z-z0)/5-.5,0,SZ-1.01),a=u|0,b=v|0,p=u-a,q=v-b,k=b*SX+a;return(g[k]*(1-p)+g[k+1]*p)*(1-q)+(g[k+SX]*(1-p)+g[k+SX+1]*p)*q};
const GX=2400,GZ=1920,col=Buffer.alloc(GX*GZ*4),spl=new PNG({width:GX,height:GZ});let forest=0,tot=0;
for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=x0+(i+.5)*s,z=z0+(j+.5)*s,q=(j*GX+i)*4,k=j*nx+i;let c=fill.map(f=>bil(f,x,z)*1.45);const v=bil(nds,x,z),l=bil(lums,x,z),dr=Math.min(Dr[k],Dr[k+1],Dr[k+nx]),dw=Dw[k];
 let tr=sm(.76,.86,v)*sm(66,48,l);if(dw<9&&dw>0)tr=Math.max(tr,.55);tr*=sm(1.5,4,dr)*sm(.3,1.5,dw);
 {const hh=nh2(x,z)[1];if(hh<58)tr=Math.max(tr,sm(.5,.72,v)*.17*sm(4,9,hh))}tr*=sm(1.5,4,dr)*sm(.3,1.5,dw);let soil=sm(.52,.34,v)*sm(4,14,dr),grav=Math.max(sm(1.6,.2,dr)*.8,sm(2.2,.4,dw));if(hole[at(x,z)]){soil*=.3;tr*=.25}
 if(dr<0){const g=l*.35+95;c=[g,g,g*.97].map((a,n)=>c[n]*.15+a*.85)}
 col.set(c.map(a=>clamp(a|0,0,255)),q);col[q+3]=255;spl.data.set([tr*255|0,soil*255|0,grav*255|0,255],q);if(tr>.5)forest++;tot++}
for(const h of houses)for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const k=(clamp(Math.floor((h.z-z0)/s)+j,0,GZ-1)*GX+clamp(Math.floor((h.x-x0)/s)+i,0,GX-1))*4,d=Math.hypot(i,j)*s;if(d<13){if(d<7.5)spl.data[k]=0;spl.data[k+2]=Math.max(spl.data[k+2],(sm(11,7,d)*200)|0)}}
log('tree cover',(forest/tot*100).toFixed(1)+'%');
fs.writeFileSync('site/data/ground.jpg',jpeg.encode({data:col,width:GX,height:GZ},86).data);
fs.writeFileSync('site/data/splat.png',PNG.sync.write(spl,{colorType:2}));
const base=Math.floor(H.reduce((a,b)=>Math.min(a,b),1e9))-2,hp=new PNG({width:nx,height:nz});for(let k=0;k<H.length;k++){const v=clamp(Math.round((H[k]-base)*200),0,65535);hp.data.set([v>>8,v&255,0,255],k*4)}
fs.writeFileSync('site/data/height.png',PNG.sync.write(hp,{colorType:2}));
// ---------- vector file
const flat=(P,n)=>P.flatMap(p=>[r1(p[0]),r1(p[1]),...(n>2?[r2(p[2])]:[]),...(n>3?[p[3]?1:0]:[])]);
const ex=[];for(const R of roads){for(let q=1;q<R.P.length;q++){const a=R.P[q-1],b=R.P[q],A=pip(outline,a[0],a[1]),B=pip(outline,b[0],b[1]);if(A!==B&&/secondary|tertiary|unclass|resid/.test(R.c)){const o=A?[a,b]:[b,a],[lon,lat]=inv(b[0],b[1]);ex.push({lon:+lon.toFixed(5),lat:+lat.toFixed(5),heading:Math.round((Math.atan2(o[1][0]-o[0][0],-(o[1][1]-o[0][1]))*180/Math.PI+360)%360),road:R.n||'უსახელო გზა',y:r1(b[2]),class:R.c})}}}
const area=(id)=>osm.find(e=>e.id===id)?.geometry.map(g=>ll(g.lon,g.lat).map(r1));
fs.writeFileSync('site/data/world.json',JSON.stringify({base,outline:outline.map(p=>p.map(r1)),roads:roads.map(R=>({c:R.c,n:R.n,w:R.w,p:R.paved?1:0,P:flat(R.P,4)})),poles:SV('poles').map(p=>mvd([p.x,p.z]).slice(0,2).map(r1)),streams:streams.map(S=>({n:S.n,w:S.w,P:flat(S.P,3)})),real,houses,fences,
 areas:{pitch:area(209559365),market:area(366105498),gamgeoba:area(366106866),graves:[209561347,209559790,1147932960,1354628021,1354628041].map(area).filter(Boolean)}}));
fs.copyFileSync('data/outline.geojson','site/outline.geojson');
fs.writeFileSync('site/region.json',JSON.stringify({format:'georgia-3d/1',id:'c22248cfa3',name:{ka:'წითელხევი',en:'Tsitelkhevi'},origin:[42.7501,42.0960],bbox:[42.7210,42.0804,42.7792,42.1117],outline:'outline.geojson',units:'metres, x east, y up, z south',start:{lon:42.7612,lat:42.0893,heading:0},entry:'index.html?at={lon},{lat},{heading}',exits:ex,credits:'credits.json',version:'1'},null,1));
log('exits',ex.length,ex.map(e=>e.road+'/'+e.class).join('; '));
for(const f of['height.png','ground.jpg','splat.png','world.json'])console.log(f,(fs.statSync('site/data/'+f).size/1e6).toFixed(2)+'MB');
// debug picture
const dbg=new PNG({width:GX,height:GZ});col.copy(dbg.data);const dot=(x,z,c,r=2)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=(clamp(((z-z0)/s|0)+j,0,GZ-1)*GX+clamp(((x-x0)/s|0)+i,0,GX-1))*4;dbg.data.set(c,k)}};
for(const f of fences)for(const p of f.P)dot(...p,[0,220,255],0);for(const h of houses)dot(h.x,h.z,h.s?[255,220,0]:[[255,255,255],[255,40,30],[160,170,255]][h.r]);for(const b of real)for(const p of b.P)dot(...p,[255,0,255],1);
const cut=new PNG({width:1200,height:1000});PNG.bitblt(dbg,cut,1150,560,1200,1000,0,0);fs.writeFileSync('data/dbg.png',PNG.sync.write(cut));log('done');
