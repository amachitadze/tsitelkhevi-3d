import fs from 'fs';
const O=JSON.parse(fs.readFileSync('data/outline.geojson')).geometry.coordinates[0][0];
const pip=(x,y)=>{let c=false;for(let i=0,j=O.length-1;i<O.length;j=i++){const[a,b]=O[i],[d,e]=O[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const flat=g=>{const o=[];const w=a=>typeof a[0]==='number'?o.push(a):a.forEach(w);w(g.coordinates);return o};
let A=0;const kx=111320*Math.cos(42.096*Math.PI/180);for(let i=0,j=O.length-1;i<O.length;j=i++)A+=(O[j][0]*O[i][1]-O[i][0]*O[j][1])*kx*110574;console.log('area km2',Math.abs(A/2e6).toFixed(3));
for(const t of ['building','segment','land','land_use','land_cover','water','infrastructure','place']){const d=JSON.parse(fs.readFileSync(`data/${t}.json`));const inn=d.filter(r=>flat(r.geometry).some(p=>pip(...p)));const c={};for(const r of inn){const k=[r.subtype,r.class,r.subclass].filter(Boolean).join('/');c[k]=(c[k]||0)+1}console.log(t,'all',d.length,'inside',inn.length,JSON.stringify(c));
 if(t==='building')for(const r of inn)console.log('  ',r.sources?.[0]?.dataset,r.height,r.num_floors,r.names?.primary,flat(r.geometry)[0].map(v=>v.toFixed(5)).join());
 if(t==='place')for(const r of d)console.log('  ',r.names?.primary,r.categories?.primary,flat(r.geometry)[0].map(v=>v.toFixed(5)).join(),pip(...flat(r.geometry)[0]));
 if(t==='land_cover')console.log('  zoom',[...new Set(d.map(r=>r.cartography?.min_zoom+'-'+r.cartography?.max_zoom))].join(' '))}
