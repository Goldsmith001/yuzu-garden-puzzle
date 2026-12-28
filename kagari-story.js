// Kagari introduction and victory visual novel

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
  let mode = null;
  let activePages = [];
  const introPages = [
    {
      image: 'entrance.webp',
      title: 'The Crimson Mist',
      speaker: 'Narrator',
      text: `A burning mist poured through the ancient sanctuary.

With every step, the heat grew more unbearable.`
    },
    {
      image: 'entrance.webp',
      title: 'The Crimson Mist',
      speaker: 'Koharu',
      text: `It's so hot... I can barely breathe!`
    },
    {
      image: 'divine-barrier.webp',
      title: 'Yuzuyu’s Divine Barrier',
      speaker: 'Yuzuyu',
      text: `Koharu, {playerName}, stay close to me!

This is no ordinary fire.`
    },
    {
      image: 'divine-barrier.webp',
      title: 'Yuzuyu’s Divine Barrier',
      speaker: 'Narrator',
      text: `Yuzuyu raised her hand.

A shimmering golden barrier surrounded the three of them, holding back the burning mist.`
    },
    {
      image: 'divine-barrier.webp',
      title: 'Yuzuyu’s Divine Barrier',
      speaker: 'Koharu',
      text: `The heat... it's gone!

What kind of creature could produce such intense heat?`
    },
    {
      image: 'kagari.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Yuzuyu',
      text: `Kagari. The Beast of Sacred Flames.

Everything in his path is reduced to ashes.`
    },
    {
      image: 'kagari.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Koharu',
      text: `Then how are we supposed to fight him?!`
    },
    {
      image: 'divine-barrier.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Yuzuyu',
      text: `My divine barrier will protect you from the burning mist, but not from Kagari's direct attacks.

Stay vigilant.`
    },
    {
      image: 'divine-barrier.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Koharu',
      text: `Somehow, that doesn't make me feel any better...`
    },
    {
      image: 'kagari.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Yuzuyu',
      text: `Prepare yourself, {playerName}.

He knows we are here.`
    },
    {
      image: 'kagari.webp',
      title: 'The Beast of Sacred Flames',
      speaker: 'Narrator',
      text: `A thunderous roar shook the ancient walls.

The flames rose.`
    }
  ];

const pages = [

  {
    image: 'victory-scene-1.webp',
    title: 'The Final Strike',
    speaker: 'Yuzuyu',
    text: `Your fury ends here, Kagari!

You've brought enough suffering to this land.`
  },

  {
    image: 'victory-scene-1.webp',
    title: 'The Final Strike',
    speaker: 'Kagari',
    text: `Impossible...!

My flames have consumed everything in their path!

How could your light withstand them?!`
  },

  {
    image: 'victory-scene-1.webp',
    title: 'The Final Strike',
    speaker: 'Yuzuyu',
    text: `Because destruction is not the greatest power in this world.`
  },

  {
    image: 'victory-scene-2.webp',
    title: 'The Dying Flame',
    speaker: 'Kagari',
    text: `You could destroy me now...

Why do you hesitate?`
  },

  {
    image: 'victory-scene-2.webp',
    title: 'The Dying Flame',
    speaker: 'Yuzuyu',
    text: `I have no desire to destroy you.

But your flames must never threaten these lands again.`
  },

  {
    image: 'victory-scene-2.webp',
    title: 'The Dying Flame',
    speaker: 'Kagari',
    text: `Then take what remains of my power.

The flames are yours to command.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Life Among the Ashes',
    speaker: 'Koharu',
    text: `Yuzuyu! Look!

A little plant is growing from the ashes!`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Life Among the Ashes',
    speaker: 'Yuzuyu',
    text: `Even after the fiercest fire, life finds a way to return.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Life Among the Ashes',
    speaker: 'Koharu',
    text: `And what's that shining beside it?`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'The Blessing of Rebirth',
    speaker: 'Yuzuyu',
    text: `The Talisman of Rebirth.

With its power, we can restore the Sacred Yuzu Tree to its former glory.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'The Blessing of Rebirth',
    speaker: 'Koharu',
    text: `We did it, {playerName}!

Our tree is waiting for us!`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'A Well-Earned Rest',
    speaker: 'Koharu',
    text: `Wait, {playerName}!

You're sweating like crazy! Are you alright?!`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'A Well-Earned Rest',
    speaker: 'Yuzuyu',
    text: `My barrier protected you from the flames, Koharu. I never promised it would keep you cool.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'A Well-Earned Rest',
    speaker: 'Koharu',
    text: `You could have mentioned that earlier!`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'A Well-Earned Rest',
    speaker: 'Yuzuyu',
    text: `Hehe...

Perhaps a nice cold glass of yuzu juice would help.`
  },

  {
    image: 'victory-scene-3.webp',
    title: 'Victory Rewards',
    speaker: 'Koharu',
    text: `Make that three!

Come on, {playerName}. Let's go home!`
  }

];

  function renderPage() {

    const page = activePages[currentPage];

    scene.style.backgroundImage =
      `url('assets/dungeon3/${page.image}')`;

    speaker.textContent = page.speaker;
    chapter.textContent = page.title;
    const playerName = sessionStorage.getItem('yuzuyuPlayerName') || 'my friend';
    text.textContent = page.text.replace(/\{playerName\}/g, () => playerName);

    const lastPage = currentPage === activePages.length - 1;

    if (lastPage && mode === 'victory') {

      text.textContent +=
        `\n\n🌳 +${rewardHP} Sacred Tree HP` +
        '\n🌸 Talisman of Rebirth obtained!' +
        '\n🔓 Dungeon III searches unlocked!';
      const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY)) || {};
      if (journal.bossHP === 0 && journal.shigureHP === 0 && journal.kagariHP === 0) {
        text.textContent += '\n⚔️ Calamities defeated — 3 / 4';
      }

    }

    next.textContent = lastPage
      ? (mode === 'intro' ? 'Begin Battle ⚔️' : 'Finish')
      : 'Continue';
    if (text.parentElement) text.parentElement.scrollTop = 0;
  }

    function finishStory() {
    if (!mode) return;
    try {
      const journal = JSON.parse(
        localStorage.getItem(JOURNAL_KEY)
      ) || {};
      if (mode === 'intro') {
        journal.kagariIntroSeen = true;
      } else {
        if (journal.kagariHP !== 0) throw new Error('Save changed during victory.');
        journal.kagariVictorySeen = true;
      }
      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
      dialog.close();
      mode = null;
    } catch (error) {
      console.error('Kagari story save error:', error);
      text.textContent =
        'Could not save story progress. Please try again.';
    }
  }

  function openIntro() {
    if (mode || dialog.open) return;
    try {
      const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY)) || {};
      if (journal.kagariHP === 0 || journal.kagariIntroSeen ||
          journal.dungeon3GateUnlocked !== true ||
          !YuzuExploration.getStatus(3).complete) return;

      mode = 'intro';
      activePages = introPages;
      currentPage = 0;
      const heading = dialog.querySelector('.boss-story-heading');
      if (heading) heading.textContent = 'Kagari — The Warden of the Last Flame';
      renderPage();
      dialog.showModal();
    } catch (error) {
      mode = null;
      console.error('Kagari introduction error:', error);
    }
  }

  function openStory() {

    if (mode || dialog.open) return;

    try {

      const before = JSON.parse(localStorage.getItem(JOURNAL_KEY)) || {};
      if (before.kagariHP !== 0) return;
      rewardHP = KagariReward.claim();

      const journal = JSON.parse(
        localStorage.getItem(JOURNAL_KEY)
      ) || {};

      if (journal.kagariHP !== 0) return;
      if (journal.kagariVictorySeen) return;

      mode = 'victory';
      activePages = pages;
      currentPage = 0;
      const heading = dialog.querySelector('.boss-story-heading');
      if (heading) heading.textContent = 'Kagari — The Flame of Rebirth';

      renderPage();

      dialog.showModal();
    } catch (error) {
      mode = null;
      console.error('Kagari victory error:', error);
      const dialogue = document.getElementById('battleDialogue');
      if (dialogue) {
        dialogue.textContent =
          'Could not load or save victory rewards. Please reload the battle to try again.';
      }
    }
  }
  next.addEventListener('click', () => {
    if (!mode) return;
    if (currentPage >= activePages.length - 1) {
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
  openIntro();
})();
