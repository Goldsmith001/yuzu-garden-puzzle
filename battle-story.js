// The Four Calamities — Gakuro introduction
const GakuroStory = [
  {
    scene: 1,
    chapter: 'Beyond the First Seal',
    speaker: 'Koharu',
    text: `We’ve reached the first seal, {playerName}.

Before we open it, there’s something Grandmother told me about the first person who ever promised to watch over this village.`
  },
  {
    scene: 1,
    chapter: 'Beyond the First Seal',
    speaker: 'Koharu',
    text: `Long before our town was founded, a handful of families lived here by the sea.

Four ancient creatures plagued their little village. Our ancestors called them the Four Calamities.`
  },
  {
    scene: 1,
    chapter: 'Beyond the First Seal',
    speaker: 'Koharu',
    text: `They were clever. One could call out in the voice of someone you loved. By the time you realized you’d been led away, another had slipped past the watch.

The villagers prayed for a guardian.`
  },
  {
    image: 'assets/dungeon/yuzuyu-blossom.webp',
    chapter: 'The Girl Who Loved Yuzu',
    speaker: 'Koharu',
    text: `One morning, a little girl wandered into the village. She was hungry and had nowhere to sleep.

A fisherman made room for her by the fire. His wife brought her a bowl of rice and a single golden yuzu.`
  },
  {
    image: 'assets/dungeon/yuzuyu-blossom.webp',
    chapter: 'The Girl Who Loved Yuzu',
    speaker: 'Koharu',
    text: `She loved that fruit so much she ate it peel and all!

When the fisherman asked if she’d like another, she held out her little hands. A white blossom floated between them, glowing like a lantern.`
  },
  {
    image: 'assets/dungeon/yuzuyu-blossom.webp',
    chapter: 'The Girl Who Loved Yuzu',
    speaker: 'The Little Girl',
    text: `Could you show me the tree this came from?

I’d like to thank it, too.`
  },
  {
    image: 'assets/dungeon/yuzuyu-promise.webp',
    chapter: 'The First Promise',
    speaker: 'Koharu',
    text: `At sunset, they took her to the yuzu tree above the bay.

She laid one hand against the bark. Golden light wound through the branches, and every flower opened at once.`
  },
  {
    image: 'assets/dungeon/yuzuyu-promise.webp',
    chapter: 'The First Promise',
    speaker: 'The Little Girl',
    text: `You gave me supper. You gave me a place to sleep.

Tonight, you can all close your eyes. I’ll keep watch.`
  },
  {
    image: 'assets/dungeon/yuzuyu-promise.webp',
    chapter: 'The First Promise',
    speaker: 'Koharu',
    text: `For the first time in years, the whole village slept until morning.

That morning, our ancestors gave her a name, after the fruit she loved so much.

Yuzuyu.`
  },
  {
    scene: 1,
    chapter: 'Beyond the First Seal',
    speaker: 'Koharu',
    text: `With Yuzuyu’s help, our ancestors sealed the Four Calamities beneath the tree she’d blessed. Every prayer offered at its roots helped hold the seals in place.

Then, little by little, people stopped coming.`
  },
  {
    scene: 2,
    chapter: 'The Forgotten Hunger',
    speaker: 'Koharu',
    text: `Gakuro… the Devourer of Faith. He was the first to awaken.

Every forgotten promise fed him. By the night of the storm, he’d poisoned the roots so deeply that Yuzuyu could no longer hold the tree upright.`
  },
  {
    scene: 2,
    chapter: 'The Forgotten Hunger',
    speaker: 'Gakuro',
    text: `I know the scent of that fruit, Protector.

Tell me, how many years did you leave her waiting before you remembered your promise?`
  },
  {
    scene: 3,
    chapter: 'The Guardian Awakens',
    speaker: 'Koharu',
    text: `{playerName}, look! The roots are glowing!

Yuzuyu… you heard us!`
  },
  {
    scene: 3,
    chapter: 'The Guardian Awakens',
    speaker: 'Yuzuyu',
    text: `I heard you both.

{playerName}, when you took that first bite, I could taste the peel again. I’d almost forgotten how bitter it was.`
  },
  {
    scene: 3,
    chapter: 'The Guardian Awakens',
    speaker: 'Yuzuyu',
    text: `You asked how long I waited, Gakuro.

I remember the night a family made room for me by their fire. And I remember the day their Protector came home.`
  },
  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Gakuro',
    text: `Then keep watch, little guardian.

Let’s see how long that light of yours can last.`
  },
  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Koharu',
    text: `Listen, {playerName}. Your meditation gives Yuzuyu strength. Choose a sacred weapon to help her strike.

If you need to recover, retreat to the garden. Gakuro will still bear every wound when we return.`
  },
  {
    scene: 4,
    chapter: 'Our Faith Is Our Strength',
    speaker: 'Yuzuyu',
    text: `For a long time, I thought I had to keep that promise all by myself.

Stand beside me, {playerName}.

Tonight, we’ll keep watch together.`
  }
].map(page => ({
  ...page,
  image: page.image || `./assets/dungeon/boss-scene-${page.scene}.webp`
}));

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

    const lastPage = storyPage === activeStory.length - 1;

    document.getElementById('bossStoryNext')
      .textContent = lastPage
        ? (victoryMode ? 'Return to Garden' : 'Begin Battle ⚔️')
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

      localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
      intro.close();

      if (victoryMode) {
        window.location.href = 'garden.html';
      }
    } catch (error) {
      console.error('Could not save story:', error);
      document.getElementById('bossStoryText').textContent =
        'Could not save story progress. Please try again.';
    }
  }

  document.getElementById('bossStoryNext')
    .addEventListener('click', () => {
      if (storyPage < activeStory.length - 1) {
        storyPage++;
        showStoryPage();
      } else {
        finishStory();
      }
    });

  document.getElementById('bossStorySkip')
    .addEventListener('click', finishStory);

  intro.addEventListener('cancel', event => {
    event.preventDefault();
  });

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
          image: './assets/dungeon/victory-scene-3.webp',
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
      document.getElementById('battleDialogue').textContent =
        'Could not save the victory reward. Please refresh.';
    }
  }

  window.addEventListener('gakuroVictory', startVictoryStory);

  if (readJournal().bossHP === 0) {
    startVictoryStory();
  } else {
    startBossIntro();
  }
})();
