/* Sacred Yuzu Garden: one-time ring seals. No independent key spending. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene = $('dungeonScene');
  const bodyDungeon = document.body?.dataset.dungeon;
  const F = typeof YuzuFinale !== 'undefined' ? YuzuFinale : null;
  const n = bodyDungeon === 'finale' ? F?.fromUrl() : Number(bodyDungeon);
  if (!scene || !Number.isInteger(n) || n < 1 || n > 9 || $('yuzuRingLock')) return;
  const existing = $('unlockGate');
  const isFinale = n >= 6;
  if (!isFinale && !existing) return;
  if (isFinale && (!F || !F.ringSaveInstalled)) {
    console.error('Sacred Ring Locks: append the finale save patch before installing the final journey ring lock.');
    return;
  }
  // One script tag per entrance; the stylesheet loads with the entrance.
  if (!document.querySelector('link[data-yuzu-ring-style]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'gate-ring-lock.css';
    css.setAttribute('data-yuzu-ring-style', '');
    document.head.append(css);
  }
  const keyName = n === 1 ? 'dungeonGateUnlocked' : 'dungeon'+n+'GateUnlocked';
  const JOURNAL = 'yuzuyuGardenJournal';
  const read = () => {
    const j = JSON.parse(localStorage.getItem(JOURNAL) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw Error('Invalid Garden Journal');
    return j;
  };
  const hasKey = j => Number.isSafeInteger(j.sacredKeys) && j.sacredKeys >= 1;
  const unlocked = j => n <= 6 ? j[keyName] === true :
    j.finaleBosses?.[n]?.ringUnlocked === true ||
    j.finaleBosses?.[n]?.introSeen === true ||
    Number.isSafeInteger(j.finaleBosses?.[n]?.hp);
  const roman = ['','I','II','III','IV','V','VI','VII','VIII','IX'][n];
  const count = n <= 3 ? 3 : n <= 6 ? 4 : 5;
  const symbols = ['月','花','水','火','木','星','光','山'];
  let modal, wheel, status, progress, cancel, controls, rings = [], busy = false, bypass = false;
  let activeSound;
  const tracks = {
    rotate: 'locked-latch.mp3',
    open: 'dungeon-gate.mp3'
  };
  function sound(name, gain) {
    try {
      const settings = JSON.parse(localStorage.getItem('yuzuyuAudioSettings') || '{}') || {};
      const toggle = window.parent.document.getElementById('seToggle');
      if (settings.sfxOn === false || toggle?.getAttribute('aria-pressed') === 'false' ||
          toggle?.textContent.includes('🔇') || document.hidden) return;
      const volume = Number.isFinite(settings.sfx) ? Math.min(100, Math.max(0, settings.sfx)) / 100 : 1;
      if (!volume) return;
      activeSound?.pause();
      const effect = new Audio('sounds/effects/' + tracks[name]);
      effect.volume = gain * volume; activeSound = effect;
      effect.play().catch(() => {});
    } catch (_) {}
  }
  window.addEventListener('pagehide', () => activeSound?.pause());
  document.addEventListener('visibilitychange', () => {if(document.hidden)activeSound?.pause();});

  const eligibleOriginal = isFinale ? F.available : null;
  const eligible = j => isFinale ? eligibleOriginal.call(F,j,n) :
    !existing.disabled && (n > 3 || typeof canAccessDungeon !== 'function' || canAccessDungeon());
  function nativeConsume() {
    // All original eligibility, key validation, save, dialogue and sound
    // hooks run through their existing click handler; never write a key here.
    bypass = true;
    try { existing.click(); }
    finally { bypass = false; }
    return unlocked(read());
  }
  function commit() {
    const j = read();
    if (unlocked(j)) return true;
    if (!eligible(j) || (!isFinale && !hasKey(j))) return false;
    if (!isFinale) return nativeConsume();
    if (n === 6) j[keyName] = true;
    else {
      j.finaleBosses = F.normalize(j.finaleBosses);
      j.finaleBosses[n].ringUnlocked = true;
    }
    F.save(j);
    return unlocked(read());
  }
  function make(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text) e.textContent = text;
    return e;
  }
  function build() {
    modal = make('dialog');
    modal.id = 'yuzuRingLock';
    modal.setAttribute('aria-labelledby','yrTitle');
    const layout = make('div','yr-layout');
    const title = make('h2','yr-heading','Sacred Gate — Dungeon '+roman);
    title.id = 'yrTitle';
    const instruction = make('p','yr-caption','Rotate each ring until its glowing symbol reaches the top.');
    wheel = make('div','yr-wheel');
    const marker = make('div','yr-marker','▼'); marker.setAttribute('aria-hidden','true');
    const core = make('div','yr-core',isFinale?'✦':'🔑'); core.setAttribute('aria-hidden','true');
    wheel.append(marker,core);
    const info = make('div','yr-info');
    progress = make('p','yr-progress');
    progress.setAttribute('aria-live','polite');
    status = make('p','yr-status',isFinale?'No Sacred Key required.':'Your key is used only when the seal opens.');
    status.setAttribute('role','status');
    cancel = make('button','yr-cancel','Cancel'); cancel.type = 'button';
    cancel.addEventListener('click',()=>{if(!busy)modal.close();});
    modal.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
    controls = make('div','yr-controls');
    controls.setAttribute('aria-label','Rotate individual rings');
    info.append(progress,controls,status,cancel);
    layout.append(title,instruction,wheel,info);modal.append(layout);document.body.append(modal);
  }
  function renderRing(r) {
    r.element.style.setProperty('--yr-angle',r.step*45+'deg');
    const aligned = r.step % 8 === 0;
    r.element.classList.toggle('yr-aligned', aligned);
    r.control.classList.toggle('yr-aligned', aligned);
    r.control.textContent = String(r.index+1)+(aligned?' ✓':' ↻');
    r.control.setAttribute('aria-label','Rotate ring '+(r.index+1)+(aligned?', aligned':''));
    r.element.setAttribute('aria-label','Ring '+(r.index+1)+': '+(aligned?'aligned':'rotate')+'. Target '+r.target);
    return aligned;
  }
  function update() {
    const aligned = rings.filter(renderRing).length;
    progress.textContent = aligned+' / '+count+' rings aligned';
    return aligned === count;
  }
  function rotate(r, reverse = false) {
    if (busy || !modal.open) return;
    r.step += reverse ? -1 : 1;
    sound('rotate',.35);
    if (update()) solve();
  }
  function makeRings() {
    rings.forEach(r=>{r.element.remove();r.control.remove();});
    rings = [];
    wheel.classList.remove('yr-solved');
    // Equal-width annuli. Inner rings cover the outer button's center,
    // leaving a wide, independently clickable rim for each ring.
    const delta = 80/count;
    for (let i=0;i<count;i++) {
      const size = 100-i*delta;
      const el = make('button','yr-ring'); el.type = 'button';
      el.style.setProperty('--yr-size', size+'%');
      el.style.zIndex = String(i+1);
      const target = symbols[(n+i*3)%symbols.length];
      const glyphs = [target,...symbols.filter(s=>s!==target)];
      const radius = (size-delta/2)/size*48;
      glyphs.forEach((s,k)=>{
        const angle = k*Math.PI/4;
        const glyph = make('span','yr-glyph'+(k===0?' yr-target':''),s);
        glyph.style.setProperty('--yr-x',(50+radius*Math.sin(angle))+'%');
        glyph.style.setProperty('--yr-y',(50-radius*Math.cos(angle))+'%');
        glyph.setAttribute('aria-hidden','true');
        el.append(glyph);
      });
      const control=make('button','yr-rotate-control'); control.type='button';
      const r = {element:el,control,index:i,target,step:1+Math.floor(Math.random()*7)};
      control.addEventListener('click',e=>rotate(r,e.shiftKey));
      controls.append(control);
      el.addEventListener('click',e=>rotate(r,e.shiftKey));
      el.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();rotate(r,e.key==='ArrowLeft');
        }
      });
      wheel.append(el);rings.push(r);
    }
    update();
  }
  function open() {
    try {
      const j=read();
      if (unlocked(j) || !eligible(j) || (!isFinale && !hasKey(j)) ||
          document.querySelector('dialog[open]')) return false;
      if (!modal) build();
      busy=false;cancel.disabled=false;cancel.textContent='Cancel';
      status.textContent=isFinale?'No Sacred Key required.':'Your key is used only when the seal opens.';
      makeRings();
      modal.showModal();
      sound('rotate',.55);
      return true;
    } catch (e) {console.error('Sacred Ring Locks:',e);return false;}
  }
  function solve() {
    if (busy) return;
    if (!commitSafely()) {
      status.textContent='The seal could not be opened. Check your key or progress, then try again.';
      cancel.textContent='Close';
      busy=true; rings.forEach(r=>{r.element.disabled=true;r.control.disabled=true;});
      // Allow closing the error state without unlocking anything.
      busy=false;
      return;
    }
    busy=true;cancel.disabled=true;
    rings.forEach(r=>{r.element.disabled=true;r.control.disabled=true;});
    status.textContent='The sacred seal has released!';
    wheel.classList.add('yr-solved');
    if (isFinale || window.parent===window) sound('open',.75);
    const delay=window.matchMedia('(prefers-reduced-motion: reduce)').matches?100:900;
    setTimeout(()=>{busy=false;modal.close();},delay);
  }
  function commitSafely() {try{return commit();}catch(e){console.error('Sacred Ring Locks:',e);return false;}}

  if (!isFinale) {
    existing.addEventListener('click', e => {
      if (bypass) return;
      try {
        const j=read();
        // Preserve the original no-key / unavailable messages.
        if (unlocked(j) || !hasKey(j) || !eligible(j)) return;
        e.preventDefault();e.stopImmediatePropagation();
        open();
      } catch(e) {console.error('Sacred Ring Locks:',e);}
    },true);
  } else {
    // Install BEFORE finale-dungeon.js. The original controller will not
    // auto-start an intro or VI exploration until this free seal is solved.
    const button = make('button','','Release the Sacred Seal');
    button.id='yuzuFreeGate';button.type='button';button.hidden=true;
    $('returnToGarden').after(button);
    button.addEventListener('click',open);
    const gate=$('dungeonGate');
    gate?.addEventListener('click',e=>{
      if(button.hidden)return;
      e.preventDefault();e.stopImmediatePropagation();open();
    },true);
    F.available=function(j,boss,...args) {
      const allowed=eligibleOriginal.call(this,j,boss,...args);
      if(boss!==n)return allowed;
      const sealed=allowed&&!unlocked(j);
      button.hidden=!sealed;
      if(sealed)queueMicrotask(()=>{
        if(button.hidden)return;
        const dialogue=$('dungeonDialogue');
        if(dialogue && dialogue.textContent!=='An ancient seal bars our path. Align its sacred rings to continue.')
          dialogue.textContent='An ancient seal bars our path. Align its sacred rings to continue.';
      });
      return allowed&&!sealed;
    };
  }
})();
