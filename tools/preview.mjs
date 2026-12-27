import fs from 'fs';import {PNG} from 'pngjs';import {ll} from './geo.mjs';
const J=t=>JSON.parse(fs.readFileSync(`data/${t}.json`));
const s=PNG.sync.read(fs.readFileSync('data/s2_sum.png')),K=2,w=s.width*K,h=s.height*K,p=new PNG({width:w,height:h});
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((j/K|0)*s.width+(i/K|0))*4,b=(j*w+i)*4;for(let k=0;k<3;k++)p.data[b+k]=Math.min(255,s.data[a+k]*1.5);p.data[b+3]=255}
const line=(c,col)=>{for(let q=1;q<c.length;q++){const A=ll(...c[q-1]),B=ll(...c[q]),n=Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/1.5)+1;for(let t=0;t<=n;t++){const x=(A[0]+(B[0]-A[0])*t/n+3000)/2.5|0,y=(A[1]+(B[1]-A[1])*t/n+2400)/2.5|0;if(x>=0&&y>=0&&x<w&&y<h)p.data.set(col,(y*w+x)*4)}}};
const geo=(g,c)=>{const v=a=>typeof a[0][0]==='number'?line(a,c):a.forEach(v);if(g.type!=='Point')v(g.coordinates)};
const RC={secondary:[255,60,60],tertiary:[255,120,0],unclassified:[255,170,0],residential:[255,235,90],track:[200,160,120],path:[255,255,255],footway:[255,255,255]};
for(const r of J('segment'))geo(r.geometry,RC[r.class]||[230,230,230]);for(const r of J('water'))geo(r.geometry,[60,160,255]);for(const r of J('building'))geo(r.geometry,[255,0,255]);
for(const r of J('land_use'))if(r.subtype==='residential')geo(r.geometry,[0,255,255]);
geo(JSON.parse(fs.readFileSync('data/outline.geojson')).geometry,[255,255,255]);
const sub=(x0,y0,x1,y1,f)=>{const q=new PNG({width:x1-x0,height:y1-y0});PNG.bitblt(p,q,x0,y0,x1-x0,y1-y0,0,0);fs.writeFileSync(f,PNG.sync.write(q))};
sub(0,300,1300,1500,'data/pv_w.png');sub(1200,500,2400,1700,'data/pv_e.png');
