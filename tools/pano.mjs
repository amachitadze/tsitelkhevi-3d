// Street panoramas of the main road (Mapillary, CC BY-SA 4.0) in finer size, for the private photo edition.
//   node tools/pano.mjs   needs MAPILLARY_TOKEN; reads tools/survey/pano.json (picture ids), writes photos/*.webp
import fs from'fs';import{spawn}from'child_process';
const key=process.env.MAPILLARY_TOKEN;if(!key){console.log('MAPILLARY_TOKEN missing');process.exit(1)}
const Q=JSON.parse(fs.readFileSync('tools/survey/pano.json')),n=Q.length;let ok=0,bad=[];fs.mkdirSync('photos',{recursive:true});fs.mkdirSync('tmp',{recursive:true});
const ff=(a,b)=>new Promise((r,j)=>spawn('ffmpeg',['-loglevel','error','-y','-i',a,'-vf','scale=4096:2048:flags=lanczos','-c:v','libwebp','-quality','74','-compression_level','4',b],{stdio:'inherit'}).on('close',c=>c?j(Error('ffmpeg')):r()));
await Promise.all(Array.from({length:6},async()=>{for(let id;id=Q.shift();)for(let t=0;;t++)try{const r=await fetch(`https://graph.mapillary.com/${id}?fields=thumb_original_url`,{headers:{Authorization:'OAuth '+key}});if(!r.ok)throw Error('api '+r.status);const u=(await r.json()).thumb_original_url,p=await fetch(u);if(!p.ok)throw Error('picture '+p.status);const f=`tmp/${id}.jpg`;fs.writeFileSync(f,Buffer.from(await p.arrayBuffer()));await ff(f,`photos/${id}.webp`);fs.unlinkSync(f);if(++ok%100===0)console.log(ok,'of',n);break}catch(e){if(t>3){bad.push(id);console.log('gave up',id,String(e.message).slice(0,40));break}await new Promise(r=>setTimeout(r,1500*(t+1)))}}));
console.log('done',ok,'of',n,'missing',bad.length);
