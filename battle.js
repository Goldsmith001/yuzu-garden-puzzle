// Sacred Dungeon combat system
const YuzuBattle = (() => {
  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const PLAYER_MAX_HP = 100;
const DUNGEON = Number(
  document.body.dataset.dungeon || 1
);
const BOSS_KEY = {
  1: 'bossHP',
  2: 'shigureHP',
  3: 'kagariHP'
}[DUNGEON];

const EFFECT_KEY = {
  1: 'battleEffect',
  2: 'shigureBattleEffect',
  3: 'kagariBattleEffect'
}[DUNGEON];

const HONEY_KEY = {
  1: 'honeyBattleEffect',
  2: 'shigureHoneyBattleEffect',
  3: 'kagariHoneyBattleEffect'
}[DUNGEON];

const GATE_KEY = DUNGEON === 1
  ? 'dungeonGateUnlocked'
  : `dungeon${DUNGEON}GateUnlocked`;

const BOSS_MAX_HP = {
  1: 1000,
  2: 2000,
  3: 3000
}[DUNGEON];

const BOSS_DAMAGE = {
  1: 5,
  2: 8,
  3: 12
}[DUNGEON];

  function readJournal() {
    const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY)) || {};
    journal.playerHP = Number.isSafeInteger(journal.playerHP)
      ? Math.max(0, Math.min(PLAYER_MAX_HP, journal.playerHP)) : PLAYER_MAX_HP;
    journal[BOSS_KEY] = Number.isSafeInteger(journal[BOSS_KEY])
      ? Math.max(0, Math.min(BOSS_MAX_HP, journal[BOSS_KEY])) : BOSS_MAX_HP;
    journal[EFFECT_KEY] = journal[BOSS_KEY] === 0 || journal.playerHP === 0
      ? null : YuzuEnchantments.normalizeActive(journal[EFFECT_KEY]);
   journal.honey =
  YuzuItems.normalizeHoney(journal.honey);

journal[HONEY_KEY] =
  journal[BOSS_KEY] === 0 || journal.playerHP === 0
    ? null
    : YuzuItems.normalizeHoneyEffect(journal[HONEY_KEY]);
    return journal;
  }

  function saveJournal(journal) {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
  }

function getStatus() {
  const journal = readJournal();

  const nextTurn =
    (journal.guardianTurns?.[DUNGEON] || 0) + 1;

  let warning = '';

  if (journal[BOSS_KEY] > 0 && journal.playerHP > 0) {

    if (DUNGEON === 1 && nextTurn % 5 === 0) {

      warning = '💥 Incoming Crushing Strike!';

    } else if (DUNGEON === 2 && nextTurn % 4 === 0) {

      warning = '🛡️ Sacred Barrier on the next attack!';

    } else if (DUNGEON === 3 && nextTurn % 4 === 0) {

      warning = '🔥 Eternal Flame incoming!';

    } else if (
      DUNGEON === 3 &&
      nextTurn > 4 &&
      [1, 2].includes(nextTurn % 4)
    ) {

      warning = '🔥 Burning — additional damage incoming!';
    }
  }

  return {
    nextTurn,
    warning,
    dungeon: DUNGEON,
    playerHP: journal.playerHP,
    playerMaxHP: PLAYER_MAX_HP,
    bossHP: journal[BOSS_KEY],
    bossMaxHP: BOSS_MAX_HP,
    weapons: journal.weapons || [],
    fruits: journal.fruits || {},
    battleEffect: journal[EFFECT_KEY],
    honey: journal.honey,
honeyEffect: journal[HONEY_KEY],
    victory: journal[BOSS_KEY] === 0,
    defeated: journal.playerHP === 0
  };
}

  // A turn is one successful attack. Refreshing, retreating and fruit
  // healing never advance a coating timer.
  function attack(index) {
  if (!YuzuExploration.getStatus(DUNGEON).complete) return 'The final chamber has not been reached.';
    const journal = readJournal();
    if (!journal[GATE_KEY]) return 'The sacred gate is still locked.';
    if (journal.playerHP === 0) return 'You need to recover your health.';
    if (journal[BOSS_KEY] === 0) return 'The boss has already been defeated.';

    if (YuzuRanged.isToken(index)) {
      const shot=YuzuRanged.consume(journal,index);
      if(!shot)return 'No usable ranged weapon or ammunition.';
      const damage=Math.min(journal[BOSS_KEY],shot.damage);
      journal[BOSS_KEY]-=damage;
      if(journal[BOSS_KEY]===0){journal[EFFECT_KEY]=null;journal[HONEY_KEY]=null;}
      try { saveJournal(journal); } catch(error) { return 'Attack could not be saved.'; }
      return shot.name+' dealt '+damage+' damage! No counterattack.';
    }
    const weapon = journal.weapons?.[index];
    if (!Number.isSafeInteger(index) || index < 0 || !weapon ||
        !Number.isSafeInteger(weapon.uses) || weapon.uses < 1) return 'No usable weapon selected.';
    if (!Object.hasOwn(YuzuItems.grades, weapon.grade)) return 'Unknown weapon.';
    const grade = YuzuItems.grades[weapon.grade];

    journal.guardianTurns = {
  ...journal.guardianTurns
};

const previousTurns = journal.guardianTurns[DUNGEON];

const turn =
  (Number.isSafeInteger(previousTurns) && previousTurns >= 0
    ? previousTurns
    : 0) + 1;

journal.guardianTurns[DUNGEON] = turn;

const barrierActive =
  DUNGEON === 2 && turn % 4 === 0;

const weaponDamage = barrierActive
  ? Math.ceil(YuzuEnchantments.weaponDamage(weapon) * 0.5)
  : YuzuEnchantments.weaponDamage(weapon);

const damage = Math.min(
  journal[BOSS_KEY],
  weaponDamage
);

const messages = [`You dealt ${damage} damage!`];

if (barrierActive) {
  messages.push('🛡️ Shigure activated Sacred Barrier!');
}

journal[BOSS_KEY] -= damage;

    const coating = YuzuEnchantments.attackCoating(weapon);
    if (coating) {
      const info = YuzuEnchantments.describe(coating);
      if (journal[EFFECT_KEY]) messages.push('Previous enchantment replaced.');
      journal[EFFECT_KEY] = { ...coating, remaining: info.turns };
      delete weapon.coating;
      delete weapon.poisonGrade;
      messages.push(`${info.icon} ${info.name} activated!`);
    }

    weapon.uses--;
    if (weapon.uses === 0) journal.weapons.splice(index, 1);

    // One active enchantment at a time. Tick on activation and each
    // subsequent attack, including attacks made with another weapon.
    const active = journal[EFFECT_KEY];
    if (active) {
      const info = YuzuEnchantments.describe(active);
      if (info.type === 'oil') {
        const healed = Math.min(PLAYER_MAX_HP - journal.playerHP, info.amount);
        journal.playerHP += healed;
        messages.push(`${info.icon} Sacred Yuzu Oil restored ${healed} HP.`);
      } else {
      const enchantmentDamage = barrierActive
  ? Math.ceil(info.amount * 0.5)
  : info.amount;

const bonus = Math.min(
  journal[BOSS_KEY],
  enchantmentDamage
);
        journal[BOSS_KEY] -= bonus;
        if (bonus > 0) messages.push(`${info.icon} ${info.name}: +${bonus} damage.`);
      }
      active.remaining--;
      if (active.remaining === 0) {
        journal[EFFECT_KEY] = null;
        messages.push(`${info.name} expired.`);
      }
    }

    // The enemy cannot counterattack if the weapon or a coating defeated it.
    if (journal[BOSS_KEY] > 0) {
    let incomingDamage = BOSS_DAMAGE;

if (DUNGEON === 1 && turn % 5 === 0) {

  incomingDamage = BOSS_DAMAGE * 2;

  messages.push('💥 Gakuro unleashed Crushing Strike!');
}

if (DUNGEON === 3) {

  const flamePhase = turn % 4;

  if (flamePhase === 0) {

    messages.push(
      '🔥 Kagari ignited Eternal Flame! Burning for 2 turns.'
    );

  } else if (
    turn > 4 &&
    (flamePhase === 1 || flamePhase === 2)
  ) {

    incomingDamage += 3;

    messages.push('🔥 Burning: +3 damage.');
  }
}

// Honey protects against normal and special attacks

const honeyEffect = journal[HONEY_KEY];

if (honeyEffect) {

  const item = YuzuItems.honey[honeyEffect.grade];

  const originalDamage = incomingDamage;

  incomingDamage = Math.max(
    1,
    Math.min(
      originalDamage - 1,
      Math.round(originalDamage * (1 - item.reduction))
    )
  );

  messages.push(
    `🍯 Honey prevented ${originalDamage - incomingDamage} damage.`
  );

  honeyEffect.remaining--;

  if (honeyEffect.remaining <= 0) {

    journal[HONEY_KEY] = null;

    messages.push('The honey protection has expired.');
  }
}
const bossName = {
  1: 'Gakuro',
  2: 'Shigure',
  3: 'Kagari'
}[DUNGEON];

messages.push(
  `${bossName} dealt ${
    Math.min(journal.playerHP, incomingDamage)
  } damage.`
);
journal.playerHP = Math.max(
  0,
  journal.playerHP - incomingDamage
);
    }
   if (journal[BOSS_KEY] === 0 || journal.playerHP === 0) {
  journal[EFFECT_KEY] = null;
  journal[HONEY_KEY] = null;
}

    try {
      saveJournal(journal);
    } catch (error) {
      console.error('Battle save failed:', error);
      return 'Attack could not be saved. No weapon use was consumed.';
    }
    return messages.join(' ');
  }
  function useHoney(gradeName) {

  if (!YuzuExploration.getStatus(DUNGEON).complete) {
    return 'The final chamber has not been reached.';
  }

  const journal = readJournal();

  if (
    !journal[GATE_KEY] ||
    journal.playerHP === 0 ||
    journal[BOSS_KEY] === 0
  ) {
    return 'Honey cannot be used right now.';
  }

  const item = YuzuItems.honey[gradeName];

  if (!item || !journal.honey[gradeName]) {
    return 'You do not have this honey.';
  }

  if (journal[HONEY_KEY]) {
    return 'A honey effect is already active.';
  }

  journal.honey[gradeName]--;

  journal[HONEY_KEY] = {
    grade: gradeName,
    remaining: item.turns
  };

  saveJournal(journal);

  return `🍯 ${item.name} activated! Enemy damage reduced by ${
    Math.round(item.reduction * 100)
  }% for ${item.turns} turns.`;
}

  function heal(gradeName) {
    const journal = readJournal();
    if (!Object.hasOwn(YuzuItems.grades, gradeName) || !journal.fruits?.[gradeName]) {
      return 'You do not have this fruit.';
    }
    if (journal.playerHP >= PLAYER_MAX_HP) return 'Your health is already full.';
    const grade = YuzuItems.grades[gradeName];
    const restoredHP = Math.min(PLAYER_MAX_HP - journal.playerHP, grade.healing);
    journal.playerHP += restoredHP;
    journal.fruits[gradeName]--;
    saveJournal(journal);
    return `Restored ${restoredHP} HP!`;
  }

  return { getStatus, attack, heal, useHoney };
})();
