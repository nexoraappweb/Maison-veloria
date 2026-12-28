const C=window.ONDA_CONFIG,tx=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('onda',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onabort=()=>no(t.error)}}),get=k=>tx('readonly',s=>s.get(k)),put=(k,v)=>tx('readwrite',s=>s.put(v,k));
let tok;const api=async(path,{json,headers,...o}={})=>{const r=await fetch(C.url+path,{...o,headers:{apikey:C.key,...(tok&&{Authorization:'Bearer '+tok}),...(json&&{'Content-Type':'application/json'}),...headers},body:json?JSON.stringify(json):o.body}),t=await r.text();if(!r.ok)throw Error(t);return t?JSON.parse(t):null};
const Local={draft:()=>get('draft'),save:d=>put('draft',d),versions:async()=>await get('versions')||[],publish:async d=>put('versions',[{id:Date.now(),created_at:new Date().toISOString(),data:d},...await Local.versions()].slice(0,5)),
media:async()=>await get('media')||[],addMedia:async m=>put('media',[{...m,id:crypto.randomUUID()},...await Local.media()]),delMedia:async m=>put('media',(await Local.media()).filter(x=>x.id!=m.id)),
upload:b=>new Promise(ok=>{const f=new FileReader;f.onload=()=>ok({url:f.result});f.readAsDataURL(b)}),stats:async()=>({})};
const Supa={login:async(email,password)=>{tok=(await api('/auth/v1/token?grant_type=password',{method:'POST',json:{email,password}})).access_token;if(!await api('/rest/v1/rpc/is_admin',{method:'POST'}))throw Error('Ce compte n’est pas administrateur.')},
draft:async()=>(await api('/rest/v1/site_draft?select=data'))[0]?.data,save:async data=>api('/rest/v1/site_draft',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},json:{id:1,data}}),
versions:()=>api('/rest/v1/site_versions?select=*&order=id.desc&limit=30'),publish:data=>api('/rest/v1/site_versions',{method:'POST',json:{data}}),
media:()=>api('/rest/v1/media?select=*&order=created_at.desc'),addMedia:m=>api('/rest/v1/media',{method:'POST',json:m}),
delMedia:async(m,files)=>{if(files)for(const p of m.paths)await api('/storage/v1/object/media/'+p,{method:'DELETE'});await api('/rest/v1/media?id=eq.'+m.id,{method:'DELETE'})},
upload:async(b,name)=>{const path=crypto.randomUUID()+'-'+name.replace(/[^\w.-]/g,'_');await api('/storage/v1/object/media/'+path,{method:'POST',headers:{'Content-Type':b.type},body:b});return{path,url:C.url+'/storage/v1/object/public/media/'+path}},
stats:()=>api('/rest/v1/rpc/admin_stats',{method:'POST'})};
const S=C.url?Supa:Local;
async function importFile(f,folder){const video=f.type.startsWith('video'),audio=f.type.startsWith('audio')||/\.(mp3|m4a|aac|wav|ogg)$/i.test(f.name),m={name:f.name,folder,type:audio?'audio':video?'video':'image',paths:[],srcset:''};
 if(audio||video||f.type=='image/svg+xml'){const u=await S.upload(audio&&!f.type?new Blob([f],{type:'audio/mpeg'}):f,f.name);m.url=u.url;if(u.path)m.paths=[u.path]}
 else{const img=await createImageBitmap(f),max=Math.min(img.width,C.url?3840:1280),set=[];
  for(const w of C.url?[...new Set([640,1280,max].filter(w=>w<=max))]:[max]){const c=new OffscreenCanvas(w,Math.round(img.height*w/img.width));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const u=await S.upload(await c.convertToBlob({type:f.type=='image/png'?'image/png':'image/jpeg',quality:.84}),w+'-'+f.name);m.url=u.url;if(u.path){m.paths.push(u.path);set.push(u.url+' '+w+'w')}}
  m.srcset=set.join(', ')}
 await S.addMedia(m);return m}
