/* All notes remain available as native details when dialog is unavailable. */
(function(g){
 'use strict';
 function pickNote(count,last,random=Math.random){
  if(!Number.isInteger(count)||count<1)return -1;if(count===1)return 0;
  const excluded=Number.isInteger(last)&&last>=0&&last<count;
  const candidate=Math.min(count-(excluded?2:1),Math.max(0,Math.floor(random()*(count-(excluded?1:0)))));
  return excluded&&candidate>=last?candidate+1:candidate;
 }
 function nextNote(count,i,dir){if(count<1)return -1;return(i+(dir==='prev'?-1:1)+count)%count}
 function mount(doc,win){
  const root=doc.getElementById('bilhetes');if(!root)return null;
  const notes=Array.from(root.querySelectorAll('.bilhete')),button=root.querySelector('#bilhetes-sortear'),counter=root.querySelector('#bilhetes-contagem');
  const dialog=root.querySelector('#bilhete-dialog'),title=root.querySelector('#bilhete-dialog-title'),copy=root.querySelector('#bilhete-dialog-copy'),number=root.querySelector('#bilhete-dialog-num'),close=root.querySelector('#bilhete-dialog-close'),prev=root.querySelector('#bilhete-dialog-prev'),next=root.querySelector('#bilhete-dialog-next');
  let previous=-1,reading=-1,opener=null;
  const capable=!!(dialog&&typeof dialog.showModal==='function'&&title&&copy&&number&&close&&prev&&next);
  function openAt(i,source){
   if(!Number.isInteger(i)||i<0||i>=notes.length||root.hidden)return false;
   const note=notes[i];
   if(previous>=0)notes[previous].classList.remove('bilhete-escolhido');previous=i;note.classList.add('bilhete-escolhido');
   if(counter)counter.textContent='Bilhete '+(i+1)+' de '+notes.length;
   if(!capable){
    const detail=note.querySelector('details');if(detail)detail.open=true;
    note.scrollIntoView({behavior:win.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
    return true;
   }
   const full=note.querySelector('.bilhete-full');
   if(!full)return false;
   if(!dialog.open)opener=source||note.querySelector('.bilhete-abrir')||note;
   reading=i;title.textContent=note.querySelector('h3')?.textContent||'Um bilhete para você';
   number.textContent=(note.dataset.kindLabel||'Bilhete').toUpperCase()+' · '+String(i+1).padStart(2,'0')+' / '+notes.length;
   dialog.dataset.kind=note.dataset.kind||'declaracao';dialog.dataset.paper=note.dataset.paper||'azul';
   copy.replaceChildren(...Array.from(full.childNodes).map(n=>n.cloneNode(true)));
   copy.scrollTop=0;dialog.querySelector('.bilhete-dialog-paper').scrollTop=0;
   if(!dialog.open){try{dialog.showModal();close.focus({preventScroll:true})}catch{const fallback=note.querySelector('details');if(fallback){fallback.hidden=false;fallback.open=true}return false}}
   return true;
  }
  if(capable){
   notes.forEach((note,i)=>{
    const btn=note.querySelector('.bilhete-abrir'),fallback=note.querySelector('details');
    if(btn){btn.hidden=false;btn.addEventListener('click',e=>{e.stopPropagation();openAt(i,btn)})}
    if(fallback)fallback.hidden=true;
    note.addEventListener('click',e=>{if(!e.target.closest('a,button,summary,details,input,textarea,select'))openAt(i,btn||note)});
   });
   close.addEventListener('click',()=>dialog.close());
   prev.addEventListener('click',()=>openAt(nextNote(notes.length,reading,'prev')));
   next.addEventListener('click',()=>openAt(nextNote(notes.length,reading,'next')));
   dialog.addEventListener('close',()=>{reading=-1;if(opener&&!root.hidden&&opener.isConnected)opener.focus({preventScroll:true});opener=null});
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
   doc.addEventListener?.('memorias-view-change',e=>{if(dialog.open&&(e.detail?.view!=='continuation'||e.detail?.page!=='bilhetes'))dialog.close()});
  }
  if(notes.length&&button&&counter){button.hidden=false;button.addEventListener('click',()=>openAt(pickNote(notes.length,previous),button))}
  const top=root.querySelector('#bilhetes-topo');
  if(top)top.addEventListener('click',e=>{e.preventDefault();root.scrollIntoView({behavior:win.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});button?.focus({preventScroll:true})});
  return Object.freeze({openAt,reading:()=>reading});
 }
 if(typeof module==='object'&&module.exports){module.exports={pickNote,nextNote,mount};return}
 mount(g.document,g);
})(typeof window==='object'?window:globalThis);
