/* Official Spotify player integration. No audio files, API keys or credentials. */
(function(root){
 'use strict';
 const uri='spotify:playlist:1DttYlUZioePhZ7NllMllm';
 const embedURL='https://open.spotify.com/embed/playlist/1DttYlUZioePhZ7NllMllm';
 function setup(env){
  let controller=null,ready=false,attempted=false,failed=false;
  const automatic=()=>{
   if(failed||!ready||attempted||!env.isEntered())return;
   attempted=true;
   try{controller.play();env.status('Se não tocar automaticamente, use o Play do Spotify.');}
   catch{env.status('Toque no Play do Spotify para ouvir.');}
  };
  const fallback=()=>{
   if(failed||ready)return;
   failed=true;env.clearTimeout(timer);
   if(controller)try{controller.destroy();}catch{}
   controller=null;env.mountFallback(embedURL);
   env.setButton(false);env.status('Use o Play do Spotify ou abra a playlist.');
  };
  const timer=env.setTimeout(fallback,12000);
  return {
   canCreate(){return !failed&&!controller;},
   attach(c){
    if(failed){try{c.destroy();}catch{}return;}
    if(controller){try{c.destroy();}catch{}return;}
    controller=c;
    try{
     c.addListener('ready',()=>{if(failed||ready)return;ready=true;env.clearTimeout(timer);env.setButton(true);env.status('Player pronto.');automatic();});
     c.addListener('playback_started',()=>{if(!failed)env.status('Reproduzindo no Spotify.');});
     c.addListener('playback_update',e=>{if(!failed&&e?.data?.isPaused===true)env.status('Toque no Play para ouvir.');});
    }catch{fallback();}
   },
   fail:fallback,
   onEntry:automatic,
   pause(){if(controller&&ready)try{controller.pause();}catch{}},
   stopForCinema(){attempted=true;if(controller&&ready)try{controller.pause();}catch{};if(failed)env.mountFallback(embedURL);},
   manualPlay(){if(!failed&&ready&&env.isEntered()){attempted=true;try{controller.play();env.status('Aguarde o Spotify ou toque no Play do player.');}catch{env.status('Toque no Play do Spotify para ouvir.');}}}
  };
 }
 function setupDock(env){
  let loaded=false,open=false,visible=false;
  const setOpen=value=>{open=Boolean(value&&env.isEntered());env.setOpen(open);};
  const sync=()=>{
   const entered=Boolean(env.isEntered());env.show(entered);
   if(!entered){if(visible)env.pause();visible=false;setOpen(false);return;}
   visible=true;
   if(!loaded){loaded=true;env.load();}
  };
  return {sync,toggle(){sync();setOpen(!open);},expand(){sync();setOpen(true);},close(){setOpen(false);}};
 }
 if(typeof module==='object'&&module.exports){module.exports={setup,setupDock};return;}
 const dock=document.getElementById('nossa-musica'),panel=document.getElementById('nosso-spotify-panel'),toggle=document.getElementById('nosso-spotify-toggle');
 const mount=document.getElementById('nosso-spotify-mount'),button=document.getElementById('nosso-spotify-play'),status=document.getElementById('nosso-spotify-status');
 if(!dock||!panel||!toggle||!mount||!button||!status)return;
 const gate=document.getElementById('telaSenha');
 const entered=()=>!gate||gate.classList.contains('oculta');
 const permissions='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
 const maintainPermissions=()=>{const frame=mount.querySelector('iframe');if(frame){frame.setAttribute('allow',permissions);frame.setAttribute('title','Playlist no Spotify');}};
 let api=null;
 function initPlayer(){
  const env={
   isEntered:()=>entered()&&!document.querySelector('#cp-dialog[open] #cp-room:not([hidden])'),
   status:text=>status.textContent=text,
   setButton:enabled=>button.disabled=!enabled,
   mountFallback:url=>{
    const frame=document.createElement('iframe');
    frame.src=url;frame.title='Playlist no Spotify';frame.width='100%';frame.height='352';frame.allow=permissions;frame.allowFullscreen=true;
    frame.setAttribute('frameborder','0');mount.replaceChildren(frame);
   },
   setTimeout:(fn,ms)=>root.setTimeout(fn,ms),clearTimeout:id=>root.clearTimeout(id)
  };
  api=setup(env);
  root.onSpotifyIframeApiReady=IFrameAPI=>{
   if(!api.canCreate()||!entered())return;
   try{
    const slot=document.createElement('div');mount.replaceChildren(slot);
    IFrameAPI.createController(slot,{uri,width:'100%',height:352},controller=>{maintainPermissions();api.attach(controller);});
   }catch{api.fail();}
  };
  new MutationObserver(maintainPermissions).observe(mount,{childList:true,subtree:true});
  const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;script.addEventListener('error',()=>api.fail());document.head.appendChild(script);
 }
 const controller=setupDock({
  isEntered:entered,show:visible=>dock.hidden=!visible,
  setOpen:open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));},
  load:initPlayer,pause:()=>api?.pause()
 });
 const sync=()=>{controller.sync();api?.onEntry();};
 document.addEventListener('cantinho-cinema-active',()=>{api?.stopForCinema();controller.close();});
 toggle.addEventListener('click',()=>controller.toggle());
 button.addEventListener('click',()=>api?.manualPlay());
 document.querySelectorAll('a[href="#nossa-musica"]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();controller.expand();toggle.focus();}));
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){controller.close();toggle.focus();}});
 if(gate)new MutationObserver(sync).observe(gate,{attributes:true,attributeFilter:['class']});
 sync();
})(globalThis);
