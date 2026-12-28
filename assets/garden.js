// Sacred Yuzu Garden

function updateGarden() {
  const progress = YuzuTree.getProgress();
// Change garden artwork according to tree level
const backgrounds = {
  1: 'assets/garden/level-1-wide.webp',
  2: 'assets/garden/level-2-wide.webp',
  3: 'assets/garden/level-3-wide.webp',
  4: 'assets/garden/level-4-wide.webp'
};
  let journal = {};
  try {
    journal = JSON.parse(localStorage.getItem('yuzuyuGardenJournal') || '{}') || {};
  } catch (error) {
    console.error('Garden journal loading error:', error);
  }
  const barrierRestored =
    progress.level === 4 && journal.barrierRestored === true;

  const background = barrierRestored
    ? 'assets/garden/level-4-barrier-wide.webp'
    : backgrounds[progress.level] || backgrounds[1];

  document.body.style.backgroundImage = `url("${background}")`;

document.getElementById('treeLevel').textContent =
  progress.awaitingTalisman
    ? `Lv.${progress.level} — ${
        {
          1: 'Awakening Sealed',
          2: 'Sacred Bloom Sealed',
          3: 'Rebirth Sealed'
        }[progress.level]
      }`
    : `Lv.${progress.level} — ${progress.name}`;

document.getElementById('gardenHealthFill').style.width =
  `${progress.percentage}%`;

document.getElementById('gardenHealthText').textContent =
  progress.healthText;

let dialogue = '';

switch (progress.level) {

  case 1:

    if (progress.awaitingTalisman) {

      dialogue =
        'The sacred wood has gathered enough strength, ' +
        'but a fragment of its spiritual power is still missing. ' +
        'Perhaps Gakuro holds the answer.';

    } else if (progress.hp === 0) {

      dialogue =
        'A small spark of life still remains within the sacred wood. Our journey begins here.';

    } else if (progress.percentage < 50) {

      dialogue =
        'Can you feel it? The sacred wood is slowly responding to your meditation.';

    } else {

      dialogue =
        'The sacred roots are awakening. Soon, we may witness a miracle!';

    }

    break;

  case 2:

    if (progress.awaitingTalisman) {

      dialogue =
        'The sacred branches are ready to blossom, ' +
        'but their spiritual power is still incomplete. ' +
        'We must seek the Talisman of Sacred Bloom ' +
        'within the Sunken Sanctuary.';

    } else {

      dialogue =
        'Look! New life has emerged from the sacred wood. ' +
        'Your devotion has awakened the Yuzu Tree.';

    }

    break;

case 3:

  if (progress.awaitingTalisman) {

    dialogue =
      'The sacred blossoms are flourishing, but the tree ' +
      'still awaits its final blessing. ' +
      'Perhaps Kagari guards the secret of rebirth.';

  } else {

    dialogue =
      'The sacred blossoms have returned. ' +
      'Their fragrance carries hope throughout our town.';

  }

  break;

  case 4:

  if (barrierRestored) {
    dialogue =
      'Look! The sacred barrier is holding. The darkness is sealed beneath the tree. ' +
      'We are ready for our next adventure!';
  } else if (journal.rottenOneHP === 0 && journal.rottenOneVictorySeen === true) {
    dialogue =
      'The four Calamities have fallen, but we must restore the sacred barrier. ' +
      'Open the Sacred Depths to offer 40,000 Sacred Crystals.';
  } else {
    dialogue =
      'We did it! The Sacred Yuzu Tree stands once more. ' +
      'Our town is finally under its protection.';
  }

  break;
}

document.getElementById('koharuDialogue').textContent =
  dialogue;

}

// Return to puzzle
// Return to puzzle

document.getElementById('returnToPuzzle')
  .addEventListener('click', () => {

    if (window.parent !== window) {
      window.parent.postMessage(
        { type: 'closeGarden' },
        window.location.origin
      );
    } else {
      window.location.href = 'index.html';
    }

  });

// Refresh saved HP

window.addEventListener('storage', updateGarden);
window.addEventListener('message', event => {
  if (
    event.origin === window.location.origin &&
    event.source === window.parent &&
    event.data?.type === 'refreshGarden'
  ) {
    updateGarden();
  }
});

// Initialize garden

updateGarden();
// Sacred Depths — Dungeon selection

const dungeonSelectDialog =
  document.getElementById('dungeonSelectDialog');

const selectDungeon1 =
  document.getElementById('selectDungeon1');

const selectDungeon2 =
  document.getElementById('selectDungeon2');

const selectDungeon3 =
  document.getElementById('selectDungeon3');

function openDungeonSelection() {

  const journal = JSON.parse(
    localStorage.getItem('yuzuyuGardenJournal')
  ) || {};

  const progress = YuzuTree.getProgress();

  document.getElementById('dungeon1Status')
    .textContent = journal.bossHP === 0
      ? '✓ Guardian purified — Search available'
      : 'Available';

  selectDungeon2.disabled = progress.level < 2;

  document.getElementById('dungeon2Status')
    .textContent = progress.level < 2
      ? '🔒 Requires Sacred Yuzu Tree Lv.2'
      : journal.shigureHP === 0
        ? '✓ Guardian purified — Search available'
        : 'Available';
  selectDungeon3.disabled = progress.level < 3;

document.getElementById('dungeon3Status')
  .textContent = progress.level < 3
    ? '🔒 Requires Sacred Yuzu Tree Lv.3'
    : journal.kagariHP === 0
      ? '✓ Guardian purified — Search available'
      : 'Available';

  if (!dungeonSelectDialog.open) {
    dungeonSelectDialog.showModal();
  }
}

document.getElementById('enterDungeon')
  .addEventListener('click', openDungeonSelection);

selectDungeon1.addEventListener('click', () => {
  window.location.href = 'dungeon.html';
});

selectDungeon2.addEventListener('click', () => {

  if (YuzuTree.getProgress().level < 2) return;

  window.location.href = 'dungeon2.html';

});

document.getElementById('closeDungeonSelect')
  .addEventListener('click', () => {
    dungeonSelectDialog.close();
  });
// Rabbit Sanctuary navigation

const rabbitButton =
  document.getElementById('enterRabbit');
function updateRabbitButton() {
  try {
    const journal = JSON.parse(
      localStorage.getItem('yuzuyuGardenJournal')
    ) || {};

    rabbitButton.hidden =
      journal.rabbitRescued !== true;

  } catch (error) {
    rabbitButton.hidden = true;

    console.error('Rabbit loading error:', error);
  }
}

rabbitButton.addEventListener('click', () => {
  if (!rabbitButton.hidden) {
    window.location.href = 'rabbit.html';
  }
});

window.addEventListener('storage', updateRabbitButton);
window.addEventListener('message', event => {
  if (
    event.origin === window.location.origin &&
    event.data?.type === 'refreshGarden'
  ) {
    updateRabbitButton();
  }
});

updateRabbitButton();

// Training Hall entrance
document.getElementById('enterDojo').addEventListener('click', () => {
  window.location.href = 'dojo.html';
});
// Hidden Forest entrance

document.getElementById('enterForest')
  .addEventListener('click', () => {

    window.location.href = 'forest.html';

  });
selectDungeon3.addEventListener('click', () => {

  if (YuzuTree.getProgress().level < 3) return;

  window.location.href = 'dungeon3.html';

});
