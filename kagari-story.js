// Kagari victory visual novel

(() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const dialog = document.getElementById('bossIntro');
  const scene = document.getElementById('bossStoryScene');
  const speaker = document.getElementById('bossStorySpeaker');
  const chapter = document.getElementById('bossStoryChapter');
  const text = document.getElementById('bossStoryText');
  const next = document.getElementById('KagariStoryNext');
  const skip = document.getElementById('KagariStorySkip');

  let currentPage = 0;
  let rewardHP = 0;

  const pages = [

    {
      image: 'victory-scene-1.webp',
      title: 'The Guardian’s Last Strike',
      speaker: 'Yuzuyu',
      text: `Forgive me, Kagari.

You have carried this burden for far too long.

Let my light release you from the darkness.`
    },

    {
      image: 'victory-scene-2.webp',
      title: 'The Purified Sanctuary',
      speaker: 'Kagari',
      text: `My lady... Is it truly you?

I waited for your return. But as the centuries passed,
I forgot what I was meant to protect.`
    },

    {
      image: 'victory-scene-2.webp',
      title: 'The Purified Sanctuary',
      speaker: 'Yuzuyu',
      text: `You have not failed me, old friend.

Your long vigil is over.

Rest now. The sacred waters shall flow freely once again.`
    },

    {
      image: 'victory-scene-3.webp',
      title: 'The Blessing of Sacred Bloom',
      speaker: 'Kagari',
      text: `Take this, my lady.

I have kept it safe since the day our sanctuary fell.`
    },

    {
      image: 'victory-scene-3.webp',
      title: 'The Blessing of Sacred Bloom',
      speaker: 'Yuzuyu',
      text: `The Talisman of Rebirth...

So it was here all along.

With this blessing, the Sacred Yuzu Tree
may finally blossom once more.`
    },

    {
      image: 'victory-scene-3.webp',
      title: 'Victory Rewards',
      speaker: 'Koharu',
      text: `Let's return to the garden.
The Sacred Yuzu Tree is waiting for us!`
    }

  ];

  function renderPage() {

    const page = pages[currentPage];

    scene.style.backgroundImage =
      `url('assets/dungeon3/${page.image}')`;

    speaker.textContent = page.speaker;
    chapter.textContent = page.title;
    text.textContent = page.text;

    const lastPage = currentPage === pages.length - 1;

    if (lastPage) {

      text.textContent +=
        `\n\n🌳 +${rewardHP} Sacred Tree HP` +
        '\n🌸 Talisman of Rebirth obtained!' +
        '\n🔓 Dungeon II searches unlocked!';

    }

    next.textContent = lastPage
      ? 'Finish'
      : 'Continue';
  }

  function finishStory() {

    const journal = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    journal.KagariVictorySeen = true;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );

    dialog.close();
  }

  function openStory() {

    if (dialog.open) return;

    try {

      rewardHP = KagariReward.claim();

      const journal = JSON.parse(
        localStorage.getItem(JOURNAL_KEY)
      ) || {};

      if (journal.KagariHP !== 0) return;
      if (journal.KagariVictorySeen) return;

      currentPage = 0;

      renderPage();

      dialog.showModal();

    } catch (error) {
      console.error('Kagari victory error:', error);
    }
  }

  next.addEventListener('click', () => {

    if (currentPage >= pages.length - 1) {
      finishStory();
      return;
    }

    currentPage++;

    renderPage();

  });

  skip.addEventListener('click', finishStory);

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
  });

  window.addEventListener(
    'KagariVictory',
    openStory
  );

})();
