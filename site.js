const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=v=>Math.min(1,Math.max(0,v)),root=document.documentElement;
const T=[["AUBE","Premier rayon",32,220],["ROUTE","Voie rapide",190,262],["FOCUS","Ligne claire",265,247],["NUIT","Réverbères",225,196]],eq=[60,40,30];
let n=0,on=false,t=0,ac;
const tone=(f,d,v)=>{ac??=new AudioContext;ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v+.001,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start();o.stop(s+d)};
$$('[data-player]').forEach(e=>e.innerHTML='<div class="sb"><span>9:41</span><i></i></div><div class="cover"><span class="g"></span></div><div><b class="t"></b><br><small class="a"></small></div><div class="bar"><i></i></div><div class="ctl"><button data-go="-1" aria-label="Précédent">⏮</button><button class="pri pp"></button><button data-go="1" aria-label="Suivant">⏭</button></div>');
function paint(){const s=T[n];root.style.setProperty('--h',s[2]);$$('.g').forEach(e=>e.textContent=s[0]);$$('.t').forEach(e=>e.textContent=s[1]);$$('.a').forEach(e=>{if(!e.closest('.chip'))e.textContent='Démo Onda'});$$('.pp').forEach(b=>{b.textContent=on?'❚❚':'▶';b.setAttribute('aria-label',on?'Pause':'Lecture')});document.body.classList.toggle('playing',on)}
const set=v=>{on=v;if(on)tone(T[n][3],.4,.08);paint()};
setInterval(()=>{if(!on||window.TRACKS?.length)return;const f=T[n][3];tone(f*[1,1.25,1.5,2,1.5,1.25][t%6],.35,.02+eq[1]/900);if(t%4==0)tone(f/2,.6,eq[0]/700);if(t%2)tone(f*4,.08,eq[2]/2500);t++;root.style.setProperty('--t',(t%64)/.64+'%')},280);
function wave(time){$$('canvas:not(.gl3d)').forEach(c=>{const r=c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;const d=Math.min(2,devicePixelRatio),W=c.width=r.width*d,H=c.height=r.height*d,x=c.getContext('2d'),g=x.createLinearGradient(0,0,W,0),m=c.id=='w2';g.addColorStop(0,'#D2B9FF');g.addColorStop(.5,'#cdb4fb');g.addColorStop(1,'#B99AF4');x.strokeStyle=g;
for(let l=0;l<3;l++){x.beginPath();x.lineWidth=(3-l)*d;x.globalAlpha=1-l*.3;const A=H*(on?.27:.15)*(m?.3+eq[0]/80:1);for(let i=0;i<=W;i+=5*d){const u=i/W,y=H/2+Math.sin(Math.PI*u)*A*(Math.sin(u*(m?4+eq[1]/6:9)+time/(on?260:900)+l)+(m?eq[2]/90:.3)*Math.sin(u*(31+l*6)-time/(on?170:700)));i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}});requestAnimationFrame(wave)}requestAnimationFrame(wave);
$$('[data-words]').forEach(h=>h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" style="--i:${i}">${w}</span>`).join(' '));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{rootMargin:'0px 0px -18% 0px'});$$('section').forEach(s=>io.observe(s));
const M=[["07:30","Le réveil en douceur","Une sélection calme qui monte avec toi.","Volume progressif","Matin clair"],["08:45","Le trajet","Tes titres téléchargés, même sous le tunnel.","Hors ligne","42 min"],["14:00","La concentration","Des enchaînements sans rupture pour rester dans ta bulle.","Sans paroles","Fondu 6 s"],["23:10","La nuit","Volume bas et minuteur de sommeil.","Minuteur 30 min","Mode sombre"]];
$('.txt').innerHTML=M.map(m=>`<article><b>${m[0]}</b><h2>${m[1]}</h2><p>${m[2]}</p></article>`).join('');
let cur=-1;function moment(i){cur=i;n=i;t=0;$$('.txt article').forEach((a,j)=>a.classList.toggle('on',i==j));$('.big').textContent=M[i][0];$('.chip.a').textContent=M[i][3];$('.chip.b').textContent=M[i][4];$('.pin').style.setProperty('--mh',T[i][2]);$('.orbit .phone').style.rotate=[-6,4,-3,6][i]+'deg';paint()}
$('.keys').innerHTML='<i></i>'.repeat(70);$('.mix').innerHTML=['Matin','Focus','Route','Soir','Sport','Calme','Fête','Nuit'].map((x,i)=>`<i style="--c:${i*43+20}">${x}</i>`).join('');
const st=$('.stage');st.onpointermove=e=>{const r=st.getBoundingClientRect();st.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*30+'deg')};st.onpointerleave=()=>st.style.setProperty('--ry','0deg');
$('.tape div').textContent='Électro ✦ Soul ✦ Rap ✦ Jazz ✦ Pop ✦ Reggae ✦ Classique ✦ Afro ✦ '.repeat(8);
$$('[data-k]').forEach(r=>r.oninput=()=>eq[r.dataset.k]=+r.value);
let f=0;$('#inv').onclick=()=>{if(f>5)return say('Salon complet pour cette démo.');const a=f*Math.PI/3-Math.PI/2,e=document.createElement('i');e.textContent='LSMAJK'[f];e.style.cssText=`--c:${f*55+20};--tx:${Math.cos(a)*112}px;--ty:${Math.sin(a)*90}px`;$('.disc').append(e);tone(440+f++*60,.4,.08)};
$('.dls').innerHTML=T.map(x=>`<div class="dl"><span class="ring" style="--v:0"></span>${x[1]}</div>`).join('');
$('#dlb').onclick=()=>$$('.ring').forEach((r,i)=>{let v=0;const id=setInterval(()=>{r.style.setProperty('--v',v+=4);if(v>=100){clearInterval(id);if(i==3)$('#dlb').textContent='Démo terminée'}},35+i*25)});
const D=['Marée','Néon','Savane','Pluie','Velours','Comète'],deck=$('.deckc');let k=0,q=0,sx=null;
const cards=()=>deck.innerHTML=[2,1,0].map(j=>`<div class="sw" style="--c:${(q+j)*67%360};transform:translateY(${j*11}px) scale(${1-j*.06})">${D[(q+j)%6]}</div>`).join('');cards();
let busy=false;function swipe(d){if(busy)return;busy=true;const c=deck.lastElementChild;c.style.transform=`translateX(${d*140}%) rotate(${d*18}deg)`;c.style.opacity=0;if(d>0)k++;$('.kept').textContent=k+(k>1?' titres gardés':' titre gardé');setTimeout(()=>{q++;cards();busy=false},300)}
deck.onpointerdown=e=>{sx=e.clientX;deck.setPointerCapture(e.pointerId)};deck.onpointermove=e=>{if(sx!==null)deck.lastElementChild.style.transform=`translateX(${e.clientX-sx}px) rotate(${(e.clientX-sx)/15}deg)`};deck.onpointerup=deck.onpointercancel=e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;Math.abs(d)>60?swipe(Math.sign(d)):cards()};
const P=[["Découverte",0,["Recherche complète","Écoute à plusieurs"],"Commencer"],["Solo",4.99,["Sans publicité","Hors ligne","Égaliseur complet"],"Choisir Solo"],["Tribu",8.99,["Tout Solo","6 comptes","Playlists communes"],"Choisir Tribu"]];
$('.plans').innerHTML=P.map(p=>`<div class="plan"><h3>${p[0]}</h3><strong><span data-m="${p[1]}"></span> <small>/ mois</small></strong><ul>${p[2].map(x=>`<li>${x}</li>`).join('')}</ul><button class="pri" data-info="Offre ${p[0]} : le paiement sera relié ici.">${p[3]}</button></div>`).join('');
function price(y){$$('[data-m]').forEach(e=>{const to=y?e.dataset.m*10/12:+e.dataset.m,from=+e.dataset.v||0,s=performance.now();e.dataset.v=to;const step=now=>{const u=clamp((now-s)/500);e.textContent=(from+(to-from)*u).toFixed(2).replace('.',',')+' €';if(u<1)requestAnimationFrame(step)};step(s)})}price(0);
$$('.plan').forEach(c=>{c.onpointermove=e=>{if(e.pointerType!='mouse')return;const r=c.getBoundingClientRect();c.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`};c.onpointerleave=()=>c.style.transform=''});
[["Onda, c’est quoi ?","Un lecteur de musique qui te suit entre ordinateur et téléphone."],["Est-ce gratuit ?","L’offre Découverte l’est. Les offres payantes ajoutent le hors ligne et plus de confort."],["Sur quels appareils ?","Dans le navigateur d’abord, puis en applications."],["Puis-je écouter sans réseau ?","Pas encore : c’est prévu pour les formules payantes."],["Comment résilier ?","Depuis ton compte, à tout moment."],["Quand arrive l’application ?","Elle est en préparation."]].forEach(([a,b])=>$('#faq').insertAdjacentHTML('beforeend',`<details><summary>${a}</summary><p>${b}</p></details>`));
const say=m=>{$('dialog p').textContent=m;$('dialog').showModal()};
const nav=$('nav'),menu=o=>{nav.classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o)};
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b||b.id!='burger')menu(false);if(!b)return;const d=b.dataset;
if(b.id=='burger')menu(!nav.classList.contains('open'));
if(b.id=='demo')set(true);else if(b.id=='snd'||b.classList.contains('pp'))set(!on);
if(d.go){n=(n+ +d.go+4)%4;t=0;paint()}
if(d.info)say(d.info);
if(d.sw)swipe(+d.sw);
if(d.y){price(+d.y);$$('[data-y]').forEach(x=>x.classList.toggle('pri',x==b))}});
function scroll(){const y=scrollY,H=innerHeight,prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-H))};
$('header').style.setProperty('--s',y/(root.scrollHeight-H));$('.lap').style.setProperty('--p',Math.min(1,.5+y/300));st.style.translate=`0 ${Math.min(y,800)*.1}px`;$('.tape div').style.setProperty('--x',-y*.25+'px');
const day=$('.day'),r=day.getBoundingClientRect(),p=prog(day);if(r.top<H&&r.bottom>0){const i=Math.min(3,Math.floor(p*4));if(i!==cur)moment(i);$$('.chip').forEach((c,j)=>c.style.setProperty('--y',((p*4%1)-.5)*(j?-60:60)+'px'))}
const tr=$('.track');const u=prog($('.hz'))*3,j=Math.floor(u),m=clamp((u-j-.3)/.4);tr.style.setProperty('--x',-(j+m*m*(3-2*m))/3*Math.max(0,tr.offsetWidth-root.clientWidth)+'px');
$$('[data-p]').forEach(e=>{const b=e.getBoundingClientRect();e.style.setProperty('--p',clamp((H-b.top)/Math.min(b.height,H*.8)))});
$$('nav a').forEach(a=>{const b=$(a.getAttribute('href')).getBoundingClientRect();a.classList.toggle('on',b.top<H/2&&b.bottom>H/2)})}
moment(0);let _sr=0;addEventListener('scroll',()=>_sr||(_sr=requestAnimationFrame(()=>{_sr=0;scroll()})),{passive:true});addEventListener('resize',scroll);scroll();
