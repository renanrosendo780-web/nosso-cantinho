(function(root){
 "use strict";
 function mount(doc,win){
   const ids=['livro','livro-indice','livro-leitura','livro-titulo','livro-capitulo-titulo','livro-proxima','livro-menu','livro-abrir-2','livro-voltar','livro-rever'];
   const e=Object.fromEntries(ids.map(id=>[id,doc.getElementById(id)]));
   if(ids.some(id=>!e[id]))return null;
   const area=e.livro, indice=e['livro-indice'], leitura=e['livro-leitura'];
   const reduced=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   let current='index',epoch=0;
   function animate(target,cls){
      const n=++epoch;
      target.classList.remove(cls);
      if(!reduced())win.requestAnimationFrame(()=>{if(n===epoch&&!target.hidden)target.classList.add(cls)});
   }
   function scroll(){area.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});}
   function showIndex({focus='heading',motion=true,scrollTo=true}={}){
      current='index';indice.hidden=false;leitura.hidden=true;
      leitura.classList.remove('livro-turn-in');
      if(motion)animate(indice,'livro-zoom-in');else ++epoch;
      if(scrollTo)scroll();
      if(focus==='heading')e['livro-titulo'].focus({preventScroll:true});
      if(focus==='chapter')e['livro-abrir-2'].focus({preventScroll:true});
   }
   function showChapter(){
      if(current==='chapter2')return;
      current='chapter2';indice.hidden=true;indice.classList.remove('livro-zoom-in');leitura.hidden=false;
      animate(leitura,'livro-turn-in');scroll();e['livro-capitulo-titulo'].focus({preventScroll:true});
   }
   showIndex({focus:false,motion:false,scrollTo:false});
   e['livro-proxima'].addEventListener('click',ev=>{ev.preventDefault();showIndex()});
   // Capture phase prevents the existing smooth-anchor handler from scrolling twice.
   e['livro-menu'].addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation?.();showIndex()},true);
   e['livro-abrir-2'].addEventListener('click',ev=>{ev.preventDefault();showChapter()});
   e['livro-voltar'].addEventListener('click',ev=>{ev.preventDefault();showIndex({focus:'chapter'})});
   return Object.freeze({state:()=>current});
 }
 const api={mount};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this);
