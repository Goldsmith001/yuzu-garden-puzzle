// Kagari victory visual novel

(() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const dialog = document.getElementById('bossIntro');
  const scene = document.getElementById('bossStoryScene');
  const speaker = document.getElementById('bossStorySpeaker');
  const chapter = document.getElementById('bossStoryChapter');
  const text = document.getElementById('bossStoryText');
  const next = document.getElementById('kagariStoryNext');
const skip = document.getElementById('kagariStorySkip');

  let currentPage = 0;
  let rewardHP = 0;
const pages = [

  {
    image: 'victory-scene-1.webp',
    title: 'The Last Flame',
    speaker: 'Yuzuyu',
    text: `Enough, Kagari.

Open your eyes.

The life you were sworn to protect
is not your enemy.`
  },

  {
    image: 'victory-scene-2.webp',
    title: 'A Forgotten Duty',
    speaker: 'Kagari',
    text: `My lady...?

I kept the sacred flame burning.

But somewhere along the way,
I forgot why.`
  },

  {
    image: 'victory-scene-2.webp',
    title: 'A Forgotten Duty',
    speaker: 'Yuzuyu',
    text: `Fire was never meant to consume everything.

It was meant to make room for new life.

Your duty is fulfilled, old friend.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Life Among the Ashes',
    speaker: 'Koharu',
    text: `Yuzuyu! Look!

Something is growing beneath the ashes.

And there is something shining beside it!`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'The Blessing of Rebirth',
    speaker: 'Kagari',
    text: `The Talisman of Rebirth...

May its warmth guide the sacred roots
towards a new beginning.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Victory Rewards',
    speaker: 'Koharu',
    text: `Let's return home.

I think our beautiful tree
is ready for another miracle.`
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
        '\n🔓 Dungeon III searches unlocked!';

    }

    next.textContent = lastPage
      ? 'Finish'
      : 'Continue';
  }

    function finishStory() {
    try {
      const journal = JSON.parse(
        localStorage.getItem(JOURNAL_KEY)
      ) || {};
      journal.kagariVictorySeen = true;
      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
      dialog.close();
    } catch (error) {
      console.error('Kagari story save error:', error);
      text.textContent =
        'Could not save story progress. Please try again.';
    }
  }

  function openStory() {

    if (dialog.open) return;

    try {

      rewardHP = KagariReward.claim();

      const journal = JSON.parse(
        localStorage.getItem(JOURNAL_KEY)
      ) || {};

      if (journal.kagariHP !== 0) return;
      if (journal.kagariVictorySeen) return;

      currentPage = 0;

      renderPage();

      dialog.showModal();
    } catch (error) {
      console.error('Kagari victory error:', error);
      const dialogue = document.getElementById('battleDialogue');
      if (dialogue) {
        dialogue.textContent =
          'Could not load or save victory rewards. Please reload the battle to try again.';
      }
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
    'kagariVictory',
    openStory
  );
  openStory();
})();
