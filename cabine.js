/* Cabine: simulation only. No network, microphone, phone calls, music or autoplay.
   Future optional personal recordings: after Renan supplies authorized local files,
   an explicit mapping of ramal -> relative local audio path may be added here.
   No recordings are currently configured; the narration is a local synthetic voice. */
(function (global) {
  'use strict';
  const RAMAIS = Object.freeze(['201','202','203','204','205']);
  const normalize = (value) => String(value ?? '').replace(/[^0-9]/g, '').slice(0,3);
  const append = (value, digit) => /^[0-9]$/.test(String(digit)) ? normalize(normalize(value) + digit) : normalize(value);
  const remove = (value) => normalize(value).slice(0,-1);
  function resolve(value) {
    const ramal = normalize(value);
    return ramal.length !== 3 ? { ramal, ok:false, reason:'incomplete' } :
      RAMAIS.includes(ramal) ? { ramal, ok:true, reason:'connected' } :
        { ramal, ok:false, reason:'unknown' };
  }
  function localPortugueseVoice(voices) {
    const valid = Array.from(voices || []).filter(v => v && v.localService === true && /^pt(?:-|$)/i.test(String(v.lang || '')));
    return valid.find(v => /^pt-br$/i.test(v.lang)) || valid[0] || null;
  }
  function narrator(synth, Utterance, onState = () => {}) {
    let own = null;
    function stop() {
      if (own) { own = null; try { synth.cancel(); } catch {} onState(false); }
    }
    function speak(text) {
      stop();
      if (!synth || typeof Utterance !== 'function' || !String(text || '').trim()) return false;
      let voice;
      try { voice = localPortugueseVoice(synth.getVoices()); } catch { return false; }
      if (!voice) return false;
      let utterance;
      try {
        utterance = new Utterance(String(text));
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.91;
        utterance.onend = utterance.onerror = () => {
          if (own === utterance) { own = null; onState(false); }
        };
        own = utterance;
        onState(true);
        synth.speak(utterance);
        return true;
      } catch { if (own === utterance) { own = null; onState(false); } return false; }
    }
    return { speak, stop, active: () => !!own };
  }
  function mount(root, win = global) {
    if (!root || root.dataset.cabineMounted === 'true') return null;
    const form = root.querySelector('.cabine-dial-form');
    const input = root.querySelector('#cabine-dial');
    const status = root.querySelector('.cabine-status');
    const empty = root.querySelector('.cabine-empty');
    const note = root.querySelector('.cabine-audio-note');
    const actions = root.querySelector('.cabine-actions');
    const listen = root.querySelector('[data-cabine-listen]');
    const halt = root.querySelector('[data-cabine-stop]');
    const messages = Array.from(root.querySelectorAll('[data-cabine-message]'));
    const shortcuts = Array.from(root.querySelectorAll('[data-cabine-extension]'));
    if (!form || !input || !status || !empty || !note || !actions || !listen || !halt) return null;
    root.dataset.cabineMounted = 'true';
    let current = null;
    let synth = null;
    try { synth = win.speechSynthesis || null; } catch {}
    const voiceAvailable = () => {
      try { return !!synth && typeof win.SpeechSynthesisUtterance === 'function' && !!localPortugueseVoice(synth.getVoices()); }
      catch { return false; }
    };
    let canSpeak = voiceAvailable();
    const isHidden = () => {
      if (win.document.hidden || root.closest('[hidden], [aria-hidden="true"]')) return true;
      try { return !root.getClientRects().length || win.getComputedStyle(root).visibility === 'hidden'; }
      catch { return false; }
    };
    const voice = narrator(synth, win.SpeechSynthesisUtterance, active => {
      halt.hidden = !active;
      listen.disabled = active || !canSpeak;
      if (!active && current) status.textContent = 'Recado conectado. Você pode continuar lendo.';
    });
    function refreshAudio() {
      canSpeak = voiceAvailable();
      if (!canSpeak) voice.stop();
      actions.hidden = !current || !canSpeak;
      listen.disabled = !canSpeak || voice.active();
      note.textContent = canSpeak
        ? 'A leitura usa somente uma voz sintética local em português. Não é uma gravação pessoal.'
        : 'A voz sintética local em português não está disponível neste aparelho. O recado inteiro está escrito aqui.';
    }
    function clearConnection() {
      voice.stop();
      current = null;
      messages.forEach(m => { m.hidden = true; });
      shortcuts.forEach(b => b.removeAttribute('aria-current'));
      root.dataset.cabineConnected = 'false';
      empty.hidden = false;
      refreshAudio();
    }
    function connect(value) {
      const result = resolve(value);
      input.value = result.ramal;
      clearConnection();
      if (!result.ok) {
        status.textContent = result.reason === 'incomplete' ? 'Digite os três números do ramal.' : 'Ramal não encontrado. Escolha 201 a 205.';
        return;
      }
      const article = messages.find(m => m.dataset.cabineMessage === result.ramal);
      if (!article) { status.textContent = 'Recado indisponível. Tente outro ramal.'; return; }
      current = article;
      current.hidden = false;
      empty.hidden = true;
      root.dataset.cabineConnected = 'true';
      shortcuts.forEach(b => { if (b.dataset.cabineExtension === result.ramal) b.setAttribute('aria-current','true'); });
      status.textContent = 'Ramal ' + result.ramal + ' conectado ♥ · leia o recado abaixo.';
      refreshAudio();
    }
    function edit(value) {
      input.value = normalize(value);
      clearConnection();
      status.textContent = input.value ? 'Ramal: ' + input.value + '. Aguarde os três números ou conecte.' : 'A linha está esperando por você.';
    }
    form.addEventListener('submit', e => { e.preventDefault(); connect(input.value); });
    input.addEventListener('input', () => edit(input.value));
    root.querySelectorAll('[data-cabine-digit]').forEach(b => b.addEventListener('click', () => edit(append(input.value,b.dataset.cabineDigit))));
    root.querySelector('[data-cabine-clear]')?.addEventListener('click', () => edit(''));
    root.querySelector('[data-cabine-delete]')?.addEventListener('click', () => edit(remove(input.value)));
    shortcuts.forEach(b => b.addEventListener('click', () => connect(b.dataset.cabineExtension)));
    listen.addEventListener('click', () => {
      if (!current || isHidden()) return;
      const copy = current.querySelector('.cabine-message-copy')?.textContent || '';
      if (voice.speak(copy)) status.textContent = 'Lendo com voz sintética local. Você pode parar quando quiser.';
      else { refreshAudio(); status.textContent = 'Não foi possível iniciar a narração. O recado continua disponível por escrito.'; }
    });
    halt.addEventListener('click', () => voice.stop());
    synth?.addEventListener?.('voiceschanged', refreshAudio);
    win.document.addEventListener('visibilitychange', () => { if (win.document.hidden) voice.stop(); });
    win.document.addEventListener('memorias-view-change', event => { if (event.detail?.view !== 'continuation') voice.stop(); });
    win.document.addEventListener('memorias-extra-change', event => { if (event.detail?.id !== 'cabine') voice.stop(); });
    win.addEventListener?.('pagehide', voice.stop);
    if (typeof win.MutationObserver === 'function') {
      const observer = new win.MutationObserver(() => { if (voice.active() && isHidden()) voice.stop(); });
      for (let el = root; el; el = el.parentElement) observer.observe(el, {attributes:true, attributeFilter:['hidden','aria-hidden','style','class']});
    }
    if (typeof win.IntersectionObserver === 'function') {
      const observer = new win.IntersectionObserver(entries => {
        if (entries.some(e => e.target === root && !e.isIntersecting)) voice.stop();
      });
      observer.observe(root);
    }
    clearConnection();
    return { connect, stop: voice.stop };
  }
  const api = Object.freeze({ RAMAIS, normalize, append, remove, resolve, localPortugueseVoice, narrator, mount });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (global.document) {
    const start = () => mount(global.document.getElementById('cabine'));
    if (global.document.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', start, {once:true});
    else start();
  }
})(typeof window !== 'undefined' ? window : globalThis);
