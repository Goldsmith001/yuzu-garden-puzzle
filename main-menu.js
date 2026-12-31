/* Yuzuyu main-menu/profile preferences. Campaign data remains in game.js. */
const YuzuMainMenu = (() => {
  'use strict';
  const PROFILE_KEY = 'yuzuyuMainMenuProfile';
  const SETTINGS_KEY = 'yuzuyuAudioSettings';
  const CAMPAIGN_KEYS = ['yuzuyuTreeHP','yuzuyuGardenLevelProgress','yuzuyuGardenJournal'];
  const read = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (_) { return {}; } };
  const clean = value => typeof value === 'string' ? value.trim().slice(0,20) : '';
  const volume = (v, fallback=100) => Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;
  let profile = read(PROFILE_KEY);
  function oldName() { try { return clean(localStorage.getItem('yuzuyuPlayerName')) || clean(sessionStorage.getItem('yuzuyuPlayerName')); } catch (_) { return ''; } }
  function nickname() { return clean(profile.name) || oldName(); }
  function persistProfile(next) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    profile = next;
    try { sessionStorage.setItem('yuzuyuPlayerName', nickname()); } catch (_) {}
  }
  function rememberName(name) {
    name=clean(name);
    if (!name) throw new Error('Please enter a nickname.');
    persistProfile({...profile,name});
    return name;
  }
  function markPrologue() { persistProfile({...profile,prologueSeen:true,started:true}); }
  function importProfile(save) {
    persistProfile({name:clean(save.playerName)||nickname(),started:true,
      prologueSeen:save.prologueSeen !== false});
  }
  function prologueSeen() { return profile.prologueSeen === true; }
  function markStarted() { persistProfile({...profile,started:true,prologueSeen:profile.prologueSeen===true}); }
  let settings = read(SETTINGS_KEY);
  settings = {music:volume(settings.music),sfx:volume(settings.sfx),
    musicOn:settings.musicOn!==false,sfxOn:settings.sfxOn!==false,
    display:['fit','original'].includes(settings.display)?settings.display:'fit'};
  function configure(change) {
    settings={...settings,...change};
    try {localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch(_){}
    window.dispatchEvent(new Event('yuzuyu-audio-settings'));
  }
  const musicEnabled=()=>settings.musicOn && settings.music>0;
  const effectsEnabled=()=>settings.sfxOn && settings.sfx>0;
  const musicGain=base=>musicEnabled()?base*settings.music/100:0;
  const effectsGain=base=>effectsEnabled()?base*settings.sfx/100:0;
  let dialog, inGame=false, hooks, shortcut;
  const isOpen=()=>!!dialog?.open;
  function resetCampaign(name) {
    if (!YuzuDevilShop.recoverTransaction()) throw new Error('Unresolved shop transaction. Your save was not reset.');
    const keys=[...CAMPAIGN_KEYS, PROFILE_KEY], previous=keys.map(key=>localStorage.getItem(key));
    try {
      CAMPAIGN_KEYS.forEach(key=>localStorage.removeItem(key));
      persistProfile({name,started:false,prologueSeen:false});
    } catch(error) {
      keys.forEach((key,i)=>previous[i]===null?localStorage.removeItem(key):localStorage.setItem(key,previous[i]));
      profile=read(PROFILE_KEY);
      throw error;
    }
  }
  function mount(callbacks) {
    hooks=callbacks;
    // One-shot SE for successful transitions, separate from background music.
    function makeVoice(file) {
      try {
        const voice = new Audio('./sounds/effects/' + file);
        voice.preload = 'auto';
        voice.loop = false;
        return voice;
      } catch (_) { return null; }
    }
    const entranceVoice = makeVoice('entrence.mp3');
    const exitVoice = makeVoice('exit.mp3');
    function stopVoice(voice) {
      if (!voice) return;
      try { voice.pause(); voice.currentTime = 0; } catch (_) {}
    }
    function syncVoices() {
      for (const voice of [entranceVoice, exitVoice]) {
        if (!voice) continue;
        try {
          voice.volume = effectsGain(1);
          if (!effectsEnabled()) stopVoice(voice);
        } catch (_) {}
      }
    }
    function playVoice(voice) {
      if (!voice || !effectsEnabled() || document.hidden) return;
      try {
        voice.volume = effectsGain(1);
        voice.currentTime = 0;
        Promise.resolve(voice.play()).catch(() => {});
      } catch (_) {} // Optional audio never blocks a menu transition.
    }
    window.addEventListener('yuzuyu-audio-settings', syncVoices);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopVoice(entranceVoice);
        stopVoice(exitVoice);
      }
    });
    const $=id=>document.getElementById(id);
    dialog=document.createElement('dialog');
    dialog.id='yuzuMainMenu';
    dialog.setAttribute('aria-labelledby','mainMenuTitle');
    dialog.innerHTML=`
      <div class="yuzu-menu-panel">
        <header><h1 id="mainMenuTitle">Norimaki Yuzuyu</h1><p>Garden Puzzle</p></header>
        <div class="yuzu-menu-actions">
          <label for="menuNickname">Your nickname</label>
          <input id="menuNickname" maxlength="20" autocomplete="nickname" placeholder="Enter your nickname">
          <button type="button" id="menuContinue" class="menu-primary">Start Journey</button>
          <button type="button" id="menuNewGame">New Game</button>
          <button type="button" id="menuSettings" aria-expanded="false">Settings</button>
          <section id="menuSettingsPanel" hidden aria-label="Settings">
            <label for="menuMusic">Music volume <output id="menuMusicValue"></output></label>
            <input id="menuMusic" type="range" min="0" max="100">
            <label for="menuSfx">Sound effects volume <output id="menuSfxValue"></output></label>
            <input id="menuSfx" type="range" min="0" max="100">
            <label for="menuDisplay">Display</label>
            <select id="menuDisplay"><option value="fit">Fit to screen</option><option value="original">16:9 aspect ratio</option></select>
            <button type="button" id="menuFullscreen">Toggle Fullscreen</button>
          </section>
          <div class="menu-save-row" id="menuSaveButtons"></div>
          <details id="menuCredits">
            <summary>Credits</summary>
            <div id="menuCreditLinks">
              <p>A fan-made sliding puzzle game inspired by VTuber Norimaki Yuzuyu (のりまきゆずゆ).</p>
              <p lang="ja">VTuber「のりまきゆずゆ」をモチーフにしたファンメイドのスライドパズルゲームです。</p>
              <p><a href="https://share.google/THBsDcXTSaTYdNcPp" target="_blank" rel="noopener">Norimaki Yuzuyu — Official YouTube Channel</a></p>
              <p><strong>BGM</strong><br>
                <a href="https://share.google/p2bVE90ENMDxHTBzr" target="_blank" rel="noopener">パトロール猫出動（Patrol Cat Departure）</a><br>
                雨雲メガネ (@AMAGUMOMEGANE)
              </p>
              <p>Additional BGM — Pixabay<br>
                <a href="https://pixabay.com/pl/users/darren_hirst-47836735/" target="_blank" rel="noopener">Darren_Hirst</a><br>
                <a href="https://pixabay.com/pl/users/desifreemusic-28163210/" target="_blank" rel="noopener">DesiFreeMusic</a><br>
                <a href="https://pixabay.com/zh/users/yegorr-51791800/" target="_blank" rel="noopener">Yegorr</a><br>
                <a href="https://pixabay.com/pl/users/lofi_nemuko-42265913/" target="_blank" rel="noopener">lofi_nemuko</a><br>
                <a href="https://pixabay.com/pl/users/nest-beatzofficial-47608692/" target="_blank" rel="noopener">NEST-BEATZ</a>
              </p>
            </div>
          </details>
          <p id="menuStatus" role="status" aria-live="polite"></p>
        </div>
      </div>`;
    document.body.appendChild(dialog);
    const name=$('menuNickname'), start=$('menuContinue'), newGame=$('menuNewGame'), status=$('menuStatus');
    const hasJourney=()=>inGame || profile.started===true || callbacks.hasLegacyProgress();
    function refresh() {
      name.value=nickname();
      start.textContent=inGame?'Resume Journey':hasJourney()?'Continue Journey':'Start Journey';
      newGame.hidden=!hasJourney();
      $('menuMusic').value=String(settings.music);$('menuSfx').value=String(settings.sfx);
      $('menuMusicValue').value=settings.music+'%';$('menuSfxValue').value=settings.sfx+'%';
      $('menuDisplay').value=settings.display;
    }
    function applyDisplay() {
      document.documentElement.dataset.yuzuDisplay=settings.display;
    }
    applyDisplay();
    const oldStatus=$('journalSaveStatus');
    for (const id of ['exportSave','importSave']) {
      const button=$(id);
      $('menuSaveButtons').appendChild(button);
      button.addEventListener('click',()=>{ status.textContent=''; });
    }
    new MutationObserver(()=>{if(isOpen())status.textContent=oldStatus.textContent;}).observe(oldStatus,{childList:true,characterData:true,subtree:true});
    $('menuSettings').addEventListener('click',()=>{
      const panel=$('menuSettingsPanel');
      panel.hidden=!panel.hidden;
      $('menuSettings').setAttribute('aria-expanded',String(!panel.hidden));
    });
    for(const [id,key,on,output] of [['menuMusic','music','musicOn','menuMusicValue'],['menuSfx','sfx','sfxOn','menuSfxValue']]){
      $(id).addEventListener('input',()=>{
        const value=volume(Number($(id).value));
        configure({[key]:value,[on]:value>0});
        $(output).value=value+'%';
        hooks.onSettings();
      });
    }
    $('menuDisplay').addEventListener('change',()=>{configure({display:$('menuDisplay').value});applyDisplay();});
    $('menuFullscreen').addEventListener('click',async()=>{
      try { if(document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
      catch (_) {status.textContent='Fullscreen is unavailable in this browser.';}
    });
    name.addEventListener('change',()=>{
      try {const value=rememberName(name.value);hooks.onName(value);status.textContent='Nickname saved.';}
      catch(error){status.textContent=error.message;}
    });
    start.addEventListener('click',()=>{
      if(!hooks.ready()){status.textContent='Please wait for the pictures to load.';return;}
      try {
        const value=rememberName(name.value);
        hooks.onName(value);
        const resume=inGame, skip=prologueSeen()||(!Object.hasOwn(profile,'prologueSeen') && hooks.hasLegacyProgress());
        markStarted();
        inGame=true;
        dialog.close();
        stopVoice(exitVoice);
        if(resume)hooks.onResume();
        else {
          hooks.onStart(value,skip);
          playVoice(entranceVoice);
        }
        window.dispatchEvent(new Event('yuzuyu-audio-settings'));
      }catch(error){status.textContent=error.message;}
    });
    name.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();start.click();}});
    newGame.addEventListener('click',()=>{
      if(!confirm('Start a new game? This deletes current campaign progress on this device. Export your save first if you want to keep it.'))return;
      try{resetCampaign(clean(name.value)||nickname());location.reload();}
      catch(error){status.textContent=error.message;}
    });
    dialog.addEventListener('cancel',e=>{e.preventDefault();if(inGame)start.click();});
    shortcut=document.createElement('button');
    shortcut.id='mainMenuButton';shortcut.type='button';shortcut.title='Main Menu';shortcut.setAttribute('aria-label','Main Menu');shortcut.textContent='☰';
    const home=document.querySelector('.audio-controls');
    function positionShortcut(){
      const target=$('gardenOverlay')?.open?$('gardenOverlay'):$('gardenJournal')?.open?$('gardenJournal'):home;
      if(target && shortcut.parentElement!==target)target.appendChild(shortcut);
      shortcut.hidden=isOpen();
      shortcut.classList.toggle('menu-floating',target!==home);
    }
    shortcut.addEventListener('click',()=>{
      if(!inGame||!hooks.canOpen()||isOpen())return;
      stopVoice(entranceVoice);
      hooks.onOpen();refresh();status.textContent='';dialog.showModal();positionShortcut();
      playVoice(exitVoice);
      window.dispatchEvent(new Event('yuzuyu-audio-settings'));
    });
    const observer=new MutationObserver(positionShortcut);
    for (const id of ['gardenOverlay','gardenJournal']) {
      observer.observe($(id),{attributes:true,attributeFilter:['open']});
    }
    refresh();
    hooks.onOpen();dialog.showModal();positionShortcut();
    hooks.onSettings();
  }
  return {mount,isOpen,nickname,rememberName,markPrologue,importProfile,prologueSeen,PROFILE_KEY,
    musicEnabled,effectsEnabled,musicGain,effectsGain,
    toggleMusic:()=>configure({musicOn:!musicEnabled(),music:settings.music||100}),
    toggleEffects:()=>configure({sfxOn:!effectsEnabled(),sfx:settings.sfx||100})};
})();
