(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],h=$('#paroles h2');h.textContent=h.textContent;h.classList.add('kl');
$('.card2').insertAdjacentHTML('beforeend','<i class="th"></i>');$('#paroles .ln').insertAdjacentHTML('beforebegin','<p class="tp"><b>Touche une ligne pour t’y rendre.</b> Les paroles défilent avec le titre.</p>');
$$('.kl').forEach((l,i)=>l.onclick=()=>window.K=i);
const b=$('#final .row .pri');b.textContent='Continuer avec Google';b.dataset.info='La connexion Google sera active quand Supabase sera configuré.';
b.insertAdjacentHTML('afterend','<button class="disc" aria-label="Continuer avec Discord" data-info="La connexion Discord sera active quand Supabase sera configuré."></button>');
setInterval(()=>{const c=COVERS[(typeof n=='number'?n:0)%8],bg=`linear-gradient(155deg,${c.a},${c.b})`,t=$('.th');$('#paroles').style.setProperty('--tc',c.a);t.style.background=$('.fl button').style.background=bg;t.textContent=c.title},700)})();
