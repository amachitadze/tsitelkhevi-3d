// Terrarium tiles z14 covering bbox + margin -> data/dem/
import fs from 'fs';fs.mkdirSync('data/dem',{recursive:true});
const z=14,n=2**z,X=l=>Math.floor((l+180)/360*n),Y=l=>{const r=l*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)};
const jobs=[];for(let x=X(42.690);x<=X(42.810);x++)for(let y=Y(42.135);y<=Y(42.058);y++)jobs.push([x,y]);
await Promise.all(jobs.map(async([x,y])=>{const f=`data/dem/${z}_${x}_${y}.png`;if(fs.existsSync(f))return;
 const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,{signal:AbortSignal.timeout(40000)});if(!r.ok)throw Error(f+r.status);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}));
console.log('dem tiles',jobs.length);
