
(() => {
  'use strict';
  const canvas=document.querySelector('#natal-arvore'), pause=document.querySelector('#natal-arvore-pausa'), flip=document.querySelector('#natal-giro');
  if(!canvas||!pause||!flip)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx){canvas.hidden=true;pause.hidden=true;flip.hidden=true;document.querySelector('#natal-arvore-fallback').hidden=false;return;}
  const cols=90,rows=47,cw=canvas.width/cols,ch=canvas.height/rows;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=87218485, frame=0, clock=0, last=0, angle=.48, signed=1, paused=motion.matches, inView=false;
  function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const pi2=Math.PI*2, pine='.:+*oxo';
  const palettes=[
    ['#15372e','#286344','#3a9561','#67c985','#9dd791'],
    ['#765027','#c79647','#efbc59','#ffe08e','#fff1b4'],
    ['#5d2c41','#a9425c','#da6875','#ff998e','#ffd3ae'],
    ['#4c6478','#6c8597','#99b2c6','#cde2ed','#fff9e1'],
    ['#453b40','#725548','#a7755a','#daad83','#f4cd9a']
  ];
  const points=[], flakes=[], stars=[];
  function add(a,r,y,mat=0,br=.6,char=''){
    points.push([Math.cos(a)*r,y,Math.sin(a)*r,mat,br,char]);
  }
  function radius(y){return .10+y*.99+Math.sin(y*26)*.071+y*.09*Math.sin(y*47);}
  for(let i=0;i<4200;i++){
    const y=rng(),a=rng()*pi2,r=radius(y)*(.44+.56*Math.sqrt(rng()));
    add(a,r,y,0,.2+rng()*.62,pine[Math.floor(rng()*pine.length)]);
  }
  for(let i=0;i<350;i++){
    const y=.12+i*.00245,a=y*24, r=radius(y)*1.037;
    add(a,r,y,1,.52+rng()*.37,i%9===0?'*':i%4===0?'+':'·');
  }
  for(let i=0;i<48;i++){
    const y=.18+rng()*.78,a=rng()*pi2,r=radius(y)*1.017;
    const mat=i%4===0?3:i%3===0?1:2;
    add(a,r,y,mat,.78,'●');add(a-.014,r+.012,y-.017,mat,1,'*');
  }
  for(let i=0;i<72;i++){const y=1.015+rng()*.14;add(rng()*pi2,.16+.02*rng(),y,4,.56,'.');}
  for(let i=0;i<94;i++)flakes.push([rng()*cols,rng()*rows,.2+rng()*1.1,rng()*pi2]);
  for(let i=0;i<60;i++)stars.push([rng()*cols,rng()*rows,rng()*pi2]);
  const zbuf=new Float32Array(cols*rows),glyphs=new Uint8Array(cols*rows), draws=new Array(cols*rows);
  function put(x,y,z,char,color){
    if(x<0||x>=cols||y<0||y>=rows)return;
    const i=y*cols+x;
    if(z>=zbuf[i]){zbuf[i]=z;glyphs[i]=1;draws[i]=[char,color];}
  }
  function draw(){
    const back=ctx.createRadialGradient(canvas.width*.5,canvas.height*.39,1,canvas.width*.5,canvas.height*.46,canvas.width*.66);
    back.addColorStop(0,'#142b31');back.addColorStop(1,'#0e1020');ctx.fillStyle=back;ctx.fillRect(0,0,canvas.width,canvas.height);
    glyphs.fill(0);zbuf.fill(-1000);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const [x,y,z,mat,b,chr] of points){
      const rz=x*s+z*c, rx=x*c-z*s, factor=1+rz*.11;
      const ix=Math.round(cols*.5+rx*24*factor),iy=Math.round(6+(y*31+rz*1.75)*factor);
      const lit=Math.max(0,Math.min(4,Math.floor((b*.72+(.45+rz*.28)*.51)*5)));
      put(ix,iy,rz,chr,palettes[mat][lit]);
    }
    for(const [x,y,p] of stars)put(Math.floor(x),Math.floor(y),-9,p>5?'*':'·','#405777');
    for(const [x,y,v,f] of flakes){
      const ax=(x+Math.sin(clock*.75+f)*2.8+cols)%cols,ay=(y+clock*(1+v*2.3))%rows;
      put(Math.floor(ax),Math.floor(ay),v>.94?3:-3,v>1.12?'+':'·',v>.94?'#a9c9dc':'#637c96');
    }
    const center=Math.floor(cols*.5);
    put(center,4,6,'★','#ffda8e');
    put(center-1,4,6,'·','#e0ab5e');put(center+1,4,6,'·','#e0ab5e');
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px ui-monospace,monospace';
    for(let i=0;i<glyphs.length;i++)if(glyphs[i]){
      const [text,color]=draws[i];ctx.fillStyle=color;ctx.fillText(text,(i%cols+.5)*cw,(Math.floor(i/cols)+.5)*ch);
    }
  }
  const active=()=>inView&&!paused&&!document.hidden;
  function tick(now){
    frame=0;if(!active())return;
    if(!last)last=now;
    if(now-last>=64){const dt=Math.min(150,now-last)/1000;last=now;clock+=dt;angle+=dt*.62*signed;draw();}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(active()&&!frame){last=0;frame=requestAnimationFrame(tick);}
    else if(!active()&&frame){cancelAnimationFrame(frame);frame=0;}
    pause.textContent=paused?'Animar árvore':'Pausar árvore';
    pause.setAttribute('aria-pressed',String(paused));
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync();},{threshold:.03}).observe(canvas);
  else inView=true;
  pause.addEventListener('click',()=>{paused=!paused;sync();});
  flip.addEventListener('click',()=>{
    signed*=-1;
    flip.textContent=signed<0?'↷ Inverter giro':'↶ Inverter giro';
    if(paused){angle+=signed*.51;draw();}
  });
  motion.addEventListener?.('change',e=>{paused=e.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  draw();sync();
})();


(()=>{'use strict';const canvas=document.querySelector('#cp-cat-head');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;const scene=document.createElement('canvas');scene.width=184;scene.height=195;const g=scene.getContext('2d');const pixel=document.createElement('canvas');pixel.width=48;pixel.height=32;const p=pixel.getContext('2d',{willReadFrequently:true});if(!g||!p)return;let t=0,breath=0;
  const ell=(x,y,rx,ry,fill,rot=0)=>{
    g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fillStyle=fill;g.fill();
  };
  const poly=(v,fill)=>{g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=fill;g.fill();};
  const line=(pts,color,width)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();};
  const bg=(x,y,r,core,edge)=>{const d=g.createRadialGradient(x,y,1,x,y,r);d.addColorStop(0,core);d.addColorStop(1,edge);return d;};
  const glow=(x,y,r,c)=>ell(x,y,r,r,bg(x,y,r,c,'transparent'));
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};

function draw(){g.clearRect(0,0,184,195);g.save();g.translate(-195,-109);
    const bob=breath*.75;
    g.save();g.translate(0,bob);
    poly([210,176,210,112,257,154,321,153,362,115,361,187],'#8795ae');
    poly([221,153,218,122,243,151],'#d98996');poly([335,150,355,125,351,165],'#d08a99');
    ell(287,197,81,60,bg(255,175,117,'#dce0ec','#687995'));
    for(let i=0;i<3;i++)line([272+i*14,143,273+i*14,161,277+i*12,169],'#697692',6);
    ell(271,224,30,19,'#d9dde5');ell(302,224,29,19,'#d4dbe5');
    const blink=(t%5.4)>5.16;
    for(const x of [251,320]){
      if(blink){line([x-17,194,x-4,200,x+14,195],'#252438',5);continue;}
      ell(x,194,22,23,'#222538');ell(x,197,17,17,'#77c69b');ell(x+1,190,11,16,'#111b28');
      ell(x-6,183,5,5,'#fff4d7');ell(x+8,201,2.8,2.8,'#d7f1d6');
    }
    poly([278,218,294,218,286,226],'#ca798d');line([286,225,286,231,278,234,272,232],'#6c5463',2.6);
    line([286,230,295,234,300,231],'#6c5463',2.6);
    for(let j=0;j<3;j++){line([247,218+j*5,220,214+j*8],'#d3ced9',2);line([325,218+j*5,354,214+j*8],'#d3ced9',2);}
    g.restore();
    ell(288,257,48,9,'#ad4657',.055);
    poly([287,264,252,247,251,274,286,269,321,281,321,249],'#e9595f');
    poly([286,268,277,298,293,284,304,291,296,266],'#b73549');
    ell(289,264,8,8,'#ff8271');ell(289,282,6,6,'#edbe72');

g.restore();p.clearRect(0,0,48,32);p.drawImage(scene,0,0,48,32);const a=p.getImageData(0,0,48,32).data;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.font='bold 9px ui-monospace,monospace';ctx.textAlign='center';ctx.textBaseline='middle';for(let y=0,i=0;y<32;y++)for(let x=0;x<48;x++,i+=4){const r=a[i],gr=a[i+1],b=a[i+2],alpha=a[i+3]/255;if(alpha<.2)continue;const v=(r*.22+gr*.67+b*.11)/255;ctx.fillStyle='rgba('+Math.min(255,r*1.25)+','+Math.min(255,gr*1.25)+','+Math.min(255,b*1.25)+','+alpha+')';ctx.fillText('·:+=*xo#%@'[Math.min(9,Math.floor(v*10.5))],(x+.5)*8,(y+.5)*6.875);}}draw();})();
