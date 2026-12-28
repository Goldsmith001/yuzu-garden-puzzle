// Sacred Guardian Seals

const YuzuGuardianSeals = (() => {

  'use strict';

  const seals = {
    1: {
      name: 'Seal of Forgotten Faith',
      boss: 'Gakuro (Sealed)',
      chance: 0.03
    },

    2: {
      name: 'Seal of Sacred Waters',
      boss: 'Shigure (Sealed)',
      chance: 0.02
    },

    3: {
      name: 'Seal of Eternal Flame',
      boss: 'Kagari (Sealed)',
      chance: 0.01
    },
    4: {
      name: 'Seal of Decay',
      boss: 'Rotten One (Sealed)',
      chance: 0.005
    },
    5: { name: 'Seal of Divinity', boss: 'Fallen Divinity (Sealed)', chance: 0.004 },
    6: { name: 'Seal of Bones', boss: 'Skeleton Army (Sealed)', chance: 0.0035 },
    7: { name: 'Seal of Souls', boss: 'Lich King (Sealed)', chance: 0.0025 },
    8: { name: 'Seal of Crimson', boss: 'Crimson Sovereign (Sealed)', chance: 0.0015 },
    9: { name: 'Seal of the Abyss', boss: 'Overlord (Sealed)', chance: 0.001 }
  };

  function normalize(saved = {}) {

    return Object.fromEntries(
      Object.keys(seals).map(dungeon => {

        const count = saved?.[dungeon];

        return [
          dungeon,
          Number.isSafeInteger(count) && count >= 0
            ? count
            : 0
        ];

      })
    );
  }

  function roll(dungeon) {

    const seal = seals[dungeon];

    return !!seal &&
      Math.random() < seal.chance;
  }

  function add(journal, dungeon) {

    if (!Object.hasOwn(seals, dungeon)) {
      return false;
    }

    journal.guardianSeals =
      normalize(journal.guardianSeals);

    if (
      journal.guardianSeals[dungeon] >=
      Number.MAX_SAFE_INTEGER
    ) {
      return false;
    }

    journal.guardianSeals[dungeon]++;

    return true;
  }

  function consume(journal, dungeon) {

    if (!Object.hasOwn(seals, dungeon)) {
      return false;
    }

    journal.guardianSeals =
      normalize(journal.guardianSeals);

    if (journal.guardianSeals[dungeon] < 1) {
      return false;
    }

    journal.guardianSeals[dungeon]--;

    return true;
  }

  return {
    seals,
    normalize,
    roll,
    add,
    consume
  };

})();
