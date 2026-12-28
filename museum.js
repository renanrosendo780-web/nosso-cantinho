/* Museum of memories: original lightweight 3D geometry, projected using Canvas 2D; no network. */
(function(global){
 'use strict';
 const TAU=Math.PI*2,PI=Math.PI;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const finite=v=>typeof v==='number'&&Number.isFinite(v);
 const choices=Object.freeze(['bouquet','ticket','show','frame','clock','dance','gift']);
 const labels=Object.freeze({bouquet:'Modelo 3D ilustrativo do primeiro buquê',ticket:'Modelo 3D ilustrativo de um ingresso de cinema',show:'Modelo 3D ilustrativo de um microfone do show',frame:'Modelo 3D ilustrativo de uma moldura de exposição',clock:'Modelo 3D simbólico de um relógio antigo',dance:'Modelo 3D simbólico de duas sapatilhas de dança',gift:'Modelo 3D simbólico de uma caixa de Natal'});
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
 const norm=v=>{const n=Math.hypot(...v)||1;return mul(v,1/n)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const face=(pts,color)=>({pts,color});
 const rgb=(hex,k)=>'#'+hex.replace('#','').match(/.{2}/g).map(n=>Math.round(clamp(parseInt(n,16)*k,0,255)).toString(16).padStart(2,'0')).join('');
 const wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
 const defaults=()=>({yaw:-.27,pitch:.12});
 function rotateState(state,dx,dy){return {yaw:wrap((finite(state?.yaw)?state.yaw:0)+(finite(dx)?dx:0)),pitch:clamp((finite(state?.pitch)?state.pitch:0)+(finite(dy)?dy:0),-1.15,1.15)};}
 function action(state,name){if(name==='reset')return defaults();const map={left:[-.26,0],right:[.26,0],up:[0,.18],down:[0,-.18]};return map[name]?rotateState(state,...map[name]):state;}
 function box(c,w,h,d,color){const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>add(c,[v[0]*w/2,v[1]*h/2,v[2]*d/2]));return [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]].map(ids=>face(ids.map(i=>p[i]),color));}
 function extrude(points,z,depth,color){let a=points.map(p=>[...p,z-depth/2]),b=points.map(p=>[...p,z+depth/2]),m=[face([...a].reverse(),color),face(b,color)];for(let i=0;i<a.length;i++){let j=(i+1)%a.length;m.push(face([a[i],a[j],b[j],b[i]],color))}return m;}
 function cylinder(a,b,r1,r2,color,n=12){const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0])),v=cross(axis,u);let lo=[],hi=[];for(let i=0;i<n;i++){const t=TAU*i/n,q=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));lo.push(add(a,mul(q,r1)));hi.push(add(b,mul(q,r2)));}let out=[face([...lo].reverse(),color),face(hi,color)];for(let i=0;i<n;i++){let j=(i+1)%n;out.push(face([lo[i],lo[j],hi[j],hi[i]],color));}return out;}
 function ellipsoid(c,rx,ry,rz,color,tilt=0,n=10,m=6){const p=(a,b)=>{const x=rx*Math.cos(a)*Math.sin(b),y=ry*Math.sin(a)*Math.sin(b),z=rz*Math.cos(b);return add(c,[x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt),z]);};const out=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,s=PI*j/m,t=PI*(j+1)/m;out.push(face([p(a,s),p(b,s),p(b,t),p(a,t)],color));}return out;}
 function glyphText(text,x,y,z,size,color){
   const letters={C:['111','100','100','100','111'],I:['111','010','010','010','111'],N:['1001','1101','1011','1001','1001'],E:['111','100','110','100','111'],M:['10001','11011','10101','10001','10001'],A:['010','101','111','101','101'],'0':['111','101','101','101','111'],'2':['111','001','111','100','111'],'1':['010','110','010','010','111'],'/':['001','001','010','100','100']};let cur=x,faces=[];
   for(const ch of text){const rows=letters[ch];if(!rows){cur+=size*3;continue;}for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++)if(rows[j][i]==='1')faces.push(...box([cur+i*size,y-j*size,z],size*.97,size*.97,.002,color));cur+=(rows[0].length+1)*size;}return faces;
 }
 function ticket(){const p=[[-2,-.93],[1.97,-.93],[1.97,-.40],[1.78,-.26],[1.97,-.12],[1.97,.93],[-2,.93],[-2,.38],[-1.81,.22],[-2,.08]];const f=extrude(p,0,.12,'#f3d99f');
  f.push(...box([-1.56,0,.065],.018,1.74,.006,'#46698a'),...box([.96,0,.066],.014,1.74,.006,'#46698a'),...box([-.3,.76,.068],2.37,.07,.008,'#24537d'),...box([-.29,-.76,.068],2.37,.07,.008,'#24537d'));
  f.push(...glyphText('CINEMA',-1.37,.42,.076,.073,'#173e64'),...glyphText('02/11',-1.18,-.17,.076,.047,'#4b6a87'));
  for(let i=0;i<10;i++)f.push(...box([1.10+i*.073,.13,.075],i%3===0?.036:.019,.73,.006,'#244664'));
  for(let i=0;i<9;i++)f.push(...box([1.03,-.8+i*.20,.075],.047,.10,.007,'#a88a5d'));
  f.push(...ellipsoid([.48,-.40,.083],.20,.20,.009,'#db9a6b',0,8,4));return f;
 }
 function petalFlower(f,c,r,color,center,petals=9,z=0){
   for(let i=0;i<petals;i++){const a=i*TAU/petals;let pts=[];for(let j=0;j<8;j++){const t=TAU*j/8,d=r*(.53+.44*Math.cos(t)),side=r*.24*Math.sin(t);pts.push([c[0]+Math.cos(a)*d-Math.sin(a)*side,c[1]+Math.sin(a)*d+Math.cos(a)*side,c[2]+z+.035*Math.sin(t)+.028*d]);}f.push(face(pts,color));}
   f.push(...ellipsoid(add(c,[0,0,.07+z]),r*.27,r*.27,.115,center,0,10,5));
 }
 function bouquet(){let f=[];const flowers=[[-.76,1.12,.38,.55,'#ffca45','#764221',12],[.37,1.35,.13,.48,'#e1b8a3','#bd724d',7],[.92,.78,.27,.43,'#f6cbc3','#d79f79',7],[-.15,.83,.58,.45,'#f5d6be','#c48e5e',8],[.74,.20,.35,.31,'#75a9df','#c4d4eb',6],[-.84,.35,.45,.29,'#83b7e4','#cfdfef',6],[-.17,.34,.63,.31,'#87b6e3','#e0cfab',6],[.18,1.75,-.12,.22,'#8ec2ed','#e4e9f6',6]];
  for(const [x,y,z,r,color,ctr,n] of flowers){f.push(...cylinder([0,-1.55,-.06],[x,y,z],.024,.025,'#49775a',5));petalFlower(f,[x,y,z],r,color,ctr,n);}
  for(let i=0;i<6;i++){const a=i*TAU/6,xx=Math.cos(a),zz=Math.sin(a)*.38;f.push(face([[0,-1.35,0],[xx*.9,-.15,zz],[xx*.85,.54,zz-.11],[xx*.26,-.25,zz+.02]],i%2?'#376f65':'#558874'));}
  f.push(...extrude([[-.25,-1.6],[-1.18,.31],[0,-.14],[1.24,.24],[.28,-1.6]],-.23,.09,'#568cb9'));
  f.push(...extrude([[-.24,-1.57],[-.91,.02],[-.45,.25],[.34,-.15],[1.03,.20],[.28,-1.57]],.50,.055,'#92b9d8'));
  f.push(...cylinder([-.24,-.99,.49],[.28,-.99,.49],.10,.11,'#225380',9));
  f.push(...ellipsoid([-.42,-.96,.57],.31,.15,.08,'#2f6096',-.40,8,5),...ellipsoid([.44,-.93,.57],.31,.15,.08,'#2f6096',.37,8,5),...ellipsoid([0,-.96,.60],.13,.12,.07,'#1b456f',.0,8,5));
  f.push(face([[0,-1,.61],[-.14,-1.53,.51],[-.42,-1.38,.6]],'#234f84'),face([[.07,-1,.61],[.44,-1.45,.52],[.23,-1.53,.61]],'#326ca6'));return f;
 }
 function show(){let f=[];const a=[-.95,-1.42,.1],b=[.54,.64,.1],c=[.89,1.13,.1];f.push(...cylinder(a,b,.17,.25,'#345d85',14),...cylinder(b,c,.34,.34,'#9bbbdb',14));
  f.push(...ellipsoid(c,.35,.36,.34,'#a0c0d7',-.56,14,8),...cylinder([.47,.56,.1],[.60,.74,.1],.26,.28,'#d6bc86',14),...cylinder(a,[-.79,-1.23,.1],.18,.19,'#d6bc86',12));
  f.push(...box([-.25,-.46,.33],.10,.19,.035,'#152f4c').map(q=>face(q.pts.map(p=>{const x=p[0]+.25,y=p[1]+.46,t=-.62;return [-.25+x*Math.cos(t)-y*Math.sin(t),-.46+x*Math.sin(t)+y*Math.cos(t),p[2]]}),q.color)));
  for(let i=0;i<5;i++){const q=.65+i*.10;f.push(...cylinder([q,.72,.00],[q+.14,.9,.23],.009,.009,'#355c82',5))}
  return f;
 }
 function frame(){let f=[];const c='#d2af7a';f.push(...box([0,1.27,0],3.04,.27,.38,c),...box([0,-1.27,0],3.04,.27,.38,c),...box([-1.40,0,0],.27,2.37,.38,c),...box([1.40,0,0],.27,2.37,.38,c),...box([0,0,-.13],2.6,2.37,.15,'#d9d0bb'));
  f.push(...box([0,0,-.027],2.48,2.23,.02,'#d5e6ed'));
  const polys=[
   [[[ -1.24,-1.10],[1.24,-1.10],[1.24,-.50],[-1.24,-.70]],'#4a7497'],
   [[[-1.24,-.78],[-.55,.33],[.16,-.56],[.85,.22],[1.24,-.27],[1.24,-1.11],[-1.24,-1.11]],'#598ba5'],
   [[[-1.24,.87],[-1.24,.10],[.13,.73],[1.24,.90],[1.24,1.11],[-1.24,1.11]],'#90bfd2'],
   [[[-1.24,-1.11],[.31,-1.11],[.73,-.38],[-.08,-.47]],'#d4c899'],
   [[[-1.24,.26],[-.43,.87],[.11,.80],[-.39,.12]],'#f0e6c1'],
   [[[.1,-.28],[1.24,.36],[1.24,.71],[.54,.25]],'#f7eac7']
  ];for(let index=0;index<polys.length;index++){const [p,color]=polys[index];f.push(face(p.map(a=>[...a,-.009+index*.003]),color));}
  f.push(...ellipsoid([.53,.54,.024],.19,.19,.012,'#f0cd83',0,18,5));return f;
 }
 function clock(){const f=[],gold='#d5b781',navy='#294d70',cream='#eddfbd';
  // A layered solid clock face, scalloped brass bells, double legs, and raised hands.
  f.push(...cylinder([0,0,-.39],[0,0,.18],1.33,1.33,navy,32));
  f.push(...cylinder([0,0,.17],[0,0,.26],1.37,1.34,gold,32));
  f.push(...cylinder([0,0,.26],[0,0,.298],1.19,1.19,'#7c8ea1',32));
  f.push(...cylinder([0,0,.298],[0,0,.315],1.10,1.10,cream,36));
  for(let i=0;i<12;i++){const a=i*TAU/12,r=.94,x=r*Math.sin(a),y=r*Math.cos(a),h=i%3===0?.19:.105;
   f.push(...box([0,0,.328],i%3===0?.078:.045,h,.016,navy).map(q=>face(q.pts.map(p=>[x+p[0]*Math.cos(-a)-p[1]*Math.sin(-a),y+p[0]*Math.sin(-a)+p[1]*Math.cos(-a),p[2]]),q.color)));
  }
  // Decorative 10:10; not a recorded time of the memory.
  for(const [a,l,w] of [[-PI/3,.57,.11],[PI/3,.8,.065]]){const t=[Math.sin(a)*l,Math.cos(a)*l,.35];
   f.push(...cylinder([0,0,.35],t,w/2,w/2,navy,6));
  }
  f.push(...cylinder([0,0,.35],[0,0,.39],.10,.085,gold,12));
  for(const sign of [-1,1]){
   f.push(...cylinder([sign*.72,1.02,-.03],[sign*.91,1.3,-.02],.065,.065,gold,8));
   f.push(...ellipsoid([sign*.97,1.37,-.02],.40,.23,.27,gold,sign*-.49,12,6));
   f.push(...cylinder([sign*.61,-1.11,-.05],[sign*.91,-1.56,-.05],.08,.12,gold,10));
  }
  f.push(...cylinder([0,1.3,-.02],[0,1.63,-.02],.055,.055,gold,8),...ellipsoid([0,1.66,-.02],.12,.065,.095,gold,0,10,5));
  return f;
 }
 function dance(){const f=[],pink='#dca9af',blush='#efc9c5',satin='#bd849a',dark='#af7988';
  // Two original beveled fabric slippers. Rotated solids with feet-shaped lofts, soles,
  // inset openings, satin edge and curled ribbons; not a reconstruction of any outfit.
  const shoe=()=>{
   const q=[],outline=[[-.23,-1.01],[-.42,-.91],[-.45,-.55],[-.38,-.12],[-.48,.35],[-.49,.75],[-.29,1.05],[0,1.14],[.29,1.05],[.49,.75],[.48,.35],[.38,-.12],[.44,-.55],[.42,-.91],[.23,-1.01]];
   q.push(...extrude(outline,-.19,.12,'#b8838d'));
   // Loft from sole to narrower vamp surface; separate front/back heel regions.
   const ys=[-1.00,-.89,-.57,-.20,.12,.52,.83,1.04,1.10],ws=[.25,.4,.42,.36,.41,.48,.43,.28,.10],zs=[-.045,.12,.15,.12,.19,.25,.24,.11,-.05];
   const rings=ys.map((y,i)=>Array.from({length:12},(_,j)=>{const a=TAU*j/12;return [Math.cos(a)*ws[i],y,-.17+Math.max(0,Math.sin(a))*(zs[i]+.17)]}));
   for(let i=0;i<rings.length-1;i++)for(let j=0;j<12;j++){const k=(j+1)%12;q.push(face([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],i>4?blush:pink))}
   // Oval opening and raised satin edge; upper deep-toned lining.
   q.push(...ellipsoid([0,-.43,.155],.235,.44,.055,dark,0,16,6));
   q.push(...ellipsoid([0,-.43,.201],.17,.35,.014,'#8c6578',0,16,5));
   for(let j=0;j<12;j++){const a=TAU*j/12,b=TAU*(j+1)/12;q.push(...cylinder([Math.cos(a)*.227,-.43+Math.sin(a)*.43,.21],[Math.cos(b)*.227,-.43+Math.sin(b)*.43,.21],.021,.021,blush,5))}
   // Tiny bow and soft ribbons lifted in three dimensions.
   q.push(...ellipsoid([0,.21,.29],.09,.06,.045,satin,0,8,5),...ellipsoid([-.13,.22,.29],.13,.055,.024,blush,-.3,8,5),...ellipsoid([.13,.22,.29],.13,.055,.024,blush,.3,8,5));
   for(const sign of [-1,1]){
    let r=[];for(let i=0;i<=12;i++){const t=i/12,rX=sign*(.30+.35*Math.sin(PI*t)),rY=-.72-.67*t,rZ=.20+.35*Math.sin(TAU*t);r.push([[rX-.055,rY,rZ],[rX+.055,rY,rZ+.025*Math.sin(PI*t)]])}
    for(let i=0;i<r.length-1;i++)q.push(face([...r[i],r[i+1][1],r[i+1][0]],i%2?blush:pink));
   }
   return q;
  };
  for(const [dx,dy,dz,angle]of [[-.57,.12,.06,.28],[.60,-.02,-.04,-.30]])for(const item of shoe())f.push(face(item.pts.map(p=>[dx+p[0]*Math.cos(angle)-p[1]*Math.sin(angle),dy+p[0]*Math.sin(angle)+p[1]*Math.cos(angle),p[2]+dz]),item.color));
  return f;
 }
 function gift(){const f=[],blue='#416f9d',light='#7095bb',ribbon='#e7c589',dark='#b79254';
  // Solid lidded box and wrapping ribbons over the four sides and lid.
  f.push(...box([0,-.28,0],2.30,1.91,1.72,blue),...box([0,.79,0],2.48,.30,1.90,light));
  for(const sign of [-1,1]){f.push(...box([0,-.28,sign*.866],.34,1.91,.023,ribbon),...box([sign*1.156,-.28,0],.022,1.91,.34,ribbon));}
  for(const sign of [-1,1]){f.push(...box([0,.79,sign*.956],.34,.30,.02,ribbon),...box([sign*1.246,.79,0],.02,.30,.34,ribbon));}
  f.push(...box([0,.953,0],.34,.018,1.90,ribbon),...box([0,.967,0],2.48,.018,.34,ribbon));
  // Volumetric satin bow loops and trailing ends. Four loops curve upward from the knot.
  for(const sign of [-1,1]){
   for(const z0 of [-.17,.18]){let loop=[];for(let j=0;j<=18;j++){const t=TAU*j/18;const x=sign*(.08+.53*(1-Math.cos(t))),y=1.00+.28*Math.sin(t/2)+.15*Math.sin(t),z=z0+.09*Math.sin(t);loop.push([[x,y-.058,z-.065],[x,y+.058,z+.065]])}
    for(let j=0;j<18;j++){f.push(face([...loop[j],loop[j+1][1],loop[j+1][0]],j%3===0?dark:ribbon))}
   }
   f.push(face([[sign*.08,.994,-.05],[sign*.97,.972,.60],[sign*.58,.982,.68],[sign*.82,.972,.82],[sign*.05,1.0,.23]],ribbon));
  }
  f.push(...ellipsoid([0,1.10,0],.24,.16,.22,ribbon,0,14,8));
  return f;
 }
 function nextDiscovery(current,visited){const start=choices.indexOf(current),seen=new Set(visited||[]);for(let offset=1;offset<=choices.length;offset++){const id=choices[(start+offset)%choices.length];if(!seen.has(id))return id;}return choices[(start+1)%choices.length];}
 const builders={bouquet,ticket,show,frame,clock,dance,gift},cache={};
 function model(id){if(!choices.includes(id))return [];return cache[id]??(cache[id]=builders[id]());}
 function transform(p,state){const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw),cx=Math.cos(state.pitch),sx=Math.sin(state.pitch);const x=p[0]*cy+p[2]*sy,z=p[2]*cy-p[0]*sy;return [x,p[1]*cx-z*sx,p[1]*sx+z*cx];}
 function project(mesh,state,width,height){const camera=8,transformed=mesh.map(f=>({color:f.color,pts:f.pts.map(p=>transform(p,state))}));
  let mx=.01,my=.01,mn=.01;for(const f of transformed)for(const p of f.pts){const k=camera/(camera-p[2]);mx=Math.max(mx,Math.abs(p[0]*k));my=Math.max(my,p[1]*k);mn=Math.max(mn,-p[1]*k);}
  const scale=Math.min(width/5.3,height/4.25,width*.46/mx,height*.435/my,height*.365/mn);
  return transformed.map(f=>{const pts=f.pts,n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));const light=.74+.26*Math.abs(dot(n,norm([-.5,.8,.7])));
   const depth=pts.reduce((s,p)=>s+p[2],0)/pts.length;return {points:pts.map(p=>[width*.5+p[0]*scale*camera/(camera-p[2]),height*.48-p[1]*scale*camera/(camera-p[2]),1/(camera-p[2])]),depth,color:rgb(f.color,light)};}).sort((a,b)=>a.depth-b.depth);
 }
 const edge=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
 function triangulate(p){if(p.length<3)return [];if(p.length===3)return [p];
  const area=p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-a[1]*b[0]},0),sign=area>=0?1:-1;
  if(Math.abs(area)<1e-7)return [];
  let remaining=p.map((_,i)=>i),tris=[],safety=0;
  while(remaining.length>3&&safety++<p.length*p.length){let found=false;for(let i=0;i<remaining.length;i++){
    const ia=remaining[(i+remaining.length-1)%remaining.length],ib=remaining[i],ic=remaining[(i+1)%remaining.length],a=p[ia],b=p[ib],c=p[ic];
    if(edge(a,b,c[0],c[1])*sign<=1e-8)continue;
    if(remaining.some(k=>k!==ia&&k!==ib&&k!==ic&&edge(a,b,p[k][0],p[k][1])*sign>1e-8&&edge(b,c,p[k][0],p[k][1])*sign>1e-8&&edge(c,a,p[k][0],p[k][1])*sign>1e-8))continue;
    tris.push([a,b,c]);remaining.splice(i,1);found=true;break;
  }if(!found)break;}
  if(remaining.length===3)tris.push(remaining.map(i=>p[i]));else if(remaining.length>3)for(let i=1;i+1<remaining.length;i++)tris.push([p[remaining[0]],p[remaining[i]],p[remaining[i+1]]]);return tris;
 }
 function rasterize(ctx,faces,w,h){
  // Per-pixel depth buffer keeps the lettering, petals, frame and other overlapping
  // polygons in their correct order even when rotated around both axes.
  const im=ctx.getImageData(0,0,w,h),data=im.data,zbuf=new Float32Array(w*h);
  for(const face of faces){const hex=face.color.slice(1),cr=parseInt(hex.slice(0,2),16),cg=parseInt(hex.slice(2,4),16),cb=parseInt(hex.slice(4,6),16);
   for(const [a,b,c] of triangulate(face.points)){const area=edge(a,b,c[0],c[1]);if(Math.abs(area)<1e-7)continue;
    const x0=clamp(Math.floor(Math.min(a[0],b[0],c[0])),0,w-1),x1=clamp(Math.ceil(Math.max(a[0],b[0],c[0])),0,w-1);
    const y0=clamp(Math.floor(Math.min(a[1],b[1],c[1])),0,h-1),y1=clamp(Math.ceil(Math.max(a[1],b[1],c[1])),0,h-1);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const ux=x+.5,uy=y+.5,u=edge(b,c,ux,uy)/area,v=edge(c,a,ux,uy)/area,t=1-u-v;if(u<-.000001||v<-.000001||t<-.000001)continue;const z=u*a[2]+v*b[2]+t*c[2],i=y*w+x;if(z<zbuf[i])continue;zbuf[i]=z;const j=i*4;data[j]=cr;data[j+1]=cg;data[j+2]=cb;data[j+3]=255}
   }}
  ctx.putImageData(im,0,0);
 }
 function draw(ctx,id,state,w=640,h=450){ctx.clearRect(0,0,w,h);const shadow=ctx.createRadialGradient(w/2,h*.84,0,w/2,h*.84,w*.31);shadow.addColorStop(0,'rgba(0,0,0,.61)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.translate(w/2,h*.84);ctx.scale(1,.23);ctx.translate(-w/2,-h*.84);ctx.fillStyle=shadow;ctx.fillRect(w*.17,h*.31,w*.66,h*1.06);ctx.restore();
  ctx.beginPath();ctx.ellipse(w/2,h*.89,w*.27,h*.065,0,0,TAU);ctx.fillStyle='#0b1e35';ctx.fill();ctx.beginPath();ctx.ellipse(w/2,h*.87,w*.26,h*.055,0,0,TAU);ctx.fillStyle='#bed2de';ctx.globalAlpha=.38;ctx.fill();ctx.globalAlpha=1;
  rasterize(ctx,project(model(id),state,w,h),w,h);
 }
 function mount(root){if(!root||root.dataset.muMounted)return null;const canvas=root.querySelector('.mu-canvas'),controls=root.querySelector('.mu-controls'),fallback=root.querySelector('.mu-fallback'),buttons=[...root.querySelectorAll('[data-mu-choice]')],stories=[...root.querySelectorAll('[data-mu-story]')];if(!canvas||!controls||buttons.length!==choices.length||stories.length!==choices.length)return null;
  let ctx=null;try{ctx=canvas.getContext('2d')}catch{};root.dataset.muMounted='true';
  let selected='bouquet',rotation=defaults(),drag=null,renderPending=false;
  const visited=new Set(),discovery=root.querySelector('[data-mu-discovery]'),progress=root.querySelector('[data-mu-progress]'),discover=root.querySelector('[data-mu-discover]');
  if(discovery)discovery.hidden=false;
  const visible=()=>!root.closest('[hidden]');
  const rerender=()=>{renderPending=false;if(ctx&&visible())draw(ctx,selected,rotation,canvas.width,canvas.height)};
  const request=()=>{if(visible()&&!renderPending){renderPending=true;if(typeof global.requestAnimationFrame==='function')global.requestAnimationFrame(rerender);else rerender()}};
  function select(id){if(!choices.includes(id))return false;selected=id;rotation=defaults();visited.add(id);
   buttons.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.muChoice===id));b.dataset.muVisited=String(visited.has(b.dataset.muChoice));});
   stories.forEach(a=>{a.hidden=a.dataset.muStory!==id;if(a.hidden){a.querySelector?.('.mu-symbol')?.removeAttribute('open')}});
   if(progress)progress.textContent=visited.size===choices.length?'Todas as 7 peças exploradas ♡':'Peças exploradas: '+visited.size+' de '+choices.length;
   if(discover)discover.textContent=visited.size===choices.length?'✧ Revisitar próxima peça':'✧ Descobrir outra peça';
   canvas.setAttribute('aria-label',labels[id]);request();return true;}
  function act(name){rotation=action(rotation,name);request()}
  buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.muChoice)));
  function discoverNext(){return select(nextDiscovery(selected,visited))}
  discover?.addEventListener('click',discoverNext);
  controls.addEventListener('click',e=>{const btn=e.target.closest('[data-mu-action]');if(btn)act(btn.dataset.muAction)});
  if(ctx){canvas.addEventListener('keydown',e=>{const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'reset'};if(keys[e.key]){e.preventDefault();act(keys[e.key])}});
   canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button>0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.classList.add('mu-dragging');try{canvas.setPointerCapture(e.pointerId)}catch{}});
   canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;rotation=rotateState(rotation,dx*.013,dy*.009);request()});
   const stop=e=>{if(drag&&(!e||e.pointerId===drag.id)){drag=null;canvas.classList.remove('mu-dragging')}};
   canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  }else{canvas.hidden=true;controls.hidden=true;if(fallback)fallback.hidden=false}
  root.ownerDocument?.addEventListener('memorias-view-change',e=>{if(e.detail?.view==='continuation')request()});
  root.ownerDocument?.addEventListener('memorias-extra-change',e=>{if(e.detail?.id==='museu')request()});
  select(selected);
  return {select,act,discoverNext,get state(){return {selected,...rotation,visited:[...visited]}}};
 }
 const api={choices,labels,model,project,triangulate,draw,defaults,rotateState,action,nextDiscovery,mount};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else if(typeof document!=='undefined'){const start=()=>mount(document.getElementById('museu'));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()}
})(typeof globalThis!=='undefined'?globalThis:this);
