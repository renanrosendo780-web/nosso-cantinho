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
   manualPlay(){if(!failed&&ready&&env.isEntered()){attempted=true;try{controller.play();env.status('Aguarde o Spotify ou toque no Play do player.');}catch{env.status('Toque no Play do Spotify para ouvir.');}}}
  };
 }
 if(typeof module==='object'&&module.exports){module.exports={setup};return;}
 const mount=document.getElementById('nosso-spotify-mount'),button=document.getElementById('nosso-spotify-play'),status=document.getElementById('nosso-spotify-status');
 if(!mount||!button||!status)return;
 const gate=document.getElementById('telaSenha');
 const env={
  isEntered:()=>!gate||gate.classList.contains('oculta'),
  status:text=>status.textContent=text,
  setButton:enabled=>button.disabled=!enabled,
  mountFallback:url=>{
   const frame=document.createElement('iframe');
   frame.src=url;frame.title='Playlist no Spotify';frame.width='100%';frame.height='352';frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;
   frame.setAttribute('frameborder','0');mount.replaceChildren(frame);
  },
  setTimeout:(fn,ms)=>root.setTimeout(fn,ms),
  clearTimeout:id=>root.clearTimeout(id)
 };
 const api=setup(env);button.addEventListener('click',()=>api.manualPlay());
 // Existing entrance validates its own input first. This listener never reads the password.
 document.getElementById('botaoEntrar')?.addEventListener('click',()=>api.onEntry());
 document.getElementById('senhaEntrada')?.addEventListener('keydown',e=>{if(e.key==='Enter')api.onEntry();});
 root.onSpotifyIframeApiReady=IFrameAPI=>{
  if(!api.canCreate())return;
  try{
   const slot=document.createElement('div');mount.replaceChildren(slot);
   IFrameAPI.createController(slot,{uri,width:'100%',height:352},controller=>api.attach(controller));
  }catch{api.fail();}
 };
 const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;script.addEventListener('error',()=>api.fail());document.head.appendChild(script);
})(globalThis);
