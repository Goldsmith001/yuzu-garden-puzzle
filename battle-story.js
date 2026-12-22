// The Four Calamities — Gakuro introduction

const GakuroStory = [

  {
    scene: 1,
    chapter: 'Beyond the Final Seal',
    speaker: 'Koharu',
    text: `We have finally reached it, {playerName}…

Long before our town was founded, four ancient creatures brought suffering upon these lands. Our ancestors called them the Four Calamities.`
  },

  {
    scene: 1,
    chapter: 'Beyond the Final Seal',
    speaker: 'Koharu',
    text: `Unable to destroy them, they sealed each creature beneath the sacred grounds. The Sacred Yuzu Tree became the heart of those seals, sustained by the faith of our people.

But as generations passed, people forgot their prayers… and the Calamities began to awaken.`
  },

  {
    scene: 2,
    chapter: 'The Forgotten Hunger',
    speaker: 'Koharu',
    text: `Gakuro… The Devourer of Faith.

Of the four Calamities, he was the first to awaken. He feeds upon forgotten promises, abandoned prayers and the despair left within people's hearts.`
  },

  {
    scene: 2,
    chapter: 'The Forgotten Hunger',
    speaker: 'Koharu',
    text: `For years, his presence has slowly poisoned the sacred roots.

When the great storm finally arrived, our guardian no longer possessed the strength to protect the tree.`
  },

  {
    scene: 2,
    chapter: 'The Forgotten Hunger',
    speaker: 'Gakuro',
    text: `Faith…? Hope…?

Your ancestors spoke those same foolish words. And where are they now?

Even the tree that imprisoned me lies broken.`
  },

  {
    scene: 3,
    chapter: 'The Guardian Awakens',
    speaker: 'Koharu',
    text: `Yuzuyu!

The power we gathered through meditation… it has finally reached her!`
  },

  {
    scene: 3,
    chapter: 'The Guardian Awakens',
    speaker: 'Yuzuyu',
    text: `You are mistaken, Gakuro.

The sacred tree may have fallen, but its spirit still lives within me.

As long as even one person remembers our promise, this town will never belong to you.`
  },

  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Gakuro',
    text: `Then come, little guardian.

Let me extinguish the last of your light.`
  },

  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Koharu',
    text: `Listen carefully, {playerName}.

Yuzuyu draws her strength from our meditation. Every sacred weapon we discover, every blessing we receive and every fragment of faith we restore will help her overcome this darkness.`
  },

  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Koharu',
    text: `We may not defeat Gakuro today. There is no shame in returning to the garden to recover our strength.

Every wound we inflict will weaken his presence. Little by little, we will reclaim what was lost.`
  },

  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Yuzuyu',
    text: `Don't worry about me. Together, we can do this.

Now… let's restore the light to our home.`
  }

].map(page => ({
  ...page,
  image: `./assets/dungeon/boss-scene-${page.scene}.webp`
}));

// Boss introduction controller

// Boss introduction and victory story controller

(() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const intro = document.getElementById('bossIntro');

  let storyPage = 0;
  let activeStory = GakuroStory;
  let victoryMode = false;

  function readJournal() {
    return JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};
  }

  function showStoryPage() {

    const page = activeStory[storyPage];

    const playerName =
      sessionStorage.getItem('yuzuyuPlayerName') ||
      'my friend';

    document.getElementById('bossStorySpeaker')
      .textContent = page.speaker;

    document.getElementById('bossStoryChapter')
      .textContent = page.chapter;

    document.getElementById('bossStoryText')
      .textContent = page.text.replace(
        /\{playerName\}/g,
        () => playerName
      );

    document.getElementById('bossStoryScene')
      .style.backgroundImage = `url("${page.image}")`;

    const lastPage =
      storyPage === activeStory.length - 1;

    document.getElementById('bossStoryNext')
      .textContent = lastPage
        ? (victoryMode
          ? 'Return to Garden'
          : 'Begin Battle ⚔️')
        : 'Continue ▶';
  }

  function finishStory() {
    try {
      const journal = readJournal();

      if (victoryMode) {
        journal.bossVictorySeen = true;
      } else {
        journal.bossIntroSeen = true;
      }

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );

      intro.close();

      if (victoryMode) {
        window.location.href = 'garden.html';
      }

    } catch (error) {
      console.error('Could not save story:', error);

      document.getElementById('bossStoryText')
        .textContent =
          'Could not save story progress. Please try again.';
    }
  }

  // Continue

  document.getElementById('bossStoryNext')
    .addEventListener('click', () => {

      if (storyPage < activeStory.length - 1) {
        storyPage++;
        showStoryPage();
      } else {
        finishStory();
      }

    });

  // Skip

  document.getElementById('bossStorySkip')
    .addEventListener('click', finishStory);

  intro.addEventListener('cancel', event => {
    event.preventDefault();
  });

  // Begin boss introduction

  function startBossIntro() {

    const journal = readJournal();

    if (journal.bossIntroSeen) return;
    if (journal.bossHP === 0) return;
    if (!journal.dungeonGateUnlocked) return;
    if (!YuzuExploration.getStatus().complete) return;

    victoryMode = false;
    activeStory = GakuroStory;
    storyPage = 0;

    showStoryPage();
    intro.showModal();
  }

  // Begin victory sequence

  function startVictoryStory() {

    const journal = readJournal();

    if (journal.bossHP !== 0) return;
    if (intro.open) return;

    try {

      const restoredHP = GakuroReward.claim();

      if (journal.bossVictorySeen) return;

      victoryMode = true;
      storyPage = 0;

      activeStory = [
        ...GakuroVictoryStory,

        {
          chapter: 'The First Calamity Defeated',
          speaker: 'Sacred Yuzu Tree',

          image:
            './assets/dungeon/victory-scene-3.webp',

          text: `Gakuro has been defeated!

Sacred Yuzu Tree: +${restoredHP} HP

Calamities defeated: 1 / 4

Faith has brought us one step closer to restoring our guardian.`
        }
      ];

      showStoryPage();
      intro.showModal();

    } catch (error) {
      console.error('Victory reward error:', error);

      document.getElementById('battleDialogue')
        .textContent =
          'Could not save the victory reward. Please refresh.';
    }
  }

  // Listen for boss defeat

  window.addEventListener(
    'gakuroVictory',
    startVictoryStory
  );

  // Initialize the correct story

  if (readJournal().bossHP === 0) {
    startVictoryStory();
  } else {
    startBossIntro();
  }

})();
