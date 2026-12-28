// the private page holds at most 256 MiB of its own files; the rest of the fine pictures are stored as its assets.
// writes dist-real/real/blob.json: picture file -> stored id, matched by checksum
//   node tools/survey/blob.mjs <text with the answers of the uploads>
import fs from'fs';import crypto from'crypto';
const t=fs.readFileSync(process.argv[2],'utf8').replace(/\\+"/g,'"'),M={},P='dist-real/real/pk/';
for(const m of t.matchAll(/"opaque_id":"([0-9a-f]{32})"[^{}]*?"source_sha256":"([0-9a-f]{64})"/g))M[m[2]]=m[1];
const B={};for(const f of fs.readdirSync(P)){const h=crypto.createHash('sha256').update(fs.readFileSync(P+f)).digest('hex');if(M[h])B[f.replace('.webp','')]=M[h]}
fs.writeFileSync('dist-real/real/blob.json',JSON.stringify(B));const I='dist-real/real/index.json',J=JSON.parse(fs.readFileSync(I));J.blob=1;fs.writeFileSync(I,JSON.stringify(J));console.log(Object.keys(B).length,'pictures',Object.keys(B).join(' '));
