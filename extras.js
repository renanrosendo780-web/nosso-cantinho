(function(g){
 'use strict';
 const keys=Object.freeze(['museu','jornal','memorias-animadas','cabine','universo','tempo','futuro-monte','jogo']);
 function nextTab(index,key,n=keys.length){
  if(!Number.isInteger(index)||index<0||index>=n||!n)return -1;
  if(key==='ArrowRight'||key==='ArrowDown')return(index+1)%n;
  if(key==='ArrowLeft'||key==='ArrowUp')return(index+n-1)%n;
  if(key==='Home')return 0;if(key==='End')return n-1;return index;
 }
 function mount(doc,win){
  const root=doc.getElementById('memorias-extras');if(!root)return null;
  const tabs=keys.map(k=>doc.getElementById('extra-tab-'+k)),panels=keys.map(k=>doc.getElementById(k));
  if(tabs.some(t=>!t)||panels.some(p=>!p))return null;
  let selected=0;
  function select(index,{focus=false}={}){
   if(!Number.isInteger(index)||index<0||index>=keys.length)return false;
   selected=index;
   tabs.forEach((tab,i)=>{const on=i===index;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;panels[i].hidden=!on});
   if(typeof win.CustomEvent==='function')doc.dispatchEvent?.(new win.CustomEvent('memorias-extra-change',{detail:{id:keys[index]}}));
   if(focus)tabs[index].focus({preventScroll:true});
   return true;
  }
  tabs.forEach((t,i)=>{
   t.addEventListener('click',()=>select(i));
   t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();select(nextTab(i,e.key),{focus:true})}});
  });
  root.querySelector('.extras-after a')?.addEventListener('click',e=>{e.preventDefault();doc.getElementById('bilhetes')?.scrollIntoView({behavior:win.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
  doc.addEventListener?.('memorias-view-change',e=>{if(e.detail?.view==='continuation'&&e.detail?.page==='memorias-extras')select(selected)});
  select(0);
  return Object.freeze({selected:()=>keys[selected],select});
 }
 if(typeof module==='object'&&module.exports){module.exports={keys,nextTab,mount};return}
 mount(g.document,g);
})(typeof window==='object'?window:globalThis);
