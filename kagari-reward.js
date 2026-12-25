// One-time Kagari victory reward

const KagariReward = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const REWARD_HP = 75;

  function claim() {

    const journal = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    if (journal.kagariHP !== 0) return 0;

    // Already rewarded

        if (journal.kagariReward?.claimed === true) {
      if (journal.rebirthTalisman !== true) {
        journal.rebirthTalisman = true;
        localStorage.setItem(
          JOURNAL_KEY,
          JSON.stringify(journal)
        );
      }
      return journal.kagariReward.amount;
    }

    // Prepare the reward

    if (!journal.kagariReward) {

      const previousHP = YuzuTree.readHP();

      const targetHP = Math.min(
        YuzuTree.MAX_TOTAL_HP,
        previousHP + REWARD_HP
      );

      journal.kagariReward = {
        targetHP,
        amount: targetHP - previousHP,
        claimed: false
      };

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
    }

    const reward = journal.kagariReward;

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

    journal.rebirthTalisman = true;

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
