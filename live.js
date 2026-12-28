(()=>{const q=s=>document.querySelector(s),has=()=>window.TRACKS?.length,tap=s=>q(s)?.click(),
go=d=>tap(has()?`.mp [data-mp="${d}"]`:`[data-go="${d}"]`),toggle=()=>tap(has()?'.mp [data-mp="0"]':'.pp'),
seek=p=>{const a=window.AU;if(a?.duration)a.currentTime=Math.max(0,Math.min(1,p))*a.duration},near=(h,x,y,r=60)=>Math.hypot(h.x-x,h.y-y)<r;
window.isBar=h=>h.u.k=='phone'?(window.APPSHOT?h.y>800&&h.y<885:h.y>775&&h.y<845):h.u.k=='desk'&&h.y>705&&h.y<770&&h.x>875;
window.tapUI=h=>{const{u,x,y}=h;if(u.k=='phone')window.PING={x,y,t:performance.now()};
if(u.dev&&u.dev!=q('.stage').dataset.dev)return tap(`.seg [data-dev="${u.dev}"]`);
if(u.back)return window.SWAP^=1;
if(isBar(h))return seek(u.k=='phone'?(window.APPSHOT?(x-24.6)/490.8:(x-34)/472):(x-890)/290);
if(u.k=='phone'){if(near(h,270,924,80))return toggle();if(near(h,148,924))return go(-1);if(near(h,392,924))return go(1)}
if(u.k=='desk'){if(near(h,767,737,40))return toggle();if(near(h,700,737,35))return go(-1);if(near(h,834,737,35))return go(1);
const i=Math.floor((y-292)/66);if(!window.APPSHOTPC&&x>290&&i>=0&&i<Math.min(6,has()||0)){const b=document.createElement('button');b.dataset.q=i;document.body.append(b);b.click();b.remove()}return}
if(u.k=='lyr'&&y>235){const l=lyr().L[(window.LS||0)+Math.round((y-258)/88)];if(l&&window.AU?.duration){AU.currentTime=l[0];return}}
if(u.swap)window.SWAP^=1};
const svg=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="${d}"/></svg>`;
window.playIcon=on=>svg(on?'M7 5h4v14H7zM13 5h4v14h-4z':'M7 4l13 8-13 8z');
[['-1','M6 5h2v14H6zM20 5v14L9 12z'],['1','M16 5h2v14h-2zM4 5l11 7-11 7z']].forEach(([k,d])=>q(`.mp [data-mp="${k}"]`).innerHTML=svg(d));
q('.mp [data-mp="0"]').innerHTML=playIcon(window.AU&&!AU.paused)})();
window.lyr=()=>{const t=window.CUR,now=window.AU?.currentTime||0,d=window.AU?.duration||1e7;let L=[];
if(!t)L=[...document.querySelectorAll('.kl:not(h2)')].map((e,i)=>[i*4,e.textContent]);
else{const P=[];for(const r of(t.lyrics||'').split('\n')){const s=r.replace(/\[[^\]]*\]/g,'').trim();if(!s)continue;const m=[...r.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];m.length?m.forEach(x=>L.push([+x[1]*60+ +x[2],s])):P.push(s)}L.length?L.sort((a,b)=>a[0]-b[0]):L=P.map((s,i)=>[i*d/P.length,s])}
let a=-1;while(L[a+1]&&L[a+1][0]<=now)a++;return{L,a}};
setInterval(()=>{if(!window.CUR)return;const{L,a}=lyr(),s=Math.max(0,a-1);document.querySelectorAll('.kl:not(h2)').forEach((e,i)=>{const l=L[s+i];e.textContent=l?l[1]:!L.length&&!i?'Paroles pas encore ajoutées':'';e.onclick=()=>{if(l)AU.currentTime=l[0]}});const n=L[a+1]?.[0]??AU.duration;window.K=!L.length?2:a<0?1:1+a-s+Math.min(1,(AU.currentTime-L[a][0])/(n-L[a][0]||1))},50);
