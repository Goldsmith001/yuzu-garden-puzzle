(() => {
'use strict';
if (!YuzuDevilShop.recoverTransaction()) {
  alert('An unfinished Devil Shop transaction could not be recovered. Game startup stopped to protect your save.');
  throw new Error('Unresolved Devil Shop transaction.');
}

const $ = id => document.getElementById(id);
const gallerySelectSound = new Audio('./sounds/gallery-click.mp3');
gallerySelectSound.volume = 0.35;

function playGallerySelectSound() {
  if (!soundEffectsEnabled) return;
  if (typeof YuzuGameSFX !== 'undefined' && YuzuGameSFX.isPageTurn?.()) return;
  gallerySelectSound.volume = YuzuMainMenu.effectsGain(0.35);
  gallerySelectSound.currentTime = 0;
  gallerySelectSound.play().catch(() => {});
}
  function playTempleSound() {
  if (!soundEffectsEnabled) return;

  const sound = $('templeSound');
  sound.volume = YuzuMainMenu.effectsGain(0.5);
  sound.currentTime = 0;

  sound.play().catch(error => {
    console.error('Temple sound error:', error);
  });
}
const boardEl = $('board');
const galleryEl = $('gallery');
const preview = $('preview');

let size = 3;
let tiles = [];
let pictures = [];
let current = 0;
let galleryPage = 0;
let moves = 0;
let seconds = 0;
let started = false;
let solved = true;
let timer = null;
let hint = false;
let playerName = YuzuMainMenu.nickname();
let bgmEnabled = YuzuMainMenu.musicEnabled();
// Sacred Yuzu Tree restoration

function updateTreeHealth() {
  const progress = YuzuTree.getProgress();

  $('treeHealthTitle').textContent =
    `Sacred Yuzu Tree Lv.${progress.level}`;

  $('treeHealthFill').style.width =
    `${progress.percentage}%`;

  $('treeHealthText').textContent =
    progress.healthText;
}

function restoreTreeHP() {
  const restoredHP = YuzuTree.restoreHP(size);

  updateTreeHealth();

  return restoredHP;
}
  // Separate saved level progress for each puzzle size.
const LEVEL_PROGRESS_KEY = 'yuzuyuGardenLevelProgress';

let levelProgress = {
  3: 0,
  4: 0,
  5: 0
};

// Only new unlocks earned after this update await the cosmetic key reveal.
function normalizePendingUnlocks(saved, progress) {
  const result = {};
  for (const difficulty of [3, 4, 5]) {
    const values = Array.isArray(saved?.[difficulty]) ? saved[difficulty] : [];
    result[difficulty] = [...new Set(values.filter(index =>
      Number.isSafeInteger(index) && index > 0 && index <= progress[difficulty]
    ))];
  }
  return result;
}
function revealPending(difficulty = size, index = current) {
  return levelProgress.pendingUnlocks?.[difficulty]?.includes(index) === true;
}
function canPlayPicture() {
  return pictures.length > 0 && isLevelUnlocked(current) && !revealPending();
}
function markRevealSeen(difficulty, index) {
  const pending = levelProgress.pendingUnlocks?.[difficulty];
  if (!pending?.includes(index)) return;
  levelProgress.pendingUnlocks[difficulty] = pending.filter(value => value !== index);
  saveLevelProgress();
}


function loadLevelProgress() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(LEVEL_PROGRESS_KEY)
    ) || {};
migrateShrineChapters(saved);
    const progress = {
      3: Math.max(0, Math.min(pictures.length - 1, Number(saved[3]) || 0)),
      4: Math.max(0, Math.min(pictures.length - 1, Number(saved[4]) || 0)),
      5: Math.max(0, Math.min(pictures.length - 1, Number(saved[5]) || 0))
    };
    progress.pendingUnlocks = normalizePendingUnlocks(saved.pendingUnlocks, progress);
    return progress;
  } catch (error) {
    console.error('Could not load level progress:', error);
    return { 3: 0, 4: 0, 5: 0 };
  }
}

function saveLevelProgress() {
  try {
    localStorage.setItem(
      LEVEL_PROGRESS_KEY,
      JSON.stringify(levelProgress)
    );
  } catch (error) {
    console.error('Could not save level progress:', error);
  }
}

function getUnlockedLevelIndex() {
  return levelProgress[size] ?? 0;
}

function isLevelUnlocked(index) {
  return index <= getUnlockedLevelIndex();
}

function unlockNextLevel() {
  if (!solved || !canPlayPicture()) return false;
  const nextLevel = current + 1;

  if (
    nextLevel < pictures.length &&
    nextLevel > getUnlockedLevelIndex()
  ) {
    levelProgress[size] = nextLevel;
    levelProgress.pendingUnlocks = normalizePendingUnlocks(levelProgress.pendingUnlocks, levelProgress);
    levelProgress.pendingUnlocks[size].push(nextLevel);
    saveLevelProgress();
    drawGallery();
    return true;
  }

  return false;
}

function updateLevelNavigation() {
  const multiplePages = pictures.length > 9;

  $('previous').disabled = !multiplePages;
  $('next').disabled = !multiplePages;
  if (typeof YuzuPuzzleFocus !== 'undefined') YuzuPuzzleFocus.refresh();
}
let soundEffectsEnabled = YuzuMainMenu.effectsEnabled();
 
const storyPages = [

  {
    chapter: 'Prologue I — A Childhood Memory',
    speaker: 'Narrator',
    image: 'assets/intro/prologue-1.webp',
    text: 'Many years ago, you lived in a quiet coastal town. At its heart stood the Sacred Yuzu Tree. As a child, you often rested beneath its golden branches, watching its blossoms drift through the air.'
  },

{
  chapter: 'Prologue II — A Forgotten Promise',
  speaker: 'Narrator',
  image: 'assets/intro/prologue-1.webp',
  text: `The elderly shrine keeper once asked you,

“Do you know how much love it takes for a tree to grow this magnificent?

For generations, the people of this town have cared for it and offered their prayers beneath its branches.

Without us, it could never have grown so strong.

And just as we watch over this tree… it watches over us.”

Eventually, your family moved away. Years passed, and your childhood promise slowly faded into memory.`
},

{
  chapter: 'Prologue III — The Mysterious Letter',
  speaker: 'Koharu’s Letter',
  image: 'assets/intro/prologue-2.webp',
  text: `Dear {playerName},

I hope you still remember our little town.

A terrible storm has changed everything. The Sacred Yuzu Tree has fallen, and something dark has begun to stir beneath its roots.

Several strange accidents have occurred, leaving some townspeople injured. Fearing the evil that lurks beneath the shrine, most have chosen to stay away.

I have tried to care for the sacred grounds alone, but I fear this burden is too great for me to bear.`
},

{
  chapter: 'Prologue IV — A Spark of Hope',
  speaker: 'Koharu’s Letter',
  image: 'assets/intro/prologue-2.webp',
  text: `Last night, while praying beside the broken tree, I noticed a faint golden light shining from within its wounded trunk.

Searching through the old shrine records, I found your name in a book of childhood prayers… and a promise you made long ago.

A promise to return someday.

I don't know if you still remember it, but perhaps the Sacred Yuzu Tree does.

Please, come home. I need your help.

Perhaps together, we can restore what was lost.

— Koharu`
},
  {
    chapter: 'Prologue V — The Homecoming',
    speaker: 'Narrator',
    image: 'assets/intro/prologue-3.webp',
    text: 'You decide to return to the town of your childhood. The streets are quiet, the lanterns are broken, and the familiar scent of yuzu blossoms has vanished. At the entrance to the ruined garden, a young shrine maiden waits for you.'
  },

  {
    chapter: 'Prologue VI — Meeting Koharu',
    speaker: 'Koharu',
    image: 'assets/intro/prologue-3.webp',
    text: 'You came, {playerName}... I was beginning to fear that nobody would answer. I am sorry that you have to see the garden like this. Before we begin, there is something you must know about this place.'
  },

  {
    chapter: 'Chapter I — The Sacred Guardian',
    speaker: 'Koharu',
    image: 'assets/intro/scene-1.webp',
    text: 'Long ago, our ancestors imprisoned terrible creatures beneath this land. Above their prison, they planted the Sacred Yuzu Tree. Sustained by the prayers and devotion of our people, its divine power kept the ancient seals intact.'
  },

  {
    chapter: 'Chapter II — The Fall',
    speaker: 'Koharu',
    image: 'assets/intro/scene-2.webp',
    text: 'But the people slowly forgot their faith. The tree weakened, and darkness began seeping through the ancient seals, poisoning its roots. When the Great Storm came and enormous waves struck our coast, the weakened guardian could no longer stand.'
  },

  {
    chapter: 'Chapter III — The Last Hope',
    speaker: 'Koharu',
    image: 'assets/intro/scene-3.webp',
    text: 'Yet a spark of divine life remains. Through patience, meditation and devotion, we can restore the sacred wood. Perhaps in time, we will discover what still lurks beneath its roots. Will you help me, {playerName}?'
  }

];
let storyPage = 0;
let activeStoryPages = storyPages;

const storyIntroHome = $('storyIntro').parentElement;
  // Prologue soundtrack

const prologueBgm = new Audio('./sounds/prologue.mp3');

prologueBgm.loop = true;
prologueBgm.volume = YuzuMainMenu.musicGain(0.25);
prologueBgm.preload = 'none';

// Original introduction

function startStoryIntro() {
  activeStoryPages = storyPages;
  storyPage = 0;
    $('bgm').pause();

  prologueBgm.currentTime = 0;

  if (bgmEnabled) {
    prologueBgm.play().catch(error => {
      console.error('Prologue music error:', error);
    });
  }

  $('storySkip').style.display = '';
  $('storyIntro').hidden = false;

  showStoryPage();
}

// First shrine visit

function startShrineStory() {
  activeStoryPages = shrineStoryPages;
  storyPage = 0;

  $('storySkip').style.display = 'none';

  if (document.fullscreenElement) {
    document.fullscreenElement.appendChild(
      $('storyIntro')
    );
  }

  $('storyIntro').hidden = false;

  selectShrineTrack();
  const music = $('shrineBgm');
  music.volume = YuzuMainMenu.musicGain(0.25);

  if (bgmEnabled) {
    music.play().catch(() => {});
  }

  showStoryPage();
}

// Display current story page

function showStoryPage() {
  const page = activeStoryPages[storyPage];

  recordJournalChapter(page.chapter);

  $('storySpeaker').textContent =
    page.speaker || 'Koharu';

  $('storyChapter').textContent =
    page.chapter;

  $('storyText').textContent =
    page.text.replaceAll('{playerName}', () => playerName);

  $('storyScene').style.backgroundImage =
    `url("${page.image}")`;

  $('storyNext').textContent =
    storyPage === activeStoryPages.length - 1
      ? activeStoryPages === shrineStoryPages
        ? 'Begin Your Pilgrimage'
        : 'Begin Your Journey 🌸'
      : 'Continue ▶';
}

// Finish story

function finishStoryIntro() {
    prologueBgm.pause();
  prologueBgm.currentTime = 0;
  $('storyIntro').hidden = true;

  if ($('storyIntro').parentElement !== storyIntroHome) {
    storyIntroHome.appendChild($('storyIntro'));
  }

  $('storySkip').style.display = '';

  if (activeStoryPages === shrineStoryPages) {
    journalData.shrineIntroSeen = true;

    saveJournal();

    activeStoryPages = storyPages;

    showGardenOverlay();

    return;
  }

  try { YuzuMainMenu.markPrologue(); } catch (error) { console.warn('Could not remember prologue:',error); }
  const bgm = $('bgm');
  bgm.volume = YuzuMainMenu.musicGain(0.25);

  if (bgmEnabled) {
    bgm.play().catch(() => {});
  }
}

$('storyNext').addEventListener('click', () => {

  if (storyPage < activeStoryPages.length - 1) {
    storyPage++;
    showStoryPage();
  } else {
    finishStoryIntro();
  }

});

$('storySkip').addEventListener('click', finishStoryIntro);

function updateStats() {
  $('moves').textContent = moves;
  $('time').textContent =
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
    String(seconds % 60).padStart(2, '0');
}

function resetStats() {
  moves = 0;
  seconds = 0;
  started = false;

  if (timer) clearInterval(timer);

  timer = null;
  updateStats();
}

function startTimer() {
  if (YuzuMainMenu.isOpen() || !canPlayPicture()) return;
  if (!started) {
    started = true;
  }

  if (timer) return;

  timer = setInterval(() => {
    seconds++;
    updateStats();
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}
  document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopTimer();
  } else if (
    started &&
    !solved &&
    !$('gardenOverlay').open &&
    !$('gardenJournal').open &&
    $('storyIntro').hidden
  ) {
    startTimer();
  }
});

function adjacent(i) {
  const r = Math.floor(i / size);
  const c = i % size;
  const a = [];

  if (r > 0) a.push(i - size);
  if (r < size - 1) a.push(i + size);
  if (c > 0) a.push(i - 1);
  if (c < size - 1) a.push(i + 1);

  return a;
}

function solvedBoard() {
  return tiles.every((v, i) => v === (i + 1) % (size * size));
}

function drawBoard() {
  if (typeof YuzuPuzzleFlip !== 'undefined') YuzuPuzzleFlip.beforeDraw();
    if (typeof YuzuPuzzleFinish !== 'undefined') YuzuPuzzleFinish.reset(boardEl);
  boardEl.style.gridTemplateColumns =
    `repeat(${size}, minmax(0, 1fr))`;
  boardEl.style.gridTemplateRows =
    `repeat(${size}, minmax(0, 1fr))`;

  if (!pictures.length) {
    boardEl.innerHTML = '';
    return;
  }

  const src = pictures[current].url;
  const unlocked = isLevelUnlocked(current);
  const pending = unlocked && revealPending();
  $('shuffle').disabled = !unlocked || pending;
  if (typeof YuzuPuzzleUnlock !== 'undefined') YuzuPuzzleUnlock.clear(boardEl);
  if (!unlocked || pending) {
    if (typeof YuzuPuzzleUnlock !== 'undefined') {
      YuzuPuzzleUnlock.show(boardEl, src, !unlocked);
    } else {
      boardEl.replaceChildren();
    }
    return;
  }

  // Create buttons only when the board size changes
  if (boardEl.children.length !== tiles.length) {
    boardEl.innerHTML = '';

    tiles.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', () => moveTile(i));
      boardEl.appendChild(b);
    });
  }

  // Update existing buttons instead of recreating them
  tiles.forEach((v, i) => {
    const b = boardEl.children[i];

    b.className = 'tile' + (v === 0 ? ' empty' : '');
    b.setAttribute(
      'aria-label',
      v === 0 ? 'Empty space' : `Tile ${v}`
    );

    if (v) {
      const c = (v - 1) % size;
      const r = Math.floor((v - 1) / size);

      b.style.backgroundImage = `url("${src}")`;
      b.style.backgroundSize = `${size * 100}% ${size * 100}%`;
      b.style.backgroundPosition =
        `${c / (size - 1) * 100}% ${r / (size - 1) * 100}%`;
    } else {
      b.style.backgroundImage = 'none';
    }
  });
}

let woodAudioContext = null;
let woodMaster = null;

async function playWoodPush() {
  if (!soundEffectsEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  if (!woodAudioContext) {
    woodAudioContext = new AudioContext();
  }

  const ctx = woodAudioContext;
  if (ctx.state === 'suspended') await ctx.resume();
  if (!woodMaster) { woodMaster = ctx.createGain(); woodMaster.connect(ctx.destination); }
  woodMaster.gain.value = YuzuMainMenu.effectsGain(1);

  const now = ctx.currentTime;

  // Low wooden thunk
  const thunk = ctx.createOscillator();
  const thunkGain = ctx.createGain();

  thunk.type = 'sine';
  thunk.frequency.setValueAtTime(110, now);
  thunk.frequency.exponentialRampToValueAtTime(48, now + 0.12);

  thunkGain.gain.setValueAtTime(0.35, now);
  thunkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  thunk.connect(thunkGain);
  thunkGain.connect(woodMaster);

  thunk.start(now);
  thunk.stop(now + 0.17);

  // Short wooden scraping sound
  const length = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }

  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const scrapeGain = ctx.createGain();

  noise.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = 700;

  scrapeGain.gain.setValueAtTime(0.001, now);
  scrapeGain.gain.linearRampToValueAtTime(0.12, now + 0.025);
  scrapeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  noise.connect(filter);
  filter.connect(scrapeGain);
  scrapeGain.connect(woodMaster);

  noise.start(now);
}
// Personal puzzle records — independent best moves and time per puzzle and size.
function normalizePersonalRecords(saved) {
  const clean = {};
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return clean;

  for (const [key, record] of Object.entries(saved)) {
    if (!/^[345]:[^\x00-\x1f]{1,260}\.(?:jpe?g|png|webp)$/i.test(key) ||
        !record || !Number.isSafeInteger(record.moves) || record.moves < 1 ||
        !Number.isSafeInteger(record.seconds) || record.seconds < 0) continue;
    clean[key] = { moves: record.moves, seconds: record.seconds };
  }

  return clean;
}

function recordPersonalPuzzleResult(picture, boardSize, moveCount, elapsedSeconds) {
  const key = `${boardSize}:${picture.name}`;
  const records = journalData.personalPuzzleRecords ||
    (journalData.personalPuzzleRecords = {});
  const previous = records[key];
  const first = !previous;
  const newMoves = !first && moveCount < previous.moves;
  const newTime = !first && elapsedSeconds < previous.seconds;
  const best = {
    moves: first ? moveCount : Math.min(moveCount, previous.moves),
    seconds: first ? elapsedSeconds : Math.min(elapsedSeconds, previous.seconds)
  };
  records[key] = best;

  // Copy the completed puzzle and results before the victory animation.
  // recordJournalCompletion saves the updated journal with the usual rewards.
  return {
    picture: { ...picture },
    size: boardSize,
    moves: moveCount,
    seconds: elapsedSeconds,
    best: { ...best },
    first,
    newMoves,
    newTime
  };
}

function moveTile(i) {
  if (hint || solved || !canPlayPicture()) return;

  const empty = tiles.indexOf(0);

  if (!adjacent(empty).includes(i)) return;
  playWoodPush();
  const tileElement = boardEl.children[i];
  const emptyElement = boardEl.children[empty];

  const tileRect = tileElement.getBoundingClientRect();
  const emptyRect = emptyElement.getBoundingClientRect();

  startTimer();

  [tiles[i], tiles[empty]] = [tiles[empty], tiles[i]];

  moves++;
  updateStats();
  drawBoard();

  const newTile = boardEl.children[empty];

const dx = tileRect.left - emptyRect.left;
const dy = tileRect.top - emptyRect.top;

newTile.animate([
  { transform: `translate(${dx}px, ${dy}px)` },
  { transform: 'translate(0, 0)' }
], {
  duration: 200,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
});
if (solvedBoard()) {
    solved = true;
    stopTimer();

  const completion = recordPersonalPuzzleResult(
    pictures[current], size, moves, seconds
  );
  const restoredHP = restoreTreeHP();

const unlockedNext = unlockNextLevel();
const rewards = recordJournalCompletion(restoredHP);

if (typeof YuzuPuzzleFinish !== 'undefined') {
  YuzuPuzzleFinish.play(boardEl, completion.picture.url, completion.size, playWoodPush)
    .then(() => showCompletionPopup(restoredHP, rewards, completion));
} else {
  showCompletionPopup(restoredHP, rewards, completion);
}
$('status').textContent =
  `🌸 Complete! +${restoredHP} HP`;

$('bgm').pause();
submitScore();
  }
}
async function playShuffleRattle() {
  if (!soundEffectsEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  if (!woodAudioContext) {
    woodAudioContext = new AudioContext();
  }

  const ctx = woodAudioContext;
  if (ctx.state === 'suspended') await ctx.resume();
  if (!woodMaster) { woodMaster = ctx.createGain(); woodMaster.connect(ctx.destination); }
  woodMaster.gain.value = YuzuMainMenu.effectsGain(1);

  const now = ctx.currentTime;

  for (let i = 0; i < 7; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = now + i * 0.055;

    osc.type = 'triangle';
    osc.frequency.value = 100 + Math.random() * 90;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.28, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);

    osc.connect(gain);
    gain.connect(woodMaster);

    osc.start(start);
    osc.stop(start + 0.08);
  }
}

function shuffle() {
  if (!canPlayPicture()) return;
    playShuffleRattle();

  tiles = Array.from(
    { length: size * size },
    (_, i) => (i + 1) % (size * size)
  );

  let last = -1;

  for (let k = 0; k < size * size * 30; k++) {
    const e = tiles.indexOf(0);
    const opts = adjacent(e).filter(x => x !== last);
    const p = opts[Math.floor(Math.random() * opts.length)];

    [tiles[e], tiles[p]] = [tiles[p], tiles[e]];
    last = e;
  }

  if (solvedBoard()) {
    const e = tiles.indexOf(0);
    const p = adjacent(e)[0];

    [tiles[e], tiles[p]] = [tiles[p], tiles[e]];
  }

  solved = false;
  hint = false;
  setPreview(false);
  resetStats();
  drawBoard();

  $('status').textContent =
  labels[pictures[current].name] || pictures[current].name;
}

function newBoard() {
  size = Number(document.querySelector('[data-size].active').dataset.size);
  if (typeof YuzuPuzzleFocus !== 'undefined') YuzuPuzzleFocus.refresh();

  tiles = Array.from(
    { length: size * size },
    (_, i) => (i + 1) % (size * size)
  );

  solved = true;
  hint = false;
  setPreview(false);
  resetStats();
  drawBoard();

  $('status').textContent = !isLevelUnlocked(current)
    ? 'Locked — complete the previous puzzle'
    : revealPending() ? 'New illustration unlocked!' : 'Shuffle Puzzle';
}

// Animate only a newly earned pending unlock. Navigation cancels stale effects.
function startPendingReveal(flipStarted = false) {
  if (!isLevelUnlocked(current) || !revealPending()) return;
  const difficulty = size, index = current;
  const finish = () => {
    if (size !== difficulty || current !== index || !revealPending(difficulty, index)) return;
    markRevealSeen(difficulty, index);
    drawBoard();
    $('status').textContent = 'Shuffle Puzzle';
  };
  if (typeof YuzuPuzzleUnlock === 'undefined') { finish(); return; }
  YuzuPuzzleUnlock.play(boardEl, flipStarted ? 770 : 0, finish, () => {
    if (!soundEffectsEnabled) return;
    if (typeof YuzuGameSFX !== 'undefined' && YuzuGameSFX.play('locked')) return;
    playGallerySelectSound();
  });
}

function drawGallery() {
  galleryEl.innerHTML = '';

  const start = galleryPage * 9;

  for (let i = 0; i < 9; i++) {
    const index = start + i;
    const p = pictures[index];
    const b = document.createElement('button');

    const locked = p && !isLevelUnlocked(index);

    b.type = 'button';
    b.className =
      'thumb' +
      (p && index === current ? ' selected' : '') +
      (locked ? ' locked' : '') +
      (p ? '' : ' blank');

    if (p) {
      const name = labels[p.name] || p.name;
      b.title = locked ? name + ' — Locked (view only)' : name;
      b.setAttribute('aria-label', b.title);

      const im = document.createElement('img');
      im.loading = 'lazy';
      im.decoding = 'async';
      im.src = p.url;
      im.alt = b.title;

      b.appendChild(im);

      if (locked) {
        const lock = document.createElement('span');
        lock.className = 'thumb-lock';
        lock.textContent = '🔒';
        b.appendChild(lock);
      }
      b.addEventListener('click', () => browsePicture(index));
    } else {
      b.disabled = true;
      b.setAttribute('aria-label', 'Empty gallery slot');
      b.title = 'Empty gallery slot';
    }

    galleryEl.appendChild(b);
  }

  updateLevelNavigation();
}

function changeGalleryPage(direction) {
  const pages = Math.ceil(pictures.length / 9);

  if (pages < 2) return;

  galleryPage = (galleryPage + direction + pages) % pages;
  drawGallery();
}
function browsePicture(index) {
  if (!Number.isInteger(index) || index < 0 || index >= pictures.length) return;
  if (!isLevelUnlocked(index) && typeof YuzuGameSFX !== 'undefined' &&
      YuzuGameSFX.play('locked')) {
    // The existing metallic latch replaces the ordinary selection sound.
  } else playGallerySelectSound();
  selectPicture(index);
}
function selectPicture(i) {
  if (
    !pictures.length || !Number.isInteger(i) ||
    i < 0 || i >= pictures.length ||
    YuzuMainMenu.isOpen() || document.querySelector('dialog[open]') ||
    !$('storyIntro').hidden ||
    $('completionBackdrop').classList.contains('show') ||
    boardEl.classList.contains('yuzu-finish-animating')
  ) return;
  if (i === current) return;

  const oldFace = i !== current && typeof YuzuPuzzleFlip !== 'undefined'
    ? YuzuPuzzleFlip.capture(boardEl) : null;

  current = i;
  galleryPage = Math.floor(current / 9);

  const nextImage = new Image();
  nextImage.src = pictures[current].url;

  preview.src = pictures[current].url;

  drawGallery();
  newBoard();
  if (oldFace) YuzuPuzzleFlip.play(boardEl, oldFace, playWoodPush);
  startPendingReveal(!!oldFace);
}
async function loadPictures() {
  try {
    const r = await fetch('./pictures.json');

    if (!r.ok) {
      throw Error('pictures.json not found');
    }

    const data = await r.json();

    const files = (data.files || [])
      .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, {
        numeric: true,
        sensitivity: 'base'
      }));

    pictures = files.map(name => ({
      name,
      url: './pictures/' + encodeURIComponent(name).replace(/%2F/gi, '/')
    }));

    if (!pictures.length) throw Error('No pictures in gallery');

    console.log('Pictures loaded successfully:', pictures);

 levelProgress = loadLevelProgress();

current = 0;
galleryPage = 0;
preview.src = pictures[0].url;

    const puzzleSelect = $('leaderboardPuzzle');

puzzleSelect.innerHTML = '<option value="">All puzzles</option>';

pictures.forEach(picture => {
  const option = document.createElement('option');
  option.value = picture.name;
  option.textContent = labels[picture.name] || picture.name;
  puzzleSelect.appendChild(option);
});
    if (leaderboardVisible()) loadLeaderboard();
    drawGallery();
    newBoard();

    checkDuckStoryUnlocks();

  } catch (err) {
    pictures = [];
    galleryEl.innerHTML = '';

    $('status').textContent =
      'Could not load pictures. Check pictures/ and pictures.json.';

    console.error(err);
  }
}

async function submitScore() {
  if (!supabaseClient) return;
  try {
    const { error } = await supabaseClient
      .from('scores')
      .insert({
        player_name: playerName,
        puzzle_id: pictures[current].name,
        completion_time_ms: seconds * 1000,
        moves: moves,
        board_size: size
      });

    if (error) throw error;
    loadLeaderboard();
  } catch (error) {
    console.error('Score submission failed:', error);
  }
}

// Rankings are loaded on demand, inside the Garden Journal.
let leaderboardRequest = 0;
function leaderboardVisible() {
  return $('gardenJournal').open && !$('journal-rankings').hidden;
}
async function loadLeaderboard() {
  if (!leaderboardVisible()) return;

  const request = ++leaderboardRequest;
  const scores = $('leaderboardScores');
  if (!supabaseClient) {
    scores.textContent = 'Online rankings are unavailable. You can still play and set personal records.';
    scores.setAttribute('aria-busy', 'false');
    return;
  }
  const selectedSize = Number($('leaderboardSize').value);
  const selectedPuzzle = $('leaderboardPuzzle').value;
  scores.textContent = 'Loading scores…';
  scores.setAttribute('aria-busy', 'true');

  try {
    let query = supabaseClient
      .from('scores')
      .select('*')
      .eq('board_size', selectedSize);

    if (selectedPuzzle) query = query.eq('puzzle_id', selectedPuzzle);

    const { data, error } = await query
      .order('completion_time_ms', { ascending: true })
      .order('moves', { ascending: true })
      .limit(10);

    // Ignore stale responses if the user quickly changes filters.
    if (request !== leaderboardRequest || !leaderboardVisible()) return;
    if (error) throw error;

    if (!Array.isArray(data) || !data.length) {
      scores.textContent = 'No scores yet. Be the first!';
      return;
    }

    const list = document.createElement('ol');
    list.className = 'journal-ranking-list';
    data.forEach((score, index) => {
      const row = document.createElement('li');
      row.className = 'journal-ranking-row';

      const rank = document.createElement('span');
      rank.className = 'journal-ranking-rank';
      rank.textContent = String(index + 1);

      const name = document.createElement('span');
      name.className = 'journal-ranking-name';
      name.textContent = String(score.player_name ?? '');

      const result = document.createElement('span');
      result.className = 'journal-ranking-result';
      const time = document.createElement('span');
      const ms = Number(score.completion_time_ms);
      time.textContent = Number.isFinite(ms) && ms >= 0
        ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`
        : '—';
      const moves = document.createElement('span');
      moves.textContent = `${score.moves} moves`;
      result.append(time, moves);

      row.append(rank, name, result);
      list.appendChild(row);
    });
    scores.replaceChildren(list);
  } catch (error) {
    if (request !== leaderboardRequest || !leaderboardVisible()) return;
    console.error('Leaderboard error:', error);
    scores.textContent = 'Could not load scores. Try opening Rankings again.';
  } finally {
    if (request === leaderboardRequest) scores.setAttribute('aria-busy', 'false');
  }
}

$('leaderboardSize').addEventListener('change', loadLeaderboard);
$('leaderboardPuzzle').addEventListener('change', loadLeaderboard);

$('shuffle').addEventListener('click', shuffle);

$('galleryBack').addEventListener('click', () => {
  playGallerySelectSound();
  changeGalleryPage(-1);
});

$('galleryForward').addEventListener('click', () => {
  playGallerySelectSound();
  changeGalleryPage(1);
});

  $('previous').addEventListener('click', () => {
  playGallerySelectSound();
  changeGalleryPage(-1);
});

$('next').addEventListener('click', () => {
  playGallerySelectSound();
  changeGalleryPage(1);
});
function updatePuzzleBackground() {
  document.body.style.backgroundImage =
    `url("assets/yuzu-${size}x${size}-wide.webp")`;
}

  document.querySelectorAll('[data-size]').forEach(btn =>
  btn.addEventListener('click', () => {
    if (Number(btn.dataset.size) === size ||
        $('completionBackdrop').classList.contains('show') ||
        boardEl.classList.contains('yuzu-finish-animating')) return;
    playGallerySelectSound();
    const oldFace = Number(btn.dataset.size) !== size && typeof YuzuPuzzleFlip !== 'undefined'
      ? YuzuPuzzleFlip.capture(boardEl) : null;

    document.querySelectorAll('[data-size]').forEach(b =>
      b.classList.toggle('active', b === btn)
    );

    size = Number(btn.dataset.size);

    // Retain the selected illustration when changing difficulty; locked ones are view-only.
    current = Math.max(0, Math.min(current, Math.max(0, pictures.length - 1)));
    galleryPage = Math.floor(current / 9);

    if (pictures.length) {
      preview.src = pictures[current].url;
      drawGallery();
    }

    newBoard();
    updatePuzzleBackground();
    if (oldFace) YuzuPuzzleFlip.play(boardEl, oldFace, playWoodPush);
    startPendingReveal(!!oldFace);
  })
);
function preloadPuzzleBackgrounds() {
  const images = [
    'assets/yuzu-3x3-wide.webp',
    'assets/yuzu-4x4-wide.webp',
    'assets/yuzu-5x5-wide.webp'
  ];

  images.forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

preloadPuzzleBackgrounds();
updatePuzzleBackground();
// Preview controls
// Preview music system

const previewPlay = document.createElement('button');

previewPlay.type = 'button';

previewPlay.style.cssText = `
  display: block;
  margin: 10px auto;
  pointer-events: auto;
  background: #ffe1a0;
  color: #542b13;
  border: 2px solid #995722;
  border-radius: 12px;
  padding: 8px 16px;
  font-weight: bold;
  cursor: pointer;
`;

const previewPlayer = document.createElement('iframe');

previewPlayer.title = 'Puzzle music';
previewPlayer.allow = 'autoplay; fullscreen';

  previewPlayer.style.cssText = `
  display: none;
  width: 100%;
  max-width: 900px;
  height: 150px;
  margin: 10px auto;
  border: 0;
  border-radius: 10px;
  pointer-events: auto;
`;
$('previewContainer').append(previewPlay, previewPlayer);

let resumePreviewBgm = false;

function stopPreviewMusic() {
  previewPlayer.removeAttribute('src');
  previewPlayer.style.display = 'none';
  previewPlay.textContent = '♫ Play music';

  if (resumePreviewBgm && bgmEnabled) {
    $('bgm').play().catch(() => {});
  }

  resumePreviewBgm = false;
}

previewPlay.onclick = () => {
  if (previewPlayer.hasAttribute('src')) {
    return stopPreviewMusic();
  }

  const name = pictures[current]?.name;

  if (
    !hint ||
    !name ||
    !puzzleSongs[name] ||
    !getJournalIllustrations().has(name)
  ) return;

  resumePreviewBgm = !$('bgm').paused;

  $('bgm').pause();

  previewPlayer.src = puzzleSongs[name];
  previewPlayer.style.display = 'block';

  previewPlay.textContent = '■ Stop music';
};

// Preview controls

function setPreview(show) {
  if (show && !canPlayPicture()) return;
  if (show && typeof YuzuPuzzleFlip !== 'undefined') YuzuPuzzleFlip.cancel();
  stopPreviewMusic();

  hint = show;

  const name = pictures[current]?.name;

  previewPlay.style.display = 'none';

  if (show && name) {
    $('previewTitle').textContent =
      labels[name] || name;

    if (puzzleSongs[name]) {
      previewPlay.style.display = 'block';

      previewPlay.disabled =
        !getJournalIllustrations().has(name);

      previewPlay.textContent = previewPlay.disabled
        ? '🔒 Solve to unlock music'
        : '♫ Play music';

      previewPlay.style.cursor =
        previewPlay.disabled ? 'default' : 'pointer';
    }
  }

  $('previewContainer').style.display =
    show ? 'block' : 'none';

  $('previewBackdrop').style.display =
    show ? 'block' : 'none';
}
document.addEventListener('keydown', e => {
  if (YuzuMainMenu.isOpen() || $('gardenOverlay').open) return;
  if (e.target.matches('input, textarea')) return;

  const focused = typeof YuzuPuzzleFocus !== 'undefined' && YuzuPuzzleFocus.isActive();
  if (focused && !YuzuPuzzleFocus.canInteract()) return;

  if (e.key.toLowerCase() === 'h' && canPlayPicture() && !focused) {
    playGallerySelectSound();
    setPreview(!hint);
  }

  if (e.key === 'Escape' && hint) {
    playGallerySelectSound();
    setPreview(false);
  }

  if (e.key === 'ArrowLeft' && pictures.length) {
    e.preventDefault();
    browsePicture(current - 1);
  }

  if (e.key === 'ArrowRight' && pictures.length) {
    e.preventDefault();
    browsePicture(current + 1);
  }
});

// Remove the obsolete gallery Preview button. The journal and H shortcut remain.
$('previewButton')?.remove();
$('previewBackdrop').addEventListener('click', () => {
  if (hint) {
    playGallerySelectSound();
    setPreview(false);
  }
});

// Fullscreen toggle
const fullscreenButton = $('fullscreenButton');

fullscreenButton.addEventListener('click', async () => {
  playGallerySelectSound();

  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error('Fullscreen error:', error);
  }
});

document.addEventListener('fullscreenchange', () => {
  const isFullscreen = !!document.fullscreenElement;

  fullscreenButton.textContent = '⛶';

  fullscreenButton.setAttribute(
    'aria-label',
    isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
  );

  fullscreenButton.title = isFullscreen
    ? 'Exit fullscreen'
    : 'Enter fullscreen';
});
  // Keep fullscreen button available across game screens

function updateFullscreenPosition() {
  const dialogs = [...document.querySelectorAll('dialog:modal')];

  const target = dialogs.length
    ? dialogs[dialogs.length - 1]
    : document.body;

  if (fullscreenButton.parentElement !== target) {
    target.appendChild(fullscreenButton);
  }
}

const fullscreenObserver = new MutationObserver(
  updateFullscreenPosition
);

fullscreenObserver.observe(document.body, {
  attributes: true,
  attributeFilter: ['open'],
  childList: true,
  subtree: true
});

updateFullscreenPosition();
// Compact personal scores, separate from the online leaderboard.
function formatPersonalPuzzleTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
    String(seconds % 60).padStart(2, '0');
}

function renderPersonalPuzzleResult(result) {
  let panel = $('completionPersonalStats');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'completionPersonalStats';
    panel.setAttribute('aria-label', 'Personal puzzle results');
    $('completionTitle').insertAdjacentElement('afterend', panel);
  }
  panel.replaceChildren();
  panel.hidden = !result;
  if (!result) return;

  const heading = document.createElement('div');
  heading.className = 'completion-stats-heading';
  heading.textContent = `${result.size} × ${result.size} · Personal results`;
  panel.appendChild(heading);

  if (result.first || result.newMoves || result.newTime) {
    const badge = document.createElement('div');
    badge.className = 'completion-record-banner';
    badge.textContent = result.first
      ? '🏆 First personal record!'
      : '🏆 New personal record!';
    panel.appendChild(badge);
  }

  const grid = document.createElement('div');
  grid.className = 'completion-stats-grid';
  const metrics = [
    {
      label: 'Moves',
      value: result.moves.toLocaleString('en-US'),
      best: result.best.moves.toLocaleString('en-US'),
      improved: result.newMoves
    },
    {
      label: 'Time',
      value: formatPersonalPuzzleTime(result.seconds),
      best: formatPersonalPuzzleTime(result.best.seconds),
      improved: result.newTime
    }
  ];
  for (const metric of metrics) {
    const card = document.createElement('div');
    card.className = 'completion-stat' + (metric.improved ? ' is-record' : '');
    const label = document.createElement('span');
    label.className = 'completion-stat-label';
    label.textContent = metric.label;
    const value = document.createElement('strong');
    value.className = 'completion-stat-value';
    value.textContent = metric.value;
    const best = document.createElement('span');
    best.className = 'completion-stat-best';
    best.textContent = 'Personal best: ' + metric.best;
    card.append(label, value, best);
    if (metric.improved) {
      const improved = document.createElement('span');
      improved.className = 'completion-stat-record';
      improved.textContent = 'New best!';
      card.appendChild(improved);
    }
    grid.appendChild(card);
  }
  panel.appendChild(grid);
}

let completionSong = '';
function showCompletionPopup(restoredHP, rewards = {}, result = null) {
  YuzuArtMaster.showReward(rewards.artFragment);
  const fullNotice = $('completionInventoryFull');

const fullItems = rewards.inventoryFull || [];

fullNotice.hidden = fullItems.length === 0;

fullNotice.textContent = fullItems.length
  ? `Koharu: Our inventory is full! We couldn't carry: ${fullItems.join(', ')}.`
  : '';
  const picture = result?.picture || pictures[current];
  const song = puzzleSongs[picture.name];
  completionSong = song || '';
const { keyDropped, weapon, fruit, carrot, light } = rewards;

$('completionImage').src = picture.url;

$('completionTitle').textContent =
  labels[picture.name] || 'Beautifully done!';

renderPersonalPuzzleResult(result);

$('completionHP').textContent = `+${restoredHP} HP`;

$('completionKeyReward').hidden = !keyDropped;

const container = $('completionItemRewards');

container.replaceChildren();

function showItem(icon, name, color, stats) {
  const item = document.createElement('div');

  item.className = 'completion-item';
  item.style.borderColor = color;

  item.innerHTML = `
    <div class="completion-item-icon">${icon}</div>
    <strong style="color: ${color}">${name}</strong>
    <div>${stats}</div>
  `;
 YuzuItemArt.paint(item.querySelector('.completion-item-icon'), name, 48);
  container.appendChild(item);
}

if (weapon) {
  const grade = YuzuItems.grades[weapon.grade];

  showItem(
    '🗡️',
    grade.weapon,
    grade.color,
    `${grade.damage} damage · ${weapon.uses} uses`
  );
}

if (fruit) {
  const grade = YuzuItems.grades[fruit];

  showItem(
    '🍋',
    grade.fruit,
    grade.color,
    `Restores ${grade.healing} HP · ${YuzuStamina.describeFruit(fruit)}`
  );
}

if (carrot) {
  showItem(
    '🥕',
    'Carrot',
    '#E9A45E',
    'Rabbit food'
  );
}

if (light) {
  const item = YuzuItems.lightSources[light];

  showItem(
    item.icon,
    item.name,
    item.color,
    `${item.minutes} minutes of exploration`
  );
}

for (const drop of rewards.ranged || []) {
  const item = YuzuRanged.ammo(drop.type,drop.grade);
  if (item) showItem(item.icon,item.name+' ×'+drop.count,item.color,item.damage+' base damage · No retaliation');
}
container.hidden = !weapon && !fruit && !carrot && !light && !rewards.ranged?.length;

  $('completionDialogue').textContent = light
  ? '“A light for our journey! Keep it safe. The chambers below are far too dark to explore without one.”'
  : '“May the blessings of Yuzuyu guide your journey.”';

$('completionPlayer').style.display = 'none';
$('completionPlayer').src = '';

$('completionPlay').style.display =
  song ? 'inline-block' : 'none';

$('completionBackdrop').classList.add('show');
$('completionBackdrop').querySelector('.completion-popup').scrollTop = 0;

}

$('completionPlay').addEventListener('click', () => {
  const song = completionSong;

  if (!song) return;

  $('completionPlayer').src = song;
  $('completionPlayer').style.display = 'block';
  $('completionPlay').style.display = 'none';
});

$('completionClose').addEventListener('click', () => {
  completionSong = '';
  $('completionPlayer').src = '';
  $('completionPlayer').style.display = 'none';
  $('completionPlay').style.display = 'inline-block';
  $('completionBackdrop').classList.remove('show');
    checkDuckStoryUnlocks();
});
$('bgmToggle').addEventListener('click', () => {
  YuzuMainMenu.toggleMusic();
  bgmEnabled = YuzuMainMenu.musicEnabled();
  applyMainMenuAudio();
  if (
  !$('storyIntro').hidden &&
  activeStoryPages === storyPages
) {
  if (bgmEnabled) {
    prologueBgm.play().catch(() => {});
  } else {
    prologueBgm.pause();
  }

  $('bgmToggle').textContent =
    bgmEnabled ? '♫' : '♪';

  return;
}

  if (gardenOverlay.open) {
    updateShrineBgm();
    return;
  }

  if (bgmEnabled) {
    $('bgm').play().catch(() => {});
    $('bgmToggle').textContent = '♫';
  } else {
    $('bgm').pause();
    $('bgmToggle').textContent = '♪';
  }
});
  $('seToggle').addEventListener('click', () => {
  YuzuMainMenu.toggleEffects();
  soundEffectsEnabled = YuzuMainMenu.effectsEnabled();
  applyMainMenuAudio();

  $('seToggle').textContent =
    soundEffectsEnabled ? '🔊' : '🔇';
});
  
  // Sacred Garden navigation

const gardenOverlay = $('gardenOverlay');
const gardenFrame = $('gardenFrame');
let resumePuzzleBgm = false;
// The garden theme follows the actual, talisman-gated tree level.
const defaultShrineBgmSrc = $('shrineBgm')?.getAttribute('src') || './sounds/shrine.mp3';
const shrineLevelMusic = {
  2: './sounds/shrine-2.mp3',
  3: './sounds/shrine-3.mp3',
  4: './sounds/shrine-4.mp3'
};
function selectShrineTrack() {
  const music = $('shrineBgm');
  if (!music) return false;
  const expectedSrc = shrineLevelMusic[YuzuTree.getProgress().level] || defaultShrineBgmSrc;
  if (music.getAttribute('src') === expectedSrc) return false;
  music.pause();
  music.setAttribute('src', expectedSrc);
  return true;
}
// Reuse the existing dungeon player for the separate entrance tracks.
const defaultDungeonBgmSrc = $('dungeonBgm')?.getAttribute('src') || './sounds/dungeon-1.mp3';
const dungeonEntranceMusic = {
  'dungeon2.html': './sounds/II.mp3',
  'dungeon3.html': './sounds/III.mp3',
  'dungeon4.html': './sounds/IV.mp3',
  'dungeon5.html': './sounds/V.mp3',
  'wolf-den.html': './sounds/wolf.mp3'
};
const defaultForestBgmSrc = $('forestBgm')?.getAttribute('src') || './sounds/forest.mp3';
function updateShrineBgm() {

  const tracks = {
    'garden.html': $('shrineBgm'),
    'blacksmith.html': $('blacksmithBgm'),
    'rabbit.html': $('rabbitBgm'),
    'forest.html': $('forestBgm'),
    'dojo.html': $('dojoBgm'),
    'dungeon.html': $('dungeonBgm'),
    'battle.html': $('bossBgm')
  };

  const currentPath =
    gardenFrame.contentWindow.location.pathname;

 const pageName =
  currentPath.split('/').pop();

const musicPages = {
  'dungeon2.html': 'dungeon.html',
  'dungeon3.html': 'dungeon.html',
  'dungeon4.html': 'dungeon.html',
  'dungeon5.html': 'dungeon.html',
  'rotten-one-victory.html': 'dungeon.html',
  'fish-king.html': 'forest.html',
  'pond.html': 'forest.html',
  'last-will.html': 'dungeon.html',
  'wolf-den.html': 'dungeon.html',
  'battle2.html': 'battle.html',
  'battle3.html': 'battle.html',
  'battle4.html': 'battle.html',
  'battle5.html': 'battle.html',
'evil-yuzuyu-victory.html': 'dungeon.html',
  'finale-dungeon.html': 'dungeon.html',
'finale-battle.html': 'battle.html',
'finale-victory.html': 'dungeon.html'
};

const currentPage =
  musicPages[pageName] || pageName;

  if (currentPage === 'garden.html') selectShrineTrack();

  // Select entrance music by the actual page, not its shared music alias.
  // Victories and other dungeon pages return to the original track.
  if (currentPage === 'dungeon.html' && tracks[currentPage]) {
    const dungeonMusic = tracks[currentPage];
    const isSkeletonEntrance = pageName === 'finale-dungeon.html' &&
      new URLSearchParams(gardenFrame.contentWindow.location.search).get('boss') === '6';
    const expectedSrc = isSkeletonEntrance
      ? './sounds/VI.mp3'
      : dungeonEntranceMusic[pageName] || defaultDungeonBgmSrc;
    if (dungeonMusic.getAttribute('src') !== expectedSrc) {
      dungeonMusic.pause();
      dungeonMusic.setAttribute('src', expectedSrc);
    }
  }

  // The Fish King and Restored Pond have their own themes; restore forest music on return.
  if (currentPage === 'forest.html' && tracks[currentPage]) {
    const forestMusic = tracks[currentPage];
    const expectedSrc = pageName === 'fish-king.html'
      ? './sounds/Altar.mp3'
      : pageName === 'pond.html'
        ? './sounds/wave.mp3'
        : defaultForestBgmSrc;
    if (forestMusic.getAttribute('src') !== expectedSrc) {
      forestMusic.pause();
      forestMusic.setAttribute('src', expectedSrc);
    }
  }

  // Pause music from all inactive locations

  for (const [page, music] of Object.entries(tracks)) {

    if (!music) continue;

    music.volume = YuzuMainMenu.musicGain(0.25);

    if (
      !gardenOverlay.open ||
      YuzuMainMenu.isOpen() ||
      !bgmEnabled ||
      page !== currentPage
    ) {
      music.pause();
    }
  }

  // Play music for the current location

  const activeMusic = tracks[currentPage];

  if (gardenOverlay.open && !YuzuMainMenu.isOpen() && bgmEnabled && activeMusic) {
    activeMusic.play().catch(() => {});
  }

}
function openGarden() {
  if (typeof YuzuPuzzleFlip !== 'undefined') YuzuPuzzleFlip.cancel();
  if (
    gardenOverlay.open ||
    !$('storyIntro').hidden
  ) return;

  playTempleSound();
  stopTimer();

  resumePuzzleBgm = !$('bgm').paused;

  $('bgm').pause();

  if (!journalData.shrineIntroSeen) {
    startShrineStory();
    return;
  }

  showGardenOverlay();
}

function showGardenOverlay() {
  gardenOverlay.showModal();

  updateShrineBgm();

  gardenFrame.contentWindow.postMessage(
    { type: 'refreshGarden' },
    window.location.origin
  );
}
function closeGarden() {
  if (!gardenOverlay.open) return;
$('shrineBgm').pause();
$('rabbitBgm').pause();

gardenOverlay.close();
  updateShrineBgm();

if (resumePuzzleBgm && bgmEnabled) {
  $('bgm').play().catch(() => {});
}

resumePuzzleBgm = false;
  updateTreeHealth();

  if (started && !solved && !document.hidden) {
    startTimer();
  }

  $('treeHealth').focus();
}

// Open garden by clicking the HP bar

$('treeHealth').addEventListener('click', openGarden);

$('treeHealth').addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openGarden();
  }
});

// Refresh garden after iframe finishes loading

gardenFrame.addEventListener('load', () => {
  updateShrineBgm();
  if (gardenOverlay.open) {
    gardenFrame.contentWindow.postMessage(
      { type: 'refreshGarden' },
      window.location.origin
    );
  }
});

// A tree-level change from another same-origin game screen can occur
// while the garden is visible (HP or talisman progression).
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage ||
      !['yuzuyuTreeHP', 'yuzuyuGardenJournal', null].includes(event.key) ||
      !gardenOverlay.open || YuzuMainMenu.isOpen()) return;
  if (gardenFrame.contentWindow.location.pathname.split('/').pop() === 'garden.html' &&
      selectShrineTrack()) updateShrineBgm();
});

// Receive Return to Puzzle message

window.addEventListener('message', event => {
  if (
    event.origin === window.location.origin &&
    event.source === gardenFrame.contentWindow &&
    event.data?.type === 'closeGarden'
  ) {
    closeGarden();
  }
  if (event.origin === window.location.origin &&
      event.source === gardenFrame.contentWindow &&
      gardenOverlay.open && event.data?.type === 'blacksmithSFX' &&
      ['page', 'hammer'].includes(event.data.name) &&
      gardenFrame.contentWindow.location.pathname.endsWith('/blacksmith.html')) {
    if (typeof YuzuGameSFX !== 'undefined') YuzuGameSFX.play(event.data.name);
  }
});

gardenOverlay.addEventListener('cancel', event => {
  event.preventDefault();
  closeGarden();
});

  // Personal Garden Journal

const JOURNAL_KEY = 'yuzuyuGardenJournal';
  function loadItemInventory(saved = {}) {
  const weapons = [];
  const fruits = {};

  if (Array.isArray(saved.weapons)) {
    for (const weapon of saved.weapons) {

      if (!weapon) continue;

      const grade = weapon.grade;

      if (
        !Object.hasOwn(YuzuItems.grades, grade)
      ) continue;

      const maxUses = YuzuItems.grades[grade].uses;

      if (
        Number.isSafeInteger(weapon.uses) &&
        weapon.uses > 0 &&
        weapon.uses <= maxUses
      ) {
        const coating = YuzuEnchantments.fromWeapon(weapon);
        weapons.push({
          grade: grade,
          uses: weapon.uses,
          ...(coating ? { coating } : {})
        });
      }
    }
  }

  for (const grade of Object.keys(YuzuItems.grades)) {
    const count = saved.fruits?.[grade];

    fruits[grade] =
      Number.isSafeInteger(count) && count >= 0
        ? count
        : 0;
  }

const carrots =
  Number.isSafeInteger(saved.carrots) &&
  saved.carrots >= 0
    ? saved.carrots
    : 0;

const rabbitAffection =
  Number.isSafeInteger(saved.rabbitAffection) &&
  saved.rabbitAffection >= 0
    ? Math.min(1000, saved.rabbitAffection)
    : 0;const lights = {};

for (const type of Object.keys(YuzuItems.lightSources)) {
  const count = saved.lights?.[type];

  lights[type] =
    Number.isSafeInteger(count) && count >= 0
      ? count
      : 0;
}

return {
  weapons,
  ranged: YuzuRanged.normalize(saved.ranged),
  stamina: YuzuStamina.normalize(saved.stamina),
  personalPuzzleRecords: normalizePersonalRecords(saved.personalPuzzleRecords),
     artConnoisseur: YuzuArtMaster.normalize(saved.artConnoisseur),
  graveyard: YuzuGraveyard.normalize(saved.graveyard),
  guardianSeals: YuzuGuardianSeals.normalize(
  saved.guardianSeals
),
guardianTrial: YuzuDojoTrials.normalize(
  saved.guardianTrial
),
  guardianRewardChest: YuzuGuardianRewards.normalize(
  saved.guardianRewardChest
),
  guardianTurns: Object.fromEntries(
    [1, 2, 3].map(dungeon => {
      const turns = saved.guardianTurns?.[dungeon];

      return [
        dungeon,
        Number.isSafeInteger(turns) && turns >= 0
          ? turns
          : 0
      ];
    })
  ),
  alaricMushroomsFed: Number.isSafeInteger(saved.alaricMushroomsFed)
  ? Math.max(0, Math.min(650, saved.alaricMushroomsFed)) : 0,

knightChapter2Seen: saved.knightChapter2Seen === true,
  lastWillDungeon: Number.isInteger(saved.lastWillDungeon) && saved.lastWillDungeon >= 1 && saved.lastWillDungeon <= 9 ? saved.lastWillDungeon : null,
  lastWillSeen: saved.lastWillSeen === true,
  blacksmithIntroSeen: saved.blacksmithIntroSeen === true,
  blacksmithGiftDate: typeof saved.blacksmithGiftDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(saved.blacksmithGiftDate)
      ? saved.blacksmithGiftDate : '',

  dojoTraining: YuzuDojo.normalize(saved.dojoTraining),
  honeyBattleEffect:
  saved.bossHP === 0 || saved.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(saved.honeyBattleEffect),

shigureHoneyBattleEffect:
  saved.shigureHP === 0 || saved.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(saved.shigureHoneyBattleEffect),
  forestExpedition: YuzuForest.normalize(saved.forestExpedition),
  battleEffect: saved.bossHP === 0 || saved.playerHP === 0
    ? null : YuzuEnchantments.normalizeActive(saved.battleEffect),
  fruits,
  lights,
  carrots,
  rabbitAffection,
 exploration: YuzuExploration.normalize(saved.exploration),

dungeon2Exploration:
  YuzuExploration.normalize(saved.dungeon2Exploration, 2),

dungeon3Exploration:
  YuzuExploration.normalize(saved.dungeon3Exploration, 3),
  dungeon4Exploration:
  YuzuExploration.normalize(saved.dungeon4Exploration, 4),
  dungeon5Exploration: YuzuExploration.normalize(saved.dungeon5Exploration, 5),
dungeon5GateUnlocked: saved.dungeon5GateUnlocked === true,
evilYuzuyuIntroSeen: saved.evilYuzuyuIntroSeen === true,
  evilYuzuyuHP: Number.isSafeInteger(saved.evilYuzuyuHP) && saved.evilYuzuyuHP >= 0
  ? Math.min(5000, saved.evilYuzuyuHP)
  : null,

evilYuzuyuVictorySeen: saved.evilYuzuyuVictorySeen === true,
  dungeon6Exploration: YuzuExploration.normalize(saved.dungeon6Exploration, 6),
  dungeon7Exploration: YuzuExploration.normalize(saved.dungeon7Exploration, 7),
dungeon8Exploration: YuzuExploration.normalize(saved.dungeon8Exploration, 8),
dungeon9Exploration: YuzuExploration.normalize(saved.dungeon9Exploration, 9),
dungeon6GateUnlocked: saved.dungeon6GateUnlocked === true,
finaleBosses: YuzuFinale.normalize(saved.finaleBosses),
  wolfDenIntroSeen: saved.wolfDenIntroSeen === true,
  wolfDen: YuzuWolfCombat.normalize(saved.wolfDen),

evilYuzuyuTurns: Number.isSafeInteger(saved.evilYuzuyuTurns) && saved.evilYuzuyuTurns >= 0
  ? saved.evilYuzuyuTurns
  : 0,

evilYuzuyuBattleEffect: saved.evilYuzuyuHP === 0 || saved.playerHP === 0
  ? null
  : YuzuEnchantments.normalizeActive(saved.evilYuzuyuBattleEffect),

evilYuzuyuHoneyBattleEffect: saved.evilYuzuyuHP === 0 || saved.playerHP === 0
  ? null
  : YuzuItems.normalizeHoneyEffect(saved.evilYuzuyuHoneyBattleEffect),

dungeon4GateUnlocked: saved.dungeon4GateUnlocked === true,

rottenOneIntroSeen: saved.rottenOneIntroSeen === true,

fishKingQuestUnlocked: saved.fishKingQuestUnlocked === true,

sacredBubble: saved.sacredBubble === true,
  rottenOneHP: Number.isSafeInteger(saved.rottenOneHP) && saved.rottenOneHP >= 0
    ? Math.min(4000, saved.rottenOneHP)
    : null,

  rottenOneVictorySeen: saved.rottenOneVictorySeen === true,

  rottenOneTurns: Number.isSafeInteger(saved.rottenOneTurns) && saved.rottenOneTurns >= 0
    ? saved.rottenOneTurns
    : 0,

  rottenOneBattleEffect: saved.rottenOneHP === 0 || saved.playerHP === 0
    ? null
    : YuzuEnchantments.normalizeActive(saved.rottenOneBattleEffect),

  rottenOneHoneyBattleEffect: saved.rottenOneHP === 0 || saved.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(saved.rottenOneHoneyBattleEffect),
  fishKingOffered: Number.isSafeInteger(saved.fishKingOffered)
  ? Math.max(0, Math.min(30, saved.fishKingOffered))
  : 0,
  fishKingTributeDate: typeof saved.fishKingTributeDate === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(saved.fishKingTributeDate)
    ? saved.fishKingTributeDate : '',

fishKingTributeRewards: Array.isArray(saved.fishKingTributeRewards)
  ? saved.fishKingTributeRewards
      .filter(item => typeof item === 'string')
      .slice(0, 3)
      .map(item => item.slice(0, 100))
  : [],
  rabbitName: typeof saved.rabbitName === 'string'
    ? saved.rabbitName.trim().slice(0, 20)
    : '',

  rabbitRescued: saved.rabbitRescued === true
};
}
  function normalizeYuzuyuBlade(saved = {}) {

  if (
    saved.shigureHP !== 0 &&
    saved.shigureReward?.claimed !== true
  ) {
    return null;
  }

  return {
    obtained: true,
    awakened: saved.yuzuyuBlade?.awakened === true,
    level: Number.isSafeInteger(saved.yuzuyuBlade?.level)
      ? Math.max(0, saved.yuzuyuBlade.level)
      : 0
  };
}

function loadJournal() {
const empty = {
  weapons: [],
  dojoTraining: YuzuDojo.normalize(),
  honeyBattleEffect: null,
shigureHoneyBattleEffect: null,
  forestExpedition: YuzuForest.normalize(),
  battleEffect: null,
fruits: {},
  lights: {},
  puzzles: 0,
  hp: 0,
  sacredKeys: 0,
  sacredCrystals: 0,
  fortune: YuzuFortune.normalize(),
  devilShop: null,
barrierRestored: false,
  sacredMirrorFragment: false,
  mushrooms: YuzuItems.normalizeMushrooms(),
  cookedMushrooms: YuzuItems.normalizeMushrooms(),
  honey: YuzuItems.normalizeHoney(),
harutoMushroomsFed: 0,
  dungeonGateUnlocked: false,
  dungeon2GateUnlocked: false,
  shrineIntroSeen: false,
    illustrations: [],
chapters: [],
duckStorySeen: [],
pondFishing: YuzuPondFishing.normalize(),
pondEvent: YuzuPondEvent.normalize(),
pondInvestigation: YuzuPondInvestigation.normalize(),
carrots: 0,
  rabbitAffection: 0,
  rabbitName: '',
rabbitRescued: false,
  exploration: YuzuExploration.normalize(),
  dungeon2Exploration: YuzuExploration.normalize({}, 2),
  dungeon3Exploration: YuzuExploration.normalize({}, 3),
  playerHP: 100,
bossHP: 1000,
  shigureHP: 2000,
  kagariHP: 3000,
rebirthTalisman: false,
kagariReward: null,
kagariIntroSeen: false,
kagariVictorySeen: false,
kagariBattleEffect: null,
kagariHoneyBattleEffect: null,
dungeon3GateUnlocked: false,
bloomTalisman: false,
shigureReward: null,
  yuzuyuBlade: null,
shigureIntroSeen: false,
shigureVictorySeen: false,
shigureBattleEffect: null,
awakeningTalisman: false,
  bossIntroSeen: false,
  bossVictorySeen: false,
gakuroReward: null,
    milestones: {},
  ...loadItemInventory()
};
  try {
    const saved = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

   return {
  sacredCrystals:
    Number.isSafeInteger(saved.sacredCrystals) &&
    saved.sacredCrystals >= 0
      ? saved.sacredCrystals
      : 0,

  barrierRestored: saved.barrierRestored === true,
       fortune: YuzuFortune.normalize(saved.fortune),
     devilShop: saved.devilShop ?? null,
     sacredMirrorFragment: saved.sacredMirrorFragment === true,
     mushrooms: YuzuItems.normalizeMushrooms(saved.mushrooms),
     honey: YuzuItems.normalizeHoney(saved.honey),
     cookedMushrooms:
  YuzuItems.normalizeMushrooms(saved.cookedMushrooms),

harutoMushroomsFed:
  Number.isSafeInteger(saved.harutoMushroomsFed)
    ? Math.max(0, Math.min(365, saved.harutoMushroomsFed))
    : 0,
playerHP: Number.isSafeInteger(saved.playerHP)
    ? Math.max(0, Math.min(100, saved.playerHP))
    : 100,
  bossHP: Number.isSafeInteger(saved.bossHP)
    ? Math.max(0, Math.min(1000, saved.bossHP))
    : 1000,
     awakeningTalisman:
  saved.awakeningTalisman === true ||
  saved.bossHP === 0,
shigureHP: Number.isSafeInteger(saved.shigureHP)
  ? Math.max(0, Math.min(2000, saved.shigureHP))
  : 2000,

bloomTalisman: saved.bloomTalisman === true,

shigureReward: saved.shigureReward || null,
     yuzuyuBlade: normalizeYuzuyuBlade(saved),

shigureIntroSeen: saved.shigureIntroSeen === true,

shigureVictorySeen: saved.shigureVictorySeen === true,
     kagariHP: Number.isSafeInteger(saved.kagariHP)
  ? Math.max(0, Math.min(3000, saved.kagariHP))
  : 3000,

rebirthTalisman: saved.rebirthTalisman === true,

kagariReward: saved.kagariReward || null,

kagariIntroSeen: saved.kagariIntroSeen === true,

kagariVictorySeen: saved.kagariVictorySeen === true,

dungeon3GateUnlocked: saved.dungeon3GateUnlocked === true,

kagariBattleEffect:
  saved.kagariHP === 0 || saved.playerHP === 0
    ? null
    : YuzuEnchantments.normalizeActive(saved.kagariBattleEffect),

kagariHoneyBattleEffect:
  saved.kagariHP === 0 || saved.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(saved.kagariHoneyBattleEffect),

shigureBattleEffect:
  saved.shigureHP === 0 || saved.playerHP === 0
    ? null
    : YuzuEnchantments.normalizeActive(saved.shigureBattleEffect),
  puzzles: Number(saved.puzzles) || 0,
  hp: Number(saved.hp) || 0,
  dungeonGateUnlocked: saved.dungeonGateUnlocked === true,
     dungeon2GateUnlocked: saved.dungeon2GateUnlocked === true,
     shrineIntroSeen: saved.shrineIntroSeen === true,
     bossIntroSeen: saved.bossIntroSeen === true,
     bossVictorySeen: saved.bossVictorySeen === true,
gakuroReward: saved.gakuroReward || null,
      sacredKeys: Number.isSafeInteger(saved.sacredKeys)
  && saved.sacredKeys >= 0
    ? Math.min(1, saved.sacredKeys)
    : 0,
      illustrations: Array.isArray(saved.illustrations)
        ? saved.illustrations : [],
            chapters: Array.isArray(saved.chapters)
        ? saved.chapters : [],

      duckStorySeen: Array.isArray(saved.duckStorySeen)
        ? [...new Set(
            saved.duckStorySeen.filter(
            chapter => [1, 2, 3, 4, 5].includes(chapter)
            )
          )]
        : [],

     pondFishing: YuzuPondFishing.normalize(saved.pondFishing),
pondEvent:
  YuzuPondEvent.normalize(saved.pondEvent),
           pondInvestigation:
        YuzuPondInvestigation.normalize(
          saved.pondInvestigation
        ),
      milestones: saved.milestones || {},
      ...loadItemInventory(saved)
    };
  } catch (error) {
    return empty;
  }
}
let journalData = loadJournal();
window.addEventListener('storage', event => {
  if (
    event.storageArea === localStorage &&
    event.key === JOURNAL_KEY
  ) {
    journalData = loadJournal();
    if ($('gardenJournal').open) {
      updateJournal();
    }
  }
});

function saveJournal() {
  try {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journalData)
    );
  } catch (error) {
    console.error('Could not save journal:', error);
  }
}

// Record completed puzzles
function recordJournalCompletion(restoredHP) {
  journalData.puzzles++;
  if (Number.isFinite(restoredHP)) {
    journalData.hp += restoredHP;
  }
  const picture = pictures[current]?.name;
  if (picture && !journalData.illustrations.includes(picture)) {
    journalData.illustrations.push(picture);
  }
  const caps = YuzuItems.inventoryCaps;
  const keyDropChance = {
    3: 0.10,
    4: 0.20,
    5: 0.30
  };
  const keyDropped =
    journalData.sacredKeys < caps.sacredKeys &&
    Math.random() < (keyDropChance[size] || 0);
  if (keyDropped) {
    journalData.sacredKeys++;
  }  
  const rolled = YuzuItems.rollRewards(size, journalData.fortune);
  const rewards = {
    keyDropped,
    artFragment: YuzuArtMaster.collect(journalData),
    weapon: null,
    fruit: null,
    carrot: false,
    light: null,
    inventoryFull: [],
    ranged: []
  };
  for (const [type, chances] of [["arrows", [0.20,0.35,0.50]], ["shurikens", [0.10,0.20,0.30]]]) {
    const drop = YuzuRanged.roll(journalData,type,chances[size-3] || 0,size);
    if (drop?.count) rewards.ranged.push(drop);
    else if (drop) rewards.inventoryFull.push(YuzuRanged.ammo(type,drop.grade).name);
  }
  // Weapons

  if (rolled.weapon) {
    if (journalData.weapons.length < caps.weapons) {

      journalData.weapons.push(rolled.weapon);
      rewards.weapon = rolled.weapon;

    } else {
      rewards.inventoryFull.push('Weapons');
    }
  }

  // Yuzu Fruits

  if (rolled.fruit) {

    const grade = rolled.fruit;
    const count = journalData.fruits[grade] || 0;

    if (count < caps.fruits) {

      journalData.fruits[grade] = count + 1;
      rewards.fruit = grade;

    } else {
      rewards.inventoryFull.push(
        YuzuItems.grades[grade].fruit
      );
    }
  }

   // Carrots

  if (rolled.carrot) {
    if (journalData.carrots < caps.carrots) {

      journalData.carrots++;
      rewards.carrot = true;

    } else {
      rewards.inventoryFull.push('Carrots');
    }
  }

  // Light sources

  if (rolled.light) {

    const type = rolled.light;
    const count = journalData.lights[type] || 0;

    if (count < caps.lights) {

      journalData.lights[type] = count + 1;
      rewards.light = type;

    } else {
      rewards.inventoryFull.push(
        YuzuItems.lightSources[type].name
      );
    }
  }

  saveJournal();

  return rewards;
}

  // Record discovered story chapters

function recordJournalChapter(chapter) {
  if (!journalData.chapters.includes(chapter)) {
    journalData.chapters.push(chapter);
    saveJournal();
  }
}

// Include previously completed illustrations

function getJournalIllustrations() {
  const previousProgress = Math.max(
    0,
    levelProgress[3] || 0,
    levelProgress[4] || 0,
    levelProgress[5] || 0
  );

  const previousPictures = pictures
    .slice(0, previousProgress)
    .map(picture => picture.name);

  return new Set([
    ...previousPictures,
    ...journalData.illustrations
  ]);
}
  // =============================================
// HAUNTED DUCK STORY CONNECTIONS
// =============================================

function getDuckPuzzleCount() {

  const unlocked = getJournalIllustrations();

  return pictures.filter(
    picture => unlocked.has(picture.name)
  ).length;

}

// Save completed story chapters.

function finishDuckChapter(chapterNumber) {
  if (
  chapterNumber === 5 &&
  !journalData.duckStorySeen.includes(5)
) {
  const blade = journalData.yuzuyuBlade;

  if (!blade?.obtained) return;

  blade.awakened = true;
  blade.level = Math.max(1, blade.level || 0);
}

  if (!journalData.duckStorySeen.includes(chapterNumber)) {

    journalData.duckStorySeen.push(chapterNumber);

  }

  if (chapterNumber === 2) {

    YuzuPondEvent.unlock(journalData);

  }

  saveJournal();

}

// Open an unlocked story chapter.
 function canUnlockDuckChapter(chapterNumber) {

  const chapter =
    YuzuDuckStory.getChapter(chapterNumber);

  if (!chapter) return false;
   if (chapterNumber === 5) {
  return journalData.duckStorySeen.includes(5) || (
    journalData.duckStorySeen.includes(4) &&
    journalData.harutoMushroomsFed >= 365 &&
    journalData.yuzuyuBlade?.obtained === true
  );
}

  if (getDuckPuzzleCount() < chapter.requiredPuzzles) {
    return false;
  }

  if (chapterNumber === 3) {

    const investigation =
      YuzuPondInvestigation.getStatus(journalData);

    return (
      journalData.duckStorySeen.includes(2) &&
      investigation.completed &&
      investigation.completionSeen
    );
  }

  if (chapterNumber === 4) {
    return (
      journalData.duckStorySeen.includes(3) &&
      journalData.sacredMirrorFragment === true
    );
  }

  return true;
}

function openDuckChapter(chapterNumber) {

  if (!canUnlockDuckChapter(chapterNumber)) {
    return false;
  }

  const alreadySeen =
    journalData.duckStorySeen.includes(chapterNumber);

  return YuzuDuckStoryUI.open(
    chapterNumber,
    () => {

      finishDuckChapter(chapterNumber);

      if (chapterNumber === 2 && !alreadySeen) {

        openPondEvent();

      } else if ($('gardenJournal').open) {

        updateJournal();

      } else {

        checkDuckStoryUnlocks();

      }

    }
  );

}

// =============================================
// POND RESTORATION CONNECTIONS
// =============================================

function getPondEventStatus() {

  if (YuzuPondEvent.settle(journalData)) {

    saveJournal();

  }

  return YuzuPondEvent.getStatus(journalData);

}

function startPondCleaning(method) {

  // Prepare a separate journal object so that
  // a failed save does not consume any fruit.

  const updatedJournal = {

    ...journalData,

    fruits: {
      ...journalData.fruits
    },

    pondEvent:
      YuzuPondEvent.normalize(journalData.pondEvent)

  };

  const result = YuzuPondEvent.start(
    updatedJournal,
    method
  );

  if (!result.success) return result;

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(updatedJournal)
    );

    journalData = updatedJournal;

    if ($('gardenJournal').open) {

      updateJournal();

    }

    return result;

  } catch (error) {

    console.error('Pond event save failed:', error);

    return {

      success: false,

      message: 'Could not save cleaning progress. No fruit was consumed.'

    };

  }

}
function openPondCompletionStory() {

  const status = getPondEventStatus();

  if (!status.completed) return false;

  const alreadySeen = status.completionSeen;

  return YuzuDuckStoryUI.open(
    'pondComplete',
    () => {

      YuzuPondEvent.finishCompletion(journalData);

      YuzuPondInvestigation.unlock(journalData);

      saveJournal();

      $('pondCompletionNotice')?.remove();

      if ($('gardenJournal').open) {
        updateJournal();
      }

      if (!alreadySeen) {
        openPondInvestigation();
      }
    }
  );
}
function openPondEvent() {

  return YuzuPondEventUI.open({

    getStatus: getPondEventStatus,

    start: startPondCleaning,

    continueStory: openPondCompletionStory

  });

}

// =============================================
// AUTOMATIC STORY MILESTONES
// =============================================
function checkDuckStoryUnlocks() {

  if (!pictures.length) return;

  if (document.querySelector('dialog[open]')) return;

  if ($('completionBackdrop').classList.contains('show')) {
    return;
  }

for (const chapterNumber of [1, 2, 3, 4, 5]) {

    if (
      canUnlockDuckChapter(chapterNumber) &&
      !journalData.duckStorySeen.includes(chapterNumber)
    ) {
      openDuckChapter(chapterNumber);
      return;
    }
  }
}
  // =============================================
// HAUNTED DUCK — GARDEN JOURNAL
// =============================================

// Haruto — Feeding System
  // Feed Haruto — Quantity selection

$('harutoMushroomGrade').addEventListener('change', () => {

  const grade = $('harutoMushroomGrade').value;
  const quantity = $('harutoQuantity');

  const available = journalData.mushrooms[grade] || 0;
  const remaining = 365 -
    (journalData.harutoMushroomsFed || 0);

  quantity.max = Math.min(available, remaining);
  quantity.value = '1';

  $('harutoFeedStatus').textContent = '';

});

// Feed Haruto — Consume mushrooms

$('feedHaruto').addEventListener('click', () => {

  const grade = $('harutoMushroomGrade').value;
  const quantity = $('harutoQuantity');
  const amount = Number(quantity.value);
  const status = $('harutoFeedStatus');

  if (
    !Number.isSafeInteger(amount) ||
    amount < 1 ||
    amount > Number(quantity.max)
  ) {
    status.textContent =
      'Please select a valid quantity.';
    return;
  }

  const result = YuzuCrafting.feed(
    journalData,
    grade,
    amount
  );

  if (!result.success) {
    status.textContent = result.message;
    return;
  }

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(result.journal)
    );

  } catch (error) {

    console.error('Haruto feeding error:', error);

    status.textContent =
      'Could not save feeding progress.';

    return;
  }

  journalData = result.journal;

  updateJournal();

  status.textContent = result.message;

});

function renderHarutoFeeding() {

  const section = $('journalHarutoSection');
  const panel = $('harutoFeedingPanel');
  const title = $('harutoTitle');
  const dialogue = $('harutoDialogue');
  const select = $('harutoMushroomGrade');
  const quantity = $('harutoQuantity');
  const button = $('feedHaruto');

  if (!section) return;

  const seen = journalData.duckStorySeen;
  const fed = journalData.harutoMushroomsFed || 0;

  section.hidden = !seen.includes(4);

  if (section.hidden) return;

  // Chapter V completed

  if (seen.includes(5)) {

    title.textContent = '🌊 The Restored Lake';

    dialogue.textContent =
      'The sacred waters flow once more. ' +
      'Haruto’s curse has finally been broken.';

    panel.hidden = true;
    return;
  }

  // Haruto has departed

  if (fed >= 365) {

    title.textContent = '🦆 Haruto’s Journey';

    dialogue.textContent =
      'Haruto has disappeared into the mountains. ' +
      'Who knows what he will bring back?';

    panel.hidden = true;
    return;
  }

  panel.hidden = false;

  title.textContent = '🦆 Haruto — The Hungry Duck';

  dialogue.textContent =
    fed >= 300
      ? 'Haruto looks toward the distant mountains...'
      : fed >= 200
      ? 'Haruto happily flaps his wings.'
      : fed >= 100
      ? 'Quack! Quack!'
      : 'Haruto looks at you expectantly.';

  $('harutoProgressText').textContent =
    `Mushrooms eaten: ${fed} / 365`;

  $('harutoProgressFill').style.width =
    `${fed / 365 * 100}%`;

  const previousGrade = select.value;

  select.replaceChildren();

  for (const [grade, mushroom] of
    Object.entries(YuzuItems.mushrooms)) {

    const count = journalData.mushrooms[grade] || 0;

    if (count < 1) continue;

    const option = document.createElement('option');

    option.value = grade;
    option.textContent =
      `${mushroom.name} ×${count}`;

    select.appendChild(option);
  }

  if (journalData.mushrooms[previousGrade] > 0) {
    select.value = previousGrade;
  }

  const available = select.options.length > 0;

  select.disabled = !available;
  quantity.disabled = !available;
  button.disabled = !available;

  if (!available) {

    const option = document.createElement('option');
    option.textContent = 'No mushrooms available';
    select.appendChild(option);
  }

  quantity.value = '1';
  quantity.max = Math.min(
    365 - fed,
    journalData.mushrooms[select.value] || 0
  );
}
  
function renderDuckJournal() {

  renderHarutoFeeding();

  const container = $('journalDuckChapters');

  if (!container) return;

  container.replaceChildren();

  const completed = getDuckPuzzleCount();

  const roman = ['I', 'II', 'III', 'IV', 'V'];

  for (let number = 1; number <= 5; number++) {

    const chapter = YuzuDuckStory.getChapter(number);
    const required = number * 9;
    const unlocked = canUnlockDuckChapter(number);

    const seen =
      journalData.duckStorySeen.includes(number);

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'duck-journal-chapter';
    button.disabled = !unlocked;

    const title = document.createElement('strong');

    title.textContent =
      `${unlocked ? '✓' : '🔒'} Chapter ${roman[number - 1]} — ${
        unlocked ? chapter.title : 'Undiscovered'
      }`;

   const description = document.createElement('small');

if (unlocked) {

  description.textContent = seen
    ? 'Replay chapter'
    : 'New story available!';

} else if (!chapter) {

  description.textContent = 'Coming in a future update';
  } else if (number === 5) {

  const count = journalData.harutoMushroomsFed || 0;

  description.textContent = [
    journalData.duckStorySeen.includes(4)
      ? '' : 'Complete Chapter IV',

    count >= 365
      ? '' : `Feed Haruto mushrooms (${count}/365)`,

    journalData.yuzuyuBlade?.obtained
      ? '' : 'Obtain the Sacred Blade of Yuzuyu'

  ].filter(Boolean).join(' · ');

} else if (number === 3) {

  description.textContent =
    `Requires 27 unique puzzles (${completed}/27) ` +
    'and completion of the pond investigation story.';

} else if (number === 4) {

  description.textContent =
    `Requires 36 unique puzzles (${completed}/36), ` +
    'Chapter III and the Fragment of the Sacred Mirror.';

} else {

  description.textContent =
    `Requires ${required} unique puzzles (${completed}/${required})`;

}

    button.append(title, description);

    button.addEventListener('click', () => {
      openDuckChapter(number);
    });

    container.appendChild(button);
  }

  updatePondJournal();
}
// =============================================
// POND JOURNAL STATUS
// =============================================

function updatePondJournal() {

  const section = $('journalPondSection');

  if (!section) return;

  const status = getPondEventStatus();

  section.hidden = !status.unlocked;

  if (!status.unlocked) return;

  $('journalPondProgress').hidden =
    !status.active;

  if (status.active) {

    $('journalPondStatus').textContent =
      'Koharu is restoring the pond.';

    $('journalPondFill').style.width =
      `${status.percentage}%`;

    $('journalPondCountdown').textContent =
      YuzuPondEvent.formatTime(
        status.remainingMs
      );

    $('journalPondOpen').textContent =
      'View Restoration Progress';

  } else if (status.completed) {

    $('journalPondStatus').textContent =
      '✓ Restoration complete!';

    $('journalPondOpen').textContent =
      status.completionSeen
        ? 'Replay the Restored Pond'
        : 'Continue the Story';

  } else {

    $('journalPondStatus').textContent =
      'The pond is waiting to be restored.';

    $('journalPondOpen').textContent =
      'Visit the Forgotten Pond';

  }

}

// =============================================
// POND JOURNAL BUTTON
// =============================================

$('journalPondOpen')?.addEventListener(
  'click',
  () => {

    const status = getPondEventStatus();

    if (status.completed) {

      openPondCompletionStory();

    } else {

      openPondEvent();

    }

  }
);

// =============================================
// LIVE JOURNAL COUNTDOWN
// =============================================

setInterval(() => {

  const status = getPondEventStatus();

  const investigationStatus =
    getPondInvestigationStatus();

  if ($('gardenJournal')?.open) {

    updatePondJournal();
    updateInvestigationJournal();

  }

  if (status.completionPending) {
    showPondCompletionNotice();
  }

  if (investigationStatus.completionPending) {
    showInvestigationCompletionNotice();
  }

}, 1000);
  // =============================================
// POND COMPLETION NOTIFICATION
// =============================================

function showPondCompletionNotice() {

  const status = getPondEventStatus();

  if (!status.completionPending) return;

  if ($('pondCompletionNotice')) return;

  const notice = document.createElement('button');

  notice.id = 'pondCompletionNotice';

  notice.type = 'button';

  notice.innerHTML = `
    <span class="pond-notice-icon">🌿</span>

    <span class="pond-notice-content">

      <strong>Restoration Complete!</strong>

      <small>
        Koharu has finished cleaning the pond.
      </small>

      <small>
        Continue the story ▸
      </small>

    </span>
  `;

  notice.addEventListener('click', () => {

    if (document.querySelector('dialog[open]')) {

      return;

    }

    if (
      $('completionBackdrop').classList.contains('show')
    ) {

      return;

    }

    if (openPondCompletionStory()) {

      notice.remove();

    }

  });

  document.body.appendChild(notice);

}
  function getPondInvestigationStatus() {

  const cleaning = getPondEventStatus();

  let changed = false;

  if (
    cleaning.completed &&
    cleaning.completionSeen &&
    !journalData.pondInvestigation.unlocked
  ) {
    YuzuPondInvestigation.unlock(journalData);
    changed = true;
  }

  if (YuzuPondInvestigation.settle(journalData)) {
    changed = true;
  }

  if (changed) saveJournal();

  return YuzuPondInvestigation.getStatus(journalData);
}


function startPondInvestigation(method) {

  const updatedJournal = {
    ...journalData,

    fruits: {
      ...journalData.fruits
    },

    pondInvestigation:
      YuzuPondInvestigation.normalize(
        journalData.pondInvestigation
      )
  };

  const result = YuzuPondInvestigation.start(
    updatedJournal,
    method
  );

  if (!result.success) return result;

  try {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(updatedJournal)
    );
  } catch (error) {
    console.error('Investigation save failed:', error);

    return {
      success: false,
      message: 'Could not save investigation progress. No fruit was consumed.'
    };
  }

  journalData = updatedJournal;

  if ($('gardenJournal').open) {
    updateJournal();
  }

  return result;
}


function openInvestigationCompletionStory() {

  const status = getPondInvestigationStatus();

  if (!status.completed) return false;

  return YuzuDuckStoryUI.open(
    'investigationComplete',
    () => {

      YuzuPondInvestigation.finishCompletion(
        journalData
      );

      saveJournal();

      $('investigationCompletionNotice')?.remove();

      if ($('gardenJournal').open) {
        updateJournal();
      } else {
        checkDuckStoryUnlocks();
      }
    }
  );
}

function openPondInvestigation() {

  const status = getPondInvestigationStatus();

  if (!status.unlocked) return false;

  if (!status.introSeen) {

    return YuzuDuckStoryUI.open(
      'pondInvestigation',
      () => {

        YuzuPondInvestigation.finishIntro(
          journalData
        );

        saveJournal();

        openPondInvestigation();
      }
    );
  }

  return YuzuPondInvestigationUI.open({
    getStatus: getPondInvestigationStatus,
    start: startPondInvestigation,
    continueStory: openInvestigationCompletionStory
  });
}
function updateInvestigationJournal() {

  const status = getPondInvestigationStatus();

  $('journalInvestigationSection').hidden =
    !status.unlocked;

  if (!status.unlocked) return;

  $('journalInvestigationProgress').hidden =
    !status.active;

  const description = $('journalInvestigationStatus');
  const button = $('journalInvestigationOpen');

  if (status.completed) {

    description.textContent = status.completionSeen
      ? '✓ The forgotten waterway has been discovered.'
      : 'Investigation complete! Koharu has discovered something mysterious.';

    button.textContent = status.completionSeen
      ? 'Replay Story ▸'
      : 'Continue Story ▸';

  } else if (status.active) {

    description.textContent =
      'Koharu is investigating the missing water...';

    $('journalInvestigationFill').style.width =
      `${status.percentage}%`;

    $('journalInvestigationCountdown').textContent =
      YuzuPondInvestigation.formatTime(status.remainingMs);

    button.textContent = 'View Investigation ▸';

  } else {

    description.textContent =
      'Discover why the water is disappearing from the pond.';

    button.textContent = 'Investigate the Pond ▸';

  }
}


$('journalInvestigationOpen')?.addEventListener(
  'click',
  () => {

    const status = getPondInvestigationStatus();

    if (status.completed) {
      openInvestigationCompletionStory();
    } else {
      openPondInvestigation();
    }

  }
);
  function showInvestigationCompletionNotice() {

  if ($('investigationCompletionNotice')) return;

  if (document.querySelector('dialog[open]')) return;

  if (!$('storyIntro').hidden) return;

  if ($('completionBackdrop').classList.contains('show')) {
    return;
  }

  const notice = document.createElement('button');

  notice.id = 'investigationCompletionNotice';
  notice.type = 'button';

  notice.innerHTML = `
    <strong>🔍 Investigation Complete!</strong>
    <span>Koharu has discovered something mysterious.</span>
    <small>Continue Story ▸</small>
  `;

  notice.addEventListener('click', () => {

    if (document.querySelector('dialog[open]')) return;

    if (!$('storyIntro').hidden) return;

    if ($('completionBackdrop').classList.contains('show')) {
      return;
    }

    if (openInvestigationCompletionStory()) {
      notice.remove();
    }

  });

  document.body.appendChild(notice);
}
// Display tree milestones

function renderJournalMilestones() {
  const container = $('journalMilestones');
  container.replaceChildren();

  let progress;

  try {
    const totalHP = Number(
      localStorage.getItem('yuzuyuTreeHP')
    ) || 0;

    progress = YuzuTree.getProgress(totalHP);
  } catch (error) {
    container.textContent = 'Tree progress unavailable.';
    return;
  }

 const milestoneNames = {
  1: 'Silent Remnant',
  2: 'First Awakening',
  3: 'Sacred Bloom',
  4: 'Guardian Reborn'
};

let milestonesChanged = false;

for (let level = 1; level <= progress.level; level++) {

  if (journalData.milestones[level] !== milestoneNames[level]) {

    journalData.milestones[level] = milestoneNames[level];
    milestonesChanged = true;

  }
}

if (milestonesChanged) {
  saveJournal();
}

  const names = {
    1: 'Silent Remnant',
    2: 'First Awakening',
    ...journalData.milestones
  };

  for (let level = 1;
       level <= Math.max(4, progress.level);
       level++) {

    const unlocked = progress.level >= level;
    const item = document.createElement('div');

    item.className = 'journal-milestone ' +
      (unlocked ? 'unlocked' : 'locked');

    const name = unlocked
      ? names[level] || 'Milestone reached'
      : 'Undiscovered';

    item.textContent =
      `${unlocked ? '✓' : '🔒'} Lv.${level} — ${name}`;

    container.appendChild(item);
  }
}

// Display unlocked illustrations and songs
let journalResumeBgm = false;
let journalSongActive = false;
let journalCollectionPage = 0;
const JOURNAL_PAGE_SIZE = 9;// Display the fish encyclopedia below the collection gallery.
let fishEncyclopediaPage = 0;

function renderFishEncyclopedia(focusArrow = null) {
  const page = $('journal-collection');
  if (!page) return;

  let section = $('journalFishEncyclopedia');
  if (!section) {
    section = document.createElement('section');
    section.id = 'journalFishEncyclopedia';
    page.appendChild(section);
  }
  section.replaceChildren();
  section.hidden = !YuzuPondFishing.unlocked(journalData);
  if (section.hidden) return;

  const state = YuzuPondFishing.normalize(journalData.pondFishing);
  const species = Object.entries(YuzuPondFishing.fish);
  const pageSize = 9;
  const pages = Math.max(1, Math.ceil(species.length / pageSize));
  fishEncyclopediaPage = Math.max(0, Math.min(fishEncyclopediaPage, pages - 1));
  const start = fishEncyclopediaPage * pageSize;
  const visible = species.slice(start, start + pageSize);
  const heading = document.createElement('h3');
  heading.textContent = '🐟 Fish Encyclopedia';
  const progress = document.createElement('p');
  progress.textContent = state.discovered.length + ' / ' + species.length + ' species discovered';

  const grid = document.createElement('div');
  grid.className = 'fish-encyclopedia-grid';
  for (const [id, fish] of visible) {
    const found = state.discovered.includes(id);
    const card = document.createElement('div');
    card.className = 'fish-encyclopedia-card';
    if (found) {
      const image = document.createElement('img');
      image.src = fish.image;
      image.alt = fish.name;
      image.loading = 'lazy';
      card.appendChild(image);
    } else {
      const lock = document.createElement('div');
      lock.className = 'fish-encyclopedia-lock';
      lock.textContent = '🔒';
      card.appendChild(lock);
    }
    const title = document.createElement('strong');
    title.textContent = found ? fish.name : 'Undiscovered';
    card.appendChild(title);
    if (found) {
      const details = document.createElement('small');
      details.textContent = fish.chance + '% catch chance · +2 HP';
      const count = document.createElement('small');
      count.textContent = 'Recorded catches: ' + state.caughtTotals[id];
      card.append(details, count);
    }
    grid.appendChild(card);
  }
  const nav = document.createElement('div');
  nav.className = 'fish-encyclopedia-nav';
  nav.hidden = pages < 2;
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.textContent = '◀ Previous';
  previous.setAttribute('aria-label', 'Previous fish encyclopedia page');
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = 'Next ▶';
  next.setAttribute('aria-label', 'Next fish encyclopedia page');
  const indicator = document.createElement('span');
  indicator.textContent = (start + 1) + '–' + Math.min(start + pageSize, species.length) + ' / ' + species.length;
  indicator.setAttribute('aria-live', 'polite');

  function changePage(direction) {
    fishEncyclopediaPage = (fishEncyclopediaPage + direction + pages) % pages;
    renderFishEncyclopedia(direction);
  }
  previous.addEventListener('click', () => changePage(-1));
  next.addEventListener('click', () => changePage(1));
  nav.append(previous, indicator, next);

  section.append(heading, progress, grid, nav);
  if (focusArrow !== null) {
    (focusArrow < 0 ? previous : next).focus({ preventScroll: true });
  }
}



function renderJournalCollection() {
  const unlocked = getJournalIllustrations();
  const container = $('journalCollection');

  container.replaceChildren();

  const collected = pictures.filter(
    picture => unlocked.has(picture.name)
  );

  $('journalImages').textContent =
    `${collected.length} / ${pictures.length}`;

  const totalSongs = pictures.filter(
    picture => puzzleSongs[picture.name]
  ).length;

  const unlockedSongs = collected.filter(
    picture => puzzleSongs[picture.name]
  ).length;

  $('journalSongs').textContent =
    `${unlockedSongs} / ${totalSongs}`;
  const totalItems = pictures.length + totalSongs;
const unlockedItems = collected.length + unlockedSongs;

const collectionPercentage = totalItems > 0
  ? Math.floor(unlockedItems / totalItems * 100)
  : 0;

$('journalProgressFill').style.width =
  `${collectionPercentage}%`;

$('journalProgressText').textContent =
  `${collectionPercentage}% collected`;

  const pages = Math.max(1, Math.ceil(collected.length / JOURNAL_PAGE_SIZE));
  journalCollectionPage = Math.min(journalCollectionPage, pages - 1);
  const start = journalCollectionPage * JOURNAL_PAGE_SIZE;
  const visible = collected.slice(start, start + JOURNAL_PAGE_SIZE);
  for (const picture of visible) {
    const item = document.createElement('div');
    item.className = 'journal-item';

    const image = document.createElement('img');
    image.src = picture.url;
    image.alt = labels[picture.name] || picture.name;
    image.loading = 'lazy';

    const title = document.createElement('p');
    title.textContent = image.alt;

    const imageButton = document.createElement('button');

imageButton.type = 'button';
imageButton.className = 'journal-image-button';

imageButton.setAttribute(
  'aria-label',
  `Enlarge ${image.alt}`
);

imageButton.appendChild(image);

imageButton.addEventListener('click', () => {

  if (soundEffectsEnabled) {
    playGallerySelectSound();
  }

  $('journalImageTitle').textContent =
    labels[picture.name] || picture.name;

  $('journalFullImage').src = picture.url;
  $('journalFullImage').alt = image.alt;

  $('journalImagePreview').showModal();

});

item.append(imageButton, title);

    const song = puzzleSongs[picture.name];

    if (song) {
      const button = document.createElement('button');
      button.textContent = '♫ Play';

      button.addEventListener('click', () => {

        if (!journalSongActive) {
          journalResumeBgm = !$('bgm').paused;
        }

        journalSongActive = true;
        $('bgm').pause();

        $('journalPlayer').src = song;
        $('journalPlayer').hidden = false;
      });

      item.appendChild(button);
    }
    container.appendChild(item);
  }
  let nav = $('journalCollectionNav');
  if (!nav) {
    nav = document.createElement('div');
    nav.id = 'journalCollectionNav';
    container.after(nav);
  }
  nav.replaceChildren();
  nav.hidden = pages < 2;
  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = '◀';
  back.setAttribute('aria-label', 'Previous collection page');
  const forward = document.createElement('button');
  forward.type = 'button';
  forward.textContent = '▶';
  forward.setAttribute('aria-label', 'Next collection page');
  const indicator = document.createElement('span');
  indicator.textContent = `${start + 1}–${Math.min(start + JOURNAL_PAGE_SIZE, collected.length)} / ${collected.length}`;
  function changePage(direction) {
    if (soundEffectsEnabled) playGallerySelectSound();
    journalCollectionPage = (journalCollectionPage + direction + pages) % pages;
    renderJournalCollection();
  }
  back.onclick = () => changePage(-1);
  forward.onclick = () => changePage(1);
  nav.append(back, indicator, forward);
  renderFishEncyclopedia();
}

// =========================================
// CHRONICLES OF THE SHINING KNIGHT
// =========================================
  // Open Shining Knight visual novel

function openKnightChapter(number) {

  if (number !== 1) return false;

  if (!journalData.dojoTraining?.knightUnlocked) {
    return false;
  }

  const pages = YuzuDojo.knightStoryPages();
  const scenes = [];

  for (const page of pages) {

    let scene = scenes[scenes.length - 1];

    if (!scene || scene.image !== page.image) {

      scene = {
        image: page.image,
        dialogue: []
      };

      scenes.push(scene);
    }

    scene.dialogue.push([
      page.speaker || 'Narrator',

      page.text.replaceAll(
        '{playerName}',
        () => playerName || 'Traveler'
      )
    ]);
  }

  const chapter = {
    title: 'The Shining Knight — An Unexpected Guest',
    assetPath: '',
    scenes: scenes
  };

  return YuzuDuckStoryUI.open(chapter, () => {

    if (!journalData.dojoTraining.knightSeen) {

      if (YuzuDojo.finishKnightStory()) {
        journalData.dojoTraining.knightSeen = true;
      }
    }

    renderKnightJournal();

  });
}
  function borrowedBladeStory(name) {
  const who = name || 'Traveler';
  return {
    title: 'The Shining Knight — The Borrowed Blade',
    assetPath: 'assets/story/shining-knight/chapter-2/',
    scenes: [
      { image: '1.webp', title: 'A Most Curious Discovery', dialogue: [
        ['Narrator', 'Several days had passed since Sir Alaric settled into his temporary accommodation.'],
        ['Narrator', 'Despite his promise to complete his sacred mission within a few days, his most impressive achievement so far had been consuming 650 mushrooms.'],
        ['Alaric', 'Such remarkable ingredients! Truly, this land has been blessed by the Eternal Light!'],
        ['Narrator', 'While wandering through the shrine residence, Alaric noticed an ornamental sword resting upon a wooden stand.'],
        ['Narrator', 'Its golden engravings shimmered faintly in the afternoon sunlight.'],
        ['Alaric', 'What is this? Such exquisite craftsmanship... And this divine presence!'],
        ['Narrator', 'The moment his fingers touched the scabbard, the golden blossoms began to glow.'],
        ['Alaric', 'Magnificent! A weapon worthy of a knight of the Radiant Order!']
      ] },
      { image: '2.webp', title: 'A Necessary Acquisition', dialogue: [
        ['Koharu', "Sir Alaric? What are you doing in " + who + "'s room?"],
        ['Alaric', 'Ah, Lady Koharu! Your timing is impeccable!'],
        ['Alaric', 'I have discovered precisely what I require to complete my sacred mission!'],
        ['Koharu', "Wait... Is that Yuzuyu's sword?! Put it back immediately!"],
        ['Alaric', "I'm afraid I cannot."],
        ['Alaric', 'During my investigation, I discovered traces of an extraordinarily powerful monster lurking within these lands.'],
        ['Alaric', 'My ordinary lance may prove insufficient against such a creature.'],
        ['Alaric', 'However, this blade possesses tremendous divine power!'],
        ['Koharu', 'That sword belongs to ' + who + '!'],
        ['Alaric', 'Fear not! I shall return it once the beast has been slain!'],
        ['Koharu', "YOU HAVEN'T EVEN ASKED FOR PERMISSION!"],
        ['Alaric', 'The salvation of innocent lives cannot wait for administrative formalities!']
      ] },
      { image: '3.webp', title: 'An Uncomfortable Question', dialogue: [
        ['Koharu', 'And what exactly does this terrifying monster look like?'],
        ['Alaric', 'According to my investigation, it possesses long, pale hair, crimson eyes and enormous supernatural power.'],
        ['Alaric', 'It has apparently inhabited these lands for centuries.'],
        ['Koharu', '...'],
        ['Alaric', 'The villagers have even built a shrine in its honour!'],
        ['Koharu', 'Oh no.'],
        ['Alaric', 'Do not worry, Lady Koharu! By sunset, I shall have vanquished the creature known as...'],
        ['Alaric', 'YUZUYU!'],
        ['Narrator', 'Koharu slowly closed her eyes.'],
        ['Koharu', who + '... Get the horse.']
      ] }
    ]
  };
}

function alaricCount(j) {
  return Number.isSafeInteger(j.alaricMushroomsFed)
    ? Math.max(0, Math.min(650, j.alaricMushroomsFed)) : 0;
}

function alaricReady(j) {
  return j.dojoTraining?.knightSeen === true && j.duckStorySeen?.includes(5);
}

function bladeChapterAvailable(j) {
  return j.knightChapter2Seen === true || (alaricReady(j) && alaricCount(j) === 650);
}

function alaricChange(j, grade, amount) {
  if (grade === null) {
    return bladeChapterAvailable(j) ? { knightChapter2Seen: true } : null;
  }
  if (!alaricReady(j) || j.knightChapter2Seen || !Object.hasOwn(YuzuItems.mushrooms, grade)) return null;
  const stock = j.mushrooms?.[grade];
  const total = alaricCount(j) + amount;
  if (!Number.isSafeInteger(stock) || !Number.isSafeInteger(amount) ||
      amount < 1 || amount > stock || total > 650) return null;
  return { mushrooms: { ...j.mushrooms, [grade]: stock - amount }, alaricMushroomsFed: total };
}

function saveAlaric(grade, amount) {
  try {
    const saved = JSON.parse(localStorage.getItem(JOURNAL_KEY));
    if (!saved || alaricCount(saved) !== alaricCount(journalData) ||
        (grade !== null && saved.mushrooms?.[grade] !== journalData.mushrooms?.[grade])) return false;
    const change = alaricChange(saved, grade, amount);
    if (!change) return false;
    localStorage.setItem(JOURNAL_KEY, JSON.stringify({ ...saved, ...change }));
    Object.assign(journalData, change);
    return true;
  } catch (e) {
    console.error('Could not save Alaric progress', e);
    return false;
  }
}

function openBorrowedBlade() {
  if (!bladeChapterAvailable(journalData)) return false;
  return YuzuDuckStoryUI.open(borrowedBladeStory(playerName), () => {
    if (!journalData.knightChapter2Seen && !saveAlaric(null, 0)) {
      alert('Could not record Chapter II. Reload and replay it to try again.');
    }
    renderKnightJournal();
  });
}

function messageInBottleStory(name) {
  const who = name || 'Traveler';
  return {
    title: 'The Shining Knight — A Message from the Radiant Order',
    assetPath: 'assets/story/shining-knight/chapter-3/',
    scenes: [
      { image: '1.webp', title: 'An Unusual Catch', dialogue: [
        ['Narrator', 'It was a peaceful afternoon at the restored lake. Koharu and ' + who + ' had decided to spend some time fishing.'],
        ['Koharu', 'Oh! Something is pulling on the line!'],
        ['Koharu', "Wait... that's not a fish."],
        ['Narrator', 'A small glass bottle emerged from the water. Inside was a carefully sealed letter.'],
        ['Koharu', "Look at this emblem... Isn't that the symbol on Sir Alaric's armour?"],
        ['Koharu', 'We should bring this to him!']
      ] },
      { image: '2.webp', title: 'News from Home', dialogue: [
        ['Koharu', 'Sir Alaric, we found something that might belong to you.'],
        ['Alaric', 'Hmm? A letter?'],
        ['Alaric', 'By the Eternal Light! The seal of the Radiant Order!'],
        ['Narrator', 'Alaric carefully unfolded the letter and began reading it in silence. His expression grew increasingly serious.'],
        ['Alaric', 'FINALLY!'],
        ['Alaric', 'Lady Koharu! ' + who + '! Take a look at this!']
      ] },
      { image: '3.webp', title: 'The Wanted Poster', dialogue: [
        ['Alaric', 'Speaking of the devil! This is the creature I have been searching for!'],
        ['Alaric', 'She was here in this very village!'],
        ['Alaric', 'Our witnesses now report that she has been seen in the mountains.'],
        ['Koharu', "Wait... isn't that a basket of our yuzu fruits?"],
        ['Alaric', 'Irrefutable evidence!'],
        ['Koharu', 'Evidence of what? Being hungry?!']
      ] },
      { image: '4.webp', title: "The Knight's Departure", dialogue: [
        ['Alaric', 'There is not a moment to lose! My sacred mission awaits!'],
        ['Narrator', 'Before Koharu could ask another question, Alaric grabbed the borrowed Sacred Blade of Yuzuyu, mounted his horse and disappeared toward the mountains.'],
        ['Koharu', 'SIR ALARIC! THE SWORD!'],
        ['Koharu', '...'],
        ['Koharu', who + ', I have a terrible feeling about this.'],
        ['Narrator', 'And so, the shining knight rode toward his destiny.'],
        ['Narrator', 'Whether destiny was expecting him was another matter entirely.']
      ] }
    ]
  };
}

function openKnightChapter3() {
  if (!YuzuPondFishing.chapter3Available(journalData)) return false;
  return YuzuDuckStoryUI.open(messageInBottleStory(playerName), () => {
    try {
      const saved = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '{}');
      const result = YuzuPondFishing.finishChapter3(saved);
      if (!result.success) throw new Error(result.message);
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
      journalData = loadJournal();
      if ($('gardenJournal').open) updateJournal();
      else renderKnightJournal();
    } catch (error) {
      console.error('Could not save Knight Chapter III:', error);
      alert('Could not record Chapter III. Reload and replay it to try again.');
    }
  });
}

  
  function renderKnightJournal(message = '', preferred = '') {
  const container = $('journalKnightChapters');
  if (!container) return;
  container.replaceChildren();
  const fed = alaricCount(journalData);
  const first = journalData.dojoTraining;
  const ready = bladeChapterAvailable(journalData);
  const requirements = [
    first?.knightSeen ? '' : 'Complete Knight Chapter I',
    journalData.duckStorySeen?.includes(5) ? '' : 'Restore the lake in Haunted Duck V',
    fed < 650 ? 'Feed Alaric mushrooms (' + fed + '/650)' : ''
  ].filter(Boolean).join(' · ');
  function add(label, title, enabled, seen, hint, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'duck-journal-chapter';
    button.disabled = !enabled;
    const strong = document.createElement('strong');
    strong.textContent = (enabled ? '✓ ' : '🔒 ') + 'Chapter ' + label + ' — ' + (enabled ? title : 'Undiscovered');
    const small = document.createElement('small');
    small.textContent = enabled ? (seen ? 'Replay chapter' : 'New story available!') : hint;
    button.append(strong, small);
    if (enabled) button.addEventListener('click', action);
    container.appendChild(button);
  }
  add('I', 'An Unexpected Guest', first?.knightUnlocked === true, first?.knightSeen,
    'Defeat Gakuro, reach Sacred Tree Lv.2 and defeat the training dummy.', () => openKnightChapter(1));
  add('II', 'The Borrowed Blade', ready, journalData.knightChapter2Seen, requirements, openBorrowedBlade);
  if (alaricReady(journalData) && !ready) {
    const box = document.createElement('div');
    box.style.cssText = 'background:#fff1d2;color:#58371e;padding:12px;border:2px solid #c79a5b;border-radius:12px;text-align:center';
    box.innerHTML = '<strong>Sir Alaric’s Supper</strong><p>Mushrooms eaten · ' + fed +
      ' / 650</p><progress aria-label="Alaric feeding progress" max="650" value="' + fed +
      '" style="width:95%;accent-color:#779f3c"></progress><div class="haruto-controls">' +
      '<select aria-label="Mushroom for Alaric"></select><input aria-label="Quantity for Alaric" type="number" min="1" value="1" style="width:5em">' +
      '<button type="button">Feed Alaric</button></div><p role="status"></p>';
    container.appendChild(box);
    const select = box.querySelector('select'), input = box.querySelector('input');
    const button = box.querySelector('button'), status = box.querySelector('[role=status]');
    for (const [grade, item] of Object.entries(YuzuItems.mushrooms)) {
      const n = journalData.mushrooms?.[grade];
      if (Number.isSafeInteger(n) && n > 0) select.add(new Option(item.name + ' ×' + n, grade));
    }
    if ([...select.options].some(o => o.value === preferred)) select.value = preferred;
    const limit = () => {
      input.max = Math.min(650 - fed, journalData.mushrooms?.[select.value] || 0);
      input.value = 1;
    };
    select.onchange = limit;
    limit();
    select.disabled = input.disabled = button.disabled = !select.options.length;
    status.textContent = (typeof message === 'string' ? message : '') +
      (button.disabled ? ' No mushrooms left.' : '');
    button.onclick = () => {
      if (!input.reportValidity() || !input.value) {
        status.textContent = 'Choose a whole number from 1 to ' + input.max + '.';
        return;
      }
      const grade = select.value;
      if (!saveAlaric(grade, input.valueAsNumber)) {
        status.textContent = 'Feeding failed. Reload to check your inventory.';
        return;
      }
      renderJournalInventory();
      renderKnightJournal('Alaric says, “My compliments to the cook!”', grade);
       };
  }

const bottleState =
  YuzuPondFishing.normalize(journalData.pondFishing);

const thirdReady =
  YuzuPondFishing.chapter3Available(journalData);

const thirdSeen = bottleState.knightChapter3Seen;

add(
  'III',
  'A Message from the Radiant Order',
  thirdSeen,
  thirdSeen,
  !journalData.knightChapter2Seen
    ? 'Complete Knight Chapter II'
    : thirdReady
      ? 'Deliver the mysterious bottle below'
      : 'Find a message in a bottle while fishing',
  openKnightChapter3
);

if (
  journalData.knightChapter2Seen &&
  YuzuPondFishing.unlocked(journalData) &&
  !thirdSeen
) {
  const box = document.createElement('div');

  box.style.cssText =
    'padding:14px;border:2px solid #c79a5b;' +
    'border-radius:12px;background:#fff1d2;' +
    'color:#58371e;text-align:center';

  box.innerHTML = `
    <h4>Deliver the Mysterious Bottle</h4>

    <div style="font-size:44px;margin:12px">
      ＋
    </div>

    <div class="haruto-controls">
      <select aria-label="Select quest item">
        <option value="">Select item</option>
      </select>

      <button type="button" disabled>
        Deliver to Sir Alaric
      </button>
    </div>
  `;

  container.appendChild(box);

  const slot = box.querySelector('div');
  const select = box.querySelector('select');
  const button = box.querySelector('button');

  if (thirdReady) {
    select.add(
      new Option('Message in a Bottle ×1', 'bottle')
    );
  }

  select.addEventListener('change', () => {
    const selected = select.value === 'bottle';

    slot.textContent = selected ? '🍾' : '＋';
    button.disabled = !selected;
  });

  button.addEventListener('click', () => {
    if (select.value === 'bottle' && thirdReady) {
      openKnightChapter3();
    }
  });
}
}

  
  // Display story chapters

function renderJournalChapters() {
  const container = $('journalChapters');
  container.replaceChildren();

for (const page of [...storyPages, ...shrineStoryPages]) {
    if (!journalData.chapters.includes(page.chapter)) {
      const locked = document.createElement('p');
      locked.textContent = '🔒 Undiscovered chapter';
      container.appendChild(locked);
      continue;
    }

    const details = document.createElement('details');
    const heading = document.createElement('summary');
    const text = document.createElement('p');
heading.textContent = page.chapter;

    text.textContent =
  page.text.replaceAll('{playerName}', () => playerName);

    details.appendChild(heading);

    if (page.image) {
      const image = document.createElement('img');
      image.src = page.image;
      image.alt = page.chapter;
      image.loading = 'lazy';
      details.appendChild(image);
    }

    details.appendChild(text);
    container.appendChild(details);
  }
      
  if (journalData.blacksmithIntroSeen === true) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'duck-journal-chapter';
    button.textContent = '✓ The Sacred Forge — An Unexpected Reunion';
    button.addEventListener('click', () => {
      const heading = document.querySelector('#duckStoryDialog .duck-story-heading small');
      const previous = heading.textContent;
      heading.textContent = YuzuBlacksmithStory.title;
      if (!YuzuDuckStoryUI.open(YuzuBlacksmithStory.introduction(playerName), () => {
        heading.textContent = previous;
      })) heading.textContent = previous;
    });
    container.append(button);
  }

  if (journalData.dojoTraining?.firstVictory) {
    const details = document.createElement('details');
    const heading = document.createElement('summary');
    heading.textContent = 'The Forgotten Essence — Sacred Training Hall';
    details.appendChild(heading);
    for (const page of YuzuDojo.storyPages()) {
      const title = document.createElement('h4');
      title.textContent = page.title;
      const image = document.createElement('img');
      image.src = page.image;
      image.alt = page.title;
      image.loading = 'lazy';
      const text = document.createElement('p');
      text.style.whiteSpace = 'pre-wrap';
      text.textContent = (page.speaker ? page.speaker + ': ' : '') +
        page.text.replaceAll('{playerName}', () => playerName || 'Traveler');
      details.append(title, image, text);
    }
    container.appendChild(details);
  }
}

// Refresh the journal
function renderDungeonStats() {
  YuzuEndgameJournal.renderDungeonStats(journalData);
  YuzuWolfCombat.renderStats(journalData);
}
function updateJournal() {
  renderDungeonStats();
  renderDuckJournal();
  renderKnightJournal();
  updateInvestigationJournal();
  
  $('journalTitle').textContent =
    `${playerName}'s Garden Journal`;

  $('journalPuzzles').textContent =
    journalData.puzzles;

  $('journalHP').textContent =
    journalData.hp;

 renderJournalMilestones();
renderJournalCollection();
renderJournalChapters();
renderJournalInventory();
}

// Open and close the journal

$('journalButton').addEventListener('click', () => {
  if ($('gardenJournal').open) return;

  playGallerySelectSound();
  updateJournal();
  stopTimer();

  $('gardenJournal').showModal();
  if (leaderboardVisible()) loadLeaderboard();
});

$('journalClose').addEventListener('click', () => {
  $('gardenJournal').close();
});
$('gardenJournal').addEventListener('close', () => {
  $('journalPlayer').removeAttribute('src');
  $('journalPlayer').hidden = true;

  if (journalResumeBgm && bgmEnabled) {
    $('bgm').play().catch(() => {});
  }

  journalResumeBgm = false;
  journalSongActive = false;

  if (started && !solved && !document.hidden) {
    startTimer();
  }

  $('journalButton').focus();
  checkDuckStoryUnlocks();
});

// Manual progress saving

$('journalSave').addEventListener('click', async () => {
  const status = $('journalSaveStatus');

  try {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journalData)
    );

    localStorage.setItem(
      LEVEL_PROGRESS_KEY,
      JSON.stringify(levelProgress)
    );

    status.textContent = '✓ Progress successfully saved!';

    if (navigator.storage?.persist) {
      try {
        await navigator.storage.persist();
      } catch (error) {
        console.log('Persistent storage unavailable:', error);
      }
    }

  } catch (error) {
    status.textContent = 'Could not save progress.';
    console.error('Save error:', error);
  }
});
// Export garden progress

$('exportSave').addEventListener('click', () => {
  const status = $('journalSaveStatus');

  try {
    if (!pictures.length) {
      status.textContent = 'Please wait for the game to load.';
      return;
    }

    const saveData = {
      game: 'YuzuyuGardenPuzzle',
      version: 1,
      exportedAt: new Date().toISOString(),

      playerName: playerName || YuzuMainMenu.nickname(),
      prologueSeen: YuzuMainMenu.prologueSeen() || journalData.puzzles > 0 || journalData.shrineIntroSeen === true,
      treeHP: YuzuTree.readHP(),
      levelProgress: levelProgress,
      journal: journalData
    };

    const blob = new Blob(
      [JSON.stringify(saveData, null, 2)],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download =
      `Yuzuyu-Garden-Save-${new Date().toISOString().slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    status.textContent = '✓ Garden backup download started!';

  } catch (error) {
    status.textContent = 'Could not export garden progress.';
    console.error('Export save error:', error);
  }
});
  // Import garden progress

$('importSave').addEventListener('click', () => {
  $('importSaveFile').click();
});

$('importSaveFile').addEventListener('change', async event => {
  const file = event.target.files[0];
  const status = $('journalSaveStatus');

  if (!file) return;

  try {
    if (!pictures.length) {
      throw new Error('Please wait for the game to load.');
    }

    if (file.size > 1000000) {
      throw new Error('Save file is too large.');
    }

    const save = JSON.parse(await file.text());

    // Validate the save file

    if (
      save.game !== 'YuzuyuGardenPuzzle' ||
      save.version !== 1
    ) {
      throw new Error('Invalid garden save file.');
    }

        if (
      !Number.isInteger(save.treeHP) ||
      save.treeHP < 0 ||
      save.treeHP > YuzuTree.MAX_TOTAL_HP
    ) {
      throw new Error('Invalid tree HP.');
    }
    
    for (const difficulty of [3, 4, 5]) {
      const progress = save.levelProgress?.[difficulty];

      if (
        !Number.isInteger(progress) ||
        progress < 0 ||
        progress >= pictures.length
      ) {
        throw new Error('Invalid puzzle progress.');
      }
    }

    const journal = save.journal;
    migrateShrineChapters(journal);

    if (
      !journal ||
      !Number.isSafeInteger(journal.puzzles) ||
      journal.puzzles < 0 ||
      !Number.isSafeInteger(journal.hp) ||
      journal.hp < 0 ||
      !Array.isArray(journal.illustrations) ||
      !Array.isArray(journal.chapters) ||
      !journal.illustrations.every(name =>
        pictures.some(picture => picture.name === name)
      ) ||
      !journal.chapters.every(chapter =>
      [...storyPages, ...shrineStoryPages]
  .some(page => page.chapter === chapter)
      )
    ) {
      throw new Error('Invalid journal data.');
    }

    // Ask before overwriting existing progress

    const confirmed = confirm(
      'Import this garden save?\n\n' +
      'This will replace your current garden progress.'
    );

    if (!confirmed) {
      status.textContent = 'Import cancelled.';
      return;
    }

    // Keep a temporary backup in case saving fails

    const keys = [
      'yuzuyuTreeHP',
      LEVEL_PROGRESS_KEY,
      JOURNAL_KEY,
      YuzuMainMenu.PROFILE_KEY
    ];

    const previous = keys.map(key =>
      localStorage.getItem(key)
    );
    const restoredJournal = {
      sacredCrystals:
  Number.isSafeInteger(journal.sacredCrystals) &&
  journal.sacredCrystals >= 0
    ? journal.sacredCrystals
    : 0,

barrierRestored: journal.barrierRestored === true,
      sacredMirrorFragment: journal.sacredMirrorFragment === true,
      mushrooms: YuzuItems.normalizeMushrooms(journal.mushrooms),
      honey: YuzuItems.normalizeHoney(journal.honey),
      cookedMushrooms:
  YuzuItems.normalizeMushrooms(journal.cookedMushrooms),

harutoMushroomsFed:
  Number.isSafeInteger(journal.harutoMushroomsFed)
    ? Math.max(0, Math.min(365, journal.harutoMushroomsFed))
    : 0,
      playerHP: Number.isSafeInteger(journal.playerHP)
  ? Math.max(0, Math.min(100, journal.playerHP))
  : 100,
bossHP: Number.isSafeInteger(journal.bossHP)
  ? Math.max(0, Math.min(1000, journal.bossHP))
  : 1000,
      shigureHP: Number.isSafeInteger(journal.shigureHP)
  ? Math.max(0, Math.min(2000, journal.shigureHP))
  : 2000,

bloomTalisman: journal.bloomTalisman === true,

shigureReward: journal.shigureReward || null,
      yuzuyuBlade: normalizeYuzuyuBlade(journal),

shigureIntroSeen: journal.shigureIntroSeen === true,

shigureVictorySeen: journal.shigureVictorySeen === true,
      kagariHP: Number.isSafeInteger(journal.kagariHP)
  ? Math.max(0, Math.min(3000, journal.kagariHP))
  : 3000,

rebirthTalisman: journal.rebirthTalisman === true,

kagariReward: journal.kagariReward || null,

kagariIntroSeen: journal.kagariIntroSeen === true,

kagariVictorySeen: journal.kagariVictorySeen === true,

kagariBattleEffect:
  journal.kagariHP === 0 || journal.playerHP === 0
    ? null
    : YuzuEnchantments.normalizeActive(journal.kagariBattleEffect),

kagariHoneyBattleEffect:
  journal.kagariHP === 0 || journal.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(journal.kagariHoneyBattleEffect),

shigureBattleEffect:
  journal.shigureHP === 0 || journal.playerHP === 0
    ? null
    : YuzuEnchantments.normalizeActive(journal.shigureBattleEffect),
  puzzles: journal.puzzles,
  hp: journal.hp,
      ...loadItemInventory(journal),
        fortune: YuzuFortune.normalize(journal.fortune),
      devilShop: journal.devilShop ?? null,
  dungeonGateUnlocked: journal.dungeonGateUnlocked === true,
      dungeon2GateUnlocked: journal.dungeon2GateUnlocked === true,
      dungeon3GateUnlocked: journal.dungeon3GateUnlocked === true,
      shrineIntroSeen: journal.shrineIntroSeen === true,
      bossIntroSeen: journal.bossIntroSeen === true,
      bossVictorySeen: journal.bossVictorySeen === true,
gakuroReward: journal.gakuroReward || null,
  sacredKeys: Number.isSafeInteger(journal.sacredKeys)

    && journal.sacredKeys >= 0
    ? Math.min(1, journal.sacredKeys)
      : 0,
    illustrations: journal.illustrations,
  chapters: journal.chapters,

  duckStorySeen: Array.isArray(journal.duckStorySeen)
    ? [...new Set(
        journal.duckStorySeen.filter(
        chapter => [1, 2, 3, 4, 5].includes(chapter)
        )
      )]
    : [],

    pondFishing: YuzuPondFishing.normalize(journal.pondFishing),
pondEvent:
  YuzuPondEvent.normalize(journal.pondEvent),

  pondInvestigation:
    YuzuPondInvestigation.normalize(
      journal.pondInvestigation
    ),
awakeningTalisman:
  journal.awakeningTalisman === true ||
  journal.bossHP === 0,

milestones: {
  1: 'Silent Remnant',
  ...(save.treeHP >= 100 &&
    (journal.awakeningTalisman === true ||
     journal.bossHP === 0)
    ? { 2: 'First Awakening' } : {}),
  ...(save.treeHP >= 300 &&
    journal.bloomTalisman === true
    ? { 3: 'Sacred Bloom' } : {}),
  ...(save.treeHP >= 600 &&
    journal.rebirthTalisman === true
    ? { 4: 'Guardian Reborn' } : {})
}
};
    try {
      localStorage.setItem(
        'yuzuyuTreeHP',
        String(save.treeHP)
      );

      localStorage.setItem(
        LEVEL_PROGRESS_KEY,
        JSON.stringify(save.levelProgress)
      );

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(restoredJournal)
      );
      YuzuMainMenu.importProfile(save);

    } catch (error) {
      // Restore existing data if importing fails

      keys.forEach((key, index) => {
        if (previous[index] === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, previous[index]);
        }
      });

      throw error;
    }

    status.textContent = '✓ Garden progress restored!';

    alert(
      'Garden progress successfully restored!\n\n' +
      'The game will now reload.'
    );

    location.reload();

  } catch (error) {
    status.textContent = 'Import failed: ' + error.message;
    console.error('Import error:', error);
  } finally {
    event.target.value = '';
  }
});
  // Food inventory: separate view of the existing saved items.
function setupJournalFoods() {
  const inventoryTab = document.querySelector('[data-journal-tab="inventory"]');
  const tabs = inventoryTab.parentElement;
  const foodTab = document.createElement('button');
  foodTab.type = 'button';
  foodTab.className = 'journal-tab';
  foodTab.dataset.journalTab = 'foods';
  foodTab.setAttribute('aria-pressed', 'false');
  foodTab.textContent = '🍋 Foods';
  inventoryTab.after(foodTab);
  tabs.classList.add('journal-food-tabs');

  const page = document.createElement('section');
  page.id = 'journal-foods';
  page.className = 'journal-page';
  page.hidden = true;
  page.innerHTML = `
    <h3>Foods</h3>
    <div class="journal-food-vitals">
      <div id="journalFoodHPText"></div>
      <div class="journal-food-meter" id="journalFoodHP" role="progressbar"
           aria-label="Player health" aria-valuemin="0" aria-valuemax="100">
        <div id="journalFoodHPFill"></div>
      </div>
      <div id="journalFoodStaminaText"></div>
      <div class="journal-food-meter stamina" id="journalFoodStamina" role="progressbar"
           aria-label="Stamina" aria-valuemin="0" aria-valuemax="100">
        <div id="journalFoodStaminaFill"></div>
      </div>
      <small id="journalFoodStaminaDetail"></small>
    </div>
    <p id="journalFoodStatus" role="status" aria-live="polite"></p>
    <div id="journalFoods"></div>
  `;
  $('journal-inventory').after(page);

  const styles = document.createElement('style');
  styles.id = 'journal-food-styles';
  styles.textContent = `
    #gardenJournal .journal-food-tabs {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));}
    #gardenJournal .journal-food-tabs .journal-tab {min-width:0;white-space:normal;}
    #journal-foods .journal-food-vitals {background:#29272b;border:1px solid #9a8058;border-radius:10px;padding:12px;color:#ffefcf;text-align:center;font-weight:bold;display:grid;gap:6px;}
    #journal-foods .journal-food-meter {height:13px;border:1px solid #aa9565;border-radius:8px;overflow:hidden;background:#17171a;}
    #journal-foods .journal-food-meter > div {height:100%;background:linear-gradient(#b1d87f,#588334);border-radius:7px;}
    #journal-foods .journal-food-meter.stamina > div {background:linear-gradient(#ffe49b,#b88332);}
    #journalFoodStatus {color:#624622;text-align:center;font-size:14px;}
    #journalFoodStatus:empty {display:none;}
    #journalFoods .journal-food-group {margin:16px 0;}
    #journalFoods h4 {margin:0 0 5px;color:#624622;font-size:16px;}
    #journalFoods .journal-food-hint {margin:0 0 8px;color:#735d45;font-size:13px;}
    #journalFoods .journal-food-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(85px,100%),1fr));gap:8px;}
    #journalFoods .inventory-item {background:#26232d;border:1px solid #9a8058;border-radius:9px;color:#e8dcc4;min-width:0;padding:0;overflow:hidden;}
    #journalFoods .inventory-slot {width:100%;box-sizing:border-box;background:#18171e;box-shadow:inset 0 2px 8px #0005;}
    #journalFoods .inventory-count {color:#f5e7cc;background:#17151e;}
    #journalFoods .inventory-name {font-weight:bold;text-shadow:0 1px 3px #000;overflow-wrap:anywhere;padding:0 3px 5px;}
    #journalFoods .inventory-action:hover {background:#35303c;box-shadow:0 0 10px #b69a6233;}
    @media (max-width:600px), (max-height:500px) {
      #gardenJournal .journal-food-tabs .journal-tab {padding:6px 2px;font-size:clamp(11px,2.4vw,13px);}
      #journalFoods .journal-food-grid {grid-template-columns:repeat(auto-fill,minmax(min(72px,100%),1fr));gap:6px;}
      #journalFoods .inventory-count {font-size:11px;}
      #journal-foods .journal-food-vitals {padding:8px;}
    }
  `;
  document.head.appendChild(styles);
}

function renderJournalFoodHealth() {
  const hp = Math.max(0, Math.min(100, journalData.playerHP));
  const stamina = YuzuStamina.status(journalData);
  const percent = Math.floor(stamina.percent * 10) / 10;
  $('journalFoodHPText').textContent = `Player — ${hp}/100 HP`;
  $('journalFoodHPFill').style.width = `${hp}%`;
  $('journalFoodHP').setAttribute('aria-valuenow', String(hp));
  $('journalFoodStaminaText').textContent = `⚡ Stamina — ${percent}%`;
  $('journalFoodStaminaFill').style.width = `${stamina.percent}%`;
  $('journalFoodStamina').setAttribute('aria-valuenow', String(percent));
  const seconds = Math.ceil(stamina.remainingMs / 1000);
  $('journalFoodStaminaDetail').textContent = stamina.full
    ? 'Fully charged'
    : `Full in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
setupJournalFoods();
setInterval(() => {
  if ($('gardenJournal').open && !$('journal-foods').hidden && !document.hidden) {
    renderJournalFoodHealth();
  }
}, 1000);

  // Journal tab navigation

document.querySelectorAll('.journal-tab').forEach(button => {

  button.addEventListener('click', () => {

    const selectedTab = button.dataset.journalTab;

    document.querySelectorAll('.journal-tab').forEach(tab => {
      const active = tab === button;

      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('.journal-page').forEach(page => {
      page.hidden = page.id !== `journal-${selectedTab}`;
    });

    if (selectedTab === 'rankings') loadLeaderboard();
    if (selectedTab === 'foods') renderJournalFoodHealth();

    if (soundEffectsEnabled) {
      playGallerySelectSound();
    }

  });

});
  // Close journal illustration preview

$('journalImageClose').addEventListener('click', () => {
  $('journalImagePreview').close();
});

$('journalImagePreview').addEventListener('close', () => {
  $('journalFullImage').removeAttribute('src');
});
  // Display inventory

function useJournalFruit(rarity) {

  const status = $('journalFoodStatus');
  const updatedJournal = {...journalData};
  const result = YuzuStamina.eat(updatedJournal, rarity);
  if (!result.ok) {
    status.textContent = result.message;
    return;
  }

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(updatedJournal)
    );

    journalData = updatedJournal;

    renderJournalInventory();

    status.textContent =
      result.message;

  } catch (error) {
    status.textContent = 'Could not save healing progress.';
    console.error('Healing error:', error);
  }
}
  function discardWeapon(index) {
  const weapon = journalData.weapons[index];

  if (!weapon) return;

  const grade = YuzuItems.grades[weapon.grade];

  if (!grade) return;

  const confirmed = confirm(
    `Discard ${grade.weapon}?\n\n` +
    `Remaining uses: ${weapon.uses}/${grade.uses}\n\n` +
    'This action cannot be undone.'
  );

  if (!confirmed) return;

  journalData.weapons.splice(index, 1);

  saveJournal();
  renderJournalInventory();

  $('journalInventoryStatus').textContent =
    `${grade.weapon} has been discarded.`;
}
function renderQuestItems() {
  const container = $('journalQuestItems');

  const obtained =
    journalData.awakeningTalisman === true;

  const mirrorFound =
    journalData.sacredMirrorFragment === true;

  container.innerHTML = `

    <div class="quest-item ${obtained ? '' : 'locked'}">

      <div class="quest-item-icon">
        ${obtained ? '📿' : '🔒'}
      </div>

      <div>
        <strong>
          ${obtained
            ? 'Talisman of Awakening'
            : 'Undiscovered Talisman'}
        </strong>

        <p>
          ${obtained
            ? 'Required for Sacred Yuzu Tree Lv.2.'
            : 'Hidden within the depths of the first dungeon.'}
        </p>

        <p>
          ${obtained ? 'Obtained' : 'Not discovered'}
        </p>
      </div>

    </div>

    <div class="quest-item ${mirrorFound ? '' : 'locked'}">

      <div class="quest-item-icon">
        ${mirrorFound ? '🪞' : '🔒'}
      </div>

      <div>
        <strong>Fragment of the Sacred Mirror</strong>

        <p>
          ${mirrorFound
            ? 'An ancient relic containing forgotten memories of Yuzuyu.'
            : 'A rare relic hidden within the sacred dungeons.'}
        </p>

        <p>
          ${mirrorFound
            ? 'Obtained — Required for Haunted Duck Chapter IV.'
            : 'Not discovered — 1% chance per search checkpoint.'}
        </p>
      </div>

    </div>


  <div class="quest-item ${journalData.bloomTalisman ? '' : 'locked'}">

  <div class="quest-item-icon">
    ${journalData.bloomTalisman ? '🌸' : '🔒'}
  </div>

  <div>
    <strong>Talisman of Sacred Bloom</strong>

    <p>
      ${journalData.bloomTalisman
        ? 'Required for Sacred Yuzu Tree Lv.3.'
        : 'Protected by the guardian of Dungeon II.'}
    </p>

    <p>
      ${journalData.bloomTalisman
        ? 'Obtained'
        : 'Not discovered'}
    </p>
  </div>
</div>

<div class="quest-item ${journalData.rebirthTalisman ? '' : 'locked'}">

  <div class="quest-item-icon">
    ${journalData.rebirthTalisman ? '🔥' : '🔒'}
  </div>

  <div>
    <strong>Talisman of Rebirth</strong>

    <p>
      ${journalData.rebirthTalisman
        ? 'Required for Sacred Yuzu Tree Lv.4.'
        : 'Protected by Kagari within the Crimson Sanctuary.'}
    </p>

    <p>
      ${journalData.rebirthTalisman
        ? 'Obtained'
        : 'Not discovered'}
    </p>
  </div>

</div>
  `;
}
 // Consume a cooked mushroom

function useCookedMushroom(grade) {

  const status = $('journalFoodStatus');

  const result = YuzuCrafting.eat(
    journalData,
    grade
  );

  if (!result.success) {
    status.textContent = result.message;
    return;
  }

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(result.journal)
    );

    journalData = result.journal;

  } catch (error) {

    console.error('Mushroom healing failed:', error);

    status.textContent =
      'Could not save healing progress.';

    return;
  }

  renderJournalInventory();

  status.textContent = result.message;

} 
  function renderJournalInventory() {
  const container = $('journalInventory');
  const caps = YuzuItems.inventoryCaps;

    $('journalPlayerHealth').textContent =
  `${playerName} — ${journalData.playerHP}/100 HP`;
    $('journalPlayerHealthFill').style.width =
  `${journalData.playerHP}%`;
  YuzuStamina.mount('journalPlayerHealthFill');
  // Sacred Crystals and campaign progress
  YuzuEndgameJournal.render(journalData);
  if (journalData.wolfDen?.lastReward && $('journalCrystalSection')) $('journalCrystalSection').hidden = false;

  container.replaceChildren();
  const foodContainer = $('journalFoods');
  foodContainer.replaceChildren();
  renderJournalFoodHealth();

  const foodGroups = new Map();
  const foodCategories = [
    ['fruits', 'Yuzu Fruits', 'Restore health and stamina.'],
    ['cooked', 'Cooked Mushrooms', 'Restore player health.'],
    ['fish', 'Pond Fish', 'Eat to restore health or save for offerings.'],
    ['honey', 'Honey', 'Used in battle to reduce damage.'],
    ['mushrooms', 'Raw Mushrooms', 'Cooking, crafting and animal food.'],
    ['carrots', 'Rabbit Food', 'Feed your rabbit in the sanctuary.']
  ];
  function addFood(category, ...args) {
    if (!foodGroups.has(category)) {
      foodGroups.set(category, document.createElement('div'));
      foodGroups.get(category).className = 'journal-food-grid';
    }
    const [icon, name, count, color, description, action = null] = args;
    addItem(icon, name, count, color, description, action, foodGroups.get(category));
  }

function addItem(icon, name, count, color, description, action = null, target = container) {

  const item = document.createElement(
    action ? 'button' : 'div'
  );

  if (action) {
    item.type = 'button';
    item.addEventListener('click', action);
  }
    item.className = 'inventory-item';
  if (action) {
  item.classList.add('inventory-action');
}
    item.title = description;

    item.innerHTML = `
      <div class="inventory-slot"
        style="border-color: ${color}">
        <span class="inventory-symbol">${icon}</span>
        <span class="inventory-count">${count}</span>
      </div>

      <div class="inventory-name"
        style="color: ${color}">
        ${name}
      </div>
    `;
  YuzuItemArt.paint(item.querySelector('.inventory-symbol'), name, 44);
    target.appendChild(item);
  }

  // Permanent bows and ammunition.
  const ranged = YuzuRanged.normalize(journalData.ranged);
 for (const grade of YuzuRanged.bowGrades) {
    if (!ranged.bows[grade]) continue;
    const bow=YuzuRanged.bow(grade), equipped=ranged.equipped===grade;
   addItem(bow.image?'<img src="'+bow.image+'" alt="" style="width:44px;height:44px;object-fit:contain;display:block;margin:auto">':bow.icon,bow.name,equipped?'Equipped':'Equip',bow.color,
      'Permanent bow · +'+bow.bonus+' arrow damage'+(equipped?' · Equipped':' · Click to equip'),
      equipped?null:()=>{
        const latest=loadJournal();
        if (!YuzuRanged.equip(latest,grade)) return;
        try {
          localStorage.setItem(JOURNAL_KEY, JSON.stringify(latest));
          journalData=latest;
          renderJournalInventory();
        } catch(error) {
          console.error('Could not equip bow:',error);
        }
      });
  }
  for(const type of YuzuRanged.types) for(const grade of YuzuRanged.grades){
    const count=ranged[type][grade];
    if(!count)continue;
    const item=YuzuRanged.ammo(type,grade);
    addItem(item.icon,item.name,count+'/99',item.color,
      item.damage+' base damage · Single use · No retaliation'+(type==='arrows'?' · Requires equipped bow':''));
  }
  // Sacred Key

  addItem(
    '🔑',
    'Sacred Key',
    `${journalData.sacredKeys}/${caps.sacredKeys}`,
    '#F8E3A5',
    'Unlocks an ancient sacred gate.'
  );

  // Unique Black Pearl quest item, held until offered.
  if (journalData.devilShop?.blackPearlQuest?.started === true &&
      journalData.devilShop.blackPearlQuest.owned === true) {
    addItem('⚫', 'Black Pearl', '×1', '#BA9AE0',
      'A rare treasure coveted by demons. The blacksmith can use it to settle his debt or infuse a weapon.');
  }

   // Sacred Guardian Seals
  const guardianSeals =
    YuzuGuardianSeals.normalize(journalData.guardianSeals);
  for (const [dungeon, count] of Object.entries(guardianSeals)) {
    if (count < 1) continue;
    const seal = YuzuGuardianSeals.seals[dungeon];
    addItem(
      '📜',
      seal.name,
      `×${count}`,
      '#E9A45E',
      `Summons ${seal.boss} in the Dojo — Single-use consumable.`
    );
  }
    
    // Carrots

  if (journalData.carrots > 0) addFood('carrots',
    '🥕',
    'Carrot',
    `${journalData.carrots}/${caps.carrots}`,
    '#E9A45E',
    'Feed your rabbit to increase affection.'
  );
    // Sacred Mushrooms

for (const [grade, count] of
  Object.entries(journalData.mushrooms)) {

  if (count < 1) continue;

  const mushroom = YuzuItems.mushrooms[grade];

  if (!mushroom) continue;

  addFood('mushrooms',
    '🍄',
    mushroom.name,
    `${count}/99`,
    mushroom.color,
    'Used for crafting, cooking and feeding Haruto.'
  );

}
    // Sacred Forest Honey

for (const [grade, count] of
  Object.entries(journalData.honey)) {

  if (count < 1) continue;

  const item = YuzuItems.honey[grade];

  if (!item) continue;

  addFood('honey',
    '🍯',
    item.name,
    `${count}/${caps.honey}`,
    item.color,
    `Reduces enemy damage by ${
      Math.round(item.reduction * 100)
    }% for ${item.turns} turns — Used in battle.`
  );

}

      // Message in a Bottle — one-time Knight quest item
  const bottleState = YuzuPondFishing.normalize(journalData.pondFishing);
  if (bottleState.bottleFound && !bottleState.knightChapter3Seen) {
    addItem(
      '🍾',
      'Message in a Bottle',
      '★',
      '#FFD700',
      'A letter sealed by the Radiant Order. Bring it to Sir Alaric in the Story journal.'
    );
  }

if (journalData.sacredBubble === true) {
  addItem(
    '🫧',
    'Sacred Bubble',
    '★',
    '#91DDF5',
    'Blessing of the Fish King. Protects against the poisonous air in Dungeon IV. Permanent quest item.'
  );
}
  
    // Pond fish — small healing items
  for (const [grade, count] of Object.entries(
    YuzuPondFishing.normalize(journalData.pondFishing).counts
  )) {
    if (count < 1) continue;

    const fish = YuzuPondFishing.fish[grade];

    addFood('fish',
       `<img src="${fish.image}" alt="" style="width:44px;height:44px;object-fit:contain;">`,
      fish.name,
      '×' + count,
      fish.color,
      'Restores ' + fish.healing + ' HP — Click to consume',
      () => {
        const status = $('journalFoodStatus');
        try {
          const saved = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '{}');
          const result = YuzuPondFishing.eat(saved, grade);
          if (!result.success) {
            status.textContent = result.message;
            return;
          }
          localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
          journalData = loadJournal();
          renderJournalInventory();
          status.textContent = result.message;
        } catch (error) {
          status.textContent = 'Could not save healing progress.';
          console.error('Fish healing error:', error);
        }
      }
    );
  }


// Cooked Mushrooms

for (const [grade, count] of
  Object.entries(journalData.cookedMushrooms)) {

  if (count < 1) continue;

  const mushroom = YuzuItems.mushrooms[grade];

  if (!mushroom) continue;

  addFood('cooked',
    '🍲',
    `Cooked ${mushroom.name}`,
    `${count}/99`,
    mushroom.color,
    `Restores ${mushroom.cookedHealing} HP — Click to consume`,
    () => useCookedMushroom(grade)
  );

}
  // Dungeon light sources

  for (const [type, count] of
    Object.entries(journalData.lights)) {

    if (count < 1) continue;

    const light = YuzuItems.lightSources[type];

    if (!light) continue;

    addItem(
      light.icon,
      light.name,
      `${count}/${caps.lights}`,
      light.color,
      `${light.minutes} minutes of exploration`
    );
  }

    // Sacred Blade of Yuzuyu — Unique Story Weapon

if (journalData.yuzuyuBlade?.obtained) {

  const blade = journalData.yuzuyuBlade;

  addItem(
    `<img
      src="assets/items/yuzuyu-blade.webp"
      alt="Sacred Blade of Yuzuyu"
      style="width:44px;height:44px;object-fit:contain;"
    >`,
    'Sacred Blade of Yuzuyu',
    '★',
    '#FFD700',
    blade.awakened
      ? `Awakened — Level ${blade.level}`
      : 'Dormant — A mysterious blade entrusted to you by Yuzuyu. Its true power remains sealed.'
  );

}
// Weapons

// Stacked Weapons

const weaponStacks =
  YuzuCrafting.getWeaponStacks(journalData.weapons);

for (const stack of weaponStacks) {

  const grade = YuzuItems.grades[stack.grade];

  if (!grade) continue;

  const effect = YuzuEnchantments.describe(stack.coating);
  const name = `${grade.weapon} (${stack.uses}/${grade.uses})` +
    (effect ? ` · ${effect.label}` : '');

  const description =
    `Damage: ${YuzuEnchantments.weaponDamage(stack)} HP — ` +
    `Durability: ${stack.uses}/${grade.uses} — ` +
    `Quantity: ${stack.count} — ` +
    (effect ? effect.detail + ' — ' : '') +
    'Click to discard one weapon';

  addItem(
    effect ? effect.icon : '🗡️',
    name,
    `×${stack.count}`,
    grade.color,
    description,
    () => discardWeapon(stack.indices[0])
  );

}
  // Yuzu Fruits

  for (const [rarity, count] of
    Object.entries(journalData.fruits)) {

    if (count < 1) continue;

    const grade = YuzuItems.grades[rarity];

    if (!grade) continue;

   addFood('fruits',
  '🍋',
  grade.fruit,
  `${count}/${caps.fruits}`,
  grade.color,
  `Restores ${grade.healing} HP · ${YuzuStamina.describeFruit(rarity)} — Click to consume`,
  () => useJournalFruit(rarity)
);

}

  for (const [key, name, hint] of foodCategories) {
    const grid = foodGroups.get(key);
    if (!grid) continue;
    const group = document.createElement('section');
    group.className = 'journal-food-group';
    const title = document.createElement('h4');
    title.textContent = name;
    const description = document.createElement('p');
    description.className = 'journal-food-hint';
    description.textContent = hint;
    group.append(title, description, grid);
    foodContainer.appendChild(group);
  }
  if (!foodGroups.size) {
    const empty = document.createElement('p');
    empty.textContent = 'No food in your inventory.';
    foodContainer.appendChild(empty);
  }

// Keep at least eight inventory slots
  while (container.children.length < 8) {

    const slot = document.createElement('div');

    slot.className = 'inventory-slot empty';

    container.appendChild(slot);
  }

  // Display total weapon capacity

  const weaponCapacity = document.createElement('div');

  weaponCapacity.className = 'inventory-capacity';

  weaponCapacity.textContent =
    `Weapons: ${journalData.weapons.length}/${caps.weapons}`;

  container.prepend(weaponCapacity);
    renderQuestItems();
}
  (() => {
  const button = document.getElementById('fortuneButton');
  const dialog = document.getElementById('fortuneDialog');
  const cards = [...dialog.querySelectorAll('.fortune-card')];
  const result = document.getElementById('fortuneResult');
  const countdown = document.getElementById('fortuneCountdown');
  const close = document.getElementById('fortuneClose');
  const labels = {
    bad: 'Bad Luck',
    normal: 'Normal Luck',
    good: 'Good Luck'
  };
  const symbols = {
    bad: '☾',
    normal: '✦',
    good: '☀'
  };
  let timer = null;
  let selectedCard = 1;
  function render() {
    const status = YuzuFortune.getStatus(journalData.fortune);
    cards.forEach((card, index) => {
      const revealed = status.active && index === status.cardIndex;
      card.disabled = status.active;
      card.textContent = revealed ? symbols[status.result] : '?';
      if (revealed) {
        card.dataset.result = status.result;
      } else {
        delete card.dataset.result;
      }
    });
    if (!status.active) {
      delete result.dataset.result;
      result.textContent = 'Choose your fortune!';
      countdown.textContent = '';
      return;
    }
    result.dataset.result = status.result;
    result.textContent = labels[status.result];
    const seconds = Math.ceil(status.remainingMs / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    const remaining = seconds % 60;
    const time = [hours, minutes, remaining]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
    countdown.textContent = `Next fortune in ${time}`;
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', () => {
      const drawn = YuzuFortune.draw(journalData.fortune);
      if (!drawn.success) return;
         const updated = {
        ...journalData,
        fortune: {
          ...drawn.fortune,
          cardIndex: index
        }
      };
      try {
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
        journalData = updated;
        render();
      } catch (error) {
        console.error('Could not save fortune:', error);
        result.textContent = 'Could not save your fortune. Please try again.';
      }
    });
  });
  button.addEventListener('click', () => {
    if (dialog.open) return;
    render();
    dialog.showModal();
    clearInterval(timer);
    timer = setInterval(render, 1000);
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    clearInterval(timer);
    timer = null;
  });
})();
// Title-screen music follows the menu state and shared music settings.
// Initial autoplay may be blocked; retry on ordinary menu interactions.
function updateMainMenuBgm() {
  const track = $('mainMenuBgm');
  if (!track) return;
  track.volume = YuzuMainMenu.musicGain(.25);
  if (!YuzuMainMenu.isOpen() || !YuzuMainMenu.musicEnabled()) {
    track.pause();
    return;
  }
  if (track.paused) track.play().catch(() => {});
}
window.addEventListener('yuzuyu-audio-settings', updateMainMenuBgm);
document.addEventListener('pointerdown', () => {
  if (YuzuMainMenu.isOpen()) updateMainMenuBgm();
}, {capture:true, passive:true});
document.addEventListener('click', () => {
  if (YuzuMainMenu.isOpen()) updateMainMenuBgm();
}, true);
document.addEventListener('keydown', () => {
  if (YuzuMainMenu.isOpen()) updateMainMenuBgm();
}, true);

// Start the game with the main menu.
function applyMainMenuAudio() {
  bgmEnabled = YuzuMainMenu.musicEnabled();
  soundEffectsEnabled = YuzuMainMenu.effectsEnabled();
  $('bgmToggle').textContent = bgmEnabled ? '♫' : '♪';
  $('seToggle').textContent = soundEffectsEnabled ? '🔊' : '🔇';
  for (const id of ['bgm','shrineBgm','rabbitBgm','forestBgm','dojoBgm','dungeonBgm','bossBgm','blacksmithBgm']) {
    const track = $(id);
    if (track) track.volume = YuzuMainMenu.musicGain(.25);
  }
  prologueBgm.volume = YuzuMainMenu.musicGain(.25);
  gallerySelectSound.volume = YuzuMainMenu.effectsGain(.35);
  $('templeSound').volume = YuzuMainMenu.effectsGain(.5);
  if (woodMaster) woodMaster.gain.value = YuzuMainMenu.effectsGain(1);
  window.dispatchEvent(new Event('yuzuyu-audio-settings'));
}
function pauseForMainMenu() {
  if (typeof YuzuPuzzleFlip !== 'undefined') YuzuPuzzleFlip.cancel();
  stopTimer();
  if (previewPlayer.hasAttribute('src')) stopPreviewMusic();
  for (const id of ['bgm','shrineBgm','rabbitBgm','forestBgm','dojoBgm','dungeonBgm','bossBgm','blacksmithBgm']) $(id)?.pause();
  prologueBgm.pause();
  const player = $('journalPlayer');
  if (player && !player.hidden) { player.removeAttribute('src'); player.hidden=true; }
  journalSongActive=false; journalResumeBgm=false;
}
function resumeFromMainMenu() {
  applyMainMenuAudio();
  if (gardenOverlay.open) updateShrineBgm();
  else if (bgmEnabled) $('bgm').play().catch(()=>{});
  if (started && !solved && !document.hidden && !gardenOverlay.open && !$('gardenJournal').open) startTimer();
  checkDuckStoryUnlocks();
}
YuzuMainMenu.mount({
  ready: () => pictures.length > 0,
  hasLegacyProgress: () => journalData.puzzles > 0 || journalData.shrineIntroSeen === true ||
    YuzuTree.readHP() > 0 || journalData.chapters.length > 0,
  canOpen: () => $('storyIntro').hidden && !$('completionBackdrop').classList.contains('show') && !boardEl.classList.contains('yuzu-finish-animating'),
  onName: name => { playerName=name; if ($('gardenJournal').open) $('journalTitle').textContent=name+"'s Garden Journal"; },
  onOpen: pauseForMainMenu,
  onResume: resumeFromMainMenu,
  onSettings: applyMainMenuAudio,
  onStart: (name,skip) => {
    playerName=name;
    applyMainMenuAudio();
    if (skip) { try{YuzuMainMenu.markPrologue();}catch(_){} resumeFromMainMenu(); }
    else startStoryIntro();
  }
});
if (typeof YuzuPuzzleFocus !== 'undefined') {
  YuzuPuzzleFocus.mount({
    getState: () => ({
      ready: pictures.length > 0,
      size,
      hasNext: current + 1 < pictures.length,
      hasPrevious: current > 0
    }),
    getAudio: () => ({
      music: YuzuMainMenu.musicEnabled(),
      effects: YuzuMainMenu.effectsEnabled()
    }),
    menuOpen: YuzuMainMenu.isOpen,
    canInteract: () => pictures.length > 0 && !hint &&
      $('storyIntro').hidden && !YuzuMainMenu.isOpen() &&
      !document.querySelector('dialog[open]') &&
      !$('completionBackdrop').classList.contains('show') &&
      !boardEl.classList.contains('yuzu-finish-animating'),
    onNext: () => browsePicture(current + 1),
    onPrevious: () => browsePicture(current - 1),
    playSound: playGallerySelectSound
  });
}
updateTreeHealth();
loadPictures();

})();
