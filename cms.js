(()=>{const C=window.ONDA_CONFIG||{},q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const txt=e=>e?e.textContent.trim():'',inner=s=>s.classList.contains('wipe')?s.firstElementChild:s;
const safe=u=>/^(https?:|mailto:|tel:|#|\/|data:(image|video|audio)\/)/i.test(u||'')?u:'';
const ITEMS={journee:['.txt article','h2'],fonctions:['.card','h3'],suite:['.pn','h3']};
const X={intro:'.big1',rien:'#hero h3',rienTexte:'#hero h3+p',jam:'.jl span',paroles:'.kl:not(h2)'};
function read(){const [contact,legal,privacy]=qa('footer button').map(b=>b.dataset.info);return{x:Object.fromEntries(Object.entries(X).map(([k,s])=>[k,qa(s).map(txt).join('\n')])),v:5,covers:COVERS.map(c=>({title:c.title,image:c.image})),
sections:qa('main>[data-s]').map(s=>{const id=s.dataset.s,r=inner(s),t=q('div',s);return{id,type:id,visible:!s.hidden,title:id=='journee'||id=='tape'?'':txt(q('h1,h2',r)),subtitle:'',text:id=='tape'?t.textContent.slice(0,t.textContent.length/8).trim():txt(q(':scope>p',r)),button:id=='hero'||id=='final'?txt(q('.row .pri',r)):'',link:'',image:'',image2:'',imageMobile:'',video:'',bgImage:'',bg:'',color:'',anim:'mots',items:ITEMS[id]?qa(ITEMS[id][0],s).map(a=>({title:txt(q(ITEMS[id][1],a)),text:txt(q('p',a))})):[]}}),
plans:qa('.plan').map(p=>({name:txt(q('h3',p)),price:+q('[data-m]',p).dataset.m,features:qa('li',p).map(txt).join('\n'),button:txt(q('button',p)),info:q('button',p).dataset.info})),
faq:qa('details').map(d=>({title:txt(q('summary',d)),text:txt(q('p',d))})),
nav:qa('nav a').map(a=>({title:txt(a),link:a.getAttribute('href')})),
site:{tagline:txt(q('footer p')),contact,legal,privacy,bg:'',ink:'',acc:''}}}
function title(h,t,a){if(a!='mots'){h.textContent=t;return}h.replaceChildren(...t.split(' ').flatMap((w,i)=>{const s=el('span',{className:'w',textContent:w});s.style.setProperty('--i',i);return[s,' ']}))}
function upgrade(c){if(c.v>4)return c;const d=up4(c),s=[...d.sections];if(!s.some(x=>x.id=="paroles"))s.splice(s.findIndex(x=>x.id=="import")+1,0,DEF.sections.find(x=>x.id=="paroles"));return{...d,v:5,sections:s}}
function up4(c){if(c.v>3)return c;c=c.v>2?c:add(up2(c));const i=id=>{const n=DEF.sections.findIndex(x=>x.id==id);return n<0?99:n};return{...c,v:4,sections:c.sections.map(s=>/^(tape|journee|fonctions|offres)$/.test(s.id)?{...s,visible:false}:s).sort((a,b)=>i(a.id)-i(b.id))}}
function add(c){const s=[...c.sections];for(const[id,b]of[["jam","suite"],["prix","offres"]])if(!s.some(x=>x.id==id)){const i=s.findIndex(x=>x.id==b);s.splice(i<0?s.length:i,0,DEF.sections.find(x=>x.id==id))}return{...c,v:3,sections:s}}
function up2(c){if(c.v)return c;const s=[...c.sections];DEF.sections.filter(d=>/^(lecteur|import|suite)$/.test(d.id)&&!s.some(x=>x.id==d.id)).forEach((d,i)=>s.splice(1+i,0,d));return{...c,v:2,covers:DEF.covers,sections:s}}
function apply(c){c=upgrade(c);const main=q('main');qa('[data-custom]').forEach(e=>e.remove());qa('main>[data-s]').forEach(s=>s.hidden=true);
for(const d of c.sections)try{let s=q(`[data-s="${d.id}"]`);
 if(d.type=='bloc'){s=el('section',{className:'sec',id:d.id},el('h2'));s.dataset.s=d.id;s.dataset.custom=1}
 if(!s)continue;main.append(s);s.hidden=!d.visible;const r=inner(s);
 qa('[data-x]',r).forEach(e=>e.remove());const sl=qa('[data-shot]',r);sl.forEach((e,j)=>shot(e,j?d.image2:matchMedia('(max-width:760px)').matches&&d.imageMobile||d.image,d.fit));
 if(d.id=='tape'){q('div',s).textContent=(d.text+' ').repeat(8)}
 const h=d.id!='journee'&&q('h1,h2',r);let p=h&&q(':scope>p:not([data-x])',h.parentNode);
 if(h){title(h,d.title,d.anim);r.classList.toggle('fade',d.anim=='fondu');
  if(!p&&d.text){p=el('p');h.after(p)}if(p)p.textContent=d.text;
  if(d.subtitle){const x=el('p',{textContent:d.subtitle});x.dataset.x=1;h.after(x)}}
 r.style.background=safe(d.bgImage)?`linear-gradient(#080c17aa,#080c17aa),url("${encodeURI(d.bgImage)}") center/cover`:d.bg;
 for(const v of['--ink','--mut'])d.color?r.style.setProperty(v,d.color):r.style.removeProperty(v);r.style.color=d.color;
 if(!ITEMS[d.id]&&d.id!='tape')for(const[k,t]of[['image','img'],['video','video']])if(safe(d[k])&&!(k=='image'&&sl.length)){const m=el(t,{className:'cms',src:d[k]});m.dataset.x=1;t=='img'?(m.alt=d.title,m.loading='lazy',d.srcset&&(m.srcset=d.srcset,m.sizes='(max-width:940px) 100vw, 900px')):(m.controls=true,m.playsInline=true);r.append(m)}
 let b=q('.row .pri',r);if(d.type=='bloc'&&d.button){b=el('button',{className:'pri'});const w=el('div',{className:'row'},b);w.dataset.x=1;r.append(w)}
 if(b&&d.button&&d.id!='offres'){b.textContent=d.button;const l=safe(d.link);b.dataset.o??=b.dataset.info||'';b.dataset.info=l?'':b.dataset.o;b.onclick=l?()=>location.href=l:null}
 if(ITEMS[d.id])qa(ITEMS[d.id][0],s).forEach((a,i)=>{const it=d.items[i];if(it){q(ITEMS[d.id][1],a).textContent=it.title;q('p',a).textContent=it.text;const sc=q('.scr2',a);if(sc)shot(sc,it.image,d.fit)}});
 if(d.type=='bloc')io.observe(s)}catch(e){console.warn(e)}
qa('.plan').forEach((n,i)=>{const p=c.plans[i];n.hidden=!p;if(!p)return;q('h3',n).textContent=p.name;q('[data-m]',n).dataset.m=+p.price||0;q('ul',n).replaceChildren(...p.features.split('\n').filter(Boolean).map(f=>el('li',{textContent:f})));const b=q('button',n);b.textContent=p.button;b.dataset.info=p.info});
price(0);qa('[data-y]').forEach(b=>b.classList.toggle('pri',b.dataset.y=='0'));
qa('details').forEach(e=>e.remove());q('#faq').append(...c.faq.map(f=>el('details',{},el('summary',{textContent:f.title}),el('p',{textContent:f.text}))));
qa('nav a').forEach((a,i)=>{const n=c.nav[i];if(!n)return;a.textContent=n.title;if(/^#[a-z][\w-]*$/i.test(n.link)&&q(n.link))a.setAttribute('href',n.link)});
(c.covers||[]).forEach((k,i)=>COVERS[i]&&Object.assign(COVERS[i],{title:k.title,image:safe(k.image)}));redraw();for(const v of['bg','ink','acc']){const s=document.documentElement.style;c.site[v]?s.setProperty('--'+v,c.site[v]):s.removeProperty('--'+v)}q('footer p').textContent=c.site.tagline;qa('footer button').forEach((b,i)=>b.dataset.info=[c.site.contact,c.site.legal,c.site.privacy][i]);for(const[k,s]of Object.entries(X))if(c.x?.[k]!=null){const L=c.x[k].split('\n');qa(s).forEach((e,i)=>e.textContent=L[i]??'')}music(c);scroll()}
function shot(e,v,fit){const u=safe(v),b=u?`url("${encodeURI(u)}")`:'';e.style.backgroundImage=!u||fit=='cover'?b:`${b},linear-gradient(#000b,#000b),${b}`;e.classList.toggle('shot',!!u);e.classList.toggle('whole',!!u&&fit!='cover')}
function music(c){window.APPSHOTPC=safe(c.appShotPC)?c.appShotPC:'';window.APPSHOT=safe(c.appShot)?c.appShot:'';q('#musique')?.remove();const T=(c.tracks||[]).filter(t=>safe(t.url));window.TRACKS=T;setTimeout(()=>window.syncTracks?.());if(!T.length)return;q('main>.hero').after(el('section',{className:'sec',id:'musique'},el('h2',{textContent:'Ma musique'}),...T.map(t=>el('div',{className:'trk'},safe(t.image)?el('img',{src:t.image,alt:''}):el('i'),el('span',{},el('b',{textContent:t.title}),el('small',{textContent:t.artist}))))))}
document.addEventListener('play',e=>{set(false);qa('audio').forEach(a=>a!=e.target&&a.pause())},true);
const DEF=read();window.ONDA={read,apply,upgrade};
const ready=()=>document.documentElement.classList.remove('ld');
if(location.search.includes('preview'))ready();else(async()=>{let c;if(C.url){const r=await fetch(C.url+'/rest/v1/rpc/published_content',{method:'POST',headers:{apikey:C.key}});c=r.ok&&await r.json()}else c=await new Promise(ok=>{const r=indexedDB.open('onda',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>ok();r.onsuccess=()=>{const g=r.result.transaction('k').objectStore('k').get('versions');g.onsuccess=()=>ok(g.result?.[0]?.data)}});if(c){apply(c);const u=new Set(JSON.stringify(c).match(/data:image[^"\\]+|https?:[^"\\]+\.(?:png|jpe?g|webp|gif|avif)/gi)||[]);await Promise.all([...u].map(s=>{const i=new Image;i.src=s;return i.decode().catch(()=>{})}))}})().catch(console.warn).finally(ready)})();
