// Hidden Forest expedition system

const YuzuForest = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const DURATION = 4 * 60 * 60 * 1000;
  const encounters = {

  wolf: {
    name: 'Forest Wolf',
    icon: '🐺',
    hp: 35,
    damage: 3
  },

  bear: {
    name: 'Ancient Forest Bear',
    icon: '🐻',
    hp: 80,
    damage: 7
  },

  fox: {
    name: 'The Lost Fox',
    icon: '🦊',
    hp: 0,
    damage: 0
  },

  beehive: {
    name: 'Rare Beehive',
    icon: '🐝',
    hp: 0,
    damage: 0
  },

  satchel: {
    name: 'Abandoned Satchel',
    icon: '🎒',
    hp: 0,
    damage: 0
  }

};

function rollEncounter(weapons) {

  let wolf = 0;
  let bear = 0;

  if (weapons >= 20) {
    wolf = 25;
    bear = 15;
  } else if (weapons >= 15) {
    wolf = 20;
    bear = 10;
  } else if (weapons >= 10) {
    wolf = 15;
    bear = 5;
  } else if (weapons >= 5) {
    wolf = 10;
  }

  const roll = Math.random() * 100;

  if (roll < wolf) return 'wolf';

  if (roll < wolf + bear) return 'bear';

  if (roll < wolf + bear + 4) return 'fox';

  if (roll < wolf + bear + 8) return 'beehive';

  if (roll < wolf + bear + 10) return 'satchel';

  return null;
}

  function dayKey(time = Date.now()) {
    const date = new Date(time);

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }
  function normalizeEncounter(saved) {

  if (!saved || !Object.hasOwn(encounters, saved.type)) {
    return null;
  }

  const item = encounters[saved.type];

  return {
    type: saved.type,
    battleEffect: item.hp > 0
  ? YuzuEnchantments.normalizeActive(saved.battleEffect)
  : null,

honeyEffect: item.hp > 0
  ? YuzuItems.normalizeHoneyEffect(saved.honeyEffect)
  : null,

    hp: item.hp === 0
      ? 0
      : Number.isSafeInteger(saved.hp)
        ? Math.max(1, Math.min(item.hp, saved.hp))
        : item.hp
  };
}

  function normalize(saved = {}) {

    const startedAt =
      Number.isSafeInteger(saved?.startedAt) &&
      saved.startedAt > 0 &&
      saved.startedAt <= 8640000000000000
        ? saved.startedAt
        : 0;

    return {
      introSeen: saved?.introSeen === true,
      encounter: normalizeEncounter(saved?.encounter),

weaponsAtStart:
  Number.isSafeInteger(saved?.weaponsAtStart)
    ? Math.max(0, saved.weaponsAtStart)
    : null,

      lastDay: startedAt
        ? dayKey(startedAt)
        : typeof saved?.lastDay === 'string'
          ? saved.lastDay
          : '',

      startedAt
    };
  }

  function readJournal() {

  const journal = JSON.parse(
    localStorage.getItem(JOURNAL_KEY)
  ) || {};

  journal.playerHP =
    Number.isSafeInteger(journal.playerHP)
      ? Math.max(0, Math.min(100, journal.playerHP))
      : 100;

  return journal;
}

  function saveJournal(journal, state) {

    journal.forestExpedition = state;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  function getStatus() {

    const journal = readJournal();
    const state = normalize(journal.forestExpedition);
    const now = Date.now();

    const remainingMs = state.startedAt
      ? Math.max(0, state.startedAt + DURATION - now)
      : 0;

    const active =
      state.startedAt > 0 && remainingMs > 0;

    const ready =
      state.startedAt > 0 && remainingMs === 0;

    const nextReset = new Date(now);
    nextReset.setHours(24, 0, 0, 0);

    return {
      introSeen: state.introSeen,
      playerHP: journal.playerHP,

weapons: Array.isArray(journal.weapons)
  ? journal.weapons
  : [],

honey: YuzuItems.normalizeHoney(journal.honey),

fruits: journal.fruits || {},
      encounter: state.encounter
  ? {
      ...encounters[state.encounter.type],
      ...state.encounter,
      maxHP: encounters[state.encounter.type].hp
    }
  : null,
      active,
      ready,
      remainingMs,
canStart:
  !state.encounter &&
  !state.startedAt &&
  state.lastDay !== dayKey(now),

      nextResetMs: nextReset.getTime() - now,

      percentage: state.startedAt
        ? Math.max(0, Math.min(
            100,
            (1 - remainingMs / DURATION) * 100
          ))
        : 0
    };
  }

  function finishIntro() {

    const journal = readJournal();
    const state = normalize(journal.forestExpedition);

    state.introSeen = true;

    saveJournal(journal, state);
  }

  function start() {

    const journal = readJournal();
    const state = normalize(journal.forestExpedition);
    const now = Date.now();
    
    if (state.encounter) {
  return 'Resolve your previous forest encounter first.';
}

    if (state.startedAt) {
      return 'An expedition is already awaiting completion.';
    }

    if (state.lastDay === dayKey(now)) {
      return 'Return tomorrow for another expedition.';
    }

    if (!state.introSeen) {
      return 'Complete the forest introduction first.';
    }

    state.startedAt = now;
    state.weaponsAtStart =
  Array.isArray(journal.weapons)
    ? journal.weapons.length
    : 0;
    state.lastDay = dayKey(now);

    saveJournal(journal, state);

    return null;
  }

  // Forest-specific rarity chances

  function rollGrade() {

    const roll = Math.random() * 100;

    if (roll < 60) return 'common';
    if (roll < 85) return 'uncommon';
    if (roll < 95) return 'rare';
    if (roll < 99) return 'epic';

    return 'legendary';
  }

 function addForestSupplies(
  journal,
  rewards,
  amount,
  types = ['mushroom', 'fruit', 'carrot', 'light', 'honey']
) {

  const caps = YuzuItems.inventoryCaps;

  journal.mushrooms =
    YuzuItems.normalizeMushrooms(journal.mushrooms);

  journal.honey =
    YuzuItems.normalizeHoney(journal.honey);

  journal.fruits ||= {};
  journal.lights ||= {};

  function add(inventory, key, cap, icon, name, color) {

    const count = inventory[key] || 0;
    const added = count < cap;

    if (added) {
      inventory[key] = count + 1;
    }

    rewards.push({ icon, name, color, added });
  }

  for (let i = 0; i < amount; i++) {

    const type = types[
      Math.floor(Math.random() * types.length)
    ];

    const grade = rollGrade();

    if (type === 'mushroom') {

      const item = YuzuItems.mushrooms[grade];

      add(journal.mushrooms, grade, 99,
        '🍄', item.name, item.color);

    } else if (type === 'fruit') {

      const item = YuzuItems.grades[grade];

      add(journal.fruits, grade, caps.fruits,
        '🍋', item.fruit, item.color);

    } else if (type === 'carrot') {

      add(journal, 'carrots', caps.carrots,
        '🥕', 'Carrot', '#E9A45E');

    } else if (type === 'honey') {

      const item = YuzuItems.honey[grade];

      add(journal.honey, grade, caps.honey,
        '🍯', item.name, item.color);

    } else if (type === 'light') {

      const lightGrades = {
        common: 'candle',
        uncommon: 'torch',
        rare: 'lantern',
        epic: 'sacredLantern',
        legendary: 'sacredLantern'
      };

      const key = lightGrades[grade];
      const item = YuzuItems.lightSources[key];

      add(journal.lights, key, caps.lights,
        item.icon, item.name, item.color);
    }
  }
}

  function collect() {

    const journal = readJournal();
    const state = normalize(journal.forestExpedition);

    if (
      !state.startedAt ||
      Date.now() < state.startedAt + DURATION
    ) {
      return {
        error: 'The expedition is not finished.',
        rewards: []
      };
    }

    const caps = YuzuItems.inventoryCaps;

    journal.mushrooms =
      YuzuItems.normalizeMushrooms(journal.mushrooms);

    journal.honey =
      YuzuItems.normalizeHoney(journal.honey);

    journal.fruits ||= {};
    journal.lights ||= {};
 if (!Array.isArray(journal.weapons)) {
  journal.weapons = [];
}

const encounterType = rollEncounter(
  state.weaponsAtStart ?? journal.weapons.length
);

const rewards = [];

    function addStack(inventory, key, cap, item) {

      const count = inventory[key] || 0;
      const added = count < cap;

      if (added) {
        inventory[key] = count + 1;
      }

      rewards.push({ ...item, added });
    }

    const types = [
      'mushroom',
      'fruit',
      'carrot',
      'light',
      'honey'
    ];

    // Three random supplies

    for (let i = 0; i < 3; i++) {

      const type = types[
        Math.floor(Math.random() * types.length)
      ];

      const grade = rollGrade();

      if (type === 'mushroom') {

        const item = YuzuItems.mushrooms[grade];

        addStack(journal.mushrooms, grade, 99, {
          icon: '🍄',
          name: item.name,
          color: item.color
        });

      } else if (type === 'fruit') {

        const item = YuzuItems.grades[grade];

        addStack(journal.fruits, grade, caps.fruits, {
          icon: '🍋',
          name: item.fruit,
          color: item.color
        });

      } else if (type === 'carrot') {

        addStack(journal, 'carrots', caps.carrots, {
          icon: '🥕',
          name: 'Carrot',
          color: '#E9A45E'
        });

      } else if (type === 'honey') {

        const item = YuzuItems.honey[grade];

        addStack(journal.honey, grade, caps.honey, {
          icon: '🍯',
          name: item.name,
          color: item.color
        });

      } else {

        const lightGrades = {
          common: 'candle',
          uncommon: 'torch',
          rare: 'lantern',
          epic: 'sacredLantern',
          legendary: 'sacredLantern'
        };

        const key = lightGrades[grade];
        const item = YuzuItems.lightSources[key];

        addStack(journal.lights, key, caps.lights, {
          icon: item.icon,
          name: item.name,
          color: item.color
        });
      }
    }

    // Fourth reward — guaranteed Wooden Sword

    const sword = YuzuItems.grades.common;

    const added =
      journal.weapons.length < caps.weapons;

    if (added) {

      journal.weapons.push({
        grade: 'common',
        uses: sword.uses
      });
    }

    rewards.push({
      icon: '🗡️',
      name: sword.weapon,
      color: sword.color,
      guaranteed: true,
      added
    });
// Complete expedition and save its encounter

state.encounter = encounterType
  ? {
      type: encounterType,
      hp: encounters[encounterType].hp
    }
  : null;

state.weaponsAtStart = null;
state.startedAt = 0;

    saveJournal(journal, state);

    return {
      error: null,
      rewards
    };
  }
  function resolveEncounter() {

  const journal = readJournal();
  const state = normalize(journal.forestExpedition);
  const rewards = [];

  if (!state.encounter) {
    return { error: 'There is no encounter.', rewards };
  }

  const type = state.encounter.type;

  let message = '';

  if (type === 'fox') {

    addForestSupplies(journal, rewards, 2, ['carrot']);

    message = 'The little fox left us two carrots.';

  } else if (type === 'beehive') {

    addForestSupplies(journal, rewards, 2, ['honey']);

    message = 'We discovered sacred forest honey!';

  } else if (type === 'satchel') {

    addForestSupplies(journal, rewards, 1, ['light']);

    message = 'We found supplies inside the old satchel.';

  } else {

    return {
      error: 'This encounter requires combat or retreat.',
      rewards
    };
  }

  state.encounter = null;

  saveJournal(journal, state);

  return { error: null, message, rewards };
}

function retreatEncounter() {

  const journal = readJournal();
  const state = normalize(journal.forestExpedition);

  if (!state.encounter) return false;

  state.encounter = null;

  saveJournal(journal, state);

  return true;
}
function attackEncounter(index) {

  const journal = readJournal();
  const state = normalize(journal.forestExpedition);
  const encounter = state.encounter;

  const rewards = [];

  if (!encounter || encounter.hp <= 0) {
    return { error: 'No hostile encounter.', rewards };
  }

  if (journal.playerHP <= 0) {
    return { error: 'Recover your health first.', rewards };
  }

  const weapon = journal.weapons?.[index];

  if (
    !Number.isSafeInteger(index) ||
    !weapon ||
    !Object.hasOwn(YuzuItems.grades, weapon.grade) ||
    !Number.isSafeInteger(weapon.uses) ||
    weapon.uses < 1
  ) {
    return { error: 'No usable weapon.', rewards };
  }

  const enemy = encounters[encounter.type];
  const grade = YuzuItems.grades[weapon.grade];

  const damage = Math.min(encounter.hp, grade.damage);

  encounter.hp -= damage;

  const messages = [
    `You dealt ${damage} damage!`
  ];

  // Activate weapon enchantment

  const coating =
    YuzuEnchantments.fromWeapon(weapon);

  if (coating) {

    const info = YuzuEnchantments.describe(coating);

    encounter.battleEffect = {
      ...coating,
      remaining: info.turns
    };

    delete weapon.coating;
    delete weapon.poisonGrade;

    messages.push(`${info.icon} ${info.name} activated.`);
  }

  // Consume weapon durability

  weapon.uses--;

  if (weapon.uses === 0) {
    journal.weapons.splice(index, 1);
  }

  // Process active weapon enchantments

  const effect = encounter.battleEffect;

  if (effect) {

    const info = YuzuEnchantments.describe(effect);

    if (info.type === 'oil') {

      const healed = Math.min(
        100 - journal.playerHP,
        info.amount
      );

      journal.playerHP += healed;

      messages.push(`Restored ${healed} HP.`);

    } else {

      const bonus = Math.min(
        encounter.hp,
        info.amount
      );

      encounter.hp -= bonus;

      messages.push(`${info.icon} +${bonus} damage.`);
    }

    effect.remaining--;

    if (effect.remaining <= 0) {
      encounter.battleEffect = null;
    }
  }

  // Victory — the animal retreats deeper into the forest

  if (encounter.hp <= 0) {

    addForestSupplies(
      journal,
      rewards,
      encounter.type === 'bear' ? 2 : 1
    );

    messages.push(`${enemy.name} retreated!`);

    state.encounter = null;

    saveJournal(journal, state);

    return {
      error: null,
      message: messages.join(' '),
      rewards,
      finished: true
    };
  }

  // Enemy counterattack

  let incomingDamage = enemy.damage;

  if (encounter.honeyEffect) {

    const honey = YuzuItems.honey[
      encounter.honeyEffect.grade
    ];

    incomingDamage = Math.max(
      1,
      Math.min(
        enemy.damage - 1,
        Math.round(enemy.damage * (1 - honey.reduction))
      )
    );

    messages.push(
      `🍯 Honey prevented ${enemy.damage - incomingDamage} damage.`
    );

    encounter.honeyEffect.remaining--;

    if (encounter.honeyEffect.remaining <= 0) {
      encounter.honeyEffect = null;
    }
  }

  const received = Math.min(
    journal.playerHP,
    incomingDamage
  );

  journal.playerHP -= received;

  messages.push(`${enemy.name} dealt ${received} damage.`);

  // Defeat — retreat without losing the expedition loot

  if (journal.playerHP === 0) {

    state.encounter = null;
journal.battleEffect = null;
journal.shigureBattleEffect = null;
journal.kagariBattleEffect = null;

journal.honeyBattleEffect = null;
journal.shigureHoneyBattleEffect = null;
journal.kagariHoneyBattleEffect = null;

    messages.push('Koharu helped you retreat to safety.');
  }

  saveJournal(journal, state);

  return {
    error: null,
    message: messages.join(' '),
    rewards,
    finished: state.encounter === null
  };
}
  function useEncounterHoney(grade) {

  const journal = readJournal();
  const state = normalize(journal.forestExpedition);

  const encounter = state.encounter;

  if (!encounter || encounter.hp <= 0 ||
      journal.playerHP <= 0) {

    return { error: 'Honey cannot be used right now.' };
  }

  if (encounter.honeyEffect) {
    return { error: 'Honey protection is already active.' };
  }

  journal.honey =
    YuzuItems.normalizeHoney(journal.honey);

  if (!Object.hasOwn(YuzuItems.honey, grade) ||
      journal.honey[grade] < 1) {

    return { error: 'No honey available.' };
  }

  const item = YuzuItems.honey[grade];

  journal.honey[grade]--;

  encounter.honeyEffect = {
    grade,
    remaining: item.turns
  };

  saveJournal(journal, state);

  return {
    error: null,
    message: `🍯 ${item.name} activated!`
  };
}

function healEncounter(grade) {

  const journal = readJournal();
  const state = normalize(journal.forestExpedition);

  if (!state.encounter || state.encounter.hp <= 0 ||
      journal.playerHP <= 0) {

    return { error: 'Cannot heal right now.' };
  }

  if (!Object.hasOwn(YuzuItems.grades, grade) ||
      !journal.fruits?.[grade]) {

    return { error: 'No fruit available.' };
  }

  if (journal.playerHP >= 100) {
    return { error: 'Health is already full.' };
  }

  const restored = Math.min(
    100 - journal.playerHP,
    YuzuItems.grades[grade].healing
  );

  journal.playerHP += restored;
  journal.fruits[grade]--;

  saveJournal(journal, state);

  return {
    error: null,
    message: `🍋 Restored ${restored} HP!`
  };
}
 return {
  normalize,
  getStatus,
  finishIntro,
  start,
  collect,
  resolveEncounter,
  retreatEncounter,
  attackEncounter,
  useEncounterHoney,
  healEncounter
};

})();
