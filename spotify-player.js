/* Official Spotify player integration. No audio files, API keys or credentials. */
(function(root){
 'use strict';
 const uri='spotify:playlist:1DttYlUZioePhZ7NllMllm';
 const embedURL='https://open.spotify.com/embed/playlist/1DttYlUZioePhZ7NllMllm';
 function setup(env){
  let controller=null,ready=false,attempted=env.allowAutomatic===false,failed=false,disposed=false;
  const discard=c=>{
   if(!c)return;
   try{c.pause();}catch{}
   try{c.destroy();}catch{}
  };
  const automatic=()=>{
   if(disposed||failed||!ready||attempted||!env.isEntered())return;
   attempted=true;
   try{controller.play();env.status('Se não tocar automaticamente, use o Play do Spotify.');}
   catch{env.status('Toque no Play do Spotify para ouvir.');}
  };
  const fallback=()=>{
   if(disposed||failed||ready)return;
   failed=true;env.clearTimeout(timer);
   discard(controller);controller=null;
   env.mountFallback(embedURL);
   env.setButton(false);env.status('Use o Play do Spotify ou abra a playlist.');
  };
  const timer=env.setTimeout(fallback,12000);
  const pause=()=>{
   if(disposed)return;
   if(controller&&ready){try{controller.pause();}catch{}}
   // An iframe without its controller cannot be paused directly. Replace it
   // with a fresh, non-autoplay embed so the prior playback is stopped.
   if(failed)env.mountFallback(embedURL);
  };
  return {
   canCreate(){return !disposed&&!failed&&!controller;},
   attach(c){
    if(disposed||failed||controller){discard(c);return;}
    controller=c;
    try{
     c.addListener('ready',()=>{if(disposed||failed||ready)return;ready=true;env.clearTimeout(timer);env.setButton(true);env.status('Player pronto.');automatic();});
     c.addListener('playback_started',()=>{if(!disposed&&!failed)env.status('Reproduzindo no Spotify.');});
     c.addListener('playback_update',e=>{if(!disposed&&!failed&&e?.data?.isPaused===true)env.status('Toque no Play para ouvir.');});
    }catch{fallback();}
   },
   fail:fallback,
   onEntry:automatic,
   pause,
   stopForCinema(){attempted=true;pause();},
   manualPlay(){if(!disposed&&!failed&&ready&&env.isEntered()){attempted=true;try{controller.play();env.status('Aguarde o Spotify ou toque no Play do player.');}catch{env.status('Toque no Play do Spotify para ouvir.');}}},
   dispose(){
    if(disposed)return;
    disposed=true;attempted=true;env.clearTimeout(timer);
    discard(controller);controller=null;
    // Always unload the iframe synchronously, including a fallback or
    // a partially-created embed whose controller callback has not returned.
    env.clearMount?.();env.setButton(false);
   }
  };
 }
 function setupDock(env){
  let loaded=false,open=false,visible=false,dismissed=false,allowAutomatic=true;
  const setOpen=value=>{open=Boolean(value&&env.isEntered()&&!dismissed);env.setOpen(open);};
  const sync=()=>{
   const entered=Boolean(env.isEntered());
   if(!entered||dismissed){
    env.show(false);
    if(visible)env.pause();
    visible=false;setOpen(false);return;
   }
   env.show(true);visible=true;
   if(!loaded){loaded=true;env.load({allowAutomatic});}
  };
  return {
   sync,
   toggle(){if(dismissed)return;sync();setOpen(!open);},
   expand(){
    if(!env.isEntered())return false;
    dismissed=false;sync();setOpen(true);return true;
   },
   close(){setOpen(false);},
   dismiss(){
    if(dismissed)return;
    dismissed=true;allowAutomatic=false;
    // Hide before disposing so no late callback can redisplay the dock.
    visible=false;setOpen(false);env.show(false);
    if(loaded){if(env.unload)env.unload();else env.pause();loaded=false;}
   },
   isDismissed(){return dismissed;}
  };
 }
 if(typeof module==='object'&&module.exports){module.exports={setup,setupDock};return;}
 const dock=document.getElementById('nossa-musica'),panel=document.getElementById('nosso-spotify-panel'),toggle=document.getElementById('nosso-spotify-toggle');
 const mount=document.getElementById('nosso-spotify-mount'),button=document.getElementById('nosso-spotify-play'),status=document.getElementById('nosso-spotify-status');
 if(!dock||!panel||!toggle||!mount||!button||!status)return;
 const gate=document.getElementById('telaSenha');
 const entered=()=>!gate||gate.classList.contains('oculta');
 const permissions='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
 const maintainPermissions=()=>{const frame=mount.querySelector('iframe');if(frame){frame.setAttribute('allow',permissions);frame.setAttribute('title','Playlist no Spotify');}};
 let dismiss=document.getElementById('nosso-spotify-dismiss');
 if(!dismiss){
  dismiss=document.createElement('button');dismiss.id='nosso-spotify-dismiss';dismiss.type='button';
  dismiss.setAttribute('aria-label','Fechar player e parar música');
  dismiss.setAttribute('title','Fechar player e parar música');
  dismiss.textContent='×';toggle.insertAdjacentElement('afterend',dismiss);
 }
 let api=null,iframeAPI=null,scriptStarted=false,scriptFailed=false,creating=null,lastMusicLink=null;
 const clearMount=()=>{mount.replaceChildren();};
 function createPlayer(){
  const instance=api;
  if(!instance||!iframeAPI||!entered()||controller.isDismissed()||!instance.canCreate()||creating===instance)return;
  creating=instance;
  try{
   const slot=document.createElement('div');mount.replaceChildren(slot);
   iframeAPI.createController(slot,{uri,width:'100%',height:352},c=>{
    if(creating===instance)creating=null;
    // Handle a delayed callback after dismissal/reopening without mounting a
    // second player or playing the old instance in the background.
    if(api===instance)maintainPermissions();
    instance.attach(c);
   });
  }catch{if(creating===instance)creating=null;instance.fail();}
 }
 function initPlayer({allowAutomatic=true}={}){
  if(api)return;
  const env={
   allowAutomatic,
   isEntered:()=>entered()&&!controller.isDismissed()&&!document.querySelector('#cp-dialog[open] #cp-room:not([hidden])'),
   status:text=>status.textContent=text,
   setButton:enabled=>button.disabled=!enabled,
   clearMount,
   mountFallback:url=>{
    if(!api||controller.isDismissed())return;
    const frame=document.createElement('iframe');
    frame.src=url;frame.title='Playlist no Spotify';frame.width='100%';frame.height='352';frame.allow=permissions;frame.allowFullscreen=true;
    frame.setAttribute('frameborder','0');mount.replaceChildren(frame);
   },
   setTimeout:(fn,ms)=>root.setTimeout(fn,ms),clearTimeout:id=>root.clearTimeout(id)
  };
  status.textContent='Carregando o player oficial…';button.disabled=true;
  api=setup(env);
  if(iframeAPI){createPlayer();return;}
  if(scriptFailed){api.fail();return;}
  if(scriptStarted)return;
  scriptStarted=true;
  root.onSpotifyIframeApiReady=IFrameAPI=>{iframeAPI=IFrameAPI;scriptFailed=false;createPlayer();};
  const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
  script.addEventListener('error',()=>{scriptFailed=true;api?.fail();});document.head.appendChild(script);
 }
 function unloadPlayer(){
  const previous=api;api=null;
  if(creating===previous)creating=null;
  previous?.dispose();
  clearMount();
  button.disabled=true;status.textContent='Player fechado. Abra Música para ouvir novamente.';
 }
 const controller=setupDock({
  isEntered:entered,show:visible=>dock.hidden=!visible,
  setOpen:open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));},
  load:initPlayer,pause:()=>api?.pause(),unload:unloadPlayer
 });
 const sync=()=>{controller.sync();api?.onEntry();};
 if(typeof MutationObserver==='function')new MutationObserver(maintainPermissions).observe(mount,{childList:true,subtree:true});
 document.addEventListener('cantinho-cinema-active',()=>{api?.stopForCinema();controller.close();});
 document.addEventListener('cantinho-cabine-active',()=>{api?.stopForCinema();controller.close();});
 toggle.addEventListener('click',()=>controller.toggle());
 button.addEventListener('click',()=>api?.manualPlay());
 // Delegation also covers the continuation's Música link, even when it is
 // added after this script runs. Do not navigate away from the current view.
 const musicSelector='a[href="#nossa-musica"], #memorias-musica';
 document.addEventListener('click',event=>{
  const link=event.target.closest?.(musicSelector);
  if(!link)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(controller.expand()){lastMusicLink=link;toggle.focus();}
 },true);
 dismiss.addEventListener('click',()=>{
  controller.dismiss();
  const available=link=>link&&link.isConnected&&link.getClientRects().length&&!link.closest('[hidden], [aria-hidden="true"]');
  const target=available(lastMusicLink)?lastMusicLink:Array.from(document.querySelectorAll(musicSelector)).find(available);
  target?.focus();
 });
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){controller.close();toggle.focus();}});
 if(gate&&typeof MutationObserver==='function')new MutationObserver(sync).observe(gate,{attributes:true,attributeFilter:['class']});
 sync();
})(globalThis);
