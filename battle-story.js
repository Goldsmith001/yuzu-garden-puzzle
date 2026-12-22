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

(() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const intro = document.getElementById('bossIntro');

  let storyPage = 0;

  function readJournal() {
    return JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};
  }

  function showStoryPage() {
    const page = GakuroStory[storyPage];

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

    document.getElementById('bossStoryNext')
      .textContent =
        storyPage === GakuroStory.length - 1
          ? 'Begin Battle ⚔️'
          : 'Continue ▶';
  }

  function finishBossIntro() {
    try {
      const journal = readJournal();

      journal.bossIntroSeen = true;

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );

      intro.close();

    } catch (error) {
      console.error('Could not save boss intro:', error);

      document.getElementById('bossStoryText')
        .textContent =
          'Could not save story progress. Please try again.';
    }
  }

  // Continue story

  document.getElementById('bossStoryNext')
    .addEventListener('click', () => {

      if (storyPage < GakuroStory.length - 1) {
        storyPage++;
        showStoryPage();
      } else {
        finishBossIntro();
      }

    });

  // Skip introduction

  document.getElementById('bossStorySkip')
    .addEventListener('click', finishBossIntro);

  // Prevent accidental dismissal

  intro.addEventListener('cancel', event => {
    event.preventDefault();
  });

  // Play introduction only once

  function startBossIntro() {
    const journal = readJournal();

    if (journal.bossIntroSeen) return;
    if (!journal.dungeonGateUnlocked) return;
    if (!YuzuExploration.getStatus().complete) return;

    storyPage = 0;

    showStoryPage();

    intro.showModal();
  }

  startBossIntro();

})();
