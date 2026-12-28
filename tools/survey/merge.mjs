// aerial roofs + what the street photos say about them -> tools/survey/aerial.json, shift.json
import fs from'fs';const J=f=>JSON.parse(fs.readFileSync(f)),R=J('data/orto/roofs.json'),E=J('tools/survey/houses.json'),{M,shift}=J('data/orto/match.json'),by=new Map(E.map(h=>[h.id,h])),r1=v=>+v.toFixed(1),r2=v=>+v.toFixed(2);
// the picture is taken through haze: take the blue veil off
const fix=c=>{const q=[(c[0]-8)*1.13,(c[1]-22)*1.12,(c[2]-28)*1.13].map(v=>Math.max(28,Math.min(244,v))|0);if(q[0]>q[2]+20&&q[0]>q[1]+18){q[2]=q[2]*(1-.3*Math.min(1,(q[0]-q[1]-18)/45))|0}return q[0]<<16|q[1]<<8|q[2]};
const S=shift.map(s=>s);const med=a=>a.sort((p,q)=>p-q)[a.length>>1],sh=(x,z)=>{const n=S.map(s=>[Math.hypot(s[0]-x,s[1]-z),s]).sort((a,b)=>a[0]-b[0]).slice(0,9).map(v=>v[1]);return[med(n.map(s=>s[2])),med(n.map(s=>s[3]))]};
fs.writeFileSync('tools/survey/shift.json',JSON.stringify(S.map((s,i)=>i%2?null:[...s.slice(0,2),...sh(s[0],s[1])].map(r1)).filter(Boolean)));
const ori=(r,a)=>{let B=null;for(let k=0;k<4;k++){const t=r.a+k*Math.PI/2,df=Math.abs(Math.atan2(Math.sin(t-a),Math.cos(t-a)));if(!B||df<B.df)B={df,a:t,w:k%2?r.d:r.w,d:k%2?r.w:r.d}}return B};
const out=[],small=m=>{const h=by.get(m.id),r=R.find(r=>r.q===m.q);return m.id==='1.112'||(/^(sh|st|shop|shelter|super|gaz)$/.test(h.kd||'')&&h.w*h.d<60&&r.w*r.d>Math.max(40,h.w*h.d*2.4))},used=new Map(M.filter(m=>(m.mv<=24||m.c<2.5)&&!small(m)).map(m=>[m.q,m.id])),got=new Set(used.values());
for(const r of R){if(r.bad&&r.k==='s')continue;const id=used.get(r.q),ov=r.k==='s'?.2:.9;if(id){const h=by.get(id),o=ori(r,h.a),{x,z,a,w,d,...at}=h,b={x:r1(r.x),z:r1(r.z),a:r2(o.a),w:r1(Math.max(2.5,o.w-ov)),d:r1(Math.max(2.5,o.d-ov)),rc:fix(r.c),...at};
 // open air things and the church keep the size read from the street
 if(/mon|shelter|gaz/.test(h.kd||'')){b.w=w;b.d=d}if(h.kd==='barn'&&Math.abs(Math.log(b.w/w))>.35){b.w=w;b.d=Math.min(o.d,14);b.a=r2(h.a)}if(h.kd==='church'){b.w=13.5;b.d=17;b.a=r2(h.a)}if(r.w*r.d>45&&/^(sh|st)$/.test(h.kd||''))delete b.kd;out.push(b);continue}
 out.push({x:r1(r.x),z:r1(r.z),a:r2(r.a),w:r1(Math.max(2,r.w-ov)),d:r1(Math.max(2,r.d-ov)),rc:fix(r.c),k:r.k==='s'&&r.w*r.d>70?'':r.k})}
let kept=[],lost=[];for(const h of E){if(got.has(h.id))continue;const[dx,dz]=sh(h.x,h.z),x=h.x+dx,z=h.z+dz,m=Math.min(...R.map(r=>Math.hypot(r.x-x,r.z-z)-Math.hypot(r.w,r.d)/2*.8));if(m<(h.kd?1:8)&&h.kd!=='mon'&&h.id!=='1.112'){lost.push(h.id);continue}kept.push(h.id+(h.kd||''));out.push({...h,x:r1(x),z:r1(z)})}
// no two buildings in one place
const cut=(p,q)=>{let n=0;const c=Math.cos(p.a),s=Math.sin(p.a),e=Math.cos(q.a),f=Math.sin(q.a);for(let i=0;i<12;i++)for(let j=0;j<12;j++){const u=((i+.5)/12-.5)*p.w,v=((j+.5)/12-.5)*p.d,x=p.x+u*c-v*s-q.x,z=p.z+u*s+v*c-q.z;if(Math.abs(x*e+z*f)<q.w/2&&Math.abs(-x*f+z*e)<q.d/2)n++}return n/144},rank=h=>h.id==='1.112'?1e6:/hall|church|clinic|daily|shelter|mon/.test(h.kd||'')?1e5:h.w*h.d+(h.id?20:0);
out.sort((a,b)=>rank(b)-rank(a));const fin=[];let clash=0;for(const h of out){if(fin.some(g=>Math.abs(g.x-h.x)<30&&Math.abs(g.z-h.z)<30&&cut(h,g)>.22)){clash++;continue}fin.push(h)}out.length=0;out.push(...fin);console.log('overlapping removed',clash);
{const k=out.find(h=>h.id==='2.49');if(k){k.x=-294.4;k.z=34.8}}// the white kiosk is seen on the orthophoto
fs.writeFileSync('tools/survey/aerial.json',JSON.stringify(out).replace(/\},\{/g,'},\n{'));console.log('buildings',out.length,'with photo',out.filter(h=>h.id).length,'only in photo',kept.join(' '),'| dropped',lost.length);
