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
      const idle=now-this.settledAt,cycle=idle%16000;
      const restPose=reduced?'sit':cycle<450?'sit':cycle<5000?'lick':cycle<6800?'stretch':cycle<8500?'sit':cycle<12700?'nap':'lick';
      const pose=this.reaction&&now<this.reactionUntil?this.reaction:traveling?'run':restPose;
      return {y:this.y,pose,index:Math.floor(now/(pose==='run'?82:pose==='lick'?145:180)),frame:frame(pose,Math.floor(now/(pose==='run'?105:240)))};
    }
  }
  // A single bounded 2D path: enter the rail vertically, then run horizontally;
  // on exit return to the side before resuming vertical following.
  class CatPath{
    constructor(x,y,now=0){this.x=x;this.y=y;this.last=now;}
    step(now,{right,sideY,rail,direction,active,reduced=false}){
      const dt=clamp(now-this.last,0,40)/1000;this.last=now;
      const xRest=rail?rail.xMin+(rail.xMax-rail.xMin)*.64:right;
      let gx=right,gy=sideY;
      if(rail){
        gy=rail.y;
        if(Math.abs(this.y-gy)<.5||reduced)gx=active&&!reduced?(direction>0?rail.xMax:rail.xMin):xRest;
        else gx=clamp(this.x,rail.xMin,rail.xMax);
      }else if(Math.abs(this.x-right)>.5&&!reduced){gy=this.y;}
      if(reduced){this.x=gx;this.y=gy;return {x:this.x,y:this.y,moving:false,rail:!!rail,horizontalDirection:0};}
      const dx=gx-this.x,dy=gy-this.y,len=Math.hypot(dx,dy),dist=Math.min(len,160*dt);
      if(len>0){this.x+=dx/len*dist;this.y+=dy/len*dist;}
      if(len<=dist){this.x=gx;this.y=gy;}
      return {x:this.x,y:this.y,moving:Math.hypot(gx-this.x,gy-this.y)>.5,rail:!!rail,horizontalDirection:dist>0?Math.sign(dx):0};
    }
  }
  function railGeometry({width,height,catWidth,catHeight,top,right,dockTop,timeline}){
    if(![width,height,catWidth,catHeight,top,right,dockTop].every(Number.isFinite)||
       width>899||height<480||width<280||!timeline||
       !Number.isFinite(timeline.top)||!Number.isFinite(timeline.bottom)||
       timeline.top>=Math.min(height,dockTop)||timeline.bottom<=top+50||
       dockTop-catHeight-8<top+100||right<8+catWidth*.25)return null;
    const y=dockTop-catHeight-8;
    return {xMin:8,xMax:Math.min(right,width-catWidth-4),y,stageTop:y-6,dockTop};
  }
  const artPose=pose=>pose==='stretch'||pose==='nap'?'sit':pose;
  function frame(pose,i){let f=sprites[pose]||sprites.sit;return f[((i%f.length)+f.length)%f.length].join('\n');}

  // Paint each cell as a real monospace character. Cache complete glyph canvases;
  // never load the source raster and never create one DOM node per character.
  class GlyphRenderer{
    constructor(doc,canvas,atlas){this.doc=doc;this.canvas=canvas;this.atlas=atlas;this.cache=new Map();this.ctx=canvas.getContext?.('2d');this.lastKey='';this.pose='';this.current=null;this.previous=null;this.fadeStart=0;}
    buffer(key,lod,theme,pose,index,w,h,dpr){
      if(this.cache.has(key)){let c=this.cache.get(key);this.cache.delete(key);this.cache.set(key,c);return c;}
      const c=this.doc.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
      const ctx=c.getContext('2d');if(!ctx)return null;
      const data=this.atlas[lod];const frame=data.poses[pose][index],colors=data.palettes[theme],codes=data.codes;
      const cellW=c.width/data.cols,cellH=c.height/data.rows;
      ctx.font='700 '+Math.max(1.2, Math.min(cellH*1.10,cellW/.56))+'px ui-monospace, monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';
      for(let y=0;y<data.rows;y++)for(let x=0;x<data.cols;x++){
        const n=(y*data.cols+x)*2,ch=frame[n];if(ch===' ')continue;
        ctx.fillStyle=colors[codes.indexOf(frame[n+1])];
        ctx.fillText(ch,(x+.5)*cellW,(y+.52)*cellH,cellW*1.03);
      }
      this.cache.set(key,c);
      if(this.cache.size>20)this.cache.delete(this.cache.keys().next().value);
      return c;
    }
    render(pose,i,theme,w,h,dpr,t,reduced){
      if(!this.ctx||!this.atlas||w<1||h<1)return false;
      dpr=clamp(dpr||1,1,2.5);w=Math.round(w);h=Math.round(h);
      const lod=w>=100?'large':'small';const data=this.atlas[lod];pose=artPose(pose);pose=data.poses[pose]?pose:'sit';
      const frames=data.poses[pose],timeIndex=reduced?0:((i%frames.length)+frames.length)%frames.length;
      const geometry=[w,h,dpr,lod].join(':');
      if(this.geometry!==geometry){this.cache.clear();this.previous=null;this.current=null;this.lastKey='';this.pose='';this.geometry=geometry;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);}
      const key=[lod,theme,pose,timeIndex,w,h,dpr].join(':');
      if(this.lastKey!==key){
        const c=this.buffer(key,lod,theme,pose,timeIndex,w,h,dpr);if(!c)return false;
        if(this.pose!==pose&&!reduced&&this.current){this.previous=this.current;this.fadeStart=t;}
        this.current=c;this.lastKey=key;this.pose=pose;this.dirty=true;
      }
      const f=this.previous?clamp((t-this.fadeStart)/110,0,1):1;
      if(!this.dirty&&!this.previous)return true;
      this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
      if(this.previous&&f<1){this.ctx.globalAlpha=1-f;this.ctx.drawImage(this.previous,0,0);}
      this.ctx.globalAlpha=f;this.ctx.drawImage(this.current,0,0);this.ctx.globalAlpha=1;
      if(f>=1)this.previous=null;this.dirty=false;return true;
    }
  }
  function themeFor(doc,y,h){
    const center=y+h/2;
    for(const sel of ['#inicio','.hero','.rodape']){
      const el=doc.querySelector(sel),r=el?.getBoundingClientRect();
      if(!r||center<r.top||center>r.bottom)continue;
      if(sel==='.hero'&&center>r.bottom-Math.min(110,r.height*.13))return 'light';
      if(sel==='.rodape'&&center<r.top+Math.min(95,r.height*.2))return 'light';
      return 'dark';
    }
    return 'light';
  }
  function mount(doc,win){
    const gate=doc.getElementById('telaSenha'), rootEl=doc.getElementById('conteudo');
    if(!gate||!rootEl||!win.CantinhoCatArt||doc.getElementById('cantinho-gato'))return;
    const pet=doc.createElement('button');pet.id='cantinho-gato';pet.type='button';pet.hidden=true;
    pet.setAttribute('aria-label','Fazer carinho no gatinho do Nosso Cantinho');
    pet.setAttribute('title','Faça carinho no gatinho');
    const art=doc.createElement('canvas');art.setAttribute('aria-hidden','true');art.className='gato-ascii';
    const fallback=doc.createElement('span');fallback.hidden=true;fallback.setAttribute('aria-hidden','true');fallback.className='gato-fallback';
    pet.appendChild(art);pet.appendChild(fallback);doc.body.appendChild(pet);
    const renderer=new GlyphRenderer(doc,art,win.CantinhoCatArt);
    const media=win.matchMedia('(prefers-reduced-motion: reduce)');
    let model=null, path=null, raf=0, measuredAt=-Infinity, layout=null, lastFrame='', lastPosition='';
    const entered=()=>gate.classList.contains('oculta');
    const suspended=()=>!entered()||doc.hidden||
      !!doc.querySelector('.modal-galeria.ativo')||
      !!(doc.getElementById('nosso-spotify-panel')&&!doc.getElementById('nosso-spotify-panel').hidden);
    function geometry(){
      const h=win.innerHeight;
      const height=pet.offsetHeight||100;
      const header=doc.querySelector('.cabecalho'),hr=header?.getBoundingClientRect();
      const top=Math.max(9,hr&&hr.top<=0&&hr.bottom>0?hr.bottom+10:9);
      // Never use the bottom band reserved for the music dock and top control.
      const dock=doc.getElementById('nossa-musica'),dr=dock&&!dock.hidden?dock.getBoundingClientRect():null;
      const dockTop=dr&&dr.top>top&&dr.top<h?dr.top:h-82;
      const bottom=Math.max(top,dockTop-height-8);
      const preferred=clamp(h*.53,top,bottom);
      let closest=preferred, score=Infinity;
      for(const el of rootEl.querySelectorAll('.momento-texto,.momento-conteudo,.timeline-conteudo,.foto,.texto-carta,.carta-conteudo,.titulo-secao,.lugar-card,.motivo')){
        const r=el.getBoundingClientRect();
        if(r.height<10||r.bottom<top||r.top>bottom)continue;
        const near=clamp(preferred,Math.max(top,r.top+8),Math.min(bottom,Math.max(r.top+8,r.bottom-42)));
        const s=Math.abs(near-preferred)+Math.abs((r.top+r.bottom)/2-preferred)*.15;
        if(s<score){score=s;closest=near;}
      }
      const width=win.innerWidth,catWidth=pet.offsetWidth||108;
      const right=Number.isFinite(pet.offsetLeft)?pet.offsetLeft:Number.isFinite(width)?width-catWidth-4:0;
      const timeline=doc.getElementById('timeline')?.getBoundingClientRect();
      const railArgs={width,height:h,catWidth,catHeight:height,top,right,dockTop};
      const capacity=railGeometry({...railArgs,timeline:{top:0,bottom:h}});
      doc.body.classList.toggle('gato-trilho-disponivel',!!capacity);
      const rail=capacity?railGeometry({...railArgs,timeline}):null;
      return {top,bottom,anchor:clamp(closest,top,bottom),reduced:media.matches,right,rail};
    }
    function hide(){
      if(raf){win.cancelAnimationFrame(raf);raf=0;}
      pet.hidden=true;doc.body.classList.toggle('gato-trilho-ativo',false);
    }
    function loop(t){
      raf=0;if(suspended()||win.innerHeight<260){hide();return;}
      pet.hidden=false;
      if(!layout||t-measuredAt>150){layout=geometry();measuredAt=t;}
      if(!model)model=new CatMotion(layout.anchor,win.scrollY,t);
      const result=model.step(t,layout);
      if(!path)path=new CatPath(layout.right,result.y,t);
      const position=path.step(t,{right:layout.right,sideY:result.y,rail:layout.rail,direction:model.direction,active:t-model.lastScroll<200,reduced:layout.reduced});
      if(position.moving&&!layout.reduced&&!['pet','curious'].includes(result.pose)){result.pose='run';result.index=Math.floor(t/82);}
      const w=pet.offsetWidth||108,h=pet.offsetHeight||106;
      doc.body.classList.toggle('gato-trilho-ativo',!!layout.rail);
      if(layout.rail){doc.body.style.setProperty?.('--gato-trilho-top',layout.rail.stageTop+'px');doc.body.style.setProperty?.('--gato-trilho-height',(layout.rail.dockTop-layout.rail.stageTop)+'px');}
      const theme=position.rail?'light':themeFor(doc,position.y,h);
      const rendered=renderer.render(result.pose,result.index,theme,w,h,win.devicePixelRatio||1,t,media.matches);
      if(!rendered){
        art.hidden=true;fallback.hidden=false;
        const a=win.CantinhoCatArt.small,frames=a.poses[artPose(result.pose)]||a.poses.sit;
        const f=frames[media.matches?0:result.index%frames.length];if(f!==lastFrame){
          const lines=[];for(let j=0;j<a.rows;j++){let line='';for(let x=0;x<a.cols;x++)line+=f[(j*a.cols+x)*2];lines.push(line);}
          fallback.textContent=lines.join('\n');lastFrame=f;
        }
      }
      else{art.hidden=false;fallback.hidden=true;}
      pet.dataset.pose=result.pose;pet.dataset.theme=theme;pet.dataset.facing=position.rail&&result.pose==='run'&&position.horizontalDirection>0?'right':'left';
      const transform='translate3d('+(position.x-layout.right).toFixed(2)+'px,'+position.y.toFixed(2)+'px,0)';
      if(lastPosition!==transform){pet.style.transform=transform;lastPosition=transform;}
      pet.hidden=false;raf=win.requestAnimationFrame(loop);
    }
    function sync(){
      doc.body.classList.toggle('gato-ativo',entered());if(!entered())doc.body.classList.toggle('gato-trilho-disponivel',false);
      if(suspended()||win.innerHeight<260){hide();return;}
      if(!raf){layout=null;if(model){model.last=win.performance.now();model.position=win.scrollY;model.lastScroll=-Infinity;}if(path)path.last=win.performance.now();raf=win.requestAnimationFrame(loop);}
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
  const api={CatMotion,CatPath,railGeometry,artPose,frame,mount,GlyphRenderer,themeFor};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else if(root.document){if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',()=>mount(root.document,root),{once:true});else mount(root.document,root);}
})(typeof window==='undefined'?globalThis:window);
