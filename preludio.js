(function(){'use strict';
const nav=document.getElementById('memorias-nav');
if(!nav||document.getElementById('cp-dialog')||!window.CantinhoPrelude||!window.CantinhoArt)return;
const dialog=document.createElement('dialog');dialog.id='cp-dialog';dialog.setAttribute('aria-labelledby','cp-title');
dialog.innerHTML=`
<header class="cp-top"><span class="cp-brand"><span aria-hidden="true">✧</span> NOSSO CANTINHO <b>·</b> CINEMA</span><button class="cp-close" type="button" aria-label="Fechar surpresa"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
<div class="cp-body">
<section id="cp-lock">
 <div class="cp-lock-glow" aria-hidden="true">✧</div><span class="cp-kicker">UMA SURPRESA PARA VOCÊ</span>
 <h2 id="cp-title">Surpresa secreta</h2><p>Tem uma parte do nosso cantinho que eu guardei só para esse momento. Uma palavrinha, e você descobre.</p>
 <form id="cp-form"><label for="cp-code">Palavra secreta</label><input id="cp-code" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16"><button class="cp-primary" type="submit">Descobrir a surpresa <span aria-hidden="true">→</span></button><p id="cp-error" role="status"></p></form>
</section>
<section id="cp-story" hidden aria-labelledby="cp-story-title">
 <span class="cp-kicker" id="cp-step">01 / 04</span><h2 id="cp-story-title">A noite começa aqui.</h2><p id="cp-story-copy" class="cp-story-copy">Espera um pouquinho. Até uma estrela quis vir participar desta surpresa.</p>
 <div class="cp-stage-wrap"><canvas id="cp-stage" width="720" height="760" role="img" aria-label="Árvore em caracteres e estrelas"></canvas>
 <button id="cp-gift" class="cp-art-hit cp-gift-hit" type="button" aria-label="Abrir presente vermelho" hidden><span class="cp-hit-label">ABRIR PRESENTE</span></button>
 <button id="cp-bouquet" class="cp-art-hit cp-bouquet-hit" type="button" aria-label="Receber o buquê de flores azuis" hidden><span class="cp-hit-label">PEGAR BUQUÊ</span></button>
 <button id="cp-ticket" class="cp-art-hit cp-ticket-hit" type="button" aria-label="Pegar ingresso de cinema" hidden><span class="cp-hit-label">PEGAR INGRESSO</span></button>
 </div>
 <button id="cp-hand" class="cp-primary" type="button" hidden>Entregar ingresso ao Jarvis <span aria-hidden="true">→</span></button>
 <p id="cp-hint" class="cp-hint" role="status"></p>
 <div class="cp-progress" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
</section>
<section id="cp-room" hidden aria-labelledby="cp-room-title">
 <span class="cp-kicker">SESSÃO ESPECIAL · 2 LUGARES</span><h2 id="cp-room-title">Nosso cinema</h2>
 <div class="cp-orientation"><span aria-hidden="true" class="cp-phone">▯</span><span>Para aproveitar melhor, vire o celular de lado e toque em <strong>Ampliar</strong>.</span></div>
 <div class="cp-theatre">
  <div class="cp-theatre-lights" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
  <div class="cp-curtains" aria-hidden="true"></div>
  <div class="cp-screen"><video id="cp-film" controls playsinline preload="none" aria-label="Nosso filme de memórias"><track id="cp-captions" kind="captions" srclang="pt-BR" label="Português (Brasil)">Seu navegador não consegue reproduzir o vídeo.</video></div>
  <div class="cp-auditorium" aria-hidden="true"><div class="cp-seats cp-seats-back"><i></i><i></i><i></i><i></i><i></i></div><div class="cp-seats cp-seats-front"><i></i><i></i><i></i><i></i><i></i></div><div class="cp-audience" hidden><div class="cp-person"><span class="cp-arm"></span><span class="cp-pop"></span></div></div></div>
 </div>
 <p id="cp-media-status" role="status">Quando estiver pronta, aperta o play. Espero que, vendo tudo de novo, você sinta um pouquinho do que eu senti.</p>
 <div class="cp-room-tools"><button id="cp-fullscreen" class="cp-primary" type="button"><svg height="18" width="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg> Ampliar</button><button id="cp-toggle" class="cp-secondary" type="button" aria-pressed="false">Ligar plateia</button><button id="cp-media-retry" class="cp-secondary" type="button" hidden>Tentar novamente</button></div>
 <button id="cp-back" class="cp-text-button" type="button">← Rever a entrada do cinema</button>
</section>
<footer class="cp-credit">Arte original em caracteres · inspiração: @get.awestro, @aml__dot, @heidi.ascii e @diamondart.dev</footer>
</div>`;
document.body.append(dialog);
const q=s=>dialog.querySelector(s),state=CantinhoPrelude.flow(),film=q('#cp-film'),media=CantinhoPrelude.mediaController(film,q('#cp-captions')),art=CantinhoArt.create(q('#cp-stage'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),status=q('#cp-media-status'),retry=q('#cp-media-retry');
function link(id,text){let a=document.createElement('a');a.href='#'+id;a.id=id;a.textContent=text;nav.append(a);return a}
const pre=link('cp-prelude','Surpresa secreta'),cine=link('cp-cinema','Cinema');cine.hidden=true;
let opener=null,audience=false,phase='',elapsed=0,last=0,raf=0,lastDraw=0,expanded=false;
const story={
 tree:['01 / 04','A noite começa aqui.','Uma estrela está vindo de longe. Vamos ver onde ela vai parar?','A árvore está sendo criada, letra por letra.','Árvore de Natal em formação'],
 gift:['01 / 04','Para você, amor da minha vida','A estrela encontrou seu lugar, e tem algo ali embaixo esperando por você. Parece que não consegue ficar quieto, kkk.','Toque no presente vermelho.','Árvore pronta e presente vermelho que pula'],
 cat:['02 / 04','Olha quem veio…','Eu tinha um ajudante bem pequenininho para entregar essa surpresa. Olha só quem resolveu sair da caixa!','Espere o gatinho terminar de sair da caixa.','Gato cinza com laço vermelho saindo do presente'],
 bouquet:['02 / 04','Flores que não murcham','Flores azuis, porque eu adoro lembrar das pequenas coisas que fazem você feliz. Estas são para guardar para sempre.','Toque no buquê para recebê-lo.','Gato em caracteres oferecendo flores azuis'],
 ticketOffer:['03 / 04','Mais uma surpresa','O gatinho ainda está escondendo uma coisa. Calma, ele fez questão de entregar pessoalmente.','Ele está preparando o seu ingresso.','Gato trazendo ingresso'],
 ticket:['03 / 04','Um convite só nosso','Dois lugares, um filme e um monte de momentos nossos. Tem risada, abraço e tudo aquilo que merece ser lembrado.','Pegue o ingresso para ir ao cinema.','Gatinho segurando ingresso dourado'],
 lobby:['04 / 04','Chegamos ao cinema','A sessão é nossa. Até o Jarvis ficou responsável por conferir o nosso ingresso. Que privilégio, né?','Entregue seu ingresso para entrar.','Fachada de cinema e Jarvis na bilheteria'],
 admission:['04 / 04','Ingresso em validação…','Daqui a pouco as luzes ficam baixinhas. O que vem depois é um pedacinho de tudo que vivemos.','Boa sessão!','Animação de entrega do ingresso a Jarvis e entrada do casal']
};
function syncMedia(){media.sync(state.get(),dialog.open&&!document.hidden)}
function send(ev,val){state.send(ev,val);render()}
function stopFrame(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function loop(ts){
 raf=0;if(!dialog.open||document.hidden||dialog.getAttribute('data-phase')==='locked'||state.get()==='room')return;
 let dt=last?Math.min(.12,Math.max(0,(ts-last)/1000)):0;last=ts;elapsed+=dt;
 let s=state.get();let done=CantinhoPrelude.stageReady(s,elapsed)||reduced.matches&&Object.hasOwn(CantinhoPrelude.durations,s);
 if(ts-lastDraw>=33||lastDraw===0||done){art.draw(s,elapsed,reduced.matches);lastDraw=ts}
 if(done){
   const events={tree:'treeReady',cat:'catReady',ticketOffer:'ticketReady',admission:'admitted'};send(events[s]);return
 }
 raf=requestAnimationFrame(loop)
}
function startFrame(){if(!dialog.open||document.hidden||state.get()==='locked'||state.get()==='room')return;if(!raf){last=0;lastDraw=0;art.draw(state.get(),elapsed,reduced.matches);raf=requestAnimationFrame(loop)}}
function roomMusic(){document.dispatchEvent(new Event('cantinho-cinema-active'))}
function render(){
 let s=state.get(),changed=s!==phase;if(changed){phase=s;elapsed=0;last=0;lastDraw=0;stopFrame()}
 dialog.dataset.phase=s;dialog.classList.toggle('cp-room-mode',s==='room');dialog.setAttribute('aria-labelledby',s==='locked'?'cp-title':s==='room'?'cp-room-title':'cp-story-title');
 q('#cp-lock').hidden=s!=='locked';q('#cp-story').hidden=s==='locked'||s==='room';q('#cp-room').hidden=s!=='room';
 cine.hidden=!state.hasTicket();
 if(story[s]){let [step,title,copy,hint,aria]=story[s];q('#cp-step').textContent=step;q('#cp-story-title').textContent=title;q('#cp-story-copy').textContent=copy;q('#cp-hint').textContent=hint;q('#cp-stage').setAttribute('aria-label',aria);
  dialog.querySelectorAll('.cp-progress i').forEach((a,i)=>a.classList.toggle('is-current',i<Number(step.slice(0,2))));
 }
 q('#cp-gift').hidden=s!=='gift';q('#cp-bouquet').hidden=s!=='bouquet';q('#cp-ticket').hidden=s!=='ticket';q('#cp-hand').hidden=s!=='lobby';
 q('.cp-audience').hidden=!audience;q('#cp-toggle').setAttribute('aria-pressed',String(audience));q('#cp-toggle').textContent=audience?'Desligar plateia':'Ligar plateia';
 if(s==='room'){stopFrame();if(changed){roomMusic();q('#cp-fullscreen').focus({preventScroll:true})}}
 if(changed&&dialog.open&&['gift','bouquet','ticket','lobby'].includes(s)){let el={'gift':'#cp-gift','bouquet':'#cp-bouquet','ticket':'#cp-ticket','lobby':'#cp-hand'}[s];q(el).focus({preventScroll:true})}
 if(s!=='room'&&expanded){dialog.classList.remove('cp-expanded');expanded=false}
 syncMedia();startFrame();
}
function open(a){opener=a;state.send(a===cine?'cinema':'prelude');if(!dialog.open)dialog.showModal();render();q('.cp-close').focus({preventScroll:true})}
for(const a of [pre,cine])a.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open(a)},true);
q('.cp-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{stopFrame();syncMedia();dialog.classList.remove('cp-expanded');expanded=false;opener?.focus({preventScroll:true})});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrame();else startFrame();syncMedia()});
document.addEventListener('memorias-view-change',e=>{if(e.detail?.view!=='continuation'&&dialog.open){dialog.close();stopFrame();syncMedia()}});
q('#cp-form').addEventListener('submit',e=>{e.preventDefault();const ok=CantinhoPrelude.valid(q('#cp-code').value);if(!ok){q('#cp-error').textContent='Quase! Tente outra vez.';return}q('#cp-error').textContent='';q('#cp-code').value='';q('#cp-code').blur();send('unlock','BELOA');q('.cp-close').focus({preventScroll:true})});
q('#cp-gift').addEventListener('click',()=>send('gift'));
q('#cp-bouquet').addEventListener('click',()=>send('bouquet'));
q('#cp-ticket').addEventListener('click',()=>send('acceptTicket'));
q('#cp-hand').addEventListener('click',()=>send('handOver'));
q('#cp-back').addEventListener('click',()=>send('prelude'));
q('#cp-toggle').addEventListener('click',()=>{audience=!audience;render()});
film.addEventListener('play',roomMusic);
film.addEventListener('error',()=>{status.textContent='Não consegui carregar o filme. Confira a conexão e tente novamente.';retry.hidden=false});
film.addEventListener('loadedmetadata',()=>{status.textContent='Boa sessão, meu amor. Que o filme te faça sorrir, lembrar e sentir o quanto esses dias significam pra mim. ♡';retry.hidden=true});
retry.addEventListener('click',()=>{if(media.retry()){retry.hidden=true;status.textContent='Carregando o filme…'}});
function expandFallback(){expanded=!expanded;dialog.classList.toggle('cp-expanded',expanded);q('#cp-fullscreen').textContent=expanded?'Reduzir':'Ampliar';if(expanded)film.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'})}
q('#cp-fullscreen').addEventListener('click',()=>{
 if(state.get()!=='room')return;roomMusic();
 try{
  if(typeof film.webkitEnterFullscreen==='function'&&film.webkitSupportsFullscreen){film.webkitEnterFullscreen();return}
  if(typeof film.requestFullscreen==='function'&&document.fullscreenEnabled){const request=film.requestFullscreen();if(request?.catch)request.catch(expandFallback);return}
 }catch{}
 expandFallback()
});
render();
})();
