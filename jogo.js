(function(g){
 'use strict';
 const questions=Object.freeze([
  {prompt:'Qual foi o primeiro presente de flores que ficou registrado no nosso livro?',options:['Um primeiro buquê','Uma coroa de flores','Um vaso de girassóis'],correct:0,note:'O primeiro buquê, depois do aniversário. ♡',source:'livro-leitura'},
  {prompt:'Onde a lembrança de 18 de setembro começou?',options:['No cinema','No clube','Num show'],correct:1,note:'O dia começou com um passeio no clube.',source:'cena-05-1'},
  {prompt:'Qual passeio aconteceu no dia 2 de novembro?',options:['Uma exposição','Um parque','Uma ida ao cinema'],correct:2,note:'O cinema! Com direito a uma pequena dose de bagunça, kkk.',source:'dia-06'},
  {prompt:'O que surpreendeu tanto na apresentação de 19 de novembro?',options:['A dança','Uma pintura','Um concurso de culinária'],correct:0,note:'A dança, que deixou o rapaz encantado!',source:'cena-07-1'},
  {prompt:'Em que projeto aconteceu aquela apresentação?',options:['Projeto de história','Projeto de ciências','Projeto de fotografia'],correct:1,note:'No projeto de ciências. Olha só o talento!',source:'cena-07-1'},
  {prompt:'O que o texto diz que foi a melhor parte do show de 29 de novembro?',options:['A decoração','As luzes','Ver você feliz'],correct:2,note:'Ver você feliz. As luzes que me perdoem, mas perderam essa.',source:'cena-08-3'},
  {prompt:'Qual lembrança do dia 15 de dezembro aparece com uma expressão divertida?',options:['As nossas caras kkk','A nossa viagem','A nossa competição'],correct:0,note:'As nossas caras nas fotos, kkk. Ainda bem que a gente guardou!',source:'cena-09-3'},
  {prompt:'Qual foi o primeiro passeio de 20 de dezembro?',options:['Rodízio','Exposição','Shopping'],correct:1,note:'A exposição veio primeiro, depois o shopping.',source:'cena-10-1'},
  {prompt:'E como terminou aquele passeio de 20 de dezembro?',options:['Com um show','Com uma sessão de cinema','Com um rodízio'],correct:2,note:'Com um rodízio. Exposição, shopping e comida: ótimo roteiro, né?',source:'cena-10-3'},
  {prompt:'No Natal, qual foi o melhor presente descrito no livro?',options:['Sua companhia','Uma viagem','Uma caixa gigante'],correct:0,note:'Sua companhia. Presente bonito não precisa vir embrulhado. ♡',source:'cena-04-4'}
 ].map(q=>Object.freeze({...q,options:Object.freeze(q.options)})));
 const initial=()=>Object.freeze({index:0,score:0,answer:null,done:false});
 function transition(s,e){
  if(e.type==='restart')return initial();
  if(s.done)return s;
  if(e.type==='answer'){
   if(s.answer!==null||!Number.isInteger(e.index)||e.index<0||e.index>=questions[s.index].options.length)return s;
   return Object.freeze({...s,answer:e.index,score:s.score+Number(e.index===questions[s.index].correct)});
  }
  if(e.type==='next'&&s.answer!==null){
   if(s.index===questions.length-1)return Object.freeze({...s,done:true});
   return Object.freeze({...s,index:s.index+1,answer:null});
  }
  return s;
 }
 const faces={idle:' /\\_/\\\n( o.o )\n > ^ <',hit:' /\\_/\\\n( ^.^ )\n > ♡ <',miss:' /\\_/\\\n( -.- )\n > ^ <'};
 function mount(root){
  if(!root||root.dataset.jogoMounted)return null;
  const get=k=>root.querySelector('[data-jogo-'+k+']');
  const count=get('count'),score=get('score'),prompt=get('prompt'),status=get('status'),cat=get('cat'),next=get('next'),restart=get('restart'),choices=get('choices');
  const opts=Array.from(root.querySelectorAll('[data-jogo-choice]'));
  if(![count,score,prompt,status,cat,next,restart,choices].every(Boolean)||opts.length!==3)return null;
  root.dataset.jogoMounted='true';
  let s=initial();
  function render(){
   const q=questions[s.index],answered=s.answer!==null,hit=answered&&s.answer===q.correct;
   count.textContent=s.done?'Rodada concluída':'Pergunta '+(s.index+1)+' de '+questions.length;
   score.textContent=s.score+' '+(s.score===1?'acerto':'acertos');
   prompt.textContent=s.done?'Fim da brincadeira! ♡':q.prompt;
   choices.hidden=s.done;
   opts.forEach((b,i)=>{
    b.textContent=q.options[i];b.disabled=answered||s.done;
    b.dataset.result=answered?(i===q.correct?'correct':i===s.answer?'chosen':''):'';
   });
   cat.textContent=faces[s.done||hit?'hit':answered?'miss':'idle'];
   const catBox=cat.parentElement;if(catBox)catBox.dataset.reaction=answered?(hit?'hit':'miss'):'';
   next.hidden=!answered||s.done;next.textContent=s.index===questions.length-1?'Ver resultado':'Próxima pergunta';
   restart.textContent=s.done?'Brincar de novo':'Recomeçar';
   status.textContent=s.done?'Você acertou '+s.score+' de '+questions.length+'. O gatinho manda um abraço, independentemente do placar!':answered?(hit?'Acertou! ':'Quase! O gatinho também confunde as datas. ')+q.note:'Escolha uma resposta quando quiser.';
  }
  function act(e){
   if(root.closest('[hidden]'))return;
   const previous=s;s=transition(s,e);if(previous===s)return;
   render();
   if(e.type==='answer')next.focus();else if(s.done)restart.focus();else prompt.focus();
  }
  opts.forEach(b=>b.addEventListener('click',()=>act({type:'answer',index:Number(b.dataset.jogoChoice)})));
  next.addEventListener('click',()=>act({type:'next'}));
  restart.addEventListener('click',()=>act({type:'restart'}));
  render();
  return Object.freeze({state:()=>s});
 }
 if(typeof module==='object'&&module.exports){module.exports={questions,initial,transition,mount};return}
 mount(g.document.getElementById('jogo'));
})(typeof window==='object'?window:globalThis);
