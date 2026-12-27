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
   const opt4=['livro-leitura-4','livro-capitulo-4-titulo','livro-abrir-4','livro-voltar-4','livro-proximo-4'];
   const opt5=['livro-leitura-5','livro-capitulo-5-titulo','livro-abrir-5','livro-voltar-5','livro-proximo-5'];
   const opt6=['livro-leitura-6','livro-capitulo-6-titulo','livro-abrir-6','livro-voltar-6','livro-proximo-6'];
   const opt7=['livro-leitura-7','livro-capitulo-7-titulo','livro-abrir-7','livro-voltar-7','livro-proximo-7'];
   const opt8=['livro-leitura-8','livro-capitulo-8-titulo','livro-abrir-8','livro-voltar-8','livro-proximo-8'];
   const opt9=['livro-leitura-9','livro-capitulo-9-titulo','livro-abrir-9','livro-voltar-9','livro-proximo-9'];
   const e=Object.fromEntries([...ids,...opt,...opt4,...opt5,...opt6,...opt7,...opt8,...opt9].map(id=>[id,doc.getElementById(id)]));
   if(ids.some(id=>!e[id]))return null;
   const area=e.livro, indice=e['livro-indice'], leitura=e['livro-leitura'], terceira=e['livro-leitura-3'];
   const supports3=opt.every(id=>e[id]);
   const quarta=e['livro-leitura-4'],supports4=supports3&&opt4.every(id=>e[id]);
   const quinta=e['livro-leitura-5'],supports5=supports4&&opt5.every(id=>e[id]);
   const sexta=e['livro-leitura-6'],supports6=supports5&&opt6.every(id=>e[id]);
   const setima=e['livro-leitura-7'],supports7=supports6&&opt7.every(id=>e[id]);
   const oitava=e['livro-leitura-8'],supports8=supports7&&opt8.every(id=>e[id]);
   const nona=e['livro-leitura-9'],supports9=supports8&&opt9.every(id=>e[id]);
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
      const active=current==='chapter3'&&supports3?terceira:current==='chapter4'&&supports4?quarta:current==='chapter5'&&supports5?quinta:current==='chapter6'&&supports6?sexta:current==='chapter7'&&supports7?setima:current==='chapter8'&&supports8?oitava:current==='chapter9'&&supports9?nona:null;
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
   function scheduleDraw(){if(!['chapter3','chapter4','chapter5','chapter6','chapter7','chapter8','chapter9'].includes(current)||queued)return;queued=true;win.requestAnimationFrame(updateDrawings);}
   function showIndex({focus='heading',motion=true,scrollTo=true}={}){
      current='index';indice.hidden=false;leitura.hidden=true;if(terceira)terceira.hidden=true;if(quarta)quarta.hidden=true;if(quinta)quinta.hidden=true;if(sexta)sexta.hidden=true;if(setima)setima.hidden=true;if(oitava)oitava.hidden=true;if(nona)nona.hidden=true;
      leitura.classList.remove('livro-turn-in');
      if(terceira)terceira.classList.remove('livro-turn-in');if(quarta)quarta.classList.remove('livro-turn-in');if(quinta)quinta.classList.remove('livro-turn-in');if(sexta)sexta.classList.remove('livro-turn-in');if(setima)setima.classList.remove('livro-turn-in');if(oitava)oitava.classList.remove('livro-turn-in');if(nona)nona.classList.remove('livro-turn-in');
      if(motion)animate(indice,'livro-zoom-in');else ++epoch;
      if(scrollTo)scroll();
      if(focus==='heading')e['livro-titulo'].focus({preventScroll:true});
      if(focus==='chapter')e['livro-abrir-2'].focus({preventScroll:true});
      if(focus==='chapter3'&&supports3)e['livro-abrir-3'].focus({preventScroll:true});
      if(focus==='chapter4'&&supports4)e['livro-abrir-4'].focus({preventScroll:true});
      if(focus==='chapter5'&&supports5)e['livro-abrir-5'].focus({preventScroll:true});
      if(focus==='chapter6'&&supports6)e['livro-abrir-6'].focus({preventScroll:true});
      if(focus==='chapter7'&&supports7)e['livro-abrir-7'].focus({preventScroll:true});
      if(focus==='chapter8'&&supports8)e['livro-abrir-8'].focus({preventScroll:true});
      if(focus==='chapter9'&&supports9)e['livro-abrir-9'].focus({preventScroll:true});
   }
   function showChapter(n){
      if((n===3&&!supports3)||(n===4&&!supports4)||(n===5&&!supports5)||(n===6&&!supports6)||(n===7&&!supports7)||(n===8&&!supports8)||(n===9&&!supports9))return;
      const next='chapter'+n;if(current===next)return;
      current=next;indice.hidden=true;indice.classList.remove('livro-zoom-in');
      leitura.hidden=n!==2;if(terceira)terceira.hidden=n!==3;if(quarta)quarta.hidden=n!==4;if(quinta)quinta.hidden=n!==5;if(sexta)sexta.hidden=n!==6;if(setima)setima.hidden=n!==7;if(oitava)oitava.hidden=n!==8;if(nona)nona.hidden=n!==9;
      const target=n===9?nona:n===8?oitava:n===7?setima:n===6?sexta:n===5?quinta:n===4?quarta:n===3?terceira:leitura, heading=n===9?e['livro-capitulo-9-titulo']:n===8?e['livro-capitulo-8-titulo']:n===7?e['livro-capitulo-7-titulo']:n===6?e['livro-capitulo-6-titulo']:n===5?e['livro-capitulo-5-titulo']:n===4?e['livro-capitulo-4-titulo']:n===3?e['livro-capitulo-3-titulo']:e['livro-capitulo-titulo'];
      animate(target,'livro-turn-in');scroll();heading.focus({preventScroll:true});
      if(n===3||n===4||n===5||n===6||n===7||n===8||n===9)scheduleDraw();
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
   if(supports4){
      e['livro-abrir-4'].addEventListener('click',ev=>{ev.preventDefault();showChapter(4)});
      e['livro-proximo-4'].addEventListener('click',ev=>{ev.preventDefault();showChapter(4)});
      e['livro-voltar-4'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter4'})});
   }
   if(supports5){
      e['livro-abrir-5'].addEventListener('click',ev=>{ev.preventDefault();showChapter(5)});
      e['livro-proximo-5'].addEventListener('click',ev=>{ev.preventDefault();showChapter(5)});
      e['livro-voltar-5'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter5'})});
   }
   if(supports6){
      e['livro-abrir-6'].addEventListener('click',ev=>{ev.preventDefault();showChapter(6)});
      e['livro-proximo-6'].addEventListener('click',ev=>{ev.preventDefault();showChapter(6)});
      e['livro-voltar-6'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter6'})});
   }
   if(supports7){
      e['livro-abrir-7'].addEventListener('click',ev=>{ev.preventDefault();showChapter(7)});
      e['livro-proximo-7'].addEventListener('click',ev=>{ev.preventDefault();showChapter(7)});
      e['livro-voltar-7'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter7'})});
   }
   if(supports8){
      e['livro-abrir-8'].addEventListener('click',ev=>{ev.preventDefault();showChapter(8)});
      e['livro-proximo-8'].addEventListener('click',ev=>{ev.preventDefault();showChapter(8)});
      e['livro-voltar-8'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter8'})});
   }
   if(supports9){
      e['livro-abrir-9'].addEventListener('click',ev=>{ev.preventDefault();showChapter(9)});
      e['livro-proximo-9'].addEventListener('click',ev=>{ev.preventDefault();showChapter(9)});
      e['livro-voltar-9'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter9'})});
   }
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
      if(dir==='next'){if(current==='index')showChapter(2);else if(current==='chapter2'&&supports3)showChapter(3);else if(current==='chapter3'&&supports4)showChapter(4);else if(current==='chapter4'&&supports5)showChapter(5);else if(current==='chapter5'&&supports6)showChapter(6);else if(current==='chapter6'&&supports7)showChapter(7);else if(current==='chapter7'&&supports8)showChapter(8);else if(current==='chapter8'&&supports9)showChapter(9);}
      else if(dir==='prev'){if(current==='chapter9')showChapter(8);else if(current==='chapter8')showChapter(7);else if(current==='chapter7')showChapter(6);else if(current==='chapter6')showChapter(5);else if(current==='chapter5')showChapter(4);else if(current==='chapter4')showChapter(3);else if(current==='chapter3')showChapter(2);else if(current==='chapter2')showIndex({focus:'chapter'});}
   });
   area.addEventListener('pointercancel',ev=>{if(pull&&pull.id===ev.pointerId)clearPull()});
   for(const btn of doc.querySelectorAll?.('[data-livro-cena]')||[]){
      btn.addEventListener('click',()=>{
         const id=btn.getAttribute('data-livro-cena');
         if(!((current==='chapter3'&&/^cena-03-[1-4]$/.test(id))||(current==='chapter4'&&/^cena-04-[1-4]$/.test(id))||(current==='chapter5'&&/^cena-05-[1-3]$/.test(id))||(current==='chapter6'&&/^cena-06-[1-3]$/.test(id))||(current==='chapter7'&&/^cena-07-1$/.test(id))||(current==='chapter8'&&/^cena-08-[1-4]$/.test(id))||(current==='chapter9'&&/^cena-09-[1-4]$/.test(id))))return;
         const scene=doc.getElementById(id);if(!scene)return;
         scene.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});scene.focus({preventScroll:true});
      });
   }
   return Object.freeze({state:()=>current});
 }
 const api={mount,drawProgress,swipeDirection};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this);
