// The quarter around the Machitadze shop: shop with its garage, art school, workshop, school grounds, fences, gates and trees,
// each one read from the street pictures of 31 August 2025 (Mapillary) and placed on the registry aerial picture.
import{L,rgb,height,solid,signUV}from'./util.js';
const PI=Math.PI,WH=rgb(0xe6e7e4),ZN=rgb(0x9aa0a3),RU=rgb(0x7a4030),CO=rgb(0xb3aca0),DK=[.02,.02,.022];
// ---- fences: a line on the ground cut into equal bays; f draws one bay, x along it, k = slope
export{run,pn,slab,bar,post,blue,rail,slat,gate,ring,wins,pave,agave,sign,corr};
const run=(b,P,w,f)=>{for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],m=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(m/w)),A=Math.atan2(q[1]-p[1],q[0]-p[0]);for(let j=0;j<n;j++){const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],u=at(j/n),v=at((j+1)/n),y=height(u[0],u[1]);b.at(u[0],y,u[1],A);f(m/n,(height(v[0],v[1])-y)/(m/n))}}};
const pn=(b,x0,x1,y0,y1,z,k,co,l=L.plain,uv)=>b.quad([x0,y0+k*x0,z],[x1,y0+k*x1,z],[x1,y1+k*x1,z],[x0,y1+k*x0,z],co,l,uv);
const slab=(b,x0,x1,y0,y1,t,k,co,l=L.plain,s=.5)=>{pn(b,x0,x1,y0,y1,t,k,co,l,[s]);b.quad([x1,y0+k*x1,-t],[x0,y0+k*x0,-t],[x0,y1+k*x0,-t],[x1,y1+k*x1,-t],co,l,[s]);b.quad([x0,y1+k*x0,t],[x1,y1+k*x1,t],[x1,y1+k*x1,-t],[x0,y1+k*x0,-t],co,l,[s]);for(const x of[x0,x1])b.quad([x,y0+k*x,-t],[x,y0+k*x,t],[x,y1+k*x,t],[x,y1+k*x,-t],co,l,[s])};
const bar=(b,x0,x1,y,k,r,co)=>b.tube([x0,y+k*x0,0],[x1,y+k*x1,0],r,co,L.plain,4),post=(b,x,y0,y1,r,co)=>b.tube([x,y0,0],[x,y1,0],r,co,L.plain,5);
const blue=(b,P)=>run(b,P,2.35,(m,k)=>{slab(b,.1,m-.16,.16,1.4,.02,k,rgb(0x3f86cc,1.55));for(const y of[.13,1.38])slab(b,.06,m-.1,y,y+.05,.035,k,WH);for(const x of[.06,m-.16])slab(b,x,x+.05,.1,1.43,.035,k,WH);slab(b,m-.05,m+.01,-.3,1.46,.03,k,WH);slab(b,-.4*0,m,-.35,.1,.09,k,CO)});
const rail=(b,P)=>run(b,P,2.6,(m,k)=>{post(b,0,-.3,1.1,.035,ZN);for(const y of[.14,.98,1.08])bar(b,0,m,y,k,.018,ZN);const n=Math.round(m/.15);for(let i=1;i<n;i++){const x=i*m/n;pn(b,x-.011,x+.011,.14,.98,0,k,ZN)}slab(b,0,m,-.4,.05,.14,k,CO)});
const slat=(b,P)=>run(b,P,3,(m,k)=>{const c=rgb(0x77716a,1.35),n=Math.round(m/.16);for(let i=0;i<n;i++){const x=i*m/n;pn(b,x+.006,x+m/n-.006,.1,1.55,0,k,c)}for(const y of[1.66,1.82,1.98])bar(b,0,m,y,k,.02,ZN);post(b,0,-.3,2.02,.035,ZN);slab(b,0,m,-.4,.06,.12,k,CO)});
const ornate=(b,P)=>run(b,P,2.9,(m,k)=>{const a=rgb(0xbcae9f,1.5),c=rgb(0xd2cbc0,1.4);slab(b,0,m,-.5,.92,.07,k,a,L.plaster);slab(b,0,m,.92,1.08,.03,k,rgb(0x8a7f74,1.2));slab(b,0,m,1.08,1.4,.07,k,c,L.plaster);{const n=Math.round(m/.2);for(let i=0;i<n;i++)slab(b,i*m/n+.03,(i+1)*m/n-.03,1.4,1.5,.04,k,rgb(0xa39c92,1.3))};slab(b,-.07,.07,-.5,1.42,.1,k,c,L.plaster)});
const corr=(b,P,h=1.65)=>run(b,P,3,(m,k)=>{slab(b,0,m,-.5,.55,.14,k,rgb(0xa89c8e),L.stone);slab(b,0,m,.55,h,.02,k,rgb(0xe2e6e8),L.metal,.8)});
const brown=(b,P)=>run(b,P,1.9,(m,k)=>{slab(b,0,m,-.5,.75,.14,k,rgb(0xa99b8b),L.plaster);slab(b,.04,m-.12,.8,2.15,.02,k,rgb(0xa04a36,1.4));slab(b,m-.07,m-.02,.7,2.2,.03,k,RU)});
const rust=(b,P)=>run(b,P,2.2,(m,k)=>{slab(b,.03,m-.05,.1,1.1,.02,k,rgb(0xb98f78),L.gate);post(b,0,-.2,1.2,.03,RU)});
const rubble=(b,P)=>run(b,P,2.7,(m,k)=>{slab(b,0,m,-.6,1.45,.2,k,rgb(0xb3a593,1.45),L.stone,.42);slab(b,0,m,1.45,1.58,.24,k,CO);post(b,m/2,1.5,2.75,.025,RU);for(const y of[1.95,2.45])bar(b,0,m,y,k,.006,RU)});
const lowrail=(b,P)=>run(b,P,2.5,(m,k)=>{for(const y of[.55,1])bar(b,0,m,y,k,.02,RU);for(let i=0;i<4;i++)post(b,i*m/4,-.2,1,.018,RU);slab(b,.1,m-.1,0,.42,.15,k,rgb(0x6b2f24))});
// a two-leaf gate between two points: sheet below, bars above
const gate=(b,p,q,h,co,{sheet=.4,posts=co,back}={})=>{const m=Math.hypot(q[0]-p[0],q[1]-p[1]),y=Math.min(height(...p),height(...q));b.at(p[0],y,p[1],Math.atan2(q[1]-p[1],q[0]-p[0]));for(const x of[0,m])slab(b,x-.08,x+.08,-.4,h+.12,.08,0,posts);for(const e of[0,1]){const x0=.1+e*(m/2),x1=x0+m/2-.12,s=h*sheet;slab(b,x0,x1,.08,s,.02,0,back||co);for(const y of[.06,s,h-.05])slab(b,x0,x1,y,y+.05,.03,0,co);for(const x of[x0,x1-.05])slab(b,x,x+.05,.06,h,.03,0,co);if(sheet<.95){const n=Math.round((x1-x0)/.14);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n;pn(b,x-.012,x+.012,s,h,0,0,co)}}}};
const ring=(b,x0,x1,z0,z1,y0,y1,f,l,r,k,co,la=L.plaster)=>{b.wall(x0,z1,x1,z1,y0,y1,f,co,la);b.wall(x1,z1,x1,z0,y0,y1,r,co,la);b.wall(x1,z0,x0,z0,y0,y1,k,co,la);b.wall(x0,z0,x0,z1,y0,y1,l,co,la)};
const wins=(len,n,y,w,h)=>Array.from({length:n},(_,i)=>({x:len/n*(i+.5)-w/2,y,w,h}));
// paving that follows the ground, corners in order
const pave=(b,A,B,C,E,co,l=L.asphalt)=>{const n=Math.ceil(Math.max(Math.hypot(B[0]-A[0],B[1]-A[1]),Math.hypot(C[0]-E[0],C[1]-E[1]))/2.2),m=Math.ceil(Math.max(Math.hypot(E[0]-A[0],E[1]-A[1]),Math.hypot(C[0]-B[0],C[1]-B[1]))/2.2),P=(i,j)=>{const u=i/n,v=j/m,x=(A[0]*(1-u)+B[0]*u)*(1-v)+(E[0]*(1-u)+C[0]*u)*v,z=(A[1]*(1-u)+B[1]*u)*(1-v)+(E[1]*(1-u)+C[1]*u)*v;return[x,height(x,z)+.06,z]};b.at(0,0,0,0);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)];b.quad(...p,co,l,p.flatMap(q=>[q[0]*.25,q[2]*.25]))}};
const agave=(b,x,z,s=1)=>{b.at(x,height(x,z),z,0);const c=rgb(0x8fa69a);for(let i=0;i<22;i++){const A=i*2.4,e=.35+(i%7)*.16,r=1.25*s,o=[Math.cos(A)*Math.cos(e)*r,Math.sin(e)*r+.1,Math.sin(A)*Math.cos(e)*r],w=.075*s,n=[-Math.sin(A)*w,Math.cos(A)*w],h=[o[0]*.5,o[1]*.45,o[2]*.5];b.quad([-n[0],.05,-n[1]],[n[0],.05,n[1]],[h[0]+n[0],h[1],h[2]+n[1]],[h[0]-n[0],h[1],h[2]-n[1]],c,L.plain).tri([h[0]-n[0],h[1],h[2]-n[1]],[h[0]+n[0],h[1],h[2]+n[1]],o,c,L.plain)}};
const sign=(b,x,z,y,w,h,i)=>b.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[1,1,1],L.sign,signUV(i));

const S=[[1369.1,828],[1382.2,830.2],[1394.9,832.3],[1407.6,835.1],[1415.1,836.4],[1425,837.4],[1429.6,838],[1437.7,840.2],[1444.9,842.7],[1452.1,844.2],[1475,849.2],[1478,850],[1487.6,852],[1503.6,855.9],[1508.2,856.9],[1521.4,859.8],[1525.6,860.8],[1532.6,862.3]];
const N=[[1507.6,841.2],[1512,841.7],[1519.2,843.8],[1526.1,847.2],[1533.2,850],[1540,851.9],[1551,854.2],[1562,857]];
const M=[1550.2,883,3.34],W=[1504.8,834,.25],A=[1539.8,818.2,6.02];
function market(b,y){b.at(M[0],y(1548,874.5),M[1],M[2]);b.sd=0;b.shut=null;b.trim=rgb(0xe9e6df);b.dc=rgb(0xd9dcda);
 const or=rgb(0xe27a48,1.5),d=b.dc;
 // the shop: east side of its front first
 ring(b,.3,7.3,-7.3,6.6,-.6,2.95,[{x:.45,y:.85,w:.65,h:1.3},{x:1.5,y:.05,w:.8,h:2.1,k:'door',c:d},{x:2.6,y:.8,w:.7,h:1.35},{x:4.35,y:.05,w:.95,h:2.15,k:'door',c:d},{x:5.42,y:.6,w:1.2,h:1.6}],[],wins(13.9,3,.9,1,1.2),wins(7,2,.9,1,1.2),or);
 const g=rgb(0xa39a90);b.hip(3.8,-.35,7,13.9,2.95,2.5,g,L.metal,.35);const rx=3.8,ze=6.95,r=3.85;for(const s of[-1,1])b.tube([rx+s*3.85,2.97,ze],[rx,5.47,ze-r],.07,rgb(0xb5705c),L.plain,5);b.tube([rx,5.47,ze-r],[rx,5.47,-7.65+r],.07,rgb(0xb5705c),L.plain,5);
 b.quad([.1,2.62,8.2],[7.4,2.62,8.2],[7.4,3,6.75],[.1,3,6.75],rgb(0xb98a7c),L.metal,[.5]);b.box(3.75,2.5,8.18,7.3,.12,.05,rgb(0x8c8780));
 b.tube([rx,5.4,2.6],[rx,6.9,2.6],.02,ZN,L.plain,4);for(const h of[6.4,6.8])b.tube([rx-.6,h,2.6],[rx+.6,h,2.6],.013,ZN,L.plain,4);
 sign(b,5,8.24,2.55,2.7,.5,4);b.box(3.75,-.45,7.4,7.6,.5,1.8,CO,L.plain);
 // the garage beside it: a concrete front with a wide open bay
 const c=rgb(0xcfc8ba,1.5),f=6.9;b.box(-7.05,-.6,f-.15,1.1,3.6,.3,c,L.plaster);b.box(-.27,-.6,f-.15,.95,3.6,.3,c,L.plaster);b.box(-3.7,2.9,f-.05,8.1,1.25,.55,c,L.plaster,.4,'b');
 b.wall(.2,f-.3,.2,-7.5,-.6,3.9,[],c,L.plaster);b.wall(.2,-7.5,-7.6,-7.5,-.6,3.6,[],c,L.block);b.wall(-7.6,-7.5,-7.6,f-.3,-.6,3.9,[],c,L.block);
 b.quad([-7.6,4,f-.3],[.2,4,f-.3],[.2,3.65,-7.6],[-7.6,3.65,-7.6],rgb(0xb0525c),L.metal,[.4]);b.quad([-7.6,0,1],[.2,0,1],[.2,3.2,1],[-7.6,3.2,1],[.10,.095,.09],L.plaster);b.quad([-7.5,.06,f],[.1,.06,f],[.1,.06,1],[-7.5,.06,1],rgb(0x6d675f),L.plain);b.box(-5.4,.06,1.9,1.6,.9,.8,rgb(0x5a4a3a),L.wood);b.box(-2.2,.06,1.6,1.1,1.5,.6,rgb(0x4a5055),L.plain);
 const ca=Math.cos(M[2]),sa=Math.sin(M[2]),at=(x,z)=>[M[0]+x*ca-z*sa,M[1]+x*sa+z*ca];solid(...at(3.8,-.3),M[2],7.2,14);solid(...at(-3.7,-.3),M[2],7.8,14.4)}
function workshop(b,y){b.at(W[0],y(1503.5,838.5),W[1],W[2]);b.trim=rgb(0xcfc6b4);const c=rgb(0xf0e6d0,1.4),t=rgb(0x74c4ae);ring(b,-3.9,4.1,-4,4,-.8,3.15,[],[],[],[],c);b.box(.1,3.15,0,8.5,.2,8.5,rgb(0x8c857b),L.plain,.4,'b');
 for(const x of[-1.95,-.1])b.quad([x+.05,.05,4.03],[x+1.8,.05,4.03],[x+1.8,2.4,4.03],[x+.05,2.4,4.03],rgb(0xc4c8cb,1.5),L.plain);for(const x of[-2,-.12,1.72])b.box(x,.02,4.04,.08,2.45,.07,t);for(const h of[.02,1.2,2.42])b.box(-.14,h,4.04,3.8,.07,.07,t);sign(b,0,4.06,2.58,1.7,.42,7);
 b.quad([-6.6,2.9,4],[-3.9,3.1,4],[-3.9,3.1,-3],[-6.6,2.9,-3],rgb(0x8a5a4a),L.metal,[.4]);for(const z of[-2.8,3.8])b.tube([-6.4,-.4,z],[-6.4,2.9,z],.045,RU,L.plain,5);solid(W[0],W[1],W[2],8.2,8.2)}
function arts(b,y){b.at(A[0],y(1543,827),A[1],A[2]);b.trim=rgb(0xefe6cf);b.shut=null;b.dc=rgb(0x5b3526);const c=rgb(0xf3e6c6,1.35),w=6.2,d=9.1,f=1.15,H=4.95;
 ring(b,-w,w,-d,d,-1.8,f,[],[],[],[],rgb(0xd9cdb4));ring(b,-w,w,-d,d,f,H,[{x:.8,y:f+.8,w:1.05,h:1.8},{x:2.35,y:f+.8,w:1.05,h:1.8},{x:5.1,y:f+.02,w:2.2,h:2.7,k:'door'},{x:9,y:f+.8,w:1.05,h:1.8},{x:10.55,y:f+.8,w:1.05,h:1.8}],wins(2*d,5,f+.8,1.05,1.8),wins(2*d,5,f+.8,1.05,1.8),wins(2*w,4,f+.8,1.05,1.8),c);
 b.box(0,H-.2,0,2*w+.2,.2,2*d+.2,b.trim,L.plain,.4,'b');b.hip(0,0,2*w,2*d,H,2.3,rgb(0x9e4638),L.metal,.55);
 const s=rgb(0xb8aa96);b.box(0,-1.2,d+.8,3,f+1.15,1.6,s,L.stone);for(let i=0;i<6;i++)b.box(1.7+i*.32,-1.2,d+.8,.33,1.15+f*(1-(i+1)/7),1.6,s,L.stone);for(let i=0;i<9;i++)b.box(-1.4+i*.35,f-.05,d+1.5,.09,.75,.09,c);b.box(0,f+.7,d+1.5,3,.1,.16,c);solid(A[0],A[1],A[2],2*w+.2,2*d+.2)}
function streetSide(b){const cut=(i,j)=>S.slice(i,j+1);
 rail(b,cut(0,5));rail(b,cut(6,9));gate(b,[1425,837.4],[1429.6,838],1.25,ZN,{sheet:.12});slat(b,cut(9,10));gate(b,S[10],S[11],1.6,rgb(0x77716a,1.35),{sheet:.96});slat(b,cut(11,12));ornate(b,cut(12,13));gate(b,S[13],S[14],1.9,rgb(0x4f7a62,1.3),{sheet:.96});ornate(b,cut(14,15));gate(b,S[15],S[16],1.7,rgb(0x77785f,1.3),{sheet:.38,back:rgb(0x5f7360,1.2)});ornate(b,cut(16,17));
 lowrail(b,[[1538.6,870],[1543.6,872]]);blue(b,[[1551.2,874.6],[1553.9,868.6]]);blue(b,[[1553.9,868.6],[1564,871.2],[1574.6,874.2]]);
 for(const[p,q]of[[[1574.6,874.2],[1575.6,876.6]],[[1582.9,876.3],[1581.6,878.2]]])run(b,[p,q],3,(m,k)=>slab(b,0,m,-.3,1.55,.04,k,WH));gate(b,[1575.8,876.7],[1581.4,878.2],1.75,rgb(0xb4b8ba),{sheet:.36});
 blue(b,[[1582.9,876.3],[1592.6,879]]);gate(b,[1593.2,880.6],[1598,882.2],1.55,rgb(0x3a7cb8),{sheet:.96,posts:WH});blue(b,[[1598.8,881.2],[1606,884]]);
 // the other side of the road
 rust(b,[[1397.7,818.6],[1407.6,821.5],[1419,824]]);gate(b,[1420.6,821.6],[1425,822.6],1.75,rgb(0xdfe2e2),{sheet:.55});corr(b,[[1430.6,825.4],[1439.4,827.6]],1.75);gate(b,[1441,824.6],[1445.4,825.8],1.8,rgb(0xa0523a),{sheet:.96,posts:RU});
 brown(b,[[1472.9,833.2],[1484.9,836.1]]);gate(b,[1486.4,828.6],[1492,830],1.7,rgb(0xa65a42),{sheet:.96,posts:RU});gate(b,[1493.2,829.6],[1498,830.8],2,rgb(0xa9cfc4),{sheet:.5});corr(b,N.slice(0,3));rubble(b,N.slice(2));rubble(b,[[1562,857],[1562.6,849.6]]);gate(b,[1562.6,843.4],[1567.4,843.8],1.75,rgb(0xb9b3a8),{sheet:.7,posts:RU});
 for(const q of[S.slice(0,6),S.slice(6,10),S.slice(9,13),S.slice(12,14),S.slice(14,16),S.slice(16),N,[[1553.9,868.6],[1574.6,874.2]],[[1582.9,876.3],[1592.6,879]],[[1551.2,874.6],[1553.9,868.6]]])for(let i=1;i<q.length;i++){const p=q[i-1],e=q[i],n=Math.ceil(Math.hypot(e[0]-p[0],e[1]-p[1])/6);for(let j=0;j<n;j++){const t=(j+.5)/n;solid(p[0]+(e[0]-p[0])*t,p[1]+(e[1]-p[1])*t,Math.atan2(e[1]-p[1],e[0]-p[0]),Math.hypot(e[0]-p[0],e[1]-p[1])/n,.16)}}
 // round shop sign on the pole at the corner, the blue gas box by the school
 b.at(1556.1,height(1556,868),867.75,.2);b.tube([0,4.6,.1],[0,4.6,-.5],.02,DK,L.plain,4);b.tube([-.1,4.6,-.6],[.1,4.6,-.6],.36,rgb(0x23262b),L.plain,18);for(const s of[-1,1])for(let i=0;i<14;i++){const p=i/14*2*PI,q=(i+1)/14*2*PI;b.tri([s*.105,4.6,-.6],[s*.105,4.6+Math.cos(p)*.3,-.6+Math.sin(p)*.3],[s*.105,4.6+Math.cos(q)*.3,-.6+Math.sin(q)*.3],WH,L.plain)}
 b.at(1440.6,height(1440.6,840.6),840.4,.27);b.box(0,1,0,1,.85,.6,rgb(0x8db3c4));for(const x of[-.4,.4])b.tube([x,-.2,0],[x,1,0],.03,RU,L.plain,5);
 agave(b,1544.9,872.6,1.25);agave(b,1561.2,852.2,1.1);for(const p of[[1549.5,829],[1553,828]])agave(b,...p,.9)}
function paving(b){const as=[.62,.60,.57],li=[1,.96,.89];pave(b,[1536.5,862.6],[1553.6,867],[1551,875.6],[1541.5,873.2],as);pave(b,[1485.5,838],[1508.6,843.6],[1509,838.4],[1498.6,835.6],as);pave(b,[1485.5,838],[1498.6,835.6],[1498.6,830],[1486,828],as);pave(b,[1563.4,862.8],[1569.5,864],[1567.4,843.6],[1562.8,843.4],as);
 const p=[[1427.2,838],[1426,850],[1423.2,862],[1421.4,875],[1422.6,892],[1425.4,908],[1428.2,922]];for(let i=1;i<p.length;i++)pave(b,[p[i-1][0]-1.5,p[i-1][1]],[p[i-1][0]+1.5,p[i-1][1]],[p[i][0]+1.5,p[i][1]],[p[i][0]-1.5,p[i][1]],as);
 pave(b,[1538.4,709.8],[1558.4,700.4],[1560.6,704.4],[1540.4,714.2],as);pave(b,[1545,724],[1565,713],[1566.8,716.4],[1546.8,728],li,L.plain);
 pave(b,[1575.4,876.5],[1581,878],[1577.6,900],[1565.6,895.6],li,L.plain)}
const pines=[];for(let j=0;j<6;j++)for(let i=0;i<16;i++){const u=i*5+((j*37+i*17)%10)*.3,v=j*6.2+((i*29+j*11)%10)*.35,x=1371+u,z=832.6+u*.115+v;if(x>1420.5&&v>5||j>3&&x>1405||j>2&&x<1378)continue;if(Math.abs(x-1427)<3.4)continue;if(x>1452)continue;pines.push([x,z,(i*7+j*3)%5===4?1:6,.8+((i*13+j*7)%10)*.045])}
const T=[...pines,[1409,909,1,.9],[1403.5,905,1,.85],[1414,904,1,.8],[1378,901,1,.7],[1434,862,1,.6],[1440,872,3,1.1],[1446,860,3,1.2],[1449,850,3,1.1],[1457,850,3,1.2],[1464,853,5,1.3],[1470,857,3,.7],[1461,858,5,1.2],
 // yards south of the road
 [1483,858,3,1.3],[1492,860,3,1.35],[1498.5,861.5,3,1.1],[1499.5,865,7,.8],[1514.6,864.6,7,1.05],[1520,866.5,3,1.05],[1528,868,3,1.1],[1530.5,866,5,.9],[1534.6,868.4,3,1.1],[1536.4,870.4,5,1.1],[1537,873,5,1.2],[1532,874,3,.8],[1543.2,870.8,7,1],[1538.5,889,1,.72],
 [1559.5,876.5,3,.6],[1566,878,3,.65],[1572.6,878.6,3,1.35],[1584.6,880.8,3,1.5],[1588.5,882,5,1.1],[1591.5,884,5,1.1],[1600.5,884,3,.95],[1603,885.8,5,1.1],[1605.5,886.8,5,1.1],[1598.5,886,5,1],
 // the art school's lawn
 [1520,803,3,1.3],[1525,815,3,1.25],[1521.5,822,3,1.2],[1534,838,3,1.15],[1530,846,1,.8],[1523,849,3,1.2],[1526,833,3,1.1],[1516.5,834,3,1.1],[1541.5,843,3,.8],[1548.5,834,3,1.05],[1556,846,3,.85],[1551,826.5,7,1.35],[1553.4,825.2,7,1.2],[1557,822,3,1.1],[1567.5,850.5,3,1.35],[1571,853,3,1.4],[1575,855.5,3,1.35],[1579.5,857.5,5,1.3],[1584,859.5,5,1.3],[1573,848,3,1.2],
 // north side, west part
 [1400,814,3,1],[1406,815.5,3,1.1],[1412,816,3,1],[1417,818.5,5,1.2],[1448,828,1,.8],[1453,829.5,1,.85],[1458,830.5,1,.75],[1463,831.6,5,1.4],[1450,825,3,1.4],[1468.5,831,3,1],[1476,830,3,1],[1481,831.5,3,1.05]];
const at=(id,name,lon,lat,real,build,o={})=>({id,name,lon,lat,r:0,real,build,...o});
export default[
 at('shop-m','მაჩიტაძეების მარკეტი',42.7688360,42.0880587,'აშენებულია 2025 წლის ქუჩის ფოტოებით და აეროფოტოთი',market,{
  // inside this line nothing is scattered by chance: every tree, fence and gate is set by hand
  zone:[[1367,816],[1393,810],[1450,815],[1483,825],[1508,825],[1518,795],[1560,790],[1580,815],[1590,858],[1612,866],[1612,890],[1600,892],[1572,888],[1558,892],[1540,893],[1526,868],[1480,858],[1458,852],[1456,905],[1435,945],[1376,925],[1372,860]],
  skip:[[1550,882],[1539.8,818.2],[1504.8,834]],
  set:[[1563.6,907,{fl:2,wl:'Y',ve:'1',H:6.4}],[1493.2,881,{wl:'O'}],[1513.4,895.6,{fl:2,H:6.2,wl:'O'}],[1510,872.8,{sh:'s',wl:'D',H:2.7,rc:0x9b9d98}],[1553,728.8,{x:1553.6,z:729.4,a:-.5,w:5.2,d:4.4,rc:0xc06a4e}],[1565.2,726,{x:1564,z:724.7,a:-.53,w:10.5,d:6,sh:'g',rc:0xa8524a}],[1589.4,731,{x:1590.4,z:732.4,a:-.63,w:14.8,d:6.5,sh:'s',H:2.7,rc:0x6a5660}],
   // sheds opposite the former workshop, straightened to the aerial picture
   [1597.4,700.8,{x:1594.3,z:705.4,a:-.75,w:21.6,d:5,sh:'s',H:2.6,rc:0x9a5a4c}]],
  add:[[1597.4,700.8,{x:1608.8,z:692.7,a:-.656,w:17,d:5.2,sh:'s',H:2.6,rc:0xb5b0a6}],[1566.8,690.8,{x:1581.4,z:680,a:.96,w:6,d:7,rc:0x9a7468}]],
  open:[[1531.7,700],[1547.3,746]],entry:[[1541.7,709],[1548.6,727]],
  gone:[284817284],// the furniture workshop no longer stands
  real_:{209543640:{l:3,co:0xd8d3c6,rc:0xd2d6d7},209543643:{l:3,co:0xd8d3c6,rc:0xd2d6d7},209543637:{l:2,co:0xd8d3c6,rc:0xd2d6d7}},trees:T,pave:paving,hardAt:[[[1536.5,861.5],[1554,866.5],[1551.4,876],[1541,873.6]],[[1485,836.5],[1509,843],[1509,838],[1498.6,835],[1498.6,829.5],[1485.6,828]],[[1562.8,861],[1570,863],[1567.6,843],[1562.4,843]],[[1575,873.5],[1582.6,875.5],[1577.8,900.5],[1565,896]],[[1425.6,837],[1428.8,837],[1427.7,850],[1424.8,862],[1423,875],[1424,892],[1427,908],[1429.9,923],[1426.5,923],[1423.8,908],[1421,892],[1419.8,875],[1421.6,862],[1424.4,850]]]}),
 at('arts','ხელოვნების სკოლა',42.7687127,42.0886334,'აშენებულია 2025 წლის ქუჩის ფოტოებით და აეროფოტოთი',(b,y)=>{arts(b,y);workshop(b,y);streetSide(b)})];
