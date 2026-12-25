// Sacred Guardian Trials

const YuzuDojoTrials = (() => {

  'use strict';

  const KEY = 'yuzuyuGardenJournal';

  const guardians = {
    1: {
      name: 'Gakuro (Sealed)',
      hp: 500,
      damage: 5,
      bossKey: 'bossHP'
    },
    2: {
      name: 'Shigure (Sealed)',
      hp: 1000,
      damage: 8,
      bossKey: 'shigureHP'
    },
    3: {
      name: 'Kagari (Sealed)',
      hp: 1500,
      damage: 12,
      bossKey: 'kagariHP'
    }
  };

  function normalize(saved) {

    const guardian = guardians[saved?.dungeon];

    if (
      !guardian ||
      !Number.isSafeInteger(saved.dungeon) ||
      !Number.isSafeInteger(saved.hp) ||
      saved.hp < 1 ||
      saved.hp > guardian.hp
    ) {
      return null;
    }

   return {
  dungeon: saved.dungeon,
  hp: saved.hp,

  turns:
    Number.isSafeInteger(saved.turns) &&
    saved.turns >= 0
      ? saved.turns
      : 0,

  battleEffect:
    YuzuEnchantments.normalizeActive(
      saved.battleEffect
    ),

  honeyEffect:
    YuzuItems.normalizeHoneyEffect(
      saved.honeyEffect
    )
};

  }

  function read() {

    const journal =
      JSON.parse(localStorage.getItem(KEY)) || {};

    journal.guardianSeals =
      YuzuGuardianSeals.normalize(journal.guardianSeals);

    journal.guardianTrial =
      normalize(journal.guardianTrial);
    journal.playerHP =
  Number.isSafeInteger(journal.playerHP)
    ? Math.max(0, Math.min(100, journal.playerHP))
    : 100;

journal.honey =
  YuzuItems.normalizeHoney(journal.honey);

    return journal;

  }

  function save(journal) {

    localStorage.setItem(
      KEY,
      JSON.stringify(journal)
    );

  }

  function start(dungeon) {

    const journal = read();

    const guardian = guardians[dungeon];

    if (!Number.isSafeInteger(dungeon) || !guardian) {
      return 'Unknown guardian.';
    }

    if (journal.guardianTrial) {
      return 'A guardian challenge is already active.';
    }

    if (journal[guardian.bossKey] !== 0) {
      return 'Defeat the original guardian first.';
    }

    if (
      !Number.isSafeInteger(journal.playerHP) ||
      journal.playerHP < 1
    ) {
      return 'Recover your health before challenging a guardian.';
    }

    if (!YuzuGuardianSeals.consume(journal, dungeon)) {
      return 'You do not have the required Sacred Seal.';
    }

   journal.guardianTrial = {
  dungeon,
  hp: guardian.hp,
  turns: 0,
  battleEffect: null,
  honeyEffect: null
};
    save(journal);

    return null;

  }

  function getStatus() {

    const journal = read();

    return {
      active: journal.guardianTrial,
      seals: journal.guardianSeals,
      playerHP: journal.playerHP
    };

  }

  return {
    guardians,
    normalize,
    start,
    getStatus
  };

})();
