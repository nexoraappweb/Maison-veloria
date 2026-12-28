(()=>{const au=window.AU=new Audio,Q=(s,r=document)=>r.querySelector(s),A=s=>[...document.querySelectorAll(s)],bar=document.createElement('div'),cache={};let T=[],k=0,src='';
bar.className='mp';bar.hidden=true;bar.innerHTML='<i class="art"></i><span><b></b><small></small></span><button data-mp="-1" aria-label="Précédent">⏮</button><button data-mp="0" aria-label="Lecture ou pause">▶</button><button data-mp="1" aria-label="Suivant">⏭</button><input type="range" max="1000" value="0" aria-label="Position">';document.body.append(bar);
const blob=u=>{if(!u.startsWith('data:'))return u;const[h,b]=u.split(',');return URL.createObjectURL(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:h.slice(5).split(';')[0]}))};
const load=j=>{k=(j+T.length)%T.length;const u=T[k].url;if(src!==u){src=u;au.src=cache[u]??=blob(u)}},play=()=>au.play().catch(()=>say('Ce fichier ne peut pas être lu.'));
const art=(e,u)=>{if(!e)return;if(u)e.style.backgroundImage=`url("${u}")`;e.classList.toggle('pic',!!u||e.classList.contains('pic'))};
function sync(){bar.hidden=!T.length;document.body.classList.toggle('has-mp',!!T.length);const x=window.CUR=T[k];if(!x)return;
A('.t,.mp b').forEach(e=>e.textContent=x.title);A('.a,.mp small').forEach(e=>{if(!e.closest('.chip'))e.textContent=x.artist||''});A('.cur,.cover,.mp .art').forEach(e=>art(e,x.image));
A('.rw').forEach(r=>{const j=[...r.parentNode.children].filter(c=>c.matches('.rw')).indexOf(r),y=T[j];r.hidden=!y;if(!y)return;r.dataset.q=j;const s=document.createElement('small');s.textContent=y.artist||'';Q('span:not(.cv)',r).replaceChildren(y.title,s);art(Q('.cv',r),y.image)});
A('.trk').forEach((e,j)=>{e.dataset.q=j;e.classList.toggle('now',j==k)})}
const base=paint;paint=()=>{base();sync()};
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
au.onplay=au.onpause=()=>{on=!au.paused;Q('[data-mp="0"]',bar).innerHTML=playIcon(on);paint()};
au.onended=()=>{load(k+1);au.currentTime=0;play()};
au.ontimeupdate=()=>{const p=au.currentTime/(au.duration||1);Q('input',bar).value=p*1000;root.style.setProperty('--t',p*100+'%');A('.el').forEach(e=>e.textContent=time(au.currentTime));A('.tm small:last-child').forEach(e=>e.textContent=time(au.duration||0))};
Q('input',bar).oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
addEventListener('click',e=>{if(!T.length)return;const b=e.target.closest('[data-mp],[data-go],[data-q],.pp,#snd,#demo,.shot');if(!b){setTimeout(sync);return}e.stopPropagation();e.preventDefault();const d=b.dataset,g=+(d.mp??d.go);
if(d.q!=null){load(+d.q);play()}else if(g){load(k+g);play()}else{load(k);au.paused||b.id=='demo'?play():au.pause()}},true);
window.syncTracks=()=>{T=window.TRACKS||[];if(k>=T.length)k=0;if(T.length)load(k);else au.pause();paint()};if(window.TRACKS)syncTracks()})();
