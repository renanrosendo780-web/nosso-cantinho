/* Nosso Cantinho — pequeno companheiro ASCII, sem dependências. */
(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const sprites={
    run:[
      [' /\\_/\\','( o.o )~~',' /|___|\\','  /  \\'],
      [' /\\_/\\','( o.o )~',' /|___|',' /    \\'],
      [' /\\_/\\','( o.o )~~','  |___|\\','   \\/'],
      [' /\\_/\\','( o.o )~',' /|___|','  /  \\']
    ],
    sit:[[' /\\_/\\','( o.o )',' /| |\\','(_|_|_)~']],
    lick:[
      [' /\\_/\\','( -.- )',' /|/  \\','(_|_|_)~'],
      [' /\\_/\\','( -w- )',' /|/  \\','(_|_|_)~'],
      [' /\\_/\\','( -.- )',' /| |\\','(_|_|_)~']
    ],
    pet:[['   <3',' /\\_/\\','( ^.^ )',' /| |\\','(_|_|_)~']],
    curious:[['    ?',' /\\_/\\','( O.o )',' /| |\\','(_|_|_)~']]
  };
  class CatMotion{
    constructor(y,scroll=0,now=0){this.y=y;this.last=now;this.position=scroll;this.direction=1;this.lastScroll=-Infinity;this.reaction='';this.reactionUntil=0;this.settledAt=now;}
    scroll(value,now){
      if(!Number.isFinite(value)||!Number.isFinite(now))return;
      let d=value-this.position;
      if(Math.abs(d)>=1){this.direction=Math.sign(d);this.lastScroll=now;this.reaction='';this.position=value;this.settledAt=now;}
    }
    react(kind,now){if(kind!=='pet'&&kind!=='curious')return;this.reaction=kind;this.reactionUntil=now+(kind==='pet'?1100:900);}
    step(now,{top,bottom,anchor,reduced=false}){
      if(!Number.isFinite(now))now=this.last;
      const dt=clamp(now-this.last,0,40)/1000;this.last=now;
      if(bottom<top)bottom=top;
      // During scroll run toward the lower/upper edge; after it, settle near the content.
      const active=now-this.lastScroll<200;
      const runGoal=this.direction>0?bottom:top;
      const restGoal=clamp(anchor,top,bottom);
      const goal=active?runGoal:restGoal;
      // Integrate the exact portion of this frame before the scroll timeout,
      // so changing refresh rate does not change the intended trajectory.
      const runTime=clamp((this.lastScroll+200-(now-dt*1000))/1000,0,dt);
      const advance=(g,d)=>{this.y+=clamp(g-this.y,-160*d,160*d);};
      if(!reduced){advance(runGoal,runTime);advance(restGoal,dt-runTime);}
      this.y=clamp(this.y,top,bottom);
      const traveling=!reduced&&(active||Math.abs(goal-this.y)>1.5);
      if(traveling)this.settledAt=now;
      const pose=this.reaction&&now<this.reactionUntil?this.reaction:traveling?'run':!reduced&&now-this.settledAt>=450?'lick':'sit';
      return {y:this.y,pose,frame:frame(pose,Math.floor(now/(pose==='run'?105:240)))};
    }
  }
  function frame(pose,i){let f=sprites[pose]||sprites.sit;return f[((i%f.length)+f.length)%f.length].join('\n');}

  function mount(doc,win){
    const gate=doc.getElementById('telaSenha'), rootEl=doc.getElementById('conteudo');
    if(!gate||!rootEl||doc.getElementById('cantinho-gato'))return;
    const pet=doc.createElement('button');pet.id='cantinho-gato';pet.type='button';pet.hidden=true;
    pet.setAttribute('aria-label','Fazer carinho no gatinho do Nosso Cantinho');
    pet.setAttribute('title','Faça carinho no gatinho');
    const art=doc.createElement('span');art.setAttribute('aria-hidden','true');art.className='gato-ascii';pet.appendChild(art);doc.body.appendChild(pet);
    const media=win.matchMedia('(prefers-reduced-motion: reduce)');
    let model=null, raf=0, measuredAt=-Infinity, layout=null, lastFrame='', lastY=null;
    const entered=()=>gate.classList.contains('oculta');
    const suspended=()=>!entered()||doc.hidden||
      !!doc.querySelector('.modal-galeria.ativo')||
      !!(doc.getElementById('nosso-spotify-panel')&&!doc.getElementById('nosso-spotify-panel').hidden);
    function geometry(){
      const h=win.innerHeight;
      const header=doc.querySelector('.cabecalho'),hr=header?.getBoundingClientRect();
      const top=Math.max(9,hr&&hr.top<=0&&hr.bottom>0?hr.bottom+10:9);
      // Never use the bottom band reserved for the music dock and top control.
      const bottom=Math.max(top,h-120);
      const preferred=clamp(h*.53,top,bottom);
      let closest=preferred, score=Infinity;
      for(const el of rootEl.querySelectorAll('.momento-texto,.momento-conteudo,.timeline-conteudo,.foto,.texto-carta,.carta-conteudo,.titulo-secao,.lugar-card,.motivo')){
        const r=el.getBoundingClientRect();
        if(r.height<10||r.bottom<top||r.top>bottom)continue;
        const near=clamp(preferred,Math.max(top,r.top+8),Math.min(bottom,Math.max(r.top+8,r.bottom-42)));
        const s=Math.abs(near-preferred)+Math.abs((r.top+r.bottom)/2-preferred)*.15;
        if(s<score){score=s;closest=near;}
      }
      return {top,bottom,anchor:clamp(closest,top,bottom),reduced:media.matches};
    }
    function hide(){
      if(raf){win.cancelAnimationFrame(raf);raf=0;}
      pet.hidden=true;
    }
    function loop(t){
      raf=0;if(suspended()||win.innerHeight<210){hide();return;}
      if(!layout||t-measuredAt>180){layout=geometry();measuredAt=t;}
      if(!model)model=new CatMotion(layout.anchor,win.scrollY,t);
      const result=model.step(t,layout);
      if(result.frame!==lastFrame){art.textContent=result.frame;lastFrame=result.frame;pet.dataset.pose=result.pose;}
      if(lastY!==result.y){pet.style.transform='translate3d(0,'+result.y.toFixed(2)+'px,0)';lastY=result.y;}
      pet.hidden=false;raf=win.requestAnimationFrame(loop);
    }
    function sync(){
      doc.body.classList.toggle('gato-ativo',entered());
      if(suspended()||win.innerHeight<210){hide();return;}
      if(!raf){layout=null;if(model){model.last=win.performance.now();model.position=win.scrollY;model.lastScroll=-Infinity;}raf=win.requestAnimationFrame(loop);}
    }
    function onScroll(){
      if(!model||suspended())return;
      model.scroll(win.scrollY,win.performance.now());
      // Geometry is refreshed on the animation clock, not on every wheel event.
    }
    function react(kind){if(model&&!suspended()){model.react(kind,win.performance.now());sync();}}
    pet.addEventListener('click',()=>react('pet'));
    pet.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')react('pet');});
    doc.addEventListener('click',e=>{if(e.target===pet||pet.contains(e.target))return;
      if(e.target.closest?.('#conteudo button,#conteudo a,#conteudo .foto,#conteudo .momento-conteudo,#conteudo .envelope-botao,#inicio button,#inicio a')){
        if(model&&entered()){model.react('curious',win.performance.now());sync();}
      }
    },{passive:true});
    win.addEventListener('scroll',onScroll,{passive:true});
    win.addEventListener('resize',()=>{layout=null;sync();},{passive:true});
    win.addEventListener('pagehide',hide);
    win.addEventListener('pageshow',sync);
    doc.addEventListener('visibilitychange',sync);
    media.addEventListener?.('change',()=>{layout=null;sync();});
    const observer=new win.MutationObserver(sync);
    observer.observe(gate,{attributes:true,attributeFilter:['class']});
    const gallery=doc.getElementById('modalGaleria'),panel=doc.getElementById('nosso-spotify-panel');
    if(gallery)observer.observe(gallery,{attributes:true,attributeFilter:['class']});
    if(panel)observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
    sync();
  }
  const api={CatMotion,frame,mount};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else if(root.document){if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',()=>mount(root.document,root),{once:true});else mount(root.document,root);}
})(typeof window==='undefined'?globalThis:window);
