/* Original interactive constellation; state stays in memory, never persisted. */
(function(g,factory){
  'use strict';const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else if(g?.document){const start=()=>api.mount(g.document.getElementById('universo'));if(g.document.readyState==='loading')g.document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  function initial(count){return {count:Math.max(1,Number.isFinite(count)?Math.floor(count):1),selected:-1,lit:[]};}
  function transition(state,event){
    const s={...state,lit:[...state.lit]};
    if(event?.type==='reset')return initial(state.count);
    if(event?.type==='select'&&Number.isInteger(event.index)&&event.index>=0&&event.index<s.count){
      s.selected=event.index;
      if(!s.lit.includes(s.selected))s.lit.push(s.selected);
    }
    return s;
  }
  function mount(root){
    if(!root||root.dataset.uvReady==='true')return null;
    const stars=Array.from(root.querySelectorAll('[data-uv-star]'));
    const cards=Array.from(root.querySelectorAll('[data-uv-memory]'));
    const edges=Array.from(root.querySelectorAll('[data-uv-edge]'));
    const intro=root.querySelector('[data-uv-intro]'),controls=root.querySelector('[data-uv-controls]'),reset=root.querySelector('[data-uv-reset]');
    const count=root.querySelector('[data-uv-count]'),status=root.querySelector('[data-uv-status]');
    if(!stars.length||stars.length!==cards.length||!intro||!controls||!reset||!count||!status)return null;
    let state=initial(stars.length);
    root.dataset.uvReady='true';controls.hidden=false;
    function render(){
      const {selected,lit}=state;
      stars.forEach((star,i)=>{
        star.setAttribute('aria-pressed',String(i===selected));
        star.classList.toggle('uv-seen',lit.includes(i));
      });
      cards.forEach((card,i)=>{card.hidden=i!==selected});
      intro.hidden=selected!==-1;
      edges.forEach(edge=>edge.classList.toggle('uv-lit',lit.includes(Number(edge.dataset.uvFrom))&&lit.includes(Number(edge.dataset.uvTo))));
      count.textContent=lit.length+' de '+state.count+(lit.length===1?' estrela acesa':' estrelas acesas');
      status.textContent=lit.length===state.count?'Constelação completa. Todas as lembranças estão iluminadas.':lit.length===0?'Nenhuma estrela acesa ainda.':'Estrela '+(selected+1)+' escolhida. '+lit.length+' de '+state.count+' iluminadas.';
    }
    function send(event){state=transition(state,event);render();}
    stars.forEach((star,i)=>{
      star.addEventListener('click',()=>{if(!root.closest?.('[hidden]'))send({type:'select',index:i});});
      star.addEventListener('keydown',e=>{
        let next=null;
        if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%stars.length;
        else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+stars.length-1)%stars.length;
        else if(e.key==='Home')next=0;else if(e.key==='End')next=stars.length-1;
        if(next!==null){e.preventDefault();stars[next].focus();}
      });
    });
    reset.addEventListener('click',()=>{if(!root.closest?.('[hidden]')){send({type:'reset'});stars[0].focus();}});
    render();
    return {getState:()=>({...state,lit:[...state.lit]}),send};
  }
  return{initial,transition,mount};
});
