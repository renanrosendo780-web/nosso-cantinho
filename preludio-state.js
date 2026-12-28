(function(g){'use strict';
const valid=c=>typeof c==='string'&&c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase()==='BELOA';
const flow=()=>{let state='locked',ticket=false;return{get:()=>state,hasTicket:()=>ticket,send:(ev,c)=>{
if(ev==='unlock'&&state==='locked'&&valid(c))state='tree';
if(ev==='gift'&&state==='tree')state='gift';
if(ev==='ticket'&&state==='gift'){state='ticket';ticket=true;}
if(ev==='cinema'&&ticket)state='cinema';
if(ev==='prelude'&&ticket)state='ticket';
return state;}}};
const mediaController=(video,track)=>{let active=false,loaded=false;return{sync:(state,visible)=>{
const next=state==='cinema'&&visible===true;
if(next&&!loaded){video.setAttribute('src','Cinema.mp4?v=37');track.setAttribute('src','Cinema.vtt?v=37');video.setAttribute('preload','metadata');video.load();loaded=true;}
if(active&&!next)video.pause();active=next;
},retry:()=>{if(active&&loaded){video.pause();video.load();return true}return false}}};
const api={valid,flow,mediaController};if(typeof module==='object'&&module.exports)module.exports=api;else g.CantinhoPrelude=api;
})(globalThis);
