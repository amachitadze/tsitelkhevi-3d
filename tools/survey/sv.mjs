// survey reader: outlines (vector tile in base64), point clouds
import fs from'fs';import zlib from'zlib';export const DIR='data/in/photos-52196028702/survey/photos/';
export function outline(b64){const b=Buffer.from(b64,'base64');let p=0;const R=[],vi=()=>{let r=0,s=1,x;do{x=b[p++];r+=(x&127)*s;s*=128}while(x&128);return r};let ext=4096;
 const msg=(end,f)=>{while(p<end){const t=vi(),n=t>>3,w=t&7;if(w===2){const l=vi(),e=p+l;f(n,e);p=e}else if(w===0)f(n,null,vi());else if(w===5)p+=4;else if(w===1)p+=8}};
 msg(b.length,(n,e)=>{if(n===3&&e)msg(e,(n,e,v)=>{if(n===5&&e==null)ext=v;if(n===2&&e)msg(e,(n,e)=>{if(n===4&&e){let x=0,y=0,c=[];while(p<e){const h=vi(),id=h&7,k=h>>3;if(id===7){if(c.length)R.push(c);c=[]}else for(let i=0;i<k;i++){const z=()=>{const v=vi();return v%2?-(v+1)/2:v/2};x+=z();y+=z();if(id===1&&c.length){R.push(c);c=[]}c.push([x,y])}}if(c.length)R.push(c)}})})});return R.map(c=>c.map(q=>[q[0]/ext,q[1]/ext]))}
export const cloud=f=>{let b=fs.readFileSync(f);if(b[0]===0x78)b=zlib.inflateSync(b);else if(b[0]===0x1f)b=zlib.gunzipSync(b);const h=b.subarray(0,1)[0];return h===0x5b||h===0x7b?JSON.parse(b.toString()):b};
