// joins the pictures of site/real into packs that are read in order while they load -> dist-real/real/{l,p,a}{n}.bin + pack sizes in index.json
import fs from'fs';const I=JSON.parse(fs.readFileSync('site/real/index.json')),O=process.argv[2]||'site/real/pk';fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});
const mk=(n,L,size)=>{const S=[];for(let i=0;i<L.length;i+=size){const B=L.slice(i,i+size).map(f=>fs.existsSync(f)?fs.readFileSync(f):Buffer.alloc(0));S.push(B.map(b=>b.length));fs.writeFileSync(`${O}/${n}${i/size}.bin`,Buffer.concat(B))}return S};
const B=[];for(let j=0;j<19;j+=2)for(let i=0;i<24;i+=3)for(let y=0;y<2;y++)for(let x=0;x<3;x++)B.push(j+y<19?`site/real/a/${(j+y)*24+i+x}.jpg`:'-');
I.pk={l:mk('l',I.panos.map(p=>`site/real/l/${p.id}.jpg`),24),p:mk('p',I.panos.map(p=>`site/real/p/${p.id}.webp`),8),a:mk('a',B,6)};fs.writeFileSync('site/real/index.json',JSON.stringify(I));
const F=fs.readdirSync(O);console.log(F.length,'packs',(F.reduce((a,f)=>a+fs.statSync(O+'/'+f).size,0)/1e6|0)+' MB','largest',(Math.max(...F.map(f=>fs.statSync(O+'/'+f).size))/1e6).toFixed(1));
