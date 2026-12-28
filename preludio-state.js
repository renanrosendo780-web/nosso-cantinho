(function(g){'use strict';
const valid=c=>typeof c==='string'&&c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase()==='BELOA';
const durations={tree:8.5,cat:1.8,ticketOffer:1.05,admission:3.6};
const stageReady=(stage,t)=>Object.hasOwn(durations,stage)&&t>=durations[stage];
const treeAngle=t=>{let x=Math.max(0,Math.min(1,t/8.1));return Math.PI*2*1.25*(x+Math.sin(Math.PI*x)/Math.PI)};
function flow(){let state='locked',ticket=false,entered=false;return {get:()=>state,hasTicket:()=>ticket,hasEntered:()=>entered,send(ev,c){
  if(ev==='unlock'&&state==='locked'&&valid(c))state='tree';
  else if(ev==='treeReady'&&state==='tree')state='gift';
  else if(ev==='gift'&&state==='gift')state='cat';
  else if(ev==='catReady'&&state==='cat')state='bouquet';
  else if(ev==='bouquet'&&state==='bouquet')state='ticketOffer';
  else if(ev==='ticketReady'&&state==='ticketOffer')state='ticket';
  else if(ev==='acceptTicket'&&state==='ticket'){ticket=true;state='lobby';}
  else if(ev==='handOver'&&state==='lobby')state='admission';
  else if(ev==='admitted'&&state==='admission'){entered=true;state='room'}
  else if(ev==='cinema'&&entered)state='room';
  else if(ev==='prelude'&&entered)state='lobby';
  return state
}}}
function mediaController(video,track){let active=false,loaded=false;return{sync(state,visible){
  const next=state==='room'&&visible===true;
  if(next&&!loaded){video.setAttribute('src','Cinema.mp4?v=37');track.setAttribute('src','Cinema.vtt?v=37');video.setAttribute('preload','metadata');video.load();loaded=true}
  if(active&&!next)video.pause();active=next;
},retry(){if(active&&loaded){video.pause();video.load();return true}return false}}}
const api={valid,flow,mediaController,treeAngle,stageReady,durations};
if(typeof module==='object'&&module.exports)module.exports=api;else g.CantinhoPrelude=api;
})(globalThis);
