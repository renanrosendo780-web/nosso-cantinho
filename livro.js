(function(root){
 "use strict";
 function drawProgress(top,height,reduced=false){
   if(reduced||!Number.isFinite(top)||!Number.isFinite(height)||height<=0)return 1;
   return Math.min(1,Math.max(0,(height*.88-top)/(height*.53)));
 }
 function swipeDirection(dx,dy){
   if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<60||Math.abs(dx)<1.35*Math.abs(dy))return null;
   return dx<0?'next':'prev';
 }
 function mount(doc,win){
   const ids=['livro','livro-indice','livro-leitura','livro-titulo','livro-capitulo-titulo','livro-proxima','livro-menu','livro-abrir-2','livro-voltar','livro-rever'];
   const opt=['livro-leitura-3','livro-capitulo-3-titulo','livro-abrir-3','livro-voltar-3','livro-proximo-3'];
   const e=Object.fromEntries([...ids,...opt,'livro-fim'].map(id=>[id,doc.getElementById(id)]));
   if(ids.some(id=>!e[id]))return null;
   const area=e.livro, indice=e['livro-indice'], leitura=e['livro-leitura'], terceira=e['livro-leitura-3'];
   const supports3=opt.every(id=>e[id]);
   const reduced=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   let current='index',epoch=0,queued=false;
   function animate(target,cls){
      const n=++epoch;
      target.classList.remove(cls);
      if(!reduced())win.requestAnimationFrame(()=>{if(n===epoch&&!target.hidden)target.classList.add(cls)});
   }
   function scroll(){area.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});}
   function updateDrawings(){
      queued=false;
      const active=current==='chapter3'&&supports3?terceira:null;
      if(!active||active.hidden)return;
      const scenes=active.querySelectorAll?.('.livro-cena')||[];
      const h=win.innerHeight;
      active.classList.add('livro-rabiscos-ativos');
      for(const scene of scenes){
         const doodle=scene.querySelector('.livro-rabisco'),photo=scene.querySelector('.livro-cena-foto');
         if(!doodle||!photo)continue;
         const p=drawProgress(doodle.getBoundingClientRect().top,h,reduced());
         const f=drawProgress(photo.getBoundingClientRect().top,h,reduced());
         scene.style.setProperty('--rabisco-progresso',String(p));
         // Never make a photo completely invisible; accessibility and no-script remain intact.
         scene.style.setProperty('--foto-opacidade',String(.45+.55*f));
      }
   }
   function scheduleDraw(){if(current!=='chapter3'||queued)return;queued=true;win.requestAnimationFrame(updateDrawings);}
   function showIndex({focus='heading',motion=true,scrollTo=true}={}){
      current='index';indice.hidden=false;leitura.hidden=true;if(terceira)terceira.hidden=true;
      leitura.classList.remove('livro-turn-in');if(terceira)terceira.classList.remove('livro-turn-in');
      if(motion)animate(indice,'livro-zoom-in');else ++epoch;
      if(scrollTo)scroll();
      if(focus==='heading')e['livro-titulo'].focus({preventScroll:true});
      if(focus==='chapter')e['livro-abrir-2'].focus({preventScroll:true});
      if(focus==='chapter3'&&supports3)e['livro-abrir-3'].focus({preventScroll:true});
   }
   function showChapter(n){
      if(![2,3].includes(n)||(n===3&&!supports3))return;
      const next='chapter'+n;if(current===next)return;
      current=next;indice.hidden=true;indice.classList.remove('livro-zoom-in');
      leitura.hidden=n!==2;if(terceira)terceira.hidden=n!==3;
      const target=n===3?terceira:leitura,heading=n===3?e['livro-capitulo-3-titulo']:e['livro-capitulo-titulo'];
      animate(target,'livro-turn-in');scroll();heading.focus({preventScroll:true});
      if(n===3)scheduleDraw();
   }
   showIndex({focus:false,motion:false,scrollTo:false});
   e['livro-proxima'].addEventListener('click',ev=>{ev.preventDefault();showIndex()});
   e['livro-menu'].addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation?.();showIndex()},true);
   e['livro-abrir-2'].addEventListener('click',ev=>{ev.preventDefault();showChapter(2)});
   e['livro-voltar'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter'})});
   if(supports3){
      e['livro-abrir-3'].addEventListener('click',ev=>{ev.preventDefault();showChapter(3)});
      e['livro-proximo-3'].addEventListener('click',ev=>{ev.preventDefault();showChapter(3)});
      e['livro-voltar-3'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter3'})});
      win.addEventListener?.('scroll',scheduleDraw,{passive:true});win.addEventListener?.('resize',scheduleDraw,{passive:true});
   }
   e['livro-fim']?.addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter3'})});
   let pull=null;
   function clearPull(){
      pull=null;area.classList.remove('livro-puxando');
      area.style?.removeProperty('--livro-puxar');area.style?.removeProperty('--livro-eixo');
   }
   area.addEventListener('pointerdown',ev=>{
      if(!ev.isPrimary||!['touch','pen'].includes(ev.pointerType)||ev.target?.closest?.('a,button,input,textarea,select,[contenteditable]'))return;
      if(!Number.isFinite(ev.clientX)||!Number.isFinite(ev.clientY))return;
      pull={id:ev.pointerId,x:ev.clientX,y:ev.clientY,axis:null};
   });
   area.addEventListener('pointermove',ev=>{
      if(!pull||pull.id!==ev.pointerId)return;
      const dx=ev.clientX-pull.x,dy=ev.clientY-pull.y;
      if(!pull.axis&&Math.hypot(dx,dy)>12)pull.axis=Math.abs(dx)>Math.abs(dy)*1.35?'x':'y';
      if(pull.axis!=='x'||reduced())return;
      area.classList.add('livro-puxando');
      area.style?.setProperty('--livro-puxar',Math.max(-18,Math.min(18,dx/7))+'deg');
      area.style?.setProperty('--livro-eixo',dx<0?'left':'right');
   });
   area.addEventListener('pointerup',ev=>{
      if(!pull||pull.id!==ev.pointerId)return;
      const dir=pull.axis==='y'?null:swipeDirection(ev.clientX-pull.x,ev.clientY-pull.y);clearPull();
      if(dir==='next'){if(current==='index')showChapter(2);else if(current==='chapter2'&&supports3)showChapter(3);}
      else if(dir==='prev'){if(current==='chapter3')showChapter(2);else if(current==='chapter2')showIndex({focus:'chapter'});}

   });
   area.addEventListener('pointercancel',ev=>{if(pull&&pull.id===ev.pointerId)clearPull()});
   function jump(id,pattern){
      if(current!=='chapter3'||!pattern.test(id))return;
      const target=doc.getElementById(id);if(!target||!terceira.contains(target))return;
      target.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});target.focus({preventScroll:true});
   }
   for(const btn of doc.querySelectorAll?.('[data-livro-cena]')||[])btn.addEventListener('click',()=>jump(btn.getAttribute('data-livro-cena'),/^cena-(0[3-9]|10)-[1-4]$/));
   for(const btn of doc.querySelectorAll?.('[data-livro-dia]')||[])btn.addEventListener('click',()=>jump(btn.getAttribute('data-livro-dia'),/^dia-(0[3-9]|10)$/));
   return Object.freeze({state:()=>current});
 }
 const api={mount,drawProgress,swipeDirection};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this);
