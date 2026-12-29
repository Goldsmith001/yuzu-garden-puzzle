(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const $ = id => document.getElementById(id);
  const status = $('workshopStatus');
  // Reuse the parent game's sound settings and preloaded audio.
  window.YuzuGameSFX = {
    play(name) {
      if (window.parent !== window && ['page', 'hammer'].includes(name)) {
        window.parent.postMessage({ type: 'blacksmithSFX', name }, location.origin);
      }
    }
  };
  function readJournal() {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Garden Journal unavailable. Enter through the Sacred Garden.');
    }
    return data;
  }
  function playerName() {
    try {
      const profile = JSON.parse(localStorage.getItem('yuzuyuMainMenuProfile') || '{}');
      return (typeof profile?.name === 'string' && profile.name.trim()) ||
        sessionStorage.getItem('yuzuyuPlayerName') || 'Traveler';
    } catch (_) { return 'Traveler'; }
  }
  const game = {
    get journalData() { return readJournal(); },
    set journalData(_) { /* workshop has already committed the journal */ }
  };
  const renderWorkshop = createWorkshop(game, KEY, refresh);
  let ready = false;
  function refresh() {
    try {
      renderWorkshop();
      ready = true;
    } catch (error) {
      ready = false;
      $('workshopRecipes').replaceChildren();
      status.textContent = 'Could not load the workshop. Return to the Garden and try again.';
      console.error('Blacksmith workshop:', error);
    }
    $('repairWeapons').disabled = !ready;
  }
  function completeIntro() {
    try {
      const current = readJournal();
      localStorage.setItem(KEY, JSON.stringify({ ...current, blacksmithIntroSeen: true }));
      refresh();
    } catch (error) {
      status.textContent = 'Could not save your first visit. Reload and try again.';
    }
  }
  $('repairWeapons').addEventListener('click', () => {
    if (ready) YuzuDuckStoryUI.open(YuzuBlacksmithStory.repair());
  });
  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage && event.key === KEY) refresh();
  });
  refresh();
  if (ready && readJournal().blacksmithIntroSeen !== true) {
    YuzuDuckStoryUI.open(YuzuBlacksmithStory.introduction(playerName()), completeIntro);
  }
})();
