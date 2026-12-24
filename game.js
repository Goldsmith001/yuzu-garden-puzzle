(() => {
'use strict';

const $ = id => document.getElementById(id);
const gallerySelectSound = new Audio('./sounds/gallery-click.mp3');
gallerySelectSound.volume = 0.35;

function playGallerySelectSound() {
  gallerySelectSound.currentTime = 0;
  gallerySelectSound.play().catch(() => {});
}
  function playTempleSound() {
  if (!soundEffectsEnabled) return;

  const sound = $('templeSound');
  sound.volume = 0.5;
  sound.currentTime = 0;

  sound.play().catch(error => {
    console.error('Temple sound error:', error);
  });
}
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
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
let playerName = '';
let bgmEnabled = true;
  // Sacred Yuzu Tree - HP restoration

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

function loadLevelProgress() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(LEVEL_PROGRESS_KEY)
    ) || {};

    return {
      3: Math.max(0, Math.min(pictures.length - 1, Number(saved[3]) || 0)),
      4: Math.max(0, Math.min(pictures.length - 1, Number(saved[4]) || 0)),
      5: Math.max(0, Math.min(pictures.length - 1, Number(saved[5]) || 0))
    };
  } catch (error) {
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
  const nextLevel = current + 1;

  if (
    nextLevel < pictures.length &&
    nextLevel > getUnlockedLevelIndex()
  ) {
    levelProgress[size] = nextLevel;
    saveLevelProgress();
    drawGallery();
    return true;
  }

  return false;
}

function updateLevelNavigation() {
  $('previous').disabled = current <= 0;
  $('next').disabled =
    current >= getUnlockedLevelIndex() ||
    current >= pictures.length - 1;
}
let soundEffectsEnabled = true;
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
      b.title = locked
        ? 'Locked level'
        : labels[p.name] || p.name;

      const im = document.createElement('img');
      im.loading = 'lazy';
      im.decoding = 'async';
      im.src = p.url;
      im.alt = locked ? 'Locked level' : b.title;

      b.appendChild(im);

      if (locked) {
        b.disabled = true;

        const lock = document.createElement('span');
        lock.className = 'thumb-lock';
        lock.textContent = '🔒';
        b.appendChild(lock);
      } else {
        b.addEventListener('click', () => {
          playGallerySelectSound();
          selectPicture(index);
        });
      }
    } else {
      b.disabled = true;
      b.setAttribute('aria-label', 'Empty gallery slot');
      b.title = 'Empty gallery slot';
    }
    galleryEl.appendChild(b);
  }

  updateLevelNavigation();
}

const welcomeEl = $('welcome');
const playerNameInput = $('playerName');
const enterButton = $('enterGame');

function enterGarden() {
  playGallerySelectSound();

  const name = playerNameInput.value.trim();

  if (!name) {
    alert('Please enter a nickname!');
    return;
  }

  playerName = name;
  sessionStorage.setItem('yuzuyuPlayerName', playerName);

  $('bgm').pause();

  welcomeEl.style.display = 'none';
  startStoryIntro();
}
enterButton.addEventListener('click', enterGarden);

playerNameInput.addEventListener('keydown', function(event) {
  if (event.key === 'Enter') {
    enterGarden();
  }
});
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
    text: 'An elderly shrine keeper once told you that as long as someone remembered the tree, its light would never truly disappear. Eventually, your family moved away. Years passed, and your childhood promise faded into memory.'
  },

  {
    chapter: 'Prologue III — The Mysterious Letter',
    speaker: 'Koharu’s Letter',
    image: 'assets/intro/prologue-2.webp',
    text: 'Dear {playerName}, I hope you still remember our little town. A terrible storm has changed everything. The Sacred Yuzu Tree has fallen, and most people have abandoned the shrine.'
  },

  {
    chapter: 'Prologue IV — A Spark of Hope',
    speaker: 'Koharu’s Letter',
    image: 'assets/intro/prologue-2.webp',
    text: 'While praying beside the broken wood, I saw a faint golden light. I found your name in an old book of childhood prayers. Long ago, you promised to return someday. Perhaps that day has finally come. — Koharu'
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

// Original introduction

function startStoryIntro() {
  activeStoryPages = storyPages;
  storyPage = 0;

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

  const music = $('shrineBgm');
  music.volume = 0.25;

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

  const bgm = $('bgm');
  bgm.volume = 0.25;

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

const labels = {
  '001.webp': 'Spring at School',
  '002.webp': 'Telescope Dreams',
  '003.webp': 'Garden Evening',
  '004.webp': 'Autumn Picnic',
  '005.webp': 'Winter Lights',
  '006.webp': 'Town Walk',
  '007.webp': 'Forest Friends',
  '008.webp': 'Flower Stage',
  '009.webp': 'Garden Rest',
  '010.webp': 'Piano Room',
  '011.webp': 'Underwater City',
  '012.webp': 'Skybound Steampunk',
  '013.webp': 'Desert Journey',
  '014.webp': 'Rainy Town',
  '015.webp': 'Crystal Lava',
  '016.webp': 'Dinosaur Expo',
  '017.webp': 'Last Train',
  '018.webp': 'Lantern Festival',
    '019.webp': 'The Castle of Yuzu Dawn',
  '020.webp': 'Safari at Golden Hour',
  '021.webp': 'The Library of Floating Pages',
  '022.webp': 'Yuzuyu’s Carnival Evening',
  '023.webp': 'The Kingdom Above the Clouds',
  '024.webp': 'The Luminous Botanical Lab',
  '025.webp': 'Moonlit Masquerade on the Canal',
  '026.webp': 'The Whimsical Traveling Carnival',
  '027.webp': 'The Crystal Cavern Secret',
  '028.webp': 'The Grand Golden Hotel',
  '029.webp': 'The Lost Valley of Dinosaurs',
  '030.webp': 'The Enchanted Candy Kingdom',
  '031.webp': 'The Cathedral of a Thousand Colors',
  '032.webp': 'A Peaceful Onsen Evening',
  '033.webp': 'The Heart of the Clockwork Engine',
  '034.webp': 'Yuzuyu’s Royal Bakery',
  '035.webp': 'The Forgotten Coral Desert',
  '036.webp': 'The Tower of Eternal Time',
    '037.webp': 'Yuzuyu’s Claybound Dreams',
  '038.webp': 'Wings in the Glasshouse',
  '039.webp': 'The Lost Temple of Yuzu',
  '040.webp': 'Yuzuyu’s Golden Victory',
  '041.webp': 'Sunset at the Starlight Diner',
  '042.webp': 'The Little Toymaker',
  '043.webp': 'Bell of the Mountain Monastery',
  '044.webp': 'Yuzuyu’s Blooming Atelier',
'045.webp': 'The Last Train Home',
'046.webp': 'A Cup of Christmas at Yuzuyu Market',
'047.webp': 'The Gingerbread Bunny Workshop',
'048.webp': 'The Christmas Gift Factory',
'049.webp': 'The Nutcracker’s Winter Ballroom',
'050.webp': 'The Crystal Ice Festival',
'051.webp': 'The Chapel of Christmas Stars',
'052.webp': 'Yuzuyu’s Christmas Cabin',
'053.webp': 'The Reindeer Keeper’s Christmas Eve',
'054.webp': 'Gifts Beneath the Northern Lights'
  
};
  
const puzzleSongs = {
  '001.webp':
    'https://mega.nz/embed/1MoilDCb#vsCoqXCkSmrTSzwGaz6Uvh2KctFynUryeMY3NTGgvbU!1v1c',

  '002.webp':
    'https://mega.nz/embed/hNZXmbaJ#lMv-l0qxVgl5kB--GnCTCRzw02O-ikHYZ61MuyAbaz8!1v1c',

  '003.webp':
    'https://mega.nz/embed/sRpykBoJ#ReqPM9-npEqgTHW8FxA-tVLYVLpQvcMgghrw8ajHHGc!1v1c',

  '004.webp':
    'https://mega.nz/embed/xMZkmQTB#7VGRz96JeIel3DSq3ME72BjQrt3BGLl-ZyEyQ2jB0nM!1v1c',

  '005.webp':
    'https://mega.nz/embed/oRY1xTxZ#s9yAbu4BX7JZNrmDm-aODyEyzXC7rjzehKngns1KoIg!1v1c',

  '006.webp':
    'https://mega.nz/embed/IBBDADLY#cnSBTo7L2PGLHowz1-Scz5zDgkdh2-xdKDOdH6KGv3o!1v1c',

  '007.webp':
    'https://mega.nz/embed/cJgwTK7K#XbqKj-0PpuEDvGk2mbDuIpxiKOTHlzUtZOEwEvcIWc4!1v1c',

  '008.webp':
    'https://mega.nz/embed/EZA0nSgI#s6pI9j0B04H2JrtTjYNkQUQQAp2kdaaTLnWZ-WtLJCw!1v1c',

  '009.webp':
    'https://mega.nz/embed/1MRQhaYS#vTBDf_5Msy_9mhsDv3mYLhytUV9ZkvvRkE7h0VKXpZc!1v1c',

  '010.webp':
    'https://mega.nz/embed/0MR3mSQT#cJCxSjdo0MP_QQGMLZ6PmHMDTSALuSHdqMP9uZrlNbE!1v1c',

  '011.webp':
    'https://mega.nz/embed/lcZ3ASQK#krfMFt-i9RPRnsszh46XhIc0SsKFKc8uWEDDc08Iwuw!1v1c',

  '012.webp':
    'https://mega.nz/embed/hNx20ZKQ#P-0px4qVP37WTGTvKyxiUQXUfFOgIyKoqrXl1reWzZY!1v1c',

  '013.webp':
    'https://mega.nz/embed/tdAkSb5Y#z2FV-YdMooKrVEq-T-lPitpf52XrOgc31gb-7yMNNWE!1v1c',

  '014.webp':
    'https://mega.nz/embed/5QhFRTSI#fCOBH9eC93qRxP43qoY9JpLljK0x35E0eEVzv6SvJwY!1v1c',

  '015.webp':
    'https://mega.nz/embed/IcRwSYZY#oyqNokdUFnY1njyU-a7oxpvmPPM-s8gOdF7PZlwbOl8!1v1c',

  '016.webp':
    'https://mega.nz/embed/QVR1gDzR#BF_gg8ayvalfsjsko_bytNvhXfVpcR8QB9QBLIRb1nU!1v1c',

  '017.webp':
    'https://mega.nz/embed/kZwjyKyY#dWRk42FkniCK0wiQy5Sij0GRbnBjRJWZgRDb_OBXYKE!1v1c',

  '018.webp':
    'https://mega.nz/embed/9QwE1BTB#oKInumOG6uwD5K_Gi-efoPzOkuKmW4IUajmF80wXz14!1v1c',
    
  '019.webp':
    'https://mega.nz/embed/UR4wEBCa#pzrBWvHg2R33TuubsnNF7oo2kd460QnOiYsJ4Xum8hM!1v1c',

  '020.webp':
    'https://mega.nz/embed/NRQFyYqI#y-3HKNzpfjeQiEDpyGd5VHWSXM4c9gre3-BbtiVf5-Q!1v1c',

  '021.webp':
    'https://mega.nz/embed/1BZ0BASQ#pn2p28qBjwLqd_PwJYSbOySXV9UVHx9rivKMTQanwpw!1v1c',

  '022.webp':
    'https://mega.nz/embed/ZRxknJxa#0bCDETf-rtBcElbTTtm7NejKjF2_zNiQGQVqaId0cT8!1v1c',

  '023.webp':
    'https://mega.nz/embed/hRJmxSAa#_67lZF71GDFdPkuJl7sPDjRa6ChoVS70b2Ki3h3sWT4!1v1c',

  '024.webp':
    'https://mega.nz/embed/NJhQTLya#gRh_XmxMK0d697RvFetEfzkkeyAEqalKa8EL0_aEt_c!1v1c',

  '025.webp':
    'https://mega.nz/embed/NcAUyBwJ#ncCgQzEV_wkorf93XkkCDOS2aamUZM5EQ61xLQZSxEA!1v1c',

  '026.webp':
    'https://mega.nz/embed/8ZoCmSaL#VQ4yLvbBXlAT8B3ESoCXbMji0ycfgGywML_H8A0afJE!1v1c',

  '027.webp':
    'https://mega.nz/embed/NZhmQbyT#gzxFc0t7fgj75ene_JzVNMUBFJBufQZjKCJVVs8ftaA!1v1c',
  
  '028.webp':
    'https://mega.nz/embed/tNYHkYRJ#r3e08oRP9lKn7OBclmkfmcn3egvfIWIxGL4g8nTbHss!1v1c',

  '029.webp':
    'https://mega.nz/embed/hVAUQTYK#AIbhL2TvN4wPCEH6SVjcRIskr_XHmAGEVrxcNpRnGDU!1v1c',

  '030.webp':
    'https://mega.nz/embed/cMxVVIzQ#yi2vdueM-1stnIlRCRsa16TEWVgDvRMJWarOB98ribw!1v1c',

  '031.webp':
    'https://mega.nz/embed/9RIQkJhb#fN-DwCeLThI89EJCYyOT6lGYg2fctbwwwatTLGT3IfM!1v1c',

  '032.webp':
    'https://mega.nz/embed/cEp1ga4R#X3gdtLoT28b2WPUwStxqwClFurixvphnh4t1b70xunI!1v1c',

  '033.webp':
    'https://mega.nz/embed/pZQhUA4Q#YI3fyARW6HxkEHsyMP7eNEd6F5R8b6Aw5GDxgsVIYl8!1v1c',

  '034.webp':
    'https://mega.nz/embed/NAQHABjD#DaU-Caeq8Vwx8WdNPEtZyOdnJKmodT7wrCJ__D_1oxU!1v1c',

  '035.webp':
    'https://mega.nz/embed/QYJ0WYYC#9g4d1Gy3O6VXV6ZAJh54lEPJrhi6IkZWqb02HahkwqA!1v1c',

  '036.webp':
    'https://mega.nz/embed/xUgQGIqD#2ynJcsulfTgoHksTBPG4FJdu3CY1Mm6LaKGhLVNUJTM!1v1c',
    '037.webp':
    'https://mega.nz/embed/4ZRgyZaY#50Sb0ZpUiXfq9BhZd328eB45Cl4kJioOMtv0Dg92T3Q!1v1c',

  '038.webp':
    'https://mega.nz/embed/xUpAAZ5Q#RlWbNdF8NAgqDz3ghAkhJ_y26gtX7eoInlfxFxw1H20!1v1c',

  '039.webp':
    'https://mega.nz/embed/VJIC3BZC#oQpBf8Sz6WqcEqZlA5D5bQkOiV8B-E8BZJ5fN1N3YQ8!1v1c',

  '040.webp':
    'https://mega.nz/embed/dFRHwayD#yGYb6GmncdvGjJ3ig4lTyStXMmACxwCDsne_xnC9Bg8!1v1c',

  '041.webp':
    'https://mega.nz/embed/EFxAibyB#kwID2Ls-kuOVkrL2qseoIA4vqBBlZEKv60kiGxIEazA!1v1c',

  '042.webp':
    'https://mega.nz/embed/JNB3XLjK#2I2fzSmpWud04C1KDF8_RqtIqojzm347rq5tebYS6as!1v1c',

  '043.webp':
    'https://mega.nz/embed/tJ53mCxB#ZqPf9s3UL6ptC3wDTLgoZetO-5hymJmoUq3fy9HPfwA!1v1c',

  '044.webp':
    'https://mega.nz/embed/wEI21ZrI#5wlIOHQ-RNOIw5OWfIrk8H4U4aLuMSxLJ0Alwr41BPQ!1v1c',

  '045.webp':
  'https://mega.nz/embed/lQIk0YJL#ep_AXuBItPHiBprmbUpVnYLKyNTUpnd_Qw_yBtpAenU!1v1c',

'046.webp':
  'https://mega.nz/embed/sYBECSoA#m3UgLmenUaAO3ggjdEP6AjVd45v6_Qy1ZicZ8OYV_tM!1v1c',

'047.webp':
  'https://mega.nz/embed/RZgG1LzR#U0hldv5r3DyGehOfnL_EqXxIo_rqk27mBvabcgBtCfg!1v1c',

'048.webp':
  'https://mega.nz/embed/FN43lQoD#owun4Q09D1tk15PR7SxDZMBEuWTW4pI7C7YbcsZvczM!1v1c',

'049.webp':
  'https://mega.nz/embed/EYx2zBAK#pWF11OcfEZtrWup37x-gxanEOTznj5hMjJsQZr0ajOY!1v1c',

  '050.webp':
  'https://mega.nz/embed/pdZEHZwD#qu6ey1baeyhLGvBDbfqu8S3xFtQ7CdoC_JwQwFa9io4!1v1c',

'051.webp':
  'https://mega.nz/embed/AIp3zIwA#DmzlsNxbMHgYRgkRrigmO-bd-rSF3otbx60mDTy8vdk!1v1c',

'052.webp':
  'https://mega.nz/embed/ZFwkCC5Y#sFK_7CWHoZmqQKn0fCRubkY9WfspFpAJr2tnOEUAmlc!1v1c',

'053.webp':
  'https://mega.nz/embed/gNZ3WKJJ#Bzx8m2kbJqMN1U7nKONTdD5dUtSW9fY3hx-Bd8_dqTc!1v1c',

'054.webp':
  'https://mega.nz/embed/dZ5y0CSb#T7LzWpdKvAdRdaU9coUBBe0X7k7llJ3Yc7p7LbAXnPk!1v1c'
};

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
  boardEl.style.gridTemplateColumns =
    `repeat(${size}, minmax(0, 1fr))`;
  boardEl.style.gridTemplateRows =
    `repeat(${size}, minmax(0, 1fr))`;

  if (!pictures.length) {
    boardEl.innerHTML = '';
    return;
  }

  const src = pictures[current].url;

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

async function playWoodPush() {
  if (!soundEffectsEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  if (!woodAudioContext) {
    woodAudioContext = new AudioContext();
  }

  const ctx = woodAudioContext;
  if (ctx.state === 'suspended') await ctx.resume();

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
  thunkGain.connect(ctx.destination);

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
  scrapeGain.connect(ctx.destination);

  noise.start(now);
}
function moveTile(i) {
  if (hint || solved || !pictures.length) return;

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

  const restoredHP = restoreTreeHP();

const unlockedNext = unlockNextLevel();
const rewards = recordJournalCompletion(restoredHP);

showCompletionPopup(restoredHP, rewards);
    clearInterval(timer);
  timer = null;

$('status').textContent =
  `Puzzle Completed! 🌸 +${restoredHP} HP`;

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
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.08);
  }
}

function shuffle() {
  if (!pictures.length) return;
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

  tiles = Array.from(
    { length: size * size },
    (_, i) => (i + 1) % (size * size)
  );

  solved = true;
  hint = false;
  setPreview(false);
  resetStats();
  drawBoard();

  $('status').textContent = 'Shuffle Puzzle';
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
      b.title = locked
        ? 'Locked level'
        : labels[p.name] || p.name;

      const im = document.createElement('img');
      im.loading = 'lazy';
      im.decoding = 'async';
      im.src = p.url;
      im.alt = locked ? 'Locked level' : b.title;

      b.appendChild(im);

      if (locked) {
        b.disabled = true;

        const lock = document.createElement('span');
        lock.className = 'thumb-lock';
        lock.textContent = '🔒';
        b.appendChild(lock);
      } else {
        b.addEventListener('click', () => {
          playGallerySelectSound();
          selectPicture(index);
        });
      }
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
function selectPicture(i) {
  if (
    !pictures.length ||
    i < 0 ||
    i >= pictures.length ||
    !isLevelUnlocked(i)
  ) return;

  current = i;
  galleryPage = Math.floor(current / 9);

  const nextImage = new Image();
  nextImage.src = pictures[current].url;

  preview.src = pictures[current].url;

  drawGallery();
  newBoard();
}

async function loadPictures() {
  try {
    let data;

    try {
      const r = await fetch('./pictures/', { cache: 'no-store' });
      if (r.ok) data = await r.json();
    } catch (e) {}

    if (!data) {
      const r = await fetch('./pictures.json', { cache: 'no-store' });

      if (!r.ok) throw Error('pictures.json not found');

      data = await r.json();
    }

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
  const { error } = await supabaseClient
    .from('scores')
    .insert({
      player_name: playerName,
      puzzle_id: pictures[current].name,
      completion_time_ms: seconds * 1000,
      moves: moves,
      board_size: size
    });

  if (error) {
    console.error('Score submission failed:', error);
  } else {
    loadLeaderboard();
  }
}

async function loadLeaderboard() {
  const selectedSize = Number($('leaderboardSize').value);
  const selectedPuzzle = $('leaderboardPuzzle').value;
  let query = supabaseClient
  .from('scores')
  .select('*')
  .eq('board_size', selectedSize);

if (selectedPuzzle) {
  query = query.eq('puzzle_id', selectedPuzzle);
}

const { data, error } = await query
  .order('completion_time_ms', { ascending: true })
  .order('moves', { ascending: true })
  .limit(10);

  if (error) {
    console.error('Leaderboard error:', error);
    $('leaderboardScores').textContent = 'Could not load scores.';
    return;
  }

  if (!data.length) {
    $('leaderboardScores').textContent = 'No scores yet. Be the first!';
    return;
  }

  $('leaderboardScores').innerHTML = data.map((score, index) => `
    <p>
      ${index + 1}. ${escapeHTML(score.player_name)}
      — ${Math.floor(score.completion_time_ms / 60000)}:${String(Math.floor(score.completion_time_ms / 1000) % 60).padStart(2, '0')}
      — ${score.moves} moves
    </p>
  `).join('');
}

$('leaderboardSize').addEventListener('change', loadLeaderboard);
$('leaderboardPuzzle').addEventListener('change', loadLeaderboard);
  loadLeaderboard();

const leaderboardPanel = $('leaderboard');
const leaderboardToggle = $('leaderboardToggle');
const leaderboardArrow = $('leaderboardArrow');

function openLeaderboard() {
  leaderboardPanel.classList.add('open');
  leaderboardArrow.textContent = '▲';
}

function closeLeaderboard() {
  leaderboardPanel.classList.remove('open');
  leaderboardArrow.textContent = '▼';
}

leaderboardPanel.addEventListener('mouseenter', openLeaderboard);
leaderboardPanel.addEventListener('mouseleave', closeLeaderboard);

leaderboardToggle.addEventListener('click', () => {
  playGallerySelectSound();

  if (leaderboardPanel.classList.contains('open')) {
    closeLeaderboard();
  } else {
    openLeaderboard();
  }
});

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
  selectPicture(current - 1);
});

$('next').addEventListener('click', () => {
  playGallerySelectSound();
  selectPicture(current + 1);
});
function updatePuzzleBackground() {
  const background = {
    3: 'assets/3x3%20bcg.png',
    4: 'assets/4x4%20bcg.png',
    5: 'assets/5x5%20bcg.png'
  };

  document.querySelector('.scene').style.backgroundImage =
    `url("${background[size]}")`;
}
  updatePuzzleBackground();

  document.querySelectorAll('[data-size]').forEach(btn =>
  btn.addEventListener('click', () => {
    playGallerySelectSound();

    document.querySelectorAll('[data-size]').forEach(b =>
      b.classList.toggle('active', b === btn)
    );

    size = Number(btn.dataset.size);

    // Keep the selected level within this size's unlocked progress.
    current = Math.min(current, getUnlockedLevelIndex());
    galleryPage = Math.floor(current / 9);

    if (pictures.length) {
      preview.src = pictures[current].url;
      drawGallery();
    }

    newBoard();
    updatePuzzleBackground();
  })
);
    function preloadPuzzleBackgrounds() {
  const images = [
    'assets/3x3%20bcg.png',
    'assets/4x4%20bcg.png',
    'assets/5x5%20bcg.png'
  ];

  images.forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

preloadPuzzleBackgrounds();
updatePuzzleBackground();
// Preview controls
function setPreview(show) {
  hint = show;

  if (show && pictures.length) {
    $('previewTitle').textContent =
      labels[pictures[current].name] || pictures[current].name;
  }

  $('previewContainer').style.display = show ? 'block' : 'none';
  $('previewBackdrop').style.display = show ? 'block' : 'none';
}

document.addEventListener('keydown', e => {
  if ($('gardenOverlay').open) return;
  if (e.target.matches('input, textarea')) return;

  if (e.key.toLowerCase() === 'h' && pictures.length) {
    playGallerySelectSound();
    setPreview(!hint);
  }

  if (e.key === 'Escape' && hint) {
    playGallerySelectSound();
    setPreview(false);
  }

  if (e.key === 'ArrowLeft' && pictures.length) {
    e.preventDefault();
    playGallerySelectSound();
    selectPicture(current - 1);
  }

  if (e.key === 'ArrowRight' && pictures.length) {
    e.preventDefault();
    playGallerySelectSound();
    selectPicture(current + 1);
  }
});

$('previewButton').addEventListener('click', () => {
  if (pictures.length) {
    playGallerySelectSound();
    setPreview(!hint);
  }
});
$('previewBackdrop').addEventListener('click', () => {
  if (hint) {
    playGallerySelectSound();
    setPreview(false);
  }
});

// About popup
$('aboutButton').addEventListener('click', () => {
  playGallerySelectSound();
  $('aboutBackdrop').classList.add('show');
});

$('aboutClose').addEventListener('click', () => {
  $('aboutBackdrop').classList.remove('show');
});

$('aboutBackdrop').addEventListener('click', e => {
  if (e.target === $('aboutBackdrop')) {
    $('aboutBackdrop').classList.remove('show');
  }
});

// Fullscreen toggle
const fullscreenButton = $('fullscreenButton');
const gameScene = document.querySelector('.scene');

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
function showCompletionPopup(restoredHP, rewards = {}) {
  const fullNotice = $('completionInventoryFull');

const fullItems = rewards.inventoryFull || [];

fullNotice.hidden = fullItems.length === 0;

fullNotice.textContent = fullItems.length
  ? `Koharu: Our inventory is full! We couldn't carry: ${fullItems.join(', ')}.`
  : '';
  const picture = pictures[current];
  const song = puzzleSongs[picture.name];
const { keyDropped, weapon, fruit, carrot, light } = rewards;

$('completionImage').src = picture.url;

$('completionTitle').textContent =
  labels[picture.name] || 'Beautifully done!';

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
    `Restores ${grade.healing} HP`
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

container.hidden = !weapon && !fruit && !carrot && !light;

  $('completionDialogue').textContent = light
  ? '“A light for our journey! Keep it safe. The chambers below are far too dark to explore without one.”'
  : '“May the blessings of Yuzuyu guide your journey.”';

$('completionPlayer').style.display = 'none';
$('completionPlayer').src = '';

$('completionPlay').style.display =
  song ? 'inline-block' : 'none';

$('completionBackdrop').classList.add('show');

}

$('completionPlay').addEventListener('click', () => {
  const song = puzzleSongs[pictures[current].name];

  if (!song) return;

  $('completionPlayer').src = song;
  $('completionPlayer').style.display = 'block';
  $('completionPlay').style.display = 'none';
});

$('completionClose').addEventListener('click', () => {
  $('completionPlayer').src = '';
  $('completionPlayer').style.display = 'none';
  $('completionPlay').style.display = 'inline-block';
  $('completionBackdrop').classList.remove('show');
    checkDuckStoryUnlocks();
});
$('bgmToggle').addEventListener('click', () => {
  bgmEnabled = !bgmEnabled;

  if (bgmEnabled) {
    $('bgm').play().catch(() => {});
    $('bgmToggle').textContent = '♫';
  } else {
    $('bgm').pause();
    $('bgmToggle').textContent = '♪';
  }
});
  $('seToggle').addEventListener('click', () => {
  soundEffectsEnabled = !soundEffectsEnabled;

  $('seToggle').textContent =
    soundEffectsEnabled ? '🔊' : '🔇';
});
  
  // Sacred Garden navigation

const gardenOverlay = $('gardenOverlay');
const gardenFrame = $('gardenFrame');
let resumePuzzleBgm = false;
function updateShrineBgm() {

  const tracks = {
    'garden.html': $('shrineBgm'),
    'rabbit.html': $('rabbitBgm'),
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
  'battle2.html': 'battle.html',
  'battle3.html': 'battle.html'
};

const currentPage =
  musicPages[pageName] || pageName;

  // Pause music from all inactive locations

  for (const [page, music] of Object.entries(tracks)) {

    if (!music) continue;

    music.volume = 0.25;

    if (
      !gardenOverlay.open ||
      !bgmEnabled ||
      page !== currentPage
    ) {
      music.pause();
    }
  }

  // Play music for the current location

  const activeMusic = tracks[currentPage];

  if (gardenOverlay.open && bgmEnabled && activeMusic) {
    activeMusic.play().catch(() => {});
  }

}
function openGarden() {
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

// Receive Return to Puzzle message

window.addEventListener('message', event => {
  if (
    event.origin === window.location.origin &&
    event.source === gardenFrame.contentWindow &&
    event.data?.type === 'closeGarden'
  ) {
    closeGarden();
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
  rabbitName: typeof saved.rabbitName === 'string'
    ? saved.rabbitName.trim().slice(0, 20)
    : '',

  rabbitRescued: saved.rabbitRescued === true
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
shigureIntroSeen: false,
shigureVictorySeen: false,
shigureBattleEffect: null,
awakeningTalisman: false,
  bossIntroSeen: false,
  bossVictorySeen: false,
gakuroReward: null,
  milestones: {}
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
            chapter => [1, 2, 3, 4].includes(chapter)
            )
          )]
        : [],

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

  if (picture &&
      !journalData.illustrations.includes(picture)) {
    journalData.illustrations.push(picture);
  }

  const caps = YuzuItems.inventoryCaps;

  // Sacred Key drop chances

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

  // Roll item rewards

  const rolled = YuzuItems.rollRewards(size);

  const rewards = {
    keyDropped,
    weapon: null,
    fruit: null,
    carrot: false,
    light: null,
    inventoryFull: []
  };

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

for (const chapterNumber of [1, 2, 3, 4]) {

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

function renderDuckJournal() {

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

  for (const picture of collected) {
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
  
  if (journalData.dojoTraining?.knightUnlocked) {
    const details = document.createElement('details');
    const heading = document.createElement('summary');
    heading.textContent = 'The Chronicles of the Shining Knight — Chapter I: An Unexpected Guest';
    details.appendChild(heading);

    let lastImage = '';

    for (const page of YuzuDojo.knightStoryPages()) {
      if (page.image !== lastImage) {
        const title = document.createElement('h4');
        title.textContent = page.title;

        const image = document.createElement('img');
        image.src = page.image;
        image.alt = page.title;
        image.loading = 'lazy';

        details.append(title, image);
        lastImage = page.image;
      }

      const text = document.createElement('p');
      text.style.whiteSpace = 'pre-wrap';
      text.textContent = (page.speaker === 'Narrator' ? '' : page.speaker + ': ') +
        page.text.replaceAll('{playerName}', () => playerName || 'Traveler');

      details.appendChild(text);
    }

    container.appendChild(details);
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

  const container = $('journalDungeonStats');

  if (!container) return;

  const dungeons = [
    { level: 1, name: 'Gakuro', key: 'bossHP', maxHP: 1000 },
    { level: 2, name: 'Shigure', key: 'shigureHP', maxHP: 2000 },
    { level: 3, name: 'Kagari', key: 'kagariHP', maxHP: 3000 }
  ];

  const treeLevel = YuzuTree.getProgress().level;

  container.innerHTML = dungeons.map(dungeon => {

    const level = dungeon.level;

    const hp = journalData[dungeon.key] ?? dungeon.maxHP;

    const stateKey = level === 1
      ? 'exploration'
      : `dungeon${level}Exploration`;

    const state = YuzuExploration.normalize(
      journalData[stateKey], level
    );

    const total = YuzuExploration.getTotalTime(level);

    const elapsed = state.startedAt && state.endsAt
      ? Math.max(0,
          Math.min(Date.now(), state.endsAt) - state.startedAt
        )
      : 0;

    const remaining = Math.max(0, state.remainingMs - elapsed);

    const percentage = Math.floor(
      Math.max(0, Math.min(100, (1 - remaining / total) * 100))
    );

    const gateKey = level === 1
      ? 'dungeonGateUnlocked'
      : `dungeon${level}GateUnlocked`;

    const status = hp === 0
      ? '✓ Guardian purified'
      : treeLevel < level
        ? '🔒 Undiscovered'
        : !journalData[gateKey]
          ? '🔒 Gate sealed'
          : 'Guardian undefeated';

    return `
      <div class="dungeon-stat-card">

        <strong>Dungeon ${['I', 'II', 'III'][level - 1]}
          — ${dungeon.name}</strong>

        <p>${status}</p>

        <small>Exploration: ${percentage}%</small>

        <div class="dungeon-stat-track">
          <div style="width:${percentage}%"></div>
        </div>

        <small>Guardian HP: ${hp} / ${dungeon.maxHP}</small>

      </div>
    `;

  }).join('') + `

    <div class="dungeon-stat-card locked">
      🔒 Dungeon IV — Undiscovered
    </div>

    <div class="dungeon-stat-card locked">
      🔒 Dungeon V — Undiscovered
    </div>

  `;
}
function updateJournal() {
  renderDungeonStats();
  renderDuckJournal();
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

      playerName: playerName,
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
      save.treeHP > 600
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
      JOURNAL_KEY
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
        chapter => [1, 2, 3, 4].includes(chapter)
        )
      )]
    : [],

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

  const status = $('journalInventoryStatus');
  const grade = YuzuItems.grades[rarity];

  const count = journalData.fruits[rarity] || 0;

  if (!grade || count < 1) {
    status.textContent = 'No fruit available.';
    return;
  }

  if (journalData.playerHP >= 100) {
    status.textContent =
      'Koharu: Yuzuyu is already at full health!';
    return;
  }

  const restoredHP = Math.min(
    100 - journalData.playerHP,
    grade.healing
  );

  const updatedJournal = {
    ...journalData,

    playerHP: journalData.playerHP + restoredHP,

    fruits: {
      ...journalData.fruits,
      [rarity]: count - 1
    }
  };

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(updatedJournal)
    );

    journalData = updatedJournal;

    renderJournalInventory();

    status.textContent =
      `Koharu: Yuzuyu recovered ${restoredHP} HP!`;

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
  // =============================================
// SACRED WORKSHOP
// =============================================

function craftWorkshopRecipe(recipeId) {

  const status = $('workshopStatus');

  const result = YuzuCrafting.craft(
    journalData,
    recipeId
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

    console.error('Crafting save failed:', error);

    status.textContent =
      'Crafting failed. No ingredients were consumed.';

    return;
  }

  renderJournalInventory();

  status.textContent = result.message;

}

  // Fusion keeps its selected grade while the journal is refreshed.
  let workshopView = 'recipes';
  let fusionGrade = 'common';
  let lastFusionReward = null;

  function renderFusionCauldron(container, createSlot, createOperator) {
    const section = document.createElement('div');
    section.className = 'workshop-group fusion-cauldron';

    const heading = document.createElement('h4');
    heading.textContent = '⚗️ Sacred Fusion Cauldron';
    section.appendChild(heading);
    container.appendChild(section);

    if (typeof YuzuCrafting.fusionOptions !== 'function' ||
        typeof YuzuCrafting.fuse !== 'function') {
      const notice = document.createElement('p');
      notice.textContent = 'Update crafting.js and refresh to unlock fusion.';
      section.appendChild(notice);
      return;
    }

    const instructions = document.createElement('p');
    instructions.className = 'fusion-description';
    instructions.textContent =
      'Combine any three raw mushrooms, Yuzu fruits or full-durability, uncoated weapons of the same grade. Receive one random item of a higher grade.';
    section.appendChild(instructions);

    const gradeLabel = document.createElement('label');
    gradeLabel.className = 'fusion-grade-label';
    gradeLabel.textContent = 'Ingredient grade';
    const gradeSelect = document.createElement('select');
    gradeSelect.className = 'fusion-select';
    gradeSelect.setAttribute('aria-label', 'Ingredient grade');
    for (const grade of Object.keys(YuzuItems.grades)) {
      if (!YuzuCrafting.fusionOptions(journalData, grade)) continue;
      const option = document.createElement('option');
      option.value = grade;
      option.textContent = grade[0].toUpperCase() + grade.slice(1);
      gradeSelect.appendChild(option);
    }
    gradeSelect.value = fusionGrade;
    gradeLabel.appendChild(gradeSelect);
    section.appendChild(gradeLabel);

    const body = document.createElement('div');
    body.className = 'fusion-body';
    section.appendChild(body);

    function drawGrade() {
      body.replaceChildren();
      const options = YuzuCrafting.fusionOptions(journalData, fusionGrade);
      if (!options) return;

      const grade = YuzuItems.grades[fusionGrade];
      const types = {
        mushrooms: YuzuItems.mushrooms[fusionGrade].name,
        fruits: grade.fruit,
        weapons: grade.weapon
      };
      const selection = ['', '', ''];
      const formula = document.createElement('div');
      formula.className = 'workshop-formula fusion-formula';
      const selectors = [];
      const previews = [];

      for (let i = 0; i < 3; i++) {
        if (i > 0) formula.appendChild(createOperator('+'));
        const ingredient = document.createElement('div');
        ingredient.className = 'fusion-ingredient';
        const preview = document.createElement('div');
        preview.className = 'fusion-preview';
        const select = document.createElement('select');
        select.className = 'fusion-select';
        select.setAttribute('aria-label', `Fusion ingredient ${i + 1}`);
        select.addEventListener('change', () => {
          selection[i] = select.value;
          refresh();
        });
        selectors.push(select);
        previews.push(preview);
        ingredient.append(preview, select);
        formula.appendChild(ingredient);
      }

      const resultArrow = createOperator('↓');
      resultArrow.classList.add('fusion-result-arrow');
      formula.appendChild(resultArrow);
      const output = document.createElement('div');
      output.className = 'fusion-output';

      function drawOutput(reward) {
        const resultSlot = createSlot(
          reward ? reward.name : 'Random higher-grade item',
          1
        );
        if (!reward) {
          resultSlot.querySelector('.workshop-slot-icon').textContent = '❔';
          resultSlot.querySelector('.workshop-slot-info').textContent = 'Guaranteed upgrade';
        }
        const resultLabel = document.createElement('small');
        resultLabel.textContent = reward ? 'Last fusion reward' : 'Possible reward';
        output.replaceChildren(resultSlot, resultLabel);
      }
      drawOutput(lastFusionReward);
      formula.appendChild(output);
      body.appendChild(formula);

      const odds = document.createElement('div');
      odds.className = 'fusion-odds';
      for (const chance of options.chances) {
        const line = document.createElement('div');
        line.className = 'fusion-odds-line';
        const label = document.createElement('span');
        label.textContent = chance.grade[0].toUpperCase() + chance.grade.slice(1);
        label.style.color = YuzuItems.grades[chance.grade].color;
        const track = document.createElement('span');
        track.className = 'fusion-odds-track';
        const fill = document.createElement('span');
        fill.style.width = `${chance.chance}%`;
        fill.style.backgroundColor = YuzuItems.grades[chance.grade].color;
        track.appendChild(fill);
        const value = document.createElement('strong');
        value.textContent = `${chance.chance}%`;
        line.append(label, track, value);
        odds.appendChild(line);
      }
      body.appendChild(odds);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'workshop-craft fusion-button';
      button.textContent = 'Fuse three items';
      const status = document.createElement('p');
      status.className = 'fusion-status';
      status.setAttribute('role', 'status');
      body.append(button, status);

      function refresh() {
        for (let i = 0; i < selectors.length; i++) {
          const select = selectors[i];
          select.replaceChildren();

          const placeholder = document.createElement('option');
          placeholder.value = '';
          placeholder.textContent = 'Select item';
          select.appendChild(placeholder);

          for (const [type, name] of Object.entries(types)) {
            const elsewhere = selection.filter((value, j) => j !== i && value === type).length;
            const available = options.owned[type] - elsewhere;
            const option = document.createElement('option');
            option.value = type;
            option.textContent = `${name} (${Math.max(0, available)})`;
            option.disabled = available <= 0;
            select.appendChild(option);
          }
          select.value = selection[i];

          const preview = previews[i];
          if (selection[i]) {
            preview.replaceChildren(createSlot(types[selection[i]], 1, options.owned[selection[i]]));
          } else {
            const empty = createSlot('Empty slot', 1);
            empty.classList.remove('result');
            empty.querySelector('.workshop-slot-icon').textContent = '+';
            empty.querySelector('.workshop-slot-quantity').textContent = '';
            preview.replaceChildren(empty);
          }
        }
        const selected = selection.filter(Boolean).length;
        if (selected) lastFusionReward = null;
        drawOutput(lastFusionReward);
        button.disabled = selected !== 3;
        status.textContent = selected === 3
          ? 'Ready to fuse. Your three selected ingredients will be consumed.'
          : `${selected}/3 ingredients selected`;
      }

      button.addEventListener('click', () => {
        if (selection.some(value => !value)) return;
        const amounts = { mushrooms: 0, fruits: 0, weapons: 0 };
        for (const type of selection) amounts[type]++;
        const result = YuzuCrafting.fuse(journalData, fusionGrade, amounts);

        if (!result.success) {
          status.textContent = result.message;
          return;
        }
        try {
          localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
          journalData = result.journal;
        } catch (error) {
          console.error('Fusion save failed:', error);
          status.textContent = 'Fusion could not be saved. No ingredients were consumed.';
          return;
        }
        lastFusionReward = result.reward;
        renderJournalInventory();
        $('workshopStatus').textContent = result.message;
      });

      refresh();
    }

    gradeSelect.addEventListener('change', () => {
      fusionGrade = gradeSelect.value;
      lastFusionReward = null;
      drawGrade();
    });
    drawGrade();
  }

  function renderEnchantments(container, createSlot, createOperator) {
    const section = document.createElement('div');
    section.className = 'workshop-group fusion-cauldron enchantment-panel';
    const heading = document.createElement('h4');
    heading.textContent = '✨ Weapon Enchantments';
    const description = document.createElement('p');
    description.className = 'fusion-description';
    description.textContent = 'Apply one ingredient to a usable, uncoated weapon. The coating activates on its next attack. A new coating replaces the active effect; effects never stack.';
    section.append(heading, description);
    container.appendChild(section);

    const stacks = YuzuCrafting.getWeaponStacks(journalData.weapons)
      .filter(stack => !stack.coating && Number.isSafeInteger(stack.uses) && stack.uses > 0);
    const materials = YuzuEnchantments.ingredients(journalData);

    function makeSelect(labelText) {
      const label = document.createElement('label');
      label.className = 'fusion-grade-label enchantment-label';
      label.textContent = labelText;
      const select = document.createElement('select');
      select.className = 'fusion-select';
      select.setAttribute('aria-label', labelText);
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Choose ' + labelText.toLowerCase();
      select.appendChild(placeholder);
      label.appendChild(select);
      section.appendChild(label);
      return select;
    }
    const weapons = makeSelect('Weapon');
    for (const stack of stacks) {
      const option = document.createElement('option');
      const grade = YuzuItems.grades[stack.grade];
      option.value = String(stack.indices[0]);
      option.textContent = `${grade.weapon} · ${stack.uses}/${grade.uses} uses · ×${stack.count}`;
      weapons.appendChild(option);
    }

    const ingredients = makeSelect('Coating ingredient');
    materials.forEach((material, i) => {
      const info = YuzuEnchantments.describe(material.coating);
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = `${info.icon} ${material.name} → ${info.name} (×${material.owned})`;
      option.disabled = material.owned < 1;
      ingredients.appendChild(option);
    });

    const formula = document.createElement('div');
    formula.className = 'workshop-formula enchantment-formula';
    const details = document.createElement('p');
    details.className = 'fusion-status';
    details.setAttribute('role', 'status');
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.className = 'workshop-craft';
    apply.textContent = 'Enchant weapon';
    section.append(formula, details, apply);

    function refresh() {
      const stack = weapons.value === '' ? null : stacks.find(s => s.indices[0] === Number(weapons.value));
      const material = ingredients.value === '' ? null : materials[Number(ingredients.value)];
      const weaponName = stack ? YuzuItems.grades[stack.grade].weapon : 'Choose weapon';
      const info = material ? YuzuEnchantments.describe(material.coating) : null;
      const weaponSlot = createSlot(weaponName, 1, stack?.count ?? 0);
      const ingredientSlot = createSlot(material?.name || 'Choose ingredient', 1, material?.owned ?? 0);
      const resultSlot = createSlot(stack && info ? weaponName : 'Enchanted weapon', 1);
      const resultInfo = resultSlot.querySelector('.workshop-slot-info');
      if (info) {
        resultSlot.querySelector('.workshop-slot-icon').textContent = info.icon;
        resultInfo.textContent = info.detail;
        resultSlot.querySelector('.workshop-slot-name').textContent = info.label + (stack ? ' ' + weaponName : '');
      }
      formula.replaceChildren(weaponSlot, createOperator('+'), ingredientSlot, createOperator('='), resultSlot);
      apply.disabled = !stack || !material || material.owned < 1;
      details.textContent = !stacks.length ? 'No uncoated weapons available.' :
        info ? `${info.label}: ${info.detail}. Activates on the next attack.` :
        'Choose a weapon and a coating ingredient.';
    }

    weapons.addEventListener('change', refresh);
    ingredients.addEventListener('change', refresh);
    apply.addEventListener('click', () => {
      if (apply.disabled) return;
      const material = materials[Number(ingredients.value)];
      const result = YuzuEnchantments.apply(journalData, Number(weapons.value), material.coating);
      if (!result.success) {
        details.textContent = result.message;
        return;
      }
      try {
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
        journalData = result.journal;
      } catch (error) {
        console.error('Enchantment save failed:', error);
        details.textContent = 'Could not save. No ingredient was consumed.';
        return;
      }
      renderJournalInventory();
      $('workshopStatus').textContent = result.message;
      const currentDetails = $('workshopRecipes').querySelector('.enchantment-panel .fusion-status');
      if (currentDetails) currentDetails.textContent = result.message;
    });
    refresh();
  }

function renderWorkshop() {

  const container = $('workshopRecipes');

  if (!container) return;

  container.replaceChildren();

  const recipes = YuzuCrafting.list(journalData);

  // Separate views: only the selected workshop is visible.
  const switcher = document.createElement('div');
  switcher.className = 'workshop-switcher';

  const recipesButton = document.createElement('button');
  recipesButton.type = 'button';
  recipesButton.textContent = '⚒️ Recipes';

  const fusionButton = document.createElement('button');
  fusionButton.type = 'button';
  fusionButton.textContent = '⚗️ Fusion Cauldron';

  const enchantButton = document.createElement('button');
  enchantButton.type = 'button';
  enchantButton.textContent = '✨ Enchantments';
  switcher.classList.add('workshop-switcher-three');
  switcher.append(recipesButton, fusionButton, enchantButton);

  const recipesView = document.createElement('div');
  recipesView.className = 'workshop-view';
  const fusionView = document.createElement('div');
  fusionView.className = 'workshop-view';
  const enchantView = document.createElement('div');
  enchantView.className = 'workshop-view';

  container.append(switcher, recipesView, fusionView, enchantView);

  function switchWorkshopView(view, scroll = false) {
    workshopView = view;
    const entries = [
      ['recipes', recipesView, recipesButton],
      ['fusion', fusionView, fusionButton],
      ['enchant', enchantView, enchantButton]
    ];
    for (const [key, panel, button] of entries) {
      const selected = view === key;
      panel.hidden = !selected;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('active', selected);
    }

    if (scroll) {
      container.scrollIntoView({ block: 'start', inline: 'nearest' });
      const journal = $('gardenJournal');
      if (journal) journal.scrollLeft = 0;
    }
  }

  recipesButton.addEventListener('click', () => switchWorkshopView('recipes', true));
  fusionButton.addEventListener('click', () => switchWorkshopView('fusion', true));
  enchantButton.addEventListener('click', () => switchWorkshopView('enchant', true));


  // Find the correct item icon, color and information

  function getItemVisual(name) {
    for (const item of Object.values(YuzuItems.honey)) {

  if (name === item.name) {

    return {
      icon: '🍯',
      color: item.color,
      info: `-${Math.round(item.reduction * 100)}% DMG · ${item.turns} turns`
    };

  }
}

    for (const grade of Object.values(YuzuItems.grades)) {
      if (name === grade.fruit) {
        return {
          icon: '🍋',
          color: grade.color,
          info: `+${grade.healing} HP`
        };
      }
    }

    for (const light of
      Object.values(YuzuItems.lightSources)) {

      if (name === light.name) {
        return {
          icon: light.icon,
          color: light.color,
          info: `${light.minutes} min`
        };
      }
    }

    for (const mushroom of
      Object.values(YuzuItems.mushrooms)) {

      if (name === `Cooked ${mushroom.name}`) {
        return {
          icon: '🍲',
          color: mushroom.color,
          info: `+${mushroom.cookedHealing} HP`
        };
      }

      if (name === mushroom.name) {
        return {
          icon: '🍄',
          color: mushroom.color,
          info: ''
        };
      }
    }

    for (const grade of
      Object.values(YuzuItems.grades)) {

      if (name.startsWith(grade.weapon)) {
        return {
          icon: '🗡️',
          color: grade.color,
          info: `${grade.damage} DMG · ${grade.uses} uses`
        };
      }
    }

    return {
      icon: '✨',
      color: '#B69A62',
      info: ''
    };
  }

  // Create an individual crafting slot

  function createSlot(name, amount, owned = null) {

    const visual = getItemVisual(name);

    const slot = document.createElement('div');

    slot.className = 'workshop-slot';

    slot.style.setProperty(
      '--slot-color',
      visual.color
    );

    const isResult = owned === null;

    if (isResult) {
      slot.classList.add('result');
    } else if (owned < amount) {
      slot.classList.add('missing');
    }

    const icon = document.createElement('span');
    icon.className = 'workshop-slot-icon';
    icon.textContent = visual.icon;

    const quantity = document.createElement('strong');
    quantity.className = 'workshop-slot-quantity';
    quantity.textContent = `×${amount}`;

    const label = document.createElement('span');
    label.className = 'workshop-slot-name';
    label.textContent = name;

    const info = document.createElement('small');
    info.className = 'workshop-slot-info';

    info.textContent = isResult
      ? visual.info
      : `Owned: ${owned}`;

    slot.append(icon, quantity, label, info);

    return slot;
  }

  // Mathematical symbols between slots

  function createOperator(symbol) {

    const operator = document.createElement('span');

    operator.className = 'workshop-operator';
    operator.textContent = symbol;

    return operator;
  }

  const groups = [
    { category: 'Cooking', title: '🔥 Cooking' },
    { category: 'Lights', title: '🏮 Light Sources' },
    { category: 'Weapons', title: '⚔️ Weapon Upgrades' },
  { category: 'Fruits', title: '🍋 Yuzu Fruit Upgrades' },
{ category: 'Honey', title: '🍯 Sacred Honey Upgrades' }
  ];

  for (const group of groups) {

    const section = document.createElement('div');
    section.className = 'workshop-group';

    const heading = document.createElement('h4');
    heading.textContent = group.title;

    section.appendChild(heading);

    const groupRecipes = recipes.filter(
      recipe => recipe.category === group.category
    );

    for (const recipe of groupRecipes) {

      const row = document.createElement('div');
      row.className = 'workshop-recipe';

      const formula = document.createElement('div');
      formula.className = 'workshop-formula';

      recipe.ingredients.forEach((ingredient, index) => {

        if (index > 0) {
          formula.appendChild(createOperator('+'));
        }

        formula.appendChild(
          createSlot(
            ingredient.name,
            ingredient.amount,
            ingredient.owned
          )
        );
      });

      formula.appendChild(createOperator('='));

      formula.appendChild(
        createSlot(
          recipe.name,
          recipe.output || '1–5'
        )
      );

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'workshop-craft';
      button.disabled = !recipe.available;

      button.textContent = recipe.output > 1
        ? `Craft ×${recipe.output}`
        : 'Craft';

      button.addEventListener('click', () => {
        craftWorkshopRecipe(recipe.id);
      });

      row.append(formula, button);

      if (!recipe.available && recipe.reason) {

        const reason = document.createElement('small');

        reason.className = 'workshop-reason';
        reason.textContent = recipe.reason;

        row.appendChild(reason);
      }

      section.appendChild(row);
    }

    recipesView.appendChild(section);
  }

  renderFusionCauldron(fusionView, createSlot, createOperator);
  renderEnchantments(enchantView, createSlot, createOperator);
  switchWorkshopView(workshopView);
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

  const status = $('journalInventoryStatus');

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
    // Sacred Crystal progress

const crystals = journalData.sacredCrystals;
const crystalGoal = 40000;

$('journalCrystalSection').hidden =
  !journalData.rabbitRescued;

$('journalCrystalText').textContent =
  `Sacred Crystals — ${crystals.toLocaleString('en-US')} / 40,000`;

$('journalCrystalFill').style.width =
  `${Math.min(100, crystals / crystalGoal * 100)}%`;

  container.replaceChildren();
function addItem(icon, name, count, color, description, action = null) {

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

    container.appendChild(item);
  }

  // Sacred Key

  addItem(
    '🔑',
    'Sacred Key',
    `${journalData.sacredKeys}/${caps.sacredKeys}`,
    '#F8E3A5',
    'Unlocks an ancient sacred gate.'
  );

  // Carrots

  addItem(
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

  addItem(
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

  addItem(
    '🍯',
    item.name,
    `${count}/${caps.honey}`,
    item.color,
    `Reduces enemy damage by ${
      Math.round(item.reduction * 100)
    }% for ${item.turns} turns — Used in battle.`
  );

}
// Cooked Mushrooms

for (const [grade, count] of
  Object.entries(journalData.cookedMushrooms)) {

  if (count < 1) continue;

  const mushroom = YuzuItems.mushrooms[grade];

  if (!mushroom) continue;

  addItem(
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
    `Damage: ${grade.damage} HP — ` +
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

   addItem(
  '🍋',
  grade.fruit,
  `${count}/${caps.fruits}`,
  grade.color,
  `Restores ${grade.healing} HP — Click to consume`,
  () => useJournalFruit(rarity)
);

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
    renderWorkshop();
}
// Start the game

updateTreeHealth();
loadPictures();

})();
