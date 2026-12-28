/* Monte nosso futuro: illustrated daydream, session-only; no plans, promises or collection. */
(function(g){
 'use strict';
 const OPTIONS=Object.freeze({
  wall:Object.freeze({blue:'Parede azul suave',cream:'Parede creme',sage:'Parede verde sálvia'}),
  view:Object.freeze({garden:'Vista para o jardim',mountains:'Vista para as montanhas',city:'Vista para a cidade'}),
  furniture:Object.freeze({sofa:'Sofá aconchegante',chairs:'Duas poltronas',cushions:'Cantinho de almofadas'}),
  detail:Object.freeze({plants:'Plantas e vasinhos',books:'Livros e revistas',photos:'Porta-retratos ilustrados'}),
  light:Object.freeze({day:'Luz da manhã',sunset:'Fim de tarde',night:'Noite tranquila'})
 });
 const DEFAULTS=Object.freeze({wall:'blue',view:'garden',furniture:'sofa',detail:'plants',light:'day'});
 const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 function choose(state,key,value){
  if(!own(OPTIONS,key)||!own(OPTIONS[key],value))return state;
  if(state[key]===value)return state;
  return {...state,[key]:value};
 }
 function describe(state){
  return Object.keys(OPTIONS).map(key=>OPTIONS[key][state[key]]||OPTIONS[key][DEFAULTS[key]]).join(' · ');
 }
 function mount(root){
  if(!root||root.dataset.futuroMounted==='true')return null;
  const inputs=Array.from(root.querySelectorAll('input[type="radio"][name^="futuro-"]'));
  const summary=root.querySelector('[data-futuro-summary]');
  const desc=root.querySelector('[data-futuro-desc]');
  const reset=root.querySelector('[data-futuro-reset]');
  if(!inputs.length||!summary||!desc||!reset)return null;
  root.dataset.futuroMounted='true';
  let state={...DEFAULTS};
  function render(){
   for(const [key,val] of Object.entries(state))root.setAttribute('data-futuro-'+key,val);
   for(const input of inputs)input.checked=state[input.name.slice(7)]===input.value;
   const caption=describe(state);
   summary.textContent=caption;
   desc.textContent='Ilustração de um cantinho imaginado. '+caption+'.';
  }
  root.addEventListener('change',event=>{
   const input=event.target;
   if(!inputs.includes(input)||!input.checked)return;
   const next=choose(state,input.name.slice(7),input.value);
   if(next!==state){state=next;render();}
  });
  reset.addEventListener('click',()=>{state={...DEFAULTS};render();});
  render();
  return Object.freeze({state:()=>({...state})});
 }
 const api=Object.freeze({OPTIONS,DEFAULTS,choose,describe,mount});
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 const start=()=>mount(g.document.getElementById('futuro-monte'));
 if(g.document.readyState==='loading')g.document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window==='object'?window:globalThis);
