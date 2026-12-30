// Akuma's Pawnshop — crystal-only trades, exact item buyback.
const YuzuDevilPawn = (() => {
  'use strict';
  const JOURNAL = 'yuzuyuGardenJournal';
  const MAX = Number.MAX_SAFE_INTEGER;
  const CAPACITY = 30;
  const prices = Object.freeze({
    common: [100, 50, 25, 75, 50],
    uncommon: [250, 100, 50, 150, 100],
    rare: [500, 250, 100, 300, 250],
    epic: [1000, 500, 250, 600, 500],
    legendary: [2500, 1000, 500, 1200, 1000]
  });
  const lights = { candle: 50, torch: 100, lantern: 250, sacredLantern: 500 };
  const count = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
  const own = (o,k) => Object.hasOwn(o,k);
  function item(type, key, weapon) {
    if (typeof type !== 'string' || typeof key !== 'string') return null;
    const grade = YuzuItems.grades[key];
    let name, icon, price, rarity = key, maxUses, uses, coating;
    switch (type) {
      case 'weapons':
        if (!own(prices,key) || !grade || !weapon) return null;
        uses = weapon.uses; maxUses = grade.uses;
        if (!Number.isSafeInteger(uses) || uses < 1 || uses > maxUses) return null;
        coating = YuzuEnchantments.fromWeapon(weapon);
        name = grade.weapon; icon = '⚔️'; price = prices[key][0]; break;
      case 'fruits':
        if (!own(prices,key)) return null;
        name = grade.fruit; icon = '🍋'; price = prices[key][1]; break;
      case 'mushrooms': case 'cookedMushrooms':
        if (!own(prices,key) || !own(YuzuItems.mushrooms,key)) return null;
        name = (type === 'cookedMushrooms' ? 'Cooked ' : '') + YuzuItems.mushrooms[key].name;
        icon = '🍄'; price = prices[key][2]; break;
      case 'honey':
        if (!own(prices,key) || !own(YuzuItems.honey,key)) return null;
        name = YuzuItems.honey[key].name; icon = '🍯'; price = prices[key][3]; break;
      case 'fish': {
        if (!own(YuzuPondFishing.fish,key)) return null;
        const fish = YuzuPondFishing.fish[key]; rarity = fish.grade;
        name = fish.name; icon = '🐟'; price = prices[rarity][4]; break;
      }
      case 'lights':
        if (!own(lights,key)) return null;
        name = YuzuItems.lightSources[key].name; icon = YuzuItems.lightSources[key].icon;
        price = lights[key]; rarity = null; break;
      case 'arrows': case 'shurikens': {
        if(typeof YuzuRanged==='undefined'||!own(prices,key))return null;
        const ammo=YuzuRanged.ammo(type,key);
        if(!ammo)return null;
        name=ammo.name;icon=ammo.icon;price=prices[key][2];break;
      }
      case 'carrots':
        if (key !== 'carrot') return null;
        name = 'Carrot'; icon = '🥕'; price = 25; rarity = 'common'; break;
      default: return null;
    }
    const id = JSON.stringify([type,key,uses ?? null,coating?.type ?? null,coating?.grade ?? null]);
    return { id,type,key,name,icon,rarity,uses,maxUses,coating,price,buyPrice:Math.ceil(price*1.5) };
  }
  function entry(row, quantity) {
    const result = {type:row.type,key:row.key,count:quantity};
    if (row.type === 'weapons') {
      result.uses = row.uses;
      if (row.coating) result.coating = row.coating;
    }
    return result;
  }
  // Keep the newest 30 individual items, not 30 distinct item types.
  // Entries are chronological lots, so repeat sales never refresh older stock.
  function normalizeLedger(ledger) {
    if (!Array.isArray(ledger)) return [];
    const kept = [];
    let remaining = CAPACITY;
    for (let i=ledger.length-1;i>=0 && remaining>0;i--) {
      const e = ledger[i];
      if (!e || typeof e !== 'object') continue;
      const row = item(e.type,e.key,e);
      const n = Math.min(remaining,count(e.count));
      if (!row || !n) continue;
      kept.push(entry(row,n));
      remaining -= n;
    }
    return kept.reverse();
  }
  function stockCount(journal) {
    return normalizeLedger(journal.devilShop?.pawn).reduce((sum,e)=>sum+e.count,0);
  }
  function retirementCount(journal,quantity) {
    return Math.max(0,quantity-(CAPACITY-stockCount(journal)));
  }
  function collect(journal, buy) {
    const rows = new Map();
    function add(row,n) {
      if (!row || !count(n)) return;
      rows.set(row.id,{...row,count:Math.min(MAX,(rows.get(row.id)?.count || 0)+n)});
    }
    if (buy) {
      for (const e of normalizeLedger(journal.devilShop?.pawn)) {
        add(item(e.type,e.key,e),e.count);
      }
    } else {
      if (Array.isArray(journal.weapons)) for (const w of journal.weapons) {
        if (w && typeof w === 'object') add(item('weapons',w.grade,w),1);
      }
      for (const type of ['fruits','mushrooms','cookedMushrooms','honey','lights','fish']) {
        const stock = type === 'fish' ? journal.pondFishing?.counts : journal[type];
        if (stock && typeof stock === 'object') for (const [key,n] of Object.entries(stock)) add(item(type,key),count(n));
      }
      if(typeof YuzuRanged!=='undefined'){
        const ranged=YuzuRanged.normalize(journal.ranged);
        for(const type of ['arrows','shurikens'])for(const [grade,n] of Object.entries(ranged[type]))add(item(type,grade),n);
      }
      add(item('carrots','carrot'),count(journal.carrots));
    }
    return [...rows.values()];
  }
  function space(journal,row) {
    const caps = YuzuItems.inventoryCaps;
    switch(row.type) {
      case 'weapons': return Math.max(0,caps.weapons-(Array.isArray(journal.weapons)?journal.weapons.length:0));
      case 'arrows': case 'shurikens': return YuzuRanged.cap-YuzuRanged.normalize(journal.ranged)[row.type][row.key];
      case 'carrots': return Math.max(0,caps.carrots-count(journal.carrots));
      case 'fish': return MAX-count(journal.pondFishing?.counts?.[row.key]);
      default: return Math.max(0,(row.type === 'mushrooms' || row.type === 'cookedMushrooms' ? 99 : caps[row.type])-count(journal[row.type]?.[row.key]));
    }
  }
  function changeInventory(journal,row,n) {
    if (row.type === 'weapons') {
      journal.weapons = Array.isArray(journal.weapons) ? journal.weapons : [];
      if (n < 0) {
        // Remove only weapons matching the exact durability and coating.
        let left = -n;
        journal.weapons = journal.weapons.filter(w => {
          if (left && item('weapons',w?.grade,w)?.id === row.id) { left--; return false; }
          return true;
        });
      } else for(let i=0;i<n;i++) {
        const w = {grade:row.key,uses:row.uses};
        if(row.coating) w.coating = {...row.coating};
        journal.weapons.push(w);
      }
    } else if (row.type === 'arrows'||row.type === 'shurikens'){
      const ranged=YuzuRanged.normalize(journal.ranged);
      ranged[row.type][row.key]+=n;
      journal.ranged=ranged;
    } else if (row.type === 'carrots') journal.carrots = count(journal.carrots)+n;
    else if (row.type === 'fish') {
      // Normalize legacy discoveries before changing counts.
      journal.pondFishing = {...journal.pondFishing,...YuzuPondFishing.normalize(journal.pondFishing)};
      journal.pondFishing.counts[row.key] = count(journal.pondFishing.counts[row.key])+n;
    } else {
      journal[row.type] = {...journal[row.type]};
      journal[row.type][row.key] = count(journal[row.type][row.key])+n;
    }
  }
  const fail = message => ({success:false,message});
  function prepare(journal,mode,id,quantity,expectedRetired) {
    if (!journal || !['sell','buy'].includes(mode) || !Number.isSafeInteger(quantity) || quantity<1) return fail('Invalid trade.');
    const buy = mode === 'buy';
    const row = collect(journal,buy).find(x=>x.id===id);
    if (!row || quantity>row.count) return fail('That quantity is no longer available.');
    const balance = count(journal.sacredCrystals);
    const total = quantity*(buy?row.buyPrice:row.price);
    if (!Number.isSafeInteger(total)) return fail('Trade amount is too large.');
    if (buy && (total>balance || quantity>space(journal,row))) return fail(total>balance?'Not enough Sacred Crystals.':'Not enough inventory space.');
    if (!buy && total>MAX-balance) return fail('Crystal balance is full.');
    const ledger = normalizeLedger(journal.devilShop?.pawn);
    const retired = buy ? 0 : retirementCount(journal,quantity);
    if (!buy && expectedRetired !== undefined && expectedRetired !== retired)
      return fail('Pawnshop stock changed. Please confirm the sale again.');
    if (buy) {
      let left = quantity;
      for (const lot of ledger) {
        if (left && item(lot.type,lot.key,lot)?.id === id) {
          const removed = Math.min(left,lot.count);
          lot.count -= removed;
          left -= removed;
        }
      }
    } else {
      ledger.push(entry(row,quantity));
    }
    const updated = JSON.parse(JSON.stringify(journal));
    changeInventory(updated,row,buy?quantity:-quantity);
    updated.sacredCrystals = balance+(buy?-total:total);
    updated.devilShop = {...updated.devilShop,pawn:normalizeLedger(ledger)};
    return {success:true,journal:updated,total,quantity,name:row.name,retired};
  }
  function read() {
    if (!YuzuDevilShop.recoverTransaction()) throw new Error('Pending shop transaction.');
    const journal = JSON.parse(localStorage.getItem(JOURNAL));
    if (!journal || typeof journal !== 'object' || Array.isArray(journal)) throw new Error('Journal unavailable.');
    // Migrate old unlimited pawn stock once when the pawnshop is accessed.
    if (Array.isArray(journal.devilShop?.pawn)) {
      const normalized = normalizeLedger(journal.devilShop.pawn);
      if (JSON.stringify(normalized) !== JSON.stringify(journal.devilShop.pawn)) {
        journal.devilShop.pawn = normalized;
        localStorage.setItem(JOURNAL,JSON.stringify(journal));
      }
    }
    return journal;
  }
  function trade(mode,id,quantity,expectedRetired) {
    try {
      const journal = read();
      const result = prepare(journal,mode,id,quantity,expectedRetired);
      if (!result.success) return result;
      localStorage.setItem(JOURNAL,JSON.stringify(result.journal));
      return result;
    } catch (error) {
      console.error('Pawnshop trade:',error);
      return fail('Could not save the trade. Please try again.');
    }
  }
  return {prices,CAPACITY,stockCount,retirementCount,collect,space,prepare,read,trade};
})();
