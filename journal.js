// Personal Garden Journal

const JOURNAL_KEY = 'yuzuyuGardenJournal';

function loadJournal() {
  const empty = {
    puzzles: 0,
    hp: 0,
    illustrations: [],
    chapters: [],
    milestones: {}
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    return {
      puzzles: Number(saved.puzzles) || 0,
      hp: Number(saved.hp) || 0,
      illustrations: Array.isArray(saved.illustrations)
        ? saved.illustrations : [],
      chapters: Array.isArray(saved.chapters)
        ? saved.chapters : [],
      milestones: saved.milestones || {}
    };
  } catch (error) {
    return empty;
  }
}

let journalData = loadJournal();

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

  saveJournal();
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

  journalData.milestones[progress.level] =
    progress.name;

  saveJournal();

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

  for (const picture of collected) {
    const item = document.createElement('div');
    item.className = 'journal-item';

    const image = document.createElement('img');
    image.src = picture.url;
    image.alt = labels[picture.name] || picture.name;
    image.loading = 'lazy';

    const title = document.createElement('p');
    title.textContent = image.alt;

    item.append(image, title);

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

  for (const page of storyPages) {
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
    text.textContent = page.text;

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
}

// Refresh the journal

function updateJournal() {
  $('journalTitle').textContent =
    `${playerName}'s Garden Journal`;

  $('journalPuzzles').textContent =
    journalData.puzzles;

  $('journalHP').textContent =
    journalData.hp;

  renderJournalMilestones();
  renderJournalCollection();
  renderJournalChapters();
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

  $('journalButton').focus();
});
