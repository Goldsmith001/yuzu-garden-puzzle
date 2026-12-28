// Dungeon IV — The Putrid Abyss.
// Uses the shared real-time exploration engine without changing Dungeons I–III.
(() => {
  'use strict';
  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const DUNGEON = 4;
  const $ = id => document.getElementById(id);
  const dialogue = $('dungeonDialogue');
  const speaker = $('dungeon4Speaker');
  const panel = $('explorationPanel');
  const unlock = $('unlockGate');
  const lights = $('explorationLights');
  const finalButton = $('enterBattle');
  const replay = $('dungeon4Replay');
  const story = $('rottenOneIntro');
  const buttons = new Map();
  let currentPage = 0;
  let replaying = false;
  let autoStoryOpened = false;
  let lastStage = '';

  const pages = [
    { image: 'gate.webp', title: 'The Breath of Decay', speaker: 'Koharu',
      text: 'Ugh... what is that terrible smell?\n\nLook! Something is seeping through the gate. Is that... poison?' },
    { image: 'gate-warning.webp', title: 'The Breath of Decay', speaker: 'Yuzuyu',
      text: 'Stop! Do not take another step, {playerName}.\n\nKoharu, stay close to me. That mist is poisonous. Even my barrier will not protect us for long.' },
    { image: 'rotten-one.webp', title: 'The Fourth Calamity', speaker: 'Yuzuyu',
      text: 'Beyond this gate lies the Fourth Calamity.\n\nThe Rotten One. A creature that spreads decay wherever it goes. Even the air around it has become poisonous.' },
    { image: 'rotten-one.webp', title: 'The Fourth Calamity', speaker: 'Koharu',
      text: 'That thing is disgusting!\n\nPlease tell me we do not actually have to go in there...' },
    { image: 'gate-warning.webp', title: 'An Unlikely Ally', speaker: 'Yuzuyu',
      text: 'Believe me, Koharu. I would not recommend it.' },
    { image: 'gate.webp', title: 'A Deafening Roar', speaker: 'Narrator',
      text: 'The creature releases a deafening roar, and more poisonous mist pours through the gate.' },
    { image: 'gate-warning.webp', title: 'An Unlikely Ally', speaker: 'Yuzuyu',
      text: 'We cannot enter like this.\n\n{playerName}, I must ask you for a favor.\n\nSeek the Fish King. He lives beneath the waters of the pond. He may be able to give us the protection we need.\n\nGo to the Hidden Forest. Seek the lantern that illuminates the ancient path.\n\nTouch its light, and the way shall reveal itself.\n\nReturn here once you have received his blessing.' }
  ];

  function readJournal() {
    const value = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Invalid garden journal.');
    }
    return value;
  }

  function saveJournal(journal) {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
  }

  function canAccess() {
    return YuzuTree.getProgress().level >= DUNGEON;
  }

  function say(name, message) {
    if (speaker.textContent !== name) speaker.textContent = name;
    if (dialogue.textContent !== message) dialogue.textContent = message;
  }

  function formatTime(ms) {
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
      String(seconds % 60).padStart(2, '0');
  }

  function playerName() {
    try {
      return (sessionStorage.getItem('yuzuyuPlayerName') || '').trim() || 'my friend';
    } catch { return 'my friend'; }
  }

  function renderStory() {
    const page = pages[currentPage];
    $('rottenOneScene').src = 'assets/dungeon4/' + page.image;
    $('rottenOneChapter').textContent = page.title;
    $('rottenOneSpeaker').textContent = page.speaker;
    $('rottenOneText').textContent = page.text.replace(/\{playerName\}/g, () => playerName());
    $('rottenOneNext').textContent = currentPage === pages.length - 1 ? 'Finish' : 'Continue';
    $('rottenOneError').hidden = true;
  }

  function openStory() {
    if (story.open || !canAccess()) return;
    const journal = readJournal();
    if (journal.dungeon4GateUnlocked !== true || !YuzuExploration.getStatus(DUNGEON).complete) return;
    replaying = journal.rottenOneIntroSeen === true;
    currentPage = 0;
    renderStory();
    story.showModal();
    autoStoryOpened = true;
  }

  function finishStory() {
    try {
      if (!replaying) {
        const journal = readJournal();
        if (!canAccess() || journal.dungeon4GateUnlocked !== true ||
            !YuzuExploration.getStatus(DUNGEON).complete) {
          throw new Error('Dungeon IV is not ready.');
        }
        // Re-read since getStatus can settle and save an expired light.
        const updated = readJournal();
        updated.rottenOneIntroSeen = true;
        updated.fishKingQuestUnlocked = true;
        saveJournal(updated);
      }
      story.close();
      lastStage = '';
      refresh();
    } catch (error) {
      console.error('Rotten One intro save:', error);
      $('rottenOneError').textContent = 'Could not save your progress. Please try again.';
      $('rottenOneError').hidden = false;
    }
  }

  function refresh() {
    try {
      const allowed = canAccess();
      let journal = readJournal();
      const unlocked = journal.dungeon4GateUnlocked === true;
      unlock.disabled = !allowed || unlocked;
      unlock.textContent = unlocked ? 'Gate Unlocked' : 'Use Sacred Key';
      panel.hidden = !allowed || !unlocked;
      if (panel.hidden) {
        const stage = allowed ? 'locked' : 'unavailable';
        if (stage !== lastStage) {
          say('Koharu', allowed
            ? 'Something feels terribly wrong here. We will need another Sacred Key to explore these depths.'
            : 'The Sacred Yuzu Tree must reach Level 4 before we can enter these depths.');
          lastStage = stage;
        }
        return;
      }

      const status = YuzuExploration.getStatus(DUNGEON);
      journal = readJournal();
      if (status.complete && journal.rottenOneHP === 0 &&
          journal.sacredBubble === true &&
          journal.rottenOneIntroSeen === true &&
          journal.fishKingQuestUnlocked === true) {
        if (journal.rottenOneVictorySeen !== true) {
          window.location.replace('rotten-one-victory.html');
          return;
        }
        say('Yuzuyu', 'The four Calamities have fallen. Our next task is to protect the Sacred Yuzu Tree with a sacred barrier.');
        $('explorationFill').style.width = '100%';
        $('explorationFill').parentElement.setAttribute('aria-valuenow', '100');
        $('explorationRemaining').textContent = 'Exploration Complete!';
        $('lightRemaining').textContent = 'The Rotten One has been defeated.';
        lights.hidden = true;
        finalButton.hidden = true;
        replay.hidden = false;
        lastStage = 'victory';
        return;
      }
      const seen = journal.rottenOneIntroSeen === true;
      const bubble = journal.sacredBubble === true;
      const stage = status.complete ? (seen ? (bubble ? 'bubble' : 'quest') : 'final') : status.active ? 'active' : 'explore';
      if (stage !== lastStage) {
        if (stage === 'active') say('Koharu', 'Stay close. Our light will guide us through the darkness.');
        if (stage === 'explore') say('Koharu', 'Let us continue. Something dreadful is waiting deep below.');
        if (stage === 'final') say('Koharu', 'We have found the final chamber! But something is wrong with the air...');
        if (stage === 'quest') say('Yuzuyu', 'We cannot enter without protection. Seek the Fish King beneath the waters of the pond.');
        if (stage === 'bubble') say('Yuzuyu', 'The Sacred Bubble will protect us from the poisonous air. We are ready to confront the Rotten One.');
        lastStage = stage;
      }

      $('explorationFill').style.width = status.percentage + '%';
      $('explorationFill').parentElement.setAttribute('aria-valuenow', String(Math.floor(status.percentage)));
      $('explorationRemaining').textContent = status.complete ? 'Exploration Complete!' : 'Exploration remaining: ' + formatTime(status.remainingMs);
      $('lightRemaining').textContent = status.complete
        ? (seen ? (bubble ? 'Sacred Bubble obtained — the final chamber is accessible.' : 'Final chamber sealed — Sacred Bubble required.') : 'The final chamber has been discovered.')
        : status.active
          ? YuzuItems.lightSources[status.activeLight].name + ': ' + formatTime(status.lightRemainingMs) + ' remaining'
          : 'No active light source. Select one to continue.';

      lights.hidden = status.complete;
      finalButton.hidden = !status.complete || (seen && !bubble);
      finalButton.textContent = seen ? 'Enter the Final Chamber' : 'Examine the Final Chamber';
      replay.hidden = !status.complete || !seen;
      for (const [type, button] of buttons) {
        const count = Number.isSafeInteger(journal.lights?.[type]) ? Math.max(0, journal.lights[type]) : 0;
        const light = YuzuItems.lightSources[type];
        button.textContent = light.icon + ' ' + light.name + ' · ' + light.minutes + ' min · ×' + count;
        button.disabled = status.active || status.complete || count < 1;
      }
      if (status.complete && !seen && !autoStoryOpened && !document.querySelector('dialog[open]')) {
        openStory();
      }
    } catch (error) {
      console.error('Dungeon IV:', error);
      say('Koharu', 'Could not load dungeon progress. Please reload and try again.');
    }
  }

  unlock.addEventListener('click', () => {
    try {
      if (!canAccess()) return;
      const journal = readJournal();
      if (journal.dungeon4GateUnlocked === true) return;
      if (!Number.isSafeInteger(journal.sacredKeys) || journal.sacredKeys < 1) {
        say('Koharu', 'The seal is too powerful. We need a Sacred Key.');
        return;
      }
      journal.sacredKeys--;
      journal.dungeon4GateUnlocked = true;
      saveJournal(journal);
      lastStage = '';
      refresh();
      say('Koharu', 'The ancient seal has released. Stay close to me.');
    } catch (error) {
      console.error('Dungeon IV gate:', error);
      say('Koharu', 'Could not save gate progress.');
    }
  });

  for (const [type, light] of Object.entries(YuzuItems.lightSources)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => {
      try {
        if (!canAccess()) return;
        const error = YuzuExploration.start(type, DUNGEON);
        refresh();
        if (error) say('Koharu', error);
        else say('Koharu', 'Our ' + light.name + ' will guide us through the darkness.');
      } catch (error) {
        console.error('Dungeon IV light:', error);
        say('Koharu', 'Could not save exploration progress.');
      }
    });
    buttons.set(type, button);
    lights.appendChild(button);
  }

  $('dungeonGate').addEventListener('click', () => {
    try {
      if (!canAccess()) { say('Koharu', 'The Sacred Yuzu Tree must reach Level 4 first.'); return; }
      const journal = readJournal();
      if (journal.dungeon4GateUnlocked !== true) { say('Koharu', 'An ancient seal protects this entrance. We need a Sacred Key.'); return; }
      if (YuzuExploration.getStatus(DUNGEON).complete) openStory();
      else say('Koharu', 'The path is open. We must be careful.');
    } catch (error) { say('Koharu', 'Could not load dungeon progress.'); }
  });
  finalButton.addEventListener('click', () => {
    try {
      if (!canAccess()) return;
      const j = readJournal();
      if (j.dungeon4GateUnlocked !== true || !YuzuExploration.getStatus(DUNGEON).complete) return;
      if (j.rottenOneIntroSeen === true && j.fishKingQuestUnlocked === true && j.sacredBubble === true && j.rottenOneHP !== 0) {
        window.location.href = 'battle4.html';
      } else if (j.rottenOneIntroSeen !== true) {
        openStory();
      }
    } catch (error) {
      console.error('Dungeon IV chamber:', error);
      say('Koharu', 'Could not enter the final chamber.');
    }
  });
  replay.addEventListener('click', openStory);
  $('rottenOneNext').addEventListener('click', () => {
    if (currentPage === pages.length - 1) finishStory();
    else { currentPage++; renderStory(); }
  });
  $('rottenOneSkip').addEventListener('click', finishStory);
  story.addEventListener('cancel', event => event.preventDefault());
  $('returnToGarden').addEventListener('click', () => { window.location.href = 'garden.html'; });
  window.addEventListener('storage', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  refresh();
  setInterval(refresh, 1000);
})();
