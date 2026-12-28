/* Accessible optional discovery; all 60 notes remain visible without JS. */
(function(g){
 'use strict';
 function pickNote(count,last,random=Math.random){
  if(!Number.isInteger(count)||count<1)return -1;
  if(count===1)return 0;
  const excluded=Number.isInteger(last)&&last>=0&&last<count;
  const candidate=Math.min(count-(excluded?2:1),Math.max(0,Math.floor(random()*(count-(excluded?1:0)))));
  return excluded&&candidate>=last?candidate+1:candidate;
 }
 if(typeof module==='object'&&module.exports){module.exports={pickNote};return}
 const root=document.getElementById('bilhetes');
 if(!root)return;
 const notes=Array.from(root.querySelectorAll('.bilhete'));
 const button=root.querySelector('#bilhetes-sortear'),counter=root.querySelector('#bilhetes-contagem');
 const nav=document.getElementById('bilhetes-menu');
 let previous=-1,raf=0;
 if(notes.length&&button&&counter){
  button.hidden=false;
  button.addEventListener('click',()=>{
   if(previous>=0)notes[previous].classList.remove('bilhete-escolhido');
   previous=pickNote(notes.length,previous);
   const note=notes[previous]; note.classList.add('bilhete-escolhido');
   counter.textContent='Bilhete '+(previous+1)+' de '+notes.length;
   note.focus({preventScroll:true});
   note.scrollIntoView({behavior:g.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
  });
 }
 const top=root.querySelector('#bilhetes-topo');
 if(top)top.addEventListener('click',e=>{e.preventDefault();root.scrollIntoView({behavior:g.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});button?.focus({preventScroll:true})});
 if(nav){
  const navLinks=Array.from(document.querySelectorAll('#memorias-nav a[href^="#"]'));
  const update=()=>{raf=0;const bounds=root.getBoundingClientRect(),inside=!root.hidden&&bounds.top<g.innerHeight*.4&&bounds.bottom>g.innerHeight*.35;
   if(inside){navLinks.forEach(a=>a.classList.toggle('ativo',a===nav));nav.setAttribute('aria-current','location')}
   else{nav.removeAttribute('aria-current');nav.classList.remove('ativo')}
  };
  const schedule=()=>{if(!raf)raf=g.requestAnimationFrame(update)};
  g.addEventListener('scroll',schedule,{passive:true});g.addEventListener('resize',schedule);schedule();
 }
})(typeof window==='object'?window:globalThis);
