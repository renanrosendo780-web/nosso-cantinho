/* Original generative ASCII art for Nosso Cantinho. The images are sampled into colored glyphs;
   the tree itself is a seeded point-cloud renderer, not a video or an imported reel. */
(function(g){'use strict';
const W=720,H=760, CX=360, TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,q)=>a+(b-a)*q;
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand=rng(20261228), chars='@#%M&$0O+=*:.';
const pick=(s,n)=>s[Math.floor(n*s.length)%s.length];
const G=6.9, GX=Math.floor(W/G),GY=Math.floor(H/G), SIZE=GX*GY;
const foliage=['#16422e','#1e5637','#266943','#2e8050','#39985e','#46b16e','#64cc88','#84e39a','#a4edb0'];
const bulbs=['#e94652','#f1cb60','#4e98f7','#d875c8','#ee8056'];
const palette=[...foliage,'#42311c','#62422b','#92613a','#8b9cac','#bccadc','#ebf2fa','#fcde77','#ffeaab','#fff4d3',...bulbs,'#fff9e7'];
const TREE=Array.from({length:11300},()=>{const h=Math.pow(rand(),1.18), ang=rand()*TAU;return {h,ang,rad:Math.sqrt(rand()),v:rand(),j:rand(),g:Math.floor(rand()*chars.length)}});
const SNOW=Array.from({length:1800},()=>{let a=rand()*TAU,r=Math.sqrt(rand());return {x:CX+Math.cos(a)*r*310,y:596+Math.sin(a)*r*58,k:rand(),g:rand()}});
const SKY=Array.from({length:145},()=>({x:rand()*W,y:rand()*H,r:rand(),v:rand(),g:rand()}));
const ORN=Array.from({length:37},(_,i)=>({h:.08+rand()*.83,a:rand()*TAU,c:i%bulbs.length,s:9+rand()*7}));
const LIGHT=Array.from({length:116},()=>({h:.06+rand()*.91,a:rand()*TAU,p:rand()*TAU}));
const GAR=Array.from({length:610},(_,i)=>({h:.035+.92*i/609,a:i/609*TAU*5.7}));
const FLAKES='·.*+✦';
function radius(h){let k=h*6-Math.floor(h*6);return (240*(1-h)+7)*(.72+.31*k)}
function glow(ctx,x,y,r,col,alpha){let a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(.26,col);a.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function poly(ctx,pts,fill,stroke,width=1){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function round(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function starShape(ctx,x,y,r,alpha,t){
 ctx.save();ctx.globalAlpha=alpha;glow(ctx,x,y,r*3.6,'#eeb74e',.30);glow(ctx,x,y,r*1.7,'#ffe08d',.55);
 const pts=Array.from({length:10},(_,i)=>{let a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;return [x+Math.cos(a)*rr,y+Math.sin(a)*rr]});
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='10px monospace';
 // Glyphs fill the original five-pointed silhouette; radiating lines are gentle, never stroboscopic.
 let inside=(xx,yy)=>{let hit=false;for(let i=0,j=9;i<10;j=i++){let [xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>yy)!=(yj>yy))&&(xx<(xj-xi)*(yy-yi)/(yj-yi)+xi))hit=!hit}return hit};
 for(let yy=y-r;yy<=y+r;yy+=6)for(let xx=x-r;xx<=x+r;xx+=6)if(inside(xx,yy)){ctx.fillStyle='#fff0b1';ctx.fillText(pick('✧*+0',((xx+yy)*.17+100)%1),xx,yy)}
 ctx.strokeStyle='#ffd888';ctx.lineWidth=1.3;ctx.globalAlpha=alpha*.65;
 const ray=r*(1.6+.10*Math.sin(t*2));
 for(let i=0;i<4;i++){let a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(x-Math.cos(a)*ray,y-Math.sin(a)*ray);ctx.lineTo(x+Math.cos(a)*ray,y+Math.sin(a)*ray);ctx.stroke()}
 ctx.restore();
}
function night(ctx,t,warm=false){
 let b=ctx.createRadialGradient(CX,warm?310:360,30,CX,360,470);b.addColorStop(0,warm?'#251b14':'#0e2029');b.addColorStop(1,'#050910');
 ctx.fillStyle=b;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='9px monospace';
 for(const p of SKY){let y=(p.y+t*(1.6+p.v*5))%H;ctx.globalAlpha=.15+.29*p.r+.15*Math.sin(t*.7+p.x);
 ctx.fillStyle=p.r>.87?'#f5e9cb':'#b0c8de';ctx.fillText(pick(FLAKES,p.g),p.x,y)}ctx.globalAlpha=1;
}
function makeSprite(url){
 const image=new Image();let canvas=null,ready=false;
 image.onload=()=>{
  const ratio=image.naturalWidth/image.naturalHeight, cols=Math.floor(102*Math.min(1,ratio)), rows=Math.max(38,Math.floor(cols/ratio*.99));
  const sample=document.createElement('canvas');sample.width=cols;sample.height=rows;const sc=sample.getContext('2d',{willReadFrequently:true});
  sc.drawImage(image,0,0,cols,rows);const pixels=sc.getImageData(0,0,cols,rows).data;
  canvas=document.createElement('canvas');canvas.width=cols*6;canvas.height=rows*6;const ctx=canvas.getContext('2d');
  ctx.font='bold 7.8px ui-monospace, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let p=(y*cols+x)*4,[r,g,b,a]=pixels.subarray(p,p+4);if(a<38)continue;
   const l=(r*.2126+g*.7152+b*.0722)/255;
   const glyph=pick(l>.7?'@#%M0':l>.36?'%#*+O':'#*+:',((x*11939+y*8347)%997)/997);
   ctx.fillStyle='rgba('+Math.min(255,r*1.16+12)+','+Math.min(255,g*1.16+12)+','+Math.min(255,b*1.16+12)+','+(Math.min(1,a/255*.98+.10))+')';ctx.fillText(glyph,x*6+3,y*6+3)}
  ready=true
 };image.src=url;return {get ready(){return ready},draw(ctx,cx,cy,maxw,maxh,alpha=1,scale=1){
  if(!ready)return false;let f=Math.min(maxw/canvas.width,maxh/canvas.height)*scale,w=canvas.width*f,h=canvas.height*f;
  ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.drawImage(canvas,cx-w/2,cy-h/2,w,h);ctx.restore();return true
 }}
}
let catSprite,flowerSprite;
function load(){catSprite||=(makeSprite('cp-cat-v38.png'));flowerSprite||=(makeSprite('cp-bouquet-v38.png'));}
let giftRaster=null;
function buildGift(){if(giftRaster)return giftRaster;let s=document.createElement('canvas');s.width=36;s.height=28;let c=s.getContext('2d');
 c.fillStyle='#881d37';c.fillRect(5,9,27,16);c.fillStyle='#b82d4a';c.fillRect(4,9,22,16);c.fillStyle='#ed4260';c.fillRect(3,6,26,5);c.fillStyle='#9e2238';c.fillRect(28,6,6,5);c.fillStyle='#c38e32';c.fillRect(14,6,5,19);c.fillStyle='#fcdc80';c.fillRect(15,6,3,19);c.fillStyle='#ffe6a4';c.fillRect(4,13,22,2);c.fillRect(28,13,4,2);
 c.strokeStyle='#ffe1a0';c.lineWidth=1.2;c.beginPath();c.moveTo(17,6);c.bezierCurveTo(2,-1,5,9,17,6);c.bezierCurveTo(34,-1,30,9,17,6);c.stroke();const a=c.getImageData(0,0,36,28).data;
 giftRaster=document.createElement('canvas');giftRaster.width=216;giftRaster.height=168;let q=giftRaster.getContext('2d');q.textBaseline='middle';q.textAlign='center';q.font='7.5px monospace';
 for(let y=0;y<28;y++)for(let x=0;x<36;x++){let p=(y*36+x)*4;if(a[p+3]<25)continue;q.fillStyle='rgba('+a[p]+','+a[p+1]+','+a[p+2]+','+a[p+3]/255+')';q.fillText(pick('@#%0+',(x*7+y*3)%5/5),x*6+3,y*6+3)}
 return giftRaster}
function giftArt(ctx,x,y,w,alpha=1){let r=buildGift();ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(r,x-w/2,y-w*.39,w,w*.78);ctx.restore()}
function openGift(ctx,x,y,w,t){const r=buildGift(),h=w*.78,q=smooth(t/.55),top=h*.43;ctx.save();ctx.translate(x,y);ctx.drawImage(r,0,r.height*.43,r.width,r.height*.57,-w/2,-h/2+top,w,h-top);ctx.save();ctx.translate(-w*.31,-h*.14);ctx.rotate(-q*.55);ctx.translate(-q*9,-q*45);ctx.drawImage(r,0,0,r.width,r.height*.43,-w*.19,-top*.68,w,top);ctx.restore();ctx.restore();}
function drawTree(ctx,time,s,reduce){
 const t=reduce?8.5:Math.min(8.5,time),angle=CantinhoPrelude.treeAngle(t),growth=smooth((t-1.15)/5.25);
 night(ctx,reduce?8.5:time,false);
 const depth=new Float32Array(SIZE);depth.fill(-1e6);const colors=new Int16Array(SIZE);colors.fill(-1);const glyphs=new Uint8Array(SIZE);
 function plot(x,y,z,c,k){let xx=Math.floor(x/G),yy=Math.floor(y/G);if(xx<0||xx>=GX||yy<0||yy>=GY)return;let i=yy*GX+xx;if(z>=depth[i]){depth[i]=z;colors[i]=c;glyphs[i]=k%chars.length}}
 for(let p of SNOW)if(t>.4)plot(p.x,p.y,-700+p.k,12+Math.floor(p.k*3),Math.floor(p.g*chars.length));
 const base=596, height=493;
 const proj=(h,a,r)=>{a+=angle;let x=Math.cos(a)*r,z=Math.sin(a)*r,scale=1+z/1200;return [CX+x*scale,base-h*height-z*.17,z]};
 // The trunk grows before the cone; branches assemble from the ground upward.
 for(let j=0;j<11;j++)for(let k=0;k<7;k++){let y=base-j*6;if(t>.8+j*.015)plot(CX+(k-3)*6,y,10,9+(j+k)%3,k+j)}
 for(let p of TREE){if(p.h>growth)continue;
  const r=radius(p.h)*p.rad*.99;let [x,y,z]=proj(p.h,p.ang,r);
  const settle=clamp((growth-p.h)*6+.07);const wobble=(1-settle)*35; x+=Math.cos(p.ang*5+t*4)*wobble;y+=Math.sin(p.ang*7+t*3)*wobble;
  let c=clamp(Math.floor(1.5+p.v*4+(z/radius(p.h)+1)*1.15),0,8);
  plot(x,y,z,c,p.g);
 }
 const decorate=smooth((t-4.7)/2.25);
 for(const p of GAR){if(p.h>decorate||p.h>growth)continue;let [x,y,z]=proj(p.h,p.a,radius(p.h)*1.005+5);plot(x,y,z+7,15,7)}
 for(const p of ORN){if(p.h>decorate||p.h>growth)continue;let [xx,yy,z]=proj(p.h,p.a,radius(p.h)+3);for(let y=-p.s;y<=p.s;y+=G*.7)for(let x=-p.s;x<=p.s;x+=G*.7)if(x*x+y*y<p.s*p.s)plot(xx+x,yy+y,z+Math.sqrt(Math.max(0,p.s*p.s-x*x-y*y))+5,18+p.c,Math.round((x+y+55)%10))}
 const lights=[];
 for(let p of LIGHT){if(p.h>decorate||p.h>growth)continue;let [x,y,z]=proj(p.h,p.a,radius(p.h)+6);plot(x,y,z+13,17,8);if(z>=-5)lights.push({x,y,z,p})}
 ctx.font='8.75px ui-monospace, Menlo, Consolas, monospace';ctx.textBaseline='middle';ctx.textAlign='center';
 for(let i=0;i<SIZE;i++)if(colors[i]>=0){ctx.fillStyle=palette[colors[i]]||'#d5e8e8';ctx.fillText(chars[glyphs[i]],(i%GX+.5)*G,(Math.floor(i/GX)+.5)*G)}
 // Real colored ornaments and spiral glimmer, with a low-intensity shimmer at rest.
 for(let p of lights){let a=.25+.42*(.5+.5*Math.sin(time*2.15+p.p.p));glow(ctx,p.x,p.y,10,'#ffde86',a*.45);ctx.globalAlpha=a;ctx.fillStyle='#fff8d3';ctx.fillText('*',p.x,p.y);ctx.globalAlpha=1}
 const path=(u)=>{if(u<1.25){let q=smooth(u/1.25);return [lerp(692,360,q)+24*Math.sin(q*Math.PI),lerp(20,595,q)-80*Math.sin(q*Math.PI)]}let q=smooth((u-1.25)/6.5);return [360+22*Math.sin(q*TAU)*(1-q),lerp(595,73,q)]};
 if(t<7.9){for(let j=1;j<26;j++){let u=Math.max(0,t-j*.035),[x,y]=path(u);ctx.globalAlpha=(1-j/26)*.8;ctx.fillStyle=j%3?'#ffcf60':'#fff5b1';ctx.font='11px monospace';ctx.fillText(j%3?'·':'✧',x,y);ctx.globalAlpha=1}}
 let [sx,sy]=path(t);if(t>=7.9){sx=CX;sy=73}starShape(ctx,sx,sy,21+7*smooth((t-6.4)/1.2),1,time);
 if(s==='gift'){let bounce=reduce?0:Math.pow(Math.max(0,Math.sin(time*4.3)),1.5)*21;giftArt(ctx,CX,662-bounce,164);glow(ctx,CX,690,65,'#bf334f',.12)}
}
function moon(ctx,x,y,r){glow(ctx,x,y,r*1.4,'#86b7ef',.15);ctx.font='8px monospace';ctx.textAlign='center';ctx.textBaseline='middle';for(let dy=-r;dy<=r;dy+=7)for(let dx=-r;dx<=r;dx+=7)if(dx*dx+dy*dy<r*r){let q=((dx*19+dy*13+48991)%37+37)%37;ctx.fillStyle=q<15?'#395472':'#7593b5';ctx.globalAlpha=.25+(1-(dx*dx+dy*dy)/(r*r))*.3;ctx.fillText(q%2?'·':':',x+dx,y+dy)}ctx.globalAlpha=1}
function fallbackCat(ctx,cx,cy){ctx.font='38px monospace';ctx.textAlign='center';ctx.fillStyle='#e0e7ef';['/\\___/\\','(  o o  )','  =^=  ',' /  ♡  \\','(_______)'].forEach((s,i)=>ctx.fillText(s,cx,cy-86+i*35))}
function fallbackFlowers(ctx,x,y){ctx.font='36px monospace';ctx.textAlign='center';ctx.fillStyle='#89c9ff';['✿ ✿ ✿',' ✿ ✿ ','  \\|/ ','   🎀  '].forEach((s,i)=>ctx.fillText(s,x,y-68+i*35))}
function catScene(ctx,s,t,reduce){
 load();night(ctx,t);moon(ctx,555,172,89);
 // Original small tree silhouettes behind the cat; snow drifts behind, not over the face.
 for(let j=0;j<3;j++){ctx.globalAlpha=.12;let b=170+j*40;poly(ctx,[[b,85],[b-64,335],[b+64,335]],'#1b7855');ctx.globalAlpha=1}
 const q=s==='cat'?smooth(t/1.55):1,cy=lerp(705,395,q)+Math.sin(t*1.8)*2,cx=lerp(360,253,q);
 if(!catSprite.draw(ctx,cx,cy,400,525,1,1+.008*Math.sin(t*2)))fallbackCat(ctx,cx,cy);
 // A tiny blink indicator and slow breath: pose emerges physically from the present.
 if(s==='cat'||s==='bouquet'||s==='ticketOffer'||s==='ticket'){openGift(ctx,lerp(360,253,q),665,202,s==='cat'?t:2);if(q>.35){ctx.globalAlpha=.6;ctx.fillStyle='#edc078';ctx.font='13px monospace';ctx.fillText('✧',365,550);ctx.globalAlpha=1}}
 if(s==='cat'||s==='bouquet'){let bq=s==='cat'?smooth((t-.8)/.9):1;let fx=lerp(316,506,bq),fy=lerp(554,387,bq)+Math.sin(t*2)*4;
  glow(ctx,fx,fy,150,'#326fa5',.09*bq);
  if(!flowerSprite.draw(ctx,fx,fy,285,450,bq,1))fallbackFlowers(ctx,fx,fy);
  for(let i=0;i<17;i++){let r=SKY[i];ctx.fillStyle=i%2?'#9cd8ff':'#548bcf';ctx.globalAlpha=.48;ctx.font='13px monospace';ctx.fillText(i%2?'✧':'·',375+(r.x*.46+t*(3+r.v*3))%308,130+(r.y+t*12)%500);ctx.globalAlpha=1}
 }
 if(s==='ticketOffer'||s==='ticket'){let p=s==='ticketOffer'?smooth(t/.9):1;drawTicket(ctx,lerp(310,521,p),lerp(503,412,p),246,-.10,p)}
}
function drawTicket(ctx,x,y,w,angle=0,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;let h=w*.49;
 glow(ctx,0,0,w*.63,'#e9bb62',.24);round(ctx,-w/2,-h/2,w,h,10,'#f3e1a7','#ba944e');ctx.strokeStyle='#98723a';ctx.setLineDash([5,5]);ctx.strokeRect(-w/2+9,-h/2+9,w-18,h-18);ctx.setLineDash([]);
 ctx.strokeStyle='#9c7740';ctx.beginPath();ctx.moveTo(w*.25,-h/2);ctx.lineTo(w*.25,h/2);ctx.stroke();ctx.fillStyle='#382b3c';ctx.font='bold '+Math.round(w*.085)+'px Georgia';ctx.textAlign='center';ctx.fillText('CINEMA',-w*.09,-h*.08);ctx.font=Math.round(w*.043)+'px monospace';ctx.fillText('2 LUGARES  ·  ♡',-w*.09,h*.25);
 for(let i=0;i<9;i++)ctx.fillRect(w*.29+i*4,-h*.19,i%3===0?3:1,h*.38);ctx.restore()}
function lobby(ctx,s,t,reduce){
 night(ctx,t,true);const q=s==='admission'?clamp(t/3.6):0;
 // Depth: an original moody art-deco cinema facade, ticket office and red carpet.
 let floor=ctx.createLinearGradient(0,490,0,H);floor.addColorStop(0,'#311b26');floor.addColorStop(1,'#101423');ctx.fillStyle=floor;ctx.fillRect(0,494,W,266);
 poly(ctx,[[283,493],[437,493],[657,H],[65,H]],'#6d2435','#d4a34d',2);
 for(let i=0;i<9;i++){let k=i/9,y=493+k*k*267;ctx.strokeStyle='#bc5266';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(lerp(283,65,k*k),y);ctx.lineTo(lerp(437,657,k*k),y);ctx.stroke()}
 round(ctx,72,112,576,397,18,'#192235','#886230');round(ctx,90,132,540,102,8,'#691f36','#e7b356');round(ctx,110,148,500,73,3,'#231524','#e8ad52');
 ctx.font='bold 48px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffe9ae';ctx.shadowColor='#dfac57';ctx.shadowBlur=15;ctx.fillText('C I N E M A',360,196);ctx.shadowBlur=0;
 for(let i=0;i<23;i++){let x=106+i*23;glow(ctx,x,139,12,'#ffd48b',.30);ctx.fillStyle='#ffedbd';ctx.beginPath();ctx.arc(x,139,2.6,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(x,227,2.6,0,TAU);ctx.fill()}
 round(ctx,108,247,183,238,5,'#382738','#ad8548');round(ctx,121,277,157,106,3,'#132437','#d3aa6d');ctx.fillStyle='#e7cf9d';ctx.font='bold 15px monospace';ctx.fillText('JARVIS',199,267);ctx.font='12px monospace';ctx.fillText('BILHETERIA',199,402);
 // Robot concierge, lit blue eyes; a mechanical arm receives the ticket.
 const roboX=202,roboY=328;round(ctx,roboX-35,roboY-21,70,50,12,'#8a9bac','#a9c0cb');round(ctx,roboX-29,roboY-14,58,33,9,'#132237','#51749a');
 for(let x of [roboX-14,roboX+14]){glow(ctx,x,roboY,20,'#57c8ff',.38);ctx.fillStyle='#9de8ff';ctx.beginPath();ctx.arc(x,roboY,4.2,0,TAU);ctx.fill()}
 ctx.strokeStyle='#b1c3d6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(roboX,roboY-21);ctx.lineTo(roboX,roboY-34);ctx.stroke();glow(ctx,roboX,roboY-35,10,'#6bdcff',.4);
 round(ctx,roboX-33,roboY+27,66,26,6,'#8a9bac','#d1dbe0');
 const hand=smooth((q-.19)/.34);ctx.strokeStyle='#7b95ac';ctx.lineCap='round';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(231,366);ctx.lineTo(240+57*hand,353+18*hand);ctx.stroke();
 round(ctx,114,379,175,12,4,'#bb9355','#e9ba75');
 // Main theatre doors and warm light reveal as the ticket is validated.
 round(ctx,321,246,286,247,7,'#10151d','#b58a49');
 const door=smooth((q-.66)/.30),gap=127*door;
 let doorGlow=ctx.createLinearGradient(320,0,608,0);doorGlow.addColorStop(0,'#854b30');doorGlow.addColorStop(.5,'#f6c476');doorGlow.addColorStop(1,'#854b30');ctx.fillStyle=doorGlow;ctx.fillRect(330,256,268,228);
 ctx.fillStyle='#592438';ctx.fillRect(330,256,134-gap,228);ctx.fillRect(464+gap,256,134-gap,228);ctx.strokeStyle='#bb8653';ctx.strokeRect(330,256,134-gap,228);ctx.strokeRect(464+gap,256,134-gap,228);ctx.fillStyle='#d8b161';ctx.fillRect(450-gap,366,4,26);ctx.fillRect(474+gap,366,4,26);
 // A couple represented as original silhouettes, not copies of private photos.
 const walk=smooth(Math.max(0,(q-.67)/.33));const px=360+walk*95,py=632-walk*135,sc=1-walk*.52;
 function person(x,y,col,bun){ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,-109,22,0,TAU);ctx.fill();if(bun){ctx.beginPath();ctx.arc(-18,-111,12,0,TAU);ctx.fill()}round(ctx,-23,-83,46,65,13,col);ctx.strokeStyle=col;ctx.lineCap='round';ctx.lineWidth=13;for(let k of [-1,1]){ctx.beginPath();ctx.moveTo(k*11,-20);ctx.lineTo(k*13,18+(k===1?2:0));ctx.stroke()}ctx.restore()}
 person(px-29*sc,py,'#0a1425',false);person(px+25*sc,py+5,'#15243a',true);
 let ticketq=smooth((q-.12)/.48);if(q<.66)drawTicket(ctx,lerp(px-42,284,ticketq),lerp(py-78,371,ticketq),lerp(104,66,ticketq),-.11,1);
 if(q>.49&&q<.90){ctx.save();ctx.translate(385,548);ctx.rotate(-.07);round(ctx,-153,-25,306,50,8,'#183a38','#9de7ba');ctx.fillStyle='#c5ffce';ctx.font='bold 20px monospace';ctx.textAlign='center';ctx.fillText('INGRESSO VALIDADO ✓',0,7);ctx.restore()}
 if(q>.89){ctx.fillStyle='rgba(255,225,169,'+(smooth((q-.89)/.11)*.8)+')';ctx.fillRect(0,0,W,H)}
}
function create(canvas){const ctx=canvas.getContext('2d',{alpha:false});canvas.width=W;canvas.height=H;let settled=null;return {draw(state,t,reduce=false){
  if(state==='tree'||state==='gift'||['cat','bouquet','ticketOffer','ticket'].includes(state))load();
  if(state==='tree')drawTree(ctx,t,state,reduce);
  else if(state==='gift'){if(!settled){settled=document.createElement('canvas');settled.width=W;settled.height=H;drawTree(settled.getContext('2d'),8.5,'tree',false)}ctx.drawImage(settled,0,0);const bounce=reduce?0:Math.pow(Math.max(0,Math.sin(t*4.3)),1.5)*21;giftArt(ctx,CX,662-bounce,164);glow(ctx,CX,690,65,'#bf334f',.12);for(let i=0;i<30;i++){const p=SKY[i];ctx.globalAlpha=.6;ctx.fillStyle='#cce4f7';ctx.font='9px monospace';ctx.fillText('·',p.x,(p.y+t*11)%H)}ctx.globalAlpha=1;}
  else if(['cat','bouquet','ticketOffer','ticket'].includes(state))catScene(ctx,state,reduce?Math.max(2,t):t,reduce);
  else if(['lobby','admission'].includes(state))lobby(ctx,state,reduce?3.6:t,reduce);
  else night(ctx,t);
},assetsReady:()=>!!catSprite?.ready&&!!flowerSprite?.ready}}
g.CantinhoArt={create};
})(globalThis);
