// Sacred Dungeon combat system

const YuzuBattle = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const PLAYER_MAX_HP = 100;
  const BOSS_MAX_HP = 1000;
  const BOSS_DAMAGE = 5;

  function readJournal() {
    const journal = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    journal.playerHP =
      Number.isSafeInteger(journal.playerHP)
        ? Math.max(0, Math.min(PLAYER_MAX_HP, journal.playerHP))
        : PLAYER_MAX_HP;

    journal.bossHP =
      Number.isSafeInteger(journal.bossHP)
        ? Math.max(0, Math.min(BOSS_MAX_HP, journal.bossHP))
        : BOSS_MAX_HP;

    return journal;
  }

  function saveJournal(journal) {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  // Current battle status

  function getStatus() {
    const journal = readJournal();

    return {
      playerHP: journal.playerHP,
      playerMaxHP: PLAYER_MAX_HP,
      bossHP: journal.bossHP,
      bossMaxHP: BOSS_MAX_HP,

      weapons: journal.weapons || [],
      fruits: journal.fruits || {},

      victory: journal.bossHP === 0,
      defeated: journal.playerHP === 0
    };
  }

  // Attack the boss

  function attack(index) {

    if (!YuzuExploration.getStatus().complete) {
      return 'The final chamber has not been reached.';
    }

    const journal = readJournal();

    if (!journal.dungeonGateUnlocked) {
      return 'The sacred gate is still locked.';
    }

    if (journal.playerHP === 0) {
      return 'You need to recover your health.';
    }

    if (journal.bossHP === 0) {
      return 'The boss has already been defeated.';
    }

    const weapon = journal.weapons?.[index];

    if (!weapon || weapon.uses < 1) {
      return 'No usable weapon selected.';
    }

    const grade = YuzuItems.grades[weapon.grade];

    if (!grade) {
      return 'Unknown weapon.';
    }

    const damage = Math.min(
      journal.bossHP,
      grade.damage
    );

    journal.bossHP -= damage;
    weapon.uses--;

    if (weapon.uses === 0) {
      journal.weapons.splice(index, 1);
    }

    // Boss counterattack

    if (journal.bossHP > 0) {
      journal.playerHP = Math.max(
        0,
        journal.playerHP - BOSS_DAMAGE
      );
    }

    saveJournal(journal);

    return `You dealt ${damage} damage!`;
  }

  // Heal using a Yuzu Fruit

  function heal(gradeName) {
    const journal = readJournal();
    const grade = YuzuItems.grades[gradeName];

    if (!grade || !journal.fruits?.[gradeName]) {
      return 'You do not have this fruit.';
    }

    if (journal.playerHP >= PLAYER_MAX_HP) {
      return 'Your health is already full.';
    }

    const restoredHP = Math.min(
      PLAYER_MAX_HP - journal.playerHP,
      grade.healing
    );

    journal.playerHP += restoredHP;
    journal.fruits[gradeName]--;

    saveJournal(journal);

    return `Restored ${restoredHP} HP!`;
  }

  return {
    getStatus,
    attack,
    heal
  };

})();
