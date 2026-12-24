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

  function fusionOptions(journal, grade) {
    if (!Object.hasOwn(fusionChances, grade)) return null;
    return {
      grade,
      chances: fusionChances[grade].map(c => ({ ...c })),
      owned: {
        mushrooms: count(journal.mushrooms?.[grade]),
        fruits: count(journal.fruits?.[grade]),
        weapons: (journal.weapons || []).filter(w => fullUncoated(w, grade)).length
      }
    };
  }

  function fuse(journal, grade, selection) {
    const options = fusionOptions(journal, grade);
    if (!options) return fail('Select a non-legendary grade.');
    const types = ['mushrooms', 'fruits', 'weapons'];
    if (!selection || Object.keys(selection).some(key => !types.includes(key))) return fail('Invalid ingredients.');
    const amounts = Object.fromEntries(types.map(type => [type, selection[type] ?? 0]));
    if (types.some(type => !Number.isSafeInteger(amounts[type]) || amounts[type] < 0 || amounts[type] > 3) ||
        types.reduce((sum, type) => sum + amounts[type], 0) !== 3) return fail('Select exactly three ingredients of the same grade.');
    if (types.some(type => amounts[type] > options.owned[type])) return fail('Not enough eligible ingredients.');

    const updated = {
      ...journal,
      mushrooms: YuzuItems.normalizeMushrooms(journal.mushrooms),
      fruits: { ...journal.fruits },
      weapons: [...(journal.weapons || [])]
    };
    updated.mushrooms[grade] -= amounts.mushrooms;
    updated.fruits[grade] = count(updated.fruits[grade]) - amounts.fruits;
    let remaining = amounts.weapons;
    updated.weapons = updated.weapons.filter(w => {
      if (remaining > 0 && fullUncoated(w, grade)) {
        remaining--;
        return false;
      }
      return true;
    });

    const availableTypes = resultGrade => types.filter(type => {
      if (type === 'mushrooms') return count(updated.mushrooms[resultGrade]) < 99;
      if (type === 'fruits') return count(updated.fruits[resultGrade]) < YuzuItems.inventoryCaps.fruits;
      return updated.weapons.length < YuzuItems.inventoryCaps.weapons;
    });

    // Keep the advertised rarity odds. Never consume inputs if a possible
    // output rarity has no space in any of its three inventory categories.
    if (options.chances.some(c => availableTypes(c.grade).length === 0)) {
      return fail('Make inventory space for all possible fusion rewards.');
    }

    let roll = Math.random() * 100;
    let resultGrade = options.chances[options.chances.length - 1].grade;
    for (const chance of options.chances) {
      roll -= chance.chance;
      if (roll < 0) {
        resultGrade = chance.grade;
        break;
      }
    }
    const available = availableTypes(resultGrade);
    const category = available[Math.floor(Math.random() * available.length)];
    let name;
    if (category === 'mushrooms') {
      updated.mushrooms[resultGrade]++;
      name = YuzuItems.mushrooms[resultGrade].name;
    } else if (category === 'fruits') {
      updated.fruits[resultGrade] = count(updated.fruits[resultGrade]) + 1;
      name = YuzuItems.grades[resultGrade].fruit;
    } else {
      updated.weapons.push({ grade: resultGrade, uses: YuzuItems.grades[resultGrade].uses });
      name = YuzuItems.grades[resultGrade].weapon;
    }
    return {
      ...done(updated, `Fusion successful! Obtained ${name}.`),
      reward: { category, grade: resultGrade, name }
    };
  }

  function plan(journal, id) {
    if (typeof id !== 'string') return null;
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
