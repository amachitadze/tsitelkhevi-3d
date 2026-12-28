// The family page /piradi: its photos lie on the server encrypted (AES-GCM). The code typed here opens the key; without the code the files are noise.
// The opened key is remembered on this device (it cannot be read out again), so the code is typed only once.
const $=i=>document.getElementById(i),DIR='piradi/d/';let key=null;
const same=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\-_.,]+/g,''),bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const db=()=>new Promise((y,n)=>{const r=indexedDB.open('piradi',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const kept=async v=>{try{const d=await db(),s=d.transaction('k',v?'readwrite':'readonly').objectStore('k'),r=v?s.put(v,'key'):s.get('key');return await new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)})}catch(e){return null}};
const open1=async(k,b,name)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:new TextEncoder().encode(name)},k,b.subarray(12));
const tryCode=async(j,code)=>{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(same(code)),'PBKDF2',false,['deriveKey']),w=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bin(j.salt),iterations:j.n},base,{name:'AES-GCM',length:256},false,['decrypt']);return crypto.subtle.importKey('raw',await open1(w,bin(j.key),'key'),'AES-GCM',false,['decrypt'])};
// one private file, opened
export async function file(name){const r=await fetch(DIR+name);if(!r.ok)throw Error(name+' '+r.status);return new Blob([await open1(key,new Uint8Array(await r.arrayBuffer()),name)])}
export async function unlock(){const l=$('load'),f=$('lock'),say=t=>$('lockmsg').textContent=t;const r=await fetch('piradi/key.json',{cache:'no-store'}),j=r.ok?await r.json():{no:'missing'};
 l.classList.add('locked');f.hidden=false;
 if(j.no){say(j.no==='short'?'კოდი ძალიან მოკლეა. ჩაწერე უფრო გრძელი და გვერდი თავიდან ააწყე.':'კოდი ჯერ არ არის ჩაწერილი.');$('code').hidden=$('open').hidden=true;return new Promise(()=>{})}
 const k=await kept();if(k?.id===j.salt)key=k.key;else{$('code').focus();await new Promise(ok=>{f.onsubmit=async e=>{e.preventDefault();const b=$('open');if(b.disabled||!$('code').value.trim())return;b.disabled=true;say('ვამოწმებ');await new Promise(r=>setTimeout(r,30));try{key=await tryCode(j,$('code').value);await kept({id:j.salt,key});say('');ok()}catch(x){say('კოდი არ ემთხვევა. შეამოწმე და თავიდან ჩაწერე.');$('code').select()}b.disabled=false}});$('code').value='';$('code').blur()}
 f.hidden=true;l.classList.remove('locked')}
