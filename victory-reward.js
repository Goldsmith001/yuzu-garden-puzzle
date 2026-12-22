// One-time Gakuro victory reward

const GakuroReward = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const REWARD_HP = 25;

  function claim() {

    const journal = JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};

    if (journal.bossHP !== 0) {
      return 0;
    }

  // Already rewarded

if (journal.gakuroReward?.claimed === true) {

  if (journal.awakeningTalisman !== true) {

    journal.awakeningTalisman = true;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  return journal.gakuroReward.amount;
}
    // Prepare the reward before changing tree HP

    if (!journal.gakuroReward) {

      const previousHP = YuzuTree.readHP();

      const targetHP = Math.min(
        YuzuTree.MAX_TOTAL_HP,
        previousHP + REWARD_HP
      );

      journal.gakuroReward = {
        targetHP,
        amount: targetHP - previousHP,
        claimed: false
      };

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify(journal)
      );
    }

    const reward = journal.gakuroReward;

    // Restore only the remaining promised HP

    const remaining = Math.max(
      0,
      reward.targetHP - YuzuTree.readHP()
    );

    if (remaining > 0) {
      YuzuTree.restoreAmount(remaining);
    }

    // Verify that the HP was saved

    if (YuzuTree.readHP() < reward.targetHP) {
      throw new Error('Could not save victory HP.');
    }

   // Permanently mark the reward as claimed

reward.claimed = true;

// Grant the Talisman of Awakening

journal.awakeningTalisman = true;

    journal.hp =
      (Number(journal.hp) || 0) + reward.amount;

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );

    return reward.amount;
  }

  return {
    claim
  };

})();
