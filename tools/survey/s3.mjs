import fs from'fs';import{PNG}from'pngjs';import{DIR,outline}from'./sv.mjs';const T0=Date.now();
const S=JSON.parse(fs.readFileSync('data/sv_shots.json')),D=JSON.parse(fs.readFileSync(DIR+'outlines.json')),P=new Float32Array(fs.readFileSync('data/sv_pts.f32').buffer.slice(0)),n=P.length/6;
const W=720,H=360,LAB=[[1,/building|garage/],[2,/fence/],[3,/wall/],[4,/gate/],[5,/pole/]];const V={};for(const k in D)for(const q of D[k])V[q[0]]=(V[q[0]]||0)+1;console.log(V);
const fill=(M,poly,v)=>{let y0=1e9,y1=-1;const Q=poly.map(p=>[p[0]*W,p[1]*H]);for(const p of Q){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,y1);y++){const X=[],c=y+.5;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>c)!==(b[1]>c))X.push(a[0]+(c-a[1])/(b[1]-a[1])*(b[0]-a[0]))}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)for(let x=Math.max(0,Math.round(X[i]));x<Math.min(W,Math.round(X[i+1]));x++)M[y*W+x]=v}};
const masks=S.map(s=>{const M=new Uint8Array(W*H);for(const[v,re]of LAB)for(const q of D[s.id]||[])if(re.test(q[0]))for(const r of outline(q[1]))if(r.length>2)fill(M,r,v);return M});
fs.writeFileSync('data/sv_masks.bin',Buffer.concat(masks.map(m=>Buffer.from(m.buffer))));console.log('masks',Date.now()-T0);
const G={};S.forEach((s,i)=>(G[Math.floor(s.x/20)+','+Math.floor(s.z/20)]??=[]).push(i));
const L=new Uint8Array(n),Hh=new Float32Array(n);const cnt=[0,0,0,0,0,0];
for(let i=0;i<n;i++){const x=P[i*6],y=P[i*6+1],z=P[i*6+2],c=[];const a=Math.floor(x/20),b=Math.floor(z/20);for(let p=-2;p<3;p++)for(let q=-2;q<3;q++)for(const k of G[(a+p)+','+(b+q)]||[]){const s=S[k],d=Math.hypot(s.x-x,s.z-z);if(d<38)c.push([d,k])}if(!c.length){L[i]=255;continue}c.sort((u,v)=>u[0]-v[0]);const s0=S[c[0][1]];Hh[i]=y-s0.y;
 const v=[0,0,0,0,0,0];for(const[d,k]of c.slice(0,9)){const s=S[k],R=s.R,e=x-s.x,nn=s.z-z,u=y-s.y,X=R[0]*e+R[1]*nn+R[2]*u,Y=R[3]*e+R[4]*nn+R[5]*u,Z=R[6]*e+R[7]*nn+R[8]*u,uu=Math.atan2(X,Z)/2/Math.PI+.5,vv=.5+Math.atan2(Y,Math.hypot(X,Z))/Math.PI;v[masks[k][Math.min(H-1,vv*H|0)*W+Math.min(W-1,uu*W|0)]]++}
 let m=0;for(let j=1;j<6;j++)if(v[j]>v[m])m=j;L[i]=m;cnt[m]++}
fs.writeFileSync('data/sv_lab.bin',Buffer.from(L.buffer));fs.writeFileSync('data/sv_h.f32',Buffer.from(Hh.buffer));console.log('labels none/building/fence/wall/gate/pole',cnt,Date.now()-T0);
// top view, 5 px per metre, around one stretch
const o=process.argv[2]||'0,520',[cx,cz]=o.split(',').map(Number),w=1500,h=800,k=5,im=new PNG({width:w,height:h});im.data.fill(255);const dot=(x,z,c,r=0)=>{const u=Math.round((x-cx)*k+w/2),v=Math.round((z-cz)*k+h/2);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(u+a>=0&&u+a<w&&v+b>=0&&v+b<h)im.data.set([...c,255],((v+b)*w+u+a)*4)};
const C=[[205,215,205],[220,40,30],[60,140,240],[150,90,200],[255,150,0],[0,0,0]];for(let m of[0,2,3,5,1])for(let i=0;i<n;i++)if(L[i]===m&&(m||Hh[i]>-1))dot(P[i*6],P[i*6+2],C[m]);for(const s of S)dot(s.x,s.z,[0,150,60],2);
const WD=JSON.parse(fs.readFileSync('site/data/world.json'));for(const q of WD.houses){const c=Math.cos(q.a),s=Math.sin(q.a);for(let t=-1;t<=1;t+=.05)for(const[u,v]of[[t,-1],[t,1],[-1,t],[1,t]])dot(q.x+u*q.w/2*c-v*q.d/2*s,q.z+u*q.w/2*s+v*q.d/2*c,[90,90,90])}
fs.writeFileSync('data/sv_top.png',PNG.sync.write(im));
