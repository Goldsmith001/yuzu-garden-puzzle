// Hidden Forest interface

const forestDialogue =
  document.getElementById('forestDialogue');

const forestTimer =
  document.getElementById('forestTimer');

const forestFill =
  document.getElementById('forestFill');

const startButton =
  document.getElementById('startForest');

const collectButton =
  document.getElementById('collectForest');

const introDialog =
  document.getElementById('forestIntroDialog');

const rewardDialog =
  document.getElementById('forestRewardDialog');
const encounterButton =
  document.getElementById('openForestEncounter');

const encounterDialog =
  document.getElementById('forestEncounterDialog');

// Format expedition countdown

function formatForestTime(ms) {

  const seconds = Math.ceil(Math.max(0, ms) / 1000);

  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60
  ].map(n => String(n).padStart(2, '0')).join(':');
}

// Refresh expedition interface

function updateForest() {

  const status = YuzuForest.getStatus();

  forestFill.style.width = `${status.percentage}%`;

  startButton.hidden = status.active || status.ready;
  startButton.disabled = !status.canStart;

  collectButton.hidden = !status.ready;
  encounterButton.hidden = !status.encounter;

if (status.encounter) {

  startButton.hidden = true;
  collectButton.hidden = true;

  forestFill.style.width = '100%';

  forestTimer.textContent = 'A Mysterious Encounter';

  forestDialogue.textContent =
    'Wait! Something has caught my attention ' +
    'among the trees. Shall we take a closer look?';

  return;
}

  if (status.active) {

    forestTimer.textContent =
      formatForestTime(status.remainingMs);

    forestDialogue.textContent =
      'The forest is peaceful today. ' +
      'Let us see what treasures await us.';

  } else if (status.ready) {

    forestTimer.textContent = 'Expedition Completed!';

    forestDialogue.textContent =
      'Look what we found! Let us bring these supplies home.';

  } else if (!status.canStart) {

    forestFill.style.width = '100%';

    forestTimer.textContent =
      'Next expedition: ' +
      formatForestTime(status.nextResetMs);

    forestDialogue.textContent =
      'We have gathered enough for today. ' +
      'Let us give the forest some time to recover.';

  } else {

    forestTimer.textContent = '04:00:00';

    forestDialogue.textContent =
      'The forest is full of little treasures. ' +
      'Shall we see what we can find today?';

  }
}

// Start expedition

startButton.addEventListener('click', () => {

  if (!YuzuForest.getStatus().introSeen) {

    introDialog.showModal();
    return;

  }

  const error = YuzuForest.start();

  if (error) {
    alert(error);
  }

  updateForest();

});

// First visit story

document.getElementById('forestIntroContinue')
  .addEventListener('click', () => {

    YuzuForest.finishIntro();

    introDialog.close();

    updateForest();

  });

// Collect expedition rewards
function showForestRewards(rewards, title, message) {

  document.getElementById('forestRewardTitle')
    .textContent = title;

  document.getElementById('forestRewardDialogue')
    .textContent = message;

  const container =
    document.getElementById('forestRewards');

  container.replaceChildren();

  for (const reward of rewards) {

    const slot = document.createElement('div');

    slot.className = 'forest-reward-slot';
    slot.style.borderColor = reward.color;

    const icon = document.createElement('span');

    icon.className = 'forest-reward-icon';
    icon.textContent = reward.icon;

    const name = document.createElement('strong');

    name.textContent = reward.name;
    name.style.color = reward.color;

    const info = document.createElement('small');

    info.textContent = !reward.added
      ? 'Inventory full'
      : reward.guaranteed
        ? '×1 — Guaranteed'
        : '×1';

    slot.append(icon, name, info);

    container.appendChild(slot);
  }

  if (!rewardDialog.open) {
    rewardDialog.showModal();
  }
}

collectButton.addEventListener('click', () => {

  const result = YuzuForest.collect();

  if (result.error) {
    alert(result.error);
    updateForest();
    return;
  }

  showForestRewards(
    result.rewards,
    'Expedition Completed!',
    'Our little adventure was quite fruitful!'
  );

  updateForest();

});
document.getElementById('forestRewardContinue')
  .addEventListener('click', () => {

    rewardDialog.close();

    if (YuzuForest.getStatus().encounter) {
      showForestEncounter();
    }

  });

// Return to garden

document.getElementById('returnToGarden')
  .addEventListener('click', () => {

    window.location.href = 'garden.html';

  });

// Refresh timers

updateForest();

setInterval(updateForest, 1000);

if (!YuzuForest.getStatus().introSeen) {
  introDialog.showModal();
}
encounterButton.addEventListener('click', () => {

  showForestEncounter();

});
