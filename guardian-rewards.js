// Sacred Guardian Trial Rewards

const YuzuGuardianRewards = (() => {
  'use strict';

  const grades = [
    'common',
    'uncommon',
    'rare',
    'epic',
    'legendary'
  ];

  const tables = {
    1: {
      weapons: 8,
      fruits: 5,
      mushrooms: 3,
      honey: 3,
      crystals: 500,
      weights: [30, 30, 25, 10, 5]
    },
    2: {
      weapons: 12,
      fruits: 8,
      mushrooms: 4,
      honey: 5,
      crystals: 1000,
      weights: [20, 25, 30, 17, 8]
    },
    3: {
      weapons: 15,
      fruits: 10,
      mushrooms: 8,
      honey: 8,
      crystals: 2000,
      weights: [10, 20, 30, 28, 12]
    }
  };

  function rollGrade(dungeon) {
    const table = tables[dungeon];

    if (!table) return null;

    let roll = Math.random() * 100;

    for (let i = 0; i < grades.length; i++) {
      roll -= table.weights[i];

      if (roll < 0) {
        return grades[i];
      }
    }

    return 'common';
  }

  function emptyCounts() {
    return Object.fromEntries(
      grades.map(grade => [grade, 0])
    );
  }
// Persistent Guardian Reward Chest

function normalize(saved = {}) {
  const chest = {};

  for (const type of [
    'weapons',
    'fruits',
    'mushrooms',
    'honey'
  ]) {
    chest[type] = emptyCounts();

    for (const grade of grades) {
      const count = saved?.[type]?.[grade];

      chest[type][grade] =
        Number.isSafeInteger(count) && count >= 0
          ? count
          : 0;
    }
  }

  return chest;
}

function add(journal, rewards) {
  const chest = normalize(journal.guardianRewardChest);

  for (const type of [
    'weapons',
    'fruits',
    'mushrooms',
    'honey'
  ]) {
    for (const grade of grades) {
      const count = rewards[type][grade];

      chest[type][grade] = Math.min(
        Number.MAX_SAFE_INTEGER,
        chest[type][grade] + count
      );
    }
  }

  journal.guardianRewardChest = chest;

  const crystals = Number.isSafeInteger(journal.sacredCrystals)
    ? Math.max(0, journal.sacredCrystals)
    : 0;

  journal.sacredCrystals = Math.min(
    Number.MAX_SAFE_INTEGER,
    crystals + rewards.crystals
  );
}

function countPending(saved) {
  const chest = normalize(saved);

  return Object.values(chest).reduce(
    (total, items) =>
      total + Object.values(items).reduce(
        (sum, count) => sum + count,
        0
      ),
    0
  );
}
  function rollRewards(dungeon) {
    const table = tables[dungeon];

    if (!table) return null;

    const rewards = {
      weapons: emptyCounts(),
      fruits: emptyCounts(),
      mushrooms: emptyCounts(),
      honey: emptyCounts(),
      crystals: table.crystals
    };

    for (const type of [
      'weapons',
      'fruits',
      'mushrooms',
      'honey'
    ]) {
      for (let i = 0; i < table[type]; i++) {
        const grade = rollGrade(dungeon);
        rewards[type][grade]++;
      }
    }

    return rewards;
  }

return {
  tables,
  normalize,
  rollGrade,
  rollRewards,
  add,
  countPending
};
})();
