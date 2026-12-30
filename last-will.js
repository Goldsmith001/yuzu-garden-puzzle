// The Last Will — one visit to the Radiant Order, after a dungeon discovery.
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const $ = id => document.getElementById(id);
  const art = 'assets/story/last-will/';
  let page = 0, finishing = false, pages = [];
  function read() {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
  }
  function playerName() {
    try {
      const session = (sessionStorage.getItem('yuzuyuPlayerName') || '').trim();
      if (session) return session;
    } catch (_) {}
    try {
      const profile = JSON.parse(localStorage.getItem('yuzuyuMainMenuProfile') || '{}');
      if (typeof profile?.name === 'string' && profile.name.trim()) return profile.name.trim();
      const legacy = (localStorage.getItem('yuzuyuPlayerName') || '').trim();
      if (legacy) return legacy;
    } catch (_) {}
    return 'Traveler';
  }
  function eligible(j) {
    if (!Number.isInteger(j.lastWillDungeon) || j.lastWillDungeon < 1 ||
        j.lastWillDungeon > 9 || j.lastWillSeen === true || j.dojoTraining?.knightSeen !== true) return false;
    return YuzuExploration.getStatus(j.lastWillDungeon).lastWillPending === true;
  }
  function story(j) {
    const completed = j.finaleBosses?.[9]?.victorySeen === true;
    const barrier = j.barrierRestored === true;
    return [
      {image:'letter.webp', title:'A Forgotten Letter',speaker:'Narrator',text:'Among the remains of a fallen knight, Koharu discovered a sealed letter. The golden sun on its seal was unmistakable.'},
      {image:'letter.webp', title:'The Last Will',speaker:'Narrator',text:'On the outside of the letter, a few words remained legible: If I do not return, please deliver this to the Radiant Order. Let my family know that I kept my oath.'},
      {image:'letter.webp', title:'A Forgotten Letter',speaker:'Koharu',text:'This is the emblem of the Radiant Order! Come on, {playerName}. We should deliver the letter ourselves.'},
      {image:'order.webp', title:'The Radiant Order',speaker:'Grand Master Aurelius',text:'A final letter from one of our knights... Thank you for bringing it home.\n\nWhat brings the two of you here?'},
      {image:'order.webp', title:'The Shining Knight',speaker:'Koharu',text:'We met one of your knights in Hanamori. Sir Alaric, the Shining Knight. You must know him.'},
      {image:'order.webp', title:'The Shining Knight',speaker:'Grand Master Aurelius',text:'Alaric? Ah, that stubborn young fool. He was never meant to become a knight, but he refused to abandon his dream.\n\nHe thought shining armour and a beautiful sword were enough to make him a hero.'},
      {image:'order.webp', title:'A Lesson in Life',speaker:'Grand Master Aurelius',text:'Perhaps this journey will finally teach him what it truly means to be a knight. We sent him with a decree, not an army.'},
      {image:'order.webp', title:'The Power of Crystals',speaker:'Grand Master Aurelius',text:'Do you know what those crystals you find within the dungeons truly are? They are magical energy given physical form.\n\nThey can create protective barriers strong enough to contain the evil beneath the Sacred Yuzu Tree.'},
      {image:'order.webp', title:"The King's Decision",speaker:'Grand Master Aurelius',text:'Your village chief came here seeking our assistance, but your village could not afford our services.\n\nWe would gladly help, but our hands are tied. As long as the monsters do not roam beyond your village, the King refuses to hear us out.'},
      {image:'order.webp', title:"The King's Decision",speaker:'Grand Master Aurelius',text:completed?'I understand the threat has passed. Your village accomplished what the kingdom refused to do.':barrier?'I hear you have already raised a barrier around the tree. You have done well. Keep its protection strong.':'Gather those crystals, young adventurer. Sooner or later, you will need their power to protect your village.'},
      {image:'departure.webp', title:'Home',speaker:'Koharu',text:"It's not just some village! It has a name — Hanamori!\n\nCome on, {playerName}. Let's go home. We'll protect Hanamori ourselves."}
    ];
  }
  function render() {
    const p = pages[page];
    const image = $('willImage');
    if (image.getAttribute('src') !== art + p.image) image.src = art + p.image;
    image.alt = p.title;
    $('willTitle').textContent = p.title;
    $('willSpeaker').textContent = p.speaker;
    $('willText').textContent = p.text.replace(/\{playerName\}/g, () => playerName());
    $('willProgress').textContent = (page + 1) + ' / ' + pages.length;
    $('willNext').textContent = page === pages.length - 1 ? 'Return to Garden' : 'Continue';
    $('willError').hidden = true;
    document.querySelector('.will-panel').scrollTop = 0;
  }
  function finish() {
    if (finishing) return;
    finishing = true;
    try {
      if (!eligible(read())) throw Error('Story is not available.');
      const j = read();
      j.lastWillSeen = true;
      localStorage.setItem(KEY, JSON.stringify(j));
      window.location.replace('garden.html');
    } catch (e) {
      console.error('Last Will:', e);
      $('willError').textContent = 'Could not save your story progress. Please try again.';
      $('willError').hidden = false;
      finishing = false;
    }
  }
  $('willNext').addEventListener('click', () => { if(page === pages.length - 1) finish(); else {page++;render();} });
  $('willSkip').addEventListener('click', finish);
  try {
    const j = read();
    if (!eligible(j)) { $('willStatus').textContent = 'The letter has not been discovered, or this story has already been completed.'; return; }
    pages = story(j);
    $('willUnavailable').hidden = true;
    $('willStory').hidden = false;
    render();
  } catch (e) {
    console.error('Last Will:',e);
    $('willStatus').textContent = 'Could not load the story. Return to the garden and try again.';
  }
})();
