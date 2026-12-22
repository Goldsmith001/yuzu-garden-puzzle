// Sacred Rabbit companion

const JOURNAL_KEY = 'yuzuyuGardenJournal';
const MAX_AFFECTION = 1000;


const rabbitLevels = [
  {
    level: 1,
    name: 'Shrine Visitor',
    required: 0,
    chance: 0.05,
    healing: 1
  },
  {
    level: 2,
    name: 'Little Friend',
    required: 100,
    chance: 0.10,
    healing: 1
  },
  {
    level: 3,
    name: 'Loyal Companion',
    required: 250,
    chance: 0.15,
    healing: 1
  },
  {
    level: 4,
    name: 'Sacred Companion',
    required: 500,
    chance: 0.20,
    healing: 2
  },
  {
    level: 5,
    name: 'Guardian of Fortune',
    required: 1000,
    chance: 0.20,
    healing: 2
  }
];


const $ = id => document.getElementById(id);

function readRabbitJournal() {
  return JSON.parse(
    localStorage.getItem(JOURNAL_KEY)
  ) || {};
}

function getRabbitLevel(affection) {
  let index = 0;

  for (let i = 0; i < rabbitLevels.length; i++) {
    if (affection >= rabbitLevels[i].required) {
      index = i;
    }
  }

  return {
    current: rabbitLevels[index],
    next: rabbitLevels[index + 1]
  };
}

// Update rabbit display

function updateRabbit() {
  const journal = readRabbitJournal();

  const affection = Math.min(
    MAX_AFFECTION,
    Math.max(0, Number(journal.rabbitAffection) || 0)
  );

  const { current, next } = getRabbitLevel(affection);

  $('rabbitName').textContent =
    journal.rabbitName || 'Rabbit';

  $('rabbitLevel').textContent =
    `Lv.${current.level} — ${current.name}`;

  $('rabbitCarrots').textContent =
    `🥕 Carrots: ${journal.carrots || 0}`;

  if (next) {
    const progress = affection - current.required;
    const required = next.required - current.required;

    $('rabbitAffectionFill').style.width =
      `${progress / required * 100}%`;

    $('rabbitAffectionText').textContent =
      `${progress} / ${required} Affection`;

  } else {
    $('rabbitAffectionFill').style.width = '100%';

    $('rabbitAffectionText').textContent =
      'Maximum Affection';
  }

  $('feedRabbit').disabled =
    !journal.rabbitRescued ||
    !(journal.carrots > 0);
}

// Feed the rabbit

function feedRabbit() {
  try {
    const journal = readRabbitJournal();

    if (!journal.rabbitRescued) return;

    if (
      !Number.isSafeInteger(journal.carrots) ||
      journal.carrots < 1
    ) return;

    journal.carrots--;

    const previousAffection =
      Math.min(MAX_AFFECTION,
        Math.max(0, Number(journal.rabbitAffection) || 0));

    journal.rabbitAffection = Math.min(
      MAX_AFFECTION,
      previousAffection + 5
    );

    const gained =
      journal.rabbitAffection - previousAffection;

    const { current } =
      getRabbitLevel(journal.rabbitAffection);

    // Check for a sacred blessing

    const previousHP = YuzuTree.readHP();

    let restoredHP = 0;

    if (Math.random() < current.chance) {
      restoredHP = YuzuTree.restoreAmount(
        current.healing
      );
    }

    journal.hp =
      (Number(journal.hp) || 0) + restoredHP;

    try {
      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
    } catch (error) {
      if (restoredHP > 0) {
        localStorage.setItem(
          'yuzuyuTreeHP',
          String(previousHP)
        );
      }

      throw error;
    }

    // Display feeding result

    let message = gained > 0
      ? `Your companion is happy! +${gained} Affection`
      : 'Your companion is happy!';

    if (restoredHP > 0) {
      message +=
        ` · Blessing of Fortune! +${restoredHP} Tree HP`;
    }

    $('rabbitMessage').textContent = message;

    updateRabbit();

  } catch (error) {
    console.error('Rabbit feeding error:', error);

    $('rabbitMessage').textContent =
      'Could not save your companion’s progress.';
  }
}

// Buttons

$('feedRabbit').addEventListener('click', feedRabbit);

$('returnToShrine').addEventListener('click', () => {
  window.location.href = 'garden.html';
});

window.addEventListener('storage', updateRabbit);

updateRabbit();
