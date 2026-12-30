// Sacred Workshop — instant inventory crafting and randomized fusion.
// This module never writes localStorage; the game saves a successful result.
const YuzuCrafting = (() => {
  const grades = Object.keys(YuzuItems.mushrooms);
  const lightRecipes = {
    'torch': { type: 'torch', inputs: { candle: 2 } },
    'lantern': { type: 'lantern', inputs: { torch: 1, candle: 1 } },
    'sacredLantern': { type: 'sacredLantern', inputs: { lantern: 1, candle: 1 } }
  };
  const count = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const fail = message => ({ success: false, message });
  const done = (journal, message) => ({ success: true, journal, message });
  const weaponGrades = Object.keys(YuzuItems.grades);
  const ammoOutputs = [3, 4, 5, 6, 10];

  const fusionChances = {
    common: [{ grade: 'uncommon', chance: 80 }, { grade: 'rare', chance: 15 }, { grade: 'epic', chance: 4 }, { grade: 'legendary', chance: 1 }],
    uncommon: [{ grade: 'rare', chance: 80 }, { grade: 'epic', chance: 15 }, { grade: 'legendary', chance: 5 }],
    rare: [{ grade: 'epic', chance: 80 }, { grade: 'legendary', chance: 20 }],
    epic: [{ grade: 'legendary', chance: 100 }]
  };

  function fullUncoated(w, grade) {
    return w?.grade === grade &&
      w.uses === YuzuItems.grades[grade].uses &&
      !w.poisonGrade && !w.coating;
  }
    // Graded stacks use their inventory key. Lights have no epic tier.  // Graded stacks use their inventory key. Lights have no epic tier.
  function fusionStacks(grade, journal, includeFishInputs = false) {
    const caps = YuzuItems.inventoryCaps;
    const mushroom = YuzuItems.mushrooms[grade].name;
    const stacks = {
      mushrooms: { key: grade, name: mushroom, cap: 99 },
      fruits: { key: grade, name: YuzuItems.grades[grade].fruit, cap: caps.fruits },
      cookedMushrooms: { key: grade, name: 'Cooked ' + mushroom, cap: 99 },
      honey: { key: grade, name: YuzuItems.honey[grade].name, cap: caps.honey }
    };
    for (const type of YuzuRanged.types) {
      const ammo = YuzuRanged.ammo(type, grade);
      stacks[type] = { key: grade, name: ammo.name, cap: YuzuRanged.cap, ranged: true };
    }
    const pondUnlocked = YuzuPondFishing.unlocked(journal);
    // Show every matching fish in the ingredient menu, even at zero stock.
    // Existing stock can be used, but new fish rewards require a restored pond.
    for (const [id, fish] of Object.entries(YuzuPondFishing.fish)) {
      if (fish.grade !== grade || (!pondUnlocked && !includeFishInputs)) continue;
      const type = id === grade ? 'fish' : 'fish:' + id;
      stacks[type] = { key: id, name: fish.name, cap: Number.MAX_SAFE_INTEGER, fish: true };
    }
    const light = {
      common: 'candle', uncommon: 'torch', rare: 'lantern', legendary: 'sacredLantern'
    }[grade];
    if (light) {
      stacks.lights = { key: light, name: YuzuItems.lightSources[light].name, cap: caps.lights };
    }
    return stacks;
  }

  function fusionOptions(journal, grade) {
    if (!Object.hasOwn(fusionChances, grade)) return null;
    const names = {};
    const owned = {};
    for (const [type, item] of Object.entries(fusionStacks(grade, journal, true))) {
      names[type] = item.name;
      owned[type] = item.fish ? YuzuPondFishing.normalize(journal.pondFishing).counts[item.key]
        : item.ranged ? YuzuRanged.normalize(journal.ranged)[type][item.key]
        : count(journal[type]?.[item.key]);
    }
    names.weapons = YuzuItems.grades[grade].weapon;
    owned.weapons = (journal.weapons || []).filter(w => fullUncoated(w, grade)).length;
    if (grade === 'common') {
      names.carrots = 'Carrot';
      owned.carrots = count(journal.carrots);
    }
    return { grade, chances: fusionChances[grade].map(c => ({ ...c })), names, owned };
  }

  function fuse(journal, grade, selection) {
    const options = fusionOptions(journal, grade);
    if (!options) return fail('Select a non-legendary grade.');
    if (!selection || typeof selection !== 'object' || Array.isArray(selection) ||
        Object.keys(selection).some(type => !Object.hasOwn(options.owned, type))) {
      return fail('Invalid ingredients for this grade.');
    }

    const entries = Object.entries(selection);
    if (entries.some(([, n]) => !Number.isSafeInteger(n) || n < 0 || n > 3) ||
        entries.reduce((sum, [, n]) => sum + n, 0) !== 3) {
      return fail('Select exactly three ingredients of the same grade.');
    }
    if (entries.some(([type, n]) => n > options.owned[type])) {
      return fail('Not enough eligible ingredients.');
    }

    const updated = { ...journal };
    const inputs = fusionStacks(grade, journal, true);
    for (const [type, n] of entries) {
      if (!n) continue;
      if (type === 'carrots') {
        updated.carrots = journal.carrots - n;
      } else if (inputs[type]?.fish) {
        updated.pondFishing = YuzuPondFishing.normalize(updated.pondFishing);
        updated.pondFishing.counts[inputs[type].key] -= n;
      } else if (inputs[type]?.ranged) {
        const ranged = YuzuRanged.normalize(updated.ranged);
        ranged[type][inputs[type].key] -= n;
        updated.ranged = ranged;
      } else if (type === 'weapons') {
        let remaining = n;
        updated.weapons = journal.weapons.filter(w => {
          if (remaining > 0 && fullUncoated(w, grade)) {
            remaining--;
            return false;
          }
          return true;
        });
      } else {
        updated[type] = { ...journal[type], [inputs[type].key]: options.owned[type] - n };
      }
    }

    function rewardsFor(rank) {
      const pool = [];
      const fishRewards = [];
      for (const [category, item] of Object.entries(fusionStacks(rank, updated))) {
        const stock = item.fish ? YuzuPondFishing.normalize(updated.pondFishing).counts[item.key]
          : item.ranged ? YuzuRanged.normalize(updated.ranged)[category][item.key]
          : updated[category]?.[item.key] ?? 0;
        if (Number.isSafeInteger(stock) && stock >= 0 && stock < item.cap) {
          if (item.fish) fishRewards.push({ category: 'fish', name: item.name, key: item.key, stock });
          else pool.push({ category, name: item.name, key: item.key, stock });
        }
      }
      if (fishRewards.length) pool.push({ category: 'fish', choices: fishRewards });
      if ((updated.weapons || []).length < YuzuItems.inventoryCaps.weapons) {
        pool.push({ category: 'weapons', name: YuzuItems.grades[rank].weapon });
      }
      return pool;
    }

    const pools = options.chances.map(c => rewardsFor(c.grade));
    if (pools.some(pool => !pool.length)) {
      return fail('Make inventory space for all possible fusion rewards.');
    }
    let roll = Math.random() * 100;
    let index = 0;
    while (index < pools.length - 1 && roll >= options.chances[index].chance) {
      roll -= options.chances[index].chance;
      index++;
    }
    const resultGrade = options.chances[index].grade;
    const pool = pools[index];
    let reward = pool[Math.floor(Math.random() * pool.length)];
    if (reward.choices) {
      const total = reward.choices.reduce((sum, item) => sum + YuzuPondFishing.fish[item.key].chance, 0);
      let n = Math.random() * total;
      const choices = reward.choices;
      reward = choices[choices.length - 1];
      for (const item of choices) {
        n -= YuzuPondFishing.fish[item.key].chance;
        if (n < 0) { reward = item; break; }
      }
    }
    const { category, name, key, stock } = reward;
    if (category === 'weapons') {
      updated.weapons = [...(updated.weapons || []), {
        grade: resultGrade, uses: YuzuItems.grades[resultGrade].uses
      }];
    } else if (category === 'fish') {
      updated.pondFishing = YuzuPondFishing.normalize(updated.pondFishing);
      updated.pondFishing.counts[key] = stock + 1;
    } else if (YuzuRanged.types.includes(category)) {
      if (YuzuRanged.addAmmo(updated, category, key, 1) !== 1) return fail('Ammunition inventory is full.');
    } else {
      updated[category] = { ...updated[category], [key]: stock + 1 };
    }
    return {
      ...done(updated, 'Fusion successful! Obtained ' + name + '.'),
      reward: { category, grade: resultGrade, name }
    };
  }

  function plan(journal, id) {  
  if (typeof id !== 'string') return null;
    if (id.startsWith('ammo:')) {
      const parts = id.split(':');
      if (parts.length !== 3) return null;
      const [, type, grade] = parts;
      const item = YuzuRanged.ammo(type, grade);
      if (!item) return null;
      const output = ammoOutputs[weaponGrades.indexOf(grade)];
      const candidates = [];
      (journal.weapons || []).forEach((w, index) => {
        if (fullUncoated(w, grade)) candidates.push(index);
      });
      const space = YuzuRanged.cap - YuzuRanged.normalize(journal.ranged)[type][grade];
      const owned = candidates.length;
      return {id, category: 'Ammunition', name: item.name, output, type, grade, candidates,
        ingredients: [{name: YuzuItems.grades[grade].weapon + ' (full durability, uncoated)', amount: 1, owned}],
        available: owned > 0 && space >= output,
        reason: !owned ? 'Requires a full-durability, uncoated sword.' : space < output ? 'Make room for all ' + output + ' ammunition.' : ''};
    }
    if (id.startsWith('light:')) {
      const recipe = lightRecipes[id.slice(6)];
      if (!recipe || !Object.hasOwn(lightRecipes, id.slice(6))) return null;
      const name = YuzuItems.lightSources[recipe.type].name;
      const ingredients = Object.entries(recipe.inputs).map(([type, amount]) => ({
        name: YuzuItems.lightSources[type].name, amount, owned: count(journal.lights?.[type])
      }));
      const enough = ingredients.every(i => i.owned >= i.amount);
      const full = count(journal.lights?.[recipe.type]) >= YuzuItems.inventoryCaps.lights;
      return { id, category: 'Lights', name, output: 1, ingredients, available: enough && !full,
        reason: !enough ? 'Missing ingredients.' : full ? 'Light inventory is full.' : '', recipe };
    }
    if (id.startsWith('cook:')) {
      const grade = id.slice(5);
      if (!Object.hasOwn(YuzuItems.mushrooms, grade)) return null;
      const raw = count(journal.mushrooms?.[grade]);
      const cooked = count(journal.cookedMushrooms?.[grade]);
      const torches = count(journal.lights?.torch);
      const amount = Math.max(0, Math.min(5, raw, 99 - cooked));
      const mushroom = YuzuItems.mushrooms[grade];
      const reason = raw < 1 ? 'No raw mushrooms.' : torches < 1 ? 'Requires a Torch.' : amount < 1 ? 'Cooked mushroom inventory is full.' : '';
      return { id, category: 'Cooking', name: `Cooked ${mushroom.name}`, output: amount,
        ingredients: [{ name: mushroom.name, amount: Math.max(1, amount), owned: raw }, { name: 'Torch', amount: 1, owned: torches }],
        available: amount > 0 && torches > 0, reason, grade };
    }
    if (id.startsWith('honey:')) {

  const grade = id.slice(6);

  const i = weaponGrades.indexOf(grade);

  if (i < 0 || i >= weaponGrades.length - 1) {
    return null;
  }

  const nextGrade = weaponGrades[i + 1];

  const owned = count(journal.honey?.[grade]);

  const full =
    count(journal.honey?.[nextGrade]) >=
    YuzuItems.inventoryCaps.honey;

  return {
    id,
    category: 'Honey',
    name: YuzuItems.honey[nextGrade].name,
    output: 1,

    ingredients: [{
      name: YuzuItems.honey[grade].name,
      amount: 3,
      owned
    }],

    available: owned >= 3 && !full,

    reason: owned < 3
      ? 'Requires 3 jars of the same grade.'
      : full
        ? 'Honey inventory is full for this grade.'
        : '',

    grade,
    nextGrade
  };
}
    if (id.startsWith('fruit:')) {
      const grade = id.slice(6);
      const i = weaponGrades.indexOf(grade);
      if (i < 0 || i >= weaponGrades.length - 1) return null;
      const nextGrade = weaponGrades[i + 1];
      const owned = count(journal.fruits?.[grade]);
      const full = count(journal.fruits?.[nextGrade]) >= YuzuItems.inventoryCaps.fruits;
      return { id, category: 'Fruits', name: YuzuItems.grades[nextGrade].fruit, output: 1,
        ingredients: [{ name: YuzuItems.grades[grade].fruit, amount: 3, owned }],
        available: owned >= 3 && !full,
        reason: owned < 3 ? 'Requires 3 fruits of the same grade.' : full ? 'Fruit inventory is full for this grade.' : '',
        grade, nextGrade };
    }
    if (id.startsWith('upgrade:')) {
      const grade = id.slice(8);
      const i = weaponGrades.indexOf(grade);
      if (i < 0 || i >= weaponGrades.length - 1) return null;
      const nextGrade = weaponGrades[i + 1];
      const candidates = [];
      (journal.weapons || []).forEach((w, index) => {
        if (fullUncoated(w, grade)) candidates.push(index);
      });
      const owned = candidates.length;
      return { id, category: 'Weapons', name: YuzuItems.grades[nextGrade].weapon, output: 1,
        ingredients: [{ name: `${YuzuItems.grades[grade].weapon} (full durability, uncoated)`, amount: 3, owned }],
        available: owned >= 3, reason: owned < 3 ? 'Requires 3 full-durability, uncoated weapons.' : '', candidates, nextGrade };
    }
    return null;
  }

  function list(journal) {
    return [
      ...Object.keys(lightRecipes).map(key => `light:${key}`),
      ...grades.map(grade => `cook:${grade}`),
      ...weaponGrades.slice(0, -1).map(grade => `upgrade:${grade}`),
      ...YuzuRanged.types.flatMap(type => weaponGrades.map(grade => `ammo:${type}:${grade}`)),
   ...weaponGrades.slice(0, -1).map(grade => `fruit:${grade}`),
...weaponGrades.slice(0, -1).map(grade => `honey:${grade}`)
    ].map(id => plan(journal, id));
  }

  function craft(journal, id) {
    const p = plan(journal, id);
    if (!p) return fail('Unknown recipe.');
    if (!p.available) return fail(p.reason);
    const updated = { ...journal };
    if (p.category === 'Lights') {
      const lights = { ...journal.lights };
      for (const [type, amount] of Object.entries(p.recipe.inputs)) lights[type] -= amount;
      lights[p.recipe.type] = count(lights[p.recipe.type]) + 1;
      updated.lights = lights;
    } else if (p.category === 'Cooking') {
      updated.mushrooms = YuzuItems.normalizeMushrooms(journal.mushrooms);
      updated.cookedMushrooms = YuzuItems.normalizeMushrooms(journal.cookedMushrooms);
      updated.lights = { ...journal.lights };
      updated.mushrooms[p.grade] -= p.output;
      updated.cookedMushrooms[p.grade] += p.output;
      updated.lights.torch--;
   } else if (p.category === 'Honey') {

  updated.honey =
    YuzuItems.normalizeHoney(journal.honey);

  updated.honey[p.grade] -= 3;
  updated.honey[p.nextGrade]++;

} else if (p.category === 'Fruits') {
      updated.fruits = { ...journal.fruits };
      updated.fruits[p.grade] -= 3;
      updated.fruits[p.nextGrade] = count(updated.fruits[p.nextGrade]) + 1;
    } else if (p.category === 'Ammunition') {
      updated.weapons = journal.weapons.filter((_, index) => index !== p.candidates[0]);
      if (YuzuRanged.addAmmo(updated, p.type, p.grade, p.output) !== p.output) return fail('Make room for the complete ammunition bundle.');
    } else if (p.category === 'Weapons') {
      const consumed = new Set(p.candidates.slice(0, 3));
      updated.weapons = journal.weapons.filter((_, index) => !consumed.has(index));
      updated.weapons.push({ grade: p.nextGrade, uses: YuzuItems.grades[p.nextGrade].uses });
    }
    return done(updated, `Crafted ${p.output} × ${p.name}.`);
  }

  function getWeaponStacks(weapons = []) {
    const stacks = new Map();
    weapons.forEach((weapon, index) => {
      if (!weapon || !Object.hasOwn(YuzuItems.grades, weapon.grade)) return;
      const coating = YuzuEnchantments.fromWeapon(weapon);
      const key = JSON.stringify([weapon.grade, weapon.uses, coating]);
      if (!stacks.has(key)) stacks.set(key, { grade: weapon.grade, uses: weapon.uses, coating, indices: [] });
      stacks.get(key).indices.push(index);
    });
    return [...stacks.values()].map(s => ({ ...s, count: s.indices.length }));
  }

  function eat(journal, grade) {
    if (!Object.hasOwn(YuzuItems.mushrooms, grade)) return fail('Unknown mushroom.');
    const cookedMushrooms = YuzuItems.normalizeMushrooms(journal.cookedMushrooms);
    if (cookedMushrooms[grade] < 1) return fail('No cooked mushrooms available.');
    const hp = Math.min(100, count(journal.playerHP));
    if (hp >= 100) return fail('Yuzuyu is already at full health.');
    const restored = Math.min(100 - hp, YuzuItems.mushrooms[grade].cookedHealing);
    cookedMushrooms[grade]--;
    return done({ ...journal, cookedMushrooms, playerHP: hp + restored }, `Yuzuyu recovered ${restored} HP!`);
  }

  function feed(journal, grade, requested = 1) {
    if (!journal.duckStorySeen?.includes(4)) return fail('Complete Chapter IV before feeding Haruto.');
    if (!Object.hasOwn(YuzuItems.mushrooms, grade)) return fail('Unknown mushroom.');
    if (!Number.isSafeInteger(requested) || requested < 1) return fail('Select a valid quantity.');
    const mushrooms = YuzuItems.normalizeMushrooms(journal.mushrooms);
    const previous = Math.min(365, count(journal.harutoMushroomsFed));
    const amount = Math.min(requested, mushrooms[grade], 365 - previous);
    if (!amount) return fail(previous >= 365 ? 'Haruto has already finished his feast.' : 'No mushrooms available.');
    mushrooms[grade] -= amount;
    return done({ ...journal, mushrooms, harutoMushroomsFed: previous + amount }, `Haruto ate ${amount} mushroom(s)!`);
  }

  return { list, plan, craft, getWeaponStacks, eat, feed, fusionOptions, fuse };
})();
