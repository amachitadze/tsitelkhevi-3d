// For every pair of neighbouring panoramas: at what distance the street sides stand (low = fence, high = trees, houses),
// chosen so that both pictures agree best. node tools/survey/walls.mjs part parts -> data/walls_{part}.json ; then "join"
import fs from'fs';import jpeg from'jpeg-js';
const C=JSON.parse(fs.readFileSync('data/chain.json')),S=new Map(JSON.parse(fs.readFileSync('data/sv_shots.json')).map(s=>[s.id,s])),D='data/in/photos-52196028702/survey/photos/img/',m=process.argv[2];
export const WS=[3.5,4.2,5,6,7,8.2,9.7,11.5,14,18,25,40];
if(m==='join'){const n=+process.argv[3],A=[];for(let p=0;p<n;p++)for(const[i,c]of JSON.parse(fs.readFileSync(`data/walls_${p}.json`)))A[i]=c;
 // smooth path along the road: the best cost with a price for changing the distance
 const out=C.map(()=>[8,8,10,10]);for(let q=0;q<4;q++){const N=WS.length;let prev=new Array(N).fill(0);const B=[];for(let i=0;i<C.length-1;i++){const c=A[i]?.[q],mn=c?Math.min(...c):0,cur=[],b=[];for(let a=0;a<N;a++){let best=1e9,k=0;for(let e=0;e<N;e++){const v=prev[e]+Math.min(3,Math.abs(a-e))*.012;if(v<best){best=v;k=e}}cur.push(best+(c?(c[a]-mn)/(mn+.02)*.12:0));b.push(k)}prev=cur;B.push(b)}let a=prev.indexOf(Math.min(...prev));for(let i=B.length-1;i>=0;i--){out[i][q]=WS[a];a=B[i][a]}}
 for(const o of out){o[2]=Math.max(o[2],o[0]);o[3]=Math.max(o[3],o[1])}
 fs.writeFileSync('data/walls.json',JSON.stringify(out));for(let q=0;q<4;q++){const h={};out.forEach(o=>h[o[q]]=(h[o[q]]||0)+1);console.log(['fence left','fence right','high left','high right'][q],JSON.stringify(h))}process.exit()}
const p=+m,n=+process.argv[3],lo=Math.floor(p*(C.length-1)/n),hi=Math.floor((p+1)*(C.length-1)/n),W=1024,H=512;
const load=i=>{const j=jpeg.decode(fs.readFileSync(D+C[i].id+'.jpg'),{useTArray:true}).data,o=new Float32Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<3;k++){const a=(y*2*2048+x*2)*4+k;o[(y*W+x)*3+k]=(j[a]+j[a+4]+j[a+8192]+j[a+8196])/1020}return o};
const at=(I,R,x,y,z,o)=>{const a=x,b=-z,c=y,vx=R[0]*a+R[1]*b+R[2]*c,vy=R[3]*a+R[4]*b+R[5]*c,vz=R[6]*a+R[7]*b+R[8]*c;let u=(Math.atan2(vx,vz)/6.2831853+.5)*W-.5,v=(.5+Math.atan2(vy,Math.hypot(vx,vz))/Math.PI)*H-.5;const x0=Math.floor(u),y0=Math.min(H-2,Math.max(0,Math.floor(v))),fx=u-x0,fy=v-y0,X=(x0+W)%W,Y=(X+1)%W;for(let k=0;k<3;k++)o[k]=(I[(y0*W+X)*3+k]*(1-fx)+I[(y0*W+Y)*3+k]*fx)*(1-fy)+(I[((y0+1)*W+X)*3+k]*(1-fx)+I[((y0+1)*W+Y)*3+k]*fx)*fy};
const out=[],oa=[0,0,0],ob=[0,0,0];let IA=null,IB=load(lo);for(let i=lo;i<hi;i++){IA=IB;IB=load(i+1);const A=C[i],B=C[i+1],dx=B.g[0]-A.g[0],dz=B.g[1]-A.g[1],L=Math.hypot(dx,dz);if(L>45)continue;const ux=dx/L,uz=dz/L,dy=(S.get(B.id).y-S.get(A.id).y)||0,sl=Math.max(-.1,Math.min(.1,dy/L)),r=[];
 for(let q=0;q<4;q++){const s=q&1?1:-1,high=q>1,cs=[];for(const w of WS){let e=0,c=0;for(let az=28;az<=152;az+=2){const a=az*Math.PI/180,fd=Math.cos(a),sd=Math.sin(a)*s;for(let el=high?5:-11;el<=(high?34:3);el+=high?1.6:.8){const t=w/Math.sin(a);let ty=Math.tan(el*Math.PI/180)*t;if(t>70)continue;if(ty<-2.1)continue;const X=(ux*fd-uz*sd)*t,Z=(uz*fd+ux*sd)*t,Y=ty+sl*fd*t;
   // eye in the middle between A and B
   at(IA,A.R,X+dx/2,Y+sl*L/2,Z+dz/2,oa);at(IB,B.R,X-dx/2,Y-sl*L/2,Z-dz/2,ob);const d=Math.abs(oa[0]-ob[0])+Math.abs(oa[1]-ob[1])+Math.abs(oa[2]-ob[2]);e+=Math.min(.6,d);c++}}cs.push(c>150?+(e/c).toFixed(4):.5)}r.push(cs)}out.push([i,r])}
fs.writeFileSync(`data/walls_${p}.json`,JSON.stringify(out));console.log('part',p,out.length,out.length?JSON.stringify(out[out.length>>1][1][0]):'');
