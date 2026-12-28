/* Local, user-initiated motion. CommonJS export enables independent state tests. */
(function(global,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else if(global?.document){
    const start=()=>api.mount(global.document.getElementById('memorias-animadas'),global);
    if(global.document.readyState==='loading')global.document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  }
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  const clamp=(n,count)=>((Number.isFinite(n)?Math.trunc(n):0)%count+count)%count;
  function initial(count,reduced=false){
    return {count:Math.max(1,Number.isFinite(count)?Math.floor(count):1),scene:0,playing:false,reduced:Boolean(reduced)};
  }
  function transition(state,event){
    const s={...state};
    switch(event?.type){
      case 'next':s.scene=clamp(s.scene+1,s.count);break;
      case 'prev':s.scene=clamp(s.scene-1,s.count);break;
      case 'select':if(Number.isInteger(event.index)&&event.index>=0&&event.index<s.count)s.scene=event.index;break;
      case 'toggle':s.playing=!s.reduced&&!s.playing;break;
      case 'pause':s.playing=false;break;
      case 'reduce':s.reduced=Boolean(event.enabled);if(s.reduced)s.playing=false;break;
    }
    return s;
  }
  function mount(root,win){
    if(!root||root.dataset.maReady==='true')return null;
    const scenes=Array.from(root.querySelectorAll('[data-ma-scene]'));
    const dots=Array.from(root.querySelectorAll('[data-ma-index]'));
    const controls=root.querySelector('[data-ma-controls]'),footer=root.querySelector('[data-ma-footer]');
    const play=controls?.querySelector('[data-ma-action="toggle"]'),playLabel=play?.querySelector('[data-ma-play-label]'),playIcon=play?.querySelector('[data-ma-play-icon]');
    const status=root.querySelector('[data-ma-status]');
    if(!scenes.length||!controls||!footer||!play||!playLabel||!playIcon||!status)return null;
    let mq=null;try{mq=win?.matchMedia?.('(prefers-reduced-motion: reduce)')||null;}catch{}
    let state=initial(scenes.length,Boolean(mq?.matches));
    root.dataset.maReady='true';controls.hidden=false;footer.hidden=false;
    function render(){
      root.dataset.maPlaying=String(state.playing);root.dataset.maReduced=String(state.reduced);
      scenes.forEach((scene,i)=>{scene.hidden=i!==state.scene;if(i===state.scene&&state.playing)scene.classList.add('ma-has-played')});
      dots.forEach((dot,i)=>{if(i===state.scene)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current')});
      play.disabled=state.reduced;
      play.setAttribute('aria-pressed',String(state.playing));
      playLabel.textContent=state.reduced?'Sem movimento':state.playing?'Pausar':'Animar';
      playIcon.textContent=state.reduced?'·':state.playing?'Ⅱ':'▷';
      status.textContent='Ilustração '+(state.scene+1)+' de '+state.count+(state.reduced?' · movimento reduzido':'');
    }
    function send(event){state=transition(state,event);render();}
    root.querySelectorAll('[data-ma-action]').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.maAction==='toggle'&&root.closest?.('[hidden]'))return;send({type:btn.dataset.maAction})}));
    dots.forEach(dot=>dot.addEventListener('click',()=>send({type:'select',index:Number(dot.dataset.maIndex)})));
    const onReduce=e=>send({type:'reduce',enabled:e.matches});
    if(mq?.addEventListener)mq.addEventListener('change',onReduce);else if(mq?.addListener)mq.addListener(onReduce);
    win?.document?.addEventListener('visibilitychange',()=>{if(win.document.hidden&&state.playing)send({type:'pause'})});
    win?.document?.addEventListener('memorias-view-change',e=>{if(e.detail?.view!=='continuation'&&state.playing)send({type:'pause'})});
    win?.document?.addEventListener('memorias-extra-change',e=>{if(e.detail?.id!=='memorias-animadas'&&state.playing)send({type:'pause'})});
    if(win?.IntersectionObserver){
      const observer=new win.IntersectionObserver(entries=>{if(entries.some(e=>e.target===root&&!e.isIntersecting)&&state.playing)send({type:'pause'})},{threshold:0.01});
      observer.observe(root);
    }
    render();
    return {getState:()=>({...state}),send};
  }
  return {initial,transition,mount};
});
