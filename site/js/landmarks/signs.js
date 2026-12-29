// Name boards: rivers at their bridges, village limits on the main road, spring, forest edge, shops, art school.
import{L,rgb,D,face,board,solid,block,bench,height,inPoly,road,ll}from'./util.js';
const at=(id,name,lon,lat,r,real,build,o={})=>({id,name,lon,lat,r,real,build,...o});
const river=i=>function(b,y){const f=face(this.p[0],this.p[1],2.2);b.at(f.x,Math.max(y(f.x,f.z),(road(f.x,f.z)?.y??-99)-.3),f.z,f.a);board(b,0,1.7,0,2.2,.5,i)};
export default[
 at('bridge-w','ქორისწყლის ხიდი (დასავლეთი)',42.73685,42.0955,0,'ხიდი ნამდვილ ადგილზე, ფორმა ტიპური',river(14)),
 at('bridge-c','ქორისწყლის ხიდი (სამხრეთი)',42.7605,42.0866,0,'ხიდი ნამდვილ ადგილზე, ფორმა ტიპური',river(14)),
 at('banuri','მდინარე ბანურის ხიდი',42.77745,42.08795,0,'ხიდი ნამდვილ ადგილზე, ფორმა ტიპური',river(15)),
 at('spring','წყარო',42.775183,42.0854821,5,'წერტილი რუკიდან, ნაგებობა მიახლოებული',function(b,y){const f=face(...this.p,3.4);b.at(f.x,y(f.x,f.z),f.z,f.a);const s=rgb(0xb0a690);b.box(0,-.3,-.5,2.6,2.2,.5,s,L.stone,.45);b.box(0,-.3,.35,1.8,.75,1.1,s,L.stone,.45);b.box(0,.38,.35,1.4,.08,.75,[.12,.17,.17],L.plain);b.tube([0,1.05,-.25],[0,1,.2],.03,[.6,.6,.6],L.plain,6);b.quad([-1.6,1.95,.5],[1.6,1.95,.5],[1.6,2.45,-.5],[-1.6,2.45,-.5],rgb(0x8f4a38),L.metal,[.5]);b.quad([-.8,1.4,-.24],[.8,1.4,-.24],[.8,1.72,-.24],[-.8,1.72,-.24],[1,1,1],L.sign,[0,1-12/16,1,1-12/16,1,1-11/16,0,1-11/16]);bench(b,2.6,0);solid(f.x,f.z,f.a,2.8,1.6)},{hard:1}),
 at('ajameti','აჯამეთის აღკვეთილის ტყის პირი',42.76384,42.09766,7,'საზღვარი და ტყე ნამდვილი, დაფა და ფანჩატური გამოგონილი',function(b,y){const f=face(...this.p,5);b.at(f.x,y(f.x,f.z),f.z,f.a);board(b,0,1.3,2,3.4,.6,6);const w=rgb(0x6f5032);for(const x of[-1.8,1.8])for(const z of[-1.5,1.5])b.tube([-6+x,-.4,-1+z],[-6+x,2.4,-1+z],.08,w,L.wood,6);b.hip(-6,-1,3.8,3.2,2.4,1.1,w,L.wood,.4);b.box(-6,.7,-1,1.8,.07,.8,w,L.wood);for(const s of[-1,1])b.box(-6,.4,-1+s*.8,1.8,.06,.32,w,L.wood)},{grass:1}),
 // the art school and the Machitadze shop are ordinary measured houses; only their names are added
 at('arts','ხელოვნების სკოლა',42.7687127,42.0886334,0,'შენობა გაზომილია აეროფოტოზე',()=>{}),
 // the green corner shop, on its real footprint: aerial picture and street photos of 2025
 at('shop-g','მწვანე მარკეტი',42.7607484,42.0897114,4.5,'ადგილი აეროფოტოდან, ფორმა ქუჩის ფოტოებიდან',function(b,y){const[x,z]=this.p,a=.32,g=rgb(0x1f9d4c),w=rgb(0xe9ece8),r=rgb(0x7a4a34);b.at(x,y(x,z),z,a);
  b.box(0,-.5,-.8,7.2,3.7,6.4,g,L.plaster,.5);b.box(0,3.15,-.8,7.4,.14,6.6,rgb(0x9aa09f),L.metal,.5);
  b.quad([-3.7,2.75,4],[3,2.75,4],[3,3.05,2.42],[-3.7,3.05,2.42],rgb(0x9aa09f),L.metal,[2]);for(const u of[-3.5,-.4,2.8])b.tube([u,-.3,3.85],[u,2.75,3.85],.04,r,L.plain,6);b.box(-.3,-.35,3.3,7.4,.45,1.8,rgb(0xa9a69c),L.plain);
  for(const u of[-2.3,.1])b.quad([u-1,.35,2.42],[u+1,.35,2.42],[u+1,2.45,2.42],[u-1,2.45,2.42],rgb(0x6b5a50),L.gate,[1]);b.quad([1.75,.1,2.42],[2.75,.1,2.42],[2.75,2.2,2.42],[1.75,2.2,2.42],r,L.door,[1]);
  b.quad([1.5,2.3,2.44],[3.6,2.3,2.44],[3.6,3.15,2.44],[1.5,3.15,2.44],w,L.plain,[1]);b.quad([3.62,2.3,2.4],[3.62,2.3,-.2],[3.62,3.15,-.2],[3.62,3.15,2.4],w,L.plain,[1]);b.quad([3.62,.7,.9],[3.62,.7,-.3],[3.62,2.1,-.3],[3.62,2.1,.9],[1,1,1],L.window,[1]);
  const c=Math.cos(a),s=Math.sin(a);solid(x+.8*s,z-.8*c,a,7.3,6.5)},{hard:1,osm:4571969289}),
 at('shop-m','მაჩიტაძეების მარკეტი',42.7688360,42.0880587,0,'შენობა გაზომილია აეროფოტოზე',()=>{}),
 at('limits','სოფლის საზღვარი (შ 13)',42.7281,42.1031,0,'გზა და საზღვარი ნამდვილი, დაფა ტიპური',function(b,y){const R=D.roads.filter(r=>r.rank===0).sort((p,q)=>q.len-p.len)[0],P=R.P;for(let i=1;i<P.length;i++)if(inPoly(D.outline,P[i][0],P[i][1])!==inPoly(D.outline,P[i-1][0],P[i-1][1])){const s=inPoly(D.outline,P[i][0],P[i][1])?1:-1,a=P[i-1],c=P[i],m=Math.hypot(c[0]-a[0],c[1]-a[1]),tx=(c[0]-a[0])/m*s,tz=(c[1]-a[1])/m*s,x=a[0]-tz*(R.w/2+1.8),z=a[1]+tx*(R.w/2+1.8);b.at(x,y(x,z),z,Math.atan2(tx,-tz));board(b,0,1.8,0,2.4,.55,8)}})];
