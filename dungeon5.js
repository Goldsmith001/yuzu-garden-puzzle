// Dungeon V — final exploration and pre-battle story.
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const DUNGEON = 5;
  const $ = id => document.getElementById(id);
  const unlock = $('unlockGate'), panel = $('explorationPanel');
  const lights = $('explorationLights'), story = $('fallenDivinityIntro');
  const enter = $('enterBattle'), replay = $('dungeon5Replay');
  const buttons = new Map();
  let page = 0, lastStage = '', autoOpened = false;
  const pages = [
    {image:'entrance.webp', title:'The Shattered Reflection', speaker:'Narrator', text:'Beyond the final gate lies a sanctuary suspended within endless darkness. Shattered mirrors float above the still water. A familiar voice echoes through the chamber.'},
    {image:'dungeon5-confrontation.webp', title:'A Familiar Face', speaker:'Koharu', text:'Yuzuyu...? Why is your reflection smiling at us?'},
    {image:'dungeon5-confrontation.webp', title:'A Familiar Face', speaker:'Corrupted Yuzuyu', text:"At last. I've been waiting for you.\n\nAnd you even brought our precious little Koharu."},
    {image:'dungeon5-confrontation.webp', title:'A Familiar Face', speaker:'Koharu', text:'She knows my name?!'},
    {image:'dungeon5-confrontation.webp', title:'The Stolen Divinity', speaker:'Yuzuyu', text:'She possesses my memories, my appearance and a portion of my divine power.\n\nBut she is not me.'},
    {image:'evil-yuzuyu.webp', title:'The Stolen Divinity', speaker:'Corrupted Yuzuyu', text:'Oh, how cruel.\n\nWhile you were playing guardian, I was discovering what our power could truly become.'},
    {image:'dungeon5-confrontation.webp', title:'The Stolen Divinity', speaker:'Yuzuyu', text:'Power without compassion is nothing but destruction.'},
    {image:'evil-yuzuyu.webp', title:'The Fallen Divinity', speaker:'Corrupted Yuzuyu', text:'Then come, dear sister. Let us see what your compassion is worth.'},
    {image:'dungeon5-confrontation.webp', title:'The Fallen Divinity', speaker:'Yuzuyu', text:'{playerName}, I need your strength one last time before I can become whole again.\n\nTogether, we must destroy her corruption.'},
    {image:'dungeon5-confrontation.webp', title:'The Fallen Divinity', speaker:'Koharu', text:"We're with you, Yuzuyu. Always!"},
    {image:'evil-yuzuyu.webp', title:'The Fallen Divinity', speaker:'Corrupted Yuzuyu', text:'How touching.\n\nNow... kneel before your goddess.'},
    {image:'evil-yuzuyu.webp', title:'Divine Awakening', speaker:'Corrupted Yuzuyu', text:'You dare challenge a goddess with only half your power?'},
    {image:'dungeon5-confrontation.webp', title:'Divine Awakening', speaker:'Yuzuyu', text:'Half my power?\n\nYou have forgotten what I am capable of.'},
    {image:'dungeon5-divine-awakening.webp', title:'Divine Awakening', speaker:'Narrator', text:'Golden flames engulf Yuzuyu. Her divine robes transform, and a blazing sacred sword materializes between her hands.'},
    {image:'dungeon5-divine-awakening.webp', title:'Blade of the Eternal Dawn', speaker:'Yuzuyu', text:'Divine Awakening — Blade of the Eternal Dawn!'},
    {image:'dungeon5-divine-awakening.webp', title:'Blade of the Eternal Dawn', speaker:'Corrupted Yuzuyu', text:'Impossible... You can still assume that form?!'},
    {image:'dungeon5-divine-awakening.webp', title:'Blade of the Eternal Dawn', speaker:'Yuzuyu', text:'Come, my other self.\n\nLet us finish this.'}
  ];
  function read() {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid garden journal');
    return j;
  }
  function save(j) { localStorage.setItem(KEY, JSON.stringify(j)); }
  function canAccess(j) {
    return YuzuTree.getProgress().level >= 4 && j.barrierRestored === true &&
      j.rottenOneHP === 0 && j.rottenOneVictorySeen === true;
  }
  function say(speaker,text) {
    if ($('dungeon5Speaker').textContent !== speaker) $('dungeon5Speaker').textContent = speaker;
    if ($('dungeonDialogue').textContent !== text) $('dungeonDialogue').textContent = text;
  }
  function format(ms) {
    const seconds = Math.ceil(Math.max(0,ms)/1000);
    return String(Math.floor(seconds/60)).padStart(2,'0') + ':' + String(seconds%60).padStart(2,'0');
  }
  function playerName() {
    try { return (sessionStorage.getItem('yuzuyuPlayerName') || '').trim() || 'my friend'; }
    catch { return 'my friend'; }
  }
  function renderStory() {
    const p = pages[page];
    $('fallenDivinityScene').src = 'assets/dungeon5/' + p.image;
    $('fallenDivinityChapter').textContent = p.title;
    $('fallenDivinitySpeaker').textContent = p.speaker;
    $('fallenDivinityText').textContent = p.text.replace(/\{playerName\}/g, () => playerName());
    $('fallenDivinityNext').textContent = page === pages.length-1 ? 'Finish' : 'Continue';
    $('fallenDivinityError').hidden = true;
  }
  function openStory() {
    const j = read();
    if (story.open || !canAccess(j) || j.dungeon5GateUnlocked !== true ||
        !YuzuExploration.getStatus(DUNGEON).complete) return;
    page = 0;
    renderStory();
    story.showModal();
    autoOpened = true;
  }
  function finishStory() {
    try {
      const j = read();
      if (!canAccess(j) || j.dungeon5GateUnlocked !== true ||
          !YuzuExploration.getStatus(DUNGEON).complete) throw Error('Dungeon V is not ready.');
      const fresh = read();
      if (!fresh.evilYuzuyuIntroSeen) {
        fresh.evilYuzuyuIntroSeen = true;
        save(fresh);
      }
      story.close();
      lastStage = '';
      refresh();
    } catch (e) {
      console.error('Fallen Divinity story:', e);
      $('fallenDivinityError').textContent = 'Could not save your story progress. Please try again.';
      $('fallenDivinityError').hidden = false;
    }
  }
  const search = YuzuEndgameSearch.mount(DUNGEON, refresh);
  function refresh() {
    try {
      let j = read();
      const allowed = canAccess(j), unlocked = j.dungeon5GateUnlocked === true;
      unlock.disabled = !allowed || unlocked;
      unlock.textContent = unlocked ? 'Gate Unlocked' : 'Use Sacred Key';
      panel.hidden = !allowed || !unlocked;
      if (panel.hidden) {
        const stage = allowed ? 'locked' : 'unavailable';
        if (stage !== lastStage) {
          say('Yuzuyu', allowed ? 'The sacred barrier is holding. Beyond this seal, my lost power awaits. We need one Sacred Key.' :
            'Before we enter, we must defeat the Fourth Calamity and restore the Sacred Barrier.');
          lastStage = stage;
        }
        return;
      }
      const s = YuzuExploration.getStatus(DUNGEON);
      j = read();
      const seen = j.evilYuzuyuIntroSeen === true;
      if (s.complete && seen && j.evilYuzuyuHP === 0 && j.evilYuzuyuVictorySeen !== true) {
        window.location.replace('evil-yuzuyu-victory.html');
        return;
      }
      const won = s.complete && seen && j.evilYuzuyuHP === 0 && j.evilYuzuyuVictorySeen === true;
      const stage = s.complete ? (won ? 'victory' : seen ? 'ready' : 'final') : s.active ? 'active' : 'explore';
      if (stage !== lastStage) {
        if (stage === 'ready') say('Yuzuyu', 'The time has come. Let us destroy the corruption together.');
        if (stage === 'victory') say('Yuzuyu', 'My divine power has returned. The path to the graveyard awaits.');
        if (stage === 'final') say('Koharu', 'There is someone waiting for us beyond the mirrors...');
        if (stage === 'active') say('Yuzuyu', 'Stay close. These mirrors are not what they seem.');
        if (stage === 'explore') say('Yuzuyu', 'The corruption is near. Let us continue.');
        lastStage = stage;
      }
      $('explorationFill').style.width = s.percentage+'%';
      $('explorationFill').parentElement.setAttribute('aria-valuenow', String(Math.floor(s.percentage)));
      $('explorationRemaining').textContent = s.complete ? 'Exploration Complete!' : 'Exploration remaining: '+format(s.remainingMs);
      $('lightRemaining').textContent = s.complete ? (won ? 'Divinity restored — The next dungeon awaits.' : seen ? 'The Fallen Divinity awaits.' : 'The final sanctuary has been discovered.') :
        s.active ? YuzuItems.lightSources[s.activeLight].name+': '+format(s.lightRemainingMs)+' remaining' :
        'No active light source. Select one to continue.';
      lights.hidden = s.complete;
      enter.hidden = !s.complete || won;
      enter.textContent = seen ? 'Enter the Battle' : 'View the Confrontation';
      replay.hidden = !s.complete || !seen;
      search.render(won, j, s);
      for (const [type,b] of buttons) {
        const l = YuzuItems.lightSources[type], count = Number.isSafeInteger(j.lights?.[type]) ? Math.max(0,j.lights[type]) : 0;
        b.textContent = l.icon+' '+l.name+' · '+l.minutes+' min · ×'+count;
        b.disabled = s.active || s.complete || count < 1;
      }
      if (s.complete && !seen && !autoOpened && !document.querySelector('dialog[open]')) openStory();
    } catch (e) {
      console.error('Dungeon V:',e);
      say('Yuzuyu','Could not load dungeon progress. Please reload and try again.');
    }
  }
  unlock.addEventListener('click', () => {
    try {
      const j=read();
      if (!canAccess(j) || j.dungeon5GateUnlocked) return;
      if (!Number.isSafeInteger(j.sacredKeys) || j.sacredKeys < 1) {
        say('Yuzuyu','We need a Sacred Key.'); return;
      }
      j.sacredKeys--; j.dungeon5GateUnlocked=true; save(j);
      lastStage=''; refresh();
    } catch(e) { console.error('Dungeon V gate:',e); say('Yuzuyu','Could not save gate progress.'); }
  });
  for (const [type,light] of Object.entries(YuzuItems.lightSources)) {
    const b=document.createElement('button'); b.type='button';
    b.addEventListener('click', () => {
      try {
        if (!canAccess(read())) return;
        const error=YuzuExploration.start(type,DUNGEON); refresh();
        if (error) say('Yuzuyu',error);
        else say('Yuzuyu','Our '+light.name+' will guide us through the mirrors.');
      } catch(e) { console.error('Dungeon V light:',e); say('Yuzuyu','Could not save exploration progress.'); }
    });
    buttons.set(type,b); lights.appendChild(b);
  }
  function examine() {
    try {
      const j=read();
      if (!canAccess(j)) { say('Yuzuyu','Restore the Sacred Barrier first.'); return; }
      if (!j.dungeon5GateUnlocked) { say('Yuzuyu','The gate requires a Sacred Key.'); return; }
      if (YuzuExploration.getStatus(DUNGEON).complete) openStory();
      else say('Yuzuyu','We must first explore the sanctuary.');
    } catch(e) { console.error('Dungeon V story:',e); say('Yuzuyu','Could not open the story.'); }
  }
  $('dungeonGate').addEventListener('click',examine);
  enter.addEventListener('click',() => {
    try {
      const j=read();
      if (!canAccess(j) || j.dungeon5GateUnlocked !== true || !YuzuExploration.getStatus(DUNGEON).complete) return;
      if (j.evilYuzuyuIntroSeen !== true) openStory();
      else if (j.evilYuzuyuHP !== 0) window.location.href = 'battle5.html';
    } catch (e) { console.error('Dungeon V battle:',e); say('Yuzuyu','Could not enter the battle.'); }
  });
  replay.addEventListener('click',examine);
  $('fallenDivinityNext').addEventListener('click', () => { if (page === pages.length-1) finishStory(); else {page++;renderStory();} });
  $('fallenDivinitySkip').addEventListener('click',finishStory);
  story.addEventListener('cancel',e=>e.preventDefault());
  $('returnToGarden').addEventListener('click',()=>{window.location.href='garden.html';});
  window.addEventListener('storage',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  refresh(); setInterval(refresh,1000);
})();
