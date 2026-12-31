// Wolf's Den: first chapter state. No encounter or loot rolls in Stage 1.
const YuzuWolfDen = (() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const MAX_ENCOUNTERS = 101;
  function read() {
    const journal = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!journal || typeof journal !== 'object' || Array.isArray(journal)) throw Error('Invalid Garden Journal');
    return journal;
  }
  function unlocked(journal) {
    // This is a parallel adventure, open on the very first garden visit.
    return !!journal && typeof journal === 'object' && !Array.isArray(journal);
  }
  function finishIntro() {
    const journal = read();
    if (!unlocked(journal)) throw Error('The Garden Journal is unavailable.');
    if (journal.wolfDenIntroSeen === true) return;
    journal.wolfDenIntroSeen = true;
    localStorage.setItem(KEY, JSON.stringify(journal));
  }
  function playerName() {
    try {
      const session = (sessionStorage.getItem('yuzuyuPlayerName') || '').trim();
      if (session) return session.slice(0,20);
    } catch (_) {}
    try {
      const profile = JSON.parse(localStorage.getItem('yuzuyuMainMenuProfile') || '{}');
      if (typeof profile?.name === 'string' && profile.name.trim()) return profile.name.trim().slice(0,20);
      const legacy = (localStorage.getItem('yuzuyuPlayerName') || '').trim();
      if (legacy) return legacy.slice(0,20);
    } catch (_) {}
    return 'Traveler';
  }
  return {MAX_ENCOUNTERS, read, unlocked, finishIntro, playerName};
})();
