// all point clouds -> game metres, each point labelled by what the outlines say in the pictures around it
import fs from'fs';import{PNG}from'pngjs';import{DIR,outline,cloud}from'./sv.mjs';
const LA0=42.0960,LO0=42.7501,KY=111132.954-559.822*Math.cos(2*LA0*Math.PI/180)+1.175*Math.cos(4*LA0*Math.PI/180),KX=Math.PI/180*6378137*Math.cos(LA0*Math.PI/180)/Math.sqrt(1-.00669438*Math.sin(LA0*Math.PI/180)**2);
const I=JSON.parse(fs.readFileSync(DIR+'index.json')),D=JSON.parse(fs.readFileSync(DIR+'outlines.json'));
export const rot=r=>{const a=Math.hypot(...r)||1e-9,[x,y,z]=r.map(v=>v/a),c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]};
const T0=Date.now();const shots=[],pts=[];let ref=[];
for(const f of fs.readdirSync(DIR+'sfm'))for(const r of cloud(DIR+'sfm/'+f)){const L=r.reference_lla||{};ref.push([L.latitude,L.longitude,L.altitude]);const ox=(L.longitude-LO0)*KX,oz=-(L.latitude-LA0)*KY,oy=L.altitude||0;
 for(const k in r.shots){const s=r.shots[k],R=rot(s.rotation),t=s.translation,C=[0,1,2].map(i=>-(R[i]*t[0]+R[3+i]*t[1]+R[6+i]*t[2]));shots.push({k,t:s.capture_time*1e3,R,x:ox+C[0],y:oy+C[2],z:oz-C[1],E:C})}
 for(const k in r.points){const p=r.points[k],c=p.coordinates;pts.push([ox+c[0],oy+c[2],oz-c[1],...p.color])}}
console.log('ref',ref.slice(0,3),'shots',shots.length,'points',pts.length);
// match shots to pictures by time
const byT=new Map(I.map(m=>[Math.round(m.captured_at/10),m]));let ok=0,dd=0,use=new Map();for(const s of shots){let m;for(let d=-3;d<=3&&!m;d++)m=byT.get(Math.round(s.t/10)+d);if(!m)continue;ok++;s.m=m;const c=m.computed_geometry.coordinates;dd+=Math.hypot((c[0]-LO0)*KX-s.x,-(c[1]-LA0)*KY-s.z);use.set(m.id,s)}console.log('matched',ok,'mean gap to own geometry',(dd/ok).toFixed(2),'different pictures',use.size);
fs.writeFileSync('data/sv_shots.json',JSON.stringify([...use.values()].map(s=>({id:s.m.id,t:s.t,x:s.x,y:s.y,z:s.z,R:s.R}))));
const P=new Float32Array(pts.length*6);pts.forEach((p,i)=>P.set(p,i*6));fs.writeFileSync('data/sv_pts.f32',Buffer.from(P.buffer));
// shot pose agrees with a level camera? print up vector + heading for some
for(const s of [...use.values()].slice(100,103))console.log(s.m.compass_angle,s.m.computed_compass_angle,'fwd',Math.atan2(s.R[6],s.R[7])*180/Math.PI,'down.z',s.R[5].toFixed(3));
console.log('ms',Date.now()-T0);
