const YuzuDevilShop = (() => {
  // Ordinary retail inventory; permanent bows and quest items never enter it.
  const retailGrades = ['common','uncommon','rare'];
  const stockSize = 8;
  const priceTiers = {
    weapons:[3,5,8], fruits:[3,5,11], honey:[4,7,13],
    mushrooms:[2,3,5], cookedMushrooms:[2,3,5],
    lights:[3,5,11], arrows:[2,3,5], shurikens:[2,3,5],
    fish:[3,5,11], carrots:[2,2,2]
  };
  function catalog(journal = {}) {
    const result = {};
    function add(type,grade,rarity,quantity,icon,name,description) {
      const i=retailGrades.indexOf(rarity);
      if(i<0) return;
      const id=type+':'+grade;
      result[id]={type,grade,rarity,quantity,icon,name:name+(quantity>1?' ×'+quantity:''),description,basePrice:priceTiers[type][i]};
    }
    for (const grade of retailGrades) {
      const g=YuzuItems.grades[grade],m=YuzuItems.mushrooms[grade],h=YuzuItems.honey[grade];
      add('weapons',grade,grade,1,'⚔️',g.weapon,g.damage+' damage · '+g.uses+' uses');
      add('fruits',grade,grade,3,'🍋',g.fruit,g.healing+' HP · '+YuzuStamina.describeFruit(grade)+' each');
      add('mushrooms',grade,grade,3,'🍄',m.name,'Crafting ingredient');
      add('cookedMushrooms',grade,grade,3,'🍄','Cooked '+m.name,m.cookedHealing+' healing HP each');
      add('honey',grade,grade,3,'🍯',h.name,Math.round(h.reduction*100)+'% damage reduction · '+h.turns+' turns');
      for(const type of ['arrows','shurikens']){
        const item=YuzuRanged.ammo(type,grade);
        add(type,grade,grade,3,item.icon,item.name,item.damage+' base damage · No retaliation');
      }
    }
    for (const [grade,rarity] of [['candle','common'],['torch','uncommon'],['lantern','rare']]){
      const light=YuzuItems.lightSources[grade];
      add('lights',grade,rarity,3,light.icon,light.name,light.minutes+' minutes each');
    }
    add('carrots','carrot','common',3,'🥕','Carrot','Rabbit food');
    if(typeof YuzuPondFishing!=='undefined' && YuzuPondFishing.unlocked(journal)){
      for(const [id,fish] of Object.entries(YuzuPondFishing.fish)){
        add('fish',id,fish.grade,3,'🐟',fish.name,fish.healing+' healing HP each');
      }
    }
    return result;
  }
  function chooseStock(pool) {
    const groups = {};
    for(const [id,offer] of Object.entries(pool)) (groups[offer.type] ||= []).push(id);
    const types=Object.keys(groups);
    // Fisher-Yates: no duplicates, and eight different categories.
    for(let i=types.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));[types[i],types[k]]=[types[k],types[i]];
    }
    return types.slice(0,stockSize).map(type=>{
      const ids=groups[type], roll=Math.random();
      const rank=roll<0.50?'common':roll<0.85?'uncommon':'rare';
      const suitable=ids.filter(id=>pool[id].rarity===rank);
      const candidates=suitable.length?suitable:ids;
      return candidates[Math.floor(Math.random()*candidates.length)];
    });
  }
  function stockOffers(state,journal={}){
    const pool=catalog(journal);
    return Object.fromEntries((state?.stock || []).filter(id=>Object.hasOwn(pool,id)).map(id=>[id,pool[id]]));
  }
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
  function normalize(saved = {}, now = Date.now(), journal = {}) {
    const day = getDay(now);
    const sameDay = saved?.day === day;
    const pool=catalog(journal);
    const previous=Array.isArray(saved?.stock)?saved.stock:[];
    const valid=sameDay && previous.length===stockSize &&
      previous.every(id=>typeof id==='string'&&Object.hasOwn(pool,id)) &&
      new Set(previous.map(id=>pool[id].type)).size===stockSize;
    const stock=valid?[...previous]:chooseStock(pool);
    const prices = {};
    const purchases = {};
    for (const id of stock) {
      const offer=pool[id];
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
      day, stock, prices, purchases,
      wager: saved?.wager ?? null,
      wagerStats: normalizeWagerStats(saved?.wagerStats),
      pawn: saved?.pawn ?? null,
      blackPearlQuest: saved?.blackPearlQuest ?? null,
      sacrificedHP: Number.isSafeInteger(saved?.sacrificedHP)
        ? Math.max(0, saved.sacrificedHP)
        : 0
    };
  }
  function getPrice(id, state) {
    if (!state?.stock?.includes(id) || !Number.isSafeInteger(state.prices?.[id])) return null;
    const greed = Math.min(1, state.purchases[id] * 0.1);
    return Math.round(state.prices[id] * (1 + greed));
  }
  function canReceive(journal, type, grade, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) return false;
    if(type==='arrows'||type==='shurikens'){
      return !!YuzuRanged.ammo(type,grade) &&
        YuzuRanged.normalize(journal.ranged)[type][grade]+quantity<=YuzuRanged.cap;
    }
    if(type==='carrots')return grade==='carrot'&&Number.isSafeInteger(journal.carrots??0)&&
      (journal.carrots??0)>=0&&(journal.carrots??0)+quantity<=YuzuItems.inventoryCaps.carrots;
    if(type==='fish')return typeof YuzuPondFishing!=='undefined'&&YuzuPondFishing.unlocked(journal)&&
      Object.hasOwn(YuzuPondFishing.fish,grade)&&
      YuzuPondFishing.normalize(journal.pondFishing).counts[grade]<=Number.MAX_SAFE_INTEGER-quantity;
    if (type === 'weapons') {
      return Array.isArray(journal.weapons) &&
        Object.hasOwn(YuzuItems.grades, grade) &&
        journal.weapons.length + quantity <= YuzuItems.inventoryCaps.weapons;
    }
    const definitions = {
      fruits: YuzuItems.grades,
      honey: YuzuItems.honey,
      mushrooms: YuzuItems.mushrooms,
      cookedMushrooms: YuzuItems.mushrooms,
      lights: YuzuItems.lightSources
    };
    const cap = type === 'mushrooms' || type === 'cookedMushrooms' ? 99 : YuzuItems.inventoryCaps[type];
    if (!Object.hasOwn(definitions, type) ||
        !Object.hasOwn(definitions[type], grade)) return false;
    const count = journal[type]?.[grade] ?? 0;
    return Number.isSafeInteger(count) && count >= 0 && count + quantity <= cap;
  }
  function createRewards(id,state,journal) {
    const offer=stockOffers(state,journal)[id];
    return offer?[{type:offer.type,grade:offer.grade,quantity:offer.quantity}]:[];
  }
  function applyRewards(journal, rewards) {
    const updated = JSON.parse(JSON.stringify(journal));
    for (const { type, grade, quantity } of rewards) {
      if (!canReceive(updated, type, grade, quantity)) return null;
      if (type === 'weapons') {
        for (let i = 0; i < quantity; i++) {
          updated.weapons.push({ grade, uses: YuzuItems.grades[grade].uses });
        }
      } else if(type==='arrows'||type==='shurikens'){
        if(YuzuRanged.addAmmo(updated,type,grade,quantity)!==quantity)return null;
      } else if(type==='carrots'){
        updated.carrots=(updated.carrots||0)+quantity;
      } else if(type==='fish'){
        updated.pondFishing=YuzuPondFishing.normalize(updated.pondFishing);
        updated.pondFishing.counts[grade]+=quantity;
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
      const state = normalize(journal.devilShop,Date.now(),journal);
      if (JSON.stringify(journal.devilShop) !== JSON.stringify(state)) {
        journal.devilShop = state;
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
      }
      return { success: true, state, offers:stockOffers(state,journal), treeHP: YuzuTree.readHP(), ...healingBalances(journal) };
    } catch (error) {
      console.error('Could not load Devil Shop:', error);
      return { success: false, message: 'Could not load the shop. Please try again.' };
    }
  }
  function preparePurchase(journal, id, expectedPrice, treeHP, expectedDay) {
    const state = normalize(journal.devilShop,Date.now(),journal);
    if (expectedDay !== undefined && state.day !== expectedDay) return {success:false,message:"Daily stock has changed. Please confirm again."};
    if (!state.stock.includes(id)) {
      return {success:false,message:'This item is not in today’s stock.'};
    }
    const price = getPrice(id, state);
    if (price !== expectedPrice) {
      return { success: false, message: 'The price has changed. Please confirm again.' };
    }
    if (!Number.isSafeInteger(treeHP) || treeHP < price) {
      return { success: false, message: 'Not enough Sacred Tree HP.' };
    }
    const rewards = createRewards(id,state,journal);
    if(!rewards.length)return {success:false,message:"This item is not in today’s stock."};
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
  function purchase(id, expectedPrice, expectedDay) {
    const loaded = loadShop();
    if (!loaded.success) return loaded;
    if(expectedDay!==undefined&&loaded.state.day!==expectedDay)return {success:false,message:"Daily stock has changed. Please confirm again."};
    try {
      const oldJournal = localStorage.getItem(JOURNAL_KEY);
      const oldHP = localStorage.getItem(HP_KEY);
      const journal = JSON.parse(oldJournal);
      const treeHP = oldHP === null ? 0 : Number(oldHP);
      if (!Number.isSafeInteger(treeHP) || treeHP < 0 || treeHP > YuzuTree.MAX_TOTAL_HP) {
        return { success: false, message: 'Invalid Sacred Tree HP.' };
      }
      const result = preparePurchase(journal, id, expectedPrice, treeHP, expectedDay);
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
  // Lifetime statistics are separate from the daily wager reset.
  const safeCount = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  function crystalTotal(n) {
    // Decimal strings keep accumulated turnover exact even when it exceeds
    // the maximum safe numeric value of the current crystal balance.
    if (Number.isSafeInteger(n) && n >= 0) return String(n);
    if (typeof n === 'string' && /^\d{1,40}$/.test(n)) return BigInt(n).toString();
    return '0';
  }
  function normalizeWagerStats(saved) {
    return {
      wins: safeCount(saved?.wins),
      draws: safeCount(saved?.draws),
      losses: safeCount(saved?.losses),
      crystalsWon: crystalTotal(saved?.crystalsWon),
      crystalsLost: crystalTotal(saved?.crystalsLost),
      lifeForceSpent: safeCount(saved?.lifeForceSpent)
    };
  }
  function getWagerStats(journal) {
    const stats = normalizeWagerStats(journal?.devilShop?.wagerStats);
    return {
      ...stats,
      spins: Math.min(Number.MAX_SAFE_INTEGER, stats.wins + stats.draws + stats.losses),
      netCrystals: (BigInt(stats.crystalsWon) - BigInt(stats.crystalsLost)).toString()
    };
  }
  function recordWager(stats, result) {
    const next = normalizeWagerStats(stats);
    const key = { win: 'wins', draw: 'draws', lose: 'losses' }[result.outcome];
    next[key] = Math.min(Number.MAX_SAFE_INTEGER, next[key] + 1);
    if (result.outcome === 'win') next.crystalsWon = (BigInt(next.crystalsWon) + BigInt(result.amount)).toString();
    if (result.outcome === 'lose') next.crystalsLost = (BigInt(next.crystalsLost) + BigInt(result.amount)).toString();
    next.lifeForceSpent = Math.min(Number.MAX_SAFE_INTEGER, next.lifeForceSpent + result.hpCost);
    return next;
  }
  // Wager state is independent of the shop's UTC price refresh.
  const WAGER_HP_COST = 25;
  function wagerDay(now = new Date()) {
    return `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
  }
  function wagerStatus(journal) {
    const day = wagerDay();
    const saved = journal.devilShop?.wager ?? journal.devilWager;
    const rounds = saved?.day === day && Number.isSafeInteger(saved.rounds)
      ? Math.max(0, Math.min(2, saved.rounds)) : 0;
    return { day, rounds, ...healingBalances(journal),
      stats: getWagerStats(journal),
      odds: typeof YuzuFortune !== "undefined" ? YuzuFortune.slotOdds(journal.fortune) : {win:1/3,draw:1/3,lose:1/3},
      hpCost: rounds === 1 ? WAGER_HP_COST : 0,
      lastResult: saved?.day === day ? saved.lastResult ?? null : null };
  }
  function loadWager() {
    if (!recoverTransaction()) return { success: false, message: 'Unresolved transaction.' };
    try {
      const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY));
      if (!journal || typeof journal !== 'object' || Array.isArray(journal)) throw new Error('Invalid journal');
      return { success: true, ...wagerStatus(journal) };
    } catch (error) {
      return { success: false, message: 'Garden Journal is unavailable.' };
    }
  }
  function playWager(amount, expectedRound, expectedDay) {
    if (!recoverTransaction()) return { success: false, message: 'Unresolved transaction.' };
    try {
      const journal = JSON.parse(localStorage.getItem(JOURNAL_KEY));
      if (!journal || typeof journal !== 'object' || Array.isArray(journal)) throw new Error('Invalid journal');
      const state = wagerStatus(journal);
      const fail = message => ({ success: false, message });
      if (state.rounds !== expectedRound || state.day !== expectedDay) return fail('Wager status changed. Please confirm again.');
      if (state.rounds >= 2) return fail('Return tomorrow.');
      if (!Number.isSafeInteger(amount) || amount < 1 || amount > state.sacredCrystals) return fail('Invalid wager or insufficient crystals.');
      if (state.playerHP <= state.hpCost && state.hpCost > 0) return fail('You need at least 26 HP.');
      if (!Number.isSafeInteger(state.sacredCrystals + amount)) return fail('Wager exceeds the safe balance range.');
      // Fortune shifts win/lose odds by one percentage point.
      const random = new Uint32Array(1);
      do { crypto.getRandomValues(random); } while (random[0] >= 4294950000);
      const roll = random[0] % 30000;
      const win = Math.round(state.odds.win * 30000);
      const outcome = roll < win ? "win" : roll < win + 10000 ? "draw" : "lose";
      const delta = outcome === 'win' ? amount : outcome === 'lose' ? -amount : 0;
      const lastResult = { outcome, amount, delta, hpCost: state.hpCost };
      const updated = { ...journal, sacredCrystals: state.sacredCrystals + delta,
        playerHP: state.playerHP - state.hpCost,
        devilShop: {
          ...normalize(journal.devilShop,Date.now(),journal),
          wager: { day: state.day, rounds: state.rounds + 1, lastResult },
          wagerStats: recordWager(journal.devilShop?.wagerStats, lastResult)
        }
      };
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
      return { success: true, ...wagerStatus(updated), lastResult };
    } catch (error) {
      console.error('Devil wager failed:', error);
      return { success: false, message: 'Could not save wager.' };
    }
  }
  function getRefreshTime(now = Date.now()) {
    return (getDay(now) + 1) * DAY_MS;
  }
  return {
    catalog, stockOffers, normalize, getPrice, canReceive, createRewards, applyRewards,
    loadShop, preparePurchase, recoverTransaction, purchase, getRefreshTime,
    HEALING_PRICE, HEALING_OPTIONS, healingQuote, purchaseHealing,
    TREE_HEALING_OPTIONS, treeHealingQuote, purchaseTreeHealing,
    WAGER_HP_COST, loadWager, playWager, getWagerStats
  };
})();
// Mount only on the standalone Devil Shop page, without replacing existing UI.
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  const anchor = document.getElementById('shopOffers');
  if (!anchor || document.getElementById('devilWagerPanel')) return;
  const panel = document.createElement('section');
  panel.id = 'devilWagerPanel';
  panel.innerHTML = `<style>
  #devilWagerPanel{margin:16px 0;padding:16px;border:2px solid #a87b45;border-radius:12px;background:linear-gradient(#35212d,#180f1b);color:#f0dfc5;text-align:center;box-sizing:border-box}
  #devilWagerPanel h2{color:#e9bd73;margin:0 0 10px} #devilWagerPanel p{line-height:1.45}
  .dw-reels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
  .dw-reel{height:84px;overflow:hidden;border:2px solid #a87b45;border-radius:8px;background:#100b12;display:grid;place-items:center;font-size:44px}
  .dw-reel span{display:block} .dw-reel.spinning span{animation:dwSpin .12s linear infinite}
  .dw-tree-art{width:1.15em;height:1.15em;object-fit:contain;vertical-align:-.22em}
  .dw-reel .dw-tree-art{width:56px;height:56px;display:block;margin:auto}
  @keyframes dwSpin{from{transform:translateY(-55px);opacity:.5}to{transform:translateY(55px);opacity:.5}}
  .dw-controls{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}.dw-controls input{min-width:0;width:150px;padding:8px;color:#fff;background:#211522;border:1px solid #a87b45;border-radius:5px;font:inherit}
  #dwResult{min-height:2em;font-weight:bold} #devilWagerPanel[data-outcome=win] .dw-reel{box-shadow:0 0 14px #e9bd73} #devilWagerPanel[data-outcome=lose] .dw-reel{box-shadow:0 0 12px #a32636} #devilWagerPanel[data-outcome=draw] .dw-reel{box-shadow:0 0 12px #ed813a}
  #dwStats{margin:12px 0 0;padding:12px 8px;border:1px solid #805d45;border-radius:8px;background:#1a101a}
  #dwStats h3{margin:0 0 8px;color:#e9bd73;font-size:1rem}
  #dwStats .dw-record{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
  #dwStats .dw-record div{padding:7px 3px;border-radius:6px;background:#35232c;min-width:0}
  #dwStats .dw-record strong,#dwStats .dw-record span{display:block;overflow-wrap:anywhere}
  #dwStats .dw-record span{font-size:.77rem;color:#ddc8b6}
  #dwStats .dw-record strong{font-size:1.15rem;margin-top:3px}
  #dwWins{color:#bce497} #dwLosses{color:#ef9c9b} #dwDraws{color:#efcf90}
  #dwNet{font-size:1.08rem;font-weight:bold;margin:10px 0 5px;overflow-wrap:anywhere}
  #dwNet[data-sign=profit]{color:#bce497} #dwNet[data-sign=loss]{color:#f3a5a2}
  #dwTotals,#dwLifeForce{font-size:.8rem;margin:4px 0;color:#dcc8b3;overflow-wrap:anywhere}
  @media(prefers-reduced-motion:reduce){.dw-reel.spinning span{animation:none}}
  </style><h2>Devil's Wager</h2><p>“I'm generous, don't you think? Win, lose or draw. Only one outcome leaves you poorer. And for a little of your life force, I'll grant you another chance…”</p>
  <p id="dwBalance"></p><div class="dw-reels" aria-hidden="true"><div class="dw-reel"><span>❔</span></div><div class="dw-reel"><span>❔</span></div><div class="dw-reel"><span>❔</span></div></div>
  <p>🍋🍋🍋 Win ×2 · 🔥🔥🔥 Draw ×1 · <span class="dw-loss-icon">🌲</span><span class="dw-loss-icon">🌲</span><span class="dw-loss-icon">🌲</span> Lose ×0</p>
  <p id="dwOdds"></p><div class="dw-controls"><label>Wager <input id="dwAmount" type="number" min="1" step="1" value="1" inputmode="numeric"></label><button id="dwAll" type="button">ALL IN</button></div><button id="dwPlay" type="button">SPIN</button><p id="dwResult" role="status" aria-live="polite"></p>
  <section id="dwStats" aria-labelledby="dwStatsTitle">
    <h3 id="dwStatsTitle">Lifetime Wager Record</h3>
    <div class="dw-record">
      <div><span>Spins</span><strong id="dwSpins">0</strong></div>
      <div><span>Wins</span><strong id="dwWins">0</strong></div>
      <div><span>Draws</span><strong id="dwDraws">0</strong></div>
      <div><span>Losses</span><strong id="dwLosses">0</strong></div>
    </div>
    <p id="dwNet">Break-even · 0 crystals</p>
    <p id="dwTotals">Won: 0 · Lost: 0 crystals</p>
    <p id="dwLifeForce">Life force sacrificed: 0 HP</p>
  </section>`;
  anchor.before(panel);
  const $ = id => panel.querySelector('#'+id), reels = [...panel.querySelectorAll('.dw-reel')];
  const icons = {win:'🍋',draw:'🔥',lose:'🌲'}, choices = Object.values(icons);
  function paintSymbol(slot,symbol){
    slot.textContent=symbol;
    if(symbol!==icons.lose)return;
    const img=document.createElement('img');
    img.className='dw-tree-art';img.alt='Withered Sacred Yuzu Tree';img.draggable=false;
    img.addEventListener('error',()=>{if(img.parentNode===slot)slot.textContent=symbol;},{once:true});
    slot.replaceChildren(img);
    img.src='assets/items/withered-tree.webp';
  }
  panel.querySelectorAll('.dw-loss-icon').forEach(slot=>paintSymbol(slot,icons.lose));
  let busy = false, state;
  function showResult(r){ if(!r)return; panel.dataset.outcome=r.outcome; reels.forEach(x=>paintSymbol(x.firstElementChild,icons[r.outcome])); $('dwResult').textContent=({win:'You win!',draw:'Draw.',lose:'You lose.'}[r.outcome])+` ${r.delta>0?'+':''}${r.delta.toLocaleString()} crystals${r.hpCost?' · −'+r.hpCost+' HP':''}`; }
  function renderStats(stats) {
    $('dwStats').hidden = !stats;
    if (!stats) return;
    $('dwSpins').textContent = stats.spins.toLocaleString('en-US');
    $('dwWins').textContent = stats.wins.toLocaleString('en-US');
    $('dwDraws').textContent = stats.draws.toLocaleString('en-US');
    $('dwLosses').textContent = stats.losses.toLocaleString('en-US');
    const net = BigInt(stats.netCrystals);
    const netEl = $('dwNet');
    netEl.dataset.sign = net > 0n ? 'profit' : net < 0n ? 'loss' : 'even';
    netEl.textContent = net > 0n
      ? 'Net profit · +' + net.toLocaleString('en-US') + ' crystals'
      : net < 0n
        ? 'Net loss · −' + (-net).toLocaleString('en-US') + ' crystals'
        : 'Break-even · 0 crystals';
    $('dwTotals').textContent = 'Won: ' + BigInt(stats.crystalsWon).toLocaleString('en-US') +
      ' · Lost: ' + BigInt(stats.crystalsLost).toLocaleString('en-US') + ' crystals';
    $('dwLifeForce').textContent = 'Life force sacrificed: ' + stats.lifeForceSpent.toLocaleString('en-US') + ' HP';
  }
  function refresh(){ if(busy)return; state=YuzuDevilShop.loadWager(); const ok=state.success; renderStats(ok ? state.stats : null); if(ok) $('dwOdds').textContent = `Win ${(state.odds.win*100).toFixed(2)}% · Draw ${(state.odds.draw*100).toFixed(2)}% · Lose ${(state.odds.lose*100).toFixed(2)}%`; $('dwBalance').textContent=ok?`Sacred Crystals: ${state.sacredCrystals.toLocaleString()} · Life force: ${state.playerHP} HP` : state.message; const allowed=ok&&state.rounds<2&&state.sacredCrystals>0&&(state.rounds===0||state.playerHP>25); $('dwAmount').disabled=$('dwAll').disabled=$('dwPlay').disabled=!allowed; $('dwPlay').textContent=!ok?'Unavailable':state.rounds===2?'Return tomorrow':state.rounds===1?'Sacrifice 25 HP & SPIN':'SPIN'; if(ok){$('dwAmount').max=state.sacredCrystals; if(state.lastResult)showResult(state.lastResult); else {delete panel.dataset.outcome; reels.forEach(x=>x.firstElementChild.textContent='❔'); $('dwResult').textContent='';}} }
  $('dwAll').onclick=()=>{if(state?.success&&!busy)$('dwAmount').value=state.sacredCrystals;};
  $('dwPlay').onclick=async()=>{if(busy||!state?.success)return; const amount=Number($('dwAmount').value); if(!Number.isSafeInteger(amount)||amount<1||amount>state.sacredCrystals){$('dwResult').textContent='Enter a valid wager.';return;} const rounds=state.rounds, day=state.day; if(!await YuzuDevilConfirm.ask(`Wager ${amount.toLocaleString()} Sacred Crystals?${rounds===1?' This also costs 25 HP.':''}\nYou may lose the entire wager.`, {title:"Akuma’s Wager",accept:"Spin"}))return;
    const result=YuzuDevilShop.playWager(amount,rounds,day); if(!result.success){refresh();$('dwResult').textContent=result.message;return;}
    busy=true; $('dwAmount').disabled=$('dwAll').disabled=$('dwPlay').disabled=true; delete panel.dataset.outcome; $('dwResult').textContent='Fate is deciding…';
    reels.forEach((reel,i)=>{reel.classList.add('spinning');let n=i;const timer=setInterval(()=>{paintSymbol(reel.firstElementChild,choices[n++%3]);},90);setTimeout(()=>{clearInterval(timer);reel.classList.remove('spinning');paintSymbol(reel.firstElementChild,icons[result.lastResult.outcome]);if(i===2){busy=false;refresh();}},1200+i*600);});
  };
  window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')refresh();});
  window.addEventListener('focus',refresh); setInterval(()=>{if(!busy&&state?.success&&state.day!==YuzuDevilShop.loadWager().day)refresh();},1000); refresh();
});
