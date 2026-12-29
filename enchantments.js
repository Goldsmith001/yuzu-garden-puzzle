// Shared coating definitions and save validation.
const YuzuEnchantments = (() => {
  const values = {
    common: { poison: 2, oil: 2 },
    uncommon: { poison: 4, oil: 3 },
    rare: { poison: 6, oil: 4 },
    epic: { poison: 10, oil: 7 },
    legendary: { poison: 15, oil: 10 }
  };

  function normalize(value) {
    if (!value || typeof value !== 'object') return null;
    if (value.type === 'blackPearl') return { type: 'blackPearl' };
    if (value.type === 'flame') return { type: 'flame' };
    if ((value.type === 'poison' || value.type === 'oil') &&
        Object.hasOwn(values, value.grade)) {
      return { type: value.type, grade: value.grade };
    }
    return null;
  }

  function fromWeapon(weapon) {
    return normalize(weapon?.coating) ||
      normalize({ type: 'poison', grade: weapon?.poisonGrade });
  }

  // A pearl infusion is a persistent weapon coating, not a timed effect.
  function weaponDamage(weapon) {
    const grade = YuzuItems.grades[weapon?.grade];
    if (!grade) return 0;
    return grade.damage * (fromWeapon(weapon)?.type === 'blackPearl' ? 2 : 1);
  }
  function attackCoating(weapon) {
    const coating = fromWeapon(weapon);
    return coating?.type === 'blackPearl' ? null : coating;
  }

  function describe(value) {
    const coating = normalize(value);
    if (!coating) return null;
    if (coating.type === 'blackPearl') return {
      type:'blackPearl', icon:'⚫', name:'Black Pearl Infusion',
      label:'Black Pearl Infusion', detail:'Double weapon damage · lasts until the weapon breaks'
    };
    const type = coating.type;
    const grade = coating.grade;
    const turns = type === 'flame' ? 2 : 3;
    const amount = type === 'flame' ? 6 : values[grade][type];
    const icon = type === 'flame' ? '🔥' : type === 'poison' ? '☠️' : '🍋';
    const name = type === 'flame' ? 'Flame' : type === 'poison' ? 'Poison' : 'Sacred Yuzu Oil';
    const detail = `+${amount} ${type === 'oil' ? 'HP healing' : 'damage'}/turn · ${turns} turns`;
    const gradeLabel = grade ? grade[0].toUpperCase() + grade.slice(1) : '';
    return { type, grade, amount, turns, icon, name,
      label: gradeLabel ? `${name} (${gradeLabel})` : name, detail };
  }

  function normalizeActive(value) {
    const coating = normalize(value);
    const info = describe(coating);
    if (!info || coating.type === 'blackPearl' || !Number.isSafeInteger(value.remaining) ||
        value.remaining < 1 || value.remaining > info.turns) return null;
    return { ...coating, remaining: value.remaining };
  }

  function ingredients(journal) {
    const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
    const result = [];
    for (const [grade, item] of Object.entries(YuzuItems.mushrooms)) {
      if (!Object.hasOwn(values, grade)) continue;
      result.push({ coating: { type: 'poison', grade }, name: item.name, owned: count(journal.mushrooms?.[grade]) });
    }
    result.push({ coating: { type: 'flame' }, name: YuzuItems.lightSources.torch.name, owned: count(journal.lights?.torch) });
    for (const [grade, item] of Object.entries(YuzuItems.grades)) {
      if (!Object.hasOwn(values, grade)) continue;
      result.push({ coating: { type: 'oil', grade }, name: item.fruit, owned: count(journal.fruits?.[grade]) });
    }
    return result;
  }

  function apply(journal, index, input) {
    const coating = normalize(input);
    const info = describe(coating);
    const weapon = journal.weapons?.[index];
    const fail = message => ({ success: false, message });
    if (!Number.isSafeInteger(index) || index < 0 || !weapon ||
        !Object.hasOwn(YuzuItems.grades, weapon.grade) ||
        !Number.isSafeInteger(weapon.uses) || weapon.uses < 1 ||
        weapon.uses > YuzuItems.grades[weapon.grade].uses) return fail('Select a usable weapon.');
    if (!info) return fail('Select a valid coating.');
    if (fromWeapon(weapon)) return fail('This weapon is already enchanted.');

    const ingredient = ingredients(journal).find(i =>
      i.coating.type === coating.type && i.coating.grade === coating.grade
    );
    if (!ingredient || ingredient.owned < 1) return fail('Missing coating ingredient.');

    const updated = { ...journal, weapons: [...journal.weapons] };
    const enchanted = { ...weapon, coating };
    delete enchanted.poisonGrade;
    updated.weapons[index] = enchanted;
    if (coating.type === 'poison') {
      updated.mushrooms = YuzuItems.normalizeMushrooms(journal.mushrooms);
      updated.mushrooms[coating.grade]--;
    } else if (coating.type === 'flame') {
      updated.lights = { ...journal.lights, torch: journal.lights.torch - 1 };
    } else {
      updated.fruits = { ...journal.fruits, [coating.grade]: journal.fruits[coating.grade] - 1 };
    }
    return { success: true, journal: updated,
      message: `${YuzuItems.grades[weapon.grade].weapon} enchanted with ${info.label}!` };
  }

  return { normalize, fromWeapon, describe, normalizeActive, ingredients, apply, weaponDamage, attackCoating };
})();
