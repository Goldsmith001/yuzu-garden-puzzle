const YuzuDevilShop = (() => {
  const offers = {
    rareWeapon: { type: 'weapons', grade: 'rare', quantity: 1, basePrice: 5 },
    epicWeapon: { type: 'weapons', grade: 'epic', quantity: 1, basePrice: 10 },
    legendaryWeapon: { type: 'weapons', grade: 'legendary', quantity: 1, basePrice: 20 },
    legendaryFruit: { type: 'fruits', grade: 'legendary', quantity: 3, basePrice: 10 },
    legendaryHoney: { type: 'honey', grade: 'legendary', quantity: 3, basePrice: 15 },
    sacredLantern: { type: 'lights', grade: 'sacredLantern', quantity: 3, basePrice: 10 },
    legendaryMushroom: { type: 'mushrooms', grade: 'legendary', quantity: 3, basePrice: 10 },
    legendaryBundle: { type: 'bundle', grade: 'legendary', quantity: 5, basePrice: 40 }
  };
  const DAY_MS = 24 * 60 * 60 * 1000;
  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  const HP_KEY = 'yuzuyuTreeHP';
  const TRANSACTION_KEY = 'yuzuyuDevilTransaction';
  const HEALING_PRICE = 100;
  const HEALING_OPTIONS = Object.freeze([10, 25, 50, 100]);
  const TREE_HEALING_OPTIONS = Object.freeze([10, 25, 50, 'full']);
  function getDay(now = Date.now()) {
    return Math.floor(now / DAY_MS);
  }
  function normalize(saved = {}, now = Date.now()) {
    const day = getDay(now);
    const sameDay = saved?.day === day;
    const prices = {};
    const purchases = {};
    for (const [id, offer] of Object.entries(offers)) {
      const min = Math.round(offer.basePrice * 0.7);
      const max = Math.round(offer.basePrice * 1.3);
      const price = saved?.prices?.[id];
      const count = saved?.purchases?.[id];
      prices[id] = sameDay &&
        Number.isSafeInteger(price) &&
        price >= min && price <= max
        ? price
        : min + Math.floor(Math.random() * (max - min + 1));
      purchases[id] = sameDay &&
        Number.isSafeInteger(count) && count >= 0
        ? Math.min(10, count)
        : 0;
    }
    return {
      day, prices, purchases,
      sacrificedHP: Number.isSafeInteger(saved?.sacrificedHP)
        ? Math.max(0, saved.sacrificedHP)
        : 0
    };
  }
  function getPrice(id, state) {
    if (!Object.hasOwn(offers, id)) return null;
    const greed = Math.min(1, state.purchases[id] * 0.1);
    return Math.round(state.prices[id] * (1 + greed));
  }
  function canReceive(journal, type, grade, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) return false;
    if (type === 'weapons') {
      return Array.isArray(journal.weapons) &&
        Object.hasOwn(YuzuItems.grades, grade) &&
        journal.weapons.length + quantity <= YuzuItems.inventoryCaps.weapons;
    }
    const definitions = {
      fruits: YuzuItems.grades,
      honey: YuzuItems.honey,
      mushrooms: YuzuItems.mushrooms,
      lights: YuzuItems.lightSources
    };
    const cap = type === 'mushrooms' ? 99 : YuzuItems.inventoryCaps[type];
    if (!Object.hasOwn(definitions, type) ||
        !Object.hasOwn(definitions[type], grade)) return false;
    const count = journal[type]?.[grade] ?? 0;
    return Number.isSafeInteger(count) && count >= 0 && count + quantity <= cap;
  }
  function createRewards(id) {
    const offer = offers[id];
    if (!Object.hasOwn(offers, id)) return [];
    if (offer.type !== 'bundle') {
      return [{ type: offer.type, grade: offer.grade, quantity: offer.quantity }];
    }
    const types = ['weapons', 'fruits', 'honey', 'mushrooms', 'lights'];
    const rewards = [];
    for (let i = 0; i < offer.quantity; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      rewards.push({ type, grade: type === 'lights' ? 'sacredLantern' : 'legendary', quantity: 1 });
    }
    return rewards;
  }
  function applyRewards(journal, rewards) {
    const updated = JSON.parse(JSON.stringify(journal));
    for (const { type, grade, quantity } of rewards) {
      if (!canReceive(updated, type, grade, quantity)) return null;
      if (type === 'weapons') {
        for (let i = 0; i < quantity; i++) {
          updated.weapons.push({ grade, uses: YuzuItems.grades[grade].uses });
        }
      } else {
        updated[type] = updated[type] || {};
        updated[type][grade] = (updated[type][grade] || 0) + quantity;
      }
    }
    return updated;
  }
  // Greed uses the same default values as the main journal normalizer.
  function healingBalances(journal) {
    return {
      playerHP: Number.isSafeInteger(journal.playerHP)
        ? Math.max(0, Math.min(100, journal.playerHP)) : 100,
      sacredCrystals: Number.isSafeInteger(journal.sacredCrystals)
        ? Math.max(0, journal.sacredCrystals) : 0
    };
  }
  function healingQuote(journal, amount) {
    if (!HEALING_OPTIONS.includes(amount)) return null;
    const { playerHP, sacredCrystals } = healingBalances(journal);
    const restoredHP = Math.min(amount, 100 - playerHP);
    const cost = restoredHP * HEALING_PRICE;
    return { playerHP, sacredCrystals, restoredHP, cost,
      affordable: restoredHP > 0 && sacredCrystals >= cost };
  }
  function purchaseHealing(amount, expectedCost) {
    if (!recoverTransaction()) {
      return { success: false, message: 'Unresolved transaction. Shop temporarily unavailable.' };
    }
    try {
      const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY));
      if (!journal || typeof journal !== 'object' || Array.isArray(journal)) {
        return { success: false, message: 'Garden Journal is unavailable.' };
      }
      const quote = healingQuote(journal, amount);
      if (!quote) return { success: false, message: 'Unknown healing offer.' };
      if (!quote.restoredHP) return { success: false, message: 'You are already at full health.' };
      if (quote.cost !== expectedCost) {
        return { success: false, message: 'The healing price has changed. Please confirm again.' };
      }
      if (!quote.affordable) return { success: false, message: 'Not enough Sacred Crystals.' };
      const updated = {
        ...journal,
        playerHP: quote.playerHP + quote.restoredHP,
        sacredCrystals: quote.sacredCrystals - quote.cost
      };
      // Both values are in the same journal: one atomic localStorage write.
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
      return { success: true, restoredHP: quote.restoredHP, cost: quote.cost,
        playerHP: updated.playerHP, sacredCrystals: updated.sacredCrystals };
    } catch (error) {
      console.error('Greed purchase failed:', error);
      return { success: false, message: 'Could not save healing. Please try again.' };
    }
  }
  // Tree HP lives in its own storage key; use the existing journal/HP
  // transaction protocol instead of an independent tree restoration write.
  function treeHealingQuote(data, amount) {
    if (!TREE_HEALING_OPTIONS.includes(amount)) return null;
    const maxHP = YuzuTree.MAX_TOTAL_HP;
    const treeHP = data.treeHP;
    if (!Number.isSafeInteger(treeHP) || treeHP < 0 || treeHP > maxHP) return null;
    const sacredCrystals = healingBalances(data).sacredCrystals;
    const restoredHP = Math.min(amount === 'full' ? maxHP : amount, maxHP - treeHP);
    const cost = restoredHP * HEALING_PRICE;
    return { treeHP, sacredCrystals, restoredHP, cost,
      affordable: restoredHP > 0 && sacredCrystals >= cost };
  }
  function purchaseTreeHealing(amount, expectedCost) {
    if (!recoverTransaction()) {
      return { success: false, message: 'Unresolved transaction. Shop temporarily unavailable.' };
    }
    try {
      const oldJournal = localStorage.getItem(JOURNAL_KEY);
      const oldHP = localStorage.getItem(HP_KEY);
      const journal = JSON.parse(oldJournal);
      if (!journal || typeof journal !== 'object' || Array.isArray(journal)) {
        return { success: false, message: 'Garden Journal is unavailable.' };
      }
      const treeHP = oldHP === null ? 0 : Number(oldHP);
      const quote = treeHealingQuote({ ...journal, treeHP }, amount);
      if (!quote) return { success: false, message: 'Invalid tree HP or unknown healing offer.' };
      if (!quote.restoredHP) return { success: false, message: 'The Sacred Tree is already at full health.' };
      if (quote.cost !== expectedCost) {
        return { success: false, message: 'The healing price has changed. Please confirm again.' };
      }
      if (!quote.affordable) return { success: false, message: 'Not enough Sacred Crystals.' };
      const updated = { ...journal, sacredCrystals: quote.sacredCrystals - quote.cost };
      const newHP = treeHP + quote.restoredHP;
      const transaction = { oldJournal, oldHP, newJournal: JSON.stringify(updated), newHP: String(newHP) };
      localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transaction));
      localStorage.setItem(HP_KEY, transaction.newHP);
      localStorage.setItem(JOURNAL_KEY, transaction.newJournal);
      try {
        localStorage.removeItem(TRANSACTION_KEY);
      } catch (error) {
        console.error('Tree healing transaction cleanup failed:', error);
      }
      return { success: true, restoredHP: quote.restoredHP, cost: quote.cost,
        treeHP: newHP, sacredCrystals: updated.sacredCrystals };
    } catch (error) {
      console.error('Tree healing purchase failed:', error);
      const recovered = recoverTransaction();
      return { success: false, message: recovered
        ? 'Tree healing failed. Please try again.'
        : 'Transaction recovery required. Shop unavailable.' };
    }
  }
  function loadShop() {
    if (!recoverTransaction()) {
      return { success: false, message: 'Unresolved transaction. Shop temporarily unavailable.' };
    }
    try {
      const raw = localStorage.getItem(JOURNAL_KEY);
      const journal = JSON.parse(raw);
      if (!journal || typeof journal !== 'object' || Array.isArray(journal)) {
        return { success: false, message: 'Garden Journal is unavailable.' };
      }
      const state = normalize(journal.devilShop);
      if (JSON.stringify(journal.devilShop) !== JSON.stringify(state)) {
        journal.devilShop = state;
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
      }
      return { success: true, state, treeHP: YuzuTree.readHP(), ...healingBalances(journal) };
    } catch (error) {
      console.error('Could not load Devil Shop:', error);
      return { success: false, message: 'Could not load the shop. Please try again.' };
    }
  }
  function preparePurchase(journal, id, expectedPrice, treeHP) {
    if (!Object.hasOwn(offers, id)) {
      return { success: false, message: 'Unknown offer.' };
    }
    const state = normalize(journal.devilShop);
    const price = getPrice(id, state);
    if (price !== expectedPrice) {
      return { success: false, message: 'The price has changed. Please confirm again.' };
    }
    if (!Number.isSafeInteger(treeHP) || treeHP < price) {
      return { success: false, message: 'Not enough Sacred Tree HP.' };
    }
    const rewards = createRewards(id);
    const updated = applyRewards(journal, rewards);
    if (!updated) return { success: false, message: 'Not enough inventory space.' };
    state.purchases[id] = Math.min(10, state.purchases[id] + 1);
    state.sacrificedHP = Math.min(Number.MAX_SAFE_INTEGER, state.sacrificedHP + price);
    updated.devilShop = state;
    return { success: true, journal: updated, treeHP: treeHP - price, price, rewards };
  }
  function recoverTransaction() {
    try {
      const raw = localStorage.getItem(TRANSACTION_KEY);
      if (raw === null) return true;
      const transaction = JSON.parse(raw);
      if (!transaction ||
        typeof transaction.oldJournal !== 'string' ||
        typeof transaction.newJournal !== 'string' ||
        (transaction.oldHP !== null && typeof transaction.oldHP !== 'string') ||
        typeof transaction.newHP !== 'string') {
        console.error('Invalid Devil Shop transaction.');
        return false;
      }
      const journal = localStorage.getItem(JOURNAL_KEY);
      const hp = localStorage.getItem(HP_KEY);
      if (journal === transaction.newJournal && hp === transaction.newHP) {
        localStorage.removeItem(TRANSACTION_KEY);
        return true;
      }
      if ((journal !== transaction.oldJournal && journal !== transaction.newJournal) ||
        (hp !== transaction.oldHP && hp !== transaction.newHP)) {
        console.error('Devil Shop transaction conflict.');
        return false;
      }
      localStorage.setItem(JOURNAL_KEY, transaction.oldJournal);
      if (transaction.oldHP === null) localStorage.removeItem(HP_KEY);
      else localStorage.setItem(HP_KEY, transaction.oldHP);
      localStorage.removeItem(TRANSACTION_KEY);
      return true;
    } catch (error) {
      console.error('Devil Shop recovery failed:', error);
      return false;
    }
  }
  function purchase(id, expectedPrice) {
    const loaded = loadShop();
    if (!loaded.success) return loaded;
    try {
      const oldJournal = localStorage.getItem(JOURNAL_KEY);
      const oldHP = localStorage.getItem(HP_KEY);
      const journal = JSON.parse(oldJournal);
      const treeHP = oldHP === null ? 0 : Number(oldHP);
      if (!Number.isSafeInteger(treeHP) || treeHP < 0 || treeHP > YuzuTree.MAX_TOTAL_HP) {
        return { success: false, message: 'Invalid Sacred Tree HP.' };
      }
      const result = preparePurchase(journal, id, expectedPrice, treeHP);
      if (!result.success) return result;
      const transaction = {
        oldJournal, oldHP, newJournal: JSON.stringify(result.journal), newHP: String(result.treeHP)
      };
      localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transaction));
      localStorage.setItem(HP_KEY, transaction.newHP);
      localStorage.setItem(JOURNAL_KEY, transaction.newJournal);
      try {
        localStorage.removeItem(TRANSACTION_KEY);
      } catch (error) {
        console.error('Transaction cleanup failed:', error);
      }
      return result;
    } catch (error) {
      console.error('Devil Shop purchase failed:', error);
      const recovered = recoverTransaction();
      return { success: false, message: recovered
        ? 'Purchase failed. Please try again.'
        : 'Transaction recovery required. Shop unavailable.' };
    }
  }
  function getRefreshTime(now = Date.now()) {
    return (getDay(now) + 1) * DAY_MS;
  }
  return {
    offers, normalize, getPrice, canReceive, createRewards, applyRewards,
    loadShop, preparePurchase, recoverTransaction, purchase, getRefreshTime,
    HEALING_PRICE, HEALING_OPTIONS, healingQuote, purchaseHealing,
    TREE_HEALING_OPTIONS, treeHealingQuote, purchaseTreeHealing
  };
})();
