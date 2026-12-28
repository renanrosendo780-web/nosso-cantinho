(function(){'use strict';
const nav=document.querySelector('.cabecalho nav');if(!nav||document.getElementById('cp-dialog'))return;
const root=document.createElement('dialog');root.id='cp-dialog';root.setAttribute('aria-labelledby','cp-title');
root.innerHTML=`<button class="cp-close" type="button" aria-label="Fechar">×</button><div class="cp-body">
<div id="cp-lock"><span class="cp-kicker">✦ Um segredo só nosso ✦</span><h2 id="cp-title">Prelúdio secreto</h2><p>Tem um presente te esperando.<br>Você sabe a palavrinha?</p><form id="cp-form"><label class="cp-small" for="cp-code">Palavra secreta</label><input type="text" id="cp-code" autocomplete="off" maxlength="16"><button type="submit">Descobrir a surpresa</button><p id="cp-error" role="status"></p></form></div>
<div id="cp-reveal" hidden><span class="cp-kicker">✦  Uma noite especial  ✦</span><h2 id="cp-reveal-title">Uma surpresa pra você</h2><p>O presente está debaixo da árvore…</p><canvas class="cp-art" id="natal-arvore" width="840" height="600" role="img" aria-label="Árvore em caracteres verdes e dourados girando na neve."></canvas><pre id="natal-arvore-fallback" hidden>    ★
   /+\\
  /_*_\\
 /+._+_\\
    ||</pre><div class="cp-tree-tools"><button id="natal-arvore-pausa" type="button">Pausar árvore</button><button id="natal-giro" type="button">↶ Inverter giro</button></div>
<div class="cp-package"><div class="cp-cat"><canvas id="cp-cat-head" width="384" height="220" role="img" aria-label="Gatinho cinza com laço vermelho"></canvas></div><button type="button" class="cp-gift" aria-label="Abrir presente"><span class="cp-lid"> ==={✦}=== </span><div class="cp-boxbody"><pre>+---+---+---+---+
|:::|   |:::|:::|
|:::|   |:::|:::|
+---+---+---+---+</pre></div></button><span class="cp-paw" hidden aria-hidden="true">:^:</span><button class="cp-offer" type="button" hidden>PEGAR<br>INGRESSO ✦</button></div>
<p>Pra você, amor da minha vida.</p><p class="cp-small" id="cp-hint" role="status">Toque no presente.</p></div>
<div id="cp-ticket" hidden><span class="cp-kicker">✦ O pequeno vigia tem um convite! ✦</span><div class="cp-ticket"><span class="cp-kicker">NOSSO CANTINHO • ADMISSÃO ESPECIAL</span><div class="cp-rule"></div><h2 id="cp-ticket-title">Ingresso de cinema</h2><p>Para a pessoa que tornou minha vida um filme bonito.</p><p>Uma sessão só nossa. ♡</p><span aria-hidden="true">▌▌▐▌▐▐▌▐▌▌▐▐▌</span></div><button type="button" id="cp-enter">Entrar no Cinema →</button></div>
<div id="cp-room" hidden><span class="cp-kicker">✦ Uma sessão só nossa ✦</span><h2 id="cp-room-title">Cinema</h2><div class="cp-screen"><video id="cp-film" controls playsinline preload="none" aria-label="Nosso filme de memórias"><track id="cp-captions" kind="captions" srclang="pt-BR" label="Português (Brasil)">Seu navegador não consegue reproduzir o vídeo.</video></div><p id="cp-media-status" role="status">Toque em reproduzir quando estiver pronta.</p><button type="button" id="cp-media-retry" hidden>Tentar carregar novamente</button><div class="cp-audience" hidden aria-label="Silhueta assistindo e comendo pipoca"><div class="cp-person"><span class="cp-arm"></span><span class="cp-pop"></span></div></div><button id="cp-toggle" type="button" aria-pressed="false">Ligar cinema</button><button id="cp-back" type="button">Rever ingresso</button><p class="cp-small">8min31 • uma história nossa. O filme toca apenas quando você apertar reproduzir.</p></div>
<div class="cp-rule"></div><p class="cp-small">Arte original do Nosso Cantinho · inspiração visual: @heidi.ascii e @dwcminh.ascii.</p></div>`;
document.body.append(root);
const state=CantinhoPrelude.flow(), q=s=>root.querySelector(s);
function add(id,txt){const a=document.createElement('a');a.href='#'+id;a.id=id;a.textContent=txt;nav.append(a);return a}
const prev=add('cp-prelude','Prelúdio secreto'),cine=add('cp-cinema','Cinema');cine.hidden=true;
let audience=false,opener=null;
const film=q('#cp-film'), media=CantinhoPrelude.mediaController(film,q('#cp-captions'));
const status=q('#cp-media-status'),retry=q('#cp-media-retry');
film.addEventListener('play',()=>document.dispatchEvent(new Event('cantinho-cinema-active')));
film.addEventListener('error',()=>{status.textContent='Não consegui carregar o filme. Confira a internet e tente novamente.';retry.hidden=false;});
film.addEventListener('loadedmetadata',()=>{status.textContent='Tudo pronto. Bom filme ♡';retry.hidden=true;});
retry.addEventListener('click',()=>{if(media.retry()){retry.hidden=true;status.textContent='Carregando o filme…';}});
function syncMedia(){media.sync(state.get(),root.open&&document.visibilityState!=='hidden')}
document.addEventListener('visibilitychange',syncMedia);
function render(){const s=state.get();if(s==='cinema')root.setAttribute('aria-labelledby','cp-room-title');else if(s==='ticket')root.setAttribute('aria-labelledby','cp-ticket-title');else if(s==='tree'||s==='gift')root.setAttribute('aria-labelledby','cp-reveal-title');else root.setAttribute('aria-labelledby','cp-title');q('#cp-lock').hidden=s!=='locked';q('#cp-reveal').hidden=!['tree','gift'].includes(s);q('#cp-ticket').hidden=s!=='ticket';q('#cp-room').hidden=s!=='cinema';q('.cp-package').classList.toggle('cp-open',s==='gift');q('.cp-paw').hidden=s!=='gift';q('.cp-offer').hidden=s!=='gift';q('.cp-gift').setAttribute('aria-disabled',String(s==='gift'));q('#cp-hint').textContent=s==='gift'?'O gatinho trouxe um ingresso. Pegue!':'Toque no presente.';cine.hidden=!state.hasTicket();q('.cp-audience').hidden=!audience;q('#cp-toggle').textContent=audience?'Desligar cinema':'Ligar cinema';q('#cp-toggle').setAttribute('aria-pressed',String(audience));syncMedia();}
function open(c){opener=c;state.send(c===cine?'cinema':'prelude');render();if(!root.open)root.showModal();syncMedia();if(state.get()==='cinema')document.dispatchEvent(new Event('cantinho-cinema-active'));if(state.get()==='locked')q('#cp-code').focus();else q('.cp-close').focus()}
for(const a of [prev,cine])a.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open(a)},true);
q('.cp-close').addEventListener('click',()=>root.close());root.addEventListener('close',()=>{syncMedia();opener?.focus()});
q('#cp-form').addEventListener('submit',e=>{e.preventDefault();const ok=CantinhoPrelude.valid(q('#cp-code').value);if(!ok){q('#cp-error').textContent='Quase! Tente a nossa palavrinha de novo.';return;}q('#cp-error').textContent='';q('#cp-code').value='';state.send('unlock','BELOA');render();q('.cp-gift').focus()});
q('.cp-gift').addEventListener('click',()=>{if(state.get()!=='tree')return;state.send('gift');render();q('.cp-offer').focus()});
q('.cp-offer').addEventListener('click',()=>{if(state.get()!=='gift')return;state.send('ticket');render();q('#cp-enter').focus()});
q('#cp-enter').addEventListener('click',()=>{state.send('cinema');render();document.dispatchEvent(new Event('cantinho-cinema-active'));q('#cp-toggle').focus()});
q('#cp-back').addEventListener('click',()=>{state.send('prelude');render();q('#cp-enter').focus()});
q('#cp-toggle').addEventListener('click',()=>{audience=!audience;render()});
render();
})();
