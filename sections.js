(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const duo=$('#jam .duo');duo.innerHTML=$('#lecteur .duo').innerHTML;duo.inert=true;
const r=$('#prix input'),eur=v=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:v%1?2:0});
const upd=()=>{const m=$$('.plan:not([hidden]) [data-m]').map(e=>+e.dataset.m),o=m.length?Math.min(...m):0,v=+r.value;$('.huge').textContent=eur(o);const a=[v*12,v*60,o*60];$$('#prix dd').forEach((e,i)=>{const s=eur(a[i]);if(e.textContent!=s){e.textContent=s;e.animate([{translate:'0 80%',opacity:0},{translate:'0 0',opacity:1}],250)}})};
r.oninput=upd;upd();new IntersectionObserver(upd).observe($('#prix'));
const p=$('.piano');p.innerHTML=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24].map((s,i)=>`<button data-f="${s}" aria-label="Note ${i+1}">${[0,1,3,4,5,7,8,10,11,12].includes(i)?`<i data-f="${s+1}"></i>`:''}</button>`).join('');
p.onclick=e=>{const k=e.target.closest('[data-f]');if(!k)return;tone(262*2**(k.dataset.f/12),.5,.08);k.classList.add('lit');setTimeout(()=>k.classList.remove('lit'),250)}})();
document.body.insertAdjacentHTML('beforeend','<div class="fl"><button aria-label="Lecture ou pause">▶</button><span><b class="t"></b><br><small class="a"></small></span></div>');document.querySelector('.fl button').onclick=()=>document.querySelector('.front .pp').click();paint();
