// Sacred Workshop — deterministic, instant inventory crafting.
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
    if (id.startsWith('upgrade:')) {
      const grade = id.slice(8);
      const i = weaponGrades.indexOf(grade);
      if (i < 0 || i >= weaponGrades.length - 1) return null;
      const nextGrade = weaponGrades[i + 1];
      const candidates = [];
      (journal.weapons || []).forEach((w, index) => {
        if (w?.grade === grade && w.uses === YuzuItems.grades[grade].uses && !w.poisonGrade) candidates.push(index);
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
      ...weaponGrades.slice(0, -1).map(grade => `upgrade:${grade}`)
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
      const poisonGrade = Object.hasOwn(YuzuItems.mushrooms, weapon.poisonGrade) ? weapon.poisonGrade : null;
      const key = JSON.stringify([weapon.grade, weapon.uses, poisonGrade]);
      if (!stacks.has(key)) stacks.set(key, { grade: weapon.grade, uses: weapon.uses, poisonGrade, indices: [] });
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

  return { list, plan, craft, getWeaponStacks, eat, feed };
})();
