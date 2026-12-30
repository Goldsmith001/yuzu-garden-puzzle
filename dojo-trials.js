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
    },
    4: {
      name: 'Rotten One (Sealed)',
      hp: 2000,
      damage: 15,
      bossKey: 'rottenOneHP'
    },
    5: { name:'Fallen Divinity (Sealed)', hp:2500, damage:18, special:25, skill:'Eclipse Blade', bossKey:'evilYuzuyuHP' },
    6: { name:'Skeleton Army (Sealed)', hp:500, damage:5, special:8, skill:'Bone Rush' },
    7: { name:'Lich King (Sealed)', hp:3000, damage:20, special:28, skill:'Soul Rend' },
    8: { name:'Crimson Sovereign (Sealed)', hp:3500, damage:22, special:30, skill:'Life Drain' },
    9: { name:'Overlord (Sealed)', hp:4000, damage:25, special:35, skill:'End of Dawn' }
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

    const defeated = dungeon <= 4 ? journal[guardian.bossKey] === 0 :
      dungeon === 5 ? journal.evilYuzuyuHP === 0 && journal.evilYuzuyuVictorySeen === true :
      journal.finaleBosses?.[dungeon]?.hp === 0 && journal.finaleBosses[dungeon].victorySeen === true;
    if (!defeated) {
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
// Sealed Guardian combat

function attack(index) {

  const journal = read();
  const trial = journal.guardianTrial;

  if (!trial) {
    return 'No guardian challenge is active.';
  }

  if (journal.playerHP === 0) {
    return 'You need to recover your health.';
  }

  const guardian = guardians[trial.dungeon];
  const dungeon = trial.dungeon;
  let messages;
  if(YuzuRanged.isToken(index)){
    const shot=YuzuRanged.consume(journal,index);
    if(!shot)return 'No usable ranged weapon or ammunition.';
    const damage=Math.min(trial.hp,shot.damage);trial.hp-=damage;
    messages=[shot.name+' dealt '+damage+' damage! No counterattack.'];
  } else {
  const weapon = journal.weapons?.[index];

  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    !weapon ||
    !Number.isSafeInteger(weapon.uses) ||
    weapon.uses < 1 ||
    !Object.hasOwn(YuzuItems.grades, weapon.grade)
  ) {
    return 'Choose a usable weapon.';
  }

  const grade = YuzuItems.grades[weapon.grade];

  trial.turns++;

  const turn = trial.turns;
  const barrierActive =
    dungeon === 2 && turn % 4 === 0;

  const weaponDamage = barrierActive
    ? Math.ceil(YuzuEnchantments.weaponDamage(weapon) * 0.5)
    : YuzuEnchantments.weaponDamage(weapon);

  const preAttackHP = trial.hp;
  const damage = Math.min(trial.hp, weaponDamage);

  trial.hp -= damage;

  messages = [
    `You dealt ${damage} damage!`
  ];

  if (barrierActive) {
    messages.push(
      '🛡️ Shigure activated Sacred Barrier!'
    );
  }

  // Activate weapon enchantment

  const coating =
    YuzuEnchantments.attackCoating(weapon);

  if (coating) {

    const info =
      YuzuEnchantments.describe(coating);

    if (trial.battleEffect) {
      messages.push('Previous enchantment replaced.');
    }

    trial.battleEffect = {
      ...coating,
      remaining: info.turns
    };

    delete weapon.coating;
    delete weapon.poisonGrade;

    messages.push(
      `${info.icon} ${info.name} activated!`
    );

  }

  // Consume weapon durability

  weapon.uses--;

  if (weapon.uses === 0) {
    journal.weapons.splice(index, 1);
  }

  // Apply active enchantment

  const active = trial.battleEffect;

  if (active) {

    const info =
      YuzuEnchantments.describe(active);

    if (info.type === 'oil') {

      const healed = Math.min(
        100 - journal.playerHP,
        info.amount
      );

      journal.playerHP += healed;

      messages.push(
        `${info.icon} Sacred Yuzu Oil restored ${healed} HP.`
      );

    } else {

      const enchantmentDamage = barrierActive
        ? Math.ceil(info.amount * 0.5)
        : info.amount;

      const bonus = Math.min(
        trial.hp,
        enchantmentDamage
      );

      trial.hp -= bonus;

      if (bonus > 0) {
        messages.push(
          `${info.icon} ${info.name}: +${bonus} damage.`
        );
      }

    }

    active.remaining--;

    if (active.remaining <= 0) {

      trial.battleEffect = null;

      messages.push(`${info.name} expired.`);

    }

  }

  // Guardian counterattack

  if (trial.hp > 0) {

    let incomingDamage = guardian.damage;

    // Gakuro — Crushing Strike

    if (dungeon === 1 && turn % 5 === 0) {

      incomingDamage *= 2;

      messages.push(
        '💥 Gakuro unleashed Crushing Strike!'
      );

    }

    // Kagari — Eternal Flame

    if (dungeon === 3) {

      const phase = turn % 4;

      if (phase === 0) {

        messages.push(
          '🔥 Kagari ignited Eternal Flame! Burning for 2 turns.'
        );

      } else if (
        turn > 4 &&
        (phase === 1 || phase === 2)
      ) {

        incomingDamage += 3;

        messages.push('🔥 Burning: +3 damage.');

      }

    }

    // Rotten One — Corrosive Slam
    if (dungeon === 4 && turn % 4 === 0) {
      incomingDamage = 20;
      messages.push('☠️ Rotten One unleashed Corrosive Slam!');
    }

    if (dungeon >= 5) {
      const special = turn % 4 === 0;
      const enraged = dungeon === 9 && preAttackHP <= guardian.hp / 2;
      if (special) {
        incomingDamage = guardian.special;
        messages.push(guardian.name + ' unleashed ' + guardian.skill + '!');
      }
      if (enraged) incomingDamage += special ? 5 : 3;
    }

    // Honey protection

    const honeyEffect = trial.honeyEffect;

    if (honeyEffect) {

      const item =
        YuzuItems.honey[honeyEffect.grade];

      const originalDamage = incomingDamage;

      incomingDamage = Math.max(
        1,
        Math.min(
          originalDamage - 1,
          Math.round(
            originalDamage * (1 - item.reduction)
          )
        )
      );

      messages.push(
        `🍯 Honey prevented ${
          originalDamage - incomingDamage
        } damage.`
      );

      honeyEffect.remaining--;

      if (honeyEffect.remaining <= 0) {

        trial.honeyEffect = null;

        messages.push(
          'The honey protection has expired.'
        );

      }

    }

    const received = Math.min(
      journal.playerHP,
      incomingDamage
    );

    journal.playerHP -= received;
    if (dungeon === 8 && turn % 4 === 0) {
      const drained = Math.min(guardian.hp - trial.hp, received);
      trial.hp += drained;
      if (drained) messages.push('Life Drain restored ' + drained + ' boss HP.');
    }

    messages.push(
      `${guardian.name} dealt ${received} damage.`
    );

  }

  } // melee only

  // Resolve challenge

  if (trial.hp === 0) {

    messages.push(
      `🏆 ${guardian.name} defeated!`
    );
const rewards = YuzuGuardianRewards.rollRewards(dungeon);

YuzuGuardianRewards.add(journal, rewards);

const itemCount = YuzuGuardianRewards.countPending(rewards);

messages.push(
  `🎁 ${itemCount} items added to the Guardian Reward Chest.`
);

messages.push(
  `💎 Received ${rewards.crystals.toLocaleString('en-US')} Sacred Crystals!`
);

    journal.guardianTrial = null;

  } else if (journal.playerHP === 0) {

    messages.push(
      'You were defeated. The Sacred Seal has been consumed.'
    );

    journal.guardianTrial = null;

  }

  try {

    save(journal);

  } catch (error) {

    console.error('Guardian trial save failed:', error);

    return 'Attack could not be saved. No weapon use was consumed.';

  }

  return messages.join(' ');

}
  // Healing fruits

function heal(gradeName) {

  const journal = read();

  if (!journal.guardianTrial || journal.playerHP === 0) {
    return 'No active guardian battle.';
  }

  if (
    !Object.hasOwn(YuzuItems.grades, gradeName) ||
    !journal.fruits?.[gradeName]
  ) {
    return 'You do not have this fruit.';
  }

  if (journal.playerHP >= 100) {
    return 'Your health is already full.';
  }

  const grade = YuzuItems.grades[gradeName];

  const restored = Math.min(
    100 - journal.playerHP,
    grade.healing
  );

  journal.playerHP += restored;
  journal.fruits[gradeName]--;

  try {

    save(journal);

  } catch (error) {

    console.error(error);

    return 'Healing could not be saved. No fruit was consumed.';

  }

  return `🍋 Restored ${restored} HP!`;

}

// Sacred Forest Honey

function useHoney(gradeName) {

  const journal = read();
  const trial = journal.guardianTrial;

  if (!trial || journal.playerHP === 0) {
    return 'No active guardian battle.';
  }

  if (
    !Object.hasOwn(YuzuItems.honey, gradeName) ||
    !journal.honey[gradeName]
  ) {
    return 'You do not have this honey.';
  }

  if (trial.honeyEffect) {
    return 'A honey effect is already active.';
  }

  const item = YuzuItems.honey[gradeName];

  journal.honey[gradeName]--;

  trial.honeyEffect = {
    grade: gradeName,
    remaining: item.turns
  };

  try {

    save(journal);

  } catch (error) {

    console.error(error);

    return 'Protection could not be saved. No honey was consumed.';

  }

  return `🍯 ${item.name} activated! Enemy damage reduced by ${
    Math.round(item.reduction * 100)
  }% for ${item.turns} turns.`;

 }
function claimRewards() {
  const journal = read();
  if (journal.guardianTrial) return 'Finish the active guardian challenge first.';
  if (!YuzuGuardianRewards.countPending(journal.guardianRewardChest)) {
    return 'The Guardian Reward Chest is empty.';
  }
  const result = YuzuGuardianRewards.claim(journal);
  if (!result.claimedCount) return 'Your inventory is full. Rewards remain in the chest.';
  try {
    save(journal);
  } catch (error) {
    console.error('Guardian reward claim failed:', error);
    return 'Rewards could not be saved. No items were claimed.';
  }
  return `🎁 Claimed ${result.claimedCount} items! ${result.remainingCount} items remaining in the chest.`;
}
function getStatus() {
  const journal = read();
  const trial = journal.guardianTrial;
  const guardian = trial ? guardians[trial.dungeon] : null;
  const nextTurn = trial ? trial.turns + 1 : 0;

  let warning = '';

  if (trial && journal.playerHP > 0) {
    const dungeon = trial.dungeon;

    if (dungeon >= 5) {
      const special = nextTurn % 4 === 0;
      const enraged = dungeon === 9 && trial.hp <= guardian.hp / 2;
      if (special) warning = guardian.skill + ' incoming — ' + (guardian.special + (enraged ? 5 : 0)) + ' damage before protection!';
      if (enraged) warning += (warning ? ' · ' : '') + 'The Overlord has unleashed his final form.';
    } else if (dungeon === 1 && nextTurn % 5 === 0) {
      warning = '💥 Incoming Crushing Strike!';
    } else if (dungeon === 2 && nextTurn % 4 === 0) {
      warning = '🛡️ Sacred Barrier on the next attack!';
    } else if (dungeon === 4 && nextTurn % 4 === 0) {
      warning = '☠️ Corrosive Slam incoming!';
    } else if (dungeon === 3 && nextTurn % 4 === 0) {
      warning = '🔥 Eternal Flame incoming!';
    } else if (
      dungeon === 3 &&
      nextTurn > 4 &&
      [1, 2].includes(nextTurn % 4)
    ) {
      warning = '🔥 Burning — additional damage incoming!';
    }
  }

  return {
    active: trial,
    seals: journal.guardianSeals,
    rewardChest: YuzuGuardianRewards.normalize(journal.guardianRewardChest),
    pendingCount: YuzuGuardianRewards.countPending(journal.guardianRewardChest),
    guardianName: guardian?.name || '',
    bossHP: trial?.hp || 0,
    bossMaxHP: guardian?.hp || 0,
    playerHP: journal.playerHP,
    playerMaxHP: 100,
    nextTurn,
    warning,
    weapons: journal.weapons || [],
    fruits: journal.fruits || {},
    honey: journal.honey,
    battleEffect: trial?.battleEffect || null,
    honeyEffect: trial?.honeyEffect || null
  };
}

return {guardians,normalize,start,attack,heal,useHoney,claimRewards,getStatus};

})();
