(()=>{const q=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,
watch=(e,f)=>new IntersectionObserver(([x])=>f(x.isIntersecting),{rootMargin:'300px'}).observe(e),
cv=(i,k='')=>`<span class="cv ${k}" data-c="${i}"><small>onda</small><b></b></span>`,
mini=i=>`<div class="mn">${cv(i,'cur')}<span><b class="t"></b><small class="a"></small></span><i>♡ ❚❚</i></div>`;

/* Slide courbé : l'écran est découpé en bandes posées sur un cylindre */
const view=q('#suite .view3'),src=view.querySelector('.rail');
view.insertAdjacentHTML('beforeend','<div class="sh"><h3></h3><p></p></div><div class="cyl"></div><i class="glow"></i>');
const sh=view.querySelector('.sh'),cyl=view.querySelector('.cyl'),G=['#2c4f93','#217059','#85601c','#7b2450','#5b3a9a','#8a451e','#2f5d76','#6a3fc0'],SW=26;let BW=0;
let P=[],T=[],n=0,PW=220,pos=0,from=0,to=0,t0=0,hold=0,vis=false,drag=null,last=-1;
const draw=()=>T.forEach(([t,s])=>t.style.transform=`translateX(${-((pos+3)*(PW+14)+PW/2+s-SW/2)}px)`),
label=()=>{const k=(Math.round(to)%n+n)%n;if(k===last)return;last=k;sh.animate([{opacity:1},{opacity:0,offset:.45},{opacity:1}],700);
setTimeout(()=>{sh.firstChild.textContent=P[k].querySelector('h3').textContent;sh.lastChild.textContent=P[k].querySelector('p').textContent;view.style.setProperty('--g',G[k%8])},310)},
go=t=>{from=pos;to=t;t0=performance.now();label()};
function build(){P=[...src.children];n=P.length;if(!n)return;const W=cyl.clientWidth;PW=Math.min(260,W*.56);cyl.style.setProperty('--pw',PW+'px');
const row=document.createElement('div');row.className='tk';
for(let k=-3;k<n+3;k++){const i=(k%n+n)%n,c=P[i].cloneNode(true);c.className='pc';c.removeAttribute('style');c.querySelector('.scr2').insertAdjacentHTML('beforeend',mini(i%8));row.append(c)}
cyl.textContent='';T=[];const N=Math.ceil(Math.min(W,900)/SW)+2,F=PW/2+4,R=Math.min(W,600)*.42;
for(let i=0;i<N;i++){const s=(i-(N-1)/2)*SW,g=Math.sign(s),a=Math.min(1,Math.max(0,Math.abs(s)-F)/R),d=document.createElement('div'),t=row.cloneNode(true);
d.className='sl10';d.style.width=SW+1+'px';d.style.transform=`translate3d(${g*(Math.min(Math.abs(s),F)+R*Math.sin(a))-SW/2}px,0,${R*(1-Math.cos(a))}px) rotateY(${-g*a}rad)`;
d.append(t);cyl.append(d);T.push([t,s])}
last=-1;to=pos=Math.round(pos);label();draw();paint()}
watch(cyl,v=>{vis=v;if(v){if(BW!==cyl.clientWidth){BW=cyl.clientWidth;build()}hold=performance.now()}});
cyl.onpointerdown=e=>{drag={x:e.clientX,p:pos};t0=0};
cyl.onpointermove=e=>{if(!drag)return;pos=Math.max(drag.p-1.5,Math.min(drag.p+1.5,drag.p-(e.clientX-drag.x)/(PW+14)));draw()};
cyl.onpointerup=cyl.onpointercancel=cyl.onpointerleave=()=>{if(!drag)return;const d=pos-drag.p,b=Math.round(drag.p);drag=null;go(Math.abs(d)>.12?b+Math.sign(d):b)};
(function loop(now){requestAnimationFrame(loop);if(!vis||!n||drag)return;
if(t0){const x=Math.max(0,Math.min(1,(now-t0)/1000));pos=from+(to-from)*(x<.5?4*x*x*x:1-(2-2*x)**3/2);if(x==1){t0=0;pos=to=(to%n+n)%n;hold=now}draw()}
else if(!calm&&now-hold>2800)go(Math.round(pos)+1)})(0);

/* Jam : deux téléphones qui échangent leur place */
const ttl=t=>`<h5>${t}</h5>`,box=(c,h)=>`<div class="${c}">${h}</div>`,
tiles=a=>box('hs',a.map(i=>cv(i)).join('')),rows=a=>box('ls',a.map(x=>`<div>${x}<i>›</i></div>`).join(''));
const V={
Accueil:['⌂',`<h4>Bonsoir</h4><div class="nw">${cv(0,'cur')}<span><em>En cours</em><b class="t"></b><small class="a"></small></span><button data-pp>Lecture / Pause</button><button>⇄ Aléatoire</button></div>${ttl('Écoutés récemment')}${tiles([1,3,5])}${ttl('Playlists recommandées pour toi')}${tiles([2,4,6])}`],
Recherche:['⌕',`<h4>Recherche</h4><div class="fd">⌕ Que veux-tu écouter ?</div><div class="cp"><button class="on">Tout</button><button>Titres</button><button>Albums</button><button>Artistes</button></div>${ttl('Playlists Onda')}${tiles([4,1,6])}${ttl('Parcourir les genres')}<div class="g2"><div>Pop</div><div>Jazz</div><div>Électro</div><div>Rap</div></div>`],
Biblio:['▤',`<h4>Bibliothèque</h4><div class="g3"><div>＋<br>Créer</div><div>↓<br>Importer</div><div>◉<br>Podcasts</div></div>${ttl('Playlists')}<div class="g3 pl3"><div style="--c:#4b1f94">♥</div><div style="--c:#1d5f4a">↓</div>${[2,3,4,5,6,7,1].map(i=>cv(i)).join('')}</div>`],
Jam:['⚇',`<em>Jam en cours</em><h4>Jam de Lina</h4><small>2 / 8 personnes · tu peux changer la musique</small><div class="bx">${ttl('Réagir')}<div class="em">${['🔥','❤️','😂','👏','🎉','😮','🙌','💃'].map(e=>`<button>${e}</button>`).join('')}</div></div><div class="bx">${ttl('Propositions')}<small>Les invités proposent des titres. Aucune proposition en attente.</small></div><div class="bx">${ttl('Inviter des amis')}<small>Partage le code ou le lien.</small></div>`],
Compte:['◉',`<div class="bn"></div><div class="av">L</div><h4>Lina</h4><small>@lina</small><div class="g3"><div><b>2</b>playlists</div><div><b>4</b>titres aimés</div><div><b>2026</b>membre depuis</div></div>${rows(['Historique','Bilan','Téléchargements','Réglages'])}`]};
const J=q('#jam');J.querySelector('.duo').insertAdjacentHTML('beforebegin',`<div class="j10"><div class="ph hm"><div class="bd"><div class="scr"><div class="st"><span>21:09</span><span>82 %</span></div><div class="pg"></div>${mini(0)}<nav>${Object.entries(V).map(([k,v])=>`<button data-v="${k}"><i>${v[0]}</i>${k}</button>`).join('')}</nav></div></div></div><div class="ph pl bk"><div class="bd"><div class="scr" role="button" aria-label="Voir le lecteur">${q('.front .scr').innerHTML}</div></div></div></div>`);
const box10=J.querySelector('.j10'),hm=box10.querySelector('.hm'),pl=box10.querySelector('.pl'),pg=hm.querySelector('.pg');
const open=k=>{pg.innerHTML=V[k][1];hm.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==k));pg.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],300);paint()};
const at=(x,y,s,r)=>`translate(calc(-50% + ${x} * var(--u)),${y}%) scale(${s}) rotateY(${r}deg)`,
S=[[at(-11,0,1,7),at(19,-7,.9,-13)],[at(-24,-7,.9,13),at(8,0,1,-7)]];
let sw=0;const place=()=>[hm,pl].forEach((e,i)=>{e.style.transform=S[sw][i];e.classList.toggle('bk',i!=sw)}),
swap=()=>{const a=sw;sw^=1;[hm,pl].forEach((e,i)=>e.animate([{transform:S[a][i]},{transform:at(i?30:-35,-3,.94,i?-24:24),offset:.45},{transform:S[sw][i]}],{duration:calm?1:850,easing:'cubic-bezier(.55,0,.25,1)'}));setTimeout(place,calm?0:370);[hm,pl].forEach((e,i)=>e.style.transform=S[sw][i])};
box10.addEventListener('click',e=>{const p=e.target.closest('.ph');if(!p)return;if(p.classList.contains('bk')){e.stopPropagation();e.preventDefault();return swap()}
const b=e.target.closest('button');if(!b)return;if(b.dataset.v)open(b.dataset.v);else if('pp'in b.dataset||b.matches('.pp'))q('.front .pp').click();
else if(b.dataset.go)q(`#lecteur [data-go="${b.dataset.go}"]`).click();
else if(b.parentNode.matches('.cp'))[...b.parentNode.children].forEach(x=>x.classList.toggle('on',x==b));
else if(b.parentNode.matches('.em')){const s=document.createElement('span');s.className='fx';s.textContent=b.textContent;box10.append(s);s.animate([{translate:'0 0',opacity:1,scale:1},{translate:'-30px -320px',opacity:0,scale:2.4}],1400).onfinish=()=>s.remove()}},true);
const sc=()=>{const r=box10.getBoundingClientRect();box10.style.setProperty('--q',calm?0:Math.max(0,Math.min(1,1-(innerHeight-r.top)/(innerHeight*.8))))};
addEventListener('scroll',sc,{passive:true});open('Accueil');place();redraw();paint();sc()})();
