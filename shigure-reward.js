// One-time Shigure victory reward

const ShigureReward = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const REWARD_HP = 50;

  function claim() {

    const journal = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    if (journal.shigureHP !== 0) return 0;

  // Already rewarded — restore missing unique rewards

if (journal.shigureReward?.claimed === true) {

  if (
    journal.bloomTalisman !== true ||
    !journal.yuzuyuBlade
  ) {
    journal.bloomTalisman = true;

    journal.yuzuyuBlade ??= {
      obtained: true,
      awakened: false,
      level: 0
    };

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  return journal.shigureReward.amount;
}
    // Prepare the reward

    if (!journal.shigureReward) {

      const previousHP = YuzuTree.readHP();

      const targetHP = Math.min(
        YuzuTree.MAX_TOTAL_HP,
        previousHP + REWARD_HP
      );

      journal.shigureReward = {
        targetHP,
        amount: targetHP - previousHP,
        claimed: false
      };

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
    }

    const reward = journal.shigureReward;

    const remaining = Math.max(
      0,
      reward.targetHP - YuzuTree.readHP()
    );

    if (remaining > 0) {
      YuzuTree.restoreAmount(remaining);
    }

    if (YuzuTree.readHP() < reward.targetHP) {
      throw new Error('Could not save victory HP.');
    }

   reward.claimed = true;

journal.bloomTalisman = true;

// Unique story weapon — Sacred Blade of Yuzuyu

journal.yuzuyuBlade ??= {
  obtained: true,
  awakened: false,
  level: 0
};
    journal.hp =
      (Number(journal.hp) || 0) + reward.amount;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );

    return reward.amount;
  }

  return { claim };

})();
