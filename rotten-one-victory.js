// The Rotten One — victory story. Does not modify combat, crystals, or barrier state.
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const $ = id => document.getElementById(id);
  const dialog = $('bossIntro');
  let current = 0, finishing = false;
  const pages = [
    { image:'victory-scene-1.webp', title:'The Breath of Life', speaker:'Narrator', text:'The Rotten One collapses. Its poisonous mist begins to fade, and golden light reaches the ancient roots once more.' },
    { image:'victory-scene-1.webp', title:'The Breath of Life', speaker:'Koharu', text:"It's over! Wait... I can actually breathe again!" },
    { image:'victory-scene-1.webp', title:'The Breath of Life', speaker:'Yuzuyu', text:"The Rotten One's corruption is finally fading. The sacred roots can heal once more." },
    { image:'victory-scene-2.webp', title:'The Fourth Calamity Falls', speaker:'Koharu', text:'Are you alright, {playerName}? That thing was absolutely disgusting!' },
    { image:'victory-scene-2.webp', title:'A Sacred Barrier', speaker:'Yuzuyu', text:'Before we venture any farther, we must raise a sacred barrier around the Sacred Yuzu Tree.\n\nWe will need 40,000 Sacred Crystals to protect it from the evil that awaits us.' },
    { image:'victory-scene-2.webp', title:'A Greater Darkness', speaker:'Yuzuyu', text:'You have defeated all four Calamities. But our battle is far from over.\n\nEven now, a part of my divine power is locked in battle against the Overlord and his servants.' },
    { image:'victory-scene-2.webp', title:'A Greater Darkness', speaker:'Yuzuyu', text:'Before we can confront him, I must reclaim my full strength.' },
    { image:'victory-scene-2.webp', title:'A Greater Darkness', speaker:'Koharu', text:'How are we supposed to do that?' },
    { image:'victory-scene-2.webp', title:'The Other Yuzuyu', speaker:'Yuzuyu', text:'We must destroy the other me.\n\nThe darkness has given my corrupted self a life of her own.' },
    { image:'victory-scene-2.webp', title:'The Servants of the Overlord', speaker:'Yuzuyu', text:'Then we shall face the Lich King, master of the restless dead, and the Crimson Sovereign, a vampire lord who enslaves the minds of the living.\n\nOnly then can we confront the source of all this evil.' },
    { image:'victory-scene-2.webp', title:'A Well-Earned Rest', speaker:'Koharu', text:'That sounds terrifying... Can we at least take a bath before our next adventure?' },
    { image:'victory-scene-2.webp', title:'A Well-Earned Rest', speaker:'Yuzuyu', text:'For once, Koharu, I completely agree with you.' }
  ];
  function read() {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid garden journal.');
    return j;
  }
  function eligible(j) {
    return j.dungeon4GateUnlocked === true && j.rottenOneIntroSeen === true &&
      j.fishKingQuestUnlocked === true && j.sacredBubble === true && j.rottenOneHP === 0;
  }
  function playerName() {
    try { return (sessionStorage.getItem('yuzuyuPlayerName') || '').trim() || 'my friend'; }
    catch { return 'my friend'; }
  }
  function render() {
    const p = pages[current];
    $('bossStoryScene').style.backgroundImage = "url('assets/dungeon4/" + p.image + "')";
    $('bossStorySpeaker').textContent = p.speaker;
    $('bossStoryChapter').textContent = p.title;
    $('bossStoryText').textContent = p.text.replace(/\{playerName\}/g, () => playerName());
    $('rottenVictoryNext').textContent = current === pages.length - 1 ? 'Finish' : 'Continue';
    $('victoryError').hidden = true;
  }
  function finish() {
    if (finishing) return;
    finishing = true;
    try {
      const j = read();
      if (!eligible(j)) throw new Error('Victory is not available.');
      if (j.rottenOneVictorySeen !== true) {
        j.rottenOneVictorySeen = true;
        localStorage.setItem(KEY, JSON.stringify(j));
      }
      window.location.replace('dungeon4.html');
    } catch (error) {
      console.error('Rotten One victory:', error);
      $('victoryError').textContent = 'Could not save your victory story. Please try again.';
      $('victoryError').hidden = false;
      finishing = false;
    }
  }
  $('rottenVictoryNext').addEventListener('click', () => {
    if (current === pages.length-1) finish();
    else { current++; render(); }
  });
  $('rottenVictorySkip').addEventListener('click', finish);
  dialog.addEventListener('cancel', e => e.preventDefault());
  try {
    if (!eligible(read())) {
      $('victoryStatus').textContent = 'The Rotten One has not yet been defeated.';
      return;
    }
    $('victoryStatus').textContent = 'The Fourth Calamity has fallen.';
    render();
    dialog.showModal();
  } catch (error) {
    console.error('Rotten One story error:', error);
    $('victoryStatus').textContent = 'Could not load the victory story. Return and try again.';
  }
})();
