// Sacred Dungeon progression

const JOURNAL_KEY = 'yuzuyuGardenJournal';

const dialogue = document.getElementById('dungeonDialogue');
const unlockButton = document.getElementById('unlockGate');

function readDungeonJournal() {
  return JSON.parse(
    localStorage.getItem(JOURNAL_KEY)
  ) || {};
}

function updateDungeon() {
  try {
    const journal = readDungeonJournal();

    if (journal.dungeonGateUnlocked === true) {
      dialogue.textContent =
        'The seal has been broken. ' +
        'We can now venture into the forgotten depths.';

      unlockButton.textContent = 'Gate Unlocked';
      unlockButton.disabled = true;
    }
  } catch (error) {
    console.error('Could not load dungeon:', error);
  }
}

// Unlock the sacred gate

function unlockDungeonGate() {
  try {
    const journal = readDungeonJournal();

    if (journal.dungeonGateUnlocked === true) {
      updateDungeon();
      return;
    }

    if (
      !Number.isSafeInteger(journal.sacredKeys) ||
      journal.sacredKeys < 1
    ) {
      dialogue.textContent =
        'The seal is still too powerful. ' +
        'We need a Sacred Key. Perhaps another ' +
        'meditation will reveal one.';

      return;
    }

    journal.sacredKeys--;
    journal.dungeonGateUnlocked = true;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );

    updateDungeon();

    dialogue.textContent =
      'Look! The Sacred Key is glowing! ' +
      'The ancient seal has finally released. ' +
      'Stay close to me. I can feel something ' +
      'waiting beyond this gate.';

  } catch (error) {
    dialogue.textContent =
      'Could not save dungeon progress.';

    console.error('Dungeon unlock error:', error);
  }
}

unlockButton.addEventListener('click', unlockDungeonGate);

// Examine the gate

document.getElementById('dungeonGate')
  .addEventListener('click', () => {

    const journal = readDungeonJournal();

    if (journal.dungeonGateUnlocked) {
      dialogue.textContent =
        'The path is open. We must be careful.';
    } else {
      dialogue.textContent =
        'An ancient seal protects this entrance. ' +
        'We need a Sacred Key to release it.';
    }
  });

// Return to the garden

document.getElementById('returnToGarden')
  .addEventListener('click', () => {
    window.location.href = 'garden.html';
  });

updateDungeon();
function adoptRabbit(name) {
  const cleanName =
    String(name || '').trim().slice(0, 20);

  if (!cleanName) return false;

  try {
    const journal = readDungeonJournal();

    if (journal.rabbitRescued) return false;

    journal.rabbitName = cleanName;
    journal.rabbitRescued = true;
    journal.rabbitAffection = 0;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );

    return true;

  } catch (error) {
    console.error('Rabbit adoption failed:', error);
    return false;
  }
}
