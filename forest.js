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
        : '×'+(reward.quantity || 1);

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
function showForestEncounter() {

  const status = YuzuForest.getStatus();
  const encounter = status.encounter;

  if (!encounter) return;

  const stories = {

    wolf:
      'Koharu: Wait! A wolf is blocking our path. ' +
      'We can drive it away or quietly retreat.',

    bear:
      'Koharu: Be careful! That enormous bear ' +
      'does not look particularly friendly.',

    fox:
      'Koharu: Look at that little fox! ' +
      'I wonder what it wants to show us.',

    beehive:
      'Koharu: What a beautiful golden beehive! ' +
      'Perhaps we can gather some sacred honey.',

    satchel:
      'Koharu: Someone seems to have forgotten ' +
      'their satchel beside this old tree.'
  };

  document.getElementById('forestEncounterTitle')
    .textContent = encounter.name;

  document.getElementById('forestEncounterDialogue')
    .textContent = stories[encounter.type];

  const artwork =
    document.getElementById('forestEncounterArtwork');

  artwork.dataset.encounter = encounter.type;
  artwork.textContent = '';

  const hostile = encounter.maxHP > 0;

  document.getElementById('forestEncounterCombat')
    .hidden = !hostile;

  document.getElementById('forestEncounterCollect')
    .hidden = hostile;

  if (hostile) {

    document.getElementById('forestPlayerAction')
      .textContent = '⚔️ Awaiting your move.';

    document.getElementById('forestEnemyAction')
      .textContent = 'Awaiting enemy action.';

    renderForestBattle(status);
  }

  if (!encounterDialog.open) {
    encounterDialog.showModal();
  }
}

// Peaceful discovery

document.getElementById('forestEncounterCollect')
  .addEventListener('click', () => {

    const result = YuzuForest.resolveEncounter();

    if (result.error) {
      alert(result.error);
      return;
    }

    encounterDialog.close();

    showForestRewards(
      result.rewards,
      'Forest Discovery',
      result.message
    );

    updateForest();
  });

// Postpone encounter

document.getElementById('forestEncounterLater')
  .addEventListener('click', () => {

    encounterDialog.close();

  });

// Avoid encounter permanently

document.getElementById('forestEncounterRetreat')
  .addEventListener('click', () => {

    YuzuForest.retreatEncounter();

    encounterDialog.close();

    updateForest();
  });
function handleForestBattleResult(result) {

  if (result.error) {

    document.getElementById('forestPlayerAction')
      .textContent = result.error;

    return;
  }

  if (result.finished) {

    encounterDialog.close();

    showForestRewards(
      result.rewards || [],
      result.rewards?.length
        ? 'Encounter Completed!'
        : 'Return to Safety',
      result.message
    );

    updateForest();

    return;
  }

  renderForestBattle(
    YuzuForest.getStatus(),
    result.message
  );
}

function renderForestBattle(status, message = '') {

  const enemy = status.encounter;

  if (!enemy) return;

  // Health bars

  document.getElementById('forestEnemyHP')
    .textContent =
      `${enemy.name} — ${enemy.hp}/${enemy.maxHP} HP`;

  document.getElementById('forestEnemyFill')
    .style.width =
      `${enemy.hp / enemy.maxHP * 100}%`;

  document.getElementById('forestPlayerHP')
    .textContent =
      `Yuzuyu — ${status.playerHP}/100 HP`;

  document.getElementById('forestPlayerFill')
    .style.width =
      `${status.playerHP}%`;
  YuzuStamina.mount("forestPlayerFill");
  YuzuCombatFeedback.mount("forestPlayerFill",enemy.battleEffect,enemy.honeyEffect);

  // Compact combat summary

  if (message) {

    const counterPattern =
      /(?:Forest Wolf|Ancient Forest Bear) dealt \d+ damage\./;

    const counter = message.match(counterPattern);

    document.getElementById('forestPlayerAction')
      .textContent =
        `⚔️ ${message.replace(counterPattern, '').trim()}`;

    document.getElementById('forestEnemyAction')
      .textContent = counter
        ? `${enemy.icon} ${counter[0]}`
        : 'No counterattack.';
  }

  const effects = [];

  if (enemy.honeyEffect) {

    effects.push(
      `🍯 Protection: ${enemy.honeyEffect.remaining} turns`
    );
  }

  if (enemy.battleEffect) {

    const item =
      YuzuEnchantments.describe(enemy.battleEffect);

    if (item) {

      effects.push(
        `${item.icon} ${item.name}: ${enemy.battleEffect.remaining} turns`
      );
    }
  }

  document.getElementById('forestCombatEffects')
    .textContent = effects.length
      ? effects.join(' · ')
      : 'Choose your next action.';

  // Combat inventory

  const weapons =
    document.getElementById('forestBattleWeapons');

  const honey =
    document.getElementById('forestBattleHoney');

  const fruits =
    document.getElementById('forestBattleFruits');

  weapons.replaceChildren();
  honey.replaceChildren();
  fruits.replaceChildren();

  function addButton(
    container, icon, name,
    details, color, disabled, action
  ) {

    const button = document.createElement('button');

    button.type = 'button';

    button.style.borderColor = color;
    button.style.color = color;

    const symbol = document.createElement('span');
    symbol.textContent = icon;

    const title = document.createElement('strong');
    title.textContent = name;

    const info = document.createElement('small');
    info.textContent = details;

    button.append(symbol, title, info);

    button.disabled = disabled;

    button.addEventListener('click', () => {

      handleForestBattleResult(YuzuCombatFeedback.perform(action,container===weapons?"attack":"auto"));

    });

    container.appendChild(button);
  }

  // Weapons

  status.weapons.forEach((weapon, index) => {

    const grade = YuzuItems.grades[weapon.grade];

    if (!grade) return;

    const coating =
      YuzuEnchantments.describe(
        YuzuEnchantments.fromWeapon(weapon)
      );

    addButton(
      weapons,
      coating ? coating.icon : '🗡️',
      grade.weapon,
      `${YuzuEnchantments.weaponDamage(weapon)} base DMG · ${weapon.uses} uses`,
      grade.color,
      status.playerHP <= 0,
      () => YuzuForest.attackEncounter(index)
    );

  });

  for(const shot of YuzuRanged.currentOptions()){
    addButton(weapons,shot.icon,shot.name,shot.damage+' DMG · ×'+shot.count+' · No retaliation',shot.color,status.playerHP<=0,()=>YuzuForest.attackEncounter(shot.token));
  }
  // Honey

  for (const [grade, item] of
    Object.entries(YuzuItems.honey)) {

    const count = status.honey[grade] || 0;

    if (count < 1) continue;

    addButton(
      honey,
      '🍯',
      item.name,
      `-${Math.round(item.reduction * 100)}% DMG · ×${count}`,
      item.color,
      status.playerHP <= 0 || Boolean(enemy.honeyEffect),
      () => YuzuForest.useEncounterHoney(grade)
    );
  }

  // Healing fruits

  for (const [grade, item] of
    Object.entries(YuzuItems.grades)) {

    const count = status.fruits[grade] || 0;

    if (count < 1) continue;

    addButton(
      fruits,
      '🍋',
      item.fruit,
      `+${item.healing} HP · ${YuzuStamina.describeFruit(grade)} · ×${count}`,
      item.color,
      status.playerHP <= 0 || (status.playerHP >= 100 && YuzuStamina.current().full),
      () => YuzuForest.healEncounter(grade)
    );
  }

  if (!weapons.children.length) {
    weapons.textContent = 'No weapons available.';
  }

  if (!honey.children.length) {
    honey.textContent = 'No honey available.';
  }

  if (!fruits.children.length) {
    fruits.textContent = 'No fruits available.';
  }
}
