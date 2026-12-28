// Sacred Garden item system

const YuzuItems = (() => {

  const grades = {
    common: {
  color: '#BFBFBF',
  weapon: 'Wooden Sword',
  damage: 5,
  uses: 3,
  fruit: 'Young Yuzu',
  healing: 10
},

    uncommon: {
  color: '#A9C987',
  weapon: 'Iron Sword',
  damage: 10,
  uses: 4,
  fruit: 'Ripe Yuzu',
  healing: 15
},
    rare: {
      color: '#75AAFF',
      weapon: 'Sacred Blade',
      damage: 20,
      uses: 5,
      fruit: 'Juicy Yuzu',
      healing: 20
    },

    epic: {
      color: '#C59AEE',
      weapon: 'Spirit Katana',
      damage: 35,
      uses: 6,
      fruit: 'Golden Yuzu',
      healing: 35
    },

    legendary: {
      color: '#E9A45E',
      weapon: 'Yuzu Divine Blade',
      damage: 50,
      uses: 10,
      fruit: 'Divine Yuzu',
      healing: 50
    }
  };
  const lightSources = {
  candle: {
    name: 'Candle',
    minutes: 5,
    icon: '🕯️',
    color: '#BFBFBF'
  },

  torch: {
    name: 'Torch',
    minutes: 10,
    icon: '🔥',
    color: '#A9C987'
  },

  lantern: {
    name: 'Lantern',
    minutes: 15,
    icon: '🏮',
    color: '#75AAFF'
  },

  sacredLantern: {
    name: 'Sacred Lantern',
    minutes: 20,
    icon: '✨',
    color: '#E9A45E'
  }
};
  const honey = {
  common: {
    name: 'Wild Honey',
    color: '#BFBFBF',
    reduction: 0.10,
    turns: 3
  },

  uncommon: {
    name: 'Blossom Honey',
    color: '#A9C987',
    reduction: 0.20,
    turns: 3
  },

  rare: {
    name: 'Golden Honey',
    color: '#75AAFF',
    reduction: 0.30,
    turns: 4
  },

  epic: {
    name: 'Spirit Honey',
    color: '#C59AEE',
    reduction: 0.40,
    turns: 4
  },

  legendary: {
    name: 'Sacred Nectar',
    color: '#E9A45E',
    reduction: 0.50,
    turns: 5
  }
};

function normalizeHoney(saved = {}) {

  const result = {};

  for (const grade of Object.keys(honey)) {

    const count = saved?.[grade];

    result[grade] = Number.isSafeInteger(count)
      ? Math.max(0, Math.min(20, count))
      : 0;

  }

  return result;
}
const inventoryCaps = {
  sacredKeys: 1,
  weapons: 30,
  fruits: 20,
  lights: 10,
  carrots: 99,
  honey: 20
};
  function normalizeHoneyEffect(saved) {

  if (!saved) return null;

  if (!Object.hasOwn(honey, saved.grade)) {
    return null;
  }

  if (
    !Number.isSafeInteger(saved.remaining) ||
    saved.remaining < 1
  ) {
    return null;
  }

  return {
    grade: saved.grade,
    remaining: Math.min(
      saved.remaining,
      honey[saved.grade].turns
    )
  };
}

  const dropChances = {
  3: {
    weapon: 0.15,
    fruit: 0.20,
    carrot: 0.25,
    light: 0.35
  },

  4: {
    weapon: 0.30,
    fruit: 0.35,
    carrot: 0.40,
    light: 0.50
  },

  5: {
    weapon: 0.50,
    fruit: 0.50,
    carrot: 0.60,
    light: 0.65
  }
};
  const rarityWeights = {
    3: [70, 20, 7, 2, 1],
    4: [45, 30, 18, 5, 2],
    5: [25, 30, 25, 15, 5]
  };

  // =============================================
// SACRED MUSHROOMS
// =============================================

const mushrooms = {

  common: {
    name: 'Woodland Mushroom',
    color: '#BFBFBF',
    poisonDamage: 2,
    cookedHealing: 5
  },

  uncommon: {
    name: 'Mosscap Mushroom',
    color: '#A9C987',
    poisonDamage: 4,
    cookedHealing: 10
  },

  rare: {
    name: 'Moonveil Mushroom',
    color: '#75AAFF',
    poisonDamage: 6,
    cookedHealing: 15
  },

  epic: {
    name: 'Spiritcap Mushroom',
    color: '#C59AEE',
    poisonDamage: 10,
    cookedHealing: 25
  },

  legendary: {
    name: 'Golden Yuzu Mushroom',
    color: '#E9A45E',
    poisonDamage: 15,
    cookedHealing: 40
  }

};

function normalizeMushrooms(saved = {}) {

  saved = saved || {};

  const result = {};

  for (const grade of Object.keys(mushrooms)) {

    const count = saved[grade];

    result[grade] = Number.isSafeInteger(count)
      ? Math.max(0, Math.min(99, count))
      : 0;

  }

  return result;
}
  function rollGrade(size) {
    const names = Object.keys(grades);
    const weights = rarityWeights[size] || rarityWeights[3];

    let roll = Math.random() * 100;

    for (let i = 0; i < names.length; i++) {
      roll -= weights[i];

      if (roll < 0) {
        return names[i];
      }
    }

    return 'common';
  }
function rollRewards(size, fortune = null) {
  const chance = dropChances[size];
  const adjust = rate =>
    fortune && typeof YuzuFortune !== 'undefined'
      ? YuzuFortune.adjustChance(rate, fortune)
      : rate;

  let weapon = null;
  let fruit = null;

  if (chance) {
    if (Math.random() < adjust(chance.weapon)) {
      const grade = rollGrade(size);

      weapon = {
        grade: grade,
        uses: grades[grade].uses
      };
    }

    if (Math.random() < adjust(chance.fruit)) {
      fruit = rollGrade(size);
    }
  }

  const carrot =
    Math.random() < adjust((chance?.carrot || 0));

  let light = null;

if (Math.random() < adjust((chance?.light || 0))) {
  const grade = rollGrade(size);

  const lightGrades = {
    common: 'candle',
    uncommon: 'torch',
    rare: 'lantern',
    epic: 'sacredLantern',
    legendary: 'sacredLantern'
  };

  light = lightGrades[grade];
}

return { weapon, fruit, carrot, light };
}

return {
  grades,
  lightSources,
  inventoryCaps,
  mushrooms,
  normalizeMushrooms,
  rollGrade,
  rollRewards,
  honey,
normalizeHoney,
normalizeHoneyEffect,
};

})();
