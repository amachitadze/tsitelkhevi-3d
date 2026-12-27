// Overture Maps -> data/<type>.json, pure JS (hyparquet), only row groups touching the bbox
import {parquetReadObjects,parquetMetadataAsync,asyncBufferFromUrl,cachedAsyncBuffer} from 'hyparquet';import {compressors} from 'hyparquet-compressors';import fs from 'fs';
const REL='2026-12-16.0',B=[42.7110,42.0730,42.7892,42.1190];
const open=async u=>cachedAsyncBuffer(await asyncBufferFromUrl({url:u}));
const js=(k,v)=>typeof v==='bigint'?Number(v):v;
const hit=b=>b&&b.xmin<B[2]&&b.xmax>B[0]&&b.ymin<B[3]&&b.ymax>B[1];
const idx=await open(`https://stac.overturemaps.org/${REL}/collections.parquet`);
const items=await parquetReadObjects({file:idx,compressors});
console.log('items',items.length,JSON.stringify(items[0],js).slice(0,900));
const want=process.argv.slice(2).length?process.argv.slice(2):['building','building_part','segment','connector','land','land_use','land_cover','water','infrastructure','place'];
for(const t of want){const f=`data/${t}.json`;if(fs.existsSync(f))continue;const out=[];const s=Date.now();
 const files=items.filter(i=>i.collection===t&&hit(i.bbox));
 for(const it of files){const a=it.assets;const href=(a.aws??a['aws-s3']??a['aws-https']??Object.values(a).find(x=>x?.href?.includes('http')))?.href.replace(/^s3:\/\/([^/]+)\//,'https://$1.s3.us-west-2.amazonaws.com/');
  const file=await open(href);const md=await parquetMetadataAsync(file);let r0=0;
  for(const g of md.row_groups){const n=Number(g.num_rows),st=p=>g.columns.find(c=>c.meta_data.path_in_schema.join('.')==='bbox.'+p)?.meta_data.statistics;
   const ok=!st('xmin')||(st('xmin').min_value<B[2]&&st('xmax').max_value>B[0]&&st('ymin').min_value<B[3]&&st('ymax').max_value>B[1]);
   if(ok){const rows=await parquetReadObjects({file,metadata:md,compressors,rowStart:r0,rowEnd:r0+n});for(const r of rows)if(hit(r.bbox))out.push(r)}
   r0+=n}}
 fs.writeFileSync(f,JSON.stringify(out,js));console.log(t,'files',files.length,'rows',out.length,((Date.now()-s)/1e3).toFixed(0)+'s')}
