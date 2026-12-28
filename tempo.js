(function(root){
'use strict';
const inicio=Object.freeze([
 {key:'encontro',date:'29/04/2026',iso:'2026-04-29',src:'restaurante.jpeg',alt:'Foto do nosso primeiro encontro',title:'Nosso encontro',emotion:'Um encontro simples que se tornou uma lembrança muito especial.'},
 {key:'aproximacao',date:'14/05/2026',iso:'2026-05-14',src:'fofosss.jpeg',alt:'Momento da nossa aproximação',title:'Nossa aproximação',emotion:'Entre conversas e risadas, a gente foi se conhecendo melhor.'},
 {key:'namorados',date:'12/06/2026',iso:'2026-06-12',src:'beijo.jpeg',alt:'Foto do início do nosso relacionamento',title:'Primeiro Dia dos Namorados',emotion:'Nosso primeiro Dia dos Namorados juntos, cheio de carinho e alegria.'}
].map(Object.freeze));
const continuacao=Object.freeze([
 {key:'cinema',date:'02/11/2026',iso:'2026-11-02',src:'lembranca-06-3.jpg',alt:'Nós dois sorrindo abraçados no passeio',title:'Cinema',emotion:'Foi divertido sair juntos. Até as pequenas brincadeiras daquele dia viraram boas lembranças.'},
 {key:'danca',date:'19/11/2026',iso:'2026-11-19',src:'lembranca-07-1.jpg',alt:'Nós dois juntos em um registro daquele dia',title:'A apresentação',emotion:'Foi uma surpresa descobrir como você dançava bem e poder admirar seu talento.'},
 {key:'show',date:'29/11/2026',iso:'2026-11-29',src:'lembranca-08-3.jpg',alt:'Uma selfie nossa no passeio',title:'O show',emotion:'Gosto de lembrar de como foi bom compartilhar uma experiência que você queria muito viver.'},
 {key:'dez15',date:'15/12/2026',iso:'2026-12-15',src:'lembranca-09-1.jpg',alt:'Uma selfie nossa sorrindo ao ar livre',title:'Um dia juntos',emotion:'A gente ficou junto e se divertiu. Não era preciso nada grandioso para aproveitar o dia.'},
 {key:'dez20',date:'20/12/2026',iso:'2026-12-20',src:'lembranca-10-2.jpg',alt:'Uma selfie de nós dois',title:'Exposição e passeio',emotion:'A exposição, o shopping e o rodízio: três partes de um dia que gostei demais de viver contigo.'},
 {key:'natal',date:'25/12/2026',iso:'2026-12-25',src:'lembranca-04-1.jpg',alt:'Uma lembrança nossa de Natal',title:'Natal',emotion:'Sua visita naquele Natal significou muito para mim. Foi bom ter você por perto.'}
].map(Object.freeze));
function initialState(){return {old:inicio[0].key,recent:continuacao.at(-1).key,mix:100}}
function reduce(state,action){
 if(!action)return state;
 if(action.type==='old'&&inicio.some(e=>e.key===action.key))return {...state,old:action.key};
 if(action.type==='recent'&&continuacao.some(e=>e.key===action.key))return {...state,recent:action.key};
 if(action.type==='mix'&&(typeof action.value==='number'||typeof action.value==='string'&&action.value.trim()!=='')){
  const n=Number(action.value);if(Number.isFinite(n))return {...state,mix:Math.max(0,Math.min(100,Math.round(n)))};
 }
 return state;
}
function visualState(s){
 const old=inicio.find(e=>e.key===s.old)||inicio[0],recent=continuacao.find(e=>e.key===s.recent)||continuacao.at(-1);
 const mix=Number.isFinite(s.mix)?Math.max(0,Math.min(100,Math.round(s.mix))):100;
 const dominant=mix===50?'both':mix<50?'old':'recent';
 const label=mix===0?old.date+' — '+old.title:mix===100?recent.date+' — '+recent.title:'Transição: '+(100-mix)+'% início ('+old.date+'), '+mix+'% mais adiante ('+recent.date+')';
 return {old,recent,mix,dominant,label};
}
function mount(doc){
 const ids=['tempo','tempo-old-select','tempo-recent-select','tempo-slider','tempo-old-img','tempo-recent-img','tempo-old-thumb','tempo-recent-thumb','tempo-prev','tempo-next','tempo-stage','tempo-state','tempo-old-date','tempo-old-title','tempo-old-caption','tempo-recent-date','tempo-recent-title','tempo-recent-caption'];
 const el=Object.fromEntries(ids.map(id=>[id,doc.getElementById(id)]));if(ids.some(id=>!el[id]))return null;
 let state=initialState();
 const $=id=>el['tempo-'+id];
 function paint(side,entry){
  const photo=$(side+'-img'),thumb=$(side+'-thumb');
  if(photo.getAttribute?photo.getAttribute('src')!==entry.src:photo.src!==entry.src)photo.src=entry.src;
  if(thumb.getAttribute?thumb.getAttribute('src')!==entry.src:thumb.src!==entry.src)thumb.src=entry.src;
  thumb.alt=entry.alt;
  $(side+'-date').textContent=entry.date;$(side+'-date').setAttribute('datetime',entry.iso);
  $(side+'-title').textContent=entry.title;$(side+'-caption').textContent=entry.emotion;
 }
 function render(){
  const v=visualState(state);
  $('old-select').value=v.old.key;$('recent-select').value=v.recent.key;
  paint('old',v.old);paint('recent',v.recent);
  $('slider').value=String(v.mix);$('slider').setAttribute('aria-valuetext',v.label);
  $('stage').style.setProperty('--tempo-mix',String(v.mix/100));
  $('stage').dataset.focus=v.dominant;
  if($('state').textContent!==v.label)$('state').textContent=v.label;
 }
 function change(action){const next=reduce(state,action);if(next!==state){state=next;render()}}
 $('old-select').addEventListener('change',e=>change({type:'old',key:e.target.value}));
 $('recent-select').addEventListener('change',e=>change({type:'recent',key:e.target.value}));
 $('slider').addEventListener('input',e=>change({type:'mix',value:e.target.value}));
 $('prev').addEventListener('click',()=>change({type:'mix',value:0}));
 $('next').addEventListener('click',()=>change({type:'mix',value:100}));
 render();
 return Object.freeze({state:()=>({...state}),change});
}
const api={inicio,continuacao,initialState,reduce,visualState,mount};
if(typeof module==='object'&&module.exports){module.exports=api;return}
if(root.document)mount(root.document);
})(typeof globalThis!=='undefined'?globalThis:this);
