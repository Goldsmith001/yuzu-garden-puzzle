// Sacred Yuzu Tree progression

const YuzuTree = (() => {

  const HP_KEY = 'yuzuyuTreeHP';

  const stages = [
    { level: 1, name: 'Silent Remnant', requiredHP: 100 },
    { level: 2, name: 'First Awakening', requiredHP: 200 },
    { level: 3, name: 'Sacred Bloom', requiredHP: 300 },
    { level: 4, name: 'Guardian Reborn', requiredHP: 0 }
  ];

  const rewards = {
    3: 1,
    4: 3,
    5: 5
  };

  const MAX_TOTAL_HP = stages.reduce(
    (total, stage) => total + stage.requiredHP, 0
  );

  function readHP() {
    try {
      return Math.max(
        0,
        Math.min(
          MAX_TOTAL_HP,
          Number(localStorage.getItem(HP_KEY)) || 0
        )
      );
    } catch (error) {
      console.error('Could not load tree HP:', error);
      return 0;
    }
  }
function hasAwakeningTalisman() {
  try {
    const journal = JSON.parse(
      localStorage.getItem('yuzuyuGardenJournal')
    ) || {};

    return journal.awakeningTalisman === true ||
      journal.bossHP === 0;

  } catch (error) {
    return false;
  }
}
  function hasBloomTalisman() {
  try {

    const journal = JSON.parse(
      localStorage.getItem('yuzuyuGardenJournal')
    ) || {};

    return journal.bloomTalisman === true;

  } catch (error) {
    return false;
  }
}
function hasRebirthTalisman() {
  try {
    const journal = JSON.parse(
      localStorage.getItem('yuzuyuGardenJournal')
    ) || {};

    return journal.rebirthTalisman === true;

  } catch (error) {
    return false;
  }
}
  function getProgress(totalHP = readHP()) {

  // Lock Level 2 until Gakuro is defeated

  const firstStage = stages[0];

  if (
    totalHP >= firstStage.requiredHP &&
    !hasAwakeningTalisman()
  ) {
    return {
      level: 1,
      name: firstStage.name,
      hp: firstStage.requiredHP,
      maxHP: firstStage.requiredHP,
      percentage: 100,
      healthText: '100 / 100 HP',
    awaitingTalisman: true,
    requiredTalisman: 'Talisman of Awakening',
    complete: false
    };
  }

  let remainingHP = totalHP;

    for (const stage of stages) {

      if (stage.requiredHP === 0) {
        return {
          level: stage.level,
          name: stage.name,
          percentage: 100,
          healthText: 'Fully Restored',
          complete: true
        };
      }

      if (remainingHP < stage.requiredHP) {
        return {
          level: stage.level,
          name: stage.name,
          hp: remainingHP,
          maxHP: stage.requiredHP,
          percentage:
            remainingHP / stage.requiredHP * 100,
          healthText:
            `${remainingHP} / ${stage.requiredHP} HP`,
          complete: false
        };
      }
      // Lock Level 3 until Sacred Bloom is obtained

if (
  stage.level === 2 &&
  !hasBloomTalisman()
) {
  return {
    level: 2,
    name: stage.name,
    hp: stage.requiredHP,
    maxHP: stage.requiredHP,
    percentage: 100,
    healthText:
      `${stage.requiredHP} / ${stage.requiredHP} HP`,
    awaitingTalisman: true,
    requiredTalisman: 'Talisman of Sacred Bloom',
    complete: false
  };
}
// Lock Level 4 until the Talisman of Rebirth is obtained

if (
  stage.level === 3 &&
  !hasRebirthTalisman()
) {
  return {
    level: 3,
    name: stage.name,
    hp: stage.requiredHP,
    maxHP: stage.requiredHP,
    percentage: 100,
    healthText: '300 / 300 HP',
    awaitingTalisman: true,
    requiredTalisman: 'Talisman of Rebirth',
    complete: false
  };
}
      remainingHP -= stage.requiredHP;
    }
  }

  function restoreAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return 0;
  }

  const previousHP = readHP();

  const totalHP = Math.min(
    MAX_TOTAL_HP,
    previousHP + amount
  );

  try {
    localStorage.setItem(HP_KEY, String(totalHP));

  } catch (error) {
    console.error('Could not save tree HP:', error);
    return 0;
  }

  return totalHP - previousHP;
}

function restoreHP(size) {
  return restoreAmount(rewards[size] || 0);
}

return {
  readHP,
  getProgress,
  restoreHP,
  restoreAmount,
  MAX_TOTAL_HP
};

})();
