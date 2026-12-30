// Sacred Dungeon progression

const JOURNAL_KEY = 'yuzuyuGardenJournal';
const DUNGEON = Number(
  document.body.dataset.dungeon || 1
);

const GATE_KEY = DUNGEON === 1
  ? 'dungeonGateUnlocked'
  : `dungeon${DUNGEON}GateUnlocked`;

function canAccessDungeon() {

  if (DUNGEON === 1) return true;

  if (DUNGEON === 2 || DUNGEON === 3) {
    return typeof YuzuTree !== 'undefined' &&
      YuzuTree.getProgress().level >= DUNGEON;
  }

  return false;
}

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

    if (journal[GATE_KEY] === true) {

      if (DUNGEON === 1 && journal.bossHP === 0) {

        dialogue.textContent =
          'The darkness has finally lifted. ' +
          'Now that Gakuro is gone, we can search these ruins safely.';

      } else if (DUNGEON === 2 && journal.shigureHP === 0) {

        dialogue.textContent =
          'Shigure is finally free, and the sacred waters ' +
          'are flowing once more. We can now search these ruins safely.';

      } else if (DUNGEON === 3 && journal.kagariHP === 0) {

        dialogue.textContent =
          'The sacred flames are peaceful once more. ' +
          'Kagari is finally free from his endless duty. ' +
          'We can now search the sanctuary safely.';

      } else {

        dialogue.textContent =
          'The seal has been broken. ' +
          'We can now venture into the forgotten depths.';

      }

      unlockButton.textContent = 'Gate Unlocked';
      unlockButton.disabled = true;
    }

  } catch (error) {
    console.error('Could not load dungeon:', error);
  }
}
// Unlock the sacred gate

function unlockDungeonGate() {

  if (!canAccessDungeon()) {
    dialogue.textContent =
      'The Sacred Yuzu Tree must awaken before we can enter.';
    return;
  }

  try {
    const journal = readDungeonJournal();

   if (journal[GATE_KEY] === true) {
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
 journal[GATE_KEY] = true;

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
if (journal[GATE_KEY]) {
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
  if (DUNGEON !== 1) return false;
  const cleanName =
    String(name || '').trim().slice(0, 20);

  if (!cleanName) return false;

  try {
    const journal = readDungeonJournal();

    if (journal.rabbitRescued) return false;

    if (!journal.exploration?.rabbitPending) {
      return false;
    }

    journal.rabbitName = cleanName;
    journal.rabbitRescued = true;
    journal.rabbitAffection = 0;

    journal.exploration.rabbitPending = false;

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
// Dungeon exploration interface

const explorationPanel =
  document.getElementById('explorationPanel');

const explorationLights =
  document.getElementById('explorationLights');

const lightButtons = {};
const searchRewardDialog =
  document.getElementById('searchRewardDialog');

const searchRewardAmount =
  document.getElementById('searchRewardAmount');

const searchRewardTotal =
  document.getElementById('searchRewardTotal');

const searchRewardFill =
  document.getElementById('searchRewardFill');

const searchRewardPercentage =
  document.getElementById('searchRewardPercentage');

const searchRewardContinue =
  document.getElementById('searchRewardContinue');
// Dungeon search story interface

const openDungeonSearch =
  document.getElementById('openDungeonSearch');

const searchIntroDialog =
  document.getElementById('searchIntroDialog');

const searchStoryTitle =
  document.getElementById('searchStoryTitle');

const searchStoryText =
  document.getElementById('searchStoryText');

const searchIntroSkip =
  document.getElementById('searchIntroSkip');

const searchIntroContinue =
  document.getElementById('searchIntroContinue');

let searchSelectionOpen = false;
let currentSearchIntro = null;
// Dungeon search stories

const searchStories = {

  cleansing: {
    title: 'The Cleansing of the Forgotten Depths',

    text: `Now that Gakuro has fallen, the darkness
that once filled these ruins is slowly fading.

But I can still sense traces of his corruption
deep within these forgotten chambers.

Perhaps there are things hidden here that
we could not discover before.

We should return with a light source and
carefully search the ruins.

Who knows? There may even be a little life
waiting for someone to rescue it.`
  },

  crystals: {
    title: 'The Crystals of Forgotten Faith',

    text: `Look! Do you see those tiny blue lights
among the ancient stones?

These are Sacred Crystals, remnants of the
faith that once protected our town.

For centuries, the prayers of the townspeople
filled these underground chambers with
sacred energy.

If we gather enough of these crystals,
we may be able to create a powerful barrier
around the Sacred Yuzu Tree.

But first, we must defeat all five ancient
monsters and cleanse their corruption.

One day, we will make sure that this
tragedy can never happen again.`
  }

};
// Open the dungeon search interface

function openSearchInterface() {

  const status = YuzuExploration.getStatus(DUNGEON);

  if (!status.searchAvailable || status.searchActive) {
    return;
  }

  if (!status.rabbitRescued && !status.searchIntroSeen) {

    showSearchIntro('cleansing');
    return;

  }

  if (status.rabbitRescued && !status.crystalIntroSeen) {

    showSearchIntro('crystals');
    return;

  }

  searchSelectionOpen = true;

  updateExploration();
}

// Display the appropriate search story

function showSearchIntro(type) {

  if (
    !searchIntroDialog ||
    !searchStoryTitle ||
    !searchStoryText ||
    searchIntroDialog.open
  ) {
    return;
  }

const story = DUNGEON === 3
  ? (type === 'cleansing'
    ? {
        title: 'The Crimson Sanctuary',
        text: 'Kagari is free. Let us search the ashes for forgotten treasures.'
      }
    : {
        title: 'Crystals Among the Ashes',
        text: 'Our rabbit has discovered sacred crystals beneath the ashes! Each search checkpoint reveals 200 Sacred Crystals.'
      })
  : DUNGEON === 2
  ? (
      type === 'cleansing'
        ? {
            title: 'The Purified Sanctuary',
            text: `Shigure is finally free.

The sacred waters are flowing once more.
Perhaps there are forgotten treasures beneath
these ancient ruins.

Let us search the sanctuary together.`
          }
        : {
            title: 'The Light Beneath the Waters',
            text: `Look at those beautiful blue lights!

Our little companion can sense the Sacred Crystals
hidden beneath the sanctuary.

There is even more sacred energy here than
in the first dungeon.

Let us gather it to protect the Sacred Yuzu Tree.`
          }
    )
  : searchStories[type];

  if (!story) return;

  currentSearchIntro = type;
  searchSelectionOpen = false;

  searchStoryTitle.textContent = story.title;
  searchStoryText.textContent = story.text;

  searchIntroDialog.showModal();

  updateExploration();
}

// Complete or skip the search introduction

function completeSearchIntro() {

  let success = false;

  if (currentSearchIntro === 'cleansing') {

    success = YuzuExploration.finishSearchIntro(DUNGEON);

  } else if (currentSearchIntro === 'crystals') {

    success = YuzuExploration.finishCrystalIntro(DUNGEON);

  }

  if (!success) {

    dialogue.textContent =
      'Could not save the search introduction.';

    return;
  }

  currentSearchIntro = null;

  searchIntroDialog.close();

  searchSelectionOpen = true;

  updateExploration();
}

// Connect search story buttons

openDungeonSearch?.addEventListener(
  'click',
  openSearchInterface
);

searchIntroContinue?.addEventListener(
  'click',
  completeSearchIntro
);

searchIntroSkip?.addEventListener(
  'click',
  completeSearchIntro
);

// Close the story without marking it as completed

searchIntroDialog?.addEventListener('cancel', () => {

  currentSearchIntro = null;
  searchSelectionOpen = false;

});
// Format milliseconds as minutes and seconds

function formatExplorationTime(ms) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);

  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return String(minutes).padStart(2, '0') + ':' +
    String(remaining).padStart(2, '0');
}

// Create light source buttons

for (const [type, light] of
  Object.entries(YuzuItems.lightSources)) {

  const button = document.createElement('button');

  button.type = 'button';

  button.addEventListener('click', () => {

    try {
     const status = YuzuExploration.getStatus(DUNGEON);
const searching =
  status.complete && status.searchAvailable;

if (searching) {

  const introSeen = status.rabbitRescued
    ? status.crystalIntroSeen
    : status.searchIntroSeen;

  if (!searchSelectionOpen || !introSeen) {
    return;
  }

}

const error = searching
  ? YuzuExploration.startSearch(type, DUNGEON)
  : YuzuExploration.start(type, DUNGEON);
if (error) {
  dialogue.textContent = error;
} else {

  if (searching) {
    searchSelectionOpen = false;
  }

  dialogue.textContent =
    `Our ${light.name} will guide us through the darkness.`;
}
      updateExploration();

    } catch (error) {
      console.error('Exploration error:', error);
      dialogue.textContent =
        'Could not save exploration progress.';
    }

  });

  lightButtons[type] = button;

  explorationLights.appendChild(button);
}
function showSearchReward(status) {

  if (
    !searchRewardDialog ||
    !status.searchReward ||
    document.querySelector('dialog[open]')
  ) {
    return;
  }

  const reward = status.searchReward;

  const earned = reward.crystals;
  const total = status.sacredCrystals;
  const goal = 40000;

  const percentage = Math.min(
    100,
    (total / goal) * 100
  );

  // Sacred Crystals

  searchRewardAmount.textContent =
    `+${earned.toLocaleString('en-US')} Sacred Crystals`;

  searchRewardTotal.textContent =
    `${total.toLocaleString('en-US')} / 40,000`;

  searchRewardFill.style.width =
    `${percentage}%`;

  searchRewardPercentage.textContent =
    `${percentage.toFixed(2)}%`;

  // Mushroom rewards

  const loot =
    document.getElementById('searchRewardLoot');

  const mushrooms =
    YuzuItems.normalizeMushrooms(reward.mushrooms);

  if (loot) {

    loot.replaceChildren();

    for (const [grade, count] of
      Object.entries(mushrooms)) {

      if (count < 1) continue;

      const mushroom = YuzuItems.mushrooms[grade];

      const row = document.createElement('div');
      row.className = 'search-loot-row';

      const name = document.createElement('span');

      name.textContent = `🍄 ${mushroom.name}`;
      name.style.color = mushroom.color;

      const quantity = document.createElement('strong');

      quantity.textContent = `+${count}`;
      quantity.style.color = mushroom.color;

      row.append(name, quantity);
      loot.appendChild(row);
    }

    // Sacred Guardian Seal rewards

const seals = YuzuGuardianSeals.normalize(reward.seals);

for (const [dungeon, count] of Object.entries(seals)) {

  if (count < 1) continue;

  const seal = YuzuGuardianSeals.seals[dungeon];

  const row = document.createElement('div');
  row.className = 'search-loot-row';

  const name = document.createElement('span');

  name.textContent = `📜 ${seal.name}`;
  name.style.color = '#E9A45E';

  const quantity = document.createElement('strong');

  quantity.textContent = `+${count}`;
  quantity.style.color = '#E9A45E';

  row.append(name, quantity);
  loot.appendChild(row);
}
    for(const drop of YuzuRanged.lootRows(reward.rangedLoot)){
      const item=YuzuRanged.ammo(drop.type,drop.grade);
      const row=document.createElement('div');row.className='search-loot-row';
      const name=document.createElement('span');name.textContent=item.icon+' '+item.name;name.style.color=item.color;
      const count=document.createElement('strong');count.textContent='+'+drop.count;
      row.append(name,count);loot.appendChild(row);
    }
    if(reward.fallenBow){
      const bow=YuzuRanged.bow(reward.fallenBow);
      if(bow){
        const title=document.createElement('h3');title.textContent='The Fallen Archer';loot.appendChild(title);
        const cg=document.createElement('img');cg.src='assets/dungeon/fallen-adventurer/archer.webp';
        cg.alt='Koharu discovers a forgotten archer and their bow.';
        cg.style.cssText='display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border-radius:10px;margin:8px 0;';
        cg.addEventListener('error',()=>cg.hidden=true);loot.appendChild(cg);
        const note=document.createElement('p');note.textContent='Koharu: May your soul find peace. Your bow will help us protect those who remain.';
        loot.appendChild(note);
        const row=document.createElement('div');row.className='search-loot-row';
        row.textContent=bow.icon+' '+bow.name+' · +'+bow.bonus+' arrow damage · Permanent';row.style.color=bow.color;loot.appendChild(row);
      }
    }
    // Fallen Adventurer bonus (weapon already placed in inventory).
    if (reward.fallenWeapon && Object.hasOwn(YuzuItems.grades, reward.fallenWeapon)) {
      const weapon = YuzuItems.grades[reward.fallenWeapon];

      const pilgrim = reward.fallenScene === 2;
      const title = document.createElement('h3');
      title.textContent = pilgrim ? 'The Forgotten Pilgrim' : 'The Fallen Knight';
      loot.appendChild(title);

      const cg = document.createElement('img');
      cg.src = pilgrim
        ? 'assets/dungeon/fallen-adventurer/pilgrim.webp'
        : 'assets/dungeon/fallen-adventurer/knight.webp';
      cg.alt = pilgrim
        ? 'Koharu pays her respects to a forgotten traveler wearing a sunburst clasp beside a sacred pool.'
        : 'Koharu discovers a fallen foreign knight wearing a golden sun emblem.';
      cg.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border-radius:10px;margin:8px 0;';
      cg.addEventListener('error', () => { cg.style.display = 'none'; });
      loot.appendChild(cg);

      const discovery = document.createElement('p');
      discovery.textContent = pilgrim
        ? 'A distant traveler rests beside the sacred waters. A faded golden sun adorns their cloak. You find a forgotten weapon among their belongings.'
        : 'A fallen knight rests against the ancient stone. Beneath the dust, a golden sun still shines upon the armor. A forgotten weapon lies nearby.';
      loot.appendChild(discovery);

      const row = document.createElement('div');
      row.className = 'search-loot-row';

      const name = document.createElement('span');
      name.textContent = `🗡️ ${weapon.weapon}`;
      name.style.color = weapon.color;

      const quantity = document.createElement('strong');
      quantity.textContent = '+1';
      quantity.style.color = weapon.color;

      row.append(name, quantity);
      loot.appendChild(row);
    }

    if (reward.blackPearlFound) {
      const pearl = document.createElement('div');
      pearl.className = 'search-loot-row';
      pearl.textContent = '⚫ Black Pearl discovered! Bring it to the blacksmith or Akuma.';
      pearl.style.color = '#d4b8ff';
      loot.appendChild(pearl);
    }
    if (reward.lastWillFound) {
      const letter = document.createElement('div');
      letter.className = 'search-loot-row';
      letter.textContent = '📜 The Last Will — a sealed letter of the Radiant Order.';
      letter.style.color = '#f6d69d';
      loot.appendChild(letter);
    }
    loot.hidden = loot.children.length === 0;
  }

  // Rare mirror discovery

  const mirror =
    document.getElementById('searchRewardMirror');

  if (mirror) {
    mirror.hidden = reward.mirrorFound !== true;
  }

  searchRewardDialog.showModal();
}
searchRewardContinue?.addEventListener('click', () => {

  YuzuExploration.dismissSearchReward(DUNGEON);

  searchRewardDialog.close();

  updateExploration();

});

searchRewardDialog?.addEventListener('cancel', (event) => {
  event.preventDefault();
});
// Update exploration display
function updateExploration() {
  try {
    const journal = readDungeonJournal();

    explorationPanel.hidden =
      journal[GATE_KEY] !== true;

    if (explorationPanel.hidden) return;

    const status = YuzuExploration.getStatus(DUNGEON);
const bossDefeated =
  DUNGEON === 1 ? journal.bossHP === 0 :
  DUNGEON === 2 ? journal.shigureHP === 0 :
  DUNGEON === 3 ? journal.kagariHP === 0 :
  false;

const victoryPending =
  DUNGEON === 1
    ? journal.gakuroReward?.claimed !== true ||
      journal.bossVictorySeen !== true
    : DUNGEON === 2
      ? journal.shigureReward?.claimed !== true ||
        journal.shigureVictorySeen !== true
      : journal.kagariReward?.claimed !== true ||
        journal.kagariVictorySeen !== true;

const battleButton =
  document.getElementById('enterBattle');

battleButton.hidden =
  !status.complete ||
  (bossDefeated && !victoryPending);

battleButton.textContent = bossDefeated
  ? '✨ Continue Victory Story'
  : 'Enter the Final Chamber';
  
    updateRabbitEncounter(status.rabbitPending);
    if (YuzuExploration.openLastWill(status)) return;
    if (status.searchReward) {
  showSearchReward(status);
}
  // Dungeon search interface

const searchPanel =
  document.getElementById('dungeonSearchPanel');

const searchText =
  document.getElementById('dungeonSearchText');

const introSeen = status.rabbitRescued
  ? status.crystalIntroSeen
  : status.searchIntroSeen;

if (
  status.searchActive ||
  !status.searchAvailable ||
  !introSeen
) {
  searchSelectionOpen = false;
}

if (searchPanel && searchText) {

  searchPanel.hidden =
    !status.searchAvailable && !status.searchActive;

  if (openDungeonSearch) {

    openDungeonSearch.hidden =
      status.searchActive || searchSelectionOpen;

  }

  if (status.searchActive) {

    searchText.textContent =
      'Searching the ruins: ' +
      formatExplorationTime(status.searchRemainingMs);

  } else if (searchSelectionOpen) {

    searchText.textContent =
      'Select a light source to search the remaining ruins.';

  } else {

    searchText.textContent =
      'There may still be forgotten treasures hidden within these ruins.';

  }
}

// Show light sources only when needed

explorationLights.hidden =
  status.complete &&
  (
    !status.searchAvailable ||
    status.searchActive ||
    !searchSelectionOpen ||
    !introSeen
  );

    document.getElementById('explorationFill')
      .style.width = `${status.percentage}%`;

    document.getElementById('explorationRemaining')
      .textContent = status.complete
        ? 'Exploration Complete!'
        : `Exploration remaining: ${
          formatExplorationTime(status.remainingMs)
        }`;

    const lightRemaining =
      document.getElementById('lightRemaining');

    if (status.complete) {
      lightRemaining.textContent =
        'The final chamber has been discovered.';

    } else if (status.active) {
      const light =
        YuzuItems.lightSources[status.activeLight];

      lightRemaining.textContent =
        `${light.icon} ${light.name}: ${
          formatExplorationTime(status.lightRemainingMs)
        } remaining`;

    } else {
      lightRemaining.textContent =
        'No active light source. Select one to continue.';
    }

    // Refresh inventory quantities

    for (const [type, light] of
      Object.entries(YuzuItems.lightSources)) {

      const count = journal.lights?.[type] || 0;

      const button = lightButtons[type];

      button.innerHTML = `
        <div>${light.icon}</div>
        <strong>${light.name}</strong>
        <div>${light.minutes} min</div>
        <div>×${count}</div>
      `;
button.disabled =
  count < 1 ||
  status.active ||
  status.searchActive ||
  (
    status.complete &&
    (
      !status.searchAvailable ||
      !searchSelectionOpen ||
      !introSeen
    )
  );
    }

  } catch (error) {
    console.error('Exploration update error:', error);
  }
}

// Rabbit rescue event

const rabbitEncounter =
  document.getElementById('rabbitEncounter');

const rabbitNameInput =
  document.getElementById('rabbitNameInput');

const meetRabbitButton =
  document.getElementById('meetRabbit');

let rabbitEncounterShown = false;

function showRabbitEncounter() {
  if (DUNGEON !== 1 || rabbitEncounter.open) return;

  document.getElementById('rabbitNameStatus')
    .textContent = '';

  rabbitEncounter.showModal();
  rabbitEncounterShown = true;
}

function updateRabbitEncounter(pending) {
  meetRabbitButton.hidden = !pending;

  if (pending && !rabbitEncounterShown) {
    showRabbitEncounter();
  }
}

meetRabbitButton.addEventListener(
  'click',
  showRabbitEncounter
);

// Name and adopt the rabbit

document.getElementById('adoptRabbitButton')
  .addEventListener('click', () => {

    const name = rabbitNameInput.value.trim();

    if (!name) {
      document.getElementById('rabbitNameStatus')
        .textContent = 'Please choose a name.';

      return;
    }

    if (adoptRabbit(name)) {

      rabbitEncounter.close();

      dialogue.textContent =
        `Welcome home, ${name}! You are safe with us now.`;

      updateExploration();

    } else {
      document.getElementById('rabbitNameStatus')
        .textContent = 'Could not adopt your companion.';
    }

  });

// Postpone adoption

document.getElementById('rabbitLater')
  .addEventListener('click', () => {
    rabbitEncounter.close();
  });

// Enter the boss chamber

document.getElementById('enterBattle')
  .addEventListener('click', () => {

    if (!canAccessDungeon()) return;

    const journal = readDungeonJournal();
    const status = YuzuExploration.getStatus(DUNGEON);

    if (!journal[GATE_KEY]) return;
    if (!status.complete) return;
const battlePages = {
  1: 'battle.html',
  2: 'battle2.html',
  3: 'battle3.html'
};

if (battlePages[DUNGEON]) {
  window.location.href = battlePages[DUNGEON];
}
  });

// Refresh every second

if (!canAccessDungeon()) {
  window.location.replace('garden.html');
} else {
  updateExploration();
  setInterval(updateExploration, 1000);
}
