(function(root){
 "use strict";
 const views=Object.freeze(['original','cover','index','continuation']);
 function nextView(current,event){
  if(!views.includes(current))return 'original';
  if(event==='book')return 'cover';
  if(event==='open'&&current==='cover')return 'index';
  if(event==='close'&&current==='index')return 'cover';
  if(event==='first'&&current==='index')return 'original';
  if(event==='second'&&current==='index')return 'continuation';
  if(event==='back'&&current==='continuation')return 'index';
  if(event==='original-link')return 'original';
  return current;
 }
 function drawProgress(top,height,reduced=false){
  if(reduced||!Number.isFinite(top)||!Number.isFinite(height)||height<=0)return 1;
  return Math.min(1,Math.max(0,(height*.88-top)/(height*.53)));
 }
 function swipeDirection(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<60||Math.abs(dx)<1.35*Math.abs(dy))return null;
  return dx<0?'next':'prev';
 }
 function mount(doc,win){
  const $=id=>doc.getElementById(id);
  const main=$('conteudo'),book=$('livro'),cover=$('memorias-capa'),index=$('livro-indice'),second=$('memorias-segunda'),reader=$('livro-leitura'),memories=$('livro-leitura-3'),notes=$('bilhetes'),extras=$('memorias-extras'),open=$('memorias-abrir'),menu=$('livro-menu');
  if([main,book,cover,index,second,reader,memories,notes,open,menu].some(x=>!x))return null;
  const prevHidden=new Map();
  const orig=Array.from(main.children).filter(el=>el!==book&&el!==notes&&el!==extras&&!el.classList.contains('cabecalho'));
  const start=$('inicio');if(start)orig.unshift(start);
  for(const el of orig){prevHidden.set(el,el.hidden);el.setAttribute('data-memoria-original','')}
  let current='original',opening=0,epoch=0,waiting=false;
  const reduced=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const scroll=(el,block='start')=>el?.scrollIntoView({behavior:reduced()?'auto':'smooth',block});
  function animate(el,cls){
   const token=++epoch;if(!el)return;el.classList.remove(cls);
   if(!reduced())win.requestAnimationFrame(()=>{if(epoch===token&&!el.hidden)el.classList.add(cls)});
  }
  function updateDrawings(){
   waiting=false;if(current!=='continuation')return;
   memories.classList.add('livro-rabiscos-ativos');
   for(const scene of memories.querySelectorAll('.livro-cena')){
    const doodle=scene.querySelector('.livro-rabisco'),photo=scene.querySelector('.livro-cena-foto');
    if(!doodle||!photo)continue;
    scene.style.setProperty('--rabisco-progresso',String(drawProgress(doodle.getBoundingClientRect().top,win.innerHeight,reduced())));
    scene.style.setProperty('--foto-opacidade',String(.45+.55*drawProgress(photo.getBoundingClientRect().top,win.innerHeight,reduced())));
   }
  }
  function scheduleDraw(){if(current==='continuation'&&!waiting){waiting=true;win.requestAnimationFrame(updateDrawings)}}
  function cancelOpen(){if(opening){win.clearTimeout(opening);opening=0}open.classList.remove('memorias-abrindo')}
  function render(view,{move=true,focus=true,motion=true}={}){
   cancelOpen();current=view;doc.documentElement.dataset.memoriaView=view;
   for(const el of orig)el.hidden=view==='original'?prevHidden.get(el):true;
   book.hidden=view==='original';cover.hidden=view!=='cover';index.hidden=view!=='index';
   book.setAttribute('aria-labelledby',view==='cover'?'memorias-capa-titulo':view==='continuation'?'memorias-segunda-titulo':'livro-titulo');
   second.hidden=view!=='continuation';reader.hidden=view!=='continuation';memories.hidden=view!=='continuation';notes.hidden=view!=='continuation';if(extras)extras.hidden=view!=='continuation';
   if(typeof win.CustomEvent==='function')doc.dispatchEvent?.(new win.CustomEvent('memorias-view-change',{detail:{view}}));
   menu.classList.toggle('ativo',view!=='original');if(view==='original')menu.removeAttribute('aria-current');else menu.setAttribute('aria-current','page');
   if(view==='continuation'){if(motion)animate(reader,'livro-turn-in');scheduleDraw()}
   if(view==='index'&&motion)animate(index,'memorias-indice-entra');
   if(!move)return;
   const target=view==='original'?(start||main):book;scroll(target);
   const focusTarget=view==='original'?$('botao-historia'):view==='cover'?open:view==='index'?$('livro-titulo'):$('memorias-segunda-titulo');
   if(focus)focusTarget?.focus({preventScroll:true});
  }
  function transition(event,opts){const next=nextView(current,event);if(next!==current||event==='book')render(next,opts)}
  function bind(id,event){$(id)?.addEventListener('click',e=>{e.preventDefault();transition(event)})}
  bind('livro-proxima','book');bind('memorias-fechar','close');bind('memorias-original','first');bind('memorias-novo','second');bind('memorias-voltar','back');
  open.addEventListener('click',()=>{if(current!=='cover'||opening)return;if(reduced()){transition('open');return}open.classList.add('memorias-abrindo');opening=win.setTimeout(()=>{opening=0;transition('open')},530)});
  menu.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation?.();transition('book')},true);
  for(const a of main.querySelectorAll('.cabecalho nav a[href^="#"]')){
   if(a===menu)continue;
   a.addEventListener('click',()=>{if(current!=='original')render('original',{move:false,focus:false,motion:false})},true);
  }
  const local=$('memorias-nav');
  local?.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#"]');if(!a||current!=='continuation')return;
   const href=a.getAttribute('href');if(!['#livro-leitura','#livro-leitura-3','#memorias-extras','#bilhetes'].includes(href))return;
   e.preventDefault();scroll($(href.slice(1)));
  });
  $('livro-proximo-3')?.addEventListener('click',()=>scroll(memories));
  $('livro-fim')?.addEventListener('click',()=>scroll(notes));
  function jump(id,pattern){
   if(current!=='continuation'||!pattern.test(id))return;
   const target=$(id);if(!target||!memories.contains(target))return;scroll(target);target.focus({preventScroll:true});
  }
  for(const btn of memories.querySelectorAll('[data-livro-cena]'))btn.addEventListener('click',()=>jump(btn.getAttribute('data-livro-cena'),/^cena-(0[3-9]|10)-[1-4]$/));
  for(const btn of memories.querySelectorAll('[data-livro-dia]'))btn.addEventListener('click',()=>jump(btn.getAttribute('data-livro-dia'),/^dia-(0[3-9]|10)$/));
  // Deliberate horizontal page-turn gestures; never hijack vertical reading or controls.
  let pull=null;
  book.addEventListener('pointerdown',e=>{if(!e.isPrimary||!['touch','pen'].includes(e.pointerType)||e.target.closest?.('a,button,input,textarea,select'))return;pull={id:e.pointerId,x:e.clientX,y:e.clientY}});
  book.addEventListener('pointercancel',()=>{pull=null});
  book.addEventListener('pointerup',e=>{
   if(!pull||pull.id!==e.pointerId)return;const dir=swipeDirection(e.clientX-pull.x,e.clientY-pull.y);pull=null;
   if(dir==='prev'&&current==='continuation')transition('back');
   else if(dir==='prev'&&current==='index')transition('close');
   else if(dir==='next'&&current==='cover')transition('open');
  });
  win.addEventListener?.('scroll',scheduleDraw,{passive:true});win.addEventListener?.('resize',scheduleDraw,{passive:true});
  render('original',{move:false,focus:false,motion:false});
  return Object.freeze({state:()=>current});
 }
 const api={mount,nextView,drawProgress,swipeDirection};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this);
