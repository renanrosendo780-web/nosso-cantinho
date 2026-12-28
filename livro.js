(function(root){
 "use strict";
 const views=Object.freeze(['original','cover','index','continuation']);
 const pages=Object.freeze([
  {id:'livro-leitura',name:'O primeiro buquê',group:'buque'},
  {id:'dia-03',name:'16 de setembro',group:'lembrancas'},
  {id:'dia-05',name:'18 de setembro',group:'lembrancas'},
  {id:'dia-06',name:'2 de novembro',group:'lembrancas'},
  {id:'dia-07',name:'19 de novembro',group:'lembrancas'},
  {id:'dia-08',name:'29 de novembro',group:'lembrancas'},
  {id:'dia-09',name:'15 de dezembro',group:'lembrancas'},
  {id:'dia-10',name:'20 de dezembro',group:'lembrancas'},
  {id:'dia-04',name:'25 de dezembro',group:'lembrancas'},
  {id:'memorias-extras',name:'Descobertas',group:'extras'},
  {id:'bilhetes',name:'Bilhetes',group:'bilhetes'}
 ]);
 function nextView(current,event){
  if(!views.includes(current))return 'original';
  if(event==='book')return 'cover';
  if(event==='open'&&current==='cover')return 'index';
  if(event==='close'&&current==='index')return 'cover';
  if(event==='first'&&current==='index')return 'original';
  if(event==='second'&&current==='index')return 'continuation';
  if(event==='back'&&current==='continuation')return 'index';
  if(event==='original-link')return 'original';return current;
 }
 function nextPage(i,dir){return Math.max(0,Math.min(pages.length-1,i+(dir==='prev'?-1:dir==='next'?1:0)))}
 function pageFor(id){const i=pages.findIndex(p=>p.id===id);return i<0?null:i}
 function boundedViewportY(y,documentHeight,viewportHeight){return Math.max(0,Math.min(Number.isFinite(y)?y:0,Math.max(0,(Number(documentHeight)||0)-(Number(viewportHeight)||0))))}
 function drawProgress(top,height,reduced=false){
  if(reduced||!Number.isFinite(top)||!Number.isFinite(height)||height<=0)return 1;
  return Math.min(1,Math.max(0,(height*.88-top)/(height*.53)));
 }
 function swipeDirection(dx,dy,width=390){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<Math.max(48,Math.min(78,width*.16))||Math.abs(dx)<1.35*Math.abs(dy))return null;
  return dx<0?'next':'prev';
 }
 function gestureAxis(dx,dy){if(Math.hypot(dx,dy)<10)return null;return Math.abs(dx)>Math.abs(dy)*1.35?'x':'y'}
 function dragProgress(dx,width=390){return Math.max(-1,Math.min(1,dx/Math.max(80,width*.60)))}
 function mount(doc,win){
  const $=id=>doc.getElementById(id);
  const main=$('conteudo'),book=$('livro'),cover=$('memorias-capa'),index=$('livro-indice'),second=$('memorias-segunda'),reader=$('livro-leitura'),memories=$('livro-leitura-3'),notes=$('bilhetes'),extras=$('memorias-extras'),open=$('memorias-abrir'),menu=$('livro-menu');
  const originalNav=$('memorias-nav-original'),local=$('memorias-nav'),coverNav=$('memorias-nav-capa'),controls=$('memorias-page-controls'),prev=$('memorias-prev'),next=$('memorias-next'),grip=$('memorias-turn-grip');
  if([main,book,cover,index,second,reader,memories,notes,extras,open,menu,originalNav,local,coverNav,controls,prev,next,grip].some(x=>!x))return null;
  const leaves=pages.map(p=>$(p.id));if(leaves.some(x=>!x))return null;
  const orig=Array.from(main.children).filter(el=>el!==book&&el!==notes&&el!==extras&&!el.classList.contains('cabecalho'));
  const start=$('inicio');if(start)orig.unshift(start);
  const prevHidden=new Map();for(const el of orig){prevHidden.set(el,el.hidden);el.setAttribute('data-memoria-original','')}
  const pageTitles={buque:'memorias-buque-menu',lembrancas:'memorias-lembrancas-menu',extras:'memorias-extras-menu',bilhetes:'bilhetes-menu'};
  let current='original',position=0,opening=0,turning=0,epoch=0,waiting=false,pull=null,skipGripClick=false,peek=null,peekHost=null,peekIndex=-1;
  const reduced=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const scroll=(el,block='start',instant=false)=>el?.scrollIntoView({behavior:instant||reduced()?'auto':'smooth',block});
  function event(name,detail){if(typeof win.CustomEvent==='function')doc.dispatchEvent?.(new win.CustomEvent(name,{detail}))}
  function animate(el,cls){const token=++epoch;if(!el)return;el.classList.remove(cls);if(!reduced())win.requestAnimationFrame(()=>{if(epoch===token&&!el.hidden)el.classList.add(cls)})}
  function updateDrawings(){waiting=false;if(current!=='continuation'||pages[position].group!=='lembrancas')return;
   memories.classList.add('livro-rabiscos-ativos');
   for(const scene of leaves[position].querySelectorAll('.livro-cena')){
    const doodle=scene.querySelector('.livro-rabisco'),photo=scene.querySelector('.livro-cena-foto');if(!doodle||!photo)continue;
    scene.style.setProperty('--rabisco-progresso',String(drawProgress(doodle.getBoundingClientRect().top,win.innerHeight,reduced())));
    scene.style.setProperty('--foto-opacidade',String(.45+.55*drawProgress(photo.getBoundingClientRect().top,win.innerHeight,reduced())));
   }
  }
  function scheduleDraw(){if(current==='continuation'&&!waiting){waiting=true;win.requestAnimationFrame(updateDrawings)}}
  function removePeek(){if(peek){peek.remove?.();peek=null}if(peekHost){peekHost.classList.remove('memoria-peek-host');peekHost=null}peekIndex=-1}
  function showPeek(i){
   if(reduced()||i===position||!doc.createElement||!leaves[position].parentElement||i<0||i>=pages.length)return;
   if(peekIndex===i)return;removePeek();
   const leaf=leaves[position],host=leaf.parentElement;
   if(!leaf.getBoundingClientRect||!host.getBoundingClientRect)return;
   const b=leaf.getBoundingClientRect(),h=host.getBoundingClientRect();
   if(!(b.width>0&&b.height>0))return;
   peekHost=host;host.classList.add('memoria-peek-host');
   peek=doc.createElement('div');peek.className='memoria-peek';peek.setAttribute('aria-hidden','true');
   peek.style.left=(b.left-h.left+host.scrollLeft)+'px';peek.style.top=(b.top-h.top+host.scrollTop)+'px';peek.style.width=b.width+'px';peek.style.height=b.height+'px';
   const inner=doc.createElement('div');inner.className='memoria-peek-inner';inner.style.paddingTop=Math.max(16,Math.min(b.height-130,130-b.top))+'px';
   const label=doc.createElement('small');label.textContent='Página '+String(i+1).padStart(2,'0');const title=doc.createElement('h3');title.textContent=pages[i].name;inner.append(label,title);
   const original=leaves[i].querySelector?.('img[src]');
   if(original){const img=doc.createElement('img');img.src=original.getAttribute('src');img.alt='';img.decoding='async';inner.append(img)}
   else{const heart=doc.createElement('span');heart.textContent='♡';heart.className='memoria-peek-heart';inner.append(heart)}
   peek.append(inner);host.append(peek);peekIndex=i;
  }
  function clearMotion(){
   if(turning){win.clearTimeout(turning);turning=0}
   pull=null;removePeek();
   for(const leaf of leaves){leaf.classList.remove('memoria-dragging','memoria-turning','memoria-enter-next','memoria-enter-prev');leaf.style?.removeProperty('--leaf-angle');leaf.style?.removeProperty('--leaf-shift');leaf.style?.removeProperty('--leaf-origin');leaf.style?.removeProperty('--leaf-fold')}
  }
  // A turn is not a navigation jump. Keep the current camera coordinates; if the
  // next sheet makes the document shorter, clamp only to its actual scroll range.
  function keepCamera(work){
   const y=Number(win.scrollY??win.pageYOffset),x=Number(win.scrollX??win.pageXOffset??0);
   if(!Number.isFinite(y)||typeof win.scrollTo!=='function')return work();
   const de=doc.documentElement,body=doc.body;
   de.classList?.add('memorias-camera-lock');
   const result=work();
   const h=Math.max(Number(de.scrollHeight)||0,Number(body?.scrollHeight)||0);
   const vh=Number(win.innerHeight)||Number(de.clientHeight)||0;
   const target=h&&vh?boundedViewportY(y,h,vh):y;
   const now=Number(win.scrollY??win.pageYOffset??y);
   if(Math.abs(now-target)>.75){
    try{win.scrollTo({left:x,top:target,behavior:'instant'})}
    catch{win.scrollTo(x,target)}
   }
   // Keep anchoring disabled across the next paint, not a scroll animation.
   win.requestAnimationFrame(()=>{de.classList?.remove('memorias-camera-lock')});
   return result;
  }
  function renderPage(i,{move=true,focus=false,direction=null}={}){
   if(current!=='continuation'||!Number.isInteger(i)||i<0||i>=pages.length)return false;
   clearMotion();position=i;const p=pages[i];doc.documentElement.dataset.memoriaPage=p.group;
   reader.hidden=p.group!=='buque';memories.hidden=p.group!=='lembrancas';extras.hidden=p.group!=='extras';notes.hidden=p.group!=='bilhetes';
   for(let j=1;j<=8;j++)leaves[j].hidden=j!==i;
   prev.disabled=i===0;next.disabled=i===pages.length-1;grip.disabled=false;grip.setAttribute('aria-label',i===pages.length-1?'Arraste a folha ou toque para voltar':'Arraste a folha ou toque para avançar');
   $('memorias-numero').textContent='Página '+String(i+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
   $('memorias-page-name').textContent=p.name;
   for(const id of Object.values(pageTitles)){const a=$(id);if(a){const on=id===pageTitles[p.group];a.classList.toggle('ativo',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}
   const bookLink=$('memorias-livro-menu');if(bookLink){bookLink.classList.remove('ativo');bookLink.removeAttribute('aria-current')}
   const dates=memories.querySelectorAll('[data-livro-dia]');for(const d of dates){const on=d.getAttribute('data-livro-dia')===p.id;d.classList.toggle('memoria-data-ativa',on);if(on)d.setAttribute('aria-current','date');else d.removeAttribute('aria-current')}
   const end=$('livro-fim');if(end)end.hidden=i!==8;
   event('memorias-view-change',{view:'continuation',page:p.id});
   if(p.group!=='extras')event('memorias-extra-change',{id:null});
   if(direction&&!reduced())animate(leaves[i],direction==='next'?'memoria-enter-next':'memoria-enter-prev');
   if(move)scroll(p.group==='extras'||p.group==='bilhetes'?leaves[i]:book,'start',true);
   if(focus)leaves[i].querySelector?.('h2,h3,h4')?.focus?.({preventScroll:true});
   scheduleDraw();return true;
  }
  function go(i,animated=true){
   if(current!=='continuation'||turning||i===position||!Number.isInteger(i)||i<0||i>=pages.length)return false;
   const dir=i>position?'next':'prev',leaf=leaves[position];
   if(!animated)return renderPage(i,{direction:null}); // direct explicit section choice
   const turn=()=>keepCamera(()=>renderPage(i,{move:false,direction:dir}));
   if(reduced())return turn();
   showPeek(i);leaf.classList.remove('memoria-dragging');leaf.style?.setProperty('--leaf-origin',dir==='next'?'left center':'right center');leaf.style?.setProperty('--leaf-angle',dir==='next'?'-74deg':'74deg');leaf.style?.setProperty('--leaf-shift',dir==='next'?'-8%':'8%');leaf.style?.setProperty('--leaf-fold','1');leaf.classList.add('memoria-turning');
   turning=win.setTimeout(()=>{turning=0;turn()},230);return true;
  }
  function render(view,{move=true,focus=true,motion=true}={}){
   if(opening){win.clearTimeout(opening);opening=0}open.classList.remove('memorias-abrindo');clearMotion();current=view;doc.documentElement.dataset.memoriaView=view;
   for(const el of orig)el.hidden=view==='original'?prevHidden.get(el):true;
   originalNav.hidden=view!=='original';coverNav.hidden=!['cover','index'].includes(view);local.hidden=view!=='continuation';controls.hidden=view!=='continuation';
   if(view!=='original')originalNav.scrollLeft=0;
   book.hidden=view==='original';cover.hidden=view!=='cover';index.hidden=view!=='index';second.hidden=view!=='continuation';
   book.setAttribute('aria-labelledby',view==='cover'?'memorias-capa-titulo':view==='continuation'?'memorias-segunda-titulo':'livro-titulo');
   if(view==='continuation'){renderPage(position,{move:false,focus:false});local.scrollLeft=0}
   else{reader.hidden=memories.hidden=notes.hidden=extras.hidden=true;for(let j=1;j<=8;j++)leaves[j].hidden=true;event('memorias-view-change',{view});event('memorias-extra-change',{id:null})}
   menu.classList.toggle('ativo',view==='cover'||view==='index');if(view==='cover'||view==='index')menu.setAttribute('aria-current','page');else menu.removeAttribute('aria-current');
   if(view==='index'&&motion)animate(index,'memorias-indice-entra');
   if(!move)return;
   const target=view==='original'?(start||main):book;scroll(target,'start',true);
   const focusTarget=view==='original'?$('botao-historia'):view==='cover'?open:view==='index'?$('livro-titulo'):$('memorias-segunda-titulo');if(focus)focusTarget?.focus({preventScroll:true});
  }
  function transition(ev,opts){const t=nextView(current,ev);if(t!==current||ev==='book'){if(ev==='second')position=0;render(t,opts)}}
  function bind(id,ev){$(id)?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation?.();transition(ev)},true)}
  bind('livro-proxima','book');bind('memorias-fechar','close');bind('memorias-original','first');bind('memorias-novo','second');bind('memorias-inicio-menu','original-link');bind('memorias-capa-menu','book');bind('memorias-livro-menu','back');
  open.addEventListener('click',()=>{if(current!=='cover'||opening)return;if(reduced()){transition('open');return}open.classList.add('memorias-abrindo');opening=win.setTimeout(()=>{opening=0;transition('open')},530)});
  menu.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation?.();transition('book')},true);
  for(const a of originalNav.querySelectorAll('a[href^="#"]'))if(a!==menu)a.addEventListener('click',()=>{if(current!=='original')render('original',{move:false,focus:false,motion:false})},true);
  for(const [id,i] of [['memorias-buque-menu',0],['memorias-lembrancas-menu',1],['memorias-extras-menu',9],['bilhetes-menu',10]]){
   $(id)?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation?.();if(current==='continuation'){if(position===i)scroll(i>=9?leaves[i]:book,'start',true);else go(i,false)}},true);
  }
  prev.addEventListener('click',()=>go(nextPage(position,'prev')));next.addEventListener('click',()=>go(nextPage(position,'next')));
  grip.addEventListener('click',()=>{if(skipGripClick){skipGripClick=false;return}go(nextPage(position,position===pages.length-1?'prev':'next'))});
  $('livro-proximo-3')?.addEventListener('click',()=>go(1));$('livro-fim')?.addEventListener('click',()=>go(9));
  extras.querySelector?.('.extras-after a')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation?.();go(10)},true);
  function sceneJump(id){const target=$(id);if(current!=='continuation'||!target||!leaves[position].contains(target))return;scroll(target);target.focus?.({preventScroll:true})}
  for(const btn of memories.querySelectorAll('[data-livro-cena]'))btn.addEventListener('click',()=>sceneJump(btn.getAttribute('data-livro-cena')));
  for(const btn of memories.querySelectorAll('[data-livro-dia]'))btn.addEventListener('click',()=>{const i=pageFor(btn.getAttribute('data-livro-dia'));if(i!==null)go(i,false)});
  function down(e,fromGrip=false){
   if(!e.isPrimary||!['touch','pen','mouse'].includes(e.pointerType)||e.button>0||turning)return;
   if(current!=='continuation'&&current!=='cover'&&current!=='index')return;
   if(!fromGrip&&e.target.closest?.('a,button,input,textarea,select,canvas,[contenteditable],.memoria-extra,.bilhete'))return;
   if(current==='continuation'&&!fromGrip&&position>=9)return;
   pull={id:e.pointerId,x:e.clientX,y:e.clientY,axis:null,width:win.innerWidth||390,fromGrip,host:e.currentTarget||book};
  }
  function resetDrag(keepPeek=false){if(!keepPeek)removePeek();if(current==='continuation'){const leaf=leaves[position];leaf.classList.remove('memoria-dragging');leaf.style?.removeProperty('--leaf-angle');leaf.style?.removeProperty('--leaf-shift');leaf.style?.removeProperty('--leaf-origin');leaf.style?.removeProperty('--leaf-fold')}pull=null}
  function move(e){
   if(!pull||pull.id!==e.pointerId)return;const dx=e.clientX-pull.x,dy=e.clientY-pull.y;
   if(!pull.axis){pull.axis=gestureAxis(dx,dy);if(pull.axis==='x'){try{pull.host.setPointerCapture?.(e.pointerId)}catch{}}}
   if(pull.axis!=='x'||current!=='continuation'||reduced())return;
   e.preventDefault?.();const leaf=leaves[position],p=dragProgress(dx,pull.width);
   if((p<0&&position===pages.length-1)||(p>0&&position===0))return;
   showPeek(nextPage(position,p<0?'next':'prev'));leaf.classList.add('memoria-dragging');leaf.style?.setProperty('--leaf-origin',p<0?'left center':'right center');leaf.style?.setProperty('--leaf-angle',String(p*36)+'deg');leaf.style?.setProperty('--leaf-shift',String(p*5)+'%');leaf.style?.setProperty('--leaf-fold',String(Math.abs(p)));
  }
  function up(e){
   if(!pull||pull.id!==e.pointerId)return;const dx=e.clientX-pull.x,dy=e.clientY-pull.y,fromGrip=pull.fromGrip,dir=pull.axis==='y'?null:swipeDirection(dx,dy,pull.width);
   if(fromGrip&&dir){skipGripClick=true;win.setTimeout(()=>{skipGripClick=false},400)}
   resetDrag(Boolean(dir&&current==='continuation'&&nextPage(position,dir)!==position));if(!dir)return;
   if(current==='continuation')go(nextPage(position,dir));
   else if(dir==='prev'&&current==='index')transition('close');
   else if(dir==='next'&&current==='cover')transition('open');
  }
  book.addEventListener('pointerdown',e=>down(e));book.addEventListener('pointermove',move,{passive:false});book.addEventListener('pointerup',up);book.addEventListener('pointercancel',()=>resetDrag());
  grip.addEventListener('pointerdown',e=>down(e,true));grip.addEventListener('pointermove',move,{passive:false});grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',()=>resetDrag());
  book.addEventListener('dragstart',e=>{if(current==='continuation')e.preventDefault()});
  doc.addEventListener?.('keydown',e=>{if(current==='continuation'&&!e.target.closest?.('a,button,input,textarea,select,canvas,[role="tab"],[contenteditable]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(nextPage(position,e.key==='ArrowLeft'?'prev':'next'))}});
  win.addEventListener?.('scroll',scheduleDraw,{passive:true});win.addEventListener?.('resize',scheduleDraw,{passive:true});
  render('original',{move:false,focus:false,motion:false});
  return Object.freeze({state:()=>current,page:()=>position,go});
 }
 const api={mount,nextView,drawProgress,swipeDirection,gestureAxis,dragProgress,pages,nextPage,pageFor,boundedViewportY};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this);
