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
    },
    4: {
      weapons: 18,
      fruits: 12,
      mushrooms: 10,
      honey: 10,
      crystals: 3000,
      weights: [5, 15, 30, 30, 20]
    },
    5: { weapons:20, fruits:14, mushrooms:12, honey:12, crystals:4000, weights:[5,10,25,35,25] },
    6: { weapons:8, fruits:5, mushrooms:3, honey:3, crystals:500, weights:[25,25,25,15,10] },
    7: { weapons:24, fruits:16, mushrooms:14, honey:14, crystals:5000, weights:[3,7,25,35,30] },
    8: { weapons:28, fruits:18, mushrooms:16, honey:16, crystals:6000, weights:[2,5,23,35,35] },
    9: { weapons:30, fruits:20, mushrooms:20, honey:20, crystals:8000, weights:[1,4,20,35,40] }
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
    'honey',
    'arrows', 'shurikens'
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
    'honey',
    'arrows', 'shurikens'
  ]) {
    for (const grade of grades) {
      const count = rewards[type]?.[grade] || 0;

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
// Transfer chest rewards into available inventory space

function claim(journal) {
  const chest = normalize(journal.guardianRewardChest);
  const claimed = normalize();
  const caps = YuzuItems.inventoryCaps;

  journal.weapons = Array.isArray(journal.weapons)
    ? journal.weapons
    : [];

  journal.fruits = {...journal.fruits};
  journal.mushrooms = YuzuItems.normalizeMushrooms(journal.mushrooms);
  journal.honey = YuzuItems.normalizeHoney(journal.honey);

  // Claim weapons — highest rarity first

  for (const grade of [...grades].reverse()) {
    const space = Math.max(
      0,
      caps.weapons - journal.weapons.length
    );

    const amount = Math.min(
      space,
      chest.weapons[grade]
    );

    for (let i = 0; i < amount; i++) {
      journal.weapons.push({
        grade,
        uses: YuzuItems.grades[grade].uses
      });
    }

    chest.weapons[grade] -= amount;
    claimed.weapons[grade] = amount;
  }

  // Claim stackable consumables

  const limits = {
    fruits: caps.fruits,
    mushrooms: 99,
    honey: caps.honey
  };

  for (const type of Object.keys(limits)) {
    for (const grade of grades) {
      const current = journal[type][grade];

      const count =
        Number.isSafeInteger(current) && current >= 0
          ? current
          : 0;

      const space = Math.max(0, limits[type] - count);
      const amount = Math.min(space, chest[type][grade]);

      journal[type][grade] = count + amount;
      chest[type][grade] -= amount;
      claimed[type][grade] = amount;
    }
  }

  for(const type of YuzuRanged.types) for (const grade of grades) {
    const amount=YuzuRanged.addAmmo(journal,type,grade,chest[type][grade]);
    chest[type][grade]-=amount;claimed[type][grade]=amount;
  }
  journal.guardianRewardChest = chest;

  return {
    claimed,
    claimedCount: countPending(claimed),
    remainingCount: countPending(chest)
  };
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
      arrows: emptyCounts(), shurikens: emptyCounts(),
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

    for(const type of YuzuRanged.types){
      const amount=dungeon===6?3:3+dungeon;
      for(let i=0;i<amount;i++)rewards[type][rollGrade(dungeon)]++;
    }
    return rewards;
  }

return {
  tables,
  normalize,
  rollGrade,
  rollRewards,
  add,
  claim,
  countPending
};
})();
